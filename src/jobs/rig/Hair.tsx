// Jobs rig hair: one cap builder that follows the head's turn (the hairline/fringe slides with the face, the back of the
// head fills with hair as it turns away, full cover in the back view) + per-style extras (bun, quiff, side part, pigtails,
// messy spikes). Head-local coordinates (centre 0,0; top −H).
import {Part} from './Ink';
import {INK, mix} from './style';
import {P, capsule, clamp, ellipsePath, lerp, lerpP, smoothClosed, taperedLimb} from './geom';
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
    // the bun sits on the BACK of the crown: behind the head from the front/3/4, ON TOP of the hair from behind
    const bunBehind = cth > -0.25;
    const bunY = lerp(-H * 0.74, -H * 1.0, clamp((cth + 1) / 0.9));
    (bunBehind ? back : top).push({d: ellipsePath(-s * W * 0.42, bunY, W * 0.4, W * 0.36), fill: color, sh: sh * 0.8});
    if (!bunBehind) {
      for (const k of [-1, -0.4, 0.4, 1]) {
        top.push({jsx: <path d={`M${k * W * 0.78} ${H * 0.2}Q${k * W * 0.62} ${-H * 0.3} ${k * W * 0.22 - s * W * 0.42} ${bunY + W * 0.3}`} stroke={INK} strokeWidth={2.2} fill="none" opacity={0.6} strokeLinecap="round" />});
      }
    }
    front.push({d: smoothClosed(capPoints(W, H, theta, {vol: 0.05, frontY: -0.6, templeY: -0.12, napeY: 0.38}), 0.9), fill: color, sh});
    if (cth > -0.2) {
      for (const k of [-1, 0, 1]) {
        const x0 = W * 0.85 * s + k * W * 0.32;
        top.push({jsx: <path d={`M${x0} ${-H * 0.6}Q${x0 - s * W * 0.2 + k * 4} ${-H * 0.85} ${-s * W * 0.3 + k * W * 0.1} ${-H * 1.02}`} stroke={INK} strokeWidth={2.2} fill="none" opacity={0.7} />});
      }
    }
  } else if (style === 'pigtails') {
    // BUNCHES (not floppy ears): tied HIGH on each side of the head (above the ear), a short full tuft that springs out
    // and curls down, a hair tie at the root, two strand lines. The front cap gets a centre parting.
    for (const sd of [-1, 1]) {
      const a = (sd * 80 + theta) * D2R;
      const x = W * 0.97 * Math.sin(a), dep = Math.cos(a);
      if (dep < -0.75) continue;
      const out = sd * Math.max(0.35, Math.abs(Math.sin(a)));
      const base: P = [x, -H * 0.42];
      const mid: P = [x + out * W * 0.36, -H * 0.18];
      const low: P = [x + out * W * 0.42, H * 0.2];
      const tip: P = [x + out * W * 0.24 - s * W * 0.05, H * 0.5];      // hangs down, the end curls back in
      const tuftD = taperedLimb([base, mid, low, tip], [W * 0.24, W * 0.36, W * 0.26, W * 0.06]);
      back.push({d: tuftD, fill: color, sh: sh * 0.7});
      // strand lines in a LIGHTER hair tone (ink on dark hair is invisible): they say "hair", not "ear"
      const strand = mix(color, '#FFFFFF', 0.28);
      for (const k of [-1, 1]) {
        back.push({jsx: <path d={`M${lerp(base[0], mid[0], 0.6) + k * W * 0.04} ${lerp(base[1], mid[1], 0.6)}Q${low[0] + k * W * 0.05} ${low[1] - H * 0.1} ${lerp(low[0], tip[0], 0.6) + k * W * 0.02} ${lerp(low[1], tip[1], 0.6)}`} stroke={strand} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.8} />});
      }
      if (dep > -0.3) top.push({d: ellipsePath(base[0] + out * W * 0.06, base[1] + H * 0.02, W * 0.09, W * 0.11), fill: accent ?? '#D9473A', sh: 0, inner: 2.2});
    }
    front.push({d: smoothClosed(capPoints(W, H, theta, {vol: 0.09, frontY: -0.32, templeY: 0.05, napeY: 0.5, bangs: -0.3}), 0.9), fill: color, sh});
    if (cth > 0.2) {
      const px = W * 0.85 * s;
      top.push({jsx: <path d={`M${px} ${-H * 1.0}Q${px - W * 0.02} ${-H * 0.8} ${px + W * 0.03} ${-H * 0.62}`} stroke={INK} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.7} />});
    }
  } else if (style === 'messy') {
    front.push({d: smoothClosed(capPoints(W, H, theta, {vol: 0.12, frontY: -0.42, templeY: -0.02, napeY: 0.45, spikes: 0.14, fringe: [[-0.55, -0.3], [-0.35, -0.48], [-0.15, -0.28], [0.1, -0.46], [0.32, -0.26], [0.55, -0.4]]}), 0.75), fill: color, sh});
  }
  // from behind, dark hair is a flat helmet unless it gets a few strand lines in a LIGHTER tone (ink vanishes on it)
  if (cth < -0.5 && style !== 'bun') {
    const strand = mix(color, '#FFFFFF', 0.24);
    for (const k of [-0.62, -0.2, 0.22, 0.6]) {
      top.push({jsx: <path d={`M${k * W * 0.35} ${-H * 0.92}Q${k * W * 0.95} ${-H * 0.35} ${k * W * 0.78} ${H * 0.18}`} stroke={strand} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.75} />});
    }
  }
  return {back, front, top};
}
