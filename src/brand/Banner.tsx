import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {CharacterStyleContext, Person} from '../characters/Person';
import {Flame, OilLamp} from '../moral/MoralProps';
import {Glow} from '../god2/God2Scenes';
import {TexPath, TexRect} from '../components/Tex';
import {QuillHeld} from '../sack/SackScenes';
import {uidOf} from '../props/Nature';
import {HangingLamp, INK, ScrollRolled} from '../canon/CanonProps';
import {ATHAN, JUSTIN, OpenScrollHeld, READER} from '../canon/CanonScenes';

/* CHANNEL BANNER — "the lamplit shelf" (owner 2026-12-05). 2560x1440 (YouTube channel art).
   What shows where: TV = everything · desktop = the strip y 508–931 across the full width · phone/tablet = the centre
   1546x423 (x 507–2053, y 508–931). So the lamp, the name and the tagline sit inside the centre safe box; the characters
   (the Sunday reader and Justin on the left, Athanasius on the right) live in the desktop-only side bands; the wall above
   and the scroll cabinet below are extra detail for TVs.
   Light: ONE warm lamp in the centre (+ the small lamps that light each side); hue-neutral darkness elsewhere. */

export const BW = 2560, BH = 1440;
const SAFE = {x0: 507, x1: 2053, y0: 508, y1: 931};
const BACK = 846, FRONT = 908;                     // shelf top: back edge, front edge
const CXL = 1280;                                  // centre line

/** Hue-neutral darkness with soft holes where the lamps light the room (full banner size). */
const BannerShade: React.FC<{lights: {x: number; y: number; r: number}[]; dark: number}> = ({lights, dark}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <radialGradient id={`${id}h`}><stop offset="0" stopColor="#000" /><stop offset="0.45" stopColor="#000" stopOpacity={0.85} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        <mask id={`${id}m`}><rect x={0} y={0} width={BW} height={BH} fill="#fff" />{lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={`url(#${id}h)`} />)}</mask>
      </defs>
      <rect x={0} y={0} width={BW} height={BH} fill="#000" opacity={dark} mask={`url(#${id}m)`} />
    </g>
  );
};

