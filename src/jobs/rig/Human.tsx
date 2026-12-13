// JOBS CHANNEL human rig ("Storybook Ink"). Separate from the Christian <Person>. Body space: origin on the ground between
// the feet, Y down, +X = the character's LEFT, +Z = forward (the way the chest faces). The body turns by `theta` degrees
// (0 = facing the viewer, +90 = profile facing screen-right, ±180 = back). Arms and legs use real 3D two-bone IK (elbows
// point down-and-back, knees forward) and are then projected, so a forward reach FORESHORTENS instead of folding.
import React from 'react';
import {Part, InkParts} from './Ink';
import {INK, PAL, shadowOf} from './style';
import {P, clamp, ellipsePath, lerp, smoothClosed, smoothOpen, taperedLimb} from './geom';
import {HAND, HandName, HandShape, handParts} from './Hand';
import {EXPR, Expr, FaceDecals, FaceLook, HeadShape, Nose, earParts, headOutline, moustachePart, noseGeom} from './Face';
import {HairStyle, hairParts} from './Hair';

const D2R = Math.PI / 180;
export type V3 = [number, number, number];
export type Outfit = 'plain' | 'vest' | 'suit' | 'cardigan' | 'raincoat' | 'hoodie' | 'waistcoat';   // waistcoat = period wool vest (no hi-vis stripes)
export type Look = {
  name: string; heads: number; hh: number; headW?: number; shape: HeadShape; skin: string; iris: string; nose: Nose;
  hair: HairStyle; hairColor: string; browColor?: string;
  shoulder: number; hip: number; depth?: number; belly?: number; armW?: number; legW?: number; stoop?: number;
  shirt: string; sleeve: 'long' | 'short'; pants: string; skirt?: string; shoes: string; socks?: string;
  outfit: Outfit; accent?: string; accent2?: string; under?: string;
  glasses?: boolean; moustache?: string; /** opt-in headwear */ hat?: 'flatcap'; hatColor?: string; headK?: number; blush?: number; kid?: boolean; eyeScale?: number; eyeY?: number; lashes?: boolean; browThick?: number;
};
/** Arm target in arm-length units from the shoulder. `elbow` 0 = elbow down-and-back (default, every relaxed/reaching
 *  arm); 1 = elbow OUT to the side (a front-view shrug / "V" arms) — blend it with the target so it never pops. */
export type ArmT = {out: number; down: number; fwd: number; /** −1..1: <0 tucks the elbow straight down, >0 swings it out */ elbow?: number;
  /** opt-in: the target is the PALM centre (this fraction of the hand length past the wrist) instead of the wrist — use it
   *  for every grip on a tool/rung/handle so the FIST, not the wrist, sits on the object. */
  palm?: number};
export type Pose = {
  armL?: ArmT; armR?: ArmT; handL?: HandName | HandShape; handR?: HandName | HandShape;
  thumbL?: number; thumbR?: number; backL?: boolean; backR?: boolean; wristL?: number; wristR?: number;
  footL?: V3; footR?: V3;         // (out, lift, fwd) offsets from the standing spot, rig units
  pelvis?: V3;                    // (x, y, z) shift of the hips (weight shift / bob / squat)
  lean?: number; sway?: number;   // upper-body bend forward / sideways (deg)
  shrug?: number;                 // 0..1 shoulders up
  headTurn?: number; headTilt?: number; headNod?: number;
  breath?: number;                // 0..1 inhale
};
export const REST: Required<Pick<Pose, 'armL' | 'armR'>> = {
  armL: {out: 0.03, down: 0.92, fwd: 0.09}, armR: {out: 0.03, down: 0.92, fwd: 0.09},   // relaxed: elbows softly bent, hands a little forward of the thighs
};

type Ctx = {cos: number; sin: number};
const proj = (c: Ctx, X: number, Y: number, Z: number): P => [X * c.cos + Z * c.sin, Y];
const depthOf = (c: Ctx, X: number, Z: number) => -X * c.sin + Z * c.cos;

/** Two-bone IK in 3D (law of cosines), pole decides where the middle joint goes. */
export function ik3(root: V3, target: V3, l1: number, l2: number, pole: V3, softK = 0.06): {mid: V3; end: V3} {
  const d0: V3 = [target[0] - root[0], target[1] - root[1], target[2] - root[2]];
  const dist = Math.hypot(...d0) || 1e-6;
  const maxD = (l1 + l2) * 0.999, minD = Math.abs(l1 - l2) + 1e-3;
  // soft reach: approach full extension smoothly (no pop)
  const soft = (l1 + l2) * softK;
  let d = dist;
  if (d > maxD - soft) d = maxD - soft + soft * (1 - Math.exp(-(d - (maxD - soft)) / soft));
  d = clamp(d, minD, maxD);
  const u: V3 = [d0[0] / dist, d0[1] / dist, d0[2] / dist];
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const pd = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
  let v: V3 = [pole[0] - pd * u[0], pole[1] - pd * u[1], pole[2] - pd * u[2]];
  const vl = Math.hypot(...v) || 1;
  v = [v[0] / vl, v[1] / vl, v[2] / vl];
  const mid: V3 = [root[0] + u[0] * a + v[0] * h, root[1] + u[1] * a + v[1] * h, root[2] + u[2] * a + v[2] * h];
  const end: V3 = [root[0] + u[0] * d, root[1] + u[1] * d, root[2] + u[2] * d];
  return {mid, end};
}

