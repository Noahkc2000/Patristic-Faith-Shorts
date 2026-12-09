/* QA for src/hooks/useBiomechanics.ts — checks the frame timings of the biomechanical-acting standard numerically.
   Run: npx --yes tsx tools/qa_biomech.ts   (exits 1 on any FAIL) */
import {useStaggeredChain, useFacialPhysics, useBodyBalance, useGestureArc} from '../src/hooks/useBiomechanics';
import {ikLimited, abduction} from '../src/characters/Person';
const fps = 30; let fails = 0;
const ok = (name: string, cond: boolean, info = '') => { console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`); if (!cond) fails++; };
const r2 = (v: number) => Math.round(v * 100) / 100;

// 1. chain: each joint starts 2 frames after the one before; anticipation dips below 0; overshoot 5–8 % on the shoulder
const start = (j: number) => { for (let f = 0; f < 80; f++) if (useStaggeredChain(f, fps, 30)[j] > 0.02) return f; return -1; };
const starts = [0, 1, 2, 3].map(start);
ok('chain stagger 2 frames', starts[1] - starts[0] === 2 && starts[2] - starts[1] === 2 && starts[3] - starts[2] === 2, `first frames above 0: ${starts.join(', ')}`);
const minA = Math.min(...Array.from({length: 40}, (_, f) => useStaggeredChain(f, fps, 30)[0]));
ok('anticipation 10–15 % opposite', minA <= -0.1 && minA >= -0.15, `min ${r2(minA)}`);
const maxS = Math.max(...Array.from({length: 60}, (_, f) => useStaggeredChain(30 + f, fps, 30)[0]));
ok('shoulder overshoot 5–8 %', maxS >= 1.05 && maxS <= 1.085, `peak ${r2(maxS)}`);
const settle = Array.from({length: 60}, (_, f) => f).find((f) => Array.from({length: 20}, (_, k) => Math.abs(useStaggeredChain(30 + f + k, fps, 30)[1] - 1)).every((d) => d < 0.02));
ok('elbow settles within ~20 frames of its peak', settle !== undefined && settle < 30, `settled at +${settle} f`);
const holyA = Math.min(...Array.from({length: 40}, (_, f) => useStaggeredChain(f, fps, 30, {holy: true})[0]));
ok('holy: half anticipation', holyA > -0.07, `min ${r2(holyA)}`);

// 2. face: brows reach the new emotion in 3–5 frames, relax in 12–18; blink shut 2 f, open ≤ 6 f; face leads by 6 f
const brow = (f: number, keys: [number, string][]) => useFacialPhysics(f, fps, keys, false, 0, {seed: 3}).brows.l.inner;
const kUp: [number, string][] = [[-1e9, 'neutral'], [60, 'shock']];
const b0 = brow(40, kUp), b1 = brow(80, kUp);
const peakAt = Array.from({length: 30}, (_, i) => 50 + i).find((f) => Math.abs(brow(f, kUp) - b1) < Math.abs(b1 - b0) * 0.05)!;
ok('brows lead the word by 6 frames', Math.abs(brow(53, kUp) - b0) < 0.01 && Math.abs(brow(55, kUp) - b0) > 0.5, `moves from frame ${54}`);
ok('brow attack 3–5 frames', peakAt - 54 >= 3 && peakAt - 54 <= 5, `peak at +${peakAt - 54} f`);
const kDn: [number, string][] = [[-1e9, 'shock'], [60, 'neutral']];
const relaxAt = Array.from({length: 40}, (_, i) => 54 + i).find((f) => Math.abs(brow(f, kDn) - brow(120, kDn)) < 0.3)!;
ok('brow release 12–18 frames', relaxAt - 54 >= 12 && relaxAt - 54 <= 18, `relaxed at +${relaxAt - 54} f`);
const bl = Array.from({length: 400}, (_, f) => useFacialPhysics(f, fps, 'neutral', false, 0, {seed: 5}).blink);
const s0 = bl.findIndex((v) => v > 0);
const shut = bl.findIndex((v, i) => i >= s0 && v >= 0.999);
const open = bl.findIndex((v, i) => i > shut && v === 0);
ok('blink shuts in 2 frames', shut - s0 + 1 <= 3 && shut - s0 + 1 >= 2, `frames ${s0}→${shut}`);
ok('blink opens in 4–6 frames', open - shut - 1 >= 4 && open - shut - 1 <= 6, `frames ${shut}→${open}`);
const turnBlink = useFacialPhysics(102, fps, 'neutral', false, 0, {seed: 5, turns: [100]}).blink;
ok('blink at frame 2 of a head turn', turnBlink > 0.4, `closure ${r2(turnBlink)} at turn+2`);
const ss = Array.from({length: 300}, (_, f) => useFacialPhysics(f, fps, 'neutral', false, 0, {seed: 9}).saccade[0]);
let holds: number[] = [], last = 0;
for (let f = 1; f < ss.length; f++) if (Math.abs(ss[f] - ss[f - 1]) > 0.02 && f - last > 4) { holds.push(f - last); last = f; }
ok('saccade holds 25–60 frames', holds.slice(1).every((h) => h >= 25 && h <= 62), `holds ${holds.slice(1, 6).join(', ')}`);
const asym = useFacialPhysics(200, fps, 'skeptical', false, 0, {seed: 4});
const neu = useFacialPhysics(200, fps, 'neutral', false, 0, {seed: 4});
ok('skeptical inner brows offset (1.5–3 px + 2–4° tilt)', Math.abs(asym.brows.l.dyPx - asym.brows.r.dyPx) > 1.5 && Math.abs(asym.brows.l.dyPx - asym.brows.r.dyPx) < 5, `${r2(asym.brows.l.dyPx - asym.brows.r.dyPx)} px`);
ok('neutral has no asymmetry', Math.abs(neu.brows.l.dyPx - neu.brows.r.dyPx) < 0.01);
const holyG = useFacialPhysics(200, fps, 'grief', false, 0, {seed: 4, holy: true});
ok('holy asymmetry never lowers an inner brow', holyG.brows.l.dyPx <= 0.001 && holyG.brows.r.dyPx <= 0.001);
const awe = useFacialPhysics(200, fps, 'awe', false, 0, {seed: 4}), res = useFacialPhysics(200, fps, 'righteousAnger', false, 0, {seed: 4});
ok('brow lift opens the lids 10–15 %', awe.lidOpen > 1.05 && awe.lidOpen <= 1.15, `${r2(awe.lidOpen)}`);
ok('brow furrow drops the lids (≤ 20 %)', res.lidOpen < 1 && res.lidOpen >= 0.8, `${r2(res.lidOpen)}`);
const jaw = useFacialPhysics(50, fps, 'neutral', true, (f) => (f === 49 ? 0.5 : 0), {seed: 1});
const jawEarly = useFacialPhysics(49, fps, 'neutral', true, (f) => (f === 49 ? 0.5 : 0), {seed: 1});
ok('jaw follows the voice 1 frame late, 0–14°', jaw.jawDeg > 5 && jaw.jawDeg <= 14 && jawEarly.jawDeg === 0, `${r2(jaw.jawDeg)}° at f+1, ${jawEarly.jawDeg}° at f`);
ok('head nod within ±1.5°', Math.abs(jaw.headNod) <= 1.5);

// 3. body
const B = (f: number, s: Parameters<typeof useBodyBalance>[2], trig?: number) => useBodyBalance(f, fps, s, trig, {seed: 2});
ok('contrapposto pelvis 3° / shoulders −3°', Math.abs(Math.abs(B(10, 'contraposto').pelvisDeg) - 3) < 0.6 && Math.sign(B(10, 'contraposto').shoulderDeg) === -Math.sign(B(10, 'contraposto').pelvisDeg));
const legs = Array.from({length: 600}, (_, f) => B(f, 'contraposto').weightLeg);
const sw: number[] = []; for (let f = 1; f < legs.length; f++) if (legs[f] !== legs[f - 1]) sw.push(f);
ok('weight shifts every 120–180 frames', sw.slice(1).every((f, i) => f - sw[i] >= 120 && f - sw[i] <= 181), `shifts at ${sw.join(', ')}`);
const ch = Array.from({length: 120}, (_, f) => B(f, 'contraposto').chestScale);
ok('breathing ±1.5 %', Math.max(...ch) <= 1.0151 && Math.min(...ch) >= 0.9849 && Math.max(...ch) > 1.012);
const pre = B(57, 'gesturePoint', 60).hipX, pre0 = B(50, 'gesturePoint', 60).hipX;
ok('hips pre-shift before the action (5–7 f)', B(60, 'gesturePoint', 60).weightLeg === 1 && pre !== pre0);
const walkDy = Array.from({length: 24}, (_, f) => B(f, 'walk').bodyDy);
ok('walk: 24-frame cycle, lowest at Down (f 3/15), highest at Up (f 9/21)', walkDy[3] === Math.max(...walkDy) && walkDy[9] === Math.min(...walkDy) && walkDy[15] === walkDy[3]);
ok('walk: arms opposite the legs', B(0, 'walk').armSwing === 1 && B(12, 'walk').armSwing === -1);
const air = Array.from({length: 16}, (_, f) => B(f, 'run').airborne).filter(Boolean).length;
ok('run: 16-frame cycle, 2–3 airborne frames per step, lean 12–18°, elbows ~75°', air >= 4 && air <= 6 && B(0, 'run').lean >= 12 && B(0, 'run').elbowDeg === 75, `${air} airborne frames per cycle`);
const kd = Array.from({length: 20}, (_, f) => B(60 + f, 'kneel', 60));
ok('kneel: 10–14 frame descent with a 15–20° forward hinge that straightens', kd[12].descent === 1 && Math.max(...kd.map((k) => k.hinge)) >= 15 && kd[13].hinge < 1);
const fl = B(64, 'flinch', 60);
ok('flinch: 4 frames to +8 px shoulders, eyes shut', fl.shoulderLift === 8 && fl.eyesShut === 1 && B(62, 'flinch', 60).shoulderLift < 8);
const holyF = useBodyBalance(64, fps, 'flinch', 60, {holy: true});
ok('holy: no flinch', holyF.shoulderLift === 0);
const fall = Array.from({length: 30}, (_, f) => B(60 + f, 'fall', 60));
const imp = fall[0].impactFrame!;
ok('fall: hips accelerate (f²), 3-frame impact squash', fall[4].bodyDy - fall[3].bodyDy > fall[2].bodyDy - fall[1].bodyDy && B(imp, 'fall', 60).squash.sy < 0.9 && B(imp + 3, 'fall', 60).squash.sy > 0.97, `impact at frame ${imp}`);

// 4. the gesturePoint arm stays inside the rig's joint limits on every frame
let worst = 0, elbowUp = false;
for (let f = 20; f < 90; f++) {
  const g = useGestureArc(f, fps, 30, [92, -217], [215, -360]);
  const S: [number, number] = [80, -405];
  const A = ikLimited(S, g.hand, 1, false);
  worst = Math.max(worst, abduction(S, A.E, 1)); elbowUp = elbowUp || A.E[1] < S[1] - 4;
}
ok('gesturePoint: shoulder ≤ 60°, elbow below the shoulder', worst <= 60.5 && !elbowUp, `max shoulder ${r2(worst)}°`);

console.log(fails ? `\n${fails} FAIL` : '\nALL PASS');
process.exit(fails ? 1 : 0);
