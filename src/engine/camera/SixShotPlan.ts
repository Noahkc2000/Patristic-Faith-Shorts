/* THE SIX-SHOT TEST, the plan (Ultra T23, 2026-12-20). Pure maths: the comp SixShotTest.tsx draws it, tools/qa_camera.ts
   checks it. Six shots on the Galilee shore, six DIFFERENT moves, each with a reason from the little story:
   the morning's work is done; a man stands at the water and does not work; his partner comes in along the pier; the man
   has seen a sail.

     1 pullBack   from the catch in the basket back to the whole beach            (a detail first, then where we are)
     2 longTake   from the town down the beach to the man's shoulder, on to the pier   (one unbroken walk through the place)
     3 lead       the camera backs along the pier in front of the walking partner (we go with him)
     4 springIn   a push to the man's face that settles as he sees it             (the feeling changes on that moment)
     5 swishPan   from the back of his head along his look to the sail            (the question "what does he see?" answered)
     6 craneUp    up and back to a roof                                           (the end: the men become small in the place)

   The 2D people are always drawn over the 3D set, so every camera here keeps the people clear of nearer set pieces. */
import {Cam3, V3, clamp01, dist, lerp, lerpV} from './Lens';
import {MoveNote, ShakeMood, TakeStop, camShake, depthOf, focusPull, frameExact, lensDof, longTake, moveBlur, panReveal, pullBackReveal, springMove} from './CameraStd';
import {planRoute, routeAt} from '../motion/Locomotion';

/* the shore's own numbers (copied from sets/places/Galilee.tsx so this file needs no 3D code) */
const shoreY = (z: number) => (z >= 6.5 ? 0.91 : Math.max(-0.5, 0.14 * z));
export const PIER_TOP = 1.0;
const film = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };

/* ---------------- the people and the things ---------------- */
export const SIMON: V3 = [0.4, shoreY(0.5), 0.5];
export const EYE_H = 1.5;                                                   // the eyes of this big-headed figure, metres above the feet (its hair ends near 2.1 m)
export const SIMON_EYES: V3 = [SIMON[0], SIMON[1] + EYE_H, SIMON[2]];
export const SAIL_AT: V3 = [-8, 0, -30];                                    // a boat coming in under sail: a flat painted layer held in the world (its waterline)
export const SAIL: V3 = [SAIL_AT[0], 3.3, SAIL_AT[2]];                      // the middle of its sail
export const BIRDS: V3 = [-6.4, 8.6, -28.5];                                 // gulls working over the fish near it (a flat layer held in the world)
/** The boat is coming in at about 2 m/s along the line the man looks down: far and small during the long take, near when
    the pan lands on it. `off` = how far it still is from the place where the pan finds it. */
export const sailAt = (t: number): {boat: V3; birds: V3} => {
  const off = 2.0 * (18.5 - t), dx = SAIL_AT[0] - SIMON[0], dz = SAIL_AT[2] - SIMON[2], L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L;
  return {boat: [SAIL_AT[0] + ux * off, 0, SAIL_AT[2] + uz * off], birds: [BIRDS[0] + ux * off, BIRDS[1], BIRDS[2] + uz * off]};
};
export const BASKET: V3 = [2.2, shoreY(2.9) + 0.22, 2.9];
/** the way Simon faces: out to the sail */
export const SIMON_FACE: [number, number] = (() => { const dx = SAIL[0] - SIMON[0], dz = SAIL[2] - SIMON[2], L = Math.hypot(dx, dz); return [dx / L, dz / L] as [number, number]; })();
export const T_SEE = 15.5;                                                  // the moment he sees it

/* the partner walks in along the pier toward the shore (footprints laid first: tools/qa_walk rules) */
const U = 400, WALK_X = 4.9, WALK_Z0 = -17, WALK_T0 = 4.0, WALK_LEN = 13.2;
const ROUTE = planRoute({t0: WALK_T0, x0: 0, legs: [{to: WALK_LEN * U, style: 'normal'}], seed: 4, facing0: 1});
export const walkerAt = (t: number) => { const f = routeAt(ROUTE, t); return {f, pos: [WALK_X, PIER_TOP, WALK_Z0 + f.x / U] as V3}; };
export const WALK_END = ROUTE.tEnd;

/* ---------------- the six cameras (before the shake) ---------------- */
const T = {s1: 0, s2: 3.4, s3: 10.6, s4: 13.8, s5: 16.8, s6: 19.6, end: 23.2};
export const SIX_DUR = T.end;