/** JOINT CREASE (only while bent): a short fold line on the INSIDE of a bent elbow/knee. Invisible when the limb is straight,
 *  fades in between `from`..`to` degrees of screen bend — so lines appear on a moving joint and never on a resting one. */
export function crease(a: P, b: P, c: P, halfW: number, from: number, to: number, color = INK): Part | null {
  const v1: P = [b[0] - a[0], b[1] - a[1]], v2: P = [c[0] - b[0], c[1] - b[1]];
  const l1 = Math.hypot(...v1) || 1, l2 = Math.hypot(...v2) || 1;
  const bend = Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / (l1 * l2), -1, 1)) / D2R;
  const k = clamp((bend - from) / (to - from));
  if (k <= 0.02) return null;
  let dx = -v1[0] / l1 + v2[0] / l2, dy = -v1[1] / l1 + v2[1] / l2;   // bisector → the inside of the bend
  const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
  const e: P = [b[0] + dx * halfW * 0.95, b[1] + dy * halfW * 0.95];
  const i: P = [b[0] + dx * halfW * 0.25, b[1] + dy * halfW * 0.25];
  const q: P = [(e[0] + i[0]) / 2 + (v2[0] / l2) * halfW * 0.22, (e[1] + i[1]) / 2 + (v2[1] / l2) * halfW * 0.22];
  return {jsx: <path d={`M${e[0].toFixed(1)} ${e[1].toFixed(1)}Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${i[0].toFixed(1)} ${i[1].toFixed(1)}`} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" opacity={0.85 * k} vectorEffect="non-scaling-stroke" />};
}
/** Limb shading is softer than body shading: a narrow dark band on a thin limb reads as a second outline. */
const LIMB_SH = 0.5;
/** Shoulder joint sits this far (× head height) below the shoulder line, so the arm's rounded top stays UNDER the torso's
 *  shoulder slope (0.13 made a "shoulder pad" bump above the line). */
const SHOULDER_DROP = 0.17;

/** Where a hand is, in the figure's own (rig-unit) space: the wrist point, the forearm direction (deg, + wrist turn),
 *  the hand length and which side. A held tool is drawn FROM this (tool-handling: hands follow the tool, the tool is
 *  parented to the hand). */
export type HandFrame = {x: number; y: number; angle: number; handLen: number; side: 'l' | 'r'; depth: number};
export type HoldFn = (h: HandFrame) => React.ReactNode;
export type HumanProps = {
  look: Look; theta?: number; pose?: Pose; expr?: Expr | keyof typeof EXPR; viseme?: string; blink?: number;
  x?: number; y?: number; scale?: number; id: string; shadow?: boolean; lookX?: number; lookY?: number;
  /** opt-in (2026-12-12): props held in each hand. `l`/`r` draw UNDER the fingers (a handle in a fist), `lOver`/`rOver`
   *  draw over the hand (a lantern bail, a rope end). Drawn inside the arm, so they layer with it (far arm → behind body). */
  hold?: {l?: HoldFn; r?: HoldFn; lOver?: HoldFn; rOver?: HoldFn};
  /** opt-in: called with both hand frames each render (to aim a camera, place a spark, or check a grip in QA). */
  onHands?: (h: {l: HandFrame; r: HandFrame}) => void;
};

/** Hand target (rig units, in the UPPER-BODY frame: x = character's left, y = down, z = forward, from the hip centre at
 *  standing height) → the ArmT the rig wants. Lets tool code place the TOOL first and compute the hands from it. */
export function armTo(L: Look, side: 'l' | 'r', target: V3, elbow = 0, palm?: number): ArmT {
  const S = humanSkeleton(L);
  const sx = (side === 'l' ? 1 : -1) * S.sw * 0.8, sy = S.shoulderY + SHOULDER_DROP * S.hh;
  const sgn = side === 'l' ? 1 : -1;
  return {out: (target[0] - sx) * sgn / S.armLen, down: (target[1] - sy) / S.armLen, fwd: target[2] / S.armLen, elbow, ...(palm ? {palm} : {})};
}

export function humanSkeleton(L: Look) {
  const hh = L.hh, total = L.heads * hh;
  const kid = !!L.kid;
  const legLen = total * (kid ? 0.42 : 0.47);   // owner 2026-12-13: more realistic (hip joint ≈ half the height)
  const headK = L.headK ?? (kid ? 1.1 : 1.16);   // adults ≈ 5.2–5.5 real heads tall, kids ≈ 4.2 (stylised but believable)
  const shoulderY = -(total - hh * (headK + (kid ? 0.06 : 0.13)));   // room for a visible neck
  const hipY = -legLen;
  const armLen = (hipY - shoulderY) + legLen * (kid ? 0.14 : 0.12);   // hanging wrist just below the hip joint, fingertips mid-thigh (real)
  const ankleH = hh * 0.11;
  const legSeg = (legLen - ankleH) / 2;
  return {hh, total, legLen, shoulderY, hipY, armLen, upper: armLen * 0.5, fore: armLen * 0.5, ankleH, legSeg,
    sw: L.shoulder * hh, hw: L.hip * hh, handLen: hh * (kid ? 0.52 : 0.62), headK};
}

