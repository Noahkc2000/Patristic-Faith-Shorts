/* Story props for "the bats that burned their own base": the cave, the newspaper, the blueprint, the 1940s olive-green
   mailbox, the flying envelope over a map, the White House memo, the lab bench, the fridge of sleeping bats, the bomb casing
   cut away, the New Mexico map, the project file, coins. Clean 2D vector, ink outlines, one soft shade per colour. */
import React from 'react';
import {INK, LIMB, shade, mix, Mitten} from '../Stick';
import {Bat, Zzz} from './Bat';
import {hash} from './BaseSet';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);

/** A forearm entering from off-screen: sleeve, white cuff, mitten hand at `wrist` pointing along the arm. */
export const ArmIn: React.FC<{from: [number, number]; wrist: [number, number]; sleeve: string; cuff?: string; s?: number; shape?: 'fist' | 'open' | 'point' | 'hold'}> = ({from, wrist, sleeve, cuff = '#F4F1EA', s = 2.6, shape = 'fist'}) => {
  const dx = wrist[0] - from[0], dy = wrist[1] - from[1];
  const len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx), deg = (ang * 180) / Math.PI;
  const wd = 30 * s;
  return (
    <g>
      <g transform={`translate(${from[0]} ${from[1]}) rotate(${deg})`}>
        <rect x={-60} y={-wd / 2} width={len + 60 - 12 * s} height={wd} rx={wd * 0.3} fill={sleeve} stroke={INK} strokeWidth={5} />
        <rect x={len - 22 * s} y={-wd * 0.42} width={13 * s} height={wd * 0.84} rx={5} fill={cuff} stroke={INK} strokeWidth={4} />
      </g>
      <Mitten W={[wrist[0], wrist[1]]} ang={ang} shape={shape} s={s} color={LIMB} />
    </g>
  );
};

// ───────── the cave at dusk, bats pouring out in a swirl ─────────
export const CaveScene: React.FC<{t: number; out: number}> = ({t, out}) => {
  // out: 0..1 how many bats are already streaming
  const rock = '#7A6A62', rockDk = '#4E423F', rockHi = '#A8968A';
  const n = 46;
  return (
    <g>
      <defs>
        <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2F7F7A" />
          <stop offset="0.55" stopColor="#9CC7B8" />
          <stop offset="1" stopColor="#F3DFC1" />
        </linearGradient>
        <radialGradient id="cavein" cx="0.5" cy="0.62" r="0.6">
          <stop offset="0" stopColor="#0E0A10" />
          <stop offset="1" stopColor="#2A2026" />
        </radialGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={1400} fill="url(#dusk)" />
      {/* far ridge */}
      <path d="M -200 980 L 60 860 L 220 900 L 420 820 L 640 880 L 900 800 L 1280 900 L 1280 1200 L -200 1200 Z" fill="#B8A090" />
      <path d="M -200 1040 L 140 950 L 380 1000 L 700 930 L 1280 1010 L 1280 1200 L -200 1200 Z" fill="#A08676" />
      {/* the rock hill with the cave mouth */}
      <path d="M -200 2200 L -200 760 Q 80 560 380 600 Q 640 520 900 640 Q 1120 720 1280 700 L 1280 2200 Z" fill={rock} stroke={INK} strokeWidth={6} />
      <path d="M -120 780 Q 120 620 380 650 Q 600 590 860 690" stroke={rockHi} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* cave mouth */}
      <path d="M 210 1420 Q 190 1080 360 960 Q 540 860 730 970 Q 900 1090 880 1420 Z" fill="url(#cavein)" stroke={INK} strokeWidth={7} />
      {/* stalactites */}
      {[[300, 1010, 40], [380, 960, 60], [470, 930, 46], [560, 926, 70], [650, 945, 50], [740, 990, 42]].map(([sx, sy, h], i) => (
        <path key={i} d={`M ${sx - 22} ${sy} L ${sx} ${sy + h} L ${sx + 22} ${sy} Z`} fill={rockDk} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      ))}
      {/* rocks + texture */}
      {[[90, 1300, 1.2], [980, 1250, 1], [140, 1620, 1.6], [960, 1640, 1.3]].map(([rx, ry, sc], i) => (
        <g key={i} transform={`translate(${rx} ${ry}) scale(${sc})`}>
          <path d="M -70 20 Q -80 -30 -30 -46 Q 20 -66 60 -30 Q 86 0 70 20 Z" fill={shade(rock, -0.08)} stroke={INK} strokeWidth={5} />
          <path d="M -40 -30 Q -10 -46 20 -40" stroke={rockHi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      ))}
      <path d="M -200 1460 Q 300 1400 540 1430 Q 820 1450 1280 1400 L 1280 2200 L -200 2200 Z" fill="#8E7C6E" stroke={INK} strokeWidth={6} />
      {/* bats: a spiral stream rising out of the mouth into the sky */}
      {Array.from({length: n}, (_, i) => {
        const q = ((t * 0.32 + i / n) % 1);
        if (i / n > out) return null;
        const ang = q * Math.PI * 3.2 + i * 0.4;
        const rad = 40 + q * 300;
        const bx = 540 + Math.cos(ang) * rad * 1.1 + Math.sin(i) * 30;
        const by = 1180 - q * 1050 + Math.sin(ang) * rad * 0.25;
        const sc = 0.16 + q * 0.22 + hash(i) * 0.05;
        return <Bat key={i} x={bx} y={by} s={sc} t={t} seed={i + 3} mode="fly" flapRate={6 + hash(i) * 3} rot={Math.cos(ang) * 20} dim={q < 0.15 ? 0.5 : 0} />;
      })}
    </g>
  );
};

