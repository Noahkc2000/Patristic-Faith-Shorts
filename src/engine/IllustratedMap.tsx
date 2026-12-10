/* Illustrated-map kit (skill: .claude/skills/illustrated-maps/) — pieces for "real map" inserts that keep the eye busy
   without lying: a parchment sheet with stains and a double-rule border, true coastlines from lon/lat, hachured hills,
   desert stipple, rivers that taper, city icons (walled city, village, town dot), palms, pyramids, a period ship, a
   compass rose, a title cartouche, and a route that draws on with a traveller icon riding its head and footprints behind.
   All deterministic (seeded with remotion `random`), all SVG, all opt-in. Model: Joseph S9 (src/joseph/JosephInserts.tsx). */
import React from 'react';
import {random} from 'remotion';

const INK = '#2A1E14';
export type Pt = [number, number];

/** equirectangular projection with the cos(lat) correction, so shapes keep their real proportions */
export const projector = (o: {lon0: number; lat0: number; x0: number; y0: number; pxPerDeg: number}) => {
  const k = Math.cos((o.lat0 * Math.PI) / 180);
  return (lon: number, lat: number): Pt => [o.x0 + (lon - o.lon0) * o.pxPerDeg, o.y0 + (o.lat0 - lat) * (o.pxPerDeg / k)];
};

/** a smooth path through points (quadratic midpoints) — coastlines and rivers never look like polylines */
export const smoothD = (pts: Pt[], close = false): string => {
  if (pts.length < 2) return '';
  const p = close ? [...pts, pts[0], pts[1]] : pts;
  let d = `M ${p[0][0]} ${p[0][1]}`;
  if (!close) d += ` L ${(p[0][0] + p[1][0]) / 2} ${(p[0][1] + p[1][1]) / 2}`;
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2;
    d += ` Q ${p[i][0]} ${p[i][1]} ${mx} ${my}`;
  }
  if (!close) d += ` L ${p[p.length - 1][0]} ${p[p.length - 1][1]}`;
  return close ? d + ' Z' : d;
};

/** a polyline measured for drawing-on: point and heading at a fraction 0..1 of its length */
export const measure = (pts: Pt[]) => {
  const seg: number[] = [0];
  for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = seg[seg.length - 1];
  const at = (f: number): {p: Pt; ang: number; upto: Pt[]} => {
    const L = Math.max(0, Math.min(1, f)) * total;
    let i = 1;
    while (i < pts.length - 1 && seg[i] < L) i++;
    const a = pts[i - 1], b = pts[i], u = (L - seg[i - 1]) / Math.max(1e-6, seg[i] - seg[i - 1]);
    const p: Pt = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    return {p, ang: Math.atan2(b[1] - a[1], b[0] - a[0]), upto: [...pts.slice(0, i), p]};
  };
  return {total, at};
};