export const Human: React.FC<HumanProps> = ({look: L, theta = 0, pose = {}, expr = 'content', viseme = 'X', blink = 0, x = 540, y = 1500, scale = 1, id, shadow = true, lookX, lookY, hold, onHands}) => {
  const c: Ctx = {cos: Math.cos(theta * D2R), sin: Math.sin(theta * D2R)};
  const S = humanSkeleton(L);
  const hh = S.hh;
  const e0 = typeof expr === 'string' ? EXPR[expr] : expr;
  const e: Expr = {...e0, lookX: lookX ?? e0.lookX, lookY: lookY ?? e0.lookY};
  const pel = pose.pelvis ?? [0, 0, 0];
  const lean = (pose.lean ?? 0) + (L.stoop ?? 0), sway = pose.sway ?? 0;
  const br = pose.breath ?? 0;
  const parts: Part[] = [];
  const back: Part[] = [], front: Part[] = [];

  // ---------- upper-body transform: bend about the hip centre ----------
  const hipC: V3 = [pel[0], S.hipY + pel[1], pel[2]];
  const up = (X: number, Y: number, Z: number): V3 => {
    // forward lean rotates (Y,Z) about the hip; sway rotates (X,Y)
    const dy = Y - S.hipY, la = lean * D2R, sa = sway * D2R;
    let y1 = dy * Math.cos(la), z1 = Z - dy * Math.sin(la);
    const x1 = X * Math.cos(sa) - y1 * Math.sin(sa); y1 = X * Math.sin(sa) + y1 * Math.cos(sa);
    return [x1 + hipC[0], y1 + hipC[1], z1 + hipC[2]];
  };
  const shrugY = -(pose.shrug ?? 0) * hh * 0.16 - br * hh * 0.025;
  const depth = (L.depth ?? 1.0) * S.sw;
  const belly = (L.belly ?? 0) * hh * 0.25;

  // torso levels: [Y, halfWidth X, frontZ, backZ]
  const T = S.hipY - S.shoulderY;
  const lv: [number, number, number, number][] = [
    [S.shoulderY + hh * 0.07 + shrugY * 0.5, S.sw * 0.9 * (1 + br * 0.015), depth * 0.55, -depth * 0.5],
    [S.shoulderY + T * 0.3, S.sw * 0.92 * (1 + br * 0.02), depth * 0.62 + belly * 0.2, -depth * 0.5],
    [S.shoulderY + T * 0.62, S.sw * 0.68 + belly * 0.6, depth * 0.48 + belly, -depth * 0.42],
    [S.hipY + hh * 0.06, Math.max(S.hw * 1.45, S.sw * 0.7) + belly * 0.4, depth * 0.45 + belly * 0.5, -depth * 0.52],
  ];
  const level = (i: number) => {
    const [Y, hw, fz, bz] = lv[i];
    const zc = (fz + bz) / 2, dz = (fz - bz) / 2;
    const C = up(0, Y, zc);
    const half = Math.sqrt((hw * c.cos) ** 2 + (dz * c.sin) ** 2);
    const cx = proj(c, C[0], C[1], C[2]);
    const fr = up(0, Y, fz);
    return {cx: cx[0], y: cx[1], half, front: proj(c, fr[0], fr[1], fr[2])[0]};
  };
  const LV = [0, 1, 2, 3].map(level);
  const edge = (i: number, s: number): P => [LV[i].cx + s * LV[i].half, LV[i].y];
  const neckW = hh * (L.kid ? 0.15 : 0.13);
  const neckBase = up(0, S.shoulderY + shrugY * 0.3 - hh * 0.03, depth * 0.05);
  const nb = proj(c, ...neckBase);
  const torsoPts: P[] = [
    [nb[0] - neckW * 1.15, nb[1]], [LV[0].cx - LV[0].half * 0.62, LV[0].y - hh * 0.035],   // sloped, rounded shoulders
    edge(0, -1), edge(1, -1), edge(2, -1), edge(3, -1),
    [LV[3].cx - LV[3].half * 0.45, LV[3].y + hh * 0.12], [LV[3].cx + LV[3].half * 0.45, LV[3].y + hh * 0.12],
    edge(3, 1), edge(2, 1), edge(1, 1), edge(0, 1),
    [LV[0].cx + LV[0].half * 0.62, LV[0].y - hh * 0.035], [nb[0] + neckW * 1.15, nb[1]],
  ];
  const torsoD = smoothClosed(torsoPts, 0.85);
  const frontVis = c.cos > -0.1;

  // ---------- arms ----------
  type ArmOut = {parts: Part[]; depth: number; frame: HandFrame};
  const arm = (side: 1 | -1): ArmOut => {   // side +1 = character's LEFT
    const t = (side > 0 ? pose.armL : pose.armR) ?? (side > 0 ? REST.armL : REST.armR);
    const sh = up(side * S.sw * 0.8, S.shoulderY + SHOULDER_DROP * hh + shrugY, 0);
    const tgt0: V3 = [side * t.out * S.armLen, t.down * S.armLen, t.fwd * S.armLen];
    // arm targets live in the upper-body frame (they bend with the lean)
    const tg = up(side * S.sw * 0.8 + tgt0[0], S.shoulderY + SHOULDER_DROP * hh + shrugY + tgt0[1], tgt0[2]);
    const ek = clamp(t.elbow ?? 0, -1, 1);
    // elbow DOWN and back (never a chicken wing); out for a shrug (ek > 0); TUCKED straight down under the hand (ek < 0:
    // ladders, rope climbs, anything gripped above the shoulder close to the body)
    const pole: V3 = ek >= 0 ? [side * lerp(0.22, 1, ek), lerp(0.6, 0.85, ek), lerp(-1, -0.15, ek)] : [side * 0.22 * (1 + ek), lerp(0.6, 1.4, -ek), -1];
    let {mid, end} = ik3(sh, tg, S.upper, S.fore, pole);
    if (t.palm) {          // two refinement passes: pull the wrist back along the forearm so the palm lands on the target
      for (let it = 0; it < 2; it++) {
        const dx = end[0] - mid[0], dy = end[1] - mid[1], dz = end[2] - mid[2], dl = Math.hypot(dx, dy, dz) || 1;
        const k = t.palm * S.handLen / dl;
        ({mid, end} = ik3(sh, [tg[0] - dx * k, tg[1] - dy * k, tg[2] - dz * k], S.upper, S.fore, pole));
      }
    }
    const s2 = proj(c, ...sh), m2 = proj(c, ...mid), w2 = proj(c, ...end);
    const aw = (L.armW ?? 1) * hh;
    const out: Part[] = [];
    const sleeveC = L.outfit === 'vest' ? L.shirt : L.shirt;
    const armD = taperedLimb([s2, m2, w2], [aw * 0.31, aw * 0.245, aw * 0.19]);
    const dirDeg = Math.atan2(w2[1] - m2[1], w2[0] - m2[0]) / D2R + ((side > 0 ? pose.wristL : pose.wristR) ?? 0);
    const hs = (side > 0 ? pose.handL : pose.handR) ?? 'relaxed';
    const ts = (side > 0 ? pose.thumbL : pose.thumbR) ?? (side > 0 ? -1 : 1) * (c.cos >= 0 ? 1 : -1);
    const bk = (side > 0 ? pose.backL : pose.backR) ?? false;
    const hang = clamp((t.down - 0.6) / 0.3) * clamp(1 - Math.abs(t.fwd) * 2) * clamp(1 - t.out * 2);
    const edgeK = lerp(1, 0.62, hang * Math.abs(c.cos));
    const hand0 = handParts(w2, dirDeg, S.handLen, hs, {thumbSide: ts, back: bk, skin: L.skin, edge: edgeK});
    const frame: HandFrame = {x: w2[0], y: w2[1], angle: dirDeg, handLen: S.handLen, side: side > 0 ? 'l' : 'r', depth: depthOf(c, end[0], end[2])};
    const hUnder = side > 0 ? hold?.l : hold?.r, hOver = side > 0 ? hold?.lOver : hold?.rOver;
    const hand: Part[] = [...(hUnder ? [{jsx: <g>{hUnder(frame)}</g>}] : []), ...hand0, ...(hOver ? [{jsx: <g>{hOver(frame)}</g>}] : [])];
    // SEAMLESS SHOULDER: the arm's cap line fades out around the shoulder joint (no puppet pivot circle on the torso);
    // its edge line stays wherever the arm really crosses in front of the body.
    const shoulderHide = {c: s2 as [number, number], r: aw * 0.46};
    const elbowCrease = crease(s2, m2, w2, aw * 0.12, 45, 95, L.sleeve === 'long' ? INK : shadowOf(L.skin, 1.4));
    if (L.sleeve === 'long') {
      out.push({d: armD, fill: sleeveC, sh: aw * 0.06, shAmt: LIMB_SH, hide: [shoulderHide]});
      if (elbowCrease) out.push(elbowCrease);
      out.push(...hand);
      // cuff = a thin hem BAND painted inside the sleeve end (clipped to the arm, so no rounded "bow-tie" ends) + ONE hem
      // line where the hand comes out. Sleeve colour a shade darker, or the white shirt cuff for a suit.
      const fl = Math.hypot(w2[0] - m2[0], w2[1] - m2[1]) || 1;
      const ux = (w2[0] - m2[0]) / fl, uy = (w2[1] - m2[1]) / fl;
      const cuffC = L.outfit === 'suit' ? (L.under ?? PAL.white) : shadowOf(sleeveC, 0.32);
      const band = taperedLimb([[w2[0] - ux * aw * 0.13, w2[1] - uy * aw * 0.13], [w2[0] + ux * aw * 0.2, w2[1] + uy * aw * 0.2]], [aw * 0.3, aw * 0.3]);
      const hw = aw * 0.105, hx = w2[0] + ux * aw * 0.06, hy = w2[1] + uy * aw * 0.06;
      const cid = `${id}-cuff${side}`.replace(/[^a-zA-Z0-9_-]/g, '');
      out.push({jsx: (
        <g>
          <defs><clipPath id={cid}><path d={armD} /></clipPath></defs>
          <path d={band} fill={cuffC} clipPath={`url(#${cid})`} />
          <path d={`M${hx - uy * hw} ${hy + ux * hw}Q${hx + ux * hw * 0.35} ${hy + uy * hw * 0.35} ${hx + uy * hw} ${hy - ux * hw}`} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </g>
      )});
    } else {
      const skinStart: P = [s2[0] + (m2[0] - s2[0]) * 0.3, s2[1] + (m2[1] - s2[1]) * 0.3];
      out.push({d: taperedLimb([skinStart, m2, w2], [aw * 0.28, aw * 0.245, aw * 0.19]), fill: L.skin, sh: aw * 0.06, shAmt: LIMB_SH});
      if (elbowCrease) out.push(elbowCrease);
      out.push(...hand);
      // the sleeve starts a little ABOVE the shoulder joint and is wider than the arm, so no skin cap peeks over it
      const sA: P = [s2[0] + (m2[0] - s2[0]) * 0.04, s2[1] + (m2[1] - s2[1]) * 0.04];   // cap follows the shoulder slope (no pad)
      const sEnd: P = [s2[0] + (m2[0] - s2[0]) * 0.6, s2[1] + (m2[1] - s2[1]) * 0.6];
      out.push({d: taperedLimb([sA, sEnd], [aw * 0.27, aw * 0.265]), fill: sleeveC, sh: aw * 0.06, shAmt: LIMB_SH, hide: [{c: s2 as [number, number], r: aw * 0.55}]});
    }
    return {parts: out, depth: depthOf(c, mid[0], mid[2]) + depthOf(c, end[0], end[2]), frame};
  };

  // ---------- legs ----------
  const leg = (side: 1 | -1) => {
    const f = (side > 0 ? pose.footL : pose.footR) ?? [0, 0, 0];
    const hip: V3 = [hipC[0] + side * S.hw, hipC[1], hipC[2]];
    const foot: V3 = [side * (S.hw + hh * 0.04) + f[0] * side, -S.ankleH - f[1], f[2]];
    const {mid: knee, end: ank} = ik3(hip, foot, S.legSeg, S.legSeg, [side * 0.12, 0, 1], 0.015);   // standing legs nearly straight (real), only a soft knee
    const h2 = proj(c, ...hip), k2 = proj(c, ...knee), a2 = proj(c, ...ank);
    const lw = (L.legW ?? 1) * hh;
    const out: Part[] = [];
    const isSkirt = !!L.skirt;
    out.push({d: taperedLimb([h2, k2, a2], [lw * 0.5, lw * 0.35, lw * 0.25]), fill: isSkirt ? (L.socks ?? L.skin) : L.pants, sh: lw * 0.07, shAmt: LIMB_SH});
    const kc = crease(h2, k2, a2, lw * 0.16, 30, 80);
    if (kc) out.push(kc);
    // shoe: heel → toe along +Z, width along X
    const sw2 = hh * 0.23, heel = -hh * 0.1, toe = hh * (L.kid ? 0.29 : 0.36), sy = -f[1];
    const hx = proj(c, ank[0], 0, ank[2] + heel)[0], tx = proj(c, ank[0], 0, ank[2] + toe)[0];
    const wx = (sw2 / 2) * Math.abs(c.cos) + hh * 0.03;
    const dir = Math.abs(tx - hx) < 2 ? 0 : Math.sign(tx - hx);
    const lft = Math.min(hx, tx) - wx, rgt = Math.max(hx, tx) + wx;
    const top = sy - hh * 0.17, toeTop = sy - hh * 0.09;
    const shoePts: P[] = dir === 0
      ? [[lft, sy], [rgt, sy], [rgt, toeTop], [(lft + rgt) / 2, top + hh * 0.02], [lft, toeTop]]
      : dir > 0
        ? [[lft, sy], [rgt, sy], [rgt + hh * 0.01, toeTop + hh * 0.03], [rgt - hh * 0.1, toeTop - hh * 0.01], [a2[0] + hh * 0.05, top], [lft + hh * 0.02, top + hh * 0.02]]
        : [[rgt, sy], [lft, sy], [lft - hh * 0.01, toeTop + hh * 0.03], [lft + hh * 0.1, toeTop - hh * 0.01], [a2[0] - hh * 0.05, top], [rgt - hh * 0.02, top + hh * 0.02]];
    out.push({d: smoothClosed(shoePts, 0.7), fill: L.shoes, sh: hh * 0.03});
    return {parts: out, depth: depthOf(c, knee[0], knee[2]), ground: sy};
  };

  // ---------- head ----------
  const headTheta = theta + (pose.headTurn ?? 0);
  const H = hh * S.headK / 2, W = H * (L.headW ?? 0.88);
  const neckTop = up(0, S.shoulderY - hh * 0.22, depth * 0.08);
  const headC = up(0, -(S.total - H) + shrugY * 0.2, depth * 0.12);
  const hc = proj(c, ...headC);
  const nt = proj(c, ...neckTop);
  const tilt = (pose.headTilt ?? 0) + sway * 0.4;
  const tf = `translate(${hc[0].toFixed(1)} ${hc[1].toFixed(1)}) rotate(${tilt.toFixed(2)})`;
  const f: FaceLook = {W, H, shape: L.shape, skin: L.skin, iris: L.iris, nose: L.nose, eyeScale: L.eyeScale,
    eyeY: (L.eyeY ?? (L.kid ? 0.16 : 0.06)) + (pose.headNod ?? 0) * 0.006, browColor: L.browColor ?? L.hairColor, glasses: L.glasses,
    moustache: L.moustache, blush: L.blush, kid: L.kid, lashes: L.lashes, browThick: L.browThick};
  const hair = hairParts(L.hair, W, H, headTheta, L.hairColor, L.accent);
  const headParts: Part[] = [];
  for (const p of hair.back) headParts.push({...p, tf});
  for (const p of earParts(f, headTheta, false)) headParts.push({...p, tf});
  headParts.push({d: smoothClosed(headOutline(L.shape, W, H, headTheta), 1), fill: L.skin, sh: W * 0.09, shAmt: 0.55, tf});
  const ng = noseGeom(f, headTheta);
  if (!ng.hidden && ng.profile) headParts.push({d: ng.d, fill: L.skin, sh: W * 0.04, shAmt: 0.55, tf});
  for (const p of hair.front) headParts.push({...p, tf});
  for (const p of earParts(f, headTheta, true)) headParts.push({...p, tf});
  const mp = moustachePart(f, headTheta);
  if (!ng.hidden && !ng.profile) headParts.push({jsx: (
    <g>
      <ellipse cx={ng.tip.cx} cy={ng.tip.cy} rx={ng.tip.rx} ry={ng.tip.ry} fill={shadowOf(L.skin, 0.35)} opacity={0.55} />
      <path d={ng.stroke} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ), tf});
  headParts.push({jsx: <FaceDecals f={f} theta={headTheta} e={e} viseme={viseme} blink={blink} id={`${id}-face`} />, tf});
  if (mp) headParts.push({...mp, tf, outline: false});
  for (const p of hair.top) headParts.push({...p, tf});
  if (L.hat === 'flatcap') for (const p of flatCapParts(W, H, headTheta, L.hatColor ?? '#4A4038')) headParts.push({...p, tf});

  // ---------- outfit overlays (on the torso) ----------
  const over: Part[] = [];
  const fc = (i: number) => LV[i].front;
  const squeeze = Math.max(0, c.cos);
  if (frontVis && squeeze > 0.05) {
    const vy0 = LV[0].y, vy3 = LV[3].y;
    if (L.outfit === 'vest' || L.outfit === 'waistcoat') {
      const wc = L.outfit === 'waistcoat';
      const inset = 0.86;
      const pts: P[] = [
        [LV[0].cx - LV[0].half * 0.62, vy0 + hh * 0.02], [fc(0) - neckW * 1.35 * squeeze, vy0], [fc(1), LV[1].y + hh * (wc ? 0.34 : 0.1)],
        [fc(0) + neckW * 1.35 * squeeze, vy0], [LV[0].cx + LV[0].half * 0.62, vy0 + hh * 0.02],
        [LV[1].cx + LV[1].half * inset, LV[1].y + hh * 0.08], [LV[2].cx + LV[2].half * 0.97, LV[2].y], [LV[3].cx + LV[3].half * 0.99, vy3 + hh * 0.02],
        [LV[3].cx - LV[3].half * 0.99, vy3 + hh * 0.02], [LV[2].cx - LV[2].half * 0.97, LV[2].y], [LV[1].cx - LV[1].half * inset, LV[1].y + hh * 0.08],
      ];
      over.push({d: smoothClosed(pts, 0.5), fill: L.accent ?? '#CDD64A', sh: hh * 0.06, shAmt: 0.5, outline: false});
      if (wc) {
        const cx0 = fc(1), cx1 = fc(3);
        for (let i = 0; i < 4; i++) {
          const k = 0.32 + i * 0.2, yy = lerp(LV[1].y + hh * 0.34, vy3, k);
          over.push({jsx: <circle cx={lerp(cx0, cx1, k)} cy={yy} r={hh * 0.028} fill={L.accent2 ?? shadowOf(L.accent ?? '#3A3430', 0.5)} stroke={INK} strokeWidth={1.6} />});
        }
        over.push({jsx: <path d={`M${lerp(cx0, cx1, 0.25)} ${lerp(LV[1].y + hh * 0.34, vy3, 0.25)}L${lerp(cx0, cx1, 1)} ${vy3}`} stroke={INK} strokeWidth={1.6} opacity={0.5} />});
      }
      if (!wc) for (const yy of [LV[1].y + hh * 0.32, LV[2].y + hh * 0.22]) {
        const k = (yy - LV[1].y) / (LV[3].y - LV[1].y);
        const cx = lerp(LV[1].cx, LV[3].cx, k), half = lerp(LV[1].half, LV[3].half, k) * 0.97;
        over.push({d: `M${cx - half} ${yy - 7}L${cx + half} ${yy - 7}L${cx + half} ${yy + 7}L${cx - half} ${yy + 7}Z`, fill: L.accent2 ?? '#E4E2DA', outline: false, inner: 2.4});
      }
    }
    if (L.outfit === 'suit' || L.outfit === 'cardigan') {
      const vw = (L.outfit === 'suit' ? 0.42 : 0.5) * S.sw * squeeze;
      const vb = L.outfit === 'suit' ? LV[1].y + hh * 0.38 : LV[1].y + hh * 0.3;
      over.push({d: smoothClosed([[fc(0) - vw, vy0 - hh * 0.01], [fc(0) + vw, vy0 - hh * 0.01], [lerp(fc(1), fc(2), 0.4), vb]], 0.2), fill: L.under ?? PAL.white, sh: 0, outline: false, inner: 2.6});
      if (L.outfit === 'suit') {
        const tx = lerp(fc(0), fc(1), 0.5), tw = hh * 0.055 * (0.4 + 0.6 * squeeze);
        over.push({d: smoothClosed([[fc(0) - tw, vy0 + hh * 0.02], [fc(0) + tw, vy0 + hh * 0.02], [tx + tw * 1.4, vb - hh * 0.04], [tx, vb + hh * 0.06], [tx - tw * 1.4, vb - hh * 0.04]], 0.3), fill: L.accent ?? PAL.barn, sh: 3, outline: false, inner: 2.6});
        // lapels
        for (const s of [-1, 1]) {
          over.push({jsx: <path d={`M${fc(0) + s * vw} ${vy0}L${lerp(fc(1), fc(2), 0.4)} ${vb}`} stroke={INK} strokeWidth={3} fill="none" />});
          over.push({jsx: <path d={`M${fc(0) + s * vw * 1.6} ${vy0 + hh * 0.05}L${fc(0) + s * vw * 0.75} ${LV[1].y + hh * 0.05}L${fc(0) + s * vw * 1.1} ${LV[1].y + hh * 0.14}`} stroke={INK} strokeWidth={2.6} fill="none" strokeLinejoin="round" />});
        }
      }
      const by0 = vb + hh * 0.08;
      for (let i = 0; i < 3; i++) {
        const yy = by0 + i * (L.outfit === 'suit' ? hh * 0.22 : hh * 0.17);
        if (yy > LV[3].y) break;
        const k = clamp((yy - LV[1].y) / (LV[3].y - LV[1].y), 0, 1);
        over.push({jsx: <circle cx={lerp(fc(1), fc(3), k) + (L.outfit === 'cardigan' ? 0 : 0)} cy={yy} r={hh * 0.035} fill={L.accent2 ?? shadowOf(L.shirt)} stroke={INK} strokeWidth={2.2} />});
      }
      if (L.outfit === 'cardigan') over.push({jsx: <path d={`M${lerp(fc(1), fc(2), 0.4)} ${vb}L${fc(3)} ${LV[3].y + hh * 0.08}`} stroke={INK} strokeWidth={2.6} fill="none" />});
    }
    if (L.outfit === 'hoodie') {
      over.push({jsx: <path d={smoothOpen([[LV[2].cx - LV[2].half * 0.5 * squeeze, LV[2].y + hh * 0.05], [fc(2), LV[2].y - hh * 0.02], [LV[2].cx + LV[2].half * 0.5 * squeeze, LV[2].y + hh * 0.05], [LV[3].cx + LV[3].half * 0.55 * squeeze, LV[3].y], [LV[3].cx - LV[3].half * 0.55 * squeeze, LV[3].y]], 0.4) + 'Z'} fill={shadowOf(L.shirt, 0.35)} stroke={INK} strokeWidth={2.6} />});
      for (const s of [-1, 1]) over.push({jsx: <path d={`M${fc(0) + s * neckW * 0.6} ${LV[0].y + hh * 0.04}q${s * 3} ${hh * 0.18} ${-s * 2} ${hh * 0.3}`} stroke={L.accent2 ?? PAL.white} strokeWidth={4} fill="none" strokeLinecap="round" />});
    }
    if (L.outfit === 'raincoat') {
      for (let i = 0; i < 3; i++) {
        const yy = LV[1].y + hh * (0.05 + i * 0.22);
        const k = clamp((yy - LV[1].y) / (LV[3].y - LV[1].y), 0, 1);
        over.push({jsx: <rect x={lerp(fc(1), fc(3), k) - hh * 0.05} y={yy - hh * 0.018} width={hh * 0.1} height={hh * 0.036} rx={hh * 0.015} fill={L.accent2 ?? '#5B4632'} stroke={INK} strokeWidth={2} />});
      }
    }
  }
  // coat skirt (raincoat) / skirt over the thighs
  const skirtPart = (len: number, color: string, flare: number): Part => {
    const y0 = LV[3].y - hh * 0.12, y1 = LV[3].y + len;
    const half = LV[3].half;
    return {d: smoothClosed([[LV[3].cx - half * 0.98, y0], [LV[3].cx + half * 0.98, y0], [LV[3].cx + half * (1 + flare), y1], [LV[3].cx, y1 + hh * 0.02], [LV[3].cx - half * (1 + flare), y1]], 0.5), fill: color, sh: hh * 0.06};
  };
  // hood behind the head (raincoat/hoodie)
  const hoodBack: Part[] = [];
  if (L.outfit === 'hoodie' || L.outfit === 'raincoat') {
    const hz = up(0, S.shoulderY - hh * 0.02, -depth * 0.25);
    const h2 = proj(c, ...hz);
    hoodBack.push({d: ellipsePath(h2[0] - c.sin * hh * 0.12, h2[1] - hh * 0.06, S.sw * (0.55 + 0.25 * Math.abs(c.cos)), hh * 0.2), fill: shadowOf(L.shirt, 0.25), sh: hh * 0.04});
  }

  // ---------- assemble in depth order ----------
  const aL = arm(1), aR = arm(-1);
  onHands?.({l: aL.frame, r: aR.frame});
  const lL = leg(1), lR = leg(-1);
  const legs = lL.depth >= lR.depth ? [lR, lL] : [lL, lR];
  // which arm is behind the torso: the one whose shoulder is farther from the viewer
  const shL = depthOf(c, S.sw, 0), shR = depthOf(c, -S.sw, 0);
  const farArm = shL < shR ? aL : aR, nearArm = shL < shR ? aR : aL;
  const turned = Math.abs(c.sin) > 0.35;
  const backView = c.cos < -0.1;
  if (turned || backView) parts.push(...farArm.parts);
  parts.push(...hoodBack);
  for (const lg of legs) parts.push(...lg.parts);
  if (L.skirt) parts.push(skirtPart(S.legLen * 0.42, L.skirt, 0.18));
  parts.push({d: smoothClosed([[nt[0] - neckW, nt[1]], [nt[0] + neckW, nt[1]], [nb[0] + neckW * 1.15, nb[1] + hh * 0.05], [nb[0] - neckW * 1.15, nb[1] + hh * 0.05]], 0.6), fill: L.skin, sh: neckW * 0.4});
  parts.push({d: torsoD, fill: L.shirt, sh: hh * 0.09});
  if (L.outfit === 'raincoat') parts.push(skirtPart(S.legLen * 0.3, L.shirt, 0.12));
  parts.push(...over);
  if (!(turned || backView)) parts.push(...farArm.parts);
  if (backView) parts.push(...nearArm.parts);
  parts.push(...headParts);
  if (!backView) parts.push(...nearArm.parts);

  const groundShadow = shadow ? (
    <ellipse cx={0} cy={4} rx={S.sw * (1.1 + 0.25 * Math.abs(c.sin))} ry={hh * 0.12} fill="#1A120C" opacity={0.22} />
  ) : null;
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      {groundShadow}
      <InkParts parts={parts} id={id} ls={Math.pow(scale, 0.45)} />
    </g>
  );
};