// ───────── the newspaper on a doorstep (plain grey, no gag) ─────────
export const NewspaperScene: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#8E8E8E" />
    {/* door bottom + frame */}
    <rect x={160} y={-200} width={760} height={1000} fill="#6F6F6F" stroke={INK} strokeWidth={6} />
    {[0, 1].map((k) => <rect key={k} x={220 + k * 330} y={120} width={300} height={560} rx={8} fill="#666" stroke={INK} strokeWidth={4} />)}
    <rect x={120} y={800} width={840} height={60} fill="#9A9A9A" stroke={INK} strokeWidth={6} />
    <rect x={60} y={860} width={960} height={90} fill="#A6A6A6" stroke={INK} strokeWidth={6} />
    <rect x={-200} y={950} width={1480} height={1300} fill="#7C7C7C" />
    {/* milk bottle (detail) */}
    <g transform="translate(860 860)">
      <path d="M -24 0 L -24 -70 Q -24 -90 -12 -100 L -12 -120 L 12 -120 L 12 -100 Q 24 -90 24 -70 L 24 0 Z" fill="#F2F2F2" stroke={INK} strokeWidth={4.5} />
      <rect x={-13} y={-128} width={26} height={12} fill="#BDBDBD" stroke={INK} strokeWidth={3} />
    </g>
    {/* the paper, folded, lying on the step at a slight angle */}
    <g transform={`translate(520 905) rotate(-4)`}>
      <path d="M -320 40 L 300 40 L 320 -330 L -300 -330 Z" fill="#000" opacity={0.18} transform="translate(10 12)" />
      <path d="M -320 40 L 300 40 L 320 -330 L -300 -330 Z" fill="#ECECEA" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <text x={0} y={-282} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={38} fill="#2A2A2A">THE DAILY COURIER</text>
      <path d="M -290 -262 L 296 -262 M -290 -254 L 296 -254" stroke="#2A2A2A" strokeWidth={3} />
      <text x={0} y={-176} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={74} letterSpacing={-1} fill="#1A1A1A">PEARL HARBOR</text>
      <text x={0} y={-90} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={74} letterSpacing={-1} fill="#1A1A1A">ATTACKED</text>
      {Array.from({length: 4}, (_, c) => Array.from({length: 5}, (_, r) => (
        <rect key={c + '-' + r} x={-286 + c * 146} y={-52 + r * 18} width={130 - (r === 4 ? 40 : 0)} height={7} rx={3} fill="#9C9C9C" />
      )))}
    </g>
  </g>
);

// ───────── the blueprint: lines draw themselves ─────────
const Draw: React.FC<{d: string; k: number; len?: number; w?: number; col?: string; dash?: string}> = ({d, k, len = 1200, w = 5, col = '#EAF4FF', dash}) => (
  k <= 0 ? null : <path d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round"
    strokeDasharray={dash ?? `${len} ${len}`} strokeDashoffset={dash ? 0 : len * (1 - clamp(k, 0, 1))} opacity={dash ? clamp(k * 3, 0, 1) : 1} />
);
export const Blueprint: React.FC<{t: number; kBat: number; kBomb: number; kDrop: number; kMap: number}> = ({t, kBat, kBomb, kDrop, kMap}) => {
  const L = '#EAF4FF';
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#1F4E8C" />
      {Array.from({length: 40}, (_, i) => <path key={'v' + i} d={`M ${i * 40 - 200} -200 L ${i * 40 - 200} 2200`} stroke="#5D86C0" strokeWidth={i % 5 ? 1 : 2.5} opacity={0.5} />)}
      {Array.from({length: 62}, (_, i) => <path key={'h' + i} d={`M -200 ${i * 40 - 200} L 1280 ${i * 40 - 200}`} stroke="#5D86C0" strokeWidth={i % 5 ? 1 : 2.5} opacity={0.5} />)}
      <rect x={70} y={200} width={940} height={1500} fill="none" stroke={L} strokeWidth={4} opacity={0.8} />
      <rect x={760} y={1580} width={250} height={120} fill="none" stroke={L} strokeWidth={3} opacity={0.8} />
      <text x={885} y={1630} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} fill={L} opacity={0.85}>DWG. NO. 1</text>
      <text x={885} y={1672} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={36} fill={L} opacity={0.85}>L. S. Adams</text>
      {/* 1: the bat (top half) */}
      <g transform="translate(540 620) scale(2.2)">
        <Draw k={kBat} len={900} d="M -150 -30 Q -100 -70 -40 -40 L -20 -40 Q 0 -60 20 -40 L 40 -40 Q 100 -70 150 -30 Q 120 -20 110 10 Q 90 0 70 20 Q 50 6 30 24 L 20 50 Q 0 64 -20 50 L -30 24 Q -50 6 -70 20 Q -90 0 -110 10 Q -120 -20 -150 -30 Z" />
        <Draw k={kBat - 0.4} len={200} d="M -14 -54 L -20 -80 L -4 -60 M 14 -54 L 20 -80 L 4 -60" w={4} />
        <Draw k={kBat - 0.5} len={60} d="M -8 -30 a 3 3 0 1 0 0.1 0 M 8 -30 a 3 3 0 1 0 0.1 0" w={3} />
        {/* the bomb clipped on + callout */}
        {/* on "firebombs" the tiny bomb flares up orange (a sketched flame + glow), then settles to a warm fill */}
        {kBomb > 0.45 && (() => {
          const a = clamp((kBomb - 0.45) / 0.2, 0, 1);
          const settle = clamp((kBomb - 0.85) / 0.15, 0, 1);
          const g = a; // the flame stays fully opaque (a faded orange turns muddy on the blue)
          const sz = a * (1 - 0.42 * settle);
          const fl = Math.sin(t * 22) * 2;
          return (
            <g>
              <ellipse cx={0} cy={26} rx={78 * a} ry={62 * a} fill="#FF8A2A" opacity={0.55 * a * (1 - 0.75 * settle)} style={{filter: 'blur(10px)'}} />
              <path d={`M -24 22 Q -30 ${-4 + fl} -14 ${-22 - fl} Q -12 -2 -4 ${-10 + fl} Q 2 ${-40 - fl} 14 ${-18 + fl} Q 20 -4 26 ${-12 - fl} Q 32 6 24 22 Z`}
                fill="#FFB43A" stroke="#FFE7A0" strokeWidth={2.5} opacity={g} transform={`scale(${0.6 + 0.4 * sz / Math.max(a, 0.01)} ${(0.4 + 0.6 * a) * (1 - 0.42 * settle)})`} style={{transformOrigin: '0px 22px'}} />
              <path d="M -26 22 L 26 22 Q 34 30 26 38 L -26 38 Q -34 30 -26 22 Z" fill="#FF8A2A" opacity={0.75 * a} />
            </g>
          );
        })()}
        <Draw k={kBomb} len={260} d="M -26 22 L 26 22 Q 34 30 26 38 L -26 38 Q -34 30 -26 22 Z" w={4} col="#FFD25A" />
        <Draw k={kBomb - 0.3} len={220} d="M -30 30 L -60 58 L -96 58" w={2.5} />
        {kBomb > 0.6 && <text x={-100} y={56} textAnchor="end" fontFamily="Caveat" fontWeight={700} fontSize={22} fill="#FFD25A" opacity={clamp((kBomb - 0.6) * 4, 0, 1)}>firebomb</text>}
        {kBomb > 0.6 && <text x={-100} y={74} textAnchor="end" fontFamily="Caveat" fontWeight={700} fontSize={14} fill={L} opacity={clamp((kBomb - 0.6) * 4, 0, 1)}>(tiny)</text>}
      </g>
      {/* 2: the casing opens over the map (bottom half) */}
      <g opacity={clamp(kDrop * 4, 0, 1)}>
        {(() => {
          const open = clamp((kDrop - 0.3) / 0.4, 0, 1);
          return (
            <g transform="translate(540 1010)">
              <Draw k={kDrop * 1.6} len={700} d={`M -30 -80 L -30 40 Q 0 90 30 40 L 30 -80 Z`} w={4} />
              <Draw k={kDrop * 1.6} len={300} d="M -30 -80 L -54 -116 L 54 -116 L 30 -80" w={4} />
              {/* halves swing open */}
              {open > 0 && <path d={`M -30 -40 L ${-30 - open * 60} ${-30 + open * 50}`} stroke={L} strokeWidth={4} strokeLinecap="round" />}
              {open > 0 && <path d={`M 30 -40 L ${30 + open * 60} ${-30 + open * 50}`} stroke={L} strokeWidth={4} strokeLinecap="round" />}
            </g>
          );
        })()}
        {/* dotted bat paths spreading down to the map */}
        {Array.from({length: 7}, (_, i) => {
          const u = (i - 3) / 3;
          const k = clamp((kDrop - 0.45) / 0.5 - Math.abs(u) * 0.1, 0, 1);
          const ex = 540 + u * 330, ey = 1440 - Math.abs(u) * 40;
          return (
            <g key={i}>
              <Draw k={k} dash="4 14" d={`M 540 1060 Q ${540 + u * 120} ${1180} ${ex} ${ey}`} w={5} col="#FFD25A" />
              {k > 0.95 && <path d={`M ${ex - 10} ${ey - 4} q 5 -8 10 0 q 5 -8 10 0`} stroke="#FFD25A" strokeWidth={3.5} fill="none" strokeLinecap="round" />}
            </g>
          );
        })}
      </g>
      {/* schematic coastline (no city, no people) */}
      <g opacity={clamp(kMap * 2, 0, 1)}>
        <Draw k={kMap} len={1600} w={4} d="M 160 1560 Q 220 1500 300 1520 Q 360 1470 420 1500 Q 480 1450 560 1470 Q 620 1420 700 1440 Q 760 1400 840 1420 Q 900 1440 930 1500 Q 860 1540 780 1530 Q 700 1570 620 1550 Q 540 1600 460 1580 Q 380 1620 300 1590 Q 220 1610 160 1560 Z" />
        {kMap > 0.8 && <text x={545} y={1660} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} letterSpacing={8} fill={L} opacity={0.9}>JAPAN</text>}
      </g>
      {/* drafting pencil, resting */}
      <g transform={`translate(${860 + Math.sin(t * 2) * 3} 330) rotate(-38)`}>
        <rect x={-110} y={-9} width={190} height={18} fill="#F2C230" stroke={INK} strokeWidth={3.5} />
        <path d="M 80 -9 L 112 0 L 80 9 Z" fill="#F3DFC1" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M 104 -2 L 112 0 L 104 2 Z" fill={INK} />
        <rect x={-126} y={-9} width={16} height={18} fill="#E88A9A" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};

