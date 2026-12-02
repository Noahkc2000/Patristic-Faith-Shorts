import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';
import {ramp} from '../lib/anim';
import {Cam, CamKey, Layer} from '../components/Cam';
import {LightRays, uidOf} from '../props/Nature';
import {Codex} from '../props/Objects';
import {DustMotes} from '../props/Scenery';
import {ByzantineChurch, ClayLampHeld, CryptDetails, Cypress, NightCityLife, OverheadCodex, ScrollLibrary, Sleeve} from './MoralBackgrounds';
import {Hand, Person} from '../characters/Person';
import {BASIL, CHRIST, CHRYSOSTOM, MONK} from '../characters/cast';
import mouthJson from '../data/moral_mouth.json';
import {AncientLaw, BookSide, BookTop, Candlestick, crowdLook, DeerSil, DNA, Flame, HeldLamp, Lampada, MODERN_MAN, OpinionBubble, OrthodoxDoor, PlumbLine, RealGlobe, RuleScroll, SplitFlap, WallIcon, WolfSil} from './MoralProps';

/* v2 of "Who Decides What's Evil?" — every fix from FIX_moral_argument_v2.md. */
const INK = C.ink;
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};

/* ---------- lip sync (Rhubarb): only the character whose words are spoken moves their mouth ---------- */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
/** The narrator (the monk) speaks every line except Christ's quote; Christ speaks only His quote. */
export const lip = (t: number, T: Times, who: 'narrator' | 'christ') => {
  const inQuote = t >= T.no - 0.02 && t <= T.aloneEnd + 0.05;
  if (who === 'christ') return inQuote ? cueAt(t) : 'X';
  return inQuote ? 'X' : cueAt(t);
};

/** Darkness that only changes brightness (black, hue-neutral) with soft holes around the light sources. */
const Shade: React.FC<{lights: {x: number; y: number; r: number}[]; dark: number}> = ({lights, dark}) => {
  const id = uidOf();
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`${id}h`}><stop offset="0" stopColor="#000" /><stop offset="0.5" stopColor="#000" stopOpacity={0.8} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        <mask id={`${id}m`}><rect x={-400} y={-400} width={1880} height={2720} fill="#fff" />{lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={Math.max(1, l.r)} fill={`url(#${id}h)`} />)}</mask>
      </defs>
      <rect x={-400} y={-400} width={1880} height={2720} fill="#000" opacity={dark} mask={`url(#${id}m)`} />
    </g>
  );
};
/** A warm glow drawn BEHIND characters (so scene light never changes skin hue). */
const Glow: React.FC<{x: number; y: number; r: number; o?: number; col?: string}> = ({x, y, r, o = 1, col = '#FFC56A'}) => {
  const id = uidOf();
  return (
    <g>
      <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor={col} stopOpacity={0.55} /><stop offset="1" stopColor={col} stopOpacity={0} /></radialGradient></defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}g)`} opacity={o} />
    </g>
  );
};

/* ======================= the storyteller's cell: a red-glass lampada before an icon ======================= */
const LAMPADA = {x: 700, y: 1250};
const MONK_AT = {x: 430, y: 1760, s: 1.18};
const MonkCell: React.FC<{t: number; T: Times; lit: number; bookOpen: number; lookY?: number; pitch?: number; turn?: number; expressions: [number, any][];
  poses?: [number, any][]; hands?: {l: [number, number]; r: [number, number]}; hold?: {r?: React.ReactNode}; handShape?: {r?: any}; scale?: number}> = ({t, T, lit, bookOpen, lookY = 0, pitch = 0, turn = 0, expressions, poses, hands, hold, handShape, scale = 1}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E2118" /><stop offset="1" stopColor="#3C2C20" /></linearGradient></defs>
      <Layer depth={0.5}>
        <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}w)`} />
        {Array.from({length: 20}).map((_, i) => <rect key={i} x={(i % 5) * 300 - 260 + (Math.floor(i / 5) % 2) * 150} y={200 + Math.floor(i / 5) * 260} width={290} height={250} rx={10} fill="none" stroke="#1A120C" strokeWidth={6} opacity={0.55} />)}
        <path d="M 60 1020 L 60 780 Q 60 660 170 660 Q 280 660 280 780 L 280 1020 Z" fill="#1C2A48" stroke="#14100C" strokeWidth={14} />
        <circle cx={220} cy={750} r={24} fill="#E8E6DA" opacity={0.85} />
        <line x1={170} y1={660} x2={170} y2={1020} stroke="#14100C" strokeWidth={8} />
      </Layer>
      <Layer depth={0.8}>
        <WallIcon x={LAMPADA.x} y={1010} s={0.9} />
        <rect x={860} y={800} width={360} height={18} fill="#4A3020" stroke={INK} strokeWidth={5} />
        {Array.from({length: 5}).map((_, i) => <rect key={i} x={872 + i * 46} y={680 + (i % 3) * 10} width={38} height={120 - (i % 3) * 10} rx={4} fill={['#6A2A18', '#2A3A5A', '#5A4A2A', '#3A2A20'][i % 4]} stroke={INK} strokeWidth={4} />)}
      </Layer>
      <Glow x={LAMPADA.x} y={LAMPADA.y - 20} r={260 + 420 * lit} o={lit} />
      <Lampada x={LAMPADA.x} y={LAMPADA.y} s={0.9} t={t} lit={lit} />
      <g transform={`translate(${MONK_AT.x} ${MONK_AT.y}) scale(${scale}) translate(${-MONK_AT.x} ${-MONK_AT.y})`}>
        <Person look={MONK} x={MONK_AT.x} y={MONK_AT.y} scale={MONK_AT.s} t={t} seed={21} hideBelow viseme={lip(t, T, 'narrator')} turn={turn} lookY={lookY} pitch={pitch} lookX={turn * 0.6}
          expressions={expressions} poses={poses ?? [[-1, 'hold']]} hands={hands} hold={hold} handShape={handShape} />
      </g>
      <Layer depth={1.15}>
        <path d="M -300 1430 L 1380 1430 L 1380 2300 L -300 2300 Z" fill="#4A2E1C" />
        <rect x={-300} y={1424} width={1680} height={26} fill="#6A4228" stroke={INK} strokeWidth={6} />
        {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${-200 + i * 200} ${1480 + (i % 3) * 60} q 80 -6 170 0`} stroke="#3A2214" strokeWidth={4} fill="none" />)}
        <BookSide x={430} y={1440} s={1.0} open={bookOpen} glow={0} />
      </Layer>
      <Shade lights={[{x: LAMPADA.x, y: LAMPADA.y - 40, r: 300 + 700 * lit}]} dark={0.78 - 0.3 * lit} />
    </g>
  );
};
/** The match held in the monk's pinch: the head touches the lampada wick. */
const MatchHeld: React.FC<{flare: number; t: number}> = ({flare, t}) => (
  <g>
    <line x1={0} y1={0} x2={-74} y2={-52} stroke={INK} strokeWidth={11} strokeLinecap="round" />
    <line x1={0} y1={0} x2={-74} y2={-52} stroke="#E3C79A" strokeWidth={5} strokeLinecap="round" />
    <ellipse cx={-77} cy={-55} rx={8} ry={6} fill="#7A1F1F" stroke={INK} strokeWidth={3} transform="rotate(35 -77 -55)" />
    {flare > 0 && <g><Flame x={-78} y={-50} s={0.3 + flare * 0.3} t={t} seed={3} glow={0.5 * flare} />{Array.from({length: 8}).map((_, i) => { const a = (i / 8) * Math.PI * 2; const d = 14 + 40 * flare; return <line key={i} x1={-78 + Math.cos(a) * d * 0.5} y1={-58 + Math.sin(a) * d * 0.5} x2={-78 + Math.cos(a) * d} y2={-58 + Math.sin(a) * d} stroke="#FFD27A" strokeWidth={3} strokeLinecap="round" opacity={flare} />; })}</g>}
  </g>
);

/* ======================= 1. Hook: the monk's hand lights the lampada ======================= */
export const S1: React.FC<ShotProps> = ({t, T}) => {
  const flare = t < 0.03 ? 1 : Math.max(0, 1 - t / 0.4);
  const lit = ramp(t, 0.1, 0.45);
  const away = ramp(t, 0.45, 0.95);
  const target: [number, number] = [(LAMPADA.x + 78 - MONK_AT.x) / MONK_AT.s, (LAMPADA.y + 30 - MONK_AT.y) / MONK_AT.s];
  const rest: [number, number] = [60, -300];
  const hands = t < 0.95 ? {l: [-60, -300] as [number, number], r: [lin(target[0], rest[0], away), lin(target[1], rest[1], away)] as [number, number]} : undefined;
  const keys: CamKey[] = [
    {t: 0, x: LAMPADA.x + 130, y: LAMPADA.y - 10, z: 3.0}, {t: 0.3, x: LAMPADA.x + 120, z: 2.85, ease: 'sine'},
    {t: 0.75, x: 520, y: 1290, z: 1.3, ease: 'expo'}, {t: 1.0, x: 480, y: 1200, z: 1.16, ease: 'sine'}, {t: T.evil1 - 0.1, z: 1.2, ease: 'sine'},
    {t: T.evil1 + 0.18, x: 470, y: 1130, z: 1.32, ease: 'expo'}, {t: T.you, z: 1.34, ease: 'sine'},
  ];
  return (
    <Cam t={t} keys={keys}>
      <MonkCell t={t} T={T} lit={lit} bookOpen={1}
        lookY={lin(0.7, -0.05, ramp(t, T.who - 0.3, T.who + 0.1))} pitch={lin(0.4, 0, ramp(t, T.who - 0.3, T.who + 0.2))}
        expressions={[[-1, 'peaceful'], [T.who - 0.2, 'solemn'], [T.evil1 - 0.25, 'concern']]}
        poses={[[-1, 'hold'], [T.evil1 - 0.4, 'talking'], [T.evil1 + 0.7, 'hold']]}
        hands={hands} hold={t < 0.95 ? {r: <MatchHeld flare={flare} t={t} />} : undefined} handShape={t < 0.95 ? {r: 'pinch'} : undefined} />
    </Cam>
  );
};

/* ======================= 2 & 16. The lone modern person ======================= */
const ColdStage: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1624" /><stop offset="0.6" stopColor="#1C2A3E" /><stop offset="1" stopColor="#0A0F18" /></linearGradient></defs>
      <Layer depth={0.3}><rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}b)`} /></Layer>
      <NightCityLife t={t} part="sky" />
      <Layer depth={0.3}>
        <path d={`M -300 1300 ${Array.from({length: 20}).map((_, i) => { const x = -300 + i * 90; const h = 140 + random(`sk${i}`) * 260; return `L ${x} ${1300 - h} L ${x + 70} ${1300 - h}`; }).join(' ')} L 1500 1300 Z`} fill="#26364C" opacity={0.85} />
        {Array.from({length: 46}).map((_, i) => <rect key={i} x={-280 + random(`wx${i}`) * 1640} y={1080 + random(`wy${i}`) * 200} width={8} height={10} fill="#8FA8C8" opacity={0.25 + 0.2 * Math.sin(t + i)} />)}
      </Layer>
      <NightCityLife t={t} part="near" />
      <Layer depth={0.6}><ellipse cx={540 + Math.sin(t * 0.3) * 80} cy={1330} rx={900} ry={90} fill="#9AB0C8" opacity={0.12} /></Layer>
      <rect x={-300} y={1330} width={1680} height={1000} fill="#121A26" />
    </g>
  );
};
const Platform: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>
    <path d={`M ${x - 70} -200 L ${x + 70} -200 L ${x + 300} ${y} L ${x - 300} ${y} Z`} fill="#DDE8F4" opacity={0.1} />
    <ellipse cx={x} cy={y} rx={300} ry={60} fill="#DDE8F4" opacity={0.16} />
    <path d={`M ${x - 250} ${y} L ${x - 250} ${y + 70} Q ${x} ${y + 120} ${x + 250} ${y + 70} L ${x + 250} ${y} Z`} fill="#2A3444" stroke={INK} strokeWidth={6} />
    <ellipse cx={x} cy={y} rx={250} ry={46} fill="#3E4A5C" stroke={INK} strokeWidth={6} />
    <DustMotes t={t} x0={x - 200} x1={x + 200} y0={300} y1={y} n={20} o={0.5} />
  </g>
);
export const S2: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.you, x: 540, y: 1150, z: 1.0}, {t: T.your - 0.1, x: 550, y: 1110, z: 1.12, ease: 'sine'}, {t: T.your + 0.25, x: 520, y: 1080, z: 1.26, ease: 'expo'}, {t: T.society, z: 1.3, ease: 'sine'}];
  const phase = Math.max(0, t - T.you - 0.2) * 1.6;
  const shrugTilt = 6 * (ramp(t, T.your - 0.2, T.your + 0.3) - ramp(t, T.society - 0.4, T.society));
  return (
    <Cam t={t} keys={keys}>
      <ColdStage t={t} />
      <Platform x={440} y={1560} t={t} />
      <Shade lights={[{x: 440, y: 1200, r: 700}]} dark={0.35} />
      <Person look={MODERN_MAN} x={440} y={1560} scale={0.92} t={t} seed={31} lookX={0.35} lookY={-0.1} tilt={shrugTilt}
        expressions={[[-1, 'neutral'], [T.your - 0.1, 'concern']]} poses={[[-1, 'idle'], [T.your - 0.25, 'shrug']]} />
      <OpinionBubble x={770} y={990} s={1.0} phase={phase} />
    </Cam>
  );
};

