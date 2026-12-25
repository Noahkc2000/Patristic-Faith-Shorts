/* REST ATTITUDES: how a standing person's FREE arms rest (top-tier people upgrade, 2026-12-24).
   Opt-in: <LampRig rest="natural"> or <LampstandStyle rest="natural">. Off = nothing changes.

   WHY. Counted on the four newest finals (docs/research/TOPTIER_2026-12/04_PEOPLE_DIAGNOSIS.md): in the shots where nobody
   holds or does anything, both arms hang straight down as mirror images of each other, on every person at once. Animators
   call that TWINNING and it is the first thing that makes a drawn figure read as a doll. `arms: 'real'` already offsets one
   hand, but by 5 to 10 rig units (3 to 6 px at our sizes): nobody can see it.

   WHAT. A free pair of arms takes one of three ATTITUDES. Each is a pair of hand places that are clearly not twins:
     hang    one hand in front of the thigh with the elbow a little bent, the other at the side (the default; holy figures
             get only this one, smaller)
     gather  one hand holds a fold of the robe at the front of the hip, the other hangs
     sling   one hand lies in the fold of the mantle at the chest, the other hangs. Only for a person who wears a mantle or
             a himation. It is the standing pose of draped figures in Greek and Roman portrait sculpture, so it also fits
             the period.
   The attitude is held for 12 to 20 seconds and then changes over 0.9 s on a smooth curve, the second hand a tenth of a
   second behind the first. (People watched in queues and streets kept one standing attitude for about 30 s on average, and
   93 % of attitudes lasted under a minute: J. W. Smith, "The Act of Standing", early 1950s. So inside a shot of a few seconds
   an attitude does not change; the first version changed every 7 to 11 s, which was busier than people are.) Which attitude, which hand and when all come from the person's `seed`, so three people in a row
   stand three ways and the same person stands the same way in every render.

   FROM BEHIND (`back`, stage 2, 2026-12-25): only `hang`. The hand that rests in front of the thigh is on the far side of the
   body, so the robe's edge hides part of it and its bent elbow stands a little out; the other hand hangs at the side.

   WHEN IT STAYS OUT OF THE WAY. Only when the scene has not given the arms anything to do: no `hands`, no `hold`, no named
   pose, no walk; from behind only when the style asks for it (`people="2027"`). A mannerism (hand to the chin, a rub of the hands) starts from the attitude and
   returns to it (the plan's `rest` hook), so nothing pops.

   LIMITS. Hands rest ON the body (back of the hand to the viewer), they do not grip cloth: no fold is drawn under the hand. The attitude does not know what the
   other people in the shot are doing: two neighbours can pick the same one (cast them with different seeds and look).
   It is NOT a substitute for giving hands a job (the six proofs, proof 2): it only makes doing nothing look human. */
import type {HandKind} from '../../characters/Person';

type Vec2 = [number, number];
export type RestAttitude = 'hang' | 'gather' | 'sling';
/** what a scene may pass as `rest`: 'natural' (the person picks by seed) or a fixed attitude / hand */
export type RestSpec = 'natural' | {attitude?: RestAttitude; side?: 'l' | 'r'};
export type RestOpts = {
  seed: number;
  /** holy figures: only `hang`, with a smaller difference between the hands */
  holy?: boolean;
  /** the person wears a mantle or himation (allows `sling`) */
  mantle?: boolean;
  /** body width (Person `build` times the proportion's build) */
  build?: number;
  /** fix the attitude and / or the acting hand ('l' = the rig's screen-left hand) instead of the seeded schedule */
  attitude?: RestAttitude;
  side?: 'l' | 'r';
  /** the figure is seen from behind: always `hang`, the acting hand partly hidden by the body */
  back?: boolean;
};
/** how the true-hand model draws a resting hand: `rest` = laid on the body, palm toward the body, so its BACK shows */
export type RestHand = {kind: 'rest' | 'relaxed'; palm?: [number, number]};
export type RestFrame = {hands: {l: Vec2; r: Vec2}; handShape: {l: HandKind; r: HandKind}; trueHand?: {l: RestHand; r: RestHand}; attitude: RestAttitude; from: RestAttitude;
  w: number; /** the hand that acts in this attitude */ acts: 'l' | 'r'; /** from behind: where the acting arm's elbow stands, just outside the robe */ elbow: Vec2};

const h01 = (a: number, b: number) => { const x = Math.sin(a * 127.1 + b * 311.7 + 74.7) * 43758.5453; return x - Math.floor(x); };
const mj = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * x * (x * (6 * x - 15) + 10); };