// ───────── 1940s US mailbox (olive green before 1955) ─────────
export const Mailbox: React.FC<{x: number; y: number; s?: number; flap?: number}> = ({x, y, s = 1, flap = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={150} ry={14} fill="#2A2A1E" opacity={0.25} />
    {[-1, 1].map((sg) => <rect key={sg} x={sg * 96 - 12} y={-80} width={24} height={80} fill="#3E4A2A" stroke={INK} strokeWidth={4} />)}
    <path d="M -130 -80 L -130 -360 Q -130 -440 0 -440 Q 130 -440 130 -360 L 130 -80 Z" fill="#5E6E3C" stroke={INK} strokeWidth={6} />
    <path d="M -110 -360 Q -108 -418 0 -420" stroke="#7E8E58" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
    {/* pull-down flap */}
    <g transform={`translate(0 -330) rotate(${0}) `}>
      <rect x={-86} y={-24} width={172} height={48} rx={6} fill="#4E5C30" stroke={INK} strokeWidth={4.5} />
      <g transform={`translate(0 -24) scale(1 ${1 - flap * 1.6})`}>
        <rect x={-86} y={0} width={172} height={30} rx={5} fill="#6E7E48" stroke={INK} strokeWidth={4} />
      </g>
      {flap > 0.1 && <rect x={-70} y={-22} width={140} height={10} fill="#1A1A12" />}
    </g>
    <text x={0} y={-220} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} letterSpacing={3} fill="#F2D27A">U.S.</text>
    <text x={0} y={-174} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} letterSpacing={3} fill="#F2D27A">MAIL</text>
    <path d="M -60 -150 L 60 -150" stroke="#F2D27A" strokeWidth={3} />
  </g>
);

export const Envelope: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-70} y={-44} width={140} height={88} rx={6} fill="#FFFDF6" stroke={INK} strokeWidth={4.5} />
    <path d="M -70 -44 L 0 8 L 70 -44" fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <rect x={36} y={-36} width={24} height={28} fill="#C8352B" stroke={INK} strokeWidth={2.5} />
    <path d="M -50 14 L 10 14 M -50 26 L -6 26" stroke="#8A7F86" strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** Parchment map with a dotted trail to the White House (envelope rides the trail). k = 0..1 progress. */
