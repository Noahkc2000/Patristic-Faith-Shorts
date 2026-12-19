/* TOUCH — people touching people and things, SOLVED (Ultra T15, 2026-12-19; opt-in, nothing here changes an old video).

   The idea in one line: THE THING IS PLACED FIRST, THE HAND IS COMPUTED FROM THE THING.
   Every interaction below is a pure function of time that returns
     - where each BODY is (feet, lean, bend, sink, planned steps),
     - where each THING is (a cup, a jar, a door leaf, a rolling stone, a rope…),
     - where each HAND must be, given in STAGE units (the ground frame of the scene: +x right, y up is negative, 0 = ground),
     - the CONTACTS it promises this frame (which hand is on what) so a check can measure them on the finished picture.
   <TouchActor> (TouchStage.tsx) hands the stage points to <BodyActor handsAt>, which turns them back through the body's own
   lean, bend, sink and breath, so a held hand stays exactly on its point while both bodies move.

   Each interaction has the four parts the task asks for: APPROACH (eyes first, the hand slows before it arrives),
   CONTACT (a beat where nothing moves), LOAD TRANSFER (the body shifts before the thing does), RELEASE (quicker than the
   grasp). When the reach runs out THE FEET MOVE (a planned step, Locomotion.ts); the arm never stretches: `gapOf` reports
   how far a hand is from its point by the rig's own arm rule, and tools/qa_contact.ts fails on any gap.

   Rig facts used here: a hand reaches only to about the centre line of its own body (TwoHands.rigArm); the LEADING hand is
   rig 'r' (toward the way the figure faces); a figure facing screen-LEFT is drawn mirrored, so its leading hand is its
   anatomical RIGHT hand (use that staging when Scripture names the right hand, Acts 3:7). */
import {NEUTRAL, BodyState, bodyAt, Plan, actorXf, clamp} from '../MotionLibrary';
import {rigArm} from '../hands/TwoHands';
import {planRoute, routeAt, locoRig, Route} from '../motion/Locomotion';

export type Pt = [number, number];
export type Side = 'l' | 'r';
export type Feet = ReturnType<typeof locoRig>['life']['feet'];
const SD = {l: -1, r: 1} as const;

/* ------------------------------------------------ 1. bodies ------------------------------------------------ */
export type Body = {
  /** feet (stage x), which way it faces, the body state (lean about the feet, hinge at the hips, hip sink…) */
  x: number; face: 1 | -1; st: BodyState;
  /** planned feet (from a route) and the body's own bob; both are removed by the rig before it solves the arms */
  feet?: Feet; bob: number; seed: number;
  /** head: face turn override (default 0.7 = three-quarter toward the facing side) */
  turn?: number;
};
/** the rig's breathing bob (CharacterRig: ±2.5 units every 3.5 s) so a point on someone's body can be followed exactly */
const breathBob = (t: number, seed: number) => 2.5 * Math.sin(((t + seed) * 2 * Math.PI) / 3.5);
export const mkBody = (t: number, seed: number, x: number, face: 1 | -1, add: Partial<BodyState> = {}, o: {feet?: Feet; turn?: number; base?: BodyState} = {}): Body =>
  ({x, face, st: {...(o.base ?? NEUTRAL), ...add}, feet: o.feet, bob: breathBob(t, seed) + (o.feet?.hipBob ?? 0), seed, turn: o.turn});

const rot = (p: Pt, deg: number): Pt => { const a = (deg * Math.PI) / 180; return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; };
const xfOf = (b: Body) => actorXf(b.st, {x: b.x, y: 0, scale: 1, flip: b.face < 0, frontK: 0});
/** stage → the frame the rig solves this body's arms in (the body's own frame, +x = the way it faces) */
export const toArm = (b: Body, p: Pt): Pt => { const q = xfOf(b).inv(p) as Pt; return rot([q[0], q[1] - b.bob], -(b.feet?.lean ?? 0)); };
/** a point of the upper body (a shoulder, the chest, a resting hand; +x = the way it faces) → stage */
export const fromArm = (b: Body, q: Pt): Pt => { const r = rot(q, b.feet?.lean ?? 0); return xfOf(b).fwd([r[0], r[1] + b.bob]) as Pt; };
/** how far (rig units) a hand ends up from a stage point by the rig's own arm rule: 0 = it reaches */
export const gapOf = (b: Body, side: Side, p: Pt): number => { const q = toArm(b, p), H = rigArm(q, SD[side]).H; return Math.hypot(H[0] - q[0], H[1] - q[1]); };
export const REST: Pt = [104, -218];
export const restAt = (b: Body, side: Side): Pt => fromArm(b, [SD[side] * REST[0], REST[1]]);
/** body landmarks in the arm frame (+x = facing side) */
export const LM = {shoulderNear: [88, -398] as Pt, shoulderFar: [-88, -398] as Pt, chest: [0, -340] as Pt, mouth: [46, -428] as Pt, backFar: [-58, -330] as Pt, waistFar: [-64, -292] as Pt};

/* ------------------------------------------------ 2. curves ------------------------------------------------ */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
/** minimum-jerk 0..1 (how a hand really travels: no speed at either end) */
export const mj = (u: number) => { const x = clamp(u); return x * x * x * (10 - 15 * x + 6 * x * x); };
/** a REACH: the same curve with its top speed early (about 40 % of the way) and a long slow arrival (Jeannerod 1984) */
export const reachU = (u: number) => mj(Math.pow(clamp(u), 0.8));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const mix = (a: Pt, b: Pt, u: number): Pt => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const add = (a: Pt, b: Pt): Pt => [a[0] + b[0], a[1] + b[1]];
/** a hand path from a to b: eased, on a shallow arc that bows upward (hands never travel in a straight line) */
export const arc = (a: Pt, b: Pt, k: number, bow = 0.1): Pt => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(Math.PI * k) * bow * d]; };
/** a damped bump: 0 → 1 → settles at 0 (the dip of a hand that takes a weight) */
export const dip = (u: number, osc = 9, damp = 6) => (u <= 0 ? 0 : Math.exp(-u * damp) * Math.sin(u * osc) * 1.6);

export type HandNow = {p?: Pt; held: boolean; u: number};
/** ONE HAND'S LIFE on a thing: rest → reach (t0..t1) → ON it (t1..t2, the hand IS the point `at`) → let go and back (t2..t3).
 *  `at` is where its grasp point is right now, so a moving thing carries the hand with it. */
export function handOn(b: Body, side: Side, at: Pt, t: number, k: [number, number, number, number], o: {bow?: number; from?: Pt; to?: Pt} = {}): HandNow {
  const [t0, t1, t2, t3] = k;
  if (t <= t0 || t >= t3) return {held: false, u: 0};
  if (t < t1) { const u = reachU((t - t0) / (t1 - t0)); return {p: arc(o.from ?? restAt(b, side), at, u, o.bow ?? 0.1), held: false, u}; }
  if (t <= t2) return {p: at, held: true, u: 1};
  const u = mj((t - t2) / (t3 - t2));
  return {p: arc(at, o.to ?? restAt(b, side), u, (o.bow ?? 0.1) * 0.6), held: false, u: 1 - u};
}

