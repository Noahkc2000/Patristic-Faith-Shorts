/* =====================================================================================================================
   Balance — where the body's weight is, what holds it up, and how the body moves to stay up. Body-motion upgrade T1,
   2026-12-18. OPT-IN (pure functions; a scene applies the results to <CharacterRig>/<Person> through x, a rotation about the
   feet (`<g transform>`), `tilt` and `headAdd`, or to a new rig).

   PLAIN WORDS: a real person is a stack of heavy parts balanced on two feet. When an arm reaches forward, or a heavy jar is
   carried in front, the WHOLE body leans back a little so the weight stays over the feet. Before a foot lifts, the hips first
   slide over the other foot. These small moves are what makes a figure look like it has weight instead of being a paper
   cut-out. This module computes them from the pose, so nobody has to guess.

   SOURCES (numbers): segment masses — D. A. Winter, "Biomechanics and Motor Control of Human Movement" (Dempster data):
   head+neck 8.1 %, trunk 49.7 %, upper arm 2.8 %, forearm 1.6 %, hand 0.6 %, thigh 10 %, shank 4.65 %, foot 1.45 % (each
   side). Standing COM ≈ 55 % of height. Balance strategies: ankle (small sway) → hip (bigger, faster) → stepping (Horak &
   Nashner 1986). Weight shift before a step: anticipatory postural adjustment ≈ 0.15–0.25 s, the hips travel over the stance
   foot (~5–8 cm) BEFORE the swing foot lifts (gait-initiation literature; animation-physics 01 Part G).
   Quiet-standing sway: ~0.5–1 cm at 0.2–0.5 Hz.
   RIG UNITS: <Person> (feet y 0, hips −236, shoulders −405, head −545; +x = the side the character faces; ≈ 400 u per metre).
   ===================================================================================================================== */
import {ikLimited} from '../../characters/Person';
import {followKeys, SOParams, SO_PRESETS} from './SecondOrder';

export type Vec2 = [number, number];

/** Winter / Dempster segment masses as fractions of the body (one side for the paired limbs). */
export const SEGMENT_MASS = {head: 0.081, trunk: 0.497, upperArm: 0.028, forearm: 0.016, hand: 0.006, thigh: 0.1, shank: 0.0465, foot: 0.0145} as const;
/** where along a segment its mass centre sits (from the proximal joint), Winter */
export const SEGMENT_COM = {upperArm: 0.436, forearm: 0.43, thigh: 0.433, shank: 0.433} as const;

export type Mass = {pos: Vec2; m: number};
/** centre of mass of point masses */
export function comOf(parts: Mass[]): Vec2 {
  let M = 0, x = 0, y = 0;
  for (const p of parts) { M += p.m; x += p.pos[0] * p.m; y += p.pos[1] * p.m; }
  return M > 0 ? [x / M, y / M] : [0, 0];
}

export type RigPose = {
  /** explicit hand targets (upper-body frame); default = the rig's rest */
  hands?: {l: Vec2; r: Vec2};
  /** forward bend of the upper body at the hips (deg, + toward the facing side) */
  hinge?: number;
  /** how far the hips have sunk (kneel 104, sit 84) */
  drop?: number;
  /** head offset (rig units) */
  head?: Vec2;
  /** a carried load: where (rig units, upper-body frame) and how heavy relative to the body (jar of water ≈ 0.15–0.25,
   *  a child ≈ 0.25, a crossbeam ≈ 0.5, a lamp ≈ 0.01) */
  load?: {pos: Vec2; rel: number};
  build?: number;
  roundShoulders?: boolean;
};

const REST: {l: Vec2; r: Vec2} = {l: [-92, -217], r: [92, -217]};
const HIP_Y = -236;
const rot = (p: Vec2, c: Vec2, deg: number): Vec2 => {
  const a = (deg * Math.PI) / 180, x = p[0] - c[0], y = p[1] - c[1];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};