export const MapTrail: React.FC<{t: number; k: number}> = ({t, k}) => {
  const P = (u: number): [number, number] => [80 + u * 700, 1220 - Math.sin(u * Math.PI) * 300 - u * 260];
  const pts = Array.from({length: 41}, (_, i) => P(i / 40));
  const end = P(1);
  const e = P(clamp(k, 0, 1)), e2 = P(clamp(k + 0.02, 0, 1));
  const rot = (Math.atan2(e2[1] - e[1], e2[0] - e[0]) * 180) / Math.PI;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#F3DFC1" />
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M ${i * 110 - 60} -200 L ${i * 110 - 60} 2200`} stroke="#D9BE96" strokeWidth={2} />)}
      {Array.from({length: 20}, (_, i) => <path key={'h' + i} d={`M -200 ${i * 110} L 1280 ${i * 110}`} stroke="#D9BE96" strokeWidth={2} />)}
      {/* soft land shapes (not a real outline, just paper texture) */}
      <path d="M -100 700 Q 200 560 520 640 Q 820 560 1180 700 L 1180 1500 Q 820 1620 520 1540 Q 200 1640 -100 1500 Z" fill="#E8CFA4" stroke="#C9A97A" strokeWidth={5} />
      <path d={`M ${pts.filter((_, i) => i / 40 <= k).map((p) => p.join(' ')).join(' L ')}`} stroke="#2F7F7A" strokeWidth={7} strokeDasharray="4 16" strokeLinecap="round" fill="none" />
      {/* the White House: portico + columns */}
      <g transform={`translate(${end[0]} ${end[1] + 40})`}>
        <ellipse cx={0} cy={8} rx={120} ry={16} fill="#B89A6A" opacity={0.4} />
        <rect x={-110} y={-80} width={220} height={86} fill="#FFFFFF" stroke={INK} strokeWidth={4.5} />
        <path d="M -50 -80 L 0 -122 L 50 -80 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        {[-36, -12, 12, 36].map((cx) => <rect key={cx} x={cx - 5} y={-78} width={10} height={80} fill="#EDEDED" stroke={INK} strokeWidth={2.5} />)}
        {[-88, -68, 68, 88].map((cx) => <rect key={cx} x={cx - 7} y={-62} width={14} height={20} fill="#9FC9D8" stroke={INK} strokeWidth={2.5} />)}
        <circle cx={0} cy={-150} r={14} fill="#C8352B" stroke={INK} strokeWidth={3.5} />
        <path d="M 0 -136 L 0 -124" stroke={INK} strokeWidth={4} />
      </g>
      <text x={end[0]} y={end[1] + 110} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} letterSpacing={1} fill="#241A28">WASHINGTON, D.C.</text>
      {k > 0 && k < 1.02 && <Envelope x={e[0]} y={e[1] + Math.sin(t * 9) * 4} s={0.9} rot={rot * 0.6} />}
    </g>
  );
};

// ───────── White House memo being written (handwriting appears word by word) ─────────
export const Memo: React.FC<{t: number; words: {w: string; at: number}[]; penAt: number}> = ({t, words, penAt}) => {
  const shown = words.filter((w) => t >= w.at);
  const text = shown.map((w) => w.w).join(' ');
  const lineW = text.length * 27;
  const pen: [number, number] = [214 + Math.min(lineW, 600), 950 + Math.sin(t * 22) * 4];
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#6B4A32" />
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M -200 ${i * 160 + 40} Q 540 ${i * 160 + 70} 1280 ${i * 160 + 20}`} stroke="#5A3C28" strokeWidth={6} fill="none" opacity={0.6} />)}
      <g transform="rotate(-2 540 900)">
        <rect x={160} y={560} width={760} height={860} fill="#000" opacity={0.22} transform="translate(12 14)" />
        <rect x={160} y={560} width={760} height={860} fill="#FFFDF6" stroke={INK} strokeWidth={5} />
        <text x={540} y={640} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={34} letterSpacing={3} fill="#2A2A2A">THE WHITE HOUSE</text>
        <text x={540} y={680} textAnchor="middle" fontFamily="Cinzel" fontWeight={700} fontSize={22} letterSpacing={6} fill="#5A5A5A">WASHINGTON</text>
        <text x={210} y={760} fontFamily="Montserrat" fontWeight={800} fontSize={26} letterSpacing={2} fill="#5A5A5A">MEMORANDUM</text>
        <path d="M 210 780 L 870 780" stroke="#9C9C9C" strokeWidth={3} />
        {[880, 1040, 1120, 1200].map((yy) => <path key={yy} d={`M 210 ${yy} L 870 ${yy}`} stroke="#E4DCCB" strokeWidth={3} />)}
        <text x={210} y={960} fontFamily="Caveat" fontWeight={700} fontSize={64} fill="#1F3A78">{text}</text>
      </g>
      {/* the writer's hand + pen: one arm entering from the bottom-right edge (dark suit sleeve, white shirt cuff) */}
      <g transform="rotate(-2 540 900)">
        <path d={`M ${pen[0]} ${pen[1]} L ${pen[0] + 150} ${pen[1] - 50}`} stroke="#1E1A1C" strokeWidth={13} strokeLinecap="round" />
        <path d={`M ${pen[0] + 112} ${pen[1] - 37} L ${pen[0] + 150} ${pen[1] - 50}`} stroke="#C9A227" strokeWidth={13} strokeLinecap="round" />
        <path d={`M ${pen[0]} ${pen[1]} L ${pen[0] + 10} ${pen[1] - 3}`} stroke="#C9A227" strokeWidth={5} strokeLinecap="round" />
        <ArmIn from={[pen[0] + 560, pen[1] + 980]} wrist={[pen[0] + 82, pen[1] + 12]} sleeve="#2C3346" s={2.7} />
      </g>
    </g>
  );
};

// ───────── the pile of "other ideas" (the memo lands on top) ─────────
export const IdeaPile: React.FC<{t: number; land: number}> = ({t, land}) => {
  const a = t - land;
  const drop = a < 0 ? -1 : clamp(a / 0.12, 0, 1);
  const y = drop < 0 ? -900 : -900 + 900 * drop * drop;
  const squash = a > 0.12 && a < 0.3 ? 1 - 0.04 * Math.sin(((a - 0.12) / 0.18) * Math.PI) : 1;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#6B4A32" />
      <g transform={`translate(540 1180) scale(1 ${squash})`}>
        <ellipse cx={0} cy={30} rx={420} ry={40} fill="#000" opacity={0.22} />
        {Array.from({length: 11}, (_, i) => (
          <rect key={i} x={-330 + (hash(i) - 0.5) * 50} y={-i * 26} width={660} height={34} rx={4} fill={i % 3 ? '#F4ECDC' : '#E9DFC8'} stroke={INK} strokeWidth={4} transform={`rotate(${(hash(i + 7) - 0.5) * 5})`} />
        ))}
        {/* tag on the pile */}
        <g transform="translate(-250 -60) rotate(-8)">
          <rect x={-10} y={-40} width={300} height={70} rx={8} fill="#F2C230" stroke={INK} strokeWidth={4.5} />
          <text x={140} y={10} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} letterSpacing={2} fill="#241A28">OTHER IDEAS</text>
        </g>
        {/* the memo */}
        <g transform={`translate(30 ${-300 + y}) rotate(${drop < 1 ? -14 + drop * 10 : -4})`}>
          <rect x={-250} y={-150} width={500} height={300} fill="#FFFDF6" stroke={INK} strokeWidth={5} />
          <text x={0} y={-96} textAnchor="middle" fontFamily="Cinzel" fontWeight={900} fontSize={26} letterSpacing={2} fill="#2A2A2A">THE WHITE HOUSE</text>
          <text x={-210} y={6} fontFamily="Caveat" fontWeight={700} fontSize={46} fill="#1F3A78">This man is not a nut.</text>
          <path d="M -210 40 L 210 40 M -210 90 L 120 90" stroke="#E4DCCB" strokeWidth={3} />
        </g>
      </g>
    </g>
  );
};

