// WALK AUDIT OF THE FINISHED PICTURE (Ultra T13, 2026-12-19)
//
//   GL=angle node tools/probe_scene.mjs <Comp> --every 1 [--from a --to b] [--props '{...}']
//   npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json [--strict] [--by-id] [--steps]      |      npx tsx tools/qa_walk.ts --self-test
//   (--steps lists every step that slid more than half a pixel: the frame, the foot's and the body's movement over the floor)
//
// PLAIN WORDS: the rig probe records where each walking person's two feet really are on screen in every frame and whether
// each foot is planted. This tool then checks, for every walker:
//   1. FOOT SLIDE: a planted foot must stay where it is. More than 0.5 px a frame can be seen on a big figure (WARN),
//      more than 2 px a frame reads as skating (FAIL). Viewers notice a slide of about 2 cm (8 rig units).
//   2. THE WALK ITSELF (`auditWalk`): step length against leg length, steps per minute, speed — a shuffle, an overstride,
//      slow motion, pitter-patter steps, a glide.
// It also works on the OLD way of walking (`walking` + `walkSpeed`), where a figure that is moved with an eased slide
// over a constant stride skates (the Wise Men S5 case).
// With --every N (N > 1) the foot slide is measured per N frames and scaled; use --every 1 for a walk you care about.
// A CAMERA THAT TRAVELS WITH THE WALKER (2026-12-21): the ground itself then moves across the picture, and so does a foot that
// is planted on it. That is not a slide. When a walker's planted feet move steadily (more than 2 px a frame at the middle),
// each planted step is measured against the ground's own movement at that moment (the middle value of the planted steps
// within one sample of it), so only a foot that moves DIFFERENTLY from the ground counts. LIMIT: a walker who skates at one
// steady speed for the whole shot under such a camera cannot be told from the ground by this file alone. The Goliath re-cut's walk-in
// read 16.7 px a frame of 'slide' that was 12.3 of camera travel; its real fault (a stride shrunk under a planted foot at
// the stop) still showed as about 9 px, and shows as 0.1 now that it is fixed.
// WHO A LINE IS ABOUT (2026-12-24): a walker is followed as a PERSON (seed and robe), one line for each time he is on
// screen. Until now a walker was followed by his rig id, and the browser tabs of one probe run number the same person
// differently, so on a whole video his steps fell apart and were never measured (the Daniel probe: the id changed in 26 of
// 27 neighbouring steps, and the walk was reported as nobody walking). A step drawn under another id is joined only when
// the picture runs on there: not over a cut. `--by-id` gives the old way in every respect, to compare.
// THE CAMERA IS TAKEN OUT EXACTLY (2026-12-24) wherever the probe recorded the 3D camera: the floor point under a planted
// foot is found in the first frame, and its place in the next frame is worked out through that frame's camera. Only what
// the foot does besides that is a slide. So a push-in on a man who stands still is no longer a slide (Daniel 18.5 s read
// 3.4 px a frame), and a walker who skates at one steady speed under a travelling camera can now be told from the ground
// (Nicholas 18.4 s: the old way took 7.8 px a frame of real slide for camera travel, with a camera that stood still).
// Shots drawn in 2D have no camera record and are measured as before (the ground's own movement from the middle value):
// there a walker who skates at one steady speed on EVERY step still reads as a travelling camera.
// A foot is not judged while the floor itself streams through the picture faster than 40 px a frame (a swish pan).
// A RUN IS NOT A WALK (2026-12-24): above Froude 1 (about 2.4 m/s for this figure's legs) a body cannot walk at all, and a
// runner's feet are in the air half the time. Steps taken that fast are not judged as a slide: they are named in a RUN
// line (a warning) so that somebody looks. Nicholas 29.9 s: the father bursts out of the door past the lens at 5 m/s.
// CARRIED FEET (2026-12-24): in a walk toward or away from the lens, and when a front-view walker is moved across the
// floor, the feet are drawn where the body is, so they travel WITH the body. The line says so. With the legs in view (a
// short tunic, trousers) that reads as skating and is a FAIL. The cure since 2026-12-24 (later the same day): plant the
// feet in depth, `locoRig(f, {place: routePlace3(cam, at)})` (src/engine/motion/WalkPlace3.ts; `placeLine2` for a shot
// drawn in 2D); or frame the walk from the knees up; or stage it side-on with the planned walk. Under a long robe the
// feet are slivers at the hem and it seldom reads (looked at on three Nicholas shots): a WARN, so that somebody looks
// at the hem against the floor. A figure that is slid along while it does not walk at all is a FAIL in any dress, and
// so is a walker drawn SIDE-ON whose feet are dragged (there the step cycle is too slow for the travel, and the feet
// show). (The probe says what the legs wear since 2026-12-24; an older probe file does not, and a carried slide is then
// a FAIL that asks for a new probe.)
// IN DEPTH TOO (2026-12-24): on a set's floor the slide is no longer measured across the picture alone. The part of it
// that lies ALONG the body's own travel over the floor counts whichever way that travel runs in the picture: a walk
// straight at the lens carries its feet DOWN the picture, and the old measure saw none of it (the test page
// DepthWalkTest: a man walking at the lens on carried feet was a WARN of 1.9 px, his sideways drift alone). A foot that
// stays on its floor point measures 0 either way. A shot drawn in 2D has no camera record and is measured as before.
// LIMITS: a cut between two shots that show the same person at almost the same place with almost the same camera cannot be
// told from a slide; a one-step punch-in is taken for a cut; a slide ACROSS the way the body travels is measured only in
// its sideways part (as before), and so is every slide in a shot drawn in 2D.
// Look at the frame a line names.
import fs from 'fs';
import {auditWalk, froude} from '../src/engine/motion/Gait';
import {ASPECT, basisOf, projectPoint, type Cam3, type V3} from '../src/engine/camera/Lens';

