/* =====================================================================================================================
   Inertialize — change from one pose / action to the next WITHOUT A POP, even when the new one starts before the old one has
   finished. Body-motion upgrade T1, 2026-12-18. OPT-IN.

   THE BUG THIS FIXES (found in the 2026-12-18 audit):
   • Person.tsx `poses` / `expressions` blend with trackAt(): at each new key the blend restarts FROM THE PREVIOUS KEY'S POSE,
     not from where the arm actually is. Two pose keys closer than 0.6 s (expressions: 0.9 s) make the hands JUMP on the
     second key (the arm was 40 % of the way, and is suddenly 100 % there). A teaching line with gestures on two stressed words
     0.4 s apart pops every time.
   • MotionLibrary.bodyAt: a step that interrupts the one before starts from the right POSITION but with ZERO SPEED — the
     motion curve has a corner (a "velocity pop": the limb stops dead for one frame, then goes).

   THE METHOD (what AAA games use since Gears of War 4 — David Bollo, GDC 2018 "Inertialization: High-Performance Animation
   Transitions in Gears of War"; and Daniel Holden's spring version, theorangeduck.com "Spring-It-On"): switch to the new
   motion AT ONCE, but add the difference (old − new) as an OFFSET that dies away smoothly over the blend time, starting with
   the old motion's speed. Result: position AND speed are continuous; the new motion's timing is not delayed.
   • quintic (Bollo): the offset reaches exactly 0 at the blend time with zero speed and acceleration — a transition that ends
     on a known frame (good for landing on a word). From rest to rest it equals smootherstep (MotionLibrary rule 4).
   • spring (Holden): a critically damped decay with a half-life — never quite ends, very organic.
   Pure functions of time: everything is recomputed from the key list (O(keys)), no state, no cache.
   ===================================================================================================================== */

export type Vec2 = [number, number];
export type Val = number | number[];
export type InertialMode = 'quintic' | 'spring';

const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

/** Bollo's quintic offset decay: offset x0 with velocity v0 goes to exactly 0 (zero velocity + acceleration) at t1; the
 *  blend time is shortened so it never overshoots. Where Bollo zeroes a velocity that points away from the target, we keep
 *  it (smootherstep offset + a decaying velocity term) so speed stays continuous too. */
export function quinticDecay(x0: number, v0: number, t1: number, t: number): {x: number; v: number} {
  if (t <= 0) return {x: x0, v: v0};
  const T0 = Math.max(1e-3, t1);
  if (Math.abs(x0) < 1e-9 && Math.abs(v0) < 1e-9) return {x: 0, v: 0};
  // a pure velocity part: v·t·(1 − u)³ — starts at the given speed, is gone at T with no speed or acceleration left
  const velPart = (v: number, T: number) => {
    if (t >= T) return {x: 0, v: 0};
    const u = t / T, k = (1 - u) ** 3;
    return {x: v * t * k, v: v * (k - 3 * u * (1 - u) ** 2)};
  };
  const sg = x0 < 0 ? -1 : 1;
  const x = Math.abs(x0), v = v0 * sg;                // work with a positive offset
  if (x < 1e-9 || v > 0) {
    // only a speed mismatch (MotionLibrary interrupts), or a speed pushing the offset further away: Bollo would zero the
    // speed (a small corner). Instead: smootherstep decay of the offset + the speed carried and decayed — both continuous.
    const u = Math.min(1, t / T0), sm = u * u * u * (u * (u * 6 - 15) + 10), dsm = 30 * u * u * (1 - u) * (1 - u) / T0;
    const vp = velPart(v0, T0);
    return {x: x0 * (1 - sm) + vp.x, v: -x0 * dsm + vp.v};
  }
  let T = T0;
  if (v < 0) T = Math.min(T, (-5 * x) / v);           // moving toward the target: shorten so it never overshoots (Bollo)
  if (t >= T) return {x: 0, v: 0};
  const a0 = Math.max(0, (-8 * v * T - 20 * x) / (T * T));
  const A = -(a0 * T * T + 6 * v * T + 12 * x) / (2 * T ** 5);
  const B = (3 * a0 * T * T + 16 * v * T + 30 * x) / (2 * T ** 4);
  const C = -(3 * a0 * T * T + 12 * v * T + 20 * x) / (2 * T ** 3);
  const y = A * t ** 5 + B * t ** 4 + C * t ** 3 + (a0 / 2) * t * t + v * t + x;
  const dy = 5 * A * t ** 4 + 4 * B * t ** 3 + 3 * C * t * t + a0 * t + v;
  return {x: y * sg, v: dy * sg};
}

/** Holden's critically damped decay of an offset (x0, v0) with a half-life (seconds). */
export function springDecay(x0: number, v0: number, halflife: number, t: number): {x: number; v: number} {
  if (t <= 0) return {x: x0, v: v0};
  const y = (4 * Math.LN2) / Math.max(1e-4, halflife) / 2;   // = ω
  const j1 = v0 + x0 * y, e = Math.exp(-y * t);
  return {x: e * (x0 + j1 * t), v: e * (v0 - j1 * y * t)};
}

const decay = (x0: number, v0: number, t: number, o: {mode?: InertialMode; blend?: number; halflife?: number}) =>
  (o.mode ?? 'quintic') === 'spring' ? springDecay(x0, v0, o.halflife ?? (o.blend ?? 0.4) / 4, t) : quinticDecay(x0, v0, o.blend ?? 0.4, t);