// ───────── the lab: bench + glassware ─────────
export const LabBack: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#E9DCC4" />
    <rect x={-200} y={-200} width={1480} height={420} fill="#D9C9AC" />
    {/* tiled wall */}
    {Array.from({length: 16}, (_, i) => <path key={i} d={`M -200 ${260 + i * 60} L 1280 ${260 + i * 60}`} stroke="#D2C2A6" strokeWidth={3} />)}
    {Array.from({length: 20}, (_, i) => <path key={'v' + i} d={`M ${i * 80 - 200} 220 L ${i * 80 - 200} 1200`} stroke="#D2C2A6" strokeWidth={3} />)}
    {/* shelf with bottles */}
    <rect x={560} y={500} width={520} height={20} fill="#8A6A4A" stroke={INK} strokeWidth={4} />
    {[600, 680, 760, 860, 960].map((bx, i) => (
      <g key={bx} transform={`translate(${bx} 500)`}>
        <rect x={-24} y={-90 + i % 2 * 20} width={48} height={90 - i % 2 * 20} rx={8} fill={['#2F7F7A', '#B8642C', '#5E6E9A', '#2F7F7A', '#8A5A8A'][i]} stroke={INK} strokeWidth={4} opacity={0.9} />
        <rect x={-16} y={-60} width={32} height={22} fill="#FFFDF6" opacity={0.85} />
      </g>
    ))}
    {/* window with a blackboard of formulas */}
    <rect x={40} y={300} width={420} height={300} fill="#2E4A3E" stroke={INK} strokeWidth={6} />
    <text x={70} y={380} fontFamily="Caveat" fontWeight={700} fontSize={40} fill="#E8F0E8" opacity={0.85}>C₈H₁₈ + Al soap</text>
    <text x={70} y={440} fontFamily="Caveat" fontWeight={700} fontSize={40} fill="#E8F0E8" opacity={0.85}>→ gel  (sticky!)</text>
    <text x={70} y={520} fontFamily="Caveat" fontWeight={700} fontSize={40} fill="#E8F0E8" opacity={0.85}>bat: 15 g max?</text>
  </g>
);
export const BenchTop: React.FC<{t: number; y: number}> = ({t, y}) => (
  <g>
    <rect x={-200} y={y} width={1480} height={60} fill="#3E3A3C" stroke={INK} strokeWidth={6} />
    <rect x={-200} y={y + 60} width={1480} height={900} fill="#7A5A40" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((k) => <rect key={k} x={-120 + k * 330} y={y + 110} width={280} height={240} rx={8} fill="#86664A" stroke={INK} strokeWidth={4} />)}
    {[0, 1, 2, 3].map((k) => <circle key={'k' + k} cx={20 + k * 330} cy={y + 150} r={10} fill="#C9A227" stroke={INK} strokeWidth={3} />)}
  </g>
);
export const Glassware: React.FC<{t: number; y: number}> = ({t, y}) => {
  const bub = (t * 1.2) % 1;
  return (
    <g>
      {/* flask */}
      <g transform={`translate(250 ${y})`}>
        <path d="M -20 -150 L -20 -96 L -70 -6 Q -76 6 -62 6 L 62 6 Q 76 6 70 -6 L 20 -96 L 20 -150 Z" fill="#E8F6F8" fillOpacity={0.7} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d="M -52 -30 L 52 -30 L 70 -6 Q 76 6 62 6 L -62 6 Q -76 6 -70 -6 Z" fill="#E0B04A" opacity={0.85} />
        <circle cx={-10 + Math.sin(t * 4) * 6} cy={-14 - bub * 60} r={5} fill="#FFFFFF" opacity={1 - bub} />
      </g>
      {/* test-tube rack */}
      <g transform={`translate(1000 ${y})`}>
        <rect x={-60} y={-60} width={120} height={14} fill="#8A6A4A" stroke={INK} strokeWidth={3.5} />
        <rect x={-60} y={-8} width={120} height={10} fill="#8A6A4A" stroke={INK} strokeWidth={3.5} />
        {[-36, -12, 12, 36].map((tx, i) => (
          <g key={tx}><rect x={tx - 8} y={-110} width={16} height={104} rx={8} fill="#E8F6F8" fillOpacity={0.6} stroke={INK} strokeWidth={3} />
            <rect x={tx - 6} y={-50} width={12} height={40} rx={6} fill={['#2F7F7A', '#D93A2B', '#E0B04A', '#5E6E9A'][i]} /></g>
        ))}
      </g>
      {/* the NAPALM can */}
      <g transform={`translate(104 ${y})`}>
        <rect x={-62} y={-130} width={124} height={130} rx={8} fill="#8E969E" stroke={INK} strokeWidth={4.5} />
        <ellipse cx={0} cy={-130} rx={62} ry={12} fill="#B8C0C6" stroke={INK} strokeWidth={4} />
        <rect x={-62} y={-96} width={124} height={50} fill="#C8352B" />
        <text x={0} y={-62} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} letterSpacing={1} fill="#FFF8EC">NAPALM</text>
      </g>
    </g>
  );
};
/** Tweezers holding a tiny bomb. Origin = the hand grip end; tip at (len, 0). */
export const Tweezers: React.FC<{len?: number; squeeze?: number; bomb?: boolean; t: number}> = ({len = 120, squeeze = 1, bomb = true, t}) => (
  <g>
    <path d={`M 0 -6 L ${len} ${-2 + (1 - squeeze) * -6} M 0 6 L ${len} ${2 + (1 - squeeze) * 6}`} stroke="#B8C0C6" strokeWidth={7} strokeLinecap="round" />
    <path d={`M 0 -6 L ${len} ${-2 + (1 - squeeze) * -6} M 0 6 L ${len} ${2 + (1 - squeeze) * 6}`} stroke={INK} strokeWidth={1.8} strokeLinecap="round" opacity={0.6} />
    {bomb && (
      <g transform={`translate(${len + 14} 0) scale(0.55)`}>
        <rect x={-27} y={-10} width={54} height={20} rx={10} fill="#9AA3AC" stroke={INK} strokeWidth={5} />
        <rect x={12} y={-10} width={7} height={20} fill="#D93A2B" />
        <circle cx={-6} cy={0} r={10} fill="#FFF8EC" stroke={INK} strokeWidth={4} />
      </g>
    )}
  </g>
);

