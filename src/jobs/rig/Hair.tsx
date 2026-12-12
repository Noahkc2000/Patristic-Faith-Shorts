// Jobs rig hair: one cap builder that follows the head's turn (the hairline/fringe slides with the face, the back of the
// head fills with hair as it turns away, full cover in the back view) + per-style extras (bun, quiff, side part, pigtails,
// messy spikes). Head-local coordinates (centre 0,0; top −H).
import {Part} from './Ink';
import {INK} from './style';
import {P, capsule, clamp, ellipsePath, lerp, lerpP, smoothClosed} from './geom';
import React from 'react';

export type HairStyle = 'short' | 'sidepart' | 'bun' | 'pigtails' | 'messy';
const D2R = Math.PI / 180;

type CapOpt = {vol: number; frontY: number; templeY: number; napeY: number; bangs?: number; spikes?: number; shiftBack?: number; fringe?: [number, number][]};
function capPoints(W: number, H: number, theta: number, o: CapOpt): P[] {
  const s = Math.sin(theta * D2R), cth = Math.cos(theta * D2R);
  const B = clamp((Math.abs(theta) - 95) / 55, 0, 1);
  const Wv = W * (1 + o.vol), Hv = H * (1 + o.vol * 0.9);
  const sh = -s * W * (o.shiftBack ?? 0.06);
  const side = (sd: number) => {
    const b = Math.max(clamp((-sd * s) / 0.75, 0, 1), B);
    const xEar = W * Math.sin((sd * 90 + theta) * D2R);
    const face: P[] = [[sd * Wv, H * o.templeY], [sd * W * 0.88, H * (o.templeY - 0.02)], [sd * W * 0.62 + W * 0.9 * s * 0.6, H * (o.frontY + 0.14)]];
    const bk: P[] = [[sd * Wv, H * o.napeY], [xEar + sd * W * 0.06, H * o.napeY * 0.85], [xEar - sd * W * 0.12, H * o.templeY]];
    const pts = face.map((p, i) => lerpP(p, bk[i], b));
    return pts.map((p) => lerpP(p, [p[0] * 0.98, H * o.napeY], B) as P);
  };
  const L = side(-1), R = side(1);
  const fx = W * 0.9 * s * (1 - B), fy = lerp(H * o.frontY, H * o.napeY, B);
  const arc: P[] = [];
  const n = 9;
  for (let k = 1; k < n; k++) {
    const a = Math.PI + (k / n) * Math.PI;
    const r = o.spikes && k % 2 === 1 ? 1 + o.spikes : 1;
    arc.push([Math.cos(a) * Wv * r + sh, -H * 0.04 + Math.sin(a) * Hv * r]);
  }
  const fw = W * Math.max(0.3, cth);
  const fringe: P[] = o.bangs !== undefined && cth > 0
    ? [[lerp(R[2][0], fx, 0.3), H * o.bangs], [fx, H * (o.bangs + 0.02)], [lerp(L[2][0], fx, 0.3), H * o.bangs]]
    : o.fringe && cth > 0.05
      ? o.fringe.map(([px, py]) => [fx + px * fw, lerp(H * py, fy, B)] as P).reverse()
      : [[fx, fy]];
  if (B > 0.05) {
    const mid: P = [sh * 0.5, H * (o.napeY + 0.08 * B)];
    return [L[0], ...arc, R[0], R[1], mid, L[1]];
  }
  return [L[0], ...arc, R[0], R[1], R[2], ...fringe, L[2], L[1]];
}

