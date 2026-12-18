/* =====================================================================================================================
   SecondOrder — "give it personality": a value (a hand target, a head angle, a prop, a camera aim) that FOLLOWS another value
   the way a real limb follows the brain's command — with lag, a little overshoot or none, and (optionally) a tiny counter-move
   first. Body-motion upgrade T1, 2026-12-18. OPT-IN: nothing in the old rig uses this unless a scene calls it.

   PLAIN WORDS (for the owner): instead of sliding a hand from A to B along a fixed curve, we give the hand three dials —
     f   how quick it is (natural frequency, Hz: 1 = slow and heavy, 2–3 = a normal arm, 4+ = snappy)
     ζ   how much it wobbles at the end (zeta: 0.3 wobbly like cloth, 0.7 a lively arm, 1 = arrives exactly, never passes)
     r   how it starts (0 = eases out gently, 1 = starts at once, >1 = overshoots the start, <0 = pulls back first =
         anticipation)
   and let physics do the in-betweens. This is the method from t3ssel8r's "Giving Personality to Procedural Animations using
   Math" (2022): k2·y'' + k1·y' + y = x + k3·x', with k1 = ζ/(πf), k2 = 1/(2πf)², k3 = r·ζ/(2πf).

   WHAT IS DIFFERENT HERE (why it is safe for Remotion):
   • EXACT, not Euler. Between two samples the input is treated as a straight line and the 2-D linear system is solved in
     closed form (under-, critically and over-damped cases). Any step size is stable and gives the same answer, so a render
     on 4 cores, out of order, gives identical frames.
   • PURE FUNCTION OF TIME. `followKeys` (step inputs, e.g. pose keys on word times) is a closed-form sum of step responses —
     no simulation at all. `follow` (any input function) re-simulates a short window ending at t, starting from the
     steady-state of the input, so it needs no stored state and no cache (the start error decays below 0.1 %).
   • NO Math-random, no linear easing; numbers in = numbers out.

   Units: seconds. Values: any number (rig units, degrees, px). Vectors: run per component (the system is linear).
   ===================================================================================================================== */

export type Vec2 = [number, number];

/** f = natural frequency (Hz) · zeta = damping ratio · r = initial response (0 smooth start, 1 immediate, > 1 overshoot the
 *  start, < 0 anticipation: moves the wrong way first) */
export type SOParams = {f: number; zeta: number; r?: number};

/** Tuned starting points (check them on the MotionUpgradeTest sheet). Settle time ≈ 4 / (ζ·2πf) seconds. */
export const SO_PRESETS = {
  /** a hand reaching for a target: quick start, the faintest overshoot (~2 %), settles in ≈ 0.35 s */
  hand: {f: 2.4, zeta: 0.78, r: 0.4},
  /** a calm hand (teaching, offering): no overshoot */
  handCalm: {f: 1.8, zeta: 1.0, r: 0.2},
  /** holy figures: dignified, critically damped, never overshoots, never anticipates (reverence guard) */
  holy: {f: 1.5, zeta: 1.0, r: 0},
  /** the head turning to look at something (after the eyes): a soft landing */
  head: {f: 2.0, zeta: 0.85, r: 0.3},
  /** torso / hips / whole-body weight: slow, heavy, no wobble */
  body: {f: 1.1, zeta: 1.0, r: 0},
  /** a heavy carried object (water jar, beam) or a tired person */
  heavy: {f: 0.8, zeta: 0.95, r: -0.1},
  /** lively, snappy (children, joy, Stickman-like energy) — overshoots about 15 % */
  snappy: {f: 3.2, zeta: 0.5, r: 1.6},
  /** anticipation built in: starts ~8 % the wrong way, then goes (pointing, throwing, a sudden reach) */
  anticipate: {f: 2.2, zeta: 0.72, r: -0.7},
  /** loose secondary parts: sleeves, hem, beard tip, a hanging strap (use VerletChain for real hanging chains) */
  cloth: {f: 1.7, zeta: 0.3, r: 0},
  /** the camera aim following a subject (a real operator lags and eases) */
  camera: {f: 0.9, zeta: 1.0, r: 0},
} satisfies Record<string, SOParams>;
export type SOPresetName = keyof typeof SO_PRESETS;

