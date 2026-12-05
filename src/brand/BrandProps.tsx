import React from 'react';
import {uidOf} from '../props/Nature';

/* Brand pieces shared by the channel banner and the profile picture (owner 2026-12-05, name "Lampstand"):
   a detailed clay oil lamp (side view, nozzle to the right), its flame with a soft bloom, and a Roman bronze lampstand.
   All drawn around their own origin so they can be placed and scaled anywhere. */

const INK = '#1B1208';

/** A lamp flame: layered teardrop (orange → gold → cream core, blue base) with a soft bloom. Base at (x, y). */
export const HeroFlame: React.FC<{x: number; y: number; s?: number; t: number; bloom?: number}> = ({x, y, s = 1, t, bloom = 1}) => {
  const id = uidOf();
  const f = 1 + 0.06 * Math.sin(t * 11) + 0.04 * Math.sin(t * 23 + 1);
  const sw = Math.sin(t * 6) * 3;
  const H = 100 * f;
  const tear = `M 0 8 C 26 8 25 ${-H * 0.32} ${sw} ${-H} C -25 ${-H * 0.32} -26 8 0 8 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}b`}><stop offset="0" stopColor="#FFE6A8" stopOpacity={0.75} /><stop offset="0.22" stopColor="#FFC066" stopOpacity={0.32} /><stop offset="0.6" stopColor="#FF9A40" stopOpacity={0.08} /><stop offset="1" stopColor="#FF9A40" stopOpacity={0} /></radialGradient>
        <filter id={`${id}f`} x="-80%" y="-40%" width="260%" height="180%"><feGaussianBlur stdDeviation={2.6} /></filter>
        <filter id={`${id}g`} x="-80%" y="-40%" width="260%" height="180%"><feGaussianBlur stdDeviation={9} /></filter>
      </defs>
      {bloom > 0 && <circle cx={0} cy={-H * 0.42} r={300 * bloom} fill={`url(#${id}b)`} style={{mixBlendMode: 'screen'}} />}
      <path d={tear} fill="#FF9A30" opacity={0.7} filter={`url(#${id}g)`} transform="scale(1.35)" />
      <path d={tear} fill="#FF8A1E" filter={`url(#${id}f)`} />
      <path d={tear} fill="#FFC24A" transform="translate(0 2) scale(0.78)" />
      <path d={tear} fill="#FFEFC2" transform="translate(0 4) scale(0.52)" />
      <ellipse cx={sw * 0.2} cy={-H * 0.16} rx={5} ry={12} fill="#FFFFFF" opacity={0.9} />
      <ellipse cx={0} cy={3} rx={7} ry={4.5} fill="#4A7AD0" opacity={0.32} />
    </g>
  );
};

/** A Roman/Byzantine clay oil lamp, side view, nozzle to the right; base of the foot at (0,0). Lit by its own flame. */
export const HeroLamp: React.FC<{x: number; y: number; s?: number; t: number; bloom?: number; flame?: boolean; flameScale?: number}> = ({x, y, s = 1, t, bloom = 1, flame = true, flameScale = 1}) => {
  const id = uidOf();
  const body = 'M -86 -26 C -92 -52 -50 -64 0 -62 C 36 -61 56 -54 70 -46 L 104 -42 C 120 -41 122 -22 106 -20 L 72 -18 C 56 -8 30 -4 0 -4 C -46 -4 -82 -8 -86 -26 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8A06A" /><stop offset="0.38" stopColor="#B8653A" /><stop offset="1" stopColor="#5E2E16" /></linearGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.35} /><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#FFD8A0" stopOpacity={0.25} /></linearGradient>
        <clipPath id={`${id}k`}><path d={body} /></clipPath>
        <filter id={`${id}s`}><feGaussianBlur stdDeviation={3} /></filter>
      </defs>
      {/* contact shadow */}
      <ellipse cx={4} cy={2} rx={84} ry={8} fill="#000" opacity={0.45} filter={`url(#${id}s)`} />
      {/* ring handle at the back */}
      <path d="M -82 -40 C -124 -58 -130 -10 -86 -16" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
      <path d="M -82 -40 C -124 -58 -130 -10 -86 -16" fill="none" stroke="#9A5430" strokeWidth={8} strokeLinecap="round" />
      <path d="M -88 -46 C -112 -54 -120 -36 -116 -28" fill="none" stroke="#E8A878" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
      {/* foot ring */}
      <path d="M -36 -6 L 36 -6 L 32 0 L -32 0 Z" fill="#6A3418" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* body */}
      <path d={body} fill={`url(#${id}c)`} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <g clipPath={`url(#${id}k)`}>
        <rect x={-130} y={-80} width={260} height={90} fill={`url(#${id}h)`} />
        {/* moulded rings around the discus, and the shoulder ridge */}
        <path d="M -62 -50 Q 0 -60 54 -48" fill="none" stroke="#6A3418" strokeWidth={3} opacity={0.8} />
        <path d="M -70 -42 Q 0 -54 62 -40" fill="none" stroke="#F0B888" strokeWidth={2.5} opacity={0.6} />
        <path d="M -80 -24 Q 0 -30 70 -22" fill="none" stroke="#4A2010" strokeWidth={3} opacity={0.5} />
        {/* soft highlight where its own flame lights the shoulder */}
        <ellipse cx={58} cy={-50} rx={34} ry={10} fill="#FFE0B0" opacity={0.45} filter={`url(#${id}s)`} />
        <path d="M -60 -60 C -20 -64 30 -62 68 -50" fill="none" stroke="#FFD8A8" strokeWidth={4} opacity={0.55} />
      </g>
      {/* filling hole and wick hole */}
      <ellipse cx={-8} cy={-61} rx={14} ry={4.5} fill="#3A1A0A" stroke={INK} strokeWidth={3} />
      <ellipse cx={108} cy={-41} rx={9} ry={3.5} fill="#2A1206" />
      {flame && <HeroFlame x={108} y={-42} s={0.62 * flameScale} t={t} bloom={bloom} />}
    </g>
  );
};