/** Flat cloth cap (Victorian/Edwardian working men): a soft crown sitting on the top of the head, drooping a little toward
 *  the front, a band, and a short stiff peak that follows the face direction (crescent from the front, sticks out in
 *  profile, hidden from behind). Head-local coords (centre 0,0, top −H). */
function flatCapParts(W: number, H: number, theta: number, color: string): Part[] {
  const s = Math.sin(theta * D2R), cth = Math.cos(theta * D2R), as = Math.abs(s);
  const fwd = s * W * 0.22;
  const crown: P[] = [[-W * 1.04, -H * 0.5], [-W * 1.08 + fwd * 0.3, -H * 0.82], [-W * 0.6 + fwd, -H * 1.1], [W * 0.2 + fwd, -H * 1.16],
    [W * 0.82 + fwd, -H * 0.98], [W * 1.1 + fwd * 0.6, -H * 0.66], [W * 1.04, -H * 0.5], [0, -H * 0.56]];
  const out: Part[] = [{d: smoothClosed(crown, 0.9), fill: color, sh: W * 0.12}];
  out.push({jsx: <path d={`M${-W * 1.0} ${-H * 0.6}Q${fwd * 0.5} ${-H * 0.7} ${W * 1.02} ${-H * 0.6}`} stroke={INK} strokeWidth={1.8} fill="none" opacity={0.55} />});
  out.push({jsx: <path d={`M${-W * 0.5 + fwd} ${-H * 1.02}Q${W * 0.1 + fwd} ${-H * 1.12} ${W * 0.7 + fwd} ${-H * 0.92}`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.12} strokeLinecap="round" />});
  if (cth > -0.35) {
    const hw = W * (0.85 * Math.abs(cth) + 0.3), bx = s * W * 0.62;
    const tip = s * W * 0.95;
    const brim: P[] = [[bx - hw * (1 - as * 0.55), -H * 0.6], [bx + tip * 0.6, -H * (0.6 - 0.1 * (1 - as))], [bx + tip, -H * 0.5], [bx + tip * 0.4, -H * 0.42 + H * 0.06 * as],
      [bx + hw * (1 - as * 0.55) * (1 - as) , -H * 0.55]];
    const front: P[] = [[-hw, -H * 0.6], [0, -H * 0.62], [hw, -H * 0.6], [hw * 0.55, -H * 0.47], [0, -H * 0.43], [-hw * 0.55, -H * 0.47]];
    const pts = as < 0.35 ? front.map(([x, y]) => [x + s * W * 0.9, y] as P) : brim;
    out.push({d: smoothClosed(pts, 0.8), fill: shadowOf(color, 0.4), sh: 0});
  }
  return out;
}
