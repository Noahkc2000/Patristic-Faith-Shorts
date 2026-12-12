// JOBS CHANNEL quadruped rig (side view, facing +x; facing −1 mirrors). Real joints: front = shoulder → elbow (points
// BACK) → carpus → toe; hind = hip → stifle/knee (points FORWARD, high near the belly) → hock (the "backward knee") → toe.
// Walk = 4-beat lateral sequence (LH → LF → RH → RF) with PLANTED feet: a stance foot moves backward under the body at
// exactly the body's speed, so it never slides on the ground (use `quadWalk().speed` to move the animal).
import React from 'react';
import {Part, InkParts} from './Ink';
import {INK, PAL, shadowOf} from './style';
import {P, add, capsule, clamp, ellipsePath, lerp, rot, smoothClosed, taperedLimb} from './geom';
import {ik3} from './Human';

export type Species = {
  name: string; sh: number; hipH: number; len: number; chest: number; belly: number;
  fl: [number, number, number]; hl: [number, number, number]; legW: [number, number, number];
  neck: number; neckW: number; headL: number; headH: number;
  coat: string; under: string; patch?: string; socks?: string; hoof?: string; mane?: string;
  ear: 'fold' | 'tall' | 'long'; tail: 'wag' | 'brush' | 'tuft'; tailLen: number; tailW: number;
  muzzle: 'dog' | 'donkey' | 'fox'; iris: string; stride: number; lift: number; hz: number;
  collar?: string; tag?: string; tailTip?: string; cross?: string;
};
export const DOG: Species = {
  name: 'Biscuit (dog)', sh: 150, hipH: 146, len: 150, chest: 74, belly: 56, fl: [48, 50, 22], hl: [52, 52, 38], legW: [34, 22, 17],
  neck: 50, neckW: 40, headL: 92, headH: 60, coat: '#E9D8B8', under: '#F5EBD6', patch: '#6B4A33', ear: 'fold', tail: 'wag', tailLen: 70, tailW: 15,
  muzzle: 'dog', iris: '#5A3A1E', stride: 64, lift: 16, hz: 1.0, collar: '#7A4A2A', tag: '#D9B44A',
};
export const DONKEY: Species = {
  name: 'Pip (donkey)', sh: 220, hipH: 224, len: 210, chest: 98, belly: 84, fl: [66, 70, 30], hl: [72, 72, 56], legW: [46, 28, 21],
  neck: 74, neckW: 62, headL: 150, headH: 72, coat: '#9A958C', under: '#EDE4D2', hoof: '#3B3029', mane: '#4E4842', cross: '#4E4842',
  ear: 'long', tail: 'tuft', tailLen: 110, tailW: 10, muzzle: 'donkey', iris: '#3A2A1E', stride: 82, lift: 16, hz: 0.8,
};
export const FOX: Species = {
  name: 'Wren (fox)', sh: 112, hipH: 112, len: 132, chest: 56, belly: 40, fl: [36, 40, 18], hl: [40, 42, 30], legW: [26, 16, 13],
  neck: 36, neckW: 30, headL: 78, headH: 46, coat: '#C8642E', under: '#F4E8D6', socks: '#4B5058', ear: 'tall', tail: 'brush', tailLen: 110,
  tailW: 34, tailTip: '#F6F0E4', muzzle: 'fox', iris: '#D8962A', stride: 54, lift: 14, hz: 1.15,
};
export const ANIMALS = [DOG, DONKEY, FOX];

export type QExpr = {lid: number; brow: number; earUp: number; mouth: number; lookX?: number; lookY?: number};
export const QEXPR: Record<string, QExpr> = {
  content: {lid: 0.15, brow: 0, earUp: 0.3, mouth: 0},
  happy: {lid: 0.1, brow: 0.4, earUp: 0.6, mouth: 0.45},
  alert: {lid: 0, brow: 0.7, earUp: 1, mouth: 0, lookX: 0.6},
  sad: {lid: 0.45, brow: -0.2, earUp: -0.6, mouth: 0, lookY: 0.5},
  sly: {lid: 0.45, brow: -0.5, earUp: 0.5, mouth: 0.1},
  tired: {lid: 0.6, brow: -0.3, earUp: -0.4, mouth: 0},
};