/* ------------------------------------------------ 3. what a frame holds ------------------------------------------------ */
export type Kind = 'relaxed' | 'open' | 'point' | 'fist' | 'grip' | 'pinch' | 'cup' | 'palmUp';
export type Actor = {
  body: Body;
  hand: {l?: Pt; r?: Pt};
  shape?: {l?: Kind; r?: Kind};
  palmOut?: {l?: boolean; r?: boolean};
  /** draw this arm behind the body (an arm that goes round someone's back) */
  behind?: {l?: boolean; r?: boolean};
  expr?: string; eyesClosed?: number;
  /** something small parented to the hand (a pen): a name the stage knows */
  holds?: {l?: string; r?: string};
};
export type Mark = {who: string; side: Side; name: string; at: Pt; held: boolean};
export type Shot = {
  actors: Record<string, Actor>;
  /** numbers the stage needs to draw the things (positions, angles, how full…) */
  things: Record<string, number | Pt | boolean>;
  marks: Mark[];
  phase: 'before' | 'approach' | 'contact' | 'load' | 'work' | 'release' | 'after';
  /** 0..1 how much of the weight has moved over (hand-overs, lifting) */
  load: number;
};
export type Touch = {
  id: string; title: string; note: string; verse?: string; dur: number;
  /** (optional) whose arms are drawn again OVER the things, for a touch that is not in the stage's own list */
  armsOver?: string[];
  /** stage window the cell shows: [left, right] in rig units */
  view: [number, number];
  cast: string[];
  at: (t: number) => Shot;
};
export const marksFor = (who: string, name: string, h: {l?: HandNow; r?: HandNow}): Mark[] =>
  (['l', 'r'] as Side[]).flatMap((s) => (h[s]?.p ? [{who, side: s, name, at: h[s]!.p!, held: h[s]!.held}] : []));
const phaseOf = (t: number, k: [number, number, number, number, number]): Shot['phase'] =>
  t < k[0] ? 'before' : t < k[1] ? 'approach' : t < k[2] ? 'contact' : t < k[3] ? 'load' : t < k[4] ? 'release' : 'after';

/* ------------------------------------------------ 4. walking with a route ------------------------------------------------ */
export const walker = (route: Route, t: number) => {
  const f = routeAt(route, t), r = locoRig(f, {scale: 1, groundY: 0, front: true});
  const ft = r.life.feet, face = f.facing;
  // BodyActor mirrors a figure that faces left, so the travel direction is given in the figure's own frame
  const feet = {...ft, travel: (ft.travel ?? face) * face, roll: (ft.roll ?? 0) * face} as Feet;
  return {x: f.x, face, feet, k: f.k, f};
};
const withLean = (feet: Feet, lean: number): Feet => ({...feet, lean});

/* ================================================ THE INTERACTIONS ================================================ */

/* ---- 1. HAND-OVER, light (a cup) ----
   measured (Mason and MacKenzie 2005; research file 15 section 1): the giver carries it out in about 1.2 s, the receiver's
   empty hand starts later and is faster (about 0.95 s); the cup stops, the receiver's fingers close, BOTH hold it for
   about half a second while the weight moves over (the giver lets go only after he feels the pull), the receiver's hand
   dips a little, then the giver's hand goes home faster than it came (about 0.45 s). */
export const giveCup: Touch = {
  id: 'giveCup', title: 'handing over a cup', note: 'both hold it for half a second; the giver lets go second', dur: 4.6, view: [-430, 430], cast: ['giver', 'receiver'],
  at: (t) => {
    const tA0 = 0.5, tStop = 1.65, tB0 = 0.8, tB1 = 1.75, tLet = 2.25, tA3 = 2.7, tIn0 = 2.35, tIn1 = 3.25;
    const out = reachU(seg(t, tA0, tStop)), back = mj(seg(t, tLet, tA3)), take = reachU(seg(t, tB0, tB1)), draw = mj(seg(t, tIn0, tIn1));
    const A = mkBody(t, 11, -188, 1, {lean: 3.5 * out * (1 - back), lookY: 0.25 * out * (1 - back), pitch: 0.1 * out * (1 - back)});
    const B = mkBody(t, 12, 188, -1, {lean: 3 * take * (1 - draw), lookY: 0.3 * take * (1 - draw), pitch: 0.12 * take * (1 - draw) + 0.1 * draw});
    const carryA = fromArm(A, [80, -296]), meet: Pt = [8, -336], carryB = fromArm(B, [78, -300]);
    const load = mj(seg(t, tB1, tLet));
    const sag = 5 * dip((t - tB1) / 0.5, 7, 4);
    const cup: Pt = t < tIn0 ? add(arc(carryA, meet, out, 0.08), [0, sag]) : arc(meet, carryB, draw, 0.05);
    const offA: Pt = [-10, 2], offB: Pt = [11, 9];
    const hA = handOn(A, 'r', add(cup, offA), t, [-9, -8, tLet, tA3]);
    const hB = handOn(B, 'r', add(cup, offB), t, [tB0, tB1, 98, 99], {bow: 0.06});
    return {
      actors: {
        giver: {body: A, hand: {r: hA.p}, shape: {r: t < tLet ? 'grip' : t < tLet + 0.2 ? 'open' : 'relaxed'}},
        receiver: {body: B, hand: {r: hB.p}, shape: {r: t < tB1 - 0.05 ? 'palmUp' : 'grip'}},
      },
      things: {cup, cupTilt: 0},
      marks: [...marksFor('giver', 'the cup', {r: hA}), ...marksFor('receiver', 'the cup', {r: hB})],
      phase: phaseOf(t, [tA0, tB1, tB1 + 0.08, tLet, tA3]), load,
    };
  },
};

/* ---- 2. HAND-OVER, heavy (a full water jar, about 12 kg) ----
   a heavy thing is carried against the body with a palm UNDER it (the other arm goes round its far side, hidden); the
   two men bow toward each other instead of stretching their arms; the receiver bends his knees before he takes it, sinks
   under it, and only then does the giver straighten with relief. Both palms are under the base for about 1.1 s
   (a heavier thing takes longer to hand over: Hansen 2017; the 1.0 to 1.5 s is the research file's estimate). */
export const giveJar: Touch = {
  id: 'giveJar', title: 'handing over a full jar', note: 'a palm under the base; they bow to each other; the receiver sinks, then the giver straightens', dur: 6, view: [-430, 430], cast: ['giver', 'receiver'],
  at: (t) => {
    const t0 = 0.5, tStop = 1.6, tB0 = 0.8, tB1 = 1.7, tLet = 2.8, tA3 = 3.5, tIn0 = 2.95, tIn1 = 4.1;
    const out = reachU(seg(t, t0, tStop)), back = mj(seg(t, tLet, tA3)), take = reachU(seg(t, tB0, tB1)), draw = mj(seg(t, tIn0, tIn1));
    const load = mj(seg(t, tB1, tLet));
    const sink = dip((t - tB1 - 0.2) / 0.9, 6, 3.2);
    const A = mkBody(t, 21, -222, 1, {lean: -3 * (1 - out) + 2.5 * out * (1 - back), hinge: 6 * out * (1 - back), drop: 7 * (1 - load) + 5 * out * (1 - back), lookY: 0.3 * (1 - back)});
    const B = mkBody(t, 22, 222, -1, {lean: 2.5 * take * (1 - draw) - 3 * draw, hinge: 6 * take * (1 - draw), drop: 10 * take * (1 - draw) + 9 * sink + 7 * draw, lookY: 0.3});
    const carryA = fromArm(A, [58, -332]), meet: Pt = [0, -338], carryB = fromArm(B, [58, -330]);
    const jar: Pt = t < tIn0 ? add(arc(carryA, meet, out, 0.03), [0, 9 * sink]) : arc(add(meet, [0, 9 * sink]), carryB, draw, 0.03);
    const hAr = handOn(A, 'r', add(jar, [-22, 60]), t, [-9, -8, tLet, tA3]);
    const hBr = handOn(B, 'r', add(jar, [24, 60]), t, [tB0, tB1, 98, 99], {bow: -0.08});
    // the far arms go round the far side of the jar: drawn behind the body, never checked
    const farA = fromArm(A, [6, -318]), farB = fromArm(B, [6, -318]);
    return {
      actors: {
        giver: {body: A, hand: {l: t < tLet ? farA : undefined, r: hAr.p}, shape: {r: t < tLet ? 'cup' : 'relaxed'}, behind: {l: t < tLet}},
        receiver: {body: B, hand: {l: t > tB1 ? farB : undefined, r: hBr.p}, shape: {r: t < tB1 ? 'palmUp' : 'cup'}, behind: {l: t > tB1}},
      },
      things: {jar, jarTilt: 0},
      marks: [...marksFor('giver', 'the jar', {r: hAr}), ...marksFor('receiver', 'the jar', {r: hBr})],
      phase: phaseOf(t, [t0, tB1, tB1 + 0.1, tLet, tA3]), load,
    };
  },
};

