/* Deterministic noise + colour helpers for the FX kit (src/fx). Everything is seeded, so a frame always renders the same.
   Research notes behind the kit: docs/research/VISUAL_RESEARCH.md. */
import {random} from 'remotion';

export const rnd = (seed: string | number) => random(seed);

/** Smooth 1D value noise in [-1, 1]. */
export const noise1 = (x: number, seed: string | number = 0) => {
  const i = Math.floor(x), f = x - i;
  const a = random(`${seed}:${i}`) * 2 - 1, b = random(`${seed}:${i + 1}`) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};

/** Fractal (fBm) 1D noise: several octaves, each half as strong and twice as fine. Roughly in [-1, 1]. */
export const fbm1 = (x: number, seed: string | number = 0, oct = 5, gain = 0.5) => {
  let s = 0, amp = 1, freq = 1, norm = 0;
  for (let o = 0; o < oct; o++) { s += amp * noise1(x * freq, `${seed}o${o}`); norm += amp; amp *= gain; freq *= 2; }
  return s / norm;
};

/** Ridged noise for sharp mountain crests: 1 − |noise|, sharpened. In [0, 1]. */
export const ridged1 = (x: number, seed: string | number = 0, oct = 5) => {
  let s = 0, amp = 0.5, freq = 1, norm = 0;
  for (let o = 0; o < oct; o++) { const n = 1 - Math.abs(noise1(x * freq, `${seed}r${o}`)); s += amp * n * n; norm += amp; amp *= 0.5; freq *= 2.1; }
  return s / norm;
};

const hx = (h: string) => { const n = parseInt(h.replace('#', '').slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (r: number, g: number, b: number) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

/** Mix two #rrggbb colours (p = 0 → a, 1 → b). */
export const mixc = (a: string, b: string, p: number) => {
  const q = Math.max(0, Math.min(1, p)); const A = hx(a), B = hx(b);
  return toHex(A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q, A[2] + (B[2] - A[2]) * q);
};
/** Multiply brightness only (keeps hue): k < 1 darker, k > 1 lighter. */
export const shadec = (a: string, k: number) => { const A = hx(a); return toHex(A[0] * k, A[1] * k, A[2] * k); };

/** ATMOSPHERIC PERSPECTIVE: a colour at depth d (0 = at the camera, 1 = the far horizon) fades toward the sky haze colour.
    Real air: contrast and saturation fall off roughly exponentially with distance (Beer–Lambert), so use 1 − e^(−k·d). */
export const atmos = (col: string, haze: string, d: number, k = 2.2) => mixc(col, haze, (1 - Math.exp(-k * d)) / (1 - Math.exp(-k)));

/** Schlick's Fresnel approximation for water (F0 ≈ 0.02): how much of the sky a water surface reflects when seen at angle
    `grazing` (0 = looking straight down, 1 = looking along the surface toward the horizon). */
export const fresnelWater = (grazing: number) => { const c = Math.cos(Math.max(0, Math.min(1, grazing)) * Math.PI / 2); return 0.02 + 0.98 * Math.pow(1 - c, 5); };

/** Ease helpers (never linear motion). */
export const easeInOut = (p: number) => { const q = Math.max(0, Math.min(1, p)); return q < 0.5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; };
export const clamp01 = (p: number) => Math.max(0, Math.min(1, p));
