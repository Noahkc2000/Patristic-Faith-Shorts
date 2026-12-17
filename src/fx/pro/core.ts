/* PRO VFX — shared maths (2026-12-16). Everything in src/fx/pro is a PURE FUNCTION OF TIME: seeded noise (Remotion's
   `random`, never Math.random), eased envelopes (never linear motion), so a frame always renders the same and any frame can be
   rendered alone. Skill + research: .claude/skills/pro-vfx/ · owner summary: docs/research/PRO_VFX.md.
   Nothing here is used by an existing video: every piece is OPT-IN, old renders stay pixel-identical. */
import {random} from 'remotion';

export const rnd = (seed: string | number) => random(seed);
export const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const smoothstep = (e0: number, e1: number, x: number) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

/* ───── easings (curves used by top motion designers: cubic in-out for moves, expo-out for punches, back-out for pops) ───── */
export const easeInOutCubic = (p: number) => { const q = clamp01(p); return q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; };
export const easeOutCubic = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);
export const easeInCubic = (p: number) => Math.pow(clamp01(p), 3);
export const easeOutExpo = (p: number) => { const q = clamp01(p); return q >= 1 ? 1 : 1 - Math.pow(2, -10 * q); };
export const easeInExpo = (p: number) => { const q = clamp01(p); return q <= 0 ? 0 : Math.pow(2, 10 * q - 10); };
export const easeInOutSine = (p: number) => -(Math.cos(Math.PI * clamp01(p)) - 1) / 2;
export const easeOutBack = (p: number, s = 1.70158) => { const q = clamp01(p) - 1; return 1 + (s + 1) * q * q * q + s * q * q; };

/** ATTACK–HOLD–RELEASE envelope around a time `at` (seconds): 0 before, eased up over `attack`, held, eased down over
 *  `release`. The standard way every flash / glow / shake in this kit is switched on and off. */
export const envelope = (t: number, at: number, attack = 0.1, hold = 0, release = 0.3) => {
  if (t < at - attack || t > at + hold + release) return 0;
  if (t < at) return easeOutCubic((t - (at - attack)) / Math.max(1e-6, attack));
  if (t <= at + hold) return 1;
  return 1 - easeInOutSine((t - at - hold) / Math.max(1e-6, release));
};
/** a value that switches on at `from` and off at `to`, easing over `ease` seconds each side (for "this effect lives in this shot") */
export const window01 = (t: number, from: number, to: number, ease = 0.4) => {
  const e = Math.max(1e-6, ease);
  return Math.min(easeInOutSine((t - from) / e), easeInOutSine((to - t) / e));
};

/* ───── noise ───── */
/** smooth 1D value noise in [-1, 1] */
export const vnoise = (x: number, seed: string | number = 0) => {
  const i = Math.floor(x), f = x - i;
  const a = rnd(`${seed}|${i}`) * 2 - 1, b = rnd(`${seed}|${i + 1}`) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};
/** fractal 1D noise (octaves), roughly [-1, 1] */
export const fbm = (x: number, seed: string | number = 0, oct = 3) => {
  let s = 0, amp = 1, fr = 1, n = 0;
  for (let o = 0; o < oct; o++) { s += amp * vnoise(x * fr, `${seed}~${o}`); n += amp; amp *= 0.5; fr *= 2.03; }
  return s / n;
};
/** smooth 2D value noise in [-1, 1] (for wandering particles and smoke turbulence) */
export const vnoise2 = (x: number, y: number, seed: string | number = 0) => {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const h = (a: number, b: number) => rnd(`${seed}|${a},${b}`) * 2 - 1;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  return lerp(lerp(h(ix, iy), h(ix + 1, iy), u), lerp(h(ix, iy + 1), h(ix + 1, iy + 1), u), v);
};

/* ───── ids ───── */
/** a deterministic, url()-safe id for SVG defs: pass something unique per use (the component's seed + its kind) */
export const fxId = (kind: string, seed: string | number) => `pv-${kind}-${String(seed).replace(/[^a-zA-Z0-9_-]/g, '_')}`;

/* ───── colour ───── */
const hx = (h: string) => { const n = parseInt(h.replace('#', '').slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const rgba = (hex: string, a: number) => { const [r, g, b] = hx(hex); return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, a)).toFixed(3)})`; };
export const mix = (a: string, b: string, p: number) => {
  const A = hx(a), B = hx(b), q = clamp01(p);
  return '#' + [0, 1, 2].map((i) => Math.round(A[i] + (B[i] - A[i]) * q).toString(16).padStart(2, '0')).join('');
};

/** BLACKBODY-ish colour ramp for anything hot (embers, sparks, flame): white-yellow when hot → orange → deep red → dark as it cools.
 *  heat 1 = hottest, 0 = cold. */
export const heatColor = (heat: number) => {
  const h = clamp01(heat);
  if (h > 0.8) return mix('#FFD27A', '#FFF6DC', (h - 0.8) / 0.2);
  if (h > 0.5) return mix('#FF8A2A', '#FFD27A', (h - 0.5) / 0.3);
  if (h > 0.2) return mix('#C2321A', '#FF8A2A', (h - 0.2) / 0.3);
  return mix('#3A140C', '#C2321A', h / 0.2);
};

/** STEPPED time ("on twos"): hand-drawn effects (fire tongues, smoke puffs) read more crafted at 12 fps inside a 30 fps video
 *  (Arcane/Spider-Verse practice). step(t, 12) holds each pose for 2–3 frames. Use for FX shapes only, never camera moves. */
export const stepped = (t: number, fps = 12) => Math.floor(t * fps) / fps;
