// WALK AUDIT OF THE FINISHED PICTURE (Ultra T13, 2026-12-19)
//
//   GL=angle node tools/probe_scene.mjs <Comp> --every 1 [--from a --to b] [--props '{...}']
//   npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json [--strict]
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
import fs from 'fs';
import {auditWalk} from '../src/engine/motion/Gait';

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith('--'));
if (!file) { console.log('usage: npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json [--strict]'); process.exit(2); }
const strict = args.includes('--strict');
const D = JSON.parse(fs.readFileSync(file, 'utf8'));
const every: number = D.every ?? 1, fps: number = D.fps ?? 30;
type Rep = {rid: string; part: string; info: any; scr: Record<string, [number, number]>; local: Record<string, [number, number]>};
const frames = Object.keys(D.frames).map(Number).sort((a, b) => a - b);

type Track = {rid: string; seed: number; kid?: boolean; pts: {f: number; fl: [number, number]; fr: [number, number]; pl?: boolean; pr?: boolean; scale: number; rx?: number; planned: boolean; wspd?: number}[]};
const tracks = new Map<string, Track>();
for (const f of frames) {
  const reps: Rep[] = D.frames[f];
  const rigs = new Map(reps.filter((r) => r.part === 'rig').map((r) => [r.rid, r]));
  for (const r of reps) {
    if (r.part !== 'feet' || !r.scr?.fl || !r.scr?.fr) continue;
    const tr = tracks.get(r.rid) ?? {rid: r.rid, seed: r.info.seed, kid: !!r.info.kid, pts: []};
    tr.pts.push({f, fl: r.scr.fl, fr: r.scr.fr, pl: r.info.pl, pr: r.info.pr, scale: r.info.scale ?? 1, rx: rigs.get(r.rid)?.scr?.foot?.[0], planned: !!r.info.planned, wspd: r.info.wspd});
    tracks.set(r.rid, tr);
  }
}

const PW: number = D.width ?? 1080, PH: number = D.height ?? 1920;
const offScreen = (k: [number, number]) => k[1] > PH + 4 || k[1] < -4 || k[0] < -4 || k[0] > PW + 4;
let fail = 0, warn = 0, walkers = 0, unseen = 0;
const lines: string[] = [];
for (const tr of tracks.values()) {
  if (tr.pts.length < 4) continue;
  let worst = 0, worstF = 0, plantedPairs = 0, landings = 0, dist = 0, time = 0;
  const planted: {f: number; dx: number}[] = [];
  let prevPl: boolean | undefined, prevPr: boolean | undefined;
  for (let i = 1; i < tr.pts.length; i++) {
    const a = tr.pts[i - 1], b = tr.pts[i];
    if (b.f - a.f !== every) { prevPl = b.pl; prevPr = b.pr; continue; }
    for (const [ka, kb, pa, pb] of [[a.fl, b.fl, a.pl, b.pl], [a.fr, b.fr, a.pr, b.pr]] as const) {
      // (Ultra T34) a foot that is outside the picture in both frames cannot be SEEN to slide: it is not counted
      if (pa && pb && offScreen(ka) && offScreen(kb)) { unseen++; continue; }
      if (pa && pb) { plantedPairs++; const dx = (kb[0] - ka[0]) / every; planted.push({f: b.f, dx}); const slide = Math.abs(dx); if (slide > worst) { worst = slide; worstF = b.f; } }
    }
    if (prevPl === false && b.pl) landings++;
    if (prevPr === false && b.pr) landings++;
    prevPl = b.pl; prevPr = b.pr;
    if (a.rx !== undefined && b.rx !== undefined) { const d = Math.abs(b.rx - a.rx); if (d > 0.05) { dist += d / (b.scale || 1); time += every / fps; } }
  }
  if (plantedPairs < 3 && landings < 2) continue;
  // the camera travels with this walker: measure each planted step against the ground's own movement
  const mid = (v: number[]) => { const s = [...v].sort((p, q) => p - q); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
  const ground = planted.length >= 6 ? mid(planted.map((p) => p.dx)) : 0;
  const travels = Math.abs(ground) > 2;
  if (travels) {
    worst = 0; worstF = 0;
    for (const p of planted) {
      const near = planted.filter((q) => Math.abs(q.f - p.f) <= every).map((q) => q.dx);
      if (near.length < 3) continue;
      const slide = Math.abs(p.dx - mid(near));
      if (slide > worst) { worst = slide; worstF = p.f; }
    }
  }
  walkers++;
  const verdict = worst <= 0.5 ? 'ok' : worst <= 2 ? 'WARN' : 'FAIL';
  if (verdict === 'FAIL') fail++; else if (verdict === 'WARN') warn++;
  const speed = time > 0.3 ? dist / time : 0, sps = time > 0.3 ? landings / time : 0;
  const au = speed > 20 && sps > 0.4 ? auditWalk(speed, sps, {robed: true}) : null;
  // small children really do take 140-180 quick steps a minute: that is not a fault
  if (au && tr.kid) au.warnings = au.warnings.filter((w) => !w.startsWith('PITTER'));
  if (au?.warnings.length) warn += au.warnings.length;
  lines.push(`  ${verdict.padEnd(4)} ${tr.kid ? 'child ' : 'person'} seed ${String(tr.seed).padEnd(5)} worst planted-foot slide ${worst.toFixed(2)} px/frame (frame ${worstF})` +
    (travels ? ` (the camera travels with this walker: the ground moves ${Math.abs(ground).toFixed(1)} px/frame and is taken out)` : '') +
    (au ? `; step ${Math.round(au.stepLen)} units = ${au.stepOverLeg.toFixed(2)} x leg, ${Math.round(sps * 60)} steps/min` : '') +
    (au?.warnings.length ? `\n         ${au.warnings.join('\n         ')}` : ''));
}
console.log(`WALK AUDIT ${D.comp}: ${walkers} walker(s) with planted feet in ${frames.length} probed frames (every ${every})`);
lines.forEach((l) => console.log(l));
if (!walkers) console.log('  (nobody walks with reported feet in this range: nothing to check)');
if (unseen) console.log(`  (${unseen} planted-foot step(s) were outside the picture and were not counted: a foot nobody can see cannot be seen to slide)`);
console.log(fail ? `FAIL: ${fail} walker(s) skate` : warn ? `PASS with ${warn} warning(s)` : 'PASS');
process.exit(fail || (strict && warn) ? 1 : 0);
