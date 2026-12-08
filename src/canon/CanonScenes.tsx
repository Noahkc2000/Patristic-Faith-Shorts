import React from 'react';
import {random} from 'remotion';
import {Cam, CamKey} from '../components/Cam';
import {Person, Look} from '../characters/Person';
import {ATHANASIUS, BISHOP_HIST, EMPEROR, LAYMAN_4C, PETER, WOMAN_4C} from '../characters/cast';
import {Flame, OilLamp} from '../moral/MoralProps';
import {Glow, Shade} from '../god2/God2Scenes';
import {TexPath, TexRect} from '../components/Tex';
import {QuillHeld} from '../sack/SackScenes';
import {uidOf} from '../props/Nature';
import {CityDot, HangingLamp, INK, Label, MP, MedMap, PLACES, ReaderScroll, ScrollHeld, ScrollOpen, ScrollRolled, Stamp, cl, eio, eo, lin, p01, pop} from './CanonProps';
import {ShotProps, Times} from './canonTimes';
import {NicaeaExt} from './NicaeaScene';

/* "Who actually chose the books of the Bible?" — 50 s. Hook H6 (myth vs truth) · S4 myth-bust + time travel · E3 quiet revelation
   as a HIDDEN ENDING (cut while the camera still moves, loop into frame 1).
   Colour script: imperial purple + gold (the myth) → cool stone (Nicaea) → dawn gold (the house church, Justin) →
   night lamplight (Athanasius) → warm dawn map (the payoff). Every change is keyed to a word time. */

/* ---------------- the cast (every man has his own face) ---------------- */
/** Constantine as on his coins and the Rome colossus: clean-shaven, strong long face, aquiline nose, short fringe, the pearl
    diadem with pendilia, the purple chlamys with gold borders, tablion and jewelled fibula (owner 2026-12-05: more detail). */
export const CONSTANTINE: Look = {...EMPEROR, beard: 'none', imperial: true, chlamys: '#5E2A76', hair: '#4A3020',
  face: {eyeShape: 'round', eyeGap: 48, nose: 'hook', brow: 0.95, smile: 0.35, long: 1.05}};
const BISHOPS: Look[] = [
  {...BISHOP_HIST, beardColor: '#D8D2C6', hair: '#D8D2C6', face: {eyeShape: 'deep', nose: 'long', stache: 'full', lines: true}},
  {...BISHOP_HIST, phelonion: '#C9B48A', beard: 'pointed', beardColor: '#4A3A2C', hair: '#4A3A2C', hairStyle: 'short', face: {eyeShape: 'almond', nose: 'hook', stache: 'thin'}},
  {...BISHOP_HIST, phelonion: '#2F4A6A', beard: 'long', beardColor: '#9A9288', face: {eyeShape: 'round', nose: 'button', stache: 'droop', lines: true}},
  {...BISHOP_HIST, phelonion: '#6A4A2A', beard: 'short', beardColor: '#2A2420', hair: '#2A2420', hairStyle: 'short', skin: '#B98A5E', skinShade: '#9A6E48', face: {eyeShape: 'round', nose: 'long', stache: 'full'}},
  {...BISHOP_HIST, phelonion: '#7A1F1F', beard: 'forked', beardColor: '#BDB5AA', face: {eyeShape: 'deep', nose: 'dot', stache: 'droop', hollow: true}},
  {...BISHOP_HIST, phelonion: '#E8DCC0', beard: 'medium', beardColor: '#6A5A4A', hair: '#6A5A4A', face: {eyeShape: 'almond', nose: 'button', stache: 'thin', lines: true}},
];
/** Justin (2nd-c. Christian teacher in Rome): the philosopher's pallium over a tunic, dark full beard, short hair. */
export const JUSTIN: Look = {skin: '#D9A577', skinShade: '#BC8758', robe: '#E6DCC6', robeShade: '#CBBFA4', sleeves: 'normal', sleeveColor: '#E6DCC6', himation: '#7A6A52',
  beard: 'medium', beardColor: '#2E241C', hair: '#2E241C', hairStyle: 'short', face: {eyeShape: 'almond', eyeGap: 44, nose: 'long', stache: 'full', brow: 1.05}};
export const READER: Look = {...LAYMAN_4C, beard: 'short', beardColor: '#5A4030', hair: '#5A4030', face: {eyeShape: 'round', eyeGap: 42, nose: 'button', stache: 'thin'}};
const ELDER: Look = {...LAYMAN_4C, robe: '#D8CCB2', robeShade: '#BCAE90', stripes: '#1F3A5F', beard: 'long', beardColor: '#D8D2C6', hair: '#D8D2C6', hairStyle: 'baldSides', face: {eyeShape: 'deep', nose: 'hook', stache: 'droop', lines: true}};
const YOUNG: Look = {...LAYMAN_4C, robe: '#B8A27A', robeShade: '#9A8660', stripes: undefined, beard: 'none', hair: '#2A1E16', skin: '#C9935E', skinShade: '#AA7848', face: {eyeShape: 'round', eyeGap: 46, nose: 'dot'}};
const WOMAN2: Look = {...WOMAN_4C, robe: '#7A4A3A', robeShade: '#5E382C', headColor: '#D8C8A8', headShade: '#B8A884', skin: '#D49E70', skinShade: '#B5825A'};
const WOMAN3: Look = {...WOMAN_4C, robe: '#3E5A7A', robeShade: '#2C4460', headColor: '#EFE6D2', headShade: '#D2C6AA'};
export const ATHAN: Look = {...ATHANASIUS, face: {eyeShape: 'round', eyeGap: 42, nose: 'button', stache: 'full', lines: true}};
const PETER_L: Look = {...PETER, face: {eyeShape: 'deep', eyeGap: 44, nose: 'long', stache: 'full', lines: true}};

/* =============================== S1 + S2: the myth (0 – 4.64 s) =============================== */
const CX = 520, CY = 1530, CS = 1.05;          // Constantine behind the sorting table
const HAND_R = (hx: number, hy: number): [number, number] => [CX + hx * CS, CY + hy * CS];
const CHEST = {x: 830, y: 1150};                // the gold chest marked BIBLE (on the table)
const PILE = {x: 200, y: 1150};                 // the pile of unsorted scrolls
const parab = (a: [number, number], b: [number, number], k: number, h = 260): [number, number] => [lin(a[0], b[0], k), lin(a[1], b[1], k) - Math.sin(Math.PI * cl(k)) * h];

