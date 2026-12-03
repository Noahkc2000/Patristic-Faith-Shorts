import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {CharacterStyleContext, Look, Person} from '../characters/Person';
import {Flame} from '../moral/MoralProps';
import {Glow} from '../god2/God2Scenes';
import {TexRect} from '../components/Tex';
import {BARTHOLOMEW, DANDOLO, KNIGHT} from './SackCast';
import {CoinStack, Embers} from './SackScenes';
import {AltarV3, KiteShieldPro} from './SackScenes3';
import {AxeHeld, HagiaSophiaExt, SmokeColumn} from './SackSets';

/* sack1204 thumbnail options (signature format: dark ground, one warm light on one big face looking at the viewer, an honest
   line in Montserrat ExtraBold caps — lead-in white, KEY word huge in #FFD93B — and the small gold three-bar cross top-left).
   Text sits in the top third; faces below it. Variants: A paradox · B the debt · C 800 years · D the altar. */
const INK = C.ink;
const T: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 24, right: 24, lineHeight: 0.98};
const Mark: React.FC = () => (
  <g transform="translate(92 150) scale(0.9)">
    <rect x={-8} y={-70} width={16} height={150} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-26} y={-56} width={52} height={12} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-44} y={-24} width={88} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-32} y={34} width={64} height={12} fill={C.gold} stroke={INK} strokeWidth={4} transform="rotate(-18 0 40)" />
  </g>
);
const Vignette: React.FC<{cx?: number; cy?: number; k?: number}> = ({cx = 0.5, cy = 0.62, k = 0.7}) => (
  <g><defs><radialGradient id="stv" cx={cx} cy={cy} r="0.8"><stop offset="0.4" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={k} /></radialGradient></defs><rect width={1080} height={1920} fill="url(#stv)" /></g>
);
const Lines: React.FC<{a: string; b: string; bSize?: number; aSize?: number}> = ({a, b, bSize = 230, aSize = 112}) => (
  <>
    <div style={{...T, top: 230, fontSize: aSize, color: '#FFFFFF', WebkitTextStroke: '17px #000'}}>{a}</div>
    <div style={{...T, top: 230 + aSize * (a.split('\n').length) + 10, fontSize: bSize, color: '#FFD93B', WebkitTextStroke: '24px #000', letterSpacing: -4, whiteSpace: 'pre'}}>{b}</div>
  </>
);
const Frame: React.FC<{children: React.ReactNode; text: React.ReactNode}> = ({children, text}) => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}<Mark /></svg>
      {text}
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
const t = 0.9;

/* A — the paradox: crusader over his cross shield, Hagia Sophia burning behind (matches frame 1 of the video). */
export const SackThumbA: React.FC = () => (
  <Frame text={<Lines a={'THEY ATTACKED'} b={'CHRISTIANS'} bSize={150} />}>
    <defs><linearGradient id="sa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A0405" /><stop offset="0.38" stopColor="#3A0E0A" /><stop offset="0.56" stopColor="#C8461A" /><stop offset="0.66" stopColor="#FFB050" /></linearGradient>
      <filter id="sadk"><feColorMatrix type="matrix" values="0.32 0 0 0 0.02  0 0.22 0 0 0  0 0 0.2 0 0  0 0 0 1 0" /></filter></defs>
    <rect width={1080} height={1920} fill="url(#sa)" />
    {[120, 380, 760, 960].map((x, k) => <SmokeColumn key={k} x={x} y={1150} t={4 + k * 2.1} s={0.9} o={0.7} seed={k + 30} lean={-0.4} h={1100} col="#1A1012" />)}
    <g filter="url(#sadk)"><HagiaSophiaExt cx={540} by={1290} s={1.1} t={t} burn={1} /></g>
    {Array.from({length: 18}, (_, i) => <Flame key={i} x={130 + ((i * 397) % 820)} y={1290 + ((i * 53) % 60)} s={1.5 + ((i * 7) % 10) * 0.28} t={t + i * 0.37} seed={i} glow={0.12} />)}
    <Embers t={6} n={70} seed="tha" y0={1900} y1={700} />
    <Glow x={540} y={1450} r={420} col="#FF8A3A" o={0.55} />
    <Person look={KNIGHT(0)} x={540} y={2420} scale={1.55} t={t} seed={201} hideBelow expression="stern" hands={{l: [-60, -330], r: [60, -330]}} lookX={0} lookY={0} />
    <KiteShieldPro x={560} y={1930} s={2.85} r={-5} fire={1} />
    <Vignette cy={0.6} k={0.55} />
  </Frame>
);

