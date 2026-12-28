/* THE HANDS of group C (faith). One way to set an arm: where the elbow is, where the hand is, how the forearm is rolled, how the wrist bends.
   Why it exists: the rig's own bread grips centre the hand on the bread, so in a bent arm the hand slid back over its own sleeve. Here every hand
   starts at its CUFF (anchor 'wrist') and the bread is placed on the hand.
   Roll (degrees): 0 the back of the hand to us, 90 the thumb edge to us, 180 the palm to us, -90 the little-finger edge to us.
   `l` is the arm at the picture's left (a man who faces us: his RIGHT hand), `r` the arm at the picture's right (his LEFT hand). */
import React from 'react';
import {HAND_SHAPES, drawTrueHand, poseAt, solveThumb, type AnyHandKind, type HandPose3} from '../characters/HandModel';
import type {Look} from '../characters/Person';
import {PROPORTIONS} from '../characters/Proportions';
import {headWide, solidArm, solidView} from '../characters/SolidTurn';
import {LampRig, type LampRigProps} from '../engine/Lampstand';
import {actingAt} from '../engine/FacialActingController';
import {FAITH_BODY, HOUSEHOLDER} from './FaithCast';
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
/** lying on a thigh, at rest: the fingers together and a little bent, the thumb beside them */
export const REST = at('rest', {f: [{mcp: 12, pip: 18, spr: 2}, {mcp: 13, pip: 20, spr: 0}, {mcp: 15, pip: 23, spr: -1}, {mcp: 17, pip: 26, spr: -3}], th: solveThumb([0.44, 0.38, -0.08])});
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

/* ------------------------------------------------------------------------------------------------ drawing ON the rig */
/** THE RIG'S OWN SPACES, so that a lock of hair or a sleeve drawn here sits on the body and moves with it. The person must stand with `alive="breath"` and
 *  `life={{breathValue: breathOf(t, seed)}}`: then the body has no sway of its own and every number below is known. Units = rig units. */