export const ThroneHall: React.FC<{t: number; chiRho?: boolean}> = ({t, chiRho = true}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#24142A" /><stop offset="1" stopColor="#4A2C3E" /></linearGradient>
        <radialGradient id={`${id}a`} cx="0.5" cy="0.35" r="0.7"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.55} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id}w)`} />
      <TexRect x={-300} y={-300} w={1680} h={2000} name="marble_grey" s={0.9} blend="multiply" o={0.35} />
      {/* the gold mosaic apse behind the emperor, a Chi-Rho in it (Constantine's sign) */}
      <TexPath d="M 210 1300 L 210 560 Q 540 220 870 560 L 870 1300 Z" name="gold" s={0.45} />
      <path d="M 210 1300 L 210 560 Q 540 220 870 560 L 870 1300 Z" fill={`url(#${id}a)`} />
      <path d="M 210 760 L 210 560 Q 540 220 870 560 L 870 760 Z" fill="#1A0E14" opacity={0.45} />
      <path d="M 210 1300 L 210 560 Q 540 220 870 560 L 870 1300" fill="none" stroke="#6A4A1A" strokeWidth={14} />
      {chiRho && <g transform="translate(540 470)" opacity={0.85}>
        <path d="M 0 -70 L 0 90 M -55 -30 L 55 50 M 55 -30 L -55 50" stroke="#7A1F1F" strokeWidth={16} strokeLinecap="round" />
        <path d="M 0 -70 Q 46 -70 46 -38 Q 46 -8 0 -8" fill="none" stroke="#7A1F1F" strokeWidth={14} />
      </g>}
      {/* porphyry columns, gilded capitals */}
      {[70, 1010].map((x) => (
        <g key={x}>
          <TexRect x={x - 50} y={300} w={100} h={1300} name="porphyry" s={0.6} />
          <rect x={x - 50} y={300} width={100} height={1300} fill="none" stroke={INK} strokeWidth={6} />
          <rect x={x - 66} y={270} width={132} height={44} fill="#C9A24A" stroke={INK} strokeWidth={5} />
          <rect x={x - 50} y={300} width={22} height={1300} fill="#fff" opacity={0.08} />
        </g>
      ))}
      {/* red curtains tied back */}
      {[-1, 1].map((sd) => <path key={sd} d={sd < 0 ? 'M 130 220 Q 220 600 160 1300 L 120 1300 L 120 220 Z' : 'M 950 220 Q 860 600 920 1300 L 960 1300 L 960 220 Z'} fill="#7A1F1F" stroke={INK} strokeWidth={5} />)}
      {[200, 380, 700, 880].map((x, i) => <HangingLamp key={x} x={x} y={230 + (i % 2) * 40} t={t} seed={i} s={1.1} chain={300} />)}
    </g>
  );
};
export const Table: React.FC<{y: number}> = ({y}) => (
  <g>
    <rect x={-300} y={y} width={1680} height={40} fill="#E8E0D0" stroke={INK} strokeWidth={6} />
    <TexRect x={-300} y={y} w={1680} h={40} name="marble_white" s={0.6} blend="multiply" o={0.7} />
    <rect x={-300} y={y + 40} width={1680} height={900} fill="#CFC4AE" stroke={INK} strokeWidth={6} />
    <TexRect x={-300} y={y + 40} w={1680} h={900} name="marble_white" s={1.6} blend="multiply" o={0.5} />
    <rect x={-300} y={y + 40} width={1680} height={36} fill="#000" opacity={0.25} />
    <path d={`M -300 ${y + 120} L 1380 ${y + 120}`} stroke="#B89A5A" strokeWidth={10} opacity={0.7} />
  </g>
);
export const GoldChest: React.FC<{x: number; y: number; t: number; glow?: number}> = ({x, y, t, glow = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-150} y={-120} width={300} height={130} rx={8} fill="#C9A24A" stroke={INK} strokeWidth={6} />
    <TexRect x={-150} y={-120} w={300} h={130} name="gold" s={0.35} blend="multiply" o={0.55} />
    {/* lid open, tilted back */}
    <path d="M -150 -120 L -140 -210 L 140 -210 L 150 -120 Z" fill="#A8822E" stroke={INK} strokeWidth={6} />
    <rect x={-150} y={-100} width={300} height={14} fill="#7A1F1F" />
    <text x={0} y={-22} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={56} fill="#7A1F1F" stroke="#F4E3A8" strokeWidth={4} paintOrder="stroke">BIBLE</text>
    {glow > 0 && <Glow x={0} y={-140} r={220} o={0.5 * glow} col="#FFE08A" />}
    {/* scrolls already inside, ends sticking up */}
    {[-90, -40, 20, 80].map((dx, i) => <g key={i} transform={`translate(${dx} -128) rotate(${-70 + i * 12})`}><ScrollRolled x={0} y={0} s={0.55} len={110} /></g>)}
    <ellipse cx={0} cy={14} rx={170} ry={10} fill="#000" opacity={0.25} />
    {Math.sin(t * 3) > 0.96 && <circle cx={110} cy={-80} r={5} fill="#FFF7D0" />}
  </g>
);
export const Pile: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={6} rx={200} ry={14} fill="#000" opacity={0.25} />
    {[[-100, -20, 4], [10, -18, -3], [110, -22, 6], [-50, -60, -8], [60, -62, 5], [0, -100, -2], [-120, -64, 12]].map(([dx, dy, a], i) => <ScrollRolled key={i} x={dx} y={dy} a={a} s={0.9} len={170} tie={i % 2 ? '#1F3A5F' : '#9E2B22'} />)}
  </g>
);
/** Scroll A is mid-air on frame 1 (motion + sound on frame 1); B is raised, read, and thrown into the chest on "picked". */
const S1Scene: React.FC<ShotProps> = ({t, T}) => {
  const throwB = T.picked - 0.12;
  // the scroll is held out to the side at reading distance (not against the cheek like a phone), then wound back and thrown
  const handB: [number, number] = t < 0.45 ? [lin(230, 160, p01(t, 0.05, 0.45)), lin(-470, -548, p01(t, 0.05, 0.45))]
    : t < throwB - 0.25 ? [160, -548 + Math.sin(t * 2) * 6] : t < throwB ? [lin(160, 140, p01(t, throwB - 0.25, throwB)), lin(-548, -600, p01(t, throwB - 0.25, throwB))]
    : [lin(140, 240, p01(t, throwB, throwB + 0.18)), lin(-600, -440, p01(t, throwB, throwB + 0.18))];
  const holdingB = t >= 0.45 && t < throwB;
  const aK = p01(t, -0.25, 0.38);                 // scroll A: thrown just before frame 1, lands at 0.38 s
  const bK = p01(t, throwB, throwB + 0.42);
  const a0 = HAND_R(240, -440), chestIn: [number, number] = [CHEST.x - 10, CHEST.y - 150];
  const looks = t < T.constantine ? {x: 0.4, y: -0.25} : t < throwB - 0.1 ? {x: 0, y: 0} : {x: 0.55, y: 0.1};
  const keys: CamKey[] = [
    {t: 0, x: 540, y: 1000, z: 1.06}, {t: T.constantine - 0.05, x: 540, y: 990, z: 1.1, ease: 'sine'},
    {t: T.constantine + 0.22, x: 530, y: 900, z: 1.32, ease: 'expo'}, {t: T.picked - 0.05, x: 540, y: 905, z: 1.34, ease: 'sine'},
    {t: T.books1 + 0.1, x: 690, y: 1000, z: 1.22, ease: 'cubic'}, {t: T.didnt, x: 680, y: 990, z: 1.18, ease: 'sine'},
  ];
  return (
    <Cam t={t} keys={keys} shake={[[0.38, 3, 0.15], [throwB + 0.42, 4, 0.18]]}>
      <ThroneHall t={t} />
      <Person look={CONSTANTINE} x={CX} y={CY} scale={CS} t={t} seed={190} hideBelow turn={0.12} lookX={looks.x} lookY={looks.y}
        expressions={[[-1, 'neutral'], [T.constantine, 'stern'], [throwB + 0.2, 'neutral']]}
        hands={{l: [-170, -360], r: handB}} handShape={{l: 'open', r: holdingB ? 'grip' : 'open'}} hold={holdingB ? {r: <ScrollHeld a={-84} s={1.5} />} : undefined} />
      <Table y={1170} />
      <Pile x={PILE.x} y={PILE.y} />
      <GoldChest x={CHEST.x} y={CHEST.y} t={t} glow={p01(t, T.books1, T.books1 + 0.3)} />
      {/* scroll A in flight on frame 1, scroll B thrown on "picked" */}
      {aK < 1 && (() => { const [x, y] = parab(a0, chestIn, aK, 160); return <ScrollRolled x={x} y={y} a={-40 + aK * 300} s={0.85} len={130} />; })()}
      {bK > 0 && bK < 1 && (() => { const [x, y] = parab(HAND_R(240, -440), chestIn, bK, 220); return <ScrollRolled x={x} y={y} a={-60 + bK * 320} s={0.85} len={130} tie="#1F3A5F" />; })()}
      <Shade lights={[{x: 540, y: 900, r: 800}, {x: CHEST.x, y: 1050, r: 400}]} dark={0.38} />
    </Cam>
  );
};
/** Hook text (screen space): readable on mute from frame 1 and through the punch-in. */
export const HookText: React.FC = () => (
  <g>
    <text x={540} y={1340} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={76} fill="#FFFFFF" stroke={INK} strokeWidth={15} paintOrder="stroke">CONSTANTINE CHOSE</text>
    <text x={540} y={1462} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={108} fill="#FFD93B" stroke={INK} strokeWidth={18} paintOrder="stroke">THE BIBLE?</text>
  </g>
);
export const S1: React.FC<ShotProps> = ({t, T}) => <g><S1Scene t={t} T={T} /><HookText /></g>;
/** "He didn't." — the image stops (darkened), the red ✕ MYTH stamp slams onto the claim. */
export const S2: React.FC<ShotProps> = ({t, T}) => {
  const frozen = T.didnt - 0.04;
  const sh = t >= T.didnt2 ? 1 : 0;
  return (
    <g>
      <Cam t={t} keys={[{t: T.didnt, x: 540, y: 1000, z: 1.0}, {t: T.didnt2 - 0.02, z: 1.0}, {t: T.didnt2 + 0.18, x: 540, y: 980, z: 1.1, ease: 'expo'}, {t: T.story, z: 1.14, ease: 'sine'}]}
        shake={[[T.didnt2 + 0.03, 14 * sh, 0.3]]}>
        <S1Scene t={frozen} T={T} />
        <rect x={-300} y={-300} width={1680} height={2520} fill="#000" opacity={0.42 * p01(t, T.didnt, T.didnt + 0.1)} />
      </Cam>
      <HookText />
      <Stamp x={540} y={1290} t={t} at={T.didnt2 + 0.02} word="MYTH" s={0.98} rot={-10} />
    </g>
  );
};

