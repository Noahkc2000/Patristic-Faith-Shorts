/* Sets + HUD for "The War Over One Pig". Outdoor places use the FX kit (TimeSky, CloudBank, Ridges, FresnelWater):
   San Juan Island's open prairie above Griffin Bay, with the snow-capped Olympic Mountains across the strait to the south.
   The map follows the real geography: Vancouver Island (Victoria) to the west, the mainland (Washington Territory) to the
   east, San Juan Island between Haro Strait (the US claim line) and Rosario Strait (the British claim line); English Camp
   at the north-west end (Garrison Bay), American Camp at the south-east end. The 1872 award = the Haro Strait line. */
import React from 'react';
import {Img, staticFile} from 'remotion';
import {INK, shade} from '../Stick';
import {TimeSky, CloudBank, Ridges, SKY, type TimeOfDay} from '../../fx/Sky';
import {FresnelWater} from '../../fx/Water';
import {WavingFlag, Tent} from './PigProps';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

// ───────────────────────── outdoor backdrop ─────────────────────────
/** Sky + clouds + the Olympic Mountains + the sea of the strait from `horizon` down. */
export const SeaBackdrop: React.FC<{t: number; tod: TimeOfDay; horizon: number; sunX?: number; sunY?: number; seed: string; grey?: number}> = ({t, tod, horizon, sunX = 820, sunY, seed}) => {
  const P = SKY[tod];
  return (
    <g>
      <TimeSky tod={tod} t={t} horizon={horizon} sunX={sunX} sunY={sunY ?? horizon - 380} sunR={40} seed={seed} />
      <CloudBank tod={tod} t={t} y={horizon - 640} n={4} s={1.1} sunX={sunX} wind={6} depth={0.3} seed={seed + 'c1'} />
      <CloudBank tod={tod} t={t} y={horizon - 300} n={5} s={0.7} sunX={sunX} wind={4} depth={0.7} seed={seed + 'c2'} o={0.85} />
      <Ridges y={horizon - 6} layers={2} amp={230} spacing={14} near={shade(P.haze, -0.25)} haze={P.horizon} sunX={sunX} kind="mountains" snowLine={0.3} seed={seed + 'r'} />
      <FresnelWater t={t} tod={tod} yH={horizon} sunX={sunX} deep="#18405A" seed={seed + 'w'} />
    </g>
  );
};

