/* "Why doesn't God answer some prayers?" — 51.6 s. Hook H12 (contradiction: "God said no to Jesus") · S10 Bible story with a
   hidden meaning + an S11 contrast pair (Jesus 3× ↔ Paul 3×) · E6 callback + E1 loop as a HIDDEN ENDING (cut 0.45 s after
   "saved", camera still moving, loop into frame 1).
   Colour script: moonlit blue garden → warm lamplight (Paul) → dawn gold through the thorn's shadow ("grace") → blue garden
   → torch orange invading → storm-dark Golgotha → near-black tomb → gold burst → blue garden → gold Anastasis.
   Every change is keyed to a word time (prayerTimes.ts). Christ's mouth moves ONLY during His two quotes. */
import React from 'react';
import {random} from 'remotion';
import {Cam, CamKey} from '../components/Cam';
import {TexRect} from '../components/Tex';
import {Person} from '../characters/Person';
import {CHRIST, PAUL} from '../characters/cast';
import {Shade} from '../god2/God2Scenes';
import {CHRIST_CROSS, DivineLight} from '../god/GodProps';
import {CHRIST_RISEN} from '../god/GodScenes';
import {ADAM, BrokenDoors, ChainBit, EVE, Key, Lock, SarcophagusBack, SarcophagusFront} from '../jonah/JonahProps';
import {LightRays, uidOf} from '../props/Nature';
import {DustMotes} from '../props/Scenery';
import {CloudBank, Ridges, TimeSky} from '../fx/Sky';
import {Lightning, LightningFlash, lightningLevel, Rain} from '../fx/Weather';
import {Cup, GardenTomb, INK, Kneeling, WoodChest, NightGarden, OliveBranch, PaulLampFlame, PaulRoom, PrayerRock, cl, eio, eo, lin, p01} from './PrayerProps';
import {christLip, ShotProps} from './prayerTimes';

/* ---------------- the cast ---------------- */
/** St Paul as in his icons: high bald crown, dark pointed beard, long thin face, red himation over a blue-green chiton. */
export const PAUL_L = {...PAUL, robe: '#3A5A6A', robeShade: '#2A4452', sleeveColor: '#3A5A6A', himation: '#8C2A24', beard: 'pointed' as const,
  beardColor: '#3A2A1E', hair: '#3A2A1E', face: {eyeShape: 'deep' as const, eyeGap: 44, nose: 'long' as const, stache: 'full' as const, brow: 1.1, lines: true, long: 1.08}};

const ramp = (t: number, a: number, b: number) => eio(p01(t, a, b));
/* PRAYER STAGING (owner 2026-12-06: the hands-under-the-chin clasp read as "crossed arms" / "puppy dog" and made Christ look
   weak). Now, as in the classic Gethsemane image: He kneels BEHIND the rock and His clasped hands REST ON its top — body drawn
   behind the rock, arms drawn over it, elbows down at His sides. Paul rhymes it at a low wooden chest. Faces use `anguish`
   (earnest, strong: near-level knit brows, heavy lids) — never the pleading raised-brow `sad`/`concern` on Christ. */
type Hands = {l: [number, number]; r: [number, number]};
/** hands clasped on a surface whose top is at rig-y `top` (fingers of the near hand wrap the other) */
export const clasp = (top: number, sink = 0): Hands => ({l: [-20, top - sink], r: [18, top - 4 - sink]});
const CLASP_S = {l: 'fist', r: 'grip'};
/** open palms resting flat on the surface (surrender: "not as I will") */
const openOn = (top: number, sink = 0): Hands => ({l: [-80, top + 4 - sink], r: [80, top + 4 - sink]});
const mixHands = (a: Hands, b: Hands, k: number): Hands => ({l: [lin(a.l[0], b.l[0], k), lin(a.l[1], b.l[1], k)], r: [lin(a.r[0], b.r[0], k), lin(a.r[1], b.r[1], k)]});
const ROCK_TOP = -304; // rig-y of the rock's top behind which He kneels
const CHRIST_GARDEN = CHRIST;

/** Christ kneeling in prayer behind the rock (shared by every Gethsemane shot; each shot sets its own position and acting).
    open: 0 = hands clasped on the rock, 1 = palms open on the rock. */