/** The body's centre of mass for a rig pose (rig units, feet at the origin, BEFORE any whole-body lean). The arms are solved
 *  with the rig's own ikLimited so the elbows are where the drawing puts them. */
export function rigCOM(p: RigPose = {}): {com: Vec2; parts: Mass[]} {
  const b = p.build ?? 1, sx = (p.roundShoulders ? 94 : 80) * b, drop = p.drop ?? 0, hinge = p.hinge ?? 0;
  const hands = p.hands ?? REST;
  const up = (q: Vec2): Vec2 => rot([q[0], q[1] + drop], [0, HIP_Y + drop], hinge);   // upper body: sunk, then bent at the hips
  const parts: Mass[] = [];
  const S = SEGMENT_MASS;
  parts.push({pos: up([0, -330]), m: S.trunk});
  parts.push({pos: up([(p.head?.[0] ?? 0), -545 + (p.head?.[1] ?? 0)]), m: S.head});
  for (const side of [-1, 1] as const) {
    const sh: Vec2 = [side * sx, -405];
    const h = side < 0 ? hands.l : hands.r;
    const {E, H} = ikLimited(sh, h, side, true);
    parts.push({pos: up([sh[0] + (E[0] - sh[0]) * SEGMENT_COM.upperArm, sh[1] + (E[1] - sh[1]) * SEGMENT_COM.upperArm]), m: S.upperArm});
    parts.push({pos: up([E[0] + (H[0] - E[0]) * SEGMENT_COM.forearm, E[1] + (H[1] - E[1]) * SEGMENT_COM.forearm]), m: S.forearm});
    parts.push({pos: up(H as Vec2), m: S.hand});
    // legs: standing straight; kneeling folds the shank under (its mass moves back to the knee line)
    const lx = side * 36;
    const kneel = Math.min(1, drop / 104);
    parts.push({pos: [lx, -175 + drop * 0.55], m: S.thigh});
    parts.push({pos: [lx - 20 * kneel, -66 + drop * 0.3], m: S.shank});
    parts.push({pos: [lx + 18, -6], m: S.foot});
  }
  if (p.load) parts.push({pos: up(p.load.pos), m: p.load.rel});
  return {com: comOf(parts), parts};
}

export type Support = {
  /** the support interval along x (rig units): balance needs the COM's x inside it */
  min: number; max: number;
  /** what holds the body up */
  kind: 'twoFeet' | 'oneFoot' | 'kneel' | 'sit' | 'hands+knees';
};
/** The base of support (along the screen x axis) for a stance. `view`: 'front' = feet side by side (±52 + half a foot
 *  width), 'side' = 3/4 / profile, where the support runs heel → toe of the planted feet. `feet` overrides (world x of each
 *  foot centre, e.g. from Gait.footLock). */
export function supportOf(stance: Support['kind'], o: {view?: 'front' | 'side'; feet?: {l: number; r: number}; standOn?: 'l' | 'r'} = {}): Support {
  const side = o.view === 'side';
  const heel = side ? -22 : -26, toe = side ? 58 : 26;            // a foot's extent around its centre (rig units)
  const fl = o.feet?.l ?? (side ? -10 : -52), fr = o.feet?.r ?? (side ? 10 : 52);
  if (stance === 'oneFoot') { const f = o.standOn === 'l' ? fl : fr; return {min: f + heel, max: f + toe, kind: stance}; }
  if (stance === 'kneel') return {min: Math.min(fl, fr) - (side ? 80 : 60), max: Math.max(fl, fr) + (side ? 40 : 60), kind: stance};
  if (stance === 'sit') return {min: -110, max: 110, kind: stance};
  if (stance === 'hands+knees') return {min: -150, max: 200, kind: stance};
  return {min: Math.min(fl, fr) + heel, max: Math.max(fl, fr) + toe, kind: stance};
}

