/* CLOTH WARP (Ultra T12, 2026-12-19) — the drawn robe moved by the simulated skirt. Opt-in (<Person cloth={…}>).

   The rig's robe is ONE drawing: outline, hem band, stripes, fold lines, tassels. Redrawing only the outline from the
   simulation would leave the stripes and folds behind. So, like SpineWarp, the finished drawing is cut into bands and
   each band is moved: the part above the hips is untouched, the skirt is cut into 3–4 bands whose corners are the
   simulated edge points (two triangles per band that share a diagonal, so the picture stays in one piece). Belts, hem
   bands and stripes travel with the cloth and stay crisp vector art.

   Cost: the body is drawn once per triangle (8 for a long robe). Small figures should use `detail: 'far'` (one lean). */
import React from 'react';
import type {SkirtOut} from '../engine/secondary/Garments';
import {warpAffine as affine, warpGrow as grow} from './SpineWarp';

type P2 = [number, number];
const X = 340;      // half-width of every band: wider than anything the body draws
const E = 3.2;      // neighbouring pieces overlap by this much (no hairline between them)

export const SkirtWarp: React.FC<{sk: SkirtOut; id: string; ext?: number; children?: React.ReactNode}> = ({sk, id, ext = 34, children}) => {
  const R = sk.rest.length - 1;
  // one more row below the hem (the hem's curve and its outline hang below the corner points): it follows the hem rigidly
  const rest = [...sk.rest, {l: [sk.rest[R].l[0], sk.rest[R].l[1] + ext] as P2, r: [sk.rest[R].r[0], sk.rest[R].r[1] + ext] as P2}];
  const rows = [...sk.rows, {l: [sk.rows[R].l[0], sk.rows[R].l[1] + ext] as P2, r: [sk.rows[R].r[0], sk.rows[R].r[1] + ext] as P2}];
  // a band edge is the line through its two simulated points, carried out to ±X
  const wide = (q: {l: P2; r: P2}, hw: number): [P2, P2] => {
    const cx = (q.l[0] + q.r[0]) / 2, cy = (q.l[1] + q.r[1]) / 2, hx = (q.r[0] - q.l[0]) / 2, hy = (q.r[1] - q.l[1]) / 2, k = X / hw;
    return [[cx - hx * k, cy - hy * k], [cx + hx * k, cy + hy * k]];
  };
  const out: React.ReactNode[] = [];
  for (let r = rest.length - 2; r >= 0; r--) {
    const a = rest[r], b = rest[r + 1], hwA = a.r[0], hwB = b.r[0];
    const [sLa, sRa] = wide(a, hwA), [sLb, sRb] = wide(b, hwB);
    const [dLa, dRa] = wide(rows[r], hwA), [dLb, dRb] = wide(rows[r + 1], hwB);
    const tris: [P2[], P2[]][] = [[[sLb, sRb, sLa], [dLb, dRb, dLa]], [[sRb, sRa, sLa], [dRb, dRa, dLa]]];
    tris.forEach(([s, d], k) => {
      const cid = `${id}c${r}t${k}`, g = grow(s, E);
      out.push(
        <g key={cid} transform={affine(s[0], s[1], s[2], d[0], d[1], d[2])}>
          <mask id={cid} maskUnits="userSpaceOnUse" x={-X - 8} y={a.l[1] - E - 6} width={2 * X + 16} height={b.l[1] - a.l[1] + 2 * E + 12}>
            <polygon points={g.map((q) => `${q[0].toFixed(2)},${q[1].toFixed(2)}`).join(' ')} fill="#fff" />
          </mask>
          <g mask={`url(#${cid})`}>{children}</g>
        </g>,
      );
    });
  }
  // everything above the hip line, untouched, painted last so it covers the seam
  const top = `${id}ct`, y0 = sk.rest[0].l[1];
  out.push(
    <g key={top}>
      <mask id={top} maskUnits="userSpaceOnUse" x={-X - 8} y={-1400} width={2 * X + 16} height={1400 + y0 + E}>
        <rect x={-X - 8} y={-1400} width={2 * X + 16} height={1400 + y0 + E} fill="#fff" />
      </mask>
      <g mask={`url(#${top})`}>{children}</g>
    </g>,
  );
  return <>{out}</>;
};
