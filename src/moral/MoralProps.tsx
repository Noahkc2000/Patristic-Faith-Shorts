import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';
import {uidOf} from '../props/Nature';
import {Look} from '../characters/Person';
import {geoGraticule10, geoOrthographic, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';


const INK = C.ink;

/* ---------- looks ---------- */
/** Present-day man (the "you" of the argument): short dark hair, no beard, grey-blue hoodie, jeans, white trainers. */
export const MODERN_MAN: Look = {
  skin: '#D8A47A', skinShade: '#BD8A60', robe: '#56687C', robeShade: '#3E4E60', sleeves: 'normal', sleeveColor: '#56687C',
  hair: '#2A1E16', hairStyle: 'short', beard: 'none', modern: {pants: '#2E3E5C', shoes: '#ECECEC', hood: true},
  face: {eyeScale: 1.05, nose: 'button', brow: 0.9},
};
const crowdCols = [['#7A4A3A', '#3A3A44'], ['#3E6A5A', '#2A2A30'], ['#8A7A5A', '#3A4A6A'], ['#5A4A7A', '#2E2E36'], ['#9A5A3A', '#44444E'], ['#4A5A6A', '#30303A']];
export const crowdLook = (i: number): Look => ({
  skin: ['#D8A47A', '#B98A5E', '#E6BC95', '#8A5A3A', '#C99A6E', '#F0C9A0'][i % 6], skinShade: '#A07850',
  robe: crowdCols[i % 6][0], robeShade: crowdCols[i % 6][0], sleeves: 'normal', sleeveColor: crowdCols[i % 6][0],
  hair: ['#2A1E16', '#4A3424', '#1A1410', '#6A4A2A', '#2A2A2A', '#8A6A4A'][i % 6], hairStyle: i % 3 === 1 ? 'bob' : 'short', beard: 'none',
  modern: {pants: crowdCols[i % 6][1], shoes: '#2A2A30', hood: i % 4 === 0},
});

/* ---------- light ---------- */
/** A candle/lamp flame with a soft glow. `s` = size, `o` = how lit (0 = out). */
export const Flame: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; o?: number; glow?: number}> = ({x, y, s = 1, t, seed = 0, o = 1, glow = 1}) => {
  if (o <= 0.01) return null;
  const f = 1 + 0.1 * Math.sin(t * 13 + seed) + 0.06 * Math.sin(t * 23 + seed * 2);
  const sway = Math.sin(t * 7 + seed) * 3;
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) scale(${s * o})`}>
      <defs>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFE7A8" stopOpacity={0.7} /><stop offset="0.4" stopColor="#FFC56A" stopOpacity={0.25} /><stop offset="1" stopColor="#FFB040" stopOpacity={0} /></radialGradient>
      </defs>
      <circle cx={0} cy={-30} r={170 * f * glow} fill={`url(#${id}g)`} />
      <path d={`M 0 0 Q ${16 + sway} ${-26 * f} ${sway * 1.6} ${-74 * f} Q ${-16 + sway} ${-26 * f} 0 0 Z`} fill="#FFB43C" stroke="#E0701A" strokeWidth={2.5} />
      <path d={`M 0 -4 Q ${8 + sway} ${-24 * f} ${sway * 1.3} ${-50 * f} Q ${-8 + sway} ${-24 * f} 0 -4 Z`} fill="#FFF3C4" />
      <ellipse cx={0} cy={-6} rx={4} ry={7} fill="#3A6AB0" opacity={0.5} />
    </g>
  );
};

/** Clay oil lamp (Roman/Byzantine) with its flame. `lit` 0..1. */
export const OilLamp: React.FC<{x: number; y: number; s?: number; t: number; lit?: number; glow?: number}> = ({x, y, s = 1, t, lit = 1, glow = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={70} ry={10} fill="#000" opacity={0.25} />
    <path d="M -60 0 Q -66 -50 0 -54 L 58 -44 Q 76 -40 72 -22 Q 60 0 0 6 Q -54 6 -60 0 Z" fill="#B5643A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -60 0 Q -66 -50 0 -54 L 10 -53 Q -40 -40 -36 4 Q -54 4 -60 0 Z" fill="#000" opacity={0.15} />
    <ellipse cx={-6} cy={-46} rx={22} ry={7} fill="#6A3420" />
    <path d="M -70 -24 Q -96 -30 -92 -8 Q -86 4 -62 -4" fill="none" stroke={INK} strokeWidth={8} />
    <path d="M 40 -38 Q 50 -46 60 -42" stroke="#E8B080" strokeWidth={4} fill="none" />
    <Flame x={64} y={-44} s={0.62} t={t} o={lit} glow={glow} />
  </g>
);

/** A match: stick + head; `flare` 0..1 bursts bright when struck. */
export const Match: React.FC<{x: number; y: number; r?: number; flare: number; t: number}> = ({x, y, r = -30, flare, t}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect x={0} y={-5} width={170} height={10} rx={4} fill="#E3C79A" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={13} ry={10} fill="#7A1F1F" stroke={INK} strokeWidth={4} />
    {flare > 0 && (
      <g>
        <circle cx={-6} cy={0} r={60 + 140 * flare} fill="#FFE7A8" opacity={0.35 * flare} />
        <Flame x={-6} y={6} s={0.5 + flare * 0.5} t={t} seed={3} glow={0.6} />
        {Array.from({length: 12}).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const d = 30 + flare * 90 * (0.6 + random(`ms${i}`) * 0.6);
          return <line key={i} x1={-6 + Math.cos(a) * d * 0.6} y1={Math.sin(a) * d * 0.6} x2={-6 + Math.cos(a) * d} y2={Math.sin(a) * d} stroke="#FFD27A" strokeWidth={4} strokeLinecap="round" opacity={flare} />;
        })}
      </g>
    )}
  </g>
);

