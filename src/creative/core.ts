// Creative-visuals kit — shared helpers (owner 2026-12-16: "creative use of illustrations, not always illustrating EXACTLY
// what is said … equally as understood but more interesting"). Method + rules: .claude/skills/creative-visuals/SKILL.md.
//
// Every kit component is OPT-IN, a pure function of time (no Math.random, no state), eased (never linear), and takes its
// cue times in SECONDS so a scene can key it to words: `at={T.word}` from `tl.at("word")`.
// Each component accepts `t` (seconds). If `t` is left out it reads the current frame of the Sequence it sits in.
import {random, useCurrentFrame, useVideoConfig} from 'remotion';

export const INK = '#1B1611';
export const PARCH = '#EFE3C8';
export const GOLD = '#E8B422';
export const YELLOW = '#FFD93B';
export const CRIMSON = '#B3142A';
export const OFFWHITE = '#F7F1E3';
export const NIGHT = '#141826';

/** seconds: the `t` prop if given, else this Sequence's own clock */
export const useT = (t?: number) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return t ?? frame / fps;
};

export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** easeInOutCubic */
export const smooth = (x: number) => {
  const k = clamp01(x);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};
/** easeOutCubic */
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
/** easeOutExpo — punch-ins, slams */
export const easeOutExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)));
/** easeOutBack — a small overshoot then settle (s = overshoot, 1.7 ≈ 10 %) */
export const easeOutBack = (x: number, s = 1.7) => {
  const k = clamp01(x) - 1;
  return 1 + (s + 1) * k * k * k + s * k * k;
};
/** a damped spring from 0 → 1 that starts at time `at` (stiff, quick settle; pure function of t) */
export const springAt = (t: number, at: number, freq = 2.6, damp = 6.5) => {
  const u = t - at;
  if (u <= 0) return 0;
  return 1 - Math.exp(-damp * u) * Math.cos(freq * Math.PI * 2 * u * 0.5);
};
/** 0 → 1 between at and at + dur with the given easing */
export const cue = (t: number, at: number, dur: number, ease: (x: number) => number = smooth) => ease((t - at) / Math.max(1e-4, dur));
/** seeded 0..1 */
export const rnd = (seed: string | number) => random(`creative-${seed}`);

/** hex colour mix (k = 0 → a, 1 → b) */
export const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  const c = A.map((v, i) => Math.round(lerp(v, B[i], clamp01(k))).toString(16).padStart(2, '0'));
  return `#${c.join('')}`;
};

/** bold outlined lettering (the channel's caption look) as an inline style */
export const outlined = (size: number, color = OFFWHITE, font = "'Montserrat', sans-serif", weight = 900) => ({
  fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.05, color,
  WebkitTextStroke: `${Math.max(4, Math.round(size * 0.16))}px ${INK}`, paintOrder: 'stroke fill' as const,
  textShadow: `0 ${Math.round(size * 0.07)}px 0 rgba(20,17,16,0.7), 0 10px 26px rgba(0,0,0,0.45)`,
  whiteSpace: 'nowrap' as const,
});

/** A point list → SVG path ("M x y L … Z") */
export const polyPath = (pts: [number, number][], close = true) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ') + (close ? ' Z' : '');

/** Resample a closed polygon to n points spaced evenly along its outline (for morphing between two shapes). */
export const resample = (pts: [number, number][], n: number): [number, number][] => {
  const segs: number[] = [];
  let total = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push(d);
    total += d;
  }
  const out: [number, number][] = [];
  let si = 0, acc = 0;
  for (let k = 0; k < n; k++) {
    const target = (k / n) * total;
    while (si < segs.length - 1 && acc + segs[si] < target) acc += segs[si++];
    const a = pts[si], b = pts[(si + 1) % pts.length];
    const f = segs[si] ? (target - acc) / segs[si] : 0;
    out.push([lerp(a[0], b[0], f), lerp(a[1], b[1], f)]);
  }
  return out;
};

/** Rotate a resampled loop so its first point is the one nearest the top-centre (stable, untwisted morphs). */
export const alignStart = (pts: [number, number][]): [number, number][] => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  let s = 0, bestScore = Infinity;
  pts.forEach((p, i) => {
    const score = p[1] + Math.abs(p[0] - cx) * 0.6;   // topmost, nearest the centre line
    if (score < bestScore) { bestScore = score; s = i; }
  });
  return [...pts.slice(s), ...pts.slice(0, s)];
};

/** signed area (>0 = clockwise in screen space) — morph shapes must share a winding */
export const signedArea = (pts: [number, number][]) =>
  pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + (p[0] * q[1] - q[0] * p[1]); }, 0) / 2;
