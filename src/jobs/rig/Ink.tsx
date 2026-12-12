// Two-pass "Storybook Ink" renderer. Pass 1 draws every part as a thick ink underlay (so the OUTER silhouette gets the heavy
// line); pass 2 draws the fills with the cool coloured shadow crescent and a thin INNER line. Result: variable line weight
// (outer 5–6 px, inner 2.5–3 px on screen) with no extra work per shape. Decal parts (eyes, mouths, seams) are JSX drawn in
// pass 2 at their place in the order.
import React from 'react';
import {INK, LINE, shadowOf} from './style';

export type Part = {
  d?: string;            // closed path
  fill?: string;
  sh?: number;           // shadow crescent size (rig units); 0/undefined = flat
  shAmt?: number;        // shadow strength (1 = bible default)
  outline?: boolean;     // include in the silhouette pass (default true)
  inner?: number;        // inner line width override (0 = none)
  jsx?: React.ReactNode; // decal (pass 2 only)
  tf?: string;           // SVG transform for this part (e.g. the head's tilt)
  /** SEAMLESS JOINS: regions where this part's INNER line is hidden, so a limb grows out of the body / a hand out of the
   *  wrist / a paw out of the leg with no puppet seam. Circle = soft feathered fade (joints); path = hard (inside a shape).
   *  The outer silhouette (pass 1) is never affected. */
  hide?: Hide[];
};
export type Hide = {c: [number, number]; r: number} | {d: string};

/** Line widths are SCREEN pixels (non-scaling strokes): pass `ls` (≈ scale^0.45) so close-ups get only slightly thicker lines. */
export const InkParts: React.FC<{parts: Part[]; id: string; lightSign?: number; ls?: number}> = ({parts, id, lightSign = 1, ls = 1}) => {
  const outer = LINE.outer * ls, inner = LINE.inner * ls;
  const uid = id.replace(/[^a-zA-Z0-9_-]/g, '');
  const fg = `${uid}-fg`;
  // inner line of part i, optionally masked by its `hide` regions
  const line = (p: Part, i: number, iw: number) => {
    if (!iw) return null;
    const stroke = <path d={p.d} fill="none" stroke={INK} strokeWidth={iw} strokeLinejoin="round" vectorEffect="non-scaling-stroke" mask={p.hide?.length ? `url(#${uid}-m${i})` : undefined} />;
    if (!p.hide?.length) return stroke;
    return (
      <>
        <defs>
          <mask id={`${uid}-m${i}`} maskUnits="userSpaceOnUse" x={-20000} y={-20000} width={40000} height={40000}>
            <rect x={-20000} y={-20000} width={40000} height={40000} fill="#fff" />
            {p.hide.map((h, k) => ('d' in h ? <path key={k} d={h.d} fill="#000" /> : <circle key={k} cx={h.c[0]} cy={h.c[1]} r={h.r} fill={`url(#${fg})`} />))}
          </mask>
        </defs>
        {stroke}
      </>
    );
  };
  return (
    <g>
      <defs>
        <radialGradient id={fg}><stop offset="0" stopColor="#000" /><stop offset="0.62" stopColor="#000" /><stop offset="1" stopColor="#fff" /></radialGradient>
      </defs>
      <g>
        {parts.map((p, i) => (p.d && p.outline !== false ? (
          <path key={i} d={p.d} transform={p.tf} fill={INK} stroke={INK} strokeWidth={outer * 2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        ) : null))}
      </g>
      {parts.map((p, i) => {
        if (p.jsx) return <g key={i} transform={p.tf}>{p.jsx}</g>;
        if (!p.d) return null;
        const iw = p.inner !== undefined ? p.inner * ls : inner;
        if (!p.sh) return <g key={i} transform={p.tf}><path d={p.d} fill={p.fill} />{line(p, i, iw)}</g>;
        const cid = `${uid}-c${i}`;
        return (
          <g key={i} transform={p.tf}>
            <defs><clipPath id={cid}><path d={p.d} /></clipPath></defs>
            <g clipPath={`url(#${cid})`}>
              <path d={p.d} fill={shadowOf(p.fill ?? '#888888', p.shAmt ?? 1)} />
              <path d={p.d} fill={p.fill} transform={`translate(${-p.sh * lightSign} ${-p.sh * 0.75})`} />
            </g>
            {line(p, i, iw)}
          </g>
        );
      })}
    </g>
  );
};
