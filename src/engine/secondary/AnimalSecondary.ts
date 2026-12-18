/* ANIMAL SECONDARY MOTION — ears, tails, head nods, fat tails, camel necks, dove heads, fish bodies (T3, 2026-12-18; opt-in).

   PhysicsEngine.quadrupedGait + MotionLibrary.ANIMAL_GAITS give the LEGS. Animals still read as stiff when the ears never move
   ("ears that never move" is a named tell in object-truth ANIMAL_CARDS), the tail is a stick, the head bobs on a plain sine
   instead of dipping as each FORE hoof lands, a dove's head slides along with its body, or a fish wags its tail like a board.
   Everything here is a pure function of time (seeded hashes, no Math.random).

   Numbers (sources in docs/research/2026-12-18_UPGRADE/03_SECONDARY_PHYSICS.md):
   • stride frequency scales with body mass^(−0.15) at equivalent speeds (Heglund & Taylor 1988): horse 500 kg walk ≈ 0.9 Hz
     (horse walk 0.7–1.1 strides/s, duty 0.55–0.75) → donkey 200 kg ≈ 1.05 Hz, sheep 60 kg ≈ 1.25 Hz, goat 45 kg ≈ 1.3 Hz;
   • camels PACE (same-side legs together) — walking speeds ≈ 1.0–2.5 m/s measured;
   • pigeon wingbeat ≈ 8.3–8.6 Hz in level flight, ≈ 20 % faster at take-off (Dial & Biewener; Berg & Biewener);
   • carangiform fish: lateral amplitude envelope A(x)/L = a0 + a1·x + a2·x² (tail peak-to-peak ≈ 0.2 L), body wavelength
     ≈ 1 L, Strouhal number f·A/U ≈ 0.25–0.35 → tail-beat f ≈ 1.5 × (speed in body lengths per second). */
import {V2, Xform, clamp, hash1, lerp, smoother, vnoise} from './SimCore';
import {jiggle, JIGGLE_PRESETS} from './JiggleBone';

/* ------------------------------------------------ 1. gait timing from body mass ------------------------------------------------ */
const GAIT_REF_HZ = {walk: 0.9, trot: 1.45, canter: 1.75, gallop: 2.1} as const;      // a 500 kg horse
export const ANIMAL_MASS_KG = {horse: 500, camel: 500, ox: 600, donkey: 200, sheep: 60, goat: 45, dog: 20, lion: 180} as const;
/** Stride frequency (strides/s) for an animal of this mass in this gait: f = f_horse · (m / 500)^(−0.15). */
export const strideHzFor = (massKg: number, gait: keyof typeof GAIT_REF_HZ = 'walk') => GAIT_REF_HZ[gait] * Math.pow(massKg / 500, -0.15);

/* ------------------------------------------------ 2. head nod locked to the fore footfalls ------------------------------------------------ */
/** A quadruped's head/neck dips just after EACH fore hoof lands (strongest in donkeys and horses at the walk — ANIMAL_CARDS)
 *  and rises as the leg passes under. `LF`/`RF` = fore footfall offsets (fraction of the stride, as in GAITS / ANIMAL_GAITS),
 *  `phase` = the gait's stride phase 0..1. Returns degrees (+ = nose down) — add it to the neck/head rotation. */
export function foreFootNod(phase: number, LF: number, RF: number, amp = 6) {
  const pulse = (p: number) => { const q = ((p % 1) + 1) % 1; return q < 0.3 ? Math.sin((q / 0.3) * Math.PI) ** 2 : 0; };
  return amp * (pulse(phase - LF - 0.02) + pulse(phase - RF - 0.02));
}

/* ------------------------------------------------ 3. ears ------------------------------------------------ */
/** Two ears on a moving head: each is a jiggle bone (lags nods and stops), each SWIVELS on its own toward what the animal
 *  attends to (`attend`: [time, degrees] keys, 0 = up/forward), plus an occasional seeded flick (flies). Returns SVG rotate
 *  degrees for the left and right ear about their bases. `kind` picks donkey (long, upright, slow) or sheep (droopy). */
