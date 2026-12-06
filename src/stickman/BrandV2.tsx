/* "TOLD BY NOAH" v2 — the owner's ideas (2026-12-06): profile picture = Noah leaning back in a comfy reading chair with a
   story book and a cup of coffee; banner = a simple, nicely lettered "Told by Noah" (three background styles to compare).
   Render: npx remotion still TBNReader out/x.png · TBNBannerFlat / TBNBannerRoom / TBNBannerDoodles. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stick, INK, shade, type Pt} from './Stick';
import {NOAH, Mug} from './Brand';

const LEATHER = '#9A5A34';
const NAVY = '#24375A';

// ───────────────────────── the reading chair (front view, body units; feet of the sitter at 0,0) ─────────────────────────
const Defs: React.FC = () => (
  <defs>
    <linearGradient id="lthBack" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={shade(LEATHER, 0.16)} /><stop offset="0.45" stopColor={LEATHER} /><stop offset="1" stopColor={shade(LEATHER, -0.28)} />
    </linearGradient>
    <linearGradient id="lthWingL" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={shade(LEATHER, 0.28)} /><stop offset="1" stopColor={shade(LEATHER, 0.02)} />
    </linearGradient>
    <linearGradient id="lthWingR" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor={shade(LEATHER, -0.14)} /><stop offset="1" stopColor={shade(LEATHER, -0.36)} />
    </linearGradient>
    <linearGradient id="lthArm" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={shade(LEATHER, 0.22)} /><stop offset="1" stopColor={shade(LEATHER, -0.2)} />
    </linearGradient>
    <radialGradient id="lampGlow" cx="0.18" cy="0.16" r="0.75">
      <stop offset="0" stopColor="#FFD58A" stopOpacity={0.95} /><stop offset="0.35" stopColor="#E9A54B" stopOpacity={0.45} />
      <stop offset="1" stopColor="#E9A54B" stopOpacity={0} />
    </radialGradient>
    <pattern id="plaid" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform="rotate(-6)">
      <rect width="60" height="60" fill="#B8423A" />
      <rect x="0" y="22" width="60" height="16" fill="#F1E3C6" opacity={0.55} />
      <rect x="22" y="0" width="16" height="60" fill="#F1E3C6" opacity={0.55} />
      <rect x="0" y="28" width="60" height="4" fill="#2B3A55" opacity={0.6} />
      <rect x="28" y="0" width="4" height="60" fill="#2B3A55" opacity={0.6} />
    </pattern>
  </defs>
);

const Tuft: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g>
    {[[-26, -20], [26, -20], [-26, 20], [26, 20]].map(([dx, dy], i) => (
      <path key={i} d={`M ${x} ${y} L ${x + dx} ${y + dy}`} stroke={shade(LEATHER, -0.38)} strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
    ))}
    <circle cx={x} cy={y} r={6.5} fill={shade(LEATHER, -0.4)} />
    <circle cx={x - 1.8} cy={y - 1.8} r={2.2} fill={shade(LEATHER, 0.35)} />
  </g>
);

const ChairBack: React.FC = () => {
  const tufts: Pt[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
    const x = -105 + c * 70 + (r % 2 ? 35 : 0);
    if (x > 125) continue;
    tufts.push([x, -560 + r * 72]);
  }
  return (
    <g>
      {/* back panel */}
      <path d="M -190 -150 L -186 -560 Q -180 -650 -90 -660 L 90 -660 Q 180 -650 186 -560 L 190 -150 Z" fill="url(#lthBack)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {tufts.map(([x, y], i) => <Tuft key={i} x={x} y={y} />)}
      <path d="M -150 -628 Q 0 -648 150 -628" stroke={shade(LEATHER, 0.38)} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
      {/* wings */}
      <path d="M -186 -560 Q -250 -560 -268 -470 Q -282 -380 -250 -290 L -186 -270 Z" fill="url(#lthWingL)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 186 -560 Q 250 -560 268 -470 Q 282 -380 250 -290 L 186 -270 Z" fill="url(#lthWingR)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -200 -520 Q -244 -470 -238 -330" stroke={shade(LEATHER, 0.45)} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* seat cushion */}
      <rect x={-190} y={-176} width={380} height={86} rx={30} fill={shade(LEATHER, 0.06)} stroke={INK} strokeWidth={7} />
      <path d="M -160 -160 Q 0 -172 160 -160" stroke={shade(LEATHER, 0.35)} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

