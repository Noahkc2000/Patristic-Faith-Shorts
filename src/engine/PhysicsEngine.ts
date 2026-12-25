/* =====================================================================================================================
   PhysicsEngine — deterministic, frame-accurate motion maths for every physical thing on screen.
   (owner, 2026-12-07; rule in CLAUDE.md → "FACIAL ACTING + PHYSICS ENGINE")

   RULES THE CODE KEEPS
   • Pure functions of time. Pass t = frame / fps (or use usePhysicsTime()). Same frame → same picture, so renders never jitter.
   • Randomness ONLY through seeded `rand(seed)` (Remotion's random). Never Math.random().
   • Units: pixels and seconds. Gravity is Earth's 9.8 m/s² scaled by PX_PER_M (default 300 px ≈ 1 m: a standing adult is
     ~540–600 rig units tall at scale 1). Pass `g` to change it (a bigger g reads "heavier/faster" at small scales).
   • No linear CSS motion for physical objects: everything here accelerates, settles, sways or decays.

   CONTENTS
   1 gravity/falling + terminal velocity, impact squash & stretch, debris/dust bursts
   2 elastic multi-bounce with restitution (stone/metal 0.2, wood/scroll 0.45, rubber 0.8)
   3 water: Gerstner sea + ripples, SVG sea path, Archimedes buoyancy (heave + pitch from bow/stern), splash emitter
   4 aerodynamics: banking flight along any path, arrows nose-first with drag, wing-flap cycle, wind gusts, cloth/banner/
     tree sway as travelling waves (base-to-tip)
   5 locomotion: biped walk/run (hip bob at 2× step, arm–leg opposition, heel→toe roll, speed lean), quadruped walk/trot/
     canter/gallop footfalls + spine flex, heavy-object moves (slow start, no lift, zero-bounce thud)
   6 fire/smoke/dust: buoyant thermal particles with curl, flame flicker
   7 camera micro-shake for impacts (3–6 px, damped over 5 frames)
   ===================================================================================================================== */
import {footRoll} from './motion/FootRoll';
import {random, useCurrentFrame, useVideoConfig} from 'remotion';

/* ------------------------------------------------ basics ------------------------------------------------ */
export const PX_PER_M = 300;
export const G_EARTH = 9.8 * PX_PER_M;                 // px/s²
export const rand = (seed: string | number) => random(seed);   // seeded, 0..1
export const randRange = (seed: string | number, a: number, b: number) => a + (b - a) * random(seed);
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export type Vec2 = [number, number];

/** time helper for components: {frame, fps, t} */
export const usePhysicsTime = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return {frame, fps, t: frame / fps};
};

/** smooth seeded value noise in [−1, 1] (for curl, gusts, shake) */
export const noise = (x: number, seed: string | number = 0) => {
  const i = Math.floor(x), f = x - i;
  const a = random(`${seed}:${i}`) * 2 - 1, b = random(`${seed}:${i + 1}`) * 2 - 1;
  const u = f * f * (3 - 2 * f);
  return a + (b - a) * u;
};
export const fbm = (x: number, seed: string | number = 0, oct = 4) => {
  let s = 0, amp = 1, fr = 1, n = 0;
  for (let o = 0; o < oct; o++) { s += amp * noise(x * fr, `${seed}o${o}`); n += amp; amp *= 0.5; fr *= 2; }
  return s / n;
};

/** closed-form damped harmonic oscillator response to a unit step released at τ = 0 (returns displacement from rest, starts at 1) */
export const dampedSpring = (tau: number, freqHz = 4, zeta = 0.35) => {
  if (tau <= 0) return 1;
  const w = 2 * Math.PI * freqHz;
  if (zeta >= 1) return Math.exp(-w * tau) * (1 + w * tau);
  const wd = w * Math.sqrt(1 - zeta * zeta);
  return Math.exp(-zeta * w * tau) * (Math.cos(wd * tau) + (zeta * w / wd) * Math.sin(wd * tau));
};

/* =============================== 1. GRAVITY, FALLING, TERMINAL VELOCITY, IMPACT =============================== */
export type FallOpts = {
  t: number;              // seconds since release (≤ 0 → at rest at y0)
  y0: number;             // start y (px, screen: down is +)
  v0?: number;            // start vertical speed px/s (+ = down, − = thrown up)
  g?: number;             // px/s² (default G_EARTH)
  terminal?: number;      // terminal speed px/s (air drag, quadratic). Infinity = vacuum.
  groundY?: number;       // stops here (the object's bottom)
};
export type FallState = {y: number; v: number; landed: boolean; tLand: number; impactSpeed: number};

const fallFree = (t: number, y0: number, v0: number, g: number, vt: number): {y: number; v: number} => {
  if (!isFinite(vt)) return {y: y0 + v0 * t + 0.5 * g * t * t, v: v0 + g * t};
  if (v0 >= 0 && v0 < vt) {
    // quadratic drag, closed form: v = vt·tanh(atanh(v0/vt) + g t / vt)
    const a0 = Math.atanh(v0 / vt), a = a0 + (g * t) / vt;
    return {y: y0 + ((vt * vt) / g) * (Math.log(Math.cosh(a)) - Math.log(Math.cosh(a0))), v: vt * Math.tanh(a)};
  }
  // thrown up or faster than terminal: fixed-step integration (deterministic: same dt every call)
  const dt = 1 / 480;
  let y = y0, v = v0, s = 0;
  while (s < t) {
    const h = Math.min(dt, t - s);
    const acc = g - Math.sign(v) * g * (v / vt) * (v / vt);
    y += v * h + 0.5 * acc * h * h; v += acc * h; s += h;
  }
  return {y, v};
};