/** A Roman bronze lampstand: three lion-paw feet, a fluted shaft with knops, a drip pan. Feet at (0,0), pan at y = −h. */
export const BronzeStand: React.FC<{x: number; y: number; h: number; s?: number; dim?: number}> = ({x, y, h, s = 1, dim = 0}) => {
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3A2410" /><stop offset="0.3" stopColor="#C8924C" /><stop offset="0.45" stopColor="#F2CF8E" /><stop offset="0.62" stopColor="#9A6630" /><stop offset="1" stopColor="#2E1C0C" /></linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></linearGradient>
        <filter id={`${id}s`}><feGaussianBlur stdDeviation={4} /></filter>
        {/* the lamp sits ABOVE the drip pan, so everything under the pan is in the pan's shadow (hue-neutral) */}
        <filter id={`${id}k`}><feComponentTransfer><feFuncR type="linear" slope={1 - dim} /><feFuncG type="linear" slope={1 - dim} /><feFuncB type="linear" slope={1 - dim} /></feComponentTransfer></filter>
      </defs>
      <ellipse cx={0} cy={2} rx={120} ry={11} fill="#000" opacity={0.5} filter={`url(#${id}s)`} />
      <g filter={dim > 0 ? `url(#${id}k)` : undefined}>
      {/* side legs: curved, ending in lion paws */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M ${sd * 8} -58 C ${sd * 36} -58 ${sd * 64} -40 ${sd * 82} -10`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
          <path d={`M ${sd * 8} -58 C ${sd * 36} -58 ${sd * 64} -40 ${sd * 82} -10`} fill="none" stroke={`url(#${id}b)`} strokeWidth={10} strokeLinecap="round" />
          <path d={`M ${sd * 70} -2 Q ${sd * 72} -18 ${sd * 88} -16 Q ${sd * 104} -14 ${sd * 104} 0 Z`} fill="#A87038" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {[0, 1, 2].map((k) => <line key={k} x1={sd * (82 + k * 7)} y1={-4} x2={sd * (82 + k * 7)} y2={0} stroke={INK} strokeWidth={2} />)}
        </g>
      ))}
      {/* front leg, toward the viewer */}
      <path d="M -9 -58 L -7 -8 L 7 -8 L 9 -58 Z" fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -16 -2 Q -16 -16 0 -16 Q 16 -16 16 -2 Z" fill="#B87C40" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* the hub where the legs meet */}
      <path d="M -26 -54 Q 0 -74 26 -54 L 20 -66 Q 0 -80 -20 -66 Z" fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* fluted shaft with knops */}
      <path d={`M -9 -70 L -7 ${-h + 24} L 7 ${-h + 24} L 9 -70 Z`} fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[-3, 3].map((dx) => <line key={dx} x1={dx} y1={-74} x2={dx * 0.8} y2={-h + 28} stroke="#5A3A18" strokeWidth={1.6} opacity={0.6} />)}
      {[0.3, 0.62].map((k) => { const yy = -70 - k * (h - 94); return <g key={k}><ellipse cx={0} cy={yy} rx={18} ry={8} fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={yy - 9} rx={13} ry={5} fill={`url(#${id}b)`} stroke={INK} strokeWidth={3} /></g>; })}
      {/* capital and drip pan */}
      <path d={`M -14 ${-h + 26} Q 0 ${-h + 14} 14 ${-h + 26} L 22 ${-h + 8} L -22 ${-h + 8} Z`} fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
      <path d={`M -78 ${-h} Q 0 ${-h + 30} 78 ${-h} L 72 ${-h - 10} L -72 ${-h - 10} Z`} fill={`url(#${id}b)`} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M -70 ${-h - 9} L 70 ${-h - 9}`} stroke="#FFE2A8" strokeWidth={3} opacity={0.85} />
    </g>
  );
};
