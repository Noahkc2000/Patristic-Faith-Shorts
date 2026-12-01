import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';
import {uidOf} from '../props/Nature';
import {Look, Person} from '../characters/Person';

const INK = C.ink;

/* ---------- looks ---------- */
export const JONAH: Look = {
  skin: '#D9A577', skinShade: '#BC8758', robe: '#7A5A3A', robeShade: '#5E4430', belt: '#4A3220', sleeves: 'normal',
  beard: 'medium', beardColor: '#3A2A1E', hair: '#3A2A1E', hairStyle: 'short',
};
export const ADAM: Look = {
  skin: '#E2B184', skinShade: '#C79466', robe: '#B8AE9C', robeShade: '#968C7A', belt: '#6B4A2B', sleeves: 'normal',
  beard: 'long', beardColor: '#EEEAE2', hair: '#EEEAE2', hairStyle: 'long',
};
export const EVE: Look = {
  skin: '#E2B184', skinShade: '#C79466', robe: '#5E5A6A', robeShade: '#46434F', belt: '#8A6A3A', sleeves: 'normal',
  head: 'mantle', headColor: '#8C3A2E', headShade: '#6E2C22', beard: 'none',
};
export const SAILOR: Look = {
  skin: '#C99A6E', skinShade: '#AE7F55', robe: '#C9B08A', robeShade: '#A8906A', belt: '#7A1F1F', sleeves: 'normal',
  beard: 'short', beardColor: '#2A1A10', hair: '#2A1A10', hairStyle: 'short', head: 'band', headBand: '#9E2B22',
};
export const SAILOR2: Look = {...SAILOR, skin: '#B98A5E', skinShade: '#9C7048', robe: '#8A6A4A', robeShade: '#6E523A', beardColor: '#4A3424', hair: '#4A3424', headBand: '#2D4A8A'};

/* ---------- the great fish: whale-like and friendly (no teeth), facing left. Origin = body centre ---------- */
export const GreatFish: React.FC<{x: number; y: number; s?: number; flip?: boolean; t: number; mouth?: number; cutaway?: number; seed?: number; rot?: number}> = ({x, y, s = 1, flip = false, t, mouth = 0, cutaway = 0, seed = 0, rot = 0}) => {
  const id = uidOf();
  const sway = Math.sin(t * 2.2 + seed) * 8;
  const ang = -mouth * 26;
  const hx = -235, hy = 45;
  const R = (px: number, py: number): [number, number] => {
    const a = (ang * Math.PI) / 180;
    const dx = px - hx, dy = py - hy;
    return [hx + dx * Math.cos(a) - dy * Math.sin(a), hy + dx * Math.sin(a) + dy * Math.cos(a)];
  };
  const body = 'M -420 5 C -422 -130, -300 -172, -120 -166 C 80 -160, 260 -112, 382 -30 L 382 30 C 260 92, 80 152, -120 152 C -190 152, -226 122, -232 40 Q -322 30 -420 5 Z';
  const jaw = 'M -416 12 Q -320 38 -232 40 C -230 100 -300 126 -360 112 C -402 96 -420 60 -416 12 Z';
  const [t1x, t1y] = R(-412, 24);
  const [t2x, t2y] = R(-300, 72);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#35536E" /><stop offset="0.55" stopColor="#4C7090" /><stop offset="0.6" stopColor="#B9CDD6" /><stop offset="1" stopColor="#9DB6C2" />
        </linearGradient>
        <clipPath id={`${id}c`}><path d={body} /></clipPath>
        <clipPath id={`${id}w`}><ellipse cx={60} cy={8} rx={128} ry={90} /></clipPath>
      </defs>
      <g transform={`rotate(${sway} 380 0)`}>
        <path d="M 370 0 C 430 -18 468 -104 524 -142 C 504 -64 484 -22 474 0 C 484 22 504 64 524 142 C 468 104 430 18 370 0 Z" fill="#3E5E7A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      </g>
      {mouth > 0.02 && <polygon points={`-420,6 -234,38 ${t2x},${t2y} ${t1x},${t1y}`} fill="#3A1414" stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
      {mouth > 0.15 && <ellipse cx={(-300 + t2x) / 2} cy={(44 + t2y) / 2 + 8} rx={50 * mouth + 10} ry={13} fill="#B5574E" />}
      <path d={body} fill={`url(#${id}b)`} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <g clipPath={`url(#${id}c)`}>
        {[-60, -20, 20, 60, 100, 140].map((gx, i) => <path key={i} d={`M ${-200 + gx} ${120 - i * 2} Q ${gx} ${134 - i * 4} ${200 + gx} ${98 - i * 6}`} fill="none" stroke="#7F99A6" strokeWidth={4} opacity={0.7} />)}
        {Array.from({length: 9}).map((_, i) => <circle key={i} cx={-300 + random(`fs${seed}${i}`) * 600} cy={-130 + random(`ft${seed}${i}`) * 80} r={5 + random(`fr${seed}${i}`) * 7} fill="#A9C3CF" opacity={0.45} />)}
        {cutaway > 0.01 && (
          <g opacity={cutaway}>
            <ellipse cx={60} cy={8} rx={128} ry={90} fill="#2A0E0E" />
            <g clipPath={`url(#${id}w)`}>
              <ellipse cx={60} cy={-30} rx={90} ry={70} fill="#FFD98A" opacity={0.3} />
              {[-60, -20, 20, 60].map((rx) => <path key={rx} d={`M ${60 + rx} -82 Q ${60 + rx * 1.4} 8 ${60 + rx} 98`} fill="none" stroke="#5A2020" strokeWidth={6} />)}
              <Person look={JONAH} x={60} y={92} scale={0.2} t={t} seed={3} expression="peaceful" pose="orans" lookY={-0.6} hideBelow />
              <rect x={-80} y={70} width={280} height={40} fill="#3A6A8A" opacity={0.7} />
            </g>
            <ellipse cx={60} cy={8} rx={128} ry={90} fill="none" stroke="#F2E6C8" strokeWidth={5} strokeDasharray="16 10" />
          </g>
        )}
      </g>
      <path d={jaw} transform={`rotate(${ang} ${hx} ${hy})`} fill="#A9C1CC" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path transform={`rotate(${Math.sin(t * 2 + seed) * 10} -60 90)`} d="M -80 80 C -40 120, -20 190, 20 220 C 0 160, -10 110, -40 78 Z" fill="#3E5E7A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={-292} cy={-46} rx={17} ry={21} fill={INK} />
      <circle cx={-286} cy={-54} r={6} fill="#fff" />
      <path d="M -318 -78 Q -292 -90 -266 -80" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {mouth < 0.05 && <path d="M -405 14 Q -330 34 -250 38" fill="none" stroke={INK} strokeWidth={5} />}
    </g>
  );
};