/* ======================= 3. Society: the vote board ======================= */
export const S3: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const flip1 = T.slavery, flip2 = T.vote;
  const keys: CamKey[] = [{t: T.society, x: 540, y: 1080, z: 1.14, r: -5}, {t: flip2 - 0.05, x: 540, y: 1060, z: 1.06, r: -7, ease: 'sine'}, {t: flip2 + 0.3, z: 1.16, ease: 'expo'}, {t: T.evolution, z: 1.18, r: -7.5}];
  const rows = [{y: 1330, s: 0.4, n: 8, dx: 128}, {y: 1580, s: 0.54, n: 6, dx: 170}, {y: 1900, s: 0.72, n: 4, dx: 250}];
  let k = 0;
  return (
    <Cam t={t} keys={keys} shake={[[T.good, 5, 0.25], [flip2 + 0.3, 10, 0.4]]}>
      <defs><linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141C28" /><stop offset="1" stopColor="#2A3646" /></linearGradient></defs>
      <Layer depth={0.4}>
        <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}h)`} />
        {[-160, 160, 920, 1240].map((px) => <rect key={px} x={px} y={300} width={90} height={1100} fill="#1E2836" stroke="#10161E" strokeWidth={6} opacity={0.8} />)}
      </Layer>
      <Layer depth={0.7}>{[200, 540, 880].map((bx) => <path key={bx} d={`M ${bx - 30} 200 L ${bx + 30} 200 L ${bx + 220} 1500 L ${bx - 220} 1500 Z`} fill="#C8D8EC" opacity={0.06} />)}</Layer>
      <SplitFlap x={540} y={790} from={t < flip2 - 0.2 ? '    ' : 'GOOD'} to={t < flip2 - 0.2 ? 'GOOD' : 'EVIL'} flipT={t < flip2 - 0.2 ? flip1 : flip2} t={t} s={0.78} />
      <rect x={-300} y={1060} width={1680} height={1300} fill="#1A222E" />
      {rows.map((row, ri) => Array.from({length: row.n}).map((_, i) => {
        const x = 540 + (i - (row.n - 1) / 2) * row.dx + (ri % 2) * 30;
        const j = k++;
        const a = random(`cr${j}`) * 0.6, b = random(`cs${j}`) * 0.6;
        const groupA = j % 2 === 0;
        const poses: [number, any][] = groupA ? [[-1, 'idle'], [T.good - 0.3 + a, 'armsUp'], [flip2 - 0.6 + b * 0.5, 'idle']] : [[-1, 'idle'], [flip2 + 0.05 + b, 'armsUp']];
        return <Person key={`${ri}${i}`} look={crowdLook(j)} back x={x + Math.sin(t * 0.8 + j) * 6} y={row.y} scale={row.s} t={t} seed={40 + j} poses={poses} tilt={Math.sin(t * 0.9 + j * 1.7) * 4} />;
      }))}
      <Shade lights={[{x: 540, y: 820, r: 560}, {x: 540, y: 1500, r: 760}]} dark={0.32} />
    </Cam>
  );
};

/* ======================= 4. Evolution: helix → particles → the hunt ======================= */
export const S4: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const m0 = T.cruelty - 0.35;
  const fly = ramp(t, m0, m0 + 0.5, (x) => x * x * (3 - 2 * x));
  const sil = t >= m0 + 0.5;
  const slow = ramp(t, T.survival - 0.1, T.survival + 0.3);
  const dist = Math.max(0, Math.min(t, T.survival) - m0) + Math.max(0, t - T.survival) * lin(1, 0.3, slow);
  const g = dist * 2.3;
  const lunge = ramp(t, T.survival, T.survival + 0.95);
  const keys: CamKey[] = [{t: T.evolution, x: 540, y: 1060, z: 1.0}, {t: m0, z: 1.05, ease: 'sine'}, {t: m0 + 0.5, x: 560, y: 1230, z: 1.12}, {t: T.survival, z: 1.16, ease: 'sine'}, {t: T.survival + 0.9, x: 540, y: 1250, z: 1.28}];
  const layer = (speed: number) => -((dist * speed * 300) % 1080);
  const wolf = {x: lin(300, 470, lunge), y: 1290 - Math.sin(lunge * Math.PI) * 120 - Math.abs(Math.sin(g * Math.PI)) * 14, s: 0.95};
  const deer = {x: 760 + Math.sin(g * 0.5) * 8, y: 1380 - Math.abs(Math.sin(g * Math.PI)) * 24, s: 1.2};
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4E6A8A" /><stop offset="0.45" stopColor="#8EA6BE" /><stop offset="0.62" stopColor="#D8DCD8" /><stop offset="1" stopColor="#B8BEC0" /></linearGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}s)`} />
      {/* soft layered clouds drifting slowly */}
      {[[200, 520, 420, 50], [760, 640, 520, 60], [420, 820, 600, 44], [980, 900, 380, 36]].map(([cx, cy, rx, ry], i) => (
        <g key={`cl${i}`} opacity={0.5}>
          <ellipse cx={cx - dist * 8 * (i + 1)} cy={cy} rx={rx} ry={ry} fill="#E4E8EC" />
          <ellipse cx={cx - dist * 8 * (i + 1) + rx * 0.3} cy={cy - ry * 0.6} rx={rx * 0.55} ry={ry * 0.8} fill="#EEF1F4" />
          <ellipse cx={cx - dist * 8 * (i + 1)} cy={cy + ry * 0.5} rx={rx * 0.9} ry={ry * 0.4} fill="#C8D0D8" opacity={0.6} />
        </g>
      ))}
      {[0, 1080, 2160].map((o) => (
        <g key={o}>
          {/* far range: pale and hazy (atmospheric perspective), snow on the peaks, a lit face and a shadow face */}
          <g transform={`translate(${layer(0.15) + o - 300} 0)`}>
            <path d="M 0 1190 L 90 1040 L 150 1080 L 260 900 L 330 960 L 420 860 L 520 1000 L 600 950 L 700 1060 L 800 920 L 900 1010 L 1000 970 L 1080 1190 Z" fill="#A9B4C0" />
            <path d="M 260 900 L 300 1190 L 420 860 L 360 1190 Z M 800 920 L 840 1190 L 900 1010 Z" fill="#8E9AA8" opacity={0.7} />
            <path d="M 240 934 L 260 900 L 282 932 L 270 926 L 258 940 Z M 400 894 L 420 860 L 444 892 L 430 886 L 418 900 Z M 784 948 L 800 920 L 818 946 L 806 942 Z" fill="#F2F5F8" />
          </g>
          {/* middle range: darker, with ridges and shading */}
          <g transform={`translate(${layer(0.35) + o - 300} 0)`}>
            <path d="M 0 1260 L 120 1110 L 200 1160 L 330 1040 L 460 1150 L 560 1090 L 680 1180 L 790 1080 L 920 1170 L 1000 1130 L 1080 1260 Z" fill="#76828E" />
            <path d="M 330 1040 L 380 1260 L 460 1150 Z M 790 1080 L 830 1260 L 920 1170 Z M 120 1110 L 150 1260 L 200 1160 Z" fill="#5E6A76" opacity={0.75} />
          </g>
          {/* rolling hills with a scatter of pines */}
          <g transform={`translate(${layer(0.6) + o - 300} 0)`}>
            <path d="M 0 1330 Q 200 1230 420 1290 Q 640 1230 860 1300 Q 980 1260 1080 1330 L 1080 1440 L 0 1440 Z" fill="#5C6A62" />
            {Array.from({length: 9}).map((_, i) => { const px = 40 + i * 118 + random(`pn${i}`) * 40, py = 1300 + random(`po${i}`) * 30; return <path key={i} d={`M ${px} ${py} l 14 -46 l 14 46 Z`} fill="#3E4A44" />; })}
          </g>
        </g>
      ))}
      <rect x={-300} y={1120} width={1680} height={180} fill="#C8D2DA" opacity={0.18} />
      <rect x={-300} y={1400} width={1680} height={1000} fill="#4A545C" />
      {[0, 1080, 2160].map((o) => Array.from({length: 14}).map((_, i) => (
        <path key={`${o}${i}`} transform={`translate(${layer(1.0) + o - 300 + random(`gr${i}`) * 1080} ${1430 + random(`gs${i}`) * 300})`} d="M 0 0 l 6 -26 l 6 26 m 4 0 l 8 -20 l 4 20" stroke="#3A4248" strokeWidth={4} fill="none" />
      )))}
      {/* the helix: solid until it breaks into particles that fly into the two animals (no double exposure) */}
      {fly <= 0 && <DNA x={540} y={1080} h={980} t={t} dissolve={0} />}
      {fly > 0 && !sil && Array.from({length: 70}).map((_, i) => {
        const v = i / 69;
        const sx = 540 + Math.sin(v * Math.PI * 3.2 + m0 * 2.2 + (i % 2) * Math.PI) * 110, sy = 1080 - 490 + v * 980;
        const toWolf = i % 2 === 0;
        const tx = (toWolf ? wolf.x : deer.x) + (random(`px${i}`) - 0.5) * 260, ty = (toWolf ? wolf.y : deer.y) - 40 + (random(`py${i}`) - 0.5) * 90;
        return <circle key={i} cx={lin(sx, tx, fly)} cy={lin(sy, ty, fly)} r={8 - 4 * fly} fill={i % 3 ? '#7FD0E8' : '#E6A86A'} />;
      })}
      {sil && (
        <g>
          <WolfSil x={wolf.x} y={wolf.y} s={wolf.s} g={g} rot={lunge > 0 && lunge < 1 ? -12 * Math.sin(lunge * Math.PI) : 0} col="#1A1E26" />
          <DeerSil x={deer.x} y={deer.y} s={deer.s} g={g + 0.3} rot={Math.sin(g * Math.PI * 2) * 3} col="#2A303A" />
          {/* dust kicked up by the hooves and paws */}
          {Array.from({length: 8}).map((_, i) => {
            const life = (g * 0.5 + i / 8) % 1;
            const who = i % 2 ? deer : wolf;
            return <circle key={i} cx={who.x - 120 * who.s - life * 140} cy={1440 + (i % 2 ? 40 : 0) - life * 30} r={10 + life * 22} fill="#B8B0A0" opacity={0.45 * (1 - life)} />;
          })}
        </g>
      )}
      {/* near foreground: recognisable rocks and grass, moving faster (parallax) */}
      {[0, 1080, 2160].map((o) => (
        <g key={`n${o}`} transform={`translate(${layer(1.4) + o - 300} 0)`}>
          <path d="M 80 1920 Q 90 1820 150 1800 Q 220 1790 250 1840 Q 270 1880 260 1920 Z" fill="#6A7280" stroke={INK} strokeWidth={4} />
          {[400, 460, 700].map((gx) => <path key={gx} d={`M ${gx} 1920 l 10 -60 l 8 60 m 6 0 l 14 -50 l 6 50`} stroke="#5A6A4A" strokeWidth={6} fill="none" />)}
        </g>
      ))}
      <rect x={-300} y={-300} width={1680} height={2600} fill="#1A2A44" opacity={0.15} />
    </Cam>
  );
};