export type BalanceFix = {
  /** horizontal COM error before the fix (rig units, + = past the front edge) */
  error: number;
  /** what a real body does: 'none' · 'ankle' (lean the whole body a little) · 'hip' (push the hips the other way and bend) ·
   *  'step' (it cannot recover in place: take a step or grab something) */
  strategy: 'none' | 'ankle' | 'hip' | 'step';
  /** whole-body lean about the feet (deg, + toward the facing side): apply as rotate(lean·dir, footX, footY) */
  lean: number;
  /** hip push (rig units, + forward): apply as a translate of the upper body / root */
  hipShift: number;
  /** head counter-tilt to keep the eyes level (deg) */
  headTilt: number;
};

/** How the body corrects when its COM is near or past the edge of its support. `margin` keeps the COM inside by that many
 *  rig units (people keep a safety margin, ~15–25 % of the foot length). */
export function balanceFix(com: Vec2, sup: Support, o: {margin?: number; holy?: boolean} = {}): BalanceFix {
  const m = o.margin ?? 12;
  const lo = sup.min + m, hi = sup.max - m;
  const err = com[0] > hi ? com[0] - hi : com[0] < lo ? com[0] - lo : 0;
  if (err === 0) return {error: 0, strategy: 'none', lean: 0, hipShift: 0, headTilt: 0};
  const h = Math.max(120, -com[1]);                                // COM height above the feet
  const ankleMax = 28;                                             // ≈ 7 cm at 400 u/m: ankle strategy handles small errors
  if (Math.abs(err) <= ankleMax) {
    const lean = (-Math.atan2(err, h) * 180) / Math.PI;           // tip the whole body back over the feet
    return {error: err, strategy: 'ankle', lean, hipShift: 0, headTilt: -lean * 0.6};
  }
  if (Math.abs(err) <= 70) {
    // hip strategy: the hips go back, the chest forward (or the reverse) — the COM moves without tipping the head
    return {error: err, strategy: 'hip', lean: (-Math.atan2(Math.sign(err) * ankleMax, h) * 180) / Math.PI, hipShift: -(err - Math.sign(err) * ankleMax) * 1.25, headTilt: 0};
  }
  return {error: err, strategy: o.holy ? 'hip' : 'step', lean: (-Math.atan2(Math.sign(err) * ankleMax, h) * 180) / Math.PI, hipShift: -Math.sign(err) * 52, headTilt: 0};
}

/** COUNTER-LEAN FOR A LOAD: the whole-body lean (deg, negative = away from the load's side) that brings the combined COM
 *  back over the feet. A 20 % body-weight jar held 60 u in front ≈ −3°; a heavy beam on the shoulder hardly needs any. */
export function counterLean(load: {pos: Vec2; rel: number}, o: RigPose = {}, sup?: Support): number {
  const withLoad = rigCOM({...o, load}).com;
  const s = sup ?? supportOf('twoFeet', {view: 'side'});
  const centre = (s.min + s.max) / 2;
  const err = withLoad[0] - centre;
  const h = Math.max(120, -withLoad[1]);
  return Math.max(-14, Math.min(14, (-Math.atan2(err, h) * 180) / Math.PI));
}

/** REACH WITH BALANCE: a hand target farther than the arm alone reaches (beyond ~70 % of 189 u) needs the body to lean in.
 *  Returns the lean (deg about the feet) and the hips' push back so the COM stays over the feet — like a real person reaching
 *  for a cup across a table (the bottom goes back as the chest goes forward). */
