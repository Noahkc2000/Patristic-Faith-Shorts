/* shots_from_probe.ts — a shots.json for ANY video built on the 3D set, read from the finished composition (Ultra T23).

   npx tsx tools/shots_from_probe.ts out/qa/<Comp>_probe.json [--out docs/<video>/shots.json] [--cuts 64,945] [--say]
   npx tsx tools/shots_from_probe.ts --self-test

   PLAIN WORDS: the camera checks (tools/qa_continuity.ts, tools/plan_camera.ts --audit, tools/qa_eyetrace.py --plan) need a
   shot table. Until now somebody had to write it by hand, so only one video had one. The probe run
   (GL=angle node tools/probe_scene.mjs <Comp> --every 3) now also records the camera and the people's floor places on
   every frame. This tool finds the cuts in that record and writes the table: when each shot starts and ends, the camera
   at its start and its end, who is in view, who it is about, and what kind of move it is.

   What it cannot know: where each person LOOKS (so the eyeline checks stay silent), 2D inserts (frames with no 3D set are
   listed as gaps), and the meaning of a shot (tags are only 'establishing' and 'insert'). Add those by hand if needed.
   A cut between two shots that share one camera cannot be seen in this record at all: give its frame with --cuts. */
import * as fs from 'fs';
import {Cam3, V3, basisOf, dist, dot, norm, projectPoint, shotHeightAt, sub} from '../src/engine/camera/Lens';
import {sizeFromH} from '../src/engine/camera/ShotPresets';
import type {ShotEntry} from '../src/engine/camera/Continuity';

const argv = process.argv.slice(2), file = argv[0];
const opt = (k: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
type Rec = {cam: Cam3; chars: {id: string; pos: V3; h: number}[]};
const ang = (a: Cam3, b: Cam3) => (Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(a.target, a.pos)), norm(sub(b.target, b.pos)))))) * 180) / Math.PI;

// ---- 1. the cuts: a gap in the record, or ONE step that stands above the step before it AND the step after it ----
/* A camera that moves, however fast, spreads its move over several probed steps; a cut puts it all into one. So a step is a
   cut when its travel, its turn or its lens change is more than 6 times the LARGER of its two neighbours (plus a little).
   A very quick eased move (a punch-in of 6 to 9 frames) can also put most of itself into one step, but it leaves a tail: the
   step beside the peak is raised above the step beyond it. A channel with such a tail does not count.
   When the list of people changes on that same step, smaller jumps count and the tail is not asked about. The people list
   alone is never a cut: people walk in and out of a shot. */
type Chan = 'd' | 'a' | 'z';   // metres travelled, degrees turned, degrees of lens change
const TIMES = 6, TAIL = 0.03;
const CHAN: Record<Chan, {alone: number; withPeople: number; pad: number; still: number}> = {
  d: {alone: 0.5, withPeople: 0.05, pad: 0.05, still: 0.003},
  a: {alone: 1.5, withPeople: 1, pad: 0.3, still: 0.03},
  z: {alone: 1.5, withPeople: 0.8, pad: 0.3, still: 0.03},
};
/** frames = the probed frame numbers in order, get = the record of one frame, extra = cut frames known from elsewhere.
    Returns indexes into `frames` where a new shot starts (index 0 not included). */