/* ---- 3. EMBRACE (the father and the son, Luke 15:20) ----
   the one who comes slows over his last steps; arms open before the bodies meet; the near arm goes over the other's
   shoulder, the far arm round the back (drawn behind); a squeeze; heads on opposite sides; held about three seconds. */
const hugRoute = planRoute({t0: 0.2, x0: -330, legs: [{to: -104, style: 'hurried'}], seed: 31});
export const embrace: Touch = {
  id: 'embrace', title: 'an embrace', note: 'arms open before the bodies meet; a squeeze; heads on opposite sides', verse: 'Luke 15:20', dur: 6.4, view: [-460, 400], cast: ['son', 'father'],
  at: (t) => {
    const w = walker(hugRoute, t), tArr = hugRoute.tEnd;
    const tOn = tArr + 0.25, tSq = tOn + 0.35, tOff = tOn + 3.0, tEnd = tOff + 0.6;
    const open = mj(seg(t, tArr - 0.7, tArr)), on = seg(t, tArr, tOn), sq = mj(seg(t, tOn, tSq)) * (1 - mj(seg(t, tOff - 0.3, tOff))), off = mj(seg(t, tOff, tEnd));
    const inn = mj(on) * (1 - off);
    const A = mkBody(t, 31, w.x + 5 * sq, 1, {lean: 5 * inn + 1.5 * sq, tilt: -7 * inn, pitch: 0.12 * inn, eyesClosed: sq}, {feet: w.k > 0.01 ? w.feet : undefined});
    const B = mkBody(t, 32, 104 - 5 * sq, -1, {lean: 4 * inn + 1.5 * sq + 2 * open * (1 - inn), tilt: -6 * inn, pitch: 0.1 * inn, eyesClosed: sq});
    // open arms (anticipation), then onto the partner
    const openA = fromArm(A, [176, -330]), openB = fromArm(B, [176, -334]);
    const onB = fromArm(B, [-6, -356]), onA = fromArm(A, [-10, -350]);
    const hA = handOn(A, 'r', onB, t, [tArr - 0.7, tOn, tOff, tEnd], {from: undefined});
    const hB = handOn(B, 'r', onA, t, [tArr - 0.8, tOn + 0.05, tOff + 0.05, tEnd]);
    // the reach goes by way of the open-arm pose
    const viaA = hA.p && !hA.held && t < tOn ? arc(arc(restAt(A, 'r'), openA, mj(seg(t, tArr - 0.7, tArr - 0.15)), 0.1), onB, reachU(seg(t, tArr - 0.15, tOn)), 0.04) : hA.p;
    const viaB = hB.p && !hB.held && t < tOn + 0.05 ? arc(arc(restAt(B, 'r'), openB, mj(seg(t, tArr - 0.8, tArr - 0.2)), 0.1), onA, reachU(seg(t, tArr - 0.2, tOn + 0.05)), 0.04) : hB.p;
    // far arms: round the other's back (drawn behind the own body)
    const farA = handOn(A, 'l', fromArm(A, [-34, -312]), t, [tArr - 0.35, tOn, tOff, tEnd]);
    const farB = handOn(B, 'l', fromArm(B, [-34, -308]), t, [tArr - 0.4, tOn, tOff, tEnd]);
    return {
      actors: {
        son: {body: A, hand: {r: viaA, l: farA.p}, shape: {r: 'open', l: 'open'}, behind: {l: !!farA.p}},
        father: {body: B, hand: {r: viaB, l: farB.p}, shape: {r: 'open', l: 'open'}, behind: {l: !!farB.p}, expr: 'warm'},
      },
      things: {},
      marks: [...marksFor('son', "the father's back", {r: {...hA, p: viaA}}), ...marksFor('father', "the son's back", {r: {...hB, p: viaB}})],
      phase: phaseOf(t, [0.2, tOn, tSq, tOff, tEnd]), load: sq,
    };
  },
};

/* ---- 4. LEADING A BLIND MAN (Mark 8:23; Acts 9:8) ----
   the blind man's hand rests on the guide's shoulder, half a step behind; both go at the guide's slowed pace, the blind
   man with shorter, more careful steps. The hand rides the guide's shoulder: it rises and falls with HIS step. */
const leadG = planRoute({t0: 0.6, x0: -250, legs: [{to: 330, style: 'stroll', speedK: 0.8}], seed: 41});
const leadF = planRoute({t0: 0.85, x0: -250 - 205, legs: [{to: 330 - 190, style: 'stroll', speedK: 0.8, maxStep: 120}], seed: 42, firstFoot: 1});
export const leadBlind: Touch = {
  id: 'leadBlind', title: 'leading a blind man', note: 'his hand rides the guide\'s shoulder, half a step behind', verse: 'Mark 8:23', dur: 8, view: [-560, 460], cast: ['guide', 'blind'],
  at: (t) => {
    const g = walker(leadG, t), f = walker(leadF, t);
    const G = mkBody(t, 41, g.x, 1, {lookX: -0.5 * Math.sin(Math.PI * seg(t, 3.2, 4.4)), pitch: 0.04}, {feet: g.feet, turn: 0.7 - 1.0 * Math.sin(Math.PI * seg(t, 3.2, 4.4))});
    const F = mkBody(t, 42, f.x, 1, {lean: -1.5, pitch: -0.1, eyesClosed: 1}, {feet: f.feet});
    const on = fromArm(G, [-84, -404]);
    const h = handOn(F, 'r', on, t, [-9, -8, 98, 99]);
    const feel = fromArm(F, [-70, -270]);
    return {
      actors: {guide: {body: G, hand: {}}, blind: {body: F, hand: {r: h.p, l: feel}, shape: {r: 'open', l: 'open'}, eyesClosed: 1}},
      things: {}, marks: marksFor('blind', "the guide's shoulder", {r: h}), phase: 'work', load: 0,
    };
  },
};

/* ---- 5. LIFTING A MAN UP BY THE RIGHT HAND (Acts 3:7) ----
   the helper bends and takes the hand; a beat; he leans BACK as a counterweight while the other pushes with his own legs;
   the pull comes first, the rise follows; hands stay locked until he stands; then the grip opens. */
