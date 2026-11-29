import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';
import {uidOf} from './Nature';

const INK = C.ink;

/** Papyrus/parchment scroll unrolling horizontally from the centre. p = 0..1 */
export const Scroll: React.FC<{x: number; y: number; w: number; h: number; p: number; children?: React.ReactNode}> = ({x, y, w, h, p, children}) => {
  const id = uidOf();
  const half = 30 + (w / 2 - 30) * p;
  const roller = (rx: number) => (
    <g>
      <rect x={rx - 22} y={-h / 2 - 36} width={44} height={h + 72} rx={22} fill="#8A5A2B" stroke={INK} strokeWidth={8} />
      <rect x={rx - 8} y={-h / 2 - 30} width={10} height={h + 60} fill="#B07A44" opacity={0.7} />
      <ellipse cx={rx} cy={-h / 2 - 44} rx={26} ry={14} fill={C.gold} stroke={INK} strokeWidth={6} />
      <ellipse cx={rx} cy={h / 2 + 44} rx={26} ry={14} fill={C.gold} stroke={INK} strokeWidth={6} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6ECD3" />
          <stop offset="1" stopColor="#E3D0A6" />
        </linearGradient>
        <clipPath id={`${id}c`}>
          <rect x={-half} y={-h / 2} width={half * 2} height={h} />
        </clipPath>
      </defs>
      <rect x={-half} y={-h / 2} width={half * 2} height={h} fill={`url(#${id}p)`} stroke={INK} strokeWidth={8} />
      <g clipPath={`url(#${id}c)`}>
        {Array.from({length: 10}).map((_, i) => (
          <ellipse key={i} cx={(random(`sx${i}`) - 0.5) * w} cy={(random(`sy${i}`) - 0.5) * h} rx={40 + random(`sr${i}`) * 80} ry={20 + random(`sq${i}`) * 30} fill="#C9A878" opacity={0.12} />
        ))}
        {children}
      </g>
      {roller(-half)}
      {roller(half)}
    </g>
  );
};

/** Bound codex (Gospel book) with a gold cover. */
export const Codex: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-48} y={-62} width={96} height={124} rx={8} fill="#7A1F1A" stroke={INK} strokeWidth={7} />
    <rect x={-38} y={-52} width={76} height={104} rx={4} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-5} y={-36} width={10} height={72} fill="#7A1F1A" />
    <rect x={-24} y={-14} width={48} height={10} fill="#7A1F1A" />
  </g>
);

/** Roman clay oil lamp with a flickering flame. */
export const Lamp: React.FC<{x: number; y: number; t: number; s?: number; seed?: number}> = ({x, y, t, s = 1, seed = 0}) => {
  const f = 1 + 0.12 * Math.sin(t * 13 + seed) + 0.08 * Math.sin(t * 21 + seed * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={34} cy={-40} r={90 * f} fill="#FFD27A" opacity={0.18} />
      <circle cx={34} cy={-40} r={46 * f} fill="#FFD27A" opacity={0.25} />
      <path d="M -40 0 Q -44 -34 0 -36 L 40 -30 Q 52 -26 48 -14 Q 40 0 0 4 Q -36 4 -40 0 Z" fill="#B5643A" stroke={INK} strokeWidth={6} />
      <ellipse cx={-4} cy={-30} rx={16} ry={5} fill="#7a3f22" />
      <path d={`M 40 -30 Q ${30 + Math.sin(t * 9 + seed) * 3} -${56 * f} 36 -${80 * f} Q 50 -56 46 -30 Z`} fill="#FFC14D" stroke="#E07A1F" strokeWidth={3} />
      <path d={`M 41 -32 Q 38 -${48 * f} 40 -${60 * f} Q 46 -48 44 -32 Z`} fill="#FFF3C4" />
    </g>
  );
};

