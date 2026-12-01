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
export const GreatFish: React.FC<{x: number; y: number; s?: number; flip?: boolean; t: number; mouth?: number; cutaway?: number; seed?: number; rot?: number; wink?: number; spout?: number; tailSpeed?: number}> = ({x, y, s = 1, flip = false, t, mouth = 0, cutaway = 0, seed = 0, rot = 0, wink = 0, spout = 0, tailSpeed = 1}) => {
  const id = uidOf();
  const sway = Math.sin(t * 2.2 * tailSpeed + seed) * 8 * Math.min(2, tailSpeed);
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
      {wink < 0.5 ? (
        <g transform={`translate(-292 -46) scale(1 ${1 - wink * 1.6}) translate(292 46)`}>
          <ellipse cx={-292} cy={-46} rx={17} ry={21} fill={INK} />
          <circle cx={-286} cy={-54} r={6} fill="#fff" />
        </g>
      ) : (
        <path d="M -312 -44 Q -292 -30 -272 -44" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
      )}
      <path d={`M -318 ${-78 + wink * 8} Q -292 ${-90 + wink * 14} -266 ${-80 + wink * 4}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {/* blowhole on top of the head and its spout of spray */}
      <ellipse cx={-130} cy={-160} rx={16} ry={5} fill="#24384A" />
      {spout > 0.01 && (
        <g opacity={Math.min(1, spout * 3) * (spout > 0.8 ? (1 - spout) * 5 : 1)}>
          <path d={`M -142 -164 Q ${-150 - 30 * spout} ${-260 * spout - 120} ${-200 - 60 * spout} ${-200 * spout - 150} M -118 -164 Q ${-110 + 30 * spout} ${-260 * spout - 120} ${-60 + 60 * spout} ${-200 * spout - 150} M -130 -166 L -130 ${-300 * spout - 150}`} fill="none" stroke="#E8F6FA" strokeWidth={14} strokeLinecap="round" />
          {Array.from({length: 12}).map((_, i) => {
            const a = -Math.PI / 2 + (i / 11 - 0.5) * 2.0;
            const d = 120 + 200 * spout + (i % 3) * 30;
            return <circle key={i} cx={-130 + Math.cos(a) * d * 0.7} cy={-170 + Math.sin(a) * d + spout * spout * 160} r={8 + (i % 3) * 3} fill="#E8F6FA" stroke="#9CC6D6" strokeWidth={2} />;
          })}
        </g>
      )}
      {mouth < 0.05 && <path d="M -405 14 Q -330 34 -250 38" fill="none" stroke={INK} strokeWidth={5} />}
    </g>
  );
};

/* ---------- ancient Phoenician round merchant ship ("gaulos"), the kind that sailed from Joppa to Tarshish.
   Side view, bow to the LEFT. Deep rounded hull, tall stern post curling up into a goose head, a steering oar at
   the stern, a wicker screen along the rail, one square sail with brailing lines, fore and back stays, amphorae as
   cargo. `water` = the screen y of the sea surface: everything of the hull below it is tinted as if under water. */
export const Ship: React.FC<{x: number; y: number; s?: number; t: number; rock?: number; water?: number; waterColor?: string; children?: React.ReactNode}> = ({x, y, s = 1, t, rock = 0, water, waterColor = '#163A58', children}) => {
  const id = uidOf();
  const hull = 'M -470 -120 C -470 -40, -400 70, -250 96 L 230 96 C 380 80, 450 0, 470 -100 L 470 -120 Z';
  const billow = Math.sin(t * 1.4) * 10;
  const tr = `translate(${x} ${y}) rotate(${rock}) scale(${s})`;
  const oar = 'M 300 -150 L 330 -150 L 430 150 Q 436 196 410 204 Q 384 200 392 160 Z';
  return (
    <g>
      <defs>
        <clipPath id={`${id}h`}><path d={hull} /></clipPath>
        <clipPath id={`${id}u`} clipPathUnits="userSpaceOnUse">
          <path d={hull} transform={tr} />
          <path d={oar} transform={tr} />
        </clipPath>
      </defs>
      <g transform={tr}>
        {/* stays */}
        <line x1={-470} y1={-130} x2={0} y2={-640} stroke="#3A2A1C" strokeWidth={4} />
        <line x1={440} y1={-150} x2={0} y2={-640} stroke="#3A2A1C" strokeWidth={4} />
        {/* mast and yard */}
        <rect x={-13} y={-660} width={26} height={600} fill="#6B4426" stroke={INK} strokeWidth={6} />
        <rect x={-14} y={-676} width={28} height={22} rx={4} fill="#4A2E18" stroke={INK} strokeWidth={5} />
        <path d="M -300 -632 Q 0 -652 300 -632 L 300 -616 Q 0 -636 -300 -616 Z" fill="#6B4426" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* square linen sail with sewn seams, brailing lines and their rings */}
        <path d={`M -284 -618 Q 0 -634 284 -618 Q ${304 + billow} -430 266 -262 L -266 -262 Q ${-304 + billow} -430 -284 -618 Z`} fill="#E9DFC8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M -284 -618 Q 0 -634 284 -618 L 282 -590 Q 0 -606 -282 -590 Z`} fill="#9E2B22" opacity={0.9} />
        {[-500, -420, -340].map((sy) => <path key={sy} d={`M ${-292 + (sy + 500) * 0.02} ${sy} Q 0 ${sy + 18 + billow * 0.4} ${292 + billow * 0.6} ${sy}`} fill="none" stroke="#B9AE96" strokeWidth={3} />)}
        {[-200, -110, -20, 70, 160, 240].map((sx) => (
          <g key={sx}>
            <path d={`M ${sx} -622 Q ${sx + billow * 0.7} -440 ${sx * 0.96} -262`} fill="none" stroke="#7A6448" strokeWidth={3} />
            {[-540, -460, -380, -300].map((ry) => <circle key={ry} cx={sx + billow * 0.7 * Math.sin(((ry + 622) / 360) * Math.PI) * 0.9} cy={ry} r={5} fill="none" stroke="#5A4630" strokeWidth={3} />)}
          </g>
        ))}
        <line x1={-266} y1={-262} x2={-330} y2={-120} stroke="#3A2A1C" strokeWidth={4} />
        <line x1={266} y1={-262} x2={330} y2={-130} stroke="#3A2A1C" strokeWidth={4} />
        {/* cargo amphorae stacked on deck */}
        {[-380, -330, -280, 330, 380].map((ax, i) => (
          <g key={ax} transform={`translate(${ax} -150) rotate(${(i % 2 ? 6 : -5)})`}>
            <path d="M -14 -64 L 14 -64 L 12 -54 Q 30 -40 26 0 Q 18 30 0 44 Q -18 30 -26 0 Q -30 -40 -12 -54 Z" fill="#B5683A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M -12 -56 Q -30 -54 -24 -34 M 12 -56 Q 30 -54 24 -34" fill="none" stroke={INK} strokeWidth={4} />
          </g>
        ))}
        {children}
        {/* steering oar at the stern (behind the hull, blade down in the water) */}
        <path d={oar} fill="#8A5A30" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* stern post: rises from the hull and curls forward into a goose head */}
        <path d="M 440 -110 C 500 -190, 560 -300, 520 -380 C 500 -420, 450 -414, 446 -380 C 470 -380, 486 -364, 484 -340 C 480 -290, 440 -200, 400 -120 Z" fill="#7A4E2C" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 446 -380 C 436 -392, 420 -396, 408 -388 C 418 -380, 432 -378, 446 -372 Z" fill="#C9A227" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={462} cy={-388} r={4} fill={INK} />
        {/* the hull */}
        <path d={hull} fill="#7A4E2C" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <g clipPath={`url(#${id}h)`}>
          {[-82, -40, 2, 44, 86].map((py) => <path key={py} d={`M -480 ${py} Q 0 ${py + 14} 480 ${py - 6}`} fill="none" stroke="#5A3A1E" strokeWidth={4} />)}
          {/* bands of wale timbers and a painted stripe */}
          <rect x={-480} y={-120} width={960} height={16} fill="#4A2E18" />
          <path d="M -480 -64 Q 0 -52 480 -70 L 480 -56 Q 0 -38 -480 -50 Z" fill="#9E2B22" opacity={0.85} />
          <path d="M -150 -120 L -150 96 M 150 -120 L 150 96" stroke="#5A3A1E" strokeWidth={3} opacity={0.6} />
        </g>
        {/* wicker screen along the rail */}
        <path d="M -460 -120 L -460 -158 L 440 -168 L 440 -120 Z" fill="#B08A52" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({length: 22}).map((_, i) => <line key={i} x1={-450 + i * 42} y1={-122} x2={-450 + i * 42} y2={-160 - i * 0.45} stroke="#7A5A30" strokeWidth={3} />)}
        <path d="M -460 -140 L 440 -146" stroke="#7A5A30" strokeWidth={3} />
        {/* bow: a short projecting stem and a painted eye */}
        <path d="M -470 -120 C -500 -150, -520 -190, -504 -214 C -486 -196, -476 -160, -456 -128 Z" fill="#7A4E2C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={-400} cy={-84} rx={20} ry={13} fill="#F2E6C8" stroke={INK} strokeWidth={5} />
        <circle cx={-404} cy={-84} r={7} fill={INK} />
      </g>
      {water !== undefined && (
        <g clipPath={`url(#${id}u)`}>
          {/* the part of the hull below the sea surface: hidden under semi-opaque water */}
          <path d={`M ${x - 700} ${water + Math.sin(t * 2.2) * 6} Q ${x - 300} ${water - 12 + Math.sin(t * 2.6) * 6} ${x} ${water + Math.sin(t * 2.2 + 1) * 6} T ${x + 700} ${water} L ${x + 700} ${water + 600} L ${x - 700} ${water + 600} Z`} fill={waterColor} opacity={0.9} />
        </g>
      )}
      {water !== undefined && (
        // foam where the hull meets the water
        <g clipPath={`url(#${id}u)`}>
          <path d={`M ${x - 700} ${water + Math.sin(t * 2.2) * 6} Q ${x - 300} ${water - 12 + Math.sin(t * 2.6) * 6} ${x} ${water + Math.sin(t * 2.2 + 1) * 6} T ${x + 700} ${water}`} fill="none" stroke="#E8F2F5" strokeWidth={7} strokeLinecap="round" opacity={0.8} />
        </g>
      )}
    </g>
  );
};