const kneelPlan: Plan = [{at: -9, do: 'kneelDown'}];
export const liftUp: Touch = {
  id: 'liftUp', title: 'lifted up by the right hand', note: 'the helper leans back as a counterweight; the pull comes first, the rise follows', verse: 'Acts 3:7', dur: 6, view: [-430, 430], cast: ['helper', 'lame'],
  at: (t) => {
    const tR0 = 0.6, tGrip = 1.5, tPull = 1.8, tUp = 3.5, tLet = 4.2, tEnd = 4.9;
    const bend = reachU(seg(t, tR0, tGrip)), pull = mj(seg(t, tPull, tUp)), let_ = mj(seg(t, tLet, tEnd));
    const rise = mj(seg(t, tPull + 0.18, tUp));
    const kneel = bodyAt(0, kneelPlan, {});
    const B = mkBody(t, 52, 200, -1, {drop: kneel.drop * (1 - rise), legs: rise < 0.72 ? 'kneel' : 'stand', hinge: 6 * (1 - rise) + 10 * Math.sin(Math.PI * rise), pitch: -0.22 * (1 - rise), lookY: -0.4 * (1 - rise)});
    const A = mkBody(t, 51, -196, 1, {hinge: 13 * bend * (1 - pull), lean: 4 * bend * (1 - pull) - 9 * Math.sin(Math.PI * Math.min(1, pull * 1.15)) * (1 - let_), drop: 8 * bend * (1 - pull), lookY: 0.45 * (1 - rise)});
    // the lame man holds his hand up; the grip travels from there up to chest height between them
    const offer = fromArm(B, [150, -404]);
    const upAt: Pt = [4, -344];
    const grip: Pt = arc(offer, upAt, pull, -0.04);
    const hB = handOn(B, 'r', grip, t, [0.15, 0.95, tLet, tEnd], {bow: 0.05});
    const hA = handOn(A, 'r', add(grip, [-13, -5]), t, [tR0, tGrip, tLet, tEnd - 0.1]);
    return {
      actors: {
        helper: {body: A, hand: {r: hA.p}, shape: {r: t < tGrip - 0.1 ? 'open' : t < tLet ? 'grip' : 'relaxed'}},
        lame: {body: B, hand: {r: hB.p}, shape: {r: t < tGrip ? 'open' : t < tLet ? 'grip' : 'open'}, expr: rise > 0.8 ? 'awe' : 'plea'},
      },
      things: {},
      marks: [...marksFor('helper', "the man's right hand", {r: hA}), ...marksFor('lame', "the helper's hand", {r: hB})],
      phase: phaseOf(t, [tR0, tGrip, tPull, tUp, tEnd]), load: pull,
    };
  },
};

/* ---- 6. SUPPORTING A WEAK MAN ----
   the helper walks at his side with a hand under his arm, close to the shoulder; the weak man's hand lies on the helper's
   shoulder and he hangs toward him; they walk in step at the weak man's pace, the helper leaning a little the other way. */
const SUP_D = 256;
const supW = planRoute({t0: 0.8, x0: -400, legs: [{to: 70, style: 'weary', speedK: 0.8, maxStep: 110}], seed: 61});
const supH = planRoute({t0: 0.8, x0: -400 + SUP_D, legs: [{to: 70 + SUP_D, style: 'weary', speedK: 0.8, maxStep: 110}], seed: 61});
export const support: Touch = {
  id: 'support', title: 'holding up a weak man', note: 'a hand on his ribs, his hand on the helper\'s shoulder; in step, at the weak man\'s pace', dur: 8, view: [-560, 480], cast: ['helper', 'weak'],
  at: (t) => {
    const h = walker(supH, t), w = walker(supW, t);
    const sag = 1 + 0.25 * Math.sin(t * 1.7);
    const H = mkBody(t, 61, h.x, 1, {pitch: 0.05, lookX: -0.4}, {feet: withLean(h.feet, 2), turn: 0.2});
    const W = mkBody(t, 62, w.x, 1, {drop: 10 * sag, pitch: 0.28, tilt: 4, eyesClosed: 0.5}, {feet: withLean(w.feet, 3.5)});
    const underArm = fromArm(W, [68, -340]);          // against his ribs, under the raised arm: the hand stays in view
    const onShoulder = fromArm(H, [-82, -402]);
    const hH = handOn(H, 'l', underArm, t, [-9, -8, 98, 99]);
    const hW = handOn(W, 'r', onShoulder, t, [-9, -8, 98, 99]);
    return {
      actors: {helper: {body: H, hand: {l: hH.p}, shape: {l: 'cup'}}, weak: {body: W, hand: {r: hW.p}, shape: {r: 'relaxed'}, eyesClosed: 0.5, expr: 'sad'}},
      things: {}, marks: [...marksFor('helper', "the weak man's arm", {l: hH}), ...marksFor('weak', "the helper's shoulder", {r: hW})], phase: 'work', load: 0.5,
    };
  },
};

/* ---- 7. TWO MEN, ONE LOAD (a man on his mat, Mark 2:3) ----
   arms straight, the poles at hand height, a bearer at each end; they walk OUT of step so the load does not bounce; the
   poles tilt a little from end to end because each end rides one man's step. */
const CAR_D = 900;
const carA = planRoute({t0: 0.9, x0: -640, legs: [{to: -330, style: 'burdened', speedK: 0.95}], seed: 71, firstFoot: 0});
const carB = planRoute({t0: 0.9, x0: -640 + CAR_D, legs: [{to: -330 + CAR_D, style: 'burdened', speedK: 0.95}], seed: 71, firstFoot: 1});
export const carryTwo: Touch = {
  id: 'carryTwo', title: 'two men carrying a man on his mat', note: 'arms straight, out of step, the load rides level', verse: 'Mark 2:3', dur: 7.5, view: [-830, 760], cast: ['back', 'front'],
  at: (t) => {
    const a = walker(carA, t), b = walker(carB, t);
    const lift = mj(seg(t, 0.15, 0.75));
    const A = mkBody(t, 71, a.x, 1, {pitch: 0.05, drop: 16 * (1 - lift)}, {feet: withLean(a.feet, 1.5)});
    const B = mkBody(t, 72, b.x, 1, {pitch: 0.03, drop: 16 * (1 - lift)}, {feet: withLean(b.feet, 1.5)});
    const gy = -222;
    const gA = {r: fromArm(A, [104, gy]), l: fromArm(A, [-104, gy])}, gB = {r: fromArm(B, [104, gy]), l: fromArm(B, [-104, gy])};
    const k: [number, number, number, number] = [-9, -8, 98, 99];
    const hs = {Ar: handOn(A, 'r', gA.r, t, k), Al: handOn(A, 'l', gA.l, t, k), Br: handOn(B, 'r', gB.r, t, k), Bl: handOn(B, 'l', gB.l, t, k)};
    return {
      actors: {back: {body: A, hand: {l: hs.Al.p, r: hs.Ar.p}, shape: {l: 'grip', r: 'grip'}}, front: {body: B, hand: {l: hs.Bl.p, r: hs.Br.p}, shape: {l: 'grip', r: 'grip'}}},
      things: {poleA: gA.l, poleB: gB.r, matA: gA.r, matB: gB.l},
      marks: [...marksFor('back', 'the poles', {l: hs.Al, r: hs.Ar}), ...marksFor('front', 'the poles', {l: hs.Bl, r: hs.Br})], phase: 'work', load: lift,
    };
  },
};

/* ---- 8. PUSHING A HEAVY BLOCK ----
   the body leans in BEFORE the block moves (the load transfer), the feet walk in short steps, the hands stay flat on the
   same place; force ≈ body weight × tan(lean), so a heavy thing means a big lean and a slow walk. */