/** 4th-century baptistery interior: stone walls, round (Roman/Byzantine) arch with light, lamps. No Gothic. */
export const Baptistery: React.FC<{t: number; light?: number}> = ({t, light = 1}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4A3F33" />
          <stop offset="0.6" stopColor="#7C6C56" />
          <stop offset="1" stopColor="#5E5242" />
        </linearGradient>
        <linearGradient id={`${id}beam`} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#FFE9B0" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFE9B0" stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}b`}>
          <feGaussianBlur stdDeviation={14} />
        </filter>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}wall)`} />
      {/* stone courses */}
      <g stroke="#3A3128" strokeOpacity={0.45} strokeWidth={4}>
        {Array.from({length: 16}).map((_, r) => (
          <g key={r}>
            <line x1={-200} y1={r * 80 + 40} x2={1280} y2={r * 80 + 40} />
            {Array.from({length: 9}).map((_, c) => (
              <line key={c} x1={c * 150 + (r % 2) * 75 - 60} y1={r * 80 + 40} x2={c * 150 + (r % 2) * 75 - 60} y2={r * 80 + 120} />
            ))}
          </g>
        ))}
      </g>
      {/* gold mosaic band with crosses */}
      <rect x={-200} y={250} width={1480} height={60} fill={C.gold} opacity={0.85} />
      <rect x={-200} y={250} width={1480} height={60} fill="none" stroke={INK} strokeWidth={6} />
      {Array.from({length: 9}).map((_, i) => (
        <g key={i} transform={`translate(${i * 140} 280)`}>
          <rect x={-5} y={-18} width={10} height={36} fill={C.blue} />
          <rect x={-16} y={-5} width={32} height={10} fill={C.blue} />
        </g>
      ))}
      {/* round-arched window with light */}
      <path d="M 420 420 L 420 720 L 660 720 L 660 420 A 120 120 0 0 0 420 420 Z" fill="#F7E2A6" stroke={INK} strokeWidth={10} />
      <path d="M 540 300 L 540 720 M 420 560 L 660 560" stroke="#6B5B44" strokeWidth={10} />
      <path d="M 400 420 L 400 740 L 680 740 L 680 420 A 140 140 0 0 0 400 420 Z" fill="none" stroke="#3A3128" strokeWidth={14} />
      <path d={`M 430 480 L 660 480 L ${980} 1700 L ${150} 1700 Z`} fill={`url(#${id}beam)`} filter={`url(#${id}b)`} opacity={0.7 * light} style={{mixBlendMode: 'screen'}} />
      {/* columns */}
      {[110, 970].map((cx) => (
        <g key={cx}>
          <rect x={cx - 50} y={330} width={100} height={1300} fill="#A89A82" stroke={INK} strokeWidth={8} />
          <rect x={cx + 10} y={330} width={40} height={1300} fill="#8E8370" />
          <rect x={cx - 70} y={320} width={140} height={46} fill="#C2B49A" stroke={INK} strokeWidth={8} />
        </g>
      ))}
      {/* floor */}
      <path d="M -200 1180 L 1280 1180 L 1280 2200 L -200 2200 Z" fill="#8E7F66" />
      <g stroke="#5E5242" strokeOpacity={0.5} strokeWidth={4}>
        {Array.from({length: 8}).map((_, i) => (
          <line key={i} x1={-200} y1={1180 + i * i * 14 + i * 20} x2={1280} y2={1180 + i * i * 14 + i * 20} />
        ))}
        {Array.from({length: 13}).map((_, i) => (
          <line key={`v${i}`} x1={540 + (i - 6) * 120} y1={1180} x2={540 + (i - 6) * 420} y2={2200} />
        ))}
      </g>
      <Lamp x={200} y={760} t={t} s={1} seed={1} />
      <Lamp x={820} y={760} t={t} s={1} seed={2} />
    </g>
  );
};

/** Octagonal sunken baptismal font (4th c.), seen from above at an angle, with rippling water. */
export const Font: React.FC<{x: number; y: number; t: number; s?: number; ripples?: number; rippleStart?: number}> = ({x, y, t, s = 1, ripples = 1, rippleStart = -10}) => {
  const id = uidOf();
  const oct = (rx: number, ry: number) =>
    Array.from({length: 8})
      .map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
        return `${(Math.cos(a) * rx).toFixed(1)},${(Math.sin(a) * ry).toFixed(1)}`;
      })
      .join(' ');
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}w`} cx="0.5" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#7FC1D9" />
          <stop offset="0.6" stopColor="#2E6E99" />
          <stop offset="1" stopColor="#173E66" />
        </radialGradient>
        <clipPath id={`${id}c`}>
          <polygon points={oct(330, 150)} />
        </clipPath>
      </defs>
      <polygon points={oct(430, 200)} fill="#D9CDB4" stroke={INK} strokeWidth={10} />
      <polygon points={oct(430, 200)} fill="none" stroke="#B8A98C" strokeWidth={4} transform="translate(0 10)" />
      <polygon points={oct(380, 175)} fill="#B9AC94" stroke={INK} strokeWidth={6} />
      <polygon points={oct(330, 150)} fill={`url(#${id}w)`} stroke={INK} strokeWidth={8} />
      <g clipPath={`url(#${id}c)`}>
        {/* steps visible under the water */}
        <polygon points={oct(260, 116)} fill="none" stroke="#9FD3E6" strokeOpacity={0.35} strokeWidth={6} transform="translate(0 20)" />
        <polygon points={oct(190, 84)} fill="none" stroke="#9FD3E6" strokeOpacity={0.3} strokeWidth={6} transform="translate(0 34)" />
        {Array.from({length: 5}).map((_, i) => {
          const life = ((t - rippleStart) * 0.35 + i / 5) % 1;
          if (t < rippleStart) return null;
          return <ellipse key={i} cx={0} cy={0} rx={30 + life * 360} ry={14 + life * 165} fill="none" stroke="#E6F6FB" strokeWidth={8 * (1 - life) + 1} opacity={(1 - life) * 0.8 * ripples} />;
        })}
        {Array.from({length: 6}).map((_, i) => (
          <path key={`g${i}`} d={`M ${-260 + i * 100} ${-60 + Math.sin(t * 1.3 + i) * 30} q 30 -10 60 0`} stroke="#fff" strokeOpacity={0.5} strokeWidth={6} fill="none" strokeLinecap="round" />
        ))}
      </g>
    </g>
  );
};