const TAU = Math.PI * 2;
const omega = (p: SOParams) => TAU * Math.max(1e-3, p.f);
const kk3 = (p: SOParams) => ((p.r ?? 0) * p.zeta) / omega(p);

/** The homogeneous solution of e'' + 2ζω e' + ω² e = 0 after time `h`, from (e0, v0). Exact. */
export function homogeneous(e0: number, v0: number, h: number, w: number, z: number): [number, number] {
  if (h <= 0) return [e0, v0];
  if (Math.abs(z - 1) < 1e-4) {                                   // critically damped
    const E = Math.exp(-w * h), B = v0 + w * e0;
    return [E * (e0 + B * h), E * (v0 - w * B * h)];
  }
  if (z < 1) {                                                    // under-damped (wobbles)
    const wd = w * Math.sqrt(1 - z * z), E = Math.exp(-z * w * h), c = Math.cos(wd * h), s = Math.sin(wd * h);
    return [E * (e0 * c + ((v0 + z * w * e0) / wd) * s), E * (v0 * c - ((z * w * v0 + w * w * e0) / wd) * s)];
  }
  const q = Math.sqrt(z * z - 1), r1 = -w * (z - q), r2 = -w * (z + q);   // over-damped (sluggish)
  const c1 = (v0 - r2 * e0) / (r1 - r2), c2 = e0 - c1;
  const a = Math.exp(r1 * h), b = Math.exp(r2 * h);
  return [c1 * a + c2 * b, c1 * r1 * a + c2 * r2 * b];
}

/** One exact step: the state (y, v) at the start of a step of length h, the input going in a straight line from xa to xb. */
export function soStep(y: number, v: number, xa: number, xb: number, h: number, p: SOParams): [number, number] {
  if (h <= 0) return [y, v];
  const w = omega(p), z = Math.max(1e-3, p.zeta), s = (xb - xa) / h;
  const a0 = xa + kk3(p) * s - (2 * z * s) / w;                  // particular solution yp(τ) = a0 + s·τ (tracks the ramp)
  const [e, ev] = homogeneous(y - a0, v - s, h, w, z);
  return [a0 + s * h + e, s + ev];
}

/** The steady state a follower settles into while its input moves at constant speed s (no start-up wobble). */
const steady = (x: number, s: number, p: SOParams): [number, number] => [x + kk3(p) * s - (2 * Math.max(1e-3, p.zeta) * s) / omega(p), s];

/** how long a window `follow` needs so the start condition has died away (≥ 7 time constants), 0.4–4 s */
export const settleWindow = (p: SOParams) => Math.min(4, Math.max(0.4, 7 / (Math.max(0.08, p.zeta) * omega(p))));

export type FollowOpts = SOParams & {
  /** composition fps (default 30): the input is sampled `sub` times per frame */
  fps?: number;
  /** samples per frame (default 2; the solve is exact between samples, so 1–2 is plenty) */
  sub?: number;
  /** when the input starts mattering (the follower is at rest on the input before it). Default: a settle window before t */
  t0?: number;
};

/** FOLLOW ANY INPUT: the follower's value and speed at time t. `input` is a pure function of time (e.g. a hand target that a
 *  pose library returns, a character's x on a path). */
export function follow(input: (t: number) => number, t: number, o: FollowOpts): {y: number; v: number} {
  const fps = o.fps ?? 30, sub = Math.max(1, o.sub ?? 2);
  const win = settleWindow(o);
  const start = o.t0 !== undefined ? Math.max(o.t0, t - Math.max(win, 6)) : t - win;
  const n = Math.max(1, Math.ceil((t - start) * fps * sub));
  const h = (t - start) / n;
  if (h <= 0) { const x = input(t); return {y: x, v: 0}; }
  let xa = input(start);
  const s0 = o.t0 !== undefined && start <= o.t0 ? 0 : (input(start + h) - xa) / h;
  let [y, v] = steady(xa, s0, o);
  for (let i = 1; i <= n; i++) {
    const xb = input(start + i * h);
    [y, v] = soStep(y, v, xa, xb, h, o);
    xa = xb;
  }
  return {y, v};
}