const findCuts = (frames: number[], every: number, get: (f: number) => Rec, extra: number[] = []) => {
  const gap = (i: number) => frames[i] - frames[i - 1] > every;
  const step = frames.map((f, i) => {
    if (i === 0 || gap(i)) return null;
    const p = get(frames[i - 1]), q = get(f), ids = (r: Rec) => r.chars.map((c) => c.id).sort().join();
    return {d: dist(p.cam.pos, q.cam.pos), a: ang(p.cam, q.cam), z: Math.abs(p.cam.fov - q.cam.fov), people: ids(p) !== ids(q)};
  });
  const snaps = (i: number, c: Chan) => {
    const s = step[i]!, v = s[c], {alone, withPeople, pad, still} = CHAN[c];
    if (v <= (s.people ? withPeople : alone)) return false;
    if (v <= TIMES * Math.max(step[i - 1]?.[c] ?? 0, step[i + 1]?.[c] ?? 0) + pad) return false;
    const tail = [-1, 1].some((k) => { const n = step[i + k], o = step[i + 2 * k]; return !!n && !!o && n[c] > TAIL * v && n[c] > 2 * o[c] + still; });
    return s.people || !tail;
  };
  const camera: number[] = [], given: number[] = [], ignored: {f: number; why: string}[] = [];
  for (let i = 1; i < frames.length; i++) if (gap(i) || (['d', 'a', 'z'] as Chan[]).some((c) => snaps(i, c))) camera.push(i);
  for (const f of [...new Set(extra)].sort((x, y) => x - y)) {
    const after = frames.findIndex((x) => x >= f);   // the first probed frame at or after it
    if (after < 0 || (after === 0 && frames[0] !== f) || (after > 0 && gap(after) && frames[after] !== f)) { ignored.push({f, why: 'no 3D set there'}); continue; }
    const i = after > 0 && f - frames[after - 1] < frames[after] - f ? after - 1 : after;
    if (i === 0) ignored.push({f, why: 'the record starts there'});
    else if (given.includes(i) || camera.some((c) => Math.abs(frames[c] - f) <= every)) ignored.push({f, why: 'already a cut'});
    else given.push(i);
  }
  return {cuts: [...camera, ...given].sort((x, y) => x - y), camera, given, ignored};
};

