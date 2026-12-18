/* IMPACT KIT — hits, falls, topples, dust, splashes and rolling things, sized by MASS and SPEED (T3, 2026-12-18; opt-in).

   PhysicsEngine already has fall/bounce/impactSquash/impactBurst/impactShake/rigidBox2D/spill. What was missing is the
   DIRECTOR'S LAYER that decides how big an impact should FEEL, and a few shapes it can't make:
     impactSpec   mass × speed → hit-stop frames, squash, shake px (3–6 rule), dust/debris counts, sound tier.
     hitStop      freeze a subject's OWN clock for N frames at the impact, then catch up (voice sync is kept).
     topple       a rigid body falling over about its base (a pillar, a statue of Dagon, Goliath tipping from his knees,
                  a table onto its side): θ'' = (3g / 2L)·sin θ — slow start, fast finish, a low-restitution slap.
     dustPlume    ground dust that rolls OUT low (a gravity current) then lifts and thins — feet, a fall, a cart wheel.
     footDust     the small puff a sandal kicks up on sand/dust, trailing opposite to travel.
     waterSplash  a stone/body into water: crown → collapse → central jet → droplets → expanding rings.
     rollBody     a rolling disc/cylinder (the tomb stone, a jar, a wheel): rolling resistance, ω = v / r, slopes.
   Reverence: no hit-stop and no squash on holy figures; the Christian channel caps hit-stop at 3 frames and uses NO
   sub-bass thuds on reveals (CLAUDE.md 2026-12-12) — sfxTier only names a REAL recorded sound for a visible impact. */
import {V2, clamp, hash1, smoother} from './SimCore';

/* ------------------------------------------------ 1. how big should it feel ------------------------------------------------ */
export type Material = 'stone' | 'metal' | 'wood' | 'clay' | 'body' | 'cloth' | 'sand' | 'water';
const RESTITUTION_OF: Record<Material, number> = {stone: 0.2, metal: 0.25, wood: 0.45, clay: 0.1, body: 0.08, cloth: 0, sand: 0, water: 0};
export function impactSpec(o: {massKg: number; speed: number; material?: Material; holy?: boolean; channel?: 'christian' | 'jobs'}) {
  const E = 0.5 * Math.max(0, o.massKg) * o.speed * o.speed;         // joules
  const lg = Math.log10(Math.max(1, E));
  const cap = o.channel === 'jobs' ? 6 : 3;
  const mat = o.material ?? 'stone';
  // hit-stop: ~0 for a dropped cup (≈ 1 J), 1 f for a thrown stone (≈ 30 J), 2 f for a falling man (≈ 700 J), 3 f for a
  // collapsing column (≈ 10 kJ). Game-feel practice: 2 f light … 12 f huge, > 20 f reads as a bug — we stay subtle.
  const hitStopFrames = o.holy ? 0 : Math.round(clamp((lg - 1) * 0.9, 0, cap));
  const shakePx = E < 150 ? 0 : clamp(3 + (lg - 2.2) * 1.2, 3, 6);  // CLAUDE.md: 3–6 px decaying over 5 frames
  return {
    energyJ: E, hitStopFrames, shakePx, shakeFrames: shakePx > 0 ? 5 : 0,
    squash: o.holy || mat === 'stone' || mat === 'metal' ? 0 : clamp(0.04 + lg * 0.02, 0, 0.14),   // soft things only
    restitution: RESTITUTION_OF[mat],
    dust: mat === 'water' ? 0 : Math.round(clamp(lg * 4, 0, 26)),
    debris: mat === 'stone' || mat === 'clay' ? Math.round(clamp((lg - 1.5) * 4, 0, 16)) : 0,
    sfxTier: E < 5 ? 'tick' : E < 80 ? 'knock' : E < 1500 ? 'thud' : 'crash',
  };
}

/** A subject's own clock with hit-stops: frozen for `frames` at each impact, then it plays a little faster for `catchUp` s
 *  until it is back on the real timeline (so lip-sync and word-timed beats are not pushed late). Use it ONLY for the
 *  struck/striking objects' animation time, never for the camera, the voice or other characters. */
export function hitStop(t: number, impacts: {at: number; frames: number}[], o: {fps?: number; catchUp?: number} = {}) {
  const fps = o.fps ?? 30, R = o.catchUp ?? 0.25;
  let out = t;
  for (const im of impacts) {
    const H = im.frames / fps, u = t - im.at;
    if (H <= 0 || u <= 0) continue;
    if (u < H) out -= u;                                            // frozen
    else if (u < H + R) out -= H - (u - H) * (H / R);               // catching up
  }
  return out;
}

