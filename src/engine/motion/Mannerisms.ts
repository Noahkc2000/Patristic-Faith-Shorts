/* Mannerisms.ts — the small things people do with their hands and bodies when they are NOT gesturing
   (mastery workstream 2, 2026-12-17; opt-in, new file). Guide: docs/research/MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md,
   skill .claude/skills/body-language/.

   Why: our listeners, waiting people and crowds stand with both hands hanging in the same place for the whole shot, or the
   crowd moves only its heads. Real people constantly do "self-adaptors" (Ekman & Friesen 1969): a hand to the chin, a stroke
   of the beard, hands clasped behind the back, a tug at the collar, a weight shift. They:
     · come in a person's own rhythm — no two people in a group do the same thing at the same time
     · fit who they are (confident: hands behind the back, thumbs in the belt, a hand on the hip; nervous: rubbing and wringing
       hands, tugging the collar, touching the face; thoughtful: chin, beard; humble / grieving: hand on the chest, clasped
       hands, eyes down)
     · fit what they are doing (listening, waiting, speaking — a speaker's hands belong to his gestures, so fewer mannerisms)
     · are of two kinds: POSTURES that are held for seconds (hands behind the back 2–7 s) and short ACTIONS (adjust the
       mantle ≈ 1–1.5 s, a beard stroke ≈ 0.8 s per stroke)
   Numbers (measured, see the doc): in CMU mocap of people waiting / standing, the hands make 12–34 small movements a minute
   and the pelvis sways ±34 rig units at 0.1–0.3 Hz; an arm movement to a new place takes 0.5–0.9 s with the speed peak near
   the middle (minimum jerk, Flash & Hogan 1985); people touch their face ~23 times an hour (Kwok et al. 2015).
   So: one VISIBLE mannerism every ~8–20 s per person (3–6 a minute for a listener), a minimum-jerk move in (0.45–0.75 s),
   a hold that keeps breathing, a minimum-jerk move out.
   NOT in the library: arms folded across the chest. The rig's forearm (92 units) is much shorter than the cartoon torso is
   wide (≈ 200), so folded arms always end as two short forearms meeting in the middle — it reads as hands clasped at the
   chest (the banned "puppy paws" look). For that attitude use handsBehindBack, holdWrist or handOnHip.

   Pure and deterministic: a function of time and seed. Never Math.random, never linear easing.
   Use: plan once, then each frame `mannerismAt(t, plan)` → spread `hands / handShape / palmOut / armsBehind` into
   <Person>/<CharacterRig>, add `pitch / tilt / lean / dx`. When nothing is happening it returns hands: undefined, so the
   rig draws its own rest (no pop at the start or end). Works with `arms: 'real'` (pass armsReal so the rest matches).
   Reverence guard: holy figures only get the holy-safe set (hand on the chest, hands clasped in front, eyes down then up,
   weight shift), slower (×1.25) and smaller. */

import type {HandKind} from '../../characters/Person';
import {TRUE_HANDS, type HandPose3} from '../../characters/HandModel';
import {realRestHands} from '../../characters/Person';
import {hash01} from './Crowd';
import {flowCurve} from '../face/faceMath';

export type Vec2 = [number, number];
export type Side = 'l' | 'r';

export type Persona = 'confident' | 'authoritative' | 'nervous' | 'thoughtful' | 'humble' | 'grieving' | 'warm' | 'skeptical'
  | 'impatient' | 'elder' | 'labourer' | 'shy' | 'calm';
export type Situation = 'listening' | 'waiting' | 'speaking' | 'walking' | 'praying';

export type MannerismName =
  | 'touchChin' | 'beardStroke' | 'handsBehindBack' | 'thumbsInBelt' | 'handOnChest' | 'rubHands' | 'wringHands'
  | 'claspFront' | 'holdWrist' | 'adjustMantle' | 'handOnHip' | 'scratchHead' | 'smoothRobe'
  | 'lookDownUp' | 'shiftWeight';