const DETAIL: Cam3 = {pos: [2.6, 1.05, 1.0], target: [2.2, 0.55, 2.9], fov: 30}, WIDE: Cam3 = {pos: [0.1, 0.9, -3.7], target: [0.9, 1.3, 3.5], fov: 50};
const cam1 = (t: number): Cam3 => pullBackReveal(t, {t0: 0.2, t1: 3.3, detail: DETAIL, wide: WIDE});

export const SIX_TAKE: TakeStop[] = [
  {pos: [3.6, 2.55, 8.0], look: [2.0, 0.9, 2.0], at: T.s2, hold: 0.3, fov: 40, shows: 'the beach from the edge of the town: the net rack, the catch, a man at the water'},
  {pos: [3.3, 1.95, 5.3], look: [1.7, 0.95, 1.6], at: 6.1, shows: 'the work put down: the basket by the drying net, and the man beyond it'},
  {pos: [2.0, 1.85, 3.6], look: [-0.8, 1.55, -3.6], at: 8.1, hold: 0.5, shows: 'the man at the water, from behind his shoulder: he is looking out, not working'},
  {pos: [3.9, 2.75, 3.4], look: [4.7, 1.9, -10], at: 10.4, shows: 'the pier, and his partner coming in along it'},
];
/** solid things the long take must not pass through */
export const SIX_BLOCKS: {at: V3; r: number; name: string}[] = [
  {at: [1.5, 1.4, 4.3], r: 0.35, name: 'the end pole of the net rack'}, {at: [-1.7, 1.4, 3.7], r: 0.35, name: 'the other pole of the net rack'},
  {at: [SIMON[0], 1.0, SIMON[2]], r: 0.6, name: 'the man at the water'}, {at: [2.2, 0.5, 2.9], r: 0.45, name: 'the basket'}, {at: [3.4, 2.2, 11.2], r: 2.6, name: 'a house'},
];
const cam2 = (t: number): Cam3 => longTake(t, SIX_TAKE);

const cam3 = (t: number): Cam3 => { const z = walkerAt(t).pos[2], d = lerp(4.2, 3.4, clamp01((t - T.s3) / (T.s4 - T.s3))); return {pos: [4.45, 2.6, z + d], target: [WALK_X, 2.12, z], fov: 36}; };

// A SLOW push for a holy figure (never a punch-in): 1.2 m of travel on a spring that takes 1.1 s to settle, started so
// that it is 97 % home on the moment he understands (T_SEE). The first version did 2 m in half a second: 5.5 m/s.
const PUSH_S = 1.1, A4: Cam3 = frameExact(0, SIMON_EYES, 2.6, 695, 205, 2, 30), B4: Cam3 = frameExact(0, SIMON_EYES, 1.9, 700, 204, 3, 30), T4 = T_SEE - PUSH_S * 1.42;
const cam4 = (t: number): Cam3 => springMove(t, T4, A4, B4, PUSH_S);

const P5: V3 = [-1.3, 1.7, 3.1], FROM5: V3 = [SIMON[0], SIMON[1] + 1.3, SIMON[2]], PAN0 = 17.5, PAN1 = 18.5;
const cam5 = (t: number): Cam3 => {
  const c = panReveal(t, {t0: PAN0, t1: PAN1, pos: P5, from: FROM5, to: SAIL}), k = film((t - PAN0) / (PAN1 - PAN0));
  return {...c, fov: lerp(24, 19, k) + 0.5 * (1 - clamp01((t - T.s5) / (PAN0 - T.s5))) - 0.6 * clamp01((t - PAN1) / (T.s6 - PAN1))};
};

const cam6 = (t: number): Cam3 => { const k = film((t - T.s6 - 0.1) / 3.3); return {pos: lerpV([-1.8, 3.4, 6.6], [-2.8, 5.4, 11.6], k), target: lerpV([1.4, 1.0, -3], [2.8, 0.6, -8], k), fov: 46}; };

/* ---------------- the shot list ---------------- */
export type SixShot = {id: string; t0: number; t1: number; move: string; why: string; fast?: boolean; raw: (t: number) => Cam3; mood: ShakeMood; amp?: number;
  /** what the shot must end framed on, and from when (default: its last quarter) */ subject: (t: number) => V3; settle?: number;
  /** a near and a far thing, and whether the move must show depth */ depth?: {near: V3; far: V3; want: 'depth' | 'flat'};
  /** a reveal: the thing that is not seen at the start and is framed at the end */ reveal?: {thing: V3; hiddenBy?: (c: Cam3) => boolean};
  /** the lens for this shot (f-stop and what it is focused on) */ lens?: (t: number, c: Cam3) => {fStop: number; focus: number};
  /** a point of the set behind the subject: the set is blurred by the lens for this distance */ lensBg?: V3};