const GROWN = PROPORTIONS.grown, FIT = GROWN.fit ?? 1;
export type Stand = {x: number; y: number; scale: number; t: number; seed: number; turned: number; tilt?: number; acting: [number, string, number?][]};
export const breathOf = (t: number, seed: number) => 0.8 * Math.sin(((t + seed) * 2 * Math.PI) / 4.1);
const n2 = (v: number) => v.toFixed(2);
/** `heightK` of the body, `long` of the face (FaithCast) */
export const OnBody: React.FC<{p: Stand; heightK: number; children: React.ReactNode}> = ({p, heightK, children}) => {
  const S = p.scale * heightK * FIT, o = actingAt(p.t, 30, p.acting as never, {facing: 1, seed: p.seed}).out;
  return <g transform={`translate(${n2(p.x)} ${n2(p.y + o.bodyDy * S)}) rotate(${n2(o.bodyRot)}) scale(${o.bodySx} ${o.bodySy}) scale(${S.toFixed(5)}) translate(0 ${n2(breathOf(p.t, p.seed) * 2.5)}) rotate(${n2(Math.sin(p.seed * 1.7) * 0.7)})`}>{children}</g>;
};
export const OnHead: React.FC<{p: Stand; heightK: number; long?: number; children: React.ReactNode}> = ({p, heightK, long = 1, children}) => {
  const o = actingAt(p.t, 30, p.acting as never, {facing: 1, seed: p.seed}).out, v = solidView(p.turned), deep = headWide(v), hs = GROWN.headStretch ?? [1, 1], sx = (hs[0] / Math.sqrt(long)) * deep, sy = hs[1] * long, K = GROWN.headScale ?? 1;
  return <OnBody p={p} heightK={heightK}><g transform={`rotate(${n2(Math.sin(p.seed * 2.3) * 1.6 + (p.tilt ?? 0) + o.tilt)} 0 -430) translate(${n2(o.headOffset[0])} ${n2(o.headOffset[1] - (GROWN.neck ?? 0) - breathOf(p.t, p.seed) * 2)}) translate(0 -420) scale(${K}) translate(0 420) translate(${n2(v.s * 96)} -545) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${n2(-v.s * 96)} 545)`}>{children}</g></OnBody>;
};
/** two true bones from the shoulder to a wrist, the elbow on the lower side (`up` -1: on the upper side) */
export const elbowOf = (S: Pt, H: Pt, g: 1 | -1 = 1): Pt => { const dx = H[0] - S[0], dy = H[1] - S[1], d = Math.max(20, Math.min(187, Math.hypot(dx, dy))), a = Math.atan2(dy, dx), b = Math.acos(Math.max(-1, Math.min(1, (98 * 98 + d * d - 92 * 92) / (2 * 98 * d)))); return [S[0] + 98 * Math.cos(a + g * b), S[1] + 98 * Math.sin(a + g * b)]; };
/** the inner edge of a sharp bend crosses itself: the little loop is cut off at the crossing, so the crook of the elbow is one clean corner */
const unloop = (q: Pt[]): Pt[] => {
  for (let i = 0; i < q.length - 3; i++) for (let j = q.length - 2; j > i + 1; j--) {
    const [a, b, c, d] = [q[i], q[i + 1], q[j], q[j + 1]], k = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
    if (Math.abs(k) < 1e-6) continue;
    const u = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / k, v = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / k;
    if (u >= 0 && u <= 1 && v >= 0 && v <= 1) return [...q.slice(0, i + 1), [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], ...q.slice(j + 1)];
  }
  return q;
};
/** the cloak over a shoulder `S` and the upper arm to `E` (OnBody units): the hem goes round the arm. `side` = whose shoulder in the picture */
export const Cape: React.FC<{S: Pt; E: Pt; side: 1 | -1; cape: string; neck?: Pt}> = ({S, E, side, cape, neck}) => {
  const dl = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, dir: Pt = [(E[0] - S[0]) / dl, (E[1] - S[1]) / dl], up: Pt = side > 0 ? [dir[1], -dir[0]] : [-dir[1], dir[0]], on = (k: number, h: number): Pt => [S[0] + dir[0] * k + up[0] * h, S[1] + dir[1] * k + up[1] * h], q = (p: Pt) => `${n2(p[0])} ${n2(p[1])}`, nk = neck ?? [S[0] - side * 52, S[1] - 26];
  const h1p = on(56, 31), h2p = on(46, -37), top = on(8, 31), d0 = `M ${q(nk)} C ${n2(nk[0] + side * 22)} ${n2(nk[1] + 1)} ${n2(top[0] - side * 16)} ${n2(top[1] - 1)} ${q(top)} C ${q(on(24, 34))} ${q(on(42, 34))} ${q(h1p)} C ${q(on(63, 12))} ${q(on(60, -16))} ${q(h2p)}`, back: Pt = [S[0] - side * 34, S[1] + 62];
        return <g><path d={`${d0} C ${q(on(30, -44))} ${n2(back[0] + side * 26)} ${n2(back[1] + 6)} ${q(back)} Z`} fill={cape} /><path d={`M ${q(h2p)} C ${q(on(30, -44))} ${n2(back[0] + side * 26)} ${n2(back[1] + 6)} ${q(back)}`} fill="none" stroke={mixHex(cape, '#120C08', 0.42)} strokeWidth={5} /><path d={d0} fill="none" stroke={INK} strokeWidth={7.5} />
          <path d={`M ${q(on(14, 16))} C ${q(on(28, 14))} ${q(on(40, 10))} ${q(on(50, 4))} M ${q(on(8, -4))} C ${q(on(22, -10))} ${q(on(32, -14))} ${q(on(40, -20))}`} fill="none" stroke={mixHex(cape, '#120C08', 0.42)} strokeWidth={4} opacity={0.8} /></g>;
};
/** ONE BENT ARM IN ONE PIECE, drawn on the rig (inside <OnBody>): the sleeve from the shoulder `S` round the elbow `E` to the wrist `H` is a single outline, the
 *  hand is the rig's own hand. `side` = whose arm it is in the picture (l -1, r +1). `cape`: the cloak lies over that shoulder and the sleeve comes out from under it. */