/** A Roman bronze lampstand (lychnouchos): three lion-paw feet, a slender shaft with knops, a drip dish, the clay lamp on top. */
const Lampstand: React.FC<{x: number; y: number; h: number; t: number}> = ({x, y, h, t}) => {
  const id = uidOf();
  const knops = [0.12, 0.45, 0.78];
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5A3A1C" /><stop offset="0.35" stopColor="#D9A55A" /><stop offset="0.6" stopColor="#A8743A" /><stop offset="1" stopColor="#4A2E16" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={4} rx={110} ry={12} fill="#000" opacity={0.4} />
      {/* three legs: two curving out to the sides, one toward us */}
      {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 6} -46 Q ${sd * 40} -44 ${sd * 70} -8 L ${sd * 84} -2`} fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />)}
      {[-1, 1].map((sd) => <path key={`b${sd}`} d={`M ${sd * 6} -46 Q ${sd * 40} -44 ${sd * 70} -8 L ${sd * 84} -2`} fill="none" stroke={`url(#${id}b)`} strokeWidth={9} strokeLinecap="round" />)}
      {[-1, 1].map((sd) => <ellipse key={`p${sd}`} cx={sd * 86} cy={-2} rx={15} ry={9} fill="#A8743A" stroke={INK} strokeWidth={4} />)}
      <path d="M -8 -46 L -6 -4 L 6 -4 L 8 -46 Z" fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-2} rx={15} ry={9} fill="#B98446" stroke={INK} strokeWidth={4} />
      {/* shaft */}
      <rect x={-9} y={-h} width={18} height={h - 40} fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-48} rx={26} ry={10} fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} />
      {knops.map((k) => <ellipse key={k} cx={0} cy={-48 - k * (h - 60)} rx={17} ry={8} fill={`url(#${id}b)`} stroke={INK} strokeWidth={4} />)}
      {/* drip dish */}
      <path d={`M -66 ${-h} Q 0 ${-h + 26} 66 ${-h} L 60 ${-h - 10} L -60 ${-h - 10} Z`} fill={`url(#${id}b)`} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M -60 ${-h - 10} L 60 ${-h - 10}`} stroke="#F2CF8A" strokeWidth={3} opacity={0.8} />
      <OilLamp x={-6} y={-h - 12} s={1.12} t={t} glow={1.5} />
    </g>
  );
};

/** An open codex lying on the shelf, seen a little from above. */
const OpenCodex: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={140} ry={10} fill="#000" opacity={0.35} />
    <path d="M -132 0 L -118 -30 L 118 -30 L 132 0 Z" fill="#5A2418" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -122 -4 Q -60 -14 0 -6 Q 60 -14 122 -4 L 108 -34 Q 54 -44 0 -32 Q -54 -44 -108 -34 Z" fill="#F0E2C0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 0 -32 L 0 -6" stroke="#C8B48C" strokeWidth={3} />
    {[0, 1, 2, 3].map((k) => <g key={k}>
      <path d={`M ${-98 + k * 3} ${-30 + k * 6} Q -54 ${-36 + k * 6} -12 ${-28 + k * 6}`} stroke="#8A6E48" strokeWidth={2.5} fill="none" opacity={0.7} />
      <path d={`M 12 ${-28 + k * 6} Q 54 ${-36 + k * 6} ${98 - k * 3} ${-30 + k * 6}`} stroke="#8A6E48" strokeWidth={2.5} fill="none" opacity={0.7} />
    </g>)}
    <path d="M -70 -36 L -66 -36" stroke="#9E2B22" strokeWidth={5} />
    <path d="M 4 -6 Q 8 14 2 26" stroke="#9E2B22" strokeWidth={4} fill="none" />
  </g>
);

/** A sheet lying on the shelf under a writer's hands. */
const ShelfSheet: React.FC<{cx: number; w?: number}> = ({cx, w = 230}) => (
  <g>
    <path d={`M ${cx - w / 2} ${FRONT - 8} L ${cx + w / 2 + 10} ${FRONT - 8} L ${cx + w / 2} ${BACK + 6} L ${cx - w / 2 + 8} ${BACK + 6} Z`} fill="#F2E6C8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {[0, 1, 2].map((k) => <line key={k} x1={cx - w / 2 + 22} x2={cx + w / 2 - 30 - k * 12} y1={BACK + 14 + k * 7} y2={BACK + 14 + k * 7} stroke="#7A5E3E" strokeWidth={2.5} />)}
  </g>
);

/** Scroll cubbies (a Roman scrinium) set into the wall. */
const Cubbies: React.FC<{x: number; y: number; cols: number; rows: number; seed: string}> = ({x, y, cols, rows, seed}) => {
  const cw = 74, ch = 70;
  return (
    <g>
      <rect x={x - 10} y={y - 10} width={cols * cw + 20} height={rows * ch + 20} fill="#3A2414" stroke={INK} strokeWidth={6} />
      <TexRect x={x - 10} y={y - 10} w={cols * cw + 20} h={rows * ch + 20} name="wood" s={0.6} blend="multiply" o={0.6} />
      {Array.from({length: cols * rows}).map((_, i) => {
        const cx = x + (i % cols) * cw + cw / 2, cy = y + Math.floor(i / cols) * ch + ch / 2;
        const n = 1 + Math.floor(random(`${seed}${i}`) * 3);
        return (
          <g key={i}>
            <rect x={cx - cw / 2 + 4} y={cy - ch / 2 + 4} width={cw - 8} height={ch - 8} fill="#1A0E06" />
            {Array.from({length: n}).map((__, j) => <g key={j}>
              <circle cx={cx - 14 + j * 14 + (n === 1 ? 14 : 0)} cy={cy + 12 - (j % 2) * 16} r={13} fill={random(`${seed}c${i}${j}`) > 0.3 ? '#E8D8B0' : '#C9A86A'} stroke={INK} strokeWidth={3} />
              <circle cx={cx - 14 + j * 14 + (n === 1 ? 14 : 0)} cy={cy + 12 - (j % 2) * 16} r={4} fill="#8A6A44" />
            </g>)}
          </g>
        );
      })}
    </g>
  );
};

/** The channel name + tagline, gold Cinzel over the lamp's glow (outlined lettering, never a box). */
const Title: React.FC<{name: string; tagline: string; size: number; y: number}> = ({name, tagline, size, y}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF0B8" /><stop offset="0.45" stopColor="#F2C85A" /><stop offset="1" stopColor="#B8862A" /></linearGradient>
        <filter id={`${id}f`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={14} /></filter>
      </defs>
      <text x={CXL} y={y} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.06} fill="#000" opacity={0.75} filter={`url(#${id}f)`}>{name}</text>
      <text x={CXL} y={y} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.06} fill={`url(#${id}g)`} stroke="#1B1208" strokeWidth={size * 0.075} paintOrder="stroke" strokeLinejoin="round">{name}</text>
      <text x={CXL} y={y + size * 0.48} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={700} fontSize={44} letterSpacing={1.5} fill="#F4E8CC" stroke="#140C06" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{tagline}</text>
    </g>
  );
};