/* ======================= the freeze: three bands below the captions, then glass flies at the camera ======================= */
export const Triptych: React.FC<{T: Times}> = ({T}) => {
  const bands = [{C: S2, t: T.you + 0.6, fx: 520, fy: 1150}, {C: S3, t: T.vote + 0.85, fx: 540, fy: 1100}, {C: S4, t: T.survival + 0.5, fx: 580, fy: 1300}];
  const top = 620, h = (1920 - top) / 3;
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#07080C" />
      {bands.map(({C: Sh, t, fx, fy}, i) => (
        <g key={i}>
          <defs><clipPath id={`trip${i}`}><rect x={0} y={top + i * h} width={1080} height={h} /></clipPath></defs>
          <g clipPath={`url(#trip${i})`}>
            <g transform={`translate(540 ${top + i * h + h / 2}) scale(0.62) translate(${-fx} ${-fy})`}><Sh t={t} T={T} /></g>
          </g>
          <rect x={0} y={top + i * h} width={1080} height={h} fill="none" stroke="#0A0A0E" strokeWidth={12} />
        </g>
      ))}
    </g>
  );
};
export const SHARDS = (() => {
  const cx = 540, cy = 1270, n = 9;
  const angs = Array.from({length: n}).map((_, i) => (i / n) * Math.PI * 2 + (random(`sa${i}`) - 0.5) * 0.4).sort((a, b) => a - b);
  const rings = [0, 280, 3000];
  const out: {pts: [number, number][]; c: [number, number]}[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = angs[i], a1 = angs[(i + 1) % n] + (i === n - 1 ? Math.PI * 2 : 0);
    for (let r = 0; r < 2; r++) {
      const r0 = rings[r], r1 = rings[r + 1];
      const p = (a: number, rr: number): [number, number] => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
      const pts: [number, number][] = r0 === 0 ? [p(a0, 0), p(a0, r1), p((a0 + a1) / 2, r1 * 1.1), p(a1, r1)] : [p(a0, r0), p(a0, r1), p(a1, r1), p(a1, r0), p((a0 + a1) / 2, r0 * 1.1)];
      out.push({pts, c: [pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length]});
    }
  }
  return out;
})();

