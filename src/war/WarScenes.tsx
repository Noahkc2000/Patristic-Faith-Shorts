/* "Can a Christian go to war?" — 53.9 s. Hook H4 in medias res (Peter's sword in the garden) · S7 argument as a journey
   (question → "never" → why Jesus stopped Peter → the helpless neighbour → Basil: not murder, never clean → why) ·
   E6 callback + E1 loop as a HIDDEN ENDING (the healing in the garden, cut 0.45 s after "cut off", camera still moving → frame 1).
   Colour script: torch-orange night garden → dawn house church → gold legions → dusk courtyard under threat → lamplit upper
   room → Basil's lamp → cool basilica → lamplit scroll → dawn road → warm courtyard → grey basin → garden, warm at the healing.
   Every change is keyed to a word time (warTimes.ts). Christ's mouth moves ONLY during His quote (John 15:13). */
import React from 'react';
import {random} from 'remotion';
import {Cam, CamKey} from '../components/Cam';
import {TexRect} from '../components/Tex';
import {Hand, Look, Person} from '../characters/Person';
import {BASIL, BISHOP_HIST, CHRIST, ISRAELITE_CHILD} from '../characters/cast';
import {JOHN_APOSTLE} from '../god/GodProps';
import {ActingPerson, Cue} from '../engine/FacialActingController';
import {Glow, Shade} from '../god2/God2Scenes';
import {Flame, OilLamp} from '../moral/MoralProps';
import {Sleeve} from '../moral/MoralBackgrounds';
import {uidOf} from '../props/Nature';
import {DustMotes} from '../props/Scenery';
import {CloudBank, Ridges, TimeSky} from '../fx/Sky';
import {HangingLamp, Label} from '../canon/CanonProps';
import {DeskPaper, DeskTop, HouseChurch, deskHands} from '../canon/CanonScenes';
import {QuillHeld} from '../sack/SackScenes';
import {GALILEAN_WOMAN, PETER_ICON, ROMAN_AUXILIARY, ZEALOT} from '../lore/loreCast';
import {INK, Kneeling, NightGarden, OliveBranch, cl, eio, eo, lin, p01} from '../prayer/PrayerProps';
import {ShotProps, christLip} from './warTimes';

type P2 = [number, number];
const ramp = (t: number, a: number, b: number) => eio(p01(t, a, b));
const mix = (a: P2, b: P2, k: number): P2 => [lin(a[0], b[0], k), lin(a[1], b[1], k)];
const REST: {l: P2; r: P2} = {l: [-104, -218], r: [104, -218]};

/* ---------------- the cast ---------------- */
/** Malchus, the high priest's servant (John 18:10): plain undyed wool tunic, a short dark beard, short hair, a rope belt. */
const MALCHUS: Look = {skin: '#CF9C6E', skinShade: '#B07E52', robe: '#A8916C', robeShade: '#8A7452', sleeves: 'normal', sleeveColor: '#A8916C',
  belt: '#5A3E26', hair: '#2A1C14', hairStyle: 'short', beard: 'short', beardColor: '#2A1C14', feet: '#4A3020',
  face: {eyeShape: 'round', eyeGap: 46, nose: 'hook', stache: 'thin', brow: 1.05}} as Look;
/** A 4th-century Christian soldier at church: long-sleeved off-white tunic with dark clavi, a brown military cloak, no armour. */
const LATE_SOLDIER: Look = {skin: '#D4A078', skinShade: '#B6845C', robe: '#E4DCC8', robeShade: '#C8BEA6', sleeves: 'normal', sleeveColor: '#E4DCC8',
  stripes: '#5A2A22', chlamys: '#6A3A26', belt: '#4A3020', hair: '#3A2A1E', hairStyle: 'short', beard: 'short', beardColor: '#3A2A1E', feet: '#4A3020',
  face: {eyeShape: 'deep', eyeGap: 45, nose: 'long', stache: 'full', lines: true, brow: 1.1}} as Look;
/** The defender: a village man (Galilean dress), striped mantle, staff. */
const DEFENDER: Look = {skin: '#C8925F', skinShade: '#AA7644', robe: '#6E5A40', robeShade: '#54442E', sleeves: 'normal', sleeveColor: '#6E5A40',
  himation: '#8A6A3E', belt: '#3A2A1C', hair: '#24180F', hairStyle: 'short', beard: 'full', beardColor: '#24180F', feet: '#4A3020',
  face: {eyeShape: 'almond', eyeGap: 43, nose: 'long', stache: 'full', brow: 1.15}} as Look;
const RAIDER: Look = {...ZEALOT, robe: '#3A3430', robeShade: '#26221E', sleeveColor: '#3A3430', himation: '#2A2622'} as Look;
const AUX_A: Look = ROMAN_AUXILIARY;
const AUX_B: Look = {...ROMAN_AUXILIARY, robe: '#8A3428', skin: '#C8966A', skinShade: '#AA7A4E', face: {eyeShape: 'deep', eyeGap: 42, nose: 'button', brow: 1.2}} as Look;