/* =============================== S3 – S5: Nicaea, the story vs the record =============================== */
/** The hall of the council: apse windows over the lake, columns, bishops on benches both sides, the Gospel enthroned. */
const CouncilHall: React.FC<{t: number; vote?: number; raise?: number; cool?: boolean}> = ({t, vote = 0, raise = 0, cool}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill={cool ? '#2E2A30' : '#3A2A1C'} />
    <path d="M -300 1300 L -300 600 Q 540 120 1380 600 L 1380 1300 Z" fill={cool ? '#56505A' : '#6A5038'} />
    <TexPath d="M -300 1300 L -300 600 Q 540 120 1380 600 L 1380 1300 Z" name="stone_ashlar" s={0.7} blend="multiply" o={0.5} />
    {[200, 540, 880].map((x) => <g key={x}><path d={`M ${x - 60} 820 L ${x - 60} 640 Q ${x} 560 ${x + 60} 640 L ${x + 60} 820 Z`} fill="#9FC6DA" stroke={INK} strokeWidth={6} /><line x1={x} y1={580} x2={x} y2={820} stroke={INK} strokeWidth={4} /></g>)}
    {[40, 370, 710, 1040].map((x) => <g key={x}><TexRect x={x - 30} y={560} w={60} h={760} name="marble_warm" s={0.5} /><rect x={x - 30} y={560} width={60} height={760} fill="none" stroke={INK} strokeWidth={5} /></g>)}
    {Array.from({length: 5}).map((_, i) => <HangingLamp key={i} x={140 + i * 200} y={520} t={t} seed={i} />)}
    <rect x={-300} y={1300} width={1680} height={900} fill={cool ? '#6A6260' : '#8A7458'} />
    <TexRect x={-300} y={1300} w={1680} h={900} name="flagstone" s={0.7} blend="multiply" o={0.6} />
    {/* the Gospel book enthroned in the centre */}
    <g transform="translate(540 1430)">
      <rect x={-90} y={-60} width={180} height={140} fill="#C9A24A" stroke={INK} strokeWidth={6} />
      <rect x={-110} y={-200} width={220} height={150} rx={10} fill="#C9A24A" stroke={INK} strokeWidth={6} />
      <rect x={-54} y={-128} width={108} height={70} fill="#7A1F1F" stroke={INK} strokeWidth={5} />
      <path d="M 0 -122 L 0 -64 M -20 -100 L 20 -100" stroke="#E0BE4A" strokeWidth={6} />
    </g>
    {/* the bishops on two tiers (owner 2026-12-05: arms bent the wrong way, the back row floating and overlapping the front):
        the BACK row is drawn first and stands on a raised stone step whose front face hides them from the waist down; then the
        front row stands behind a low marble rail. Raised hands rise from the natural rest pose along an arc to a REACHABLE
        point above the shoulder (elbow out and down); the other arm hangs relaxed. */}
    {(() => {
      const bishop = (row: number, k: number, sd: number) => {
        const i = row * 6 + k * 2 + (sd > 0 ? 1 : 0);
        const x = 540 + sd * (190 + k * 120 + row * 40), y = row === 0 ? 1460 : 1376, s = row === 0 ? 0.42 : 0.34;
        const voter = i % 3 !== 1;
        const up = vote > 0 && voter ? eio(cl(vote * 1.6 - (i % 5) * 0.12)) : 0;   // staggered show of hands
        const raiseSide = -sd;                                                      // the arm nearer the centre aisle goes up
        const handUp: [number, number] = [raiseSide * (lin(92, 140, up) + Math.sin(Math.PI * up) * 45), lin(-225, -568, up)];
        const rest: [number, number] = [-raiseSide * 92, -225];
        const hands = up > 0 ? (raiseSide < 0 ? {l: handUp, r: rest} : {l: rest, r: handUp}) : undefined;
        return <Person key={`${row}${k}${sd}`} look={BISHOPS[i % 6]} x={x} y={y} scale={s} t={t + i} seed={180 + i} hideBelow turn={-sd * 0.5} lookX={-sd * 0.4} lookY={up > 0 ? -0.1 : 0.1}
          expression={i % 3 === 0 ? 'serene' : 'neutral'} hands={hands} handShape={up > 0 ? {l: 'open', r: 'open'} : undefined} />;
      };
      const stepD = (sd: number) => sd < 0 ? 'M -300 1318 L 392 1318 L 392 1420 L -300 1420 Z' : 'M 688 1318 L 1380 1318 L 1380 1420 L 688 1420 Z';
      const railD = (sd: number) => sd < 0 ? 'M -300 1404 L 425 1404 L 425 1500 L -300 1500 Z' : 'M 655 1404 L 1380 1404 L 1380 1500 L 655 1500 Z';
      return (
        <g>
          {[0, 1, 2].map((k) => [-1, 1].map((sd) => bishop(1, k, sd)))}
          {[-1, 1].map((sd) => (
            <g key={`st${sd}`}>
              <path d={stepD(sd)} fill={cool ? '#77706C' : '#8A7458'} stroke={INK} strokeWidth={5} />
              <TexPath d={stepD(sd)} name="stone_ashlar" s={0.35} blend="multiply" o={0.6} />
              <path d={sd < 0 ? 'M -300 1318 L 392 1318' : 'M 688 1318 L 1380 1318'} stroke="#B8B0A8" strokeWidth={6} opacity={0.6} />
              <path d={sd < 0 ? 'M -300 1330 L 392 1330 L 392 1346 L -300 1346 Z' : 'M 688 1330 L 1380 1330 L 1380 1346 L 688 1346 Z'} fill="#000" opacity={0.22} />
            </g>
          ))}
          {[0, 1, 2].map((k) => [-1, 1].map((sd) => bishop(0, k, sd)))}
          {[-1, 1].map((sd) => (
            <g key={`rl${sd}`}>
              <path d={railD(sd)} fill="#D8D0C2" stroke={INK} strokeWidth={5} />
              <TexPath d={railD(sd)} name="marble_white" s={0.3} blend="multiply" o={0.7} />
              <path d={sd < 0 ? 'M -300 1404 L 425 1404' : 'M 655 1404 L 1380 1404'} stroke="#F4EEE4" strokeWidth={6} />
              {Array.from({length: 6}).map((_, q) => { const x = sd < 0 ? -230 + q * 110 : 695 + q * 110; return <rect key={q} x={x} y={1424} width={70} height={60} rx={6} fill="none" stroke="#9A9286" strokeWidth={4} />; })}
              <path d={sd < 0 ? 'M -300 1500 L 425 1500' : 'M 655 1500 L 1380 1500'} stroke="#000" strokeWidth={10} opacity={0.25} />
            </g>
          ))}
        </g>
      );
    })()}
    <rect x={850} y={1560} width={140} height={60} fill="#C9A24A" stroke={INK} strokeWidth={5} />
    <Person look={CONSTANTINE} x={920} y={1700} scale={0.5} t={t} seed={191} turn={-0.5} lookX={-0.5} expression="neutral" />
    <Person look={BISHOPS[0]} x={330} y={1820} scale={0.62} t={t} seed={192} turn={0.35} lookX={0.4} lookY={-0.2} expression="serene"
      hands={raise > 0 ? {l: [-92, -225], r: [lin(92, 160, eio(raise)) + Math.sin(Math.PI * raise) * 40, lin(-225, -565, eio(raise))]} : undefined}
      hold={raise > 0 ? {r: <ScrollHeld a={-70} s={2.2} />} : undefined} />
    <Shade lights={[{x: 540, y: 700, r: 900}]} dark={0.28} />
  </g>
);
/** "The story says bishops voted on them" — the legend, acted out: a show of hands over a scroll. */
export const S3: React.FC<ShotProps> = ({t, T}) => (
  <g>
    <Cam t={t} keys={[{t: T.story, x: 540, y: 1180, z: 1.05}, {t: T.voted - 0.05, x: 540, y: 1170, z: 1.1, ease: 'sine'}, {t: T.voted + 0.22, x: 560, y: 1230, z: 1.2, ease: 'expo'}, {t: T.nicaea1, z: 1.22, ease: 'sine'}]}>
      <CouncilHall t={t} cool vote={p01(t, T.voted - 0.1, T.voted + 0.55)} raise={p01(t, T.story, T.story + 0.4)} />
    </Cam>
    <Label x={540} y={800} text="A VOTE ON THE BOOKS?" t={t} at={T.bishops} size={66} col="#FFFFFF" />
  </g>
);
/** Nicaea, AD 325 — the lake, the walls, the hall. The place stamp replaces the caption (no name shown twice). */
export const S4: React.FC<ShotProps> = ({t, T}) => (
  <g>
    <Cam t={t} keys={[{t: T.nicaea1, x: 540, y: 1200, z: 1.05}, {t: T.but, x: 540, y: 1260, z: 1.16, ease: 'sine'}]}>
      <NicaeaExt t={t} />
    </Cam>
    <Label x={540} y={520} text="NICAEA" t={t} at={T.nicaea1 + 0.17} size={120} col="#F2D27A" spacing={8} />
    <Label x={540} y={640} text="AD 325" t={t} at={T.n325} size={92} col="#FFFFFF" spacing={6} />
  </g>
);
/** "But Nicaea wrote a creed" — the real council: the presiding bishop raises the written creed (low, closer angle). */
export const S5: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.but, x: 470, y: 1300, z: 1.3}, {t: T.creed - 0.1, x: 460, y: 1320, z: 1.36, ease: 'sine'}, {t: T.creed + 0.2, x: 420, y: 1330, z: 1.55, ease: 'expo'}, {t: T.and20, z: 1.57, ease: 'sine'}]}>
    <CouncilHall t={t} raise={p01(t, T.creed - 0.3, T.creed + 0.25)} />
  </Cam>
);

/* =============================== S6: a creed and 20 rules — not one word about the books =============================== */
const CANONS = ['EUNUCHS', 'NEW CONVERTS', 'WHO LIVES WITH CLERGY', 'ORDAINING BISHOPS', 'EXCOMMUNICATION', 'ALEXANDRIA', 'JERUSALEM', 'NOVATIANS',
  'UNWORTHY ORDINATIONS', 'THE LAPSED', 'PENANCE', 'SOLDIERS', 'THE DYING', 'CATECHUMENS', 'CLERGY MOVING', 'CLERGY LEAVING', 'NO USURY', 'DEACONS',
  'PAULIANISTS', 'NO KNEELING ON SUNDAYS'];
