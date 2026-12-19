/* WIND FIELD — ONE shared wind for a whole shot, so robes, veils, hair, banners, grass and smoke all agree
   (T3 secondary physics, 2026-12-18; opt-in).

   The old helpers each had their own breeze (PhysicsEngine.wind, clothWave, swayBend, MotionLibrary.clothEdge): a veil and
   the olive tree behind it could sway out of step. Real wind is a FIELD: a mean flow + GUSTS that are born upwind and
   TRAVEL across the scene at roughly the mean wind speed (Taylor's frozen-turbulence idea), so the near tree bends first and
   the far one a moment later, and the cloth on a man between them in between.

   Numbers (sources in docs/research/2026-12-18_UPGRADE/03_SECONDARY_PHYSICS.md):
   • gust factor (peak 3 s gust / mean) near the ground ≈ 1.4–1.7 in open country, higher in rough terrain/towns;
   • gusts last ~2–6 s with lulls between; turbulence intensity near the ground 0.15–0.3 (σ / mean);
   • for drawing we only need: mean speed, gust strength, gust length (s), travel speed (px/s), turbulence (fast flutter).
   Everything is a pure function of (t, x, y) — no state, no Math.random. */
import {V2, clamp, fbmN, hash1, vnoise} from './SimCore';

export type WindSpec = {
  dir?: number;          // degrees, 0 = blowing toward +x (screen right), 180 = toward the left (default 0)
  mean?: number;         // mean "push" in m/s² applied to cloth particles (0 still … 1.5 breeze … 4 strong … 8 storm)
  gustFactor?: number;   // peak / mean (default 1.55)
  gustLen?: number;      // average gust duration in seconds (default 3.5)
  travel?: number;       // how fast gusts travel across the screen, px/s (default 600; a far landscape: slower)
  turbulence?: number;   // fast flutter 0..1 (default 0.25 — linen flags flutter more than wool hems)
  lift?: number;         // upward share of the gust (0..0.4; default 0.08 — gusts lift loose cloth a little)
  seed?: number;
};

/** Presets for the Bible world. Desert/Galilee numbers are picture choices informed by real ranges, not measurements. */
export const WIND_PRESETS = {
  still: {mean: 0, gustFactor: 1, turbulence: 0},
  /** a warm interior with a door open: almost nothing, a lamp flame leans now and then */
  draught: {mean: 0.25, gustFactor: 1.8, gustLen: 5, turbulence: 0.1},
  /** hillside teaching, olive grove: soft, steady, gentle gusts */
  breeze: {mean: 1.2, gustFactor: 1.55, gustLen: 3.5, turbulence: 0.25},
  /** open desert / wilderness: dry, gusty, carries sand low */
  desert: {mean: 2.4, gustFactor: 1.8, gustLen: 3, turbulence: 0.35, lift: 0.12},
  /** Sea of Galilee squall (Mark 4:37): strong, sudden, fast gusts, lots of flutter */
  squall: {mean: 5.5, gustFactor: 1.9, gustLen: 2.2, turbulence: 0.6, travel: 900, lift: 0.15},
  /** Pentecost "sound like a mighty rushing wind" (Acts 2:2) inside a room: a strong swell then calm */
  rushing: {mean: 3.5, gustFactor: 2.0, gustLen: 2.5, turbulence: 0.4, travel: 1200},
} as const satisfies Record<string, WindSpec>;

/** Gust envelope 0..1 at a given "gust time" (t − x/travel): soft-onset bumps of random length and height. */
function gustEnvelope(tg: number, len: number, seed: number) {
  // a lattice of gust slots; each slot holds one gust with a random start, length and strength (all hashed, pure)
  const slot = len * 1.6, k = Math.floor(tg / slot);
  let g = 0;
  for (let j = k - 1; j <= k + 1; j++) {
    const st = j * slot + hash1(j * 3.1 + seed) * slot * 0.6;
    const L = len * (0.6 + hash1(j * 7.3 + seed) * 0.8);
    const A = 0.45 + hash1(j * 1.7 + seed) * 0.55;
    const u = (tg - st) / L;
    if (u <= 0 || u >= 1) continue;
    // fast-ish rise (35 %), slower fall — real gusts arrive sharper than they leave
    const e = u < 0.35 ? Math.sin((u / 0.35) * Math.PI / 2) ** 2 : Math.cos(((u - 0.35) / 0.65) * Math.PI / 2) ** 2;
    g = Math.max(g, A * e);
  }
  return g;
}

