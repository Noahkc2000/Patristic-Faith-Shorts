/* CONTINUITY + COVERAGE CHECKER for a planned shot list (T4 camera upgrade 2026-12-18; CLI tools/qa_continuity.ts;
   doc docs/research/2026-12-18_UPGRADE/04_CAMERA.md §Continuity).

   Plain words: when we cut from one camera to another, the viewer's brain must keep track of where everyone is. Film
   grammar has a few rules that make that effortless: stay on one side of the line between two people talking (180°
   rule), so A always looks right and B always looks left (eyeline match); keep a walker going the same way across cuts
   (screen direction); and when cutting between two shots of the same person, move the camera at least ~30° or change the
   size clearly, or it looks like a glitch (a jump cut). This checker reads the shot list (cameras + where people stand and
   look) BEFORE anything is rendered and says which cuts break these rules — plus the channel's own rules (no faces in the
   caption band, lead room, no "school photo" rows or frontal shots, reverence on holy figures, the coverage budget).

   Evidence note (honest): the 180° rule is a convention; experiments find viewers tolerate many violations, especially
   with a strong cue (a camera move across the line, a neutral shot on the line). So line breaks are WARN, not FAIL, and
   a shot tagged 'crossLine' (visible move across), 'neutral' (on the line) or 'reverse' (deliberate) is allowed.
   Pure TypeScript (no three / react / remotion) — runs in node via `npx tsx tools/qa_continuity.ts plan.json`. */
import {Cam3, FRAME_W, V3, basisOf, dot, len, norm, projectPoint, shotHeightAt, sub, yawElevOf} from './Lens';
import {ShotSize, SIZE_ORDER, angleFromElev, reverenceIssues, sizeFromH} from './ShotPresets';

export type Actor = {
  id: string;
  /** head (eyes) position in world metres */
  head: V3;
  /** what the actor looks at: another actor id, 'camera' (direct address), a world point, or nothing */
  gazeAt?: string | V3;
  /** travel velocity (m/s) if walking/running in this shot */
  vel?: V3;
  holy?: boolean;
  /** hidden in this shot (off-screen but present — still counts for the 180° line) */
  offscreen?: boolean;
};
export type ShotEntry = {
  id: string;
  t0: number; t1: number;
  scene?: string;
  /** the camera at the start of the shot (and optionally at the end, for moves) */
  cam: Cam3 & {roll?: number};
  camEnd?: Cam3 & {roll?: number};
  actors: Actor[];
  /** the actor the shot is about (default: the first visible actor) */
  subject?: string;
  /** 'establishing' 'insert' 'pov' 'ots' 'crossLine' 'neutral' 'reverse' 'jump' 'match' 'punch' 'address' 'icon' 'callback'
      'cross' 'grief' 'prayer' 'tomb' 'cold-open' 'hook' 'payoff' */
  tags?: string[];
  /** move description (for reverence checks), e.g. 'pushIn', 'whip' */
  move?: string;
  shake?: string;
};
export type Finding = {level: 'FAIL' | 'WARN' | 'INFO'; code: string; shot: string; msg: string; fix: string};
export type Analysis = {
  shot: string; size: ShotSize; angle: string; elev: number; yaw: number; H: number; len: number;
  faces: {id: string; x: number; y: number; inFrame: boolean}[];
};

const has = (s: ShotEntry, tag: string) => (s.tags ?? []).includes(tag);
const actorOf = (s: ShotEntry, id?: string) => s.actors.find((a) => a.id === id);
const subjectOf = (s: ShotEntry) => actorOf(s, s.subject) ?? s.actors.find((a) => !a.offscreen) ?? s.actors[0];
const gazePoint = (s: ShotEntry, a: Actor): V3 | null => {
  if (!a.gazeAt || a.gazeAt === 'camera') return null;
  if (typeof a.gazeAt === 'string') return actorOf(s, a.gazeAt)?.head ?? null;
  return a.gazeAt;
};
/** side of the A→B line a camera stands on (xz plane): +1 / −1 / 0 (on the line) */
const lineSide = (A: V3, B: V3, cam: V3) => {
  const ax = B[0] - A[0], az = B[2] - A[2], cx = cam[0] - A[0], cz = cam[2] - A[2];
  const c = ax * cz - az * cx;
  const L = Math.hypot(ax, az) * Math.hypot(cx, cz) || 1;
  return Math.abs(c / L) < 0.08 ? 0 : Math.sign(c);
};
/** screen-x direction (−1 left / +1 right) of a world direction from a point, seen by a camera */
const screenDir = (cam: Cam3, from: V3, dir: V3) => {
  const B = basisOf(cam.pos, cam.target);
  const v = dot(norm(dir), B.r);
  return Math.abs(v) < 0.2 ? 0 : Math.sign(v);
};

