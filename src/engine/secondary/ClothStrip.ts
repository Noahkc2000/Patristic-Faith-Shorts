/* CLOTH — simulated 2D cloth for robes, mantles, veils, sleeves, belts, banners (T3 secondary physics, 2026-12-18; opt-in).

   What it replaces (where a shot needs it): Person.tsx draws the WHOLE robe as one path and moves the hem with one
   `skewX(hemSway)` — the hem can lean, but it can never ripple, catch on a leg, flare on a turn, or lift in a gust. Here a
   robe is a small grid of particles (XPBD, SimCore.ts): its top row is pinned to the body, its columns hang under gravity,
   neighbours keep their distance (stretch), every-other neighbours resist folding (bend), leg capsules push it out, and
   the shared WindField blows on it. Two kinds:

     clothStrip(...)  a single hanging strip: veil tail, mantle end, sleeve flap, belt/girdle end, tassel, banner edge, sash.
     clothSheet(...)  a rows × cols grid: a robe skirt (hem!), a cloak, a banner, a blanket lifted off a sleeper, a tent flap.
     robeHem(...)     the robe-skirt sheet already shaped to Person.tsx's robe (rig units) + `robePathFromSheet` that draws the
                      robe silhouette with the SIMULATED sides and hem (see the proposed Person patch in the doc).

   Fabric numbers (compliance = 1 / stiffness, unitless for our equal-mass particles; damping per second; drag = how much
   the wind catches it). They are picture choices tuned to read right at 30 fps — "heavy wool swings slow and short, silk
   flutters fast and long" — informed by Spine/Live2D practice (mass ↔ strength ↔ damping) and Thomas & Johnston's "drag":
   heavier things drag farther behind and settle slower. Tuned 2026-12-18 on a 0.75 m robe skirt walking at ~1.3 m/s: wool
   trails ≈ 5° at full speed and overshoots ≈ 2° on the stop; a stiffer shear (1e-5) locks the skirt into a rigid panel. Sources: docs/research/2026-12-18_UPGRADE/03_SECONDARY_PHYSICS.md. */
import {Collider, DistC, ParticleSpec, PinSpec, V2, Xform, applyX, simulate, smoothPath, DEG} from './SimCore';

export type Fabric = {stretch: number; bend: number; shear: number; damping: number; drag: number; mass: number};
export const FABRICS = {
  /** fine linen (priests' garments, Christ's chiton, burial linen): light, folds easily, moves with every gust */
  linen: {stretch: 1e-7, bend: 2e-3, shear: 1.5e-3, damping: 1.6, drag: 1.0, mass: 1.0},
  /** everyday wool tunic / robe (most 1st-c. people): medium weight, slower swing */
  wool: {stretch: 1e-7, bend: 1e-3, shear: 8e-4, damping: 2.2, drag: 0.7, mass: 1.3},
  /** heavy wool mantle / himation / cloak: hangs straight, swings short and slow, barely lifts */
  heavyWool: {stretch: 1e-7, bend: 4e-4, shear: 3e-4, damping: 2.8, drag: 0.45, mass: 1.8},
  /** sackcloth / goat hair (mourning, prophets, tent cloth): stiff and coarse */
  sackcloth: {stretch: 1e-7, bend: 2e-4, shear: 1.5e-4, damping: 3.2, drag: 0.5, mass: 1.6},
  /** a light veil / head-covering / silk sash: long fast flutter */
  veil: {stretch: 2e-7, bend: 4e-3, shear: 3e-3, damping: 1.1, drag: 1.3, mass: 0.7},
  /** leather (belt ends, sling pouch strap, reins): stiff, barely bends */
  leather: {stretch: 1e-8, bend: 5e-5, shear: 5e-5, damping: 2.5, drag: 0.25, mass: 1.5},
  /** banner / standard on a pole */
  banner: {stretch: 1e-7, bend: 3e-3, shear: 2e-3, damping: 1.4, drag: 1.4, mass: 0.9},
} as const satisfies Record<string, Fabric>;
export type FabricName = keyof typeof FABRICS;
const fab = (f: FabricName | Fabric): Fabric => (typeof f === 'string' ? FABRICS[f] : f);

type Common = {
  key: string; t: number; t0?: number; fps?: number; pxPerM?: number;
  fabric?: FabricName | Fabric;
  wind?: (t: number, p: V2) => V2;              // WindField.makeWind(...).accel
  colliders?: (t: number) => Collider[];
  floorY?: number;
  substeps?: number; iterations?: number; warmup?: number;
};