/** Beeswax candle in a brass holder. `lit` 0..1, `smoke` 0..1 after it is put out. */
export const Candlestick: React.FC<{x: number; y: number; s?: number; t: number; lit?: number; smoke?: number; glow?: number}> = ({x, y, s = 1, t, lit = 1, smoke = 0, glow = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={12} fill="#000" opacity={0.3} />
    <path d="M -60 0 Q -60 -24 -18 -30 L -14 -120 Q -40 -130 -40 -140 L 40 -140 Q 40 -130 14 -120 L 18 -30 Q 60 -24 60 0 Z" fill="#B08A3A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 10 -120 L 14 -30 Q 50 -24 56 -4" fill="none" stroke="#E0C070" strokeWidth={5} />
    <rect x={-17} y={-330} width={34} height={192} rx={6} fill="#E8D8A8" stroke={INK} strokeWidth={6} />
    <rect x={4} y={-326} width={8} height={184} fill="#fff" opacity={0.35} />
    <path d="M -17 -320 Q -10 -300 -14 -280" stroke="#D8C690" strokeWidth={5} fill="none" />
    <line x1={0} y1={-330} x2={0} y2={-344} stroke={INK} strokeWidth={4} />
    <Flame x={0} y={-340} s={0.75} t={t} o={lit} glow={glow} />
    {smoke > 0.01 && (
      <path d={`M 0 -346 C ${-20 + smoke * 10} ${-400 - smoke * 40}, ${30 - smoke * 20} ${-460 - smoke * 80}, ${-6 + Math.sin(t * 2) * 10} ${-520 - smoke * 160}`} fill="none" stroke="#C8C4CC" strokeWidth={8} strokeLinecap="round" opacity={0.6 * (1 - smoke)} />
    )}
  </g>
);

/* ---------- books ---------- */
/** Old codex seen from the side on a table. open 0 = closed, 1 = open flat. */
export const BookSide: React.FC<{x: number; y: number; s?: number; open: number; glow?: number}> = ({x, y, s = 1, open, glow = 0}) => {
  const a = open * 82; // cover angle
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={190} ry={12} fill="#000" opacity={0.3} />
      {glow > 0 && <ellipse cx={0} cy={-40} rx={200} ry={70} fill="#FFE7A8" opacity={0.35 * glow} />}
      {/* back cover + pages block */}
      <rect x={-170} y={-22} width={340} height={22} rx={4} fill="#5A2A18" stroke={INK} strokeWidth={6} />
      <rect x={-162} y={-40 + open * 18} width={324} height={22 - open * 6} rx={3} fill="#F2E6C8" stroke={INK} strokeWidth={5} />
      {/* front cover rotating about the spine (left) */}
      <g transform={`translate(-170 ${-40 + open * 18}) rotate(${-a})`}>
        <rect x={0} y={-12} width={340} height={14} rx={4} fill="#6A2A18" stroke={INK} strokeWidth={6} />
        <rect x={120} y={-14} width={100} height={6} fill={C.gold} />
      </g>
    </g>
  );
};

