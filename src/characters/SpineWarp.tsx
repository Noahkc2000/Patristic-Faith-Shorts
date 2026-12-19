/* SPINE WARP (Ultra T06, 2026-12-18) — a body that bends like a body. Opt-in: <Person spine={…}>. Without the prop the rig
   draws exactly as before.

   WHY: the rig's body was one stiff shape (owner: figures "stand like posts", "stiff"). Real people put their weight on one
   leg: the hips slide over that foot and tilt, the shoulders tilt the other way, the head stays level. A reach bends the
   waist. Numbers and sources: docs/research/ULTRA_2026-12/06_BODY_BEND_RESEARCH.md.

   HOW: the drawn body is not redrawn. It is cut into six horizontal bands and each band gets its own transform:
     ground (fixed) · skirt (slides with the hips, hem stays level) · hip turn-over (thin) · belt block (tilts with the
     pelvis) · waist (thin: one flank pinches, the other stretches) · chest block (tilts with the shoulders).
   The wide bands are single rigid/sheared pieces, so belts, stripes and hems stay straight; only the two thin bands
   bend, which is where cloth really buckles. Arms are solved in the chest's own frame and carried with it; a resting
   hand hangs straight down from its shoulder; the head rides on the neck and stays level.

   All angles in degrees. + = toward SCREEN-RIGHT on an unflipped figure. */
import React from 'react';

export type SpinePose = {
  /** pelvis centre sideways from the mid-point of the feet, rig units (everyday 16–36; hard limit ±52 = over one foot) */
  shift?: number;
  /** pelvis roll: + = screen-right hip HIGHER (standing 3–7°; limit ±10°) */
  hipTilt?: number;
  /** chest roll about the waist: + = screen-right shoulder HIGHER (2–5°, opposite sign to hipTilt; limit ±10°) */
  shoulderTilt?: number;
  /** extra side bend of the chest (a reach): + = leans toward screen-right (≤ 12° everyday; limit ±30°) */
  bend?: number;
  /** chest turned relative to the hips: narrows the chest (limit ±45°) */
  twist?: number;
  /** pelvis turned relative to the feet: narrows hips and chest (limit ±35°) */
  hipYaw?: number;
  /** forward bend at the hips seen from the front: the chest block shortens (limit 60°) */
  hinge?: number;
  /** rounded (+) or arched (−) back seen from the front: also shortens the chest (−25…45°) */
  curl?: number;
  /** pelvis lowered, rig units (knees soften) */
  drop?: number;
  /** a hand holding something that does not move with the body (a planted staff, a table edge) stays where the scene put it */
  anchor?: {l?: boolean; r?: boolean};
};

type P2 = [number, number];
const D = Math.PI / 180;
const cl = (v: number | undefined, lo: number, hi: number) => Math.min(hi, Math.max(lo, v ?? 0));
/** + angle lifts the screen-right side (SVG y points down) */
const rot = (th: number, x: number, y: number): P2 => [x * Math.cos(th) + y * Math.sin(th), -x * Math.sin(th) + y * Math.cos(th)];

type Row = {y: number; c: P2; th: number; w: number};

export type SpineFrame = {
  /** chest tilt, degrees (+ = screen-right shoulder higher) */
  bDeg: number;
  /** where a body-frame point that rides on the chest block is drawn */
  chest: (p: P2) => P2;
  /** an arm point solved in the chest's own frame (shoulder S0) -> where it is drawn */
  armOut: (S0: P2, p: P2) => P2;
  /** the hand target to solve for, in the chest's own frame. mode 'hang' = the arm hangs by gravity from the moved
   *  shoulder; 'world' = the hand stays at the scene's point */
  handIn: (S0: P2, T: P2, mode: 'hang' | 'world') => P2;
  /** SVG transform for small things glued to the chest (the neck, the collar) */
  chestMatrix: string;
  rows: (kind: 'body' | 'feet') => Row[];
};