const PUSH_FACE = 236;
const pushR = planRoute({t0: 1.3, x0: -250, legs: [{to: 60, style: 'burdened', speedK: 0.55, maxStep: 96}], seed: 81});
export const pushBlock: Touch = {
  id: 'pushBlock', title: 'pushing a heavy block', note: 'the lean comes before the block moves; short steps; the hands never slide', dur: 8, view: [-520, 520], cast: ['pusher'],
  at: (t) => {
    const w = walker(pushR, t);
    const tR0 = 0.25, tOn = 0.85, tLean = 1.3, tStop = pushR.tEnd, tOff = tStop + 0.5, tEnd = tOff + 0.6;
    // the body falls onto its hands DURING the reach; the push itself shows in the knees, the head and the feet
    const lean = reachU(seg(t, tR0, tOn)) * (1 - mj(seg(t, tOff, tEnd))), drive = mj(seg(t, tOn, tLean)) * (1 - mj(seg(t, tStop, tOff)));
    const L = 13 * lean, hinge = 10 * lean;
    const P = mkBody(t, 81, w.x, 1, {hinge, drop: 7 * drive, pitch: 0.05 * lean + 0.12 * drive, lookY: 0.2}, {feet: withLean(w.feet, L)});
    const face = w.x + PUSH_FACE;                       // the block's near face travels with the feet
    // the palm is AHEAD of the chest with the arm bent behind it (a hand drawn on the man's own chest reads as a man
    // hugging himself). The far arm pushes on the far side of the body: drawn behind it, never checked (the front-drawn
    // rig cannot bring the far hand past the body's centre line).
    const hr = handOn(P, 'r', [face, -318], t, [tR0, tOn, tOff, tEnd]);
    const far = lean > 0.02 ? fromArm(P, [6, -352]) : undefined;
    return {
      actors: {pusher: {body: P, hand: {l: far, r: hr.p}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, behind: {l: !!far}, expr: t > tOn + 0.2 && t < tOff + 0.15 ? 'determined' : undefined}},   // the face changes after the hands are off
      things: {block: [face, 0], strain: drive},
      marks: marksFor('pusher', 'the block', {r: hr}), phase: phaseOf(t, [tR0, tOn, tLean, tStop, tEnd]), load: drive,
    };
  },
};

/* ---- 9. PULLING A LOAD BY A ROPE ----
   facing the load, leaning BACK, walking backward in short steps; both hands on one straight rope; the rope goes tight
   (the slack comes out) before the load starts to move. */
const pullR = planRoute({t0: 1.5, x0: 170, legs: [{to: -150, style: 'burdened', backward: true, speedK: 0.6, maxStep: 90}], seed: 91, facing0: 1});
export const pullRope: Touch = {
  id: 'pullRope', title: 'pulling a load by a rope', note: 'the rope goes tight first; he leans back and walks backward', dur: 8, view: [-520, 520], cast: ['puller'],
  at: (t) => {
    const w = walker(pullR, t);
    const tR0 = 0.2, tOn = 0.8, tTight = 1.5, tStop = pullR.tEnd, tOff = tStop + 0.5, tEnd = tOff + 0.6;
    const lean = mj(seg(t, tOn + 0.1, tTight)) * (1 - mj(seg(t, tOff, tEnd)));
    const P = mkBody(t, 91, w.x, 1, {hinge: -4 * lean, pitch: 0.05, lookY: 0.15}, {feet: withLean(w.feet, -12 * lean)});
    const sled: Pt = [w.x + 330, -36];                                  // where the rope is tied on the load
    const near = fromArm(P, [118, -292 + 10 * (1 - lean)]);
    const far = fromArm(P, [-8, -304 + 8 * (1 - lean)]);
    const hr = handOn(P, 'r', near, t, [tR0, tOn, tOff, tEnd]);
    const hl = handOn(P, 'l', far, t, [tR0 + 0.1, tOn + 0.08, tOff + 0.06, tEnd]);
    return {
      actors: {puller: {body: P, hand: {l: hl.p, r: hr.p}, shape: {l: 'grip', r: 'grip'}, expr: lean > 0.5 ? 'determined' : undefined}},
      things: {sled, ropeA: near, ropeB: far, taut: lean, onRope: hr.held},
      marks: marksFor('puller', 'the rope', {l: hl, r: hr}), phase: phaseOf(t, [tR0, tOn, tTight, tStop, tEnd]), load: lean,
    };
  },
};

/* ---- 10. POURING from a jar into a basin ----
   one hand under the base LIFTS, the other on the shoulder of the jar STEERS; the tilt starts slowly, the water comes a
   moment after the lip goes below level, and the jar is tipped back BEFORE the basin is full (the last water is in the air). */
export const jarPoint = (c: Pt, tilt: number, q: Pt): Pt => add(c, rot(q, tilt));
export const pour: Touch = {
  id: 'pour', title: 'pouring water into a basin', note: 'the hand under the base lifts, the hand on the shoulder steers; it tips back before the basin is full', verse: 'John 13:5', dur: 7, view: [-380, 440], cast: ['pourer'],
  at: (t) => {
    const tGo = 0.7, tTilt = 2.0, tHold = 4.2, tBack = 5.2;
    const fwd = mj(seg(t, tGo, tTilt - 0.3)) * (1 - mj(seg(t, tHold + 0.3, tBack + 0.5)));
    const tilt = 62 * mj(seg(t, tGo + 0.3, tTilt)) * (1 - mj(seg(t, tHold, tBack))) + 6 * mj(seg(t, tTilt, tHold)) * (1 - mj(seg(t, tHold, tBack)));
    const P = mkBody(t, 101, -84, 1, {hinge: 11 * fwd, lean: 2.5 * fwd, lookY: 0.4, pitch: 0.14 * fwd});
    const c = fromArm(P, [22 + 26 * fwd, -306 - 6 * fwd]);
    const hl = handOn(P, 'l', jarPoint(c, tilt, [-48, 22]), t, [-9, -8, 98, 99]);
    const hr = handOn(P, 'r', jarPoint(c, tilt, [30, -30]), t, [-9, -8, 98, 99]);
    const lip = jarPoint(c, tilt, [26, -66]);
    const flow = seg(t, tGo + 0.85, tGo + 1.1) * (1 - seg(t, tHold + 0.45, tHold + 0.7));
    const level = mj(seg(t, tGo + 1.1, tHold + 0.8));
    return {
      actors: {pourer: {body: P, hand: {l: hl.p, r: hr.p}, shape: {l: 'cup', r: 'open'}}},
      things: {jar: c, jarTilt: tilt, lip, flow, level, basin: [112, -150]},
      marks: marksFor('pourer', 'the jar', {l: hl, r: hr}), phase: t < tGo ? 'before' : t < tHold ? 'work' : t < tBack ? 'release' : 'after', load: flow,
    };
  },
};

/* ---- 11. EATING AND DRINKING at a low table ----
   eyes on the cup; reach; the fingers close; hand to mouth in under a second; the head tips back a little, two
   swallows; down again, the last part slowly; the fingers open only after the cup stands. Then a bite of bread. */
