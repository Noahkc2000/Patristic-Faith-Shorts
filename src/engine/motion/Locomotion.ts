/* =====================================================================================================================
   Locomotion — every way a person gets from A to B, with feet that cannot slide. Ultra T13, 2026-12-19. OPT-IN.

   PLAIN WORDS (for the owner): Gait.ts knows what ONE steady walk looks like. This file plans a whole JOURNEY: start from
   standing, walk, climb stairs, go up a slope, cross rough ground, slow down, stop, turn round, back away, carry a load,
   lead someone by the hand, or move as one of a crowd. It works by deciding FIRST where every foot will land (the
   footprints), and only then moving the body over them. A foot that is down stays exactly on its footprint, so it can
   never skate, whatever the speed does and whatever the ground does.

   HOW IT IS BUILT
   1. `planRoute()` lays the footprints along a path (free steps of the style's length; stair treads are fixed spots).
   2. The body's distance over time is a smooth curve through "body over footprint i at time τi" (one step = 1 / cadence).
   3. `routeAt(route, t)` gives everything for one frame: where the body is, where each foot is, bob, sway, lean, arm swing,
      which way the figure faces, and how far through a turn it is.
   4. `locoRig()` turns that frame into props for <LampRig> / <Person> (`life.feet`, `life.robeStride`, `yaw`).
   5. `measureRouteSkate()` proves the feet did not slide (used by the test sheet and tools/qa_locomotion.ts).

   Units: rig units (400 = 1 m), seconds, degrees. x grows along the screen; ground height `h` is + UP.
   Numbers and sources: docs/research/ULTRA_2026-12/13_LOCOMOTION_RESEARCH.md and 13b_LOCOMOTION_BUILD.md.
   ===================================================================================================================== */
import {GAIT_STYLES, rigGait, type GaitName, type GaitStyle, type RigGait} from './Gait';
import {footRoll} from './FootRoll';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* --------------------------------------------------- 1. THE GROUND --------------------------------------------------- */
export type Ground = {
  /** ground height at x (rig units, + = up) */ h: (x: number) => number;
  /** fixed footprints: [x of each tread's middle], a foot must land on every one it passes (stairs) */ pins?: number[];
  /** how the ground changes the walk at x: step length ×, cadence ×, foot lift ×, extra lean (deg, + = into the travel), head down 0..1, step scatter 0..1 */
  feel?: (x: number, dir: 1 | -1) => GroundFeel;
};
export type GroundFeel = {step: number; cadence: number; lift: number; lean: number; headDown: number; scatter: number; kind: 'flat' | 'stairsUp' | 'stairsDown' | 'uphill' | 'downhill' | 'rough'};
const FLAT_FEEL: GroundFeel = {step: 1, cadence: 1, lift: 1, lean: 0, headDown: 0, scatter: 0, kind: 'flat'};
export const flatGround: Ground = {h: () => 0};

/** Stairs from x0, rising toward +x when `rise` > 0 (falling when < 0). tread = depth of one step, riser = its height.
 *  Real stairs: riser 0.17–0.19 m, tread 0.26–0.30 m; old stone steps are lower and deeper (riser ~0.15, tread ~0.35). */
export function stairs(o: {x0: number; n: number; tread?: number; riser?: number; down?: boolean; baseH?: number}): Ground & {x1: number; topH: number; tread: number; riser: number} {
  const tread = o.tread ?? 124, riser = (o.riser ?? 66) * (o.down ? -1 : 1), base = o.baseH ?? 0;
  const x1 = o.x0 + o.n * tread;
  const idx = (x: number) => clamp(Math.floor((x - o.x0) / tread) + 1, 0, o.n);
  const pins = Array.from({length: o.n}, (_, i) => o.x0 + (i + 0.5) * tread);
  return {
    x1, topH: base + o.n * riser, tread, riser: Math.abs(riser),
    h: (x) => base + idx(x) * riser,
    pins,
    feel: (x, dir) => {
      if (x < o.x0 - tread * 0.6 || x > x1 + tread * 0.6) return FLAT_FEEL;
      const up = (riser > 0) === (dir > 0);
      // stair climbing: about 100 steps a minute going up for a fit adult, a little quicker going down; the trunk leans in going up
      return up ? {step: 1, cadence: 0.92, lift: 1.2, lean: 9, headDown: 0.12, scatter: 0, kind: 'stairsUp'}
        : {step: 1, cadence: 0.98, lift: 0.9, lean: -2, headDown: 0.3, scatter: 0, kind: 'stairsDown'};
    },
  };
}
/** A straight slope between x0 and x1 at `deg` degrees (+ = rising toward +x). */
export function slope(o: {x0: number; x1: number; deg: number; baseH?: number}): Ground {
  const m = Math.tan((o.deg * Math.PI) / 180), base = o.baseH ?? 0;
  const h = (x: number) => base + m * (clamp(x, o.x0, o.x1) - o.x0);
  return {
    h,
    feel: (x, dir) => {
      if (x < o.x0 || x > o.x1) return FLAT_FEEL;
      const g = o.deg * dir;                                      // + = uphill for this walker
      const a = Math.abs(g);
      // uphill: shorter, slower steps and a forward lean of about half the slope; downhill: shorter steps, bent knees, the
      // trunk stays near upright (leans back a little), eyes on the ground
      return g > 0 ? {step: 1 - 0.012 * a, cadence: 1 - 0.006 * a, lift: 1 + 0.02 * a, lean: 0.55 * a, headDown: 0.1, scatter: 0, kind: 'uphill'}
        : {step: 1 - 0.016 * a, cadence: 1 - 0.003 * a, lift: 0.9, lean: -0.2 * a, headDown: 0.22, scatter: 0, kind: 'downhill'};
    },
  };
}
/** Rough ground (a stony path, a field): low bumps, uneven step lengths, higher feet, eyes down. `amp` = bump height. */
export function roughGround(o: {seed?: number; amp?: number; every?: number; x0?: number; x1?: number} = {}): Ground {
  const seed = o.seed ?? 1, amp = o.amp ?? 14, every = o.every ?? 170, x0 = o.x0 ?? -1e9, x1 = o.x1 ?? 1e9;
  const n = (x: number) => { const i = Math.floor(x / every), u = x / every - i; return lerp(hash(i + seed * 13.7), hash(i + 1 + seed * 13.7), smooth(u)); };
  const edge = (x: number) => smooth((x - x0) / 120) * smooth((x1 - x) / 120);
  return {
    h: (x) => (n(x) - 0.5) * 2 * amp * edge(x) + (n(x * 2.7 + 9) - 0.5) * amp * 0.5 * edge(x),
    feel: (x) => (x < x0 || x > x1 ? FLAT_FEEL : {step: 0.86, cadence: 0.95, lift: 1.7, lean: 2, headDown: 0.28, scatter: 0.22, kind: 'rough'}),
  };
}
/** Put several grounds one after another: the first whose range covers x wins for the feel; heights add up. */
export function joinGround(...gs: Ground[]): Ground {
  return {
    h: (x) => gs.reduce((s, g) => s + g.h(x), 0),
    pins: gs.flatMap((g) => g.pins ?? []).sort((a, b) => a - b),
    feel: (x, dir) => { for (const g of gs) { const f = g.feel?.(x, dir); if (f && f.kind !== 'flat') return f; } return FLAT_FEEL; },
  };
}