/** Build the frame for one pose. Returns null when the pose is empty (the rig then takes its old path). */
export function spineFrame(sp: SpinePose | undefined | null, opts: {hemFollow?: number} = {}): SpineFrame | null {
  if (!sp) return null;
  const shift = cl(sp.shift, -52, 52), hipTilt = cl(sp.hipTilt, -10, 10), shTilt = cl(sp.shoulderTilt, -10, 10), bend = cl(sp.bend, -30, 30);
  const twist = cl(sp.twist, -45, 45), hipYaw = cl(sp.hipYaw, -35, 35), fold = cl((sp.hinge ?? 0) + (sp.curl ?? 0), -25, 60), drop = cl(sp.drop, 0, 214);
  if (!shift && !hipTilt && !shTilt && !bend && !twist && !hipYaw && !fold && !drop) return null;
  const a = hipTilt * D, b = (shTilt - bend) * D;
  const narrow = (deg: number) => Math.sqrt(Math.cos(deg * D) ** 2 + 0.34 * Math.sin(deg * D) ** 2);
  const wp = narrow(hipYaw), wc = narrow(hipYaw + twist), kf = Math.max(0.5, Math.cos(fold * D));
  const P: P2 = [shift, -236 + drop];
  const wv = rot(a, 0, -64), W: P2 = [P[0] + wv[0], P[1] + wv[1]];
  const pelvis = (x: number, y: number): P2 => { const v = rot(a, x * wp, y + 236); return [P[0] + v[0], P[1] + v[1]]; };
  const chestXY = (x: number, y: number): P2 => { const v = rot(b, x * wc, (y + 300) * kf); return [W[0] + v[0], W[1] + v[1]]; };
  const chest = (p: P2): P2 => chestXY(p[0], p[1]);
  const armOut = (S0: P2, p: P2): P2 => { const S1 = chest(S0), v = rot(b, p[0] - S0[0], p[1] - S0[1]); return [S1[0] + v[0], S1[1] + v[1]]; };
  const handIn = (S0: P2, T: P2, mode: 'hang' | 'world'): P2 => {
    const S1 = chest(S0);
    const v = mode === 'hang' ? rot(-b, T[0] - S0[0], T[1] - S0[1]) : rot(-b, T[0] - S1[0], T[1] - S1[1]);
    return [S0[0] + v[0], S0[1] + v[1]];
  };
  const m0 = chestXY(0, 0), mx = chestXY(1, 0), my = chestXY(0, 1);
  const chestMatrix = `matrix(${(mx[0] - m0[0]).toFixed(5)} ${(mx[1] - m0[1]).toFixed(5)} ${(my[0] - m0[0]).toFixed(5)} ${(my[1] - m0[1]).toFixed(5)} ${m0[0].toFixed(3)} ${m0[1].toFixed(3)})`;
  const rows = (kind: 'body' | 'feet'): Row[] => {
    // the hem of a long robe drifts a little after the hips; feet and bare legs stay planted
    const g = kind === 'body' ? (opts.hemFollow ?? 0) * shift : 0;
    return [
      {y: 400, c: [g, 400], th: 0, w: 1},
      {y: -24, c: [g, -24], th: 0, w: 1},
      {y: -170, c: pelvis(0, -170), th: 0, w: wp},      // skirt top: slides with the hips, still level
      {y: -220, c: pelvis(0, -220), th: a, w: wp},      // belt block
      {y: -270, c: pelvis(0, -270), th: a, w: wp},
      {y: -330, c: chestXY(0, -330), th: b, w: wc},     // chest block
      {y: -1000, c: chestXY(0, -1000), th: b, w: wc},
    ];
  };
  return {bDeg: (shTilt - bend), chest, armOut, handIn, chestMatrix, rows};
}

const X = 340;
const rowPt = (r: Row, x: number): P2 => [r.c[0] + x * r.w * Math.cos(r.th), r.c[1] - x * r.w * Math.sin(r.th)];
const affine = (p0: P2, p1: P2, p2: P2, q0: P2, q1: P2, q2: P2) => {
  const u1x = p1[0] - p0[0], u1y = p1[1] - p0[1], u2x = p2[0] - p0[0], u2y = p2[1] - p0[1];
  const v1x = q1[0] - q0[0], v1y = q1[1] - q0[1], v2x = q2[0] - q0[0], v2y = q2[1] - q0[1];
  const det = u1x * u2y - u2x * u1y;
  const A = (v1x * u2y - v2x * u1y) / det, C = (-v1x * u2x + v2x * u1x) / det, B = (v1y * u2y - v2y * u1y) / det, Dd = (-v1y * u2x + v2y * u1x) / det;
  return `matrix(${A.toFixed(6)} ${B.toFixed(6)} ${C.toFixed(6)} ${Dd.toFixed(6)} ${(q0[0] - A * p0[0] - C * p0[1]).toFixed(3)} ${(q0[1] - B * p0[0] - Dd * p0[1]).toFixed(3)})`;
};
/** move every edge of a triangle outward by `by` (a true offset, so long thin triangles overlap their neighbours along the
 *  whole shared edge, not only near the corners) */
