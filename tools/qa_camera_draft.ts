/* qa_camera_draft.ts — the camera check for the DRAFT of a new video (stage 5, the camera, 2026-12-25).

   GL=angle node tools/probe_scene.mjs <Comp> --every 1                  (the probe: the camera, the people, the feet, every frame)
   npx tsx tools/qa_camera_draft.ts out/qa/<Comp>_probe.json --plan docs/<video>/camera_plan.json [--cuts 64,945] [--json] [--out file.json]
   npx tsx tools/qa_camera_draft.ts --video <video> --comp <Comp> [--probe file] [--out file.json]   (finds both files by their usual names)
   npx tsx tools/qa_camera_draft.ts --self-test

   PLAIN WORDS. A new video writes its camera plan before any scene code (docs/<video>/camera_plan.json, checked on paper by
   `python tools/camera_pick.py check`). This tool then looks at what the camera REALLY does in the draft and compares.
   It cuts the probe into shots (tools/shots_from_probe.ts), measures every shot, and
     FAILS   REASON      a shot whose camera moves and no row of the plan gives it a reason (12 letters or more)
             HOLY-MOVE   a shot with a holy figure whose camera goes faster than 2.0 m/s, punches in, whips, or shakes
             HOLY-HIGH   a shot that looks DOWN on a holy figure (15 degrees or more, the lens above the eyes or tilted down)
             CUT         the person the shot is about is cut by the edge of the picture for 0.3 s or more while the camera moves:
                         he was whole and the move cuts him, or the shot ends (or never leaves) with him cut
             PLAN        the plan does not pass its own check on paper, or could not be read
             SLIDE       a walker's planted foot slides while the camera travels with him (measured by tools/qa_walk.ts)
     WARNS   ENTERS      the person comes in or goes out over the edge for 0.4 s or more (a reveal does this: look at it)
             STILL       more than half of the shots stand still (from 4 shots)
             ONE MOVE    one kind of move carries more than 40 % of the shots (from 4 shots)
             COUNT       the plan and the picture do not have the same number of shots
             MISMATCH    the plan says one move and the picture makes another
             UNSEEN      the shot is held as holy and no person in it can be measured: look yourself whether the camera looks down

   WHO IS HOLY. A shot is treated as holy when its row of the plan names a holy person, when the row says "holy": a name,
   when the row has no `holy` field at all,
   when the row's beat has only "he", "she" or a title and nobody has written "holy": "none" (the safe side: the same
   lists as tools/picture_pick.py), or when the scene itself gives a person a holy name (peter, st_nicholas, gabriel, not only jesus)
   in ANY frame of the shot. When only the plan says holy, the angle is measured against EVERY person in the shot: the tool cannot
   know which of them it is.

   NOT USED. A video with no docs/<video>/camera_plan.json prints "not used" and passes: every finished video.

   LIMITS, said plainly: the probe has no camera roll, so a tilted (dutch) camera cannot be seen here; a cut between two
   shots that share one camera needs --cuts; a shot drawn only in 2D has no camera record and is skipped; the reason is
   checked for being there, never for being good. */
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import {spawnSync} from 'child_process';
import {Cam3, V3, basisOf, dist, dot, norm, projectPoint, sub} from '../src/engine/camera/Lens';
import {CAM_SPEED} from '../src/engine/camera/CameraStd';
import {namesHoly} from '../src/engine/camera/Recipes';