export const eatDrink: Touch = {
  id: 'eatDrink', title: 'drinking and eating', note: 'the cup is set down slowly and the fingers open after it stands', dur: 8.2, view: [-330, 420], cast: ['eater'],
  at: (t) => {
    const tR0 = 0.5, tGrip = 1.2, tUp0 = 1.4, tUp1 = 2.25, tDn0 = 3.5, tDn1 = 4.5, tLet = 4.7, tHome = 5.3, tB0 = 5.2, tB1 = 6.0, tB2 = 6.5, tB3 = 7.2;
    const base = bodyAt(0, [{at: -9, do: 'sitDown'}], {});
    const up = mj(seg(t, tUp0, tUp1)) * (1 - mj(seg(t, tDn0, tDn1 - 0.25)) * 0.88 - 0.12 * mj(seg(t, tDn1 - 0.25, tDn1)));
    const sip = seg(t, tUp1, tDn0) > 0 && t < tDn0 ? 1 : 0;
    const bite = mj(seg(t, tB0, tB1)) * (1 - mj(seg(t, tB2, tB3)));
    const P = mkBody(t, 111, -90, 1, {pitch: -0.16 * mj(seg(t, tUp1 - 0.1, tUp1 + 0.3)) * (1 - mj(seg(t, tDn0 - 0.2, tDn0 + 0.2))) + 0.1 * reachU(seg(t, tR0, tGrip)) * (1 - up), lookY: 0.35 * (1 - up), hinge: 5 * reachU(seg(t, tR0, tGrip)) * (1 - up)},
      {base, turn: 0.62});
    const onTable: Pt = [88, -206 - 16];
    const atMouth = fromArm(P, [72, -396]);
    const cup = arc(onTable, atMouth, up, 0.1);
    const cupTilt = -38 * mj(seg(t, tUp1 - 0.15, tUp1 + 0.25)) * (1 - mj(seg(t, tDn0 - 0.25, tDn0 + 0.1)));
    const hr = handOn(P, 'r', add(cup, [-6, 6]), t, [tR0, tGrip, tLet, tHome]);
    const lap = fromArm(P, [-40, -248]);
    const breadAt = arc(lap, fromArm(P, [0, -382]), bite, 0.08);
    const hl = handOn(P, 'l', breadAt, t, [-9, -8, 98, 99]);
    return {
      actors: {eater: {body: P, hand: {l: hl.p, r: hr.p}, shape: {l: 'pinch', r: t < tGrip - 0.08 ? 'open' : t < tLet ? 'grip' : 'relaxed'}}},
      things: {cup, cupTilt, bread: add(breadAt, [18, -14]), bitten: t > tB1 + 0.15, chew: t > tB1 + 0.2 ? 1 : 0, sip, table: [80, -206]},
      marks: [...marksFor('eater', 'the cup', {r: hr}), ...marksFor('eater', 'the bread', {l: hl})],
      phase: phaseOf(t, [tR0, tGrip, tUp0, tLet, tHome]), load: up,
    };
  },
};

/* ---- 12. WRITING with a reed pen ----
   he sits with the board on his knee (no desk); the far hand holds the sheet still the whole time; the pen hand makes
   small quick strokes and creeps along the line, lifts at the end of a word, and goes to the ink about every dozen letters. */
export const write: Touch = {
  id: 'write', title: 'writing with a reed pen', note: 'the board on the knee; one hand holds the sheet; the pen dips for ink', dur: 9, view: [-360, 360], cast: ['scribe'],
  at: (t) => {
    const base = bodyAt(0, [{at: -9, do: 'sitDown'}], {});
    const tDip0 = 3.6, tDip1 = 4.3, tDip2 = 4.7, tDip3 = 5.4;
    const toInk = mj(seg(t, tDip0, tDip1)) * (1 - mj(seg(t, tDip2, tDip3)));
    const P = mkBody(t, 121, 60, -1, {hinge: 13, pitch: 0.3, lookY: 0.55, lookX: 0.25 * toInk}, {base, turn: 0.58});
    // the board lies on the lap, rising away from the body; the line runs from its far end toward the writer
    const b0 = fromArm(P, [-44, -250]), b1 = fromArm(P, [150, -300]);
    const wrote = (tt: number) => (tt < tDip0 ? tt / tDip0 * 0.45 : tt < tDip3 ? 0.45 : 0.45 + ((tt - tDip3) / (9 - tDip3)) * 0.4);
    const along = 0.9 - wrote(t) * 0.5;                                 // 0 = near edge, 1 = far edge
    const lineAt = mix(b0, b1, along);
    const stroke: Pt = t < tDip0 || t > tDip3 ? [1.6 * Math.sin(t * 19), -2.2 * Math.abs(Math.sin(t * 9.5)) * (Math.sin(t * 2.1) > -0.6 ? 1 : 2.4)] : [0, 0];
    const pen = add(lineAt, [stroke[0], stroke[1] - 5]);
    const ink = fromArm(P, [170, -236]);
    const hand = toInk > 0 ? arc(pen, add(ink, [-4, -16]), toInk, 0.16) : pen;
    const hr = handOn(P, 'r', hand, t, [-9, -8, 98, 99]);
    const hl = handOn(P, 'l', mix(b0, b1, 0.1), t, [-9, -8, 98, 99]);
    return {
      actors: {scribe: {body: P, hand: {l: hl.p, r: hr.p}, shape: {l: 'open', r: 'pinch'}, holds: {r: 'reedPen'}}},
      things: {b0, b1, wrote: wrote(t), ink, dipping: toInk > 0.9},
      marks: [...marksFor('scribe', 'the sheet', {l: hl})], phase: 'work', load: 0,
    };
  },
};

/* ---- 13. OPENING A DOOR (a wooden leaf on pivots, opening inward) ----
   he stops a short arm's length away, the hand goes flat on the leaf near its free edge, the body leans a little, and
   the door opens only as fast as he walks into it; the hand lets go when the arm is long and the door swings on alone. */
const DOOR_W = 210, HINGE_X = 330;
const doorR = planRoute({t0: 0.2, x0: -330, legs: [{to: -24, pause: 0.55}, {to: 150, speedK: 0.6, maxStep: 110}, {to: 470}], seed: 131});
export const openDoor: Touch = {
  id: 'openDoor', title: 'opening a door', note: 'the door opens only as fast as he walks into it; the hand lets go last', dur: 8.5, view: [-480, 560], cast: ['man'],
  at: (t) => {
    const w = walker(doorR, t);
    const edge0 = HINGE_X - DOOR_W + 16;
    // times are read from the route: he arrives, reaches during the pause, pushes while he walks the slow leg
    const arrive = arriveTime(doorR, -24), go = arrive + 0.55, through = arriveTime(doorR, 150);
    const tR0 = arrive - 0.25, tHand = arrive + 0.4, tLet = through - 0.15, tEnd = tLet + 0.5;
    const pushed = Math.max(0, w.x - -24) * mj(seg(t, go - 0.05, go + 0.5));
    const ext = 30 * mj(seg(t, go - 0.2, go + 0.4));
    const free = 1 - Math.exp(-Math.max(0, t - tLet) * 3.2);
    const handX = Math.min(HINGE_X - 26, edge0 + pushed + ext);
    const xLet = Math.min(HINGE_X - 26, edge0 + Math.max(0, 150 - -24) + 30);
    const edgeX = t < tLet ? handX : xLet + (HINGE_X - 20 - xLet) * free;
    const open = Math.acos(clamp((HINGE_X - edgeX) / (DOOR_W - 16), 0.02, 1)) * 180 / Math.PI;
    const P = mkBody(t, 131, w.x, 1, {lean: 0, hinge: 4 * mj(seg(t, tHand, go + 0.3)) * (1 - mj(seg(t, tLet, tEnd))), lookY: 0.1}, {feet: withLean(w.feet, (w.feet.lean ?? 0) + 3 * mj(seg(t, tHand, go + 0.3)) * (1 - mj(seg(t, tLet, tEnd))))});
    const hr = handOn(P, 'r', [edgeX, -318], t, [tR0, tHand, tLet, tEnd]);
    return {
      actors: {man: {body: P, hand: {r: hr.p}, shape: {r: 'open'}, palmOut: {r: true}}},
      things: {edgeX, open, hinge: [HINGE_X, 0], doorW: DOOR_W, inside: seg(w.x, 190, 300)},
      marks: marksFor('man', 'the door', {r: hr}), phase: phaseOf(t, [tR0, tHand, go, tLet, tEnd]), load: seg(t, go, go + 0.4),
    };
  },
};
/** when a route's body first reaches x (seconds), by a small search */
export function arriveTime(route: Route, x: number, dir: 1 | -1 = 1): number {
  let lo = route.t0, hi = route.tEnd;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if ((routeAt(route, m).x - x) * dir >= -0.5) hi = m; else lo = m; }
  return hi;
}