/** one attitude as two hand places (no drift). `d` = +1 when the acting hand is the rig's `r`, -1 when it is `l`. */
export function restPose(a: RestAttitude, d: number, seed: number, o: {holy?: boolean; build?: number; back?: boolean} = {}): {l: Vec2; r: Vec2; shape: {l: HandKind; r: HandKind};
  th?: {l: RestHand; r: RestHand}} {
  const b = o.build ?? 1, X0 = 94 * b, q = h01(seed, 11), q2 = h01(seed, 12);
  // the two ways a hand hangs: in FRONT of the thigh (elbow a little bent, so the hand is higher and further in) and at the SIDE
  const front: Vec2 = o.holy ? [X0 + 12, -225 - 3 * q] : [X0 + 1 + 7 * q, -231 - 7 * q2];
  const side: Vec2 = [X0 + 25, -216 - 2 * q];
  // seen from behind: the acting hand sits on the robe's edge (the body is drawn over its inner half), a little higher
  if (o.back) { const A: Vec2 = [d * (126 * b + 3 - 3 * q), -232 - (o.holy ? 0 : 7 * q2)], O: Vec2 = [-d * side[0], side[1]], sh: {l: HandKind; r: HandKind} = {l: 'relaxed', r: 'relaxed'}; return d > 0 ? {l: O, r: A, shape: sh} : {l: A, r: O, shape: sh}; }
  const act: Vec2 = a === 'gather' ? [X0 - 30 - 6 * q, -263 - 6 * q2] : a === 'sling' ? [30 * b + 8 * q, -336 - 8 * q2] : front;
  const other: Vec2 = a === 'hang' ? side : a === 'sling' ? [front[0] + 4, front[1] + 4] : side;
  const A: Vec2 = [d * act[0], act[1]], O: Vec2 = [-d * other[0], other[1]];
  const shape: {l: HandKind; r: HandKind} = {l: 'relaxed', r: 'relaxed'};
  // A hand that rests ON the body lies with its palm on the cloth: the viewer sees its BACK, fingers toward the middle of
  // the body (the same view the hand planner uses for a hand on the chest and for folded hands). The first sheet drew it
  // as an open palm, and an open palm at the chest or the belt reads as a wave or as begging, not as rest.
  const laid: RestHand | null = a === 'sling' ? {kind: 'rest', palm: [90, -74]} : a === 'gather' ? {kind: 'rest', palm: [90, -72]} : null;
  const th = laid ? (d > 0 ? {l: {kind: 'relaxed'} as RestHand, r: laid} : {l: laid, r: {kind: 'relaxed'} as RestHand}) : undefined;
  return d > 0 ? {l: O, r: A, shape, th} : {l: A, r: O, shape, th};
}

/** which attitude this person holds in the n-th stretch of time, and with which hand */
function pick(n: number, o: RestOpts): {a: RestAttitude; d: number} {
  const dom = h01(o.seed, 7) < 0.72 ? -1 : 1;                    // most people: the figure's own right hand (the rig's `l` on a front view)
  const d = o.side ? (o.side === 'r' ? 1 : -1) : h01(o.seed, 300 + n) < 0.8 ? dom : -dom;
  if (o.back) return {a: 'hang', d};
  if (o.attitude) return {a: o.attitude, d};                    // the scene chose: it knows what the person wears
  if (o.holy) return {a: 'hang', d};
  const raw = (k: number): RestAttitude => {
    const u = h01(o.seed, 40 + k);
    return o.mantle ? (u < 0.42 ? 'hang' : u < 0.7 ? 'sling' : 'gather') : u < 0.58 ? 'hang' : 'gather';
  };
  const a = raw(n);
  return {a: a !== 'hang' && a === raw(n - 1) ? 'hang' : a, d};   // never the same held attitude twice running
}

/** The rest at time t (seconds): hand places, hand shapes, and which attitude it is. A pure function of (t, options). */
export function restAt(t: number, o: RestOpts): RestFrame {
  const P = 12 + 8 * h01(o.seed, 3), off = P * h01(o.seed, 5);
  const fixed = !!o.attitude || !!o.back;
  const n = fixed ? 0 : Math.floor((t + off) / P), s = fixed ? 99 : t + off - n * P;
  const cur = pick(n, o), prev = fixed ? cur : pick(n - 1, o);
  const B = restPose(cur.a, cur.d, o.seed, o), A = restPose(prev.a, prev.d, o.seed, o);
  const u = mj(s / 0.9), uLate = mj((s - 0.1) / 0.9);
  // the hand that acts in the NEW attitude leads; the other follows a tenth of a second later
  const lead: 'l' | 'r' = cur.d > 0 ? 'r' : 'l';
  const mix = (k: 'l' | 'r'): Vec2 => {
    const w = k === lead ? u : uLate, a = A[k], b = B[k];
    // a hand that travels far swings out a little on the way (an arc, never a straight slide across the body)
    const far = Math.min(1, Math.hypot(b[0] - a[0], b[1] - a[1]) / 110), bow = 16 * far * Math.sin(Math.PI * w) * (k === 'r' ? 1 : -1);
    return [a[0] + (b[0] - a[0]) * w + bow, a[1] + (b[1] - a[1]) * w];
  };
  // the same slow breathing drift the rig's own rest has, so a resting hand is never frozen
  const dl = 2 * Math.sin(t * 1.3 + o.seed * 2), dr = 2 * Math.sin(t * 2.1 + o.seed);
  const L = mix('l'), R = mix('r');
  return {hands: {l: [L[0], L[1] + dl], r: [R[0], R[1] + dr]}, handShape: u > 0.5 ? B.shape : A.shape, trueHand: u > 0.5 ? B.th : A.th, attitude: cur.a, from: prev.a, w: u, acts: lead, elbow: [cur.d * (122 * (o.build ?? 1) + 26), -314]};
}

/** the rest as a function of time, for a mannerism plan's `rest` hook */
export const restHands = (o: RestOpts) => (t: number) => restAt(t, o).hands;

/** numbers for the self-test and the measure: how far from mirror twins a pair of hands is (rig units) */
export const twinGap = (h: {l: Vec2; r: Vec2}): number => Math.hypot(h.l[0] + h.r[0], h.l[1] - h.r[1]);