/* --------------------------------------------------- 2. LOADS --------------------------------------------------- */
/** What a load does to a walk. mass = fraction of body weight. Sources in the research file (§11). */
export type Load = {
  kind: 'head' | 'shoulder' | 'yoke' | 'front' | 'oneHand' | 'back' | 'child' | 'beam' | 'staff';
  /** fraction of body weight (a full water jar ≈ 0.2–0.3; a child ≈ 0.2; a beam ≈ 0.5) */ mass?: number;
  /** the loaded side for one-sided loads */ side?: 'l' | 'r';
};
export function withLoad(style: GaitName | MoodName | GaitStyle, load?: Load): MoodGait & {armL: number; armR: number; sideLean: number} {
  const s: MoodGait = typeof style === 'string' ? gaitOf(style) : style;
  if (!load) return {...s, armL: 1, armR: 1, sideLean: 0};
  const m = clamp(load.mass ?? 0.2, 0, 0.8);
  const slow = 1 - 0.55 * m, shortK = 1 - 0.3 * m;                 // heavier = slower and shorter steps, cadence nearly kept
  const base = {...s, speed: s.speed * slow, cadence: s.cadence * (slow / shortK), duty: Math.min(0.74, s.duty + 0.12 * m)};
  const sd = load.side ?? 'r';
  switch (load.kind) {
    // a head load is carried with a level head: almost no bob, an upright trunk, both arms free (one may steady the jar)
    // (measured: women carrying head loads chose about 0.85 m/s against 1.3 unloaded, and did not lean)
    case 'head': return {...base, speed: s.speed * 0.68, cadence: s.cadence * 0.9, bob: s.bob * 0.45, lean: 0.5, arm: s.arm * 0.7, headDown: 0, armL: 1, armR: 1, sideLean: 0};
    // one shoulder (a beam, a sack, a lamb): that arm holds the load, the trunk leans a little away from it
    case 'shoulder': case 'beam': return {...base, lean: s.lean + 10 * m, crouch: s.crouch + 16 * m, arm: s.arm * 0.6, bob: s.bob * 0.7, headDown: Math.max(s.headDown, 0.3 * m), armL: sd === 'l' ? 0 : 1, armR: sd === 'r' ? 0 : 1, sideLean: (sd === 'l' ? 1 : -1) * 6 * m};
    case 'yoke': return {...base, lean: s.lean + 4 * m, bob: s.bob * 0.55, arm: 0, armL: 0, armR: 0, sideLean: 0};
    // in both arms in front: the trunk leans BACK to balance, no arm swing
    case 'front': case 'child': return {...base, lean: s.lean - 9 * m, arm: 0, bob: s.bob * 0.8, armL: 0, armR: 0, sideLean: 0};
    // a bucket in one hand: lean away from the load, the loaded arm hangs still, the free arm swings wider
    case 'oneHand': return {...base, arm: s.arm, armL: sd === 'l' ? 0.15 : 1.25, armR: sd === 'r' ? 0.15 : 1.25, sideLean: (sd === 'l' ? 1 : -1) * 14 * m};
    case 'back': return {...base, lean: s.lean + 22 * m, crouch: s.crouch + 10 * m, arm: s.arm * 0.7, headDown: Math.max(s.headDown, 0.2), armL: 1, armR: 1, sideLean: 0};
    // a walking staff: the staff hand moves with the OPPOSITE foot and does not swing free
    case 'staff': return {...s, armL: sd === 'l' ? 0 : 1, armR: sd === 'r' ? 0 : 1, sideLean: 0};
  }
}

/* --------------------------------------------------- 2b. MOODS AND AGES --------------------------------------------------- */
/** A walk style with two extra posture cues the plain table has no room for. */
export type MoodGait = GaitStyle & {/** side-to-side rock ×; sad walks rock MORE (Michalak 2009) */ sway?: number};
/** Walks by MOOD and AGE, at the ACTED size a cartoon needs (real induced mood only changes speed by about 7 %; viewers read
 *  speed first, then head and trunk, then arm swing — research file §3). `headDown` below 0 = head UP; `lean` below 0 = chest
 *  lifted / body drawn back. Use any of these as a leg's `style`. Holy figures: add `holy: true` on the leg. */
export const MOOD_GAITS = {
  joyful:   {speed: 1.55, cadence: 120, duty: 0.58, lift: 1.35, arm: 1.6, lean: -2, crouch: 0, headDown: -0.14, bob: 1.5, limp: 0, sway: 0.8},
  proud:    {speed: 1.35, cadence: 104, duty: 0.6, lift: 1.1, arm: 0.9, lean: -3, crouch: 0, headDown: -0.18, bob: 0.75, limp: 0, sway: 0.7},
  angry:    {speed: 1.65, cadence: 124, duty: 0.6, lift: 0.9, arm: 1.5, lean: 6, crouch: 4, headDown: 0.14, bob: 1.25, limp: 0, sway: 0.9},
  fearful:  {speed: 1.0, cadence: 128, duty: 0.64, lift: 0.7, arm: 0.22, lean: -4, crouch: 8, headDown: 0.04, bob: 0.6, limp: 0, sway: 0.8},
  sad:      {speed: 0.78, cadence: 90, duty: 0.67, lift: 0.5, arm: 0.3, lean: 7, crouch: 5, headDown: 0.42, bob: 0.5, limp: 0, sway: 1.7},
  humble:   {speed: 0.9, cadence: 96, duty: 0.64, lift: 0.7, arm: 0.3, lean: 4, crouch: 0, headDown: 0.3, bob: 0.7, limp: 0, sway: 1},
  hurried:  {speed: 1.9, cadence: 132, duty: 0.57, lift: 1.1, arm: 1.5, lean: 7, crouch: 2, headDown: 0.02, bob: 1.1, limp: 0, sway: 0.9},
  // A PROCESSION, A BURIAL, MOURNERS BEHIND A BIER: there is no mood for it here, on purpose. Use the plain style `procession`
  // (src/engine/motion/Gait.ts: 84 steps a minute, upright, the arms still; measured on this figure 2026-12-24: a step every
  // 21 frames, 0.51 m a second, the walk audit clean). Under about half a metre a second people stop swinging the arms against
  // the legs (gait review, J. Human Kinetics 76, 2021), and that is where `procession` walks. A slower mood, `solemn` (66 steps
  // a minute, 0.32 m a second), stood in this table for a few hours on 2026-12-24 and was taken out: once it was seen in the
  // picture the walk audit called it SLOW-MO and GLIDE, and under a long robe it read as a figure sliding. A bowed mourner
  // walks `grief` or `sad`. A bearer adds `load: {kind: 'beam', mass: 0.3, side}` (0.43 m a second; one SLOW-MO note is right there).
  // children take about 3 steps to an adult's 2; their step is already adult-sized for THEIR leg (0.8 x leg), so the numbers
  // here are "adult equivalents" for a rig that is drawn smaller with `age`
  child4:   {speed: 1.75, cadence: 150, duty: 0.6, lift: 1.3, arm: 1.4, lean: 1, crouch: 0, headDown: -0.05, bob: 1.4, limp: 0, sway: 1.3},
  child8:   {speed: 1.6, cadence: 133, duty: 0.6, lift: 1.15, arm: 1.15, lean: 1, crouch: 0, headDown: 0, bob: 1.2, limp: 0, sway: 1.1},
  // 80+: the rhythm stays (about 105 a minute), the step shortens, feet stay down longer
  aged:     {speed: 0.95, cadence: 105, duty: 0.68, lift: 0.5, arm: 0.45, lean: 6, crouch: 6, headDown: 0.14, bob: 0.55, limp: 0, sway: 1.3},
  withCane: {speed: 0.7, cadence: 90, duty: 0.7, lift: 0.45, arm: 0.4, lean: 8, crouch: 6, headDown: 0.16, bob: 0.55, limp: 0.25, sway: 1.3},
} satisfies Record<string, MoodGait>;
export type MoodName = keyof typeof MOOD_GAITS;
/** any style by name: the plain walks of Gait.ts and the moods and ages above */
export const gaitOf = (name: GaitName | MoodName): MoodGait => (name in MOOD_GAITS ? MOOD_GAITS[name as MoodName] : GAIT_STYLES[name as GaitName]);