/** Planted 4-beat walk. Returns per-leg toe offsets (x along the body, lift) and the body speed that keeps stance feet still. */
export function quadWalk(t: number, sp: Species, walking = 1) {
  const duty = 0.66, hz = sp.hz;
  const leg = (off: number) => {
    const p = (((t * hz - off) % 1) + 1) % 1;
    if (p < duty) return {x: sp.stride * (0.5 - p / duty) * walking, lift: 0, swing: 0};
    const q = (p - duty) / (1 - duty);
    const e = 0.5 - 0.5 * Math.cos(Math.PI * q);
    return {x: sp.stride * (-0.5 + e) * walking, lift: Math.sin(Math.PI * q) * sp.lift * walking, swing: Math.sin(Math.PI * q) * walking};
  };
  const a = t * hz * Math.PI * 2;
  return {
    LH: leg(0), LF: leg(0.25), RH: leg(0.5), RF: leg(0.75),
    bob: -Math.abs(Math.sin(a)) * 3 * walking, headNod: Math.sin(a * 2 + 0.6) * 4 * walking,
    speed: (sp.stride * hz / duty) * walking,
  };
}

type Legs = {LH: {x: number; lift: number; swing: number}; LF: {x: number; lift: number; swing: number}; RH: {x: number; lift: number; swing: number}; RF: {x: number; lift: number; swing: number}};
const STAND: Legs = {LH: {x: 0, lift: 0, swing: 0}, LF: {x: 0, lift: 0, swing: 0}, RH: {x: 0, lift: 0, swing: 0}, RF: {x: 0, lift: 0, swing: 0}};

