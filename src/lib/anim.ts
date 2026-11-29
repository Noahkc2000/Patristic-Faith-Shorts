import {Easing, interpolate} from 'remotion';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** 0→1 between seconds a and b, gentle ease (no bounce). */
export const ramp = (t: number, a: number, b: number, ease = Easing.inOut(Easing.sin)) =>
  interpolate(t, [a, b], [0, 1], {...clamp, easing: ease});
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** fade in at a over d, fade out at b over d */
export const window01 = (t: number, a: number, b: number, d = 0.5) =>
  Math.min(ramp(t, a, a + d), 1 - ramp(t, b - d, b));
export const wobble = (t: number, speed = 1, seed = 0) =>
  Math.sin(t * speed * 2 * Math.PI + seed * 12.9898) * 0.6 +
  Math.sin(t * speed * 1.7 * 2 * Math.PI + seed * 78.233) * 0.4;
export {Easing};
/** Numeric keyframe track: values ease to each new key over `dur` seconds. */
export const track = (keys: [number, number[]][], t: number, dur = 0.9): number[] => {
  let i = 0;
  for (let k = 0; k < keys.length; k++) if (t >= keys[k][0]) i = k;
  const a = keys[Math.max(0, i - 1)][1];
  const b = keys[i][1];
  const x = i === 0 ? 1 : Math.min(1, Math.max(0, (t - keys[i][0]) / dur));
  const p = x * x * (3 - 2 * x);
  return a.map((v, j) => v + (b[j] - v) * p);
};