/* ------------------------------------------------ 1. a single strip ------------------------------------------------ */
/** A hanging strip of `n` segments, total `length` units. `root(t)` = where it is sewn/tied; `rootDir(t)` (degrees, 0 = straight
 *  down, + = toward +x) = the direction it LEAVES the body (a second pinned point a fraction of a segment away), so a veil
 *  comes off the head along the head's curve instead of hanging from a single point. Returns n+1 points (0 = root). */
export function clothStrip(o: Common & {n?: number; length: number; root: (t: number) => V2; rootDir?: (t: number) => number; tipWeight?: number}): V2[] {
  const n = o.n ?? 8, F = fab(o.fabric ?? 'wool'), seg = o.length / n;
  const r0 = o.root(o.t0 ?? 0), d0 = (o.rootDir ? o.rootDir(o.t0 ?? 0) : 0) * DEG;
  const particles: ParticleSpec[] = [];
  for (let i = 0; i <= n; i++) particles.push({pos: [r0[0] + Math.sin(d0) * seg * i, r0[1] + Math.cos(d0) * seg * i],
    invMass: i === 0 || (i === 1 && o.rootDir) ? 0 : i === n ? 1 / ((o.tipWeight ?? 1) * F.mass) : 1 / F.mass,
    drag: F.drag * (0.3 + 0.7 * (i / n))});
  const cons: DistC[] = [];
  for (let i = 0; i < n; i++) cons.push({i, j: i + 1, compliance: F.stretch});
  for (let i = 0; i < n - 1; i++) cons.push({i, j: i + 2, compliance: F.bend});
  const pins: PinSpec[] = [{i: 0, at: o.root}];
  if (o.rootDir) pins.push({i: 1, at: (tt) => { const r = o.root(tt), d = o.rootDir!(tt) * DEG; return [r[0] + Math.sin(d) * seg, r[1] + Math.cos(d) * seg]; }});
  return simulate({key: `strip:${o.key}`, particles, constraints: cons, pins, t: o.t, t0: o.t0, fps: o.fps, pxPerM: o.pxPerM,
    damping: F.damping, wind: o.wind, colliders: o.colliders, floorY: o.floorY, substeps: o.substeps ?? 6, iterations: o.iterations ?? 2, warmup: o.warmup});
}

/** Draw a strip as a tapered ribbon (width w0 at the root → w1 at the tip) — returns a closed SVG path. */
export function ribbonPath(pts: V2[], w0: number, w1: number): string {
  const L: V2[] = [], R: V2[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0], ty = b[1] - a[1]; const d = Math.hypot(tx, ty) || 1; tx /= d; ty /= d;
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1))) / 2;
    L.push([pts[i][0] - ty * w, pts[i][1] + tx * w]); R.push([pts[i][0] + ty * w, pts[i][1] - tx * w]);
  }
  return smoothPath([...L, ...R.reverse()], true);
}

/* ------------------------------------------------ 2. a sheet (grid) ------------------------------------------------ */
export type Sheet = {rows: number; cols: number; pts: V2[]};
export const at = (S: Sheet, r: number, c: number) => S.pts[r * S.cols + c];
export const hemOf = (S: Sheet): V2[] => S.pts.slice((S.rows - 1) * S.cols);
export const leftEdge = (S: Sheet): V2[] => Array.from({length: S.rows}, (_, r) => at(S, r, 0));
export const rightEdge = (S: Sheet): V2[] => Array.from({length: S.rows}, (_, r) => at(S, r, S.cols - 1));
/** The sheet's outline (left side down → hem → right side up), smooth, closed. */
export const sheetOutline = (S: Sheet) => smoothPath([...leftEdge(S), ...hemOf(S).slice(1, -1), ...rightEdge(S).reverse()], true);

/** A rows × cols cloth. `rest(r, c)` = rest position at t0 (row 0 = top). `topAt(c, t)` = where top-row point c is pinned at
 *  time t (a waistline that follows the hips, a pole, two hands holding a blanket). Optional `pinRows` pins more rows (e.g.
 *  a belt row). Returns the simulated grid. */