/** Big open codex seen from above (overhead). open 0..1 flips the cover; glow lights the pages. */
export const BookTop: React.FC<{x: number; y: number; s?: number; r?: number; open: number; glow: number; t: number}> = ({x, y, s = 1, r = 0, open, glow, t}) => {
  const id = uidOf();
  const cover = Math.cos(open * Math.PI); // 1 = closed over the right page, -1 = flipped onto the left
  const lines = (x0: number) => Array.from({length: 13}).map((_, i) => (
    <path key={i} d={`M ${x0 + 30} ${-250 + i * 38} q ${40 + random(`bl${x0}${i}`) * 30} ${-4} ${200 + random(`bm${x0}${i}`) * 30} 0`} stroke="#5A3A22" strokeWidth={5} strokeLinecap="round" opacity={0.55} fill="none" strokeDasharray={`${18 + random(`bn${i}`) * 20} 9`} />
  ));
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFF4CC" stopOpacity={0.95} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient></defs>
      <rect x={-330} y={-300} width={660} height={600} rx={18} fill="#5A2A18" stroke={INK} strokeWidth={9} />
      <path d="M -310 -284 Q -150 -300 0 -280 L 0 284 Q -150 268 -310 284 Z" fill="#F2E6C8" stroke={INK} strokeWidth={6} />
      <path d="M 310 -284 Q 150 -300 0 -280 L 0 284 Q 150 268 310 284 Z" fill="#F4EAD0" stroke={INK} strokeWidth={6} />
      {lines(-300)}
      {lines(10)}
      <rect x={-290} y={-250} width={60} height={70} fill="#9E2B22" opacity={0.8} />
      <line x1={0} y1={-280} x2={0} y2={284} stroke="#8A6A40" strokeWidth={6} />
      {glow > 0 && <ellipse cx={0} cy={0} rx={420 * (0.6 + glow * 0.6)} ry={360 * (0.6 + glow * 0.6)} fill={`url(#${id}g)`} opacity={glow} style={{mixBlendMode: 'screen'}} />}
      {glow > 0 && Array.from({length: 14}).map((_, i) => {
        const life = (t * 0.4 + random(`bp${i}`)) % 1;
        return <circle key={i} cx={(random(`bx${i}`) - 0.5) * 500} cy={200 - life * 500} r={3 + random(`br${i}`) * 4} fill="#FFF4CC" opacity={glow * Math.sin(life * Math.PI)} />;
      })}
      {/* the front cover, flipping over the spine */}
      {Math.abs(cover) > 0.02 && (
        <g transform={`scale(${cover} 1)`}>
          <rect x={0} y={-300} width={330} height={600} rx={18} fill={cover > 0 ? '#6A2A18' : '#4A1E12'} stroke={INK} strokeWidth={9} />
          {cover > 0 && <g><rect x={70} y={-200} width={190} height={400} rx={10} fill="none" stroke={C.gold} strokeWidth={10} /><rect x={150} y={-130} width={30} height={260} fill={C.gold} /><rect x={110} y={-70} width={110} height={26} fill={C.gold} /><rect x={120} y={-110} width={90} height={18} fill={C.gold} /><rect x={130} y={40} width={70} height={18} fill={C.gold} transform="rotate(-20 165 49)" /></g>}
        </g>
      )}
    </g>
  );
};

/* ---------- argument props ---------- */
const Thumb: React.FC<{up: boolean; col: string}> = ({up, col}) => (
  <g transform={up ? '' : 'rotate(180)'}>
    <path d="M -34 -6 L -14 -6 L -14 40 L -34 40 Z" fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -8 -6 L 6 -40 Q 12 -56 24 -50 Q 32 -44 26 -26 L 22 -10 L 46 -10 Q 60 -8 56 6 L 50 34 Q 46 42 36 42 L -8 42 Z" fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
/** Speech bubble whose thumb spins like a coin (phase in turns: 0..). */
export const OpinionBubble: React.FC<{x: number; y: number; s?: number; phase: number}> = ({x, y, s = 1, phase}) => {
  const c = Math.cos(phase * Math.PI * 2);
  const up = c >= 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -130 -100 Q -130 -150 -80 -150 L 80 -150 Q 130 -150 130 -100 L 130 20 Q 130 70 80 70 L -10 70 L -70 120 L -50 70 L -80 70 Q -130 70 -130 20 Z" fill="#F4F6F8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <g transform={`translate(0 -40) scale(${Math.max(0.06, Math.abs(c))} 1)`}>
        <circle cx={0} cy={0} r={80} fill={up ? '#DDEFE0' : '#F2DADA'} stroke={INK} strokeWidth={6} />
        <Thumb up={up} col={up ? '#6AAA6A' : '#C25A4A'} />
      </g>
    </g>
  );
};