const CanonRow = (i: number) => ({x: 300, y: 700 + i * 52});
export const S6: React.FC<ShotProps> = ({t, T}) => {
  const shown = Math.floor(cl((t - T.n20 + 0.05) / 0.5) * 20);
  const mag = p01(t, T.notOne - 0.1, T.books2 + 0.1);          // the magnifier sweeps the whole list
  const my = lin(700, 700 + 19 * 52, eio(mag));
  const zero = t >= T.word;
  return (
    <g>
      <Cam t={t} keys={[{t: T.and20, x: 540, y: 1180, z: 1.04}, {t: T.notOne, x: 560, y: 1200, z: 1.1, ease: 'sine'}, {t: T.books2 - 0.04, x: 560, y: 1210, z: 1.14, ease: 'sine'}, {t: T.books2 + 0.18, x: 640, y: 1300, z: 1.28, ease: 'expo'}, {t: T.so, z: 1.3, ease: 'sine'}]}
        shake={[[T.word + 0.03, 8, 0.25]]}>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2A1C12" />
        <TexRect x={-300} y={-300} w={1680} h={2520} name="wood" s={0.9} blend="multiply" o={0.8} />
        {/* the creed (left) and the canons (a long sheet) on the desk */}
        <ScrollOpen x={150} y={1060} w={180} h={600} a={-4} lines={16} title="CREED" titleSize={30} />
        <g transform="rotate(1.5 600 1200)">
          <rect x={250} y={600} width={760} height={1180} fill="#F2E6C8" stroke={INK} strokeWidth={6} />
          <TexRect x={250} y={600} w={760} h={1180} name="parchment" s={0.8} blend="multiply" o={0.55} />
          <text x={630} y={668} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={46} fill="#7A1F1F">THE 20 CANONS</text>
          {CANONS.map((c, i) => i < shown && (
            <g key={i}>
              <text x={CanonRow(i).x - 10} y={CanonRow(i).y + 30} textAnchor="end" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={34} fill="#7A1F1F">{i + 1}</text>
              <text x={CanonRow(i).x + 10} y={CanonRow(i).y + 30} fontFamily="'Cinzel', serif" fontWeight={700} fontSize={34} fill="#2A1A10">{c}</text>
            </g>
          ))}
        </g>
        {/* the magnifying glass searching every line */}
        {mag > 0 && (
          <g transform={`translate(${720 + Math.sin(mag * 18) * 90} ${my + 20})`}>
            <line x1={70} y1={70} x2={170} y2={170} stroke="#5A3A22" strokeWidth={30} strokeLinecap="round" />
            <circle cx={0} cy={0} r={100} fill="#DDEFF5" opacity={0.25} stroke="#B89A5A" strokeWidth={18} />
            <circle cx={0} cy={0} r={100} fill="none" stroke={INK} strokeWidth={5} />
            <path d="M -60 -40 Q -40 -70 -10 -76" stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
          </g>
        )}
        <OilLamp x={940} y={560} s={0.8} t={t} />
        <Shade lights={[{x: 900, y: 500, r: 1100}]} dark={0.3} />
      </Cam>
      {/* the verdict of the search (hue-neutral dimming behind it, no box) */}
      <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={0.5 * p01(t, T.word - 0.05, T.word + 0.1)} />
      <Label x={540} y={1300} text="BOOKS OF THE BIBLE:" t={t} at={T.notOne} size={60} col="#FFFFFF" />
      {zero && <Stamp x={540} y={1440} t={t} at={T.word} word="0 MENTIONS" s={0.62} rot={-4} cross={false} />}
    </g>
  );
};

/* =============================== S7: so who chose them? — back to AD 155, Rome =============================== */
/** The year counter (screen space, in the caption zone while the caption is hidden) */
const YearRoll: React.FC<{t: number; t0: number; t1: number; from: number; to: number; sub?: string; subAt?: number}> = ({t, t0, t1, from, to, sub, subAt = t1}) => {
  const n = Math.round(lin(from, to, eio(p01(t, t0, t1))));
  return (
    <g>
      <Label x={540} y={560} text={`AD ${n}`} t={t} at={t0} size={190} col="#FFD93B" font="mont" />
      {sub && <Label x={540} y={680} text={sub} t={t} at={subAt} size={50} col="#FFFFFF" font="mont" />}
    </g>
  );
};
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const [rx, ry] = MP(...PLACES.Rome);
  return (
    <g>
      <Cam t={t} keys={[{t: T.so, x: 560, y: 1050, z: 1.0}, {t: T.around, x: 520, y: 1020, z: 1.15, ease: 'sine'}, {t: T.n155 + 0.3, x: rx + 60, y: ry + 40, z: 1.9, ease: 'cubic'}, {t: T.christian, x: rx + 50, y: ry + 30, z: 1.95, ease: 'sine'}]}>
        <MedMap t={t} dim={0.2}>
          <CityDot name="Nicaea" t={t} lit={1 - p01(t, T.so, T.around)} />
          <CityDot name="Rome" t={t} lit={p01(t, T.n155 - 0.3, T.n155)} />
        </MedMap>
      </Cam>
      {t < T.around && <Label x={540} y={1230} text="?" t={t} at={T.so + 0.05} size={340} col="#FFD93B" font="mont" rot={Math.sin(t * 3) * 4} />}
      <YearRoll t={t} t0={T.around - 0.05} t1={T.n155} from={325} to={155} sub="170 YEARS BEFORE NICAEA" subAt={T.n155 + 0.15} />
    </g>
  );
};

/* =============================== S8: Justin in Rome writes down Sunday worship =============================== */
const RomeRoom: React.FC<{t: number; dawn?: number}> = ({t, dawn = 0}) => {
  const id = uidOf();
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#7A5A44" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="plaster" s={0.8} blend="multiply" o={0.75} />
      <rect x={-300} y={1250} width={1680} height={40} fill="#9E2B22" opacity={0.6} />
      {/* window over the roofs of Rome */}
      <defs>
        <clipPath id={`${id}c`}><rect x={640} y={560} width={300} height={360} /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dawn ? '#6A7AB0' : '#8AB8E0'} /><stop offset="1" stopColor={dawn ? '#F4B27A' : '#EAF2F2'} /></linearGradient>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={640} y={560} width={300} height={360} fill={`url(#${id}s)`} />
        {[[650, 820, 90, 100], [740, 790, 80, 130], [820, 830, 120, 90], [700, 860, 160, 60]].map(([x, y, w, h], i) => <g key={i}><rect x={x} y={y} width={w} height={h} fill={['#C98A5A', '#D9A070', '#B87A4A', '#C99A6A'][i]} stroke={INK} strokeWidth={3} /><path d={`M ${x - 6} ${y} L ${x + w / 2} ${y - 22} L ${x + w + 6} ${y} Z`} fill="#9E4A2A" stroke={INK} strokeWidth={3} /></g>)}
        <circle cx={890} cy={640} r={34} fill="#FFF0C8" opacity={0.9} />
      </g>
      <rect x={640} y={560} width={300} height={360} fill="none" stroke="#4A3220" strokeWidth={22} />
      <line x1={790} y1={560} x2={790} y2={920} stroke="#4A3220" strokeWidth={10} />
      {/* shelf with scrolls in cubbies (a Roman scrinium) */}
      <rect x={60} y={560} width={300} height={260} fill="#3E2A18" stroke={INK} strokeWidth={6} />
      {Array.from({length: 9}).map((_, i) => <g key={i}><circle cx={100 + (i % 3) * 110} cy={610 + Math.floor(i / 3) * 80} r={30} fill="#E8D8B0" stroke={INK} strokeWidth={4} /><circle cx={100 + (i % 3) * 110} cy={610 + Math.floor(i / 3) * 80} r={10} fill="#8A6A44" /></g>)}
    </g>
  );
};

/* A writing desk seen from the front and a little above: a deep top surface the forearms REST on (owner 2026-12-05: arms
   must never dip through the table). Draw order: room → <Person layer="body"> → <DeskTop> → paper/props → <Person layer="arms">. */
const DESK_BACK = 1428;
const DESK_FRONT = 1548;
export const DeskTop: React.FC = () => (
  <g>
    <path d={`M -120 ${DESK_BACK} L 1200 ${DESK_BACK} L 1220 ${DESK_FRONT} L -140 ${DESK_FRONT} Z`} fill="#6A4A2A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <TexPath d={`M -120 ${DESK_BACK} L 1200 ${DESK_BACK} L 1220 ${DESK_FRONT} L -140 ${DESK_FRONT} Z`} name="wood" s={0.5} blend="multiply" o={0.6} />
    <rect x={-120} y={DESK_BACK + 3} width={1320} height={10} fill="#1B1208" opacity={0.25} />
    <line x1={-140} x2={1220} y1={DESK_FRONT - 4} y2={DESK_FRONT - 4} stroke="#B08458" strokeWidth={4} opacity={0.5} />
    <rect x={-140} y={DESK_FRONT} width={1360} height={500} fill="#3E2A18" stroke={INK} strokeWidth={6} />
    <TexRect x={-140} y={DESK_FRONT} w={1360} h={500} name="wood" s={0.6} blend="multiply" o={0.7} />
  </g>
);
/** A sheet lying on the desk, under the writer's hands; `prog` = how much of the last line is written. */
export const DeskPaper: React.FC<{cx: number; prog?: number}> = ({cx, prog = 1}) => (
  <g>
    <path d={`M ${cx - 175} ${DESK_FRONT - 22} L ${cx + 195} ${DESK_FRONT - 22} L ${cx + 180} ${DESK_BACK + 22} L ${cx - 165} ${DESK_BACK + 22} Z`} fill="#1B1208" opacity={0.18} transform="translate(6 5)" />
    <path d={`M ${cx - 175} ${DESK_FRONT - 22} L ${cx + 195} ${DESK_FRONT - 22} L ${cx + 180} ${DESK_BACK + 22} L ${cx - 165} ${DESK_BACK + 22} Z`} fill="#F2E6C8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((k) => {
      const y = DESK_BACK + 36 + k * 13;
      const w = 300 + k * 4;
      return <line key={k} x1={cx - 140 - k * 2} x2={cx - 140 - k * 2 + w * (k < 4 ? 1 : prog)} y1={y} y2={y} stroke="#6A5034" strokeWidth={3} />;
    })}
  </g>
);
/** Hand targets (rig units) for writing at the desk: forearms lie on the desk, elbows out and down, hands on the sheet. */
export const deskHands = (wr: number): {l: [number, number]; r: [number, number]} => ({l: [-75, -290], r: [70 + wr, -288]});