// ───────── the fridge of sleeping bats (navy night lab, ice-blue light) ─────────
export const FridgeScene: React.FC<{t: number; open: number}> = ({t, open}) => {
  const W = 560, H = 1000, x0 = 540 - W / 2, y0 = 470;
  const o = easeOut(open);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#18223A" />
      <rect x={-200} y={1470} width={1480} height={800} fill="#121A2C" />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${i * 150 - 100} 1470 L ${i * 210 - 500} 2200`} stroke="#1E2A44" strokeWidth={4} />)}
      {/* cold light spill on the floor */}
      <path d={`M ${x0 + 20} 1470 L ${x0 + W - 20} 1470 L ${x0 + W + 200} 1900 L ${x0 - 200} 1900 Z`} fill="#BFE6F2" opacity={0.18 * o} />
      {/* fridge body */}
      <rect x={x0 - 20} y={y0 - 20} width={W + 40} height={H + 40} rx={80} fill="#E8ECEF" stroke={INK} strokeWidth={7} />
      <rect x={x0} y={y0} width={W} height={H} rx={60} fill="#0E1626" />
      {/* inside: frosty shelves with ice trays of sleeping bats */}
      <g opacity={o}>
        <rect x={x0 + 10} y={y0 + 10} width={W - 20} height={H - 20} rx={50} fill="#BFE6F2" />
        {[0, 1, 2].map((r) => {
          const sy = y0 + 230 + r * 290;
          return (
            <g key={r}>
              <rect x={x0 + 20} y={sy} width={W - 40} height={14} fill="#F4FBFF" stroke={INK} strokeWidth={3.5} />
              <rect x={x0 + 50} y={sy - 70} width={W - 100} height={70} rx={8} fill="#E4F4FA" stroke={INK} strokeWidth={4} />
              {Array.from({length: 5}, (_, c) => (
                <g key={c}>
                  <rect x={x0 + 62 + c * ((W - 124) / 5)} y={sy - 62} width={(W - 124) / 5 - 8} height={56} rx={6} fill="#D2ECF6" stroke="#8FB8C8" strokeWidth={3} />
                  <Bat x={x0 + 62 + c * ((W - 124) / 5) + ((W - 124) / 5 - 8) / 2} y={sy - 34} s={0.36} t={t} seed={r * 7 + c + 2} mode="sleep" />
                </g>
              ))}
              <Zzz x={x0 + W - 110} y={sy - 80} s={1.1} t={t} seed={r + 1} />
            </g>
          );
        })}
        {/* frost */}
        {Array.from({length: 18}, (_, i) => <circle key={i} cx={x0 + 30 + hash(i) * (W - 60)} cy={y0 + 40 + hash(i + 9) * (H - 80)} r={3 + hash(i + 4) * 5} fill="#FFFFFF" opacity={0.7} />)}
        {/* cold mist rolling out */}
        {Array.from({length: 6}, (_, i) => {
          const q = (t * 0.4 + i / 6) % 1;
          return <ellipse key={'m' + i} cx={x0 + W / 2 + (i - 2.5) * 70 + q * 40} cy={y0 + H - 40 + q * 160} rx={120 + q * 80} ry={34} fill="#E4F6FF" opacity={0.35 * (1 - q) * o} />;
        })}
      </g>
      {/* door: hinged on the LEFT, swings toward us (gets narrower, shows its inner face) */}
      {(() => {
        const dw = W * (1 - o * 0.82);
        const inner = o > 0.5;
        return (
          <g>
            <path d={`M ${x0 - 20} ${y0 - 20} L ${x0 - 20 + dw + 20} ${y0 - 20 - o * 60} L ${x0 - 20 + dw + 20} ${y0 + H + 20 + o * 60} L ${x0 - 20} ${y0 + H + 20} Z`}
              fill={inner ? '#D7DEE3' : '#F2F5F7'} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            {!inner && <>
              <rect x={x0 - 20 + dw - 50} y={y0 + 300} width={22} height={170} rx={11} fill="#B8C0C6" stroke={INK} strokeWidth={4} />
              <rect x={x0 + 140 * (1 - o)} y={y0 + 90} width={240 * (1 - o * 0.8)} height={44} rx={10} fill="#C9D0D6" stroke={INK} strokeWidth={3.5} />
              <path d={`M ${x0 + 40} ${y0 + 60} Q ${x0 + 30} ${y0 + 400} ${x0 + 40} ${y0 + 900}`} stroke="#FFFFFF" strokeWidth={14} fill="none" opacity={0.7} strokeLinecap="round" />
            </>}
            {inner && [0, 1, 2].map((k) => <rect key={k} x={x0} y={y0 + 200 + k * 260} width={dw} height={18} fill="#B8C4CC" stroke={INK} strokeWidth={3} />)}
          </g>
        );
      })()}
    </g>
  );
};

// ───────── bomb casing cut away: stacked trays of sleeping bats ─────────
export const CasingCutaway: React.FC<{t: number; count: number}> = ({t, count}) => {
  const cx = 540, top = 260, bot = 1900, R = 250;
  const trays = 10;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2600} fill="#18223A" />
      {Array.from({length: 30}, (_, i) => <path key={i} d={`M -200 ${i * 80} L 1280 ${i * 80}`} stroke="#22304E" strokeWidth={2} />)}
      {/* fins at the top */}
      {[-1, 1].map((sg) => <path key={sg} d={`M ${cx + sg * R * 0.6} ${top + 60} L ${cx + sg * (R + 120)} ${top - 80} L ${cx + sg * (R + 120)} ${top + 160} L ${cx + sg * R} ${top + 220} Z`} fill="#7E8890" stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
      {/* casing */}
      <path d={`M ${cx - R} ${top} L ${cx + R} ${top} L ${cx + R} ${bot - 200} Q ${cx + R} ${bot} ${cx} ${bot + 60} Q ${cx - R} ${bot} ${cx - R} ${bot - 200} Z`} fill="#9AA3AC" stroke={INK} strokeWidth={7} />
      <path d={`M ${cx - R + 30} ${top + 20} L ${cx - R + 30} ${bot - 220}`} stroke="#C9D0D6" strokeWidth={18} strokeLinecap="round" opacity={0.6} />
      {/* the cutaway window */}
      <rect x={cx - R + 70} y={top + 90} width={2 * R - 140} height={bot - top - 380} rx={20} fill="#0E1626" stroke={INK} strokeWidth={6} />
      {Array.from({length: trays}, (_, i) => {
        const yy = top + 150 + i * ((bot - top - 470) / (trays - 1));
        return (
          <g key={i}>
            <ellipse cx={cx} cy={yy} rx={R - 90} ry={30} fill="#BFE6F2" stroke={INK} strokeWidth={4} />
            {Array.from({length: 5}, (_, c) => <Bat key={c} x={cx - 120 + c * 60} y={yy - 26} s={0.27} t={t} seed={i * 5 + c} mode="sleep" />)}
            <ellipse cx={cx} cy={yy + 6} rx={R - 90} ry={30} fill="none" stroke="#8FB8C8" strokeWidth={3} />
          </g>
        );
      })}
      {/* rivets */}
      {Array.from({length: 18}, (_, i) => <circle key={i} cx={cx - R + 30} cy={top + 120 + i * 70} r={5} fill="#6E767E" />)}
      {Array.from({length: 18}, (_, i) => <circle key={'r' + i} cx={cx + R - 30} cy={top + 120 + i * 70} r={5} fill="#6E767E" />)}
      {/* counter tag */}
      <g transform={`translate(${cx} ${top + 40})`}>
        <rect x={-150} y={-46} width={300} height={74} rx={12} fill="#FFF8EC" stroke={INK} strokeWidth={5} />
        <text x={0} y={10} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={46} fill="#241A28">{count >= 1000 ? '1,000+' : Math.round(count).toLocaleString('en-US')}</text>
      </g>
    </g>
  );
};

// ───────── New Mexico map with a Carlsbad pin ─────────
// lon/lat → map px. NM: 109.05°W–103.0°W, 31.33°N–37.0°N (bootheel at the south-west)
export const nmXY = (lon: number, lat: number): [number, number] => [160 + ((109.05 - lon) / 6.05) * 760, 380 + ((37 - lat) / 5.67) * 860];
export const NMMap: React.FC<{t: number; pin: number}> = ({t, pin}) => {
  const P = (lon: number, lat: number) => nmXY(lon, lat).join(' ');
  const outline = `M ${P(109.05, 37)} L ${P(103, 37)} L ${P(103, 32)} L ${P(106.6, 32)} L ${P(106.6, 31.78)} L ${P(108.2, 31.78)} L ${P(108.2, 31.33)} L ${P(109.05, 31.33)} Z`;
  const [px, py] = nmXY(104.23, 32.42);
  const pk = easeOut(pin);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#F3DFC1" />
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${i * 100 - 100} -200 L ${i * 100 - 100} 2200`} stroke="#E2C9A2" strokeWidth={2} />)}
      {Array.from({length: 24}, (_, i) => <path key={'h' + i} d={`M -200 ${i * 100} L 1280 ${i * 100}`} stroke="#E2C9A2" strokeWidth={2} />)}
      {/* neighbours, faint */}
      <path d={`M ${P(112, 37)} L ${P(109.05, 37)} L ${P(109.05, 31.33)} L ${P(112, 31.33)} Z`} fill="#EAD3AE" />
      <path d={`M ${P(103, 37)} L ${P(100, 37)} L ${P(100, 31.5)} L ${P(103, 32)} Z`} fill="#EAD3AE" />
      <path d={outline} fill="#E0B98A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {/* Rio Grande + mesas doodles */}
      <path d={`M ${P(106.0, 37)} Q ${P(106.7, 35.5)} ${P(106.65, 35)} Q ${P(106.9, 33.5)} ${P(106.6, 32)}`} stroke="#5C9EC0" strokeWidth={6} fill="none" strokeLinecap="round" />
      {[[107.7, 35.9], [104.4, 35.4], [107.9, 33.0], [105.6, 36.3]].map(([lo, la], i) => {
        const [mx, my] = nmXY(lo, la);
        return <path key={i} d={`M ${mx - 40} ${my} L ${mx - 24} ${my - 26} L ${mx + 24} ${my - 26} L ${mx + 40} ${my} Z`} fill="#C99A7E" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
      })}
      <text x={nmXY(106, 34.4)[0]} y={nmXY(106, 34.4)[1]} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={52} letterSpacing={6} fill="#7A4A2A" opacity={0.85}>NEW MEXICO</text>
      {/* the pin */}
      {pin > 0 && (
        <g transform={`translate(${px} ${py - (1 - pk) * 120}) scale(${0.6 + pk * 0.4})`}>
          <ellipse cx={0} cy={4} rx={18} ry={6} fill="#000" opacity={0.25 * pk} />
          <path d="M 0 0 Q -36 -50 -36 -80 A 36 36 0 1 1 36 -80 Q 36 -50 0 0 Z" fill="#D93A2B" stroke={INK} strokeWidth={5} />
          <circle cx={0} cy={-80} r={13} fill="#FFF8EC" />
          {[0, 1].map((k) => {
            const q = (t * 1.2 + k * 0.5) % 1;
            return <ellipse key={k} cx={0} cy={2} rx={20 + q * 60} ry={6 + q * 18} fill="none" stroke="#D93A2B" strokeWidth={4} opacity={1 - q} />;
          })}
        </g>
      )}
    </g>
  );
};

