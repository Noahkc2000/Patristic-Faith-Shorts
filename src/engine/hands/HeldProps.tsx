/* Simple, honest props for hands to hold (Ultra T10, 2026-12-19) + the helper that lets TWO hands hold ONE object.

   Every prop here is drawn around the point the hand really holds (the middle of the grip, the pinch, the palm), in the
   figure's own upright frame - the same frame <Person hold={{l, r}}> draws in. Sizes are rig units (400 = 1 m).            */
import React from 'react';

type Pt = [number, number];
const INK = '#1B1611';
const WOOD = '#8A5A2B', WOOD_D = '#6B4320', IRON = '#8C9299', CLAY = '#B8683A', CLAY_D = '#94502A', PARCH = '#EBDDB8';

/** ONE object in BOTH hands. Draw the object once in the FIGURE's coordinates; each hand gets the half on its own side of the
 *  line midway between the hands, so each half is layered with its own hand (in front of the palm, behind the fingers).
 *  Without this the second copy of the object would be painted over the first hand's fingers. */
export const bothHands = (hands: {l: Pt; r: Pt}, obj: React.ReactNode, id: string): {l: React.ReactNode; r: React.ReactNode} => {
  const m: Pt = [(hands.l[0] + hands.r[0]) / 2, (hands.l[1] + hands.r[1]) / 2];
  const dx = hands.r[0] - hands.l[0], dy = hands.r[1] - hands.l[1], dl = Math.hypot(dx, dy) || 1;
  const n: Pt = [dx / dl, dy / dl], p: Pt = [-n[1], n[0]], B = 3000;
  const half = (sgn: number): string => {
    const q = (a: number, b: number) => `${m[0] + n[0] * a + p[0] * b},${m[1] + n[1] * a + p[1] * b}`;
    return [q(0, -B), q(sgn * B, -B), q(sgn * B, B), q(0, B)].join(' ');
  };
  const part = (k: 'l' | 'r') => {
    const H = hands[k], cid = `${id}-bh${k}`;
    return (
      <g transform={`translate(${-H[0]} ${-H[1]})`}>
        <clipPath id={cid}><polygon points={half(k === 'l' ? -1 : 1)} /></clipPath>
        <g clipPath={`url(#${cid})`}>{obj}</g>
      </g>
    );
  };
  return {l: part('l'), r: part('r')};
};