/* --------------------------------------------------- 3. THE PLAN --------------------------------------------------- */
export type RouteLeg = {
  /** where this leg ends (world x, rig units) */ to: number;
  style?: GaitName | MoodName | GaitStyle;
  /** walk BACKWARDS over this leg: the figure keeps facing where it came from */ backward?: boolean;
  load?: Load;
  /** stand still this long at the end of the leg (seconds). A change of direction always stops for the turn. */ pause?: number;
  /** how to turn when the next leg goes the other way: through the camera side ('front', default) or away ('back') */ turnVia?: 'front' | 'back';
  /** speed × for this leg (0.5 = half speed, same step length) */ speedK?: number;
  /** longest step allowed (rig units). 150 suits a front-on robe; 186 = a full real step, good in profile */ maxStep?: number;
  /** seconds for the turn on the spot BEFORE this leg (default TURN_TIME 1.7; hurried 1.2, old 2.6) */ turnTime?: number;
  /** a holy figure: posture stays upright, only speed and arm swing change with the mood */ holy?: boolean;
};
type Print = {x: number; h: number; foot: 0 | 1; dLand: number; dLift: number; pitch: number};
type Run = {
  t0: number; tEnd: number; x0: number; dir: 1 | -1; facing: 1 | -1; D: number;
  prints: Print[]; byFoot: [Print[], Print[]];
  /** body-over-footprint knots: distance and time */ X: number[]; tau: number[]; m: number[];
  gait: RigGait; styleAt: (d: number) => StepStyle; steps: StepStyle[]; backward: boolean; load?: Load;
  apa: number;
};
type StepStyle = {L: number; sps: number; duty: number; liftH: number; arm: number; armL: number; armR: number; lean: number; sideLean: number; bob: number; headDown: number; run: boolean; feel: GroundFeel; sway: number};
type Turn = {t0: number; t1: number; x: number; from: 1 | -1; to: 1 | -1; via: 'front' | 'back'};
export type Route = {t0: number; tEnd: number; runs: Run[]; turns: Turn[]; ground: Ground; x0: number; facing0: 1 | -1; legU: number};