/* ======================= 5. The monk, close: "You KNOW it" ======================= */
export const S5: React.FC<ShotProps> = ({t, T}) => {
  const lean = ramp(t, T.know - 0.25, T.know + 0.1, (x) => 1 - Math.pow(1 - x, 3));
  const keys: CamKey[] = [{t: T.shatterEnd, x: 470, y: 1130, z: 1.5}, {t: T.know - 0.1, x: 468, y: 1115, z: 1.62, ease: 'sine'}, {t: T.know + 0.15, x: 465, y: 1100, z: 1.82, ease: 'expo'}, {t: T.everywhere, z: 1.86, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <MonkCell t={t} T={T} lit={1} bookOpen={1} lookY={0} turn={-0.12} scale={1 + 0.06 * lean} pitch={T.know < t && t < T.know + 0.3 ? 0.25 : 0}
        expressions={[[-1, 'concern'], [T.know - 0.25, 'solemn']]} poses={[[-1, 'hold'], [T.know - 0.3, 'talking'], [T.know + 0.5, 'hold']]} />
    </Cam>
  );
};

/* ======================= 6. Everywhere / Always ======================= */
export const S6a: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.everywhere, x: 540, y: 1100, z: 1.0}, {t: T.always, z: 1.07, r: 2, ease: 'sine'}]}>
    <rect x={-300} y={-300} width={1680} height={2600} fill="#060A16" />
    <Layer depth={0.3}>{Array.from({length: 80}).map((_, i) => <circle key={i} cx={random(`gs${i}`) * 1280 - 100} cy={random(`gt${i}`) * 2100 - 100} r={1.5 + random(`gu${i}`) * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.sin(t * 3 + i)} />)}</Layer>
    <RealGlobe x={540} y={1110} r={350} t={t} />
  </Cam>
);
export const S6b: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  return (
    <Cam t={t} keys={[{t: T.always - 0.01, x: 540, y: 1120, z: 1.04}, {t: T.always + 0.2, z: 1.16, ease: 'expo'}, {t: T.so, z: 1.2, r: -1.5, ease: 'sine'}]}>
      <defs><radialGradient id={`${id}g`} cx="0.3" cy="0.3"><stop offset="0" stopColor="#5A4632" /><stop offset="1" stopColor="#140E0A" /></radialGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}g)`} />
      <AncientLaw x={520} y={1130} s={1.0} t={t} />
      <Shade lights={[{x: 320, y: 820, r: 1000}]} dark={0.35} />
    </Cam>
  );
};

/* ======================= 7. Overhead: the monk's hands open the book, a finger turns a page, the dive ======================= */
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const open = ramp(t, T.so + 0.05, T.so + 0.7);
  const page = ramp(t, T.so + 0.9, T.so + 1.6);
  const glow = ramp(t, T.so + 1.4, T.answer - 0.5);
  const keys: CamKey[] = [{t: T.so, x: 540, y: 1100, z: 1.08, r: -6}, {t: T.answer - 0.45, x: 540, y: 1080, z: 1.22, r: 3, ease: 'sine'}, {t: T.answer, x: 560, y: 1060, z: 7.5, r: 8, ease: 'cubic'}];
  const pageX = Math.cos(page * Math.PI);
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5A3A22" /><stop offset="1" stopColor="#3A2414" /></linearGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}t)`} />
      {Array.from({length: 24}).map((_, i) => <path key={i} d={`M -300 ${i * 100 + random(`tg${i}`) * 40} q 800 ${(random(`th${i}`) - 0.5) * 40} 1680 0`} stroke="#2A180C" strokeWidth={4} opacity={0.5} fill="none" />)}
      <BookTop x={540} y={1100} s={1.0} open={open} glow={glow} t={t} />
      {/* a page turning, lifted by the monk's finger */}
      {page > 0 && page < 1 && (
        <g transform={`translate(540 1100) scale(${pageX} 1)`}>
          <path d="M 0 -280 Q 150 -296 300 -282 L 300 280 Q 150 266 0 280 Z" fill="#F7EED8" stroke={INK} strokeWidth={6} />
        </g>
      )}
      {page > 0 && page < 1 && <Hand x={540 + 300 * pageX} y={1300} ang={-90 - 30 * pageX} side={1} kind="point" skin={MONK.skin} shade={MONK.skinShade} s={1.6} />}
      {/* the monk's own hands grip the lower corners (thumbs on the pages, fingers under the cover); black sleeves run off frame */}
      {[-1, 1].map((sd) => {
        const hx = 540 + sd * 290, hy = 1395;
        return (
          <g key={sd}>
            <path d={`M ${hx - 130 + sd * 60} 2300 L ${hx - 62} ${hy + 70} Q ${hx} ${hy + 40} ${hx + 62} ${hy + 70} L ${hx + 130 + sd * 60} 2300 Z`} fill="#2C2834" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <path d={`M ${hx - 66} ${hy + 80} Q ${hx} ${hy + 50} ${hx + 66} ${hy + 80}`} fill="none" stroke="#4A4656" strokeWidth={8} />
            <Hand x={hx} y={hy + 40} ang={-90 + sd * 6} side={sd as 1 | -1} kind="grip" skin={MONK.skin} shade={MONK.skinShade} s={2.4} />
          </g>
        );
      })}
      <Glow x={540} y={1100} r={500 * glow} o={glow} col="#FFF0C0" />
      <Shade lights={[{x: 980, y: 380, r: 1100}, {x: 540, y: 1100, r: 600 * glow}]} dark={0.4 - 0.2 * glow} />
    </Cam>
  );
};