/** the parchment sheet: base, warm stains, darker aged edge, double-rule border with corner knots */
export const Parchment: React.FC<{x: number; y: number; w: number; h: number; seed?: string}> = ({x, y, w, h, seed = 'map'}) => {
  const id = `parch-${seed}`;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-edge`} cx="50%" cy="48%" r="70%">
          <stop offset="62%" stopColor="#000" stopOpacity={0} />
          <stop offset="100%" stopColor="#5A3A18" stopOpacity={0.38} />
        </radialGradient>
        <filter id={`${id}-soft`}><feGaussianBlur stdDeviation={14} /></filter>
      </defs>
      <rect x={x + 10} y={y + 14} width={w} height={h} rx={8} fill="#000" opacity={0.45} filter={`url(#${id}-soft)`} />
      <rect x={x} y={y} width={w} height={h} rx={8} fill="#EEDDB6" />
      {Array.from({length: 9}).map((_, i) => (
        <ellipse key={i} cx={x + random(`${seed}sx${i}`) * w} cy={y + random(`${seed}sy${i}`) * h} rx={40 + random(`${seed}sr${i}`) * 120}
          ry={30 + random(`${seed}sq${i}`) * 90} fill="#C9A66A" opacity={0.08 + random(`${seed}so${i}`) * 0.08} filter={`url(#${id}-soft)`} />
      ))}
      <rect x={x} y={y} width={w} height={h} rx={8} fill={`url(#${id}-edge)`} />
      <rect x={x} y={y} width={w} height={h} rx={8} fill="none" stroke={INK} strokeWidth={6} />
      <rect x={x + 16} y={y + 16} width={w - 32} height={h - 32} fill="none" stroke={INK} strokeWidth={3} />
      <rect x={x + 24} y={y + 24} width={w - 48} height={h - 48} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.6} />
      {[[x + 20, y + 20], [x + w - 20, y + 20], [x + 20, y + h - 20], [x + w - 20, y + h - 20]].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) rotate(45)`}><rect x={-7} y={-7} width={14} height={14} fill="#9E2B22" stroke={INK} strokeWidth={2.5} /></g>
      ))}
    </g>
  );
};

/** sea: fill + an inner shore band + wave ticks that drift slowly */
export const SeaWaves: React.FC<{t: number; area: [number, number, number, number]; n?: number; seed?: string; clip?: string}> = ({t, area, n = 14, seed = 'w', clip}) => {
  const [x0, y0, x1, y1] = area;
  return (
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      {Array.from({length: n}).map((_, i) => {
        const x = x0 + random(`${seed}x${i}`) * (x1 - x0) + Math.sin(t * 0.9 + i) * 6, y = y0 + random(`${seed}y${i}`) * (y1 - y0);
        return <path key={i} d={`M ${x} ${y} q 10 -7 20 0 q 10 7 20 0`} stroke="#4E7F96" strokeWidth={3} fill="none" opacity={0.7} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** map-style hill: a rounded hump, lit on the left, hachured on the right (never a pyramid) */
export const Hill: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = '#A0804E'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -24 0 C -18 -10 -10 -20 0 -21 C 10 -20 18 -10 24 0" fill="#E2CDA0" stroke={color} strokeWidth={3} strokeLinecap="round" />
    {[4, 9, 14, 19].map((dx, i) => <path key={i} d={`M ${dx} ${-17 + i * 4.2} l ${2 + i * 0.5} ${5 + i}`} stroke={color} strokeWidth={2} strokeLinecap="round" />)}
  </g>
);
/** taller peak for real mountain ranges (Sinai): a broken ridge with a shaded flank */
export const Peak: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -30 0 L -16 -22 L -10 -18 L 0 -36 L 8 -26 L 14 -30 L 30 0 Z" fill="#D8B888" stroke="#7A5A34" strokeWidth={3} strokeLinejoin="round" />
    <path d="M 0 -36 L 8 -26 L 14 -30 L 30 0 L 4 0 L 6 -18 Z" fill="#B48E5E" opacity={0.85} />
  </g>
);
export const Stipple: React.FC<{area: [number, number, number, number]; n: number; seed: string; color?: string; clip?: string}> = ({area, n, seed, color = '#B8945C', clip}) => (
  <g clipPath={clip ? `url(#${clip})` : undefined}>
    {Array.from({length: n}).map((_, i) => <circle key={i} cx={area[0] + random(`${seed}a${i}`) * (area[2] - area[0])} cy={area[1] + random(`${seed}b${i}`) * (area[3] - area[1])}
      r={1.6 + random(`${seed}c${i}`) * 1.4} fill={color} opacity={0.75} />)}
  </g>
);
export const Palm: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 0 C 1 -8 -1 -14 1 -22" stroke="#6E4E2C" strokeWidth={3} fill="none" strokeLinecap="round" />
    {[-150, -115, -65, -30, -90].map((a, i) => {
      const r = (a * Math.PI) / 180;
      return <path key={i} d={`M 1 -22 q ${Math.cos(r) * 6} ${Math.sin(r) * 6 - 2} ${Math.cos(r) * 12} ${Math.sin(r) * 12 + 4}`} stroke="#4E7A3A" strokeWidth={3.2} fill="none" strokeLinecap="round" />;
    })}
  </g>
);
export const Pyramid: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -20 0 L 0 -24 L 20 0 Z" fill="#E6CB92" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M 0 -24 L 20 0 L 4 0 Z" fill="#C2A064" />
  </g>
);
/** walled hill-city (Jerusalem): wall ring with towers + the Temple's white-and-gold block */
export const WalledCity: React.FC<{x: number; y: number; s?: number; temple?: boolean}> = ({x, y, s = 1, temple = true}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -22 4 L -22 -10 L 22 -10 L 22 4 Z" fill="#D9C49A" stroke={INK} strokeWidth={2.6} />
    {[-22, -8, 8, 22].map((tx, i) => <rect key={i} x={tx - 4} y={-16} width={8} height={20} fill="#CDB484" stroke={INK} strokeWidth={2.2} />)}
    {temple && <><rect x={-6} y={-26} width={12} height={14} fill="#F4EEDC" stroke={INK} strokeWidth={2.2} /><rect x={-6} y={-28} width={12} height={3} fill="#D9A53A" stroke={INK} strokeWidth={1.4} /></>}
  </g>
);
/** village: two or three flat-roofed houses */
export const Village: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-12, 0, 12, 10], [2, -3, 13, 13], [-4, 6, 10, 8]].map(([hx, hy, w, h], i) => (
      <rect key={i} x={hx} y={hy - h} width={w} height={h} fill="#E2CFA6" stroke={INK} strokeWidth={2.2} />
    ))}
  </g>
);
/** a Roman merchant ship, side-on, bobbing */
export const MapShip: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2.2) * 2}) rotate(${Math.sin(t * 1.7) * 3}) scale(${s})`}>
    <path d="M -26 0 Q 0 12 26 0 L 22 -6 L -24 -6 Z" fill="#7A5634" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    <path d="M 22 -6 Q 30 -12 27 -18" stroke={INK} strokeWidth={2.4} fill="none" />
    <path d="M 0 -6 L 0 -40" stroke={INK} strokeWidth={2.6} />
    <path d="M -15 -36 Q 0 -30 15 -36 L 14 -12 Q 0 -8 -14 -12 Z" fill="#F2E6C8" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    <path d="M -24 6 q 6 -3 12 0 M 12 6 q 6 -3 12 0" stroke="#4E7F96" strokeWidth={2.4} fill="none" />
  </g>
);
export const Compass: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={46} fill="none" stroke={INK} strokeWidth={2.4} />
    <circle r={38} fill="none" stroke={INK} strokeWidth={1.2} opacity={0.6} />
    {[0, 90, 180, 270].map((a) => <path key={a} d="M 0 -50 L 9 0 L 0 8 L -9 0 Z" transform={`rotate(${a})`} fill={a === 0 ? '#9E2B22' : '#E8D6AC'} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />)}
    {[45, 135, 225, 315].map((a) => <path key={a} d="M 0 -30 L 5 0 L -5 0 Z" transform={`rotate(${a})`} fill="#CDB484" stroke={INK} strokeWidth={1.6} />)}
    <text y={-58} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={900} fontSize={26} fill={INK}>N</text>
  </g>
);
/** a title cartouche (scroll banner) */
export const Cartouche: React.FC<{x: number; y: number; w: number; text: string; size?: number}> = ({x, y, w, text, size = 34}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M ${-w / 2 - 26} -16 l 26 -12 l 0 52 l -26 12 l 10 -26 Z`} fill="#C9A66A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M ${w / 2 + 26} -16 l -26 -12 l 0 52 l 26 12 l -10 -26 Z`} fill="#C9A66A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <rect x={-w / 2} y={-28} width={w} height={52} fill="#F2E4C0" stroke={INK} strokeWidth={3.5} />
    <text y={size * 0.34} textAnchor="middle" fontFamily="Cinzel, serif" fontWeight={900} fontSize={size} fill={INK} letterSpacing={2}>{text}</text>
  </g>
);
/** a place label with a parchment halo so it reads over hatching */
export const MapLabel: React.FC<{x: number; y: number; text: string; size?: number; anchor?: 'start' | 'middle' | 'end'; region?: boolean; color?: string; rotate?: number; opacity?: number}> =
  ({x, y, text, size = 30, anchor = 'middle', region = false, color = INK, rotate = 0, opacity = 1}) => (
    <text x={x} y={y} textAnchor={anchor} transform={rotate ? `rotate(${rotate} ${x} ${y})` : undefined} opacity={opacity}
      fontFamily={region ? 'Cinzel, serif' : 'Montserrat, sans-serif'} fontWeight={900} fontSize={size} letterSpacing={region ? size * 0.28 : 0.5}
      fill={region ? '#6A4A28' : color} stroke="#EEDDB6" strokeWidth={region ? 6 : 9} paintOrder="stroke" strokeLinejoin="round">{text}</text>
  );