/** What a mannerism does at hold-time `h` (s since the hold began) — targets for the DOMINANT hand `d` and the OTHER hand `o`,
 *  written for a right-dominant person (d = the rig's `r`, x > 0); the planner mirrors x when the dominant hand is `l`. */
type PoseOut = {
  d?: Vec2; o?: Vec2; dShape?: HandKind; oShape?: HandKind; dPalm?: boolean; oPalm?: boolean;
  behind?: boolean;                 // both used hands go BEHIND the body (drawn under the robe)
  pitch?: number; tilt?: number; lookX?: number; lookY?: number; lean?: number; dx?: number;
};
type Def = {
  about: string;
  tags: (Persona | Situation)[];
  kind: 'posture' | 'action' | 'head';
  holy?: boolean;          // allowed on holy figures (reverence guard)
  beard?: boolean;         // needs a beard
  inS: number; outS: number; hold: [number, number];
  via?: {d?: Vec2; o?: Vec2};          // waypoint on the way in/out (e.g. round the hip to get behind the back)
  side?: Side;             // a fixed hand (handOnChest = the figure's right hand, which is the rig's `l` on a front view)
  pose: (h: number, holdLen: number) => PoseOut;
};

const TAU = Math.PI * 2;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** minimum jerk (Flash & Hogan 1985): position 10u³ − 15u⁴ + 6u⁵ — the hand speeds up, peaks in the middle, eases in */
export const minJerk = (u: number) => { const x = clamp(u); return x * x * x * (x * (6 * x - 15) + 10); };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerpP = (a: Vec2, b: Vec2, u: number): Vec2 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
/** a hand path through a waypoint (quadratic Bézier, rest → via → target) */
const viaP = (a: Vec2, v: Vec2 | undefined, b: Vec2, u: number): Vec2 => {
  if (!v) return lerpP(a, b, u);
  const m = 1 - u;
  return [m * m * a[0] + 2 * m * u * v[0] + u * u * b[0], m * m * a[1] + 2 * m * u * v[1] + u * u * b[1]];
};

/* The library. Targets are rig units in the upper-body frame (shoulders ±80 / ±94, y −405; hips −236; chin ≈ −445).
   Every target was checked with ikLimited-style reach (≤ 186 from the shoulder, elbow below the shoulder) and at full size
   in the MannerismTest sheet. */