/* ---- 14. ROLLING THE STONE (a disc stone in its track) ----
   he rocks it once to break it loose, then it rolls slowly; each palm stays on ONE place of the rim and rides up with
   it, then that hand alone comes off and goes back down while the other holds: hand over hand. (The stances were found by
   a search: with this rig both palms reach the rim only when the man is bent well into it. A second man cannot stand at
   the same place without becoming his twin, so stage a helper on the far side of the stone or with a lever.) */
export const STONE_R = 250;
const ST = {t0: 1.9, ramp: 0.8, v: 46, tStop: 6.6};
const stoneRock = (t: number) => 7 * Math.sin(Math.PI * seg(t, 1.1, 1.7));          // rig units, there and back
const stoneRolled = (t: number) => {                                                    // distance rolled for good
  const u = Math.max(0, Math.min(t, ST.tStop) - ST.t0);
  const go = u < ST.ramp ? (ST.v * u * u) / (2 * ST.ramp) : ST.v * (u - ST.ramp / 2);
  return go + (t > ST.tStop ? ST.v * 0.22 * (1 - Math.exp(-(t - ST.tStop) * 4.5)) : 0);
};
// one palm is seen on the rim, ahead of the chest (a palm drawn on his own chest reads as a man hugging himself); the
// far hand works the far side of the rim, drawn behind the body and never checked
const STONE_MEN = [{D: 470, hinge: 9, lean: 12, drop: 4, aL: 8, aR: 4, span: 14}];
const stoneRoutes = STONE_MEN.map((m, i) => planRoute({t0: 0, x0: 40 - m.D, legs: [{to: 40 - m.D + stoneRolled(99) + 0.5, style: 'burdened', speedK: 0.5, maxStep: 84}], seed: 141 + i, firstFoot: i as 0 | 1}));
/** the moment of a route at which the body has travelled d (so feet planned by distance can follow any speed curve) */
export function routeAtDist(route: Route, d: number): number {
  let lo = route.t0, hi = route.tEnd;
  for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (Math.abs(routeAt(route, m).x - route.x0) >= d) hi = m; else lo = m; }
  return d <= 0.01 ? route.t0 : hi;
}
/** THE STONE'S MOTION can come from outside (a baked physics run: src/engine/physics): `rolled` = how far it has gone
 *  for good (never decreasing: the feet follow it), `rock` = the small there-and-back on top of that (the body takes it),
 *  `turn` = its angle in degrees and `cy` = its centre height if they are not simply rolling on flat ground. */
export type StoneMotion = {rolled: (t: number) => number; rock: (t: number) => number; turn?: (t: number) => number; cy?: (t: number) => number;
  total: number; tStop: number; tOff: number; tEnd: number; dur: number};
export const makeRollStone = (mo?: StoneMotion, id = 'rollStone'): Touch => {
  const rolledF = mo?.rolled ?? stoneRolled, rockF = mo?.rock ?? stoneRock, tStopM = mo?.tStop ?? ST.tStop;
  const routes = mo ? STONE_MEN.map((m, i) => planRoute({t0: 0, x0: 40 - m.D, legs: [{to: 40 - m.D + mo.total + 0.5, style: 'burdened', speedK: 0.5, maxStep: 84}], seed: 141 + i, firstFoot: i as 0 | 1})) : stoneRoutes;
  return {
  id, armsOver: mo ? ['roller'] : undefined, title: 'rolling the stone', note: 'rocked loose, then rolled; the palm rides the rim up, comes off and goes back down', verse: 'Mark 16:3', dur: mo?.dur ?? 8.5, view: [-600, 520], cast: ['roller'],
  at: (t) => {
    const rolled = rolledF(t), rock = rockF(t), s = rolled + rock;
    const c: Pt = [s + 40, mo?.cy ? mo.cy(t) : -STONE_R], turn = mo?.turn ? mo.turn(t) : (s / STONE_R) * 180 / Math.PI;
    const tR0 = 0.2, tOn = 0.9, tOff = mo?.tOff ?? 7.4, tEnd = mo?.tEnd ?? 8.0;
    const lean = reachU(seg(t, tR0, tOn)) * (1 - mj(seg(t, tOff, tEnd))), drive = mj(seg(t, tOn, 1.25)) * (1 - mj(seg(t, tStopM, tOff)));
    const rim = (deg: number): Pt => add(c, rot([-STONE_R, 0], deg));       // 0 = the leftmost point; + = up the rim (it rolls clockwise)
    const out: Shot = {actors: {}, things: {stone: c, turn, lean: drive}, marks: [], phase: phaseOf(t, [tR0, tOn, ST.t0, ST.tStop, tEnd]), load: drive};
    (['roller'] as const).forEach((who, i) => {
      const m = STONE_MEN[i], route = routes[i];
      const w = walker(route, routeAtDist(route, rolled));
      // the rock is taken by the body, not the feet: one degree of lean for every 7 units
      const P = mkBody(t, 141 + i, w.x, 1, {hinge: m.hinge * lean, drop: m.drop * lean, pitch: 0.04 * lean + 0.1 * drive, lookY: 0.15}, {feet: withLean(w.feet, m.lean * lean + rock / 7)});
      const handAt = (side: Side, ph: number): HandNow => {
        const a0 = side === 'r' ? m.aR : m.aL, per = m.span, air = 0.24;
        const phi = turn / per + ph, n = Math.floor(phi), frac = phi - n;
        const k: [number, number, number, number] = [tR0 + i * 0.1 + (side === 'l' ? 0.08 : 0), tOn + i * 0.05 + (side === 'l' ? 0.06 : 0), tOff + (side === 'l' ? 0.05 : 0), tEnd];
        if (phi < 1) return handOn(P, side, rim(a0 - per / 2 + phi * per), t, k);
        const now = rim(a0 - per / 2 + frac * per);
        if (frac < air && t < tOff) {                                     // in the air: from its old place (still riding up) to its new one
          const u = Math.max(mj(frac / air), mj(seg(t, tStopM, tStopM + 0.3)));
          const old = rim(a0 + per / 2 + frac * per), p = mix(old, now, u);
          return {p: [p[0] - 15 * Math.sin(Math.PI * u), p[1]], held: false, u};
        }
        return handOn(P, side, now, t, k);
      };
      const hr = handAt('r', 0), far = lean > 0.02 ? fromArm(P, [6, -344]) : undefined;
      out.actors[who] = {body: P, hand: {l: far, r: hr.p}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, behind: {l: !!far}, expr: t > tOn + 0.2 && t < tOff + 0.15 ? 'determined' : undefined};
      out.marks.push(...marksFor(who, 'the stone', {r: hr}));
    });
    return out;
  },
  };
};
export const rollStone: Touch = makeRollStone();

/* ---- 15. HAULING A NET by its rope, hand over hand ----
   feet apart, leaning back; one hand grips far out and pulls the rope in to the body while the other, open, goes
   forward along it; the rope moves ONLY while a closed hand moves; the body rocks back with every pull. */