const ChairArms: React.FC = () => (
  <g>
    {[-1, 1].map((sg) => (
      <g key={sg}>
        <path d={`M ${sg * 168} 0 L ${sg * 168} -232 Q ${sg * 168} -296 ${sg * 232} -298 Q ${sg * 300} -296 ${sg * 300} -232 L ${sg * 292} 0 Z`}
          fill="url(#lthArm)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {/* rolled scroll on the arm front */}
        <ellipse cx={sg * 234} cy={-246} rx={50} ry={44} fill={shade(LEATHER, sg < 0 ? 0.14 : -0.12)} stroke={INK} strokeWidth={6} />
        <path d={`M ${sg * 234} -246 m ${-sg * 22} 0 a 22 20 0 1 1 ${sg * 44} 0 a 14 12 0 1 1 ${-sg * 28} 0`} stroke={shade(LEATHER, -0.4)} strokeWidth={5} fill="none" />
        {/* brass nailheads */}
        {Array.from({length: 8}, (_, i) => (
          <circle key={i} cx={sg * (186 + i * 0)} cy={-200 + i * 26} r={4.2} fill="#E7C36A" stroke={shade('#E7C36A', -0.45)} strokeWidth={1.2} />
        ))}
        {Array.from({length: 8}, (_, i) => (
          <circle key={'b' + i} cx={sg * 282} cy={-200 + i * 26} r={4.2} fill="#E7C36A" stroke={shade('#E7C36A', -0.45)} strokeWidth={1.2} />
        ))}
      </g>
    ))}
  </g>
);