export const MANNERISMS: Record<MannerismName, Def> = {
  touchChin: {about: 'thinking: knuckles under the chin, the other forearm across the waist supporting the elbow (a "4", never an X)',
    tags: ['thoughtful', 'skeptical', 'listening'], kind: 'posture', inS: 0.6, outS: 0.6, hold: [1.6, 3.6],
    pose: (h) => ({d: [30, -446 + 1.5 * Math.sin(TAU * 0.4 * h)], dShape: 'relaxed', o: [84, -300], oShape: 'open',
      pitch: 0.06, tilt: 3, lookX: -0.15})},
  beardStroke: {about: 'an elder strokes his beard downward, twice or three times (each stroke ≈ 0.8 s)',
    tags: ['thoughtful', 'elder', 'listening', 'calm'], kind: 'action', beard: true, inS: 0.55, outS: 0.55, hold: [1.6, 2.4],
    pose: (h) => { const c = (h % 0.8) / 0.8, down = c < 0.7 ? minJerk(c / 0.7) : 1 - minJerk((c - 0.7) / 0.3);
      return {d: [26 - 10 * down, -438 + 62 * down], dShape: 'relaxed', pitch: 0.05, tilt: 2}; }},
  handsBehindBack: {about: 'hands clasped behind the back — calm authority, waiting, inspecting (the arms go round the hips)',
    tags: ['confident', 'authoritative', 'waiting', 'calm', 'listening', 'elder'], kind: 'posture', inS: 0.75, outS: 0.7, hold: [2.5, 6],
    via: {d: [132, -246], o: [-132, -250]},
    pose: (h) => ({d: [40, -262], o: [-44, -266], dShape: 'relaxed', oShape: 'relaxed', behind: true, lean: -0.6 + 0.3 * Math.sin(TAU * 0.15 * h), pitch: -0.04})},
  thumbsInBelt: {about: 'thumbs hooked in the belt, fingers hanging in front — at ease, a worker or soldier waiting',
    tags: ['confident', 'labourer', 'waiting', 'impatient'], kind: 'posture', inS: 0.55, outS: 0.55, hold: [2, 5],
    pose: () => ({d: [88, -250], o: [-90, -252], dShape: 'fist', oShape: 'fist', lean: -0.8})},
  handOnChest: {about: 'the right hand flat on the chest over the heart — sincerity, humility, sorrow, "I"',
    tags: ['humble', 'grieving', 'warm', 'listening', 'praying'], kind: 'posture', holy: true, side: 'l', inS: 0.6, outS: 0.65, hold: [1.4, 3],
    pose: () => ({d: [40, -336], dShape: 'open', pitch: 0.1})},
  rubHands: {about: 'palms rub together in front of the stomach — nerves, eagerness, cold',
    tags: ['nervous', 'impatient', 'labourer'], kind: 'action', inS: 0.45, outS: 0.5, hold: [0.9, 1.8],
    pose: (h) => { const k = 7 * Math.sin(TAU * 2.4 * h); return {d: [16 + k, -290 - 0.4 * k], o: [-16 + k, -287 + 0.4 * k], dShape: 'open', oShape: 'open', pitch: 0.12}; }},
  wringHands: {about: 'hands knotted together low in front, slowly twisting — worry, grief, waiting for bad news',
    tags: ['nervous', 'grieving', 'shy'], kind: 'posture', inS: 0.55, outS: 0.6, hold: [1.6, 3.4],
    pose: (h) => { const k = Math.sin(TAU * 0.8 * h); return {d: [12 + 3 * k, -296 + 6 * k], o: [-12 + 3 * k, -292 - 6 * k], dShape: 'grip', oShape: 'grip', pitch: 0.22, lookY: 0.4}; }},
  claspFront: {about: 'hands loosely clasped low in front — respectful listening, waiting, humility',
    tags: ['humble', 'waiting', 'listening', 'calm', 'shy', 'praying'], kind: 'posture', holy: true, inS: 0.6, outS: 0.6, hold: [2.4, 6],
    pose: (h) => ({d: [9, -254 + 1.5 * Math.sin(TAU * 0.2 * h)], o: [-11, -259], dShape: 'grip', oShape: 'open'})},
  holdWrist: {about: 'one hand holds the other wrist low in front — reserved, polite waiting',
    tags: ['waiting', 'listening', 'shy', 'calm'], kind: 'posture', holy: true, inS: 0.6, outS: 0.6, hold: [2.2, 5],
    pose: () => ({d: [18, -246], o: [2, -258], dShape: 'relaxed', oShape: 'grip'})},
  adjustMantle: {about: 'fingers pinch the mantle edge at the collar and settle it — a small tidy reset',
    tags: ['confident', 'nervous', 'waiting', 'calm', 'authoritative'], kind: 'action', inS: 0.45, outS: 0.5, hold: [0.6, 0.9],
    pose: (h, L) => { const u = minJerk(h / L); return {d: [40 + 16 * u, -428 + 16 * u], dShape: 'pinch', tilt: -3, pitch: 0.12, lookX: 0.3}; }},
  handOnHip: {about: 'one fist on the hip, elbow out to the side — impatience, confidence, a challenge',
    tags: ['confident', 'impatient', 'authoritative', 'labourer'], kind: 'posture', inS: 0.5, outS: 0.55, hold: [1.8, 4],
    pose: () => ({d: [118, -256], dShape: 'fist', lean: -0.7, dx: 3})},
  scratchHead: {about: 'scratches above the ear — puzzled, embarrassed (never in a solemn beat)',
    tags: ['skeptical', 'shy', 'labourer'], kind: 'action', inS: 0.55, outS: 0.55, hold: [0.7, 1.2],
    pose: (h) => ({d: [104, -538 + 5 * Math.sin(TAU * 4 * h)], dShape: 'relaxed', tilt: -5, pitch: 0.05})},
  smoothRobe: {about: 'both hands brush down the front of the robe — getting ready, nerves',
    tags: ['nervous', 'waiting', 'shy'], kind: 'action', inS: 0.4, outS: 0.45, hold: [0.6, 0.8],
    pose: (h, L) => { const u = minJerk(h / L); return {d: [42 + 8 * u, -318 + 70 * u], o: [-44 - 8 * u, -314 + 66 * u], dShape: 'open', oShape: 'open', pitch: 0.2 * (1 - u)}; }},
  lookDownUp: {about: 'eyes and head drop (thinking, shame, prayer) and come back up',
    tags: ['thoughtful', 'humble', 'grieving', 'shy', 'listening', 'praying'], kind: 'head', holy: true, inS: 0.5, outS: 0.6, hold: [0.8, 2.2],
    pose: () => ({pitch: 0.3, lookY: 0.7})},
  shiftWeight: {about: 'the weight moves onto the other leg: hips slide, shoulders counter-tilt',
    tags: ['waiting', 'listening', 'impatient', 'calm', 'speaking'], kind: 'head', holy: true, inS: 0.7, outS: 0.8, hold: [1.5, 4],
    pose: () => ({dx: 9, lean: 1.2, tilt: -1.5})},
};