/* ------------------------------------------------ 2. toppling ------------------------------------------------ */
/** A rigid body tipping over its base edge. L = distance from the pivot to the centre of mass ×2 (a uniform rod's length),
 *  in px with pxPerM. θ0 = the small push angle that starts it (deg). Lands at `landDeg` (90 = flat on the ground) and
 *  bounces with restitution e (a body 0.08, a stone column 0.15, a wooden table 0.3) — returns the angle (deg, + = falling
 *  toward +x) and the impact times (for shake, dust, sound). Integrated from t0 each call (cheap, exact, order-free). */
export function topple(t: number, o: {t0: number; lengthPx: number; pxPerM?: number; theta0?: number; dir?: 1 | -1; landDeg?: number; e?: number; fps?: number}) {
  const ppm = o.pxPerM ?? 400, g = 9.8 * ppm, L = Math.max(1, o.lengthPx);
  const land = ((o.landDeg ?? 90) * Math.PI) / 180, e = o.e ?? 0.12;
  let th = ((o.theta0 ?? 2) * Math.PI) / 180, w = 0;
  const impacts: number[] = [];
  const dt = 1 / ((o.fps ?? 30) * 8);
  const T = Math.max(0, t - o.t0);
  let landed = false;
  for (let s = 0; s < T; s += dt) {
    w += ((3 * g) / (2 * L)) * Math.sin(th) * dt;                 // uniform rod pivoting on its end
    th += w * dt;
    if (th >= land) {
      th = land;
      if (w > 0.6) { impacts.push(o.t0 + s); w = -w * e; }          // slap + small rebound
      else { w = 0; landed = true; }
    }
    if (landed) break;
  }
  return {angle: (o.dir ?? 1) * (th * 180) / Math.PI, impacts, landed, falling: !landed && th > 0.05};
}
/** Time a topple takes from θ0 to flat (handy for timing it to a word): numerically. */
export function toppleDuration(lengthPx: number, o: {pxPerM?: number; theta0?: number; landDeg?: number} = {}) {
  const r = topple(60, {t0: 0, lengthPx, pxPerM: o.pxPerM, theta0: o.theta0, landDeg: o.landDeg, e: 0});
  return r.impacts[0] ?? NaN;
}

/* ------------------------------------------------ 3. dust ------------------------------------------------ */
export type Puff = {x: number; y: number; r: number; alpha: number};
/** Ground dust from an impact or a fall at (x, groundY), `tSince` seconds after it. The cloud first ROLLS OUT along the ground
 *  (fast, low — a dust-laden gravity current), slows by drag, then lifts slowly, grows and fades. `dir` biases it (a body
 *  falling toward +x throws more dust ahead). `drift` = wind px/s (WindField.makeWind(...).drift). Seeded, pure. */
export function dustPlume(o: {seed: number; tSince: number; x: number; groundY: number; count?: number; power?: number; dir?: number;
  life?: number; size?: number; drift?: number; scale?: number}): Puff[] {
  const n = o.count ?? 14, life = o.life ?? 1.8, P = o.power ?? 1, s = o.scale ?? 1, out: Puff[] = [];
  if (o.tSince < 0) return out;
  for (let i = 0; i < n; i++) {
    const h = (k: number) => hash1(o.seed * 31.7 + i * 7.13 + k);
    const lifeI = life * (0.6 + h(1) * 0.7), u = o.tSince / lifeI;
    if (u >= 1) continue;
    const side = h(2) < 0.5 + 0.25 * (o.dir ?? 0) ? 1 : -1;
    const v0 = (120 + h(3) * 260) * P * s;                          // px/s outward along the ground
    const k = 3.2;                                                  // drag: x = v0/k·(1 − e^(−k t))
    const dx = side * (v0 / k) * (1 - Math.exp(-k * o.tSince)) + (o.drift ?? 0) * o.tSince;
    const rise = (6 + h(4) * 22) * s * P * smoother(u * 1.4) + h(5) * 6 * s;  // lifts late, slowly
    out.push({x: o.x + dx, y: o.groundY - rise - 4 * s, r: (8 + h(6) * 10) * s * P * (1 + 2.4 * Math.sqrt(u)),
      alpha: Math.sin(Math.min(1, u * 6) * Math.PI / 2) * (1 - u) * (1 - u) * 0.55});
  }
  return out;
}
/** A sandal's puff on dry ground at a foot plant: 3–5 small puffs, kicked BACK (opposite to travel `dir`), gone in ~0.6 s. */
export const footDust = (seed: number, tSince: number, x: number, groundY: number, dir: 1 | -1, scale = 1) =>
  dustPlume({seed, tSince, x, groundY, count: 4, power: 0.35, dir: -dir, life: 0.6, size: 0.6, scale});