/* ---------------- props ---------------- */
/** Peter's short sword (a machaira), gripped at the hand origin; a = blade direction in degrees (0 = right, -90 = up). */
const SwordHeld: React.FC<{a: number; blur?: number}> = ({a, blur = 0}) => (
  <g transform={`rotate(${a})`}>
    {blur > 0 && <path d="M 30 -10 L 250 -50 L 250 50 L 30 10 Z" fill="#DDE4EA" opacity={0.18 * blur} />}
    <path d="M 26 -11 L 232 -7 Q 262 0 232 7 L 26 11 Z" fill="#B8C2CA" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 30 -2 L 236 0" stroke="#EEF3F6" strokeWidth={3} opacity={0.8} />
    <rect x={18} y={-30} width={12} height={60} rx={4} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
    <rect x={-34} y={-9} width={54} height={18} rx={7} fill="#5A3A22" stroke={INK} strokeWidth={4} />
    <circle cx={-38} cy={0} r={11} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
  </g>
);
/** A pitch torch on a staff, held at the hand (staff goes down, the flame up). */
const TorchHeld: React.FC<{t: number; seed?: number}> = ({t, seed = 0}) => (
  <g>
    <path d="M 0 120 L 0 -150" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M 0 120 L 0 -150" stroke="#6A4A2A" strokeWidth={12} strokeLinecap="round" />
    <path d="M -16 -150 L 16 -150 L 12 -196 L -12 -196 Z" fill="#3A2A1C" stroke={INK} strokeWidth={4} />
    <Glow x={0} y={-230} r={150} o={0.55} col="#FF9A40" />
    <Flame x={0} y={-196} s={0.62} t={t} seed={seed} glow={0.3} />
  </g>
);
const StaffHeld: React.FC = () => (
  <g>
    <path d="M -4 -270 Q 2 0 6 340" stroke={INK} strokeWidth={24} strokeLinecap="round" fill="none" />
    <path d="M -4 -270 Q 2 0 6 340" stroke="#7A5A36" strokeWidth={14} strokeLinecap="round" fill="none" />
  </g>
);
const SpearHeld: React.FC<{a: number}> = ({a}) => (
  <g transform={`rotate(${a})`}>
    <path d="M -260 0 L 300 0" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <path d="M -260 0 L 300 0" stroke="#5A4028" strokeWidth={9} strokeLinecap="round" />
    <path d="M 300 -14 L 370 0 L 300 14 Z" fill="#9AA4AC" stroke={INK} strokeWidth={4} />
  </g>
);
/** Peter's scabbard on his left hip (drawn OVER the body so the blade disappears into it). */
const Scabbard: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(8)`}>
    <path d="M -15 0 L 15 0 L 12 250 Q 0 268 -12 250 Z" fill="#4A3020" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-19} y={-4} width={38} height={18} rx={4} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
    <path d="M -4 30 L -4 236" stroke="#6A4A30" strokeWidth={4} opacity={0.6} />
  </g>
);

/* ---------------- sets ---------------- */
/** Torch-lit Gethsemane (Passover full moon, John 18:3 lanterns and torches). */
const Garden: React.FC<{t: number; H?: number; moonX?: number; torch?: number; warm?: number}> = ({t, H = 1320, moonX = 860, torch = 0.75, warm = 0}) => (
  <g>
    <NightGarden t={t} H={H} moon={{x: moonX, y: H - 760, r: 46}} cover={0.15} torch={torch} city={{x: 300, y: H + 5, s: 0.45}} torches={0.6} trees="close" />
    {warm > 0 && <g style={{mixBlendMode: 'screen'}}><Glow x={600} y={H + 200} r={700 * warm} o={0.5 * warm} col="#FFC870" /></g>}
  </g>
);
/** A village courtyard at dusk: a stone house wall with a doorway and a lamp niche; threat light comes from the right. */
const Courtyard: React.FC<{t: number; threat?: number; warm?: number}> = ({t, threat = 0, warm = 0}) => (
  <g>
    <TimeSky tod="sunset" t={t} horizon={900} sunX={200} sunY={860} seed="cy" />
    <CloudBank tod="sunset" t={t} y={420} n={4} s={0.9} sunX={200} wind={6} depth={0.5} seed="cyc" o={0.8} />
    <Ridges y={930} layers={2} amp={60} spacing={22} near="#3A2A2A" haze="#C88A6A" sunX={200} kind="hills" seed="cyr" />
    {/* the house: ashlar wall, flat roof with a parapet and beam ends, a low doorway, a lamp niche */}
    <rect x={-300} y={760} width={1680} height={1000} fill="#B89A74" stroke={INK} strokeWidth={6} />
    <TexRect x={-300} y={760} w={1680} h={1000} name="stone_ashlar" s={0.8} blend="multiply" o={0.6} />
    <rect x={-300} y={736} width={1680} height={40} fill="#8E7454" stroke={INK} strokeWidth={6} />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={-260 + i * 140} y={780} width={26} height={22} fill="#5A3E26" stroke={INK} strokeWidth={3} />)}
    <path d="M 120 1760 L 120 1240 Q 230 1130 340 1240 L 340 1760 Z" fill="#1E140C" stroke={INK} strokeWidth={8} />
    <path d="M 700 1180 L 700 1110 Q 740 1070 780 1110 L 780 1180 Z" fill="#2A1C12" stroke={INK} strokeWidth={5} />
    <OilLamp x={740} y={1176} s={0.55} t={t} />
    <Glow x={740} y={1140} r={220} o={0.5} col="#FFB060" />
    {/* the beaten-earth yard */}
    <rect x={-300} y={1740} width={1680} height={700} fill="#7A6044" stroke={INK} strokeWidth={6} />
    <TexRect x={-300} y={1740} w={1680} h={700} name="dirt" s={0.8} blend="multiply" o={0.6} />
    {threat > 0 && <g style={{mixBlendMode: 'screen'}}><Glow x={1300} y={1500} r={900} o={0.7 * threat} col="#FF7A30" /></g>}
    {warm > 0 && <g style={{mixBlendMode: 'screen'}}><Glow x={600} y={1300} r={800} o={0.35 * warm} col="#FFD08A" /></g>}
  </g>
);
/** The long shadows of armed men falling across the yard and up the wall (evil shown as shadow, never gore). */
const ThreatShadows: React.FC<{x: number; o?: number; t: number}> = ({x, o = 1, t}) => (
  <g opacity={0.62 * o}>
    {[0, 1, 2].map((i) => {
      const bx = x + i * 170, sway = Math.sin(t * 3 + i) * 6;
      return (
        <g key={i} transform={`translate(${bx + sway} ${1760}) skewX(-38)`}>
          <ellipse cx={0} cy={-560} rx={46} ry={56} fill="#140C08" />
          <path d="M -70 -500 Q -84 -260 -60 0 L 60 0 Q 84 -260 70 -500 Z" fill="#140C08" />
          <path d="M 70 -440 L 120 -900" stroke="#140C08" strokeWidth={14} strokeLinecap="round" />
          <path d="M 110 -900 L 128 -960 L 138 -896 Z" fill="#140C08" />
        </g>
      );
    })}
  </g>
);
/** The upper room by lamplight (John 13–17). */
const UpperRoom: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="#6A4A34" />
    <TexRect x={-300} y={-300} w={1680} h={2520} name="plaster" s={0.8} blend="multiply" o={0.75} />
    {[180, 860].map((wx) => (
      <g key={wx}>
        <path d={`M ${wx - 70} 1060 L ${wx - 70} 860 Q ${wx} 790 ${wx + 70} 860 L ${wx + 70} 1060 Z`} fill="#1A2440" stroke="#3A2618" strokeWidth={16} />
        <circle cx={wx + 20} cy={900} r={14} fill="#E8ECF4" opacity={0.9} />
      </g>
    ))}
    {[330, 750].map((lx, i) => <HangingLamp key={lx} x={lx} y={420} t={t} seed={i + 5} chain={300} />)}
    <rect x={-300} y={1500} width={1680} height={900} fill="#5A4030" />
    <TexRect x={-300} y={1500} w={1680} h={900} name="flagstone" s={0.7} blend="multiply" o={0.5} />
  </g>
);
const RoomTable: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-300} y={1560} width={1680} height={60} fill="#7A5434" stroke={INK} strokeWidth={6} />
    <TexRect x={-300} y={1560} w={1680} h={60} name="wood" s={0.6} blend="multiply" o={0.6} />
    <rect x={-300} y={1620} width={1680} height={400} fill="#3A2618" stroke={INK} strokeWidth={6} />
    <ellipse cx={300} cy={1556} rx={54} ry={20} fill="#C9935A" stroke={INK} strokeWidth={5} />
    <path d="M 820 1560 L 806 1500 L 870 1500 L 856 1560 Z" fill="#B5643A" stroke={INK} strokeWidth={5} />
    <OilLamp x={600} y={1556} s={0.7} t={t} />
  </g>
);
/** A 4th-century basilica: columns, a gold apse, an altar with the cup and bread, hanging lamps. */
const Basilica: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#5A4A3E" />
      <TexRect x={-300} y={-300} w={1680} h={2000} name="stone_ashlar" s={0.9} blend="multiply" o={0.55} />
      <defs><radialGradient id={`${id}a`} cx="0.5" cy="1" r="0.9"><stop offset="0" stopColor="#F2D27A" /><stop offset="0.6" stopColor="#C9A227" /><stop offset="1" stopColor="#8A6A1A" /></radialGradient></defs>
      <path d="M 300 1350 L 300 900 Q 540 620 780 900 L 780 1350 Z" fill={`url(#${id}a)`} stroke={INK} strokeWidth={8} />
      <TexRect x={300} y={640} w={480} h={710} name="gold" s={0.6} blend="multiply" o={0.35} />
      <path d="M 540 760 L 540 900 M 500 800 L 580 800" stroke="#7A1F1F" strokeWidth={12} strokeLinecap="round" />
      {[120, 960].map((cx) => (
        <g key={cx}>
          <rect x={cx - 40} y={600} width={80} height={1140} fill="#CFC4B0" stroke={INK} strokeWidth={6} />
          <TexRect x={cx - 40} y={600} w={80} h={1140} name="marble_warm" s={0.5} blend="multiply" o={0.5} />
          <rect x={cx - 60} y={570} width={120} height={40} fill="#B8AC96" stroke={INK} strokeWidth={6} />
        </g>
      ))}
      {[330, 750].map((lx, i) => <HangingLamp key={lx} x={lx} y={260} t={t} seed={i + 9} chain={340} />)}
      {/* the altar: white cloth, the cup and the bread */}
      <rect x={430} y={1300} width={220} height={160} fill="#EDE6D6" stroke={INK} strokeWidth={6} />
      <path d="M 520 1300 L 512 1258 L 568 1258 L 560 1300 Z" fill="#D8B040" stroke={INK} strokeWidth={4} />
      <ellipse cx={600} cy={1296} rx={22} ry={9} fill="#C9935A" stroke={INK} strokeWidth={3} />
      <rect x={-300} y={1740} width={1680} height={700} fill="#8A7A66" />
      <TexRect x={-300} y={1740} w={1680} h={700} name="flagstone" s={0.8} blend="multiply" o={0.55} />
      <Glow x={540} y={1100} r={520} o={0.45} col="#FFE0A0" />
    </g>
  );
};