export const Limb: React.FC<{id: string; t: number; seed?: number; side: 1 | -1; S: Pt; arm: Arm; look: Look; cloth?: string; /** half widths at the shoulder, the elbow, the wrist */ w?: [number, number, number]; cape?: string; /** where the neck end of the cape lies */ neck?: Pt; /** leave the first part of the outline open, so that it runs into the robe (0..1 of the arm); two numbers: the picture's left and right edge of a hanging arm */ open?: number | [number, number]; mirror?: boolean; hold?: React.ReactNode; over?: React.ReactNode}> =
  ({id, t, seed = 0, side, S, arm: a, look, cloth = look.robe, w = [27, 23, 18], cape, neck, open = 0.12, mirror, hold, over}) => {
    const {E, H} = a, shade = mixHex(cloth, '#1B1410', 0.3), N = 26;
    // the middle line: straight upper arm, a round elbow, straight forearm
    const near = (A: Pt, B: Pt, u: number): Pt => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u], e0 = near(E, S, 0.32), e1 = near(E, H, 0.32);
    const mid = Array.from({length: N + 1}, (_, i): Pt => { const u = i / N; if (u < 0.36) return near(S, e0, u / 0.36); if (u > 0.64) return near(e1, H, (u - 0.64) / 0.36); const v = (u - 0.36) / 0.28; return near(near(e0, E, v), near(E, e1, v), v); });
    const wid = (u: number) => (u < 0.5 ? lerp(w[0], w[1], u * 2) : lerp(w[1], w[2], u * 2 - 1)), nor = mid.map((_, i): Pt => { const A = mid[Math.max(0, i - 1)], B = mid[Math.min(N, i + 1)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return [-(B[1] - A[1]) / l, (B[0] - A[0]) / l]; });
    const edge = (g: 1 | -1) => mid.map((p, i): Pt => [p[0] + g * nor[i][0] * wid(i / N), p[1] + g * nor[i][1] * wid(i / N)]), A = edge(1), B = edge(-1), pth = (q: Pt[]) => q.map((p) => `${n2(p[0])} ${n2(p[1])}`).join(' L '), [iA, iB] = (Array.isArray(open) ? open : [open, open]).map((o) => Math.round(o * N));
    const i0 = cape ? 4 : 0, outline = `M ${pth(unloop(A.slice(i0)))} L ${pth(unloop(B.slice(i0)).reverse())} Z`, ang = (Math.atan2(H[1] - E[1], H[0] - E[0]) * 180) / Math.PI, ar = (ang * Math.PI) / 180, gs = side * (mirror ? -1 : 1);
    // the hand, exactly as the rig builds it (length, flesh look, stock)
    const L = 72 * 1.15 * (GROWN.hand ?? 1) * (a.size ?? 1), o = {kind: 'rest', roll: a.roll, dev: a.dev ?? 0, flex: a.flex ?? 0, plan: Array.isArray(a.pose) ? a.pose : [[-1, a.pose]]} as never;
    const pose = poseAt('rest', t, seed + (side < 0 ? 0 : 7), false, false, o, undefined, 1.16), down: Pt = [0.3 * Math.cos(ar) + 0.954 * Math.sin(ar), (-0.3 * Math.sin(ar) + 0.954 * Math.cos(ar)) * gs];
    const d = drawTrueHand(pose, {skin: look.skin, shade: look.skinShade ?? '#00000040', ink: INK, L, uid: `${id}h`, inkW: L * 0.075, flesh: {down}}, false, 'x');
    const under = down[1] * gs > 0 ? 1 : -1, c = Math.cos(ar), s = Math.sin(ar), W: Pt = [H[0] - 4 * c, H[1] - 4 * s];
    const q = (p: Pt) => `${n2(p[0])} ${n2(p[1])}`, sl = Math.hypot(E[0] - S[0], E[1] - S[1]) || 1, dir: Pt = [(E[0] - S[0]) / sl, (E[1] - S[1]) / sl];
    return <g strokeLinejoin="round" strokeLinecap="round">
      <g transform={`translate(${n2(W[0])} ${n2(W[1])}) rotate(${n2(ang)}) scale(1 ${gs})`}>{d.back}{d.front}</g>{hold}
      <defs><clipPath id={`${id}c`}><path d={outline} /></clipPath></defs>
      <path d={outline} fill={cloth} />
      <g clipPath={`url(#${id}c)`}><path d={`M ${pth(under > 0 ? A : B)}`} fill="none" stroke={shade} strokeWidth={17} opacity={0.85} />
        <path d={`M ${q(near(E, S, 0.16))} q ${n2(-nor[13][0] * 16)} ${n2(-nor[13][1] * 16)} ${n2(-nor[13][0] * 22 + dir[0] * 7)} ${n2(-nor[13][1] * 22 + dir[1] * 7)} M ${q(near(E, H, 0.2))} q ${n2(-nor[14][0] * 9)} ${n2(-nor[14][1] * 9)} ${n2(-nor[14][0] * 20 + c * 9)} ${n2(-nor[14][1] * 20 + s * 9)}`} fill="none" stroke={shade} strokeWidth={5} /></g>
      <path d={`M ${pth(unloop(A.slice(Math.max(i0, iA))))} M ${pth(unloop(B.slice(Math.max(i0, iB))))} M ${q(A[N])} Q ${n2(H[0] + 6 * c)} ${n2(H[1] + 6 * s)} ${q(B[N])}`} fill="none" stroke={INK} strokeWidth={7.5} />
      {cape && <Cape S={S} E={E} side={side} cape={cape} neck={neck} />}
      {over}
    </g>;
  };
