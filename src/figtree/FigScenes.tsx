/* "Why did Jesus kill a fig tree out of season?" — Mark 11:12–25 (+ Jer 7:11; 8:13; Mark 13:2; Josephus, War 6).
   Hook H1 twist-ender · S1 mystery box · E3 quiet revelation + E1 loop as a HIDDEN ENDING (cut 0.45 s after "another",
   stones still falling → frame 1 "Jesus killed a tree").
   Signature device: THE SPLIT — the fig tree story is cut in half and the Temple slides into the gap (Mark's "sandwich").
   Colour script: spring morning gold/green (Bethany road) → warm parchment (Mark's line) → bright limestone noon (Temple)
   → lamplit scroll (Jeremiah) → red night (586 BC) → cold grey dawn (the dead tree) → smoke and orange (AD 70).
   Christ: serene / solemn / stern only (never angry); His mouth moves ONLY on His quote (Mark 11:17). */
import React from 'react';
import {Cam, CamKey} from '../components/Cam';
import {Person, Look} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {ANDREW, JOHN_APOSTLE, PETER_ICON, HERODIAN, SAMARITAN, LEVITE, GALILEAN_WOMAN, PHARISEE, FISHERMAN} from '../lore/loreCast';
import {Shade, Glow} from '../god2/God2Scenes';
import {GnarledOlive} from '../prayer/PrayerProps';
import {CloudBank, Ridges, TimeSky, SKY, TimeOfDay} from '../fx/Sky';
import {Smoke, Embers} from '../fx/Weather';
import {Label} from '../canon/CanonProps';
import {uidOf} from '../props/Nature';
import {christLip, ShotProps} from './figTimes';
import {DoveCage, Dove, DryWall, FigBranchMacro, FigLeaf, FigTree, FirstTempleBurning, GrassTufts, INK, JerScroll, MoneyTable, TempleCourt, TempleFar,
  WallTopple, Wildflowers, cl, eio, eo, lin, mix, p01} from './FigProps';

const ramp = (t: number, a: number, b: number) => eio(p01(t, a, b));

/* ---------------- the cast ---------------- */
/** Money-changer: striped wool tunic, dark headcloth with a cord, purse at the belt; a unique face (never a villain face). */
const CHANGER: Look = {...SAMARITAN, robe: '#4E5E7A', robeShade: '#3A475E', sleeveColor: '#4E5E7A', himation: '#B89A6A', stripes: '#2A3448',
  headColor: '#7A5A3A', headShade: '#5E4428', gammadia: undefined, tassels: undefined, beard: 'short', beardColor: '#3A2A1E',
  face: {eyeShape: 'round', eyeGap: 50, nose: 'button', stache: 'thin', brow: 1.0}};
const CHANGER2: Look = {...HERODIAN, robe: '#8A6A3E', robeShade: '#6E5230', sleeveColor: '#8A6A3E', himation: '#5A3A2A', beard: 'medium', beardColor: '#1E1610',
  face: {eyeShape: 'almond', eyeGap: 44, nose: 'long', stache: 'full', brow: 1.05, lines: true}};
const DOVE_SELLER: Look = {...FISHERMAN, short: false, sleeves: 'normal', robe: '#A8905E', robeShade: '#8A7448', sleeveColor: '#A8905E',
  face: {eyeShape: 'deep', eyeGap: 46, nose: 'hook', stache: 'droop', brow: 1.1, lines: true}};

/* ---------------- the spring land between Bethany and Jerusalem (morning; sun low in the east = screen-left) ---------------- */
const SpringLand: React.FC<{t: number; H: number; tod?: TimeOfDay; sunX?: number; sunY?: number; temple?: {x: number; y: number; s: number; fire?: number; collapse?: number};
  road?: boolean; olives?: boolean; flowers?: number; grey?: number}> =
  ({t, H, tod = 'golden', sunX = 160, sunY, temple, road = true, olives = true, flowers = 1, grey = 0}) => {
  const P = SKY[tod];
  const grass = mix('#7E9A44', '#7A7A62', grey), grassD = mix('#4E6A2A', '#4A4C3E', grey);
  return (
    <g>
      <TimeSky tod={tod} t={t} horizon={H} sunX={sunX} sunY={sunY ?? H - 420} sunR={40} />
      <CloudBank tod={tod} t={t} y={H - 700} n={4} s={0.9} sunX={sunX} sunY={sunY ?? H - 420} wind={5} o={0.85} soft />
      <Ridges y={H} layers={3} amp={150} spacing={46} near={mix('#8E9A62', '#6E6E60', grey)} haze={P.haze} sunX={sunX} kind="hills" seed="bth" scale={0.9} />
      {temple && <TempleFar x={temple.x} y={temple.y} s={temple.s} t={t} fire={temple.fire} collapse={temple.collapse} haze={P.haze} />}
      {/* the near slope of the Mount of Olives */}
      <path d={`M -20 ${H + 60} Q 300 ${H - 10} 620 ${H + 40} Q 900 ${H + 70} 1100 ${H + 20} L 1100 1940 L -20 1940 Z`} fill={grass} />
      <path d={`M -20 ${H + 60} Q 300 ${H - 10} 620 ${H + 40} Q 900 ${H + 70} 1100 ${H + 20}`} stroke={grassD} strokeWidth={4} fill="none" opacity={0.6} />
      {olives && [[120, H + 70, 0.32], [330, H + 50, 0.26], [870, H + 80, 0.3], [1000, H + 60, 0.24]].map(([x, y, s], i) => <GnarledOlive key={i} x={x} y={y} s={s} t={t} seed={`so${i}`} night={false} moonX={sunX} />)}
      <DryWall x={-20} y={H + 150} w={1120} s={0.7} seed="dw1" col={mix('#C8B48C', '#9A968A', grey)} />
      {road && <path d={`M 380 ${H + 160} Q 470 ${H + 360} 300 ${H + 600} Q 120 ${H + 900} 260 1940 L 760 1940 Q 520 ${H + 900} 560 ${H + 600} Q 640 ${H + 360} 440 ${H + 160} Z`} fill={mix('#C8A876', '#9A9284', grey)} opacity={0.95} />}
      <GrassTufts x0={-20} x1={1100} y0={H + 160} y1={1930} n={90} t={t} seed="sl" col={grassD} />
      {flowers > 0 && <Wildflowers x0={-10} x1={1090} y0={H + 170} y1={1920} n={70} t={t} seed="slf" o={flowers * (1 - grey * 0.7)} />}
    </g>
  );
};

