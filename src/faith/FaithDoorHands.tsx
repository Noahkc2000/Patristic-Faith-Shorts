/* THE HANDS of group C (faith). One way to set an arm: where the elbow is, where the hand is, how the forearm is rolled, how the wrist bends.
   Why it exists: the rig's own bread grips centre the hand on the bread, so in a bent arm the hand slid back over its own sleeve. Here every hand
   starts at its CUFF (anchor 'wrist') and the bread is placed on the hand.
   Roll (degrees): 0 the back of the hand to us, 90 the thumb edge to us, 180 the palm to us, -90 the little-finger edge to us.
   `l` is the arm at the picture's left (a man who faces us: his RIGHT hand), `r` the arm at the picture's right (his LEFT hand). */
import React from 'react';
import {HAND_SHAPES, solveThumb, type AnyHandKind, type HandPose3} from '../characters/HandModel';
import {solidArm, solidView} from '../characters/SolidTurn';
import {INK, lerp, mixHex, type Pt} from './FaithPaper';
import {Loaf2, Thumb} from './FaithDoor';

const at = (k: AnyHandKind, o: Partial<HandPose3> = {}): HandPose3 => ({...HAND_SHAPES[k], flex: 0, dev: 0, ...o, anchor: 'wrist'});
/** flat under a loaf, palm up; its thumb is laid along the palm because the thumb we see is drawn over the bread (BreadThumb) */
export const UNDER = at('platform', {th: solveThumb([0.56, 0.05, -0.1])});
/** palm up, asking or ready to take: the thumb is out to the side */
export const ASK = at('platform');
/** flat on a door or a shoulder: four fingers together, the thumb out to the side */
export const FLAT = at('rest', {f: [{mcp: 2, pip: 6, spr: 1}, {mcp: 2, pip: 6, spr: 0}, {mcp: 3, pip: 7, spr: -1}, {mcp: 4, pip: 9, spr: -2}], th: solveThumb([0.42, 0.46, -0.05])});
/** round the edge of a door: the palm on the leaf, the finger ends bent away over the edge, the thumb up on the leaf */
export const EDGE = at('rest', {f: [{mcp: 14, pip: 44, spr: 2}, {mcp: 16, pip: 48, spr: 0}, {mcp: 18, pip: 52, spr: -1}, {mcp: 20, pip: 56, spr: -3}], th: solveThumb([0.3, 0.46, -0.05])});
/** over a shoulder: the fingers bend down over the far side */
export const OVER = at('hug', {f: [{mcp: 20, pip: 26, spr: 3}, {mcp: 22, pip: 28, spr: 1}, {mcp: 24, pip: 30, spr: -1}, {mcp: 26, pip: 32, spr: -3}]});
/** hanging, every finger a little more curled than the one before it */
export const HANG = at('relaxed', {f: [{mcp: 20, pip: 32, spr: 3}, {mcp: 24, pip: 40, spr: 1}, {mcp: 28, pip: 46, spr: -1}, {mcp: 32, pip: 52, spr: -3}]});
/** a loose fist, the thumb across the fingers */
export const FIST = at('fist', {f: [{mcp: 72, pip: 92}, {mcp: 76, pip: 96}, {mcp: 80, pip: 98}, {mcp: 84, pip: 100}]});

export type Arm = {E: Pt; H: Pt; roll: number; dev?: number; flex?: number; size?: number; /** the hand shape, or shapes with the second they start */ pose: HandPose3 | [number, HandPose3][]};
const mixP = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** from one arm to another; the shape changes finger by finger at `when` */
export const toArm = (a: Arm, b: Arm, k: number, when: number): Arm => ({E: mixP(a.E, b.E, k), H: mixP(a.H, b.H, k), roll: lerp(a.roll, b.roll, k), dev: lerp(a.dev ?? 0, b.dev ?? 0, k), flex: lerp(a.flex ?? 0, b.flex ?? 0, k),
  pose: [...(Array.isArray(a.pose) ? a.pose : [[-1, a.pose] as [number, HandPose3]]), ...(Array.isArray(b.pose) ? b.pose.slice(1) : [[when, b.pose] as [number, HandPose3]])]});
