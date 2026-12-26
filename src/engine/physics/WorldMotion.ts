/* =====================================================================================================================
   WORLD MOTION (stage 6, 2026-12-26). How OBJECTS move when nothing throws them: opt-in, a new file, used by no finished video.

   Stage 3 (TrueMotion.ts) gave falls, throws, heavy pushes and the stream's curve. The pass over every shot (stage 6,
   docs/research/CHARACTERS_2026-12/06_WORLD_DIAGNOSIS.md) found what was still wrong: flames that sway and never rise, wine
   that runs out of a closed jug, a level that never rises, things pinned to a wrist that never swing, things that are simply
   "there" on a table. These are the numbers for those four. All pure functions, no Math.random, y is DOWN, 400 units = 1 m.

     swingAt(t, {length, from})                a thing that HANGS: it swings with a period from its length, T = 2 pi sqrt(L / g),
                                                gets smaller swing by swing (never slower) and comes to rest
     setDownAt(t, {from, to, mass})            a carried thing is LOWERED and lands: slow at the end, the shadow closes to the
                                                thing on the very frame it touches, a round pot rocks once or twice, a flat one does not
     pourAt(t, {lip, toY, t0, t1, speed})      a poured stream: its head leaves first with a few drops in front, it narrows as it
                                                falls, its tail leaves the lip and breaks into drops; where and when it lands
     fillAt(t, {t0, t1, flow, radius})         the level in the vessel it lands in: true to the litres poured
     fireTongues(t, {w, h, n})                 a fire: tongues that are born at the base, RISE, neck and break off at the tip
     lampFlameAt(t, {seed})                    one small lamp flame in a calm room: nearly still, a slow lean, no beat
     smokeAt(t, {rise, wind})                  smoke: it rises, slows, widens, thins and goes with the wind

   The drawings for these are in src/engine/world/WorldFx.tsx. Self-test: npx tsx src/engine/physics/qa_worldmotion.ts
   ===================================================================================================================== */