export const S8: React.FC<ShotProps> = ({t, T}) => {
  const writing = t < T.justin + 0.15 || t > T.described ? Math.sin(t * 19) * 7 : 0;
  const up = p01(t, T.justin - 0.1, T.justin + 0.25) * (1 - p01(t, T.described - 0.1, T.described + 0.2));
  const justin = (layer: 'body' | 'arms') => (
    <Person look={JUSTIN} x={500} y={1780} scale={1.0} t={t} seed={155} hideBelow turn={0.15} lookX={0.1 + 0.2 * up} lookY={0.75 * (1 - up)} pitch={0.4 * (1 - up)} layer={layer}
      expressions={[[-1, 'neutral'], [T.justin, 'serene']]} hands={deskHands(writing)} handShape={{l: 'open', r: 'pinch'}} hold={{r: <QuillHeld split={0} />}} />
  );
  return (
    <g>
      <Cam t={t} keys={[{t: T.christian, x: 560, y: 1170, z: 1.3}, {t: T.justin - 0.05, x: 560, y: 1160, z: 1.33, ease: 'sine'}, {t: T.justin + 0.2, x: 540, y: 1150, z: 1.45, ease: 'expo'}, {t: T.sunday, x: 560, y: 1140, z: 1.48, ease: 'sine'}]}>
        <RomeRoom t={t} />
        {justin('body')}
        <DeskTop />
        <DeskPaper cx={510} prog={p01(t, T.christian, T.sunday)} />
        <rect x={250} y={1446} width={40} height={50} rx={6} fill="#2A2630" stroke={INK} strokeWidth={4} />
        {justin('arms')}
        <Shade lights={[{x: 800, y: 740, r: 900}]} dark={0.25} />
      </Cam>
      <Label x={540} y={660} text="ROME · AD 155" t={t} at={T.justin + 0.1} size={64} col="#F2D27A" />
    </g>
  );
};

/* =============================== S9 – S11: Sunday worship — the Gospels read beside the prophets =============================== */
/** An open scroll held up to read, one hand on EACH roller (owner 2026-12-05: the reader's hands looked "attached to each
    other"). Parented to the LEFT hand (left roller at the palm); the right hand grips the right roller, `w` rig units away. */
export const OpenScrollHeld: React.FC<{w: number}> = ({w}) => (
  <g transform="translate(0 -40)">
    <path d={`M 4 -78 L ${w - 4} -78 L ${w - 4} 92 L 4 92 Z`} fill="#F2E6C8" stroke={INK} strokeWidth={5} />
    <path d={`M 4 -78 L ${w - 4} -78 L ${w - 4} -62 L 4 -62 Z`} fill="#000" opacity={0.08} />
    {Array.from({length: 7}).map((_, i) => <line key={i} x1={18} x2={w - 18 - (i % 3) * 10} y1={-54 + i * 20} y2={-54 + i * 20} stroke="#7A5E3E" strokeWidth={4} opacity={0.75} />)}
    {[0, w].map((x) => (
      <g key={x}>
        <rect x={x - 11} y={-94} width={22} height={202} rx={10} fill="#D9C69A" stroke={INK} strokeWidth={5} />
        <rect x={x - 5} y={-110} width={10} height={18} rx={4} fill="#8A6A40" stroke={INK} strokeWidth={3} />
        <rect x={x - 5} y={106} width={10} height={18} rx={4} fill="#8A6A40" stroke={INK} strokeWidth={3} />
      </g>
    ))}
  </g>
);
export const HouseChurch: React.FC<{t: number; T: Times; reading?: number; readerExpr?: string; glow?: number}> = ({t, T, reading = 1, readerExpr = 'serene', glow = 0}) => {
  const id = uidOf();
  const people: [Look, number, number, number, number][] = [   // look, x, y, scale, seed
    [ELDER, 160, 1640, 0.62, 1], [WOMAN2, 300, 1690, 0.6, 2], [YOUNG, 440, 1660, 0.58, 3], [WOMAN3, 900, 1690, 0.6, 4], [LAYMAN_4C, 1010, 1650, 0.6, 5],
  ];
  return (
    <g>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A5A8A" /><stop offset="0.7" stopColor="#F2A86A" /><stop offset="1" stopColor="#FFE0A8" /></linearGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#6A4A34" />
      <TexRect x={-300} y={-300} w={1680} h={1700} name="plaster" s={0.8} blend="multiply" o={0.75} />
      {/* dawn through the window: "on the day called Sunday" (Justin, 1 Apology 67) */}
      <rect x={400} y={560} width={280} height={340} fill={`url(#${id}s)`} />
      <circle cx={540} cy={860} r={60} fill="#FFE7B0" opacity={0.95} />
      <path d="M 400 870 Q 470 820 540 850 Q 610 820 680 870 L 680 900 L 400 900 Z" fill="#7A5A44" />
      <rect x={400} y={560} width={280} height={340} fill="none" stroke="#3A2618" strokeWidth={20} />
      <path d="M 540 900 L 200 1700 L 880 1700 Z" fill="#FFD9A0" opacity={0.12} />
      <rect x={-300} y={1400} width={1680} height={900} fill="#8A6A4A" />
      <TexRect x={-300} y={1400} w={1680} h={900} name="flagstone" s={0.7} blend="multiply" o={0.55} />
      {/* a table with bread and a cup ready (the Eucharist follows the readings, 1 Apology 67) */}
      <rect x={760} y={1300} width={220} height={24} fill="#6A4A2A" stroke={INK} strokeWidth={5} />
      <circle cx={820} cy={1290} r={22} fill="#C9935A" stroke={INK} strokeWidth={4} />
      <path d="M 900 1300 L 890 1262 L 940 1262 L 930 1300 Z" fill="#B5643A" stroke={INK} strokeWidth={4} />
      <rect x={780} y={1324} width={14} height={120} fill="#4A3220" /><rect x={946} y={1324} width={14} height={120} fill="#4A3220" />
      {[200, 880].map((x, i) => <HangingLamp key={x} x={x} y={500} t={t} seed={i + 3} chain={260} />)}
      {/* the reader stands, the people listen and look at him */}
      {glow > 0 && <Glow x={600} y={1120} r={420} o={glow} col="#FFD9A0" />}
      <Person look={READER} x={620} y={1560} scale={0.72} t={t} seed={11} turn={-0.2} lookX={-0.1} lookY={0.55 * reading} pitch={0.25 * reading} expression={readerExpr as never}
        hands={{l: [-97, -272], r: [97, -272]}} handShape={{l: 'grip', r: 'grip'}} hold={{l: <OpenScrollHeld w={194} />}} />
      {people.map(([lk, x, y, s, sd]) => <Person key={sd} look={lk} x={x} y={y} scale={s} t={t + sd} seed={30 + sd} turn={x < 620 ? 0.4 : -0.4} lookX={x < 620 ? 0.5 : -0.5} lookY={-0.1} expression={sd % 2 ? 'serene' : 'neutral'} />)}
      <Shade lights={[{x: 540, y: 820, r: 1000}]} dark={0.3} />
    </g>
  );
};
/** "Sunday worship" — a high, wide view of the room at dawn. */
export const S9: React.FC<ShotProps> = ({t, T}) => (
  <g>
    <Cam t={t} keys={[{t: T.sunday, x: 540, y: 1150, z: 1.05}, {t: T.theyRead, x: 560, y: 1130, z: 1.12, ease: 'sine'}]}>
      <HouseChurch t={t} T={T} />
    </Cam>
    <Label x={540} y={770} text="JUSTIN, 1 APOLOGY 67" t={t} at={T.sunday + 0.05} size={40} col="#F4E8CC" />
  </g>
);
/** "They read the memoirs of the apostles, the Gospels" — low angle on the reader with his scroll. */
export const S10: React.FC<ShotProps> = ({t, T}) => (
  <g>
    <Cam t={t} keys={[{t: T.theyRead, x: 600, y: 1150, z: 1.75}, {t: T.gospels - 0.05, x: 590, y: 1140, z: 1.82, ease: 'sine'}, {t: T.gospels + 0.2, x: 560, y: 1170, z: 2.0, ease: 'expo'}, {t: T.right, z: 2.02, ease: 'sine'}]}>
      <HouseChurch t={t} T={T} />
    </Cam>
    <Label x={540} y={770} text="“MEMOIRS OF THE APOSTLES”" t={t} at={T.memoirs} size={48} col="#FFFFFF" font="cinzel" />
    <Label x={540} y={870} text="= THE GOSPELS" t={t} at={T.gospels} size={76} col="#FFD93B" font="mont" />
  </g>
);
/** "right beside the prophets" — the lectern: Isaiah's scroll, and the Gospel set down right beside it. */
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const slide = eo(p01(t, T.beside - 0.15, T.beside + 0.3));
  return (
    <Cam t={t} keys={[{t: T.right, x: 540, y: 1060, z: 1.1}, {t: T.peter, x: 540, y: 1040, z: 1.18, ease: 'sine'}]} shake={[[T.beside + 0.3, 3, 0.12]]}>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#3A2618" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="wood" s={1} blend="multiply" o={0.8} />
      <Glow x={540} y={700} r={900} o={0.35} col="#FFD9A0" />
      <ScrollOpen x={310} y={1060} w={340} h={480} a={-2} lines={11} title="THE PROPHETS" titleSize={34} />
      <ScrollOpen x={lin(1300, 780, slide)} y={lin(980, 1060, slide)} w={340} h={480} a={lin(14, 2, slide)} lines={11} title="THE GOSPELS" titleSize={34} />
      <Label x={540} y={1440} text="SIDE BY SIDE" t={t} at={T.beside + 0.2} size={70} col="#FFD93B" font="mont" />
    </Cam>
  );
};

