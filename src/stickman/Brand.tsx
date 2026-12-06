/* "TOLD BY NOAH" — channel branding mock-ups for the Stickman channel (profile picture + banner).
   Render: npx remotion still TBNAvatarMug out/tbn/avatar_mug.png  ·  npx remotion still TBNBanner out/tbn/banner.png
   NOAH is a placeholder host look until the owner describes how he wants to look (hair, glasses, beard, colours). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Stick, stickMetrics, INK, shade, type Look, type Pt} from './Stick';
import {JUNE, MURK, BENNY, PIP, HAL} from './cast';

export const NOAH: Look = { // the host / narrator — calm in the middle of every disaster
  name: 'Noah', skin: '#EDBE98', height: 1.0, build: 1.0,
  hair: {style: 'short', color: '#5A3923'}, brows: {color: '#4A2E1C', thick: 1.25},
  nose: 'button',
  top: {style: 'hoodie', color: '#2F6B4F', color2: '#F3EFE4'}, bottom: '#3E5A7E', shoes: '#ECE6DA',
};

// ───────── props (body units; drawn at the hand, under the mitten) ─────────
export const Mug: React.FC<{steam?: number}> = ({steam = 1}) => (
  <g>
    {steam > 0 && [-14, 8].map((dx, i) => (
      <path key={i} d={`M ${dx} -66 C ${dx - 14} ${-66 - 24 * steam} ${dx + 14} ${-66 - 40 * steam} ${dx} ${-66 - 64 * steam} C ${dx - 12} ${-66 - 82 * steam} ${dx + 10} ${-66 - 96 * steam} ${dx} ${-66 - 112 * steam}`}
        stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} />
    ))}
    <path d="M -40 -30 C -70 -30 -70 24 -40 22" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M -40 -30 C -64 -30 -64 24 -40 22" stroke="#E9553F" strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={-40} y={-56} width={80} height={92} rx={12} fill="#E9553F" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-56} rx={40} ry={9} fill="#5B3420" stroke={INK} strokeWidth={5} />
    <rect x={-30} y={-40} width={10} height={60} rx={5} fill="#FFFFFF" opacity={0.35} />
  </g>
);

const ReceiptLines: React.FC<{x: number; y0: number; y1: number; w: number}> = ({x, y0, y1, w}) => {
  const rows: React.ReactNode[] = [];
  for (let y = y0, i = 0; y < y1; y += 22, i++) {
    const a = 0.45 + ((i * 37) % 5) / 10;
    rows.push(<rect key={i} x={x} y={y} width={w * a} height={8} rx={4} fill="#9C93A3" />);
    if (i % 3 !== 1) rows.push(<rect key={'p' + i} x={x + w * 0.8} y={y} width={w * 0.2} height={8} rx={4} fill="#9C93A3" />);
  }
  return <>{rows}</>;
};

const Stamp: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = -14}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-62} y={-26} width={124} height={52} rx={10} fill="none" stroke="#D2343B" strokeWidth={7} />
    <text x={0} y={14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={38} fill="#D2343B" letterSpacing={2}>TRUE</text>
  </g>
);

/** A receipt held at its top edge, hanging down. */
export const Receipt: React.FC<{len?: number}> = ({len = 330}) => (
  <g>
    <path d={`M -54 -24 L 54 -24 L 58 ${len - 10} L 46 ${len} L 34 ${len - 10} L 22 ${len} L 10 ${len - 10} L -2 ${len} L -14 ${len - 10} L -26 ${len} L -38 ${len - 10} L -50 ${len} L -58 ${len - 12} Z`}
      fill="#FFFDF6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ReceiptLines x={-40} y0={30} y1={len - 40} w={80} />
    <Stamp x={4} y={len * 0.55} s={0.8} />
  </g>
);

// ───────── armchair (world coords; front view) ─────────
const ChairBack: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -175 -150 L -165 -470 Q -160 -540 -90 -546 L 90 -546 Q 160 -540 165 -470 L 175 -150 Z" fill="#B5463A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -120 -500 Q 0 -520 120 -500" stroke={shade('#B5463A', 0.2)} strokeWidth={10} fill="none" strokeLinecap="round" />
    {[-60, 60].map((bx) => <circle key={bx} cx={bx} cy={-400} r={7} fill={shade('#B5463A', -0.35)} />)}
    <rect x={-170} y={-170} width={340} height={70} rx={26} fill={shade('#B5463A', 0.08)} stroke={INK} strokeWidth={7} />
    <path d="M -150 -100 L -150 -18 M 150 -100 L 150 -18" stroke={INK} strokeWidth={7} />
    <rect x={-160} y={-104} width={320} height={86} rx={14} fill={shade('#B5463A', -0.18)} stroke={INK} strokeWidth={7} />
    {[-140, 140].map((lx) => <rect key={lx} x={lx - 10} y={-20} width={20} height={20} rx={4} fill="#5B3420" stroke={INK} strokeWidth={5} />)}
  </g>
);
const ChairArms: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((sg) => (
      <g key={sg}>
        <path d={`M ${sg * 150} -20 L ${sg * 150} -210 Q ${sg * 150} -262 ${sg * 196} -262 Q ${sg * 242} -262 ${sg * 242} -210 L ${sg * 236} -20 Z`}
          fill={shade('#B5463A', 0.04)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M ${sg * 172} -236 Q ${sg * 196} -248 ${sg * 222} -236`} stroke={shade('#B5463A', 0.25)} strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
    ))}
  </g>
);

// ───────── profile pictures (800×800; YouTube shows them as a circle) ─────────
const AvatarBG: React.FC<{c: string; children: React.ReactNode}> = ({c, children}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at 50% 42%, ${shade(c, 0.22)} 0%, ${c} 55%, ${shade(c, -0.12)} 100%)`}}>
    <svg viewBox="0 0 800 800" width={800} height={800}>{children}</svg>
  </AbsoluteFill>
);
const AV_S = 1.62;
const avY = (headPx: number) => headPx - stickMetrics(NOAH).headY * AV_S; // place Noah so his head centre lands at headPx