/** Clay amphora (storage jar) — the cargo thrown overboard in Jonah 1:5. */
export const Amphora: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -14 -64 L 14 -64 L 12 -54 Q 30 -40 26 0 Q 18 30 0 44 Q -18 30 -26 0 Q -30 -40 -12 -54 Z" fill="#B5683A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -12 -56 Q -30 -54 -24 -34 M 12 -56 Q 30 -54 24 -34" fill="none" stroke={INK} strokeWidth={4} />
    <path d="M 10 -40 Q 20 -10 12 20" fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={5} strokeLinecap="round" />
  </g>
);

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
/* ---------- iron chain: links alternate face-on (an oval ring) and edge-on (a thick bar), each with a highlight ---------- */
const Link: React.FC<{x: number; y: number; a: number; face: boolean; L: number}> = ({x, y, a, face, L}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    {face ? (
      <g>
        <ellipse cx={0} cy={0} rx={L * 0.62} ry={L * 0.36} fill="none" stroke={INK} strokeWidth={L * 0.3} />
        <ellipse cx={0} cy={0} rx={L * 0.62} ry={L * 0.36} fill="none" stroke="#5E5A58" strokeWidth={L * 0.18} />
        <path d={`M ${-L * 0.4} ${-L * 0.3} Q 0 ${-L * 0.44} ${L * 0.4} ${-L * 0.3}`} fill="none" stroke="#B8B4AC" strokeWidth={L * 0.07} strokeLinecap="round" />
      </g>
    ) : (
      <g>
        <rect x={-L * 0.7} y={-L * 0.15} width={L * 1.4} height={L * 0.3} rx={L * 0.15} fill="#4A4644" stroke={INK} strokeWidth={L * 0.09} />
        <line x1={-L * 0.5} y1={-L * 0.05} x2={L * 0.5} y2={-L * 0.05} stroke="#A8A49C" strokeWidth={L * 0.06} strokeLinecap="round" />
      </g>
    )}
  </g>
);