/** monotone cubic (Fritsch–Carlson) tangents: the body's distance never goes backwards between knots */
function monotoneTangents(x: number[], y: number[]): number[] {
  const n = x.length, d: number[] = [], m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / Math.max(1e-6, x[i + 1] - x[i]));
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);   // harmonic mean
  m[0] = 0; m[n - 1] = 0;                                                                                          // start and stop at rest
  return m;
}
function hermite(x: number[], y: number[], m: number[], t: number): {v: number; dv: number} {
  const n = x.length;
  if (t <= x[0]) return {v: y[0], dv: 0};
  if (t >= x[n - 1]) return {v: y[n - 1], dv: 0};
  let i = 0;
  while (i < n - 2 && t >= x[i + 1]) i++;
  const h = x[i + 1] - x[i], u = (t - x[i]) / h, u2 = u * u, u3 = u2 * u;
  const v = (2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * y[i + 1] + (u3 - u2) * h * m[i + 1];
  const dv = ((6 * u2 - 6 * u) * y[i] + (3 * u2 - 4 * u + 1) * h * m[i] + (-6 * u2 + 6 * u) * y[i + 1] + (3 * u2 - 2 * u) * h * m[i + 1]) / h;
  return {v, dv};
}

/** time of the turn on the spot between two legs. Measured (Khobkhun 2021): a 180° turn on the spot is 3–4 small steps and
 *  1.7–3.1 s for young adults; the head runs 17–22° ahead of the chest. Pass `turnTime` on a leg for a hurried (1.2) or old (2.6) turn. */
export const TURN_TIME = 1.7;
/** the weight shift before the first step (anticipatory postural adjustment): the body moves over the standing foot first */
export const APA_TIME = 0.37;

/** Plan a journey. `x0` = where the figure stands at `t0`, `facing0` = the way it faces before it moves (default: toward the
 *  first leg). Each leg is one stretch in one direction; a leg that goes the other way makes the figure stop, turn on the spot
 *  and set off again (or back away, with `backward`). */
export function planRoute(o: {t0: number; x0: number; legs: RouteLeg[]; ground?: Ground; facing0?: 1 | -1; legU?: number; seed?: number; firstFoot?: 0 | 1}): Route {
  const ground = o.ground ?? flatGround, legU = o.legU ?? 236, seed = o.seed ?? 1;
  const runs: Run[] = [], turns: Turn[] = [];
  let t = o.t0, x = o.x0;
  let facing: 1 | -1 = o.facing0 ?? ((o.legs[0]?.to ?? o.x0 + 1) >= o.x0 ? (o.legs[0]?.backward ? -1 : 1) : (o.legs[0]?.backward ? 1 : -1));
  let foot: 0 | 1 = o.firstFoot ?? 1;
  o.legs.forEach((leg, li) => {
    const D = Math.abs(leg.to - x);
    if (D < 1) { t += leg.pause ?? 0; return; }
    const dir = (leg.to >= x ? 1 : -1) as 1 | -1;
    const want = (leg.backward ? -dir : dir) as 1 | -1;
    if (want !== facing) {                                           // turn on the spot first
      const tt = leg.turnTime ?? TURN_TIME;
      turns.push({t0: t, t1: t + tt, x, from: facing, to: want, via: o.legs[li - 1]?.turnVia ?? leg.turnVia ?? 'front'});
      t += tt; facing = want;
    }
    const ls0 = withLoad(leg.style ?? 'normal', leg.load);
    const ls = leg.holy ? {...ls0, lean: clamp(ls0.lean, 0, 3), crouch: 0, headDown: clamp(ls0.headDown, 0, 0.1), bob: Math.min(ls0.bob, 0.8), sway: 1} : ls0;
    // backward walking: about two thirds of the forward speed, shorter steps, a careful rhythm, almost no arm swing
    // (Laufer 2005: young adults back up at 70–75 % of their forward speed with a clearly shorter step; toes land first)
    const st: GaitStyle = leg.backward ? {...ls, speed: ls.speed * 0.72, cadence: ls.cadence * 0.95, arm: ls.arm * 0.35, lean: -Math.abs(ls.lean) * 0.5 - 1, duty: Math.min(0.7, ls.duty + 0.04)} : ls;
    const gait = rigGait(st, {legU, match: 'look', maxStep: (leg.maxStep ?? 150) * (leg.backward ? 0.76 : 1)});
    const X0 = x;
    const feelAt = (d: number) => ground.feel?.(X0 + dir * d, dir) ?? FLAT_FEEL;
    // ---- footprints: fixed spots (stair treads) first, free steps in between ----
    const pins = (ground.pins ?? []).map((p) => (p - X0) * dir).filter((d) => d > 8 && d < D - 8).sort((a, b) => a - b);
    const marks = [0, ...pins, D];
    const Xs: number[] = [0];
    for (let k = 0; k < marks.length - 1; k++) {
      const a = marks[k], b = marks[k + 1], gap = b - a;
      const f = feelAt((a + b) / 2);
      const L = gait.stepLen * f.step;
      const fixedBoth = k > 0 && k < marks.length - 2;               // between two treads: exactly one step
      // free stretches: each step takes its length from the ground UNDER IT (shorter on a hill, uneven on rough ground,
      // seeded), then the whole stretch is rescaled a little so the last step lands exactly on the mark
      const w: number[] = [];
      if (fixedBoth && gap < L * 1.5) w.push(1);
      else {
        let run = 0;
        for (let i = 0; i < 600 && run < gap - 1e-6; i++) {
          const fz = feelAt(a + run + gait.stepLen * 0.5);
          const Li = gait.stepLen * fz.step * (1 + (fz.scatter ? (hash(seed * 7.3 + li * 31 + k * 17 + i) - 0.5) * 2 * fz.scatter : 0));
          w.push(Li); run += Li;
        }
        if (w.length > 1 && run - gap > w[w.length - 1] * 0.5) w.pop();
      }
      const n = w.length;
      if (k === 0 && n >= 3) { w[0] *= 0.72; w[1] *= 0.92; }           // the first steps of a walk are shorter
      if (k === marks.length - 2 && n >= 3) w[n - 1] *= 0.8;          // and so is the last one before stopping
      const sum = w.reduce((s, v) => s + v, 0);
      let acc = a;
      for (let i = 0; i < n; i++) { acc += (w[i] / sum) * gap; Xs.push(i === n - 1 ? b : acc); }
    }
    // ---- one style per step ----
    const N = Xs.length - 1;                                          // Xs[1..N]; Xs[N] = D
    const steps: StepStyle[] = [];
    for (let i = 1; i <= N; i++) {
      const f = feelAt((Xs[i] + Xs[i - 1]) / 2);
      steps.push({L: Xs[i] - Xs[i - 1], sps: gait.sps * f.cadence * (leg.speedK ?? 1), duty: gait.duty, liftH: gait.liftH * f.lift, arm: gait.arm, armL: ls.armL, armR: ls.armR,
        lean: gait.lean + f.lean, sideLean: ls.sideLean, bob: gait.bob, headDown: gait.headDown < 0 && !f.headDown ? gait.headDown : Math.max(gait.headDown, f.headDown), run: gait.run, feel: f, sway: (ls as MoodGait).sway ?? 1});
    }
    // ---- footprints with their landing and lift-off distances (the body is over footprint i at distance Xs[i]) ----
    const prints: Print[] = [];
    const hAt = (d: number) => ground.h(X0 + dir * d);
    const other = (f: 0 | 1) => (f === 0 ? 1 : 0) as 0 | 1;
    // the two starting prints (feet side by side at 0): the first swing foot lifts at once
    prints.push({x: 0, h: hAt(0), foot, dLand: -1e9, dLift: 0, pitch: 0});
    prints.push({x: 0, h: hAt(0), foot: other(foot), dLand: -1e9, dLift: steps[0].duty * steps[0].L, pitch: 0});
    let f: 0 | 1 = foot;
    for (let i = 1; i <= N; i++) {
      const L = steps[i - 1].L, Ln = i < N ? steps[i].L : 0, duty = steps[i - 1].duty, dutyN = i < N ? steps[i].duty : duty;
      const sl = (hAt(Xs[i] + 6) - hAt(Xs[i] - 6)) / 12;
      prints.push({x: Xs[i], h: hAt(Xs[i]), foot: f, dLand: Xs[i] - duty * L, dLift: i < N ? Xs[i] + dutyN * Ln : 1e9, pitch: Math.abs(sl) < 1.2 ? (Math.atan(sl) * 180) / Math.PI : 0});
      f = other(f);
    }
    // the closing step: the back foot comes up beside the front one as the body stops
    prints.push({x: D, h: hAt(D), foot: f, dLand: D - 1e-3, dLift: 1e9, pitch: 0});
    foot = other(f);                                                 // the next run starts with the foot that closed last... the other one
    const byFoot: [Print[], Print[]] = [prints.filter((p) => p.foot === 0), prints.filter((p) => p.foot === 1)];
    // ---- time: one step per 1/cadence, the first and last a little longer; a smooth curve through the knots ----
    const apa = steps[0].run ? 0.12 : APA_TIME * (110 / Math.max(60, st.cadence));
    const tau: number[] = [t + apa];
    for (let i = 1; i <= N; i++) tau.push(tau[i - 1] + (1 / steps[i - 1].sps) * (i === 1 ? 1.22 : 1) * (i === N && N > 1 ? 1.12 : 1));
    // the body reaches D a little after it is over the last footprint (the closing step settles)
    const X = Xs.slice();
    if (N >= 1) { X[N] = D - Math.min(steps[N - 1].L * 0.18, 20); X.push(D); tau.push(tau[N] + 0.36 / Math.max(0.6, steps[N - 1].sps / 1.8)); }
    const m = monotoneTangents(tau, X);
    const styleAt = (d: number) => { let i = 0; while (i < N - 1 && d > Xs[i + 1]) i++; return steps[i]; };
    runs.push({t0: t, tEnd: tau[tau.length - 1], x0: X0, dir, facing, D, prints, byFoot, X, tau, m, gait, styleAt, steps, backward: !!leg.backward, load: leg.load, apa});
    t = tau[tau.length - 1] + (leg.pause ?? 0);
    x = leg.to;
  });
  return {t0: o.t0, tEnd: t, runs, turns, ground, x0: o.x0, facing0: runs[0]?.facing ?? facing, legU};
}

/* --------------------------------------------------- 4. ONE FRAME --------------------------------------------------- */
export type LocoFoot = {
  /** foot ahead of the body along the way the figure FACES (rig units) */ fwd: number;
  /** foot above the ground under the body (rig units, + = up; negative on a lower stair) */ lift: number;
  /** degrees, the rig's own sign: − = toes up (heel strike), + = heel up (push-off) */ pitch: number;
  planted: boolean;
  /** stage 2 (2026-12-25), read only by the jointed bare leg: a smooth roll of the shoe (degrees, same sign as `pitch`, no jump at
   *  lift-off or landing) and how much the knee gives (rig units). See FootRoll.ts */
  tilt?: number; give?: number;
  /** world x of the foot and the ground height there */ world: number; groundH: number;
};
export type LocoFrame = {
  /** body position: world x and the ground height under it (+ up) */ x: number; h: number;
  /** distance along the current run, speed (rig units/s), 0..1 how much walking is happening */ d: number; v: number; k: number;
  /** travel direction and the way the figure faces (they differ when backing away) */ dir: 1 | -1; facing: 1 | -1;
  /** body angle for <LampRig yaw>: `sideYaw` × facing while walking; sweeps through 0 (front) or 180 (back) in a turn */
  yaw: number; headYaw: number; turning: number;
  l: LocoFoot; r: LocoFoot;
  /** hips down (+), sideways toward the standing foot (+ = the figure's left, screen-left when it faces the camera) */
  hipBob: number; hipSway: number;
  /** forward lean (deg, + = toward the way it faces), lean to its own side (deg), head down 0..1 */
  lean: number; sideLean: number; headPitch: number;
  /** hand travel along the facing axis (rig units, + = ahead) */ armL: number; armR: number;
  phase: 'stand' | 'shift' | 'walk' | 'turn';
  /** what is under the feet right now */ kind: GroundFeel['kind']; step: number; backward: boolean; run: boolean;
};

const standFoot = (x: number, h: number): LocoFoot => ({fwd: 0, lift: 0, pitch: 0, planted: true, world: x, groundH: h});

function footAt(run: Run, f: 0 | 1, d: number, bodyX: number, bodyH: number, kWalk: number): LocoFoot {
  const P = run.byFoot[f];
  let j = 0;
  while (j < P.length - 1 && d >= P[j + 1].dLand) j++;
  const p = P[j], wx = (q: Print) => run.x0 + run.dir * q.x;
  const rel = (worldX: number) => (worldX - bodyX) * run.facing;
  if (d <= p.dLift || j === P.length - 1) {
    // planted: heel strike → flat → heel rise before lift-off
    const span = Math.max(1, p.dLift - p.dLand), q = clamp((d - p.dLand) / span);
    const st = run.styleAt(Math.max(0, Math.min(run.D, p.x)));
    const strike = p.dLand < -1e8 || p.dLift > 1e8 && q > 0.5 ? 0 : -12 * (1 - clamp(q / 0.14));
    const rise = p.dLift > 1e8 ? 0 : 20 * clamp((q - 0.78) / 0.22);
    const walkPitch = (run.backward ? -(strike + rise) * 0.5 : strike + rise) * (st.run ? 1.4 : 1) * kWalk;
    // the smooth roll: the first print of a journey starts flat (half-way through its stand), the last one stays flat
    const len = 2 * st.duty * st.L, q2 = p.dLand < -1e8 ? 0.5 + 0.5 * clamp(p.dLift > 1 ? d / p.dLift : 0) : p.dLift > 1e8 ? Math.min(0.5, (d - p.dLand) / Math.max(1, len)) : q;
    const roll = footRoll(q2, false), slopeP = p.pitch ? p.pitch * run.dir * run.facing : 0;
    return {tilt: roll.tilt * (run.backward ? -0.5 : 1) * kWalk + slopeP, give: roll.give * kWalk, fwd: rel(wx(p)), lift: p.h - bodyH, pitch: walkPitch + p.pitch * run.dir * run.facing * 0 + (p.pitch ? p.pitch * run.dir * run.facing : 0), planted: true, world: wx(p), groundH: p.h};
  }
  const n = P[j + 1];
  const q = clamp((d - p.dLift) / Math.max(1e-3, n.dLand - p.dLift));
  const st = run.styleAt(clamp((p.x + n.x) / 2, 0, run.D));
  const up = n.h - p.h;
  // climbing: the foot rises first, then travels; stepping down: it travels first, then lowers
  const ex = up > 8 ? smooth((q - 0.12) / 0.88) : up < -8 ? smooth(q / 0.85) : 0.5 - 0.5 * Math.cos(Math.PI * q);
  const eh = up > 8 ? smooth(q / 0.62) : up < -8 ? smooth((q - 0.4) / 0.6) : ex;
  const arc = Math.sin(Math.PI * q) * st.liftH * (0.35 + 0.65 * kWalk) * (Math.abs(n.x - p.x) < 4 ? 0.6 : 1) + (Math.abs(up) > 8 ? Math.sin(Math.PI * q) * 10 : 0);
  const world = run.x0 + run.dir * lerp(p.x, n.x, ex), gh = lerp(p.h, n.h, eh);
  const roll = footRoll(q, true), rollT = up > 8 && roll.tilt > 0 ? 32 * (1 - smooth(q / 0.4)) : up > 8 ? 0 : roll.tilt;       // up a stair the foot is level before it is put down
  return {tilt: rollT * (run.backward ? -0.5 : 1) * kWalk + lerp(p.pitch, n.pitch, smooth(q)) * run.dir * run.facing, give: roll.give * kWalk, fwd: rel(world), lift: gh + arc - bodyH, pitch: (run.backward ? -8 : 10) * Math.sin(Math.PI * q) * kWalk * (up > 8 ? 0.3 : 1), planted: false, world, groundH: gh};
}

function runFrame(route: Route, run: Run, t: number, sideYaw: number): LocoFrame {
  const {v: d0, dv} = hermite(run.tau, run.X, run.m, t);
  const d = clamp(d0, 0, run.D);
  const st = run.styleAt(d);
  const vRef = Math.max(1, st.L * st.sps);
  const k = clamp(dv / vRef, 0, 1.4);
  const bodyX = run.x0 + run.dir * d;
  // the body's height follows the footprints it passes over (a smooth rise per stair, the bumps of rough ground averaged)
  const Xs = run.prints.slice(1).map((p) => p.x), Hs = run.prints.slice(1).map((p) => p.h);
  let i = 0;
  while (i < Xs.length - 2 && d > Xs[i + 1]) i++;
  const seg = Math.max(1e-3, Xs[i + 1] - Xs[i]), u = clamp((d - Xs[i]) / seg);
  const bodyH = seg < 2 ? Hs[i + 1] : lerp(Hs[i], Hs[i + 1], smooth(u));
  const kW = clamp(k * 1.6);
  const L = footAt(run, 0, d, bodyX, bodyH, kW), R = footAt(run, 1, d, bodyX, bodyH, kW);
  // bob: highest over the standing foot (u = 0), lowest when both feet are down (u = 0.5). A run is the other way round.
  const bobPP = (st.run ? 0.08 : 0.05) / 1.75 * 740 * st.bob;
  const hipBob = (st.run ? 1 : -1) * (bobPP / 2) * Math.cos(TAU * u) * clamp(k) + (st.feel.kind === 'stairsDown' ? 5 * Math.sin(Math.PI * u) * clamp(k) : 0);
  // sway toward the standing foot (the planted one nearest the body)
  const standing = L.planted && (!R.planted || Math.abs(L.fwd) <= Math.abs(R.fwd)) ? -1 : 1;
  // how far over that foot the body is: all the way when it is right above the footprint (u = 0 or 1), nothing when it is
  // midway between two footprints, which is exactly where the standing foot changes. (2026-12-19: this used to be largest
  // at the change, so every step had a one-frame sideways jump of 2 degrees.) Between a left and a right print it is one
  // smooth wave; anywhere else (feet together, a turn) it falls back to the same shape without the sign.
  const pa = run.prints[i + 1], pb = run.prints[i + 2];
  const over = pa && pb && pa.foot !== pb.foot ? (pa.foot === 0 ? -1 : 1) * Math.cos(Math.PI * u) : standing * Math.abs(Math.cos(Math.PI * u));
  const swayPP = (0.05 / 1.75) * 740 * (st.run ? 0.4 : 1) * st.sway;
  const sinceStart = t - run.t0;
  const shift = sinceStart < run.apa ? Math.sin(Math.PI * clamp(sinceStart / run.apa)) : 0;            // weight onto the standing foot before the first step
  const firstSwing = run.prints[0].foot;
  const hipSway = over * (swayPP / 2) * clamp(k) * (st.run ? 0.4 : 1) + (firstSwing === 0 ? 1 : -1) * 9 * shift;
  // arm swing: each arm goes forward with the OPPOSITE foot; it dies away by itself when the feet come together
  const span = Math.max(30, 2 * st.duty * st.L);
  const sw = clamp((R.fwd - L.fwd) / span, -1, 1);
  const armAmp = (st.run ? 78 : 43) * st.arm;
  return {
    x: bodyX, h: bodyH, d, v: dv, k: clamp(k), dir: run.dir, facing: run.facing,
    yaw: run.facing * sideYaw, headYaw: run.facing * sideYaw, turning: 0,
    l: L, r: R, hipBob, hipSway,
    lean: st.lean * clamp(k) + (sinceStart < run.apa ? -1.5 * shift : 0),
    // the trunk rocks a little toward the standing foot (more in a sad or weary walk); a one-sided load adds a steady lean
    sideLean: st.sideLean * clamp(0.4 + k) + over * 1.1 * st.sway * clamp(k) * (st.run ? 0.3 : 1), headPitch: st.headDown * clamp(0.35 + k),
    armL: armAmp * sw * st.armL, armR: -armAmp * sw * st.armR,
    phase: sinceStart < run.apa && d < 1 ? 'shift' : d > 0.5 && d < run.D - 0.5 ? 'walk' : 'stand',
    kind: st.feel.kind, step: i, backward: run.backward, run: st.run,
  };
}

/** Everything about the walker at time t. `sideYaw` = the body angle while walking across the screen (90 = true profile,
 *  about 60–70 = the three-quarter view that shows more of the face; 0 keeps the old front-on body). */
export function routeAt(route: Route, t: number, o: {sideYaw?: number} = {}): LocoFrame {
  const sideYaw = o.sideYaw ?? 68;
  const g = route.ground;
  // a turn on the spot: four small steps while the eyes, the head and then the body come round
  for (const tn of route.turns) {
    if (t >= tn.t0 && t < tn.t1) {
      const u = (t - tn.t0) / (tn.t1 - tn.t0), h = g.h(tn.x);
      const a0 = tn.from * sideYaw, a1 = tn.to * sideYaw;
      const sweep = (uu: number) => (tn.via === 'back' ? (tn.from > 0 ? lerp(a0, a1 + 360, uu) : lerp(a0, a1 - 360, uu)) : lerp(a0, a1, uu));
      const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
      // eyes and head go first; the chest follows about 20 degrees behind; the feet come last, in three or four small steps
      const body = wrap(sweep(smooth((u - 0.1) / 0.9))), head = wrap(sweep(smooth(u / 0.9)));
      const hop = (a: number, w: number) => Math.sin(Math.PI * clamp((u - a) / w));
      const first = hop(0.22, 0.2) + hop(0.62, 0.2), second = hop(0.42, 0.2) + hop(0.8, 0.18);
      const lead = tn.to > 0 ? 1 : 0;                              // the foot on the side it turns toward steps first
      const mk = (lift: number, side: number): LocoFoot => ({fwd: 0, lift: lift * 8, pitch: 0, planted: lift < 0.02, world: tn.x + side * 0.001, groundH: h});
      const stepA = first, stepB = second;
      return {x: tn.x, h, d: 0, v: 0, k: 0, dir: tn.to, facing: u < 0.5 ? tn.from : tn.to, yaw: body, headYaw: head, turning: Math.sin(Math.PI * u),
        l: mk(lead === 0 ? stepA : stepB, -1), r: mk(lead === 1 ? stepA : stepB, 1), hipBob: 2.5 * (first + second) * 0.5, hipSway: 0, lean: 0, sideLean: 0, headPitch: 0,
        armL: 0, armR: 0, phase: 'turn', kind: 'flat', step: 0, backward: false, run: false};
    }
  }
  let cur: Run | null = null;
  for (const r of route.runs) { if (t >= r.t0) cur = r; }
  if (!cur) {
    const h = g.h(route.x0);
    return {x: route.x0, h, d: 0, v: 0, k: 0, dir: route.facing0, facing: route.facing0, yaw: route.facing0 * sideYaw, headYaw: route.facing0 * sideYaw, turning: 0,
      l: standFoot(route.x0, h), r: standFoot(route.x0, h), hipBob: 0, hipSway: 0, lean: 0, sideLean: 0, headPitch: 0, armL: 0, armR: 0, phase: 'stand', kind: 'flat', step: 0, backward: false, run: false};
  }
  return runFrame(route, cur, Math.min(t, cur.tEnd), sideYaw);
}

/* --------------------------------------------------- 5. TO THE RIG --------------------------------------------------- */
/** Props for <LampRig> / <Person> from a frame. `scale` = the figure's scale, `groundY` = screen y of ground height 0,
 *  `originX` = screen x of world x 0. Spread the result: `<LampRig {...locoRig(f, {...})} look=… t={t} />`.
 *  `front: true` keeps the old front-on body (turn instead of yaw) for videos that have not adopted turned views. */
/** WHERE A ROUTE LIES IN THE PICTURE (top-tier people, 2026-12-24). `x` = the route's own x (rig units, 400 = 1 m), `up` =
 *  a height above the floor there (rig units). It answers with the pixel of that point and the figure scale at that spot. */
export type RoutePlace = (x: number, up?: number) => {x: number; y: number; scale: number};

/** A straight route in a picture that has NO 3D camera: it runs from the floor mark `a` (route x = 0) to the floor mark `b`
 *  (route x = `len`); each mark is the pixel of the spot and the figure scale there. The perspective is kept: the figure
 *  shrinks as 1 / distance, so equal steps cover less of the picture the farther away they are. In a 3D set use
 *  `routePlace3` (src/engine/motion/WalkPlace3.ts), which asks the shot's own camera. */
export function placeLine2(a: {x: number; y: number; scale: number}, b: {x: number; y: number; scale: number}, len: number): RoutePlace {
  return (x, up = 0) => {
    const u = x / len, wa = (1 - u) / a.scale, wb = u / b.scale, w = Math.max(1e-9, wa + wb), sc = 1 / w;
    return {x: (wa * a.x + wb * b.x) / w, y: (wa * a.y + wb * b.y) / w - up * sc, scale: sc};
  };
}

/** The planned walk as props for <LampRig>. Two ways to say where the walker is:
 *  ACROSS THE PICTURE (as always): `scale`, `groundY`, `originX`. The route's x runs along the picture's x.
 *  IN DEPTH (opt-in, 2026-12-24): `place`, the route seen in the picture. The body stands at `place(f.x)` and each foot at
 *  `place` of ITS OWN spot on the route, so a planted foot stays on its floor point while the body comes toward the lens
 *  and grows (or goes away and shrinks, or crosses a 3D floor at any angle). The nearer foot is drawn lower, the farther
 *  one higher; the arms swing toward and away from the camera; the head turns only as far as the walk goes sideways.
 *  With `place` the three numbers above are not read. Draw a walker who goes AWAY with `back` on the rig.
 *  TURNED VIEWS (opt-in, stage 7, 2026-12-26; for <LampRig> only): `turned: true` gives the walker the SOLID turned body
 *  at the angle of his own way of travel, as the props `turned` and `turnedHead`. Across the picture that is the route's
 *  own angle (`routeAt(route, t, {sideYaw: 90})` = a true side view). With `place` it is the way ahead as the picture
 *  sees it: 0 = he comes at the lens, 90 = he crosses to the right, 180 = he goes away (then do NOT also write `back`).
 *  Not built: a turn-round on a `place` route (the angle would jump by half a circle; turn him on a route across). */
export function locoRig(f: LocoFrame, o: {scale?: number; groundY?: number; originX?: number; front?: boolean; arm?: number; robeStride?: boolean; place?: RoutePlace; /** with `place`: the x of the picture's middle (default 540) */ centerX?: number; /** opt-in: the solid turned body at the angle of travel (see above) */ turned?: boolean}) {
  const s = o.scale ?? 1, armK = o.arm ?? 1;
  // A person does not lean like a plank: only the first few degrees tip the whole body from the ankles. The rest of a
  // forward lean is carried by the upper back and neck, which this rig shows as the head moving forward and down.
  const a = Math.abs(f.lean), bodyLean = Math.sign(f.lean) * (Math.min(a, 3) + Math.max(0, a - 3) * 0.4), extra = f.lean - bodyLean;
  if (o.place) {
    const P = o.place, b = P(f.x), sb = Math.max(1e-6, b.scale);
    // `lat` = how much of the way ahead runs SIDEWAYS on the floor as the camera sees it (1 = straight across, 0 = straight
    // at the lens or away from it). The figure's scale falls as 1 / distance, so a pixel offset from the picture's middle
    // divided by the scale is a sideways distance on the floor. (The picture's own direction would be wrong here: a man
    // one metre beside the lens axis who walks straight at the camera drifts outward in the picture, and his head must not
    // turn for that. First look, 2026-12-24: it turned by a third.)
    const cx = o.centerX ?? 540, ah = P(f.x + f.facing * 40);
    const lat = Math.max(-1, Math.min(1, ((ah.x - cx) / Math.max(1e-6, ah.scale) - (b.x - cx) / sb) / 40));
    const turn = 0.55 * lat * (f.phase === 'turn' ? Math.cos(Math.PI * f.turning / 2) : 1);
    // stage 7: the body's own angle to the lens, from the way ahead (it goes away when the figure gets smaller ahead)
    const ang = o.turned ? Math.atan2(lat, (ah.scale < b.scale ? -1 : 1) * Math.sqrt(Math.max(0, 1 - lat * lat))) * 180 / Math.PI : 0;
    // the rig stands each foot 52 units to its side of the body (less when the head is turned), at the BODY'S size. A foot
    // planted farther off or nearer is seen at its own size: without the last term it crept sideways as the body came on
    // (0.13 px a frame on the first page).
    const half = 52 * (1 - 0.45 * Math.min(1, Math.abs(turn)));
    const foot = (q: LocoFoot, side: -1 | 1) => { const g = P(q.world); return {fwd: (g.x - b.x) / sb + side * half * (g.scale / sb - 1), dy: (g.y - b.y) / sb, lift: q.lift, pitch: q.pitch * lat, planted: q.planted && f.phase !== 'turn', tilt: (q.tilt ?? 0) * Math.abs(lat), give: q.give}; };
    // a free hand hangs about 218 units above the floor: its swing is the picture's own image of a point moved along the
    // route at that height, plus the small rise of a pendulum at both ends
    const hb = P(f.x, 218);
    // A hand that swings toward the lens or away from it: in this flat rig a hand that rises, or that comes in toward the
    // body, can only push its elbow out sideways (first and second look: it read as a hand on the hip). So by the share of
    // the walk that runs in depth: no pendulum rise, half of the rise that perspective gives, and no swing INTO the body.
    // A walk straight across the picture keeps the old swing to the last digit.
    const A = Math.abs(lat);
    const swing = (arm: number, side: -1 | 1): [number, number] => {
      const g = P(f.x + f.facing * arm * armK, 218), dx = (g.x - hb.x) / sb, dy = (g.y - hb.y) / sb - Math.abs(arm * armK) * 0.25 * A;
      return [side * dx < 0 ? dx * A : dx, dy < 0 ? dy * (A + (1 - A) * 0.5) : dy];
    };
    const feet = {l: foot(f.l, -1), r: foot(f.r, 1), armL: f.armL * armK, armR: f.armR * armK, swing: {l: swing(f.armL, -1), r: swing(f.armR, 1)},
      hipBob: f.hipBob, lean: bodyLean * Math.abs(lat), roll: f.sideLean, travel: 1, side: lat * (1 - f.turning)};
    if (o.turned) return {x: b.x, y: b.y - f.h * sb, scale: sb, pitch: f.headPitch + Math.max(0, extra) * 0.012,
      headAdd: [lat * extra * 3.4 * 0.5, Math.abs(extra) * 1.1] as [number, number],
      life: {feet, robeStride: o.robeStride ?? true},
      turn: 0, turned: ang, turnedHead: ang};
    return {x: b.x, y: b.y - f.h * sb, scale: sb, pitch: f.headPitch + Math.max(0, extra) * 0.012,
      headAdd: [lat * extra * 3.4 * 0.5, Math.abs(extra) * 1.1] as [number, number],
      life: {feet, robeStride: o.robeStride ?? true},
      turn};
  }
  const feet = {
    l: {fwd: f.l.fwd, lift: f.l.lift, pitch: f.l.pitch, planted: f.l.planted && f.phase !== 'turn', tilt: f.l.tilt, give: f.l.give}, r: {fwd: f.r.fwd, lift: f.r.lift, pitch: f.r.pitch, planted: f.r.planted && f.phase !== 'turn', tilt: f.r.tilt, give: f.r.give},
    armL: f.armL * armK, armR: f.armR * armK, hipBob: f.hipBob, lean: bodyLean, roll: f.sideLean, travel: f.facing, side: f.facing * (1 - f.turning),
  };
  const base = {x: (o.originX ?? 0) + f.x * s, y: (o.groundY ?? 0) - f.h * s, scale: s, pitch: f.headPitch + Math.max(0, extra) * 0.012,
    headAdd: [f.facing * extra * 3.4 * (o.front ? 0.5 : 1), Math.abs(extra) * 1.1] as [number, number],
    life: {feet, robeStride: o.robeStride ?? true}};
  if (o.turned && !o.front) return {...base, turn: undefined as number | undefined, turned: f.yaw, turnedHead: f.headYaw};
  return o.front ? {...base, turn: 0.55 * f.facing * (f.phase === 'turn' ? Math.cos(Math.PI * f.turning / 2) : 1)}
    : {...base, yaw: f.headYaw, bodyYaw: f.yaw};
}

/* --------------------------------------------------- 6. PROOF: NO SKATING --------------------------------------------------- */
/** The largest slide of a planted foot between two frames (rig units), over the whole route. 0 by construction while
 *  walking; a turn on the spot re-places each foot once (that is a step, not a slide). ≤ 0.5 px on screen is invisible. */
export function measureRouteSkate(route: Route, o: {fps?: number; sideYaw?: number} = {}) {
  const fps = o.fps ?? 30;
  let worst = 0, at = route.t0, frames = 0, plantedFrames = 0;
  let prev = routeAt(route, route.t0, o);
  for (let t = route.t0 + 1 / fps; t <= route.tEnd + 0.5; t += 1 / fps) {
    const cur = routeAt(route, t, o);
    frames++;
    for (const k of ['l', 'r'] as const) {
      if (cur[k].planted && prev[k].planted && cur.phase !== 'turn' && prev.phase !== 'turn') {
        plantedFrames++;
        const slide = Math.abs(cur[k].world - prev[k].world);
        if (slide > worst) { worst = slide; at = t; }
      }
    }
    prev = cur;
  }
  return {worst, at, frames, plantedFrames, ok: worst <= 0.5};
}

/** A plain-words audit of a planned route: step length against leg length, cadence, speed, and anything that reads wrong. */
export function auditRoute(route: Route) {
  const warn: string[] = [];
  route.runs.forEach((r, ri) => {
    const mid = r.steps.slice(1, -1);
    const use = mid.length ? mid : r.steps;
    const L = use.reduce((s, x) => s + x.L, 0) / use.length, sps = use.reduce((s, x) => s + x.sps, 0) / use.length;
    const rel = L / route.legU;
    if (!r.steps[0].run && rel > 0.95) warn.push(`leg ${ri + 1}: OVERSTRIDE, step = ${rel.toFixed(2)} × leg`);
    if (rel < 0.3 && r.steps.length > 2 && !r.backward && use[0].feel.kind === 'flat') warn.push(`leg ${ri + 1}: SHUFFLE, step = ${rel.toFixed(2)} × leg`);
    if (sps > 2.5 && !r.steps[0].run) warn.push(`leg ${ri + 1}: PITTER-PATTER, ${(sps * 60).toFixed(0)} steps a minute at a walk`);
    if (sps < 1.0) warn.push(`leg ${ri + 1}: SLOW-MOTION, ${(sps * 60).toFixed(0)} steps a minute`);
    if (r.steps.length === 1 && r.D > 1.6 * r.gait.stepLen) warn.push(`leg ${ri + 1}: one giant step of ${Math.round(r.D)} units`);
  });
  return {warnings: warn, runs: route.runs.map((r) => ({steps: r.steps.length, dist: r.D, time: r.tEnd - r.t0, meanStep: r.D / r.steps.length, backward: r.backward}))};
}

/* --------------------------------------------------- 7. WALKING TOGETHER --------------------------------------------------- */
/** Someone LED by the hand or the wrist: they follow the leader's path a little behind and to the side, start a moment
 *  later, and take their own (often shorter) steps. Returns a route for the follower built from the leader's legs.
 *  `gap` = how far behind (rig units; a guide walks about half a step ahead: 90–130), `lag` = seconds late. */
export function followRoute(leader: {t0: number; x0: number; legs: RouteLeg[]; ground?: Ground; facing0?: 1 | -1; legU?: number}, o: {gap?: number; lag?: number; style?: GaitName | MoodName | GaitStyle; legU?: number; seed?: number} = {}): Route {
  const gap = o.gap ?? 110, lag = o.lag ?? 0.28;
  let x = leader.x0;
  const legs: RouteLeg[] = leader.legs.map((l) => {
    const dir = l.to >= x ? 1 : -1; x = l.to;
    // two people who walk together walk at ONE speed: the follower keeps their own step length (short legs = short steps)
    // and changes the rhythm instead (a child takes about three steps to an adult's two)
    const lead = rigGait(withLoad(l.style ?? 'normal', l.load), {legU: leader.legU ?? 236, match: 'look', maxStep: l.maxStep ?? 150});
    const mine = rigGait(withLoad(o.style ?? l.style ?? 'normal'), {legU: o.legU ?? leader.legU ?? 236, match: 'look', maxStep: Math.min(l.maxStep ?? 150, (l.maxStep ?? 150) * ((o.legU ?? 236) / (leader.legU ?? 236)))});
    return {...l, to: l.to - dir * gap, style: o.style ?? l.style, load: undefined, speedK: ((l.speedK ?? 1) * lead.speed) / mine.speed,
      maxStep: Math.min(l.maxStep ?? 150, (l.maxStep ?? 150) * ((o.legU ?? 236) / (leader.legU ?? 236)))};
  });
  const d0 = (leader.legs[0]?.to ?? leader.x0) >= leader.x0 ? 1 : -1;
  return planRoute({t0: leader.t0 + lag, x0: leader.x0 - d0 * gap, legs, ground: leader.ground, facing0: leader.facing0, legU: o.legU ?? leader.legU, seed: o.seed ?? 5, firstFoot: 0});
}

/* --------------------------------------------------- 8. A CROWD ON THE MOVE --------------------------------------------------- */
export type FlowWalker = {route: Route; lane: number; depth: number; scale: number; seed: number; dir: 1 | -1; /** pace against their own free pace */ speed: number; /** real speed, rig units a second */ v: number};
/** A street's worth of people walking through the frame. Real crowds: free speed about 1.34 m/s ± 0.26 (people differ),
 *  slower as it gets denser, people keep to lanes by direction, and nobody walks through the person in front (a follower
 *  never gets closer than about 0.8 m: they are held at the leader's pace). Lanes sit at different depths: the far lanes are
 *  drawn smaller and higher. Everything is seeded: the same seed gives the same crowd on every render. */
export function crowdFlow(o: {n: number; x0: number; x1: number; t0?: number; seed?: number; lanes?: number; twoWay?: boolean; density?: number;
  styles?: (GaitName | MoodName)[]; spread?: number; legU?: number;
  /** 0..1: how far along the street the FIRST walker of each lane already is at t0 (1 = the street is full from the first frame) */ prefill?: number}): FlowWalker[] {
  const seed = o.seed ?? 1, lanes = o.lanes ?? 3, t0 = o.t0 ?? 0, W = Math.abs(o.x1 - o.x0);
  const density = clamp(o.density ?? 0.3);                          // 0 = an empty road, 1 = a packed street
  const styles = o.styles ?? ['normal', 'normal', 'stroll', 'brisk', 'normal', 'elder', 'weary'];
  const out: FlowWalker[] = [];
  const perLane: FlowWalker[][] = Array.from({length: lanes}, () => []);
  const laneOff: number[] = Array.from({length: lanes}, () => 0);
  for (let i = 0; i < o.n; i++) {
    const lane = i % lanes;
    const dir = (o.twoWay && lane % 2 === 1 ? -1 : 1) as 1 | -1;
    const sty = styles[Math.floor(hash(seed * 3.1 + i * 7.7) * styles.length)];
    // each person's own pace (a bell-shaped spread from three seeded numbers), slowed by the crowd
    const bell = (hash(seed + i * 1.3) + hash(seed * 2 + i * 2.9) + hash(seed * 5 + i * 4.1)) / 3 - 0.5;
    const speedK = clamp((1 + bell * 1.15) * (1 - 0.55 * density), 0.45, 1.5);
    const order = perLane[lane].length;
    const headway = lerp(1200, 330, density) * (0.75 + 0.5 * hash(seed * 9 + i));       // fuller streets = people closer together
    laneOff[lane] += order ? headway : hash(seed * 11 + i) * 160;                        // metres behind the first walker of the lane
    const off = laneOff[lane];
    const start = (dir > 0 ? o.x0 : o.x1) + dir * (o.prefill ?? 0) * W - dir * off;
    // everyone keeps walking far past the end of the street, in the same order (nobody bunches up at a shared stopping point)
    const end = (dir > 0 ? o.x1 : o.x0) + dir * (400 + Math.max(0, 5000 - off));
    // nobody overtakes inside a lane: a follower's REAL speed (their own gait x their pace) never beats the person ahead
    const own = rigGait(gaitOf(sty), {legU: o.legU ?? 236, match: 'look', maxStep: 170}).speed;
    const ahead = perLane[lane][order - 1];
    const sK = ahead ? Math.min(speedK, (ahead.v * 0.98) / own) : speedK;
    const v = own * sK;
    const route = planRoute({t0: t0 - 3, x0: start - dir * 3 * v, legs: [{to: end, style: sty, speedK: sK, maxStep: 170}], legU: o.legU, seed: seed * 100 + i, firstFoot: hash(seed + i * 3) < 0.5 ? 0 : 1});
    const depth = lanes === 1 ? 0.5 : lane / (lanes - 1);
    const w: FlowWalker = {route, lane, depth, scale: lerp(1, 0.72, depth) * (0.96 + 0.08 * hash(seed * 23 + i)), seed: seed * 100 + i, dir, speed: sK, v};
    perLane[lane].push(w); out.push(w);
  }
  void W;
  // draw far lanes first
  return out.sort((a, b) => b.depth - a.depth);
}