// ---- the self-test: small made-up records, one line per check ----
if (argv.includes('--self-test')) {
  type S = {d?: number; a?: number; z?: number; ids?: string[]; gap?: number};
  // a record from a list of steps: how far the camera goes along x, how far it turns, how much the lens changes
  const run = (steps: S[], extra: number[] = [], every = 3) => {
    let x = 0, yaw = 0, fov = 30, f = 0, ids = ['anna']; const R = new Map<number, Rec>();
    const put = () => R.set(f, {cam: {pos: [x, 1.5, 0], target: [x + Math.sin(yaw) * 5, 1.5, -Math.cos(yaw) * 5], fov}, chars: ids.map((id) => ({id, pos: [0, 0, -5] as V3, h: 2.1}))});
    put();
    for (const s of steps) { x += s.d ?? 0; yaw += ((s.a ?? 0) * Math.PI) / 180; fov += s.z ?? 0; ids = s.ids ?? ids; f += s.gap ?? every; put(); }
    const fr = [...R.keys()]; const r = findCuts(fr, every, (k) => R.get(k)!, extra);
    return {at: r.cuts.map((i) => fr[i]).join(), camera: r.camera.length, given: r.given.length};
  };
  const n = (k: number, s: S): S[] => Array.from({length: k}, () => ({...s}));
  // an eased move (ease-in-out cubic) of T frames that starts `off` frames into the record, sampled every 3 frames
  const eased = (T: number, off: number, d: number, a: number, z: number) => { const e = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v < 0.5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2; }; return Array.from({length: 12}, (_, i) => { const k = e(((i + 1) * 3 - off) / T) - e((i * 3 - off) / T); return {d: d * k, a: a * k, z: z * k}; }); };
  const quiet = n(4, {d: 0.007, a: 0.03});
  const checks: [string, boolean][] = [
    ['a  a clean big jump is a cut', run([...quiet, {d: 4, a: 40}, ...quiet]).at === '15'],
    ['b  Nicholas: 0.83 m and 2 degrees after a fast move of 0.165 m a step is a cut', run([...n(4, {d: 0.165, a: 0.01}), {d: 0.833, a: 2, z: 2}, {d: 0.001, a: 0.01}, {d: 0.007, a: 0.04}, {d: 0.012, a: 0.06}]).at === '15'],
    ['b2 the same without the lens change is still a cut', run([...n(4, {d: 0.165, a: 0.01}), {d: 0.833, a: 2}, {d: 0.001, a: 0.01}, {d: 0.007, a: 0.04}, {d: 0.012, a: 0.06}]).at === '15'],
    ['c  Furnace: 0.11 m and 1.7 degrees with other people is a cut', run([{d: 0.011}, {d: 0.005}, {d: 0.001}, {d: 0.108, a: 1.71, z: 1, ids: ['ben']}, {d: 0.01, a: 0.01}, {d: 0.014, a: 0.01}]).at === '12'],
    ['d  a steady fast move has no cut', run(n(10, {d: 0.9, a: 8, z: 1})).at === ''],
    ['d2 a fast move that starts and stops at once has no cut', run([...quiet, ...n(4, {d: 0.9, a: 12}), ...quiet]).at === ''],
    ['e  a move that speeds up and slows down (0.05 0.2 0.6 0.6 0.2) has no cut', run([...quiet, {d: 0.05, a: 1}, {d: 0.2, a: 4}, {d: 0.6, a: 12}, {d: 0.6, a: 12}, {d: 0.2, a: 4}, ...quiet]).at === ''],
    ['e2 the spring push of Moment (0.29 1.86 0.53) has no cut', run([...quiet, {d: 0.289, a: 0.2, z: -0.43}, {d: 1.855, a: 1.51, z: -2.78}, {d: 0.527, a: 0.52, z: -0.79}, ...quiet]).at === ''],
    ['e3 eased punch-ins of 6 to 12 frames, at every offset, have no cut', [6, 7, 8, 9, 10, 11, 12].every((T) => [9, 10, 11].every((o) => run(eased(T, o, 1.2, 4, -5)).at === ''))],
    ['f  a person who joins during an even drift is no cut', run([...n(4, {d: 0.03, a: 0.1}), {d: 0.03, a: 0.1, ids: ['anna', 'ben']}, ...n(4, {d: 0.03, a: 0.1})]).at === ''],
    ['f2 a person who joins during an even FAST move is no cut', run([...n(4, {d: 0.6, a: 5}), {d: 0.6, a: 5, ids: ['anna', 'ben']}, ...n(4, {d: 0.6, a: 5})]).at === ''],
    ['g  one camera all the way and no people: no cut', run([{ids: []}, ...n(9, {})]).at === ''],
    ['g2 the same with --cuts 16: one cut, at the nearest probed frame', (() => { const r = run([{ids: []}, ...n(9, {})], [16]); return r.at === '15' && r.camera === 0 && r.given === 1; })()],
    ['g3 --cuts beside a cut the camera shows, given twice, makes no double', run([...quiet, {d: 4, a: 40}, ...quiet], [13, 14, 15]).at === '15'],
    ['g4 --cuts inside a stretch with no 3D set changes nothing', run([...quiet, {gap: 60}, ...quiet], [15, 40]).at === '72'],
    ['h  a gap in the record is a cut', run([...quiet, {gap: 60}, ...quiet]).at === '72'],
    ['i  a lens jump is a cut', run([...quiet, {z: 12}, ...quiet]).at === '15'],
  ];
  for (const [name, ok] of checks) console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
  const good = checks.filter((c) => c[1]).length;
  console.log(`${good} of ${checks.length} checks passed`);
  process.exit(good === checks.length ? 0 : 1);
}

if (!file || file.startsWith('--')) { console.log('usage: npx tsx tools/shots_from_probe.ts out/qa/<Comp>_probe.json [--out file] [--cuts 64,945] [--say] | --self-test'); process.exit(2); }
const D = JSON.parse(fs.readFileSync(file, 'utf8')) as {comp: string; fps: number; every: number; cams?: Record<string, Rec[]>};
if (!D.cams || !Object.keys(D.cams).length) { console.log(`${file}: no camera reports. Probe again with the current tools (GL=angle node tools/probe_scene.mjs ${D.comp} --every 3); a video that never uses the 3D set has none.`); process.exit(1); }