const grow = (pts: P2[], by: number): P2[] => {
  const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
  const lines = [0, 1, 2].map((i) => {
    const a = pts[i], b = pts[(i + 1) % 3];
    let nx = b[1] - a[1], ny = a[0] - b[0];
    const nl = Math.hypot(nx, ny) || 1; nx /= nl; ny /= nl;
    if ((a[0] - cx) * nx + (a[1] - cy) * ny < 0) { nx = -nx; ny = -ny; }
    return {p: [a[0] + nx * by, a[1] + ny * by] as P2, d: [b[0] - a[0], b[1] - a[1]] as P2};
  });
  return [0, 1, 2].map((i) => {
    const l1 = lines[(i + 2) % 3], l2 = lines[i];
    const den = l1.d[0] * l2.d[1] - l1.d[1] * l2.d[0];
    const u = ((l2.p[0] - l1.p[0]) * l2.d[1] - (l2.p[1] - l1.p[1]) * l2.d[0]) / (den || 1e-9);
    return [l1.p[0] + l1.d[0] * u, l1.p[1] + l1.d[1] * u] as P2;
  });
};

/** Draws its children once per band, each copy cut to its band and moved by that band's transform.
 *  The cut is a MASK, not a clip-path: the browser applies a clip-path to every shape inside separately, so at the soft
 *  edge the colour UNDER the top cloth (the tunic under a mantle) shows through as a hairline. A mask cuts the finished
 *  picture of the band instead. */
export const SpineWarp: React.FC<{f: SpineFrame; kind: 'body' | 'feet'; id: string; children?: React.ReactNode}> = ({f, kind, id, children}) => {
  const rows = f.rows(kind);
  const out: React.ReactNode[] = [];
  // Neighbouring bands OVERLAP by a few units, or their soft edges would leave a hairline between them. Bands are painted
  // bottom to top and the robe is an opaque shape, so the upper band simply repaints the strip. The two transforms differ
  // by well under a unit there.
  const E = 3.2;
  for (let i = 0; i < rows.length - 1; i++) {
    const lo = rows[i], hi = rows[i + 1];
    const Llo: P2 = [-X, lo.y], Rlo: P2 = [X, lo.y], Lhi: P2 = [-X, hi.y], Rhi: P2 = [X, hi.y];
    const qLlo = rowPt(lo, -X), qRlo = rowPt(lo, X), qLhi = rowPt(hi, -X), qRhi = rowPt(hi, X);
    const same = Math.abs(lo.th - hi.th) < 1e-7 && Math.abs(lo.w - hi.w) < 1e-7;
    if (same) {
      const cid = `${id}${kind[0]}${i}`;
      out.push(
        <g key={cid} transform={affine(Llo, Rlo, Lhi, qLlo, qRlo, qLhi)}>
          <mask id={cid} maskUnits="userSpaceOnUse" x={-X * 3} y={hi.y - E - 2} width={X * 6} height={lo.y - hi.y + 2 * E + 4}>
            <rect x={-X * 3} y={hi.y - E} width={X * 6} height={lo.y - hi.y + 2 * E} fill="#fff" />
          </mask>
          <g mask={`url(#${cid})`}>{children}</g>
        </g>,
      );
    } else {
      // a band whose two edges differ: two triangles that share the diagonal (the picture stays in one piece across it)
      const tris: [P2[], P2[]][] = [[[Llo, Rlo, Lhi], [qLlo, qRlo, qLhi]], [[Rlo, Rhi, Lhi], [qRlo, qRhi, qLhi]]];
      tris.forEach(([s, d], k) => {
        const cid = `${id}${kind[0]}${i}t${k}`;
        const g = grow(s, E);
        out.push(
          <g key={cid} transform={affine(s[0], s[1], s[2], d[0], d[1], d[2])}>
            <mask id={cid} maskUnits="userSpaceOnUse" x={-X * 3} y={hi.y - E - 4} width={X * 6} height={lo.y - hi.y + 2 * E + 8}>
              <polygon points={g.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(' ')} fill="#fff" />
            </mask>
            <g mask={`url(#${cid})`}>{children}</g>
          </g>,
        );
      });
    }
  }
  return <>{out}</>;
};

/** the two small helpers, for other warps of the drawn body (ClothWarp.tsx) */
export const warpAffine = affine;
export const warpGrow = grow;
