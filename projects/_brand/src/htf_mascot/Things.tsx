// The "bunch of things going on up here": the channel's topics as small flat cartoon icons, same ink outline as the kid.
// Each is centred on (0,0), about 100 units across, and takes t (0..1 loop) for its own motion.
import React from 'react';
import {C, TAU} from './Mascot';

const W = 6; // outline width

function gearPath(r: number, teeth: number, depth: number) {
  let d = '';
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, k = i % 4, rr = k === 0 || k === 1 ? r : r - depth;
    const x = rr * Math.cos(a), y = rr * Math.sin(a);
    d += (i ? ' L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2);
  }
  return d + ' Z';
}

export const Gears: React.FC<{t: number}> = ({t}) => {
  const a = t * 360, b = -a * (10 / 7);
  return (
    <g>
      <g transform={`translate(-14 -8) rotate(${a})`}>
        <path d={gearPath(44, 10, 11)} fill={C.white} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
        <circle r={14} fill={C.cyan} stroke={C.ink} strokeWidth={W} />
      </g>
      <g transform={`translate(44 34) rotate(${b + 13})`}>
        <path d={gearPath(30, 7, 9)} fill={C.orange} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
        <circle r={9} fill={C.white} stroke={C.ink} strokeWidth={W} />
      </g>
    </g>
  );
};

export const Bolt: React.FC<{t: number}> = ({t}) => {
  const flash = 0.5 + 0.5 * Math.max(0, Math.sin(t * TAU * 2));
  return (
    <g>
      <path d="M 10 -56 L -30 6 L -4 6 L -18 56 L 30 -10 L 4 -10 L 20 -56 Z" fill={C.yellow} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
      <path d="M 12 -46 L -16 0" stroke="#FFF3B0" strokeWidth={5} strokeLinecap="round" opacity={flash} />
    </g>
  );
};

export const Rocket: React.FC<{t: number}> = ({t}) => {
  const f = 1 + 0.25 * Math.sin(t * TAU * 6);
  return (
    <g transform="rotate(35)">
      <path d={`M -11 40 Q 0 ${40 + 40 * f} 11 40 Z`} fill={C.yellow} stroke={C.ink} strokeWidth={W - 1} strokeLinejoin="round" />
      <path d={`M -6 40 Q 0 ${40 + 22 * f} 6 40 Z`} fill="#FFFFFF" />
      <path d="M -20 18 L -34 44 L -16 38 Z M 20 18 L 34 44 L 16 38 Z" fill={C.orange} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
      <path d="M 0 -58 C 26 -34 24 14 18 40 L -18 40 C -24 14 -26 -34 0 -58 Z" fill={C.white} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
      <path d="M 0 -58 C 12 -48 18 -38 20 -30 L -20 -30 C -18 -38 -12 -48 0 -58 Z" fill={C.orange} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
      <circle cx={0} cy={-6} r={10} fill={C.cyan} stroke={C.ink} strokeWidth={W} />
      <circle cx={-3} cy={-9} r={3} fill="#FFFFFF" />
    </g>
  );
};

export const Molecule: React.FC<{t: number}> = ({t}) => {
  const a = Math.sin(t * TAU) * 12;
  const atoms: [number, number, number, string][] = [[0, 0, 20, C.cyan], [-40, -26, 14, C.white], [38, -30, 14, C.orange], [8, 44, 14, C.white], [-30, 30, 10, C.orange]];
  return (
    <g transform={`rotate(${a})`}>
      {atoms.slice(1).map(([x, y], i) => <line key={i} x1={0} y1={0} x2={x} y2={y} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />)}
      {atoms.slice(1).map(([x, y], i) => <line key={'w' + i} x1={0} y1={0} x2={x} y2={y} stroke={C.greyLt} strokeWidth={5} strokeLinecap="round" />)}
      {atoms.map(([x, y, r, c], i) => (
        <g key={'a' + i}>
          <circle cx={x} cy={y} r={r} fill={c} stroke={C.ink} strokeWidth={W} />
          <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#FFFFFF" opacity={0.85} />
        </g>
      ))}
    </g>
  );
};

// A little ship going down bow-first on a wave, with HUD scan brackets round it.
export const Ship: React.FC<{t: number}> = ({t}) => {
  const tilt = 16 + 3 * Math.sin(t * TAU * 2);
  const b = 0.5 + 0.5 * Math.sin(t * TAU * 3);
  return (
    <g>
      <g transform={`translate(0 4) rotate(${tilt})`}>
        <rect x={-6} y={-40} width={14} height={22} fill={C.orange} stroke={C.ink} strokeWidth={W} />
        <rect x={-30} y={-22} width={40} height={16} fill={C.white} stroke={C.ink} strokeWidth={W} />
        <path d="M -52 -8 L 54 -8 L 40 18 L -42 18 Z" fill="#2B4A5E" stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
        <path d="M -48 0 L 50 0" stroke="#B23A2E" strokeWidth={6} />
      </g>
      <path d="M -62 26 C -40 14 -20 34 0 24 C 20 14 40 34 62 22 L 62 40 C 30 46 -30 46 -62 40 Z" fill={C.cyan} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
      <circle cx={30} cy={-4 - 10 * b} r={4} fill="none" stroke={C.cyanLt} strokeWidth={3} />
      <circle cx={40} cy={-16 - 12 * b} r={3} fill="none" stroke={C.cyanLt} strokeWidth={3} />
      {/* scan brackets */}
      <g fill="none" stroke={C.cyan} strokeWidth={4} strokeLinecap="round" opacity={0.95}>
        <path d="M -74 -40 L -74 -56 L -58 -56" /><path d="M 74 -40 L 74 -56 L 58 -56" />
        <path d="M -74 42 L -74 58 L -58 58" /><path d="M 74 42 L 74 58 L 58 58" />
      </g>
    </g>
  );
};