export function clothSheet(o: Common & {rows: number; cols: number; rest: (r: number, c: number) => V2; topAt: (c: number, t: number) => V2;
  pinExtra?: {r: number; c: number; at: (t: number) => V2; strength?: number}[]; hemWeight?: number;
  /** only these rows collide with the colliders (default: all) */
  collideRows?: number[]}): Sheet {
  const F = fab(o.fabric ?? 'wool'), R = o.rows, C = o.cols;
  const idx = (r: number, c: number) => r * C + c;
  const particles: ParticleSpec[] = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const hem = r === R - 1 ? (o.hemWeight ?? 1.25) : 1;       // a hem is doubled-over cloth: a little heavier, swings lower
    particles.push({pos: o.rest(r, c), invMass: r === 0 ? 0 : 1 / (F.mass * hem), drag: F.drag * (0.35 + 0.65 * (r / (R - 1))),
      collide: o.collideRows ? o.collideRows.includes(r) : true});
  }
  const cons: DistC[] = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (c + 1 < C) cons.push({i: idx(r, c), j: idx(r, c + 1), compliance: F.stretch});
    if (r + 1 < R) cons.push({i: idx(r, c), j: idx(r + 1, c), compliance: F.stretch});
    if (c + 1 < C && r + 1 < R) { cons.push({i: idx(r, c), j: idx(r + 1, c + 1), compliance: F.shear}); cons.push({i: idx(r, c + 1), j: idx(r + 1, c), compliance: F.shear}); }
    if (c + 2 < C) cons.push({i: idx(r, c), j: idx(r, c + 2), compliance: F.bend});
    if (r + 2 < R) cons.push({i: idx(r, c), j: idx(r + 2, c), compliance: F.bend});
  }
  const pins: PinSpec[] = [];
  for (let c = 0; c < C; c++) pins.push({i: idx(0, c), at: (tt) => o.topAt(c, tt)});
  for (const e of o.pinExtra ?? []) { pins.push({i: idx(e.r, e.c), at: e.at, strength: e.strength}); if ((e.strength ?? 1) >= 1) particles[idx(e.r, e.c)].invMass = 0; }
  const pts = simulate({key: `sheet:${o.key}`, particles, constraints: cons, pins, t: o.t, t0: o.t0, fps: o.fps, pxPerM: o.pxPerM,
    damping: F.damping, wind: o.wind, colliders: o.colliders, floorY: o.floorY, substeps: o.substeps ?? 8, iterations: o.iterations ?? 2, warmup: o.warmup});
  return {rows: R, cols: C, pts};
}

/* ------------------------------------------------ 3. the robe skirt, shaped to Person.tsx ------------------------------------------------ */
/** Person.tsx robe numbers (rig units, feet at y 0, +x = viewer's right): the robe's sides run from (±122, −300) to the
 *  hem corners (±138, −8); the hem bulges to y +10 at the centre (Q 0 10). Short tunics end at −122/−104. */
export const ROBE = {topY: -300, topHalfW: 122, hemHalfW: 138, hemEdgeY: -8, hemMidY: 10, shortHemEdgeY: -122, shortHemMidY: -104} as const;