export const analyse = (s: ShotEntry): Analysis => {
  const subj = subjectOf(s);
  const focus = subj ? subj.head : s.cam.target;          // inserts with no actor: the thing aimed at
  const H = shotHeightAt(s.cam, focus);
  const ye = yawElevOf(s.cam, focus);
  const faces = s.actors.filter((a) => !a.offscreen).map((a) => {
    const p = projectPoint(s.cam, a.head);
    return {id: a.id, x: p.xf, y: p.yf, inFrame: p.depth > 0 && p.xf > -0.02 && p.xf < 1.02 && p.yf > -0.02 && p.yf < 1.02};
  });
  const size: ShotSize = has(s, 'insert') ? 'INSERT' : sizeFromH(H);
  return {shot: s.id, size, angle: has(s, 'ots') ? 'ots' : has(s, 'pov') ? 'pov' : Math.abs(s.cam.roll ?? 0) > 3 ? 'dutch' : angleFromElev(ye.elev), elev: ye.elev, yaw: ye.yaw, H, len: s.t1 - s.t0, faces};
};

/** Run every check. Returns findings + per-shot analysis + the coverage budget. */
export const checkContinuity = (shots: ShotEntry[]) => {
  const F: Finding[] = [];
  const add = (level: Finding['level'], code: string, shot: string, msg: string, fix: string) => F.push({level, code, shot, msg, fix});
  const A = shots.map(analyse);

  shots.forEach((s, i) => {
    const a = A[i];
    const subj = subjectOf(s);
    // -- caption band: faces (MCU and closer or any face ≥ ~5 % of height) never at y 60–74 %
    for (const f of a.faces) if (f.inFrame && f.y >= 0.6 && f.y <= 0.74 && SIZE_ORDER.indexOf(a.size) >= SIZE_ORDER.indexOf('MS'))
      add('WARN', 'CAPFACE', s.id, `${f.id}'s eyes at y ${(f.y * 100).toFixed(0)} % — inside the caption band (62–72 %)`, 'raise the eye line to y 30–38 % (ShotPresets eyeY) or pull wider');
    // -- headroom: eyes too high in a medium or closer shot (the head gets cut)
    for (const f of a.faces) if (f.inFrame && f.y < 0.16 && SIZE_ORDER.indexOf(a.size) >= SIZE_ORDER.indexOf('MS') && a.size !== 'INSERT')
      add('WARN', 'HEADROOM', s.id, `${f.id}'s eyes at y ${(f.y * 100).toFixed(0)} % — the top of the head is cut off`, 'lower the eye line to y 24–38 % or pull wider (stage the two in depth)');
    // -- subject leaves the frame
    if (subj && !subj.offscreen) { const f = a.faces.find((x) => x.id === subj.id); if (f && !f.inFrame) add('FAIL', 'OFFFRAME', s.id, `the subject ${subj.id} is outside the frame`, 're-aim the camera at the subject'); }
    // -- lead room: looking/walking right while sitting right of 0.62 (or the mirror)
    if (subj && !subj.offscreen) {
      const g = gazePoint(s, subj);
      const dir = g ? sub(g, subj.head) : subj.vel;
      const f = a.faces.find((x) => x.id === subj.id);
      if (dir && f && len([dir[0], 0, dir[2]]) > 1e-3 && !has(s, 'ots')) {
        const sd = screenDir(s.cam, subj.head, dir);
        if ((sd > 0 && f.x > 0.62) || (sd < 0 && f.x < 0.38)) add('WARN', 'LEADROOM', s.id, `${subj.id} looks/moves toward the near edge (x ${(f.x * 100).toFixed(0)} %)`, 'leave space in front of the gaze: place the face on the opposite third (CameraOperator lead / ShotOpts place)');
      }
      // -- frontal "school photo": camera square to the face, not direct address / icon
      const gp = g ?? (subj.gazeAt === 'camera' ? s.cam.pos : null);
      if (gp && subj.gazeAt !== 'camera' && !has(s, 'icon') && !has(s, 'address') && !has(s, 'pov') && !has(s, 'ots')) {
        const face = norm(sub(gp, subj.head)), toCam = norm(sub(s.cam.pos, subj.head));
        const ang = (Math.acos(Math.max(-1, Math.min(1, dot([face[0], 0, face[2]], [toCam[0], 0, toCam[2]]) / (Math.hypot(face[0], face[2]) * Math.hypot(toCam[0], toCam[2]) || 1)))) * 180) / Math.PI;
        if (ang < 10) add('WARN', 'FRONTAL', s.id, `${subj.id} faces the lens square-on (${ang.toFixed(0)}° off) while talking to someone`, 'turn the camera 20–45° off the gaze (shot-design §3: yaw is not optional)');
      }
    }
    // -- rows: 3+ visible actors at almost the same depth, spread across the frame
    const vis = s.actors.filter((x) => !x.offscreen);
    if (vis.length >= 3) {
      const depths = vis.map((x) => dot(sub(x.head, s.cam.pos), basisOf(s.cam.pos, s.cam.target).f));
      const spread = Math.max(...depths) - Math.min(...depths);
      const xs = a.faces.map((f) => f.x);
      if (spread < 0.5 && Math.max(...xs) - Math.min(...xs) > 0.35) add('WARN', 'ROW', s.id, `${vis.length} people stand in a row parallel to the lens (depth spread ${spread.toFixed(2)} m)`, 'stage on a diagonal into the frame, nearest one bigger and cut by the edge (shot-design §2)');
    }
    // -- reverence
    for (const h of vis.filter((x) => x.holy)) {
      if (subj && h.id !== subj.id) continue;
      for (const m of reverenceIssues({angle: a.angle as never, size: a.size, move: s.move, shake: s.shake, roll: s.cam.roll, tags: s.tags}))
        add(/dutch|impact|worm/.test(m) ? 'FAIL' : 'WARN', 'REVERENCE', s.id, `${h.id}: ${m}`, 'use a HOLY preset (ShotPresets.HOLY)');
    }
    // -- long shots without an inner change
    if (a.len > 3.5 && !s.camEnd && !s.move) add('WARN', 'LONG', s.id, `${a.len.toFixed(1)} s with no move listed`, 'give it a move, a reveal, a rack or an actor beat (shot-design §4), or cut');
  });

  // ---- cut-to-cut checks
  for (let i = 1; i < shots.length; i++) {
    const p = shots[i - 1], s = shots[i], pa = A[i - 1], sa = A[i];
    if ((p.scene ?? '') !== (s.scene ?? '')) continue;
    const ps = subjectOf(p), ss = subjectOf(s);
    // 30° rule / jump cut: same subject, angle change < 30° AND size change < one step
    if (ps && ss && ps.id === ss.id && !has(s, 'jump') && !has(s, 'match')) {
      const d1 = norm(sub(p.camEnd?.pos ?? p.cam.pos, ps.head)), d2 = norm(sub(s.cam.pos, ss.head));
      const ang = (Math.acos(Math.max(-1, Math.min(1, dot(d1, d2)))) * 180) / Math.PI;
      const ratio = Math.max(pa.H, sa.H) / Math.max(1e-3, Math.min(pa.H, sa.H));
      if (ang < 30 && ratio < 1.45) add('WARN', 'JUMPCUT', s.id, `cut from ${p.id} to the same subject with only ${ang.toFixed(0)}° and ×${ratio.toFixed(2)} size change`, 'move the camera ≥ 30° OR change size by ≥ 1.5× (or tag jump if it is a deliberate time-jump)');
    }
    // monotone sizes: 3 shots in a row with the same size and angle class
    if (i >= 2) {
      const q = A[i - 2];
      if (q.size === pa.size && pa.size === sa.size && q.angle === pa.angle && pa.angle === sa.angle) add('WARN', 'MONOTONE', s.id, `3 shots in a row at ${sa.size} / ${sa.angle}`, 'change size or angle every cut (wide → medium → close → insert; E1 in TOP_TIER_ROADMAP)');
    }
    // big size jump without a reason
    const jump = Math.abs(SIZE_ORDER.indexOf(sa.size) - SIZE_ORDER.indexOf(pa.size));
    if (jump >= 4 && !has(s, 'punch') && !has(s, 'match') && sa.size !== 'INSERT') add('INFO', 'SIZEJUMP', s.id, `${pa.size} → ${sa.size} in one cut`, 'fine for a smash/punch on a key word (tag punch); otherwise step through a middle size');
    // screen direction for a travelling actor present in both shots
    for (const act of s.actors) {
      const pv = actorOf(p, act.id);
      if (!act.vel || !pv?.vel || has(s, 'reverse') || has(s, 'neutral')) continue;
      const d0 = screenDir(p.camEnd ?? p.cam, pv.head, pv.vel), d1 = screenDir(s.cam, act.head, act.vel);
      if (d0 !== 0 && d1 !== 0 && d0 !== d1) add('WARN', 'DIRECTION', s.id, `${act.id} travels ${d0 > 0 ? 'right' : 'left'} in ${p.id} but ${d1 > 0 ? 'right' : 'left'} here`, 'keep screen direction across the cut, or bridge with a neutral shot (walking straight at/away from the lens)');
    }
  }

  // ---- 180° line per conversation pair (A gazes at B or B at A), in time order within a scene
  const pairs = new Map<string, {a: string; b: string}>();
  shots.forEach((s) => s.actors.forEach((x) => { if (typeof x.gazeAt === 'string' && x.gazeAt !== 'camera' && actorOf(s, x.gazeAt)) { const k = [x.id, x.gazeAt].sort().join('|'); pairs.set(`${s.scene ?? ''}#${k}`, {a: [x.id, x.gazeAt].sort()[0], b: [x.id, x.gazeAt].sort()[1]}); } }));
  pairs.forEach(({a, b}, key) => {
    const scene = key.split('#')[0];
    let last: {side: number; shot: string} | null = null;
    const looks: {shot: string; who: string; dir: number}[] = [];
    for (const s of shots) {
      if ((s.scene ?? '') !== scene) continue;
      const A1 = actorOf(s, a), B1 = actorOf(s, b);
      if (!A1 || !B1 || has(s, 'insert')) continue;
      const side = lineSide(A1.head, B1.head, s.cam.pos);
      if (side === 0 || has(s, 'neutral')) { last = null; continue; }   // a neutral shot resets the line
      if (last && side !== last.side && !has(s, 'crossLine') && !has(s, 'reverse'))
        add('WARN', 'LINE', s.id, `the camera jumped across the ${a}–${b} line (from ${last.shot}): their screen sides swap`, `stay on one side of the line for the whole exchange, or tag crossLine on a shot where the camera visibly moves across, or put a neutral shot (on the line) between`);
      last = {side, shot: s.id};
      // eyeline per single: who looks which way on screen
      for (const who of [A1, B1]) {
        const other = who === A1 ? B1 : A1;
        if (who.offscreen || (subjectOf(s)?.id ?? '') !== who.id) continue;
        looks.push({shot: s.id, who: who.id, dir: screenDir(s.cam, who.head, sub(other.head, who.head))});
      }
    }
    const dirA = looks.filter((l) => l.who === a && l.dir !== 0), dirB = looks.filter((l) => l.who === b && l.dir !== 0);
    if (dirA.length && dirB.length && dirA[0].dir === dirB[0].dir)
      add('WARN', 'EYELINE', dirB[0].shot, `${a} (in ${dirA[0].shot}) and ${b} both look screen-${dirA[0].dir > 0 ? 'right' : 'left'} — they will seem to look at the same thing, not at each other`, 'mirror one of the singles to the same side of the line');
  });

  // ---- coverage budget (shot-design §8) + rhythm stats
  const sizes = new Set(A.map((x) => x.size));
  const angles = new Set(A.map((x) => x.angle));
  const lens = A.map((x) => x.len);
  const asl = lens.reduce((p, q) => p + q, 0) / Math.max(1, lens.length);
  const sd = Math.sqrt(lens.reduce((p, q) => p + (q - asl) ** 2, 0) / Math.max(1, lens.length));
  const budget = {
    shots: shots.length, asl: +asl.toFixed(2), cv: +(sd / (asl || 1)).toFixed(2), longest: +Math.max(0, ...lens).toFixed(2),
    sizes: [...sizes], angles: [...angles],
    inserts: shots.filter((s) => has(s, 'insert')).length,
    low: A.filter((x) => x.angle === 'low' || x.angle === 'worm').length, high: A.filter((x) => x.angle === 'high' || x.angle === 'overhead').length,
    povOrOts: shots.filter((s) => has(s, 'pov') || has(s, 'ots')).length,
    establishing: shots.filter((s) => has(s, 'establishing')).length,
  };
  const miss: string[] = [];
  if (sizes.size < 4) miss.push(`only ${sizes.size} shot sizes (need ≥ 4)`);
  if (angles.size < 3) miss.push(`only ${angles.size} angle types (need ≥ 3)`);
  if (budget.inserts < 2) miss.push(`${budget.inserts} inserts (need ≥ 2)`);
  if (!budget.low || !budget.high) miss.push('needs ≥ 1 LOW and ≥ 1 HIGH angle used for their meaning');
  if (!budget.povOrOts) miss.push('no POV / OTS shot');
  if (!budget.establishing) miss.push('no establishing shot (tag establishing)');
  if (asl > 2.8 || asl < 1.4) miss.push(`average shot ${asl.toFixed(2)} s (target 1.8–2.8)`);
  if (budget.cv < 0.2 && shots.length > 6) miss.push(`shot lengths too even (CV ${budget.cv}) — vary long-short-short-long`);
  for (const m of miss) add('WARN', 'BUDGET', '—', m, 'shot-design §8 coverage budget');
  return {findings: F, analysis: A, budget};
};