const Room: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  const arch = `M 860 ${BACK} L 860 520 Q 860 170 ${CXL} 150 Q 1700 170 1700 520 L 1700 ${BACK} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24160C" /><stop offset="1" stopColor="#3A2616" /></linearGradient>
        <radialGradient id={`${id}a`} cx="0.5" cy="0.75" r="0.75"><stop offset="0" stopColor="#7A5232" /><stop offset="1" stopColor="#3A2616" /></radialGradient>
      </defs>
      {/* wall */}
      <rect x={0} y={0} width={BW} height={BH} fill={`url(#${id}w)`} />
      <TexRect x={0} y={0} w={BW} h={BH} name="plaster" s={0.9} blend="multiply" o={0.8} />
      {/* ceiling beams (TV only) */}
      {[0, 1, 2, 3, 4, 5, 6].map((k) => <rect key={k} x={-40 + k * 440} y={0} width={70} height={110} fill="#2A1A0E" stroke={INK} strokeWidth={4} />)}
      <rect x={0} y={96} width={BW} height={22} fill="#2A1A0E" stroke={INK} strokeWidth={4} />
      {/* the apse behind the lamp: stone arch, warm plaster inside */}
      <path d={arch} fill={`url(#${id}a)`} />
      <TexPath d={arch} name="plaster" s={0.8} blend="multiply" o={0.7} />
      <path d={`M 820 ${BACK} L 820 520 Q 820 130 ${CXL} 110 Q 1740 130 1740 520 L 1740 ${BACK}`} fill="none" stroke="#6A5440" strokeWidth={44} />
      {Array.from({length: 15}).map((_, i) => {      // voussoir joints
        const a = Math.PI * (i / 14);
        const cx = CXL - Math.cos(a) * 440, cy = 520 - Math.sin(a) * 390;
        return <line key={i} x1={cx - Math.cos(a) * 22} y1={cy - Math.sin(a) * 22} x2={cx + Math.cos(a) * 22} y2={cy + Math.sin(a) * 22} stroke="#2E2014" strokeWidth={4} />;
      })}
      <path d={`M 798 ${BACK} L 798 520 Q 798 108 ${CXL} 88 Q 1762 108 1762 520 L 1762 ${BACK}`} fill="none" stroke={INK} strokeWidth={5} />
      <path d={`M 842 ${BACK} L 842 520 Q 842 152 ${CXL} 132 Q 1718 152 1718 520 L 1718 ${BACK}`} fill="none" stroke={INK} strokeWidth={5} />
      {/* pilasters at the far sides */}
      {[60, 2500].map((x) => <g key={x}><rect x={x - 34} y={118} width={68} height={BACK - 118} fill="#4A3424" stroke={INK} strokeWidth={5} /><TexRect x={x - 34} y={118} w={68} h={BACK - 118} name="stone_ashlar" s={0.5} blend="multiply" o={0.6} /></g>)}
      {/* scroll cubbies beside the arch */}
      <Cubbies x={520} y={560} cols={3} rows={4} seed="cl" />
      <Cubbies x={1828} y={560} cols={3} rows={4} seed="cr" />
      {/* hanging lamps that light each side */}
      <HangingLamp x={290} y={470} t={t} seed={2} s={1.3} chain={360} />
      <HangingLamp x={2120} y={430} t={t} seed={5} s={1.1} chain={320} />
    </g>
  );
};