/* ---------------- Christ (shared settings) ---------------- */
type CP = {t: number; x: number; y: number; s: number; pose?: any; poses?: [number, any][]; expr?: [number, any][]; lookX?: number; lookY?: number; pitch?: number; turn?: number;
  flip?: boolean; hands?: {l: [number, number]; r: [number, number]}; hs?: any; viseme?: string; walking?: boolean; back?: boolean; layer?: 'all' | 'body' | 'arms'};
const Christ: React.FC<CP> = ({t, x, y, s, pose = 'idle', poses, expr = [[-1, 'serene']], lookX = 0, lookY = 0, pitch = 0, turn = 0, flip, hands, hs, viseme = 'X', walking, back, layer}) => (
  <Person look={CHRIST} t={t} x={x} y={y} scale={s} seed={61} pose={pose} poses={poses} expressions={expr} lookX={lookX} lookY={lookY} pitch={pitch} turn={turn}
    flip={flip} hands={hands} handShape={hs} viseme={viseme} walking={walking} back={back} layer={layer} />
);

/* =============================== S1 HOOK: "Jesus killed a tree for having no fruit." (low angle; leaves already curling) =============================== */
export const S1: React.FC<ShotProps> = ({t, T}) => {
  const w = lin(0.3, 0.62, p01(t, 0, T.mark1));
  const keys: CamKey[] = [{t: 0, x: 520, y: 1180, z: 1.05}, {t: 1.15, x: 500, y: 1150, z: 1.08, ease: 'sine'}, {t: 1.42, x: 450, y: 1080, z: 1.24, ease: 'expo'},
    {t: T.mark1, x: 440, y: 1066, z: 1.3, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[0.02, 5, 0.25]]}>
      <SpringLand t={t} H={1560} sunX={190} sunY={760} olives={false} road={false} />
      <FigTree x={250} y={1790} s={2.0} t={t} seed="hook" wither={w} fall={lin(0.03, 0.24, p01(t, 0, T.mark1))} shiver={0.9 * (1 - p01(t, 0, 0.9)) + 0.5 * (1 - p01(t, T.killed, T.killed + 0.8)) * p01(t, T.killed - 0.01, T.killed)} light={-1} />
      <Christ t={t} x={830} y={1980} s={1.18} pose="reach" flip turn={0.65} lookX={0.9} lookY={-0.6} pitch={-0.35} expr={[[-1, 'solemn']]} />
      <Shade lights={[{x: 420, y: 1000, r: 700}, {x: 800, y: 1300, r: 420}]} dark={0.25} />
    </Cam>
  );
};