/** Wind speed scalar (in "push" m/s²) at (t, x, y). y lets gusts be a touch stronger higher up (log profile, mild). */
export function windSpeed(t: number, x = 0, y = 0, o: WindSpec = {}): number {
  const mean = o.mean ?? 1.2;
  if (mean <= 0) return 0;
  const gf = o.gustFactor ?? 1.55, len = o.gustLen ?? 3.5, tr = o.travel ?? 600, seed = o.seed ?? 1;
  const tg = t - x / tr;                                         // gusts travel: things downwind feel it later
  const gust = gustEnvelope(tg, len, seed);
  const slow = fbmN(tg * 0.18, seed + 5, 2) * 0.15;              // slow wander of the mean
  const turb = (o.turbulence ?? 0.25) * (vnoise(tg * 3.1 + y * 0.004, seed + 9) * 0.6 + vnoise(tg * 7.3, seed + 11) * 0.4);
  const heightK = 1 + clamp(-y / 4000, -0.15, 0.15);              // a little stronger higher up the screen
  return Math.max(0, mean * (1 + slow + (gf - 1) * gust * 1.6 + turb * 0.5) * heightK);
}

/** Wind as an ACCELERATION vector in m/s² — pass straight to SimCore / VerletChain `wind`. */
export function windAccel(t: number, p: V2, o: WindSpec = {}): V2 {
  const s = windSpeed(t, p[0], p[1], o);
  if (s === 0) return [0, 0];
  const a = ((o.dir ?? 0) * Math.PI) / 180;
  const lift = o.lift ?? 0.08;
  // direction wobbles a few degrees with the turbulence
  const wob = (o.turbulence ?? 0.25) * 0.25 * vnoise((t - p[0] / (o.travel ?? 600)) * 1.7, (o.seed ?? 1) + 21);
  return [Math.cos(a + wob) * s, Math.sin(a + wob) * s - lift * s];
}

/** A field object bound to one spec — hand the same one to every cloth, hair, plant and smoke emitter in the shot. */
export const makeWind = (o: WindSpec = {}) => ({
  spec: o,
  accel: (t: number, p: V2) => windAccel(t, p, o),
  speed: (t: number, x = 0, y = 0) => windSpeed(t, x, y, o),
  /** 0..1 "how gusty is it right now here" — drive grass bend, flame lean, a sound bed's level */
  gust: (t: number, x = 0) => gustEnvelope(t - x / (o.travel ?? 600), o.gustLen ?? 3.5, o.seed ?? 1),
  /** horizontal drift for smoke/dust particles (px/s at pxPerM) */
  drift: (t: number, p: V2, pxPerM = 400) => { const a = windAccel(t, p, o); return [a[0] * pxPerM * 0.12, a[1] * pxPerM * 0.12] as V2; },
  /** a plant/tree bend in degrees at height u (0 root … 1 tip), base-to-tip lag, stiffness ≥ 1 for trunks */
  bend: (t: number, x: number, u: number, stiffness = 1) => {
    const s = windSpeed(t - u * 0.18, x, 0, o), dirSign = Math.cos(((o.dir ?? 0) * Math.PI) / 180) >= 0 ? 1 : -1;
    return (dirSign * (s * 2.2 * u * u + Math.sin(t * 2.3 * Math.PI - u * 1.4 + x * 0.01) * 0.6 * s * u)) / stiffness;
  },
});
export type Wind = ReturnType<typeof makeWind>;

/** ONE PLANNED GUST (Ultra T12): the same wind, but only between `from` and `to` seconds (it rises over `rise` s, dies over
 *  `fall` s; outside it the wind is `floor` x its normal strength, default 0 = still air). For "a gust lifts her veil on the
 *  word": gustOnly(makeWind({...WIND_PRESETS.squall, dir: 0}), T.word - 0.3, T.word + 1.0). */
export const gustOnly = (w: Wind, from: number, to: number, o: {rise?: number; fall?: number; floor?: number} = {}): Wind => {
  const rise = o.rise ?? 0.35, fall = o.fall ?? 0.7, floor = o.floor ?? 0;
  const sm = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
  const env = (t: number) => floor + (1 - floor) * sm((t - from) / rise) * (1 - sm((t - to) / fall));
  return {
    spec: {...w.spec, gate: [from, to, rise, fall, floor]} as WindSpec,
    accel: (t, p) => { const a = w.accel(t, p), k = env(t); return [a[0] * k, a[1] * k] as V2; },
    speed: (t, x = 0, y = 0) => w.speed(t, x, y) * env(t),
    gust: (t, x = 0) => w.gust(t, x) * env(t),
    drift: (t, p, pxPerM = 400) => { const a = w.drift(t, p, pxPerM), k = env(t); return [a[0] * k, a[1] * k] as V2; },
    bend: (t, x, u, stiffness = 1) => w.bend(t, x, u, stiffness) * env(t),
  };
};