/* ======================= S1 HOOK: "Peter cut off a man's ear to protect Jesus." ======================= */
const PETER_X = 330, PETER_G = 1720, PETER_S = 0.95;
const peterSword = (t: number, T: Record<string, number>) => {
  // anticipation: the arm draws back a little more, then the fast strike lands ON "ear"
  const back = ramp(t, 0, T.ear1 - 0.22);
  const k = eo(p01(t, T.ear1 - 0.2, T.ear1));
  const raised = mix([128, -610], [104, -640], back);
  const hand = mix(raised, [255, -360], k);
  const a = lin(lin(-112, -122, back), 18, k);
  const blur = t > T.ear1 - 0.2 && t < T.ear1 + 0.03 ? 1 : 0;
  return {hand, a, blur};
};
export const S1: React.FC<ShotProps> = ({t, T}) => {
  const sw = peterSword(t, T);
  const hit = ramp(t, T.ear1, T.ear1 + 0.18);
  const flash = t >= T.ear1 && t < T.ear1 + 0.1 ? 1 - (t - T.ear1) / 0.1 : 0;
  const keys: CamKey[] = [{t: 0, x: 560, y: 1200, z: 1.18}, {t: T.ear1 - 0.03, x: 575, y: 1195, z: 1.24, ease: 'sine'},
    {t: T.ear1 + 0.2, x: 620, y: 1205, z: 1.46, ease: 'expo'}, {t: T.stopped, x: 610, y: 1210, z: 1.5, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys} shake={[[T.ear1, 5, 0.17]]}>
        <Garden t={t} />
        {/* the arresting party behind: soldiers with torches either side of Jesus */}
        <ActingPerson look={AUX_A} x={430} y={1500} scale={0.58} t={t} seed={201} acting={[[-1, 'neutral'], [T.ear1, 'shock', 0.6]]} aim={[0.4, 0]}
          hands={{l: [-110, -330], r: REST.r}} hold={{l: <TorchHeld t={t} seed={1} />}} />
        <ActingPerson look={CHRIST} x={570} y={1520} scale={0.62} t={t} seed={61} holy acting={[[-1, 'calm'], [T.ear1, 'concern']]} aim={[-0.3, 0]} hands={REST} />
        <ActingPerson look={AUX_B} flip x={730} y={1500} scale={0.58} t={t} seed={202} acting={[[-1, 'neutral'], [T.ear1, 'shock', 0.6]]} aim={[0.4, 0]}
          hands={{l: [-110, -330], r: REST.r}} hold={{l: <TorchHeld t={t} seed={2} />}} />
        {/* Malchus: recoils, hand flies to his ear (no blood — the hit is shown by the flash and his reaction) */}
        <ActingPerson look={MALCHUS} flip x={770 + 26 * hit} y={1730} scale={0.92} t={t} seed={203} acting={[[-1, 'fear'], [T.ear1, 'shock']]} aim={[0.3, 0]}
          hands={{l: [-110, -320], r: mix(REST.r, [166, -515], hit)}} handShape={{r: 'open'}} hold={{l: <TorchHeld t={t} seed={3} />}} />
        <ActingPerson look={PETER_ICON} x={PETER_X} y={PETER_G} scale={PETER_S} t={t} seed={204} acting={[[-1, 'righteousAnger'], [T.ear1 + 0.25, 'shock', 0.6]]} aim={[0.5, -0.1]}
          hands={{l: [-60, -300], r: sw.hand}} hold={{r: <SwordHeld a={sw.a} blur={sw.blur} />}} />
        <OliveBranch x={-70} y={700} s={1.0} t={t} rot={-8} seed="w1" />
      </Cam>
      {flash > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FFE6C0" opacity={0.5 * flash} />}
    </g>
  );
};

/* ======================= S2 "Jesus stopped him." (MS: His hand closes on Peter's sword wrist) ======================= */
export const S2: React.FC<ShotProps> = ({t, T}) => {
  const PX = 330, PG = 1770, PS = 1.0, CX = 790;
  const down = ramp(t, T.stopped + 0.15, T.so);
  const ph: P2 = mix([215, -335], [196, -292], down);
  const wrist: P2 = [PX + ph[0] * PS, PG + ph[1] * PS];
  const reach = ramp(t, T.stopped - 0.25, T.stopped + 0.12);
  const ch: P2 = mix(REST.r, [(CX - wrist[0]) / PS - 6, (wrist[1] - PG) / PS], reach);
  const keys: CamKey[] = [{t: T.stopped, x: 560, y: 1230, z: 1.36}, {t: T.so, x: 575, y: 1240, z: 1.42, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Garden t={t} H={1360} moonX={240} torch={0.8} />
      <ActingPerson look={CHRIST} flip x={CX} y={PG} scale={PS} t={t} seed={61} holy acting={[[-1, 'calm'], [T.stopped, 'conviction']]} aim={[0.5, 0]}
        hands={{l: REST.l, r: ch}} handShape={{r: 'grip'}} />
      <ActingPerson look={PETER_ICON} x={PX} y={PG} scale={PS} t={t} seed={204} acting={[[-1, 'shock', 0.7], [T.stopped + 0.2, 'confusion']]} aim={[0.6, -0.1]}
        hands={{l: [-80, -260], r: ph}} hold={{r: <SwordHeld a={lin(36, 64, down)} />}} />
    </Cam>
  );
};

/* ======================= S3 "So, is fighting always wrong for a Christian?" (the sword slides home — Matt 26:52) ======================= */
export const S3: React.FC<ShotProps> = ({t, T}) => {
  const PX = 420, PG = 2200, PS = 1.25;
  const k = ramp(t, T.so - 0.05, T.wrong + 0.1);
  const hand: P2 = mix([150, -400], [112, -268], k);
  const keys: CamKey[] = [{t: T.so, x: 580, y: 1386, z: 1.8}, {t: T.wrong + 0.1, x: 575, y: 1380, z: 1.84, ease: 'sine'},
    {t: T.christian - 0.25, x: 500, y: 1210, z: 1.14, ease: 'cubic'}, {t: T.many, x: 495, y: 1200, z: 1.18, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[T.wrong + 0.1, 3, 0.15]]}>
      <Garden t={t} H={1240} moonX={880} torch={0.7} />
      <ActingPerson look={PETER_ICON} x={PX} y={PG} scale={PS} t={t} seed={204} acting={[[-1, 'confusion'], [T.christian - 0.2, 'humility']]} aim={[0.5, 0.4]}
        hands={{l: [-96, -240], r: hand}} handShape={{r: 'grip'}} hold={{r: <SwordHeld a={92} />}} />
      <Scabbard x={PX + 116 * PS} y={PG - 262 * PS} s={PS} />
    </Cam>
  );
};

/* ======================= S4 "Many early Christians thought so." (a soldier lays his sword down at church, AD 200s) ======================= */
export const S4: React.FC<ShotProps> = ({t, T}) => {
  const n = Math.round(lin(33, 200, eo(p01(t, T.many, T.many + 0.6))));
  const keys: CamKey[] = [{t: T.many, x: 540, y: 1250, z: 1.12}, {t: T.but1, x: 520, y: 1290, z: 1.22, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <HouseChurch t={t} T={{}} reading={0.4} />
        <g transform="translate(560 1830) rotate(-4)"><SwordHeld a={0} /></g>
        <ActingPerson look={{...AUX_A, helm: undefined} as Look} x={330} y={1800} scale={0.8} t={t} seed={211} acting={[[-1, 'humility']]} aim={[0.4, 0.6]} hands={REST} />
      </Cam>
      <Label x={540} y={820} text={`AD ${n}s`} t={t} at={T.many} size={70} col="#F2D27A" />
      <Label x={540} y={884} text="EARLY CHRISTIAN WRITERS" t={t} at={T.many + 0.3} size={38} col="#FFFFFF" />
    </g>
  );
};

/* ======================= S5 "But Jesus could have called 12 legions of angels." (Matt 26:53 — ranks of light fill the sky) ======================= */
const Legions: React.FC<{t: number; T: Record<string, number>}> = ({t, T}) => (
  <g style={{mixBlendMode: 'screen'}}>
    {Array.from({length: 12}).map((_, g) => {
      const at = lin(T.n12, T.angels, g / 11);
      const k = eo(p01(t, at, at + 0.35));
      if (k <= 0) return null;
      const gx = 120 + (g % 4) * 280, gy = 160 + Math.floor(g / 4) * 190;
      return (
        <g key={g} opacity={k}>
          <Glow x={gx + 80} y={gy + 40} r={150} o={0.35} col="#FFE7A0" />
          {Array.from({length: 40}).map((__, i) => (
            <circle key={i} cx={gx + (i % 10) * 18} cy={gy + Math.floor(i / 10) * 24 + (1 - k) * 40} r={3.2 + 1.2 * Math.sin(t * 5 + i + g)} fill="#FFF4CC" />
          ))}
        </g>
      );
    })}
  </g>
);
export const S5: React.FC<ShotProps> = ({t, T}) => {
  const up = ramp(t, T.called - 0.3, T.legions);
  const keys: CamKey[] = [{t: T.but1, x: 540, y: 1300, z: 1.32}, {t: T.n12 - 0.1, x: 540, y: 1180, z: 1.18, ease: 'cubic'},
    {t: T.angels + 0.3, x: 540, y: 980, z: 1.04, ease: 'cubic'}, {t: T.he1, x: 540, y: 990, z: 1.06, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <Garden t={t} H={1360} moonX={180} torch={0.6} />
        <Legions t={t} T={T} />
        <ActingPerson look={AUX_A} x={300} y={1760} scale={0.82} t={t} seed={201} acting={[[-1, 'neutral']]} hands={{l: [-110, -330], r: REST.r}} hold={{l: <TorchHeld t={t} seed={1} />}} />
        <ActingPerson look={AUX_B} flip x={790} y={1760} scale={0.82} t={t} seed={202} acting={[[-1, 'neutral']]} hands={{l: [-110, -330], r: REST.r}} hold={{l: <TorchHeld t={t} seed={2} />}} />
        <ActingPerson look={CHRIST} x={545} y={1830} scale={1.0} t={t} seed={61} holy acting={[[-1, 'calm'], [T.called, 'awe', 0.6]]} pitch={lin(0, -0.55, up)} aim={[0, -0.9 * up]} hands={REST} />
      </Cam>
      <Label x={540} y={830} text="MATTHEW 26:53" t={t} at={T.legions} size={50} col="#F2D27A" />
    </g>
  );
};

/* ======================= S6 "He chose the cross." (He offers His wrists → the hill with the cross) ======================= */
export const S6: React.FC<ShotProps> = ({t, T}) => {
  const offer = ramp(t, T.he1, T.chose + 0.35);
  const CUT = T.cross1 - 0.12;
  if (t < CUT) {
    const keys: CamKey[] = [{t: T.he1, x: 540, y: 1300, z: 1.55}, {t: CUT, x: 545, y: 1320, z: 1.62, ease: 'sine'}];
    const hands = {l: mix(REST.l, [-26, -300], offer), r: mix(REST.r, [26, -300], offer)};
    return (
      <Cam t={t} keys={keys}>
        <Garden t={t} H={1360} moonX={820} torch={0.85} />
        <ActingPerson look={CHRIST} x={540} y={1850} scale={1.0} t={t} seed={61} holy acting={[[-1, 'calm'], [T.chose, 'humility']]} pitch={lin(-0.2, 0.35, offer)} aim={[0, 0.5 * offer]}
          hands={hands} handShape={{l: 'relaxed', r: 'relaxed'}} />
        {offer > 0.8 && <ellipse cx={540} cy={1850 - 300} rx={46} ry={14} fill="none" stroke="#8A6A3E" strokeWidth={9} opacity={(offer - 0.8) * 5} />}
      </Cam>
    );
  }
  const keys: CamKey[] = [{t: CUT, x: 540, y: 1000, z: 1.12}, {t: T.but2, x: 540, y: 1020, z: 1.2, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <TimeSky tod="night" t={t} horizon={1300} sunX={540} sunY={760} seed="g6" />
      <circle cx={540} cy={760} r={130} fill="#EEF0F6" opacity={0.95} />
      <Glow x={540} y={760} r={420} o={0.45} col="#C8D4F0" />
      <CloudBank tod="night" t={t} y={560} n={4} s={1.0} sunX={540} wind={8} depth={0.5} seed="g6c" o={0.7} />
      <path d="M -300 1400 Q 300 1200 540 1080 Q 780 1200 1380 1400 L 1380 2400 L -300 2400 Z" fill="#0C0E14" stroke={INK} strokeWidth={6} />
      <g transform="translate(540 1086)">
        <rect x={-12} y={-330} width={24} height={330} fill="#0A0B10" />
        <rect x={-110} y={-260} width={220} height={22} fill="#0A0B10" />
      </g>
    </Cam>
  );
};

/* ======================= S7 "But what about someone who can't save themselves?" (a mother shields her child; shadows close in) ======================= */
const WOMAN_X0 = 560, CHILD_X0 = 380;
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const adv = ramp(t, T.but2, T.save + 0.6);
  const keys: CamKey[] = [{t: T.but2, x: 560, y: 1290, z: 1.14}, {t: T.save - 0.04, x: 570, y: 1300, z: 1.22, ease: 'sine'},
    {t: T.save + 0.18, x: 470, y: 1380, z: 1.6, ease: 'expo'}, {t: T.said, x: 465, y: 1385, z: 1.64, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Courtyard t={t} threat={0.4 + 0.5 * adv} />
      <ThreatShadows x={lin(1350, 820, adv)} t={t} />
      <ActingPerson look={ISRAELITE_CHILD} x={CHILD_X0} y={1770} scale={0.58} t={t} seed={221} acting={[[-1, 'fear']]} aim={[0.6, 0]} hands={REST} />
      <ActingPerson look={GALILEAN_WOMAN} x={WOMAN_X0} y={1760} scale={0.95} t={t} seed={222} acting={[[-1, 'fear', 0.8], [T.save, 'fear', 1.1]]} aim={[0.6, 0]}
        hands={{l: [-186, -244], r: [110, -260]}} handShape={{l: 'open', r: 'open'}} />
    </Cam>
  );
};

/* ======================= S8 Jesus said, "No greater love exists than giving your life for your friends." (John 15:13) ======================= */
export const S8: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.said, x: 540, y: 1220, z: 1.2}, {t: T.love - 0.04, x: 535, y: 1215, z: 1.26, ease: 'sine'},
    {t: T.love + 0.2, x: 500, y: 1150, z: 1.8, ease: 'expo'}, {t: T.if1, x: 505, y: 1145, z: 1.86, ease: 'sine'}];
  const beat = (t > T.love - 0.2 && t < T.friends + 0.4);
  return (
    <g>
      <Cam t={t} keys={keys}>
        <UpperRoom t={t} />
        <ActingPerson look={JOHN_APOSTLE} x={150} y={1700} scale={0.78} t={t} seed={231} acting={[[-1, 'neutral'], [T.love, 'awe', 0.5]]} aim={[0.6, -0.1]} hands={REST} />
        <ActingPerson look={PETER_ICON} flip x={930} y={1700} scale={0.8} t={t} seed={204} acting={[[-1, 'neutral'], [T.life, 'humility']]} aim={[0.6, -0.1]} hands={REST} />
        <ActingPerson look={CHRIST} x={500} y={1720} scale={1.0} t={t} seed={61} holy acting={[[-1, 'calm'], [T.love, 'conviction', 0.6]]} turn={0.1}
          pose={beat ? 'explain' : 'idle'} viseme={christLip(t)} />
        <RoomTable t={t} />
        <Shade lights={[{x: 600, y: 1300, r: 760}, {x: 330, y: 700, r: 300}, {x: 750, y: 700, r: 300}]} dark={0.38} />
      </Cam>
      <Label x={470} y={330} text="JOHN 15:13" t={t} at={T.noGreater} size={52} col="#F2D27A" />
    </g>
  );
};

/* ======================= S9 "If no one stands between the weak and evil, the weak die." (a man steps in front of them) ======================= */
export const S9: React.FC<ShotProps> = ({t, T}) => {
  const step = ramp(t, T.if1 + 0.1, T.between + 0.15);
  const dx = lin(-60, 790, step);
  const moving = t > T.if1 + 0.1 && t < T.between + 0.15;
  const shadowX = lin(860, 800, ramp(t, T.if1, T.stands)) + 90 * ramp(t, T.between, T.evil + 0.3);
  const keys: CamKey[] = [{t: T.if1, x: 560, y: 1290, z: 1.12}, {t: T.weak2 - 0.04, x: 590, y: 1300, z: 1.18, ease: 'sine'},
    {t: T.weak2 + 0.16, x: 420, y: 1390, z: 1.5, ease: 'expo'}, {t: T.in300, x: 420, y: 1395, z: 1.55, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Courtyard t={t} threat={0.8} />
      <ThreatShadows x={shadowX} t={t} o={1 - 0.35 * ramp(t, T.between, T.evil + 0.3)} />
      <ActingPerson look={ISRAELITE_CHILD} x={240} y={1770} scale={0.58} t={t} seed={221} acting={[[-1, 'fear'], [T.between + 0.3, 'calm']]} aim={[0.6, 0]} hands={REST} />
      <ActingPerson look={GALILEAN_WOMAN} x={410} y={1760} scale={0.95} t={t} seed={222} acting={[[-1, 'fear'], [T.between + 0.2, 'fear', 0.5]]} aim={[0.6, 0]}
        hands={{l: [-186, -244], r: REST.r}} handShape={{l: 'open'}} />
      <ActingPerson look={DEFENDER} x={dx} y={1780} scale={1.0} t={t} seed={223} acting={[[-1, 'conviction']]} aim={[0.6, 0]}
        walkSpeed={moving ? 850 / (T.between - T.if1) : 0} hands={{l: REST.l, r: [118, -330]}} hold={{r: <StaffHeld />}} />
    </Cam>
  );
};

/* ======================= S10 "In the 300s, a bishop named Basil wrote that killing in war to protect others isn't murder" ======================= */
const BasilStudy: React.FC<{t: number; write: number; lookUp?: number}> = ({t, write, lookUp = 0}) => {
  const wr = write * Math.sin(t * 21) * 7;
  const basil = (layer: 'body' | 'arms') => (
    <Person look={BASIL} x={520} y={1790} scale={1.02} t={t} seed={374} hideBelow build={0.88} turn={0.1 * (1 - lookUp)} lookX={0.05 + 0.3 * lookUp} lookY={lin(0.75, -0.15, lookUp)}
      pitch={lin(0.4, -0.05, lookUp)} layer={layer} expressions={[[-1, 'solemn']]} hands={deskHands(wr)} handShape={{l: 'open', r: 'pinch'}} hold={{r: <QuillHeld split={0} />}} />
  );
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#4A3424" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="plaster" s={0.8} blend="multiply" o={0.8} />
      <path d="M 760 1060 L 760 760 Q 860 660 960 760 L 960 1060 Z" fill="#1A2440" stroke="#2A1C14" strokeWidth={22} />
      <circle cx={900} cy={820} r={16} fill="#E8ECF4" />
      <rect x={60} y={820} width={260} height={16} fill="#5A3A22" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={78 + k * 56} y={736 - (k % 2) * 10} width={44} height={84 + (k % 2) * 10} fill={['#7A1F1F', '#1F3A5F', '#6A4A2A', '#3A4A2A'][k]} stroke={INK} strokeWidth={4} />)}
      {[0, 1].map((k) => <ellipse key={k} cx={110 + k * 70} cy={936} rx={36} ry={22} fill="#E8D8B0" stroke={INK} strokeWidth={4} />)}
      <rect x={60} y={958} width={260} height={16} fill="#5A3A22" stroke={INK} strokeWidth={4} />
      {basil('body')}
      <DeskTop />
      <DeskPaper cx={530} />
      <rect x={260} y={1446} width={40} height={50} rx={6} fill="#2A2630" stroke={INK} strokeWidth={4} />
      <OilLamp x={900} y={1480} s={0.9} t={t} />
      {basil('arms')}
      <Shade lights={[{x: 940, y: 1380, r: 900}, {x: 860, y: 900, r: 300}]} dark={0.42} />
    </g>
  );
};
/** the letter seen from above: his handwriting, then the two phrases that matter appear in plain words on the spoken words */
const LetterInsert: React.FC<{t: number; T: Record<string, number>}> = ({t, T}) => {
  const a = eo(p01(t, T.killing, T.killing + 0.3));
  const b = eo(p01(t, T.murder - 0.1, T.murder + 0.2));
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#3A2618" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="wood" s={0.9} blend="multiply" o={0.8} />
      <g transform="rotate(-3 540 1250)">
        <rect x={140} y={820} width={800} height={900} fill="#F2E6C8" stroke={INK} strokeWidth={6} />
        <TexRect x={140} y={820} w={800} h={900} name="parchment" s={0.8} blend="multiply" o={0.6} />
        {Array.from({length: 15}).map((_, i) => (
          <path key={i} d={`M 200 ${880 + i * 54} L ${820 + random(`bl${i}`) * 80} ${880 + i * 54}`} stroke="#6A4A2E" strokeWidth={6} strokeLinecap="round" strokeDasharray={`${18 + random(`bd${i}`) * 26} 10`} opacity={0.45} />
        ))}
        <text x={540} y={1080} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={700} fontSize={74} fill="#2A1A10" opacity={a}>KILLING IN WAR</text>
        <text x={540} y={1180} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={600} fontSize={48} fill="#2A1A10" opacity={a}>to protect others</text>
        <g opacity={b} transform={`translate(540 1330) scale(${0.9 + 0.1 * b})`}>
          <rect x={-300} y={-70} width={600} height={100} fill="#F2D27A" opacity={0.75} />
          <text x={0} y={0} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={800} fontSize={80} fill="#7A1F1F">IS NOT MURDER</text>
        </g>
      </g>
      <OilLamp x={970} y={1500} s={0.8} t={t} />
      <Shade lights={[{x: 900, y: 1300, r: 1000}]} dark={0.3} />
    </g>
  );
};
export const S10: React.FC<ShotProps> = ({t, T}) => {
  if (t >= T.killing - 0.06) {
    const keys: CamKey[] = [{t: T.killing, x: 540, y: 1220, z: 1.18}, {t: T.but3, x: 540, y: 1250, z: 1.28, ease: 'sine'}];
    return <Cam t={t} keys={keys} shake={[[T.murder + 0.05, 4, 0.16]]}><LetterInsert t={t} T={T} /></Cam>;
  }
  const keys: CamKey[] = [{t: T.in300, x: 560, y: 1180, z: 1.24}, {t: T.basil - 0.05, x: 560, y: 1175, z: 1.3, ease: 'sine'},
    {t: T.basil + 0.2, x: 540, y: 1150, z: 1.46, ease: 'expo'}, {t: T.killing, x: 545, y: 1150, z: 1.5, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}><BasilStudy t={t} write={1} /></Cam>
      <Label x={540} y={800} text="CAESAREA · AD 374" t={t} at={T.s300} size={60} col="#F2D27A" />
      <Label x={540} y={864} text="BASIL · LETTER 188" t={t} at={T.basil + 0.15} size={44} col="#FFFFFF" />
    </g>
  );
};