/** Split-flap board: each letter flips through a few random letters before landing (stagger per tile). */
export const SplitFlap: React.FC<{x: number; y: number; from: string; to: string; flipT: number; t: number; s?: number}> = ({x, y, from, to, flipT, t, s = 1}) => {
  const ALPHA = 'ABCDEFGHIKLMNOPRSTUVWYZ';
  const n = Math.max(from.length, to.length);
  const W = 150, H = 200, G = 16;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-(n * (W + G)) / 2 - 30} y={-H / 2 - 30} width={n * (W + G) + 44} height={H + 60} rx={18} fill="#1C2026" stroke={INK} strokeWidth={8} />
      {Array.from({length: n}).map((_, i) => {
        const t0 = flipT + i * 0.07, dur = 0.42;
        const k = (t - t0) / dur;
        let ch = from[i] ?? ' ', next = ch, fold = 0;
        if (k >= 1) ch = next = to[i] ?? ' ';
        else if (k > 0) {
          const steps = 5, st = Math.floor(k * steps);
          ch = st === 0 ? from[i] ?? ' ' : ALPHA[Math.floor(random(`sf${i}${st}`) * ALPHA.length)];
          next = st >= steps - 1 ? to[i] ?? ' ' : ALPHA[Math.floor(random(`sf${i}${st + 1}`) * ALPHA.length)];
          fold = (k * steps) % 1;
        }
        const cx = -(n * (W + G)) / 2 + G / 2 + i * (W + G) + W / 2;
        const isEvil = (k >= 1 ? to : from) === 'EVIL';
        const col = isEvil ? '#E05A4A' : '#F2F2EA';
        const txt = (c: string) => <text x={0} y={52} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={150} fill={col}>{c}</text>;
        return (
          <g key={i} transform={`translate(${cx} 0)`}>
            <defs>
              <clipPath id={`sfTop${i}`}><rect x={-W / 2} y={-H / 2} width={W} height={H / 2} /></clipPath>
              <clipPath id={`sfBot${i}`}><rect x={-W / 2} y={0} width={W} height={H / 2} /></clipPath>
            </defs>
            <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={10} fill="#2C323A" stroke={INK} strokeWidth={5} />
            {/* top half shows the next letter, bottom half the current one, the flap folds over */}
            <g clipPath={`url(#sfTop${i})`}>{txt(fold > 0 ? next : ch)}</g>
            <g clipPath={`url(#sfBot${i})`}>{txt(ch)}</g>
            {fold > 0 && (
              <g transform={`scale(1 ${fold < 0.5 ? 1 - fold * 2 : (fold - 0.5) * 2})`}>
                <rect x={-W / 2} y={fold < 0.5 ? -H / 2 : 0} width={W} height={H / 2} fill="#343B44" />
                <g clipPath={`url(#${fold < 0.5 ? 'sfTop' : 'sfBot'}${i})`}>{txt(fold < 0.5 ? ch : next)}</g>
              </g>
            )}
            <line x1={-W / 2} y1={0} x2={W / 2} y2={0} stroke="#0E1014" strokeWidth={5} />
          </g>
        );
      })}
    </g>
  );
};

/** Rotating DNA double helix. `dissolve` 0..1 breaks it into drifting particles. */
export const DNA: React.FC<{x: number; y: number; h: number; t: number; dissolve?: number; s?: number}> = ({x, y, h, t, dissolve = 0, s = 1}) => {
  const N = 26;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const v = i / (N - 1);
    const py = -h / 2 + v * h;
    const ph = v * Math.PI * 3.2 + t * 2.2;
    const ax = Math.sin(ph) * 110, bx = Math.sin(ph + Math.PI) * 110;
    const front = Math.cos(ph) > 0;
    const d = dissolve;
    const jx = (random(`dn${i}`) - 0.5) * 600 * d, jy = -random(`do${i}`) * 400 * d;
    out.push(
      <g key={i} opacity={1 - d * 0.9} transform={`translate(${jx} ${jy})`}>
        <line x1={ax} y1={py} x2={bx} y2={py} stroke="#8FB8D8" strokeWidth={8} opacity={0.75} strokeLinecap="round" />
        <circle cx={ax} cy={py} r={front ? 18 : 13} fill={front ? '#7FD0E8' : '#4A86B0'} stroke={INK} strokeWidth={4} />
        <circle cx={bx} cy={py} r={front ? 13 : 18} fill={front ? '#4A86B0' : '#E6A86A'} stroke={INK} strokeWidth={4} />
      </g>,
    );
  }
  return <g transform={`translate(${x} ${y}) scale(${s})`}>{out}</g>;
};

/** Running wolf / leaping deer silhouettes (g = gallop phase 0..1 per stride). */
const legs = (pts: [number, number, number][], g: number, col: string) =>
  pts.map(([hx, hy, ph], i) => {
    const a = Math.sin((g + ph) * Math.PI * 2) * 0.7;
    const L1 = 60, L2 = 58;
    const kx = hx + Math.sin(a) * L1, ky = hy + Math.cos(a) * L1;
    const b = a + (Math.sin((g + ph) * Math.PI * 2 + 1.2) * 0.6 - 0.5);
    const fx = kx + Math.sin(b) * L2, fy = ky + Math.cos(b) * L2;
    return <path key={i} d={`M ${hx} ${hy} L ${kx} ${ky} L ${fx} ${fy}`} stroke={col} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
  });