/** The long shelf the books rest on and the writers lean on, with a scroll cabinet below it (TV only). */
const Shelf: React.FC = () => (
  <g>
    <path d={`M 0 ${BACK} L ${BW} ${BACK} L ${BW} ${FRONT} L 0 ${FRONT} Z`} fill="#6A4A2A" stroke={INK} strokeWidth={6} />
    <TexPath d={`M 0 ${BACK} L ${BW} ${BACK} L ${BW} ${FRONT} L 0 ${FRONT} Z`} name="wood" s={0.5} blend="multiply" o={0.6} />
    <rect x={0} y={BACK + 3} width={BW} height={8} fill="#1B1208" opacity={0.3} />
    <line x1={0} x2={BW} y1={FRONT - 3} y2={FRONT - 3} stroke="#C89A62" strokeWidth={4} opacity={0.6} />
    <rect x={0} y={FRONT} width={BW} height={90} fill="#3E2A18" stroke={INK} strokeWidth={6} />
    <TexRect x={0} y={FRONT} w={BW} h={90} name="wood" s={0.6} blend="multiply" o={0.7} />
    <rect x={0} y={FRONT + 70} width={BW} height={20} fill="#2A1A0E" />
    {/* the cabinet below (TV only): pigeonholes full of scrolls */}
    <rect x={0} y={FRONT + 90} width={BW} height={BH - FRONT - 90} fill="#2A1A0E" />
    {Array.from({length: 2}).map((_, r) => Array.from({length: 22}).map((__, c) => {
      const x = 20 + c * 116, y = FRONT + 120 + r * 190;
      return (
        <g key={`${r}${c}`}>
          <rect x={x} y={y} width={100} height={160} fill="#140A04" stroke={INK} strokeWidth={4} />
          {[0, 1, 2].map((j) => <g key={j}><circle cx={x + 26 + (j % 2) * 48} cy={y + 130 - j * 40} r={20} fill={random(`cab${r}${c}${j}`) > 0.25 ? '#D8C8A0' : '#B08A54'} stroke={INK} strokeWidth={3} /><circle cx={x + 26 + (j % 2) * 48} cy={y + 130 - j * 40} r={6} fill="#7A5A34" /></g>)}
        </g>
      );
    }))}
    <defs><linearGradient id="bnCab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.35} /><stop offset="1" stopColor="#000" stopOpacity={0.9} /></linearGradient></defs>
    <rect x={0} y={FRONT + 90} width={BW} height={BH - FRONT - 90} fill="url(#bnCab)" />
  </g>
);

/** Soft broad rays fanning up from the lamp flame over the apse (behind everything else). */
const LampRays: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  const id = uidOf();
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><radialGradient id={`${id}r`} cx={x} cy={y} r={620} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFD890" stopOpacity={0.5} /><stop offset="1" stopColor="#FFD890" stopOpacity={0} /></radialGradient></defs>
      {Array.from({length: 9}).map((_, i) => {
        const a = -Math.PI / 2 + (i - 4) * 0.2 + Math.sin(t * 0.3 + i) * 0.01, w = 0.035 + (i % 3) * 0.012;
        const L = 640;
        return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a - w) * L} ${y + Math.sin(a - w) * L} L ${x + Math.cos(a + w) * L} ${y + Math.sin(a + w) * L} Z`} fill={`url(#${id}r)`} opacity={0.35 + 0.2 * (i % 2)} />;
      })}
    </g>
  );
};

/** Floating dust in the lamp's light. */
const Dust: React.FC<{t: number}> = ({t}) => (
  <g>
    {Array.from({length: 46}).map((_, i) => {
      const a = random(`dx${i}`) * Math.PI * 2, r = 120 + random(`dr${i}`) * 420;
      const x = CXL + Math.cos(a) * r * 1.3 + Math.sin(t * 0.4 + i) * 10, y = 600 + Math.sin(a) * r * 0.55 - ((t * 8 + i * 13) % 40);
      return <circle key={i} cx={x} cy={y} r={1.2 + random(`ds${i}`) * 2.2} fill="#FFE7B0" opacity={0.25 + 0.35 * random(`do${i}`)} />;
    })}
  </g>
);

