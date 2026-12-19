/* FRACTURE (Ultra T16) - break a flat shape into pieces around the point where it was hit. Pure geometry, seeded.

   How brittle things really break (pottery, plaster, thin stone): cracks run OUT from the hit point (radial) and rings
   of cracks join them (concentric), so the pieces are small near the hit and large far from it. We get that pattern
   from the Voronoi cells of points laid on rings round the hit point. The shape itself is given as convex parts (a jar
   = a stack of slices), and every cell is cut against every part, so a piece can be made of two or three convex shapes.

   Wood does NOT break like this (it splits along the grain into long splinters): use `splitAlongGrain`. */
import {BodySpec, Mat, Shape, V2, h01, polyArea, polyCentroid} from './Bake';

/** keep the side of `poly` where (p - a) . n <= 0 */
export function clipHalf(poly: V2[], a: V2, n: V2): V2[] {
  const out: V2[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const dp = (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1], dq = (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1];
    if (dp <= 0) out.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const u = dp / (dp - dq); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); }
  }
  return out;
}

/** convex AND convex */
export function clipConvex(subject: V2[], clip: V2[]): V2[] {
  let out = subject;
  const sgn = polyArea(clip) >= 0 ? 1 : -1;
  for (let i = 0; i < clip.length && out.length >= 3; i++) {
    const a = clip[i], b = clip[(i + 1) % clip.length];
    out = clipHalf(out, a, [(b[1] - a[1]) * sgn, -(b[0] - a[0]) * sgn]);
  }
  return out.length >= 3 ? out : [];
}

/** points on rings round the hit: close rings near it, wide rings far away */
export function impactSites(hit: V2, size: number, o: {seed?: number; rings?: number[]; counts?: number[]; jitter?: number} = {}): V2[] {
  const seed = o.seed ?? 1, rings = o.rings ?? [0.1, 0.25, 0.46, 0.74, 1.1, 1.6], counts = o.counts ?? [3, 5, 6, 7, 7, 6], jit = o.jitter ?? 0.3;
  const out: V2[] = [];
  rings.forEach((rr, ri) => {
    const n = counts[ri] ?? 6, a0 = h01(seed * 11.3 + ri * 5.7) * 6.283;
    for (let k = 0; k < n; k++) {
      const a = a0 + ((k + (h01(seed * 3.1 + ri * 17 + k) - 0.5) * jit * 2) / n) * 6.283;
      const r = rr * size * (1 + (h01(seed * 7.7 + ri * 31 + k * 3) - 0.5) * jit);
      out.push([hit[0] + Math.cos(a) * r, hit[1] + Math.sin(a) * r]);
    }
  });
  return out;
}

export type Sherd = {c: V2; shapes: Shape[]; area: number; pts: V2[][]; outline: V2[]};

/** ONE outline round a stack of convex pieces that lie in horizontal slices (a thing cut into slices, then into cells):
 *  down the left side of every slice, then back up the right side. */
export function stackOutline(polys: V2[][]): V2[] {
  const rows = polys.map((p) => {
    const chord = (y: number): [number, number] => {
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if (Math.abs(a[1] - y) < 1e-6) { lo = Math.min(lo, a[0]); hi = Math.max(hi, a[0]); }
        if ((a[1] - y) * (b[1] - y) < 0) { const x = a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]); lo = Math.min(lo, x); hi = Math.max(hi, x); }
      }
      return [lo, hi];
    };
    const L: V2[] = [], R: V2[] = [];
    for (const v of p) { const [lo, hi] = chord(v[1]); if (Math.abs(v[0] - lo) < 1e-4) L.push(v); if (Math.abs(v[0] - hi) < 1e-4) R.push(v); }
    L.sort((a, b) => a[1] - b[1]); R.sort((a, b) => b[1] - a[1]);
    return {L, R, y: Math.min(...p.map((v) => v[1]))};
  }).sort((a, b) => a.y - b.y);
  const out: V2[] = [];
  const push = (v: V2) => { const q = out[out.length - 1]; if (!q || Math.hypot(q[0] - v[0], q[1] - v[1]) > 0.05) out.push(v); };
  rows.forEach((r) => r.L.forEach(push));
  [...rows].reverse().forEach((r) => r.R.forEach(push));
  return out;
}