const ChristAtRock: React.FC<{t: number; x: number; ground: number; s: number; rockX?: number; sink?: number; pitch?: number; lookX?: number; lookY?: number;
  turn?: number; expr?: [number, any][]; open?: number; eyes?: number; viseme?: string}> =
  ({t, x, ground, s, rockX, sink = 0, pitch = 0, lookX = 0, lookY = 0, turn = 0, expr = [[-1, 'anguish']], open = 0, eyes = 0, viseme = 'X'}) => {
  const hands = mixHands(clasp(ROCK_TOP, sink), openOn(ROCK_TOP, sink), eio(open));
  const hs = open > 0.5 ? {l: 'open', r: 'open'} : CLASP_S;
  const common = {look: CHRIST_GARDEN, x, ground, scale: s, t, seed: 61, sink, pitch, lookX, lookY, turn, expressions: expr, pose: 'idle' as const,
    hands, handShape: hs as any, eyesClosed: eyes, viseme};
  return (
    <g>
      <Kneeling {...common} part="body" />
      <PrayerRock x={rockX ?? x - 12 * s} y={ground + 24 * s} s={s * 1.05} />
      <Kneeling {...common} part="arms" />
    </g>
  );
};

/* =============================== S1 HOOK: "God said no to Jesus." (low angle, moon by His shoulder) =============================== */
export const S1: React.FC<ShotProps> = ({t, T}) => {
  const cover = ramp(t, T.no1 - 0.15, T.no1 + 0.55);
  const keys: CamKey[] = [{t: 0, x: 520, y: 1230, z: 1.6}, {t: T.no1 - 0.04, x: 515, y: 1240, z: 1.68, ease: 'sine'},
    {t: T.no1 + 0.22, x: 500, y: 1262, z: 1.86, ease: 'expo'}, {t: T.the, x: 498, y: 1266, z: 1.9, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <NightGarden t={t} H={1640} moon={{x: 750, y: 1345, r: 94}} cover={cover} city={{x: 760, y: 1650, s: 0.42}} trees="close" />
        <ChristAtRock t={t} x={470} ground={1720} s={0.9} pitch={-0.2} lookX={0.45} lookY={-1} />
        <OliveBranch x={-60} y={640} s={1.05} t={t} rot={-8} seed="h1" />
        <Shade lights={[{x: 470, y: 1270, r: 430}, {x: 745, y: 1350, r: 520}]} dark={0.55} />
      </Cam>
      <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={0.18 * cover} />
    </g>
  );
};

/* =============================== S2 EST: the night before the cross, in Gethsemane (EWS, high angle) =============================== */
export const S2: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.the, x: 540, y: 1000, z: 1.0}, {t: T.fell, x: 590, y: 1120, z: 1.14, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <NightGarden t={t} H={1180} moon={{x: 800, y: 330, r: 52}} city={{x: 470, y: 1175, s: 0.62}} torches={0.12 + 0.18 * p01(t, T.the, T.fell)} sleepers={{x: 150, y: 1520, s: 0.42}} />
      <ChristAtRock t={t} x={650} ground={1560} s={0.34} pitch={-0.4} lookY={-0.7} />
    </Cam>
  );
};

/* =============================== S3 He fell on His face and begged (MS, He sinks forward over His hands) =============================== */
export const S3: React.FC<ShotProps> = ({t, T}) => {
  const k = ramp(t, T.fell + 0.05, T.face + 0.35);
  const keys: CamKey[] = [{t: T.fell, x: 540, y: 1250, z: 1.32}, {t: T.face + 0.25, x: 540, y: 1330, z: 1.42, ease: 'cubic'}, {t: T.father, x: 545, y: 1325, z: 1.46, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[T.face + 0.05, 3, 0.2]]}>
      <NightGarden t={t} H={1260} moon={{x: 860, y: 380, r: 50}} city={{x: 640, y: 1265, s: 0.5}} sleepers={{x: 120, y: 1420, s: 0.55}} />
      <ChristAtRock t={t} x={560} ground={1700} s={0.9} sink={lin(0, 34, k)} pitch={lin(-0.3, 1, k)} lookY={lin(-0.5, 0.9, k)} eyes={lin(0, 1, k)} />
    </Cam>
  );
};