/* ======================= 8–10. The dark with one candle; St. Basil ======================= */
const Crypt: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <g>
      <defs><radialGradient id={`${id}g`} cy="0.55"><stop offset="0" stopColor="#2A1E14" /><stop offset="1" stopColor="#050403" /></radialGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}g)`} />
      <Layer depth={0.4}>{[-2, -1, 0, 1, 2].map((k) => <path key={k} d={`M ${540 + k * 470 - 190} 1500 L ${540 + k * 470 - 190} 780 Q ${540 + k * 470 - 190} 560 ${540 + k * 470} 560 Q ${540 + k * 470 + 190} 560 ${540 + k * 470 + 190} 780 L ${540 + k * 470 + 190} 1500`} fill="none" stroke="#3A2E22" strokeWidth={36} opacity={0.55} />)}</Layer>
      <Layer depth={0.7}>{[-1, 1].map((sd) => <rect key={sd} x={540 + sd * 420 - 50} y={500} width={100} height={1000} fill="#2A2018" stroke="#1A120C" strokeWidth={8} />)}</Layer>
      <rect x={-300} y={1500} width={1680} height={900} fill="#0E0B08" />
      <CryptDetails t={t} />
      <Layer depth={1.3}><path d="M -300 1900 Q 540 1840 1380 1900 L 1380 2400 L -300 2400 Z" fill="#070605" /></Layer>
      <DustMotes t={t} x0={300} x1={780} y0={700} y1={1450} n={26} o={0.5} />
    </g>
  );
};
export const S8: React.FC<ShotProps> = ({t, T}) => {
  const flash = t < T.answer + 0.1 ? 1 - (t - T.answer) / 0.1 : 0; // 3-frame gold flash on the landing
  const wisp = ramp(t, T.because - 0.1, T.thing + 0.5);
  const thin = ramp(t, T.isnt + 0.1, T.thing + 0.7);
  const keys: CamKey[] = [{t: T.answer, x: 540, y: 700, z: 1.0}, {t: T.answer + 0.9, x: 540, y: 1080, z: 1.02}, {t: T.noone, z: 1.08, ease: 'sine'},
    {t: T.because - 0.2, x: 540, y: 1100, z: 1.3}, {t: T.because + 0.4, x: 540, y: 1090, z: 2.3, ease: 'cubic'}, {t: T.basil, z: 2.4, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <Crypt t={t} />
        <Glow x={540} y={1090} r={560} />
        <Candlestick x={540} y={1500} s={1.2} t={t} />
        {wisp > 0 && thin < 1 && (
          <g opacity={(1 - thin) * Math.min(1, wisp * 3)}>
            {Array.from({length: 6}).map((_, i) => <ellipse key={i} cx={lin(160, 420, wisp) + i * 22 + Math.sin(t * 2 + i) * 14} cy={1070 + Math.sin(i * 1.7) * 60} rx={90 - i * 8} ry={40 - i * 4} fill="#000" opacity={0.55} />)}
          </g>
        )}
        <Shade lights={[{x: 540, y: 1080, r: 680}]} dark={0.72} />
      </Cam>
      {flash > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FFE7A8" opacity={flash * 0.8} />}
    </g>
  );
};
const BASIL_LOOK = BASIL;
const BasilFig: React.FC<{t: number; x: number; y: number; s?: number; walking?: boolean; expressions: [number, any][]; poses: [number, any][]; lookX?: number}> = ({t, x, y, s = 1.06, walking, expressions, poses, lookX = -0.4}) => (
  <Person look={BASIL_LOOK} x={x} y={y} scale={s} build={0.88} headStretch={[0.84, 1.14]} t={t} seed={51} walking={walking} lookX={lookX} lookY={0.1} turn={-0.2}
    expressions={expressions} poses={poses} hold={{r: <Codex x={6} y={-6} s={1.05} />}} />
);
export const S9: React.FC<ShotProps> = ({t, T}) => {
  const enter = ramp(t, T.basil, T.basil + 0.85, (x) => 1 - Math.pow(1 - x, 2));
  const keys: CamKey[] = [{t: T.basil, x: 600, y: 1260, z: 1.1}, {t: T.evilHas - 0.1, x: 610, y: 1240, z: 1.17, ease: 'sine'}, {t: T.evilHas + 0.3, x: 620, y: 1160, z: 1.42, ease: 'expo'}, {t: T.lack0, z: 1.46, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Crypt t={t} />
      <Glow x={300} y={1160} r={700} />
      <Candlestick x={300} y={1560} s={1.15} t={t} />
      <BasilFig t={t} x={lin(930, 660, enter)} y={1820} walking={enter > 0 && enter < 1}
        expressions={[[-1, 'peaceful'], [T.evilHas, 'solemn']]} poses={[[-1, 'book'], [T.taught - 0.2, 'teach']]} />
      <Shade lights={[{x: 300, y: 1160, r: 780}]} dark={0.62} />
    </Cam>
  );
};
export const S10: React.FC<ShotProps> = ({t, T}) => {
  const tOut = T.darkness, tBack = T.absence - 0.15;
  const cup = ramp(t, T.lack0, T.lack0 + 0.8, (x) => 1 - Math.pow(1 - x, 2));
  const lit = t < tOut ? 1 : t < tBack ? 0 : ramp(t, tBack, tBack + 0.25);
  const smoke = ramp(t, tOut, tOut + 1.0);
  // the returning light grows outward from one small flame; Basil is simply there when it reaches him
  const R = t < tOut + 0.08 ? 640 : t < tBack ? 0 : lin(18, 950, ramp(t, tBack + 0.1, T.light + 0.9, (x) => x * x));
  const keys: CamKey[] = [{t: T.lack0, x: 540, y: 1140, z: 2.0}, {t: tOut, x: 545, y: 1110, z: 2.2, ease: 'sine'},
    {t: tBack + 0.2, x: 545, y: 1110, z: 2.0}, {t: T.light + 0.9, x: 620, y: 1230, z: 1.12, ease: 'cubic'}, {t: T.and2, z: 1.16, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Crypt t={t} />
      <Glow x={540} y={1100} r={600} o={lit} />
      <Candlestick x={540} y={1500} s={1.2} t={t} lit={lit} smoke={t > tOut && t < tBack + 0.6 ? smoke : 0} />
      {t >= tOut + 0.08 && <BasilFig t={t} x={790} y={1820} s={1.0} expressions={[[-1, 'solemn'], [T.light, 'peaceful']]} poses={[[-1, 'book']]} lookX={-0.6} />}
      {/* St. Basil's own hands (white cuffs) cup the flame; they withdraw as it goes out */}
      {t < tOut + 0.3 && [-1, 1].map((sd) => {
        const hx = 540 + sd * lin(230, 64, cup) + (t > tOut ? sd * (t - tOut) * 300 : 0);
        return (
          <g key={sd}>
            <path d={`M ${hx + sd * 34} 1128 L ${hx + sd * 330} 1236 L ${hx + sd * 338} 1176 L ${hx + sd * 44} 1092 Z`} fill="#E9DFC8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d={`M ${hx + sd * 34} 1128 Q ${hx + sd * 24} 1110 ${hx + sd * 44} 1092`} fill="none" stroke="#C9BFA8" strokeWidth={6} />
            <Hand x={hx} y={1110} ang={sd > 0 ? 200 : -20} side={sd > 0 ? -1 : 1} kind="cup" skin={BASIL.skin} shade={BASIL.skinShade} s={1.15} />
          </g>
        );
      })}
      <Shade lights={[{x: 540, y: 1090, r: R}]} dark={t < tOut ? 0.68 : 1} />
      {t > tOut && t < tBack && (() => {
        const e = 1 - ramp(t, tOut, tOut + 0.9); // the wick's ember fades; a thin curl of smoke rises in its faint glow
        const u = ramp(t, tOut, tBack);
        return (
          <g>
            <circle cx={540} cy={1088} r={26} fill="#FF8A3A" opacity={0.18 * e} />
            <circle cx={540} cy={1088} r={5} fill="#FFB060" opacity={0.95 * e} />
            <path d={`M 540 1082 C ${528 + u * 12} ${1040 - u * 30}, ${560 - u * 20} ${1000 - u * 60}, ${536 + Math.sin(t * 2) * 10} ${960 - u * 120}`} fill="none" stroke="#B8B0B8" strokeWidth={6} strokeLinecap="round" opacity={0.35 * (1 - u * 0.7)} />
          </g>
        );
      })()}
      {t >= tBack && t < T.light + 0.9 && <Flame x={540} y={1092} s={0.9 * lit} t={t} o={1} glow={0.5} />}
    </Cam>
  );
};

/* ======================= 11. The rulebook dissolves into light ======================= */
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const unroll = ramp(t, T.and2 + 0.05, T.rulebook + 0.3);
  const dissolve = ramp(t, T.made - 0.15, T.christ1 - 0.05, (x) => x * x * (3 - 2 * x));
  const keys: CamKey[] = [{t: T.and2, x: 540, y: 1200, z: 1.08}, {t: T.made - 0.15, x: 540, y: 1220, z: 1.13, ease: 'sine'}, {t: T.christ1, x: 540, y: 820, z: 1.08, ease: 'cubic'}];
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2A18" /><stop offset="1" stopColor="#1A120A" /></linearGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}g)`} />
      <Layer depth={0.5}>{[-1, 1].map((k) => <path key={k} d={`M ${540 + k * 420 - 120} 1800 L ${540 + k * 420 - 120} 600 Q ${540 + k * 420 - 120} 440 ${540 + k * 420} 440 Q ${540 + k * 420 + 120} 440 ${540 + k * 420 + 120} 600 L ${540 + k * 420 + 120} 1800`} fill="none" stroke="#4A3824" strokeWidth={30} opacity={0.6} />)}</Layer>
      <Glow x={540} y={300} r={600} o={0.3 + 0.6 * dissolve} col="#FFE7A8" />
      <ScrollLibrary t={t} />
      <RuleScroll x={540} y={760} h={980} unroll={unroll} dissolve={dissolve} t={t} />
      <LightRays x={540} y={-100} opacity={0.25 + 0.5 * dissolve} t={t} color="#FFF1C2" spread={0.9} />
    </Cam>
  );
};