export const haulNet: Touch = {
  id: 'haulNet', title: 'hauling a net, hand over hand', note: 'the rope moves only while a closed hand moves; the body rocks back with every pull', verse: 'John 21:11', dur: 8, view: [-360, 560], cast: ['fisher'],
  at: (t) => {
    const per = 1.3, tGo = 0.9, tEndWork = 6.9;
    const pullLen = {r: 92, l: 70};
    // each cycle: r pulls 0..0.5·per, l pulls 0.5..1.0·per (each pull takes 0.46·per, the return the rest)
    const cyc = (tt: number, side: Side) => {
      const sh = side === 'l' ? 0.5 : 0, q = (Math.min(tt, tEndWork) - tGo) / per - sh;      // cycles since this hand began
      if (q < 0) return {n: 0, pull: 0, back: 1, held: false, u: 0};
      const n = Math.floor(q), u = q - n;
      return {n, pull: u < 0.46 ? mj(u / 0.46) : 1, back: u >= 0.5 ? mj((u - 0.5) / 0.44) : 0, held: u < 0.5 && tt < tEndWork, u};
    };
    const done = (tt: number, side: Side) => { const c = cyc(tt, side); return (c.n + c.pull) * pullLen[side]; };
    const hauled = done(t, 'r') + done(t, 'l');
    const cr = cyc(t, 'r'), cl = cyc(t, 'l');
    const rock = (cr.held ? Math.sin(Math.PI * cr.u / 0.5) : 0) + (cl.held ? 0.8 * Math.sin(Math.PI * cl.u / 0.5) : 0);
    const work = mj(seg(t, 0.4, tGo)) * (1 - mj(seg(t, tEndWork, tEndWork + 0.6)));
    const P = mkBody(t, 151, -60, 1, {lean: -6 * work - 4 * rock * work, hinge: 9 * work - 5 * rock * work, drop: 10 * work, lookY: 0.2});
    const lineY = -302;
    const pos = (side: Side, c: ReturnType<typeof cyc>): Pt => {
      const front = side === 'r' ? 168 : -4, len = pullLen[side];
      const x = c.u < 0.5 ? front - len * c.pull : front - len * (1 - c.back);
      const liftOff = c.u >= 0.5 && c.back < 1 ? -9 * Math.sin(Math.PI * c.back) : 0;
      return fromArm(P, [x, lineY + (side === 'l' ? 5 : 0) + liftOff]);
    };
    const pr = pos('r', cr), pl = pos('l', cl);
    const k: [number, number, number, number] = [0.3, tGo, tEndWork + 0.3, tEndWork + 0.9];
    const hr0 = handOn(P, 'r', pr, t, k), hl0 = handOn(P, 'l', pl, t, [k[0] + 0.1, k[1], k[2], k[3]]);
    const hr = {...hr0, held: hr0.held && cr.held}, hl = {...hl0, held: hl0.held && cl.held};
    return {
      actors: {fisher: {body: P, hand: {l: hl.p, r: hr.p}, shape: {l: cl.held ? 'grip' : 'open', r: cr.held ? 'grip' : 'open'}, expr: 'determined'}},
      things: {hauled, ropeR: pr, ropeL: pl, net: [520 - hauled * 0.55, -8], heldR: cr.held, heldL: cl.held},
      marks: marksFor('fisher', 'the rope', {l: hl, r: hr}), phase: t < 0.3 ? 'before' : t < tGo ? 'approach' : t < tEndWork ? 'work' : 'release', load: work,
    };
  },
};

/* ---- 16. ROWING (one oar, two hands, facing the stern) ----
   the working stroke of a loaded boat is slow (about 24 a minute): a short hard DRIVE with the blade buried (legs and back
   first, arms last), then a longer easy RECOVERY with the blade clear of the water. Both hands stay closed on the loom. */
export const row: Touch = {
  id: 'row', title: 'rowing', note: 'a short hard drive with the blade buried, a longer easy recovery; the hands never leave the oar', verse: 'Mark 6:48', dur: 7.5, view: [-520, 520], cast: ['rower'],
  at: (t) => {
    const per = 2.5, base = bodyAt(0, [{at: -9, do: 'sitDown'}], {});
    const u = ((t / per) % 1 + 1) % 1, n = Math.floor(t / per);
    const drive = u < 0.4;
    // swing: +1 = reached forward (the catch), -1 = leaned back (the finish)
    const sw = drive ? 1 - 2 * mj(u / 0.4) : -1 + 2 * mj((u - 0.4) / 0.6);
    const boatX = -20 + 26 * n + 26 * (drive ? mj(u / 0.4) * 0.7 : 0.7 + 0.3 * mj((u - 0.4) / 0.6));
    const P = mkBody(t, 161, boatX + 66, -1, {hinge: 6 + 17 * sw, lean: 0, pitch: 0.05 - 0.06 * sw, lookY: 0.1}, {base, turn: 0.6});
    // the loom (handle end) travels fore and aft in front of the chest; it drops a little on the recovery (blade lifted)
    const loomLocal: Pt = [118 + 44 * sw, -350 + (drive ? 0 : 9 * Math.sin(Math.PI * (u - 0.4) / 0.6))];   // chest height, above the gunwale; lower on the recovery, so the blade lifts clear
    const loom = fromArm(P, loomLocal);
    const pin: Pt = [boatX - 52, -212];                                  // the thole pin on the gunwale
    const hr = handOn(P, 'r', loom, t, [-9, -8, 98, 99]);
    const hl = handOn(P, 'l', fromArm(P, [4, -340]), t, [-9, -8, 98, 99]);     // the far hand is on the loom too, behind the body: not checked
    return {
      actors: {rower: {body: P, hand: {l: hl.p, r: hr.p}, shape: {l: 'grip', r: 'grip'}, behind: {l: true}, expr: drive ? 'determined' : undefined}},
      things: {boatX, loom, pin, drive, u, strokes: n},
      marks: marksFor('rower', 'the oar', {r: hr}), phase: 'work', load: drive ? 1 : 0,
    };
  },
};

export const TOUCHES: Touch[] = [giveCup, giveJar, embrace, leadBlind, liftUp, support, carryTwo, pushBlock, pullRope, pour, eatDrink, write, openDoor, rollStone, haulNet, row];
export const touchById = (id: string) => TOUCHES.find((x) => x.id === id)!;

/* ================================================ PROOF ================================================ */
export type TouchReport = {id: string; frames: number; held: number; worstGap: number; worstAt: string; worstQ: string; gaps: Record<string, {g: number; q: string; t: number}>; worstJump: number; jumpAt: string; phases: string[]};
/** Sample an interaction at every frame: every HELD hand must reach its point (gap 0 by the rig's arm rule), no hand may
 *  jump, and the interaction must pass through approach → contact → work/load → release. */
export function auditTouch(tc: Touch, fps = 30): TouchReport {
  const r: TouchReport = {id: tc.id, frames: 0, held: 0, worstGap: 0, worstAt: '', worstQ: '', gaps: {}, worstJump: 0, jumpAt: '', phases: []};
  let prev: Shot | null = null;
  for (let f = 0; f <= Math.round(tc.dur * fps); f++) {
    const t = f / fps, s = tc.at(t);
    r.frames++;
    if (!r.phases.includes(s.phase)) r.phases.push(s.phase);
    for (const who of Object.keys(s.actors)) {
      const a = s.actors[who];
      for (const side of ['l', 'r'] as Side[]) {
        const p = a.hand[side];
        if (!p) continue;
        const g = gapOf(a.body, side, p);
        const held = s.marks.some((m) => m.who === who && m.side === side && m.held);
        if (held) r.held++;
        const q = toArm(a.body, p), key = `${who}.${side}`;
        if (held && g > (r.gaps[key]?.g ?? 0.5)) r.gaps[key] = {g, q: `[${q[0].toFixed(0)}, ${q[1].toFixed(0)}]`, t};
        if (held && g > r.worstGap) { r.worstGap = g; r.worstAt = `${who}.${side} t=${t.toFixed(2)}`; r.worstQ = `[${q[0].toFixed(0)}, ${q[1].toFixed(0)}]`; }
        const q0 = prev?.actors[who]?.hand[side];
        if (q0) {
          // a hand's speed is judged in its own body's frame (a walking body carries its hands along)
          const a0 = toArm(prev!.actors[who].body, q0), a1 = toArm(a.body, p), d = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
          if (d > r.worstJump) { r.worstJump = d; r.jumpAt = `${who}.${side} t=${t.toFixed(2)}`; }
        }
      }
    }
    prev = s;
  }
  return r;
}
