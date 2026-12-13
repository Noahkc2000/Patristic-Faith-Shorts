// "Odd Jobs" channel brand (owner picked the name 2026-12-13): profile picture (800x800, shown as a circle) and banner
// (2560x1440; the name + tagline sit inside the centre 1546x423 strip that every device shows).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Owl} from '../rig/Owl';
import {Human, Look, HandFrame} from '../rig/Human';
import {NELL, TOMO, GRAVES} from '../rig/cast';
import {DAI} from '../coal_miner/miner';
import {SafetyLamp} from '../coal_miner/Props';
import {INK, PAL} from '../rig/style';

const FONT = "'Fredoka', 'Baloo 2', sans-serif";
const D = Math.PI / 180;
const HONEY = PAL.honey, NAVY = PAL.navy;

/** A worker's hard hat sized to the owl's head (owl units: head top ≈ y −112, ear tufts at x ±48). */
const OwlHardHat: React.FC<{color?: string}> = ({color = HONEY}) => (
  <g>
    {/* brim */}
    <path d="M-50 -104 Q0 -96 50 -104 Q52 -97 46 -94 Q0 -88 -46 -94 Q-52 -97 -50 -104Z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    {/* dome */}
    <path d="M-38 -103 Q-38 -142 0 -144 Q38 -142 38 -103 Q0 -98 -38 -103Z" fill={color} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    {/* centre ridge + shine */}
    <path d="M-6 -143 Q-7 -122 -6 -101 L6 -101 Q7 -122 6 -143Z" fill="#F0BE5A" stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    <path d="M-28 -118 Q-26 -132 -16 -137" fill="none" stroke="#FFF3D2" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
  </g>
);

const OwlWithHat: React.FC<{id: string; x: number; y: number; scale: number}> = ({id, x, y, scale}) => (
  <g>
    <Owl id={id} x={x} y={y} scale={scale} />
    <g transform={`translate(${x} ${y - 10 * scale}) scale(${scale})`}><OwlHardHat /></g>
  </g>
);

/* ============================ PROFILE PICTURE — 800x800 ============================ */
export const OddJobsAvatar: React.FC = () => (
  <AbsoluteFill style={{background: NAVY}}>
    <svg width={800} height={800} viewBox="0 0 800 800">
      <defs>
        <radialGradient id="avbg" cx="50%" cy="45%" r="60%">
          <stop offset="0" stopColor="#2E3A5C" /><stop offset="1" stopColor={NAVY} />
        </radialGradient>
      </defs>
      <rect width={800} height={800} fill="url(#avbg)" />
      {/* a soft honey disc behind the owl so it pops at tiny sizes */}
      <circle cx={400} cy={400} r={300} fill="#33416A" />
      <circle cx={400} cy={400} r={300} fill="none" stroke={HONEY} strokeWidth={10} opacity={0.9} />
      <OwlWithHat id="av" x={400} y={672} scale={3.85} />
    </svg>
  </AbsoluteFill>
);

/* ============================ BANNER — 2560x1440 ============================ */
// Safe strip (all devices): x 507–2053, y 508–931.
const SAFE = {x0: 507, x1: 2053, y0: 508, y1: 931};

const Street: React.FC = () => {
  // a dusk street of muted shopfronts, one per era, so the strip never looks empty on desktop
  const shops: {x: number; w: number; h: number; c: string; roof: string}[] = [
    {x: 0, w: 330, h: 720, c: '#8E6E58', roof: '#5E463A'},
    {x: 330, w: 300, h: 820, c: '#6E7B6A', roof: '#465243'},
    {x: 630, w: 360, h: 700, c: '#A08060', roof: '#6E5440'},
    {x: 990, w: 580, h: 860, c: '#7A6C80', roof: '#514758'},
    {x: 1570, w: 350, h: 740, c: '#8C7058', roof: '#5C4636'},
    {x: 1920, w: 300, h: 800, c: '#6A7A82', roof: '#455259'},
    {x: 2220, w: 340, h: 700, c: '#957A5E', roof: '#644E3C'},
  ];
  const ground = 1200;
  return (
    <g>
      <defs>
        <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3B4A72" /><stop offset="0.55" stopColor="#B87A5E" /><stop offset="1" stopColor="#E9B77A" />
        </linearGradient>
        <linearGradient id="bground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8A7A68" /><stop offset="1" stopColor="#5E5246" />
        </linearGradient>
      </defs>
      <rect width={2560} height={1440} fill="url(#bsky)" />
      {shops.map((s, i) => {
        const top = ground - s.h;
        const winY = top + 120;
        return (
          <g key={i}>
            <rect x={s.x} y={top} width={s.w} height={s.h} fill={s.c} stroke={INK} strokeWidth={3} opacity={0.9} />
            <rect x={s.x - 8} y={top - 22} width={s.w + 16} height={26} fill={s.roof} stroke={INK} strokeWidth={3} />
            {/* upper windows, some lit */}
            {[0, 1].map((r) => [0, 1, 2].map((c) => {
              const ww = s.w / 5, wx = s.x + ww * 0.6 + c * ww * 1.5, wy = winY + r * 150;
              const lit = (i + r + c) % 3 === 0;
              return <rect key={`${r}${c}`} x={wx} y={wy} width={ww} height={95} rx={6} fill={lit ? '#F2C46D' : '#4A4552'} stroke={INK} strokeWidth={2.4} opacity={0.85} />;
            }))}
            {/* shop window + awning at street level */}
            <rect x={s.x + 30} y={ground - 260} width={s.w - 60} height={200} rx={6} fill="#E7C487" stroke={INK} strokeWidth={3} opacity={0.55} />
            <path d={`M${s.x + 20} ${ground - 290} h${s.w - 40} l-20 40 h${-(s.w - 80)} z`} fill={i % 2 ? PAL.barn : PAL.olive} stroke={INK} strokeWidth={3} opacity={0.75} />
          </g>
        );
      })}
      {/* a warm haze that pushes the street back behind the workers */}
      <rect width={2560} height={1440} fill="#E9B77A" opacity={0.28} />
      <rect y={ground} width={2560} height={1440 - ground} fill="url(#bground)" stroke={INK} strokeWidth={3} />
      {Array.from({length: 26}, (_, i) => <path key={i} d={`M${i * 104 - 20} ${ground + 70} q50 -14 100 0`} fill="none" stroke="#4E443A" strokeWidth={3} opacity={0.5} />)}
    </g>
  );
};