export const WolfSil: React.FC<{x: number; y: number; s?: number; g: number; col?: string; rot?: number}> = ({x, y, s = 1, g, col = '#141820', rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {legs([[-80, 10, 0], [-60, 10, 0.5], [70, 6, 0.25], [90, 6, 0.75]], g, col)}
    <path d="M -130 -20 Q -150 -40 -190 -30 Q -150 -10 -120 6 Q -60 30 40 26 Q 100 24 120 -6 Q 140 -50 110 -60 Q 40 -70 -40 -56 Q -100 -46 -130 -20 Z" fill={col} />
    <path d="M 110 -54 Q 140 -80 168 -70 L 200 -56 Q 214 -48 200 -40 L 170 -36 Q 150 -20 120 -20 Z" fill={col} />
    <path d="M 150 -74 L 156 -100 L 168 -76 Z" fill={col} />
    <circle cx={176} cy={-60} r={4} fill="#E6C65C" />
  </g>
);
export const DeerSil: React.FC<{x: number; y: number; s?: number; g: number; col?: string; rot?: number}> = ({x, y, s = 1, g, col = '#20242C', rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {legs([[-70, 10, 0.1], [-56, 10, 0.6], [62, 8, 0.35], [78, 8, 0.85]], g, col)}
    <path d="M -110 -10 Q -120 -50 -60 -60 Q 20 -66 80 -56 Q 120 -50 116 -10 Q 100 26 0 24 Q -90 26 -110 -10 Z" fill={col} />
    <path d="M -118 -24 Q -140 -30 -138 -46 Q -124 -40 -110 -34 Z" fill="#E8E8E8" opacity={0.8} />
    <path d="M 90 -50 Q 120 -100 130 -140 L 150 -136 Q 146 -96 118 -46 Z" fill={col} />
    <path d="M 130 -140 Q 160 -150 180 -134 L 168 -122 Q 150 -128 140 -118 Z" fill={col} />
    <path d="M 136 -146 Q 120 -200 140 -230 M 132 -180 Q 110 -190 104 -210 M 146 -150 Q 170 -196 196 -210 M 160 -178 Q 182 -176 196 -186" stroke={col} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

/** Spinning globe (continents slide past inside the disc). */
export const Globe: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => {
  const id = uidOf();
  const shift = (t * 90) % 900;
  const land = [[-300, -80, 120, 90], [-120, 60, 90, 120], [60, -120, 160, 80], [240, 40, 110, 100], [420, -60, 140, 110], [600, 80, 90, 70], [780, -100, 120, 90]];
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`${id}c`}><circle cx={0} cy={0} r={r} /></clipPath>
        <radialGradient id={`${id}s`} cx="0.35" cy="0.3"><stop offset="0" stopColor="#7FC4E8" /><stop offset="1" stopColor="#1F4F86" /></radialGradient>
        <radialGradient id={`${id}d`} cx="0.3" cy="0.3"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient>
      </defs>
      <circle cx={0} cy={0} r={r * 1.25} fill="#7FC4E8" opacity={0.12} />
      <circle cx={0} cy={0} r={r} fill={`url(#${id}s)`} />
      <g clipPath={`url(#${id}c)`}>
        {[0, 900].map((o) => land.map(([lx, ly, w, h], i) => {
          const px = lx - shift + o - 300;
          const k = Math.cos(Math.max(-1.5, Math.min(1.5, (px / r) * 1.2)));
          return <ellipse key={`${o}${i}`} cx={px * (0.8 + 0.2 * k)} cy={ly} rx={w * k} ry={h} fill="#6A9A5A" stroke="#3E6A3A" strokeWidth={4} />;
        }))}
        {[-0.6, -0.2, 0.2, 0.6].map((k) => <ellipse key={k} cx={0} cy={0} rx={r * Math.abs(Math.sin(k * Math.PI + t))} ry={r} fill="none" stroke="#fff" strokeOpacity={0.15} strokeWidth={3} />)}
        {[-0.5, 0, 0.5].map((k) => <line key={k} x1={-r} y1={k * r} x2={r} y2={k * r} stroke="#fff" strokeOpacity={0.15} strokeWidth={3} />)}
        <circle cx={0} cy={0} r={r} fill={`url(#${id}d)`} />
      </g>
      <circle cx={0} cy={0} r={r} fill="none" stroke={INK} strokeWidth={8} />
    </g>
  );
};

/** Ancient stone tablet with carved lines, and a scroll leaning on it. */
export const AncientLaw: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={330} rx={300} ry={30} fill="#000" opacity={0.3} />
    <path d="M -210 320 L -210 -220 Q -210 -320 -100 -320 Q 0 -320 0 -250 Q 0 -320 100 -320 Q 210 -320 210 -220 L 210 320 Z" fill="#A8A090" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <line x1={0} y1={-250} x2={0} y2={320} stroke={INK} strokeWidth={6} opacity={0.5} />
    {Array.from({length: 9}).map((_, i) => [-1, 1].map((sd) => (
      <path key={`${i}${sd}`} d={`M ${sd > 0 ? 30 : -180} ${-200 + i * 56} l ${30 + random(`al${i}${sd}`) * 40} 0 m 14 0 l ${30 + random(`am${i}${sd}`) * 50} 0`} stroke="#6A6458" strokeWidth={9} strokeLinecap="round" />
    )))}
    <path d="M 60 -200 L 200 -60 L 140 340" fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={30} />
    <g transform="translate(250 220) rotate(-14)">
      <rect x={-46} y={-150} width={92} height={300} fill="#EAD9AE" stroke={INK} strokeWidth={6} />
      <rect x={-60} y={-170} width={120} height={36} rx={18} fill="#8A5A2B" stroke={INK} strokeWidth={6} />
      <rect x={-60} y={136} width={120} height={36} rx={18} fill="#8A5A2B" stroke={INK} strokeWidth={6} />
      {Array.from({length: 7}).map((_, i) => <line key={i} x1={-30} y1={-110 + i * 36} x2={30} y2={-110 + i * 36} stroke="#7A5A3A" strokeWidth={5} />)}
    </g>
    <circle cx={-120} cy={-120} r={80 + Math.sin(t * 2) * 4} fill="#FFF4CC" opacity={0.08} />
  </g>
);