/* =============================== S2 "Mark admits it wasn't even fig season." (Mark 11:13 on a scroll, the last line lights up) =============================== */
const MARK_LINES = ['Seeing in the distance a fig tree', 'in leaf, he went to see if he could', 'find anything on it. When he came', 'to it, he found nothing but leaves,', 'for it was not the season for figs.'];
export const S2: React.FC<ShotProps> = ({t, T}) => {
  const hl = ramp(t, T.even - 0.1, T.season + 0.4);
  const keys: CamKey[] = [{t: T.mark1, x: 540, y: 1080, z: 1.08}, {t: T.even, x: 560, y: 1150, z: 1.22, ease: 'sine'}, {t: T.season + 0.2, x: 600, y: 1240, z: 1.42, ease: 'expo'}, {t: T.but1, x: 606, y: 1246, z: 1.45, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <rect x={0} y={0} width={1080} height={1920} fill="#3A2616" />
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M 0 ${300 + i * 190} L 1080 ${330 + i * 190}`} stroke="#2A1A0E" strokeWidth={6} opacity={0.6} />)}
      <Glow x={300} y={700} r={900} o={0.6} col="#FFC870" />
      <g transform="rotate(-4 540 1100)">
        <JerScroll x={180} y={760} s={1.0} t={t} cols={[{ref: 'MARK 11:13', lines: MARK_LINES, key: [4], hl: [hl]}]} />
      </g>
      <Shade lights={[{x: 520, y: 1100, r: 720}]} dark={0.45} />
    </Cam>
  );
};

/* ---------------- the disciples walking behind Him ---------------- */
const Walkers: React.FC<{t: number; x: number; y: number; s: number; dir?: 1 | -1; walking?: boolean}> = ({t, x, y, s, dir = 1, walking = true}) => (
  <g>
    <Person look={JOHN_APOSTLE} t={t} x={x - dir * 250 * s} y={y - 16 * s} scale={s * 0.96} seed={13} walking={walking} turn={0.35 * dir} expression="peaceful" />
    <Person look={ANDREW} t={t} x={x - dir * 160 * s} y={y - 6 * s} scale={s * 0.98} seed={23} walking={walking} turn={0.35 * dir} expression="peaceful" />
    <Person look={PETER_ICON} t={t} x={x - dir * 70 * s} y={y + 6 * s} scale={s} seed={33} walking={walking} turn={0.4 * dir} expression="peaceful" />
  </g>
);

/* =============================== S3 EWS: "but it was spring, and the tree was in full leaf." =============================== */
export const S3: React.FC<ShotProps> = ({t, T}) => {
  const wx = lin(230, 330, p01(t, T.but1, T.those));
  const keys: CamKey[] = [{t: T.but1, x: 540, y: 1040, z: 1.0}, {t: T.full1 - 0.1, x: 600, y: 1070, z: 1.06, ease: 'sine'}, {t: T.leaf + 0.2, x: 700, y: 1140, z: 1.2, ease: 'cubic'}, {t: T.those, x: 706, y: 1146, z: 1.22, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <SpringLand t={t} H={1020} sunX={150} sunY={640} temple={{x: 250, y: 1010, s: 0.2}} />
      <FigTree x={790} y={1430} s={0.72} t={t} seed="road" shiver={0.45 * Math.sin(Math.PI * p01(t, T.full1 - 0.05, T.full1 + 0.7))} light={-1} />
      <Walkers t={t} x={wx} y={1560} s={0.36} />
      <Christ t={t} x={wx + 26} y={1572} s={0.37} walking turn={0.4} lookX={0.6} lookY={-0.2} expr={[[-1, 'serene']]} />
    </Cam>
  );
};

/* =============================== S4 macro: "Those leaves come with little early figs." =============================== */
export const S4: React.FC<ShotProps> = ({t, T}) => {
  const figs = p01(t, T.little - 0.1, T.figs1 + 0.35);
  const keys: CamKey[] = [{t: T.those, x: 600, y: 1100, z: 1.1}, {t: T.little, x: 560, y: 1150, z: 1.16, ease: 'sine'}, {t: T.figs1 + 0.1, x: 520, y: 1240, z: 1.34, ease: 'expo'}, {t: T.this, x: 516, y: 1250, z: 1.37, ease: 'sine'}];
  const id = uidOf();
  return (
    <Cam t={t} keys={keys}>
      <defs><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={22} /></filter></defs>
      <g filter={`url(#${id}b)`}>
        <SpringLand t={t} H={1300} sunX={200} sunY={700} road={false} flowers={0} />
      </g>
      <FigBranchMacro t={t} figs={figs} />
    </Cam>
  );
};

/* =============================== S5a "This tree was all leaves…" (MCU, He looks up into the leaves) =============================== */
export const S5a: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.this, x: 560, y: 1180, z: 1.5}, {t: T.nothing, x: 560, y: 1120, z: 1.6, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <SpringLand t={t} H={1500} sunX={180} sunY={900} olives={false} road={false} />
      <FigTree x={340} y={1520} s={1.4} t={t} seed="road" light={-1} />
      <Christ t={t} x={640} y={1880} s={1.0} turn={-0.3} lookX={-0.6} lookY={-1} pitch={-0.55} expr={[[-1, 'serene'], [T.all, 'solemn']]} />
      {[[40, 760, 3.2, 150], [190, 640, 2.9, 200], [980, 700, 3.0, -150], [860, 600, 2.7, -200]].map(([lx, ly, s, r], i) =>
        <FigLeaf key={i} x={lx} y={ly} s={s} rot={r + Math.sin(t * 1.2 + i) * 3} tone={0} outline={5} />)}
    </Cam>
  );
};