/* ======================= S11 "but he still advised those soldiers to skip communion for three years." ======================= */
const ThreeYears: React.FC<{t: number; at: number; step: number}> = ({t, at, step}) => {
  const n = [0, 1, 2].filter((i) => t >= at + i * step).length;
  if (n === 0) return null;
  const k = 0.88 + 0.12 * eo((t - (at + (n - 1) * step)) / 0.12);
  return (
    <g transform={`translate(800 1080) scale(${k})`}>
      {[0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * 64} cy={100} r={16} fill={i < n ? '#FFD93B' : 'none'} stroke={i < n ? INK : '#FFD93B'} strokeWidth={5} opacity={i < n ? 1 : 0.6} />)}
      <text x={0} y={0} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={120} fill="#FFD93B" stroke={INK} strokeWidth={12} paintOrder="stroke">{n}</text>
      <text x={0} y={180} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={50} fill="#FFFFFF" stroke={INK} strokeWidth={8} paintOrder="stroke">{n === 1 ? 'YEAR' : 'YEARS'}</text>
    </g>
  );
};
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.but3, x: 540, y: 1180, z: 1.06}, {t: T.soldiers - 0.04, x: 560, y: 1200, z: 1.12, ease: 'sine'},
    {t: T.soldiers + 0.2, x: 700, y: 1330, z: 1.42, ease: 'expo'}, {t: T.why, x: 690, y: 1330, z: 1.48, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <Basilica t={t} />
        <ActingPerson look={BISHOP_HIST} x={540} y={1560} scale={0.6} t={t} seed={241} acting={[[-1, 'calm']]} hands={{l: [-60, -330], r: [60, -330]}} />
        {[[400, 1700, 0.62, 2], [520, 1720, 0.6, 3]].map(([x, y, s, sd]) => (
          <ActingPerson key={sd} look={sd === 2 ? ({...GALILEAN_WOMAN} as Look) : ({...DEFENDER, himation: '#5A6A4A'} as Look)} back x={x} y={y} scale={s} t={t + sd} seed={250 + sd} acting={[[-1, 'calm']]} hands={REST} />
        ))}
        {/* the soldier stays at the back by the column, apart, head bowed */}
        <ActingPerson look={LATE_SOLDIER} flip x={880} y={1830} scale={0.9} t={t} seed={242} acting={[[-1, 'humility']]} pitch={0.35} aim={[0.5, 0.5]} hands={REST} />
        <Shade lights={[{x: 540, y: 1150, r: 700}, {x: 330, y: 600, r: 260}, {x: 750, y: 600, r: 260}]} dark={0.34} />
      </Cam>
      <Label x={470} y={300} text="COMMUNION" t={t} at={T.communion} size={56} col="#F2D27A" />
      <Label x={470} y={358} text="THE LORD'S SUPPER" t={t} at={T.communion + 0.15} size={36} col="#FFFFFF" />
      <ThreeYears t={t} at={T.three} step={0.18} />
    </g>
  );
};