/** the forearm's direction in the picture, degrees */
export const dirOf = (a: Arm) => (Math.atan2(a.H[1] - a.E[1], a.H[0] - a.E[0]) * 180) / Math.PI;
/** the props for the rig */
export const arms = (l: Arm, r: Arm) => {
  const o = (a: Arm) => ({kind: 'rest', roll: a.roll, dev: a.dev ?? 0, flex: a.flex ?? 0, ...(a.size ? {size: a.size} : {}), plan: Array.isArray(a.pose) ? a.pose : [[-1, a.pose]]});
  return {hands: {l: l.H, r: r.H}, elbows: {l: l.E, r: r.E}, trueHand: {l: o(l), r: o(r)}} as object;
};
/** The turned body moves an arm sideways after it is set (SolidTurn: a short bone points to the front). `seen` takes the arm as it must LOOK on a man
 *  turned `deg` and gives back the arm to set. For raised arms only (a hanging one is set as it is). */
export const seen = (deg: number, side: 1 | -1, a: Arm): Arm => {
  const v = solidView(deg), S: Pt = [side * 94, -405], over = Math.max(0, Math.min(1, (-250 - a.H[1]) / 50));
  const run = (ex: number, hx: number) => solidArm(v, S, {E: [ex, a.E[1]], H: [hx, a.H[1]]}, 98, 92, {over, sideX: 118});
  const find = (f: (x: number) => number, want: number) => { let best = want, err = 1e9; for (let x = -320; x <= 320; x += 1) { const e = Math.abs(f(x) - want) + 0.004 * Math.abs(x - want); if (e < err) { err = e; best = x; } } return best; };
  const ex = find((x) => run(x, a.H[0]).E[0], a.E[0]);
  return {...a, E: [ex, a.E[1]], H: [find((x) => run(ex, x).H[0], a.H[0]), a.H[1]]};
};
/** THE NEAR ARM OF A MAN SEEN FROM THE SIDE (turned 75 to 100, his face toward the picture's right: the arm is his RIGHT one). `H` = where the wrist must LOOK,
 *  in rig units round his feet. The shoulder, two bones of true length, the elbow below the line between them. */
export const sideReach = (deg: number, H: Pt, o: Omit<Arm, 'E' | 'H'>): Arm => {
  const v = solidView(deg), S: Pt = [-94 * v.c - 6 * v.s, -405], dx = H[0] - S[0], dy = H[1] - S[1], d = Math.max(20, Math.min(184, Math.hypot(dx, dy))), a = Math.atan2(dy, dx), b = Math.acos(Math.max(-1, Math.min(1, (98 * 98 + d * d - 92 * 92) / (2 * 98 * d))));
  return seen(deg, -1, {...o, E: [S[0] + 98 * Math.cos(a + b), S[1] + 98 * Math.sin(a + b)], H: [S[0] + Math.cos(a) * d, S[1] + Math.sin(a) * d]});
};
/** THE FAR ARM OF A MAN IN THREE QUARTERS (turned `deg`, 0 to 38), raised: `H` = where the wrist must LOOK. True bones, the elbow below the line, never pulled straight. */
export const farReach = (deg: number, H: Pt, o: Omit<Arm, 'E' | 'H'>): Arm => {
  const S: Pt = [94 * solidView(deg).c, -405], dx = H[0] - S[0], dy = H[1] - S[1], d = Math.max(20, Math.min(184, Math.hypot(dx, dy))), a = Math.atan2(dy, dx), b = Math.acos(Math.max(-1, Math.min(1, (98 * 98 + d * d - 92 * 92) / (2 * 98 * d))));
  return seen(deg, 1, {...o, E: [S[0] + 98 * Math.cos(a + b), S[1] + 98 * Math.sin(a + b)], H: [S[0] + Math.cos(a) * d, S[1] + Math.sin(a) * d]});
};
/** a hanging arm: the thumb toward the body */
export const hang = (side: 1 | -1, x = 104): Arm => ({E: [side * (x + 2), -309], H: [side * x, -220], roll: 34, dev: -4, flex: 6, pose: HANG});

