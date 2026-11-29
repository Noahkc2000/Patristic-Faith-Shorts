import React from 'react';
import {AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from '../theme';
import {PaperAndVignette} from '../components/Look';

/*
  EXPERIMENT: the banner style — flat vector shapes, no thick outlines, realistic proportions,
  navy room with a warm lamp glow. The monk sits in profile writing at a lectern.
  10 s, loops seamlessly (all motion is periodic over 10 s).
*/

const LOOP = 10;
const NAVY = '#1A2A6E';
const NAVY_DEEP = '#0E1846';
const WOOD = '#6B4528';
const WOOD_DARK = '#4A2E1A';
const ROBE = '#1C1A20';
const ROBE_LIGHT = '#2C2932';
const SKIN = '#E9C29F';
const SKIN_SHADE = '#CFA07C';
const BEARD = '#BDB8B0';
const BEARD_LIGHT = '#DAD6CF';

const per = (t: number, n = 1) => Math.sin((t / LOOP) * Math.PI * 2 * n);
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

const BOOK_COLORS = ['#3E6B3A', '#7A2420', '#2C3F7A', '#B08A3C', '#5B2F4F', '#2A2A2A', '#8C5A2B', '#4F6B5A'];

const Shelf: React.FC<{x: number; w: number; seed: number}> = ({x, w, seed}) => (
  <g>
    <rect x={x} y={300} width={w} height={1220} fill={WOOD_DARK} />
    <rect x={x + 10} y={300} width={w - 20} height={1220} fill="#16224F" />
    {[560, 820, 1080, 1340].map((sy, r) => (
      <g key={sy}>
        {Array.from({length: Math.floor((w - 24) / 26)}).map((_, i) => {
          const h = 130 + random(`h${seed}${r}${i}`) * 90;
          const bw = 18 + random(`w${seed}${r}${i}`) * 12;
          const col = BOOK_COLORS[Math.floor(random(`c${seed}${r}${i}`) * BOOK_COLORS.length)];
          const bx = x + 14 + i * 26;
          if (random(`gap${seed}${r}${i}`) < 0.12) return null;
          return (
            <g key={i}>
              <rect x={bx} y={sy - h} width={bw} height={h} fill={col} />
              <rect x={bx} y={sy - h + 18} width={bw} height={4} fill="#C9A227" opacity={0.7} />
              <rect x={bx + bw * 0.25} y={sy - h * 0.55} width={bw * 0.5} height={16} fill="#EFE3C8" opacity={0.85} />
            </g>
          );
        })}
        <rect x={x} y={sy} width={w} height={14} fill={WOOD} />
      </g>
    ))}
    <rect x={x} y={290} width={w} height={18} fill={WOOD} />
  </g>
);

/** The monk in profile, facing right, seated and writing. Origin = head centre. */
const MonkProfile: React.FC<{t: number}> = ({t}) => {
  // writing rhythm: write for ~3.5 s, lift, small return; a pause to look up between 5.2–7.0 s
  const look = smooth((t - 5.0) / 0.7) * (1 - smooth((t - 6.6) / 0.7));
  const writing = 1 - look;
  const strokeP = (t % 3.3) / 3.3;
  const handX = (strokeP * 70 - 35) * writing;
  const handY = Math.sin(t * 15) * 3 * writing + Math.sin(strokeP * Math.PI * 2) * 4 * writing - look * 26;
  const headTilt = -4 * look + 2 * writing + per(t, 2) * 0.6;
  const breath = per(t, 3); // ~3.3 s breaths
  // blink: twice per loop + once during the look-up
  const blinkAt = [1.7, 4.4, 6.0, 8.7];
  const blink = Math.max(...blinkAt.map((b) => {
    const d = Math.abs(t - b);
    return d < 0.09 ? 1 - d / 0.09 : 0;
  }));
  const eyeOpen = 1 - blink;

  return (
    <g>
      {/* veil hanging down the back */}
      <path d={`M -55 -150 C -110 -60, -130 140, ${-165 + breath * 2} 470 L -40 480 C -60 240, -40 40, 10 -130 Z`} fill="#141218" />
      {/* grey hair below the hat */}
      <path d="M -52 -50 C -78 0, -70 70, -40 100 L -10 60 C -30 20, -30 -20, -20 -55 Z" fill={BEARD} />
      {/* robe — seated body */}
      <g transform={`translate(0 ${breath * -1.5})`}>
        <path d="M -30 50 C -140 150, -160 420, -125 620 C -115 700, -105 760, -95 800 L 320 800 C 318 720, 300 640, 262 600 C 160 575, 70 560, 25 540 C 90 380, 92 200, 40 62 Z" fill={ROBE} />
        <path d="M 40 62 C 92 200, 90 380, 25 540 C 70 560, 160 575, 262 600 C 290 630, 305 690, 312 760 L 280 760 C 270 680, 250 640, 220 625 C 140 610, 60 590, 0 560 C 60 380, 62 210, 20 80 Z" fill={ROBE_LIGHT} opacity={0.7} />
      </g>
      {/* writing arm: wide riassa sleeve to the lectern */}
      <g transform={`translate(${handX * 0.35} ${handY * 0.35})`}>
        <path d={`M -10 110 C 60 120, 120 230, 170 300 L ${300 + handX * 0.65} ${310 + handY * 0.65} L ${282 + handX * 0.65} ${372 + handY * 0.65} C 200 400, 110 380, 40 300 C 0 240, -30 170, -10 110 Z`} fill={ROBE} />
        <path d={`M 170 300 L ${300 + handX * 0.65} ${310 + handY * 0.65} L ${282 + handX * 0.65} ${372 + handY * 0.65} C 240 380, 200 360, 170 300 Z`} fill={ROBE_LIGHT} opacity={0.55} />
      </g>
      <g transform={`translate(${310 + handX} ${336 + handY})`}>
        <ellipse cx={0} cy={0} rx={30} ry={22} fill={SKIN} />
        <ellipse cx={8} cy={8} rx={18} ry={10} fill={SKIN_SHADE} />
        {/* quill */}
        <path d="M 14 6 L 70 -96 C 78 -110, 96 -104, 88 -90 L 22 10 Z" fill="#F4EFE4" />
        <path d="M 18 4 L 82 -100" stroke="#B8B0A0" strokeWidth={2} />
      </g>
      {/* head */}
      <g transform={`rotate(${headTilt} 0 40)`}>
        <path d="M -12 -72 C 48 -84, 86 -46, 90 -4 L 108 22 L 90 32 C 88 52, 72 72, 40 82 C 0 92, -42 72, -52 30 C -62 -12, -52 -62, -12 -72 Z" fill={SKIN} />
        <path d="M -12 -72 C -52 -62, -62 -12, -52 30 C -42 72, 0 92, 20 86 C -20 60, -28 0, -12 -72 Z" fill={SKIN_SHADE} opacity={0.6} />
        <ellipse cx={-8} cy={14} rx={12} ry={18} fill={SKIN_SHADE} />
        {/* eye + brow (the brow carries the expression) */}
        <g transform={`translate(58 -8)`}>
          <ellipse cx={0} cy={0} rx={9} ry={7 * eyeOpen + 0.6} fill="#2A1E16" />
          <path d={`M -14 ${-14 - look * 5} Q 0 ${-20 - look * 7} 16 ${-14 - look * 3}`} stroke="#8E8880" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
        {/* long grey beard, gently swaying */}
        <path d={`M 4 22 C 40 30, 82 38, 94 52 C 100 140, 84 280, ${44 + per(t, 2) * 4} 380 C 18 300, -12 200, -22 92 C -18 60, -8 36, 4 22 Z`} fill={BEARD} />
        <path d={`M 40 80 C 50 160, 52 250, ${42 + per(t, 2) * 4} 340`} stroke={BEARD_LIGHT} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d={`M 66 70 C 76 150, 72 230, ${60 + per(t, 2) * 3} 300`} stroke={BEARD_LIGHT} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
        <path d={`M 14 80 C 18 150, 26 230, ${30 + per(t, 2) * 3} 310`} stroke="#A5A097" strokeWidth={4} fill="none" strokeLinecap="round" />
        {/* moustache */}
        <path d="M 70 38 C 86 34, 100 40, 104 50 C 92 48, 80 50, 66 52 Z" fill={BEARD_LIGHT} />
        {/* klobuk: tall black cylinder */}
        <path d="M -68 -58 L 82 -62 L 88 -186 L -72 -184 Z" fill="#121015" />
        <path d="M 40 -61 L 82 -62 L 88 -186 L 50 -186 Z" fill="#2A2730" opacity={0.8} />
        <rect x={-72} y={-190} width={160} height={10} rx={3} fill="#1E1B22" />
      </g>
    </g>
  );
};

export const MonkStudy: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame / fps) % LOOP;
  const flick = 1 + 0.08 * Math.sin(t * 17) + 0.05 * Math.sin(t * 29 + 1);
  const lineP = (t % 3.3) / 3.3; // ink line being written
  const lineIdx = Math.floor(t / 3.3) % 3;
  const titleIn = interpolate(frame, [0, 30], [1, 1]); // title always visible (keeps the loop seamless)

  return (
    <AbsoluteFill style={{background: NAVY_DEEP}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <radialGradient id="ms-room" cx="0.55" cy="0.55" r="0.75">
            <stop offset="0" stopColor="#3A4A8A" />
            <stop offset="0.45" stopColor={NAVY} />
            <stop offset="1" stopColor={NAVY_DEEP} />
          </radialGradient>
          <radialGradient id="ms-glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#FFD98A" stopOpacity={0.55} />
            <stop offset="0.5" stopColor="#E9B865" stopOpacity={0.18} />
            <stop offset="1" stopColor="#E9B865" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="ms-beam" x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0" stopColor="#BFD4F2" stopOpacity={0.35} />
            <stop offset="1" stopColor="#BFD4F2" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="ms-brass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#E3B54A" />
            <stop offset="1" stopColor="#A87A22" />
          </linearGradient>
          <filter id="ms-blur"><feGaussianBlur stdDeviation={18} /></filter>
        </defs>
        <rect width={1080} height={1920} fill="url(#ms-room)" />

        {/* title (banner typography) */}
        <g opacity={titleIn}>
          <text x={520} y={250} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={92} fill={C.parchment} letterSpacing={3}>PATRISTIC FAITH</text>
          <text x={520} y={330} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={46} fill={C.gold} letterSpacing={22}>ANIMATED</text>
        </g>

        {/* bookshelves at the sides */}
        <Shelf x={-60} w={210} seed={1} />
        <Shelf x={930} w={210} seed={2} />

        {/* arched window with cool night light */}
        <g transform="translate(700 470)">
          <path d="M -100 340 L -100 40 A 100 100 0 0 1 100 40 L 100 340 Z" fill="#9EB9E2" />
          <path d="M -100 340 L -100 40 A 100 100 0 0 1 100 40 L 100 340 Z" fill="none" stroke={WOOD} strokeWidth={14} />
          <path d="M 0 -60 L 0 340 M -100 150 L 100 150" stroke={WOOD} strokeWidth={10} />
          <circle cx={46} cy={50} r={22} fill="#EEF3FB" opacity={0.85} />
        </g>
        <path d="M 600 520 L 800 520 L 1000 1500 L 520 1500 Z" fill="url(#ms-beam)" filter="url(#ms-blur)" />

        {/* icon with a hanging lampada */}
        <g transform="translate(300 560)">
          <rect x={-56} y={-74} width={112} height={148} fill="#7A2420" />
          <rect x={-46} y={-64} width={92} height={128} fill="#C9A227" />
          <circle cx={0} cy={-16} r={26} fill="#E9C46A" />
          <circle cx={0} cy={-16} r={16} fill="#D9A77E" />
          <path d="M -24 64 L -18 12 Q 0 0 18 12 L 24 64 Z" fill="#2C3F7A" />
          <line x1={0} y1={74} x2={0} y2={130} stroke="#8A6A3A" strokeWidth={3} />
          <circle cx={0} cy={145} r={60 * flick} fill="url(#ms-glow)" />
          <path d="M -16 132 Q 0 128 16 132 L 10 158 Q 0 164 -10 158 Z" fill="#B3261E" />
          <path d={`M 0 ${126 - 14 * flick} Q 6 128 0 132 Q -6 128 0 ${126 - 14 * flick} Z`} fill="#FFD27A" />
        </g>

        {/* warm lamp glow over the desk */}
        <circle cx={900} cy={1500} r={460 * flick} fill="url(#ms-glow)" />
        <circle cx={800} cy={1220} r={220 * flick} fill="url(#ms-glow)" opacity={0.6} />

        {/* floor */}
        <rect x={0} y={1500} width={1080} height={420} fill="#2A2420" />
        <rect x={0} y={1500} width={1080} height={10} fill="#3A322B" />

        {/* lectern */}
        <g>
          <rect x={760} y={1250} width={26} height={250} fill={WOOD_DARK} />
          <rect x={700} y={1480} width={150} height={20} fill={WOOD_DARK} />
          <path d="M 640 1262 L 920 1178 L 930 1204 L 652 1292 Z" fill={WOOD} />
          <path d="M 652 1292 L 930 1204 L 930 1214 L 655 1302 Z" fill={WOOD_DARK} />
          {/* parchment with lines being written */}
          <path d="M 670 1250 L 890 1184 L 896 1200 L 676 1268 Z" fill="#F3E8CD" />
          {[0, 1, 2].map((i) => {
            const done = i < lineIdx ? 1 : i === lineIdx ? lineP : 0;
            const y0 = 1252 - i * 0 ;
            return (
              <line key={i} x1={690 + i * 4} y1={y0 - 4 - i * 5 + 1} x2={690 + i * 4 + 170 * done} y2={y0 - 4 - i * 5 - 51 * done + 1} stroke="#3B2A1E" strokeWidth={3} strokeLinecap="round" opacity={0.8} />
            );
          })}
          {/* inkwell */}
          <rect x={890} y={1150} width={30} height={30} rx={6} fill="#1E1B22" />
        </g>

        {/* stool */}
        <rect x={300} y={1400} width={200} height={26} fill={WOOD} />
        <rect x={320} y={1426} width={20} height={250} fill={WOOD_DARK} />
        <rect x={460} y={1426} width={20} height={250} fill={WOOD_DARK} />
        {/* the monk */}
        <g transform="translate(420 880)">
          <MonkProfile t={t} />
        </g>

        {/* brass oil lamp (Chi-Rho) on a stool, lower right */}
        <g transform="translate(800 1640) scale(1.15)">
          <path d="M -110 0 C -110 -50, -60 -70, 0 -70 C 60 -70, 110 -55, 160 -40 L 170 -20 C 120 -10, 60 10, 0 10 C -60 10, -110 20, -110 0 Z" fill="url(#ms-brass)" />
          <ellipse cx={-10} cy={-66} rx={70} ry={14} fill="#C8962F" />
          <text x={-10} y={-58} textAnchor="middle" fontSize={22} fill="#6B4A12" fontFamily={FONT.quote}>☧</text>
          <path d="M -110 -30 C -150 -60, -150 -110, -110 -100" stroke="#C8962F" strokeWidth={10} fill="none" />
          <circle cx={170} cy={-70} r={70 * flick} fill="#FFD98A" opacity={0.25} />
          <path d={`M 168 -36 C 156 ${-70 * flick}, 164 ${-100 * flick}, 172 ${-118 * flick} C 186 ${-90 * flick}, 186 -60, 176 -36 Z`} fill="#FFB43A" />
          <path d={`M 170 -38 C 166 -60, 170 ${-80 * flick}, 173 ${-90 * flick} C 178 -70, 178 -54, 175 -38 Z`} fill="#FFF1C2" />
        </g>

        {/* parchment scroll on the floor, lower left */}
        <g transform="translate(250 1720) rotate(-5)">
          <rect x={-150} y={-46} width={300} height={92} fill="#F1E6CB" />
          {[-20, 0, 20].map((y) => <line key={y} x1={-110} y1={y} x2={110} y2={y} stroke="#6B5A44" strokeWidth={4} strokeDasharray="22 10" />)}
          <rect x={-170} y={-58} width={30} height={116} rx={15} fill="#E7DAB9" />
          <rect x={140} y={-58} width={30} height={116} rx={15} fill="#E7DAB9" />
          <circle cx={-60} cy={52} r={11} fill="#B3261E" />
        </g>

        {/* dust motes drifting in the window light */}
        {Array.from({length: 26}).map((_, i) => {
          const sx = 560 + random(`mx${i}`) * 400;
          const sy = 560 + random(`my${i}`) * 900;
          const ph = random(`mp${i}`) * Math.PI * 2;
          return <circle key={i} cx={sx + per(t + ph, 1) * 18} cy={sy + Math.sin((t / LOOP) * Math.PI * 2 + ph) * 30} r={2 + random(`mr${i}`) * 2.5} fill="#F6E7C0" opacity={0.25 + 0.25 * Math.sin((t / LOOP) * Math.PI * 4 + ph)} />;
        })}
      </svg>
      <PaperAndVignette />
    </AbsoluteFill>
  );
};
