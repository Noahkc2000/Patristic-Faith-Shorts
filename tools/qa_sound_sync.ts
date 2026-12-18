/* Footstep / hoof sync check for a scene sound plan (sound-design skill, 2026-12-18).
     npx tsx tools/qa_sound_sync.ts
   For every planned step of LivingWorldTest's rig walkers it re-runs the DRAWING code's own foot maths (plantedStride with the
   walker's gait + seed, exactly as Extra2D calls it) frame by frame, finds the frame where that foot goes from swing to planted
   (the heel strike), and reports the offset between the sound and the picture. ITU-R BT.1359: sound may lead by ≤ 45 ms or lag
   by ≤ 125 ms before viewers can detect it; we require |offset| ≤ 1 frame (33 ms). */
import {livingWorldScenes, livingWorldPlan} from '../src/engine/sound/livingWorldSound';
import {plantedStride, quadrupedGait} from '../src/engine/PhysicsEngine';
import {personWalk, rigGait} from '../src/engine/motion/Gait';
import fs from 'fs';

const fps = 30;
const words = JSON.parse(fs.readFileSync('src/data/goliath_words.json', 'utf8'));
const plan = livingWorldPlan(words);
const scenes = livingWorldScenes();
const strikes: Record<string, number[]> = {};   // stream → frames (absolute) where a foot lands in the PICTURE
for (const s of scenes) {
  for (const w of s.walkers ?? []) {
    if (w.lod !== 'rig') continue;
    const W = personWalk(rigGait(w.spec.gait, {maxStep: w.spec.look.short ? 185 : 160}), {load: w.spec.load});
    const arr: number[] = [];
    let prev = {l: true, r: true};
    const t0 = (s.from) / fps;
    for (let f = s.from; f < s.to; f++) {
      const t = (f - s.from) / fps;
      const st = plantedStride(t, {speed: W.walkSpeed, stepsPerSec: W.stepsPerSec, seed: w.seed % 97, duty: W.stride.duty, liftH: W.stride.liftH});
      if (st.footL.planted && !prev.l) arr.push(f);
      if (st.footR.planted && !prev.r) arr.push(f);
      prev = {l: st.footL.planted, r: st.footR.planted};
    }
    strikes[`steps:${w.id}@${s.id}`] = arr;
  }
  for (const a of s.animals ?? []) {
    if (!a.steps?.length) continue;
    const arr: number[] = [];
    let prev: boolean[] = [true, true, true, true];
    for (let f = s.from; f < s.to; f++) {
      const G = quadrupedGait((f - s.from) / fps, 'walk', {hz: 1.05, size: 0.9, seed: 3});
      const now = [G.LH.ground, G.LF.ground, G.RH.ground, G.RF.ground];
      now.forEach((g, i) => { if (g && !prev[i]) arr.push(f); });
      prev = now;
    }
    strikes[`hoof:${a.id}@${s.id}`] = arr;
  }
}
let n = 0, worst = 0, bad = 0;
const hist: Record<string, number> = {};
for (const c of plan.cues) {
  const pic = strikes[c.stream];
  if (!pic || !pic.length) continue;
  const near = pic.reduce((b, f) => (Math.abs(f - c.from) < Math.abs(b - c.from) ? f : b), pic[0]);
  const off = c.from - near;       // + = sound after picture
  n++; worst = Math.max(worst, Math.abs(off)); if (Math.abs(off) > 1) bad++;
  hist[off] = (hist[off] ?? 0) + 1;
  if (Math.abs(off) > 1) console.log(`  off ${off} f: ${c.stream} sound@${c.from}, picture strikes near: ${pic.filter((f) => Math.abs(f - c.from) < 40).join(",")}`);
}
console.log(`footstep/hoof cues checked: ${n}; offset histogram (frames, + = sound late): ${JSON.stringify(hist)}; worst ${worst} f (${(worst / fps * 1000).toFixed(0)} ms); > 1 frame: ${bad}`);
console.log(bad ? 'FAIL' : 'PASS (every step lands within 1 frame of the drawn heel strike)');