type Rep = {rid: string; part: string; info: any; scr: Record<string, [number, number]>; local?: Record<string, [number, number]>};
type Stage = {cam: Cam3; pos: V3; px: number};
type Pt = {f: number; rid: string; fl: [number, number]; fr: [number, number]; pl?: boolean; pr?: boolean; scale: number; rx?: number; ry?: number; planned: boolean; walking: boolean; wspd?: number; legs?: string; turn: number; stage?: Stage | null};
type Track = {key: string; seed: number; kid?: boolean; pts: Pt[]};
type Step = {f: number; slide: number; s: number; body: number; side: boolean};
export type WalkLine = {verdict: 'ok' | 'WARN' | 'FAIL'; seed: number; from: number; to: number; worst: number; worstF: number; run: number; carried: boolean; onFloor: number; text: string};

const FIG_H = 660, LEG_M = 236 / 400;   // the figure's height in rig units; its leg in metres (400 units = 1 m)
const d3 = (u: number[], v: number[]) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);
const mid = (v: number[]) => { const s = [...v].sort((p, q) => p - q); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };

/** the audit of one probe file's data. `byId` = the check as it was before 2026-12-24 (rig ids, no camera record). */
export function auditProbe(D: any, byId = false, sayAll = false): {lines: WalkLine[]; out: string[]; fail: number; warn: number; walkers: number} {
  const every: number = D.every ?? 1, fps: number = D.fps ?? 30;
  const PW: number = D.width ?? 1080, PH: number = D.height ?? 1920;
  const frames = Object.keys(D.frames).map(Number).sort((a, b) => a - b);
  const byWho = new Map<string, Track>();
  for (const f of frames) {
    const reps: Rep[] = D.frames[f];
    const rigs = new Map(reps.filter((r) => r.part === 'rig').map((r) => [r.rid, r]));
    const feet = reps.filter((r) => r.part === 'feet' && r.scr?.fl && r.scr?.fr);
    // the person, wherever seed and robe name ONE walker in this frame (two figures that share both keep their rig ids)
    const pk = (r: Rep) => `${r.info.seed}/${rigs.get(r.rid)?.info?.robe}`, seenN: Record<string, number> = {};
    for (const r of feet) seenN[pk(r)] = (seenN[pk(r)] ?? 0) + 1;
    for (const r of feet) {
      const key = !byId && seenN[pk(r)] === 1 ? pk(r) : r.rid, root = rigs.get(r.rid)?.scr?.foot;
      const tr: Track = byWho.get(key) ?? {key, seed: r.info.seed, kid: !!r.info.kid, pts: []};
      tr.pts.push({f, rid: r.rid, fl: r.scr.fl, fr: r.scr.fr, pl: r.info.pl, pr: r.info.pr, scale: r.info.scale ?? 1, rx: root?.[0], ry: root?.[1], planned: !!r.info.planned, walking: !!r.info.walking, wspd: r.info.wspd, legs: r.info.legs, turn: Number(rigs.get(r.rid)?.info?.turn) || 0});
      byWho.set(key, tr);
    }
  }

  /* ---------- the 3D camera of a frame, when the probe recorded one ---------- */
  const kx = PW / 1080, ky = PH / 1920;   // the probed picture against the engine's own 1080 x 1920 frame
  type CamReport = {cam: Cam3; chars?: {pos: V3}[]};
  const reportsAt = (f: number): CamReport[] => D.cams?.[f] ?? [];
  /** the 3D stage this figure stands on in this frame: its camera and the character it is, or null (a figure drawn in 2D) */
  const stageOf = (p: Pt): Stage | null => {
    if (p.stage !== undefined) return p.stage;
    let best: Stage | null = null, bd = Infinity;
    if (!byId && p.rx !== undefined && p.ry !== undefined) for (const rep of reportsAt(p.f)) for (const ch of rep.chars ?? []) {
      const P = projectPoint(rep.cam, ch.pos);
      if (P.depth <= 0) continue;
      const d = Math.hypot(P.x * kx - p.rx, P.y * ky - p.ry);
      if (d < bd) { bd = d; best = {cam: rep.cam, pos: ch.pos, px: P.x * kx}; }
    }
    return (p.stage = best && bd <= 0.25 * FIG_H * p.scale + 30 ? best : null);
  };
  /** where the body is in the world: the recorded character, moved sideways by what the rig is off its projected place */
  const bodyAt = (p: Pt, s: Stage): V3 => { const r = basisOf(s.cam.pos, s.cam.target).r, m = (p.rx! - s.px) / ((p.scale || 1) * 400); return [s.pos[0] + r[0] * m, s.pos[1] + r[1] * m, s.pos[2] + r[2] * m]; };
  /** the floor point seen at a place in the picture (the inverse of projectPoint, on the plane of this character's floor) */
  const toFloor = (s: Stage, k: readonly [number, number]): V3 | null => {
    const B = basisOf(s.cam.pos, s.cam.target), th = Math.tan((s.cam.fov * Math.PI) / 360);
    const xn = (k[0] / PW - 0.5) * 2, yn = -(k[1] / PH - 0.5) * 2;
    const d = [0, 1, 2].map((i) => B.f[i] + B.r[i] * xn * th * ASPECT + B.u[i] * yn * th);
    if (d[1] > -1e-4) return null;   // this line of sight never meets the floor
    const t = (s.pos[1] - s.cam.pos[1]) / d[1];
    return t > 0 ? [s.cam.pos[0] + d[0] * t, s.pos[1], s.cam.pos[2] + d[2] * t] : null;
  };
  const toPicture = (s: Stage, w: V3): [number, number] | null => { const P = projectPoint(s.cam, w); return P.depth > 0.05 ? [P.x * kx, P.y * ky] : null; };
  const sameCam = (a: Cam3, b: Cam3) => d3(a.pos, b.pos) + d3(a.target, b.target) < 1e-9 && a.fov === b.fov;
  /* A camera that moves, however fast, spreads its move over several probed steps; a cut puts it all into one (the rule of
     tools/shots_from_probe.ts): a step is a cut when it is more than 6 times the larger of its two neighbours, plus a little. */
  const camNear = (f: number, ref: Cam3): Cam3 | null => { let best: Cam3 | null = null, bd = Infinity; for (const r of reportsAt(f)) { const d = d3(r.cam.pos, ref.pos) + d3(r.cam.target, ref.target); if (d < bd) { bd = d; best = r.cam; } } return best; };
  const camStep = (c0: Cam3 | null, c1: Cam3 | null) => (c0 && c1 ? {d: d3(c0.pos, c1.pos), a: d3(c0.target, c1.target), z: Math.abs(c0.fov - c1.fov)} : {d: 0, a: 0, z: 0});
  const camCut = (sa: Stage, sb: Stage, fa: number, fb: number) => {
    const s = camStep(sa.cam, sb.cam), n1 = camStep(camNear(fa - every, sa.cam), sa.cam), n2 = camStep(sb.cam, camNear(fb + every, sb.cam));
    return s.d > 6 * Math.max(n1.d, n2.d) + 0.05 || s.a > 6 * Math.max(n1.a, n2.a) + 0.08 || s.z > 6 * Math.max(n1.z, n2.z) + 0.5;
  };
  /* DOES THE PICTURE RUN ON FROM a TO b? Under ONE rig id it is taken to, as before, unless the recorded camera cut there.
     Where the id changed it must be shown: on a 3D set the camera did not cut and the person did not jump (a quarter of a
     metre a frame is 7.5 m/s); in a 2D shot no walk moves a figure a tenth of its own height in one frame, and no camera
     move changes its size by 6 % a frame. */
  const runsOn = (a: Pt, b: Pt): boolean => {
    const sa = stageOf(a), sb = stageOf(b);
    if (a.rid === b.rid) return !(sa && sb && camCut(sa, sb, a.f, b.f));
    if (!!sa !== !!sb) return false;   // one frame is on a 3D set and the other is not: another shot
    if (sa && sb) return !camCut(sa, sb, a.f, b.f) && d3(bodyAt(a, sa), bodyAt(b, sb)) <= 0.25 * every;
    const sc = b.scale / a.scale, lim = 0.1 * FIG_H * a.scale * every;
    if (sc > 1.06 ** every || sc < 1 / 1.06 ** every) return false;
    for (const [u, v] of [[a.fl, b.fl], [a.fr, b.fr]] as const) if (Math.abs(v[0] - u[0]) > lim || Math.abs(v[1] - u[1]) > lim) return false;
    return !(a.rx !== undefined && b.rx !== undefined && Math.abs(b.rx - a.rx) > lim);
  };
  // one track for each time a person is on screen: cut where frames are missing, and where the picture does not run on
  let joined = 0;
  const tracks: Track[] = [];
  for (const who of byWho.values()) {
    if (byId) { tracks.push(who); continue; }
    let cur: Pt[] = [];
    for (const p of who.pts) {
      const a = cur[cur.length - 1];
      if (a) {
        const cont = p.f - a.f === every && runsOn(a, p);
        if (cont && a.rid !== p.rid) joined++;
        if (!cont) { tracks.push({...who, pts: cur}); cur = []; }
      }
      cur.push(p);
    }
    if (cur.length) tracks.push({...who, pts: cur});
  }

  const offScreen = (k: readonly [number, number]) => k[1] > PH + 4 || k[1] < -4 || k[0] < -4 || k[0] > PW + 4;
  let fail = 0, warn = 0, walkers = 0, unseen = 0, swished = 0;
  const lines: WalkLine[] = [];
  for (const tr of tracks) {
    if (tr.pts.length < 4) continue;
    let worst = 0, worstF = 0, plantedPairs = 0, landings = 0, dist = 0, time = 0, runSteps = 0, runTop = 0, runF = 0;
    const floor: Step[] = [];                                    // steps measured on the set's floor, the camera taken out
    const planted: {f: number; dx: number; body: number; side: boolean}[] = [];   // steps measured in the picture alone (no camera record)
    let prevPl: boolean | undefined, prevPr: boolean | undefined;
    for (let i = 1; i < tr.pts.length; i++) {
      const a = tr.pts[i - 1], b = tr.pts[i];
      if (b.f - a.f !== every) { prevPl = b.pl; prevPr = b.pr; continue; }
      const sa = stageOf(a), sb = stageOf(b), dt = every / fps;
      // how fast the body itself travels over this step, metres a second: on the set's floor, else across the picture
      const v = byId ? null : sa && sb ? d3(bodyAt(a, sa), bodyAt(b, sb)) / dt : a.rx !== undefined && b.rx !== undefined ? Math.abs(b.rx - a.rx) / (b.scale || 1) / 400 / dt : null;
      const running = v !== null && froude(v, LEG_M) > 1;   // a body cannot walk this fast
      // the rounding of the recorded camera (millimetres) is worth up to half a pixel a step when the camera moved
      const slack = sa && sb && !sameCam(sa.cam, sb.cam) ? 0.5 / every : 0;
      const bodyOn = sa && sb ? toPicture(sb, bodyAt(a, sa)) : null;
      const bodyNow = sa && sb ? toPicture(sb, bodyAt(b, sb)) : null;
      const side = Math.abs(b.turn) >= 0.5;   // drawn side-on (a walk across the picture), not from the front or from behind
      for (const [ka, kb, pa, pb] of [[a.fl, b.fl, a.pl, b.pl], [a.fr, b.fr, a.pr, b.pr]] as const) {
        // (Ultra T34) a foot that is outside the picture in both frames cannot be SEEN to slide: it is not counted
        if (pa && pb && offScreen(ka) && offScreen(kb)) { unseen++; continue; }
        if (!(pa && pb)) continue;
        plantedPairs++;
        if (running) { runSteps++; if (v! > runTop) { runTop = v!; runF = b.f; } continue; }
        const w = sa && sb ? toFloor(sa, ka) : null, pred = w ? toPicture(sb!, w) : null;
        if (pred) {
          if (Math.abs(pred[0] - ka[0]) / every > 40) { swished++; continue; }   // the floor itself streams past: a swish pan
          const sx = (kb[0] - pred[0]) / every, sy = (kb[1] - pred[1]) / every;
          // the body's travel OVER THE FLOOR as the picture shows it (from the stage's own record of where he stands, so the
          // hips' dip and rise are not in it), and the part of the foot's slide that lies along that travel
          const fx = bodyOn && bodyNow ? (bodyNow[0] - bodyOn[0]) / every : 0, fy = bodyOn && bodyNow ? (bodyNow[1] - bodyOn[1]) / every : 0, fl = Math.hypot(fx, fy);
          const along = fl >= 1 ? (sx * fx + sy * fy) / fl : 0, inDepth = Math.abs(along) > Math.abs(sx) + 1e-9;
          const s = inDepth ? along : sx;
          floor.push({f: b.f, slide: Math.max(0, Math.abs(s) - slack), s, body: inDepth ? fl : bodyOn && b.rx !== undefined ? (b.rx - bodyOn[0]) / every : 0, side});
        } else { const dx = (kb[0] - ka[0]) / every; planted.push({f: b.f, dx, body: a.rx !== undefined && b.rx !== undefined ? (b.rx - a.rx) / every : 0, side}); const slide = Math.abs(dx); if (slide > worst) { worst = slide; worstF = b.f; } }
      }
      if (prevPl === false && b.pl) landings++;
      if (prevPr === false && b.pr) landings++;
      prevPl = b.pl; prevPr = b.pr;
      // how far he walked, for the step length: on the set's floor where the camera is known (it counts a walk toward the lens too)
      if (sa && sb && v !== null) { if (v > 0.1) { dist += v * dt * 400; time += dt; } }
      else if (a.rx !== undefined && b.rx !== undefined) { const d = Math.abs(b.rx - a.rx); if (d > 0.05) { dist += d / (b.scale || 1); time += dt; } }
    }
    if (plantedPairs < 3 && landings < 2) continue;
    // no camera record and the camera travels with this walker: measure each planted step against the ground's own movement
    const ground = planted.length >= 6 ? mid(planted.map((p) => p.dx)) : 0;
    const travels = Math.abs(ground) > 2;
    const steps: Step[] = [...floor];
    if (travels) {
      worst = 0; worstF = 0;
      for (const p of planted) {
        const near = planted.filter((q) => Math.abs(q.f - p.f) <= every).map((q) => q.dx);
        if (near.length < 3) continue;
        const s = p.dx - mid(near);
        steps.push({f: p.f, slide: Math.abs(s), s, body: p.body - ground, side: p.side});
      }
    } else for (const p of planted) steps.push({f: p.f, slide: Math.abs(p.dx), s: p.dx, body: p.body, side: p.side});
    for (const st of steps) if (st.slide > worst) { worst = st.slide; worstF = st.f; }
    // CARRIED: the planted foot goes the way the body goes, at 0.6 to 1.6 times its speed (a foot that stays put, or that
    // slides AGAINST the travel because the step cycle runs faster than the body, is not carried: that is the plain skate)
    const carried = (st: Step) => Math.abs(st.body) >= 1 && Math.sign(st.s) === Math.sign(st.body) && Math.abs(st.s) >= 0.6 * Math.abs(st.body) && Math.abs(st.s) <= 1.6 * Math.abs(st.body) + 0.5;
    const bad = steps.filter((st) => st.slide > 2), top = steps.find((st) => st.f === worstF && st.slide === worst);
    const legs = tr.pts.find((p) => p.legs)?.legs, walks = landings >= 1 && tr.pts.some((p) => p.walking || p.planned);
    const allCarried = !byId && bad.length > 0 && bad.every(carried), sideOn = bad.some((st) => st.side) || !!top?.side;
    const excused = allCarried && walks && legs === 'robe' && !sideOn;
    walkers++;
    const verdict: WalkLine['verdict'] = worst <= 0.5 ? 'ok' : worst <= 2 || excused ? 'WARN' : 'FAIL';
    if (verdict === 'FAIL') fail++; else if (verdict === 'WARN') warn++;
    const speed = time > 0.3 ? dist / time : 0, sps = time > 0.3 ? landings / time : 0;
    const au = speed > 20 && sps > 0.4 ? auditWalk(speed, sps, {robed: true}) : null;
    // small children really do take 140-180 quick steps a minute: that is not a fault
    if (au && tr.kid) au.warnings = au.warnings.filter((w) => !w.startsWith('PITTER'));
    // the RUN line says it once: the step audit's two lines about the same thing are left out beside it
    if (au && runSteps) au.warnings = au.warnings.filter((w) => !w.startsWith('OVERSTRIDE') && !w.startsWith('SHOULD BE RUNNING'));
    if (au?.warnings.length) warn += au.warnings.length;
    if (runSteps) warn++;
    const isCarried = !byId && !!top && worst > 0.5 && carried(top);
    const carriedText = !isCarried ? '' : sideOn ? `\n         CARRIED: the planted foot is dragged along with the body (${Math.abs(top!.body).toFixed(1)} px/frame over the floor) in a side-on walk: the step cycle runs much slower than the body travels. Use the planned walk (planRoute), which lays the footprints first`
      : `\n         CARRIED: the planted foot travels with the body (${Math.abs(top!.body).toFixed(1)} px/frame over the floor). This is a walk toward or away from the lens, or a front-view walker moved across the floor, and its feet are drawn where the body is. ` +
      (excused || (legs === 'robe' && walks && worst <= 2) ? `Under a long robe it seldom reads as skating: look at the hem and the shoe tips against the floor at frame ${worstF}, or plant the feet (locoRig with place: routePlace3(cam, at))`
        : legs === 'robe' ? `This figure does not walk while it is moved: it glides. Give it a walk, or do not move it`
        : legs ? `With the legs in view (${legs === 'bare' ? 'bare legs' : 'trousers'}) it reads as skating: plant each foot on its own floor point (locoRig with place: routePlace3(cam, at), src/engine/motion/WalkPlace3.ts), or frame the walk from the knees up, or stage it side-on with the planned walk`
        : `This probe file does not say what the legs wear (probe again with today's tools): under a long robe this is only a warning; with the legs in view, plant the feet (locoRig with place) or frame the walk from the knees up`);
    const text = `  ${verdict.padEnd(4)} ${tr.kid ? 'child ' : 'person'} seed ${String(tr.seed).padEnd(5)}${byId ? '' : ` frames ${tr.pts[0].f}-${tr.pts[tr.pts.length - 1].f}`} ${!byId && !steps.length && runSteps ? 'no planted step could be judged (see RUN)' : `worst planted-foot slide ${worst.toFixed(2)} px/frame (frame ${worstF})`}` +
      (travels ? ` (the camera travels with this walker: the ground moves ${Math.abs(ground).toFixed(1)} px/frame and is taken out)` : '') +
      (floor.length ? ` (${floor.length} step(s) measured on the set's floor, the recorded camera taken out)` : '') +
      (au ? `; step ${Math.round(au.stepLen)} units = ${au.stepOverLeg.toFixed(2)} x leg, ${Math.round(sps * 60)} steps/min` : '') +
      carriedText +
      (runSteps ? `\n         RUN: ${runSteps} planted step(s) at up to ${runTop.toFixed(1)} m/s (frame ${runF}). Nobody can WALK faster than about 2.4 m/s on these legs, so the feet are not judged there. Look at that frame: a run needs its own drawing, or the feet out of the picture` : '') +
      (au?.warnings.length ? `\n         ${au.warnings.join('\n         ')}` : '') +
      (sayAll ? steps.filter((st) => st.slide > 0.5).map((st) => `\n           frame ${st.f}: the planted foot moves ${st.s.toFixed(2)} px/frame against the floor, the body ${st.body.toFixed(2)}${carried(st) ? ' (carried)' : ''}`).join('') : '');
    lines.push({verdict, seed: tr.seed, from: tr.pts[0].f, to: tr.pts[tr.pts.length - 1].f, worst, worstF, run: runSteps, carried: isCarried, onFloor: floor.length, text});
  }
  const out = [`WALK AUDIT ${D.comp}: ${walkers} walker(s) with planted feet in ${frames.length} probed frames (every ${every})`, ...lines.map((l) => l.text)];
  if (!walkers) out.push('  (nobody walks with reported feet in this range: nothing to check)');
  if (joined) out.push(`  (${joined} step(s) were joined across a change of rig id: the probe's browser tabs number the same person differently. \`--by-id\` shows the old way)`);
  if (swished) out.push(`  (${swished} planted-foot step(s) fell in a camera move faster than 40 px a frame, a swish pan: nobody can see a foot slide there, not counted)`);
  if (unseen) out.push(`  (${unseen} planted-foot step(s) were outside the picture and were not counted: a foot nobody can see cannot be seen to slide)`);
  out.push(fail ? `FAIL: ${fail} walker(s) skate` : warn ? `PASS with ${warn} warning(s)` : 'PASS');
  return {lines, out, fail, warn, walkers};
}