/** Top-down ASCII blocking map of one shot (actors = letters, camera = C, gaze arrows as '>' marks) — for shot lists. */
export const blockingAscii = (s: ShotEntry, cols = 44, rows = 18, span = 8) => {
  const g: string[][] = Array.from({length: rows}, () => Array(cols).fill('·'));
  const pts = [...s.actors.map((a) => a.head), s.cam.pos];
  const cx = pts.reduce((p, q) => p + q[0], 0) / pts.length, cz = pts.reduce((p, q) => p + q[2], 0) / pts.length;
  const put = (p: V3, ch: string) => {
    const c = Math.round(((p[0] - cx) / span + 0.5) * (cols - 1)), r = Math.round(((p[2] - cz) / span + 0.5) * (rows - 1));
    if (r >= 0 && r < rows && c >= 0 && c < cols) g[r][c] = ch;
  };
  // the camera's aim ray
  for (let k = 0.2; k < 1; k += 0.1) put([s.cam.pos[0] + (s.cam.target[0] - s.cam.pos[0]) * k, 0, s.cam.pos[2] + (s.cam.target[2] - s.cam.pos[2]) * k], '.');
  s.actors.forEach((a) => put(a.head, a.id[0].toUpperCase()));
  put(s.cam.pos, 'C');
  return `${s.id}  (x → right, z ↓ toward the default camera; ${span} m across)\n` + g.map((r) => r.join('')).join('\n');
};
export const FRAME_WIDTH = FRAME_W;