/** An open story book seen from the front, tilted a touch toward the viewer. */
const OpenBook: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = -4}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M -100 -52 Q -50 -66 0 -50 Q 50 -66 100 -52 L 104 52 Q 50 40 0 56 Q -50 40 -104 52 Z" fill="#7A2E2A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -92 -54 Q -46 -70 0 -52 L 0 50 Q -46 34 -94 44 Z" fill="#FFFBF0" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M 92 -54 Q 46 -70 0 -52 L 0 50 Q 46 34 94 44 Z" fill="#F4ECDA" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    {Array.from({length: 5}, (_, i) => (
      <g key={i}>
        <path d={`M -78 ${-36 + i * 15} Q -46 ${-44 + i * 15} -12 ${-36 + i * 15}`} stroke="#A89C8C" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M 12 ${-36 + i * 15} Q 46 ${-44 + i * 15} ${i === 4 ? 46 : 78} ${-36 + i * 15}`} stroke="#B9AE9C" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    ))}
    <path d="M 0 -52 L 0 52" stroke={shade('#F4ECDA', -0.35)} strokeWidth={4} />
    <path d="M 30 -60 L 30 -8 L 38 -18 L 46 -8 L 46 -62" fill="#D2343B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

const Blanket: React.FC = () => (
  <g>
    <path d="M -178 -168 Q -60 -196 30 -176 Q 120 -160 176 -174 L 196 40 L -200 40 Z" fill="url(#plaid)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -178 -168 Q -60 -196 30 -176 Q 120 -160 176 -174" stroke="#F1E3C6" strokeWidth={8} fill="none" opacity={0.5} />
    <path d="M -120 -150 Q -100 -60 -132 30 M 60 -150 Q 84 -70 70 30" stroke={shade('#B8423A', -0.35)} strokeWidth={6} fill="none" opacity={0.45} strokeLinecap="round" />
  </g>
);

const Bookshelf: React.FC<{x: number; y: number; w: number; rows: number}> = ({x, y, w, rows}) => {
  const cols = ['#5E7FA8', '#B8423A', '#D9A441', '#4F8A6E', '#8C6BB0', '#C96F4A', '#3E5674', '#E2C98F'];
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    let bx = x;
    let i = r * 3;
    while (bx < x + w - 20) {
      const bw = 16 + ((i * 7) % 4) * 5, bh = 70 + ((i * 11) % 5) * 7;
      out.push(<rect key={`${r}-${i}`} x={bx} y={y + r * 112 + (92 - bh)} width={bw} height={bh} rx={3} fill={cols[i % cols.length]} opacity={0.8} />);
      bx += bw + 3; i++;
    }
    out.push(<rect key={'s' + r} x={x - 10} y={y + r * 112 + 92} width={w + 20} height={14} fill="#3A2A22" />);
  }
  return <g opacity={0.55}>{out}</g>;
};

// ───────────────────────── profile picture ─────────────────────────
export const TBNReader: React.FC = () => {
  const S = 1.28, X = 400, Y = 322 + 411 * S; // head centre ≈ y 322
  const sit = 150;
  const hands = {l: [-118, -170] as Pt, r: [186, -298] as Pt};
  const common = {look: NOAH, x: X, y: Y, scale: S, t: 0.3, seed: 4, sit, expression: 'proud' as const, tilt: 5, lookX: 0, lookY: 0,
    hands, handShape: {l: 'hold' as const, r: 'hold' as const}, hold: {r: <g transform="translate(-60 4) scale(-1 1)"><Mug steam={0.7} /></g>}, shadow: false,
    light: {color: '#FFD9A0', amount: 0.08}};
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <svg viewBox="0 0 800 800" width={800} height={800}>
        <Defs />
        {/* wall: soft vertical wallpaper stripes, a bookshelf, the lamp's warm glow */}
        {Array.from({length: 14}, (_, i) => <rect key={i} x={i * 60} y={0} width={30} height={800} fill="#2B416A" opacity={0.6} />)}
        <Bookshelf x={560} y={40} w={240} rows={3} />
        <rect x={0} y={0} width={800} height={800} fill="url(#lampGlow)" />
        <g transform={`translate(${X} ${Y}) scale(${S})`}><ChairBack /></g>
        <Stick {...common} layer="body" />
        <g transform={`translate(${X} ${Y}) scale(${S})`}>
          <Blanket />
          <ChairArms />
          <OpenBook x={-26} y={-192} rot={-6} />
        </g>
        <Stick {...common} layer="arms" />
        {/* warm light on the lamp side, cool shade on the far side */}
        <rect x={0} y={0} width={800} height={800} fill="url(#lampGlow)" opacity={0.18} />
      </svg>
    </AbsoluteFill>
  );
};

// ───────────────────────── banner lettering ─────────────────────────
export const TBNLogo: React.FC<{x: number; y: number; dark?: boolean; s?: number; tagline?: string | null}> = ({x, y, dark = false, s = 1, tagline = 'True stories. Told calmly.'}) => {
  const lead = dark ? '#F6EBD9' : INK;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* "Told by" in handwriting, with a little steaming cup */}
      <text x={-318} y={-118} fontFamily="Caveat" fontWeight={700} fontSize={150} fill={lead} transform="rotate(-5 -318 -118)">Told by</text>
      <g transform="translate(96 -176) scale(0.62)">
        <Mug steam={0.7} />
      </g>
      {/* NOAH: chunky rounded letters, ink outline + hard drop shadow (sign-painter style) */}
      <text x={10} y={96} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={290} letterSpacing={6} fill={INK}>NOAH</text>
      <text x={0} y={84} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={290} letterSpacing={6} fill="#FFC83D"
        stroke={INK} strokeWidth={20} paintOrder="stroke" strokeLinejoin="round">NOAH</text>
      <text x={0} y={84} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={290} letterSpacing={6} fill="none"
        stroke="#FFE7A0" strokeWidth={5} strokeDasharray="0" opacity={0.0}>NOAH</text>
      {/* hand-drawn underline */}
      <path d="M -300 122 Q -40 104 300 116 Q 120 118 -40 134" stroke="#E9553F" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {tagline && <text x={0} y={196} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={72} fill={lead}>{tagline}</text>}
    </g>
  );
};

const CX = 1280, CY = 748, LS = 0.82;
// owner 2026-12-06: replace "True stories. Told calmly." with something better that is TRUE — every story on the channel is
// real and fact-checked, and each one sounds unbelievable (that is the whole point of the channel)
export const TAGLINE = 'True stories that sound made up.'; // centre of YouTube's safe area (1546×423 in the middle)

/** 1 — flat warm colour + paper grain + soft vignette. */
export const TBNBannerFlat: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, #FBF3E4 0%, #F3E3C7 60%, #E6CFA8 100%)'}}>
    <svg viewBox="0 0 2560 1440" width={2560} height={1440}>
      <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={3} /><feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.33  0 0 0 0 0.2  0 0 0 0.10 0" /></filter>
      <rect width={2560} height={1440} filter="url(#grain)" />
      <TBNLogo x={CX} y={CY} s={LS} tagline={TAGLINE} />
    </svg>
  </AbsoluteFill>
);

/** 2 — the reading room: navy wallpaper with the lamp's warm glow behind the words (matches the profile picture). */
export const TBNBannerRoom: React.FC = () => (
  <AbsoluteFill style={{background: NAVY}}>
    <svg viewBox="0 0 2560 1440" width={2560} height={1440}>
      <defs>
        <radialGradient id="roomGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFB45A" stopOpacity={0.34} /><stop offset="0.55" stopColor="#F29A3A" stopOpacity={0.12} /><stop offset="1" stopColor="#E9A54B" stopOpacity={0} />
        </radialGradient>
      </defs>
      {Array.from({length: 43}, (_, i) => <rect key={i} x={i * 60} y={0} width={30} height={1440} fill="#2B416A" opacity={0.6} />)}
      <Bookshelf x={0} y={430} w={420} rows={5} />
      <Bookshelf x={2140} y={430} w={420} rows={5} />
      <ellipse cx={CX} cy={CY - 10} rx={900} ry={360} fill="url(#roomGlow)" />
      <TBNLogo x={CX} y={CY} s={LS} dark />
    </svg>
  </AbsoluteFill>
);

// tone-on-tone story doodles (line icons) for option 3
const Doodle: React.FC<{k: number}> = ({k}) => {
  const sw = {stroke: 'currentColor', strokeWidth: 7, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  switch (k % 12) {
    case 0: return <g {...sw}><circle r={34} /><path d="M 0 0 L 0 -22 M 0 0 L 16 8" /></g>; // clock
    case 1: return <g {...sw}><path d="M -22 -34 L 22 -34 L 22 30 L 14 38 L 6 30 L -2 38 L -10 30 L -22 38 Z" /><path d="M -12 -18 L 12 -18 M -12 -4 L 8 -4 M -12 10 L 12 10" /></g>; // receipt
    case 2: return <g {...sw}><path d="M -44 -6 Q -30 -24 -16 -10 Q -8 -20 0 -8 Q 8 -20 16 -10 Q 30 -24 44 -6 Q 30 -2 22 12 Q 12 2 0 14 Q -12 2 -22 12 Q -30 -2 -44 -6 Z" /></g>; // bat
    case 3: return <g {...sw}><path d="M -44 20 Q -30 -30 10 -26 Q 40 -22 30 4 Q 22 18 8 6 Q 0 -6 14 -10" /><path d="M -48 30 L 48 30" /></g>; // wave
    case 4: return <g {...sw}><path d="M 0 -44 Q 20 -20 16 22 L -16 22 Q -20 -20 0 -44 Z" /><circle cy={-10} r={7} /><path d="M -16 8 L -28 28 L -16 24 M 16 8 L 28 28 L 16 24 M -6 30 L 0 44 L 6 30" /></g>; // rocket
    case 5: return <g {...sw}><ellipse cy={14} rx={18} ry={15} /><circle cx={-22} cy={-12} r={7} /><circle cx={-8} cy={-26} r={7} /><circle cx={8} cy={-26} r={7} /><circle cx={22} cy={-12} r={7} /></g>; // paw
    case 6: return <g {...sw}><path d="M -14 16 Q -30 -2 -24 -20 Q -16 -40 0 -40 Q 16 -40 24 -20 Q 30 -2 14 16 Z" /><path d="M -12 26 L 12 26 M -8 36 L 8 36" /></g>; // light bulb
    case 7: return <g {...sw}><circle cx={-8} cy={-8} r={24} /><path d="M 10 10 L 36 36" /></g>; // magnifier
    case 8: return <g {...sw}><path d="M -46 30 L -12 -30 L 6 2 L 20 -16 L 46 30 Z" /><path d="M -22 -12 L -12 -30 L -2 -12" /></g>; // mountain
    case 9: return <g {...sw}><path d="M -40 10 L 40 10 L 28 30 L -28 30 Z" /><path d="M 0 10 L 0 -40 L 30 0 Z" /></g>; // ship
    case 10: return <g {...sw}><path d="M -14 -16 Q -14 -36 4 -36 Q 22 -36 22 -18 Q 22 -4 4 2 L 4 14" /><circle cx={4} cy={30} r={3} fill="currentColor" /></g>; // ?
    default: return <g {...sw}><path d="M -26 -10 L 26 -10 L 22 30 L -22 30 Z" /><path d="M 26 0 Q 42 0 40 12 Q 38 22 24 20" /><path d="M -8 -20 Q -14 -30 -8 -40 M 8 -20 Q 2 -30 8 -40" /></g>; // cup
  }
};

/** 3 — story doodles: tone-on-tone icons from the stories, with a clear calm patch behind the words. */
export const TBNBannerDoodles: React.FC = () => {
  const items: React.ReactNode[] = [];
  let k = 0;
  for (let r = 0; r < 9; r++) for (let c = 0; c < 17; c++) {
    const x = c * 160 + (r % 2 ? 80 : 0) + 30, y = r * 165 + 40;
    const j = ((r * 31 + c * 17) % 9) - 4;
    if (((x - CX) / 700) ** 2 + ((y - CY + 10) / 290) ** 2 < 1) { k++; continue; }
    items.push(<g key={`${r}-${c}`} transform={`translate(${x + j * 4} ${y - j * 3}) rotate(${j * 6}) scale(${0.9 + (k % 3) * 0.12})`}><Doodle k={k * 5 + r} /></g>);
    k++;
  }
  return (
    <AbsoluteFill style={{background: '#3FA39A'}}>
      <svg viewBox="0 0 2560 1440" width={2560} height={1440}>
        <defs>
          <radialGradient id="calm" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#3FA39A" stopOpacity={1} /><stop offset="0.72" stopColor="#3FA39A" stopOpacity={1} /><stop offset="1" stopColor="#3FA39A" stopOpacity={0} />
          </radialGradient>
        </defs>
        <g style={{color: '#5DBDB3'}}>{items}</g>
        <TBNLogo x={CX} y={CY} s={LS} dark />
      </svg>
    </AbsoluteFill>
  );
};