/** a straight shaft along `angle` (0 level, 90 upright) from `a` to `b` units either side of the origin; `tip` is drawn at `b` */
export const Shaft: React.FC<{angle: number; d?: number; a?: number; b?: number; fill?: string; tip?: React.ReactNode; butt?: React.ReactNode}> = ({angle, d = 14, a = -250, b = 250, fill = WOOD, tip, butt}) => (
  <g transform={`rotate(${angle})`}>
    <rect x={a} y={-d / 2} width={b - a} height={d} rx={d * 0.32} fill={fill} stroke={INK} strokeWidth={3.4} />
    <path d={`M ${a + 12} ${-d * 0.16} L ${b - 12} ${-d * 0.16}`} stroke="#00000030" strokeWidth={1.4} />
    {tip && <g transform={`translate(${b} 0)`}>{tip}</g>}
    {butt && <g transform={`translate(${a} 0)`}>{butt}</g>}
  </g>
);
/** leaf-shaped iron spear head, socketed on the shaft end (points along +x) */
export const SpearHead: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -10 -8 L 8 -6 L 8 6 L -10 8 Z" fill="#6E747A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 6 0 Q 22 -19 78 0 Q 22 19 6 0 Z" fill={IRON} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <path d="M 10 0 L 70 0" stroke="#5A6068" strokeWidth={2} />
  </g>
);
/** a short straight sword: the hand is on the hilt (origin), the blade runs along +x, the pommel along -x */
export const Sword: React.FC<{angle: number; len?: number}> = ({angle, len = 150}) => (
  <g transform={`rotate(${angle})`}>
    <path d={`M 22 -9 L ${len} -7 L ${len + 22} 0 L ${len} 7 L 22 9 Z`} fill="#C9CED3" stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <path d={`M 26 0 L ${len + 8} 0`} stroke="#8A9096" strokeWidth={2} />
    <rect x={-24} y={-6} width={46} height={12} rx={4} fill={WOOD_D} stroke={INK} strokeWidth={3.2} />
    <rect x={18} y={-21} width={9} height={42} rx={3.5} fill="#B08D3C" stroke={INK} strokeWidth={3.2} />
    <circle cx={-29} cy={0} r={9} fill="#B08D3C" stroke={INK} strokeWidth={3.2} />
  </g>
);
/** flame for a torch tip (points along +x) */
export const TorchHead: React.FC<{t?: number}> = ({t = 0}) => {
  const w = Math.sin(t * 9) * 3;
  return (
    <g>
      <rect x={-34} y={-12} width={40} height={24} rx={6} fill="#4A3A2A" stroke={INK} strokeWidth={3.2} />
      <path d={`M 0 -13 Q 30 ${-24 + w} 66 ${w} Q 30 ${22 + w} 0 13 Z`} fill="#F2A33A" stroke="#C2571C" strokeWidth={3} strokeLinejoin="round" />
      <path d={`M 4 -6 Q 22 ${-10 + w} 40 ${w * 0.6} Q 22 ${9 + w} 4 6 Z`} fill="#FFE08A" />
    </g>
  );
};
/** wooden bucket hanging from its rope bail: the hand holds the top of the bail (origin) */
export const Bucket: React.FC = () => (
  <g>
    <path d="M -34 6 Q 0 -30 34 6" fill="none" stroke="#5A4630" strokeWidth={5} />
    <path d="M -34 6 L -40 40 M 34 6 L 40 40" stroke="#5A4630" strokeWidth={4} />
    <path d="M -40 40 L 40 40 L 32 112 L -32 112 Z" fill="#9A6A3A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -38 58 L 38 58 M -35 90 L 35 90" stroke="#6E4A28" strokeWidth={5} />
  </g>
);
/** a small clay lamp hanging from a ring on three cords; the fingers hook the ring (origin). Flame at the NOZZLE. */
export const HangingLampProp: React.FC<{t?: number}> = ({t = 0}) => {
  const f = 1 + Math.sin(t * 11) * 0.08;
  return (
    <g>
      <circle cx={0} cy={2} r={9} fill="none" stroke="#7A6A4A" strokeWidth={4} />
      <path d="M -4 10 L -30 62 M 0 11 L 6 60 M 4 10 L 34 60" stroke="#6A5A3E" strokeWidth={2.6} />
      <path d="M -36 62 Q -38 84 -8 88 L 22 88 Q 50 86 58 68 L 62 62 L 36 62 Z" fill={CLAY} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
      <ellipse cx={2} cy={63} rx={32} ry={6} fill={CLAY_D} stroke={INK} strokeWidth={2.6} />
      <g transform={`translate(60 60) scale(${f})`}>
        <path d="M 0 0 Q -8 -12 0 -26 Q 8 -12 0 0 Z" fill="#F7B23B" stroke="#C2571C" strokeWidth={2} />
        <path d="M 0 -2 Q -3 -9 0 -15 Q 3 -9 0 -2 Z" fill="#FFE9A0" />
      </g>
    </g>
  );
};
export const Coin: React.FC = () => (
  <g>
    <circle r={9} fill="#C9A227" stroke={INK} strokeWidth={2.6} />
    <circle r={5.4} fill="none" stroke="#8A6B12" strokeWidth={1.4} />
  </g>
);
/** an iron key held by its ring (origin); the shank runs along `angle` */
export const Key: React.FC<{angle?: number}> = ({angle = -38}) => (
  <g transform={`rotate(${angle})`}>
    <path d="M 8 0 L 64 0" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M 8 0 L 64 0" stroke={IRON} strokeWidth={4.4} strokeLinecap="round" />
    <path d="M 46 2 L 46 17 L 53 17 L 53 9 L 59 9 L 59 17 L 65 17 L 65 2 Z" fill={IRON} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    <circle r={10} fill="none" stroke={INK} strokeWidth={9} />
    <circle r={10} fill="none" stroke={IRON} strokeWidth={4.4} />
  </g>
);
export const Stone: React.FC<{d?: number}> = ({d = 26}) => (
  <g>
    <path d={`M ${-d * 0.5} ${d * 0.04} Q ${-d * 0.46} ${-d * 0.46} ${d * 0.04} ${-d * 0.5} Q ${d * 0.52} ${-d * 0.42} ${d * 0.5} ${d * 0.06} Q ${d * 0.42} ${d * 0.5} ${-d * 0.06} ${d * 0.48} Q ${-d * 0.46} ${d * 0.44} ${-d * 0.5} ${d * 0.04} Z`}
      fill="#9A968C" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d={`M ${-d * 0.22} ${-d * 0.2} Q ${-d * 0.02} ${-d * 0.32} ${d * 0.16} ${-d * 0.24}`} fill="none" stroke="#C8C4BA" strokeWidth={2.2} strokeLinecap="round" />
  </g>
);
/** a clay cup: the hand wraps its side (origin = the middle of the cup) */
export const Cup: React.FC<{d?: number}> = ({d = 28}) => (
  <g>
    <path d={`M ${-d * 0.56} ${-d * 0.9} L ${d * 0.56} ${-d * 0.9} L ${d * 0.42} ${d * 0.86} Q 0 ${d * 1.02} ${-d * 0.42} ${d * 0.86} Z`} fill={CLAY} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
    <ellipse cx={0} cy={-d * 0.9} rx={d * 0.56} ry={d * 0.13} fill="#5E2A1E" stroke={INK} strokeWidth={2.8} />
  </g>
);
/** a shallow bowl standing on the palm (origin = the middle of the palm, under the bowl's foot) */
export const Bowl: React.FC<{w?: number}> = ({w = 96}) => (
  <g>
    <path d={`M ${-w / 2} ${-w * 0.42} Q ${-w * 0.42} ${-w * 0.05} ${-w * 0.14} ${-6} L ${w * 0.14} ${-6} Q ${w * 0.42} ${-w * 0.05} ${w / 2} ${-w * 0.42} Z`} fill={CLAY} stroke={INK} strokeWidth={3.6} strokeLinejoin="round" />
    <ellipse cx={0} cy={-w * 0.42} rx={w / 2} ry={w * 0.09} fill="#E9D9A8" stroke={INK} strokeWidth={3} />
    <path d={`M ${-w * 0.3} ${-w * 0.42} Q 0 ${-w * 0.36} ${w * 0.3} ${-w * 0.42}`} fill="none" stroke="#C9B37A" strokeWidth={2} />
  </g>
);
/** a bound book (codex) standing on the palm, leaning back to the chest (origin = the palm under its lower edge) */
export const BookOnPalm: React.FC<{w?: number; h?: number; lean?: number}> = ({w = 78, h = 104, lean = -6}) => (
  <g transform={`rotate(${lean})`}>
    <rect x={-w / 2 + 7} y={-h - 2} width={w} height={h} rx={3} fill="#E9DFC8" stroke={INK} strokeWidth={3} />
    <rect x={-w / 2} y={-h - 6} width={w} height={h} rx={4} fill="#7A1F1F" stroke={INK} strokeWidth={3.6} />
    <rect x={-w / 2 + 9} y={-h + 4} width={w - 18} height={h - 20} rx={3} fill="none" stroke="#C9A227" strokeWidth={2.6} />
    <path d={`M 0 ${-h * 0.74} L 0 ${-h * 0.3} M ${-w * 0.16} ${-h * 0.6} L ${w * 0.16} ${-h * 0.6}`} stroke="#C9A227" strokeWidth={4} strokeLinecap="round" />
  </g>
);
/** a cloth hanging from the pinch (origin = where the fingers hold its edge) */
export const ClothHung: React.FC<{t?: number; col?: string}> = ({t = 0, col = '#C8B28A'}) => {
  const s = Math.sin(t * 1.6) * 3;
  return (
    <g>
      <path d={`M -10 -6 Q 6 -10 16 -2 L ${34 + s} 60 Q ${40 + s} 104 ${22 + s} 148 L ${-30 + s} 146 Q ${-38 + s} 96 ${-26 + s * 0.5} 52 Z`} fill={col} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <path d={`M 2 4 Q ${6 + s} 70 ${-2 + s} 140 M 12 8 Q ${24 + s} 70 ${14 + s} 142 M -6 10 Q ${-18 + s} 76 ${-16 + s} 140`} fill="none" stroke="#00000026" strokeWidth={2.4} />
      <path d={`M ${-30 + s} 132 L ${22 + s} 134`} stroke="#7A4A2A" strokeWidth={4} />
    </g>
  );
};
/** a big water jar, in FIGURE coordinates (`c` = its middle, `d` = the widest diameter) */
export const Jar: React.FC<{c: Pt; d: number}> = ({c, d}) => {
  const r = d / 2, h = d * 0.66;
  return (
    <g transform={`translate(${c[0]} ${c[1]})`}>
      <path d={`M ${-r * 0.42} ${-h - 18} L ${r * 0.42} ${-h - 18} L ${r * 0.34} ${-h + 4} Q ${r * 1.02} ${-h * 0.62} ${r} 0 Q ${r * 0.94} ${h * 0.74} ${r * 0.3} ${h} L ${-r * 0.3} ${h} Q ${-r * 0.94} ${h * 0.74} ${-r} 0 Q ${-r * 1.02} ${-h * 0.62} ${-r * 0.34} ${-h + 4} Z`}
        fill={CLAY} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <ellipse cx={0} cy={-h - 18} rx={r * 0.46} ry={6} fill="#5E2A1E" stroke={INK} strokeWidth={3} />
      <path d={`M ${-r * 0.82} ${-h * 0.36} Q 0 ${-h * 0.2} ${r * 0.82} ${-h * 0.36} M ${-r * 0.9} ${-h * 0.2} Q 0 ${-h * 0.04} ${r * 0.9} ${-h * 0.2}`} fill="none" stroke={CLAY_D} strokeWidth={2.6} />
      <path d={`M ${-r * 0.62} ${-h * 0.56} Q ${-r * 0.76} ${-h * 0.1} ${-r * 0.56} ${h * 0.4}`} fill="none" stroke="#D99468" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};
/** an OPEN scroll in FIGURE coordinates: two rollers `w` apart with the sheet between them */
export const OpenScroll: React.FC<{c: Pt; w: number; d?: number; h?: number}> = ({c, w, d = 11, h = 132}) => (
  <g transform={`translate(${c[0]} ${c[1]})`}>
    <rect x={-w / 2} y={-h * 0.44} width={w} height={h * 0.8} fill={PARCH} stroke={INK} strokeWidth={3} />
    {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-w / 2 + 14} ${-h * 0.36 + i * h * 0.1} L ${w / 2 - 14 - ((i * 37) % 23)} ${-h * 0.36 + i * h * 0.1}`} stroke="#5A4630" strokeWidth={2.2} opacity={0.75} />)}
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${(s * w) / 2} 0)`}>
        <rect x={-d * 0.85} y={-h * 0.46} width={d * 1.7} height={h * 0.84} rx={d * 0.6} fill="#DDCB9C" stroke={INK} strokeWidth={3} />
        <rect x={-d / 2} y={-h / 2 - 8} width={d} height={h + 16} rx={d * 0.4} fill={WOOD_D} stroke={INK} strokeWidth={3} />
      </g>
    ))}
  </g>
);
/** a rope in FIGURE coordinates through `through` along `angle`, from a to b, with a twist pattern */
export const Rope: React.FC<{through: Pt; angle: number; a: number; b: number; d?: number; sag?: number}> = ({through, angle, a, b, d = 9, sag = 0}) => (
  <g transform={`translate(${through[0]} ${through[1]}) rotate(${angle})`}>
    <path d={`M ${a} ${sag} Q ${a * 0.5} ${sag * 0.2} 0 0 L ${b} 0`} fill="none" stroke={INK} strokeWidth={d + 5} strokeLinecap="round" />
    <path d={`M ${a} ${sag} Q ${a * 0.5} ${sag * 0.2} 0 0 L ${b} 0`} fill="none" stroke="#B89A62" strokeWidth={d} strokeLinecap="round" />
    <path d={`M ${a} ${sag} Q ${a * 0.5} ${sag * 0.2} 0 0 L ${b} 0`} fill="none" stroke="#7E6638" strokeWidth={d * 0.5} strokeDasharray="3 9" />
  </g>
);
/** a swaddled baby in FIGURE coordinates: head at `head`, feet at `feet` */
export const Swaddled: React.FC<{head: Pt; feet: Pt; skin?: string}> = ({head, feet, skin = '#E0B48E'}) => {
  const dx = feet[0] - head[0], dy = feet[1] - head[1], len = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  const flip = dx < 0 ? -1 : 1;
  return (
    <g transform={`translate(${head[0]} ${head[1]}) rotate(${ang}) scale(1 ${flip})`}>
      <path d={`M -4 -30 Q ${len * 0.5} -44 ${len} -18 Q ${len + 16} 0 ${len} 18 Q ${len * 0.5} 40 -4 30 Q -30 0 -4 -30 Z`} fill="#F1EAD8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[0.3, 0.5, 0.7, 0.88].map((k) => <path key={k} d={`M ${len * k} ${-36 + k * 14} Q ${len * k + 9} 0 ${len * k - 3} ${34 - k * 12}`} fill="none" stroke="#C9BFA6" strokeWidth={3} />)}
      <circle cx={2} cy={0} r={25} fill={skin} stroke={INK} strokeWidth={3.6} />
      <path d="M -22 -12 Q 0 -34 24 -10 Q 8 -18 -22 -12 Z" fill="#F1EAD8" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <g transform={`scale(1 ${flip}) rotate(${-ang * flip})`}>
        <path d="M -9 -2 Q -5 2 -1 -2 M 5 -2 Q 9 2 13 -2" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        <path d="M -1 9 Q 2 11 5 9" fill="none" stroke="#8A4A3A" strokeWidth={2.2} strokeLinecap="round" />
      </g>
    </g>
  );
};
/** half a round flat loaf held in a hand (origin = the middle of the grip); `side` −1 = the left half, 1 = the right half */
export const BreadHalf: React.FC<{side: 1 | -1; d?: number}> = ({side, d = 34}) => (
  <g transform={`scale(${side} 1)`}>
    <path d={`M ${-d * 0.46} ${-d * 0.5} Q ${d * 0.5} ${-d * 0.62} ${d * 0.52} 0 Q ${d * 0.5} ${d * 0.62} ${-d * 0.46} ${d * 0.5} L ${-d * 0.34} ${d * 0.22} L ${-d * 0.5} ${d * 0.02} L ${-d * 0.32} ${-d * 0.24} Z`}
      fill="#C99A52" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
    <path d={`M ${-d * 0.4} ${-d * 0.36} L ${-d * 0.3} ${d * 0.18} L ${-d * 0.42} ${d * 0.38}`} fill="none" stroke="#F0DCA8" strokeWidth={4} strokeLinejoin="round" />
  </g>
);