export function earPair(t: number, o: {head: (t: number) => Xform; base: {l: V2; r: V2}; kind?: 'donkey' | 'sheep' | 'goat' | 'horse';
  attend?: [number, number][]; seed?: number; fps?: number}) {
  const kind = o.kind ?? 'donkey', seed = o.seed ?? 1;
  const P = kind === 'sheep' || kind === 'goat' ? JIGGLE_PRESETS.sheepEar : JIGGLE_PRESETS.donkeyEar;
  const att = (tt: number) => {
    if (!o.attend || !o.attend.length) return 0;
    let v = o.attend[0][1];
    for (let i = 1; i < o.attend.length; i++) v += (o.attend[i][1] - o.attend[i - 1][1]) * smoother((tt - o.attend[i][0]) / 0.3);
    return v;
  };
  const flick = (tt: number, k: number) => {
    // a flick every 3–7 s per ear: 4 frames back, 6 frames return
    const slot = 5, ts = tt + hash1(seed + k) * slot, j = Math.floor(ts / slot);
    const st = j * slot + hash1(seed * 3 + j * 1.7 + k) * 3.5;       // one flick somewhere in each 5 s slot
    const u = (ts - st) / 0.34;
    return u > 0 && u < 1 ? (u < 0.4 ? u / 0.4 : 1 - (u - 0.4) / 0.6) * (k ? 1 : -1) * 22 : 0;
  };
  const one = (b: V2, k: number) => {
    const j = jiggle(t, {...P, parent: o.head, pivot: b, fps: o.fps});
    const indep = vnoise(t * 0.4, seed * 7 + k * 3) * 8;            // ears move separately, never mirrored
    return j.svgRot + att(t) * (k ? 1 : 0.8) + indep + flick(t, k);
  };
  return {l: one(o.base.l, 0), r: one(o.base.r, 1)};
}

/* ------------------------------------------------ 4. tails ------------------------------------------------ */
/** A swishing hair tail (donkey/horse/ox/camel): per-segment angles (degrees, SVG, + = toward +x) from root to tuft. A slow
 *  pendulum sway with the stride + a seeded fly-swat LASH every few seconds: the root moves first and the wave travels down
 *  the tail (each segment 2 frames later, amplitude growing to the tip — successive breaking of joints). */
export function tailSwish(t: number, o: {segments?: number; seed?: number; strideHz?: number; lashEvery?: number; calm?: boolean; fps?: number}) {
  const n = o.segments ?? 6, seed = o.seed ?? 1, fps = o.fps ?? 30, every = o.lashEvery ?? 4.5;
  const lash = (tt: number) => {
    const j = Math.floor(tt / every), st = j * every + hash1(seed * 5.3 + j) * every * 0.6;
    const u = (tt - st) / 0.55, side = hash1(seed + j * 2.1) < 0.5 ? -1 : 1;
    return u > 0 && u < 1 ? side * Math.sin(u * Math.PI) * (u < 0.3 ? 1 : 1 - (u - 0.3) * 0.6) * (o.calm ? 12 : 34) : 0;
  };
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const d = (i * 2) / fps, k = 0.35 + 0.65 * (i / (n - 1));
    const sway = Math.sin(2 * Math.PI * (o.strideHz ?? 1) * (t - d)) * 4 * k;
    out.push(sway + lash(t - d) * k + vnoise((t - d) * 0.6, seed + 11) * 3 * k);
  }
  return out;
}
/** Build tail points from `tailSwish` angles: root (world), base direction (deg, 0 = down), segment length. */
export function tailPoints(root: V2, baseDeg: number, segLen: number, angles: number[]): V2[] {
  const pts: V2[] = [root];
  let a = baseDeg;
  for (const d of angles) { a = baseDeg + d; const r = (a * Math.PI) / 180, p = pts[pts.length - 1]; pts.push([p[0] - Math.sin(r) * segLen, p[1] + Math.cos(r) * segLen]); }
  return pts;
}
/** The fat-tailed (Awassi) sheep's tail: a heavy pad that bounces with the hips — a jiggle on the hip transform. SVG degrees. */
export const fatTailBounce = (t: number, hips: (t: number) => Xform, base: V2, fps = 30) =>
  jiggle(t, {...JIGGLE_PRESETS.fatTail, parent: hips, pivot: base, fps}).svgRot;

/* ------------------------------------------------ 5. camel ------------------------------------------------ */
/** The camel's pace: the body ROLLS toward the planted side (±3–5°), the long neck PUMPS twice per stride (forward/down as
 *  each side lands) while the head counter-rotates to stay nearly level (the rider sees a steady head), the hump lags the
 *  body by ~3 frames. Degrees / rig px. */
export function camelPace(t: number, o: {hz?: number; size?: number} = {}) {
  const hz = o.hz ?? 0.75, a = 2 * Math.PI * hz * t, s = o.size ?? 1;
  const roll = Math.sin(a) * 4;
  const neck = Math.sin(2 * a - 0.5) * 7;                          // 2 pumps per stride
  return {roll, neck, headCounter: -neck * 0.75, humpLag: Math.sin(2 * a - 0.5 - 0.6) * 3 * s, bob: -Math.abs(Math.sin(a)) * 6 * s};
}