/* =============================== S4 "Father, if it is possible, let this cup pass from Me." (CU, the cup appears) =============================== */
export const S4: React.FC<ShotProps> = ({t, T}) => {
  const cupO = eo(p01(t, T.cup1 - 0.05, T.cup1 + 0.35));
  const keys: CamKey[] = [{t: T.father, x: 520, y: 1270, z: 2.0}, {t: T.cup1 - 0.1, x: 525, y: 1262, z: 2.06, ease: 'sine'},
    {t: T.cup1 + 0.5, x: 600, y: 1110, z: 1.5, ease: 'cubic'}, {t: T.nevertheless, x: 610, y: 1100, z: 1.54, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <NightGarden t={t} H={1500} moon={{x: 240, y: 700, r: 44}} cover={0.35} city={null} trees="close" />
      <Cup x={800} y={960} s={0.62} o={cupO} t={t} />
      <ChristAtRock t={t} x={520} ground={1790} s={1.0} pitch={-0.22} lookX={lin(0, 0.55, cupO)} lookY={-0.9} viseme={christLip(t)} />
      <OliveBranch x={1140} y={760} s={1.1} t={t} flip rot={-6} seed="h4" />
    </Cam>
  );
};

/* =============================== S5 Nevertheless, not as I will, but as You will (MS 3/4, palms open, bows, looks up serene) =============================== */
export const S5: React.FC<ShotProps> = ({t, T}) => {
  const bow = ramp(t, T.will1 - 0.2, T.will1 + 0.35) * (1 - ramp(t, T.youWill - 0.15, T.youWill + 0.4));
  // hard cut-in on "but as You will"
  const keys: CamKey[] = [{t: T.nevertheless, x: 470, y: 1250, z: 1.3}, {t: T.but - 0.04, x: 490, y: 1240, z: 1.36, ease: 'sine'},
    {t: T.but, x: 600, y: 1270, z: 1.9}, {t: T.three1, x: 600, y: 1262, z: 1.98, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <NightGarden t={t} H={1300} moon={{x: 170, y: 520, r: 46}} cover={lin(0.5, 0.15, p01(t, T.nevertheless, T.three1))} city={{x: 820, y: 1305, s: 0.5}} />
      <Cup x={260} y={860} s={0.42} o={0.75} t={t} />
      <ChristAtRock t={t} x={600} ground={1720} s={0.92} turn={-0.32} lookX={-0.4} pitch={lin(-0.2, 0.7, bow)} lookY={lin(-0.7, 0.8, bow)} eyes={0.75 * bow}
        expr={[[-1, 'anguish'], [T.youWill - 0.1, 'serene']]} viseme={christLip(t)} />
    </Cam>
  );
};

/* ---------------- the 1-2-3 tally (Matt 26:44; 2 Cor 12:8) — big numbers that pop, never boxed ---------------- */
const Tally: React.FC<{t: number; at: [number, number, number]; x: number; y: number; s?: number}> = ({t, at, x, y, s = 1}) => {
  const n = at.filter((a) => t >= a).length;
  if (n === 0) return null;
  const last = at[n - 1];
  const k = 0.88 + 0.12 * eo((t - last) / 0.12);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k})`}>
      {[0, 1, 2].map((i) => <circle key={i} cx={(i - 1) * 64} cy={110} r={16} fill={i < n ? '#FFD93B' : 'none'} stroke={i < n ? INK : '#FFD93B'} strokeWidth={5} opacity={i < n ? 1 : 0.6} />)}
      <text x={4} y={6} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={150} fill="#000" opacity={0.4}>{n}×</text>
      <text x={0} y={0} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={150} fill="#FFD93B" stroke={INK} strokeWidth={14} paintOrder="stroke">{n}×</text>
    </g>
  );
};

/* =============================== S6 Three times He prayed it (WS time-lapse: the moon crosses the sky) =============================== */
export const S6: React.FC<ShotProps> = ({t, T}) => {
  const u = p01(t, T.three1 - 0.1, T.years);
  const moon = {x: lin(170, 900, u), y: 420 - Math.sin(u * Math.PI) * 140, r: 48};
  const keys: CamKey[] = [{t: T.three1, x: 540, y: 1180, z: 1.22}, {t: T.years, x: 540, y: 1160, z: 1.12, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <NightGarden t={t * 6} H={1200} moon={moon} cover={0.5 + 0.5 * Math.sin(u * 9)} city={{x: 520, y: 1205, s: 0.58}} sleepers={{x: 130, y: 1500, s: 0.4}} />
        <ChristAtRock t={t} x={560} ground={1580} s={0.48} pitch={-0.4} lookY={-0.7} />
      </Cam>
      <Tally t={t} at={[T.three1, T.times1 + 0.12, T.prayed1]} x={760} y={1180} s={1.25} />
    </g>
  );
};

/* =============================== S7 Years later, Paul begged God three times … thorn in the flesh =============================== */
const PAUL_X = 420, PAUL_G = 1650, PAUL_S = 0.95;
const CHEST_TOP = -286;
const PaulKneel: React.FC<{t: number; hands?: Hands; handShape?: any; lookX: number; lookY: number; pitch: number; expr: [number, any][]; eyes?: number; lamp?: number}> =
  ({t, hands = clasp(CHEST_TOP), handShape = CLASP_S, lookX, lookY, pitch, expr, eyes = 0, lamp = 1}) => {
  const common = {look: PAUL_L, x: PAUL_X, ground: PAUL_G, scale: PAUL_S, t, seed: 77, turn: 0.3, pose: 'idle' as const, hands, handShape,
    lookX, lookY, pitch, expressions: expr, eyesClosed: eyes};
  return (
    <g>
      <Kneeling {...common} part="body" />
      <WoodChest x={PAUL_X} y={PAUL_G + 16 * PAUL_S} s={PAUL_S} lamp={lamp} />
      <Kneeling {...common} part="arms" />
    </g>
  );
};
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const thorn = ramp(t, T.thorn - 0.25, T.flesh + 0.6);
  // wide → hard cut-in on "three times" → pull back on "thorn" to show its shadow on the wall
  const keys: CamKey[] = [{t: T.years, x: 540, y: 1060, z: 1.04}, {t: T.three2 - 0.04, x: 530, y: 1080, z: 1.08, ease: 'sine'},
    {t: T.three2, x: 470, y: 1250, z: 1.62}, {t: T.thorn - 0.1, x: 480, y: 1240, z: 1.68, ease: 'sine'},
    {t: T.thorn + 0.35, x: 560, y: 1080, z: 1.2, ease: 'cubic'}, {t: T.same, x: 555, y: 1085, z: 1.24, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <PaulRoom t={t} thorn={thorn} />
        <PaulKneel t={t} lookX={0.5} lookY={-0.9} pitch={-0.5} expr={[[-1, 'anguish']]} />
        <PaulLampFlame t={t} />
        <Shade lights={[{x: 250, y: 1130, r: 760}, {x: 765, y: 560, r: 420}]} dark={0.42} />
      </Cam>
      <Tally t={t} at={[T.three2, T.times2 + 0.1, T.take + 0.05]} x={790} y={1240} s={1.1} />
    </g>
  );
};

/* =============================== S8 Same answer, … no. (split screen: Christ │ Paul, both 3×, both dim on "no") =============================== */
export const S8: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const no = ramp(t, T.no2 - 0.1, T.no2 + 0.4);
  const drift = p01(t, T.same, T.instead);
  return (
    <g>
      <defs>
        <clipPath id={`${id}l`}><rect x={0} y={0} width={540} height={1920} /></clipPath>
        <clipPath id={`${id}r`}><rect x={540} y={0} width={540} height={1920} /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="0.5" stopColor="#000" stopOpacity={0.85} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient>
      </defs>
      <g clipPath={`url(#${id}l)`}>
        <g transform={`translate(${270 - 600 * 1.3 - drift * 14} ${-850}) scale(1.3)`}>
          <NightGarden t={t} H={1300} moon={{x: 760, y: 700, r: 46}} cover={lin(0.2, 1, no)} city={null} trees="close" />
          <ChristAtRock t={t} x={600} ground={1720} s={0.92} pitch={lin(-0.2, 0.6, no)} lookY={lin(-0.7, 0.7, no)} eyes={0.6 * no} expr={[[-1, 'anguish'], [T.no2, 'solemn']]} />
        </g>
      </g>
      <g clipPath={`url(#${id}r)`}>
        <g transform={`translate(${810 - 420 * 1.25 + drift * 14} ${-690}) scale(1.25)`}>
          <PaulRoom t={t} thorn={1} lamp={lin(1, 0.35, no)} />
          <PaulKneel t={t} lookX={0.4} lookY={lin(-0.7, 0.6, no)} pitch={lin(-0.5, 0.6, no)} eyes={0.5 * no} lamp={lin(1, 0.35, no)} expr={[[-1, 'anguish'], [T.no2, 'solemn']]} />
          <PaulLampFlame t={t} lamp={lin(1, 0.35, no)} />
          <Shade lights={[{x: 250, y: 1130, r: lin(760, 420, no)}, {x: 765, y: 560, r: 380}]} dark={0.45} />
        </g>
      </g>
      <rect x={490} y={0} width={100} height={1920} fill={`url(#${id}s)`} />
      <g opacity={0.95}>
        <Tally t={t} at={[T.same - 0.5, T.same - 0.4, T.same - 0.3]} x={270} y={1290} s={0.6} />
        <Tally t={t} at={[T.same - 0.5, T.same - 0.4, T.same - 0.3]} x={810} y={1290} s={0.6} />
      </g>
      <rect x={0} y={0} width={1080} height={1920} fill="#000" opacity={0.22 * no} />
    </g>
  );
};