/* ======================= 12–13. Christ: low angle, His words; then close on "Goodness is who He is" ======================= */
export const S12: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const flash = t < T.christ1 + 0.1 ? 1 - (t - T.christ1) / 0.1 : 0;
  const rays = ramp(t, T.goodness - 0.1, T.is3 + 0.3);
  const keys: CamKey[] = [
    {t: T.christ1, x: 540, y: 1260, z: 1.02}, {t: T.godAlone - 0.1, x: 540, y: 1230, z: 1.12, ease: 'sine'}, {t: T.godAlone + 0.2, z: 1.2, ease: 'expo'},
    {t: T.goodness - 0.05, x: 540, y: 1200, z: 1.24, ease: 'sine'}, {t: T.goodness + 0.35, x: 540, y: 1030, z: 2.0, ease: 'expo'},
    {t: T.is3 - 0.05, z: 2.06, ease: 'sine'}, {t: T.is3 + 0.18, x: 540, y: 1010, z: 2.25, ease: 'expo'}, {t: T.chrys, z: 2.3, ease: 'sine'},
  ];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B8862E" /><stop offset="0.5" stopColor="#E0BA62" /><stop offset="1" stopColor="#8A5A22" /></linearGradient>
          <radialGradient id={`${id}b`}><stop offset="0" stopColor="#FFF6DC" stopOpacity={0.85} /><stop offset="0.6" stopColor="#FFE7A8" stopOpacity={0.35} /><stop offset="1" stopColor="#FFE7A8" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}s)`} />
        <Layer depth={0.5}>
          <path d="M 60 1800 L 60 820 Q 60 380 540 380 Q 1020 380 1020 820 L 1020 1800" fill="#C99A3A" stroke="#7A5A2A" strokeWidth={14} opacity={0.5} />
          <path d="M 160 1800 L 160 860 Q 160 500 540 500 Q 920 500 920 860 L 920 1800" fill="none" stroke="#7A5A2A" strokeWidth={8} opacity={0.4} />
        </Layer>
        {/* divine light: broad rays and a soft bloom from behind His WHOLE figure (never a ring or disc at the head) */}
        <ellipse cx={540} cy={1350} rx={520} ry={760} fill={`url(#${id}b)`} />
        <LightRays x={540} y={1380} opacity={0.35 + 0.45 * rays} t={t} color="#FFF6D8" spread={1.6} />
        <rect x={-300} y={1640} width={1680} height={700} fill="#7A5A2A" opacity={0.55} />
        <Person look={CHRIST} x={540} y={1900} scale={1.28} t={t} seed={61} viseme={lip(t, T, 'christ')} lookY={0.18} tilt={t > T.goodness ? 3 : 0}
          expressions={[[-1, 'peaceful'], [T.goodness, 'gentle']]} pose="blessing" hold={{l: <GospelHeld />}} />
      </Cam>
      {flash > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF4D0" opacity={flash} />}
    </g>
  );
};

/* The Gospel book resting ON Christ's left palm (icon style): the book sits above the hand, its lower edge in the palm,
   the fingers wrap over the bottom front edge (drawn on top by the grip layering), and a strip of page edges shows its thickness. */
const GospelHeld: React.FC = () => (
  <g transform="translate(14 -60) rotate(-6)">
    <rect x={-50} y={56} width={100} height={14} rx={4} fill="#EFE3C8" stroke="#1B1611" strokeWidth={5} />
    <path d="M -40 62 L 40 62 M -40 66 L 40 66" stroke="#B9A57E" strokeWidth={2} />
    <Codex x={0} y={0} s={1.0} />
  </g>
);

/* ======================= 14–15. St. John Chrysostom and the conscience ======================= */
const SilDefs: React.FC<{id: string}> = ({id}) => (
  <filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.12  0 0 0 0 0.16  0 0 0 1 0" /></filter>
);
export const S14: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const flash = t < T.chrys + 0.1 ? 1 - (t - T.chrys) / 0.1 : 0;
  const beat = (tt: number) => { const p = ((tt - T.thats) % 0.9 + 0.9) % 0.9; return Math.max(0, 1 - Math.abs(p - 0.05) / 0.12) + 0.6 * Math.max(0, 1 - Math.abs(p - 0.3) / 0.12); };
  const glow = ramp(t, T.thats, T.thats + 0.4);
  const keys: CamKey[] = [
    {t: T.chrys, x: 540, y: 1250, z: 1.04}, {t: T.planted, x: 580, y: 1250, z: 1.12, ease: 'sine'},
    {t: T.planted + 0.9, x: 620, y: 1260, z: 1.24, ease: 'cubic'}, {t: T.thats - 0.1, x: 640, y: 1270, z: 1.3, ease: 'sine'},
    {t: T.conscience + 0.3, x: 800, y: 1470, z: 2.5, ease: 'cubic'}, {t: T.so2, z: 2.6, ease: 'sine'},
  ];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <defs><SilDefs id={`${id}sil`} /><linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A3622" /><stop offset="1" stopColor="#2A1C10" /></linearGradient></defs>
        <Layer depth={0.4}><rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}w)`} />
          {[-1, 0, 1, 2].map((k) => <path key={k} d={`M ${-60 + k * 420} 1600 L ${-60 + k * 420} 820 Q ${-60 + k * 420} 600 ${150 + k * 420} 600 Q ${360 + k * 420} 600 ${360 + k * 420} 820 L ${360 + k * 420} 1600`} fill="#3A2A1A" stroke="#22160C" strokeWidth={14} />)}
        </Layer>
        <Layer depth={0.75}>{[150, 570, 990].map((lx, i) => (
          <g key={lx}><line x1={lx} y1={-200} x2={lx} y2={760} stroke="#1A120A" strokeWidth={4} /><path d={`M ${lx - 30} 760 L ${lx + 30} 760 L ${lx + 20} 800 L ${lx - 20} 800 Z`} fill="#8A6A3A" stroke={INK} strokeWidth={4} /><circle cx={lx} cy={752} r={9 + Math.sin(t * 9 + i) * 2} fill="#FFE08A" /></g>
        ))}</Layer>
        <rect x={-300} y={1600} width={1680} height={800} fill="#1E140C" />
        <Glow x={570} y={800} r={700} o={0.7} />
        <Shade lights={[{x: 570, y: 780, r: 760}, {x: 800, y: 1500, r: 380 * glow}]} dark={0.42} />
        {/* the person (a silhouette) turns his head slightly toward the saint */}
        <g filter={`url(#${id}sil)`}>
          <Person look={MODERN_MAN} x={800} y={1820} scale={0.95} t={t} seed={71} pose="idle" turn={lin(0, -0.35, ramp(t, T.planted - 0.2, T.planted + 0.5))} />
        </g>
        {glow > 0 && <g><circle cx={800} cy={1500} r={(60 + 30 * beat(t)) * glow} fill="#FFD98A" opacity={0.35 * glow} /><circle cx={800} cy={1500} r={(22 + 10 * beat(t)) * glow} fill="#FFF4CC" opacity={glow} /></g>}
        <Person look={CHRYSOSTOM} x={300} y={1850} scale={1.1} build={0.84} headStretch={[0.8, 1.16]} t={t} seed={72} turn={0.45} lookX={0.75}
          expressions={[[-1, 'peaceful'], [T.planted, 'solemn']]} poses={[[-1, 'idle'], [T.said - 0.2, 'talking'], [T.planted - 0.25, 'pointing'], [T.thats - 0.2, 'talking']]} />
      </Cam>
      {flash > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF0C8" opacity={flash} />}
    </g>
  );
};