/* ======================= S12 "Why, if they did right?" (CU: he looks at his own hands) ======================= */
export const S12: React.FC<ShotProps> = ({t, T}) => {
  const lift = ramp(t, T.why - 0.1, T.why + 0.4);
  const keys: CamKey[] = [{t: T.why, x: 540, y: 1300, z: 1.5}, {t: T.because, x: 545, y: 1290, z: 1.58, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <g style={{filter: 'blur(6px)'}} transform="translate(-220 -120) scale(1.25)"><Basilica t={t} /></g>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#000" opacity={0.25} />
      <ActingPerson look={LATE_SOLDIER} x={540} y={2350} scale={1.6} t={t} seed={242} acting={[[-1, 'humility'], [T.why, 'confusion']]} pitch={0.45} aim={[0, 0.9]}
        hands={{l: mix(REST.l, [-74, -330], lift), r: mix(REST.r, [74, -330], lift)}} handShape={{l: 'open', r: 'open'}} />
    </Cam>
  );
};

/* ======================= S13 "Because God takes no pleasure in the death of the wicked." (Ezekiel 33:11 on a scroll) ======================= */
const EZEKIEL = ['As I live, says the Lord GOD,', 'I have no pleasure', 'in the death of the wicked,', 'but that the wicked turn', 'from his way and live.'];
export const S13: React.FC<ShotProps> = ({t, T}) => {
  const h1 = eo(p01(t, T.pleasure - 0.1, T.wicked + 0.2));
  const keys: CamKey[] = [{t: T.because, x: 540, y: 1230, z: 1.08}, {t: T.he2, x: 545, y: 1250, z: 1.2, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <rect x={-300} y={-300} width={1680} height={2520} fill="#2E1E12" />
        <TexRect x={-300} y={-300} w={1680} h={2520} name="wood" s={0.9} blend="multiply" o={0.8} />
        <rect x={110} y={900} width={860} height={620} fill="#EADBB4" stroke={INK} strokeWidth={6} />
        <TexRect x={110} y={900} w={860} h={620} name="parchment" s={0.8} blend="multiply" o={0.55} />
        {[90, 990].map((rx) => <g key={rx}><rect x={rx - 26} y={870} width={52} height={680} rx={22} fill="#D8C69A" stroke={INK} strokeWidth={6} /><rect x={rx - 12} y={840} width={24} height={740} rx={10} fill="#6A4A2A" stroke={INK} strokeWidth={5} /></g>)}
        <rect x={150} y={1050} width={780 * h1} height={60} fill="#F2D27A" opacity={0.7} />
        <rect x={150} y={1130} width={780 * h1} height={60} fill="#F2D27A" opacity={0.7} />
        {EZEKIEL.map((l, i) => <text key={i} x={540} y={1000 + i * 80} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={600} fontSize={i === 1 || i === 2 ? 60 : 52} fill="#2A1A10">{l}</text>)}
        <OilLamp x={940} y={1640} s={0.8} t={t} />
        <Shade lights={[{x: 800, y: 1400, r: 1000}]} dark={0.28} />
      </Cam>
      <Label x={470} y={330} text="EZEKIEL 33:11" t={t} at={T.god} size={52} col="#F2D27A" />
    </g>
  );
};

/* ======================= S14 "He wants them to turn back." (a raider on the road turns around toward the dawn) ======================= */
export const S14: React.FC<ShotProps> = ({t, T}) => {
  const turned = t >= T.turn;
  const k = ramp(t, T.turn, T.turn + 0.45);
  const keys: CamKey[] = [{t: T.he2, x: 540, y: 1250, z: 1.2}, {t: T.it1, x: 600, y: 1230, z: 1.32, ease: 'sine'}];
  const walkX = turned ? 470 : lin(560, 470, p01(t, T.he2, T.turn));
  return (
    <Cam t={t} keys={keys}>
      <TimeSky tod="dawn" t={t} horizon={1250} sunX={940} sunY={1180} seed="g14" />
      <CloudBank tod="dawn" t={t} y={700} n={4} s={1.0} sunX={940} wind={6} depth={0.5} seed="g14c" o={0.8} />
      <Ridges y={1270} layers={3} amp={80} spacing={30} near="#3A3030" haze="#E8A87A" sunX={940} kind="hills" seed="g14r" />
      <path d="M -300 1360 Q 540 1300 1380 1340 L 1380 2400 L -300 2400 Z" fill="#6A5440" stroke={INK} strokeWidth={6} />
      <TexRect x={-300} y={1320} w={1680} h={1100} name="dirt" s={0.8} blend="multiply" o={0.55} />
      <path d="M 400 2400 Q 520 1700 900 1330 L 960 1330 Q 700 1700 760 2400 Z" fill="#8A7254" opacity={0.7} />
      <ActingPerson look={RAIDER} flip={!turned} x={walkX} y={1800} scale={1.0} t={t} seed={261} walkSpeed={turned ? 0 : 90 / Math.max(0.3, T.turn - T.he2)}
        acting={turned ? [[-1, 'humility'], [T.turn + 0.2, 'awe', 0.5]] : [[-1, 'contempt', 0.5]]} turn={turned ? lin(-0.4, 0.3, k) : 0.3} aim={turned ? [0.6, -0.2] : [0, 0]}
        hands={{l: REST.l, r: turned ? mix([140, -330], [120, -240], k) : [140, -330]}} hold={{r: <SpearHeld a={turned ? lin(-40, 70, k) : -40} />}} />
      <Glow x={940} y={1180} r={500} o={0.35 + 0.3 * k} col="#FFD8A0" />
    </Cam>
  );
};

/* ======================= S15 "It can be right." (low angle: he stands guard, they are safe) ======================= */
export const S15: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.it1, x: 660, y: 1220, z: 1.38}, {t: T.its, x: 650, y: 1200, z: 1.46, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Courtyard t={t} warm={0.8} />
      <ActingPerson look={ISRAELITE_CHILD} x={300} y={1770} scale={0.58} t={t} seed={221} acting={[[-1, 'calm']]} aim={[0.5, -0.3]} hands={REST} />
      <ActingPerson look={GALILEAN_WOMAN} x={450} y={1760} scale={0.95} t={t} seed={222} acting={[[-1, 'calm']]} aim={[0.5, 0]} hands={{l: [-186, -244], r: REST.r}} handShape={{l: 'open'}} />
      <ActingPerson look={DEFENDER} x={760} y={1800} scale={1.05} t={t} seed={223} acting={[[-1, 'conviction']]} aim={[0.5, 0]} hands={{l: REST.l, r: [118, -330]}} hold={{r: <StaffHeld />}} />
    </Cam>
  );
};