const ROOT = path.resolve(__dirname, '..');
const argv = process.argv.slice(2);
const opt = (k: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const D2R = Math.PI / 180, W = 1080, H = 1920;
type Rep = {rid: string; part: string; info: Record<string, unknown>; scr: Record<string, [number, number]>};
type Probe = {comp: string; fps: number; every: number; frames: Record<string, Rep[]>; cams: Record<string, {cam: Cam3; chars: {id: string; pos: V3; h: number}[]}[]>};
type Shot = {id: string; t0: number; t1: number; cam: Cam3; camEnd?: Cam3; subject?: string; move?: string; actors?: {id: string; holy?: boolean}[]};
type Row = {id: string; holy: string; move: string | null; why_ok: boolean};
export type DraftLine = {shot: string; t0: number; t1: number; made: string; planned: string | null; holy: boolean; top: number; fails: string[]; warns: string[]};
export type DraftResult = {used: boolean; pass: boolean; shots: number; rows: number; fails: string[]; warns: string[]; lines: DraftLine[]; out: string[]};

const run = (cmd: string, args: string[]) => {
  const r = spawnSync(cmd, args, {cwd: ROOT, encoding: 'utf-8', shell: process.platform === 'win32', env: {...process.env, PYTHONUTF8: '1', PYTHONIOENCODING: 'utf-8'}, maxBuffer: 64 * 1024 * 1024});
  return {code: r.status ?? 1, out: (r.stdout || '') + (r.stderr || '')};
};
const q = (s: string) => (process.platform === 'win32' ? `"${s}"` : s);

/** the families the when-table's moves fall into: what a measurement can tell apart */
const FAMILY: Record<string, string> = {hold: 'hold', 'rack focus': 'hold', 'slow push in': 'push in', 'punch in': 'push in', 'dolly zoom': 'push in', 'pull out': 'pull out',
  'follow behind': 'follow', 'follow lead': 'follow', 'follow beside': 'follow', 'pan with': 'pan', 'pan reveal': 'pan', 'whip pan': 'pan', 'tilt up': 'tilt', 'crane up': 'crane', arc: 'arc',
  'enter by a doorway': 'push in', handheld: 'hold'};

/** what one shot's camera really does, from the probe's record */
function measure(P: Probe, s: Shot, watch: string[]) {
  const fps = P.fps, fs_ = Object.keys(P.cams).map(Number).filter((f) => f / fps >= s.t0 - 1e-6 && f / fps < s.t1 - 1e-6).sort((a, b) => a - b);
  const rec = (f: number) => P.cams[String(f)][0], cam = (f: number) => rec(f).cam;
  const man = (f: number, id?: string) => rec(f).chars.find((c) => c.id === id), eyeOf = (f: number, id?: string): V3 | null => { const c = man(f, id); return c ? [c.pos[0], c.pos[1] + 1.5, c.pos[2]] : null; };
  const subj = (f: number) => man(f, s.subject), eye = (f: number) => eyeOf(f, s.subject);
  let top = 0, turn = 0, travel = 0, turned = 0, rev = 0, lastSide = 0;
  for (let i = 1; i < fs_.length; i++) {
    const a = cam(fs_[i - 1]), b = cam(fs_[i]), dt = (fs_[i] - fs_[i - 1]) / fps, d = dist(a.pos, b.pos);
    const ang = Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(a.target, a.pos)), norm(sub(b.target, b.pos)))))) / D2R;
    top = Math.max(top, d / dt); turn = Math.max(turn, ang / dt); travel += d; turned += ang;
    // a shake: the lens goes from side to side. Count how often its sideways step changes direction.
    const side = dot(sub(b.pos, a.pos), basisOf(a.pos, a.target).r) + dot(norm(sub(b.target, b.pos)), basisOf(a.pos, a.target).r) * 2;
    if (Math.abs(side) > 0.0015) { const sg = Math.sign(side); if (lastSide && sg !== lastSide) rev++; lastSide = sg; }
  }
  const dur = Math.max(1 / fps, s.t1 - s.t0), f0 = fs_[0], f1 = fs_[fs_.length - 1], c0 = cam(f0), c1 = cam(f1), lens = Math.abs(c1.fov - c0.fov);
  // seen from above or below, and the size of the picture at the person, frame by frame
  let elevHi = -99, tiltHi = -99, punch = 1, seen = false; const headAt: ('in' | 'part' | 'out')[] = []; const Hs: {t: number; H: number}[] = [];
  const moves = travel > 0.15 || turned > 2 || lens > 1;
  for (const f of fs_) {
    const c = cam(f), e = eye(f);
    // from how far above: against every person the caller asks about (the holy people, or else the one the shot is about)
    for (const id of watch) {
      const w = eyeOf(f, id); if (!w) continue;
      const pr = projectPoint(c, w);
      if (pr.depth > 0.2 && pr.x > -200 && pr.x < W + 200 && pr.y > -300 && pr.y < H + 300) {
        elevHi = Math.max(elevHi, Math.asin(Math.max(-1, Math.min(1, (c.pos[1] - w[1]) / Math.max(1e-6, dist(c.pos, w))))) / D2R);
        tiltHi = Math.max(tiltHi, Math.asin(Math.max(-1, Math.min(1, -norm(sub(c.target, c.pos))[1]))) / D2R);
        seen = true;
      }
    }
    if (e) {
      const pr = projectPoint(c, e);
      if (pr.depth > 0.2 && pr.x > -200 && pr.x < W + 200 && pr.y > -300 && pr.y < H + 300) Hs.push({t: f / fps, H: 2 * pr.depth * Math.tan((c.fov * D2R) / 2)});
      // the head of the rig that stands where this person stands
      const feet = projectPoint(c, subj(f)!.pos), reps = P.frames[String(f)] || [];
      let best: Rep | null = null, bd = 1e9;
      for (const r of reps) if (r.part === 'rig') { const x = Number(r.info.x ?? r.scr?.foot?.[0]), y = Number(r.info.y ?? r.scr?.foot?.[1]), dd = Math.hypot(x - feet.x, y - feet.y); if (dd < bd) { bd = dd; best = r; } }
      const head = best && bd < 160 ? reps.find((r) => r.rid === best!.rid && r.part === 'head') : null;
      if (head && head.scr.t && head.scr.b && head.scr.c && head.scr.r) {
        const hw = Math.abs(head.scr.r[0] - head.scr.c[0]), x0 = head.scr.c[0] - hw, x1 = head.scr.c[0] + hw, y0 = head.scr.t[1], y1 = head.scr.b[1];
        const inside = x1 > 0 && x0 < W && y1 > 0 && y0 < H;
        headAt.push(!inside ? 'out' : x0 < 0 || x1 > W || y0 < 0 || y1 > H ? 'part' : 'in');      // 'part' = the edge cuts the head
      } else headAt.push('out');
    } else headAt.push('out');
  }
  // A head cut by the edge is one of two things. CUT: he was whole in the picture and the move cuts him, or the shot ends (or
  // never leaves) with him cut. ENTERS: he comes in over the edge and is whole afterwards, or he was whole and goes out
  // over it: that is how a reveal and an exit look, and it is only worth a warning when half a face is seen for long.
  let cutWorst = 0, cutAt = -1, enterWorst = 0, enterAt = -1;
  for (let i = 0; i < headAt.length; i++) {
    if (headAt[i] !== 'part') continue;
    let j = i; while (j + 1 < headAt.length && headAt[j + 1] === 'part') j++;
    const n = j - i + 1, before = headAt.slice(0, i).includes('in'), after = headAt.slice(j + 1).includes('in'), atEnd = j === headAt.length - 1;
    const isCut = (before && after) || atEnd;
    if (isCut) { if (n > cutWorst) { cutWorst = n; cutAt = fs_[j]; } } else if (n > enterWorst) { enterWorst = n; enterAt = fs_[j]; }
    i = j;
  }
  for (let i = 0; i < Hs.length; i++) for (let j = i + 1; j < Hs.length && Hs[j].t - Hs[i].t <= 0.6 + 1e-6; j++) punch = Math.min(punch, Hs[j].H / Hs[i].H);
  // which move it is
  const e0 = eye(f0), e1 = eye(f1), walked = e0 && e1 ? dist(e0, e1) : 0, d0 = e0 ? dist(c0.pos, e0) : 0, d1 = e1 ? dist(c1.pos, e1) : 0, rise = c1.pos[1] - c0.pos[1];
  // nearer by how much, and round the person by how many degrees (seen from above)
  const nearer = d0 && d1 ? d0 - d1 : 0;
  const round = e0 && e1 ? Math.abs((((Math.atan2(c1.pos[0] - e1[0], c1.pos[2] - e1[2]) - Math.atan2(c0.pos[0] - e0[0], c0.pos[2] - e0[2])) / D2R + 540) % 360) - 180) : 0;
  let made = 'hold';
  if (moves) {
    if (walked > 1 && travel > 0.5 * walked) made = 'follow';
    else if (travel < 0.3 && turned > 2) { const a = norm(sub(c0.target, c0.pos)), b = norm(sub(c1.target, c1.pos)); made = Math.abs(b[1] - a[1]) > Math.hypot(b[0] - a[0], b[2] - a[2]) ? 'tilt' : 'pan'; }
    else if (rise > 0.5 && rise > 0.5 * travel) made = 'crane';
    else if (d0 && d1 && (d1 < d0 * 0.9 || (lens > 1 && c1.fov < c0.fov) || (nearer > 0.15 && nearer > 0.6 * travel))) made = 'push in';
    else if (d0 && d1 && (d1 > d0 * 1.1 || (lens > 1 && c1.fov > c0.fov) || (-nearer > 0.15 && -nearer > 0.6 * travel))) made = 'pull out';
    else if (d0 && d1 && travel > 0.3 && round > 4) made = 'arc';
    else if (travel > 0.15 && !d0) made = dot(sub(c1.pos, c0.pos), norm(sub(c0.target, c0.pos))) > 0 ? 'push in' : 'pull out';
    else made = 'move';
  }
  const every = P.every || 1;
  return {frames: fs_, f0, f1, dur, top, turn, travel, turned, lens, moves, made, elevHi, tiltHi, punch, shake: rev / dur, cutSec: (cutWorst * every) / fps, cutAt, enterSec: (enterWorst * every) / fps, enterAt, sees: seen};
}