/* ======================= 16. The person looks up: a plumb line from the light ======================= */
export const S16: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const eio = (x: number) => x * x * (3 - 2 * x);
  // 1. "something evil": a crooked stone wall stacks up beside him, leaning; he looks over at it
  const build = ramp(t, T.callEvil - 0.1, T.callEvil + 0.55);
  const lean = 9 * eio(ramp(t, T.callEvil + 0.2, T.callEvil + 0.8));
  // 2. "measuring": the straight line drops from the light right beside the wall's foot, swings, settles
  const drop = ramp(t, T.measuring - 0.35, T.measuring + 0.25, (x) => 1 - Math.pow(1 - x, 3));
  // 3. the gap between straight and crooked lights up
  const gap = ramp(t, T.measuring + 0.3, T.measuring + 0.7, eio);
  // 4. "against Someone": he looks up into the light
  const look = ramp(t, T.callEvil, T.callEvil + 0.4, eio);
  const up = ramp(t, T.someone - 0.45, T.someone + 0.25, eio);
  const head = ramp(t, T.someone - 0.3, T.someone + 0.5);
  const WX = 700, WY = 1662, WW = 130, WH = 640; // wall foot (left corner) and size
  const rows = 10, rh = WH / rows;
  const topShift = Math.tan((lean * Math.PI) / 180) * WH; // how far the top has leaned right
  const keys: CamKey[] = [{t: T.so2, x: 560, y: 1150, z: 1.0}, {t: T.measuring, x: 600, y: 1170, z: 1.06, ease: 'sine'}, {t: T.someone - 0.1, x: 590, y: 1160, z: 1.1, ease: 'sine'}, {t: T.someone + 0.2, x: 470, y: 1110, z: 1.42, ease: 'expo'}, {t: T.real, z: 1.46, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <defs><radialGradient id={`${id}l`}><stop offset="0" stopColor="#FFF8E0" /><stop offset="0.4" stopColor="#FFE08A" stopOpacity={0.6} /><stop offset="1" stopColor="#FFE08A" stopOpacity={0} /></radialGradient></defs>
      <ColdStage t={t} />
      <circle cx={760} cy={-40} r={560} fill={`url(#${id}l)`} opacity={0.6 + 0.4 * drop} />
      <LightRays x={760} y={-120} opacity={0.3 + 0.4 * drop} t={t} color="#FFF1C2" spread={0.8} />
      <path d="M -300 1660 Q 540 1590 1380 1660 L 1380 2300 L -300 2300 Z" fill="#2A3444" stroke={INK} strokeWidth={8} />
      {/* the crooked wall: rows of stones stack up, then the whole wall leans (pivoting on its foot) */}
      {build > 0 && (
        <g transform={`rotate(${lean} ${WX} ${WY})`}>
          {Array.from({length: rows}).map((_, r) => {
            const shown = Math.min(1, Math.max(0, build * rows - r));
            if (shown <= 0) return null;
            const y = WY - (r + 1) * rh;
            const drop2 = (1 - eio(shown)) * -60;
            return (
              <g key={r} transform={`translate(0 ${drop2})`} opacity={Math.min(1, shown * 2)}>
                {(r % 2 ? [0, 0.5] : [0, 0.62]).map((f, j) => {
                  const x0 = WX + (j === 0 ? 0 : WW * f), x1 = j === 0 ? WX + WW * (r % 2 ? 0.5 : 0.62) : WX + WW;
                  return <rect key={j} x={x0 + 2} y={y + 2} width={x1 - x0 - 4} height={rh - 4} rx={6} fill={(r + j) % 3 ? '#9098AA' : '#A3AABA'} stroke={INK} strokeWidth={4} />;
                })}
              </g>
            );
          })}
          {/* light from the right catches the wall's right edge */}
          {build >= 1 && <line x1={WX + WW - 5} y1={WY - 4} x2={WX + WW - 5} y2={WY - WH + 4} stroke="#D8DEE8" strokeWidth={6} opacity={0.8} />}
          {/* a crack and a chipped stone: it is failing */}
          {build >= 1 && <path d={`M ${WX + 96} ${WY - 4 * rh} L ${WX + 78} ${WY - 5 * rh + 10} L ${WX + 104} ${WY - 6 * rh} L ${WX + 86} ${WY - 7 * rh + 6}`} fill="none" stroke={INK} strokeWidth={4} opacity={eio(ramp(t, T.callEvil + 0.6, T.callEvil + 1))} />}
          {/* the leaning face glows red once it is measured */}
          {gap > 0 && <line x1={WX} y1={WY} x2={WX} y2={WY - WH} stroke="#E0503A" strokeWidth={9} opacity={0.85 * gap} strokeLinecap="round" />}
        </g>
      )}
      {build > 0 && <ellipse cx={WX + WW / 2 + 20} cy={WY + 6} rx={120} ry={16} fill="#000" opacity={0.35} />}
      {/* a couple of stones that fell off, on the ground */}
      {build >= 1 && <g opacity={eio(ramp(t, T.callEvil + 0.6, T.callEvil + 1))}><rect x={WX + 190} y={WY - 30} width={46} height={30} rx={6} fill="#9098AA" stroke={INK} strokeWidth={4} transform={`rotate(14 ${WX + 213} ${WY - 15})`} /> <rect x={WX + 250} y={WY - 22} width={30} height={22} rx={5} fill="#A3AABA" stroke={INK} strokeWidth={4} /></g>}
      {/* the gap between the straight line and the leaning wall, lit up */}
      {gap > 0 && <path d={`M ${WX} ${WY} L ${WX} ${WY - WH * Math.cos((lean * Math.PI) / 180)} L ${WX + topShift} ${WY - WH * Math.cos((lean * Math.PI) / 180)} Z`} fill="#E0503A" opacity={(0.28 + 0.1 * Math.sin(t * 6)) * gap} />}
      <PlumbLine x={WX} y0={-160} len={WY - 64 + 160} drop={drop} t={t} />
      <Shade lights={[{x: 760, y: 200, r: 1200}]} dark={0.35} />
      {/* drawn after the scene light so his skin keeps the same colour as in shot 2 */}
      <Person look={MODERN_MAN} x={400} y={1960} scale={1.3} t={t} seed={31}
        lookX={lin(lin(0.3, 0.85, look), 0.3, up)} lookY={lin(lin(0, 0.15, look), -1, up)} pitch={lin(0, -0.9, head)} turn={lin(lin(0.15, 0.35, look), 0.15, up)} tilt={-3 * head}
        expressions={[[-1, 'concern'], [T.measuring + 0.3, 'surprised'], [T.someone - 0.2, 'awe'], [T.someone + 0.5, 'gentle']]} pose="idle" />
    </Cam>
  );
};