/* ---------- ancient Mediterranean ship (side view). Children are drawn inside the hull (behind its wall). ---------- */
export const Ship: React.FC<{x: number; y: number; s?: number; t: number; rock?: number; children?: React.ReactNode}> = ({x, y, s = 1, t, rock = 0, children}) => {
  const id = uidOf();
  const hull = 'M -440 -110 C -430 0, -330 60, -220 70 L 240 70 C 360 60, 420 0, 432 -90 L -440 -110 Z';
  const billow = Math.sin(t * 1.4) * 10;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rock}) scale(${s})`}>
      <defs><clipPath id={`${id}h`}><path d={hull} /></clipPath></defs>
      <line x1={-430} y1={-110} x2={0} y2={-600} stroke="#3A2A1C" strokeWidth={4} />
      <line x1={430} y1={-90} x2={0} y2={-600} stroke="#3A2A1C" strokeWidth={4} />
      <rect x={-12} y={-630} width={24} height={560} fill="#6B4426" stroke={INK} strokeWidth={6} />
      <rect x={-270} y={-604} width={540} height={18} rx={8} fill="#6B4426" stroke={INK} strokeWidth={6} />
      <path d={`M -250 -586 L 250 -586 Q ${270 + billow} -400 236 -240 L -236 -240 Q ${-270 + billow} -400 -250 -586 Z`} fill="#E9DFC8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {[-150, -50, 50, 150].map((sx) => <path key={sx} d={`M ${sx} -586 Q ${sx + billow * 0.6} -410 ${sx * 0.94} -240`} fill="none" stroke="#9E2B22" strokeWidth={16} opacity={0.85} />)}
      {children}
      <path d={hull} fill="#7A4E2C" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <g clipPath={`url(#${id}h)`}>
        {[-80, -40, 0, 40].map((py) => <line key={py} x1={-460} y1={py} x2={460} y2={py} stroke="#5A3A1E" strokeWidth={5} />)}
        <rect x={-460} y={-110} width={920} height={22} fill="#C9A227" opacity={0.8} />
      </g>
      <path d="M 432 -90 C 470 -160 530 -200 506 -268 C 478 -236 456 -176 418 -118 Z" fill="#7A4E2C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <circle cx={-372} cy={-48} r={16} fill="#F2E6C8" stroke={INK} strokeWidth={5} />
      <circle cx={-376} cy={-48} r={7} fill={INK} />
    </g>
  );
};