/** Tall scroll of rules unrolling downward (`unroll` 0..1); `dissolve` 0..1 turns it into rising light. */
export const RuleScroll: React.FC<{x: number; y: number; h: number; unroll: number; dissolve: number; t: number}> = ({x, y, h, unroll, dissolve, t}) => {
  const id = uidOf();
  const len = 60 + (h - 60) * unroll;
  const W = 420;
  // it burns away into light from the bottom up: a glowing edge rises, the paper above stays solid (no transparent ghosting)
  const edge = len + 60 - dissolve * (len + 140);
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={`${id}c`}><rect x={-W / 2} y={0} width={W} height={len} /></clipPath>
        <clipPath id={`${id}e`}><rect x={-W / 2 - 60} y={-80} width={W + 120} height={Math.max(0, edge + 80)} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}e)`}>
        <rect x={-W / 2} y={0} width={W} height={len} fill="#EFE2BE" stroke={INK} strokeWidth={8} />
        <g clipPath={`url(#${id}c)`}>
          {Array.from({length: Math.floor(h / 70)}).map((_, i) => (
            <g key={i} transform={`translate(0 ${60 + i * 70})`}>
              <circle cx={-W / 2 + 46} cy={0} r={12} fill="#9E2B22" />
              <line x1={-W / 2 + 76} y1={0} x2={W / 2 - 40 - random(`rs${i}`) * 90} y2={0} stroke="#6A5034" strokeWidth={10} strokeLinecap="round" />
              <line x1={-W / 2 + 76} y1={24} x2={W / 2 - 100 - random(`rt${i}`) * 80} y2={24} stroke="#6A5034" strokeWidth={6} strokeLinecap="round" opacity={0.5} />
            </g>
          ))}
        </g>
        <rect x={-W / 2 - 30} y={-30} width={W + 60} height={50} rx={25} fill="#8A5A2B" stroke={INK} strokeWidth={8} />
        <rect x={-W / 2 - 30} y={len - 20} width={W + 60} height={50} rx={25} fill="#8A5A2B" stroke={INK} strokeWidth={8} />
      </g>
      {dissolve > 0 && dissolve < 1 && <rect x={-W / 2 - 40} y={edge - 8} width={W + 80} height={16} rx={8} fill="#FFF4CC" />}
      {dissolve > 0 && Array.from({length: 110}).map((_, i) => {
        const py0 = random(`rq${i}`) * (len + 60);
        const born = (len + 60 - py0) / (len + 140); // when the rising edge reaches this point
        const d = Math.max(0, (dissolve - born) / 0.5);
        if (d <= 0 || d >= 1) return null;
        const e = d * d * (3 - 2 * d);
        return <circle key={i} cx={(random(`rp${i}`) - 0.5) * W + Math.sin(t * 2 + i) * 24 * e} cy={py0 - e * (420 + random(`rv${i}`) * 520)} r={3 + random(`rw${i}`) * 6} fill={i % 3 ? '#FFE7A8' : '#FFF8E0'} />;
      })}
    </g>
  );
};