/* =============================== S9 Instead, God told him: "My grace is sufficient …" (dawn through the thorn's shadow) =============================== */
export const S9: React.FC<ShotProps> = ({t, T}) => {
  const dawn = ramp(t, T.godTold - 0.2, T.weakness + 0.3);
  const shafts = ramp(t, T.my - 0.4, T.sufficient + 0.3);
  const keys: CamKey[] = [
    {t: T.instead, x: 520, y: 1170, z: 1.2}, {t: T.my - 0.04, x: 540, y: 1140, z: 1.26, ease: 'sine'},
    {t: T.my, x: 470, y: 1215, z: 1.95}, {t: T.power - 0.04, x: 470, y: 1205, z: 2.02, ease: 'sine'},
    {t: T.power, x: 560, y: 1060, z: 1.02}, {t: T.so, x: 560, y: 1040, z: 1.08, ease: 'sine'},
  ];
  return (
    <Cam t={t} keys={keys}>
      <PaulRoom t={t} thorn={1} lamp={0.35} dawn={dawn} shafts={shafts} />
      <PaulKneel t={t} lamp={0.35}
        lookX={lin(0.2, 0.65, dawn)} lookY={lin(0.4, -0.7, ramp(t, T.godTold, T.my))} pitch={lin(0.5, -0.5, ramp(t, T.godTold, T.my))}
        expr={[[-1, 'solemn'], [T.my, 'wonder'], [T.perfect, 'serene']]} />
      <PaulLampFlame t={t} lamp={0.35} />
      <Shade lights={[{x: 250, y: 1130, r: 420}, {x: 765, y: 560, r: 420 + 900 * dawn}]} dark={lin(0.5, 0.18, dawn)} />
    </Cam>
  );
};