export type RobeOpts = {
  key: string; t: number; t0?: number; fps?: number;
  /** rig → world transform of the figure over time: {x, y} = the feet point on screen, s = screen scale, rot = whole-body lean
   *  in degrees (the sim runs in WORLD space so walking, turning and stopping really drag the cloth) */
  body: (t: number) => Xform;
  /** rig-local foot points over time (FootLock / plantedStride: [fwd·dir, −lift]); legs become capsules the hem rides over */
  feet?: (t: number) => {l: V2; r: V2};
  short?: boolean; build?: number; fabric?: FabricName | Fabric;
  wind?: (t: number, p: V2) => V2;
  cols?: number; rows?: number;
  floorY?: number;   // world y of the ground line (default: the feet line at t0 + a hair)
};
/** Simulate a robe skirt; returns the sheet in RIG-LOCAL units (draw it inside the figure's own transform). */
export function robeHem(o: RobeOpts): Sheet {
  const cols = o.cols ?? 7, rows = o.rows ?? 5, b = o.build ?? 1;
  const hemEdge = o.short ? ROBE.shortHemEdgeY : ROBE.hemEdgeY, hemMid = o.short ? ROBE.shortHemMidY : ROBE.hemMidY;
  const restLocal = (r: number, c: number): V2 => {
    const u = c / (cols - 1) * 2 - 1, v = r / (rows - 1);
    const topX = u * ROBE.topHalfW * b, hemX = u * ROBE.hemHalfW * b;
    const hemY = hemEdge + (hemMid - hemEdge) * (1 - u * u);
    return [topX + (hemX - topX) * v, ROBE.topY + (hemY - ROBE.topY) * v];
  };
  const X0 = o.body(o.t0 ?? 0);
  const ppm = 400 * (X0.s ?? 1);
  const toW = (tt: number, p: V2) => applyX(o.body(tt), p);
  // FEET KICK THE HEM: an ankle-length robe is pushed by the swinging foot (it lifts and pokes forward where the foot goes),
  // nothing else touches it in our 2D layering (the legs are BEHIND the robe). So only the two lowest rows collide, with a
  // circle at each foot (raised to the ankle), radius ≈ a sandal's half-length.
  const colliders = o.feet ? (tt: number): Collider[] => {
    const f = o.feet!(tt), X = o.body(tt), s = X.s ?? 1;
    return [f.l, f.r].map((fp) => { const c = applyX(X, [fp[0], fp[1] - 14]); return {a: c, b: c, r: 26 * s}; });
  } : undefined;
  const W = clothSheet({key: `robe:${o.key}`, t: o.t, t0: o.t0, fps: o.fps, pxPerM: ppm, fabric: o.fabric ?? 'wool', wind: o.wind,
    rows, cols, rest: (r, c) => toW(o.t0 ?? 0, restLocal(r, c)), topAt: (c, tt) => toW(tt, restLocal(0, c)), colliders,
    collideRows: [rows - 2, rows - 1],
    // the floor: the hem may touch the ground line but never go through it
    floorY: o.floorY ?? X0.y + 12 * (X0.s ?? 1)});
  // back to rig-local units
  const X = o.body(o.t), s = X.s ?? 1, r = -(X.rot ?? 0) * DEG, cs = Math.cos(r), sn = Math.sin(r);
  const local = W.pts.map(([x, y]): V2 => { const dx = (x - X.x) / s, dy = (y - X.y) / s; return [dx * cs - dy * sn, dx * sn + dy * cs]; });
  return {rows, cols, pts: local};
}

/** Person.tsx's robe silhouette with the SIMULATED skirt: shoulders exactly as Person draws them (round or square), then
 *  the simulated left side, hem and right side. Rig units. This is the string the proposed `life.robePath` patch takes. */
export function robePathFromSheet(S: Sheet, roundShoulders = false): string {
  const SHL = roundShoulders
    ? `M -78 -436 C -92 -433 -108 -428 -117 -414 C -125 -401 -125 -360 -122 -300`
    : `M -84 -432 Q -112 -425 -122 -300`;
  const SHR = roundShoulders
    ? `C 125 -360 125 -401 117 -414 C 108 -428 92 -433 78 -436 Z`
    : `Q 112 -425 84 -432 Z`;
  const f = (n: number) => n.toFixed(1);
  const L = leftEdge(S), H = hemOf(S), Rr = rightEdge(S).reverse();
  // side lines as straight-ish segments through the sim points; hem as quadratic midpoints (soft folds)
  let d = SHL;
  for (let i = 1; i < L.length; i++) d += ` L ${f(L[i][0])} ${f(L[i][1])}`;
  for (let i = 1; i < H.length - 1; i++) { const m: V2 = [(H[i][0] + H[i + 1][0]) / 2, (H[i][1] + H[i + 1][1]) / 2]; d += ` Q ${f(H[i][0])} ${f(H[i][1])} ${f(m[0])} ${f(m[1])}`; }
  d += ` L ${f(H[H.length - 1][0])} ${f(H[H.length - 1][1])}`;
  for (let i = 1; i < Rr.length; i++) d += ` L ${f(Rr[i][0])} ${f(Rr[i][1])}`;
  return d + ' ' + SHR;
}

/** Fold shading lines for a simulated sheet: one soft line per column, darker where the column bends most (a crease forms
 *  where the cloth buckles). Returns [path, opacity] pairs to stroke with the robe's shadow tone. */
export function foldLines(S: Sheet): [string, number][] {
  const out: [string, number][] = [];
  for (let c = 1; c < S.cols - 1; c++) {
    const col = Array.from({length: S.rows}, (_, r) => at(S, r, c));
    let bendSum = 0;
    for (let r = 1; r < S.rows - 1; r++) {
      const a = col[r - 1], b = col[r], cc = col[r + 1];
      const a1 = Math.atan2(b[1] - a[1], b[0] - a[0]), a2 = Math.atan2(cc[1] - b[1], cc[0] - b[0]);
      bendSum += Math.abs(a2 - a1);
    }
    out.push([smoothPath(col.slice(1)), Math.min(0.55, 0.12 + bendSum * 0.9)]);
  }
  return out;
}