/* ======================= S16 "It's never clean." (POV: his hands in a basin; the water clouds) ======================= */
export const S16: React.FC<ShotProps> = ({t, T}) => {
  const dip = ramp(t, T.its, T.never + 0.2);
  const cloud = ramp(t, T.never, T.clean + 0.4);
  const keys: CamKey[] = [{t: T.its, x: 540, y: 1300, z: 1.12}, {t: T.in2, x: 540, y: 1330, z: 1.26, ease: 'sine'}];
  const skin = DEFENDER.skin, shade = DEFENDER.skinShade;
  const hy = lin(1420, 1330, dip);
  return (
    <Cam t={t} keys={keys}>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#4A3A2C" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="flagstone" s={0.8} blend="multiply" o={0.6} />
      <ellipse cx={540} cy={1340} rx={360} ry={210} fill="#8A5A3A" stroke={INK} strokeWidth={8} />
      <ellipse cx={540} cy={1330} rx={310} ry={170} fill="#5A6A72" />
      <ellipse cx={540} cy={1330} rx={300 * (0.3 + 0.7 * cloud)} ry={160 * (0.3 + 0.7 * cloud)} fill="#3A3634" opacity={0.75 * cloud} />
      {[0, 1, 2].map((i) => { const r = ((t * 0.9 + i / 3) % 1); return <ellipse key={i} cx={540} cy={1330} rx={60 + 240 * r} ry={30 + 130 * r} fill="none" stroke="#C8D4DA" strokeWidth={4} opacity={0.5 * (1 - r) * dip} />; })}
      <Sleeve from={[220, 2100]} to={[430, hy + 60]} w0={120} w1={58} col={DEFENDER.robe} />
      <Sleeve from={[860, 2100]} to={[650, hy + 60]} w0={120} w1={58} col={DEFENDER.robe} />
      <Hand x={450} y={hy} ang={-62} side={1} kind="open" skin={skin} shade={shade} s={1.6} />
      <Hand x={630} y={hy} ang={-118} side={-1} kind="open" skin={skin} shade={shade} s={1.6} />
      <ellipse cx={540} cy={hy + 40} rx={230} ry={60} fill="#5A6A72" opacity={0.55 * dip} />
    </Cam>
  );
};