export function hairParts(style: HairStyle, W: number, H: number, theta: number, color: string, accent?: string): {back: Part[]; front: Part[]; top: Part[]} {
  const s = Math.sin(theta * D2R), cth = Math.cos(theta * D2R);
  const back: Part[] = [], front: Part[] = [], top: Part[] = [];
  const sh = W * 0.09;
  if (style === 'short') {
    front.push({d: smoothClosed(capPoints(W, H, theta, {vol: 0.05, frontY: -0.46, templeY: -0.1, napeY: 0.4, spikes: 0.04, fringe: [[-0.5, -0.36], [-0.22, -0.5], [0.02, -0.4], [0.28, -0.52], [0.5, -0.4]]}), 0.85), fill: color, sh});
    if (cth > -0.2) {
      const fx = W * 0.7 * s;
      top.push({jsx: <path d={`M${fx - W * 0.45} ${-H * 0.78}Q${fx - W * 0.1} ${-H * 1.02} ${fx + W * 0.45} ${-H * 0.86}Q${fx} ${-H * 0.9} ${fx - W * 0.45} ${-H * 0.78}Z`} fill="#FFFFFF" opacity={0.13} />});
    }
  } else if (style === 'sidepart') {
    front.push({d: smoothClosed(capPoints(W, H, theta, {vol: 0.07, frontY: -0.52, templeY: -0.06, napeY: 0.45, fringe: [[-0.55, -0.42], [-0.3, -0.6], [0.2, -0.56], [0.55, -0.44]]}), 0.85), fill: color, sh});
    if (cth > -0.2) {
      const px = -W * 0.38 + W * 0.85 * s;
      top.push({jsx: <path d={`M${px} ${-H * 1.0}Q${px + W * 0.12} ${-H * 0.8} ${px + W * 0.05} ${-H * 0.56}`} stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />});
      top.push({d: smoothClosed([[px + W * 0.06, -H * 0.98], [px + W * 0.9, -H * 0.82], [px + W * 1.05, -H * 0.5], [px + W * 0.6, -H * 0.62], [px + W * 0.12, -H * 0.58]], 0.9), fill: color, sh: sh * 0.5, outline: false, inner: 2.6});
    }
  } else if (style === 'bun') {
    back.push({d: ellipsePath(-s * W * 0.42, -H * 1.0, W * 0.4, W * 0.36), fill: color, sh: sh * 0.8});
    front.push({d: smoothClosed(capPoints(W, H, theta, {vol: 0.05, frontY: -0.6, templeY: -0.12, napeY: 0.38}), 0.9), fill: color, sh});
    if (cth > -0.2) {
      for (const k of [-1, 0, 1]) {
        const x0 = W * 0.85 * s + k * W * 0.32;
        top.push({jsx: <path d={`M${x0} ${-H * 0.6}Q${x0 - s * W * 0.2 + k * 4} ${-H * 0.85} ${-s * W * 0.3 + k * W * 0.1} ${-H * 1.02}`} stroke={INK} strokeWidth={2.2} fill="none" opacity={0.7} />});
      }
    }
  } else if (style === 'pigtails') {
    for (const sd of [-1, 1]) {
      const a = (sd * 90 + theta) * D2R;
      const x = W * 1.0 * Math.sin(a), dep = Math.cos(a);
      if (dep < -0.6) continue;
      const base: P = [x, -H * 0.05], tip: P = [x + sd * W * 0.6 * Math.max(0.3, Math.abs(cth)) - s * W * 0.2, H * 0.72];
      back.push({d: capsule(base, tip, W * 0.2, W * 0.15), fill: color, sh: sh * 0.7});
      back.push({d: ellipsePath(lerp(base[0], tip[0], 0.3), lerp(base[1], tip[1], 0.3), W * 0.13, W * 0.08), fill: accent ?? '#D9473A', sh: 0});
    }
    front.push({d: smoothClosed(capPoints(W, H, theta, {vol: 0.09, frontY: -0.32, templeY: 0.05, napeY: 0.5, bangs: -0.3}), 0.9), fill: color, sh});
  } else if (style === 'messy') {
    front.push({d: smoothClosed(capPoints(W, H, theta, {vol: 0.12, frontY: -0.42, templeY: -0.02, napeY: 0.45, spikes: 0.14, fringe: [[-0.55, -0.3], [-0.35, -0.48], [-0.15, -0.28], [0.1, -0.46], [0.32, -0.26], [0.55, -0.4]]}), 0.75), fill: color, sh});
  }
  return {back, front, top};
}