/* ------------------------------------------------ 4. water ------------------------------------------------ */
/** Something falling into still water at (x, surfaceY). Stylised but physically ordered (crown → collapse → Worthington jet
 *  → droplets → rings; lab drops show the crown peaking first and the jet later, e.g. crown ≈ 20 ms / jet ≈ 85 ms for a
 *  drop — a stone-size splash is slower and bigger, and both scale up with impact energy). `size` = splash scale in px
 *  (≈ the object's width × 2). Returns shapes to draw: crown (half-width, height), jet (height, width), droplets, rings. */
export function waterSplash(o: {seed: number; tSince: number; x: number; surfaceY: number; size: number; energy?: number; g?: number}) {
  const t = o.tSince, S = o.size, E = clamp(o.energy ?? 1, 0.3, 3), g = o.g ?? 3920;
  if (t < 0) return {crown: null, jet: null, drops: [] as V2[], rings: [] as {r: number; alpha: number}[]};
  const tc = 0.12 * Math.sqrt(E), tj0 = tc * 1.6, tj = tc * 3.2;      // crown peak · jet start · jet peak
  const crownH = S * 0.9 * E * Math.sin(Math.PI * clamp(t / (tc * 2.2))) ** 0.7;
  const crownW = S * (0.45 + 0.9 * Math.sqrt(clamp(t / (tc * 2.2))));
  const jetU = (t - tj0) / (tj - tj0);
  const jetH = t > tj0 ? S * 1.6 * E * Math.max(0, jetU < 1 ? Math.sin((jetU * Math.PI) / 2) : 1 - (jetU - 1) ** 2 * 1.4) : 0;
  const drops: V2[] = [];
  for (let i = 0; i < 10; i++) {
    const h = (k: number) => hash1(o.seed * 13.1 + i * 3.7 + k);
    const t0 = tc * (0.6 + h(1) * 0.8), u = t - t0;
    if (u < 0) continue;
    const ang = (-90 + (h(2) - 0.5) * 120) * Math.PI / 180, v = S * (3.5 + h(3) * 4) * Math.sqrt(E);
    const x = o.x + Math.cos(ang) * v * u * (h(4) < 0.5 ? 1 : -1) * 0.6, y = o.surfaceY - S * 0.4 + Math.sin(ang) * v * u + 0.5 * g * u * u;
    if (y < o.surfaceY) drops.push([x, y]);
  }
  const rings = [0, 0.18, 0.4].map((d, k) => {
    const u = t - d;
    // gravity–capillary ripples move ~0.25–0.4 m/s; on screen: a steady expansion that slows a little, fading over ~1.6 s
    return {r: u > 0 ? S * (0.6 + 3.2 * Math.pow(u, 0.8)) : 0, alpha: u > 0 ? Math.max(0, 0.6 - u * 0.38) * (1 - k * 0.2) : 0};
  }).filter((r) => r.alpha > 0);
  return {crown: crownH > 0.5 ? {halfW: crownW, h: crownH} : null, jet: jetH > 0.5 ? {h: jetH, w: S * 0.22} : null, drops, rings};
}

/* ------------------------------------------------ 5. rolling ------------------------------------------------ */
/** A rolling body: disc (the tomb's rolling stone, a millstone: k = 1/2), hoop/jar body (k ≈ 0.8), ball (k = 2/5).
 *  On a slope α (deg, + = downhill toward +x): a = g·(sin α − Crr·cos α)/(1 + k). Rolling resistance Crr: stone on packed
 *  earth 0.03–0.06, on sand 0.2+. Started with v0 (px/s) at t0. Returns x offset (px), rotation (deg, ω = v/r) and speed;
 *  it stops cleanly (no creep backwards). */
export function rollBody(t: number, o: {t0: number; v0: number; radius: number; slopeDeg?: number; crr?: number; k?: number; pxPerM?: number}) {
  const ppm = o.pxPerM ?? 400, g = 9.8 * ppm, a0 = ((o.slopeDeg ?? 0) * Math.PI) / 180, k = o.k ?? 0.5, crr = o.crr ?? 0.05;
  const T = Math.max(0, t - o.t0);
  const dir = Math.sign(o.v0) || 1;
  const acc = (g * (Math.sin(a0) - dir * crr * Math.cos(a0))) / (1 + k);
  let v = o.v0, x = 0;
  const tStop = acc * dir < 0 ? -o.v0 / acc : Infinity;
  const tt = Math.min(T, tStop);
  x = o.v0 * tt + 0.5 * acc * tt * tt; v = o.v0 + acc * tt;
  return {x, rot: (x / o.radius) * (180 / Math.PI), speed: v, stopped: T >= tStop};
}