/* ---------- SELF-TEST: planted cases, each built from a small world (a camera, a body, two feet) ---------- */
function selfTest(): number {
  const r1 = (v: number) => Math.round(v * 10) / 10, r3 = (v: number) => Math.round(v * 1000) / 1000;
  type W = {n: number; cam: (f: number) => Cam3 | null; body: (f: number) => V3; feet: 'planted' | 'carried'; slip?: number; slipSteps?: number; rid?: (f: number) => string; legs?: string; turn?: number; stand?: boolean; walking?: boolean; every?: number};
  const build = (w: W) => {
    const frames: Record<number, Rep[]> = {}, cams: Record<number, unknown> = {}, ev = w.every ?? 1, half = 9;   // a foot stands 9 probed steps of every 15
    const land: (V3 | null)[] = [null, null], since = [0, 0];
    for (let i = 0; i < w.n; i++) {
      const f = i * ev, c0 = w.cam(f), c: Cam3 | null = c0 ? {pos: c0.pos.map(r3) as V3, target: c0.target.map(r3) as V3, fov: c0.fov} : null, B = w.body(f);
      const right: V3 = c ? basisOf(c.pos, c.target).r : [1, 0, 0], dir = (() => { const n = w.body(f + ev), d = [n[0] - B[0], 0, n[2] - B[2]], L = Math.hypot(d[0], d[2]) || 1; return [d[0] / L, 0, d[2] / L]; })();
      const scr = (p: V3): [number, number] => { if (c) { const P = projectPoint(c, p); return [r1(P.x), r1(P.y)]; } return [r1(540 + p[0] * 300), r1(1500 - p[2] * 40)]; };
      const scale = c ? 960 / (Math.tan((c.fov * Math.PI) / 360) * projectPoint(c, B).depth) / 400 : 0.75;
      const pl = [0, 1].map((k) => (w.stand ? true : (i + (k ? 8 : 0)) % 15 < half));
      const ft = [0, 1].map((k) => {
        const sd = k ? 1 : -1, under: V3 = [B[0] + right[0] * 0.13 * sd, B[1], B[2] + right[2] * 0.13 * sd];
        if (w.feet === 'carried' || !pl[k]) { land[k] = null; return under; }
        if (!land[k]) { land[k] = under; since[k] = 0; } else since[k]++;
        const sl = (w.slip ?? 0) * Math.min(since[k], w.slipSteps ?? Infinity) * ev;   // a planted foot that is dragged along the way he walks, metres
        return [land[k]![0] + dir[0] * sl, land[k]![1], land[k]![2] + dir[2] * sl] as V3;
      });
      const rid = w.rid ? w.rid(f) : 'r1', root = scr(B);
      frames[f] = [{rid, part: 'rig', info: {seed: 5, robe: '#445566', scale, turn: w.turn ?? 0}, scr: {foot: root}},
        {rid, part: 'feet', info: {seed: 5, scale, pl: pl[0], pr: pl[1], planned: !w.stand && w.walking !== false, walking: false, legs: w.legs}, scr: {fl: scr(ft[0]), fr: scr(ft[1])}}];
      if (c) cams[f] = [{cam: c, chars: [{id: 'a', pos: B.map(r3), h: 1.75}]}];
    }
    return {comp: 'self-test', fps: 30, every: ev, width: 1080, height: 1920, frames, cams};
  };
  const still: Cam3 = {pos: [0, 1.6, 6], target: [0, 1, 0], fov: 36};
  const side = (v: number) => (f: number): V3 => [-1.2 + (v * f) / 30, 0, 0];   // a walk across the picture at v metres a second
  const two = (f: number) => (f % 2 ? 'tabB' : 'tabA');
  const A = (w: W, byId = false) => auditProbe(build(w), byId);
  const V = (r: ReturnType<typeof auditProbe>) => r.lines.map((l) => l.verdict).join(',') || 'nobody';
  const push = (f: number): Cam3 => ({pos: [0.4, 1.7, 6 - 0.06 * f], target: [0, 1.1, -0.5 - 0.03 * f], fov: 37});
  const track = (v: number) => (f: number): Cam3 => ({pos: [-1.2 + (v * f) / 30, 1.6, 6], target: [-1.2 + (v * f) / 30, 1, 0], fov: 36});
  const toward = (v: number) => (f: number): V3 => [0.9 - (0.25 * v * f) / 30, 0, -3 + (v * f) / 30];   // toward the lens, a little across
  const cutA: Cam3 = {pos: [0, 1.6, 6], target: [0, 1, 0], fov: 36}, cutB: Cam3 = {pos: [14, 1.5, 9], target: [10, 1, 3], fov: 30};
  const tests: [string, boolean, string][] = [];
  const t = (name: string, ok: boolean, got: string) => tests.push([name, ok, got]);
  let r = A({n: 60, cam: () => still, body: side(1.1), feet: 'planted'});
  t('a  a side walk with planted feet, a still camera: ok', V(r) === 'ok', `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 60, cam: () => still, body: side(1.1), feet: 'planted', slip: 0.012});
  t('b  the same with each planted foot dragged 1.2 cm a frame: FAIL', V(r) === 'FAIL', `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 40, cam: push, body: () => [0, 0, -0.35], feet: 'planted', stand: true});
  const rOld = A({n: 40, cam: push, body: () => [0, 0, -0.35], feet: 'planted', stand: true}, true);
  t('c  a push-in on a man who stands still: ok (the old way called it a slide)', V(r) === 'ok' && V(rOld) !== 'ok', `new ${V(r)} ${r.lines[0]?.worst.toFixed(2)}, old ${V(rOld)} ${rOld.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 60, cam: () => still, body: side(1.1), feet: 'planted', slip: 0.012, rid: two});
  const rOld2 = A({n: 60, cam: () => still, body: side(1.1), feet: 'planted', slip: 0.012, rid: two}, true);
  t('d  two browser tabs number him differently on every frame: the drag is still found (the old way lost it)', V(r) === 'FAIL' && r.lines.length === 1 && rOld2.fail === 0, `new ${V(r)}, old ${V(rOld2)}`);
  r = A({n: 60, cam: () => still, body: side(1.1), feet: 'planted', rid: two});
  t('d2 the same walker without the drag stays ok', V(r) === 'ok' && r.lines.length === 1, V(r));
  r = A({n: 60, cam: (f) => (f < 30 ? cutA : cutB), body: (f) => (f < 30 ? side(1.1)(f) : [10 + (1.1 * (f - 30)) / 30, 0, 3]), feet: 'planted', rid: (f) => (f < 30 ? 'r1' : 'r9')});
  t('e  a cut to the same person somewhere else, another rig id: two lines, no slide', V(r) === 'ok,ok', V(r));
  r = A({n: 60, cam: (f) => (f < 30 ? cutA : cutB), body: (f) => (f < 30 ? side(1.1)(f) : [10 + (1.1 * (f - 30)) / 30, 0, 3]), feet: 'planted'});
  t('e2 the same cut under ONE rig id: still no slide (the recorded camera cut)', V(r) === 'ok,ok', V(r));
  r = A({n: 30, cam: () => still, body: toward(5), feet: 'carried', legs: 'bare'});
  t('f  a rush at the lens at 5 m/s: a RUN line, not a FAIL', r.fail === 0 && r.lines.some((l) => l.run > 0), `${V(r)} run ${r.lines[0]?.run}`);
  r = A({n: 60, cam: () => still, body: toward(1.0), feet: 'carried', legs: 'robe'});
  t('g  a walk toward the lens, feet carried, under a long robe: WARN with the CARRIED line', V(r) === 'WARN' && r.lines[0].carried, `${V(r)} ${r.lines[0]?.worst.toFixed(2)} carried ${r.lines[0]?.carried}`);
  r = A({n: 60, cam: () => still, body: toward(1.0), feet: 'carried', legs: 'bare'});
  t('g2 the same on bare legs: FAIL with the CARRIED line', V(r) === 'FAIL' && r.lines[0].carried, `${V(r)} carried ${r.lines[0]?.carried}`);
  r = A({n: 60, cam: () => still, body: side(1.1), feet: 'carried', legs: 'robe', turn: 0.8});
  t('g3 a robed walker drawn SIDE-ON and dragged with the body: FAIL (the robe excuses only a walk seen from the front or from behind)', V(r) === 'FAIL' && r.lines[0].carried, `${V(r)} carried ${r.lines[0]?.carried}`);
  r = A({n: 60, cam: () => still, body: side(0.6), feet: 'carried', legs: 'robe', stand: true});
  t('h  a robed figure slid across the floor while it does not walk: FAIL (a robe excuses a walk, not a glide)', V(r) === 'FAIL', V(r));
  r = A({n: 60, cam: track(1.1), body: side(1.1), feet: 'planted'});
  t('i  a camera that travels beside a planted walk: ok', V(r) === 'ok', `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 60, cam: track(1.1), body: side(1.1), feet: 'carried', legs: 'bare'});
  const rOld3 = A({n: 60, cam: track(1.1), body: side(1.1), feet: 'carried', legs: 'bare'}, true);
  t('i2 under the same camera he skates at one steady speed: FAIL (the old way took it for the ground)', V(r) === 'FAIL' && rOld3.fail === 0, `new ${V(r)} ${r.lines[0]?.worst.toFixed(2)}, old ${V(rOld3)} ${rOld3.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 45, cam: (f) => ({pos: [0, 1.6, 6], target: [-6 + 0.5 * f, 1, 0], fov: 36}), body: () => [0.5, 0, 0], feet: 'planted', stand: true});
  t('j  a swish pan over a man who stands: not judged, no FAIL', r.fail === 0, V(r));
  r = A({n: 60, cam: () => null, body: side(1.1), feet: 'planted', slip: 0.012, slipSteps: 3});
  const rOld4 = A({n: 60, cam: () => null, body: side(1.1), feet: 'planted', slip: 0.012, slipSteps: 3}, true);
  t('k  a shot drawn in 2D (no camera record), each foot slips as it lands: FAIL, the same as before', V(r) === 'FAIL' && V(rOld4) === 'FAIL' && r.lines[0].worst === rOld4.lines[0].worst, `new ${V(r)} ${r.lines[0]?.worst.toFixed(2)}, old ${V(rOld4)} ${rOld4.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 60, cam: () => null, body: side(1.1), feet: 'planted'});
  t('k2 a clean planted walk drawn in 2D: ok', V(r) === 'ok', `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 20, cam: () => still, body: side(1.1), feet: 'planted', slip: 0.012, every: 3});
  t('l  probed every 3 frames: the drag is still a FAIL', V(r) === 'FAIL', `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  // IN DEPTH (2026-12-24): a walk STRAIGHT at the lens moves its carried feet down the picture, not across it
  const straight = (v: number) => (f: number): V3 => [0, 0, -2 + (v * f) / 30];
  r = A({n: 60, cam: () => still, body: straight(1.2), feet: 'carried', legs: 'bare'});
  t('m  a walk STRAIGHT at the lens, feet carried, bare legs: FAIL with the CARRIED line (its sideways part alone is about 0.4 px a frame, which every threshold lets through)', V(r) === 'FAIL' && r.lines[0].carried, `${V(r)} ${r.lines[0]?.worst.toFixed(2)} carried ${r.lines[0]?.carried}`);
  r = A({n: 60, cam: () => still, body: straight(1.2), feet: 'carried', legs: 'robe'});
  t('m2 the same under a long robe: WARN with the CARRIED line', V(r) === 'WARN' && r.lines[0].carried, `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 60, cam: () => still, body: straight(1.2), feet: 'planted', legs: 'bare'});
  t('m3 the same walk with each foot planted on its own floor point: ok', V(r) === 'ok', `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 60, cam: () => still, body: (f) => [0, 0, 0.4 - (1.2 * f) / 30], feet: 'carried', legs: 'bare'});
  t('m4 a walk straight AWAY from the lens on carried feet: FAIL with the CARRIED line', V(r) === 'FAIL' && r.lines[0].carried, `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  r = A({n: 60, cam: push, body: straight(1.2), feet: 'planted', legs: 'bare'});
  t('m5 planted feet in a walk at a camera that itself pushes in: ok', V(r) === 'ok', `${V(r)} ${r.lines[0]?.worst.toFixed(2)}`);
  let bad = 0;
  for (const [name, ok, got] of tests) { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}   [${got}]`); }
  console.log(bad ? `SELF-TEST FAIL: ${bad} of ${tests.length}` : `SELF-TEST PASS: ${tests.length} of ${tests.length} planted cases`);
  return bad ? 1 : 0;
}

const args = process.argv.slice(2);
if (args.includes('--self-test')) process.exit(selfTest());
const file = args.find((a) => !a.startsWith('--'));
if (!file) { console.log('usage: npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json [--strict] [--by-id] [--steps]   |   --self-test'); process.exit(2); }
const res = auditProbe(JSON.parse(fs.readFileSync(file, 'utf8')), args.includes('--by-id'), args.includes('--steps'));
res.out.forEach((l) => console.log(l));
process.exit(res.fail || (args.includes('--strict') && res.warn) ? 1 : 0);