/** A chain laid along a list of points (polyline); links follow the line's direction. */
export const ChainAlong: React.FC<{pts: [number, number][]; L?: number}> = ({pts, L = 40}) => {
  const step = L * 1.02;
  const out: React.ReactNode[] = [];
  let carry = 0, n = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    const seg = Math.hypot(x1 - x0, y1 - y0);
    const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    let d = carry;
    while (d < seg) {
      const k = d / seg;
      out.push(<Link key={n} x={x0 + (x1 - x0) * k} y={y0 + (y1 - y0) * k} a={a} face={n % 2 === 0} L={L} />);
      n++;
      d += step;
    }
    carry = d - seg;
  }
  // draw the edge-on links after the rings so they look threaded through them
  const rings = out.filter((_, i) => i % 2 === 0), bars = out.filter((_, i) => i % 2 === 1);
  return <g>{rings}{bars}</g>;
};

/** A short broken piece of chain (a few links), for scattered chains. */
export const ChainBit: React.FC<{x: number; y: number; r?: number; s?: number}> = ({x, y, r = 0, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <ChainAlong pts={[[-60, 0], [-20, 6], [20, 4], [62, -4]]} L={30} />
  </g>
);

/** Iron wall anchor: a plate with a ring, bolted into rock. */
export const Anchor: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-30} y={-40} width={60} height={80} rx={8} fill="#3E3A38" stroke={INK} strokeWidth={6} />
    {[[-18, -28], [18, -28], [-18, 28], [18, 28]].map(([bx, by]) => <circle key={`${bx}${by}`} cx={bx} cy={by} r={5} fill="#8A8680" />)}
    <circle cx={0} cy={0} r={16} fill="none" stroke={INK} strokeWidth={11} />
    <circle cx={0} cy={0} r={16} fill="none" stroke="#6A6662" strokeWidth={6} />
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