const HOUSE: V3 = [3.4, 2.2, 11.2], FAR_SHORE: V3 = [10, 5, -160];
export const SIX_SHOTS: SixShot[] = [
  {id: '1 pullBack', t0: T.s1, t1: T.s2, move: 'pullBack', mood: 'calm', raw: cam1, subject: () => SIMON_EYES, settle: 3.05,
    why: 'start on the basket left on the beach (the work is done), then pull back over the water to find a man standing at the edge who is not working',
    depth: {near: BASKET, far: HOUSE, want: 'depth'}, reveal: {thing: SIMON_EYES}},
  {id: '2 longTake', t0: T.s2, t1: T.s3, move: 'longTake', mood: 'handheld', amp: 0.45, raw: cam2, subject: () => [4.7, 1.9, -10], settle: 10.3,
    why: 'one unbroken walk from the town to the water shows how the place fits together, and ends on the partner who is still out on the pier',
    depth: {near: BASKET, far: [4.7, 1.0, -17], want: 'depth'}},
  {id: '3 lead', t0: T.s3, t1: T.s4, move: 'lead', mood: 'walk', amp: 0.45, raw: cam3, subject: (t) => { const p = walkerAt(t).pos; return [p[0], p[1] + EYE_H, p[2]]; },
    why: 'the camera backs away in front of the partner at his own pace, so we walk in with him and feel how far out he was',
    depth: {near: [3.5, 1.3, -5], far: [-13, 1, -15], want: 'depth'}},
  {id: '4 springIn', t0: T.s4, t1: T.s5, move: 'springIn', mood: 'calm', raw: cam4, subject: () => SIMON_EYES,
    why: 'the push starts just before he understands what he is looking at and settles on his face at that moment: the feeling changes here',
    depth: {near: SIMON_EYES, far: HOUSE, want: 'depth'}, lens: (_t, c) => ({fStop: 2, focus: depthOf(c, SIMON_EYES)}), lensBg: [1.0, 1.5, 5.0]},
  {id: '5 swishPan', t0: T.s5, t1: T.s6, move: 'swishPan', fast: true, mood: 'calm', raw: cam5, subject: () => SAIL,
    why: 'from the back of his head the camera whips along his look and lands on the sail: it answers the question the last shot asked',
    depth: {near: FROM5, far: SAIL, want: 'flat'}, reveal: {thing: SAIL}, lens: (t, c) => ({fStop: 2.8, focus: focusPull(c, t, [[T.s5, dist(P5, FROM5)], [PAN0 + 0.25, dist(P5, SAIL)]], 0.45)}), lensBg: SAIL},
  {id: '6 craneUp', t0: T.s6, t1: T.end, move: 'craneUp', mood: 'calm', amp: 0.6, raw: cam6, subject: () => SIMON_EYES,
    why: 'the story beat is over: the camera lets go and rises to a roof, and the two men become small between the town and the lake',
    depth: {near: [0, 2.3, 4.0], far: FAR_SHORE, want: 'depth'}},
];
export const sixNotes = (): MoveNote[] => SIX_SHOTS.map((s) => ({id: s.id, move: s.move, why: s.why, t0: s.t0, t1: s.t1, fast: s.fast}));
export const shotAt = (t: number) => { let i = 0; while (i < SIX_SHOTS.length - 1 && t >= SIX_SHOTS[i + 1].t0) i++; return i; };

/** Everything the comp needs at time t: the camera with the standard shake on it, the lens, the streak of a fast move. */
export const sixCam = (t: number, fps = 30, o: {locked?: boolean} = {}) => {
  const i = shotAt(t), s = SIX_SHOTS[i], inShot = (tt: number) => Math.min(s.t1 - 1e-4, Math.max(s.t0, tt));
  const raw = s.raw(t), cam = camShake(raw, t, o.locked ? 'locked' : s.mood, {amp: s.amp, seed: `six${i}`});
  const L = s.lens?.(t, raw), dof = L ? lensDof(raw, {fStop: L.fStop, focusAt: L.focus}) : null;
  // the streak is measured at the middle of the picture (the point the camera is aimed at now)
  const blur = moveBlur((tt) => s.raw(inShot(tt)), t, raw.target, fps);
  return {i, shot: s, raw, cam, roll: cam.roll, lens: L, dof, blur};
};