const fps = D.fps, every = D.every, frames = Object.keys(D.cams).map(Number).sort((a, b) => a - b);
// a frame can hold more than one 3D set (a picture in a picture): the one with the most people is the shot
const main = (f: number): Rec => [...D.cams![String(f)]].sort((a, b) => b.chars.length - a.chars.length)[0];
const EXTRA = /^(crowd_|story|prop|kit|far|extra|bg_|scatter|wipe)/i, HOLY = /christ|jesus|theotokos|mary|angel|gabriel|lord/i;

const extra = (opt('--cuts') ?? '').split(',').map((x) => x.trim()).filter(Boolean).map(Number);
if (argv.includes('--cuts') && (!extra.length || extra.some((x) => !Number.isFinite(x)))) { console.log('--cuts wants frame numbers with commas between them, for example --cuts 64,945'); process.exit(2); }
const found = findCuts(frames, every, main, extra);
const cuts: number[] = [0, ...found.cuts, frames.length];

// ---- 2. one entry per shot ----
const shots: ShotEntry[] = [], gaps: [number, number][] = [];
for (let c = 0; c < cuts.length - 1; c++) {
  const i0 = cuts[c], i1 = cuts[c + 1] - 1, f0 = frames[i0], f1 = frames[i1];
  if (c > 0 && f0 - frames[i0 - 1] > every) gaps.push([(frames[i0 - 1] + every) / fps, f0 / fps]);
  const A = main(f0), B = main(f1), M = main(frames[Math.floor((i0 + i1) / 2)]);
  const cam = A.cam, camEnd = B.cam, travel = dist(cam.pos, camEnd.pos), turn = ang(cam, camEnd), zoom = Math.tan((cam.fov * Math.PI) / 360) / Math.tan((camEnd.fov * Math.PI) / 360);
  const seen = M.chars.filter((ch) => !EXTRA.test(ch.id)).map((ch) => {
    const head: V3 = [ch.pos[0], ch.pos[1] + ch.h * 0.9, ch.pos[2]], q = projectPoint(M.cam, head), feet = projectPoint(M.cam, ch.pos);
    return {ch, head, q, hPx: Math.abs(feet.y - projectPoint(M.cam, [ch.pos[0], ch.pos[1] + ch.h, ch.pos[2]]).y), on: q.depth > 0.1 && q.x > -60 && q.x < 1140 && q.y > -120 && q.y < 1920};
  }).filter((x) => x.on);
  const dur = (f1 - f0 + every) / fps;
  const actors = seen.map(({ch, head}) => {
    const a0 = A.chars.find((x) => x.id === ch.id), b0 = B.chars.find((x) => x.id === ch.id);
    const v: V3 | undefined = a0 && b0 && dist(a0.pos, b0.pos) > 0.3 && dur > 0.2 ? [(b0.pos[0] - a0.pos[0]) / dur, 0, (b0.pos[2] - a0.pos[2]) / dur] : undefined;
    return {id: ch.id, head, ...(v ? {vel: v} : {}), ...(HOLY.test(ch.id) ? {holy: true} : {})};
  });
  // who it is about: big and near the middle of the frame
  const subj = [...seen].sort((a, b) => (b.hPx - Math.abs(b.q.x - 540) * 0.6) - (a.hPx - Math.abs(a.q.x - 540) * 0.6))[0];
  const H = subj ? shotHeightAt(M.cam, subj.head) : 99, size = subj ? sizeFromH(H) : 'INSERT';
  // the kind of move, from where the camera started and ended
  const Bs = basisOf(cam.pos, cam.target), dv = sub(camEnd.pos, cam.pos), fwd = dot(dv, Bs.f), side = dot(dv, Bs.r), up = dv[1];
  // measured along the whole shot, not only its two ends: the path's length, the fastest turn (degrees a second), the
  // biggest change of heading on the ground (a walk-through bends; a push does not)
  let path = 0, turnRate = 0, bend = 0, h0: [number, number] | null = null;
  for (let i = i0 + 1; i <= i1; i++) {
    const P = main(frames[i - 1]).cam, Q = main(frames[i]).cam, dtS = (frames[i] - frames[i - 1]) / fps, st = dist(P.pos, Q.pos);
    path += st; turnRate = Math.max(turnRate, ang(P, Q) / dtS);
    if (st > 0.03) { const h: [number, number] = [(Q.pos[0] - P.pos[0]) / st, (Q.pos[2] - P.pos[2]) / st]; if (!h0) h0 = h; else bend = Math.max(bend, (Math.acos(Math.max(-1, Math.min(1, h[0] * h0[0] + h[1] * h0[1]))) * 180) / Math.PI); }
  }
  const flat = Math.hypot(dv[0], dv[2]);
  const move = travel < 0.06 && turn < 1.2 && Math.abs(zoom - 1) < 0.02 ? 'hold' : travel < 0.25 && turn < 3 && Math.abs(zoom - 1) < 0.04 ? 'drift'
    : travel < 0.15 ? (turnRate > 60 ? 'whip' : turn > 12 ? 'pan' : Math.abs(zoom - 1) >= 0.04 ? (zoom > 1 ? 'zoomIn' : 'zoomOut') : 'pan')
    : path > 4 && bend > 35 ? 'truck'                                              // a walk through the place: long, and it bends
    : Math.abs(up) >= 1 && Math.abs(up) >= 0.3 * flat ? (up > 0 ? 'craneUp' : 'craneDown')   // a rise that also travels is still a crane
    : Math.abs(up) > Math.max(Math.abs(fwd), Math.abs(side)) ? (up > 0 ? 'craneUp' : 'craneDown') : Math.abs(fwd) >= Math.abs(side) ? (fwd > 0 ? 'pushIn' : 'pullOut') : turn > 8 ? 'arc' : 'truck';
  shots.push({id: `S${String(shots.length + 1).padStart(2, '0')} ${size} ${move}${subj ? ' ' + subj.ch.id : ''}`, t0: f0 / fps, t1: (f1 + every) / fps, cam, ...(move !== 'hold' ? {camEnd} : {}),
    actors, ...(subj ? {subject: subj.ch.id} : {}), tags: [...(size === 'EWS' ? ['establishing'] : []), ...(!actors.length ? ['insert'] : [])], move});
}