/* =============================== S5b POV up into the crown: "…and nothing to eat." (empty branches, leaves rustle) =============================== */
export const S5b: React.FC<ShotProps> = ({t, T}) => {
  const rustle = 0.8 * Math.sin(Math.PI * p01(t, T.nothing - 0.05, T.nothing + 0.8));
  const keys: CamKey[] = [{t: T.nothing - 0.2, x: 540, y: 980, z: 1.12, r: -4}, {t: T.then, x: 540, y: 900, z: 1.22, r: 2, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <TimeSky tod="golden" t={t} horizon={2600} sunX={760} sunY={600} sunR={60} />
      <FigTree x={540} y={2380} s={3.3} t={t} seed="pov" shiver={rustle} light={1} wind={1.4} />
      <Glow x={760} y={600} r={420} o={0.5} col="#FFF2C8" />
    </Cam>
  );
};

/* ---------------- a "panel" of a scene for THE SPLIT (world 1080×1920 squeezed into a frame) ---------------- */
const Panel: React.FC<{x: number; y: number; k: number; clip: [number, number]; children: React.ReactNode; inner?: 'l' | 'r'}> = ({x, y, k, clip, children, inner}) => {
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <defs><clipPath id={`${id}c`}><rect x={clip[0]} y={0} width={clip[1] - clip[0]} height={1920} /></clipPath></defs>
      <rect x={clip[0] + 14} y={14} width={clip[1] - clip[0]} height={1920} fill="#000" opacity={0.3} />
      <g clipPath={`url(#${id}c)`}>{children}</g>
    </g>
  );
};
/** the fig-tree story panel: Christ beside the leafy tree on the road */
const TreeStory: React.FC<{t: number}> = ({t}) => (
  <g>
    <SpringLand t={t} H={1000} sunX={160} sunY={640} temple={{x: 300, y: 990, s: 0.2}} />
    <FigTree x={600} y={1500} s={1.15} t={t} seed="road" light={-1} />
    <Christ t={t} x={330} y={1640} s={0.62} turn={0.35} lookX={0.6} lookY={-0.6} pitch={-0.3} expr={[[-1, 'solemn']]} />
  </g>
);
/** the Temple panel / the busy court: traders at tables, buyers, the sanctuary behind */
const TradeCourt: React.FC<{t: number; tables?: boolean}> = ({t, tables = true}) => (
  <TempleCourt t={t} horizon={1060} crowd={
    <g>
      {[[220, 1170, 0.26, LEVITE, 41], [330, 1150, 0.24, GALILEAN_WOMAN, 42], [760, 1160, 0.25, PHARISEE, 43], [860, 1180, 0.27, SAMARITAN, 44], [470, 1145, 0.22, FISHERMAN, 45]].map(([x, y, s, lk, sd]) =>
        <Person key={sd as number} look={lk as Look} t={t} x={x as number} y={y as number} scale={s as number} seed={sd as number} walking={(sd as number) % 2 === 0} turn={(sd as number) % 2 ? 0.3 : -0.3} expression="neutral" />)}
      {tables && <>
        <Person look={CHANGER2} t={t} x={300} y={1520} scale={0.6} seed={71} pose="explain" turn={0.3} lookX={0.5} expression="neutral" />
        <MoneyTable x={500} y={1540} s={0.8} t={t} />
        <Person look={HERODIAN} t={t} x={700} y={1560} scale={0.62} seed={72} pose="idle" turn={-0.3} lookX={-0.5} expression="neutral" />
        <DoveCage x={880} y={1640} s={0.8} t={t} />
      </>}
    </g>} />
);

/* =============================== S6 THE SPLIT: "Then Mark does something strange. He cuts the story in half." =============================== */
export const S6: React.FC<ShotProps> = ({t, T}) => {
  const K = 0.42, PW = 1080 * K, top = 640;
  const slash = p01(t, T.cuts - 0.02, T.cuts + 0.16);
  const part = eio(p01(t, T.cuts + 0.18, T.half + 0.25));
  const grow = eo(p01(t, T.cuts + 0.4, T.half + 0.45));
  const keys: CamKey[] = [{t: T.then, x: 540, y: top + 960 * K, z: 1 / K}, {t: T.then + 0.9, x: 540, y: 1040, z: 1.0, ease: 'cubic'}, {t: T.half + 0.5, x: 540, y: 1050, z: 1.04, ease: 'sine'},
    {t: T.in, x: 540, y: top + 960 * K, z: 1 / K * 0.98, ease: 'cubic'}];
  const cx = 540 - PW / 2;
  const gap = part * (PW / 2 + 24);
  return (
    <Cam t={t} keys={keys}>
      {/* Mark's page */}
      <rect x={0} y={0} width={1080} height={1920} fill="#E6D4A8" />
      {Array.from({length: 30}).map((_, i) => <path key={i} d={`M 80 ${120 + i * 60} L 1000 ${120 + i * 60}`} stroke="#B89A68" strokeWidth={3} opacity={0.25} strokeDasharray="30 14 60 10 22 16" />)}
      <rect x={0} y={0} width={1080} height={1920} fill="#5A3A1E" opacity={0.12} />
      {/* the Temple story, slid into the middle */}
      {grow > 0 && <Panel x={540 - (PW * lin(0.55, 1, grow)) / 2} y={top + 960 * K * (1 - lin(0.55, 1, grow))} k={K * lin(0.55, 1, grow)} clip={[0, 1080]}><TradeCourt t={t} /></Panel>}
      {/* the fig tree story, cut in half and pushed apart */}
      <Panel x={cx - gap} y={top} k={K} clip={[0, 540]} inner={part > 0.02 ? undefined : 'r'}><TreeStory t={t} /></Panel>
      <Panel x={cx + gap} y={top} k={K} clip={[540, 1080]} inner={part > 0.02 ? undefined : 'l'}><TreeStory t={t} /></Panel>
      {slash > 0 && slash < 1 && <path d={`M 540 ${top - 30} L 540 ${top - 30 + (1920 * K + 60) * slash}`} stroke="#FFE07A" strokeWidth={10} strokeLinecap="round" />}
      {slash > 0 && part < 0.3 && <path d={`M 540 ${top - 30} L 540 ${top + 1920 * K + 30}`} stroke="#FFF6D0" strokeWidth={4} opacity={1 - part * 3} />}
      {/* where each piece sits in Mark 11 */}
      <Label x={540} y={top + 1920 * K + 90} text="MARK 11" t={t} at={T.strange} until={T.cuts + 0.2} size={64} col="#7A2A20" />
      <Label x={cx - gap + PW / 4} y={top + 1920 * K + 70} text={'FIG TREE\n11:12–14'} t={t} at={T.half} size={38} col="#2E4A1E" />
      <Label x={cx + gap + (PW * 3) / 4} y={top + 1920 * K + 70} text={'FIG TREE\n11:20–21'} t={t} at={T.half + 0.1} size={38} col="#2E4A1E" />
      {grow > 0.8 && <Label x={540} y={top + 1920 * K + 70} text={'TEMPLE\n11:15–19'} t={t} at={T.half + 0.25} size={38} col="#7A2A20" />}
    </Cam>
  );
};