export function auditDraft(P: Probe, shots: Shot[], plan: {shots?: Record<string, unknown>[]} | null, rows: Row[], walk: {verdict: string; from: number; to: number; worst: number; seed: number}[]): DraftResult {
  const F: string[] = [], Wn: string[] = [], lines: DraftLine[] = [], out: string[] = [];
  const pl = plan?.shots ?? [], timed = pl.length > 0 && pl.every((r) => Array.isArray(r.at) && (r.at as unknown[]).length === 2);
  const rowOf = (i: number, s: Shot): number => {
    if (!timed) return i < pl.length ? i : -1;
    let best = -1, ov = 0;
    pl.forEach((r, k) => { const [a, b] = r.at as [number, number], o = Math.min(b, s.t1) - Math.max(a, s.t0); if (o > ov) { ov = o; best = k; } });
    return best;
  };
  out.push(`CAMERA DRAFT ${P.comp}: ${shots.length} shot(s) in the picture, ${pl.length} row(s) in the plan (matched by ${timed ? 'their times' : 'their order'})`);
  if (shots.length !== pl.length) Wn.push(`COUNT    the plan has ${pl.length} row(s) and the picture has ${shots.length} shot(s): ${timed ? 'matched by time' : 'matched in order, so a missing row shifts every later one (give each row "at": [from, to] in seconds, or --cuts)'}`);
  const made: string[] = [];
  shots.forEach((s, i) => {
    // a holy person anywhere in the shot makes it a holy shot, and the angle is then measured against THAT person
    const inShot = [...new Set(Object.keys(P.cams).map(Number).filter((f) => f / P.fps >= s.t0 - 1e-6 && f / P.fps < s.t1 - 1e-6).flatMap((f) => P.cams[String(f)][0].chars.map((c) => c.id)))];
    const holyIds = [...new Set([...(s.actors ?? []).filter((a) => a.holy).map((a) => a.id), ...inShot.filter((id) => namesHoly(id.replace(/[_\-0-9]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2')))])], sceneHoly = holyIds.length > 0;
    const k = rowOf(i, s), row = k >= 0 ? rows[k] : undefined, m = measure(P, s, sceneHoly ? holyIds : row && row.holy !== 'no' ? inShot : s.subject ? [s.subject] : []), prow = k >= 0 ? pl[k] : undefined, fails: string[] = [], warns: string[] = [];
    const holy = sceneHoly || (!!row && row.holy !== 'no');
    const name = `${String(prow?.id ?? row?.id ?? s.id.split(' ')[0])} (${s.t0.toFixed(2)} to ${s.t1.toFixed(2)} s)`;
    if (m.moves && !(row && row.why_ok)) fails.push(`REASON   ${name}: the camera makes a ${m.made} (${m.travel.toFixed(1)} m, ${m.turned.toFixed(0)} degrees) and ${row ? 'its row of the plan gives no reason' : 'the plan has no row for it'}`);
    if (holy) {
      const who = sceneHoly ? 'a holy figure is in the scene' : row!.holy === 'maybe' ? 'the beat says only he, she or a title, and nobody wrote "holy": "none"' : row!.holy === 'unsaid' ? 'the row does not say who is in the picture: write "holy": "none" if nobody holy is' : row!.holy === '?' ? 'its row cannot be read, so it is treated as holy' : 'the plan says who is holy here';
      if (m.top > CAM_SPEED.holy + 0.05) fails.push(`HOLY-MOVE ${name}: the camera reaches ${m.top.toFixed(2)} m/s; with a holy figure the limit is ${CAM_SPEED.holy} (${who})`);
      if (m.punch < 0.8) fails.push(`HOLY-MOVE ${name}: a punch-in (the picture closes to ${Math.round(m.punch * 100)} % within 0.6 s) on a holy figure: use a slow push or hold (${who})`);
      if (m.turn > 70) fails.push(`HOLY-MOVE ${name}: the camera whips round at ${m.turn.toFixed(0)} degrees a second on a holy figure (${who})`);
      if (m.shake > 5) fails.push(`HOLY-MOVE ${name}: the camera shakes (${m.shake.toFixed(0)} changes of direction a second) on a holy figure (${who})`);
      const down = Math.max(m.elevHi, m.tiltHi);
      if (m.sees && down >= 15) fails.push(`HOLY-HIGH ${name}: the camera looks DOWN on a holy figure by ${down.toFixed(0)} degrees: bring it level or below the eyes (${who})`);
      if (!m.sees && row?.holy !== 'unsaid') warns.push(`UNSEEN   ${name}: the shot is held as holy, and no person in it can be measured: look yourself that the camera is level or low (${who})`);
      if (row && row.move && ['punch in', 'whip pan', 'handheld', 'dolly zoom', 'crane up'].includes(row.move)) fails.push(`HOLY-MOVE ${name}: the plan itself asks for "${row.move}" on a holy figure`);
    }
    if (m.moves && m.cutSec >= 0.3) fails.push(`CUT      ${name}: the person the shot is about is cut by the edge of the picture for ${m.cutSec.toFixed(1)} s (to frame ${m.cutAt}) while the camera moves: he was whole and the move cuts him, or the shot ends with him cut`);
    if (m.moves && m.enterSec >= 0.4) warns.push(`ENTERS   ${name}: the person comes in (or goes out) over the edge of the picture for ${m.enterSec.toFixed(1)} s (to frame ${m.enterAt}): half a head is seen that long. Look at it; a back view, a smaller figure or a detail that is ON the person avoids it`);
    for (const w of walk) if (w.verdict === 'FAIL' && w.to >= m.f0 && w.from <= m.f1) {
      if (m.travel > 0.5) fails.push(`SLIDE    ${name}: a walker (seed ${w.seed}) slides ${w.worst.toFixed(1)} px a frame while the camera travels with him: plant the feet through this shot's camera (routePlace3) or use the planned walk`);
      else warns.push(`SLIDE    ${name}: the walk check FAILS a walker here (seed ${w.seed}, ${w.worst.toFixed(1)} px a frame) under a camera that stands: see tools/qa_walk.ts`);
    }
    const planned = row?.move ?? null;
    if (planned && FAMILY[planned] && m.made !== 'move' && FAMILY[planned] !== m.made && !(FAMILY[planned] === 'hold' && !m.moves)) warns.push(`MISMATCH ${name}: the plan says "${planned}" and the picture makes a ${m.made}`);
    made.push(m.made);
    lines.push({shot: name, t0: s.t0, t1: s.t1, made: m.made, planned, holy, top: m.top, fails, warns});
    out.push(`  ${fails.length ? 'FAIL' : warns.length ? 'WARN' : 'ok  '}  ${name}  ${m.made}${planned ? ` (plan: ${planned})` : ' (no row)'}${holy ? '  HOLY' : ''}  top ${m.top.toFixed(2)} m/s, travel ${m.travel.toFixed(1)} m${m.sees ? `, the lens ${m.elevHi >= 0 ? `${m.elevHi.toFixed(0)} degrees above` : `${(-m.elevHi).toFixed(0)} degrees below`} the eyes` : ''}`);
    for (const x of fails) out.push(`        FAIL  ${x}`);
    for (const x of warns) out.push(`        WARN  ${x}`);
    F.push(...fails); Wn.push(...warns);
  });
  const n = made.length;
  if (n >= 4) {
    const still = made.filter((x) => x === 'hold').length;
    if (still / n > 0.5) Wn.push(`STILL    ${still} of ${n} shots stand still (${Math.round((100 * still) / n)} %): more than half`);
    for (const k of [...new Set(made)].filter((x) => x !== 'hold')) { const c = made.filter((x) => x === k).length; if (c / n > 0.4) Wn.push(`ONE MOVE "${k}" carries ${c} of ${n} shots (${Math.round((100 * c) / n)} %): over 40 %, it stops meaning anything`); }
  }
  for (const x of Wn.filter((w) => /^(COUNT|STILL|ONE MOVE)/.test(w))) out.push(`  WARN  ${x}`);
  out.push(`RESULT  camera draft: ${F.length ? 'FAIL' : 'PASS'} (${n} shot(s), ${F.length} FAIL, ${Wn.length} WARN)`);
  return {used: true, pass: !F.length, shots: n, rows: pl.length, fails: F, warns: Wn, lines, out};
}

/** the whole run on files: cut the probe into shots, read the plan, measure the feet, audit */
function auditFiles(probeFile: string, planFile: string, cuts?: string): DraftResult {
  const bad = (what: string): DraftResult => ({used: true, pass: false, shots: 0, rows: 0, fails: [what], warns: [], lines: [], out: [`  FAIL  ${what}`, 'RESULT  camera draft: FAIL (0 shot(s), 1 FAIL, 0 WARN)']});
  const read = (f: string): unknown => { try { return JSON.parse(fs.readFileSync(f, 'utf-8').replace(/^\uFEFF/, '')); } catch (e) { return e instanceof Error ? e : new Error('?'); } };
  const P = read(probeFile) as Probe, plan = read(planFile) as {shots?: Record<string, unknown>[]};
  if (P instanceof Error) return bad(`PROBE    ${probeFile} cannot be read (${P.message.slice(0, 90)}): probe the scene again`);
  if (plan instanceof Error) return bad(`PLAN     ${planFile} cannot be read (${plan.message.slice(0, 90)}): put the commas and quotes right`);
  if (!plan || !Array.isArray(plan.shots) || !plan.shots.length) return bad(`PLAN     ${planFile} has no \`shots\` list (python tools/camera_pick.py check --template prints a good one)`);
  plan.shots = plan.shots.map((r) => (r && typeof r === 'object' ? r : {}));
  if (!P.cams || !Object.keys(P.cams).length) return {used: true, pass: true, shots: 0, rows: 0, fails: [], warns: [], lines: [], out: [`CAMERA DRAFT ${P.comp}: the probe has no 3D camera record (a video drawn only in 2D): nothing to measure`, 'RESULT  camera draft: PASS (0 shot(s), 0 FAIL, 0 WARN)']};
  const tmp = path.join(os.tmpdir(), `camdraft_${process.pid}_${path.basename(probeFile)}.shots.json`);
  const sh = run('npx', ['tsx', 'tools/shots_from_probe.ts', q(probeFile), '--out', q(tmp), ...(cuts ? ['--cuts', cuts] : [])]);
  if (!fs.existsSync(tmp)) throw new Error(`tools/shots_from_probe.ts wrote no shot table:\n${sh.out.slice(-600)}`);
  const shots: Shot[] = JSON.parse(fs.readFileSync(tmp, 'utf-8')); fs.unlinkSync(tmp);
  const ck = run('python', ['tools/camera_pick.py', 'check', q(planFile), '--json']);
  let rows: Row[] = []; let planPass = false;
  try { const j = JSON.parse(ck.out.trim().split('\n').filter((l) => l.startsWith('{')).pop() || '{}'); rows = j.rows || []; planPass = j.pass === true; } catch { /* rows stay empty: every moving shot then fails REASON */ }
  const wk = run('npx', ['tsx', 'tools/qa_walk.ts', q(probeFile)]);
  const walk = [...wk.out.matchAll(/^\s+(ok|WARN|FAIL)\s+person seed (\S+)\s+frames (\d+)-(\d+) worst planted-foot slide ([\d.]+) px\/frame/gm)].map((m) => ({verdict: m[1], seed: Number(m[2]), from: Number(m[3]), to: Number(m[4]), worst: Number(m[5])}));
  const res = auditDraft(P, shots, plan, rows, walk);
  if (!planPass) {
    const what = `PLAN     the plan itself does not pass on paper: python tools/camera_pick.py check ${path.relative(ROOT, planFile).replace(/\\/g, '/')}`;
    res.fails.push(what); res.pass = false; res.out.splice(1, 0, `  FAIL  ${what}`); res.out[res.out.length - 1] = `RESULT  camera draft: FAIL (${res.shots} shot(s), ${res.fails.length} FAIL, ${res.warns.length} WARN)`;
  }
  if ((P.every || 1) > 1) res.out.splice(1, 0, `  (probed every ${P.every} frames: a foot slide is measured exactly only with --every 1)`);
  return res;
}

/* ------------------------------------------------------------------------------------------------ the self-test */
function selfTest(): number {
  const r1 = (v: number) => Math.round(v * 10) / 10, r3 = (v: number) => Math.round(v * 1000) / 1000;
  type Man = {id: string; seed: number; at: (i: number) => V3; walks?: boolean; slip?: number};
  type Spec = {n: number; cam: (i: number) => Cam3; men: Man[]};
  const build = (specs: Spec[]): Probe => {
    const frames: Record<string, Rep[]> = {}, cams: Probe['cams'] = {}; let f = 0;
    for (const sp of specs) {
      const land: Record<string, (V3 | null)[]> = {}, since: Record<string, number[]> = {};
      for (let i = 0; i < sp.n; i++, f++) {
        const c0 = sp.cam(i), c: Cam3 = {pos: c0.pos.map(r3) as V3, target: c0.target.map(r3) as V3, fov: c0.fov}, reps: Rep[] = [];
        const scr = (p: V3): [number, number] => { const P_ = projectPoint(c, p); return [r1(P_.x), r1(P_.y)]; };
        for (const m of sp.men) {
          const B = m.at(i), N = m.at(i + 1), dv = [N[0] - B[0], 0, N[2] - B[2]], L = Math.hypot(dv[0], dv[2]) || 1, dir = [dv[0] / L, 0, dv[2] / L], right = basisOf(c.pos, c.target).r;
          const scale = 960 / (Math.tan((c.fov * D2R) / 2) * Math.max(0.3, projectPoint(c, B).depth)) / 400, rid = `r${m.seed}`, root = scr(B);
          land[m.id] = land[m.id] || [null, null]; since[m.id] = since[m.id] || [0, 0];
          const pl = [0, 1].map((k2) => (m.walks ? (i + (k2 ? 8 : 0)) % 15 < 9 : true));
          const ft = [0, 1].map((k2) => {
            const sd = k2 ? 1 : -1, under: V3 = [B[0] + right[0] * 0.13 * sd, B[1], B[2] + right[2] * 0.13 * sd];
            if (!m.walks) return under;
            if (!pl[k2]) { land[m.id][k2] = null; return under; }
            if (!land[m.id][k2]) { land[m.id][k2] = under; since[m.id][k2] = 0; } else since[m.id][k2]++;
            const sl = (m.slip ?? 0) * since[m.id][k2];
            return [land[m.id][k2]![0] + dir[0] * sl, land[m.id][k2]![1], land[m.id][k2]![2] + dir[2] * sl] as V3;
          });
          const eye: V3 = [B[0], B[1] + 1.5, B[2]], side = scr([eye[0] + right[0] * 0.24, eye[1], eye[2] + right[2] * 0.24]);
          reps.push({rid, part: 'rig', info: {seed: m.seed, robe: '#445566', scale, turn: 0, x: root[0], y: root[1]}, scr: {foot: root}},
            {rid, part: 'feet', info: {seed: m.seed, scale, pl: pl[0], pr: pl[1], planned: !!m.walks, walking: false, legs: 'bare'}, scr: {fl: scr(ft[0]), fr: scr(ft[1])}},
            {rid, part: 'head', info: {back: false}, scr: {c: scr(eye), r: side, t: scr([B[0], B[1] + 1.92, B[2]]), b: scr([B[0], B[1] + 1.28, B[2]])}});
        }
        frames[String(f)] = reps; cams[String(f)] = [{cam: c, chars: sp.men.map((m) => ({id: m.id, pos: m.at(i).map(r3) as V3, h: 1.75}))}];
      }
    }
    return {comp: 'self-test', fps: 30, every: 1, frames, cams};
  };
  const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };
  // each shot stands in its own far place, so the camera jumps at every cut and the people change
  const walkAt = (x: number, v: number) => (i: number): V3 => [x, 0, -(v * i) / 30], stand = (x: number, z = 0) => (): V3 => [x, 0, z];
  const behind = (x: number, v: number) => (i: number): Cam3 => ({pos: [x, 1.7, 4.5 - (v * i) / 30], target: [x, 1.3, -(v * i) / 30], fov: 46});
  const still = (x: number, y = 1.4, d = 5): Cam3 => ({pos: [x, y, d], target: [x, 1.3, 0], fov: 40});
  const S = {
    follow: {n: 90, cam: behind(0, 1), men: [{id: 'anna', seed: 11, at: walkAt(0, 1), walks: true}]} as Spec,
    noReason: {n: 60, cam: (i: number) => ({pos: [40, 1.4, 6 - 1.5 * ease(i / 59)], target: [40, 1.3, 0], fov: 40}), men: [{id: 'ben', seed: 12, at: stand(40)}]} as Spec,
    holyFast: {n: 60, cam: (i: number) => ({pos: [80, 1.3, 7 - 4.2 * ease(i / 30)], target: [80, 1.4, 0], fov: 40}), men: [{id: 'jesus', seed: 13, at: stand(80)}]} as Spec,
    holyHigh: {n: 60, cam: () => ({pos: [120, 4.2, 4], target: [120, 1.3, 0], fov: 40}), men: [{id: 'cara', seed: 14, at: stand(120)}]} as Spec,
    // he stands whole in the middle and the camera slides off until the edge cuts his head: the shot ends with him cut
    cut: {n: 60, cam: (i: number) => ({pos: [160.9 + 0.62 * ease(i / 40), 1.5, 3], target: [160.9 + 0.62 * ease(i / 40), 1.4, 0], fov: 40}), men: [{id: 'dan', seed: 15, at: stand(160.9)}]} as Spec,
    // the camera slides along a wall: he comes in over one edge, is whole, and goes out over the other (a reveal and an exit)
    enter: {n: 90, cam: (i: number) => ({pos: [400 + 2.4 * ease(i / 89), 1.5, 3], target: [400 + 2.4 * ease(i / 89), 1.4, 0], fov: 40}), men: [{id: 'gil', seed: 21, at: stand(401.2)}]} as Spec,
    slide: {n: 90, cam: behind(200, 1), men: [{id: 'eli', seed: 16, at: walkAt(200, 1), walks: true, slip: 0.02}]} as Spec,
    holdA: {n: 45, cam: () => still(240), men: [{id: 'fay', seed: 17, at: stand(240)}]} as Spec,
    holdB: {n: 45, cam: () => still(280), men: [{id: 'gus', seed: 18, at: stand(280)}]} as Spec,
    holdC: {n: 45, cam: () => still(320), men: [{id: 'hal', seed: 19, at: stand(320)}]} as Spec,
    holyCalm: {n: 60, cam: (i: number) => ({pos: [360, 1.25, 5 - 0.4 * ease(i / 59)], target: [360, 1.45, 0], fov: 34}), men: [{id: 'jesus', seed: 20, at: stand(360)}]} as Spec,
  };
  const row = (id: string, beat: string, move: string, why: string, holy?: string) => ({id, beat, ...(holy ? {holy} : {}), size: 'FS', angle: 'eye', lens: 35, move, seconds: 3, why});
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'camdraft_'));
  const go = (name: string, specs: Spec[], shots: Record<string, unknown>[] | null) => {
    const pf = path.join(tmp, `${name}_probe.json`), lf = path.join(tmp, `${name}_plan.json`);
    fs.writeFileSync(pf, JSON.stringify(build(specs)));
    if (shots) fs.writeFileSync(lf, JSON.stringify({video: name, shots}));
    return shots ? auditFiles(pf, lf) : null;
  };
  const tests: [string, boolean, string][] = [], t = (n: string, ok: boolean, got = '') => tests.push([n, ok, got]);
  const has = (r: DraftResult, re: RegExp) => r.fails.some((x) => re.test(x)), hasW = (r: DraftResult, re: RegExp) => r.warns.some((x) => re.test(x));

  // 1. a clean draft: a follow with a reason, two holds, a calm slow push on a holy figure
  const good = go('good', [S.follow, S.holdA, S.holyCalm, S.holdB], [
    row('s1', 'A servant walks down the hallway to the last door.', 'follow behind', 'We go with him and do not know what waits behind the door.', 'none'),
    row('s2', 'The room is empty.', 'hold', 'Nothing moves: the room is waiting for him.', 'none'),
    row('s3', 'Jesus speaks.', 'slow push in', 'He speaks: we come a hand nearer by the key word, level and calm.'),
    row('s4', 'The servant listens.', 'hold', 'He does not dare to move while the Lord speaks.', 'none')])!;
  t('a clean draft passes', good.pass && good.shots === 4, good.out.join(' | ').slice(0, 400));
  t('the follow is measured as a follow', good.lines[0]?.made === 'follow', good.lines[0]?.made);
  t('the slow push on the holy figure is seen as holy and passes', good.lines[2]?.holy === true && !good.lines[2]?.fails.length, JSON.stringify(good.lines[2]));
  t('a slow push of 8 % is named a push in, not an arc', good.lines[2]?.made === 'push in', good.lines[2]?.made);

  // 2. every fault in one draft
  const bad = go('bad', [S.follow, S.noReason, S.holyFast, S.holyHigh, S.cut, S.slide, S.holdA, S.holdB, S.holdC], [
    row('s1', 'A servant walks down the hallway.', 'follow behind', 'We go with him and do not know what waits.', 'none'),
    row('s2', 'The man sees the letter.', 'slow push in', '', 'none'),
    row('s3', 'Jesus answers.', 'slow push in', 'He answers: we come nearer on the key word.'),
    row('s4', 'He rose.', 'hold', 'A held frame: the tomb is empty and nothing needs to move.'),
    row('s5', 'A man waits by the wall.', 'pan with', 'The camera passes along the wall to find him waiting there.', 'none'),
    row('s6', 'A boy runs down the hallway.', 'follow behind', 'We run after the boy and cannot see past him.', 'none'),
    row('s7', 'The door.', 'hold', 'The door stays shut: a held frame.', 'none'),
    row('s8', 'The lamp.', 'hold', 'The lamp burns on: a held frame.', 'none'),
    row('s9', 'The jar.', 'hold', 'The jar stands where it stood: a held frame.', 'none')])!;
  t('all nine shots are found', bad.shots === 9, String(bad.shots));
  t('REASON: a push with an empty why FAILS', has(bad, /^REASON\s+s2/), bad.fails.join(' | ').slice(0, 300));
  t('HOLY-MOVE: 4 m in a second on a holy figure FAILS (speed)', has(bad, /^HOLY-MOVE s3.*m\/s/));
  t('HOLY-MOVE: the same shot is also a punch-in', has(bad, /^HOLY-MOVE s3.*punch-in/));
  t('HOLY-HIGH: "He rose" with no flag, filmed from above, FAILS', has(bad, /^HOLY-HIGH s4/), bad.fails.filter((x) => /s4/.test(x)).join(' | '));
  t('HOLY-HIGH says why it took the shot for holy (only he, nobody cleared it)', bad.fails.some((x) => /^HOLY-HIGH s4.*only he, she or a title/.test(x)));
  t('CUT: a man who was whole and is cut by the edge at the end of the move FAILS', has(bad, /^CUT\s+s5/), bad.fails.filter((x) => /s5/.test(x)).join(' | '));
  // 2b. a reveal: he comes in over the edge and goes out again. A warning to look at, not a fail
  const ent = go('enter', [S.enter], [row('s1', 'The camera passes along the wall and finds a man waiting.', 'pan reveal', 'The camera passes along the wall to find him waiting there.', 'none')])!;
  t('ENTERS: a man who comes in over the edge is a WARNING, not a CUT fail', hasW(ent, /^ENTERS\s+s1/) && !has(ent, /^CUT/) && ent.pass, [...ent.fails, ...ent.warns].join(' | ').slice(0, 300));
  t('SLIDE: a planted foot that slides under a following camera FAILS', has(bad, /^SLIDE\s+s6/), bad.fails.filter((x) => /s6/.test(x)).join(' | ') || bad.out.join(' | ').slice(0, 500));
  t('the clean follow in the same draft has no fault', !bad.lines[0]?.fails.length, JSON.stringify(bad.lines[0]?.fails));
  t('the draft FAILS', !bad.pass);

  // 3. the same shot filmed from above, but somebody said nobody holy is in it: allowed
  const cleared = go('cleared', [S.holyHigh, S.holdA], [row('s1', 'He looks down from the roof.', 'hold', 'From above he is small: the city is bigger than he is.', 'none'), row('s2', 'The door.', 'hold', 'The door stays shut: a held frame.', 'none')])!;
  t('a high angle passes when the row says "holy": "none"', cleared.pass, cleared.out.join(' | ').slice(0, 300));
  // 4. the scene itself names a holy person: the plan cannot clear it
  const named = go('named', [{...S.holyHigh, men: [{id: 'jesus', seed: 14, at: stand(120)}]}, S.holdA], [row('s1', 'A man looks down.', 'hold', 'From above he is small: the city is bigger than he is.', 'none'), row('s2', 'The door.', 'hold', 'The door stays shut: a held frame.', 'none')])!;
  t('a high angle FAILS when the scene itself calls the person jesus, whatever the row says', has(named, /^HOLY-HIGH/), named.out.join(' | ').slice(0, 300));
  // 5. too many stills, one move too often, a wrong count
  const stills = go('stills', [S.holdA, S.holdB, S.holdC, S.follow], [row('s1', 'The door.', 'hold', 'The door stays shut: a held frame.', 'none'), row('s2', 'The lamp.', 'hold', 'The lamp burns on: a held frame.', 'none'),
    row('s3', 'The jar.', 'hold', 'The jar stands where it stood: a held frame.', 'none')])!;
  t('STILL: 3 of 4 shots standing still WARNS', hasW(stills, /^STILL/), stills.warns.join(' | '));
  t('COUNT: 3 rows for 4 shots WARNS', hasW(stills, /^COUNT/));
  t('REASON: a shot the plan has no row for, and it moves, FAILS', has(stills, /^REASON.*no row/), stills.fails.join(' | '));
  const sameMove = go('same', [S.follow, {...S.follow, cam: behind(400, 1), men: [{id: 'ida', seed: 31, at: walkAt(400, 1), walks: true}]}, {...S.follow, cam: behind(440, 1), men: [{id: 'jon', seed: 32, at: walkAt(440, 1), walks: true}]}, S.holdA],
    ['a', 'b', 'c'].map((k2) => row(k2, 'A servant walks down the hallway.', 'follow behind', `We go with him (${k2}) and do not know what waits.`, 'none')).concat([row('d', 'The door.', 'hold', 'The door stays shut: a held frame.', 'none')]))!;
  t('ONE MOVE: three follows in four shots WARNS', hasW(sameMove, /^ONE MOVE "follow"/), sameMove.warns.join(' | '));
  t('...and still passes (a warning is not a fail)', sameMove.pass);
  // 5b. the reviewer's attacks (2026-12-25): each of these passed or crashed before the repair
  const high = (id: string, x = 120): Spec => ({...S.holyHigh, men: [{id, seed: 14, at: stand(x)}]}), R2 = row('s2', 'The door.', 'hold', 'The door stays shut: a held frame.', 'none'), DOWN_ = 'From above the man is small: the city is bigger than he is.';
  for (const id of ['peter', 'st_nicholas', 'gabriel', 'theMotherMary', 'john2']) t(`HOLY-HIGH: the scene calls him "${id}" and the row says nobody holy: FAILS`, has(go('n_' + id, [high(id), S.holdA], [row('s1', 'A man looks down.', 'hold', DOWN_, 'none'), R2])!, /^HOLY-HIGH/));
  t('HOLY-HIGH: the name stands only in the REASON, the row says "none": FAILS', has(go('why', [high('m1'), S.holdA], [row('s1', 'A man stands.', 'hold', 'From above, Jesus is small and alone here.', 'none'), R2])!, /^HOLY-HIGH s1/));
  // two people: the one the shot is about stands high up on a step, the other one, below the lens, may be the holy one
  const two: Spec = {n: 60, cam: () => ({pos: [120, 2.9, 3.2], target: [120, 2.9, 0], fov: 60}), men: [{id: 'm1', seed: 14, at: () => [120, 1.4, 0]}, {id: 'm2', seed: 15, at: () => [120.7, 0, 0]}]};
  t('HOLY-HIGH: only the plan says holy: every person in the shot is measured, not only the main one', has(go('two', [two, S.holdA], [row('s1', 'The Teacher stands before the judge.', 'hold', 'He is level with us and says nothing at all.', 'the Teacher'), R2])!, /^HOLY-HIGH s1/));
  t('HOLY-HIGH: a row with no `holy` field, filmed from above: FAILS and asks', has(go('unsaid', [high('m1'), S.holdA], [row('s1', 'A tentmaker writes.', 'hold', DOWN_), R2])!, /^HOLY-HIGH s1.*does not say who/));
  const empty = go('empty', [{...S.holyHigh, men: []}, S.holdA], [row('s1', 'Jesus wrote on the ground.', 'hold', 'The hand and the dust: nothing else matters now.'), R2])!;
  t('UNSEEN: a holy shot with nobody to measure WARNS', hasW(empty, /^UNSEEN\s+s1/), empty.out.join(' | ').slice(0, 300));
  const one1 = go('oneframe', [{...S.holdA, n: 1}], [R2])!;
  t('a probe with one frame: no crash', one1.shots === 1 && one1.pass, one1.out.join(' | ').slice(0, 300));
  const pf1 = path.join(tmp, 'x_probe.json'), lf1 = path.join(tmp, 'x_plan.json');
  fs.writeFileSync(pf1, JSON.stringify(build([S.holdA]))); fs.writeFileSync(lf1, '{"shots": [ {"id": "s1", }');
  t('a plan that is not JSON: a plain FAIL, no crash', has(auditFiles(pf1, lf1), /^PLAN .*cannot be read/));
  fs.writeFileSync(lf1, '{"shots": []}'); t('a plan with no rows: a plain FAIL', has(auditFiles(pf1, lf1), /^PLAN .*no `shots`/));
  fs.writeFileSync(lf1, '{"shots": ["x"]}'); t('a row that is not a row: a plain FAIL, no crash', has(auditFiles(pf1, lf1), /^PLAN/));
  fs.writeFileSync(lf1, JSON.stringify({shots: [R2]})); fs.writeFileSync(pf1, 'not json'); t('a probe that is not JSON: a plain FAIL, no crash', has(auditFiles(pf1, lf1), /^PROBE/));
  t('a plan that does not pass on paper FAILS the draft too', has(go('paper', [S.holdA], [{...R2, angle: 'dutch'}])!, /^PLAN/));
  // 6. not used
  const nu = notUsed('a_video_that_has_no_plan');
  t('a video with no camera plan prints "not used" and passes', nu.used === false && nu.pass && /not used/.test(nu.out[0]), nu.out[0]);
  try { fs.rmSync(tmp, {recursive: true, force: true}); } catch { /* a temp folder: leave it */ }
  let badN = 0;
  for (const [name, ok, got] of tests) { if (!ok) badN++; console.log(`${ok ? '  ok  ' : '  FAIL'}  ${name}${ok ? '' : `   [${got}]`}`); }
  console.log(`qa_camera_draft --self-test: ${badN ? 'FAIL' : 'PASS'}: ${tests.length - badN} checks passed, ${badN} failed`);
  return badN ? 1 : 0;
}

function notUsed(video: string): DraftResult {
  return {used: false, pass: true, shots: 0, rows: 0, fails: [], warns: [], lines: [], out: [`RESULT  camera draft: not used (there is no docs/${video}/camera_plan.json: this video was planned without the stage 5 camera plan)`]};
}

if (argv.includes('--self-test')) process.exit(selfTest());
{
  const video = opt('--video'), comp = opt('--comp'), first = argv[0] && !argv[0].startsWith('--') ? argv[0] : undefined;
  const probe = first ?? opt('--probe') ?? (comp ? path.join(ROOT, 'out', 'qa', `${comp}_probe.json`) : undefined), planFile = opt('--plan') ?? (video ? path.join(ROOT, 'docs', video, 'camera_plan.json') : undefined);
  const say = (r: DraftResult) => {
    const j = {used: r.used, pass: r.pass, shots: r.shots, rows: r.rows, fails: r.fails, warns: r.warns, result: r.out[r.out.length - 1]};
    // --out: the result as a file (the build checklist's step E2C looks for it). Only a video that USES the camera plan leaves one.
    const outF = opt('--out'); if (outF && r.used) { fs.mkdirSync(path.dirname(path.resolve(ROOT, outF)), {recursive: true}); fs.writeFileSync(path.resolve(ROOT, outF), JSON.stringify({...j, lines: r.lines}, null, 1) + '\n'); }
    if (argv.includes('--json')) console.log(JSON.stringify(j)); else r.out.forEach((l) => console.log(l)); process.exit(r.pass ? 0 : 1);
  };
  if (!planFile && !probe) { console.log('usage: npx tsx tools/qa_camera_draft.ts out/qa/<Comp>_probe.json --plan docs/<video>/camera_plan.json [--cuts 64,945] [--json]   |   --video <video> --comp <Comp>   |   --self-test'); process.exit(2); }
  // a wrong name must never look like "not used": somebody asked for THIS plan or THIS video
  const wrong = opt('--plan') && !fs.existsSync(planFile!) ? `there is no plan file ${planFile}` : video && !fs.existsSync(path.join(ROOT, 'docs', video)) ? `there is no video folder docs/${video}: is the name right?` : first && !planFile ? 'a probe and no plan: add --plan docs/<video>/camera_plan.json' : '';
  if (wrong) say({used: false, pass: false, shots: 0, rows: 0, fails: [wrong], warns: [], lines: [], out: [`RESULT  camera draft: FAIL (${wrong})`]});
  if (!planFile || !fs.existsSync(planFile)) say(notUsed(video ?? (planFile ? path.basename(path.dirname(planFile)) : '<video>')));
  if (!probe || !fs.existsSync(probe)) { console.log(`RESULT  camera draft: FAIL (the video has a camera plan but no probe: GL=angle node tools/probe_scene.mjs ${comp ?? '<Comp>'} --every 1)`); process.exit(1); }
  say(auditFiles(probe!, planFile!, opt('--cuts')));
}
