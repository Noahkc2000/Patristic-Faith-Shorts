/* DRAWS ANY FOUR-LEGGED ANIMAL from its numbers (Ultra T17, 2026-12-19; opt-in, Christian channel).

   One drawing for all eight species: the spec (Quad.ts QUADS) gives the sizes, the pose (quadPose) gives the joints, and
   this file inks it in the channel's look (dark outline, flat colour, one shade tone). Side view, and a turned view up
   to 50 degrees (`yaw`): the skeleton is PROJECTED, never swapped for another drawing, so a walk is the same walk in
   both views. Draw order (research section 3.3): far legs, tail, body, neck, head, near legs, mane and ears, tack.

   <QuadAnimal frame={quadAt(route, t)} x={screen x of world 0} groundY={…} k={pixels per rig unit} yaw={0..50}
     life={idleAt(spec, t)} tack={…} />
   `quadScreen()` gives the screen position of any anchor (seat, halter ring, yoke) for riders, ropes and straps. */
import React from 'react';
import {LEGS, LegId, LegPose, QuadFrame, QuadPose, QuadSpec, V2, quadPose} from './Quad';
import {tailPoints, tailSwish} from '../secondary/AnimalSecondary';
import {hash1, vnoise} from '../secondary/SimCore';

export const ANIMAL_INK = '#1B1611';
const TILT = 0.085;          // the camera is a little above eye level: nearer things sit lower on the screen

/** what the animal is doing besides walking (from AnimalIdle.idleAt, or by hand) */
export type QuadLife = {
  /** degrees the neck is lowered (grazing about 75-95 for a horse) */ neckDown?: number; headTurn?: number;
  /** each ear's own swivel, degrees */ ears?: [number, number];
  /** 0..1 mouth open (bray, roar, pant) */ jaw?: number; /** -1..1 the lower jaw's sideways chew */ chew?: number;
  /** 0..1 eyes closed */ blink?: number; /** extra tail lift in degrees (goat and dog carry it up anyway) */ tailUp?: number;
  /** which hind leg rests on its toe */ restHind?: LegId | null;
  /** body lowered, as a fraction of height (stalk, crouch) */ sink?: number;
  /** camel kneeling: 0 = standing, 1 = folded on the ground, for the fore and the hind legs */ fold?: {fore: number; hind: number};
  pitch?: number;
};
export type QuadTack = {
  halter?: boolean; bridle?: boolean; cloth?: string | false; pack?: boolean; saddle?: 'horn' | 'camel' | false; yokeBow?: boolean;
  breast?: boolean;
};
export type QuadView = {x: number; groundY: number; k: number; yaw?: number};

type Proj = (p: V2, z?: number) => V2;
const mkProj = (yaw: number): Proj => { const th = (yaw * Math.PI) / 180, c = Math.cos(th), s = Math.sin(th); return (p, z = 0) => [p[0] * c - z * s, p[1] + (z * c + p[0] * s) * TILT]; };
/** screen position of a point given in the animal's own frame (for riders, ropes, yokes) */
export function quadScreen(f: QuadFrame, v: QuadView, p: V2, z = 0): V2 {
  const q = mkProj(v.yaw ?? 0)(p, z), bx = mkProj(v.yaw ?? 0)([f.x, 0])[0];
  return [v.x + (bx + f.facing * q[0]) * v.k, v.groundY + q[1] * v.k];
}

const F = (n: number) => n.toFixed(1);
const add = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const mul = (a: V2, k: number): V2 => [a[0] * k, a[1] * k];
const lerp2 = (a: V2, b: V2, t: number): V2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const rot = (v: V2, deg: number): V2 => { const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
/** a smooth closed outline through the points */
function closed(pts: V2[], tension = 0.5): string {
  const n = pts.length; let d = `M${F(pts[0][0])} ${F(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n], k = tension / 3;
    d += `C${F(p1[0] + (p2[0] - p0[0]) * k)} ${F(p1[1] + (p2[1] - p0[1]) * k)} ${F(p2[0] - (p3[0] - p1[0]) * k)} ${F(p2[1] - (p3[1] - p1[1]) * k)} ${F(p2[0])} ${F(p2[1])}`;
  }
  return d + 'Z';
}
function open(pts: V2[], tension = 0.5): string {
  const n = pts.length; let d = `M${F(pts[0][0])} ${F(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)], k = tension / 3;
    d += `C${F(p1[0] + (p2[0] - p0[0]) * k)} ${F(p1[1] + (p2[1] - p0[1]) * k)} ${F(p2[0] - (p3[0] - p1[0]) * k)} ${F(p2[1] - (p3[1] - p1[1]) * k)} ${F(p2[0])} ${F(p2[1])}`;
  }
  return d;
}
const poly = (pts: V2[]) => `M${pts.map((p) => `${F(p[0])} ${F(p[1])}`).join('L')}Z`;
/** a limb: a band along a centre line whose width changes from joint to joint, with rounded ends */
function ribbon(c: V2[], w: number[], cap: [boolean, boolean] = [true, true]): V2[] {
  const L: V2[] = [], R: V2[] = [], n = c.length;
  for (let i = 0; i < n; i++) {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1, nx = -ty / m, ny = tx / m;
    L.push([c[i][0] + nx * w[i] / 2, c[i][1] + ny * w[i] / 2]); R.push([c[i][0] - nx * w[i] / 2, c[i][1] - ny * w[i] / 2]);
  }
  const out = [...L];
  if (cap[1]) { const a = c[n - 2], b = c[n - 1], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; out.push([b[0] + ((b[0] - a[0]) / m) * w[n - 1] * 0.45, b[1] + ((b[1] - a[1]) / m) * w[n - 1] * 0.45]); }
  out.push(...R.reverse());
  if (cap[0]) { const a = c[1], b = c[0], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; out.push([b[0] + ((b[0] - a[0]) / m) * w[0] * 0.45, b[1] + ((b[1] - a[1]) / m) * w[0] * 0.45]); }
  return out;
}
type Shape = {d: string; fill: string; key: string};
/** shapes drawn as ONE inked silhouette: the outline goes round all of them together, so a leg joins the body with no seam */
const Inked: React.FC<{shapes: Shape[]; w: number; ink?: string}> = ({shapes, w, ink = ANIMAL_INK}) => (
  <g>
    {shapes.map((s) => <path key={'i' + s.key} d={s.d} fill={ink} stroke={ink} strokeWidth={w * 2} strokeLinejoin="round" />)}
    {shapes.map((s) => <path key={'f' + s.key} d={s.d} fill={s.fill} stroke={s.fill} strokeWidth={0.6} strokeLinejoin="round" />)}
  </g>
);