/* ---------------- background pilgrims in the court ---------------- */
const Pilgrims: React.FC<{t: number; y?: number; s?: number}> = ({t, y = 1170, s = 1}) => (
  <g>
    {[[150, LEVITE, 41], [300, GALILEAN_WOMAN, 42], [430, FISHERMAN, 45], [760, PHARISEE, 43], [920, SAMARITAN, 44]].map(([x, lk, sd], i) =>
      <Person key={i} look={lk as Look} t={t} x={(x as number)} y={y + (i % 2) * 20 * s} scale={0.27 * s} seed={sd as number} walking={i % 2 === 0} turn={i % 2 ? 0.3 : -0.3} expression="neutral" />)}
  </g>
);

/* =============================== S7 "In the middle, Jesus overturns the Temple tables:" (anticipation → flip → slow-mo → shake) =============================== */
/* Staging (arm audit): He stands BEHIND the money-changer's table and grips its near edge with both hands a shoulder-width apart
   (no crossed forearms), dips (anticipation), heaves it up and over to the right (pivot on the far legs), lets go, stands. */
export const S7_HANDS = {
  rest: {l: [-92, -217], r: [92, -217]}, grip: {l: [-86, -246], r: [86, -246]}, lift: {l: [-100, -285], r: [104, -280]},
} as const;
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const tipAt = T.overturns + 0.18;
  const slow: [number, number] = [tipAt + 0.14, tipAt + 0.34];
  const land = tipAt + 0.5 + 0.13;
  const cx = lin(800, 640, eio(p01(t, T.in, T.overturns - 0.3)));
  const grip = p01(t, T.overturns - 0.32, T.overturns - 0.08);
  const crouch = Math.sin(Math.PI * p01(t, T.overturns - 0.08, tipAt + 0.02));
  const lift = eo(p01(t, tipAt, tipAt + 0.2));
  const rel = eio(p01(t, tipAt + 0.26, tipAt + 0.85));
  const H = S7_HANDS as unknown as Record<string, {l: [number, number]; r: [number, number]}>;
  const m = (a: [number, number], b: [number, number], k: number): [number, number] => [lin(a[0], b[0], k), lin(a[1], b[1], k)];
  const hands = grip < 0.01 || rel >= 1 ? undefined : rel > 0
    ? {l: m(H.lift.l, H.rest.l, rel), r: m(H.lift.r, H.rest.r, rel)}
    : {l: m(m(H.rest.l, H.grip.l, grip), H.lift.l, lift), r: m(m(H.rest.r, H.grip.r, grip), H.lift.r, lift)};
  const keys: CamKey[] = [{t: T.in, x: 560, y: 1250, z: 1.0}, {t: T.overturns - 0.05, x: 540, y: 1290, z: 1.06, r: 0, ease: 'sine'}, {t: tipAt + 0.14, x: 480, y: 1300, z: 1.16, r: 5, ease: 'expo'},
    {t: T.tables + 0.4, x: 470, y: 1290, z: 1.14, r: 4, ease: 'sine'}, {t: T.my, x: 468, y: 1286, z: 1.15, r: 3.5, ease: 'sine'}];
  const TS = 1.72, floor = 1745;  // table scale: top at rig-y ≈ -246 for Him (reachable, waist height)
  return (
    <Cam t={t} keys={keys} shake={[[land, 12, 0.35]]}>
      <TempleCourt t={t} horizon={1050} crowd={<Pilgrims t={t} />} />
      <Person look={CHANGER} t={t} x={300} y={1650} scale={0.78} seed={73} poses={[[-1, 'explain'], [tipAt - 0.05, 'recoil']]} turn={0.35} lookX={0.6}
        expressions={[[-1, 'neutral'], [tipAt - 0.1, 'shocked'], [land + 0.3, 'afraid']]} />
      {(['body', 'arms'] as const).map((ly) => (
        <React.Fragment key={ly}>
          <Christ t={t} x={cx} y={floor - 8 + crouch * 10} s={0.95} turn={-0.2} lookX={-0.35} lookY={0.35} pitch={0.2} walking={t < T.overturns - 0.3} hands={hands} layer={ly}
            hs={grip > 0.5 && rel < 0.5 ? {l: 'grip', r: 'grip'} : undefined} expr={[[-1, 'solemn'], [T.overturns - 0.3, 'stern']]} />
          {ly === 'body' && <MoneyTable x={650} y={floor} s={TS} sx={0.6} t={t} tipAt={tipAt} slow={slow} dir={-1} />}
        </React.Fragment>
      ))}
      <DoveCage x={960} y={1890} s={1.0} t={t} openAt={land - 0.05} n={5} />
      {t > land - 0.05 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF4D8" opacity={0.45 * (1 - p01(t, land - 0.05, land + 0.06))} />}
    </Cam>
  );
};