/* ======================= S17 "In the garden, Jesus didn't just stop Peter." (callback from a new angle: He walks past Peter) ======================= */
const SERV_X = 770, SERV_G = 1830, SERV_S = 0.98;
const Servant: React.FC<{t: number; hand: P2; expr: [number, never][]; s?: number; x?: number; g?: number}> = ({t, hand, expr, s = SERV_S, x = SERV_X, g = SERV_G}) => {
  const common = {look: MALCHUS, x, ground: g, scale: s, t, seed: 203, flip: true, lookX: 0.5, lookY: -0.2, expressions: expr, pose: 'idle' as const,
    hands: {l: REST.l, r: hand}, handShape: {l: 'relaxed', r: 'open'} as never};
  return <Kneeling {...common} />;
};
export const S17: React.FC<ShotProps> = ({t, T}) => {
  const walk = ramp(t, T.in2 + 0.15, T.stop);
  const cx = lin(330, 560, walk);
  const keys: CamKey[] = [{t: T.in2, x: 520, y: 1300, z: 1.16}, {t: T.last, x: 600, y: 1320, z: 1.28, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Garden t={t} H={1320} moonX={160} torch={0.7} />
      <ActingPerson look={AUX_B} flip x={1000} y={1640} scale={0.7} t={t} seed={202} acting={[[-1, 'confusion']]} hands={{l: [-110, -330], r: REST.r}} hold={{l: <TorchHeld t={t} seed={2} />}} />
      <ActingPerson look={PETER_ICON} x={140} y={1760} scale={0.92} t={t} seed={204} acting={[[-1, 'confusion']]} aim={[0.7, 0]} hands={REST} />
      <Servant t={t} hand={[166, -515]} expr={[[-1, 'fear' as never]]} />
      <ActingPerson look={CHRIST} x={cx} y={1790} scale={1.0} t={t} seed={61} holy acting={[[-1, 'calm'], [T.stop, 'gentle']]} aim={[0.6, 0.2]}
        walkSpeed={t > T.in2 + 0.15 && t < T.stop ? 230 / (T.stop - T.in2) : 0} hands={REST} />
    </Cam>
  );
};

/* ======================= S18 PAYOFF: "The last person He healed before the cross was the man whose ear Peter cut off." ======================= */
export const S18: React.FC<ShotProps> = ({t, T}) => {
  const CX = 430, CG = 1830, CS = 1.04;
  // the servant's head (Kneeling: rig origin at ground + KNEEL_DROP*s); His fingers come to the ear nearest Him
  const headY = SERV_G + 104 * SERV_S - 545 * SERV_S * 1.0;
  const earW: P2 = [SERV_X - 128 * SERV_S - 25, headY + 30];
  const reach = ramp(t, T.healed - 0.75, T.healed - 0.02);
  const ch: P2 = mix(REST.r, [(earW[0] - CX) / CS, (earW[1] - CG) / CS], reach);
  const sv = ramp(t, T.healed - 0.85, T.healed - 0.35);
  const heal = ramp(t, T.healed - 0.05, T.healed + 0.5);
  const keys: CamKey[] = [{t: T.last, x: 590, y: 1320, z: 1.36}, {t: T.healed - 0.05, x: 615, y: 1325, z: 1.46, ease: 'sine'},
    {t: T.healed + 0.2, x: 640, y: 1310, z: 1.62, ease: 'expo'}, {t: T.man - 0.06, x: 645, y: 1312, z: 1.64, ease: 'sine'},
    {t: T.man + 0.18, x: 600, y: 1300, z: 1.8, ease: 'expo'}, {t: T.ear2 - 0.06, x: 605, y: 1302, z: 1.82, ease: 'sine'},
    {t: T.ear2 + 0.18, x: 660, y: 1290, z: 2.05, ease: 'expo'}, {t: T.end + 0.6, x: 665, y: 1290, z: 2.12, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <Garden t={t} H={1300} moonX={900} torch={0.55} warm={heal} />
        <ActingPerson look={PETER_ICON} x={150} y={1700} scale={0.78} t={t} seed={204} acting={[[-1, 'confusion'], [T.healed + 0.2, 'awe']]} aim={[0.7, 0]} hands={REST} />
        <Servant t={t} hand={mix([166, -515], [70, -300], sv)} expr={[[-1, 'fear' as never], [T.healed + 0.1, 'awe' as never]]} />
        {heal > 0 && <g style={{mixBlendMode: 'screen'}}><Glow x={earW[0]} y={earW[1]} r={90 + 30 * heal} o={0.7 * Math.sin(Math.min(1, heal) * Math.PI) + 0.15} col="#FFE6B0" /></g>}
        <ActingPerson look={CHRIST} x={CX} y={CG} scale={CS} t={t} seed={61} holy acting={[[-1, 'gentle'], [T.healed + 0.3, 'calm']]} aim={[0.7, 0.3]} turn={0.2}
          hands={{l: REST.l, r: ch}} handShape={{r: 'open'}} />
        <DustMotes t={t} x0={300} x1={900} y0={900} y1={1500} n={16} o={0.4 + 0.4 * heal} />
      </Cam>
      <Label x={470} y={330} text="LUKE 22:51" t={t} at={T.healed} size={52} col="#F2D27A" />
    </g>
  );
};

export {cl};
export const unusedCue: Cue[] = [];