/* head shapes by species: muzzle depth, forehead bulge, nose-line curve (+ = convex "roman" nose), where the eye sits */
const HEADS: Record<string, {mz: number; brow: number; roman: number; eye: [number, number]; jaw: number; lip: number}> = {
  donkey: {mz: 0.62, brow: 1.0, roman: 0.02, eye: [0.3, -0.12], jaw: 0.95, lip: 0.02},
  horse: {mz: 0.56, brow: 1.0, roman: 0.0, eye: [0.28, -0.12], jaw: 1.0, lip: 0.02},
  ox: {mz: 0.86, brow: 1.1, roman: 0.0, eye: [0.3, -0.14], jaw: 0.9, lip: 0.0},
  sheep: {mz: 0.6, brow: 0.95, roman: 0.07, eye: [0.34, -0.1], jaw: 0.85, lip: 0.0},
  goat: {mz: 0.55, brow: 1.0, roman: -0.01, eye: [0.34, -0.12], jaw: 0.85, lip: 0.0},
  camel: {mz: 0.78, brow: 1.15, roman: -0.03, eye: [0.3, -0.2], jaw: 0.8, lip: 0.09},
  lion: {mz: 0.72, brow: 1.2, roman: 0.0, eye: [0.42, -0.2], jaw: 0.95, lip: 0.0},
  dog: {mz: 0.5, brow: 1.15, roman: -0.05, eye: [0.38, -0.2], jaw: 0.85, lip: 0.0},
};
const BACK_SAG: Record<string, number> = {donkey: 0.02, horse: 0.028, ox: 0.008, sheep: -0.012, goat: 0.012, camel: 0, lion: 0.02, dog: 0.012};