/** the arm as the turned rig really draws it (OnBody units), from the numbers the rig is given */
export const asDrawn = (deg: number, side: 1 | -1, a: Arm): {S: Pt; E: Pt; H: Pt} => { const v = solidView(deg), S: Pt = [side * 94, -405], r = solidArm(v, S, {E: a.E, H: a.H}, 98, 92, {over: Math.max(0, Math.min(1, (-250 - a.H[1]) / 50)), sideX: 118}); return {S: [side * 94 * v.c, -405], E: r.E as Pt, H: r.H as Pt}; };
/** folded away behind the body: the rig's own far arm, where <Limb> draws it instead */
export const tuck = (side: 1 | -1): Arm => ({E: [side * 46, -309], H: [side * 36, -225], roll: 34, pose: HANG});
/** THE HOUSEHOLDER OF THIS GROUP, one man from every side: the beard cut close to the jaw (the longer cut is a band from ear to ear from in front and a lobe from the side),
 *  and from in front the hair of his temple, which the rig only draws in profile (`t`, `seed`, `acting` as given; he must stand with `alive="breath"`). */
export const HOST: Look = {...HOUSEHOLDER, beard: 'trimmed'};
export const Host: React.FC<Omit<LampRigProps, 'look' | 'acting'> & {x: number; y: number; scale: number; t: number; seed: number; turned: number; acting: [number, string, number?][]}> = (p) => {
  const st: Stand = {x: p.x, y: p.y, scale: p.scale, t: p.t, seed: p.seed, turned: p.turned, tilt: p.tilt, acting: p.acting}, c = HOST.hair as string, front = Math.abs(p.turned) <= 40;
  return <g><LampRig {...FAITH_BODY.householder} {...p} acting={p.acting as never} alive="breath" life={{...p.life, breathValue: breathOf(p.t, p.seed)}} look={HOST} />
    {front && <OnHead p={st} heightK={FAITH_BODY.householder.heightK}><g transform={p.turned < 0 ? undefined : 'scale(-1 1)'} strokeLinejoin="round" strokeLinecap="round">
      <path d="M 22 -649 C 52 -632 66 -596 70 -560 C 73 -530 76 -505 84 -476 L 91 -480 C 87 -505 86 -530 88 -551 C 90 -564 97 -570 104 -568 C 102 -604 80 -634 40 -655 Z" fill={c} />
      <path d="M 22 -649 C 52 -632 66 -596 70 -560 C 73 -530 76 -505 84 -476" fill="none" stroke={INK} strokeWidth={6.5} />
      <path d="M 50 -642 C 70 -620 80 -594 83 -566" fill="none" stroke={mixHex(c, '#0C0806', 0.45)} strokeWidth={4} /></g></OnHead>}</g>;
};
/** THE HUNGRY MAN'S WET HAIR, laid over the rig's (head units, inside <OnHead>; drawn for a man turned to the picture's right): the row of even teeth over the forehead becomes a few
 *  wet locks of unequal length, and the straight edge from the crown to the shoulder breaks into strands that stick to the cheek and the cloak. */