/* =============================== S12 – S13: Peter calls Paul's letters Scripture (2 Peter 3:16) =============================== */
export const S12: React.FC<ShotProps> = ({t, T}) => {
  const writing = Math.sin(t * 17) * 6;
  const peter = (layer: 'body' | 'arms') => (
    <Person look={PETER_L} x={560} y={1800} scale={1.05} t={t} seed={316} hideBelow turn={-0.1} lookX={0} lookY={0.75} pitch={0.4} layer={layer}
      expression="serene" hands={deskHands(writing)} handShape={{l: 'open', r: 'pinch'}} hold={{r: <QuillHeld split={0} />}} />
  );
  return (
    <Cam t={t} keys={[{t: T.peter, x: 560, y: 1200, z: 1.4}, {t: T.pauls, x: 570, y: 1180, z: 1.48, ease: 'sine'}]}>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#3A2A20" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="stone_ashlar" s={0.7} blend="multiply" o={0.6} />
      <Glow x={880} y={1300} r={700} o={0.6} />
      {peter('body')}
      <DeskTop />
      <DeskPaper cx={570} prog={p01(t, T.peter, T.pauls)} />
      <OilLamp x={900} y={1480} s={0.9} t={t} />
      {peter('arms')}
      <Shade lights={[{x: 900, y: 1350, r: 900}]} dark={0.4} />
    </Cam>
  );
};
const PAUL_LETTERS = ['ROMANS', '1 COR.', '2 COR.', 'GALATIANS', 'EPHESIANS', 'PHILIPP.', 'COLOSS.', '1 THESS.'];
export const S13: React.FC<ShotProps> = ({t, T}) => {
  const lit = p01(t, T.scripture, T.scripture + 0.3);
  return (
    <g>
      <Cam t={t} keys={[{t: T.pauls, x: 540, y: 1000, z: 1.08}, {t: T.scripture - 0.05, x: 540, y: 1010, z: 1.12, ease: 'sine'}, {t: T.scripture + 0.18, x: 540, y: 1030, z: 1.22, ease: 'expo'}, {t: T.aFew, z: 1.24, ease: 'sine'}]}
        shake={[[T.scripture + 0.05, 6, 0.2]]}>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2A1C12" />
        <TexRect x={-300} y={-300} w={1680} h={2520} name="wood" s={0.9} blend="multiply" o={0.8} />
        <Glow x={540} y={1000} r={800} o={0.25 + 0.4 * lit} col="#FFE08A" />
        {/* Paul's letters, rolled and tagged, stacked in a pyramid */}
        {PAUL_LETTERS.map((n, i) => {
          const row = i < 4 ? 0 : i < 7 ? 1 : 2, k = i < 4 ? i : i < 7 ? i - 4 : 0;
          const x = 540 + (k - (row === 0 ? 1.5 : row === 1 ? 1 : 0)) * 236, y = 1200 - row * 120;
          const appear = pop(t, T.pauls + i * 0.06);
          return appear > 0 && (
            <g key={n} transform={`translate(${x} ${y}) scale(${appear})`}>
              <ScrollRolled x={0} y={0} len={190} s={1} tie="#7A1F1F" />
              <text x={0} y={70} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={30} fill="#F4E8CC" stroke={INK} strokeWidth={6} paintOrder="stroke">{n}</text>
            </g>
          );
        })}
      </Cam>
            <Label x={540} y={1380} text="“…as they do the other Scriptures.”" t={t} at={T.pauls + 0.2} size={50} col="#FFF2D0" font="garamond" />
      <Label x={540} y={1450} text="2 PETER 3:16" t={t} at={T.pauls + 0.2} size={40} col="#F2D27A" />
      {lit > 0 && <Stamp x={540} y={1050} t={t} at={T.scripture} word="SCRIPTURE" s={0.8} rot={-4} col="#FFD93B" cross={false} />}
    </g>
  );
};

/* =============================== S14: a few debated — most never needed a vote =============================== */
const NT: string[] = ['MATTHEW', 'MARK', 'LUKE', 'JOHN', 'ACTS', 'ROMANS', '1 COR', '2 COR', 'GALATIANS', 'EPHESIANS', 'PHILIPPIANS', 'COLOSSIANS', '1 THESS', '2 THESS',
  '1 TIMOTHY', '2 TIMOTHY', 'TITUS', 'PHILEMON', 'HEBREWS', 'JAMES', '1 PETER', '2 PETER', '1 JOHN', '2 JOHN', '3 JOHN', 'JUDE', 'REVELATION'];
/** Eusebius, Church History 3.25: James, Jude, 2 Peter, 2–3 John "disputed"; Revelation doubted by some; Hebrews doubted in the West. */
const DEBATED = new Set(['HEBREWS', 'JAMES', '2 PETER', '2 JOHN', '3 JOHN', 'JUDE', 'REVELATION']);
const SPINE_COL = ['#7A1F1F', '#1F3A5F', '#6A4A2A', '#3A4A2A', '#5A3A5A', '#8A6A2A'];
const shelfPos = (i: number) => {
  const row = i < 14 ? 0 : 1, k = row ? i - 14 : i;
  return {x: 92 + k * 69 + (row ? 34 : 0), y: row ? 1560 : 1120};
};
const Bookshelf: React.FC<{t: number; T: Times}> = ({t, T}) => {
  const settle = p01(t, T.most - 0.1, T.most + 0.5);
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#2A1C12" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="stone_ashlar" s={0.8} blend="multiply" o={0.6} />
      {[1120, 1560].map((y) => <g key={y}><rect x={20} y={y} width={1040} height={36} fill="#6A4A2A" stroke={INK} strokeWidth={6} /><TexRect x={20} y={y} w={1040} h={36} name="wood" s={0.5} blend="multiply" o={0.6} /></g>)}
      {NT.map((n, i) => {
        const {x, y} = shelfPos(i);
        const deb = DEBATED.has(n);
        const wob = deb ? Math.sin(t * 9 + i) * 9 * (1 - settle) * p01(t, T.debated - 0.3, T.debated) : 0;
        const glow = !deb ? p01(t, T.never, T.never + 0.4) : 0;
        const h = 300 + (i % 3) * 18;
        return (
          <g key={n} transform={`translate(${x} ${y}) rotate(${wob})`}>
            {glow > 0 && <rect x={-36} y={-h - 8} width={72} height={h + 8} rx={8} fill="#FFD27A" opacity={0.28 * glow} />}
            <rect x={-30} y={-h} width={60} height={h} rx={5} fill={SPINE_COL[i % 6]} stroke={INK} strokeWidth={5} />
            <rect x={-30} y={-h} width={14} height={h} fill="#fff" opacity={0.1} />
            {[-h + 26, -26].map((yy) => <line key={yy} x1={-24} x2={24} y1={yy} y2={yy} stroke="#C9A24A" strokeWidth={4} />)}
            <text transform={`translate(8 ${-h / 2}) rotate(-90)`} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={26} fill="#F4E8CC">{n}</text>
            {deb && t >= T.debated - 0.05 && settle < 1 && <text x={0} y={-h - 24} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={46} fill="#FFB24A" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={1 - settle}>?</text>}
          </g>
        );
      })}
      <Shade lights={[{x: 540, y: 1100, r: 1000}]} dark={0.25} />
    </g>
  );
};
export const S14: React.FC<ShotProps> = ({t, T}) => {
  const {x: hx} = shelfPos(19);
  return (
    <g>
      <Cam t={t} keys={[{t: T.aFew, x: hx + 80, y: 1360, z: 1.55}, {t: T.debated, x: hx + 120, y: 1360, z: 1.6, ease: 'sine'}, {t: T.most - 0.05, x: hx + 130, y: 1360, z: 1.62, ease: 'sine'}, {t: T.most + 0.35, x: 540, y: 1000, z: 1.04, ease: 'cubic'}, {t: T.then, x: 540, y: 990, z: 1.07, ease: 'sine'}]}>
        <Bookshelf t={t} T={T} />
      </Cam>
      <Label x={540} y={740} text="NO VOTE NEEDED" t={t} at={T.vote1} size={72} col="#FFD93B" font="mont" />
    </g>
  );
};

