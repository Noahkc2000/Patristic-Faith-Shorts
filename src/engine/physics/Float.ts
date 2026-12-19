/* THINGS THAT FLOAT (Ultra T16) - how a boat sits and moves on the lake, as closed-form maths (a pure function of time).

   Why a new one: the older `buoyancy()` (PhysicsEngine.ts) makes a Galilee boat bob about once every 5 seconds, like a
   ship. A real 8 m open boat is far quicker: it heaves about every 1.1 s, pitches every 1.1-1.4 s and rolls every
   1.5-2.2 s (research file 16, section 6). And it should move as much as the water it is drawn on is rough: this takes
   the SAME `wind` number (0 glassy ... 1 breezy) and seed that <PremiumWater> is given.

   A boat is a damped spring in each direction. So:
     - waves much quicker or much slower than its own rhythm move it little; waves near its rhythm move it most;
     - waves shorter than the boat cancel along its length (it bridges them) - a long boat rides small chop steadily;
     - a weight put on board (a man stepping to the rail, a net coming over the side) makes it lean TOWARD the weight,
       overshoot once, and settle in two or three swings - never an instant tilt, never a tilt that stays wobbling.
   Units: metres and degrees. heave + = DOWN (deeper), pitch + = bow DOWN, roll + = toward the side given as `stbd`. */
export type FloatBoat = {length: number; beam?: number; kg?: number; zeta?: number};
export type FloatLoad = {at: number; until?: number; kg: number; where: 'stbd' | 'port' | 'bow' | 'stern' | 'centre'};
export type FloatNow = {heave: number; pitch: number; roll: number};

const h = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/** the boat's own rhythms (seconds): from the Ginosar boat's measured-size estimates, scaled by sqrt(size) */
export const floatPeriods = (b: FloatBoat) => { const s = Math.sqrt(b.length / 8.3), bw = Math.sqrt((b.beam ?? b.length * 0.28) / 2.3); return {heave: 1.1 * s, pitch: 1.25 * s, roll: 1.8 * bw}; };
/** the lake's waves for a wind number: height (m, crest to trough of the bigger waves), period (s), length (m) */
export const lakeWaves = (wind: number) => { const w = Math.max(0, Math.min(1, wind)), T = 1.2 + 2.0 * w; return {height: 0.03 + 0.37 * w * w, period: T, length: 1.56 * T * T}; };
// a damped spring driven at rate w: how much it answers (1 = follows the wave exactly) and how late
const answer = (w: number, wn: number, z: number) => { const r = w / wn, re = 1 - r * r, im = 2 * z * r; return {gain: Math.min(2.2, 1 / Math.hypot(re, im)), lag: Math.atan2(im, re)}; };
// after a weight comes on at time 0: 0 -> overshoot -> 1
const step = (t: number, wn: number, z: number) => { if (t <= 0) return 0; const wd = wn * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * wn * t) * (Math.cos(wd * t) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * t)); };

/** how the boat sits at time t. `X` = where it is along the wave direction (m): two boats apart do not bob together. */
export function floatAt(o: {t: number; boat: FloatBoat; wind: number; seed?: number; X?: number; loads?: FloatLoad[]}): FloatNow {
  const {t, boat} = o, seed = o.seed ?? 1, X = o.X ?? 0, z = boat.zeta ?? 0.3, P = floatPeriods(boat), W = lakeWaves(o.wind);
  const wnH = (2 * Math.PI) / P.heave, wnP = (2 * Math.PI) / P.pitch, wnR = (2 * Math.PI) / P.roll;
  let heave = 0, pitch = 0, roll = 0;
  // three wave trains round the main period (never one sine: it would read as a machine)
  [[0.82, 0.45], [1.0, 0.7], [1.27, 0.5]].forEach(([k, a], i) => {
    const T = W.period * k, w = (2 * Math.PI) / T, lam = 1.56 * T * T, kk = (2 * Math.PI) / lam, amp = (W.height / 2) * a * 0.62, ph = h(seed * 7.3 + i * 3.1) * 6.283;
    const u = (kk * boat.length) / 2, bridge = Math.abs(u < 1e-3 ? 1 : Math.sin(u) / u);           // waves shorter than the hull cancel along it
    const tilt = Math.abs(u < 1e-3 ? 0 : (3 * (Math.sin(u) - u * Math.cos(u))) / (u * u * u)) * amp * kk;   // the slope the hull feels (radians)
    const H = answer(w, wnH, z + 0.1), Pp = answer(w, wnP, z + 0.1), R = answer(w, wnR, z);
    heave += amp * bridge * H.gain * Math.sin(w * t - kk * X + ph - H.lag);
    pitch += ((tilt * 180) / Math.PI) * Pp.gain * Math.cos(w * t - kk * X + ph - Pp.lag);
    // the waves never come square on to the bow: a third of their slope reaches the beam, at its own phase
    const kb = (kk * (boat.beam ?? boat.length * 0.28)) / 2, bslope = amp * kk * 0.34 * Math.abs(kb < 1e-3 ? 1 : Math.sin(kb) / kb);
    roll += ((bslope * 180) / Math.PI) * R.gain * Math.sin(w * t * 0.93 + ph * 1.7 + i - R.lag);
  });
  // weights coming aboard and leaving: 80 kg at the rail of the 8.3 m boat leans it about 3 degrees, at an end trims it
  // about 0.8 degree, anywhere sinks it 6 mm; a smaller boat answers more (by its size cubed, roughly)
  const size = Math.pow(8.3 / boat.length, 3);
  for (const L of o.loads ?? []) {
    const on = (wn: number) => step(t - L.at, wn, z) - (L.until !== undefined ? step(t - L.until, wn, z) : 0), per = L.kg / 80;
    heave += 0.006 * per * size * on(wnH);
    if (L.where === 'stbd' || L.where === 'port') roll += (L.where === 'stbd' ? 1 : -1) * 3.0 * per * size * on(wnR);
    if (L.where === 'bow' || L.where === 'stern') pitch += (L.where === 'bow' ? 1 : -1) * 0.8 * per * size * on(wnP);
  }
  return {heave, pitch, roll};
}