/* ------------------------------------------------ 6. birds ------------------------------------------------ */
/** A walking dove/pigeon's HEAD-BOB: the head HOLDS still in the world while the body walks under it, then THRUSTS forward
 *  to a new hold — one cycle per step. `bodyX(t)` = the body's world x; returns the head's x offset from its rest spot on the
 *  body (px). hold ≈ 60 % of the step; the thrust is fast (smootherstep), so the head never just slides with the body. */
export function doveHeadBob(t: number, bodyX: (t: number) => number, o: {stepHz?: number; reach?: number} = {}) {
  const hz = o.stepHz ?? 2.6, T = 1 / hz, ph = ((t % T) + T) % T, ts = t - ph, hold = 0.6 * T;
  const A = o.reach ?? 6;
  const fixedX = bodyX(ts) + A;                                     // where the head was parked at this cycle's start
  if (ph < hold) return fixedX - bodyX(t);
  const u = (ph - hold) / (T - hold), nextFixed = bodyX(ts + T) + A;
  return lerp(fixedX, nextFixed, smoother(u)) - bodyX(t);
}
/** Wingbeat rate you can actually SHOW at a frame rate: a real pigeon beats ≈ 8.6 Hz (≈ 10 Hz at take-off) = 3–3.5 frames
 *  per beat at 30 fps — that strobes/aliases. Show ≤ fps/4.5 (≈ 6.7 Hz at 30 fps) AND put the wings in <SubframeBlur>, or keep
 *  the true rate only with blur on every frame. Returns the display rate. */
export const safeWingHz = (trueHz: number, fps = 30) => Math.min(trueHz, fps / 4.5);
export const PIGEON = {cruiseHz: 8.6, takeoffHz: 10.3, landingHz: 8.6, downstrokeFrac: 0.55} as const;

/* ------------------------------------------------ 7. fish ------------------------------------------------ */
/** A carangiform fish (tilapia "St Peter's fish", sardines, barbel): lateral offset of the body midline at x ∈ [0 (nose), 1 (tail)]
 *  for a body of length L px swimming at `speedBL` body lengths per second. A travelling wave head → tail with a quadratic
 *  amplitude envelope (nose barely moves, tail ±0.1 L), wavelength ≈ 1 L, frequency from Strouhal ≈ 0.3. Returns sample
 *  points of the midline (in the fish's own frame: +x toward the tail, y lateral) and the tail angle in degrees. */
export function fishBody(t: number, o: {L: number; speedBL?: number; n?: number; seed?: number; turn?: number}) {
  const L = o.L, U = Math.max(0.2, o.speedBL ?? 1), n = o.n ?? 10;
  const f = clamp(1.5 * U, 0.6, 8);                                // tail beats per second
  const lam = 1.0;                                                 // body wavelengths per body length
  const env = (x: number) => 0.02 - 0.08 * x + 0.16 * x * x;       // A(x)/L: 0.02 at the nose, 0.10 at the tail (0.2 L p-p)
  const pts: V2[] = [];
  const ph0 = (o.seed ?? 0) * 0.37;
  for (let i = 0; i <= n; i++) {
    const x = i / n;
    const y = env(x) * L * Math.sin(2 * Math.PI * (x / lam - f * t) + ph0) + (o.turn ?? 0) * x * x * L * 0.25;
    pts.push([x * L, y]);
  }
  const a = pts[n - 1], b = pts[n];
  return {pts, tailDeg: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, beatHz: f};
}
/** A fish out of water (a net hauled in, John 21): it flops by bending its whole body into a C, snapping to the other side
 *  every 0.35–0.7 s (seeded), with rests in between as it tires. Returns the body curvature −1..1 (C to one side or the other)
 *  — bend the midline by curvature × x² × 0.45 L — and a small hop height (px) on each snap. */
export function fishFlop(t: number, o: {seed?: number; tired?: number; L?: number} = {}) {
  const seed = o.seed ?? 1, L = o.L ?? 100;
  let tt = 0, k = 0, side = 1, last = -1;
  while (tt <= t && k < 400) { last = tt; tt += 0.35 + hash1(seed * 9.1 + k) * 0.35 + (o.tired ?? 0) * hash1(seed + k * 3.3) * 1.2; side = -side; k++; }
  const u = (t - last) / 0.12;
  const curv = side * (u < 1 ? smoother(u) * 2 - 1 : 1) * 0.9;
  return {curvature: curv, hop: u < 1.6 ? Math.sin(Math.min(1, u / 1.6) * Math.PI) * L * 0.12 : 0};
}