/* =============================== S15: then, in 367 — Alexandria =============================== */
export const S15: React.FC<ShotProps> = ({t, T}) => {
  const [rx, ry] = MP(...PLACES.Rome), [ax, ay] = MP(...PLACES.Alexandria);
  const k = eio(p01(t, T.then, T.n367 + 0.6));
  return (
    <g>
      <Cam t={t} keys={[{t: T.then, x: rx + 50, y: ry + 30, z: 1.7}, {t: T.n367 + 0.6, x: ax - 40, y: ay - 60, z: 1.7, ease: 'cubic'}, {t: T.aBishop, x: ax - 30, y: ay - 70, z: 1.8, ease: 'sine'}]}>
        <MedMap t={t} dim={0.25}>
          <CityDot name="Rome" t={t} lit={1 - k} />
          <CityDot name="Alexandria" t={t} lit={k} side="l" dy={70} />
          {(() => { const mx = (rx + ax) / 2, my = (ry + ay) / 2 - 160; const pts = Array.from({length: 30}, (_, i) => { const u = (i / 29) * k; return `${(1 - u) ** 2 * rx + 2 * (1 - u) * u * mx + u * u * ax} ${(1 - u) ** 2 * ry + 2 * (1 - u) * u * my + u * u * ay}`; }); return <path d={'M ' + pts.join(' L ')} stroke="#F2E6C8" strokeWidth={5} strokeDasharray="12 9" fill="none" opacity={0.85} />; })()}
        </MedMap>
      </Cam>
      <YearRoll t={t} t0={T.then - 0.03} t1={T.n367} from={155} to={367} sub="42 YEARS AFTER NICAEA" subAt={T.n367 + 0.15} />
    </g>
  );
};

/* =============================== S16 / S19: Athanasius writes his Easter letter by lamplight =============================== */
const AlexWindow: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  const W = 'M 730 1080 L 730 820 Q 860 700 990 820 L 990 1080 Z';
  return (
    <g>
      <defs><clipPath id={`${id}c`}><path d={W} /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1030" /><stop offset="1" stopColor="#2A2C5A" /></linearGradient></defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={720} y={700} width={280} height={400} fill={`url(#${id}s)`} />
        {Array.from({length: 26}).map((_, i) => <circle key={i} cx={735 + random(`caw${i}`) * 250} cy={720 + random(`cay${i}`) * 200} r={0.8 + random(`car${i}`) * 1.6} fill="#EEF0FF" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
        <rect x={720} y={985} width={280} height={100} fill="#16264A" />
        {Array.from({length: 7}).map((_, i) => <line key={i} x1={740 + i * 40 + Math.sin(t * 1.5 + i) * 6} y1={1000 + (i % 3) * 22} x2={766 + i * 40 + Math.sin(t * 1.5 + i) * 6} y2={1000 + (i % 3) * 22} stroke="#5A78B0" strokeWidth={3} opacity={0.6} />)}
        {/* the Pharos of Alexandria, its fire glittering on the water */}
        <g transform="translate(900 990)">
          <rect x={-26} y={-150} width={52} height={150} fill="#7A7488" stroke={INK} strokeWidth={3} />
          <rect x={-18} y={-210} width={36} height={60} fill="#8A8498" stroke={INK} strokeWidth={3} />
          <rect x={-11} y={-246} width={22} height={36} fill="#9A94A8" stroke={INK} strokeWidth={3} />
          <Glow x={0} y={-258} r={90} o={0.8} col="#FFB050" />
          <Flame x={0} y={-246} s={0.32} t={t} seed={9} glow={0.4} />
          <path d="M -10 10 L 10 10 L 4 60 L -4 60 Z" fill="#FFC870" opacity={0.35 + 0.15 * Math.sin(t * 6)} />
        </g>
      </g>
      <path d={W} fill="none" stroke="#2A1C14" strokeWidth={26} />
      <path d={W} fill="none" stroke={INK} strokeWidth={5} />
      <rect x={712} y={1080} width={296} height={26} fill="#6A5240" stroke={INK} strokeWidth={5} />
    </g>
  );
};
/** The study (`write` 0/1: writing or looking up). Drawn twice: the figure, then his hands again over the desk (clip). */
export const Study: React.FC<{t: number; write: number; lookUp?: number; expr?: [number, string][]; page27?: boolean; gaze?: [number, number]}> = ({t, write, lookUp = 0, expr, page27, gaze}) => {
  const wr = write * Math.sin(t * 21) * 7;
  const athan = (layer: 'body' | 'arms') => (
    <Person look={ATHAN} x={520} y={1790} scale={1.02} t={t} seed={367} hideBelow build={0.9} turn={0.1 * (1 - lookUp)} lookX={gaze ? gaze[0] : 0.05 + 0.35 * lookUp} lookY={gaze ? gaze[1] : lin(0.75, -0.15, lookUp)} pitch={lin(0.4, -0.05, lookUp)} layer={layer}
      expressions={(expr as never) ?? [[-1, 'serene']]} hands={deskHands(wr)} handShape={{l: 'open', r: 'pinch'}} hold={{r: <QuillHeld split={0} />}} />
  );
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#4A3424" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="plaster" s={0.8} blend="multiply" o={0.8} />
      <path d="M -300 700 Q 540 380 1380 700 L 1380 -300 L -300 -300 Z" fill="#2A1C14" />
      <path d="M -300 700 Q 540 380 1380 700" stroke="#9A6A44" strokeWidth={8} fill="none" opacity={0.55} />
      <rect x={60} y={820} width={260} height={16} fill="#5A3A22" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={78 + k * 56} y={736 - (k % 2) * 10} width={44} height={84 + (k % 2) * 10} fill={['#7A1F1F', '#1F3A5F', '#6A4A2A', '#3A4A2A'][k]} stroke={INK} strokeWidth={4} />)}
      {[0, 1].map((k) => <ellipse key={k} cx={110 + k * 70} cy={936} rx={36} ry={22} fill="#E8D8B0" stroke={INK} strokeWidth={4} />)}
      <rect x={60} y={958} width={260} height={16} fill="#5A3A22" stroke={INK} strokeWidth={4} />
      <AlexWindow t={t} />
      {athan('body')}
      <DeskTop />
      <DeskPaper cx={530} />
      {/* thumbnail only: a second leaf of the letter beside the lamp, the number of books in red */}
      {page27 && <g transform="rotate(-6 790 1490)">
        <path d="M 700 1532 L 870 1532 L 858 1448 L 712 1448 Z" fill="#F2E6C8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <text x={785} y={1525} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={700} fontSize={96} fill="#9E2B22">27</text>
      </g>}
      <rect x={260} y={1446} width={40} height={50} rx={6} fill="#2A2630" stroke={INK} strokeWidth={4} />
      <OilLamp x={900} y={1480} s={0.9} t={t} />
      {athan('arms')}
      <Shade lights={[{x: 940, y: 1380, r: 900}, {x: 860, y: 900, r: 360}]} dark={0.42} />
    </g>
  );
};
export const S16: React.FC<ShotProps> = ({t, T}) => (
  <g>
    <Cam t={t} keys={[{t: T.aBishop, x: 560, y: 1180, z: 1.28}, {t: T.athanasius - 0.05, x: 560, y: 1170, z: 1.32, ease: 'sine'}, {t: T.athanasius + 0.22, x: 540, y: 1150, z: 1.46, ease: 'expo'}, {t: T.listed, x: 560, y: 1140, z: 1.48, ease: 'sine'}]}>
      <Study t={t} write={1} />
    </Cam>
    <Label x={540} y={650} text="ALEXANDRIA · AD 367" t={t} at={T.egypt} size={62} col="#F2D27A" />
    <Label x={540} y={718} text="HIS EASTER LETTER" t={t} at={T.athanasius + 0.2} size={44} col="#FFFFFF" />
  </g>
);