/** True accelerating fall: y(t) = y0 + v0 t + ½ g t² (with an optional air-drag terminal-velocity cap), stopping on the ground. */
export function fall(o: FallOpts): FallState {
  const g = o.g ?? G_EARTH, v0 = o.v0 ?? 0, vt = o.terminal ?? Infinity, gy = o.groundY ?? Infinity;
  if (o.t <= 0) return {y: o.y0, v: v0, landed: false, tLand: Infinity, impactSpeed: 0};
  const at = fallFree(o.t, o.y0, v0, g, vt);
  if (at.y < gy) return {...at, landed: false, tLand: Infinity, impactSpeed: 0};
  // bisection for the landing time
  let lo = 0, hi = o.t;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (fallFree(mid, o.y0, v0, g, vt).y < gy) lo = mid; else hi = mid; }
  const land = fallFree(hi, o.y0, v0, g, vt);
  return {y: gy, v: 0, landed: true, tLand: hi, impactSpeed: land.v};
}

/** Impact squash & stretch: Y → 0.72, X → 1.28 over 3 frames on contact, then a damped spring back to 1.
 *  Before contact (tSince < 0) a falling object stretches with speed: pass `speedFrac` (0..1 of terminal) for the stretch. */
export function impactSquash(tSince: number, fps = 30, o: {amount?: number; frames?: number; freq?: number; zeta?: number; speedFrac?: number} = {}) {
  const amt = o.amount ?? 0.28, N = o.frames ?? 3;
  if (tSince < 0) { const s = 1 + 0.12 * clamp(o.speedFrac ?? 0); return {sx: 1 / Math.sqrt(s), sy: s}; }
  const f = tSince * fps;
  const env = f < N ? Math.sin((f / N) * Math.PI / 2) : dampedSpring((f - N) / fps, o.freq ?? 5, o.zeta ?? 0.3);
  return {sx: 1 + amt * env, sy: 1 - amt * env};   // origin = the contact point (bottom centre)
}

export type Particle = {x: number; y: number; r: number; alpha: number; rot: number; kind: 'debris' | 'dust' | 'drop' | 'ember' | 'smoke'};

/** Debris + dust burst at an impact point. Chips fly ballistically, land, skid and stop; dust puffs swell and fade. */
export function impactBurst(o: {seed: string | number; tSince: number; x: number; groundY: number; count?: number; power?: number; g?: number; dust?: number; spread?: number}): Particle[] {
  const out: Particle[] = [];
  if (o.tSince < 0) return out;
  const n = o.count ?? 10, P = o.power ?? 1, g = o.g ?? G_EARTH, t = o.tSince;
  for (let i = 0; i < n; i++) {
    const s = `${o.seed}d${i}`;
    const ang = (-90 + randRange(`${s}a`, -1, 1) * (o.spread ?? 70)) * Math.PI / 180;
    const sp = randRange(`${s}v`, 250, 650) * P;
    const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp;
    const tl = (-2 * vy) / g;                 // time back to the ground
    let x: number, y: number;
    if (t < tl) { x = o.x + vx * t; y = o.groundY + vy * t + 0.5 * g * t * t; }
    else { const skid = Math.min(t - tl, 0.25); x = o.x + vx * tl + vx * 0.4 * (skid - skid * skid * 2); y = o.groundY; }
    out.push({x, y, r: randRange(`${s}r`, 4, 11) * P, alpha: clamp(1.6 - t * 0.9), rot: vx * t * 0.8, kind: 'debris'});
  }
  const nd = Math.round((o.dust ?? 1) * 7);
  for (let i = 0; i < nd; i++) {
    const s = `${o.seed}u${i}`, dir = randRange(`${s}d`, -1, 1);
    const k = 1 - Math.exp(-t * 3);
    out.push({x: o.x + dir * 160 * P * k, y: o.groundY - 10 - randRange(`${s}h`, 0, 40) * k, r: (30 + 70 * k) * P * randRange(`${s}s`, 0.7, 1.2), alpha: clamp(0.55 * (1 - t / 1.4)), rot: 0, kind: 'dust'});
  }
  return out;
}

/* =============================== 2. ELASTIC BOUNCE & RESTITUTION =============================== */
export const RESTITUTION = {stone: 0.2, metal: 0.2, clay: 0.15, wood: 0.45, scroll: 0.45, codex: 0.3, bone: 0.4, rubber: 0.8, ball: 0.8} as const;

/** Multi-bounce: drop from h0 px above the ground. Each bounce's apex = previous × e², its duration = previous × e.
 *  Returns height above the ground (≥ 0), the bounce index, time since the last contact and whether it has come to rest. */
export function bounce(o: {t: number; h0: number; e: number; g?: number; maxBounces?: number}) {
  const g = o.g ?? G_EARTH, e = clamp(o.e, 0, 0.98);
  if (o.t <= 0) return {h: o.h0, n: 0, sinceContact: -1, contactSpeed: 0, rest: false};
  const t1 = Math.sqrt((2 * o.h0) / g);
  if (o.t < t1) return {h: o.h0 - 0.5 * g * o.t * o.t, n: 0, sinceContact: -1, contactSpeed: 0, rest: false};
  let s = o.t - t1, v = g * t1 * e, n = 1;          // speed leaving the ground after bounce n
  const maxB = o.maxBounces ?? 12;
  while (n <= maxB) {
    const T = (2 * v) / g;
    if (T < 1 / 120) break;                           // too small to see: at rest
    if (s < T) return {h: v * s - 0.5 * g * s * s, n, sinceContact: s, contactSpeed: v, rest: false};
    s -= T; v *= e; n++;
  }
  return {h: 0, n, sinceContact: s, contactSpeed: 0, rest: true};
}

/* =============================== 3. WATER, WAVES, BUOYANCY, SPLASH =============================== */
export type Wave = {amp: number; length: number; dir?: 1 | -1; steep?: number; phase?: number; speedMul?: number};
/** deep-water dispersion: ω = √(g k), with g in px/s² (scale `gScale` to taste for small on-screen seas) */
const omega = (k: number, gScale = 0.25) => Math.sqrt(G_EARTH * gScale * k);