export const WetLocks: React.FC<{c: string}> = ({c}) => {
  const dk = mixHex(c, '#0C0806', 0.5), hi = mixHex(c, '#C9B7A4', 0.28);
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M -96 -566 C -92 -640 -40 -684 30 -686 C 90 -686 130 -668 152 -636 L 158 -600 C 150 -616 142 -626 134 -634 C 136 -622 132 -614 124 -607 C 120 -620 112 -632 98 -642 C 98 -634 94 -627 88 -622 C 80 -634 70 -644 54 -650 C 52 -630 42 -612 24 -600 C 27 -616 22 -632 12 -644 C 6 -634 -2 -627 -12 -622 C -12 -634 -18 -642 -26 -648 C -36 -606 -48 -574 -66 -546 C -62 -516 -68 -492 -80 -468 C -86 -500 -92 -530 -96 -566 Z" fill={c} />
    <path d="M 158 -600 C 150 -616 142 -626 134 -634 C 136 -622 132 -614 124 -607 C 120 -620 112 -632 98 -642 C 98 -634 94 -627 88 -622 C 80 -634 70 -644 54 -650 C 52 -630 42 -612 24 -600 C 27 -616 22 -632 12 -644 C 6 -634 -2 -627 -12 -622 C -12 -634 -18 -642 -26 -648 C -36 -606 -48 -574 -66 -546 C -62 -516 -68 -492 -80 -468" fill="none" stroke={INK} strokeWidth={7} />
    <path d="M 40 -672 C 44 -658 44 -648 40 -636 M -4 -676 C -10 -660 -14 -648 -16 -634 M 84 -668 C 90 -656 92 -646 92 -634 M -50 -650 C -66 -620 -78 -590 -82 -556 M -100 -620 C -112 -570 -116 -510 -112 -450 M -124 -590 C -130 -530 -128 -470 -122 -410" fill="none" stroke={dk} strokeWidth={5} />
    <path d="M 20 -674 C 20 -662 18 -654 14 -646 M -70 -640 C -86 -604 -94 -568 -98 -528" fill="none" stroke={hi} strokeWidth={4} opacity={0.6} />
    <path d="M -108 -590 C -128 -540 -140 -470 -146 -420 C -148 -404 -152 -392 -158 -382 C -148 -384 -140 -390 -134 -398 C -132 -378 -126 -362 -114 -350 C -108 -364 -106 -376 -105 -390 C -100 -380 -94 -374 -86 -370 C -90 -396 -92 -426 -92 -456 C -94 -510 -98 -560 -108 -590 Z" fill={c} />
    <path d="M -146 -420 C -148 -404 -152 -392 -158 -382 C -148 -384 -140 -390 -134 -398 C -132 -378 -126 -362 -114 -350 C -108 -364 -106 -376 -105 -390 C -100 -380 -94 -374 -86 -370 C -89 -390 -91 -410 -92 -430" fill="none" stroke={INK} strokeWidth={7} />
    <path d="M -132 -470 C -128 -440 -130 -416 -134 -396 M -110 -460 C -108 -432 -106 -410 -104 -388" fill="none" stroke={dk} strokeWidth={5} />
  </g>;
};
