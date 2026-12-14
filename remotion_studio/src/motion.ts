// Shared motion helpers for the 3D explainer channel (no linear motion anywhere).
import {Easing, interpolate} from 'remotion';

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const outExpo = Easing.bezier(0.16, 1, 0.3, 1);
export const outCubic = Easing.bezier(0.33, 1, 0.68, 1);
export const inOutCubic = Easing.bezier(0.65, 0, 0.35, 1);
export const inCubic = Easing.bezier(0.32, 0, 0.67, 0);

/** back.out — the house "overshoot then settle" (peak ≈ +8 % for s = 1.70158 · 0.6). */
export const backOut = (t: number, s = 1.02) => {
  const x = clamp01(t) - 1;
  return x * x * ((s + 1) * x + s) + 1;
};

/** eased ramp from a→b over frames [f0, f1] */
export const ramp = (f: number, f0: number, f1: number, a = 0, b = 1, ease = outCubic) =>
  interpolate(f, [f0, f1], [a, b], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** smooth (monotone cubic) value through keyframes [[t, v], …] — gauges/readouts never move linearly */
export const keyed = (t: number, keys: [number, number][]) => {
  if (!keys.length) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t0, v0] = keys[i - 1];
    const [t1, v1] = keys[i];
    if (t <= t1) return v0 + (v1 - v0) * inOutCubic(clamp01((t - t0) / Math.max(1e-6, t1 - t0)));
  }
  return keys[keys.length - 1][1];
};

/** damped camera shake: 3–5 frames, decays to zero (deterministic) */
export const shakeAt = (frame: number, hits: number[], amp = 12, frames = 5) => {
  let x = 0;
  let y = 0;
  for (const h of hits) {
    const k = frame - h;
    if (k < 0 || k > frames) continue;
    const d = Math.exp(-k * 0.9);
    x += amp * d * Math.sin(k * 2.4 + h);
    y += amp * 0.7 * d * Math.cos(k * 3.1 + h * 0.7);
  }
  return [x, y] as const;
};

export const dbToGain = (db: number) => Math.pow(10, db / 20);
