/* shots_from_probe.ts — a shots.json for ANY video built on the 3D set, read from the finished composition (Ultra T23).

   npx tsx tools/shots_from_probe.ts out/qa/<Comp>_probe.json [--out docs/<video>/shots.json] [--say]

   PLAIN WORDS: the camera checks (tools/qa_continuity.ts, tools/plan_camera.ts --audit, tools/qa_eyetrace.py --plan) need a
   shot table. Until now somebody had to write it by hand, so only one video had one. The probe run
   (GL=angle node tools/probe_scene.mjs <Comp> --every 3) now also records the camera and the people's floor places on
   every frame. This tool finds the cuts in that record and writes the table: when each shot starts and ends, the camera
   at its start and its end, who is in view, who it is about, and what kind of move it is.

   What it cannot know: where each person LOOKS (so the eyeline checks stay silent), 2D inserts (frames with no 3D set are
   listed as gaps), and the meaning of a shot (tags are only 'establishing' and 'insert'). Add those by hand if needed. */
import * as fs from 'fs';
import {Cam3, V3, basisOf, dist, dot, norm, projectPoint, shotHeightAt, sub} from '../src/engine/camera/Lens';
import {sizeFromH} from '../src/engine/camera/ShotPresets';
import type {ShotEntry} from '../src/engine/camera/Continuity';

const argv = process.argv.slice(2), file = argv[0];
if (!file || file.startsWith('--')) { console.log('usage: npx tsx tools/shots_from_probe.ts out/qa/<Comp>_probe.json [--out file] [--say]'); process.exit(2); }
const opt = (k: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
type Rec = {cam: Cam3; chars: {id: string; pos: V3; h: number}[]};
const D = JSON.parse(fs.readFileSync(file, 'utf8')) as {comp: string; fps: number; every: number; cams?: Record<string, Rec[]>};
if (!D.cams || !Object.keys(D.cams).length) { console.log(`${file}: no camera reports. Probe again with the current tools (GL=angle node tools/probe_scene.mjs ${D.comp} --every 3); a video that never uses the 3D set has none.`); process.exit(1); }

const fps = D.fps, every = D.every, frames = Object.keys(D.cams).map(Number).sort((a, b) => a - b);
// a frame can hold more than one 3D set (a picture in a picture): the one with the most people is the shot
const main = (f: number): Rec => [...D.cams![String(f)]].sort((a, b) => b.chars.length - a.chars.length)[0];
const ang = (a: Cam3, b: Cam3) => (Math.acos(Math.max(-1, Math.min(1, dot(norm(sub(a.target, a.pos)), norm(sub(b.target, b.pos)))))) * 180) / Math.PI;
const EXTRA = /^(crowd_|story|prop|kit|far|extra|bg_|scatter|wipe)/i, HOLY = /christ|jesus|theotokos|mary|angel|gabriel|lord/i;

// ---- 1. the cuts: a gap in the record, or a jump far larger than the move around it ----
const stepOf = (i: number) => ({d: dist(main(frames[i]).cam.pos, main(frames[i - 1]).cam.pos), a: ang(main(frames[i]).cam, main(frames[i - 1]).cam), z: Math.abs(main(frames[i]).cam.fov - main(frames[i - 1]).cam.fov)});
const cuts: number[] = [0];
for (let i = 1; i < frames.length; i++) {
  if (frames[i] - frames[i - 1] > every) { cuts.push(i); continue; }
  const s = stepOf(i), near: {d: number; a: number}[] = [];
  for (const k of [i - 2, i - 1, i + 1, i + 2]) if (k >= 1 && k < frames.length && frames[k] - frames[k - 1] <= every) near.push(stepOf(k));
  const md = near.length ? [...near.map((n) => n.d)].sort((a, b) => a - b)[Math.floor(near.length / 2)] : 0, ma = near.length ? [...near.map((n) => n.a)].sort((a, b) => a - b)[Math.floor(near.length / 2)] : 0;
  const idsA = main(frames[i - 1]).chars.map((c) => c.id).join(), idsB = main(frames[i]).chars.map((c) => c.id).join();
  const jump = (s.d > 0.5 && s.d > 6 * md + 0.2) || (s.a > 9 && s.a > 6 * ma + 2) || s.z > 6;
  if (jump || (idsA !== idsB && (s.d > 0.2 || s.a > 3))) cuts.push(i);
}
cuts.push(frames.length);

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
if (gaps.length) console.log(`gaps with no 3D set (2D inserts, cards): ${gaps.map(([a, b]) => `${a.toFixed(1)}-${b.toFixed(1)} s`).join(', ')}`);
if (argv.includes('--say')) for (const s of shots) console.log(`  ${s.t0.toFixed(2).padStart(6)}-${s.t1.toFixed(2).padEnd(6)} ${s.id}  [${s.actors.map((a) => a.id).join(', ')}]`);