/** THE PIECE OF BREAD IN ONE HAND, drawn as the rig's `hold`: the bread on the fingers, the thumb over it. `dir` = the forearm's direction. */
export const HeldPiece: React.FC<{dir: number; skin: string; shade: string; side: 1 | -1}> = ({dir, skin, shade, side}) => (
  <g transform={`rotate(${dir}) scale(1 ${side})`}>
    <g transform={`translate(52 -4) rotate(0) scale(-1 1)`}><Loaf2 x={0} y={0} r={42} torn /></g>
    <Thumb x={38} y={-6} rot={-4} L={34} skin={skin} shade={shade} />
  </g>
);
/** HIS CLOAK PULLED SHUT, drawn as the fist's `hold`: the two front edges of the cloak come down from the neck and meet in the grip, a small V of tunic between
 *  them, four short uneven folds running into the fist. (0, 0) = the hand; the upper line follows the outline of the beard. `inkOut` / `inkIn`: an ink line on
 *  the outer edge of a side that lies on the pale tunic and not on more cloak. `low`: the folds below the fist (only where the cloak shows there). */
export const Bunch: React.FC<{cloth: string; tunic: string; low?: boolean; inkOut?: boolean; inkIn?: boolean; /** the cloak also covers the pale tunic beside and below the fist (shot 19) */ wide?: boolean; o?: number}> = ({cloth, tunic, low = true, inkOut, inkIn, wide, o = 1}) => {
  const dk = mixHex(cloth, '#120C08', 0.42);
  return <g strokeLinejoin="round" strokeLinecap="round" fill="none" opacity={o}>
    {wide && <><path d="M 22 -30 L 27 -72 L 47 -92 L 50 -70 L 51 -20 L 49 20 L 46 60 L -10 60 L -10 19 L 4 19 L 18 17 L 28 11.5 L 32 1 L 36 -14 L 34 -30 Z" fill={cloth} /><path d="M 52 -66 L 52 -20 C 52 8 50 34 47 62" stroke={INK} strokeWidth={6} /></>}
    <path d="M 4 -67 L 14 -62 L 27 -72 C 24 -58 21 -44 19 -28 L 13 -28 C 11 -43 8 -56 4 -67 Z" fill={tunic} />
    <path d="M 14 -27 C 12 -43 8 -56 4 -67 L -18 -79 L -40 -90 C -31 -70 -17 -48 -1 -27 Z" fill={cloth} />
    <path d={`M 18 -27 C 20 -44 23 -58 27 -72 L ${inkIn ? '43 -81 C 41 -64 37 -46' : '35 -77 C 36 -62 34 -44'} 31 -27 Z`} fill={cloth} />
    <path d="M 9 -35 C 5 -46 1 -54 -6 -63 M 4 -34 C -2 -45 -9 -52 -17 -61 M 1 -31 C -4 -38 -8 -43 -13 -48 M 25 -34 C 27 -45 29 -54 31 -61" stroke={dk} strokeWidth={3.2} opacity={0.85} />
    <path d="M 14 -30 C 12 -44 8 -56 4 -66 M 18 -30 C 20 -44 23 -58 27 -71" stroke={INK} strokeWidth={5} />
    {inkOut && <path d="M -1 -29 C -17 -49 -30 -69 -38 -86" stroke={INK} strokeWidth={6} />}
    {inkIn && <path d="M 31 -29 C 37 -46 41 -64 43 -79" stroke={INK} strokeWidth={6} />}
    {low && <path d="M 6 56 C 3 68 -3 80 -10 92 M 17 54 C 18 68 16 82 12 98 M 27 56 C 30 66 31 76 31 88" stroke={dk} strokeWidth={3.4} opacity={0.75} />}
  </g>;
};