/* =============================== S8a "My house shall be called a house of prayer…" (low angle MCU, His quote, lips move) =============================== */
export const S8a: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.my, x: 560, y: 1150, z: 1.55}, {t: T.prayer1 + 0.2, x: 556, y: 1120, z: 1.66, ease: 'sine'}, {t: T.but2, x: 554, y: 1112, z: 1.68, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <TempleCourt t={t} horizon={1400} />
      {[0, 1, 2].map((i) => <Dove key={i} x={-80 + ((t - T.my) * (180 + i * 40) + i * 260) % 1300} y={760 + i * 70 + Math.sin(t * 2 + i) * 20} s={1.1 - i * 0.2} t={t} seed={i} />)}
      <Christ t={t} x={560} y={2000} s={1.25} pose="explain" turn={-0.15} lookX={-0.2} lookY={-0.15} pitch={-0.15}
        expr={[[-1, 'stern'], [T.house1, 'solemn']]} viseme={christLip(t)} />
    </Cam>
  );
};

/* =============================== S8b "…but you have made it a den of robbers." (MS from the side; He points at the traders) =============================== */
export const S8b: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.but2, x: 520, y: 1320, z: 1.15}, {t: T.den1 - 0.05, x: 500, y: 1300, z: 1.18, ease: 'sine'}, {t: T.robbers1 + 0.15, x: 440, y: 1240, z: 1.32, ease: 'expo'}, {t: T.a1, x: 436, y: 1236, z: 1.34, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <TempleCourt t={t} horizon={1040} crowd={<Pilgrims t={t} />} />
      <Christ t={t} x={330} y={1720} s={0.95} poses={[[-1, 'idle'], [T.made - 0.15, 'pointing']]} turn={0.35} lookX={0.6} expr={[[-1, 'stern']]} viseme={christLip(t)} />
      <Person look={CHANGER} t={t} x={830} y={1700} scale={0.86} seed={73} pose="recoil" turn={-0.4} lookX={-0.6} expression="afraid" />
      <Person look={DOVE_SELLER} t={t} x={1020} y={1740} scale={0.9} seed={74} pose="handsToCheeks" turn={-0.4} lookX={-0.7} expression="worried" />
      {/* the flipped table on its side and the scattered coins in the foreground */}
      <MoneyTable x={560} y={1900} s={1.4} sx={0.6} t={t} tipAt={-10} dir={-1} />
      {Array.from({length: 26}).map((_, i) => <ellipse key={i} cx={120 + ((i * 97) % 900)} cy={1830 + ((i * 53) % 80)} rx={12} ry={5} fill={['#E2B840', '#C8CCD2', '#C07A3E'][i % 3]} stroke={INK} strokeWidth={1.5} />)}
    </Cam>
  );
};

/* =============================== S9 SPLIT SCREEN: "A tree full of leaves, with no fruit. A Temple full of people, with no prayer." =============================== */
export const S9: React.FC<ShotProps> = ({t, T}) => {
  const w = eio(p01(t, T.a2 - 0.12, T.a2 + 0.22));           // the Temple half slides in on "a Temple"
  const id = uidOf();
  const lx = lin(0, -270, w);
  const zoom = 1 + 0.04 * p01(t, T.a1, T.den2);
  return (
    <g>
      <defs><clipPath id={`${id}L`}><rect x={0} y={0} width={lin(1080, 540, w)} height={1920} /></clipPath><clipPath id={`${id}R`}><rect x={540} y={0} width={540} height={1920} /></clipPath></defs>
      <g clipPath={`url(#${id}L)`}>
        <g transform={`translate(${540 + lx} 1000) scale(${zoom}) translate(-540 -1000)`}>
          <SpringLand t={t} H={1180} sunX={540} sunY={700} olives={false} road={false} />
          <FigTree x={540} y={1640} s={1.45} t={t} seed="split" light={1} shiver={0.5 * Math.sin(Math.PI * p01(t, T.fruit2 - 0.05, T.fruit2 + 0.6))} />
        </g>
      </g>
      {w > 0 && <g clipPath={`url(#${id}R)`}>
        <g transform={`translate(${lin(540, 0, w) + 270} 0)`}>
          <g transform={`translate(540 1000) scale(${zoom}) translate(-540 -1000)`}><TradeCourt t={t} /></g>
        </g>
      </g>}
      {w > 0 && <path d={`M ${lin(1080, 540, w)} 0 L ${lin(1080, 540, w)} 1920`} stroke="#F2D27A" strokeWidth={8} />}
    </g>
  );
};