/** Cut convex `parts` into Voronoi pieces of `sites`. Pieces smaller than `minArea` come back as `crumbs` (draw them as
 *  grit: they are too small to be bodies). Each piece's shapes are relative to its own centre `c`. */
export function fracture(parts: V2[][], sites: V2[], o: {minArea?: number} = {}): {sherds: Sherd[]; crumbs: V2[]} {
  const minArea = o.minArea ?? 60;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of parts) for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const sherds: Sherd[] = [], crumbs: V2[] = [];
  sites.forEach((s, i) => {
    let cell: V2[] = [[x0 - 5, y0 - 5], [x1 + 5, y0 - 5], [x1 + 5, y1 + 5], [x0 - 5, y1 + 5]];
    for (let j = 0; j < sites.length && cell.length >= 3; j++) {
      if (j === i) continue;
      const q = sites[j], mid: V2 = [(s[0] + q[0]) / 2, (s[1] + q[1]) / 2];
      cell = clipHalf(cell, mid, [q[0] - s[0], q[1] - s[1]]);
    }
    if (cell.length < 3) return;
    const polys: V2[][] = [];
    for (const part of parts) { const c = clipConvex(part, cell); if (c.length >= 3 && Math.abs(polyArea(c)) > 4) polys.push(c); }
    if (!polys.length) return;
    let A = 0, cx = 0, cy = 0;
    for (const p of polys) { const a = Math.abs(polyArea(p)), c = polyCentroid(p); A += a; cx += c[0] * a; cy += c[1] * a; }
    cx /= A; cy /= A;
    if (A < minArea) { crumbs.push([cx, cy]); return; }
    sherds.push({c: [cx, cy], area: A, pts: polys, outline: stackOutline(polys).map(([x, y]) => [x - cx, y - cy] as V2), shapes: polys.map((p) => ({kind: 'poly' as const, pts: p.map(([x, y]) => [x - cx, y - cy] as V2)}))});
  });
  return {sherds, crumbs};
}

/** the pieces as bodies (positions are in the broken thing's own frame: the baker places them) */
export const sherdBodies = (id: string, sherds: Sherd[], mat: Mat, o: {lanes?: number; tag?: string; massPerArea?: number} = {}): BodySpec[] =>
  sherds.map((s, i) => ({id: `${id}_${i}`, shapes: s.shapes, outline: s.outline, mat, x: s.c[0], y: s.c[1], lane: o.lanes ? i % o.lanes : undefined, tag: o.tag ?? 'sherd',
    mass: o.massPerArea ? Math.max(0.004, s.area * o.massPerArea) : undefined, bullet: s.area < 500, angDamp: 0.6, linDamp: 0.05}));

/** WOOD: long splinters along the grain. `box` is the plank (w along the grain); it comes back as strips whose ends are
 *  cut at seeded slants near `at` (0..1 along the grain), never as cubes. */
export function splitAlongGrain(w: number, h: number, o: {at?: number; strips?: number; seed?: number} = {}): V2[][] {
  const n = o.strips ?? 3, at = o.at ?? 0.5, seed = o.seed ?? 1, out: V2[][] = [];
  let y = -h / 2;
  for (let i = 0; i < n; i++) {
    const hh = (h / n) * (0.7 + 0.6 * h01(seed + i * 3.3)), y2 = i === n - 1 ? h / 2 : Math.min(h / 2, y + hh);
    const cut = (at - 0.5) * w + (h01(seed * 2 + i * 9.1) - 0.5) * w * 0.3, slant = (h01(seed * 5 + i) - 0.5) * w * 0.16;
    out.push([[-w / 2, y], [cut + slant, y], [cut - slant, y2], [-w / 2, y2]]);
    out.push([[cut + slant, y], [w / 2, y], [w / 2, y2], [cut - slant, y2]]);
    y = y2;
  }
  return out.filter((p) => Math.abs(polyArea(p)) > 8);
}