export type MannerismEvent = {name: MannerismName; at: number; inS: number; hold: number; outS: number; side: Side};
export type MannerismPlan = {events: MannerismEvent[]; seed: number; holy: boolean; armsReal: boolean; build: number; roundShoulders: boolean;
  rest?: (t: number) => {l: Vec2; r: Vec2};
  /** opt-in (life engine 2026-12-25): wind-up and overshoot of every hand move, as a share of the move. Absent = as before. */
  flow?: {antic: number; over: number}};
/* THE HAND SHAPE ON THE WAY (life engine, stage 2, 2026-12-25; only with `flow`). The shape used to be swapped in one frame (a fist became an
   open hand between two pictures). With `flow` the fingers change one after another while the arm is at its fastest, so the eye reads one move.
   Two hands that lie together in front are drawn as hands LAID on each other (their backs to us), not as a fist beside an open palm. */
const HANG_HAND: HandPose3 = TRUE_HANDS.relaxed;
const LAID_HAND: HandPose3 = {...TRUE_HANDS.rest, roll: 10};
const FLOW_HAND: Partial<Record<MannerismName, {d?: HandPose3; o?: HandPose3}>> = {claspFront: {d: LAID_HAND, o: LAID_HAND}, holdWrist: {d: LAID_HAND, o: LAID_HAND}, wringHands: {d: TRUE_HANDS.fist, o: LAID_HAND}};
const flowHand = (n: MannerismName, k: 'd' | 'o', shape: HandKind | undefined): HandPose3 => FLOW_HAND[n]?.[k] ?? (shape && shape !== 'grip' && shape in TRUE_HANDS ? TRUE_HANDS[shape as keyof typeof TRUE_HANDS] : HANG_HAND);
/** half the time the fingers need for a change (HandModel FINGER_TIMING: about 9 frames in all) */
const HALF_CHANGE = 0.15;
/** with `flow`, a hand takes this much longer to arrive and to leave, and never under FLOW_MIN seconds at tempo 1: the part one can see is then
 *  15 frames or more (it was 7) */
export const FLOW_SLOW = 1.6, FLOW_MIN = 0.9;
export const flowTime = (sec: number, tempo: number) => Math.max(FLOW_MIN, sec * FLOW_SLOW) / Math.min(1.15, tempo);

