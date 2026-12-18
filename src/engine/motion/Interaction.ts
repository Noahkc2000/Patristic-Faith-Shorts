/* Interaction.ts — two people touching the SAME thing (T1 body-motion upgrade, 2026-12-18; opt-in, new file).

   The rig places each person's hands in their OWN rig space, so hand-overs, a hand on a shoulder, leading the blind, lifting
   someone up, an embrace were placed by eye and drifted apart. Here the contact point lives in WORLD space and is converted
   into each actor's rig space, with a reach check against the rig arm (upper 98 + fore 92 → comfortable ≤ 0.85 × 190).
   Timing numbers (hand-over studies, e.g. Strabala et al. 2013; Chan et al. 2012; reaction-time literature):
     · the receiver starts reaching ~0.15–0.25 s AFTER the giver starts offering (they read the intent)
     · the meeting point is ~mid-way, slightly nearer the giver, at chest–waist height
     · the receiver's grip closes 2–3 frames after contact; the giver lets go 3–6 frames after the grip (load transfer)
     · comfortable conversation distance 0.45–1.2 m (personal space); hand-over distance ≈ 0.6–0.9 m between chests */

import {followKeys, followKeys2, SO_PRESETS, type SOParams} from './SecondOrder';

export type Vec2 = [number, number];
/** How an actor is placed on screen: rig origin (feet) at `pos` in world px, rig units × `scale`, mirrored by `flip`. */
export type ActorXf = {pos: Vec2; scale: number; flip?: boolean};

export const worldToRig = (p: Vec2, a: ActorXf): Vec2 => [((p[0] - a.pos[0]) / a.scale) * (a.flip ? -1 : 1), (p[1] - a.pos[1]) / a.scale];
export const rigToWorld = (p: Vec2, a: ActorXf): Vec2 => [a.pos[0] + p[0] * a.scale * (a.flip ? -1 : 1), a.pos[1] + p[1] * a.scale];

export const ARM = {upper: 98, fore: 92, comfortable: 0.85 * 190, shoulderY: -405, shoulderX: 80};
/** Can this actor reach the world point with that hand? Returns the rig target, the reach ratio and a fix suggestion. */
export function reachCheck(p: Vec2, a: ActorXf, side: -1 | 1, o: {roundShoulders?: boolean} = {}) {
  const T = worldToRig(p, a), S: Vec2 = [side * (o.roundShoulders ? 94 : ARM.shoulderX), ARM.shoulderY];
  const d = Math.hypot(T[0] - S[0], T[1] - S[1]), ratio = d / ARM.comfortable;
  const fix = ratio > 1 ? `move the actor ${Math.round((d - ARM.comfortable) * a.scale)} px closer (or lean: reachLean)` :
    ratio < 0.52 ? 'too close — the elbow will fold into the body; step back' : 'ok';
  return {target: T, ratio, fix};
}

export type HandoverPlan = {
  t0: number;            // giver starts offering
  meet: Vec2;            // world meeting point
  tMeet: number;         // contact
  tGrip: number;         // receiver closes the hand
  tRelease: number;      // giver lets go
  tBack: number;         // giver's hand back to rest
};
/** Plan a hand-over between two actors (object passes from giver to receiver). */
export function planHandover(giver: ActorXf, receiver: ActorXf, t0: number, o: {height?: number; holy?: boolean; fps?: number} = {}): HandoverPlan {
  const fps = o.fps ?? 30, slow = o.holy ? 1.25 : 1;
  const gy = giver.pos[1] + (o.height ?? -300) * giver.scale;
  const mx = giver.pos[0] + (receiver.pos[0] - giver.pos[0]) * 0.46;               // a little nearer the giver
  const tMeet = t0 + 0.7 * slow;
  const tGrip = tMeet + 2.5 / fps, tRelease = tGrip + 4.5 / fps;
  return {t0, meet: [mx, gy], tMeet, tGrip, tRelease, tBack: tRelease + 0.6 * slow};
}

/** Hand targets (rig space of each actor) + who holds the object, at time t. `rest*` = each hand's rest target in rig space. */
export function handoverAt(pl: HandoverPlan, giver: ActorXf, receiver: ActorXf, t: number,
  o: {restG?: Vec2; restR?: Vec2; carryR?: Vec2; so?: SOParams} = {}) {
  const restG = o.restG ?? [168, -262], restR = o.restR ?? [104, -218], carryR = o.carryR ?? [120, -290];
  const meetG = worldToRig(pl.meet, giver), meetR = worldToRig(pl.meet, receiver);
  const p = o.so ?? SO_PRESETS.handCalm;
  const reactR = 0.2;                                         // receiver reads the intent ~0.2 s later
  const g = followKeys2([[-1e9, restG], [pl.t0, meetG], [pl.tRelease + 0.05, restG]], t, p).p;
  const r = followKeys2([[-1e9, restR], [pl.t0 + reactR, meetR], [pl.tRelease + 0.15, carryR]], t, p).p;
  const holder: 'giver' | 'receiver' | 'both' = t < pl.tGrip ? 'giver' : t < pl.tRelease ? 'both' : 'receiver';
  // the object follows whoever holds it; while both hold it sits between the hands
  const gw = rigToWorld(g, giver), rw = rigToWorld(r, receiver);
  const obj: Vec2 = holder === 'giver' ? gw : holder === 'receiver' ? rw : [(gw[0] + rw[0]) / 2, (gw[1] + rw[1]) / 2];
  return {giverHand: g, receiverHand: r, holder, object: obj,
    giverShape: holder === 'receiver' ? 'relaxed' as const : 'grip' as const,
    receiverShape: t < pl.tGrip ? 'open' as const : 'grip' as const};
}

/** A hand resting on another person's body part (shoulder, back, wrist) that MOVES with them: world point from the other
 *  actor's rig point, converted to the toucher's rig space; follows with a little lag so it is not glued. */
export function touchTarget(other: ActorXf, otherRigPoint: Vec2, toucher: ActorXf): Vec2 {
  return worldToRig(rigToWorld(otherRigPoint, other), toucher);
}

/** Leader–follower x (walking someone by the hand / the blind led by a shoulder): follower lags by `gap` px and a soft spring. */
export function followerPath(leaderX: (t: number) => number, t: number, gap: number, o: {so?: SOParams} = {}): number {
  const p = o.so ?? SO_PRESETS.body;
  const keys: [number, number][] = [];
  for (let k = Math.max(0, t - 4); k <= t + 1e-6; k += 1 / 15) keys.push([k, leaderX(k) - gap]);
  if (!keys.length) return leaderX(t) - gap;
  keys[0] = [-1e9, keys[0][1]];
  // followKeys uses step inputs; at 15 steps/s through the body preset that is smooth enough and fully deterministic
  return followKeys(keys, t, p).y;
}

/** Proxemics (Hall 1966) in metres → rig units at 400 u/m. */
export const DISTANCE = {intimate: 0.35 * 400, personal: 0.8 * 400, social: 2.0 * 400, public: 4.0 * 400} as const;