/** Golden plumb line hanging straight from light above. drop 0..1 lowers it. */
export const PlumbLine: React.FC<{x: number; y0: number; len: number; drop: number; t: number}> = ({x, y0, len, drop, t}) => {
  const L = len * drop;
  const sw = drop < 1 ? Math.sin(t * 6) * 6 * (1 - drop) : Math.sin(t * 2) * 1.5;
  return (
    <g>
      <line x1={x} y1={y0} x2={x + sw} y2={y0 + L} stroke="#FFE08A" strokeWidth={5} />
      <line x1={x} y1={y0} x2={x + sw} y2={y0 + L} stroke="#FFF8E0" strokeWidth={2} />
      <g transform={`translate(${x + sw} ${y0 + L})`}>
        <circle cx={0} cy={10} r={60} fill="#FFE08A" opacity={0.2} />
        <path d="M -22 0 L 22 0 L 0 64 Z" fill="#E0BE4A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -6 4 L 6 4 L 0 40 Z" fill="#FFF4CC" />
      </g>
    </g>
  );
};

/** Orthodox church doorway: round arch, warm light inside with icons, a dome and three-bar cross above. */
export const OrthodoxDoor: React.FC<{x: number; y: number; s?: number; glow: number; t: number}> = ({x, y, s = 1, glow, t}) => {
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><radialGradient id={`${id}g`} cy="0.6"><stop offset="0" stopColor="#FFF4CC" /><stop offset="0.6" stopColor="#F2C46D" /><stop offset="1" stopColor="#C98A3A" /></radialGradient></defs>
      {/* wall, dome and cross */}
      <path d="M -420 0 L -420 -700 L 420 -700 L 420 0 Z" fill="#B8A586" stroke={INK} strokeWidth={8} />
      {Array.from({length: 8}).map((_, i) => <line key={i} x1={-420} y1={-90 * i} x2={420} y2={-90 * i} stroke="#9A8A6A" strokeWidth={4} opacity={0.7} />)}
      <path d="M -170 -700 Q -170 -900 0 -930 Q 170 -900 170 -700 Z" fill="#2F5A8A" stroke={INK} strokeWidth={8} />
      <path d="M -120 -720 Q -110 -860 0 -900" fill="none" stroke="#5A86B6" strokeWidth={12} strokeLinecap="round" />
      <g transform="translate(0 -930)">
        <rect x={-7} y={-190} width={14} height={190} fill={C.gold} stroke={INK} strokeWidth={4} />
        <rect x={-28} y={-170} width={56} height={12} fill={C.gold} stroke={INK} strokeWidth={4} />
        <rect x={-48} y={-130} width={96} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
        <rect x={-34} y={-70} width={68} height={12} fill={C.gold} stroke={INK} strokeWidth={4} transform="rotate(-18 0 -64)" />
      </g>
      {/* arched icon over the door */}
      <path d="M -90 -470 L -90 -560 Q 0 -640 90 -560 L 90 -470 Z" fill="#D9B04A" stroke={INK} strokeWidth={6} />
      <circle cx={0} cy={-545} r={22} fill="#E8BC90" stroke={INK} strokeWidth={4} />
      <path d="M -40 -470 Q -36 -510 0 -516 Q 36 -510 40 -470 Z" fill="#8C2A24" stroke={INK} strokeWidth={4} />
      {/* doorway */}
      <path d="M -180 0 L -180 -260 Q -180 -420 0 -420 Q 180 -420 180 -260 L 180 0 Z" fill="#5A4A38" stroke={INK} strokeWidth={9} />
      <path d="M -150 0 L -150 -250 Q -150 -390 0 -390 Q 150 -390 150 -250 L 150 0 Z" fill={`url(#${id}g)`} opacity={0.35 + 0.65 * glow} />
      {/* icons and lamps faintly visible inside */}
      <g opacity={0.25 + 0.35 * glow}>
        {[-90, 0, 90].map((ix, i) => (
          <g key={ix} transform={`translate(${ix} -200)`}>
            <rect x={-34} y={-60} width={68} height={100} fill="#C99A3A" stroke="#7A5A2A" strokeWidth={4} />
            <circle cx={0} cy={-26} r={14} fill="#E8BC90" />
            <path d={`M -22 40 Q -20 -6 0 -10 Q 20 -6 22 40 Z`} fill={i === 1 ? '#8C2A24' : '#1F3A5F'} />
          </g>
        ))}
        {[-60, 60].map((lx) => <g key={lx}><line x1={lx} y1={-390} x2={lx} y2={-330} stroke="#7A5A2A" strokeWidth={3} /><circle cx={lx} cy={-322} r={10} fill="#C83A2A" /><circle cx={lx} cy={-328} r={5 + Math.sin(t * 9 + lx) * 1.5} fill="#FFE08A" /></g>)}
      </g>
      <circle cx={0} cy={-200} r={340 * (0.6 + glow * 0.6)} fill="#FFE7A8" opacity={0.18 * glow} style={{mixBlendMode: 'screen'}} />
    </g>
  );
};