/** FOLLOW a 2-D point (hand target, prop, head offset). */
export function follow2(input: (t: number) => Vec2, t: number, o: FollowOpts): {p: Vec2; v: Vec2} {
  const fps = o.fps ?? 30, sub = Math.max(1, o.sub ?? 2);
  const win = settleWindow(o);
  const start = o.t0 !== undefined ? Math.max(o.t0, t - Math.max(win, 6)) : t - win;
  const n = Math.max(1, Math.ceil((t - start) * fps * sub));
  const h = (t - start) / n;
  if (h <= 0) { return {p: input(t), v: [0, 0]}; }
  let a = input(start);
  const b0 = input(start + h);
  const fresh = o.t0 !== undefined && start <= o.t0;
  let [x, vx] = steady(a[0], fresh ? 0 : (b0[0] - a[0]) / h, o);
  let [y, vy] = steady(a[1], fresh ? 0 : (b0[1] - a[1]) / h, o);
  for (let i = 1; i <= n; i++) {
    const b = input(start + i * h);
    [x, vx] = soStep(x, vx, a[0], b[0], h, o);
    [y, vy] = soStep(y, vy, a[1], b[1], h, o);
    a = b;
  }
  return {p: [x, y], v: [vx, vy]};
}

/** CLOSED FORM for keyed inputs (pose keys on word times): the input jumps to each key's value at its time; the follower is
 *  the exact sum of step responses — no simulation, O(number of keys). The first key's value is where it starts. */
export function followKeys(keys: [number, number][], t: number, p: SOParams): {y: number; v: number} {
  if (!keys.length) return {y: 0, v: 0};
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  const w = omega(p), z = Math.max(1e-3, p.zeta), v0 = (p.r ?? 0) * z * w;   // a step in x gives y' a kick of k3·ω² = rζω
  let y = ks[0][1], v = 0;
  for (let i = 1; i < ks.length; i++) {
    const [ti, xi] = ks[i];
    if (ti > t) break;
    const d = xi - ks[i - 1][1];
    const [e, ev] = homogeneous(-1, v0, t - ti, w, z);                // unit step response = 1 + e
    y += d * (1 + e); v += d * ev;
  }
  return {y, v};
}

/** followKeys for 2-D points (hand targets keyed to words). */
export function followKeys2(keys: [number, Vec2][], t: number, p: SOParams): {p: Vec2; v: Vec2} {
  const X = followKeys(keys.map(([k, q]) => [k, q[0]] as [number, number]), t, p);
  const Y = followKeys(keys.map(([k, q]) => [k, q[1]] as [number, number]), t, p);
  return {p: [X.y, Y.y], v: [X.v, Y.v]};
}

/** Daniel Holden's "half-life" dial → f for a critically damped follower (ζ = 1): the distance left halves every `halflife`
 *  seconds (roughly). halflife 0.1 s = a quick hand, 0.2 s = a calm arm, 0.4 s = a heavy body. */
export const fromHalflife = (halflife: number): SOParams => ({f: Math.LN2 / (Math.PI * Math.max(1e-3, halflife)), zeta: 1, r: 0});
// (Holden, "Spring-It-On": damping y = 4·ln2/halflife and the envelope decays as e^(−y/2·t), so ω = 2·ln2/halflife, f = ω/2π.)

/** How a preset behaves (for QA and the doc): overshoot %, time to 95 %, anticipation dip %, from a unit step. */
export function describe(p: SOParams, fps = 30) {
  let peak = 0, dip = 0, t95 = -1;
  for (let i = 0; i <= fps * 4; i++) {
    const tt = i / fps, y = followKeys([[0, 0], [0, 1]], tt, p).y;
    peak = Math.max(peak, y); dip = Math.min(dip, y);
    if (t95 < 0 && y >= 0.95) t95 = tt;
  }
  return {overshootPct: Math.max(0, (peak - 1) * 100), anticipationPct: -dip * 100, t95};
}