/** A — deadpan storyteller: mug of tea at the chest, one eyebrow up, looking straight at you. */
export const TBNAvatarMug: React.FC = () => {
  const y = avY(318);
  const mugY = -206; // body units: mug centre at the belly, both hands around it
  const common = {look: NOAH, x: 400, y, scale: AV_S, t: 0.3, seed: 4, expression: 'thinking' as const, lookX: 0, lookY: 0,
    hands: {l: [-50, mugY + 4] as Pt, r: [50, mugY + 4] as Pt}, handShape: {l: 'hold' as const, r: 'hold' as const}, shadow: false};
  return (
    <AvatarBG c="#FFC83D">
      <Stick {...common} layer="body" />
      <g transform={`translate(400 ${y + mugY * AV_S}) scale(${AV_S})`}><Mug steam={0.42} /></g>
      <Stick {...common} layer="arms" />
    </AvatarBG>
  );
};

/** B — the shrug: "well… it happened." */
export const TBNAvatarShrug: React.FC = () => (
  <AvatarBG c="#4FC1B4">
    <Stick look={NOAH} x={400} y={avY(330)} scale={AV_S} t={0.3} seed={4} expression="neutral" pose="shrug" shadow={false} />
  </AvatarBG>
);

/** C — the receipt: proof in hand, eyebrow up. */
export const TBNAvatarReceipt: React.FC = () => (
  <AvatarBG c="#7FB2F0">
    <Stick look={NOAH} x={330} y={avY(318)} scale={AV_S} t={0.3} seed={4} expression="smug" lookX={0} pose="hips"
      hands={{r: [150, -392]}} handShape={{r: 'hold'}} hold={{r: <Receipt len={196} />}} shadow={false} />
  </AvatarBG>
);

// ───────── banner (2560×1440; the safe area every device shows = 1546×423 in the middle) ─────────
const SAFE = {x0: 507, x1: 2053, y0: 508, y1: 931};
const FLOOR = 905;

const Wall: React.FC = () => (
  <>
    <defs>
      <linearGradient id="tbnWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F7E9D2" /><stop offset="1" stopColor="#EED7B5" />
      </linearGradient>
      <pattern id="tbnDots" width="46" height="46" patternUnits="userSpaceOnUse">
        <circle cx="23" cy="23" r="4" fill="#E2C49A" />
      </pattern>
    </defs>
    <rect x={0} y={0} width={2560} height={1440} fill="url(#tbnWall)" />
    <rect x={0} y={0} width={2560} height={FLOOR} fill="url(#tbnDots)" opacity={0.7} />
    {/* skirting + floor */}
    <rect x={0} y={FLOOR - 26} width={2560} height={26} fill="#C98F5A" stroke={INK} strokeWidth={5} />
    <rect x={0} y={FLOOR} width={2560} height={1440 - FLOOR} fill="#9C6A43" />
    {Array.from({length: 12}, (_, i) => <path key={i} d={`M ${i * 230 + 40} ${FLOOR} L ${i * 230 - 80} 1440`} stroke="#86593A" strokeWidth={5} />)}
    <ellipse cx={1660} cy={FLOOR + 120} rx={720} ry={90} fill="#D9A441" opacity={0.55} />
  </>
);

// wall decor: framed "receipts", a clock (the Clock device), a lamp — mostly outside the safe strip (TV view)
const WallClock: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={58} fill="#FFFDF6" stroke={INK} strokeWidth={7} />
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={Math.sin(a) * 44} y1={-Math.cos(a) * 44} x2={Math.sin(a) * 50} y2={-Math.cos(a) * 50} stroke={INK} strokeWidth={4} />;
    })}
    <line x1={0} y1={0} x2={-4} y2={-30} stroke={INK} strokeWidth={7} strokeLinecap="round" />
    <line x1={0} y1={0} x2={-12} y2={-44} stroke="#D2343B" strokeWidth={4} strokeLinecap="round" />
    <circle r={6} fill={INK} />
  </g>
);
const Frame: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode}> = ({x, y, w, h, children}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={6} fill="#FFFDF6" stroke="#6B4429" strokeWidth={14} />
    {children}
  </g>
);