// ───────── project file (manila folder) with flipping pages + CANCELLED stamp ─────────
export const ProjectFile: React.FC<{t: number; flips: number[]; stampAt: number}> = ({t, flips, stampAt}) => {
  const a = t - stampAt;
  const stamped = a >= 0;
  const sk = stamped ? (a < 0.1 ? 1.6 - 0.6 * (a / 0.1) : 1) : 0;
  // the rubber stamp in a navy-sleeved hand comes down from the top edge
  const handY = a < -0.25 ? -500 : a < 0 ? -500 + 520 * easeOut((a + 0.25) / 0.25) : a < 0.25 ? 20 : 20 - 600 * easeOut((a - 0.25) / 0.3);
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#6B6560" />
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M -200 ${i * 160 + 40} Q 540 ${i * 160 + 70} 1280 ${i * 160 + 20}`} stroke="#5E5853" strokeWidth={6} fill="none" opacity={0.6} />)}
      <g transform="translate(540 1050) rotate(-3)">
        <rect x={-440} y={-430} width={880} height={720} rx={14} fill="#000" opacity={0.22} transform="translate(14 16)" />
        <rect x={-440} y={-430} width={880} height={720} rx={14} fill="#D9B46A" stroke={INK} strokeWidth={6} />
        <path d="M -440 -430 L -260 -430 L -230 -470 L -60 -470 L -30 -430" fill="#D9B46A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* right page stack */}
        <rect x={10} y={-400} width={400} height={660} fill="#FFFDF6" stroke={INK} strokeWidth={4} />
        <text x={210} y={-330} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} letterSpacing={2} fill="#241A28">PROJECT X-RAY</text>
        <text x={210} y={-290} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={20} letterSpacing={3} fill="#8A7F86">U.S. NAVY · 1944</text>
        {Array.from({length: 10}, (_, i) => <rect key={i} x={50} y={-240 + i * 40} width={320 - (i % 3) * 60} height={10} rx={5} fill="#C9C2B4" />)}
        {/* left page */}
        <rect x={-410} y={-400} width={400} height={660} fill="#F6F0E2" stroke={INK} strokeWidth={4} />
        {Array.from({length: 12}, (_, i) => <rect key={'l' + i} x={-370} y={-360 + i * 44} width={300 - (i % 4) * 50} height={10} rx={5} fill="#D2CBBD" />)}
        <g transform="translate(-210 120)">
          <rect x={-90} y={-60} width={180} height={120} fill="#E8E0CC" stroke={INK} strokeWidth={3} />
          <Bat x={0} y={10} s={0.42} t={t} seed={77} mode="sleep" />
        </g>
        {/* flipping pages (each one swings over the spine) */}
        {flips.map((ft, i) => {
          const k = clamp((t - ft) / 0.32, 0, 1);
          if (k <= 0 || k >= 1) return null;
          const sx = Math.cos(k * Math.PI);
          return (
            <g key={i} transform={`scale(${sx} 1)`}>
              <rect x={sx >= 0 ? 10 : 10} y={-400} width={400} height={660} fill={sx >= 0 ? '#FFFDF6' : '#F6F0E2'} stroke={INK} strokeWidth={4} />
            </g>
          );
        })}
        {/* CANCELLED */}
        {stamped && (
          <g transform={`translate(150 -10) rotate(-14) scale(${sk})`} opacity={0.92}>
            <rect x={-200} y={-58} width={400} height={116} rx={10} fill="none" stroke="#C8352B" strokeWidth={10} />
            <text x={0} y={22} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={64} letterSpacing={4} fill="#C8352B">CANCELLED</text>
          </g>
        )}
      </g>
      {/* the stamping hand: a navy sleeve from the top edge, the fist round the stamp's handle */}
      {handY > -480 && (
        <g transform={`translate(${640} ${handY + 1010})`}>
          <rect x={-70} y={-24} width={140} height={30} rx={6} fill="#5A3C28" stroke={INK} strokeWidth={4} />
          <rect x={-62} y={4} width={124} height={10} fill="#C8352B" />
          <rect x={-14} y={-118} width={28} height={98} rx={8} fill="#8A5A3A" stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-130} rx={34} ry={22} fill="#8A5A3A" stroke={INK} strokeWidth={4} />
          <ArmIn from={[150, -1100]} wrist={[14, -150]} sleeve="#1E2A4A" s={2.7} shape="fist" />
        </g>
      )}
    </g>
  );
};

/** A stack of coins + bills on a table edge that slides off and falls at `at`. */
export const MoneySlide: React.FC<{t: number; at: number}> = ({t, at}) => {
  const a = t - at;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#6B6560" />
      {/* table */}
      <rect x={-200} y={1080} width={980} height={50} fill="#7A5A40" stroke={INK} strokeWidth={6} />
      <rect x={-200} y={1130} width={940} height={900} fill="#5E4430" stroke={INK} strokeWidth={6} />
      {Array.from({length: 9}, (_, i) => {
        const slide = a < 0 ? 0 : Math.min(a, 0.35) * 600;
        const off = 520 + i * 10 + slide;
        const fall = a > 0.25 + i * 0.03 ? a - 0.25 - i * 0.03 : 0;
        const x = off + (fall > 0 ? fall * 260 : 0);
        const y = 1080 - 18 - i * 18 + fall * fall * 2600;
        const rot = fall * (200 + i * 40);
        if (y > 2200) return null;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <ellipse cx={0} cy={0} rx={70} ry={20} fill="#D9A93B" stroke={INK} strokeWidth={4} />
            <ellipse cx={0} cy={-6} rx={70} ry={20} fill="#F2C94C" stroke={INK} strokeWidth={4} />
            <text x={0} y={2} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={22} fill="#A8781E">$</text>
          </g>
        );
      })}
      {/* bundle of bills left on the table, sliding too */}
      {[0, 1, 2].map((i) => {
        const slide = a < 0 ? 0 : Math.min(a, 0.4) * 500;
        const fall = a > 0.35 + i * 0.05 ? a - 0.35 - i * 0.05 : 0;
        const x = 260 + i * 60 + slide + fall * 200;
        const y = 1060 - i * 22 + fall * fall * 2400;
        return (
          <g key={'b' + i} transform={`translate(${x} ${y}) rotate(${fall * 120 - 4})`}>
            <rect x={-110} y={-24} width={220} height={48} rx={6} fill="#8FBF8A" stroke={INK} strokeWidth={4} />
            <rect x={-20} y={-24} width={40} height={48} fill="#F3EBDD" stroke={INK} strokeWidth={3} />
            <circle cx={-70} cy={0} r={12} fill="none" stroke="#4E7A4A" strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};