export const Quadruped: React.FC<{
  sp: Species; id: string; x?: number; y?: number; scale?: number; facing?: 1 | -1; t?: number;
  legs?: Legs; bob?: number; headUp?: number; headNod?: number; expr?: QExpr | string; blink?: number; tailWag?: number; breath?: number;
}> = ({sp, id, x = 540, y = 1500, scale = 1, facing = 1, t = 0, legs = STAND, bob = 0, headUp = 0, headNod = 0, expr = 'content', blink = 0, tailWag = 0.4, breath = 0}) => {
  const e = typeof expr === 'string' ? QEXPR[expr] : expr;
  const parts: Part[] = [];
  const xw = sp.len * 0.5, xh = -sp.len * 0.5;          // withers / hip x
  const yw = -sp.sh + bob, yh = -sp.hipH + bob;
  const ch = sp.chest * (1 + breath * 0.02);
  // ---- legs ---- (every leg / neck / tail path is remembered: the BODY's line is hidden where they join it)
  const legPaths: string[] = [];
  const shoulderJ: P = [xw - sp.len * 0.06, yw + ch * 0.42];
  const hipJ: P = [xh + sp.len * 0.08, yh + ch * 0.3];
  const frontLeg = (L: {x: number; lift: number; swing: number}, far: boolean): Part[] => {
    const toe: P = [shoulderJ[0] + sp.fl[0] * 0.15 + L.x, -L.lift];
    const fold = L.swing;
    const carpus: P = add(toe, [lerp(-sp.fl[2] * 0.22, sp.fl[2] * 0.75, fold), lerp(-sp.fl[2] * 0.97, -sp.fl[2] * 0.7, fold)]);
    const {mid: elbow, end} = ik3([shoulderJ[0], shoulderJ[1], 0], [carpus[0], carpus[1], 0], sp.fl[0], sp.fl[1], [-1, 0.25, 0]);
    const col = far ? shadowOf(sp.coat, 0.55) : sp.coat;
    const low = sp.socks ? (far ? shadowOf(sp.socks, 0.5) : sp.socks) : col;
    const legD = taperedLimb([shoulderJ, [elbow[0], elbow[1]], [end[0], end[1]], toe], [sp.legW[0], sp.legW[1], sp.legW[2], sp.legW[2] * 0.9]);
    const out: Part[] = [{d: legD, fill: col, sh: 4, shAmt: LEG_SH}];
    if (sp.socks) out.push(sockMark(legD, [lerp(elbow[0], end[0], 0.7), lerp(elbow[1], end[1], 0.7)], toe, sp.legW[2] * 1.8, low, `${id}-${far ? 'f' : 'n'}F`));
    out.push(footPart(sp, toe, far, fold, legD));
    legPaths.push(legD);
    return out;
  };
  const hindLeg = (L: {x: number; lift: number; swing: number}, far: boolean): Part[] => {
    const toe: P = [hipJ[0] - sp.hl[0] * 0.05 + L.x, -L.lift];
    const fold = L.swing;
    const hock: P = add(toe, [lerp(-sp.hl[2] * 0.3, -sp.hl[2] * 0.55, fold), lerp(-sp.hl[2] * 0.95, -sp.hl[2] * 0.8, fold)]);
    const {mid: knee, end} = ik3([hipJ[0], hipJ[1], 0], [hock[0], hock[1], 0], sp.hl[0], sp.hl[1], [1, 0.1, 0]);
    const col = far ? shadowOf(sp.coat, 0.55) : sp.coat;
    const low = sp.socks ? (far ? shadowOf(sp.socks, 0.5) : sp.socks) : col;
    const legD = taperedLimb([[hipJ[0] - 4, hipJ[1] - 10], [knee[0], knee[1]], [end[0], end[1]], toe], [sp.legW[0] * 1.35, sp.legW[1] * 1.1, sp.legW[2], sp.legW[2] * 0.88]);
    const out: Part[] = [{d: legD, fill: col, sh: 4, shAmt: LEG_SH}];
    if (sp.socks) out.push(sockMark(legD, [lerp(knee[0], end[0], 0.8), lerp(knee[1], end[1], 0.8)], toe, sp.legW[2] * 1.8, low, `${id}-${far ? 'f' : 'n'}H`));
    out.push(footPart(sp, toe, far, fold, legD));
    legPaths.push(legD);
    return out;
  };
  parts.push(...hindLeg(legs.RH, true), ...frontLeg(legs.RF, true));
  // ---- tail (behind the body), follow-through: each segment lags the one before ----
  const tailBase: P = [xh + sp.len * 0.02, yh + 8];
  const tailPts: P[] = [tailBase];
  const segs = 5;
  const baseAng = sp.tail === 'wag' ? -125 : sp.tail === 'brush' ? -200 : -255;
  for (let i = 1; i <= segs; i++) {
    const lag = i * 0.07;
    const wag = Math.sin((t - lag) * Math.PI * 2 * (sp.tail === 'wag' ? 2.2 : 0.7)) * tailWag * (sp.tail === 'wag' ? 22 : 9) * (i / segs);
    const droop = sp.tail === 'brush' ? (i <= 3 ? i * 12 : 36 - (i - 3) * 16) : sp.tail === 'tuft' ? 0 : -i * 3;
    const a = (baseAng + wag + droop) * Math.PI / 180;
    const prev = tailPts[i - 1];
    tailPts.push([prev[0] + Math.cos(a) * sp.tailLen / segs, prev[1] + Math.sin(a) * sp.tailLen / segs]);
  }
  const tailStart = parts.length;
  if (sp.tail === 'brush') {
    parts.push({d: taperedLimb(tailPts, [sp.tailW * 0.5, sp.tailW * 0.9, sp.tailW, sp.tailW * 1.05, sp.tailW * 0.95, sp.tailW * 0.6]), fill: sp.coat, sh: 5});
    const tipPts = tailPts.slice(4);
    parts.push({d: taperedLimb(tipPts, [sp.tailW * 0.88, sp.tailW * 0.5]), fill: sp.tailTip ?? PAL.white, sh: 0, outline: false, inner: 0});
  } else if (sp.tail === 'tuft') {
    parts.push({d: taperedLimb(tailPts, [sp.tailW, sp.tailW * 0.8, sp.tailW * 0.7, sp.tailW * 0.6, sp.tailW * 0.6, sp.tailW * 0.6]), fill: sp.coat, sh: 2});
    const tip = tailPts[segs];
    parts.push({d: smoothClosed([[tip[0] - 9, tip[1] - 14], [tip[0] + 9, tip[1] - 14], [tip[0] + 12, tip[1] + 18], [tip[0], tip[1] + 28], [tip[0] - 12, tip[1] + 18]], 0.8), fill: sp.mane ?? INK, sh: 3});
  } else {
    parts.push({d: taperedLimb(tailPts, [sp.tailW, sp.tailW * 0.95, sp.tailW * 0.85, sp.tailW * 0.7, sp.tailW * 0.55, sp.tailW * 0.3]), fill: sp.coat, sh: 3});
  }
  const tailPaths = parts.slice(tailStart).filter((p) => p.d && p.outline !== false).map((p) => p.d as string);
  // ---- neck + head ----
  const neckBase: P = [xw + sp.len * 0.02, yw + ch * 0.15];
  const ang = (-38 - headUp + headNod) * Math.PI / 180;
  const headPivot: P = [neckBase[0] + Math.cos(ang) * sp.neck, neckBase[1] + Math.sin(ang) * sp.neck];
  if (sp.mane) parts.push({d: taperedLimb([[neckBase[0] - 18, neckBase[1] - 8], [lerp(neckBase[0], headPivot[0], 0.55) - 12, lerp(neckBase[1], headPivot[1], 0.55) - 10], [headPivot[0] - 6, headPivot[1] - sp.headH * 0.3]], [30, 28, 22]), fill: sp.mane, sh: 3});
  const neckD = taperedLimb([neckBase, [lerp(neckBase[0], headPivot[0], 0.5), lerp(neckBase[1], headPivot[1], 0.5)], headPivot], [sp.neckW * 1.5, sp.neckW * 1.1, sp.neckW * 0.95]);
  parts.push({d: neckD, fill: sp.coat, sh: 6});
  parts.push(...hindLeg(legs.LH, false), ...frontLeg(legs.LF, false));
  // ---- body ----
  const bodyPts: P[] = [
    [xw + sp.len * 0.12, yw + ch * 0.18], [xw + sp.len * 0.1, yw + ch * 0.75], [xw - sp.len * 0.1, yw + ch * 1.0],
    [0, -sp.sh + bob + sp.chest + (sp.belly - sp.chest) * 0.2 - 4], [xh + sp.len * 0.18, yh + sp.belly * 0.95],
    [xh - sp.len * 0.02, yh + sp.belly * 0.6], [xh - sp.len * 0.1, yh + 4], [xh - sp.len * 0.02, yh - 10],
    [0, Math.min(yw, yh) - 6], [xw - sp.len * 0.05, yw - 12],
  ];
  // SEAMLESS BODY: its line is hidden wherever a leg, the neck or the tail joins it, so they grow out of the body
  // (no puppet joins); the outer silhouette and every leg's own edge lines below the body stay.
  parts.push({d: smoothClosed(bodyPts, 0.95), fill: sp.coat, sh: 9, hide: [...legPaths, neckD, ...tailPaths].map((d) => ({d}))});
  // belly/under colour as a decal band
  parts.push({jsx: <path d={smoothClosed([[xw + sp.len * 0.08, yw + ch * 0.55], [xw - sp.len * 0.1, yw + ch * 0.98], [0, -sp.sh + bob + sp.chest * 0.98], [xh + sp.len * 0.2, yh + sp.belly * 0.9], [0, -sp.sh + bob + sp.chest * 0.82], [xw - sp.len * 0.05, yw + ch * 0.7]], 0.8)} fill={sp.under} opacity={0.85} />});
  if (sp.patch) parts.push({jsx: <path d={smoothClosed([[xh + sp.len * 0.05, yh - 6], [xh + sp.len * 0.35, yh - 8], [xh + sp.len * 0.32, yh + 26], [xh + sp.len * 0.08, yh + 30]], 0.9)} fill={sp.patch} opacity={0.9} />});
  if (sp.cross) parts.push({jsx: <path d={`M${xh} ${yh - 3}Q0 ${Math.min(yw, yh) - 4} ${xw - 6} ${yw - 8}`} stroke={sp.cross} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />});
  if (sp.collar) {
    const cpos: P = [lerp(neckBase[0], headPivot[0], 0.62), lerp(neckBase[1], headPivot[1], 0.62)];
    parts.push({d: ellipsePath(cpos[0], cpos[1], 9, sp.neckW * 0.62, (ang * 180) / Math.PI), fill: sp.collar, sh: 2});
    parts.push({d: ellipsePath(cpos[0] + 6, cpos[1] + sp.neckW * 0.6, 7, 8), fill: sp.tag ?? PAL.honey, sh: 2, inner: 2});
  }
  const headTilt = headNod * 0.6 - headUp * 0.4;
  parts.push(...headParts(sp, headPivot, headTilt, e, blink, id));
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * facing} ${scale})`}>
      <ellipse cx={0} cy={3} rx={sp.len * 0.85} ry={sp.sh * 0.07} fill="#1A120C" opacity={0.2} />
      <InkParts parts={parts} id={id} lightSign={facing} ls={Math.pow(scale, 0.45)} />
    </g>
  );
};

const LEG_SH = 0.6;
/** Sock / stocking MARKING: a colour change clipped inside the leg — no ink line (a marking is fur, not a boot). */
function sockMark(legD: string, a: P, b: P, w: number, color: string, cid: string): Part {
  // fur marking from a (top) to b (toe): fades in softly over its top third (real "stockings" blend into the coat)
  const c = cid.replace(/[^a-zA-Z0-9_-]/g, '');
  const top: P = [a[0] - (b[0] - a[0]) * 0.15, a[1] - (b[1] - a[1]) * 0.15];
  return {jsx: (
    <g>
      <defs>
        <clipPath id={c}><path d={legD} /></clipPath>
        <linearGradient id={`${c}g`} gradientUnits="userSpaceOnUse" x1={top[0]} y1={top[1]} x2={lerp(a[0], b[0], 0.3)} y2={lerp(a[1], b[1], 0.3)}>
          <stop offset="0" stopColor={color} stopOpacity={0} /><stop offset="1" stopColor={color} stopOpacity={1} />
        </linearGradient>
      </defs>
      <path d={taperedLimb([top, b], [w, w])} fill={`url(#${c}g)`} clipPath={`url(#${c})`} />
    </g>
  )};
}
function footPart(sp: Species, toe: P, far: boolean, fold: number, legD?: string): Part {
  if (sp.hoof) {
    const w = sp.legW[2] * 1.05, h = sp.legW[2] * 0.75;
    return {d: smoothClosed([[toe[0] - w * 0.55, toe[1] - h], [toe[0] + w * 0.45, toe[1] - h], [toe[0] + w * 0.7, toe[1]], [toe[0] - w * 0.6, toe[1]]], 0.3), fill: far ? shadowOf(sp.hoof, 0.4) : sp.hoof, sh: 0};
  }
  const col = sp.socks ? (far ? shadowOf(sp.socks, 0.5) : sp.socks) : far ? shadowOf(sp.coat, 0.55) : sp.coat;
  const r = sp.legW[2] * 0.62;
  // the paw grows out of the leg: its line is hidden inside the leg, only the toe front and sole keep a line
  return {d: smoothClosed([[toe[0] - r * 0.8, toe[1] - r * 0.25], [toe[0] - r * 0.2, toe[1] - r * 1.1], [toe[0] + r * 1.1, toe[1] - r * 0.85], [toe[0] + r * 1.55, toe[1] - r * 0.15], [toe[0] + r * 0.4, toe[1] + 1], [toe[0] - r * 0.6, toe[1] + 1]], 0.85), fill: col, sh: 2, hide: legD ? [{d: legD}] : undefined};
}