/* =============================== S10 So was Jesus ignored? (high angle: alone at the rock, the cup above) =============================== */
export const S10: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.so, x: 540, y: 980, z: 1.0}, {t: T.hebrews, x: 545, y: 1150, z: 1.16, ease: 'cubic'}];
  return (
    <Cam t={t} keys={keys}>
      <NightGarden t={t} H={1040} moon={{x: 820, y: 300, r: 48}} cover={0.85} city={{x: 470, y: 1045, s: 0.55}} sleepers={{x: 170, y: 1420, s: 0.36}} />
      <Cup x={560} y={1110} s={0.3} o={0.7} t={t} />
      <ChristAtRock t={t} x={560} ground={1500} s={0.4} pitch={-0.3} lookY={-0.6} />
    </Cam>
  );
};

/* =============================== S11 Hebrews 5:7 — loud cries and tears … and He was heard =============================== */
const S11X = 540, S11G = 1790, S11S = 1.0;
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const heard = ramp(t, T.heard - 0.06, T.heard + 0.2);   // the light breaks through ON the word (a quick change, not a slow fade)
  const tear = p01(t, T.tears - 0.7, T.tears + 0.9);
  // hard cut-in to His eyes on "loud cries", then the pull back as the light breaks through on "heard"
  const keys: CamKey[] = [{t: T.hebrews, x: 560, y: 1265, z: 2.05}, {t: T.loud - 0.04, x: 558, y: 1263, z: 2.12, ease: 'sine'},
    {t: T.loud, x: 585, y: 1300, z: 2.7}, {t: T.heard - 1.1, x: 580, y: 1302, z: 2.8, ease: 'sine'},
    {t: T.heard - 0.15, x: 560, y: 1150, z: 1.25, ease: 'cubic'}, {t: T.yet, x: 560, y: 1140, z: 1.3, ease: 'sine'}];
  // the tear (one, catching the moonlight) runs down His right cheek — head-local coordinates
  const tx = S11X - 50, ty = S11G + KNEEL_D - 520 + tear * 70;
  return (
    <Cam t={t} keys={keys}>
      <NightGarden t={t} H={1450} moon={{x: 860, y: 640, r: 46}} cover={1 - heard} beam={heard} city={null} trees="close" />
      <ChristAtRock t={t} x={S11X} ground={S11G} s={S11S} turn={0.18} pitch={lin(-0.15, -0.25, heard)} lookX={0.2} lookY={-0.8}
        expr={[[-1, 'anguish'], [T.heard, 'serene']]} />
      <OliveBranch x={-80} y={820} s={1.1} t={t} rot={-10} seed="h11" />
      {tear > 0 && tear < 1 && <g opacity={Math.sin(tear * Math.PI)}>
        <path d={`M ${tx} ${ty - 14} Q ${tx + 9} ${ty + 2} ${tx} ${ty + 8} Q ${tx - 9} ${ty + 2} ${tx} ${ty - 14} Z`} fill="#DDE8FF" opacity={0.85} />
        <circle cx={tx - 2} cy={ty} r={2.5} fill="#fff" />
        <path d={`M ${tx} ${ty - 16} L ${tx} ${ty - 16 - tear * 60}`} stroke="#DDE8FF" strokeWidth={3} opacity={0.35} />
      </g>}
    </Cam>
  );
};
const KNEEL_D = 104;

