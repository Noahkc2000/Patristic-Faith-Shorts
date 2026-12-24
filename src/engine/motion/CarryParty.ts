/* CARRIED TOGETHER (top-tier task 4, second round, 2026-12-24): several people who carry ONE thing on a planned walk.
   A bier on four shoulders, a litter, a beam between two men, a pole with a load hung from it.

   What this file gives, and only this: the PEOPLE side.
     carryParty()   one planned walk for each carrier, all at the same pace to the last digit (so the thing they share is
                    never stretched), each on the other foot from his neighbour (so no two are copies)
     leadSide()     which drawn shoulder carries: the one on the side the party moves to in the PICTURE (this rig is
                    always drawn from the front or from behind, so "his right shoulder" means nothing: read the picture)
     shoulderAt()   where a carrier's shoulder is in the picture, from the numbers `locoRig` gave for him. Draw the carried
                    thing THROUGH these points: then it lies on the shoulders by construction, whatever the camera does
     poleGrip()     his carrying hand ON the pole, from the hand planner (src/engine/hands/TwoHands.ts): the plan for the
                    rig, and the pole's angle for the short piece of pole that the scene passes as `hold`
     handOnPole()   only the point where that hand is (poleGrip uses the same point)
     carried()      his feet numbers with the lean and the sideways sway taken out

   Why the thing is drawn through the drawn shoulders and not projected by itself: the figures are flat drawings that face
   the camera, while the party walks at an angle to it. A pole projected truly through the camera lands 15 to 63 rig units
   beside the drawn shoulder (measured, a walk at 42 degrees under a camera about 5 m up).

   Use (the worked example to copy: src/sheets/toptier/people/BierProcessionTest.tsx):

     const party = carryParty({t0, x0, to, side});                             // side from leadSide()
     const f = routeAt(party.men[i].route, t);
     const lr = locoRig(f, {place: routePlace3(cam, laneOf(i))});             // every foot planted, in depth too
     const sh = shoulderAt(lr, side, {fit, build, hipBob: f.hipBob});         // the pole goes through this point
     const grip = poleGrip(side, dir, {build});                               // dir = the pole's direction in the picture
     <LampRig {...lr} life={{...lr.life, feet: carried(lr.life.feet)}} {...rigProps(grip.plan)}
       hold={{[side]: <a short piece of the pole, turned to grip.angle>}} />  // the fingers wrap it; the checks see a hand with a job

   The walk: `procession` under a shared load (`load: {kind: 'beam', mass: 0.3}`), the carrying arm still. A man who shares
   a load is steadied by it, so `carried()` takes the body's lean and sideways sway out and keeps the hips' dip: the
   shoulders then stay where `shoulderAt` says.

   WHAT THREE TRIES TAUGHT (the first try carried each pole on the shoulder toward the bier, with a bier of true size,
   under a camera 5 m up; the proof page as it stands is the fourth picture, and all five points are in it):
     SIZE IT TO THIS FIGURE. This figure's head is 0.7 m wide. A bier 0.55 m wide with a body of real proportions was a
       toy stretcher between the heads, and the far bearer seemed to hold a white bundle in his arms. The wrapped body is
       one of THESE people lying down: as long as a bearer is tall, with a head as big as theirs; the bed is a head wide.
     THE POLE GOES BEHIND EVERY HEAD. Drawn over a bearer, a pole at shoulder height is a bar across his beard or his
       chest. So: the poles first, then the bed and what lies on it, then the people; every hand is then over its pole.
     ALL ON THE LEADING SHOULDER, as the picture shows it. Then every head sits behind its pole point, and the pole
       ahead of each man runs clear of his own body.
     THE FARTHEST CARRIER STANDS BEHIND THE THING. For a party that comes toward the camera at an angle the far back
       man is always behind the bed (his corner is the top corner of the drawn bed): he is drawn before it, everybody
       else after it. Do not draw his arm once more over the thing: on the wrapped body it read as an arm coming out
       of the wrapping. His carrying hand may then be hidden by a tall load; that is the smaller fault.
     A HIGH CAMERA. The way at about 45 degrees to the camera and the camera about 9 m up: from 5 m the wrapped head and
       the far back bearer's head lay on top of each other, and the near front bearer's head hid the rest of the body.
       Straighter at the camera the back pair hides behind the front pair, more across the picture the party is too wide.

   Limits: the carriers walk a straight way at one pace (no turn, no stop in the middle: plan a second party for the next
   leg); the thing itself is not here (a bier, a litter and a pole belong to the prop kit); nothing checks that the thing
   you draw clears the heads: look at the picture. */
import {planRoute, type Route, type RouteLeg} from './Locomotion';
import {shaftHold, type HandPlan} from '../hands/TwoHands';

export type CarrySpot = {/** along the way from the party's middle, rig units (+ = ahead) */ ahead: number; /** across the way, metres (+ = to the right of the way they walk) */ across: number};
/** A BIER on four shoulders, sized to this figure. `len` = between the shoulders along it, rig units (1080 = 2.7 m: a body
 *  as long as a bearer is tall, and room for two big heads). `half` = each bearer this far out from the middle line,
 *  metres: choose it so the DRAWN bed is about a head wide (0.5 when the party walks at 45 degrees under a camera 9 m up;
 *  0.82 under a camera 5 m up). In order: front left, front right, back left, back right (of the way they walk). */
export const bierSpots = (len = 1080, half = 0.5): CarrySpot[] => [{ahead: len / 2, across: -half}, {ahead: len / 2, across: half}, {ahead: -len / 2, across: -half}, {ahead: -len / 2, across: half}];
export const BIER_SPOTS: CarrySpot[] = bierSpots();
/** two people, one behind the other, a pole or a beam between them */
export const POLE_SPOTS: CarrySpot[] = [{ahead: 300, across: 0}, {ahead: -300, across: 0}];