/* B — the debt: the blind Doge of Venice, candlelit, gold coins stacked before him. */
export const SackThumbB: React.FC = () => (
  <Frame text={<Lines a={'PAY ME IN'} b={'PLUNDER'} bSize={196} aSize={120} />}>
    <defs><linearGradient id="sb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0E1424" /><stop offset="0.6" stopColor="#24160E" /><stop offset="1" stopColor="#3E2410" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#sb)" />
    <path d="M 760 900 L 760 640 Q 860 560 960 640 L 960 900 Z" fill="#1C2A48" stroke="#5A4630" strokeWidth={10} />
    <circle cx={900} cy={690} r={22} fill="#E8E2C8" opacity={0.85} />
    <Glow x={300} y={1420} r={700} col="#FFB050" o={0.7} />
    <Person look={DANDOLO} x={560} y={2330} scale={1.75} t={t} seed={41} hideBelow expression="smug" hands={{l: [-92, -240], r: [92, -240]}} lookX={0} lookY={0} />
    <rect x={-20} y={1640} width={1120} height={300} fill="#3A2416" />
    <TexRect x={-20} y={1640} w={1120} h={300} name="wood" s={0.5} blend="multiply" o={0.7} />
    <rect x={-20} y={1630} width={1120} height={22} fill="#6A4428" stroke={INK} strokeWidth={6} />
    {[[200, 9], [330, 14], [760, 11], [880, 16], [600, 6]].map(([x, n], i) => <CoinStack key={i} x={x} y={1640} n={n} s={1.5} silver={i === 4} />)}
    <g transform="translate(150 1640)"><rect x={-14} y={-140} width={28} height={140} fill="#EADBB4" stroke={INK} strokeWidth={4} /><Flame x={0} y={-140} s={1.3} t={t} glow={1} /></g>
    <Vignette cx={0.35} cy={0.7} k={0.65} />
  </Frame>
);

/* C — 800 years: Patriarch Bartholomew, solemn, candlelit before gold, the years in huge numbers. */
const BART: Look = {...BARTHOLOMEW, face: {...(BARTHOLOMEW.face ?? {}), smile: 0.15}};
export const SackThumbC: React.FC = () => (
  <Frame text={<Lines a={'FORGIVEN\nAFTER'} b={'800 YEARS'} bSize={168} aSize={116} />}>
    <rect width={1080} height={1920} fill="#1A120A" />
    <TexRect x={0} y={600} w={1080} h={1320} name="gold" s={0.6} o={0.35} />
    {[180, 900].map((x, i) => <path key={i} d={`M ${x - 110} 1920 L ${x - 110} 980 Q ${x} 860 ${x + 110} 980 L ${x + 110} 1920 Z`} fill="#000" opacity={0.35} />)}
    <Glow x={780} y={1500} r={620} col="#FFC060" o={0.7} />
    <Person look={BART} x={520} y={2380} scale={1.75} t={t} seed={121} hideBelow expression="solemn" pose="idle" viseme="X" lookX={0} lookY={0} />
    {[760, 830, 900, 970].map((x, i) => <g key={i} transform={`translate(${x} ${1820 - (i % 2) * 40})`}><rect x={-10} y={-150} width={20} height={150} fill="#F2E6C4" stroke={INK} strokeWidth={4} /><Flame x={0} y={-150} s={1.0} t={t + i} glow={0.8} /></g>)}
    <Vignette cx={0.5} cy={0.66} k={0.7} />
  </Frame>
);

/* D — the altar: a crusader's axe raised over the golden altar of Hagia Sophia. */
export const SackThumbD: React.FC = () => (
  <Frame text={<Lines a={'IN HAGIA SOPHIA'} b={'FOR LOOT'} bSize={178} aSize={96} />}>
    <rect width={1080} height={1920} fill="#2A1C12" />
    <rect x={0} y={760} width={1080} height={1000} fill="#C8C2B6" />
    {Array.from({length: 6}, (_, k) => <TexRect key={k} x={k * 190 - 20} y={900} w={180} h={900} name="marble_grey" s={0.5} rot={k % 2 ? 180 : 0} ox={k * 190 - 20} oy={900} />)}
    <rect x={0} y={760} width={1080} height={140} fill="#C9A23A" /><TexRect x={0} y={760} w={1080} h={140} name="gold" s={0.5} />
    <rect x={0} y={1780} width={1080} height={140} fill="#BEB8AC" /><TexRect x={0} y={1780} w={1080} h={140} name="marble_grey" s={0.6} sy={0.4} />
    <Glow x={600} y={1350} r={720} col="#FF9A40" o={0.55} />
    <Person look={KNIGHT(3)} x={760} y={1800} scale={1.05} t={t} seed={96} expression="determined" hands={{l: [60, -470], r: [110, -560]}} handShape={{l: 'grip', r: 'grip'}}
      hold={{l: <AxeHeld ux={50} uy={-90} blade={-1} kind="axe" />}} lookX={-0.25} lookY={0.1} />
    <AltarV3 t={t} crack={1} brk={0} x={400} top={1470} floor={1790} />
    <Vignette cy={0.68} k={0.6} />
  </Frame>
);
