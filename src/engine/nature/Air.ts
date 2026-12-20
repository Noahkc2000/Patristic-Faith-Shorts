/* THE AIR BETWEEN YOU AND THE DISTANCE (Ultra T20, 2026-12-19; research: 20_NATURE_RESEARCH.md §16).

   Far things fade toward the colour of the sky at the horizon. How fast depends on ONE number, the visual range V: how
   far away a dark hill can just be made out. The law is  contrast left = exp(−3.912 x distance / V).
   The older helpers fade over 6-220 metres, which suits a room or a courtyard. A landscape needs kilometres: on a hot
   summer day (V 15 km) the far shore of the lake, 10 km away, keeps only 7 % of its contrast and is a pale flat shape;
   on a clear winter morning (V 80 km) it is crisp. One V for the whole shot: land, water, far trees and low clouds.
   Pure functions. Distances in METRES unless a name says km. */

export const AIR = {
  /** the day after winter rain: Hermon stands out sharp */ clearWinter: {V: 80_000, tint: '#C2D6EA'},
  /** an ordinary clear day */ clear: {V: 50_000, tint: '#BFD4E8'},
  /** spring, a little moisture */ spring: {V: 30_000, tint: '#C6D6E4'},
  /** humid summer haze over the lake and the rift */ summerHaze: {V: 15_000, tint: '#D5E0E6'},
  /** a dust day from the desert (the east wind): tan, weak shadows */ dust: {V: 4_000, tint: '#D8C59A'},
  /** rain falling */ rain: {V: 3_000, tint: '#8E9AA6'},
  /** mist on the water at dawn */ mist: {V: 1_500, tint: '#D9DEE2'},
  /** fog */ fog: {V: 400, tint: '#CFD4D8'},
  /** night under a full moon: you see far less far */ moonNight: {V: 12_000, tint: '#24365C'},
} as const;
export type AirName = keyof typeof AIR;
export type Air = {/** visual range, m */ V: number; /** the colour far things fade to (the sky at the horizon) */ tint: string};
export const airFor = (a: AirName | Air | number, tint?: string): Air => (typeof a === 'number' ? {V: a, tint: tint ?? AIR.clear.tint} : typeof a === 'string' ? {...AIR[a], ...(tint ? {tint} : {})} : a);

/** Share of a thing's contrast that is left at distance d (m): 1 = as if next to you, 0 = gone into the sky. */
export const airK = (d: number, V: number) => Math.exp((-3.912 * Math.max(0, d)) / Math.max(1, V));
/** The opposite: how much of the sky colour to mix in, 0..1. */
export const hazeAmount = (d: number, air: Air | number) => 1 - airK(d, typeof air === 'number' ? air : air.V);
/** The distance at which a share `k` of contrast is left (k 0.5: half gone). */
export const distanceForK = (k: number, V: number) => (-Math.log(Math.max(1e-4, Math.min(1, k))) * V) / 3.912;

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
export const mixHex = (a: string, b: string, k: number) => { const A = rgb(a), B = rgb(b), kk = Math.max(0, Math.min(1, k)); return hex(A.map((v, i) => v + (B[i] - v) * kk)); };
/** Brightness of a colour, 0..100 (the squint value). */
export const valueOf = (h: string) => { const [r, g, b] = rgb(h); return ((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255) * 100; };

/** A thing's colour seen through `d` metres of that air. Darks lift and cool first; lights only lose a little: that is
    what mixing toward the horizon colour does. `darkFirst` (default on) fades dark colours a touch sooner than light ones,
    as painters see it. */
export function hazeMix(colour: string, d: number, air: Air, o: {darkFirst?: boolean; horizon?: string} = {}) {
  let k = airK(d, air.V);
  if (o.darkFirst !== false) { const dark = 1 - valueOf(colour) / 100; k = Math.pow(k, 1 + 0.25 * (dark - 0.5)); }
  return mixHex(o.horizon ?? air.tint, colour, k);
}
/** Ink lines thin and pale with distance, and beyond about 2 km there are none (painted-light rule + this law). */
export const inkAt = (d: number, air: Air, w0 = 4) => { const k = airK(d, air.V) * Math.max(0, 1 - d / 2000); return {w: Math.max(0, w0 * (0.25 + 0.75 * k) * (d > 2000 ? 0 : 1)), o: k}; };

/** The nearest fit of the engine's 3D fog to this air. The 3D fog is an S-shaped ramp from `near` to `far`, the real law
    is not, so they can only agree at one place: here, where HALF the contrast is gone. Nearer things come out a little
    clearer than the law says and far things vanish a little sooner. Use it for the 3D part of a LANDSCAPE (a room keeps
    its painted preset's fog); flat far layers (ranges, far shores, clouds) use `hazeMix`, which is exact. */
export const fogForRig = (air: Air): [string, number, number] => [air.tint, 0, 2 * distanceForK(0.5, air.V)];
/** What that 3D fog does at distance d: 0 clear … 1 gone (the engine's own ramp). */
export const rigFogAt = (d: number, fog: [string, number, number]) => { const u = Math.max(0, Math.min(1, (d - fog[1]) / (fog[2] - fog[1]))); return u * u * (3 - 2 * u); };

/** The sky colour toward the horizon as the air thickens: on a dust day everything goes to tan, in mist to pale grey. */
export const horizonTint = (skyHorizon: string, air: Air) => mixHex(skyHorizon, air.tint, air.V >= 30_000 ? 0.15 : air.V >= 10_000 ? 0.4 : 0.85);

/** One line a builder can read. */
export const describeAir = (air: Air) => `you can see ${(air.V / 1000).toFixed(air.V < 10_000 ? 1 : 0)} km; at 500 m ${(airK(500, air.V) * 100).toFixed(0)} % of the contrast is left, at 2 km ${(airK(2000, air.V) * 100).toFixed(0)} %, at 10 km ${(airK(10000, air.V) * 100).toFixed(0)} %`;