/* ======================= 17. POV insert: the monk's own forearms turn the pages ======================= */
// Seen through his eyes: short forearms come in from the bottom of frame (about two hand-lengths visible, like looking down at a book
// on your own table). The left hand holds the book open; the right hand lifts a page corner and turns it, twice, then rests.
export const S17: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const eio = (x: number) => x * x * (3 - 2 * x);
  const BX = 540, BY = 1150, S = 1.05, W = 330 * S, HH = 300 * S;
  const turns = [T.real + 0.35, T.exists - 0.55];
  const DUR = 0.75, BACK = 0.35;
  // which turn is active, and its progress
  let page = -1, back = 1, k = -1;
  turns.forEach((t0, i) => {
    if (t >= t0 - 0.25) { k = i; page = ramp(t, t0, t0 + DUR, eio); back = ramp(t, t0 + DUR, t0 + DUR + BACK, eio); }
  });
  const reach = k >= 0 ? ramp(t, turns[k] - 0.25, turns[k], eio) : 0; // the hand moves to the page corner just before lifting it
  const pageX = Math.cos(page * Math.PI); // 1 = flat on the right, -1 = landed on the left
  const lift = Math.sin(Math.max(0, page) * Math.PI);
  const turning = page > 0 && page < 1;
  const breathe = Math.sin(t * 1.8) * 3;
  // right hand: rests on the right page → takes the bottom-right corner → rides the page edge over → lets go on the left → comes back
  const rest: [number, number] = [BX + 0.62 * W, BY + HH - 40 + breathe];
  const corner: [number, number] = [BX + 0.96 * W, BY + HH - 20];
  const edge: [number, number] = [BX + pageX * 0.96 * W, BY + HH - 20 - 70 * lift];
  const leftEnd: [number, number] = [BX + 0.08 * W, BY + HH - 90]; // he lets go just past the spine; the page falls the rest of the way
  let R: [number, number] = rest;
  if (k >= 0) {
    if (page <= 0) R = [lin(rest[0], corner[0], reach), lin(rest[1], corner[1], reach)];
    else if (pageX >= 0) R = edge;
    else if (page < 1) R = [lin(BX, leftEnd[0], -pageX * 2), lin(edge[1], leftEnd[1], -pageX * 2)];
    else R = [lin(leftEnd[0], rest[0], back), lin(leftEnd[1], rest[1], back) - 60 * Math.sin(back * Math.PI)];
  }
  const rScale = 2.3 * (1 + 0.16 * lift + 0.08 * Math.sin(back * Math.PI) * (page >= 1 && back < 1 ? 1 : 0));
  // left hand: holds the left page down at its bottom-outer corner (thumb on the page)
  const L: [number, number] = [BX - 0.7 * W, BY + HH - 30 - breathe];
  const fromL: [number, number] = [250, 2060], fromR: [number, number] = [860, 2060];
  const ang = (f: [number, number], h: [number, number]) => (Math.atan2(h[1] - f[1], h[0] - f[0]) * 180) / Math.PI;
  const wrist = (f: [number, number], h: [number, number]): [number, number] => {
    const dx = h[0] - f[0], dy = h[1] - f[1], l = Math.hypot(dx, dy);
    return [h[0] - (dx / l) * 18, h[1] - (dy / l) * 18];
  };
  const lines = (key: string) => Array.from({length: 12}).map((_, i) => (
    <path key={key + i} d={`M 34 ${-236 + i * 40} L ${230 + random(`pv${key}${i}`) * 60} ${-236 + i * 40}`} stroke="#6A4A2E" strokeWidth={5} strokeLinecap="round" strokeDasharray={`${16 + random(`pw${key}${i}`) * 22} 9`} opacity={0.55} />
  ));
  const keys: CamKey[] = [{t: T.real, x: 540, y: 1090, z: 1.2, r: -2}, {t: T.exists, x: 545, y: 1100, z: 1.25, r: 0, ease: 'sine'}, {t: T.whether2, x: 550, y: 1105, z: 1.28, r: 1, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#6A4428" /><stop offset="1" stopColor="#3A2414" /></linearGradient></defs>
      {/* his wooden table, from above */}
      <rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}t)`} />
      {Array.from({length: 9}).map((_, i) => <line key={i} x1={-300 + i * 230} y1={-300} x2={-420 + i * 230} y2={2300} stroke="#2A180C" strokeWidth={6} opacity={0.7} />)}
      {Array.from({length: 30}).map((_, i) => <path key={i} d={`M ${-260 + (i % 9) * 230 + random(`gx${i}`) * 120} ${random(`gy${i}`) * 2200 - 200} q ${-10} 120 ${-18} 260`} stroke="#4A2E18" strokeWidth={4} opacity={0.6} fill="none" />)}
      {/* his prayer rope lying beside the book */}
      <g>{Array.from({length: 22}).map((_, i) => { const a = (i / 22) * Math.PI * 2; return <circle key={i} cx={960 + Math.cos(a) * 60} cy={760 + Math.sin(a) * 40} r={9} fill="#2A1D16" stroke={INK} strokeWidth={3} />; })}
        <path d="M 1010 784 L 1040 836 L 1024 842 L 1000 790 Z" fill="#2A1D16" stroke={INK} strokeWidth={3} /></g>
      <OverheadCodex x={BX} y={BY} s={S} close={0} />
      {/* a red ribbon bookmark from the spine */}
      <path d={`M ${BX + 4} ${BY - HH + 10} Q ${BX + 30} ${BY} ${BX + 18} ${BY + HH + 70}`} fill="none" stroke="#9E2B22" strokeWidth={10} strokeLinecap="round" />
      {/* the page being turned: it lifts at the corner and swings over the spine (curved edges while in the air) */}
      {turning && (
        <g transform={`translate(${BX} ${BY}) scale(${S})`}>
          <g transform={`scale(${pageX} 1)`}>
            <path d={`M 2 -290 Q 160 ${-304 - 30 * lift} 322 ${-290 + 10 * lift} L 322 ${290 - 30 * lift} Q 160 ${278 - 20 * lift} 2 290 Z`} fill={pageX > 0 ? '#F7EED8' : '#EFE3C8'} stroke={INK} strokeWidth={6} />
            {Math.abs(pageX) > 0.1 && lines('t')}
          </g>
          {/* a soft shadow the lifted page casts on the page below */}
          <path d={`M 0 -290 L ${pageX * 300} -280 L ${pageX * 300} 280 L 0 290 Z`} fill="#000" opacity={0.08 * lift} />
        </g>
      )}
      {/* the forearms: short, coming in from the bottom of frame (his own arms, seen from his eyes) */}
      <Sleeve from={fromL} to={wrist(fromL, L)} w0={120} w1={62} />
      <Hand x={L[0]} y={L[1]} ang={ang(fromL, L)} side={1} kind="open" skin={MONK.skin} shade={MONK.skinShade} s={2.3} />
      <Sleeve from={fromR} to={wrist(fromR, R)} w0={120} w1={62} />
      <Hand x={R[0]} y={R[1]} ang={ang(fromR, R)} side={-1} kind={(turning && pageX > -0.15) || (page <= 0 && reach > 0.6) ? 'pinch' : 'open'} skin={MONK.skin} shade={MONK.skinShade} s={rScale} />
      <Glow x={1100} y={300} r={900} o={0.5} />
      <Shade lights={[{x: 980, y: 420, r: 1500}]} dark={0.4} />
    </Cam>
  );
};

/* ======================= 18. He steps toward the church, the clay lamp at his side, and points to its open door ======================= */
export const S18: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const step = ramp(t, T.whether2 + 0.2, T.whether2 + 0.9);
  const back = ramp(t, T.good3 - 0.45, T.good3 + 0.1);
  const keys: CamKey[] = [{t: T.whether2, x: 600, y: 1130, z: 1.0}, {t: T.good3 - 0.1, x: 620, y: 1115, z: 1.1, ease: 'sine'}, {t: T.good3 + 0.2, x: 600, y: 1105, z: 1.2, ease: 'expo'}, {t: T.end, z: 1.22, ease: 'sine'}];
  const mx = lin(300, 360, step);
  const lampX = mx - 92 * 1.02 - 70, lampY = 1840 - 240 * 1.02 + 30;
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1024" /><stop offset="1" stopColor="#1E2236" /></linearGradient></defs>
      <Layer depth={0.2}><rect x={-300} y={-300} width={1680} height={2600} fill={`url(#${id}n)`} />
        {Array.from({length: 60}).map((_, i) => <circle key={i} cx={random(`ns${i}`) * 1280 - 100} cy={random(`nt${i}`) * 1000} r={1.5 + random(`nu${i}`) * 2} fill="#FFF8E0" opacity={0.35 + 0.5 * Math.sin(t * 2 + i)} />)}
        {[0, 1].map((k) => { const cx = ((k * 700 + t * 12) % 1700) - 300; return <ellipse key={k} cx={cx} cy={620 + k * 160} rx={240} ry={26} fill="#2A3450" opacity={0.35} />; })}
      </Layer>
      {/* far hills with a little village, windows lit */}
      <Layer depth={0.45}>
        <path d="M -300 1470 Q 0 1290 330 1360 Q 700 1270 1100 1340 Q 1300 1320 1380 1350 L 1380 1500 L -300 1500 Z" fill="#161B2E" />
        {[[-120, 1370], [-30, 1352], [70, 1345], [160, 1362], [1180, 1338]].map(([hx, hy], i) => (
          <g key={i}><rect x={hx} y={hy - 46} width={70} height={50} fill="#1E2438" stroke={INK} strokeWidth={3} /><path d={`M ${hx - 8} ${hy - 44} L ${hx + 35} ${hy - 74} L ${hx + 78} ${hy - 44} Z`} fill="#242A40" stroke={INK} strokeWidth={3} />
            <rect x={hx + 26} y={hy - 30} width={16} height={18} fill="#F2C46D" opacity={random(`vw${i}-${Math.floor(t * 0.4 + i)}`) > 0.25 ? 0.8 : 0.15} /></g>
        ))}
      </Layer>
      <Cypress x={455} y={1478} h={330} t={t} seed={1} />
      <Cypress x={1060} y={1480} h={380} t={t} seed={2} />
      <ByzantineChurch x={760} y={1470} s={0.66} glow={0.6 + 0.4 * step} t={t} />
      <rect x={-300} y={1466} width={1680} height={900} fill="#2A2630" />
      {/* a stone path from the steps, lit by the open door */}
      <path d="M 690 1500 L 830 1500 L 1010 1920 L 470 1920 Z" fill="#3A3540" />
      <path d="M 690 1500 L 830 1500 L 1010 1920 L 470 1920 Z" fill="#FFE7A8" opacity={0.1 + 0.07 * step} />
      {[1560, 1650, 1770].map((py, i) => <line key={i} x1={lin(680, 470, (py - 1500) / 420)} y1={py} x2={lin(840, 1010, (py - 1500) / 420)} y2={py} stroke="#24202A" strokeWidth={4} />)}
      <Glow x={lampX} y={lampY} r={380} />
      <Shade lights={[{x: lampX, y: lampY, r: 460}, {x: 760, y: 1320, r: 680}]} dark={0.5} />
      {/* drawn after the scene light so his skin keeps its colour; the lamp hangs from his left hand, his right hand points to the door */}
      <Person look={MONK} x={mx} y={1840} scale={1.02} t={t} seed={21} walking={step > 0.02 && step < 0.98} viseme={lip(t, T, 'narrator')}
        turn={lin(0.55, 0, back)} lookX={lin(0.9, 0, back)} lookY={lin(0.15, 0, back)} pitch={t > T.good3 && t < T.good3 + 0.35 ? 0.2 : 0}
        expressions={[[-1, 'solemn'], [T.good3 - 0.3, 'gentle']]} poses={[[-1, 'idle'], [T.whether2 + 0.4, 'pointing']]}
        hold={{l: <ClayLampHeld t={t} flame={<Flame x={0} y={0} s={0.55} t={t} o={1} glow={0.8} />} />}} />
    </Cam>
  );
};