// Heartbeat monitor panel (HUD style): the trace draws itself across and loops.
export const Heartbeat: React.FC<{t: number}> = ({t}) => {
  const trace = 'M -66 4 L -34 4 L -24 -6 L -16 4 L -8 4 L 0 -34 L 10 30 L 18 4 L 34 4 L 42 -8 L 50 4 L 66 4';
  const L = 230, p = (t * 2) % 1;
  return (
    <g>
      <rect x={-80} y={-46} width={160} height={92} rx={16} fill="#0B1E2A" stroke={C.ink} strokeWidth={W} />
      <rect x={-80} y={-46} width={160} height={92} rx={16} fill="none" stroke={C.cyan} strokeWidth={3} opacity={0.8} />
      <path d={trace} fill="none" stroke="#1E4A5E" strokeWidth={5} strokeLinejoin="round" />
      <path d={trace} fill="none" stroke={C.cyanLt} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round"
        strokeDasharray={`${L * 0.55} ${L}`} strokeDashoffset={L * 0.55 - p * (L * 1.55)} />
      <circle cx={58} cy={-30} r={5} fill={C.orange} opacity={0.5 + 0.5 * Math.sin(t * TAU * 4)} />
    </g>
  );
};

export const Pill: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${-35 + 8 * Math.sin(t * TAU)})`}>
    <path d="M 0 -22 L -34 -22 A 22 22 0 0 0 -34 22 L 0 22 Z" fill={C.orange} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
    <path d="M 0 -22 L 34 -22 A 22 22 0 0 1 34 22 L 0 22 Z" fill={C.white} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
    <path d="M -40 -12 L -8 -12" stroke="#FFB27A" strokeWidth={5} strokeLinecap="round" />
  </g>
);

export const Flame: React.FC<{t: number}> = ({t}) => {
  const s = 1 + 0.06 * Math.sin(t * TAU * 5), k = 6 * Math.sin(t * TAU * 3);
  return (
    <g transform={`scale(${1 / s} ${s})`}>
      <path d={`M 0 -56 C ${22 + k} -26 40 -6 34 20 C 30 44 -30 44 -34 20 C -38 -2 -18 -10 -12 -30 C -4 -18 2 -14 6 -12 C 6 -30 ${-2 + k} -42 0 -56 Z`} fill={C.orange} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
      <path d={`M 2 -12 C ${14 + k / 2} 4 20 14 16 26 C 12 38 -14 38 -16 26 C -18 12 -6 6 2 -12 Z`} fill={C.yellow} />
    </g>
  );
};

// The channel's own symbol, so the banner and the logo share an object: a lead sounding weight on its line.
export const Sounding: React.FC<{t: number}> = ({t}) => (
  <g transform={`rotate(${6 * Math.sin(t * TAU * 2)} 0 -70)`}>
    <line x1={0} y1={-70} x2={0} y2={-14} stroke={C.white} strokeWidth={5} strokeLinecap="round" />
    {[-56, -42, -28].map((y, i) => <line key={i} x1={i % 2 ? -7 : -11} y1={y} x2={i % 2 ? 7 : 11} y2={y} stroke={C.white} strokeWidth={4} strokeLinecap="round" />)}
    <circle cx={0} cy={-10} r={6} fill="none" stroke={C.orange} strokeWidth={5} />
    <path d="M -8 -4 L 8 -4 L 22 38 Q 22 44 16 44 L -16 44 Q -22 44 -22 38 Z" fill={C.orange} stroke={C.ink} strokeWidth={W} strokeLinejoin="round" />
    <path d="M 4 2 L 14 34" stroke="#FFB27A" strokeWidth={4} strokeLinecap="round" />
  </g>
);

export const QMark: React.FC<{color?: string; size?: number}> = ({color = C.white, size = 70}) => (
  <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={size} fill={color}
    stroke={C.ink} strokeWidth={size * 0.09} paintOrder="stroke" strokeLinejoin="round">?</text>
);

export const Spark: React.FC<{r?: number; color?: string}> = ({r = 12, color = C.cyanLt}) => (
  <path d={`M 0 ${-r} Q ${r * 0.18} ${-r * 0.18} ${r} 0 Q ${r * 0.18} ${r * 0.18} 0 ${r} Q ${-r * 0.18} ${r * 0.18} ${-r} 0 Q ${-r * 0.18} ${-r * 0.18} 0 ${-r} Z`} fill={color} />
);