/* =============================== S12 Yet hours later (torches) → they nailed Him to a cross (Golgotha, storm) =============================== */
export const S12a: React.FC<ShotProps> = ({t, T}) => {
  const torch = ramp(t, T.yet - 0.1, T.they);
  const keys: CamKey[] = [{t: T.yet, x: 560, y: 1230, z: 1.32}, {t: T.they, x: 600, y: 1225, z: 1.42, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <NightGarden t={t} H={1300} moon={{x: 200, y: 520, r: 46}} cover={0.3} torch={torch} city={{x: 820, y: 1305, s: 0.5}} torches={1} />
      <ChristAtRock t={t} x={540} ground={1720} s={0.92} turn={lin(0, 0.4, torch)} lookX={lin(0, 0.9, torch)} lookY={lin(-0.5, 0, torch)} pitch={lin(-0.2, 0, torch)}
        expr={[[-1, 'serene'], [T.hours, 'solemn']]} />
    </Cam>
  );
};
/** the Crucifixion under the storm (Matt 27:45): a plain wooden cross with the title board (John 19:19), Christ with His head
    bowed — the same reverent, non-graphic figure as the God video; dimmed by a hue-neutral Shade, lit from the break behind. */
const StormCross: React.FC<{t: number; x: number; y: number; k: number}> = ({t, x, y, k}) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-26} y={-1290} width={52} height={1290} fill="#5A3A22" stroke={INK} strokeWidth={8} />
    <TexRect x={-26} y={-1290} w={52} h={1290} name="wood" s={0.6} blend="multiply" o={0.5} />
    {/* the crossbeam carries the arms: wide enough for the hands, at wrist height (fixed 2026-12-06) */}
    <rect x={-610} y={-818} width={1220} height={52} fill="#5A3A22" stroke={INK} strokeWidth={8} />
    <TexRect x={-610} y={-818} w={1220} h={52} name="wood" s={0.6} blend="multiply" o={0.5} />
    <rect x={-104} y={-1236} width={208} height={54} fill="#D8CCB0" stroke={INK} strokeWidth={6} />
    <path d="M -80 -1214 L 80 -1214 M -70 -1198 L 60 -1198" stroke="#5A4A3A" strokeWidth={5} opacity={0.6} />
    <Person look={CHRIST_CROSS} x={0} y={-230} scale={1.29} t={t} seed={61} pose="cross" eyesClosed={1} tilt={14} expression="repose" />
  </g>
);
export const S12b: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const L = T.nailed + 0.02;
  const lv = lightningLevel(t, L, 'pr1');
  const keys: CamKey[] = [{t: T.they, x: 540, y: 1150, z: 1.08, r: -7}, {t: T.nailed - 0.03, x: 540, y: 1140, z: 1.12, r: -7, ease: 'sine'},
    {t: T.nailed + 0.25, x: 540, y: 1100, z: 1.28, r: -6, ease: 'expo'}, {t: T.god3, x: 540, y: 1096, z: 1.31, r: -6, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys} shake={[[L, 12, 0.35]]}>
        <TimeSky tod="storm" t={t} horizon={1400} />
        {/* a pale break in the storm behind the cross (darkness all around, Matt 27:45) */}
        <defs><radialGradient id={`${id}br`}><stop offset="0" stopColor="#D8D0C0" stopOpacity={0.8} /><stop offset="0.45" stopColor="#A8A4A0" stopOpacity={0.4} /><stop offset="1" stopColor="#A8A4A0" stopOpacity={0} /></radialGradient></defs>
        <ellipse cx={560} cy={1020} rx={620} ry={520} fill={`url(#${id}br)`} />
        <rect x={-300} y={-300} width={1680} height={1700} fill="#E8EEFF" opacity={lv * 0.35} />
        <CloudBank tod="storm" t={t} y={380} n={6} s={1.6} wind={16} depth={0.2} seed="pc1" />
        <CloudBank tod="storm" t={t} y={620} n={5} s={1.0} wind={10} depth={0.5} seed="pc2" o={0.75} />
        <Lightning t={t} at={L} x={880} yTop={240} yBottom={1150} seed="pr1" width={5} />
        <Ridges y={1440} layers={2} amp={90} spacing={30} near="#1A1E24" haze="#56626A" sunX={540} kind="hills" seed="pg" />
        <path d="M -300 1760 Q 160 1680 540 1660 Q 920 1680 1380 1760 L 1380 2400 L -300 2400 Z" fill="#17130F" stroke={INK} strokeWidth={6} />
        {[[260, 1700, 34], [820, 1690, 28], [680, 1672, 18], [380, 1676, 22]].map(([rx, ry, r], i) => <path key={i} d={`M ${rx - r} ${ry} Q ${rx} ${ry - r * 1.1} ${rx + r} ${ry} Z`} fill="#0E0B09" />)}
        <StormCross t={t} x={540} y={1700} k={0.62} />
        <Shade lights={[{x: 560, y: 1040, r: 620}]} dark={0.42} />
        <Rain t={t} amount={0.5} wind={14} layers={3} seed="pgr" o={0.6} />
      </Cam>
      <LightningFlash t={t} at={L} seed="pr1" strength={0.5} />
    </g>
  );
};