/** Grass land: a filled region whose top edge is `top(x)`; swaying tufts along the edge and scattered below. */
export const Meadow: React.FC<{t: number; top: (x: number) => number; x0?: number; x1?: number; col?: string; dark?: string; seed?: number; tufts?: number; flowers?: boolean; bottom?: number}> = ({t, top, x0 = -300, x1 = 1380, col = '#7E9A4A', dark = '#5A7434', seed = 1, tufts = 60, flowers = true, bottom = 2300}) => {
  const N = 40;
  const pts = Array.from({length: N + 1}, (_, k) => {
    const x = x0 + ((x1 - x0) * k) / N;
    return `${x} ${top(x)}`;
  });
  const gid = `mg${seed}`;
  return (
    <g>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(col, 0.1)} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
      </defs>
      <path d={`M ${pts.join(' L ')} L ${x1} ${bottom} L ${x0} ${bottom} Z`} fill={`url(#${gid})`} stroke={INK} strokeWidth={4} />
      {Array.from({length: tufts}, (_, i) => {
        const x = x0 + hash(i * 7 + seed) * (x1 - x0);
        const ty = top(x);
        const y = ty + 6 + hash(i * 13 + seed) * Math.min(700, bottom - ty - 10);
        const sz = 0.6 + ((y - ty) / 700) * 0.9;
        const sw = Math.sin(t * 1.7 + x * 0.01) * 6 * sz;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sz})`}>
            <path d={`M -10 0 Q -12 -16 ${-14 + sw} -30 M 0 0 Q 0 -20 ${sw} -40 M 10 0 Q 12 -16 ${14 + sw} -28`} stroke={shade(dark, -0.1)} strokeWidth={4} fill="none" strokeLinecap="round" />
            {flowers && i % 5 === 0 && <circle cx={sw} cy={-42} r={5} fill={i % 10 === 0 ? '#F2D24A' : '#F4F0F6'} stroke={INK} strokeWidth={1.5} />}
          </g>
        );
      })}
    </g>
  );
};

/** A line of Douglas firs (dark conifers) along a ridge. */
export const FirLine: React.FC<{y: number; x0?: number; x1?: number; s?: number; col?: string; seed?: number; t: number}> = ({y, x0 = -100, x1 = 1180, s = 1, col = '#2E4A34', seed = 1, t}) => {
  const n = Math.round((x1 - x0) / (60 * s));
  return (
    <g>
      {Array.from({length: n}, (_, k) => {
        const x = x0 + k * 60 * s + hash(k + seed) * 30 * s;
        const h = (180 + hash(k * 3 + seed) * 140) * s;
        const w = h * 0.32;
        const sw = Math.sin(t * 0.8 + k) * 2;
        return (
          <g key={k} transform={`translate(${x} ${y}) skewX(${sw})`}>
            <path d={`M 0 ${-h} L ${w * 0.5} ${-h * 0.55} L ${w * 0.3} ${-h * 0.55} L ${w * 0.75} ${-h * 0.15} L ${w * 0.15} ${-h * 0.15} L ${w * 0.15} 0 L ${-w * 0.15} 0 L ${-w * 0.15} ${-h * 0.15} L ${-w * 0.75} ${-h * 0.15} L ${-w * 0.3} ${-h * 0.55} L ${-w * 0.5} ${-h * 0.55} Z`} fill={shade(col, (hash(k + seed * 9) - 0.5) * 0.15)} stroke={shade(col, -0.35)} strokeWidth={3} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

// ───────────────────────── THE CLOCK: the arms counter ─────────────────────────
/** Top-left tally card: "OVER: 1 PIG" header with the pig's head, MEN and WARSHIPS rows, and a SHOTS row (shown when
    `shots` is a number). Each value bumps + flashes red when it rises; `goldShots` turns the zero gold (the punchline). */
export const ArmsCounter: React.FC<{t: number; men: number; ships: number; shots: number | null; menAge: number; shipAge: number; shotAge: number; pigAge: number; grey?: number; goldShots?: boolean; dim?: number}> = ({t, men, ships, shots, menAge, shipAge, shotAge, pigAge, grey = 0, goldShots = false, dim = 0}) => {
  const x0 = 34, y0 = 150, w = 300;
  const rows = shots === null ? 2 : 3;
  const h = 96 + rows * 62;
  const bump = (age: number) => (age >= 0 && age < 0.3 ? 1 + 0.22 * Math.sin((age / 0.3) * Math.PI) : 1);
  const flash = (age: number) => age >= 0 && age < 0.5 && Math.floor(age * 10) % 2 === 0;
  const row = (i: number, label: string, val: string, age: number, gold = false) => {
    const y = y0 + 96 + i * 62;
    const red = flash(age);
    return (
      <g key={label}>
        <rect x={x0 + 12} y={y - 2} width={w - 24} height={54} rx={10} fill={gold ? '#FFF3C4' : '#FFFDF6'} stroke={red ? '#D93A2B' : '#D8CFC0'} strokeWidth={red ? 4 : 2.5} />
        <text x={x0 + 26} y={y + 34} fontFamily="Montserrat" fontWeight={800} fontSize={20} letterSpacing={2.5} fill="#7A7076">{label}</text>
        <g transform={`translate(${x0 + w - 26} ${y + 40}) scale(${bump(age)})`}>
          <text x={0} y={0} textAnchor="end" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill={red ? '#D93A2B' : gold ? '#B8860B' : '#241A28'}>{val}</text>
        </g>
      </g>
    );
  };
  const pb = bump(pigAge);
  return (
    <g style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}} opacity={1 - dim * 0.5}>
      <rect x={x0 + 6} y={y0 + 8} width={w} height={h} rx={16} fill="#120A14" opacity={0.3} />
      <rect x={x0} y={y0} width={w} height={h} rx={16} fill="#F4EEE0" stroke={INK} strokeWidth={5} />
      <path d={`M ${x0 + 2.5} ${y0 + 84} L ${x0 + 2.5} ${y0 + 16} Q ${x0 + 2.5} ${y0 + 2.5} ${x0 + 16} ${y0 + 2.5} L ${x0 + w - 16} ${y0 + 2.5} Q ${x0 + w - 2.5} ${y0 + 2.5} ${x0 + w - 2.5} ${y0 + 16} L ${x0 + w - 2.5} ${y0 + 84} Z`} fill="#2A1F2E" />
      <g transform={`translate(${x0 + 58} ${y0 + 44}) scale(${pb})`}>
        {/* the pig's head (black, white snout) */}
        <path d="M -24 -14 Q -34 -36 -16 -32 L -10 -20 Z M 24 -14 Q 34 -36 16 -32 L 10 -20 Z" fill="#3A3442" stroke="#F4EEE0" strokeWidth={2.5} />
        <circle r={26} fill="#3A3442" stroke="#F4EEE0" strokeWidth={3} />
        <ellipse cx={0} cy={8} rx={11} ry={8} fill="#E8C8C4" />
        <circle cx={-4} cy={8} r={2.2} fill={INK} />
        <circle cx={4} cy={8} r={2.2} fill={INK} />
        <circle cx={-10} cy={-6} r={3.5} fill="#FFFFFF" />
        <circle cx={10} cy={-6} r={3.5} fill="#FFFFFF" />
      </g>
      <text x={x0 + 98} y={y0 + 38} fontFamily="Montserrat" fontWeight={800} fontSize={17} letterSpacing={3} fill="#B8AEB4">OVER:</text>
      <text x={x0 + 98} y={y0 + 70} fontFamily="Montserrat" fontWeight={800} fontSize={30} letterSpacing={1} fill="#FFD93B">1 PIG</text>
      {row(0, 'MEN', fmt(men), menAge)}
      {row(1, 'WARSHIPS', fmt(ships), shipAge)}
      {shots !== null && row(2, 'SHOTS', String(shots), shotAge, goldShots)}
    </g>
  );
};

// ───────────────────────── the map ─────────────────────────
const VI = 'M -200 120 L 330 140 Q 380 240 372 380 Q 360 520 386 640 Q 398 760 352 860 Q 330 960 300 1030 Q 250 1100 150 1110 Q 40 1130 -200 1150 Z';
const MAIN = 'M 1280 120 L 860 150 Q 830 260 850 380 Q 880 470 830 560 Q 810 660 860 760 Q 880 860 830 960 Q 800 1060 870 1150 Q 920 1220 1000 1240 L 1280 1260 Z';
const OLY = 'M -200 1540 Q 100 1500 380 1520 Q 640 1540 860 1500 Q 1060 1470 1280 1500 L 1280 2200 L -200 2200 Z';
export const SJI = 'M 438 752 Q 476 732 512 748 Q 548 772 566 820 Q 590 880 618 950 Q 648 1020 632 1074 Q 610 1094 576 1076 Q 548 1052 520 1000 Q 490 950 462 900 Q 436 850 428 800 Q 426 768 438 752 Z';
const ISLES = [
  'M 610 640 Q 650 610 700 630 Q 760 640 772 690 Q 760 740 720 760 Q 690 800 650 780 Q 620 740 628 700 Q 600 680 610 640 Z', // Orcas
  'M 650 860 Q 690 840 720 870 Q 748 920 742 980 Q 726 1040 700 1050 Q 670 1020 664 960 Q 646 910 650 860 Z', // Lopez
  'M 560 700 Q 590 690 600 720 Q 596 750 572 752 Q 552 734 560 700 Z', // Shaw
];
export const HARO = 'M 402 120 Q 404 400 404 640 Q 404 860 410 1040 Q 412 1200 380 1320 Q 200 1340 -200 1344';
export const ROSARIO = 'M 812 120 Q 808 400 800 640 Q 790 860 792 1040 Q 790 1200 640 1300 Q 420 1338 -200 1352';

export type MapState = {
  t: number;
  haro: number; // 0..1 the US line draws on
  rosario: number; // 0..1 the British line draws on
  both: number; // 0..1 the island stripes red/blue ("both claim")
  flags: number; // 0..1 the two flag pins on the island
  camps: number; // 0..1 the two camps appear
  award: number; // 0..1 the 1872 award: the Haro line glows, the island turns blue, the British pin leaves
  labels?: boolean;
};
/** Illustrated map of the San Juan dispute (parchment land, blue water). */
export const IslandMap: React.FC<MapState> = ({t, haro, rosario, both, flags, camps, award, labels = true}) => {
  const lineLen = 1600;
  const islandFill = award > 0 ? `rgba(70,110,190,${0.55 * easeOut(award)})` : 'none';
  const stripe = Math.floor(t * 4) % 2 === 0;
  return (
    <g>
      <defs>
        <pattern id="pigstripes" width="36" height="36" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="18" height="36" fill={stripe ? '#C8302A' : '#2E4E9A'} />
          <rect x="18" width="18" height="36" fill={stripe ? '#2E4E9A' : '#C8302A'} />
        </pattern>
        <radialGradient id="pigsea" cx="0.5" cy="0.45" r="0.7"><stop offset="0" stopColor="#A9D0E0" /><stop offset="1" stopColor="#7FAEC6" /></radialGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#pigsea)" />
      {/* soft wave hatching */}
      {Array.from({length: 26}, (_, k) => <path key={k} d={`M ${-200 + (k % 5) * 280 + (Math.floor(k / 5) % 2) * 140} ${200 + Math.floor(k / 5) * 300} q 20 -12 40 0 q 20 12 40 0`} stroke="#E8F4FA" strokeWidth={3} fill="none" opacity={0.6} />)}
      {[VI, MAIN, OLY].map((d, i) => <path key={i} d={d} fill="#E8DCB8" stroke="#5A4A3A" strokeWidth={5} strokeLinejoin="round" />)}
      {ISLES.map((d, i) => <path key={i} d={d} fill="#E2D4AC" stroke="#5A4A3A" strokeWidth={4} strokeLinejoin="round" />)}
      {/* hills on the land */}
      {[[150, 500], [220, 800], [80, 700], [1000, 400], [960, 800], [1050, 1000], [200, 1700], [700, 1720], [500, 1650]].map(([x, y], i) => <path key={i} d={`M ${x - 40} ${y} l 22 -30 l 14 14 l 18 -24 l 26 40`} stroke="#9A8A62" strokeWidth={4} fill="none" strokeLinejoin="round" />)}
      {/* San Juan Island */}
      <path d={SJI} fill="#F0E4C0" stroke="#5A4A3A" strokeWidth={5} strokeLinejoin="round" />
      {both > 0 && award < 1 && <path d={SJI} fill="url(#pigstripes)" opacity={0.55 * easeOut(both) * (1 - award)} />}
      {award > 0 && <path d={SJI} fill={islandFill} stroke="#2E4E9A" strokeWidth={6 * easeOut(award)} />}
      {/* claim lines */}
      {rosario > 0 && <path d={ROSARIO} stroke="#C8302A" strokeWidth={9} fill="none" strokeDasharray={`${lineLen * rosario} ${lineLen * 2}`} strokeLinecap="round" opacity={1 - award * 0.75} />}
      {rosario > 0 && <path d={ROSARIO} stroke="#FFFFFF" strokeWidth={3} fill="none" strokeDasharray="14 18" opacity={0.7 * rosario * (1 - award)} />}
      {haro > 0 && <path d={HARO} stroke="#2E4E9A" strokeWidth={9 + award * 5} fill="none" strokeDasharray={`${lineLen * haro} ${lineLen * 2}`} strokeLinecap="round" />}
      {haro > 0 && <path d={HARO} stroke="#FFFFFF" strokeWidth={3} fill="none" strokeDasharray="14 18" opacity={0.7 * haro} />}
      {award > 0 && <path d={HARO} stroke="#FFD93B" strokeWidth={22} fill="none" opacity={0.35 * Math.sin(clamp(award, 0, 1) * Math.PI) + 0.1 * easeOut(award)} />}
      {labels && (
        <g fontFamily="Montserrat" fontWeight={800} fill="#4A3A2E">
          <text x={96} y={760} textAnchor="middle" fontSize={34} letterSpacing={3} transform="rotate(-80 96 760)">VANCOUVER ISLAND</text>
          <text x={1010} y={640} textAnchor="middle" fontSize={30} letterSpacing={3} transform="rotate(84 1010 640)">WASHINGTON TERRITORY</text>
          <circle cx={292} cy={1040} r={10} fill="#C8302A" stroke={INK} strokeWidth={3} />
          <text x={300} y={1086} textAnchor="middle" fontSize={26} letterSpacing={2}>VICTORIA</text>
          {camps <= 0 && <text x={545} y={1140} textAnchor="middle" fontSize={27} letterSpacing={2} fill="#241A28">SAN JUAN ISLAND</text>}
        </g>
      )}
      {labels && rosario > 0.5 && <g opacity={(rosario - 0.5) * 2 * (1 - award)}><rect x={566} y={494} width={224} height={52} rx={10} fill="#C8302A" stroke={INK} strokeWidth={3} /><text x={678} y={530} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} letterSpacing={1.5} fill="#FFFFFF">BRITAIN'S LINE</text></g>}
      {labels && haro > 0.5 && <g opacity={(haro - 0.5) * 2}><rect x={140} y={574} width={250} height={52} rx={10} fill="#2E4E9A" stroke={INK} strokeWidth={3} /><text x={265} y={610} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} letterSpacing={1.5} fill="#FFFFFF">AMERICA'S LINE</text></g>}
      {/* flag pins on the island */}
      {flags > 0 && (
        <g>
          <g transform={`translate(${490} ${880 - (1 - easeOut(flags)) * 80})`} opacity={award > 0 ? 1 - easeOut(award * 1.6) : 1}>
            <g transform={`translate(0 ${-award * 220}) rotate(${-award * 40})`}><WavingFlag x={0} y={0} t={t} kind="union" id="mpU" pole={120} W={96} s={1} flip /></g>
          </g>
          <g transform={`translate(${590} ${1010 - (1 - easeOut(flags)) * 80})`}>
            <WavingFlag x={0} y={0} t={t} kind="us" id="mpA" pole={120 + award * 30} W={96} s={1 + award * 0.3} />
          </g>
        </g>
      )}
      {/* the two camps (1860–1872) */}
      {camps > 0 && (
        <g opacity={easeOut(camps)}>
          <g transform={`translate(468 800) scale(${0.32 * easeOut(camps)})`}><Tent x={0} y={0} t={t} seed={2} /></g>
          <g transform={`translate(612 1050) scale(${0.32 * easeOut(camps)})`}><Tent x={0} y={0} t={t} seed={5} /></g>
          <g transform="translate(330 738)"><rect x={-118} y={-30} width={236} height={46} rx={9} fill="#B3302A" stroke={INK} strokeWidth={3} /><text x={0} y={2} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={22} letterSpacing={1.5} fill="#FFFFFF">ENGLISH CAMP</text></g>
          <g transform="translate(612 1110)"><rect x={-132} y={-30} width={264} height={46} rx={9} fill="#1E2A4E" stroke={INK} strokeWidth={3} /><text x={0} y={2} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={22} letterSpacing={1.5} fill="#FFFFFF">AMERICAN CAMP</text></g>
        </g>
      )}
      {/* compass */}
      <g transform="translate(930 1700)">
        <circle r={56} fill="#F4EEE0" stroke="#5A4A3A" strokeWidth={4} />
        <path d="M 0 -48 L 12 0 L 0 48 L -12 0 Z" fill="#5A4A3A" />
        <path d="M 0 -48 L 12 0 L -12 0 Z" fill="#C8302A" />
        <text x={0} y={-60} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} fill="#5A4A3A">N</text>
      </g>
    </g>
  );
};

// ───────────────────────── the Kaiser's study (Berlin, 1872) ─────────────────────────
export const PalaceRoom: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={1800} fill="#6E1E26" />
    {Array.from({length: 9}, (_, i) => Array.from({length: 12}, (_, j) => (
      <path key={i + '-' + j} d={`M ${-120 + i * 160 + (j % 2) * 80} ${-40 + j * 130} q 20 -30 0 -60 q -20 30 0 60 Z`} fill="#842A32" opacity={0.8} />
    )))}
    <rect x={-300} y={1080} width={1680} height={40} fill="#4A1218" />
    <rect x={-300} y={1120} width={1680} height={500} fill="#5A1A20" />
    {/* tall window with curtains */}
    <rect x={700} y={250} width={300} height={700} fill="#C8D8E4" stroke="#C9962E" strokeWidth={10} />
    <path d="M 850 250 L 850 950 M 700 600 L 1000 600" stroke="#C9962E" strokeWidth={8} />
    <path d="M 680 230 Q 720 600 690 980 L 640 980 Q 660 600 630 230 Z M 1020 230 Q 980 600 1010 980 L 1060 980 Q 1040 600 1070 230 Z" fill="#2E3E6A" stroke={INK} strokeWidth={4} />
    {/* gilt-framed painting */}
    <rect x={80} y={300} width={380} height={300} fill="#C9962E" stroke={INK} strokeWidth={6} />
    <rect x={104} y={324} width={332} height={252} fill="#5A6A4A" />
    <path d="M 104 520 Q 200 440 300 500 Q 380 450 436 490 L 436 576 L 104 576 Z" fill="#3A4A30" />
    <circle cx={380} cy={380} r={26} fill="#E8D8A0" opacity={0.7} />
    <rect x={-300} y={1500} width={1680} height={600} fill="#3A2418" />
  </g>
);

/** A writing desk seen from the front (top surface + front panel). Origin = floor centre. */
export const Desk: React.FC<{x: number; y: number; w?: number; h?: number; depth?: number}> = ({x, y, w = 760, h = 300, depth = 70}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={4} rx={w * 0.55} ry={16} fill="#120A08" opacity={0.3} />
    <path d={`M ${-w / 2 + 30} ${-h - depth} L ${w / 2 - 30} ${-h - depth} L ${w / 2} ${-h} L ${-w / 2} ${-h} Z`} fill="#6A3E22" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${-w / 2 + 50} ${-h - depth * 0.55} L ${w / 2 - 50} ${-h - depth * 0.55}`} stroke="#8A5A32" strokeWidth={3} opacity={0.6} />
    <rect x={-w / 2} y={-h} width={w} height={h} fill="#4A2814" stroke={INK} strokeWidth={5} />
    <rect x={-w / 2 + 30} y={-h + 30} width={w - 60} height={h - 60} rx={6} fill="none" stroke="#C9962E" strokeWidth={4} />
    <circle cx={0} cy={-h / 2} r={14} fill="#C9962E" stroke={INK} strokeWidth={3} />
  </g>
);

// ───────────────────────── a Blender plate (the 1859 parlour) ─────────────────────────
export const Plate: React.FC<{src: string}> = ({src}) => (
  <foreignObject x={0} y={0} width={1080} height={1920}>
    <Img src={staticFile(src)} style={{width: 1080, height: 1920, display: 'block'}} />
  </foreignObject>
);