/* =============================== S17 – S18: the 27 titles → the contents page of a Bible today (match cut) =============================== */
const LIST_X = [250, 640], LIST_Y0 = 940, LIST_DY = 50;
const listPos = (i: number) => ({x: LIST_X[i < 14 ? 0 : 1], y: LIST_Y0 + (i < 14 ? i : i - 14) * LIST_DY});
export const S17: React.FC<ShotProps> = ({t, T}) => {
  const shown = Math.floor(cl((t - T.listed) / (T.nt + 0.3 - T.listed)) * 27 + 0.0001);
  return (
    <g>
      <Cam t={t} keys={[{t: T.listed, x: 540, y: 1220, z: 1.12}, {t: T.n27 - 0.05, x: 540, y: 1220, z: 1.14, ease: 'sine'}, {t: T.n27 + 0.2, x: 560, y: 1260, z: 1.22, ease: 'expo'}, {t: T.same, x: 560, y: 1270, z: 1.24, ease: 'sine'}]}
        shake={[[T.n27 + 0.05, 5, 0.18]]}>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2A1C12" />
        <TexRect x={-300} y={-300} w={1680} h={2520} name="wood" s={0.9} blend="multiply" o={0.8} />
        <rect x={150} y={760} width={800} height={1100} fill="#F2E6C8" stroke={INK} strokeWidth={6} />
        <TexRect x={150} y={760} w={800} h={1100} name="parchment" s={0.8} blend="multiply" o={0.6} />
        {t >= T.n27 && <g transform={`translate(800 1720) rotate(-8) scale(${pop(t, T.n27)})`}><text x={0} y={0} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={700} fontSize={150} fill="#9E2B22">27</text></g>}
        <text x={550} y={860} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={44} fill="#7A1F1F" opacity={t >= T.nt ? 1 : 0.0}>THE NEW TESTAMENT</text>
        {NT.map((n, i) => i < shown && <text key={n} x={listPos(i).x} y={listPos(i).y} fontFamily="'EB Garamond', serif" fontWeight={600} fontSize={40} fill="#2A1A10">{n.replace('1 COR', '1 CORINTHIANS').replace('2 COR', '2 CORINTHIANS').replace('1 THESS', '1 THESSALONIANS').replace('2 THESS', '2 THESSALONIANS')}</text>)}
        <Glow x={1000} y={600} r={700} o={0.35} />
      </Cam>
    </g>
  );
};
export const S18: React.FC<ShotProps> = ({t, T}) => {
  return (
    <Cam t={t} keys={[{t: T.same, x: 560, y: 1270, z: 1.24}, {t: T.you - 0.1, x: 560, y: 1250, z: 1.2, ease: 'sine'}, {t: T.today + 0.5, x: 560, y: 1150, z: 1.02, ease: 'cubic'}, {t: T.heDidnt, x: 560, y: 1140, z: 1.05, ease: 'sine'}]}>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#5A4636" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="wood" s={1} blend="multiply" o={0.6} />
      {/* a modern Bible lying open on a table today: the contents page in exactly the same place as the old list (match cut) */}
      <g>
        <rect x={-560} y={700} width={1560} height={1220} rx={26} fill="#151210" />
        <rect x={-540} y={724} width={1510} height={1170} fill="#E8DFC8" />
        <rect x={150} y={760} width={800} height={1100} fill="#FBF8F0" stroke="#3A3430" strokeWidth={4} />
        <rect x={950} y={760} width={14} height={1100} fill="#C9A24A" />
        <text x={550} y={860} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={700} fontSize={44} fill="#1A1A1A" letterSpacing={3}>THE NEW TESTAMENT</text>
        {NT.map((n, i) => {
          const {x, y} = listPos(i);
          const full = n.replace('1 COR', '1 Corinthians').replace('2 COR', '2 Corinthians').replace('1 THESS', '1 Thessalonians').replace('2 THESS', '2 Thessalonians');
          const nice = full.split(' ').map((w) => (/^\d/.test(w) ? w : w[0] + w.slice(1).toLowerCase())).join(' ');
          return <g key={n}><text x={x} y={y} fontFamily="'EB Garamond', serif" fontSize={40} fill="#1A1A1A">{nice}</text><text x={x + 330} y={y} textAnchor="end" fontFamily="'EB Garamond', serif" fontSize={30} fill="#5A5450">{1001 + i * 29}</text></g>;
        })}
        <path d="M 880 760 L 880 1640 L 900 1610 L 920 1640 L 920 760 Z" fill="#9E2B22" />
      </g>
      {/* today: reading glasses and a coffee mug on the table */}
      <g transform="translate(860 1760)">
        <ellipse cx={0} cy={70} rx={90} ry={20} fill="#000" opacity={0.3} />
        <path d="M -70 -60 L -70 60 Q -70 80 -50 80 L 50 80 Q 70 80 70 60 L 70 -60 Z" fill="#2F5A7A" stroke={INK} strokeWidth={6} />
        <path d="M 70 -30 Q 120 -30 120 10 Q 120 50 70 50" fill="none" stroke={INK} strokeWidth={22} /><path d="M 70 -30 Q 120 -30 120 10 Q 120 50 70 50" fill="none" stroke="#2F5A7A" strokeWidth={12} />
        <ellipse cx={0} cy={-60} rx={70} ry={16} fill="#3A2416" stroke={INK} strokeWidth={5} />
        {[0, 1].map((k) => <path key={k} d={`M ${-20 + k * 30} -90 q 12 -24 0 -46 q -12 -22 0 -44`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.25 + 0.1 * Math.sin(t * 2 + k)} transform={`translate(0 ${-((t * 30 + k * 20) % 30)})`} />)}
      </g>
      <g transform="translate(250 1820) rotate(-8)">
        <circle cx={-60} cy={0} r={50} fill="#DDEFF5" opacity={0.3} stroke={INK} strokeWidth={8} />
        <circle cx={60} cy={0} r={50} fill="#DDEFF5" opacity={0.3} stroke={INK} strokeWidth={8} />
        <path d="M -10 -6 Q 0 -18 10 -6" fill="none" stroke={INK} strokeWidth={8} />
        <path d="M -110 -8 L -190 -30 M 110 -8 L 190 -30" stroke={INK} strokeWidth={8} />
      </g>
    </Cam>
  );
};

/* =============================== S19: "He didn't vote the books in. He wrote down…" =============================== */
export const S19: React.FC<ShotProps> = ({t, T}) => {
  const up = p01(t, T.heDidnt - 0.2, T.heDidnt + 0.25) * (1 - p01(t, T.heWrote - 0.1, T.heWrote + 0.2));
  const writing = t >= T.heWrote ? 1 : 0;
  return (
    <Cam t={t} keys={[{t: T.heDidnt, x: 600, y: 1250, z: 1.55}, {t: T.heWrote - 0.05, x: 590, y: 1230, z: 1.62, ease: 'sine'}, {t: T.heWrote + 0.25, x: 560, y: 1215, z: 1.72, ease: 'cubic'}, {t: T.what, z: 1.77, ease: 'sine'}]}>
      <Study t={t} write={writing} lookUp={up} expr={[[-1, 'serene'], [T.heDidnt + 0.1, 'wonder'], [T.heWrote, 'serene']]} />
    </Cam>
  );
};

/* =============================== S20: the payoff — what the churches had already been reading for 200 years =============================== */
const CHURCHES: [string, number][] = [['Jerusalem', 0], ['Antioch', 0.12], ['Ephesus', 0.24], ['Smyrna', 0.3], ['Corinth', 0.4], ['Thessalonica', 0.48], ['Rome', 0.58], ['Lyon', 0.7], ['Carthage', 0.8], ['Alexandria', 0.9]];
export const S20: React.FC<ShotProps> = ({t, T}) => {
  const span = T.reading + 0.3 - T.what;
  const [ax, ay] = MP(...PLACES.Alexandria);
  const bar = eio(p01(t, T.for200 - 0.1, T.n200 + 0.5));
  const dive = p01(t, T.years - 0.15, T.end);                 // the fast push into the gathered scrolls (loop to frame 1)
  return (
    <g>
      <Cam t={t} keys={[{t: T.what, x: 640, y: 1020, z: 1.08}, {t: T.years - 0.15, x: 640, y: 1070, z: 1.18, ease: 'sine'}, {t: T.end, x: ax - 10, y: ay - 20, z: 3.4, ease: 'expo'}]}>
        <MedMap t={t} warm={1} dim={0.05}>
          {CHURCHES.map(([n, d], i) => {
            const at = T.what + d * span;
            const lit = p01(t, at, at + 0.2);
            const [x, y] = MP(...PLACES[n]);
            const fly = n === 'Alexandria' ? 0 : eio(p01(t, at + 0.35, at + 1.1));
            const [fx, fy] = [lin(x, ax, fly), lin(y, ay, fly) - Math.sin(Math.PI * fly) * 70];
            return (
              <g key={n}>
                <CityDot name={n} t={t} lit={lit} label={dive < 0.2 && ['Rome', 'Antioch', 'Ephesus', 'Carthage', 'Alexandria', 'Lyon'].includes(n)} size={34}
                  side={n === 'Antioch' || n === 'Alexandria' ? 'l' : n === 'Ephesus' ? 'r' : undefined} dy={n === 'Alexandria' ? 64 : n === 'Ephesus' ? -6 : 0} />
                {lit > 0 && n !== 'Alexandria' && <ScrollRolled x={fx} y={fy} s={0.45 * pop(t, at)} len={110} a={i * 20} />}
              </g>
            );
          })}
          {/* the scrolls gathered at Alexandria: the pile the camera dives into */}
          <g opacity={p01(t, T.what + 1.2, T.what + 1.6)}>
            {[[-30, 0, 8], [24, -6, -6], [-6, -22, 3], [40, -26, 14]].map(([dx, dy, a], i) => <ScrollRolled key={i} x={ax + dx} y={ay + dy + 8} s={0.38} len={110} a={a} tie={i % 2 ? '#1F3A5F' : '#9E2B22'} />)}
          </g>
        </MedMap>
      </Cam>
      {/* the 200-year bar: from Justin (155) to Athanasius (367) */}
      {dive < 0.35 && (
        <g>
          <g opacity={pop(t, T.for200 - 0.1) > 0 ? 1 : 0}>
            <rect x={140} y={1408} width={800} height={16} rx={8} fill="#1B1611" opacity={0.6} />
            <rect x={140} y={1408} width={800 * bar} height={16} rx={8} fill="#FFD93B" stroke={INK} strokeWidth={3} />
            <text x={140} y={1482} fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">155</text>
            <text x={940} y={1482} textAnchor="end" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={40} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={bar > 0.95 ? 1 : 0}>367</text>
          </g>
        </g>
      )}
    </g>
  );
};