/* =============================== S13–S14 the tomb: shut ("from death") → opened, light bursting out ("out of it") =============================== */
export const S13: React.FC<ShotProps> = ({t, T}) => {
  const roll = ramp(t, T.god3 + 0.05, T.death + 0.35);
  const keys: CamKey[] = [{t: T.god3, x: 540, y: 1180, z: 1.1}, {t: T.he3, x: 545, y: 1200, z: 1.18, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[T.death + 0.33, 6, 0.3]]}>
      <GardenTomb t={t} roll={roll} />
      <rect x={-300} y={-300} width={1680} height={2520} fill="#000" opacity={0.08} />
    </Cam>
  );
};
export const S14: React.FC<ShotProps> = ({t, T}) => {
  const roll = 1 - ramp(t, T.he3 + 0.1, T.out + 0.25);
  const light = ramp(t, T.out - 0.25, T.out + 0.35);
  const flash = t > T.out && t < T.out + 0.1 ? 1 - (t - T.out) / 0.1 : 0;
  const keys: CamKey[] = [{t: T.he3, x: 545, y: 1200, z: 1.18}, {t: T.out - 0.03, x: 548, y: 1205, z: 1.22, ease: 'sine'}, {t: T.out + 0.22, x: 556, y: 1215, z: 1.36, ease: 'expo'}, {t: T.let2, x: 556, y: 1218, z: 1.38, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys} shake={[[T.out, 8, 0.3]]}>
        <GardenTomb t={t} roll={roll} light={light} dawn={0.85 * light} />
        <DustMotes t={t} x0={300} x1={820} y0={1000} y1={1500} n={22} o={light} />
      </Cam>
      {flash > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF4D0" opacity={0.85 * flash} />}
    </g>
  );
};

/* =============================== S15 "Let this cup pass from Me." (callback: from the side, the cup ahead of Him) =============================== */
export const S15: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.let2, x: 600, y: 1210, z: 1.42}, {t: T.it4, x: 590, y: 1190, z: 1.52, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <NightGarden t={t} H={1380} moon={{x: 1000, y: 560, r: 46}} cover={0.55} city={{x: 260, y: 1385, s: 0.5}} trees="close" />
      <Cup x={330} y={900} s={0.55} o={1} t={t} />
      <ChristAtRock t={t} x={720} ground={1740} s={0.95} turn={-0.6} lookX={-0.75} lookY={-0.8} pitch={-0.22} viseme={christLip(t)} />
      <OliveBranch x={1180} y={640} s={1.0} t={t} flip rot={8} seed="h15" />
    </Cam>
  );
};

/* =============================== S16 It didn't. (He rises to His feet; the cup is still there; torchlight behind) =============================== */
export const S16: React.FC<ShotProps> = ({t, T}) => {
  const rise = ramp(t, T.it4 + 0.05, T.didnt + 0.45);
  const keys: CamKey[] = [{t: T.it4, x: 560, y: 1330, z: 1.5}, {t: T.and5, x: 560, y: 1150, z: 1.38, ease: 'cubic'}];
  return (
    <Cam t={t} keys={keys}>
      <NightGarden t={t} H={1560} moon={{x: 180, y: 900, r: 44}} cover={0.6} torch={0.75} city={null} trees="close" />
      <Cup x={240} y={1090} s={0.5} o={1} t={t} />
      <Person look={CHRIST_GARDEN} x={600} y={lin(2160, 1900, rise)} scale={1.0} t={t} seed={61} turn={0.15} lookX={0.4} lookY={lin(-0.3, 0, rise)} pitch={lin(0.4, 0, rise)}
        expressions={[[-1, 'serene'], [T.didnt, 'solemn']]} pose="idle"
        hands={{l: [-104, -218], r: [104, -218]}} handShape={{l: 'relaxed', r: 'relaxed'}} />
    </Cam>
  );
};