function headParts(sp: Species, pv: P, tilt: number, e: QExpr, blink: number, id: string): Part[] {
  const L = sp.headL, H = sp.headH;
  const T = (p: P): P => add(pv, rot(p, tilt));
  const out: Part[] = [];
  const earCol = sp.patch ?? sp.coat;
  // far ear first
  const ear = (far: boolean): Part => {
    const k = far ? 0.85 : 1, dx = far ? 8 : 0;
    const up = e.earUp;
    if (sp.ear === 'fold') {
      return {d: smoothClosed([T([-L * 0.08 + dx, -H * 0.48]), T([L * 0.12 + dx, -H * 0.5 - up * 6]), T([L * 0.0 + dx, -H * 0.05 + (1 - up) * 6]), T([-L * 0.18 + dx, H * 0.22 * k - up * 10])], 0.9), fill: far ? shadowOf(earCol, 0.5) : earCol, sh: 3};
    }
    const h = sp.ear === 'long' ? H * 1.2 : H * 0.78;
    const a = (-92 + (1 - up) * 22 + (far ? -10 : 0)) * Math.PI / 180;
    const b0: P = [-L * 0.08 + dx, -H * 0.3], b1: P = [L * (sp.ear === 'long' ? 0.12 : 0.16) + dx, -H * 0.42];
    const bc: P = [(b0[0] + b1[0]) / 2, (b0[1] + b1[1]) / 2];
    const tip: P = [bc[0] + Math.cos(a) * h * k, bc[1] + Math.sin(a) * h * k];
    const mid = (p: P, q: P, f2: number, bulge: number): P => [lerp(p[0], q[0], f2) + Math.cos(a + Math.PI / 2) * bulge, lerp(p[1], q[1], f2) + Math.sin(a + Math.PI / 2) * bulge];
    const bw = sp.ear === 'long' ? H * 0.16 : H * 0.05;
    return {d: smoothClosed([T(b0), T(mid(b0, tip, 0.55, -bw)), T(tip), T(mid(b1, tip, 0.55, bw)), T(b1)], sp.ear === 'long' ? 0.8 : 0.45), fill: far ? shadowOf(sp.coat, 0.5) : sp.coat, sh: 3};
  };
  out.push(ear(true));
  // skull + muzzle silhouette
  let headD: string;
  if (sp.muzzle === 'dog') {
    headD = smoothClosed([T([-L * 0.22, -H * 0.1]), T([-L * 0.05, -H * 0.5]), T([L * 0.25, -H * 0.42]), T([L * 0.42, -H * 0.12]), T([L * 0.72, -H * 0.02]), T([L * 0.76, H * 0.22]), T([L * 0.55, H * 0.36]), T([L * 0.15, H * 0.42]), T([-L * 0.15, H * 0.3])], 0.85);
  } else if (sp.muzzle === 'donkey') {
    headD = smoothClosed([T([-L * 0.15, -H * 0.05]), T([-L * 0.02, -H * 0.5]), T([L * 0.25, -H * 0.38]), T([L * 0.6, -H * 0.05]), T([L * 0.82, H * 0.12]), T([L * 0.84, H * 0.5]), T([L * 0.62, H * 0.62]), T([L * 0.3, H * 0.4]), T([-L * 0.08, H * 0.42])], 0.85);
  } else {
    headD = smoothClosed([T([-L * 0.2, -H * 0.05]), T([-L * 0.02, -H * 0.5]), T([L * 0.25, -H * 0.38]), T([L * 0.78, H * 0.08]), T([L * 0.8, H * 0.2]), T([L * 0.45, H * 0.32]), T([L * 0.1, H * 0.5]), T([-L * 0.18, H * 0.35])], 0.8);
  }
  out.push({d: headD, fill: sp.coat, sh: 6});
  // lower jaw (opens for speaking/panting)
  if (e.mouth > 0.05) {
    const j = e.mouth;
    out.push({jsx: <path d={`M${T([L * 0.3, H * 0.26])[0]} ${T([L * 0.3, H * 0.26])[1]}Q${T([L * 0.55, H * (0.3 + j * 0.5)])[0]} ${T([L * 0.55, H * (0.3 + j * 0.5)])[1]} ${T([L * 0.7, H * 0.2])[0]} ${T([L * 0.7, H * 0.2])[1]}Z`} fill={PAL.mouth} stroke={INK} strokeWidth={3} strokeLinejoin="round" />});
  }
  // muzzle colour / nose / mouth line / eye
  if (sp.muzzle === 'donkey') {
    out.push({jsx: <path d={smoothClosed([T([L * 0.55, H * 0.05]), T([L * 0.82, H * 0.14]), T([L * 0.83, H * 0.48]), T([L * 0.62, H * 0.58]), T([L * 0.48, H * 0.35])], 0.9)} fill={sp.under} />});
    const n = T([L * 0.74, H * 0.24]);
    out.push({jsx: <ellipse cx={n[0]} cy={n[1]} rx={6} ry={9} fill={INK} opacity={0.8} transform={`rotate(${tilt + 20} ${n[0]} ${n[1]})`} />});
  } else if (sp.muzzle === 'fox') {
    out.push({jsx: <path d={smoothClosed([T([L * 0.25, H * 0.12]), T([L * 0.78, H * 0.16]), T([L * 0.45, H * 0.32]), T([L * 0.08, H * 0.48]), T([-L * 0.05, H * 0.3])], 0.85)} fill={sp.under} />});
    const n = T([L * 0.79, H * 0.12]);
    out.push({jsx: <ellipse cx={n[0]} cy={n[1]} rx={7} ry={6} fill={INK} />});
  } else {
    out.push({jsx: <path d={smoothClosed([T([L * 0.45, H * 0.0]), T([L * 0.72, H * 0.02]), T([L * 0.74, H * 0.24]), T([L * 0.5, H * 0.32]), T([L * 0.36, H * 0.18])], 0.85)} fill={sp.under} />});
    const n = T([L * 0.73, H * 0.04]);
    out.push({jsx: <ellipse cx={n[0]} cy={n[1]} rx={10} ry={8} fill={INK} transform={`rotate(${tilt} ${n[0]} ${n[1]})`} />});
  }
  const m0 = T([L * 0.42, H * 0.27]), m1 = T([L * 0.66, H * 0.24]);
  if (e.mouth <= 0.05) out.push({jsx: <path d={`M${m0[0]} ${m0[1]}Q${(m0[0] + m1[0]) / 2} ${(m0[1] + m1[1]) / 2 + 5} ${m1[0]} ${m1[1]}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />});
  // eye with lid + brow ridge (lets the animal emote)
  const ec = T([sp.muzzle === 'donkey' ? L * 0.12 : L * 0.16, -H * 0.12]);
  const er = H * (sp.muzzle === 'donkey' ? 0.13 : 0.15);
  const lid = clamp(Math.max(e.lid, blink));
  const lx = (e.lookX ?? 0.3) * er * 0.3, ly = (e.lookY ?? 0) * er * 0.3;
  const cid = `q-${id.replace(/[^a-zA-Z0-9_-]/g, '')}-eye`;
  out.push({jsx: (
    <g>
      <defs><clipPath id={cid}><ellipse cx={ec[0]} cy={ec[1]} rx={er * 0.9} ry={er * 1.05} /></clipPath></defs>
      <ellipse cx={ec[0]} cy={ec[1]} rx={er * 0.9} ry={er * 1.05} fill={PAL.white} />
      <g clipPath={`url(#${cid})`}>
        <circle cx={ec[0] + er * 0.15 + lx} cy={ec[1] + ly} r={er * 0.72} fill={sp.iris} />
        <circle cx={ec[0] + er * 0.18 + lx} cy={ec[1] + ly} r={er * 0.42} fill={INK} />
        <circle cx={ec[0] + lx - er * 0.08} cy={ec[1] + ly - er * 0.3} r={er * 0.2} fill="#FFFFFF" />
        <rect x={ec[0] - er * 1.2} y={ec[1] - er * 1.2} width={er * 2.4} height={er * 2.2 * lid + 0.01} fill={sp.coat} />
        <line x1={ec[0] - er} x2={ec[0] + er} y1={ec[1] - er * 1.05 + er * 2.1 * lid} y2={ec[1] - er * 1.05 + er * 2.1 * lid} stroke={INK} strokeWidth={5} />
      </g>
      <ellipse cx={ec[0]} cy={ec[1]} rx={er * 0.9} ry={er * 1.05} fill="none" stroke={INK} strokeWidth={3} />
      <path d={`M${ec[0] - er * 1.1} ${ec[1] - er * (1.35 + e.brow * 0.35)}Q${ec[0]} ${ec[1] - er * (1.6 + e.brow * 0.5)} ${ec[0] + er * 1.1} ${ec[1] - er * (1.3 + e.brow * 0.2) + (e.brow < 0 ? -e.brow * er * 0.5 : 0)}`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
    </g>
  )});
  if (sp.muzzle === 'donkey' && sp.mane) out.push({d: smoothClosed([T([-L * 0.04, -H * 0.5]), T([L * 0.12, -H * 0.62]), T([L * 0.2, -H * 0.3]), T([L * 0.06, -H * 0.25])], 0.9), fill: sp.mane, sh: 2});
  out.push(ear(false));
  return out;
}