/* ---------- v2 props ---------- */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const LAND = feature(land110 as any, (land110 as any).objects.land) as any;
/** Globe with real continent shapes (Natural Earth, public domain), slow rotation, atmosphere rim. */
export const RealGlobe: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => {
  const id = uidOf();
  const proj = geoOrthographic().rotate([-20 - t * 24, -18]).translate([x, y]).scale(r).clipAngle(90);
  const path = geoPath(proj);
  return (
    <g>
      <defs>
        <radialGradient id={`${id}a`}><stop offset="0.86" stopColor="#7FC4F0" stopOpacity={0} /><stop offset="0.93" stopColor="#9AD4FA" stopOpacity={0.45} /><stop offset="1" stopColor="#9AD4FA" stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}o`} cx="0.38" cy="0.32"><stop offset="0" stopColor="#4A90C8" /><stop offset="1" stopColor="#123A6A" /></radialGradient>
        <radialGradient id={`${id}d`} cx="0.35" cy="0.3"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5} /></radialGradient>
      </defs>
      <circle cx={x} cy={y} r={r * 1.16} fill={`url(#${id}a)`} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}o)`} />
      <path d={path(geoGraticule10()) ?? ''} fill="none" stroke="#fff" strokeOpacity={0.12} strokeWidth={2} />
      <path d={path(LAND) ?? ''} fill="#7AA868" stroke="#3E6A3A" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}d)`} />
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={7} />
    </g>
  );
};

/** Orthodox vigil lamp (lampada): red glass cup on chains, hanging before an icon. `lit` 0..1. */
export const Lampada: React.FC<{x: number; y: number; s?: number; t: number; lit: number}> = ({x, y, s = 1, t, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-34, 0, 34].map((cx) => <line key={cx} x1={cx * 0.2} y1={-260} x2={cx} y2={-40} stroke="#8A6A2A" strokeWidth={3} />)}
    <path d="M -46 -40 L 46 -40 L 40 -30 L -40 -30 Z" fill="#C9A24A" stroke={INK} strokeWidth={5} />
    <path d="M -40 -30 Q -42 30 0 40 Q 42 30 40 -30 Z" fill="#B8221E" stroke={INK} strokeWidth={6} />
    <path d="M -28 -24 Q -30 14 -10 26" fill="none" stroke="#F08A7A" strokeWidth={6} opacity={0.6} />
    <path d="M -8 40 L 8 40 L 4 58 L -4 58 Z" fill="#C9A24A" stroke={INK} strokeWidth={4} />
    {lit > 0.01 && <circle cx={0} cy={0} r={60 + 30 * lit} fill="#FF6A4A" opacity={0.18 * lit} />}
    <Flame x={0} y={-30} s={0.42} t={t} o={lit} glow={0.9} />
  </g>
);

/** An icon of Christ on the wall (gold ground, red/blue robes, no halo). */
export const WallIcon: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-90} y={-120} width={180} height={240} rx={6} fill="#5A3A1E" stroke={INK} strokeWidth={7} />
    <rect x={-76} y={-106} width={152} height={212} fill="#D9B04A" />
    <path d="M -56 106 Q -58 10 0 -2 Q 58 10 56 106 Z" fill="#8C2A24" />
    <path d="M -56 106 Q -60 30 -10 6 L 30 106 Z" fill="#1F3A5F" />
    <circle cx={0} cy={-40} r={30} fill="#E8BC90" />
    <path d="M -30 -46 Q -32 -76 0 -78 Q 32 -76 30 -46 L 30 -10 Q 24 -40 0 -44 Q -24 -40 -30 -10 Z" fill="#4A3224" />
    <path d="M -18 -18 Q 0 6 18 -18 Q 10 -4 0 -2 Q -10 -4 -18 -18 Z" fill="#4A3224" />
  </g>
);

/** Two-hand grip on a lamp: a clay oil lamp held by its ring handle. */
export const HeldLamp: React.FC<{t: number; lit?: number}> = ({t, lit = 1}) => (
  <g transform="translate(46 -8) scale(0.62)">
    <path d="M -60 0 Q -66 -50 0 -54 L 58 -44 Q 76 -40 72 -22 Q 60 0 0 6 Q -54 6 -60 0 Z" fill="#B5643A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <ellipse cx={-6} cy={-46} rx={22} ry={7} fill="#6A3420" />
    <path d="M -64 -26 Q -100 -36 -94 -6 Q -86 8 -62 -4" fill="none" stroke={INK} strokeWidth={10} />
    <path d="M -64 -26 Q -100 -36 -94 -6 Q -86 8 -62 -4" fill="none" stroke="#B5643A" strokeWidth={5} />
    <Flame x={64} y={-44} s={0.62} t={t} o={lit} glow={0.8} />
  </g>
);