/* =============================== S17 And that "no" is the reason you can be saved (the Anastasis) =============================== */
export const S17: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const lift = eio(p01(t, T.and5 - 0.1, T.saved + 0.2));
  const stomp = t > T.and5 && t < T.and5 + 0.4 ? Math.sin((t - T.and5) * 50) * 8 * (1 - (t - T.and5) / 0.4) : 0;
  const flash = t >= T.and5 && t < T.and5 + 0.07 ? 1 : 0;
  const CX = 540, CY = 1560, SC = 0.95, SA = 0.74;
  const adam = {x: 250, y: lin(1840, 1660, lift)};   // they end LOW so His arms reach down to their wrists (no chicken-wing)
  const eve = {x: 830, y: lin(1840, 1660, lift)};
  const adamHand: [number, number] = [adam.x + 232 * SA, adam.y - 500 * SA];
  const eveHand: [number, number] = [eve.x - 232 * SA, eve.y - 500 * SA];
  const toLocal = (p: [number, number], dx: number): [number, number] => [(p[0] + dx - CX) / SC, (p[1] + 14 - CY) / SC];
  // a push-in beat on "reason" (keeps a visible change every ~1.5 s through the payoff), then the rise to "saved"
  const keys: CamKey[] = [{t: T.and5, x: 540, y: 1050, z: 1.3}, {t: T.reason - 0.06, x: 540, y: 1030, z: 1.2, ease: 'cubic'},
    {t: T.reason + 0.2, x: 540, y: 1060, z: 1.34, ease: 'expo'}, {t: T.saved - 0.1, x: 540, y: 1000, z: 1.14, ease: 'cubic'}, {t: T.end + 0.5, x: 540, y: 960, z: 1.1, ease: 'sine'}];
  const items = Array.from({length: 10}).map((_, i) => ({kind: i % 3, x: 540 + (random(`pax${i}`) - 0.5) * 760, y: 1660 + random(`pay${i}`) * 160, r: random(`par${i}`) * 360}));
  return (
    <g>
      <Cam t={t} keys={keys} shake={[[T.and5, 8, 0.35]]}>
        <defs><linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B88A30" /><stop offset="0.45" stopColor="#E8C46E" /><stop offset="0.75" stopColor="#F6E2AE" /><stop offset="1" stopColor="#F2D898" /></linearGradient></defs>
        <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id}sky)`} />
        <LightRays x={540} y={1150} opacity={0.5} t={t} color="#FFF6D8" spread={1.4} />
        {[-1, 1].map((sd) => (
          <g key={sd} transform={sd > 0 ? 'translate(1080 0) scale(-1 1)' : ''}>
            {[[-300, 70, 640, 200], [-300, 150, 770, 210], [-300, 210, 910, 220], [-300, 250, 1060, 240]].map(([x0, x1, y0, h], k) => (
              <g key={k}>
                <path d={`M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 46} ${y0 + h} L ${x0} ${y0 + h} Z`} fill={k % 2 ? '#A88C62' : '#B09468'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
                <path d={`M ${x0} ${y0} L ${x1} ${y0} L ${x1 + 6} ${y0 + 18} L ${x0} ${y0 + 18} Z`} fill="#F2E2B0" />
              </g>
            ))}
          </g>
        ))}
        <path d="M -300 1300 Q 200 1180 540 1200 Q 880 1180 1380 1300 L 1380 2400 L -300 2400 Z" fill="#6E5A44" stroke={INK} strokeWidth={8} />
        <path d="M 60 2400 L 90 1480 Q 200 1300 540 1290 Q 880 1300 990 1480 L 1020 2400 Z" fill="#120C0A" />
        <DivineLight x={CX} y={CY - 470} s={1.15} o={1.2} t={t} />
        <SarcophagusBack x={250} y={1640} s={0.85} lidSide={-1} />
        <SarcophagusBack x={830} y={1640} s={0.85} lidSide={1} />
        <defs><clipPath id={`${id}tc`}><rect x={-300} y={-400} width={1680} height={2040} /></clipPath></defs>
        <g clipPath={`url(#${id}tc)`}>
          <Person look={ADAM} x={adam.x} y={adam.y} scale={SA} t={t} seed={141} lookX={0.6} lookY={-0.4} expressions={[[-1, 'awe'], [T.saved, 'relief']]} pose="reach" />
          <Person look={EVE} flip x={eve.x} y={eve.y} scale={SA} t={t} seed={142} lookX={-0.6} lookY={-0.4} expressions={[[-1, 'awe'], [T.saved, 'relief']]} pose="reach" />
        </g>
        <SarcophagusFront x={250} y={1630} s={0.85} />
        <SarcophagusFront x={830} y={1630} s={0.85} />
        <BrokenDoors x={540} y={1650 + stomp} s={0.85} />
        {items.map((it, i) => (it.kind === 0 ? <Key key={i} x={it.x} y={it.y} r={it.r} /> : it.kind === 1 ? <Lock key={i} x={it.x} y={it.y} r={it.r} /> : <ChainBit key={i} x={it.x} y={it.y} r={it.r} />))}
        <Person look={CHRIST_RISEN} x={CX} y={CY + stomp * 0.5} scale={SC} t={t} seed={61} lookY={0.1} expressions={[[-1, 'solemn'], [T.saved, 'gentle']]}
          hands={{l: toLocal(adamHand, -18), r: toLocal(eveHand, 18)}} />
        <DustMotes t={t} x0={200} x1={880} y0={700} y1={1500} n={24} o={0.6} />
      </Cam>
      {flash > 0 && <rect x={0} y={0} width={1080} height={1920} fill="#FFF6DA" opacity={0.8} />}
    </g>
  );
};

export {cl};