/* ---------- candle (Paschal procession) ---------- */
export const Candle: React.FC<{x: number; y: number; t: number; seed?: number; s?: number}> = ({x, y, t, seed = 0, s = 1}) => {
  const f = 1 + 0.12 * Math.sin(t * 14 + seed) + 0.06 * Math.sin(t * 23 + seed * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-74} r={64 * f} fill="#FFD27A" opacity={0.22} />
      <rect x={-8} y={-60} width={16} height={84} rx={3} fill="#F4EAD0" stroke={INK} strokeWidth={4} />
      <path d={`M 0 -60 Q 9 ${-76 * f} 0 ${-96 * f} Q -9 ${-76 * f} 0 -60 Z`} fill="#FFC14D" stroke="#E07A1F" strokeWidth={2} />
      <path d={`M 0 -64 Q 3 ${-74 * f} 0 ${-82 * f} Q -3 ${-74 * f} 0 -64 Z`} fill="#FFF3C4" />
    </g>
  );
};

/* ---------- Resurrection icon pieces ---------- */
export const BrokenDoors: React.FC<{x: number; y: number; s?: number; shake?: number}> = ({x, y, s = 1, shake = 0}) => (
  <g transform={`translate(${x + shake} ${y}) scale(${s})`}>
    {[-24, 24].map((a, i) => (
      <g key={a} transform={`rotate(${a})`}>
        <rect x={-300} y={-46} width={600} height={92} rx={8} fill={i ? '#7A5230' : '#6B4426'} stroke={INK} strokeWidth={8} />
        {[-150, 0, 150].map((bx) => <rect key={bx} x={bx - 14} y={-46} width={28} height={92} fill="#3A3A40" stroke={INK} strokeWidth={4} />)}
        {[-150, 0, 150].map((bx) => [-26, 26].map((by) => <circle key={`${bx}${by}`} cx={bx} cy={by} r={6} fill="#B8BEC4" />))}
        <path d="M -300 -10 L -268 -4 L -290 12 L -258 20" fill="none" stroke={INK} strokeWidth={5} />
        <path d="M 300 6 L 270 0 L 292 -14" fill="none" stroke={INK} strokeWidth={5} />
      </g>
    ))}
  </g>
);

export const Key: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <circle cx={-34} cy={0} r={16} fill="none" stroke="#C9A227" strokeWidth={8} />
    <line x1={-18} y1={0} x2={40} y2={0} stroke="#C9A227" strokeWidth={8} strokeLinecap="round" />
    <path d="M 26 0 L 26 14 M 38 0 L 38 12" stroke="#C9A227" strokeWidth={7} />
  </g>
);
export const Lock: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -16 -6 L -16 -26 Q 0 -46 16 -26 L 16 -14" fill="none" stroke="#8A8E94" strokeWidth={8} />
    <rect x={-26} y={-8} width={52} height={42} rx={8} fill="#6E6A60" stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={10} r={6} fill={INK} />
  </g>
);
export const ChainBit: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill="none" stroke="#5E5E66" strokeWidth={9}>
    {[0, 1, 2].map((i) => <ellipse key={i} cx={i * 34 - 34} cy={0} rx={22} ry={13} transform={i === 1 ? `rotate(90 0 0)` : ''} />)}
  </g>
);

/** Stone sarcophagus; draw the person between `<SarcophagusBack>` and `<SarcophagusFront>`. */
export const SarcophagusBack: React.FC<{x: number; y: number; s?: number; lidSide?: 1 | -1}> = ({x, y, s = 1, lidSide = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-30} width={300} height={40} fill="#3A3128" />
    <g transform={`rotate(${lidSide * 16} ${lidSide * 150} -20)`}>
      <rect x={-160} y={-58} width={320} height={34} rx={6} fill="#9C9078" stroke={INK} strokeWidth={6} />
    </g>
  </g>
);
export const SarcophagusFront: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-150} y={-10} width={300} height={220} fill="#A89A82" stroke={INK} strokeWidth={8} />
    <rect x={-150} y={-10} width={300} height={24} fill="#C2B49A" stroke={INK} strokeWidth={6} />
    <rect x={-110} y={50} width={220} height={110} fill="none" stroke="#7A6E5A" strokeWidth={5} />
    <path d="M -110 160 L -60 120 M 80 60 L 110 90" stroke={INK} strokeOpacity={0.3} strokeWidth={4} />
  </g>
);