export type CarryMan = {spot: CarrySpot; side: 'l' | 'r'; route: Route; seed: number;
  /** what the route was planned from: give it to `followRoute` for the people who walk behind */
  plan: {t0: number; x0: number; legs: RouteLeg[]; seed: number; firstFoot: 0 | 1}};

/** One planned walk per carrier. `x0` and `to` are where the party's MIDDLE starts and ends, in rig units along the way.
 *  Everyone is planned on the same leg and the same step, so every body covers the same ground at every moment (measured:
 *  0.00 units apart over a whole walk); who they are (taller, shorter) is drawn by the rig, which converts the feet. */
export function carryParty(o: {t0: number; x0: number; to: number; side: 'l' | 'r' | ('l' | 'r')[]; spots?: CarrySpot[]; style?: RouteLeg['style']; mass?: number; maxStep?: number; seed?: number; holy?: boolean}): {men: CarryMan[]} {
  const spots = o.spots ?? BIER_SPOTS, seed = o.seed ?? 1;
  return {men: spots.map((spot, i) => {
    const side = typeof o.side === 'string' ? o.side : o.side[i] ?? 'r';
    // diagonal pairs step together (front left with back right), neighbours on opposite feet: four men, not one man copied
    const plan = {t0: o.t0, x0: o.x0 + spot.ahead, legs: [{to: o.to + spot.ahead, style: o.style ?? 'procession', load: {kind: 'beam' as const, mass: o.mass ?? 0.3, side}, maxStep: o.maxStep ?? 150, holy: o.holy}] as RouteLeg[],
      seed: seed * 10 + i, firstFoot: ((i + (i >> 1)) % 2) as 0 | 1};
    return {spot, side, route: planRoute(plan), seed: plan.seed, plan};
  })};
}

/** Which drawn shoulder carries: the LEADING one, the side the party moves to in the picture. `fromX` and `toX` are the
 *  picture x of two points of the way, the later one second (from the shot's own `place`). */
export const leadSide = (fromX: number, toX: number): 'l' | 'r' => (toX < fromX ? 'l' : 'r');

/** A carrier's feet numbers with the lean and the sideways sway taken out (the shared load steadies him); the hips' dip stays. */
export const carried = <T extends {lean?: number; roll?: number}>(feet: T): T => ({...feet, lean: 0, roll: 0});

/** Where the top of a carrier's shoulder is in the picture. `rig` = what `locoRig` returned for him ({x, y, scale}).
 *  `fit` = `figureFit({age, heightK})` of a cast person (1 for the standard figure), `build` from `castRig`,
 *  `hipBob` = the walk frame's own (`routeAt(...).hipBob`). `up` = how far above the shoulder joint, rig units
 *  (27 = the middle of a pole of about 7 cm that lies on the shoulder). Exact only with `carried()` feet. */
export function shoulderAt(rig: {x: number; y: number; scale: number}, side: 'l' | 'r', o: {fit?: number; build?: number; hipBob?: number; up?: number} = {}): {x: number; y: number; scale: number} {
  const fit = o.fit ?? 1, S = rig.scale * fit;
  return {x: rig.x + (side === 'l' ? -1 : 1) * 94 * (o.build ?? 1) * S, y: rig.y - (405 + (o.up ?? 27)) * S + (o.hipBob ?? 0) * rig.scale, scale: S};
}

/** Where the carrying hand holds a pole that lies on the shoulder: `ahead` rig units along the pole from the shoulder.
 *  `dir` = the pole's direction IN THE PICTURE, toward the front of the party (any length; take it from two shoulder
 *  points). The answer is a `hands` target for the rig. 70 is the nearest a hand can come: closer, the elbow would have to
 *  fold further than an elbow does. */
export function handOnPole(side: 'l' | 'r', dir: [number, number], o: {ahead?: number; build?: number; up?: number} = {}): [number, number] {
  const n = Math.hypot(dir[0], dir[1]) || 1, a = o.ahead ?? 70;
  return [(side === 'l' ? -1 : 1) * 94 * (o.build ?? 1) + (dir[0] / n) * a, -(405 + (o.up ?? 27)) + (dir[1] / n) * a];
}

/** The carrying hand from the HAND PLANNER (the channel's rule for every hand that holds a thing). `plan` goes to the rig as
 *  `{...rigProps(plan)}`: the hand is on the pole `ahead` units from the shoulder (the same point as `handOnPole`) and is
 *  turned to the pole's direction; the other arm hangs. `angle` = the pole's direction in degrees (0 level, 90 upright):
 *  the scene passes a SHORT PIECE OF THE POLE, turned to it, as `hold` on that hand. The rig draws that piece over the palm
 *  and under the fingers, so the fingers wrap the pole. Without it the hand is a closed fist in front of a pole, and the
 *  rig audit says EMPTY-GRIP and the acting check says idle hands (both did, on the first proof page). Draw the piece like
 *  the scene's own pole (same thickness `d`, same colour), with no end caps, so only the fingers show that it is there. */
export function poleGrip(side: 'l' | 'r', dir: [number, number], o: {ahead?: number; build?: number; up?: number; d?: number} = {}): {plan: HandPlan; angle: number} {
  const angle = (Math.atan2(dir[1], dir[0]) * 180) / Math.PI;
  const through: [number, number] = [(side === 'l' ? -1 : 1) * 94 * (o.build ?? 1), -(405 + (o.up ?? 27))];
  return {plan: shaftHold({through, angle, d: o.d ?? 30, at: {[side]: o.ahead ?? 70} as {l?: number; r?: number}}), angle};
}
