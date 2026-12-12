// Geometry helpers for the Jobs rig: tapered limbs, capsules, smooth closed paths. Pure functions (no randomness).
export type P = [number, number];
export const add = (a: P, b: P): P => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: P, k: number): P => [a[0] * k, a[1] * k];
export const len = (a: P) => Math.hypot(a[0], a[1]);
export const norm = (a: P): P => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
export const perp = (a: P): P => [-a[1], a[0]];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpP = (a: P, b: P, t: number): P => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const rot = (p: P, deg: number): P => {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
};
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const f = (n: number) => n.toFixed(1);

/** Closed smooth path through points (Catmull-Rom → cubic Bézier). */
export function smoothClosed(pts: P[], tension = 1): string {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1: P = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2: P = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + 'Z';
}
/** Open smooth path through points. */
export function smoothOpen(pts: P[], tension = 1): string {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const c1: P = [p1[0] + ((p2[0] - p0[0]) / 6) * tension, p1[1] + ((p2[1] - p0[1]) / 6) * tension];
    const c2: P = [p2[0] - ((p3[0] - p1[0]) / 6) * tension, p2[1] - ((p3[1] - p1[1]) / 6) * tension];
    d += `C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
/** A limb through joints with a width at every joint (tapered, rounded caps, soft joints). Returns a closed path. */
export function taperedLimb(joints: P[], widths: number[]): string {
  const n = joints.length;
  const dirs: P[] = [];
  for (let i = 0; i < n; i++) {
    const a = joints[Math.max(0, i - 1)], b = joints[Math.min(n - 1, i + 1)];
    dirs.push(norm(sub(b, a)));
  }
  const left: P[] = [], right: P[] = [];
  for (let i = 0; i < n; i++) {
    const nn = perp(dirs[i]), w = widths[i] / 2;
    left.push(add(joints[i], mul(nn, w)));
    right.push(add(joints[i], mul(nn, -w)));
  }
  // caps: a half-circle of points at each end
  const cap = (c: P, dir: P, w: number, start: boolean): P[] => {
    const out: P[] = [];
    const base = Math.atan2(dir[1], dir[0]);
    for (let k = 1; k < 6; k++) {
      const a = start ? base + Math.PI / 2 + (k / 6) * Math.PI : base - Math.PI / 2 + (k / 6) * Math.PI;
      out.push([c[0] + Math.cos(a) * w, c[1] + Math.sin(a) * w]);
    }
    return out;
  };
  const endCap = cap(joints[n - 1], dirs[n - 1], widths[n - 1] / 2, false);
  const startCap = cap(joints[0], dirs[0], widths[0] / 2, true);
  const pts = [...left, ...endCap, ...right.reverse(), ...startCap];
  return smoothClosed(pts, 0.9);
}
/** Capsule from a to b with radius r (rounded both ends). */
export function capsule(a: P, b: P, r0: number, r1 = r0): string {
  return taperedLimb([a, b], [r0 * 2, r1 * 2]);
}
export const ellipse = (cx: number, cy: number, rx: number, ry: number, k = 16, rotDeg = 0): P[] =>
  Array.from({length: k}, (_, i) => {
    const a = (i / k) * Math.PI * 2;
    const p = rot([Math.cos(a) * rx, Math.sin(a) * ry], rotDeg);
    return [cx + p[0], cy + p[1]] as P;
  });
export const ellipsePath = (cx: number, cy: number, rx: number, ry: number, rotDeg = 0) => smoothClosed(ellipse(cx, cy, rx, ry, 12, rotDeg));
