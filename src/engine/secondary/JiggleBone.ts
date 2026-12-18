/* JIGGLE BONE — a pendulum/spring "bone" driven by its parent's REAL motion (T3 secondary physics, 2026-12-18; opt-in).

   Game engines add life to ears, tails, beards, earrings, a hanging lamp's bail and a sling pouch with "jiggle bones":
   a mass on a springy rod hung from an animated bone (Valve Source `$jigglebone`, Unreal AnimDynamics, Spine physics
   constraints, Live2D pendulums). The rod is pushed by gravity and by the PIVOT's acceleration (when the head nods down,
   the beard tip lags up; when a walker stops, the tassel swings forward), pulled back toward its groomed rest angle by a
   spring, and calmed by damping. A max angle keeps it out of the body (Valve's cone limit).

   This file is the exact physics of a pendulum with a moving pivot, plus a restoring spring:
       L·θ'' = −(g + a_y)·sin θ − a_x·cos θ + k·(θ_rest − θ) − c·θ'          (θ = 0 hanging straight down, + toward +x)
   Pure function of t: it re-integrates over a short window ending at t (like CinematicLife.lagOf), so ANY frame renders
   the same in any order with no cache. Window ≥ 4 × the settle time (default 2 s).

   Use it to drive the EXISTING rig hooks without editing Person.tsx: `life.beardLag` (degrees) and `life.hemLag` accept
   numbers, so  beardLag = jiggle(...).rel  turns the beard's fake sine sway into real follow-through. */
import {DEG, V2, Xform, applyX, clamp} from './SimCore';

export type JiggleSpec = {
  /** the parent's world transform over time (screen px / degrees): a head, a hip, a hand, an animal's head */
  parent: (t: number) => Xform;
  /** pivot in the parent's local units (e.g. the chin (0, −452) in rig units) */
  pivot: V2;
  /** rod length in parent-local units (beard 80–140 rig units, donkey ear 90, sheep tail 60) */
  length: number;
  /** groomed rest angle relative to the parent, degrees (0 = straight down in the parent's frame; ears ≈ 180 = up) */
  rest?: number;
  /** natural frequency of the spring alone, Hz (beard 2.2, long hair 1.4, stiff ear 3.5, fat tail 1.8) */
  hz?: number;
  /** damping ratio ζ (0.15 springy … 0.5 soft … 1 no overshoot) */
  zeta?: number;
  /** how much gravity matters vs the spring (0 = a stiff upright ear, 1 = a free pendulum). Default 0.6 */
  gravityK?: number;
  /** max deviation from rest, degrees (cone limit — keep a beard out of the chest, a tail out of the leg) */
  maxDeg?: number;
  /** drawing units per metre (rig = 400 × screen scale) — sets real gravity */
  pxPerM?: number;
  fps?: number; window?: number; substeps?: number;
  /** optional extra torque per unit length from wind, (t) => m/s² sideways */
  wind?: (t: number) => number;
};

export type JiggleOut = {angle: number; rel: number; svgRot: number; tip: V2; omega: number};

/** Evaluate the jiggle bone at time t. `angle` = world degrees from straight down; `rel` = degrees away from its rest pose
 *  in the parent frame (feed this to life.beardLag / an ear's rotate()); `tip` = world point of the rod's end. */