export const QuadAnimal: React.FC<{
  frame: QuadFrame; view: QuadView; life?: QuadLife; tack?: QuadTack; t?: number; seed?: number;
  /** a lioness, a ewe without horns and so on */ mane?: boolean; horns?: boolean; shadow?: boolean; ink?: number;
  /** 0..1 fade to the haze colour for far animals */ haze?: number; hazeColor?: string;
  children?: (h: {pose: QuadPose; pt: (p: V2, z?: number) => V2}) => React.ReactNode;
}> = ({frame: f, view, life = {}, tack = {}, t = 0, seed = 1, mane, horns, shadow = true, ink, haze = 0, hazeColor = '#CFC6B4', children}) => {
  const s = f.spec, U = f.U, yaw = view.yaw ?? 0, pr = mkProj(yaw);
  const id = React.useId().replace(/:/g, '');
  const P = quadPose(f, {neckDown: life.neckDown, headTurn: life.headTurn, sink: life.sink, pitchAdd: life.pitch, fold: life.fold, restHind: life.restHind ?? undefined});
  const C = s.colours, H = HEADS[s.species], W = ink ?? Math.max(2.2, Math.min(4.2, U * 0.0085)) / Math.max(0.35, view.k);
  const th = (yaw * Math.PI) / 180, zT = (s.width * U) / 2, track = s.width * U * 0.32;
  const mixHaze = (c: string) => c;      // colour haze is applied with an overlay below (keeps every tone in step)

  /* ---- legs ---- */
  const legShapes = (g: LegPose, tone: string, z: number): {shapes: Shape[]; hoof: V2[]; split?: V2[]} => {
    const q = (p: V2) => pr(p, z), k = g.near ? 1 : 0.96;
    const top = q(g.top), mid = q(g.mid), fet = q(g.fet), toe = q(g.toe), heel = q(g.heel), piv = q(g.pivot);
    const w = s.legW.map((x) => x * U * k);
    // hoof / paw frame: from the toe back along the sole, and up
    const sx: V2 = mul([heel[0] - toe[0], heel[1] - toe[1]], 1 / (Math.hypot(heel[0] - toe[0], heel[1] - toe[1]) || 1)), sy: V2 = [sx[1], -sx[0]];
    const fl = Math.hypot(g.heel[0] - g.toe[0], g.heel[1] - g.toe[1]), hh = s.fetlockH * U * (s.foot === 'pad' ? 0.55 : s.foot === 'paw' ? 0.62 : 0.78);
    const hp = (a: number, b: number): V2 => [toe[0] + sx[0] * a * fl + sy[0] * b * hh * (sy[1] < 0 ? 1 : -1), toe[1] + sx[1] * a * fl + sy[1] * b * hh * (sy[1] < 0 ? 1 : -1)];
    const hoof = s.foot === 'paw' ? [hp(-0.04, 0.1), hp(0.02, 0.62), hp(0.3, 1.02), hp(0.72, 1.0), hp(0.98, 0.6), hp(1.0, 0.05), hp(0.5, -0.02)]
      : s.foot === 'pad' ? [hp(-0.02, 0.05), hp(0.04, 0.75), hp(0.3, 1.08), hp(0.86, 1.0), hp(1.06, 0.5), hp(1.04, 0.02)]
      : [hp(-0.06, 0), hp(0.26, 1), hp(0.94, 1), hp(1.02, 0)];
    const hoofTop = hp(0.62, 0.95);
    let c: V2[], ww: number[];
    if (g.fore) {
      const sh = lerp2(piv, top, 0.25);
      c = [sh, top, lerp2(top, mid, 0.5), mid, lerp2(mid, fet, 0.55), fet, hoofTop];
      ww = [w[0] * 2.3, w[0] * 1.35, w[0] * 0.92, w[1] * 1.12, w[2] * 0.98, w[2] * 1.12, w[2] * (s.foot === 'pad' || s.foot === 'paw' ? 1.25 : 1.0)];
    } else {
      c = [lerp2(piv, top, 0.1), lerp2(piv, top, 0.6), top, lerp2(top, mid, 0.5), mid, lerp2(mid, fet, 0.5), fet, hoofTop];
      ww = [w[0] * 2.6, w[0] * 2.9, w[0] * 2.1, w[0] * 1.15, w[1] * 1.12, w[2] * 1.0, w[2] * 1.12, w[2] * (s.foot === 'pad' || s.foot === 'paw' ? 1.25 : 1.0)];
    }
    return {shapes: [{d: closed(ribbon(c, ww, [false, false]), 0.42), fill: tone, key: g.id}], hoof, split: s.foot === 'cloven' ? [hp(0.34, 0.95), hp(0.24, 0.05)] : undefined};
  };
  const zLeg = (g: LegPose) => (g.near ? 1 : -1) * (zT - track * 0.4);
  const legTone = (g: LegPose) => (s.species === 'sheep' ? (g.near ? C.point : '#5A3C28') : g.near ? C.coat : C.shade);
  const far = LEGS.filter((l) => !P.legs[l].near).map((l) => ({g: P.legs[l], ...legShapes(P.legs[l], legTone(P.legs[l]), zLeg(P.legs[l]))}));
  const nearL = LEGS.filter((l) => P.legs[l].near).map((l) => ({g: P.legs[l], ...legShapes(P.legs[l], legTone(P.legs[l]), zLeg(P.legs[l]))}));
  const hoofFill = (near: boolean) => (s.foot === 'paw' || s.foot === 'pad' ? (near ? C.coat : C.shade) : C.hoof);

  /* ---- trunk ---- */
  const w = P.withers, c = P.croup, sag = BACK_SAG[s.species] * U, bellyY = w[1] + s.chestDepth * U;
  const flankY = c[1] + (s.chestDepth - s.tuck) * U * 0.98;
  const top: V2[] = s.hump
    ? [[w[0] + 0.1 * U, w[1] + 0.07 * U], [w[0] - 0.02 * U, w[1] + 0.01 * U], [(s.hump.x + 0.2) * U, w[1] - s.hump.h * U * 0.45], [(s.hump.x + 0.07) * U, w[1] - s.hump.h * U * 0.93], [(s.hump.x - 0.06) * U, w[1] - s.hump.h * U * 0.95],
      [(s.hump.x - 0.2) * U, w[1] - s.hump.h * U * 0.5], [c[0] + 0.07 * U, c[1] - 0.03 * U], c]
    : [[w[0] + 0.1 * U, w[1] + 0.06 * U], w, [w[0] - 0.15 * U, w[1] + 0.03 * U + sag * 0.6], [(w[0] + c[0]) / 2, (w[1] + c[1]) / 2 + sag + 0.02 * U], [c[0] + 0.13 * U, c[1] + 0.012 * U], c];
  const trunk: V2[] = [...top,
    [c[0] - 0.11 * U, c[1] + 0.045 * U], P.buttock, [P.buttock[0] + 0.035 * U, P.buttock[1] + 0.2 * U],
    [(s.hindX + 0.1) * U, flankY - 0.02 * U], [(s.hindX + 0.24) * U, flankY], [(s.hindX + s.foreX) / 2 * U, (flankY + bellyY) / 2 + 0.012 * U],
    [(s.foreX - 0.06) * U, bellyY], [(s.foreX + 0.1) * U, bellyY - 0.02 * U], [(s.foreX + 0.2) * U, w[1] + s.chestDepth * U * 0.74], [(s.foreX + 0.22) * U, w[1] + s.chestDepth * U * 0.5],
    [(s.foreX + 0.17) * U, w[1] + 0.2 * U]];
  const trunkNear = trunk.map((p) => pr(p, zT)), trunkFar = trunk.map((p) => pr(p, -zT));

  /* ---- neck and head ---- */
  const nb = P.neckBase, po = P.poll, nd = [po[0] - nb[0], po[1] - nb[1]] as V2, nl = Math.hypot(nd[0], nd[1]) || 1, nn: V2 = [-nd[1] / nl, nd[0] / nl];
  // the neck's own curve: an arched crest for most, a deep U for the camel
  const bow = s.species === 'camel' ? 0.2 : s.species === 'horse' ? -0.05 : s.species === 'goat' ? -0.02 : s.species === 'ox' ? 0.035 : -0.03;
  const neckC: V2[] = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => add(lerp2(nb, po, u), mul(nn, bow * U * Math.sin(Math.PI * u) * (s.species === 'camel' ? (1 - u * 0.35) : 1))));
  const nw0 = s.neckBase * U, nw1 = s.neckTop * U;
  const neckW = [nw0 * 1.08, nw0 * 0.9, nw0 * 0.72 + nw1 * 0.2, nw0 * 0.42 + nw1 * 0.52, nw1 * 1.02, nw1 * 0.96].map((x, i) => (s.species === 'camel' && i < 3 ? x * 0.88 : s.species === 'ox' && i > 0 && i < 4 ? x * 1.16 : x));
  // ox: a dewlap hangs under the neck; lion and goat: the throat is hidden in hair anyway
  const neckPts = ribbon(neckC.map((p) => pr(p)), neckW, [false, false]);
  const ha = (P.headAng * Math.PI) / 180, ex: V2 = [Math.cos(ha), Math.sin(ha)], ey: V2 = [-Math.sin(ha), Math.cos(ha)];
  const hl = s.headLen * U * (yaw ? Math.cos(th * 0.55) : 1), hd = s.headDepth * U;
  const hpt = (a: number, b: number): V2 => pr([po[0] + ex[0] * a * hl + ey[0] * b * hd, po[1] + ex[1] * a * hl + ey[1] * b * hd]);
  const jawDrop = (life.jaw ?? 0) * 0.34, chew = (life.chew ?? 0) * 0.05;
  const round = s.species === 'lion' || s.species === 'dog';
  const open01 = Math.max(0, (life.jaw ?? 0) - 0.08);
  // the whole head as one shape (closed mouth); when the mouth opens the lower edge lifts away and the jaw is its own piece
  const skull: V2[] = [hpt(-0.06, -0.1), hpt(0.1, -0.5 * H.brow), hpt(0.3, -0.52 * H.brow), hpt(round ? 0.5 : 0.56, -(0.4 + H.roman * 2) * (round ? 0.78 : 1)), hpt(0.8, -(0.3 * H.mz + 0.08 + H.roman)), hpt(0.97, -0.26 * H.mz),
    hpt(1.02 + H.lip, 0.1 * H.mz), hpt(0.99 + H.lip * 0.6, (open01 ? 0.3 : 0.5) * H.mz), hpt(0.86, (open01 ? 0.34 : 0.66) * H.mz + (open01 ? 0 : 0.04)), hpt(0.55, open01 ? 0.3 : 0.6 * H.jaw), hpt(0.22, 0.8 * H.jaw), hpt(-0.02, 0.52)];
  const jaw: V2[] = [hpt(0.08, 0.4), hpt(0.34 + chew, 0.3 + jawDrop * 0.5), hpt(0.66 + chew, 0.3 * H.mz + 0.08 + jawDrop), hpt(0.94 + chew, 0.34 * H.mz + 0.02 + jawDrop * 1.5), hpt(0.92 + chew, 0.62 * H.mz + 0.06 + jawDrop * 1.5),
    hpt(0.56 + chew, 0.6 * H.jaw + jawDrop), hpt(0.22, 0.8 * H.jaw + jawDrop * 0.2), hpt(0.0, 0.52)];
  const headTone = s.species === 'sheep' ? C.point : C.coat;
  const eye = hpt(H.eye[0], H.eye[1]), eyeR = Math.max(2.2, hd * (round ? 0.1 : 0.085));
  const muzzleTone = s.species === 'donkey' || s.species === 'ox' ? C.point : s.species === 'dog' ? C.point : s.species === 'lion' ? C.belly : null;
  // ears
  const earLen = s.ear.len * U, earBase = hpt(0.03, -0.42 * H.brow);
  const earDir = (k: 0 | 1): V2 => {
    const base = s.ear.set === 'up' ? -98 : s.ear.set === 'side' ? -160 : s.ear.set === 'hang' ? 112 : -90;
    return rot([1, 0], base + P.headAng - 58 + (life.ears?.[k] ?? 0) + (k ? -10 : 8));
  };
  const earShape = (k: 0 | 1, off: V2): V2[] => {
    const dv = earDir(k), nv: V2 = [-dv[1], dv[0]], b = add(earBase, off), wE = earLen * (s.ear.set === 'round' ? 0.95 : s.ear.set === 'hang' ? 0.42 : 0.36);
    return s.ear.set === 'round'
      ? [add(b, mul(nv, -wE * 0.5)), add(add(b, mul(dv, earLen * 0.9)), mul(nv, -wE * 0.45)), add(add(b, mul(dv, earLen * 1.1)), mul(nv, 0)), add(add(b, mul(dv, earLen * 0.9)), mul(nv, wE * 0.45)), add(b, mul(nv, wE * 0.5))]
      : [add(b, mul(nv, -wE * 0.42)), add(add(b, mul(dv, earLen * 0.5)), mul(nv, -wE * 0.55)), add(b, mul(dv, earLen)), add(add(b, mul(dv, earLen * 0.55)), mul(nv, wE * 0.5)), add(b, mul(nv, wE * 0.42))];
  };
  const showHorns = (horns ?? true) && s.horns;
  const hornPts = (off: V2): V2[] => {
    if (!s.horns) return [];
    const b = add(hpt(0.07, -0.5 * H.brow), off), L = s.horns.len * U;
    const dirs = s.horns.kind === 'forward' ? [-108, -86, -62] : s.horns.kind === 'back' ? [-125, -160, -188] : [-110, -150, -200];
    const c0: V2[] = [b]; let p = b;
    dirs.forEach((d) => { p = add(p, mul(rot([1, 0], d + P.headAng - 58), L / 3)); c0.push(p); });
    return ribbon(c0, [L * 0.26, L * 0.2, L * 0.13, L * 0.03], [false, true]);
  };
  const showMane = mane ?? true;

  /* ---- tail ---- */
  const tr = pr(P.anchors.tailRoot), tl = s.tail.len * U, sw = tailSwish(t, {segments: 5, seed, strideHz: f.moving ? f.g.hz : 0.25, calm: !f.moving});
  const tailBase = s.tail.kind === 'curl' ? -150 : s.tail.kind === 'short' ? -165 : s.species === 'lion' ? 14 : 10;
  const tailC: V2[] = s.tail.kind === 'curl'
    ? [tr, add(tr, [-tl * 0.3, -tl * 0.3]), add(tr, [-tl * 0.22, -tl * 0.7]), add(tr, [tl * 0.08, -tl * 0.86]), add(tr, [tl * 0.28, -tl * 0.62])].map((p, i) => add(p, [sw[i] * 0.12 * (i / 4), 0]))
    : s.species === 'lion'
      ? [tr, add(tr, [-tl * 0.16, tl * 0.3]), add(tr, [-tl * 0.24, tl * 0.62]), add(tr, [-tl * 0.36, tl * 0.82]), add(tr, [-tl * 0.56, tl * 0.82]), add(tr, [-tl * 0.72, tl * 0.66])].map((p, i) => add(p, [sw[Math.min(4, i)] * 0.3 * (i / 5), 0]))
      : tailPoints(tr, tailBase + (life.tailUp ?? 0), tl / 5, sw.map((a, i) => a * (s.tail.kind === 'short' ? 0.3 : 1) + (s.tail.kind === 'short' ? 0 : -i * 1.2)));
  const tailW = s.tail.kind === 'hair' ? [0.05, 0.085, 0.11, 0.115, 0.09, 0.03].map((x) => x * U)
    : s.tail.kind === 'fat' ? [0.16, 0.25, 0.27, 0.22, 0.13, 0.04].map((x) => x * U)
    : s.tail.kind === 'short' ? [0.07, 0.065, 0.055, 0.045, 0.035, 0.02].map((x) => x * U)
    : s.tail.kind === 'curl' ? [0.075, 0.07, 0.065, 0.055, 0.03].map((x) => x * U)
    : [0.04, 0.034, 0.03, 0.028, 0.026, 0.024].map((x) => x * U);
  const tailTone = s.tail.kind === 'hair' ? (C.mane ?? C.shade) : s.species === 'goat' ? C.coat : C.coat;
  const tuft = s.tail.kind === 'tuft' ? tailC[tailC.length - 1] : null;

  /* ---- shade and marks ---- */
  const bd = s.chestDepth * U;
  const bellyBand: V2[] = [pr([(s.hindX - 0.02) * U, flankY - bd * 0.2], zT), pr([(s.hindX + s.foreX) / 2 * U, (flankY + bellyY) / 2 - bd * 0.2], zT), pr([(s.foreX + 0.16) * U, bellyY - bd * 0.26], zT),
    pr([(s.foreX + 0.3) * U, bellyY + 0.2 * U], zT), pr([(s.hindX - 0.1) * U, bellyY + 0.2 * U], zT)];
  const lionMane: V2[] = s.species === 'lion' && showMane ? (() => {
    const cen = lerp2(pr(nb), pr(po), 0.5), R = s.neckBase * U * 0.66, out: V2[] = [];
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, low = Math.max(0, Math.sin(a)), r = R * (1 + 0.05 * (i % 2 ? 1 : -1) + 0.05 * vnoise(i * 1.7, seed)); out.push([cen[0] + Math.cos(a) * r * 0.92 - R * 0.1, cen[1] + Math.sin(a) * r * (1 + 0.55 * low) + R * 0.08]); }
    return out;
  })() : [];
  const fleece = s.species === 'sheep';
  const bodyShapes: Shape[] = [
    ...(yaw ? [{d: closed(trunkFar, 0.5), fill: C.shade, key: 'tf'}] : []),
    ...(fleece ? nearL.flatMap((L) => L.shapes) : []),
    {d: closed(neckPts, 0.5), fill: fleece ? C.point : C.coat, key: 'nk'},
    {d: closed(trunkNear, 0.5), fill: C.coat, key: 'tn'},
    ...(fleece ? [] : [{d: closed(neckPts, 0.5), fill: C.coat, key: 'nk2'}]),
    ...(fleece ? [] : nearL.flatMap((L) => L.shapes)),
  ];
  const hazeMix = haze > 0 ? <rect x={-4000} y={-4000} width={8000} height={8000} fill={hazeColor} opacity={haze} /> : null;
  const bx = pr([f.x, 0])[0];
  const pt = (p: V2, z = 0): V2 => pr(p, z);
  void mixHaze; void hash1;

  return (
    <g transform={`translate(${F(view.x + bx * view.k)} ${F(view.groundY)}) scale(${F(view.k * f.facing)} ${F(view.k)})`}>
      {shadow && <ellipse cx={pr([(s.foreX + s.hindX) / 2 * U, 0])[0]} cy={4} rx={s.bodyLen * U * 0.62 * Math.max(0.55, Math.cos(th)) + zT * Math.sin(th)} ry={Math.max(7, U * 0.035)} fill="#1B1611" opacity={0.2} />}
      <defs>
        <clipPath id={`tr${id}`}><path d={closed(trunkNear, 0.5)} /></clipPath>
        <clipPath id={`hd${id}`}><path d={closed(skull, 0.5)} /></clipPath>
      </defs>
      <g>
        {/* far legs, far ear and far horn */}
        {far.map((L) => <g key={L.g.id}><Inked shapes={L.shapes} w={W} /><path d={s.foot === 'paw' || s.foot === 'pad' ? closed(L.hoof, 0.6) : poly(L.hoof)} fill={hoofFill(false)} stroke={ANIMAL_INK} strokeWidth={W * 0.9} strokeLinejoin="round" /></g>)}
        {showHorns && <path d={closed(hornPts([hd * 0.1, -hd * 0.02]), 0.5)} fill="#B8AC94" stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />}
        <path d={closed(earShape(0, [hd * 0.12, -hd * 0.03]), 0.6)} fill={s.species === 'sheep' ? '#5A3C28' : C.shade} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />
        {/* tail (behind the body for most; the dog's curls over its back) */}
        {s.tail.kind !== 'curl' && <g>
          <path d={closed(ribbon(tailC, tailW, [false, true]), 0.5)} fill={tailTone} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />
          {tuft && <ellipse cx={tuft[0]} cy={tuft[1]} rx={U * 0.04} ry={U * 0.075} fill={s.species === 'camel' ? C.point : s.species === 'lion' ? '#3A2A1C' : s.species === 'ox' ? '#2C2622' : '#3A342E'} stroke={ANIMAL_INK} strokeWidth={W * 0.8}
            transform={`rotate(${F((Math.atan2(tuft[1] - tailC[tailC.length - 2][1], tuft[0] - tailC[tailC.length - 2][0]) * 180) / Math.PI - 90)} ${F(tuft[0])} ${F(tuft[1])})`} />}
        </g>}
        {/* body, neck and near legs as one inked shape */}
        <Inked shapes={bodyShapes} w={W} />
        {/* pale belly, flank shade */}
        <g clipPath={`url(#tr${id})`}>
          <path d={closed(bellyBand, 0.5)} fill={C.belly} opacity={s.species === 'goat' || s.species === 'horse' || s.species === 'ox' ? 0.3 : fleece ? 0 : 0.85} />
          {s.species === 'donkey' && <path d={open([pr([w[0] + 0.02 * U, w[1] - 2], zT), pr([w[0] + 0.05 * U, w[1] + 0.16 * U], zT), pr([w[0] + 0.03 * U, w[1] + 0.3 * U], zT)])} stroke={C.mane} strokeWidth={U * 0.022} fill="none" strokeLinecap="round" opacity={0.85} />}
          {s.species === 'donkey' && <path d={open(top.slice(1).map((p) => pr([p[0], p[1] + 0.012 * U], zT)))} stroke={C.mane} strokeWidth={U * 0.016} fill="none" opacity={0.7} />}
          {fleece && [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => { const u = (i % 7) / 6, v = i < 7 ? 0.3 : 0.62, x0 = (s.hindX - 0.02 + (s.foreX - s.hindX + 0.14) * u + (i < 7 ? 0 : 0.05)) * U, y0 = w[1] + (bellyY - w[1]) * v; const a = pr([x0, y0], zT);
            return <path key={i} d={`M${F(a[0] - U * 0.045)} ${F(a[1])}q${F(U * 0.022)} ${F(-U * 0.04)} ${F(U * 0.045)} 0q${F(U * 0.022)} ${F(-U * 0.04)} ${F(U * 0.045)} 0`} stroke="#A89E86" strokeWidth={W * 0.7} fill="none" strokeLinecap="round" />; })}
          {s.species === 'lion' && <path d={open([pr([(s.hindX + 0.3) * U, flankY - 0.005 * U], zT), pr([(s.hindX + 0.2) * U, flankY - 0.06 * U], zT), pr([(s.hindX + 0.17) * U, flankY - 0.16 * U], zT)])} stroke={C.shade} strokeWidth={W} fill="none" strokeLinecap="round" />}
          {s.species === 'camel' && <ellipse cx={pr([(s.foreX + 0.02) * U, bellyY - 0.02 * U], zT)[0]} cy={pr([(s.foreX + 0.02) * U, bellyY - 0.02 * U], zT)[1]} rx={U * 0.07} ry={U * 0.03} fill={C.point} opacity={0.8} />}
        </g>
        {/* muscle and joint lines that make it read as an animal, not a sausage */}
        {nearL.map((L) => L.g.fore
          ? <path key={'m' + L.g.id} d={open([pr(add(lerp2(L.g.pivot, L.g.top, 0.5), [0.105 * U, -0.02 * U]), zLeg(L.g)), pr(add(lerp2(L.g.pivot, L.g.top, 0.8), [0.1 * U, 0.0]), zLeg(L.g)), pr(add(L.g.top, [0.06 * U, 0.03 * U]), zLeg(L.g))])} stroke={C.shade} strokeWidth={W} fill="none" strokeLinecap="round" opacity={fleece ? 0 : 0.9} />
          : <path key={'m' + L.g.id} d={open([pr(add(L.g.top, [0.1 * U, -0.13 * U]), zLeg(L.g)), pr(add(L.g.top, [0.085 * U, -0.05 * U]), zLeg(L.g)), pr(add(L.g.top, [0.045 * U, 0.035 * U]), zLeg(L.g))])} stroke={C.shade} strokeWidth={W} fill="none" strokeLinecap="round" opacity={fleece ? 0 : 0.9} />)}
        {nearL.map((L) => <g key={'h' + L.g.id}>
          <path d={s.foot === 'paw' || s.foot === 'pad' ? closed(L.hoof, 0.6) : poly(L.hoof)} fill={hoofFill(true)} stroke={ANIMAL_INK} strokeWidth={W * 0.9} strokeLinejoin="round" />
          {L.split && <path d={`M${F(L.split[0][0])} ${F(L.split[0][1])}L${F(L.split[1][0])} ${F(L.split[1][1])}`} stroke={ANIMAL_INK} strokeWidth={W * 0.7} />}
          {s.foot === 'paw' && <path d={`M${F(L.hoof[0][0] + (L.hoof[5][0] - L.hoof[0][0]) * 0.22)} ${F(L.hoof[0][1] - 1)}l${F((L.hoof[2][0] - L.hoof[0][0]) * 0.25)} ${F((L.hoof[2][1] - L.hoof[0][1]) * 0.4)}M${F(L.hoof[0][0] + (L.hoof[5][0] - L.hoof[0][0]) * 0.42)} ${F(L.hoof[0][1] - 1)}l${F((L.hoof[2][0] - L.hoof[0][0]) * 0.2)} ${F((L.hoof[2][1] - L.hoof[0][1]) * 0.4)}`} stroke={ANIMAL_INK} strokeWidth={W * 0.6} fill="none" strokeLinecap="round" />}
          {s.species === 'camel' && L.g.fore && <ellipse cx={pr(L.g.mid, zLeg(L.g))[0] + U * 0.012} cy={pr(L.g.mid, zLeg(L.g))[1]} rx={U * 0.026} ry={U * 0.036} fill={C.point} opacity={0.75} />}
        </g>)}
        {s.species === 'goat' && <path d={poly([pr([(s.hindX + 0.2) * U, flankY - 2], zT), ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => { const x = (s.hindX + 0.2 + ((s.foreX - s.hindX) - 0.2) * (i / 7)) * U, yb = flankY + (bellyY - flankY) * (i / 7); return [pr([x, yb + (0.035 + 0.015 * hash1(i + seed)) * U], zT), pr([x + 0.04 * U, yb + 0.012 * U], zT)]; }), pr([(s.foreX + 0.02) * U, bellyY - 3], zT)])}
          fill={C.coat} stroke={ANIMAL_INK} strokeWidth={W * 0.8} strokeLinejoin="round" />}
        {s.tail.kind === 'curl' && <path d={closed(ribbon(tailC, tailW, [false, true]), 0.5)} fill={C.coat} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />}
        {/* manes */}
        {s.species === 'horse' && showMane && <path d={closed([...neckC.slice(1, 6).map((p, i) => pr(add(p, mul(nn, -neckW[i + 1] * 0.5 - U * 0.012)))), ...neckC.slice(1, 6).reverse().map((p, i) => pr(add(p, mul(nn, -neckW[5 - i] * 0.5 + U * (0.05 + 0.022 * Math.sin(i * 2.3 + seed)) + neckW[5 - i] * 0.1))))], 0.5)} fill={C.mane} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />}
        {s.species === 'donkey' && showMane && <path d={closed([...neckC.slice(1, 6).map((p, i) => pr(add(p, mul(nn, -neckW[i + 1] * 0.5 - U * 0.035)))), ...neckC.slice(1, 6).reverse().map((p, i) => pr(add(p, mul(nn, -neckW[5 - i] * 0.5 + U * 0.006))))], 0.3)} fill={C.mane} stroke={ANIMAL_INK} strokeWidth={W * 0.9} strokeLinejoin="round" />}
        {lionMane.length > 0 && <path d={closed(lionMane, 0.7)} fill={C.mane} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />}
        {/* head: lower jaw, skull, near ear, horn */}
        {open01 > 0 && <path d={closed(jaw, 0.5)} fill={headTone} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />}
        {open01 > 0 && <path d={closed([hpt(0.4, 0.3), hpt(0.92, 0.3 * H.mz + 0.04), hpt(0.92, 0.36 * H.mz + jawDrop * 1.4), hpt(0.42, 0.34 + jawDrop * 0.6)], 0.4)} fill="#5A2A26" />}
        <path d={closed(skull, 0.5)} fill={headTone} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />
        <g clipPath={`url(#hd${id})`}>
          {muzzleTone && <path d={closed([hpt(0.7, -0.6), hpt(1.2, -0.6), hpt(1.2, 0.8), hpt(0.74, 0.8)], 0.3)} fill={muzzleTone} opacity={s.species === 'dog' ? 0.55 : 0.92} />}
          {s.species === 'donkey' && <circle cx={eye[0]} cy={eye[1]} r={eyeR * 2.3} fill={C.point} opacity={0.85} />}
        </g>
        {showHorns && <path d={closed(hornPts([0, 0]), 0.5)} fill="#CFC3AA" stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />}
        <path d={closed(earShape(1, [0, 0]), 0.6)} fill={s.species === 'sheep' ? C.point : C.coat} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />
        {s.ear.set !== 'round' && s.ear.set !== 'hang' && <path d={open([add(earBase, mul(earDir(1), earLen * 0.18)), add(earBase, mul(earDir(1), earLen * 0.8))])} stroke={s.species === 'donkey' ? C.mane : C.shade} strokeWidth={W * 0.9} fill="none" strokeLinecap="round" />}
        {s.species === 'horse' && showMane && <path d={closed([hpt(-0.02, -0.5), hpt(0.16, -0.62), hpt(0.36, -0.4), hpt(0.2, -0.38)], 0.6)} fill={C.mane} stroke={ANIMAL_INK} strokeWidth={W * 0.8} strokeLinejoin="round" />}
        {s.species === 'goat' && <path d={closed([hpt(0.74, 0.62 * H.mz + 0.1), hpt(0.86, 0.6 * H.mz + 0.1), hpt(0.8, 0.6 * H.mz + 0.95)], 0.4)} fill={C.coat} stroke={ANIMAL_INK} strokeWidth={W * 0.8} strokeLinejoin="round" />}
        {/* eye, nostril, mouth */}
        {(life.blink ?? 0) > 0.6
          ? <path d={`M${F(eye[0] - eyeR * 1.2)} ${F(eye[1])}q${F(eyeR * 1.2)} ${F(eyeR * 0.9)} ${F(eyeR * 2.4)} 0`} stroke={ANIMAL_INK} strokeWidth={W * 0.8} fill="none" strokeLinecap="round" />
          : <g><ellipse cx={eye[0]} cy={eye[1]} rx={eyeR * 1.05} ry={eyeR * (1 - (life.blink ?? 0) * 0.6)} fill="#17120E" /><circle cx={eye[0] + eyeR * 0.3} cy={eye[1] - eyeR * 0.35} r={eyeR * 0.3} fill="#FFFFFF" opacity={0.85} /></g>}
        {(() => { const n = hpt(0.93, -0.12 * H.mz), m0 = hpt(1.0 + H.lip * 0.6, 0.34 * H.mz), m1 = hpt(round ? 0.62 : 0.76, 0.36 * H.mz + 0.04); return <g>
          <ellipse cx={n[0]} cy={n[1]} rx={hd * (round ? 0.085 : 0.05)} ry={hd * (round ? 0.07 : 0.085)} fill={round ? '#2A201A' : '#2A211B'} transform={`rotate(${F(P.headAng)} ${F(n[0])} ${F(n[1])})`} />
          {open01 <= 0 && <path d={`M${F(m0[0])} ${F(m0[1])}L${F(m1[0])} ${F(m1[1])}`} stroke={ANIMAL_INK} strokeWidth={W * 0.7} strokeLinecap="round" />}
          {!round && <path d={open([hpt(0.2, 0.3), hpt(0.3, 0.52 * H.jaw), hpt(0.26, 0.74 * H.jaw)])} stroke={C.shade} strokeWidth={W * 0.8} fill="none" strokeLinecap="round" opacity={s.species === 'sheep' || s.species === 'goat' ? 0 : 0.8} />}
        </g>; })()}
        {/* tack that sits on the animal */}
        {tack.cloth && (() => { const a = P.anchors.seat, cw = s.hump ? 0.95 : 1, dropK = s.hump ? 0.12 + s.hump.h : 0.3, x0 = a[0] - 0.3 * U * cw, x1 = a[0] + 0.24 * U * cw, yT = (x: number) => { const k = (x - c[0]) / (w[0] - c[0]); return c[1] + (w[1] - c[1]) * k + sag * Math.sin(Math.PI * Math.max(0, Math.min(1, k))) + (s.hump ? -s.hump.h * U * Math.max(0, 1 - Math.abs(x - s.hump.x * U) / (0.2 * U)) : 0); };
          const pts: V2[] = [pr([x0, yT(x0) - 3], zT), pr([(x0 + x1) / 2, yT((x0 + x1) / 2) - 5], zT), pr([x1, yT(x1) - 3], zT), pr([x1 + 0.02 * U, yT((x0 + x1) / 2) + dropK * U], zT), pr([(x0 + x1) / 2, yT((x0 + x1) / 2) + (dropK + 0.04) * U], zT), pr([x0 - 0.02 * U, yT((x0 + x1) / 2) + dropK * U], zT)];
          return <g><path d={closed(pts, 0.35)} fill={tack.cloth as string} stroke={ANIMAL_INK} strokeWidth={W} strokeLinejoin="round" />
            <path d={open([lerp2(pts[5], pts[3], 0.04), lerp2(pts[5], pts[3], 0.5), lerp2(pts[5], pts[3], 0.96)].map((p) => add(p, [0, -U * 0.045])))} stroke="#E9DFC8" strokeWidth={W * 1.3} fill="none" opacity={0.8} />
            <path d={open([pr([s.hump ? (x0 + x1) / 2 : P.anchors.girth[0], yT((x0 + x1) / 2) + dropK * U], zT), pr([(s.hump ? (x0 + x1) / 2 : P.anchors.girth[0]) - 0.01 * U, bellyY + 2], zT)])} stroke="#4A3626" strokeWidth={U * 0.028} fill="none" /></g>; })()}
        {(tack.halter || tack.bridle) && (() => { const a = hpt(0.72, -0.34 * H.mz - 0.07), b = hpt(0.7, 0.4 * H.mz + 0.1), cP = hpt(0.08, -0.4), d = hpt(0.12, 0.6), ring = pr(P.anchors.halter); return <g stroke="#6A4E32" strokeWidth={U * 0.02} fill="none" strokeLinecap="round">
          <path d={`M${F(a[0])} ${F(a[1])}L${F(b[0])} ${F(b[1])}`} /><path d={`M${F(lerp2(a, b, 0.5)[0])} ${F(lerp2(a, b, 0.5)[1])}L${F(lerp2(cP, d, 0.45)[0])} ${F(lerp2(cP, d, 0.45)[1])}`} /><path d={`M${F(cP[0])} ${F(cP[1])}L${F(d[0])} ${F(d[1])}`} />
          <circle cx={ring[0]} cy={ring[1]} r={U * 0.016} stroke="#3A2C1E" strokeWidth={U * 0.01} /></g>; })()}
        {children?.({pose: P, pt})}
        {hazeMix && <g style={{mixBlendMode: 'normal'}} clipPath={`url(#tr${id})`}>{hazeMix}</g>}
      </g>
    </g>
  );
};