/* =============================== S10 "'Den of robbers' was Jeremiah's line." (Jeremiah 7:11 lights up) =============================== */
const JER7 = ['“Has this house, which is called', 'by my name, become', 'a den of robbers', 'in your eyes?”', '', '', ''];
const JER8 = ['“When I would gather them,', 'declares the LORD, there are', 'no grapes on the vine,', 'no figs on the fig tree;', 'even the leaves are withered.”', '', ''];
const Desk: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={0} y={0} width={1080} height={1920} fill="#24160C" />
    {Array.from({length: 10}).map((_, i) => <path key={i} d={`M -40 ${200 + i * 180} Q 540 ${230 + i * 180 + Math.sin(i) * 20} 1120 ${210 + i * 180}`} stroke="#1A0E06" strokeWidth={5} fill="none" opacity={0.7} />)}
    <Glow x={160} y={700} r={760} o={0.75 + 0.05 * Math.sin(t * 9)} col="#FFB050" />
  </g>
);
export const S10: React.FC<ShotProps> = ({t, T}) => {
  const hl = ramp(t, T.den2 - 0.05, T.jeremiahs);
  const keys: CamKey[] = [{t: T.den2, x: 400, y: 1080, z: 1.5}, {t: T.jeremiahs, x: 420, y: 1076, z: 1.6, ease: 'sine'}, {t: T.jer2, x: 430, y: 1076, z: 1.62, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Desk t={t} />
      <JerScroll x={110} y={900} s={1.0} t={t} cols={[{ref: 'JEREMIAH 7:11', lines: JER7, key: [2], hl: [hl]}, {ref: 'JEREMIAH 8:13', lines: JER8, key: [3, 4], hl: [0, 0]}]} />
      <Shade lights={[{x: 420, y: 1100, r: 700}]} dark={0.5} />
    </Cam>
  );
};

/* =============================== S11 Jeremiah 8:13: "No figs on the fig tree… even the leaves are withered." (a leaf drops and browns) =============================== */
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const h1 = ramp(t, T.nofigs - 0.05, T.figTree + 0.45), h2 = ramp(t, T.even - 0.05, T.withered + 0.5);
  const roll = eio(p01(t, T.jer2, T.wrote + 0.3));
  const drop = eo(p01(t, T.figTree + 0.3, T.figTree + 0.95));
  const wither = ramp(t, T.leaves3, T.and3);
  const keys: CamKey[] = [{t: T.jer2, x: 430, y: 1076, z: 1.62}, {t: T.nofigs, x: 440, y: 1110, z: 1.5, ease: 'cubic'}, {t: T.withered + 0.3, x: 470, y: 1150, z: 1.58, ease: 'sine'}, {t: T.and3, x: 474, y: 1154, z: 1.6, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Desk t={t} />
      <JerScroll x={110 - 620 * roll} y={900} s={1.0} t={t} cols={[{ref: 'JEREMIAH 7:11', lines: JER7, key: [2], hl: [1]}, {ref: 'JEREMIAH 8:13', lines: JER8, key: [3, 4], hl: [h1, h2]}]} />
      {drop > 0 && <FigLeaf x={lin(820, 640, drop)} y={lin(500, 1380, drop)} s={2.1} rot={lin(-80, -20, drop) + Math.sin(drop * 8) * 14 * (1 - drop)} tone={2} wither={wither} outline={5} />}
      <Shade lights={[{x: 520, y: 1100, r: 720}]} dark={0.5} />
    </Cam>
  );
};

/* =============================== S12 SMASH CUT: "And Jeremiah's Temple burned." (Babylon, 586 BC) =============================== */
export const S12: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.and3, x: 540, y: 1100, z: 1.18, r: 6}, {t: T.burned, x: 540, y: 1060, z: 1.26, r: 7, ease: 'sine'}, {t: T.by, x: 540, y: 1040, z: 1.3, r: 7.5, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[T.and3, 9, 0.3], [T.burned, 7, 0.3]]}>
      <FirstTempleBurning t={t} fire={lin(0.55, 1, p01(t, T.and3, T.burned + 0.2))} />
      <Embers t={t} x={540} y={1300} spread={420} height={1100} n={60} wind={50} seed="b586" />
    </Cam>
  );
};

/* =============================== S13 grey dawn: "By morning, the tree was dead from the roots." (Peter points; Mark 11:20–21) =============================== */
export const S13: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.by, x: 540, y: 1180, z: 1.05}, {t: T.dead, x: 520, y: 1240, z: 1.1, ease: 'sine'}, {t: T.roots + 0.3, x: 420, y: 1560, z: 1.5, ease: 'cubic'}, {t: T.within, x: 416, y: 1570, z: 1.53, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <SpringLand t={t} H={1060} tod="overcast" sunX={160} sunY={760} grey={0.85} flowers={0.4} temple={{x: 840, y: 1052, s: 0.18}} />
      <FigTree x={400} y={1620} s={1.05} t={t} seed="road" wither={1} fall={1} roots={1} light={-1} wind={0.3} />
      <Christ t={t} x={175} y={1610} s={0.52} turn={0.4} lookX={0.7} lookY={0.2} expr={[[-1, 'solemn']]} />
      <Person look={JOHN_APOSTLE} t={t} x={1030} y={1650} scale={0.55} seed={13} turn={-0.4} lookX={-0.7} expressions={[[-1, 'concern'], [T.dead, 'wonder']]} />
      <Person look={ANDREW} t={t} x={810} y={1660} scale={0.56} seed={23} turn={-0.4} lookX={-0.7} expression="wonder" />
      <Person look={PETER_ICON} t={t} x={660} y={1720} scale={0.62} seed={33} pose="pointing" flip turn={0.65} lookX={0.9} lookY={0.3} expressions={[[-1, 'wonder'], [T.roots, 'concern']]} />
      <rect x={0} y={0} width={1080} height={1920} fill="#5A6470" opacity={0.12} />
    </Cam>
  );
};