export type MannerismOpts = {
  seed: number;                     // use the SAME seed as the <Person> (the rest drift matches)
  from?: number; to: number;        // seconds
  persona?: Persona[];
  situation?: Situation;
  holy?: boolean;
  beard?: boolean;
  rate?: number;                    // mannerisms per minute (default: listening 4, waiting 5, speaking 1.5, praying 2)
  only?: MannerismName[];
  exclude?: MannerismName[];
  busy?: [number, number][];        // windows (s) where the hands are used (gestures, actions): nothing is planned there
  dominant?: Side;                  // default: right-handed (rig `r`) for ~88 % of seeds
  armsReal?: boolean;               // the person uses `arms: 'real'` (rest at the sides of the thighs)
  build?: number; roundShoulders?: boolean;
  rest?: (t: number) => {l: Vec2; r: Vec2};   // a custom rest (e.g. a gesture plan's rest)
  /** other people's events: never do the SAME mannerism while someone near is doing it, or within 1.5 s (no chorus) */
  avoid?: MannerismEvent[];
  /** opt-in (life engine 2026-12-25): this person's own tempo (divides the moves and the holds) and flow */
  tempo?: number;
  flow?: {antic: number; over: number};
};

const RATE: Record<Situation, number> = {listening: 4, waiting: 5, speaking: 1.5, walking: 1, praying: 2};
const PHI = 0.6180339887;

/** Plan the mannerisms of ONE person over [from, to]. Deterministic; neighbours (different seeds) never sync. */
export function mannerismPlan(o: MannerismOpts): MannerismPlan {
  const holy = !!o.holy, slow = (holy ? 1.25 : 1) / (o.tempo ?? 1);
  const sit = o.situation ?? 'listening';
  const rate = (o.rate ?? RATE[sit]) * (holy ? 0.6 : 1);
  const persona = o.persona ?? [];
  const dom: Side = o.dominant ?? (hash01(o.seed, 99) < 0.88 ? 'r' : 'l');
  const names = (Object.keys(MANNERISMS) as MannerismName[]).filter((n) => {
    const d = MANNERISMS[n];
    if (o.only && !o.only.includes(n)) return false;
    if (o.exclude?.includes(n)) return false;
    if (holy && !d.holy) return false;
    if (d.beard && !o.beard) return false;
    if (sit === 'walking' && d.kind === 'posture' && n !== 'handsBehindBack') return false;
    return true;
  });
  const weight = (n: MannerismName) => {
    const d = MANNERISMS[n];
    let w = 1;
    for (const p of persona) if (d.tags.includes(p)) w += 2.2;
    if (d.tags.includes(sit)) w += 1.2;
    if (persona.length && !persona.some((p) => d.tags.includes(p)) && d.kind !== 'head') w *= 0.35;
    return w;
  };
  const events: MannerismEvent[] = [];
  const from = o.from ?? 0;
  // first one after a seeded delay spread by the golden ratio, so a row of people never starts together
  let t = from + 0.6 + ((o.seed * PHI) % 1) * 2.4 + hash01(o.seed, 1) * 1.2;
  let last: MannerismName | null = null, i = 0;
  while (t < o.to && names.length && i < 400) {
    i++;
    const pool0 = names.filter((n) => n !== last);
    // no chorus: skip what someone else is doing (or starts) around now — overlapping windows, ±1.5 s
    const near = new Set((o.avoid ?? []).filter((ev) => ev.at < t + 4 && ev.at + ev.inS + ev.hold + ev.outS > t - 1.5).map((ev) => ev.name));
    const pool = pool0.filter((n) => !near.has(n)).length ? pool0.filter((n) => !near.has(n)) : pool0;
    const ws = pool.map(weight), tot = ws.reduce((a, b) => a + b, 0);
    let pick = hash01(o.seed, 10 + i) * tot, k = 0;
    while (k < pool.length - 1 && pick > ws[k]) { pick -= ws[k]; k++; }
    const name = pool[k] ?? names[0];
    const d = MANNERISMS[name];
    const long = !!o.flow && d.kind !== 'head';
    const inS = long ? flowTime(d.inS, 1 / slow) : d.inS * slow, outS = long ? flowTime(d.outS, 1 / slow) : d.outS * slow;
    const hold = lerp(d.hold[0], d.hold[1], hash01(o.seed, 200 + i)) * slow;
    let at = t;
    // never during a busy window (move it to just after)
    for (const [b0, b1] of o.busy ?? []) if (at < b1 + 0.3 && at + inS + hold + outS > b0 - 0.3) at = b1 + 0.3;
    if (at + inS + hold + outS > o.to) break;
    events.push({name, at, inS, hold, outS, side: d.side ?? dom});
    last = name;
    // the gap to the next one: exponential (a Poisson process) with a floor
    const gap = Math.min(22, Math.max(1.4, -Math.log(1 - 0.92 * hash01(o.seed, 400 + i)) * (60 / Math.max(0.2, rate)) * 0.55));
    t = at + inS + hold + outS + gap;
  }
  return {events, seed: o.seed, holy, armsReal: !!o.armsReal, build: o.build ?? 1, roundShoulders: !!o.roundShoulders, rest: o.rest, ...(o.flow ? {flow: o.flow} : {})};
}