export function reachLean(target: Vec2, side: -1 | 1, o: {build?: number; roundShoulders?: boolean; holy?: boolean} = {}): {lean: number; hipBack: number; hinge: number} {
  const sx = (o.roundShoulders ? 94 : 80) * (o.build ?? 1);
  const S: Vec2 = [side * sx, -405];
  const d = Math.hypot(target[0] - S[0], target[1] - S[1]);
  const comfy = 189 * 0.72;
  if (d <= comfy) return {lean: 0, hipBack: 0, hinge: 0};
  const extra = Math.min(140, d - comfy);
  const dirx = Math.sign(target[0] - S[0]) || 1;
  // the shoulder must travel `extra` toward the target: mostly a hip hinge (shoulder ≈ 170 u above the hips), the hips go back
  const hinge = Math.min(o.holy ? 18 : 35, (Math.asin(Math.min(1, extra / 170)) * 180) / Math.PI) * dirx;
  return {hinge, hipBack: -dirx * extra * 0.35, lean: dirx * Math.min(4, extra / 30)};
}

export type ShiftKey = {at: number; to: 'l' | 'r' | 'centre'; amount?: number};

/** WEIGHT-SHIFT PLAN — hips over a chosen foot at chosen times (a step, a reach, a long listen), moving with a heavy,
 *  critically damped spring. Returns the root's sideways shift (rig units; screen x in a front view), the whole-body lean
 *  about the feet, the hip/shoulder tilt pair a pelvis-capable rig can use (contrapposto: hips up on the standing side,
 *  shoulders the other way), and a head counter-tilt that keeps the eyes level. */
export function weightShift(keys: ShiftKey[], t: number, o: {so?: SOParams; holy?: boolean; footX?: number} = {}) {
  const foot = o.footX ?? 52, amtMax = (o.holy ? 0.55 : 0.75);
  const pos = (k: ShiftKey) => (k.to === 'centre' ? 0 : (k.to === 'l' ? -1 : 1) * foot * Math.min(amtMax, k.amount ?? 0.6));
  const ks: [number, number][] = [[-1e6, 0], ...keys.map((k) => [k.at, pos(k)] as [number, number])];
  const so = o.so ?? (o.holy ? SO_PRESETS.holy : SO_PRESETS.body);
  const {y: hipX, v} = followKeys(ks, t, so);
  const k = hipX / foot;                                           // −1..1: how far onto a foot
  return {
    hipX,
    lean: k * 1.4,                                                 // deg about the feet, toward the standing foot
    hipTilt: k * 5,                                                // the standing hip rises (deg) — for rigs with a pelvis
    shoulderTilt: -k * 3,                                          // the shoulders tilt the other way (contrapposto)
    headTilt: -k * 2.4,                                            // the head stays level
    speed: v,
  };
}

/** BEFORE EVERY STEP the hips go over the stance foot 5–7 frames before the swing foot lifts (anticipatory postural
 *  adjustment). Give the step-lift times and which foot lifts; returns ShiftKeys for weightShift(). */
export function preStepShifts(lifts: {at: number; foot: 'l' | 'r'}[], o: {lead?: number} = {}): ShiftKey[] {
  const lead = o.lead ?? 0.2;
  return lifts.map((s) => ({at: s.at - lead, to: s.foot === 'l' ? 'r' : 'l', amount: 0.8}));
}

/** QUIET STANDING SWAY: real people are never still — ~0.5–1 % of height at 0.2–0.5 Hz, two incommensurate sines so it
 *  never repeats visibly. Rig units (x) and deg (lean about the feet). Seeded. */
export function postureSway(t: number, seed = 0, o: {amp?: number} = {}): {x: number; lean: number} {
  const a = o.amp ?? 1, s = seed * 1.618;
  const x = (Math.sin(t * 2 * Math.PI * 0.23 + s) * 2.2 + Math.sin(t * 2 * Math.PI * 0.41 + s * 2.3) * 1.1) * a;
  return {x, lean: x * 0.06};
}

/** STANCE WIDTH by mood (rig units between the feet centres, front view; the rig default is ±52): fear/readiness widen,
 *  timid narrows. animation-physics 01 Part F. */
export const STANCE_WIDTH = {timid: 36, normal: 52, confident: 60, ready: 72, braced: 84} as const;