/* =============================== S14 "Within forty years, the Temple fell," (from the Mount of Olives: the dead tree, the Temple across the valley) =============================== */
export const Counter: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  if (t < a) return null;
  const k = eio(p01(t, a, b));
  const yr = Math.round(lin(30, 70, k));
  const pop = 0.9 + 0.1 * eo((t - a) / 0.1);
  return (
    <g transform={`translate(690 1290) scale(${pop})`}>
      <text x={4} y={6} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={120} fill="#000" opacity={0.35} stroke="#000" strokeWidth={18} strokeLinejoin="round">AD {yr}</text>
      <text x={0} y={0} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={120} fill={k >= 1 ? '#FF9A4A' : '#F2D27A'} stroke={INK} strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">AD {yr}</text>
    </g>
  );
};
export const S14: React.FC<ShotProps> = ({t, T}) => {
  const fire = ramp(t, T.years, T.fell + 0.2);
  const collapse = p01(t, T.fell - 0.05, T.fell + 0.85);
  const keys: CamKey[] = [{t: T.within, x: 520, y: 1260, z: 1.2}, {t: T.fell - 0.05, x: 600, y: 1200, z: 1.45, ease: 'sine'}, {t: T.fell + 0.15, x: 640, y: 1170, z: 1.7, ease: 'expo'}, {t: T.not, x: 642, y: 1168, z: 1.74, ease: 'sine'}];
  const sky: TimeOfDay = 'golden';
  return (
    <Cam t={t} keys={keys} shake={[[T.fell, 10, 0.45]]}>
      <TimeSky tod={sky} t={t} horizon={1180} sunX={900} sunY={760} />
      <rect x={0} y={0} width={1080} height={1300} fill="#6A2A14" opacity={0.45 * fire} />
      <Ridges y={1180} layers={2} amp={90} spacing={40} near="#8A8262" haze={SKY[sky].haze} sunX={900} kind="hills" seed="olv" />
      <TempleFar x={640} y={1300} s={0.62} t={t} fire={fire} collapse={collapse} haze={SKY[sky].haze} />
      {fire > 0.2 && [420, 640, 860].map((sx, i) => <Smoke key={i} t={t} x={sx} y={1150} height={900} o={0.5 * fire} wind={50} width={70} seed={`s70${i}`} />)}
      {/* the Kidron valley and our slope */}
      <path d="M -20 1330 Q 400 1420 1100 1320 L 1100 1940 L -20 1940 Z" fill="#5E6A3A" />
      <path d="M -20 1420 Q 500 1530 1100 1460 L 1100 1940 L -20 1940 Z" fill="#6E7A44" />
      <GrassTufts x0={-20} x1={1100} y0={1450} y1={1930} n={60} t={t} seed="ol14" col="#4A5A2A" />
      {/* the dead fig tree in the foreground (bare, grey), framing the left */}
      <FigTree x={210} y={1700} s={0.95} t={t} seed="road" wither={1} fall={1} light={1} wind={0.2} roots={0.7} />
    </Cam>
  );
};

const S15Sky: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1A16" /><stop offset="0.45" stopColor="#7A3A1E" /><stop offset="0.75" stopColor="#D2702A" /><stop offset="1" stopColor="#3A2418" /></linearGradient></defs>
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${id}s)`} />
      <Glow x={700} y={1000} r={600} o={0.7} col="#FF9A3A" />
      {[160, 520, 880].map((sx, i) => <Smoke key={i} t={t} x={sx} y={1100} height={1100} o={0.6} wind={70} width={120} seed={`s15${i}`} />)}
    </g>
  );
};
/* =============================== S15 PAYOFF: "not one stone left on another." (Herodian blocks topple, one per word — cut mid-fall) =============================== */
export const S15: React.FC<ShotProps> = ({t, T}) => {
  const times = [T.not, T.one, T.stone, T.left, T.another, T.another + 0.18, T.not + 0.2, T.one + 0.15, T.stone + 0.2, T.left + 0.15, T.another + 0.1, T.another + 0.3];
  const keys: CamKey[] = [{t: T.not, x: 520, y: 960, z: 1.1, r: -3}, {t: T.another, x: 580, y: 1120, z: 1.18, r: 2, ease: 'cubic'}, {t: T.another + 1.2, x: 620, y: 1300, z: 1.26, r: 4, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[T.not + 0.3, 6, 0.25], [T.stone + 0.3, 7, 0.25], [T.another + 0.25, 8, 0.3]]}>
      <S15Sky t={t} />
      <WallTopple t={t} times={times} />
      <Embers t={t} x={540} y={1900} spread={500} height={1500} n={40} wind={60} seed="e15" />
    </Cam>
  );
};