export type BannerProps = {name: string; tagline: string; nameSize?: number; t?: number};
export const ChannelBanner: React.FC<BannerProps> = ({name, tagline, nameSize = 156, t = 1.3}) => {
  const readerS = 0.66, readerY = 1040;
  const writer = (look: typeof JUSTIN, x: number, seed: number, layer: 'body' | 'arms', turn: number) => (
    <Person look={look} x={x} y={1094} scale={0.74} t={t + seed} seed={seed} hideBelow build={0.92} turn={turn} lookX={turn * 0.5} lookY={0.75} pitch={0.4} layer={layer}
      expression="peaceful" hands={{l: [-75, -296], r: [70, -294]}} handShape={{l: 'open', r: 'pinch'}} hold={{r: <QuillHeld split={0} />}} />
  );
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} style={{position: 'absolute', inset: 0}}>
          <Room t={t} />
          {/* the warm light of the lamp spills over the apse wall (drawn BEHIND everyone) */}
          <Glow x={CXL} y={560} r={720} o={0.9} col="#FFB858" />
          <LampRays x={CXL + 66} y={548} t={t} />
          <Glow x={300} y={560} r={420} o={0.45} col="#FFB858" />
          <Glow x={2330} y={760} r={420} o={0.5} col="#FFB858" />
          {/* left: the Sunday reader with the Gospel scroll, and Justin writing down what he saw */}
          <Person look={READER} x={150} y={readerY} scale={readerS} t={t + 3} seed={11} turn={0.25} lookX={0.1} lookY={0.55} pitch={0.25} expression="peaceful"
            hands={{l: [-97, -296], r: [97, -296]}} handShape={{l: 'grip', r: 'grip'}} hold={{l: <OpenScrollHeld w={194} />}} />
          {writer(JUSTIN, 400, 155, 'body', 0.2)}
          {/* right: Athanasius writing his Easter letter */}
          {writer(ATHAN, 2240, 367, 'body', -0.15)}
          <Shelf />
          <ShelfSheet cx={404} />
          <ShelfSheet cx={2240} />
          <rect x={230} y={BACK + 2} width={28} height={30} rx={5} fill="#2A2630" stroke={INK} strokeWidth={4} />
          <rect x={2076} y={BACK + 2} width={28} height={30} rx={5} fill="#2A2630" stroke={INK} strokeWidth={4} />
          {writer(JUSTIN, 400, 155, 'arms', 0.2)}
          {writer(ATHAN, 2240, 367, 'arms', -0.15)}
          {/* things on the shelf inside the safe box */}
          <OpenCodex x={640} y={BACK + 22} s={0.95} />
          <g transform={`translate(2010 ${BACK + 16})`}>
            {[[-56, -4, 4], [34, -2, -3], [-10, -28, -5]].map(([dx, dy, a], i) => <ScrollRolled key={i} x={dx} y={dy} a={a} s={0.62} len={150} tie={i % 2 ? '#1F3A5F' : '#9E2B22'} />)}
          </g>
          <g transform={`translate(1060 ${BACK + 18})`}><ScrollRolled x={0} y={0} a={-4} s={0.5} len={140} /></g>
          <g transform={`translate(1510 ${BACK + 18})`}><rect x={-60} y={-22} width={120} height={22} rx={3} fill="#1F3A5F" stroke={INK} strokeWidth={4} /><rect x={-54} y={-44} width={108} height={22} rx={3} fill="#7A1F1F" stroke={INK} strokeWidth={4} /></g>
          <BannerShade dark={0.55} lights={[{x: CXL, y: 600, r: 1000}, {x: 290, y: 640, r: 560}, {x: 2330, y: 760, r: 560}, {x: 2120, y: 540, r: 300}]} />
          <Dust t={t} />
          {/* the small lamp lighting Athanasius (drawn after the shade: it IS the light) */}
          <OilLamp x={2440} y={BACK + 26} s={0.8} t={t} />
          <Lampstand x={CXL} y={BACK + 34} h={264} t={t} />
          <Title name={name} tagline={tagline} size={nameSize} y={748} />
          {/* hue-neutral vignette */}
          <defs><radialGradient id="bnv" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.7} /></radialGradient></defs>
          <rect width={BW} height={BH} fill="url(#bnv)" />
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
export const BANNER_SAFE = SAFE;
const TAG = 'Bible questions. Real history. For every Christian.';
export const BannerLampstand: React.FC = () => <ChannelBanner name="LAMPSTAND" tagline={TAG} />;
export const BannerLamplit: React.FC = () => <ChannelBanner name="LAMPLIT" tagline={TAG} nameSize={170} />;
export const BannerLamplightBible: React.FC = () => <ChannelBanner name="LAMPLIGHT BIBLE" tagline={TAG} nameSize={128} />;