import {G_MS2, U_PER_M, jetAt, type JetOpts} from './TrueMotion';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** a second that is no number counts as 0, an endless one as a million (checker's repair: smoke at t = Infinity never came back) */
const sec = (t: number) => (Number.isNaN(t) ? 0 : clamp(t, -1e6, 1e6));
const num = (x: number, lo: number, hi = 1e9) => (Number.isNaN(x) ? lo : clamp(x, lo, hi));
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
/** a seeded 0..1 number: the same in every render */
export const hash01 = (n: number): number => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ------------------------------------------------------------------------------------------------ 1. hang and swing */
export type SwingOpts = {
  /** from the point it hangs from to the middle of the weight, in units (400 = 1 m) */ length: number;
  /** degrees from straight down at the moment it is let go (or the moment the hand that carries it stops) */ from: number;
  /** the second it is let go; before that it is held at `from` */ t0?: number;
  /** how many full swings until it is a tenth as wide: a lamp on a chain about 9, a bag on a cord 6, wet cloth 2 */ swings?: number;
  /** degrees where it hangs when at rest (0 = straight down) */ rest?: number;
  unitsPerM?: number;
};
export type SwingNow = {
  /** degrees from straight down, + is toward +x */ angle: number;
  /** the weight's place measured from the point it hangs from, in units (y down) */ x: number; y: number;
  /** seconds for one swing there and back */ period: number;
  /** how wide it still swings, in degrees */ amp: number;
  still: boolean;
};
/** seconds for one swing there and back of a thing hanging `length` units long (25 cm = 1.0 s, 50 cm = 1.4 s, 1 m = 2.0 s) */
export const swingPeriod = (length: number, unitsPerM = U_PER_M): number => 2 * Math.PI * Math.sqrt(Math.max(1, length) / unitsPerM / G_MS2);
/** A hanging thing after it is let go. The time of a swing comes from the length and never changes; only the width dies away. */
export function swingAt(t: number, o: SwingOpts): SwingNow {
  const L = num(o.length, 0), T = swingPeriod(L, o.unitsPerM), rest = o.rest ?? 0, u = sec(t) - (o.t0 ?? 0), from = o.from - rest;
  const tau = (Math.max(0.05, o.swings ?? 7) * T) / Math.log(10);
  const amp = u <= 0 ? Math.abs(from) : Math.abs(from) * Math.exp(-u / tau);
  const angle = rest + (u <= 0 ? from : Math.sign(from || 1) * amp * Math.cos((2 * Math.PI * u) / T));
  const a = (angle * Math.PI) / 180;
  return {angle, x: Math.sin(a) * L, y: Math.cos(a) * L, period: T, amp, still: amp < 0.4};
}

/* ------------------------------------------------------------------------------------------------ 2. set down with weight */
export type SetDownOpts = {
  /** where the base of the thing is when the move starts, and where it rests */ from: [number, number]; to: [number, number];
  /** kilograms (a cup 0.3, a full jug 4, a full water jar 14, a stone jar is never carried) */ mass: number;
  t0?: number;
  /** a round-bottomed or narrow-footed pot rocks once or twice after it lands; a flat box or a bowl does not */ round?: boolean;
  unitsPerM?: number;
};
export type SetDownNow = {
  x: number; y: number;
  /** units between the base and the surface (0 from the frame it touches) */ gap: number;
  /** 0..1: how dark and how tight the contact shadow is (1 at the touch) */ shadow: number;
  /** how much wider than the thing the shadow is (1 = as wide as the base, at the touch) */ shadowW: number;
  /** degrees it rocks after landing (0 for a flat thing) */ rock: number;
  /** 1 on the frame it lands, back to 0 in a tenth of a second: for a sound, a dust puff, a jolt of the table things */ thud: number;
  touched: boolean; still: boolean;
  /** seconds from t0 until it touches */ tTouch: number;
};
/** seconds a careful hand takes to lower `mass` kilograms through `dist` units and put it down */
export const setDownTime = (mass: number, dist: number, unitsPerM = U_PER_M): number =>
  clamp(0.3 + 0.11 * Math.log(1 + Math.max(0, mass)) + (dist / unitsPerM) * 0.7, 0.36, 1.8);
/** A carried thing is lowered and lands. It is fastest in the middle and SLOW at the end (a hand puts a jar down, it does not
 *  drop it): the heavier, the slower the last part. The gap is exactly zero from the touch on. */
export function setDownAt(t: number, o: SetDownOpts): SetDownNow {
  const mass = num(o.mass, 0); t = sec(t);
  const U = o.unitsPerM ?? U_PER_M, dx = o.to[0] - o.from[0], dy = o.to[1] - o.from[1], dist = Math.hypot(dx, dy);
  const T = setDownTime(mass, dist, U), u = clamp((t - (o.t0 ?? 0)) / T), since = t - (o.t0 ?? 0) - T;
  // ease in, then a long ease out: the exponent grows with the weight (a heavy jar creeps the last finger's width)
  const k = 1.6 + 0.5 * Math.log(1 + mass), p = u <= 0 ? 0 : u >= 1 ? 1 : smooth(u) * (1 - Math.pow(1 - u, k)) + (1 - smooth(u)) * u * u;
  const gap = u >= 1 ? 0 : Math.max(0, (1 - p) * Math.abs(dy));
  const gap0 = Math.max(1, Math.abs(dy));
  const rockAmp = o.round ? clamp(3.2 / (1 + mass * 0.25), 0.6, 3.2) : 0, rockLife = o.round ? 0.28 + 0.03 * Math.min(10, mass) : 0;
  const rock = since > 0 && since < rockLife * 3 ? rockAmp * Math.exp(-since / rockLife) * Math.sin(2 * Math.PI * 3.2 * since) : 0;
  return {
    x: o.from[0] + dx * p, y: o.from[1] + dy * p, gap,
    shadow: clamp(1 - 0.72 * (gap / gap0)), shadowW: 1 + 0.5 * (gap / gap0),
    rock, thud: since >= 0 ? clamp(1 - since / 0.1) : 0, touched: u >= 1, still: since > rockLife * 3 || (u >= 1 && !o.round && since > 0.1), tTouch: T,
  };
}

/* ------------------------------------------------------------------------------------------------ 3. a poured stream */
export type PourOpts = {
  /** the lip the liquid leaves, in units */ lip: [number, number];
  /** the y of the surface it lands on */ toY: number;
  /** the pour starts and stops */ t0: number; t1: number;
  /** units a second at the lip: a slow pour from a jug 160 to 260, a jar emptied fast 420 */ speed?: number;
  /** degrees below level it leaves at (a jug tipped a little 10, tipped far 55) */ angle?: number;
  dir?: 1 | -1;
  /** the width at the lip in units (a jug 9 to 14, a big jar 20) */ w0?: number;
  seed?: number; unitsPerM?: number;
};
export type PourNow = {
  /** the unbroken part of the stream: points from the lip (or from its falling tail) down, each with its width */ pts: [number, number][]; w: number[];
  /** drops: the few that lead the head, the beads the lower end breaks into, and the last of the tail */ drops: {x: number; y: number; r: number; vx: number; vy: number}[];
  /** where it lands, and whether anything is landing on this frame */ landX: number; landing: boolean;
  /** seconds the liquid takes from the lip to the surface */ fallT: number;
  /** the second the first of it lands, and the second the last of it has landed */ tLand: number; tDry: number;
  running: boolean; gone: boolean;
};
/** A poured stream, from the first drop to the last. The head travels down first (a stream never appears whole), it is
 *  thinner the faster it falls, far down it breaks into beads, and when the pour stops the tail leaves the lip and falls away. */
export function pourAt(t: number, o: PourOpts): PourNow {
  t = sec(t);
  const U = o.unitsPerM ?? U_PER_M, g = G_MS2 * U, seed = o.seed ?? 1, w0 = o.w0 ?? 11, N = 18;
  const J: JetOpts = {from: o.lip, speed: o.speed ?? 220, angle: o.angle ?? 30, dir: o.dir ?? 1, toY: o.toY, unitsPerM: U};
  const since = t >= o.t1 ? t - o.t1 : undefined, age = t - o.t0;
  const full = jetAt(J, N, undefined, w0), fallT = full.fallT, tLand = o.t0 + fallT, tDry = o.t1 + fallT;
  const a = ((J.angle) * Math.PI) / 180, v0 = Math.max(1, J.speed), vx = Math.cos(a) * v0 * (J.dir ?? 1), vy0 = Math.sin(a) * v0;
  const at = (s: number): [number, number] => [o.lip[0] + vx * s, o.lip[1] + vy0 * s + 0.5 * g * s * s];
  const wAt = (s: number) => w0 * Math.sqrt(v0 / Math.hypot(vx, vy0 + g * s));
  const land = at(fallT);
  const out: PourNow = {pts: [], w: [], drops: [], landX: land[0], landing: t >= tLand && t < tDry, fallT, tLand, tDry, running: t >= o.t0 && t < o.t1, gone: t >= tDry || age < 0};
  if (age < 0 || t >= tDry) return out;
  // the water now in the air left the lip between `sOld` and `sNew` seconds ago
  const sNew = since ?? 0, sOld = Math.min(fallT, age);
  if (sOld <= sNew) return out;
  // a thin fast stream breaks into beads: below the point where it is under 45 % of its width at the lip, or in the last quarter of a long fall
  const sBreak = (() => { for (let i = 0; i <= 40; i++) { const s = (fallT * i) / 40; if (wAt(s) < w0 * 0.45) return s; } return fallT > 0.42 ? fallT * 0.82 : fallT; })();
  const sEnd = Math.min(sOld, sBreak);
  if (sEnd > sNew) for (let i = 0; i <= N; i++) { const s = sNew + ((sEnd - sNew) * i) / N; out.pts.push(at(s)); out.w.push(wAt(s)); }
  const drop = (s: number, r: number) => { const p = at(s); out.drops.push({x: p[0], y: p[1], r, vx, vy: vy0 + g * s}); };
  // beads below the break point (they travel with the liquid: each keeps its own second of birth)
  if (sOld > sBreak) { const gapS = 0.028; for (let k = Math.ceil((t - sOld) / gapS); k * gapS <= t - Math.max(sNew, sBreak); k++) { const s = t - k * gapS; if (s > sBreak && s <= sOld && s >= sNew) drop(s, Math.max(1.6, wAt(s) * (0.55 + 0.3 * hash01(seed * 7.1 + k)))); } }
  // three drops lead the head on its way down
  if (age < fallT) for (let i = 0; i < 3; i++) { const s = age + 0.012 + i * 0.02 + hash01(seed + i) * 0.008; if (s < fallT) drop(s, w0 * (0.3 - i * 0.05)); }
  // the tail: the last of it thins to a thread and four drops follow
  if (since !== undefined) for (let i = 0; i < 4; i++) { const s = since - 0.02 - i * (0.035 + hash01(seed * 3.3 + i) * 0.02); if (s > 0 && s < fallT) drop(s, w0 * (0.26 - i * 0.04)); }
  return out;
}

/* ------------------------------------------------------------------------------------------------ 4. the level rises */
export type FillOpts = {
  /** the pour's own start and stop (the level starts a fall-time later: pass `delay`) */ t0: number; t1: number; delay?: number;
  /** litres a second: a jug tipped gently 0.25, tipped far 0.8, a water jar emptied 1.5 */ flow: number;
  /** the inner radius of the vessel at the surface, in CENTIMETRES (a stone jar 17, a basin 14, a cup 4) */ radius: number;
  /** centimetres of liquid already in it, and the height of the brim */ level0?: number; brim?: number;
};
/** How high the liquid stands, in centimetres, true to the litres poured: a level that rises faster would be a lie about the
 *  size of the vessel. A big jar rises about 1 cm a second under a strong pour: show it near the brim, or cut. */
export function fillAt(t: number, o: FillOpts): {level: number; rising: boolean; full: boolean; rate: number; litres: number} {
  t = sec(t); const R = num(o.radius, 0.5), area = Math.PI * R * R, rate = (Math.max(0, o.flow) * 1000) / area, d = o.delay ?? 0;
  const secs = clamp(t - o.t0 - d, 0, Math.max(0, o.t1 - o.t0));
  const raw = (o.level0 ?? 0) + rate * secs, level = o.brim !== undefined ? Math.min(o.brim, raw) : raw;
  return {level, rising: t > o.t0 + d && t < o.t1 + d && level === raw, full: o.brim !== undefined && raw >= o.brim, rate, litres: Math.max(0, o.flow) * secs};
}

/* ------------------------------------------------------------------------------------------------ 5. fire */
export type FireOpts = {
  /** the width of the burning base and the height of the fire, in units */ w: number; h: number;
  /** how many tongues stand side by side (a torch 2, a hearth 4, a furnace mouth 6 or 7) */ n?: number;
  seed?: number;
  /** frames one drawing is held at 30 fps: 3 = "on threes" (a torch, a hearth), 4 for a big slow fire, 1 = every frame */ hold?: number;
  /** 0..1.5: how hard it burns (taller, quicker tongues) */ heat?: number;
  unitsPerM?: number;
};
export type Tongue = {
  /** the middle of its foot and the half width there */ x: number; half: number;
  /** how high it stands now, and how far its tip leans to the side */ h: number; lean: number;
  /** where it is pinched in before the tip breaks off: 0 = no neck, 1 = nearly cut; and the height of the neck */ neck: number; neckY: number;
  /** the piece that broke off the tip and is rising away: null when there is none */ lick: {x: number; y: number; w: number; h: number; o: number} | null;
  /** 0..1 how far it is through its own life (for the colour: the foot is hottest, the tip is red) */ u: number;
};
/** One swing of a fire's tongues, in seconds. Fires puff slower the wider they are: about 1.5 / sqrt(width in metres) times a
 *  second (a torch head 10 cm wide: near 5 a second; a furnace mouth 1.4 m wide: a little over 1 a second). */
export const firePeriod = (w: number, unitsPerM = U_PER_M): number => Math.sqrt(Math.max(0.02, w / unitsPerM)) / 1.5;
/** The tongues of a fire at time t. Each one is BORN at the base, grows upward, is pinched in below its tip, and the tip
 *  breaks off and rises away while the next one grows: so the shapes travel UP. The base never moves. No two neighbours
 *  share a period. Nothing is random: the same picture in every render. */
export function fireTongues(t: number, o: FireOpts): {tongues: Tongue[]; period: number; glow: number} {
  t = sec(t); const n = Math.round(num(o.n ?? 4, 1, 40)), seed = o.seed ?? 1, heat = o.heat ?? 1, hold = Math.max(1, o.hold ?? 3);
  const tq = Math.floor((t * 30) / hold + 1e-6) * (hold / 30);
  const P0 = firePeriod(o.w, o.unitsPerM) / (0.85 + 0.3 * heat);
  const tongues: Tongue[] = [];
  let glow = 0;
  for (let i = 0; i < n; i++) {
    const r = (k: number) => hash01(seed * 17.3 + i * 5.9 + k);
    const P = P0 * (0.74 + 0.6 * r(1)), u = (((tq / P + r(2)) % 1) + 1) % 1;
    // the middle tongues are the tallest; each has its own top
    const mid = 1 - Math.abs((i + 0.5) / n - 0.5) * 2, top = o.h * (0.5 + 0.5 * mid) * (0.82 + 0.3 * r(3)) * (0.8 + 0.25 * heat);
    const x = (-0.5 + (i + 0.5) / n) * o.w * 0.86 + (r(4) - 0.5) * (o.w / n) * 0.35, half = (o.w / n) * (0.78 + 0.34 * r(5));
    // grow to the full height by u = 0.5, hold a moment, then shrink back as the tip leaves (never to nothing: a fire has no gaps)
    const grow = u < 0.5 ? smooth(u / 0.5) : 1 - 0.56 * smooth((u - 0.5) / 0.42);
    const h = top * (0.4 + 0.6 * grow);
    const neck = u > 0.3 && u < 0.6 ? smooth((u - 0.3) / 0.3) : 0, neckY = top * (0.52 + 0.1 * r(6));
    const lean = Math.sin((tq / P) * 2 * Math.PI * 0.5 + r(7) * 6.28) * half * 0.62 + (r(8) - 0.5) * half * 0.4;
    // the broken-off tip: from u = 0.56 it rises at the speed the tongue grew, shrinks and fades by u = 1
    let lick: Tongue['lick'] = null;
    if (u >= 0.56) { const v = (u - 0.56) / 0.44; lick = {x: x + lean * (1.5 + v * 0.8), y: top * (0.7 + 0.6 * v), w: half * 0.5 * (1 - 0.6 * v), h: top * 0.36 * (1 - 0.5 * v), o: (1 - v) * (1 - v * 0.5)}; }
    glow += grow;
    tongues.push({x, half, h, lean, neck, neckY, lick, u});
  }
  return {tongues, period: P0, glow: 0.8 + 0.2 * (glow / n)};
}
/** One small flame on a lamp's wick in a room with no draught: it is nearly STILL. It leans slowly and breathes a little.
 *  (A single calm flame has no regular beat; the well-known fast flicker belongs to bigger or bundled flames.) `draft` 0..1
 *  adds a passing breath of air: someone walks by, a door opens. */
export function lampFlameAt(t: number, o: {seed?: number; draft?: number} = {}): {h: number; lean: number; w: number; bright: number} {
  t = sec(t); const s = o.seed ?? 1, d = clamp(o.draft ?? 0);
  const slow = Math.sin(t * 0.9 + s * 2.1) * 0.6 + Math.sin(t * 0.37 + s) * 0.4;
  const gust = d * (Math.sin(t * 7.3 + s) * 0.6 + Math.sin(t * 12.1 + s * 3) * 0.4);
  return {h: 1 + 0.035 * Math.sin(t * 1.7 + s) - 0.18 * d * Math.abs(gust), lean: slow * 3.5 + gust * 16, w: 1 + 0.03 * Math.sin(t * 1.3 + s * 5) + 0.1 * d * Math.abs(gust), bright: 1 + 0.02 * slow - 0.08 * d * Math.abs(gust)};
}

/* ------------------------------------------------------------------------------------------------ 6. smoke */
export type SmokeOpts = {
  /** units a second it rises at first (a small fire 260, a furnace 520) */ rise?: number;
  /** units a second the air moves sideways (+x); 0 = a still room */ wind?: number;
  /** the width where it leaves the fire, in units */ w0?: number;
  /** puffs a second, and seconds one puff lives */ rate?: number; life?: number;
  seed?: number;
};
export type Puff = {x: number; y: number; r: number; o: number; age: number};
/** Smoke as a list of puffs measured from where it leaves the fire (y is negative: up). Each puff RISES, slows, widens,
 *  goes with the wind and thins out: smooth low down, broken higher up. It never just sways in place. */
export function smokeAt(t: number, o: SmokeOpts = {}): Puff[] {
  const rise = o.rise ?? 320, wind = o.wind ?? 0, w0 = o.w0 ?? 40, rate = num(o.rate ?? 5, 0.1, 60), life = num(o.life ?? 3.2, 0.1, 30), seed = o.seed ?? 1; t = sec(t);
  const out: Puff[] = [], k0 = Math.floor((t - life) * rate), k1 = Math.floor(t * rate);
  for (let k = k0; k <= k1; k++) {
    const born = k / rate, age = t - born; if (age < 0 || age > life) continue;
    const r = (j: number) => hash01(seed * 9.7 + k * 3.1 + j), u = age / life;
    // it leaves fast and slows as it cools: height = rise * life * (1 - e^(-1.6 u)) / 1.6
    const y = -rise * life * (1 - Math.exp(-1.6 * u)) / 1.6;
    const x = wind * age * (0.4 + 0.6 * u) + (r(1) - 0.5) * w0 * (0.5 + 2.2 * u) + Math.sin(age * 1.3 + r(2) * 6.28) * w0 * 0.25 * u;
    out.push({x, y, r: w0 * (0.5 + 0.3 * r(3)) * (1 + 2.4 * Math.sqrt(u)), o: clamp(u / 0.08) * (1 - u) * (1 - u) * (0.55 + 0.3 * r(4)), age});
  }
  return out;
}