export const SEA_PRESETS = {
  calmGalilee: [{amp: 6, length: 420}, {amp: 3, length: 170, phase: 1.3}, {amp: 1.4, length: 64, phase: 2.1, dir: -1}] as Wave[],
  breezyGalilee: [{amp: 12, length: 520, steep: 0.5}, {amp: 6, length: 230, phase: 0.7}, {amp: 2.5, length: 90, phase: 2.6, dir: -1}, {amp: 1.2, length: 40, phase: 4}] as Wave[],
  stormGalilee: [{amp: 46, length: 900, steep: 0.8}, {amp: 24, length: 420, steep: 0.7, phase: 1.1}, {amp: 10, length: 170, phase: 2.2, dir: -1}, {amp: 4, length: 70, phase: 3.3}] as Wave[],
  openSea: [{amp: 28, length: 1100, steep: 0.6}, {amp: 12, length: 480, phase: 0.9}, {amp: 5, length: 190, phase: 2.4, dir: -1}, {amp: 2, length: 80, phase: 3.7}] as Wave[],
};

/** Gerstner sea: a surface particle that rests at x0 sits at (x, y) — crests sharpen, troughs flatten (steep 0..1). */
export function gerstner(x0: number, t: number, waves: Wave[], baseY = 0, gScale = 0.25): Vec2 {
  let x = x0, y = baseY;
  for (const w of waves) {
    const k = (2 * Math.PI) / w.length, q = (w.steep ?? 0.3) / (k * w.amp * waves.length || 1);
    const th = k * x0 * (w.dir ?? 1) - omega(k, gScale) * (w.speedMul ?? 1) * t + (w.phase ?? 0);
    x -= (w.dir ?? 1) * clamp(q, 0, 1 / (k * w.amp)) * w.amp * Math.sin(th);
    y -= w.amp * Math.cos(th);
  }
  return [x, y];
}
/** surface height (sum of sines, no horizontal shift) and slope dy/dx — fast, for buoyancy and contact checks */
export function seaHeight(x: number, t: number, waves: Wave[], baseY = 0, gScale = 0.25) {
  let y = baseY, dy = 0;
  for (const w of waves) {
    const k = (2 * Math.PI) / w.length, d = w.dir ?? 1;
    const th = k * x * d - omega(k, gScale) * (w.speedMul ?? 1) * t + (w.phase ?? 0);
    y -= w.amp * Math.cos(th);
    dy += w.amp * k * d * Math.sin(th);
  }
  return {y, slope: dy};
}
/** SVG path of the sea surface from x0 to x1 (closed down to `bottom` if given) */
export function seaPath(t: number, waves: Wave[], o: {x0?: number; x1?: number; baseY: number; step?: number; bottom?: number; gScale?: number}) {
  const x0 = o.x0 ?? -40, x1 = o.x1 ?? 1120, st = o.step ?? 8;
  let d = '';
  for (let x = x0; x <= x1 + st; x += st) {
    const [px, py] = gerstner(x, t, waves, o.baseY, o.gScale);
    d += `${d ? ' L' : 'M'} ${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  if (o.bottom !== undefined) d += ` L ${x1 + st} ${o.bottom} L ${x0} ${o.bottom} Z`;
  return d;
}

/**
 * ARCHIMEDES BUOYANCY for boats / the ark / a floating jar. Exact steady-state response of a damped floater to every wave:
 *  • heave = the wave averaged over the hull (sinc(kL/2)) passed through a damped oscillator at the hull's natural frequency
 *  • pitch = the wave SLOPE averaged across bow and stern (3(sin u − u cos u)/u³), also through the oscillator
 * So long ships ride over short chop, small boats bob on everything, and every hull pitches with the swell (never slides flat).
 * Returns the hull's waterline y (place the hull so its waterline sits there; `draft` px of hull stays below) and rot in degrees.
 */
export function buoyancy(o: {x: number; t: number; waves: Wave[]; baseY: number; length: number; draft?: number; heaveHz?: number; pitchHz?: number; zeta?: number; gScale?: number}) {
  const L = Math.max(10, o.length), z = o.zeta ?? 0.5, gs = o.gScale ?? 0.25;
  const wnH = 2 * Math.PI * (o.heaveHz ?? 0.55 * Math.sqrt(300 / L)), wnP = 2 * Math.PI * (o.pitchHz ?? 0.7 * Math.sqrt(300 / L));
  const resp = (w: number, wn: number) => {   // |H| and phase lag of a damped oscillator driven at w
    const re = wn * wn - w * w, im = 2 * z * wn * w, mag = (wn * wn) / Math.hypot(re, im);
    return {mag, lag: Math.atan2(im, re)};
  };
  let heave = 0, pitch = 0, vel = 0;
  for (const w of o.waves) {
    const k = (2 * Math.PI) / w.length, d = w.dir ?? 1, om = omega(k, gs) * (w.speedMul ?? 1);
    const u = (k * L) / 2;
    const sinc = u < 1e-4 ? 1 : Math.sin(u) / u;
    const pAvg = u < 1e-3 ? 1 : (3 * (Math.sin(u) - u * Math.cos(u))) / (u * u * u);
    const th = k * o.x * d - om * o.t + (w.phase ?? 0);
    const rh = resp(om, wnH), rp = resp(om, wnP);
    heave += -w.amp * sinc * rh.mag * Math.cos(th - rh.lag);
    vel += -w.amp * sinc * rh.mag * om * Math.sin(th - rh.lag);
    pitch += w.amp * k * d * pAvg * rp.mag * Math.sin(th - rp.lag);
  }
  return {y: o.baseY + heave, waterlineY: o.baseY + heave, rot: clamp((Math.atan(pitch) * 180) / Math.PI, -32, 32), heaveVel: vel, draft: o.draft ?? 0};
}

/** Splash when something enters water: a crown of drops thrown up and out (ballistic) + a ring that spreads and fades. */
export function splash(o: {seed: string | number; tSince: number; x: number; y: number; count?: number; power?: number; g?: number}) {
  const drops: Particle[] = [];
  if (o.tSince < 0) return {drops, ring: null as null | {rx: number; ry: number; alpha: number}};
  const n = o.count ?? 16, P = o.power ?? 1, g = o.g ?? G_EARTH, t = o.tSince;
  for (let i = 0; i < n; i++) {
    const s = `${o.seed}s${i}`;
    const ang = (-90 + randRange(`${s}a`, -1, 1) * 55) * Math.PI / 180;
    const sp = randRange(`${s}v`, 300, 820) * P;
    const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp;
    const y = o.y + vy * t + 0.5 * g * t * t;
    if (y > o.y + 4 && t > 0.05) continue;    // fallen back in
    drops.push({x: o.x + vx * t, y, r: randRange(`${s}r`, 3, 8) * P * (1 - t * 0.5), alpha: clamp(1.2 - t), rot: 0, kind: 'drop'});
  }
  const k = 1 - Math.exp(-t * 2.5);
  return {drops, ring: {rx: (40 + 220 * k) * P, ry: (10 + 40 * k) * P, alpha: clamp(0.8 * (1 - t / 1.6))}};
}

/* =============================== 4. AERODYNAMICS, FLIGHT, WIND, CLOTH =============================== */
/** Fly along ANY path p(t) → position, heading, and a banking roll proportional to turn curvature (tan φ = v²κ / g). */
export function flight(path: (t: number) => Vec2, t: number, o: {g?: number; maxBank?: number; dt?: number} = {}) {
  const h = o.dt ?? 1 / 60, g = o.g ?? G_EARTH * 0.25;
  const a = path(t - h), b = path(t), c = path(t + h);
  const vx = (c[0] - a[0]) / (2 * h), vy = (c[1] - a[1]) / (2 * h);
  const ax = (c[0] - 2 * b[0] + a[0]) / (h * h), ay = (c[1] - 2 * b[1] + a[1]) / (h * h);
  const sp = Math.hypot(vx, vy) || 1e-6;
  const latAcc = (vx * ay - vy * ax) / sp;                 // signed acceleration across the path
  const bank = clamp((Math.atan2(latAcc, g) * 180) / Math.PI, -(o.maxBank ?? 50), o.maxBank ?? 50);
  return {x: b[0], y: b[1], heading: (Math.atan2(vy, vx) * 180) / Math.PI, bank, speed: sp, climb: -vy};
}

/** A projectile with lift/drag/thrust (arrow, thrown spear, glider): fixed-step, deterministic. Nose follows the velocity. */
export function projectile(o: {t: number; x0: number; y0: number; speed: number; angleDeg: number; g?: number; drag?: number; lift?: number; thrust?: number; thrustTime?: number}) {
  const g = o.g ?? G_EARTH, dt = 1 / 240, cd = o.drag ?? 0.0006, cl = o.lift ?? 0;
  let x = o.x0, y = o.y0, vx = Math.cos((o.angleDeg * Math.PI) / 180) * o.speed, vy = -Math.sin((o.angleDeg * Math.PI) / 180) * o.speed, s = 0;
  while (s < o.t) {
    const h = Math.min(dt, o.t - s), sp = Math.hypot(vx, vy) || 1e-6;
    const ux = vx / sp, uy = vy / sp;
    const th = s < (o.thrustTime ?? 0) ? o.thrust ?? 0 : 0;
    const ax = -cd * sp * vx + cl * sp * uy + th * ux;
    const ay = g - cd * sp * vy - cl * sp * ux + th * uy;
    x += vx * h; y += vy * h; vx += ax * h; vy += ay * h; s += h;
  }
  return {x, y, rot: (Math.atan2(vy, vx) * 180) / Math.PI, speed: Math.hypot(vx, vy)};
}

/** Wing-flap cycle: a fast power DOWNstroke (≈40 % of the beat, body lifts) and a slower recovery UPstroke (body dips).
 *  wing = degrees (+ up), bodyDy = px (− = up). Gliding: pass glide 0..1 to fold the beat toward a held spread. */
export function wingFlap(t: number, o: {hz?: number; amp?: number; down?: number; lift?: number; glide?: number; seed?: number} = {}) {
  const hz = o.hz ?? 4, A = o.amp ?? 55, df = o.down ?? 0.4, L = o.lift ?? 6, gl = clamp(o.glide ?? 0);
  const ph = (((t + (o.seed ?? 0) * 0.13) * hz) % 1 + 1) % 1;
  let wing: number, body: number;
  if (ph < df) { const u = ph / df; wing = A * Math.cos(u * Math.PI); body = -L * Math.sin(u * Math.PI); }       // top → bottom, lift
  else { const u = (ph - df) / (1 - df); wing = -A * Math.cos(u * Math.PI); body = L * 0.5 * Math.sin(u * Math.PI); } // bottom → top, dip
  return {wing: lerp(wing, A * 0.15, gl), bodyDy: lerp(body, 0, gl), phase: ph, power: ph < df};
}

/** Wind field: a steady breeze plus gusts that TRAVEL across the screen (things on the left move before things on the right). */
export function wind(t: number, x = 0, o: {speed?: number; gust?: number; gustSpeed?: number; seed?: string | number} = {}) {
  const base = o.speed ?? 0.4, gs = o.gust ?? 0.6;
  const g = Math.max(0, fbm(t * 0.35 - x / (o.gustSpeed ?? 900), o.seed ?? 'wind', 3));
  return base + gs * g * g * 2.2;
}
/** Cloth / cloak / banner / robe hem / sand ripple: travelling-wave displacement at u (0 = pinned edge … 1 = free edge).
 *  Amplitude grows from the pin (base-to-tip hierarchy), speed and size grow with the wind. Returns px across the cloth. */
export function clothWave(u: number, t: number, o: {wind?: number; amp?: number; wavelength?: number; speed?: number; seed?: number} = {}) {
  const w = o.wind ?? 0.6, A = (o.amp ?? 18) * (0.25 + w), lam = o.wavelength ?? 0.55, sp = (o.speed ?? 1.4) * (0.5 + w);
  const env = Math.pow(clamp(u), 1.35);
  const s = o.seed ?? 0;
  return env * A * (Math.sin((2 * Math.PI * (u / lam - sp * t)) + s) * 0.75 + Math.sin((2 * Math.PI * (u / (lam * 0.47) - sp * 1.9 * t)) + s * 2.3) * 0.25);
}
/** Plant / tree / grass bend at height u (0 root … 1 tip) in degrees: lean with the wind + spring flutter, lag rising with u. */
export function swayBend(u: number, t: number, o: {wind?: number; stiffness?: number; seed?: number; x?: number} = {}) {
  const w = o.wind ?? wind(t - u * 0.15, o.x ?? 0), st = o.stiffness ?? 1, s = o.seed ?? 0;
  const lean = (w * 6 * u * u) / st;
  const flutter = (Math.sin(t * (2.1 + s * 0.13) * Math.PI - u * 1.2 + s) * 1.6 + noise(t * 3 + s, `fl${s}`) * 0.8) * w * u / st;
  return lean + flutter;
}

/* =============================== 5. LOCOMOTION =============================== */
/** Biped walk / run. speed in steps per second (walk ≈ 1.6–2, run ≈ 2.8–3.4). Angles in degrees (+ = forward swing). */
export function walkCycle(t: number, o: {stepsPerSec?: number; run?: boolean; stride?: number; seed?: number} = {}) {
  const run = !!o.run, sps = o.stepsPerSec ?? (run ? 3 : 1.8), s = o.seed ?? 0;
  const ph = (t * sps) / 2 + s * 0.17;                                 // one full cycle = 2 steps
  const a = ph * 2 * Math.PI;
  const legAmp = (o.stride ?? 1) * (run ? 34 : 24), armAmp = run ? 38 : 16;
  const legL = legAmp * Math.sin(a), legR = -legL;
  const armL = -armAmp * Math.sin(a) * 0.9, armR = -armL;              // arms oppose the legs
  // hip bob at TWICE the step frequency: low at contact (both feet down), high at passing (walk); run inverts (high in flight)
  const hipBob = run ? -Math.abs(Math.sin(a)) * 14 : (Math.cos(2 * a) * 0.5 + 0.5) * 6 - 3;
  const hipSway = Math.sin(a) * (run ? 2 : 4);                         // weight over the stance foot
  const footRoll = (side: 1 | -1) => {                                 // stance: heel strike → flat → toe off
    const p = (((ph + (side < 0 ? 0.5 : 0)) % 1) + 1) % 1;
    const stance = run ? 0.38 : 0.62;
    if (p >= stance) return {phase: 'swing' as const, footAngle: 0, lift: Math.sin(((p - stance) / (1 - stance)) * Math.PI) * (run ? 26 : 14)};
    const q = p / stance;
    return q < 0.15 ? {phase: 'heel' as const, footAngle: -14 * (1 - q / 0.15), lift: 0}
      : q > 0.75 ? {phase: 'toe' as const, footAngle: 22 * ((q - 0.75) / 0.25), lift: 0} : {phase: 'flat' as const, footAngle: 0, lift: 0};
  };
  return {legL, legR, armL, armR, hipBob, hipSway, footL: footRoll(1), footR: footRoll(-1), torsoLean: (run ? 9 : 2.5) * (sps / (run ? 3 : 1.8)), phase: ((ph % 1) + 1) % 1};
}

export type Gait = 'walk' | 'trot' | 'canter' | 'gallop';
/** footfall offsets (fraction of a stride) and duty factor (fraction of the stride a hoof is on the ground) */
export const GAITS: Record<Gait, {LH: number; LF: number; RH: number; RF: number; duty: number; hz: number; bobsPerStride: number; flex: number}> = {
  walk: {LH: 0, LF: 0.25, RH: 0.5, RF: 0.75, duty: 0.65, hz: 0.9, bobsPerStride: 2, flex: 0.1},       // 4-beat lateral sequence
  trot: {LH: 0, RF: 0, RH: 0.5, LF: 0.5, duty: 0.45, hz: 1.4, bobsPerStride: 2, flex: 0.15},           // 2-beat diagonal pairs
  canter: {LH: 0, RH: 0.3, LF: 0.3, RF: 0.58, duty: 0.4, hz: 1.7, bobsPerStride: 1, flex: 0.6},       // 3-beat (right lead) + suspension
  gallop: {LH: 0, RH: 0.1, LF: 0.45, RF: 0.56, duty: 0.3, hz: 2.2, bobsPerStride: 1, flex: 1},        // 4-beat transverse + flight
};
/** Quadruped (donkey, horse, sheep, lion, ox). Per leg: swing angle (deg, + forward), hoof lift (px), on-ground flag.
 *  Body: bob (px), pitch (deg), spine flex (−1 gathered … 1 extended — bend the back curve with it), head nod (deg). */
export function quadrupedGait(t: number, gait: Gait = 'walk', o: {hz?: number; size?: number; seed?: number} = {}) {
  const G = GAITS[gait], hz = o.hz ?? G.hz, sz = o.size ?? 1;
  const ph = (t * hz + (o.seed ?? 0) * 0.21) % 1;
  const leg = (off: number) => {
    const p = ((ph - off) % 1 + 1) % 1;
    if (p < G.duty) { const q = p / G.duty; return {swing: lerp(18, -22, q) * sz, lift: 0, ground: true}; }    // stance: hoof planted, body passes over
    const q = (p - G.duty) / (1 - G.duty);
    return {swing: lerp(-22, 18, 0.5 - 0.5 * Math.cos(q * Math.PI)) * sz, lift: Math.sin(q * Math.PI) * (gait === 'walk' ? 14 : 28) * sz, ground: false};
  };
  const a = ph * 2 * Math.PI;
  return {
    LF: leg(G.LF), RF: leg(G.RF), LH: leg(G.LH), RH: leg(G.RH),
    bob: -Math.abs(Math.sin(a * G.bobsPerStride / 2)) * (gait === 'walk' ? 3 : gait === 'trot' ? 6 : 10) * sz,
    pitch: Math.sin(a) * (gait === 'canter' || gait === 'gallop' ? 5 : 1.2),
    spineFlex: Math.sin(a) * G.flex,
    headNod: Math.sin(a * G.bobsPerStride + 0.6) * (gait === 'walk' ? 6 : gait === 'trot' ? 3 : 8),
    phase: ph,
  };
}

/** HEAVY objects (stone tablets, a wooden cross, temple blocks): slow ease-in, almost no lift, a dead-stop thud (no bounce).
 *  Returns progress 0..1 between t0 and t1, a tiny strain lift, and `thud` (seconds since the stop, for shake/dust). */
export function heavyMove(t: number, t0: number, t1: number, o: {lift?: number; mass?: number} = {}) {
  const T = Math.max(1e-3, t1 - t0), u = clamp((t - t0) / T);
  const m = o.mass ?? 1;
  // mostly accelerating (power curve ~2.2–3 with mass), then a short braking in the last 8 % → stops dead, no overshoot
  const p = u < 0.92 ? 0.94 * Math.pow(u / 0.92, 2 + 0.6 * m) : 0.94 + 0.06 * Math.sin(((u - 0.92) / 0.08) * Math.PI / 2);
  return {p, lift: Math.sin(u * Math.PI) * (o.lift ?? 4) / m, thud: t >= t1 ? t - t1 : -1, moving: t > t0 && t < t1};
}

/* =============================== 6. FIRE, SMOKE, DUST, INCENSE =============================== */
/** Buoyant thermal particles (incense, candle smoke, the burning bush, embers, dust motes). Each particle lives `life` s and
 *  respawns with a NEW seeded generation — perfectly deterministic. Rise accelerates a little (buoyancy), drift curls with noise. */
export function thermalParticles(o: {seed: string | number; t: number; x: number; y: number; count?: number; life?: number; rise?: number; curl?: number; spread?: number; grow?: number; size?: number; kind?: Particle['kind']; wind?: number}): Particle[] {
  const n = o.count ?? 12, life = o.life ?? 3, out: Particle[] = [];
  for (let i = 0; i < n; i++) {
    const off = rand(`${o.seed}o${i}`) * life;
    const tt = o.t + off, gen = Math.floor(tt / life), age = (tt - gen * life) / life;  // 0..1
    const s = `${o.seed}g${gen}i${i}`;
    const x0 = o.x + randRange(`${s}x`, -1, 1) * (o.spread ?? 8);
    const rise = (o.rise ?? 120) * life;
    const yy = o.y - rise * (age * 0.7 + 0.3 * age * age);
    const curl = (o.curl ?? 30) * age * (noise(age * 3 + gen, `${s}c`) + 0.5 * noise(age * 7 + i, `${s}d`));
    out.push({
      x: x0 + curl + (o.wind ?? 0) * age * life * 40, y: yy,
      r: (o.size ?? 6) * (1 + (o.grow ?? 3) * age),
      alpha: Math.sin(Math.min(1, age * 4) * Math.PI / 2) * (1 - age),
      rot: noise(age * 2, `${s}r`) * 40, kind: o.kind ?? 'smoke',
    });
  }
  return out;
}
/** Candle / lamp / torch flame flicker: height and width breathe, the tip leans and wanders, brightness pulses. */
export function flameFlicker(t: number, seed: string | number = 0, intensity = 1) {
  const n1 = noise(t * 7, `${seed}a`), n2 = noise(t * 13, `${seed}b`), n3 = noise(t * 3, `${seed}c`);
  return {sy: 1 + (0.12 * n1 + 0.06 * n2) * intensity, sx: 1 - (0.05 * n1) * intensity, lean: (n3 * 6 + n2 * 2) * intensity, bright: 1 + 0.12 * n2 * intensity};
}

/* =============================== 7. CAMERA MICRO-SHAKE FOR IMPACTS =============================== */
/** Damped micro-shake after an impact: 3–6 px, gone in ~5 frames (CLAUDE.md). Seeded so it renders the same every time. */
export function impactShake(tSince: number, o: {amp?: number; frames?: number; fps?: number; seed?: string | number; rot?: number} = {}) {
  const fps = o.fps ?? 30, N = o.frames ?? 5, A = o.amp ?? 5;
  const f = tSince * fps;
  if (f < 0 || f > N) return {x: 0, y: 0, rot: 0};
  const env = Math.pow(1 - f / N, 2);
  const s = o.seed ?? 'shk';
  return {x: A * env * noise(f * 2.3, `${s}x`), y: A * env * noise(f * 2.7 + 9, `${s}y`), rot: (o.rot ?? 0.3) * env * noise(f * 1.9 + 3, `${s}r`)};
}
/** sum of shakes from many impact times (seconds) — feed into the scene's camera group as translate/rotate */
export function shakeAt(t: number, impacts: {at: number; amp?: number; frames?: number}[], fps = 30) {
  let x = 0, y = 0, rot = 0;
  impacts.forEach((im, i) => { const s = impactShake(t - im.at, {amp: im.amp, frames: im.frames, fps, seed: `imp${i}`}); x += s.x; y += s.y; rot += s.rot; });
  return {x, y, rot, transform: `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(3)} 540 960)`};
}

/* =============================== 8. PLANTED WALKING, PARALLAX TRAVEL, 2D RIGID BODIES (owner, 2026-12-07 v2) =============================== */
/** A real walk for a figure travelling at `speed` (rig units per second, + = toward the figure's front).
 *  • The stance foot is PLANTED: it slides backward under the body at exactly −speed, so on screen it stays still.
 *  • The swing foot lifts in an arc and lands one step ahead. Step length = speed / stepsPerSec (no skating).
 *  • The hips rise and fall TWICE per stride (high at mid-stance, low at heel strike). NO side-to-side rocking.
 *  • Arms swing opposite to the legs; a small constant lean into the walk (bigger when faster).
 *  Returns foot offsets along the walk (fwd, + = ahead of the hips), lift, foot pitch, hip bob, arm swing. */
export function plantedStride(t: number, o: {speed?: number; stepsPerSec?: number; seed?: number; liftH?: number;
  /** opt-in (MotionLibrary 2026-12-16): fraction of the stride each foot is planted (walk 0.62 default; run ≈ 0.35 = a flight
   *  phase in which BOTH feet are off the ground — the hips are then HIGHEST in the air, lowest at mid-stance) */
  duty?: number;
  /** opt-in 0..1: antalgic limp on the LEFT leg — its stance is shortened (the body hurries off it), the head/hips dip on the
   *  good leg, steps uneven. 0 = the normal walk (identical numbers). */
  limp?: number} = {}) {
  const sps = o.stepsPerSec ?? 1.7, speed = o.speed ?? 110;
  const L = Math.max(10, Math.abs(speed) / sps);                      // step length (rig units)
  const limp = clamp(o.limp ?? 0, 0, 1);
  const ph0 = t * sps / 2 + (o.seed ?? 0) * 0.137;                    // one stride = 2 steps
  // limp: a monotone phase warp that speeds up the half of the stride where the left (bad) foot carries the weight
  const ph = limp > 0 ? ph0 + (limp * 0.3) * (1 - Math.cos(2 * Math.PI * (ph0 - 0.05))) / (2 * Math.PI) : ph0;
  const duty = o.duty ?? 0.62;                                        // each foot is on the ground 62 % of the stride
  const H = L * duty;                                                 // half the foot's travel: stance covers speed × stanceTime = 2·L·duty
  const foot = (off: number) => {
    const p = (((ph + off) % 1) + 1) % 1;
    if (p < duty) {                                                   // stance: from +H (heel strike) back to −H (toe off) at exactly −speed
      const q = p / duty;
      return {fwd: H * (1 - 2 * q), lift: 0, pitch: q < 0.12 ? -12 * (1 - q / 0.12) : q > 0.8 ? 18 * ((q - 0.8) / 0.2) : 0, planted: true, ...footRoll(q, false)};
    }
    const q = (p - duty) / (1 - duty);                                 // swing: eased forward, lifted in an arc
    const e = 0.5 - 0.5 * Math.cos(Math.PI * q);
    return {fwd: H * (-1 + 2 * e), lift: Math.sin(Math.PI * q) * (o.liftH ?? 12), pitch: 10 * Math.sin(Math.PI * q), planted: false, ...footRoll(q, true)};
  };
  const a = ph * 2 * Math.PI;
  const run = duty < 0.5;
  // run: hips lowest at mid-stance (knee flexion absorbs the landing), highest in the flight phase — the opposite of a walk
  const bob0 = run ? -(0.5 + 0.5 * Math.cos(2 * a + Math.PI * 2 * duty)) * 14 : -(0.5 - 0.5 * Math.cos(2 * a + Math.PI * 2 * 0.31)) * 7;
  // limp: the hips/head DROP onto the good (right) leg — a one-sided dip once per stride
  const limpDip = limp > 0 ? limp * 7 * Math.max(0, Math.sin(a - Math.PI * 1.15)) ** 2 : 0;
  return {
    stepLen: L,
    footL: foot(0), footR: foot(0.5),
    hipBob: duty === 0.62 && limp === 0 ? -(0.5 - 0.5 * Math.cos(2 * a + Math.PI * 2 * 0.31)) * 7 : bob0 + limpDip,  // walk: 2 bobs per stride, peak at mid-stance (≈31 % in)
    armL: -Math.sin(a + 0.6) * 18, armR: Math.sin(a + 0.6) * 18,       // opposite to the same-side leg, a touch late
    lean: Math.min(4, 1 + Math.abs(speed) / 90),
  };
}
/** Where a walker is after t0: x = x0 + speed·(t−t0)·scale (rig units → screen px). Use the SAME speed for plantedStride. */
export const walkTravel = (t: number, t0: number, x0: number, speed: number, scale: number) => x0 + Math.max(0, t - t0) * speed * scale;

/** Motion parallax (pinhole camera): a camera that moves sideways by `camMove` (px at the focus distance) shifts an object
 *  at distance `dist` by camMove × focusDist / dist on screen. Far mountains barely move, grass at your feet streams past
 *  (like the verge seen from a car). Returns the screen shift for that object (opposite to the camera's move). */
export const parallaxShift = (camMove: number, dist: number, focusDist = 1) => -camMove * focusDist / Math.max(1e-3, dist);
/** layered version: give each layer its distance (in the same units as focusDist) and get the x/y shift for each */
export const parallaxLayers = (camDX: number, camDY: number, dists: number[], focusDist = 1) =>
  dists.map((d) => ({x: parallaxShift(camDX, d, focusDist), y: parallaxShift(camDY, d, focusDist)}));

export type RigidState = {x: number; y: number; a: number; vx: number; vy: number; w: number; contact: boolean; impact: number};
/** 2D rigid box (a table, a crate, a block) under gravity, with real corner contacts on a floor line: impulse response with
 *  restitution e and Coulomb friction mu, so it tips about an edge, lands on a corner, rocks and settles — never passes
 *  through the floor. `drive(t)` (optional) moves it kinematically (e.g. hands heaving a table) until `release`; it then
 *  continues with the velocity it had. Units px, s, degrees out. Precomputed once (memoised) and sampled per frame.
 *  Returns states at 1/fps steps from t0 and `impacts` (times of hard floor hits for shake + SFX). */
const _rigidCache = new Map<string, {states: RigidState[]; impacts: {t: number; v: number}[]}>();
export function rigidBox2D(key: string, o: {w: number; h: number; x0: number; y0: number; a0?: number; vx0?: number; vy0?: number; w0?: number;
  floorY: number; e?: number; mu?: number; g?: number; t0: number; t1: number; fps?: number; release?: number;
  drive?: (t: number) => {x: number; y: number; a: number}}) {
  const hit = _rigidCache.get(key);
  if (hit) return hit;
  const fps = o.fps ?? 30, sub = 16, dt = 1 / fps / sub;
  const g = o.g ?? G_EARTH, e = o.e ?? RESTITUTION.wood, mu = o.mu ?? 0.5;
  const m = 1, I = (m * (o.w * o.w + o.h * o.h)) / 12;
  let x = o.x0, y = o.y0, a = ((o.a0 ?? 0) * Math.PI) / 180, vx = o.vx0 ?? 0, vy = o.vy0 ?? 0, w = ((o.w0 ?? 0) * Math.PI) / 180;
  const states: RigidState[] = [], impacts: {t: number; v: number}[] = [];
  const corners = [[-o.w / 2, -o.h / 2], [o.w / 2, -o.h / 2], [o.w / 2, o.h / 2], [-o.w / 2, o.h / 2]];
  let lastImpact = -1;
  const N = Math.ceil((o.t1 - o.t0) * fps);
  for (let f = 0; f <= N; f++) {
    let contact = false, impact = 0;
    for (let s = 0; s < sub && f > 0; s++) {
      const t = o.t0 + ((f - 1) * sub + s + 1) * dt;
      if (o.drive && (o.release === undefined || t < o.release)) {
        const d = o.drive(t), ar = (d.a * Math.PI) / 180;
        vx = (d.x - x) / dt; vy = (d.y - y) / dt; w = (ar - a) / dt;
        x = d.x; y = d.y; a = ar;
        continue;
      }
      vy += g * dt;
      x += vx * dt; y += vy * dt; a += w * dt;
      for (let it = 0; it < 2; it++) {
        const ca = Math.cos(a), sa = Math.sin(a);
        for (const [cx, cy] of corners) {
          const rx = cx * ca - cy * sa, ry = cx * sa + cy * ca;
          const py = y + ry;
          if (py <= o.floorY) continue;
          contact = true;
          const pvx = vx - w * ry, pvy = vy + w * rx;                  // velocity of the corner
          if (pvy > 0) {
            const rn = rx;                                              // normal = (0,1): r × n = rx
            const jn = (-(1 + e) * pvy) / (1 / m + (rn * rn) / I);
            vy += jn / m; w += (jn * rn) / I;
            if (pvy > 150 && t - lastImpact > 0.08) { impacts.push({t, v: pvy}); lastImpact = t; impact = Math.max(impact, pvy); }
            const tvx = vx - w * ry;                                    // friction along the floor (tangent (1,0)): r × t = −ry
            const rt = -ry;
            let jt = -tvx / (1 / m + (rt * rt) / I);
            const maxF = mu * Math.abs(jn);
            jt = Math.max(-maxF, Math.min(maxF, jt));
            vx += jt / m; w += (jt * rt) / I;
          }
          y -= (py - o.floorY) * 0.8;                                   // push out of the floor (no sinking)
        }
      }
      if (contact) { w *= 0.995; vx *= 0.995; }                        // rolling / air losses
    }
    states.push({x, y, a: (a * 180) / Math.PI, vx, vy, w: (w * 180) / Math.PI, contact, impact});
  }
  const res = {states, impacts};
  _rigidCache.set(key, res);
  return res;
}
export const rigidAt = (sim: {states: RigidState[]}, t: number, t0: number, fps = 30) => {
  const f = Math.max(0, Math.min(sim.states.length - 1, (t - t0) * fps));
  const i = Math.floor(f), k = f - i, A = sim.states[i], B = sim.states[Math.min(sim.states.length - 1, i + 1)];
  return {...A, x: lerp(A.x, B.x, k), y: lerp(A.y, B.y, k), a: lerp(A.a, B.a, k)};
};

/** Coins / pebbles / grain spilled from a moving surface: each is a small body launched with the surface's velocity plus a
 *  scatter, flies ballistically, bounces on the floor with restitution (metal 0.2 → 2–3 small hops), skids, then lies flat.
 *  depth z (0 near … 1 far) puts each on its own floor line (floorY − z·depthPx) so they spread in perspective, never
 *  through each other's spot. spin = tumble angle (draw the coin as an ellipse with rx·|cos(spin)|). */
export function spill(o: {seed: string | number; t: number; t0: number; n: number; x: number; y: number; vx: number; vy: number;
  floorY: number; depthPx?: number; spread?: number; e?: number; g?: number; mu?: number}) {
  const out: {x: number; y: number; spin: number; z: number; rest: boolean; landed: number}[] = [];
  const g = o.g ?? G_EARTH, e = o.e ?? RESTITUTION.metal, mu = o.mu ?? 0.35;
  for (let i = 0; i < o.n; i++) {
    const s = `${o.seed}${i}`;
    const z = rand(`${s}z`), fy = o.floorY - z * (o.depthPx ?? 60);
    let vx = o.vx + (rand(`${s}vx`) - 0.5) * (o.spread ?? 500), vy = o.vy - rand(`${s}vy`) * 380;
    const delay = rand(`${s}d`) * 0.12;
    let x = o.x + (rand(`${s}x`) - 0.5) * 90, y = o.y - rand(`${s}y`) * 10, spin = rand(`${s}sp`) * 6, ws = 14 + rand(`${s}w`) * 18;
    const T = o.t - o.t0 - delay;
    let landed = -1, rest = false;
    if (T > 0) {
      const dt = 1 / 240;
      for (let tt = 0; tt < T; tt += dt) {
        if (rest) break;
        vy += g * dt; x += vx * dt; y += vy * dt; spin += ws * dt;
        if (y > fy) {
          y = fy;
          if (landed < 0) landed = tt;
          if (Math.abs(vy) < 90) { vy = 0; vx *= 1 - mu * 0.2; ws *= 0.9; if (Math.abs(vx) < 8) { rest = true; spin = Math.round(spin / Math.PI) * Math.PI + Math.PI / 2; } }
          else { vy = -vy * e; vx *= 1 - mu * 0.5; ws *= 0.6; }
        }
      }
    }
    out.push({x, y, spin, z, rest, landed});
  }
  return out;
}