export type MannerismFrame = {
  /** undefined when no hand mannerism is running — let the rig draw its own rest */
  hands?: {l: Vec2; r: Vec2};
  handShape?: {l?: HandKind; r?: HandKind};
  /** only with `plan.flow`: the timed finger changes, for `trueHand` (they win over handShape) */
  handPlan?: {l?: [number, HandPose3][]; r?: [number, HandPose3][]};
  palmOut?: {l: boolean; r: boolean};
  armsBehind?: {l?: boolean; r?: boolean};
  pitch: number; tilt: number; lookX: number; lookY: number; lean: number; dx: number;
  active: MannerismName | null;
  w: number;                        // 0..1 how far into the mannerism (in/out blend)
};

const REST0 = (t: number, seed: number): {l: Vec2; r: Vec2} => {
  const s1 = Math.sin(t * 2.1 + seed), s2 = Math.sin(t * 1.3 + seed * 2);
  return {l: [-92, -217 + 2 * s2], r: [92, -217 + 2 * s1]};
};

/** Everything the rig needs from the mannerism plan at time t. */
export function mannerismAt(t: number, plan: MannerismPlan): MannerismFrame {
  const none: MannerismFrame = {pitch: 0, tilt: 0, lookX: 0, lookY: 0, lean: 0, dx: 0, active: null, w: 0};
  const e = plan.events.find((ev) => t >= ev.at && t < ev.at + ev.inS + ev.hold + ev.outS);
  if (!e) return none;
  const d = MANNERISMS[e.name];
  const s = t - e.at;
  const phase = s < e.inS ? 'in' : s < e.inS + e.hold ? 'hold' : 'out';
  const go = plan.flow ? (x: number) => flowCurve(x, plan.flow!.antic, plan.flow!.over) : minJerk;
  const u = phase === 'in' ? go(s / e.inS) : phase === 'hold' ? 1 : 1 - go((s - e.inS - e.hold) / e.outS);
  const h = phase === 'in' ? 0 : phase === 'hold' ? s - e.inS : e.hold;
  const P = d.pose(h, e.hold);
  const k = plan.holy ? 0.85 : 1;
  const head = {pitch: (P.pitch ?? 0) * u * k, tilt: (P.tilt ?? 0) * u * k, lookX: (P.lookX ?? 0) * u, lookY: (P.lookY ?? 0) * u,
    lean: (P.lean ?? 0) * u * k, dx: (P.dx ?? 0) * u * k};
  // which rig hand is the dominant one: mirror x when it is the rig's `l`
  const mir = e.side === 'l' ? -1 : 1;
  const m = (p?: Vec2): Vec2 | undefined => (p ? [p[0] * mir, p[1]] : undefined);
  const dT = m(P.d), oT = m(P.o);
  if (!dT && !oT) return {...none, ...head, active: e.name, w: u};
  const rest = plan.rest ? plan.rest(t) : plan.armsReal ? realRestHands(t, plan.seed, plan.build, plan.roundShoulders) : REST0(t, plan.seed);
  const dSide: Side = e.side, oSide: Side = e.side === 'l' ? 'r' : 'l';
  const hands = {l: rest.l, r: rest.r} as {l: Vec2; r: Vec2};
  const viaD = m(d.via?.d), viaO = m(d.via?.o);
  // the other hand starts 3 frames later and finishes 3 frames later (staggered — never two hands on the same frame)
  const lagU = (lagS: number) => phase === 'in' ? go((s - lagS) / e.inS) : phase === 'hold' ? 1 : 1 - go((s - e.inS - e.hold - lagS) / e.outS);
  const uO = lagU(0.1);
  if (dT) hands[dSide] = viaP(rest[dSide], viaD, dT, u);
  if (oT) hands[oSide] = viaP(rest[oSide], viaO, oT, uO);
  const shape: {l?: HandKind; r?: HandKind} = {};
  if (dT && u > 0.45) shape[dSide] = P.dShape;
  if (oT && uO > 0.45) shape[oSide] = P.oShape;
  const behind = d.via && P.behind ? {[dSide]: u > 0.55, [oSide]: !!oT && uO > 0.55} as {l?: boolean; r?: boolean} : undefined;
  if (plan.flow && !behind) {
    // the change of shape sits in the middle of the way in and of the way out, where the hand is fastest
    const way = (k: 'd' | 'o', sh: HandKind | undefined, lag: number): [number, HandPose3][] => { const P1 = flowHand(e.name, k, sh);
      return [[-1e3, HANG_HAND], [e.at + lag + e.inS * 0.5 - HALF_CHANGE, P1], [e.at + lag + e.inS + e.hold + e.outS * 0.5 - HALF_CHANGE, HANG_HAND]]; };
    return {...head, hands, handShape: {}, handPlan: {...(dT ? {[dSide]: way('d', P.dShape, 0)} : {}), ...(oT ? {[oSide]: way('o', P.oShape, 0.1)} : {})}, palmOut: {l: false, r: false}, armsBehind: undefined, active: e.name, w: u};
  }
  return {...head, hands, handShape: shape, palmOut: {l: false, r: false}, armsBehind: behind, active: e.name, w: u};
}

/** Plans for a whole group: each person gets their own seed, persona and the same situation — nobody syncs. */
export function groupMannerisms(n: number, o: Omit<MannerismOpts, 'seed'> & {seed?: number; personas?: Persona[][]}): MannerismPlan[] {
  const plans: MannerismPlan[] = [];
  for (let i = 0; i < n; i++) plans.push(mannerismPlan({...o, seed: (o.seed ?? 1) * 977 + i * 131, persona: o.personas?.[i % (o.personas.length || 1)] ?? o.persona,
    avoid: plans.flatMap((p) => p.events)}));
  return plans;
}

/** QA: two people doing the same mannerism within 0.5 s of each other (reads as a synchronised chorus). */
export function auditMannerisms(plans: MannerismPlan[]): string[] {
  const w: string[] = [];
  for (let a = 0; a < plans.length; a++) for (let b = a + 1; b < plans.length; b++)
    for (const ea of plans[a].events) for (const eb of plans[b].events)
      if (ea.name === eb.name && Math.abs(ea.at - eb.at) < 0.5) w.push(`SYNC ${ea.name} person ${a} @${ea.at.toFixed(2)} & person ${b} @${eb.at.toFixed(2)}`);
  return w;
}