export function jiggle(t: number, o: JiggleSpec): JiggleOut {
  const fps = o.fps ?? 30, win = o.window ?? 2, sub = o.substeps ?? 6;
  const n = Math.round(win * fps * sub), dt = 1 / (fps * sub);
  const s0 = o.parent(t).s ?? 1;
  const L = o.length * s0;                                       // world length
  const g = 9.8 * (o.pxPerM ?? 400 * s0) * (o.gravityK ?? 0.6);
  const w0 = 2 * Math.PI * (o.hz ?? 2.2), k = w0 * w0, c = 2 * (o.zeta ?? 0.35) * w0;
  const rest = (o.rest ?? 0) * DEG, maxR = (o.maxDeg ?? 35) * DEG;
  const pivotAt = (tt: number) => applyX(o.parent(tt), o.pivot);
  // θ convention: 0 = down, + toward +x. An SVG rotate(+φ) turns a downward rod toward −x, so θ_rest = rest − φ.
  const restWorld = (tt: number) => rest - (o.parent(tt).rot ?? 0) * DEG;
  // pivot acceleration by central difference, sampled on the substep grid
  const h = 0.5 / fps;                                          // half a frame: smooth enough for keyed / eased parents
  const acc = (tt: number): V2 => {
    const a = pivotAt(tt - h), b = pivotAt(tt), cc = pivotAt(tt + h);
    return [(a[0] - 2 * b[0] + cc[0]) / (h * h), (a[1] - 2 * b[1] + cc[1]) / (h * h)];
  };
  let tt = t - win;
  let th = restWorld(tt), om = 0;
  for (let i = 0; i < n; i++) {
    tt = t - win + (i + 1) * dt;
    const a = acc(tt), tr = restWorld(tt);
    const wx = o.wind ? o.wind(tt) * (o.pxPerM ?? 400 * s0) : 0;
    // semi-implicit Euler (stable for these stiffnesses at 180–240 Hz)
    const alpha = (-(g + a[1]) * Math.sin(th) - (a[0] - wx) * Math.cos(th)) / Math.max(1e-3, L) + k * (tr - th) - c * om;
    om += alpha * dt; th += om * dt;
    // cone limit: a soft wall (no bounce-back pop)
    const dev = th - tr;
    if (Math.abs(dev) > maxR) { th = tr + Math.sign(dev) * maxR; om *= -0.15; }
  }
  const P = pivotAt(t);
  const rel = (th - restWorld(t)) / DEG;
  return {angle: th / DEG, rel, svgRot: -rel, tip: [P[0] + Math.sin(th) * L, P[1] + Math.cos(th) * L], omega: om / DEG};
}

/** Presets (picture numbers, tuned at 30 fps; sources in the research doc). */
export const JIGGLE_PRESETS = {
  beardShort: {length: 70, hz: 3.0, zeta: 0.45, gravityK: 0.35, maxDeg: 10},
  beardLong: {length: 130, hz: 2.0, zeta: 0.35, gravityK: 0.55, maxDeg: 14},
  hairLock: {length: 160, hz: 1.5, zeta: 0.3, gravityK: 0.7, maxDeg: 28},
  tassel: {length: 70, hz: 1.8, zeta: 0.2, gravityK: 1, maxDeg: 50},
  donkeyEar: {length: 90, rest: 180, hz: 3.2, zeta: 0.3, gravityK: 0.15, maxDeg: 22},
  sheepEar: {length: 50, rest: 70, hz: 2.6, zeta: 0.35, gravityK: 0.6, maxDeg: 25},
  fatTail: {length: 60, hz: 1.8, zeta: 0.28, gravityK: 0.8, maxDeg: 20},
  earring: {length: 20, hz: 2.4, zeta: 0.12, gravityK: 1, maxDeg: 60},
  lampBail: {length: 50, hz: 0.1, zeta: 0.08, gravityK: 1, maxDeg: 70},
} as const satisfies Record<string, Partial<JiggleSpec>>;

/** Convenience for the rig's beard hook: the beard pivots at the chin (0, −452 rig units) of a figure whose head moves with
 *  `head(t)` (world transform of the HEAD group — figure x/y/scale + head tilt/nod). Returns degrees for `life.beardLag`.
 *  Holy figures: pass holy → softer, no overshoot (ζ 0.8) and a smaller cone (dignified, never a wobble). */
export function beardLagFrom(t: number, head: (t: number) => Xform, o: {long?: boolean; holy?: boolean; fps?: number} = {}): number {
  const P = o.long ? JIGGLE_PRESETS.beardLong : JIGGLE_PRESETS.beardShort;
  const j = jiggle(t, {...P, parent: head, pivot: [0, -452], fps: o.fps, zeta: o.holy ? 0.8 : P.zeta, maxDeg: o.holy ? 6 : P.maxDeg});
  return clamp(j.svgRot, -(o.holy ? 6 : P.maxDeg), o.holy ? 6 : P.maxDeg);
}
