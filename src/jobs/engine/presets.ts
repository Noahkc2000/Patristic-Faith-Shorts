// JOBS CHANNEL — motion presets for working bodies (skill: human-biomechanics-physics).
// Springs are {mass, stiffness, damping} for organicPhysics.springProgress (ζ = damping / (2·√(k·m)): < 1 overshoots).
// Curves are cubic-beziers for keyed moves that must ARRIVE at an exact frame (a strike landing on its SFX frame).
// Nothing here changes a shared default — it is all Jobs-only and opt-in.
import {Easing} from 'remotion';
import type {SpringCfg} from '../../utils/organicPhysics';

export const FPS = 30;

/** ζ of a spring, for docs and QA. */
export const zeta = (c: SpringCfg) => (c.damping ?? 12) / (2 * Math.sqrt((c.stiffness ?? 100) * (c.mass ?? 1)));

export const WORK_SPRINGS = {
  // heavy / sluggish effort
  heavyLift: {mass: 3, stiffness: 90, damping: 30},        // ζ≈0.91 — slow to start, no bounce: the load fights back
  exhaustedWalk: {mass: 2, stiffness: 60, damping: 20},    // ζ≈0.91 — late, low-energy settles
  brace: {mass: 1.5, stiffness: 200, damping: 34},         // ζ≈0.98 — sets firm, no wobble
  // snappy / precision tool work
  hammerStrike: {mass: 0.3, stiffness: 400, damping: 6},   // ζ≈0.27 — the RING after contact (vibration up the haft)
  wristFlick: {mass: 0.2, stiffness: 300, damping: 9},     // ζ≈0.58 — quick flick, one small overshoot
  chiselTap: {mass: 0.25, stiffness: 500, damping: 12},    // ζ≈0.54 — tiny, crisp, settles in ~4 f
  // sudden hazard reactions
  flinch: {mass: 0.4, stiffness: 520, damping: 18},        // ζ≈0.62 — 3-frame onset
  slip: {mass: 1.2, stiffness: 140, damping: 9},           // ζ≈0.35 — arms windmill, body wobbles before it catches
  recoil: {mass: 0.5, stiffness: 260, damping: 10},        // ζ≈0.44 — thrown back, swings past, settles
  coughingFit: {mass: 0.3, stiffness: 350, damping: 10},   // ζ≈0.49 — one sharp chest contraction per cough
} as const satisfies Record<string, SpringCfg>;
export type WorkSpring = keyof typeof WORK_SPRINGS;

/** Cubic-bezier control points [x1, y1, x2, y2]. */
export const WORK_CURVES = {
  heavyLift: [0.6, 0, 0.4, 1],        // long slow start (breaking the load free), steady middle, soft top
  exhaustedWalk: [0.45, 0, 0.55, 1],  // even, heavy, no snap
  windUp: [0.3, 0, 0.2, 1],           // anticipation: quick start, long hang at the top (the "loaded" moment)
  strike: [0.55, 0, 0.85, 0.5],       // ACCELERATES INTO CONTACT — fastest on the impact frame, never eases out before it
  hammerStrike: [0.55, 0, 0.85, 0.5],
  wristFlick: [0.1, 0.9, 0.2, 1],     // fast out, soft landing
  chiselTap: [0.5, 0, 0.9, 0.55],     // small accelerate-in tap
  recover: [0.25, 0.1, 0.25, 1],      // tool back up after the hit
  flinch: [0.05, 0.9, 0.2, 1],        // almost instant away-move
  slip: [0.7, 0, 0.9, 0.6],           // foot goes out accelerating
  recoil: [0.1, 0.8, 0.3, 1],
  coughingFit: [0.15, 0.85, 0.3, 1],
  push: [0.42, 0, 0.58, 1],           // easeInOut for camera pushes (dolly-tension uses a longer, slower version)
  dollyTension: [0.37, 0, 0.63, 1],   // easeInOutSine
  punch: [0.16, 1, 0.3, 1],           // easeOutExpo — punch-ins / macro snaps
  whip: [0.7, 0, 0.3, 1],             // whip pan: slow-fast-slow, blur peaks in the middle
} as const;
export type WorkCurve = keyof typeof WORK_CURVES;

const curveCache: Partial<Record<WorkCurve, (x: number) => number>> = {};
export function curve(name: WorkCurve): (x: number) => number {
  if (!curveCache[name]) { const [a, b, c, d] = WORK_CURVES[name]; curveCache[name] = Easing.bezier(a, b, c, d); }
  return curveCache[name]!;
}

/** Keyed value with a bezier per segment: keys [time s, value, curve of the segment ENDING here]. Holds before/after. */
export function keyed(t: number, keys: [number, number, WorkCurve?][]): number {
  // Keys out of time order make the value JUMP (lesson 2026-12-12: sledge snapped up at 1.77 s) — sort a copy if needed.
  for (let i = 1; i < keys.length; i++) if (keys[i][0] < keys[i - 1][0]) { keys = [...keys].sort((a, b) => a[0] - b[0]); break; }
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, c] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      const u = t1 > t0 ? (t - t0) / (t1 - t0) : 1;
      return v0 + (v1 - v0) * curve(c ?? 'push')(Math.max(0, Math.min(1, u)));
    }
  }
  return keys[keys.length - 1][1];
}

/** LOAD CLASSES (skill §1): what weight does to a body. `lean` deg forward, `sink` hips down in head-heights,
 *  `sps` steps per second, `stride` × normal speed, `bob` × hip bob, `breath` × breathing depth, `armOut` balance arm. */
export const LOAD = {
  none: {kg: 0, lean: 3, sink: 0, sps: 1.9, stride: 1, bob: 1, breath: 1, armOut: 0},
  light: {kg: 5, lean: 4, sink: 0.01, sps: 1.85, stride: 0.95, bob: 1, breath: 1.1, armOut: 0.04},       // < 5 kg: a lantern, a bucket of nails
  medium: {kg: 20, lean: 9, sink: 0.04, sps: 1.6, stride: 0.8, bob: 1.2, breath: 1.35, armOut: 0.14},    // 10–25 kg: a full bucket, a toolbox, a hod
  heavy: {kg: 40, lean: 15, sink: 0.08, sps: 1.35, stride: 0.62, bob: 1.35, breath: 1.6, armOut: 0.24},  // 25–50 kg: a coal sack, a crate
  crushing: {kg: 70, lean: 22, sink: 0.13, sps: 1.1, stride: 0.45, bob: 1.5, breath: 2, armOut: 0.32},   // > 50 kg: a quarter of beef, a hauling rope at a sledge
} as const;
export type LoadClass = keyof typeof LOAD;

/** Deterministic hash → [0,1) (never Math.random). */
export function hash01(seed: string | number, i = 0): number {
  let h = 2166136261 ^ i;
  const s = String(seed);
  for (let k = 0; k < s.length; k++) { h ^= s.charCodeAt(k); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