const arr = (v: Val): number[] => (typeof v === 'number' ? [v] : v);
const back = <V extends Val>(like: V, a: number[]): V => (typeof like === 'number' ? (a[0] as V) : (a as V));

export type Segment<V extends Val> = {
  /** when this motion takes over (seconds) */
  at: number;
  /** the motion itself (a pure function of absolute time), or a fixed pose */
  value: ((t: number) => V) | V;
  /** this transition's blend time (s), else the default */
  blend?: number;
};

const evalSeg = <V extends Val>(s: Segment<V>, t: number): number[] => arr(typeof s.value === 'function' ? (s.value as (t: number) => V)(t) : s.value);

/** INERTIALIZED SEQUENCE: segment i takes over at its `at`; the jump in position AND speed is carried as a decaying offset.
 *  Works for numbers and arrays (a hand target [x, y], a whole list of channels). */
export function inertialize<V extends Val>(segments: Segment<V>[], t: number, o: {mode?: InertialMode; blend?: number; halflife?: number} = {}): V {
  const segs = [...segments].sort((a, b) => a.at - b.at);
  if (!segs.length) throw new Error('inertialize: no segments');
  let i = 0;
  for (let k = 0; k < segs.length; k++) if (t >= segs[k].at) i = k;
  const like = (s: Segment<V>, tt: number): V => (typeof s.value === 'function' ? (s.value as (t: number) => V)(tt) : s.value);
  if (t < segs[0].at) return like(segs[0], t);
  // walk forward: the offset (and its speed) each segment inherits at its switch time
  const h = 1 / 240;
  let off: number[] = evalSeg(segs[0], segs[0].at).map(() => 0), offV = off.slice();
  for (let k = 1; k <= i; k++) {
    const ts = segs[k].at, prev = segs[k - 1], cur = segs[k];
    const oo = {...o, blend: prev.blend ?? o.blend};
    const pa = evalSeg(prev, ts), pb = evalSeg(prev, ts - h), ca = evalSeg(cur, ts), cb = evalSeg(cur, ts - h);
    const dt = ts - prev.at;
    const nOff: number[] = [], nV: number[] = [];
    for (let c = 0; c < ca.length; c++) {
      const d = decay(off[c] ?? 0, offV[c] ?? 0, dt, oo);
      const outPrev = pa[c] + d.x, velPrev = (pa[c] - pb[c]) / h + d.v;   // what the viewer saw just before the switch
      nOff.push(outPrev - ca[c]); nV.push(velPrev - (ca[c] - cb[c]) / h);
    }
    off = nOff; offV = nV;
  }
  const cur = segs[i], base = evalSeg(cur, t);
  const oo = {...o, blend: cur.blend ?? o.blend};
  const out = base.map((b, c) => b + decay(off[c] ?? 0, offV[c] ?? 0, t - cur.at, oo).x);
  return back(like(cur, t), out);
}

/** POP-FREE POSE TRACK — a drop-in for Person's trackAt-style keys: [[time, value], …]. Each key is reached `blend` seconds
 *  after its time (quintic: rest → rest = smootherstep), and a key that arrives mid-move continues from where the limb really
 *  is, at its real speed. Use for explicit hand targets, head turn/pitch/tilt, lean — anything keyed to words. */
export function poseTrack<V extends Val>(keys: [number, V][], t: number, o: {blend?: number; mode?: InertialMode; halflife?: number} = {}): V {
  return inertialize(keys.map(([at, v]) => ({at, value: v})), t, {blend: 0.6, ...o});
}

/** The same, but each key is REACHED at its time (it starts `blend` s earlier) — key the stressed word, not the start. */
export function poseTrackLanding<V extends Val>(keys: [number, V][], t: number, o: {blend?: number; mode?: InertialMode} = {}): V {
  const b = o.blend ?? 0.5;
  return poseTrack(keys.map(([at, v], i) => [i === 0 ? at : at - b, v] as [number, V]), t, {...o, blend: b});
}

/** SMOOTH A STEP PLAN (MotionLibrary.bodyAt or any "each step starts from where the last one got to" system): removes the
 *  velocity corner at every step change. `withSteps(n)` must return the motion when only the first n steps exist (the
 *  "old" motion continuing as if it had not been interrupted). Only numeric channels: pass a `pick` that lists them. */
export function smoothSteps(stepTimes: number[], t: number, motionUpTo: (n: number, t: number) => number[], o: {blend?: number} = {}): number[] {
  const times = [...stepTimes].sort((a, b) => a - b);
  const segs: Segment<number[]>[] = times.map((at, n) => ({at, value: (tt: number) => motionUpTo(n + 1, tt)}));
  if (!segs.length || t < segs[0].at) return motionUpTo(0, t);
  return inertialize(segs, t, {mode: 'quintic', blend: o.blend ?? 0.25});
}

/** QA: the largest one-frame jump in speed of a channel over [t0, t1] (px or rig units per frame²) — a pop shows as a spike. */
export function maxAccelSpike(fn: (t: number) => number, t0: number, t1: number, fps = 30) {
  let worst = 0, at = t0;
  for (let f = Math.ceil(t0 * fps) + 1; f < t1 * fps - 1; f++) {
    const a = fn((f + 1) / fps) - 2 * fn(f / fps) + fn((f - 1) / fps);
    if (Math.abs(a) > worst) { worst = Math.abs(a); at = f / fps; }
  }
  return {worst, at};
}

export const _internal = {clamp};