/** a small donkey with two riders/walkers as a route marker (side view, facing +x; flip with sx=-1) */
export const TravellerIcon: React.FC<{x: number; y: number; ang: number; t: number; s?: number}> = ({x, y, ang, t, s = 1}) => {
  const left = Math.cos(ang) < 0, bob = Math.abs(Math.sin(t * 9)) * 1.6;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${(left ? -1 : 1) * s} ${s})`}>
      <ellipse cx={0} cy={4} rx={26} ry={6} fill="#000" opacity={0.18} />
      <circle r={38} cx={8} fill="#F6EBD0" stroke="#9E2B22" strokeWidth={4} cy={-12} />
      {/* donkey */}
      <path d="M -14 -6 L -14 2 M -8 -6 L -8 2 M 6 -6 L 6 2 M 12 -6 L 12 2" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
      <path d="M -17 -6 C -18 -16 12 -17 14 -8 C 15 -5 -16 -3 -17 -6 Z" fill="#8C8478" stroke={INK} strokeWidth={2.4} />
      <path d="M 12 -12 L 20 -24 L 25 -21 L 18 -9 Z" fill="#8C8478" stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M 20 -24 L 19 -31 M 22 -24 L 24 -30" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
      {/* Mary (blue) riding, Joseph (brown) walking ahead with the lead */}
      <path d="M -4 -16 C -9 -16 -9 -30 -3 -32 C 3 -30 3 -18 -2 -16 Z" fill="#1F3A5F" stroke={INK} strokeWidth={2} />
      <circle cx={-3} cy={-34} r={4} fill="#C99A70" stroke={INK} strokeWidth={1.6} />
      <path d="M 28 2 L 28 -22" stroke="#6E4E2C" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M 30 0 C 28 -14 31 -22 34 -22 C 38 -22 39 -12 37 0 Z" fill="#7A5634" stroke={INK} strokeWidth={2} />
      <circle cx={34} cy={-26} r={4} fill="#C99A70" stroke={INK} strokeWidth={1.6} />
    </g>
  );
};