export const TBNBanner: React.FC<{guides?: boolean}> = ({guides = false}) => {
  const t = 0.35;
  const s = 0.6;
  // Noah in the armchair, centre-right of the safe strip
  const nx = 1590, ny = FLOOR;
  const sit = 150;
  const recHand: Pt = [-98, -268]; // Noah's screen-left hand holds the receipt (body units)
  const rh: Pt = [nx + recHand[0] * s, ny + recHand[1] * s];
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 2560 1440" width={2560} height={1440}>
        <Wall />
        <WallClock x={1640} y={300} />
        <Frame x={980} y={290} w={150} h={190}><ReceiptLines x={-50} y0={-70} y1={80} w={100} /><Stamp x={0} y={20} s={0.75} /></Frame>
        <Frame x={2240} y={330} w={180} h={140}><path d="M -70 40 L -20 -20 L 10 10 L 40 -30 L 72 40 Z" fill="#7FB2F0" /><circle cx={40} cy={-42} r={14} fill="#FFC83D" /></Frame>
        <Frame x={330} y={360} w={160} h={200}><circle cx={0} cy={-20} r={40} fill="#4FC1B4" /><rect x={-50} y={36} width={100} height={30} rx={8} fill="#2F6B4F" /></Frame>

        {/* ── title block (left half of the safe strip) ── */}
        <text x={574} y={628} fontFamily="Patrick Hand" fontSize={116} fill={INK}>Told by</text>
        <text x={562} y={800} fontFamily="Montserrat" fontWeight={800} fontSize={196} fill="#FFC83D"
          stroke={INK} strokeWidth={22} paintOrder="stroke" letterSpacing={4}>NOAH</text>
        <text x={578} y={884} fontFamily="Patrick Hand" fontSize={64} fill={INK}>True stories. Told calmly.</text>

        {/* ── the scene: everyone panics, Noah calmly tells the story ── */}
        <Stick look={JUNE} x={1342} y={FLOOR} scale={s} t={t} seed={3} expression="shocked" pose="cover" lookX={0.6} />
        <ChairBack x={nx} y={ny} s={s} />
        <Stick look={NOAH} x={nx} y={ny} scale={s} t={t} seed={4} sit={sit} expression="thinking" lookX={0} layer="body"
          hands={{l: recHand, r: [122, -262]}} handShape={{l: 'hold', r: 'hold'}} hold={{r: <Mug steam={0.8} />}} />
        <ChairArms x={nx} y={ny} s={s} />
        {/* the receipt runs from his hand down over the chair arm and across the floor */}
        <path d={`M ${rh[0] - 32} ${rh[1] - 8} L ${rh[0] + 30} ${rh[1] - 8} C ${rh[0] + 26} ${FLOOR - 60} ${rh[0] - 10} ${FLOOR - 4} ${rh[0] - 120} ${FLOOR + 30}
          L ${rh[0] - 330} ${FLOOR + 70} L ${rh[0] - 346} ${FLOOR + 30} L ${rh[0] - 160} ${FLOOR - 10} C ${rh[0] - 70} ${FLOOR - 40} ${rh[0] - 34} ${FLOOR - 90} ${rh[0] - 32} ${rh[1] - 8} Z`}
          fill="#FFFDF6" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {Array.from({length: 7}, (_, i) => (
          <rect key={i} x={rh[0] - 22} y={rh[1] + 10 + i * 18} width={i % 2 ? 26 : 40} height={6} rx={3} fill="#9C93A3" />
        ))}
        <Stamp x={rh[0] - 230} y={FLOOR + 38} s={0.55} rot={-10} />
        <Stick look={NOAH} x={nx} y={ny} scale={s} t={t} seed={4} sit={sit} expression="thinking" lookX={0} layer="arms"
          hands={{l: recHand, r: [122, -262]}} handShape={{l: 'hold', r: 'hold'}} hold={{r: <Mug steam={0.8} />}} />

        <Stick look={PIP} x={2190} y={FLOOR} scale={s * 0.96} t={t + 1} seed={7} expression="scared" pose="handsUp" lookX={-0.8} />
        <Stick look={MURK} x={1815} y={FLOOR} scale={s} t={t + 2} seed={5} expression="furious" pose="hips" lookX={-0.7} />
        <Stick look={BENNY} x={1962} y={FLOOR} scale={s} t={t + 3} seed={6} expression="shocked" pose="armsUp" lookX={-0.8} />
        <Stick look={HAL} x={2380} y={FLOOR} scale={s} t={t + 4} seed={8} expression="worried" pose="facepalm" lookX={-0.6} />

        {guides && (
          <g fill="none" strokeWidth={6}>
            <rect x={SAFE.x0} y={SAFE.y0} width={SAFE.x1 - SAFE.x0} height={SAFE.y1 - SAFE.y0} stroke="#00C2FF" strokeDasharray="24 14" />
            <rect x={0} y={SAFE.y0} width={2560} height={SAFE.y1 - SAFE.y0} stroke="#FF3B7A" strokeDasharray="10 10" />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
export const TBNBannerGuides: React.FC = () => <TBNBanner guides />;