/** Hanging wooden shop sign with the name; the owl perches on its top bar. */
const Sign: React.FC<{cx: number; cy: number}> = ({cx, cy}) => {
  const w = 700, h = 190;
  const x = cx - w / 2, y = cy - h / 2;
  return (
    <g>
      {/* chains from the bracket */}
      {[-1, 1].map((sd) => <line key={sd} x1={cx + sd * (w / 2 - 70)} y1={SAFE.y0 - 30} x2={cx + sd * (w / 2 - 70)} y2={y + 4} stroke={INK} strokeWidth={5} strokeDasharray="10 6" strokeLinecap="round" />)}
      <rect x={x - 40} y={SAFE.y0 - 44} width={w + 80} height={18} rx={9} fill="#5A3E2A" stroke={INK} strokeWidth={4} />
      {/* board */}
      <rect x={x + 6} y={y + 10} width={w} height={h} rx={22} fill="#000" opacity={0.25} />
      <rect x={x} y={y} width={w} height={h} rx={22} fill={NAVY} stroke={INK} strokeWidth={6} />
      <rect x={x + 14} y={y + 14} width={w - 28} height={h - 28} rx={14} fill="none" stroke={HONEY} strokeWidth={5} />
      <text x={cx} y={cy + 44} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={132} letterSpacing={6}
        fill={HONEY} stroke={INK} strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">ODD JOBS</text>
    </g>
  );
};

type Worker = {look: Look; x: number; theta: number; expr?: 'content' | 'smug' | 'determined' | 'joy'; lamp?: boolean};

export const OddJobsBanner: React.FC<{guide?: boolean}> = ({guide = false}) => {
  const feet = 1330, sc = 1.18;
  // stock-company workers, one per era: Victorian clerk, mine collier, today's road worker, a cardigan shopkeeper
  const left: Worker[] = [
    {look: GRAVES, x: 390, theta: 18, expr: 'content'},
    {look: DAI, x: 600, theta: 22, expr: 'determined', lamp: true},
  ];
  const right: Worker[] = [
    {look: TOMO, x: 1960, theta: -22, expr: 'joy'},
    {look: NELL, x: 2170, theta: -18, expr: 'content'},
  ];
  const draw = (w: Worker, i: number) => (
    <Human key={i} look={w.look} id={`bn${i}`} x={w.x} y={feet} scale={sc} theta={w.theta} expr={w.expr ?? 'content'} blink={0}
      pose={w.lamp ? {armL: {out: 0.06, down: 0.9, fwd: 0.12}, handL: 'grip'} : {}}
      hold={w.lamp ? {lOver: (h: HandFrame) => { const k = 0.5; const x = h.x + Math.cos(h.angle * D) * h.handLen * k, y = h.y + Math.sin(h.angle * D) * h.handLen * k; return <SafetyLamp x={x} y={y - 6} s={1} t={0.4} />; }} : undefined} />
  );
  const cx = 1280, signCy = 790;
  return (
    <AbsoluteFill>
      <svg width={2560} height={1440} viewBox="0 0 2560 1440">
        <Street />
        {left.map(draw)}
        {right.map((w, i) => draw(w, i + 10))}
        <Sign cx={cx} cy={signCy} />
        {/* the Watching Owl perches on the sign */}
        <OwlWithHat id="bnowl" x={cx + 250} y={signCy - 98} scale={0.95} />
        <text x={cx} y={SAFE.y1 - 16} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40}
          fill={PAL.white} stroke={INK} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">Forgotten jobs  •  Wild work stories  •  Jobs you didn't know exist</text>
        {/* safe-zone guide (QA only) */}
        {guide && <rect x={SAFE.x0} y={SAFE.y0} width={SAFE.x1 - SAFE.x0} height={SAFE.y1 - SAFE.y0} fill="none" stroke="#0F0" strokeWidth={4} />}
      </svg>
    </AbsoluteFill>
  );
};