const out = opt('--out') ?? file.replace(/_probe\.json$/, '_shots.json').replace(/\.json$/, (m) => (file.endsWith('_probe.json') ? m : '_shots.json'));
fs.writeFileSync(out, JSON.stringify(shots, null, 1));
const moves = new Map<string, number>(); shots.forEach((s) => moves.set(s.move ?? '', (moves.get(s.move ?? '') ?? 0) + 1));
console.log(`${D.comp}: ${shots.length} shots from ${frames.length} probed frames (every ${every}) -> ${out}`);
console.log(`moves: ${[...moves].sort((a, b) => b[1] - a[1]).map(([m, n]) => `${m} x${n}`).join(', ')}`);
if (extra.length) console.log(`cuts: ${found.camera.length} from the camera record, ${found.given.length} from --cuts${found.given.length ? ` (frame ${found.given.map((i) => frames[i]).join(', ')})` : ''}${found.ignored.length ? `; not used: ${found.ignored.map((x) => `${x.f} (${x.why})`).join(', ')}` : ''}`);
if (gaps.length) console.log(`gaps with no 3D set (2D inserts, cards): ${gaps.map(([a, b]) => `${a.toFixed(1)}-${b.toFixed(1)} s`).join(', ')}`);
if (argv.includes('--say')) for (const s of shots) console.log(`  ${s.t0.toFixed(2).padStart(6)}-${s.t1.toFixed(2).padEnd(6)} ${s.id}  [${s.actors.map((a) => a.id).join(', ')}]`);
