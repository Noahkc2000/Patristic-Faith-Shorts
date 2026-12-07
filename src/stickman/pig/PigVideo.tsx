/* STICKMAN VIDEOS — "The War Over One Pig" (San Juan Island, 1859–1872). Voice: the owner's PVC ("Told By Noah-Me"),
   tightened. Script: voiceover/scripts/stick_pig.txt; claim ledger: scripts_library/044_war_over_one_pig.md.
   Every shot is keyed to the STT word timings (src/data/stick_pig_words.json). House style: the Clock = the ARMS COUNTER
   (MEN · WARSHIPS · SHOTS, "OVER: 1 PIG"), 5 Decision stamps (one grade: "Reasonable." ✓), 3 Receipts, one silence drop
   after "war.", a Clock-wrap loop (the final count = frame 1's numbers on the same standoff picture).
   Claims on screen: June 1859, American farmer Lyman Cutlar shot a Hudson's Bay Company black boar in his potato patch;
   he offered $10, the HBC asked $100; British officials threatened arrest; Capt. George Pickett landed with 64 men of the
   9th Infantry (July 27); Gov. James Douglas sent HMS Tribune, then HMS Satellite + Plumper; late August: 461 Americans,
   14 cannons vs five British warships and 2,140 men; Rear Adm. Baynes refused to fight "over a squabble about a pig";
   joint occupation (English Camp / American Camp) for 12 years; the garrisons celebrated each other's holidays;
   Kaiser Wilhelm I's award (Berlin, 21 Oct 1872) gave the islands to the US (the Haro Strait line). No shots were fired
   between the two sides. The pig is never shown hurt: a smoke puff off-screen, then only its portrait. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Stick, stickMetrics, INK, type Pt, type Expr, type Look} from '../Stick';
import {StickCaptions, type Word} from '../StickCaptions';
import words from '../../data/stick_pig_words.json';
import {clamp, ease, easeOut, ramp, camAt, shakeAt, Cam, whipIn} from '../surgeon/kit';
import {Stamps, Receipts, Labels, track, type Decision, type Receipt, type LabelDef} from '../bats/BatsHUD';
import {CUTLAR, GRIFFIN, OFFICIAL_1, OFFICIAL_2, SETTLER, PICKETT, US_1, US_2, US_3, MARINE_1, MARINE_2, SAILOR_RN, DOUGLAS, BAYNES, BAYNES_IN, KAISER} from './cast';
import {Pig, PigPortrait, WavingFlag, Warship, Rowboat, FieldCannon, Tent, Earthwork, Rifle, BangPuff, RailFence, PotatoRow, LogCabin, CompanySign, Sheep, GoldCoin, Balance, Manacles, Bunting, TinCup, Quill} from './PigProps';
import {SeaBackdrop, Meadow, FirLine, ArmsCounter, IslandMap, PalaceRoom, Desk, Plate} from './PigSets';
import parlourCams from '../../data/stick_parlour_cams.json';

const W = words as Word[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const w = (word: string, after = 0) => W.find((x) => norm(x.word) === word && x.start >= after - 0.001)?.start ?? 0;
const we = (word: string, after = 0) => W.find((x) => norm(x.word) === word && x.start >= after - 0.001)?.end ?? 0;
/** captions: money and big numbers written the way a viewer reads them */
const CAP_WORDS: Word[] = W.map((x) => {
  const n = norm(x.word);
  const tail = x.word.match(/[.,]$/)?.[0] ?? '';
  if (n === '2600') return {...x, word: '2,600' + tail};
  if (n === '100') return {...x, word: '$100' + tail};
  if (n === '10') return {...x, word: '$10'};
  return x;
});

const LAST = W[W.length - 1].end;
export const PIG_END = LAST + 0.4; // cut 0.4 s after the last "pig.", camera still moving
export const PIG_FRAMES = Math.round(PIG_END * 30);

/** world position of a body-unit point on a character standing at (x, y) with scale s (and back) */
const toB = (x: number, y: number, s: number, q: Pt, flip = false): Pt => [((q[0] - x) / s) * (flip ? -1 : 1), (q[1] - y) / s];
/** world y of a character's head centre */
const headY = (L: Look, y: number, s: number) => y + stickMetrics(L).headY * s;

// ───────────── shot boundaries (hard cuts ~2 frames before a line's first word) ─────────────
const T = {
  h2: w('five') - 0.06,
  h3: w('one') - 0.06,
  june: w('that') - 0.06,
  map: w('on', 6) - 0.06,
  farmer: w('an', 8.5) - 0.06,
  shoot: w('he', 11.4) - 0.06,
  company: w('it', 12.4) - 0.06,
  money: w('he', 14) - 0.06,
  arrest: w('british', 16.5) - 0.06,
  settlers: w('the', 18.9) - 0.06,
  landing: w('64') - 0.1,
  douglas: w('britain', 21.9) - 0.06,
  ships: w('then', 23.4) - 0.06,
  camp: w('by') - 0.06,
  cannons: w('14', 27.9) - 0.1,
  fleet: w('against') - 0.06,
  bmen: w('and', 31.3) - 0.06,
  hinge: w('one', 33) - 0.06,
  drop: we('war', 34.6) + 0.04,
  admiral: w('a', 35.2) - 0.06,
  refuse: w('he', 36.8) - 0.06,
  reasonable: w('reasonable') - 0.06,
  camps: w('for', 40.5) - 0.06,
  holidays: w('they', 43.6) - 0.06,
  kaiser: w('in', 45.3) - 0.06,
  award: w('america', 48.3) - 0.06,
  final: w('final') - 0.06,
  f2: w('five', 52) - 0.06,
  f3: w('zero') - 0.06,
  f4: w('one', 54.6) - 0.06,
};

// ───────────── the Clock (arms counter), stamps, receipts, labels ─────────────
const MEN: [number, number][] = [[0, 0], [0.15, 2600], [T.june + 0.02, 0], [w('64') + 0.05, 64], [w('461') + 0.1, 461], [w('2000') + 0.05, 2600]];
const MEN_DUR: number[] = [0, 1.0, 0.25, 0.4, 1.1, 0.8];
const SHIPS: [number, number][] = [[0, 0], [w('five') + 0.02, 5], [T.june + 0.02, 0], [w('warship', 22.7) + 0.05, 1], [w('more', 24) - 0.05, 3], [w('five', 29.8) + 0.02, 5]];
const SHOTS_ON = (t: number) => (t < T.june || t >= w('one', 33) + 0.08);
const PIG_BUMPS = [w('pig'), w('pig', 5.5), w('pig', 54.9)];
const DECISIONS: Decision[] = [
  {t: w('shoots'), n: 1, line: 'SHOOT THE PIG'},
  {t: w('threaten'), n: 2, line: 'THREATEN ARREST'},
  {t: w('call'), n: 3, line: 'CALL IN THE ARMY'},
  {t: w('sends'), n: 4, line: 'SEND A WARSHIP'},
  {t: w('not', 37), n: 5, line: 'REFUSE TO FIGHT', grade: {t: w('reasonable') + 0.05, good: true}},
];
const RECEIPTS: Receipt[] = [
  {t: w('100') + 0.15, dur: 2.3, top: '1859', main: '$10 OFFERED · $100 ASKED', sub: "for the Hudson's Bay Co. boar"},
  {t: w('cannons') + 0.05, dur: 2.2, top: 'AUGUST 1859', main: '461 MEN · 14 CANNONS', sub: 'U.S. Army, American Camp'},
  {t: w('squabble') + 0.05, dur: 2.2, top: 'ADM. BAYNES · 1859', main: '"A SQUABBLE ABOUT A PIG"', sub: 'refused to start a war'},
];
const LABELS: LabelDef[] = [
  {t0: T.june, t1: T.june + 0.95, text: '◀◀ JUNE 1859', x: 540, y: 600, kind: 'tag', rot: -2},
  {t0: T.june + 0.95, t1: T.map, text: 'SAN JUAN ISLAND', sub: 'JUNE 1859', x: 540, y: 600},
  {t0: w('farmer') - 0.04, t1: T.shoot, text: 'LYMAN CUTLAR', sub: 'AMERICAN FARMER', x: 540, y: 560, kind: 'name'},
  {t0: w('british', 13) - 0.04, t1: T.money, text: 'CHARLES GRIFFIN', sub: "HUDSON'S BAY CO.", x: 640, y: 560, kind: 'name'},
  {t0: w('officials') - 0.04, t1: w('threaten') - 0.05, text: 'BRITISH OFFICIALS', x: 640, y: 560, kind: 'name'},
  {t0: w('64') + 0.1, t1: T.douglas, text: 'CAPT. GEORGE PICKETT', sub: 'U.S. ARMY · 64 MEN', x: 560, y: 600, kind: 'name'},
  {t0: w('britain', 21.9), t1: w('sends') - 0.05, text: 'GOV. JAMES DOUGLAS', sub: 'BRITISH COLONY', x: 540, y: 600, kind: 'name'},
  {t0: w('late') - 0.04, t1: T.cannons, text: 'LATE AUGUST 1859', x: 540, y: 600, kind: 'tag', rot: -2},
  {t0: w('admiral') - 0.04, t1: T.refuse, text: 'REAR ADM. R. L. BAYNES', sub: 'ROYAL NAVY', x: 540, y: 600, kind: 'name'},
  {t0: w('1872') - 0.03, t1: w('german') - 0.05, text: '1872', x: 540, y: 650, kind: 'big', rot: -3},
  {t0: w('german') - 0.04, t1: T.award, text: 'KAISER WILHELM I', sub: 'ASKED TO DECIDE', x: 540, y: 600, kind: 'name'},
];

// ───────────── shared sets ─────────────
const FARM_TOP = (x: number) => 980 + Math.sin(x / 210) * 18;
/** Cutlar's farm in June: the strait + Olympics behind, firs, his log cabin, a rail fence, potato rows. */
const FarmSet: React.FC<{t: number; id: string; patch?: boolean; pigInPatch?: React.ReactNode}> = ({t, id, patch = true, pigInPatch}) => (
  <g>
    <SeaBackdrop t={t} tod="day" horizon={800} sunX={860} seed={id} />
    <Meadow t={t} top={FARM_TOP} col="#86A452" dark="#5E7E38" seed={3} tufts={70} />
    <FirLine y={990} x0={-120} x1={360} s={0.6} t={t} seed={4} />
    <FirLine y={995} x0={820} x1={1200} s={0.5} t={t} seed={9} />
    <LogCabin x={230} y={1130} s={0.55} t={t} />
    <RailFence x0={-80} x1={1160} y={1290} s={0.7} />
    {patch && (
      <g>
        <PotatoRow x={-60} y={1420} w={1200} s={0.75} t={t} seed={1} />
        <PotatoRow x={-80} y={1560} w={1240} s={0.9} t={t} seed={2} dug={6} />
        {pigInPatch}
        <PotatoRow x={-100} y={1730} w={1280} s={1.05} t={t} seed={3} />
        <PotatoRow x={-120} y={1920} w={1320} s={1.2} t={t} seed={4} />
      </g>
    )}
  </g>
);

const STAND_TOP = (x: number) => (x < 360 ? 1090 + x * 0.06 : x < 700 ? 1112 + (x - 360) * 0.55 : 1300 + (x - 700) * 0.03);
const SHIP_SPOTS: [number, number, number, 1 | 2][] = [[600, 960, 0.2, 1], [800, 975, 0.22, 2], [1000, 990, 0.24, 1], [690, 1060, 0.3, 1], [920, 1110, 0.34, 1]];
const US_LINE: [Look, number, number][] = [[US_1, 70, 1.0], [PICKETT, 160, 1.02], [US_2, 250, 0.98], [US_3, 340, 1.0]];
/** THE STANDOFF (frame 1 + the final count): the American earthwork with cannons and soldiers on the left bluff, five
    British warships on Griffin Bay, the pig's portrait on its easel between them. Golden hour. */
const Standoff: React.FC<{t: number; ports?: number; bird?: number; grey?: number}> = ({t, ports = 1, bird = 0}) => (
  <g>
    <SeaBackdrop t={t} tod="golden" horizon={880} sunX={880} sunY={560} seed="sd" />
    {SHIP_SPOTS.map(([x, y, s, d], i) => <Warship key={i} x={x} y={y} s={s} t={t} id={'sd' + i} decks={d} ports={ports} smoke={i % 2 === 0} />)}
    <Meadow t={t} top={STAND_TOP} col="#9AA650" dark="#6A7A38" seed={7} tufts={50} />
    <WavingFlag x={22} y={1110} t={t} kind="us" id="sdF" pole={330} W={130} />
    {US_LINE.map(([L, x, h], i) => (
      <Stick key={i} look={L} x={x} y={1190} scale={0.4 * h} t={t} seed={30 + i} expression={i === 1 ? 'determined' : 'worried'} pose="idle" lookX={0.7} turn={0.35} shadow={false} />
    ))}
    <Earthwork x={190} y={1250} w={420} h={100} />
    <FieldCannon x={120} y={1152} s={0.42} />
    <FieldCannon x={300} y={1158} s={0.42} bird={bird} t={t} />
    <PigPortrait x={540} y={1330} s={0.55} t={t} />
  </g>
);

/** A bay with ships (for "then two more", "five British warships"). */
const Bay: React.FC<{t: number; tod: 'day' | 'overcast' | 'golden'; ships: {x: number; y: number; s: number; d?: 1 | 2; enter?: number}[]; ports?: number; id: string}> = ({t, tod, ships, ports = 0, id}) => (
  <g>
    <SeaBackdrop t={t} tod={tod} horizon={860} sunX={300} seed={id} />
    {ships.map((sp, i) => {
      const k = sp.enter === undefined ? 1 : easeOut((t - sp.enter) / 0.9);
      return <Warship key={i} x={sp.x + (1 - k) * 900} y={sp.y} s={sp.s} t={t} id={id + i} decks={sp.d ?? 1} ports={ports} />;
    })}
    <Meadow t={t} top={(x) => 1560 + Math.sin(x / 160) * 20 - x * 0.04} col="#7E8E46" dark="#5A6A30" seed={11} tufts={30} />
  </g>
);

// ───────────── the shots ─────────────
/** Frame 1: the whole standoff, then a punch into the American line on "armed men". */
const S_Hook: React.FC<{t: number}> = ({t}) => {
  const am = w('armed');
  const c = camAt([{t: 0, z: 1.0, x: 540, y: 960}, {t: am - 0.05, z: 1.06, x: 520, y: 980}, {t: am + 0.22, z: 1.7, x: 230, y: 1020, ease: 'expo'}, {t: T.h2, z: 1.76, x: 240, y: 1016}], t);
  return <Cam c={c} shake={shakeAt(t, 0.02, 8, 0.3)}><Standoff t={t} ports={0} /></Cam>;
};
/** "Five warships," — the bay, gunports swing open. */
const S_H2: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.h2, z: 1.75, x: 800, y: 1010}, {t: T.h3, z: 1.85, x: 840, y: 1005}], t);
  return <Cam c={c}><Standoff t={t} ports={ramp(t, w('warships') - 0.1, w('warships') + 0.3)} /></Cam>;
};
/** "One pig." — the smash into the portrait. */
const S_H3: React.FC<{t: number}> = ({t}) => {
  const pg = w('pig');
  const c = camAt([{t: T.h3, z: 1.5, x: 540, y: 1110}, {t: pg - 0.03, z: 1.6, x: 540, y: 1108}, {t: pg + 0.18, z: 2.7, x: 540, y: 1120, ease: 'expo'}, {t: T.june, z: 2.78, x: 540, y: 1118}], t);
  return <Cam c={c} shake={shakeAt(t, pg + 0.1, 12, 0.3)}><Standoff t={t} ports={1} /></Cam>;
};

/** "That June, it is just a pig." — WHIP back: a sunny farm, the black boar trots past, happy. */
const S_June: React.FC<{t: number}> = ({t}) => {
  const px = 160 + (t - T.june) * 190;
  const c = camAt([{t: T.june, z: 1.25, x: 380, y: 1260}, {t: T.map, z: 1.3, x: 560, y: 1250}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.june, -1)}>
      <Cam c={c}>
        <FarmSet t={t} id="jn" patch={false} />
        <PotatoRow x={-60} y={1420} w={1200} s={0.75} t={t} seed={1} />
        <Pig x={px} y={1520} s={0.62} t={t} trot={2.2} />
        <PotatoRow x={-80} y={1600} w={1240} s={0.95} t={t} seed={2} />
        <PotatoRow x={-100} y={1800} w={1280} s={1.1} t={t} seed={3} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "On an island Britain and America both claim." — MAP: the two claim lines draw on, two flags, the island striped. */
const S_Map: React.FC<{t: number}> = ({t}) => {
  const br = w('britain', 6.5), am = w('america', 7);
  const c = camAt([{t: T.map, z: 1.7, x: 530, y: 900}, {t: br - 0.05, z: 1.6, x: 530, y: 890}, {t: we('claim') + 0.1, z: 1.12, x: 540, y: 830, ease: 'cubic'}, {t: T.farmer, z: 1.1, x: 540, y: 830}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.map, 1)}>
      <Cam c={c}>
        <IslandMap t={t} rosario={ramp(t, br, br + 0.5)} haro={ramp(t, am, am + 0.5)} both={ramp(t, w('both') - 0.05, w('both') + 0.25)} flags={ramp(t, br + 0.1, am + 0.3)} camps={0} award={0} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "An American farmer finds it in his potatoes." */
const S_Farmer: React.FC<{t: number}> = ({t}) => {
  const fi = w('finds'), po = w('potatoes');
  const c = camAt([{t: T.farmer, z: 1.25, x: 520, y: 1220}, {t: po - 0.03, z: 1.3, x: 530, y: 1230}, {t: po + 0.2, z: 1.55, x: 600, y: 1290, ease: 'expo'}, {t: T.shoot, z: 1.58, x: 604, y: 1290}], t);
  return (
    <Cam c={c}>
      <FarmSet t={t} id="fm" pigInPatch={<Pig x={760} y={1612} s={0.7} t={t} flip root={0.9} chew />} />
      <Stick look={CUTLAR} x={330} y={1500} scale={0.78} t={t} seed={5}
        expressions={[[0, 'content'], [fi + 0.1, 'shocked'], [po + 0.15, 'angry']]}
        poses={[[0, 'idle'], [po, 'point']]} lookX={0.55} lookY={0.35} turn={0.3} hatOff={clamp((t - fi - 0.1) / 0.12, 0, 1) * (1 - clamp((t - fi - 0.4) / 0.25, 0, 1)) * 0.5} />
    </Cam>
  );
};

/** "He shoots it." — the rifle comes up, BANG, smoke. The pig is off-screen (never shown hurt). DECISION 1. */
const S_Shoot: React.FC<{t: number}> = ({t}) => {
  const fire = w('shoots') + 0.06;
  const s = 0.95, gx = 380, gy = 1640;
  const up = easeOut((t - T.shoot) / 0.14);
  const kick = t > fire ? Math.exp(-(t - fire) * 9) * 8 : 0;
  const ang = -4 - kick - (1 - up) * -30;
  // the rifle: butt at the right shoulder pocket, pointing right
  const butt: Pt = [gx + 62 * s, gy - 318 * s];
  const rad = (ang * Math.PI) / 180;
  const along = (d: number): Pt => [butt[0] + Math.cos(rad) * d * s, butt[1] + Math.sin(rad) * d * s];
  const hands = {l: toB(gx, gy, s, along(70)), r: toB(gx, gy, s, along(200))};
  const muzzle = along(330);
  const c = camAt([{t: T.shoot, z: 1.55, x: 520, y: 1180}, {t: fire - 0.02, z: 1.58, x: 525, y: 1180}, {t: fire + 0.15, z: 1.75, x: 560, y: 1170, ease: 'expo'}, {t: T.company, z: 1.78, x: 562, y: 1168}], t);
  return (
    <Cam c={c} shake={shakeAt(t, fire, 16, 0.35)}>
      <FarmSet t={t} id="sh" />
      <Stick look={CUTLAR} x={gx} y={gy} scale={s} t={t} seed={5} expression="angry" layer="body" hands={hands} handShape={{l: 'fist', r: 'hold'}} lookX={0.9} lookY={0.05} turn={0.45} hatOff={t > fire ? clamp((t - fire) / 0.1, 0, 1) * 0.35 * Math.exp(-(t - fire) * 3) : 0} id="cutS" />
      <g transform={`translate(${butt[0]} ${butt[1]}) rotate(${ang}) scale(${s})`}><Rifle /></g>
      <Stick look={CUTLAR} x={gx} y={gy} scale={s} t={t} seed={5} expression="angry" layer="arms" hands={hands} handShape={{l: 'fist', r: 'hold'}} lookX={0.9} lookY={0.05} turn={0.45} id="cutA" />
      <BangPuff x={muzzle[0]} y={muzzle[1]} k={(t - fire) / 0.9} s={0.9} />
    </Cam>
  );
};

/** "It belongs to a British company." — the Hudson's Bay Company farm; Charles Griffin, hands on hips. */
const S_Company: React.FC<{t: number}> = ({t}) => {
  const co = w('company');
  const c = camAt([{t: T.company, z: 1.2, x: 560, y: 1180}, {t: co - 0.03, z: 1.24, x: 560, y: 1180}, {t: co + 0.2, z: 1.42, x: 600, y: 1140, ease: 'expo'}, {t: T.money, z: 1.45, x: 602, y: 1140}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.company, 1)}>
      <Cam c={c}>
        <SeaBackdrop t={t} tod="day" horizon={820} sunX={240} seed="co" />
        <Meadow t={t} top={(x) => 1000 + Math.sin(x / 180) * 16} col="#8AA656" dark="#5E7E38" seed={5} tufts={60} />
        <FirLine y={1010} x0={600} x1={1200} s={0.55} t={t} seed={12} />
        <Sheep x={160} y={1180} s={0.5} t={t} seed={1} />
        <Sheep x={330} y={1210} s={0.55} t={t} seed={2} flip />
        <Sheep x={920} y={1240} s={0.6} t={t} seed={3} />
        <CompanySign x={740} y={1500} s={0.85} />
        <Stick look={GRIFFIN} x={380} y={1560} scale={0.82} t={t} seed={7} expressions={[[0, 'neutral'], [co, 'angry']]} pose="hips" lookX={0.1} turn={0.1} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "He offers ten dollars. They want a hundred." — the balance: one coin vs a stack of ten. */
const S_Money: React.FC<{t: number}> = ({t}) => {
  const ten = w('10'), hun = w('100');
  const tip = -0.6 * easeOut((t - ten) / 0.3) + 1.6 * easeOut((t - hun) / 0.25);
  const c = camAt([{t: T.money, z: 1.15, x: 540, y: 1100}, {t: hun - 0.03, z: 1.18, x: 540, y: 1100}, {t: hun + 0.2, z: 1.32, x: 600, y: 1060, ease: 'expo'}, {t: T.arrest, z: 1.34, x: 600, y: 1060}], t);
  const coinDrop = easeOut((t - ten + 0.05) / 0.25);
  const stack = Array.from({length: 10}, (_, k) => {
    const kk = easeOut((t - hun + 0.1 - k * 0.025) / 0.18);
    return kk > 0 ? <g key={k} transform={`translate(${(k % 2) * 6 - 3} ${-12 - k * 13 - (1 - kk) * 260})`} opacity={kk}><ellipse rx={46} ry={13} fill="#D9A93B" stroke={INK} strokeWidth={4} /></g> : null;
  });
  return (
    <Cam c={c}>
      <SeaBackdrop t={t} tod="day" horizon={820} sunX={760} seed="mo" />
      <Meadow t={t} top={(x) => 1010 + Math.sin(x / 170) * 14} col="#8AA656" dark="#5E7E38" seed={6} tufts={60} />
      <FirLine y={1015} x0={-100} x1={1200} s={0.45} t={t} seed={14} />
      <Stick look={CUTLAR} x={190} y={1580} scale={0.74} t={t} seed={5} expressions={[[0, 'neutral'], [ten, 'content'], [hun + 0.1, 'shocked']]} poses={[[0, 'idle'], [w('offers') - 0.1, 'present'], [hun + 0.3, 'idle']]} lookX={0.6} turn={0.35} />
      <Stick look={GRIFFIN} x={900} y={1590} scale={0.74} t={t} seed={7} flip expressions={[[0, 'angry'], [hun, 'smug']]} poses={[[0, 'hips'], [hun - 0.15, 'pointUp']]} lookX={-0.6} turn={-0.35} />
      <Balance x={545} y={1560} s={0.78} tip={tip}
        left={coinDrop > 0 ? <g transform={`translate(0 ${-14 - (1 - coinDrop) * 240})`}><ellipse rx={46} ry={13} fill="#D9A93B" stroke={INK} strokeWidth={4} /></g> : null}
        right={<g>{stack}</g>} />
      {t > ten - 0.05 && <GoldCoin x={340} y={880} s={0.9 * easeOut((t - ten + 0.05) / 0.2)} label="$10" spin={t * 3} />}
      {t > hun - 0.1 && <g transform={`translate(760 860) scale(${easeOut((t - hun + 0.1) / 0.2)})`}><GoldCoin x={0} y={0} s={1.15} label="$100" /></g>}
    </Cam>
  );
};

/** "British officials threaten to arrest him." — two top hats, a pointing finger and a pair of manacles. DECISION 2. */
const S_Arrest: React.FC<{t: number}> = ({t}) => {
  const th = w('threaten'), ar = w('arrest');
  const s = 0.72;
  const o1x = 640, o1y = 1580;
  const handR = toB(o1x, o1y, s, [o1x + 150 * s, o1y - 360 * s]);
  const c = camAt([{t: T.arrest, z: 1.18, x: 560, y: 1140}, {t: ar - 0.03, z: 1.2, x: 560, y: 1140}, {t: ar + 0.2, z: 1.4, x: 610, y: 1110, ease: 'expo'}, {t: T.settlers, z: 1.42, x: 612, y: 1108}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.arrest, -1)}>
      <Cam c={c}>
        <FarmSet t={t} id="ar" patch={false} />
        <Stick look={CUTLAR} x={250 - ramp(t, ar, ar + 0.5) * 40} y={1600} scale={s} t={t} seed={5} expressions={[[0, 'angry'], [th, 'worried'], [ar + 0.1, 'scared']]} poses={[[0, 'hips'], [ar, 'handsUp']]} lookX={0.6} turn={0.3} />
        <Stick look={OFFICIAL_1} x={o1x} y={o1y} scale={s} t={t} seed={21} flip expressions={[[0, 'determined'], [th, 'angry']]} pose="idle" hands={{r: handR}} handShape={{r: 'hold'}} lookX={-0.6} turn={-0.3} />
        <g transform={`translate(${o1x - 150 * s} ${o1y - 360 * s})`}><Manacles t={t} s={0.75} /></g>
        <Stick look={OFFICIAL_2} x={880} y={1560} scale={s * 0.96} t={t} seed={22} flip expressions={[[0, 'smug'], [ar, 'angry']]} poses={[[0, 'idle'], [th + 0.1, 'point']]} lookX={-0.7} turn={-0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "The settlers call in the army," — settlers on the beach wave down a boat. DECISION 3. */
const BeachSet: React.FC<{t: number; id: string}> = ({t, id}) => (
  <g>
    <SeaBackdrop t={t} tod="day" horizon={860} sunX={300} seed={id} />
    <path d={`M -300 1250 Q 200 1210 540 1240 Q 880 1270 1380 1230 L 1380 2200 L -300 2200 Z`} fill="#D8C8A0" stroke={INK} strokeWidth={4} />
    <path d={`M -300 1262 Q 200 ${1224 + Math.sin(t * 1.4) * 6} 540 1254 Q 880 ${1282 + Math.sin(t * 1.4 + 1) * 6} 1380 1244`} stroke="#F4F8FA" strokeWidth={8} fill="none" opacity={0.8} />
    {Array.from({length: 18}, (_, k) => <ellipse key={k} cx={(k * 197) % 1200} cy={1400 + ((k * 131) % 480)} rx={14} ry={6} fill="#B8A880" opacity={0.6} />)}
  </g>
);
const S_Settlers: React.FC<{t: number}> = ({t}) => {
  const ca = w('call');
  const c = camAt([{t: T.settlers, z: 1.2, x: 520, y: 1160}, {t: ca - 0.03, z: 1.22, x: 520, y: 1160}, {t: ca + 0.2, z: 1.36, x: 560, y: 1140, ease: 'expo'}, {t: T.landing, z: 1.4, x: 600, y: 1130}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.settlers, 1)}>
      <Cam c={c}>
        <BeachSet t={t} id="se" />
        <Rowboat x={860 - ramp(t, T.settlers, T.landing) * 120} y={1100} s={0.42} t={t} flip />
        <Stick look={CUTLAR} x={260} y={1560} scale={0.72} t={t} seed={5} expressions={[[0, 'worried'], [ca, 'determined']]} poses={[[0, 'idle'], [ca - 0.1, 'wave']]} lookX={0.7} turn={0.35} />
        <Stick look={SETTLER} x={500} y={1590} scale={0.72} t={t} seed={9} expressions={[[0, 'worried'], [ca, 'happy']]} poses={[[0, 'idle'], [ca, 'armsUp']]} lookX={0.7} turn={0.3} bounce={t > ca && t < ca + 0.3 ? 0.4 : 0} />
      </Cam>
    </AbsoluteFill>
  );
};
/** "Sixty-four soldiers." — Captain Pickett leads his men up from the landing. */
const S_Landing: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.landing, z: 1.3, x: 640, y: 1150}, {t: T.douglas, z: 1.4, x: 560, y: 1140}], t);
  const k = t - T.landing;
  const march = (i: number) => 700 - k * 110 + i * 128;
  const back = (i: number) => 420 - k * 90 + i * 110;
  return (
    <Cam c={c}>
      <BeachSet t={t} id="la" />
      <Rowboat x={980} y={1240} s={0.5} t={t} flip crew={['#1E2A4E', '#1E2A4E']} />
      {/* a second file further up the beach: the 64 keep coming */}
      {[US_1, US_3, US_2, US_1, US_3, US_2].map((L, i) => <Stick key={'b' + i} look={L} x={back(i)} y={1330} scale={0.4} t={t} seed={60 + i} expression="determined" pose="idle" walk={1.6} turn={-0.4} lookX={-0.6} flip />)}
      {[US_3, US_2, US_1].map((L, i) => <Stick key={i} look={L} x={march(i + 1)} y={1530 - i * 10} scale={0.62 - i * 0.02} t={t} seed={40 + i} expression="determined" pose="idle" walk={1.6} turn={-0.4} lookX={-0.6} flip />)}
      <Stick look={PICKETT} x={march(0) - 30} y={1560} scale={0.7} t={t} seed={31} expression="determined" pose="point" flip walk={1.6} turn={-0.4} lookX={-0.6} />
    </Cam>
  );
};

/** "Britain sends a warship," — Governor Douglas in his 1859 parlour points out of the window: a frigate sails across it. */
const PCAM = (parlourCams as Record<string, Record<string, {x: number; y: number; pxPerM: number}>>);
const scaleAt = (L: Look, pxPerM: number, m = 1.5) => (m * pxPerM) / -stickMetrics(L).top;
const PLATE = (k: string) => `stickman/parlour_${k}.jpg`;
const WIN = {x0: 298, y0: 560, x1: 660, y1: 1070}; // the window glass in the `window` plate (video px)
const S_Douglas: React.FC<{t: number}> = ({t}) => {
  const se = w('sends'), ws = w('warship', 22.7);
  const a = PCAM.window.byWindow;
  const s = scaleAt(DOUGLAS, a.pxPerM * 0.95, 1.55); // he stands on the floor strip BEHIND the tea table (the anchor sits on its back edge)
  const c = camAt([{t: T.douglas, z: 1.08, x: 560, y: 1000}, {t: se - 0.03, z: 1.1, x: 560, y: 1000}, {t: se + 0.2, z: 1.3, x: 520, y: 900, ease: 'expo'}, {t: T.ships, z: 1.34, x: 510, y: 890}], t);
  return (
    <Cam c={c}>
      <defs><clipPath id="dgWin"><rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} /></clipPath></defs>
      <Plate src={PLATE('window')} />
      <g clipPath="url(#dgWin)" opacity={0.92}>
        <g transform={`translate(${WIN.x0} ${WIN.y0}) scale(${(WIN.x1 - WIN.x0) / 1080})`}>
          <SeaBackdrop t={t} tod="day" horizon={900} sunX={300} seed="dw" />
          <Warship x={1400 - ramp(t, ws - 0.3, T.ships + 0.4) * 1500} y={990} s={0.62} t={t} id="dwS" flip />
        </g>
      </g>
      <Stick look={DOUGLAS} x={640} y={a.y - 40} scale={s} t={t} seed={13} expressions={[[0, 'determined'], [se, 'angry']]} poses={[[0, 'idle'], [se - 0.15, 'pointUpL']]} lookX={-0.7} lookY={-0.3} turn={-0.3} light={{color: '#FFE7CF', amount: 0.18}} />
    </Cam>
  );
};

/** "then two more." — the frigate on the bay; two more sail in. */
const S_Ships: React.FC<{t: number}> = ({t}) => {
  const tw = w('two', 23.8);
  const c = camAt([{t: T.ships, z: 1.3, x: 540, y: 1000}, {t: T.camp, z: 1.36, x: 600, y: 990}], t);
  return (
    <Cam c={c}>
      <Bay t={t} tod="overcast" id="sp" ships={[{x: 380, y: 1080, s: 0.42}, {x: 700, y: 1010, s: 0.3, enter: tw - 0.35}, {x: 900, y: 1130, s: 0.46, enter: tw - 0.2}]} />
    </Cam>
  );
};

/** "By late August: four hundred and sixty-one Americans," — CRANE up over American Camp: tents and men everywhere. */
const S_Camp: React.FC<{t: number}> = ({t}) => {
  const n = w('461');
  const c = camAt([{t: T.camp, z: 1.6, x: 540, y: 1380}, {t: n - 0.05, z: 1.5, x: 540, y: 1300}, {t: T.cannons, z: 1.05, x: 540, y: 1060, ease: 'cubic'}], t);
  const crowd: [Look, number, number, number][] = [];
  for (let r = 0; r < 4; r++) for (let i = 0; i < 7; i++) crowd.push([[US_1, US_2, US_3][(i + r) % 3], 60 + i * 160 + (r % 2) * 80, 1180 + r * 150, 0.26 + r * 0.07]);
  return (
    <Cam c={c}>
      <SeaBackdrop t={t} tod="overcast" horizon={820} sunX={300} seed="cp" />
      <Meadow t={t} top={(x) => 960 + Math.sin(x / 200) * 14} col="#8A9A50" dark="#5E6E36" seed={15} tufts={50} />
      {Array.from({length: 7}, (_, i) => <Tent key={i} x={80 + i * 160} y={1020 + (i % 2) * 20} s={0.38} t={t} seed={i} />)}
      {Array.from({length: 6}, (_, i) => <Tent key={'b' + i} x={160 + i * 160} y={1110} s={0.46} t={t} seed={i + 9} />)}
      <WavingFlag x={540} y={1100} t={t} kind="us" id="cpF" pole={360} W={140} />
      {crowd.map(([L, x, y, s], i) => (
        <Stick key={i} look={L} x={x} y={y} scale={s} t={t} seed={50 + i} expression={i % 4 === 0 ? 'determined' : 'neutral'} pose="idle" lookX={0.5 - (i % 3) * 0.4} turn={0.2 * ((i % 3) - 1)} shadow={false} />
      ))}
    </Cam>
  );
};

/** "fourteen cannons" — they roll into line along the earthwork, one after another. */
const S_Cannons: React.FC<{t: number}> = ({t}) => {
  const st = w('14', 27.9);
  const c = camAt([{t: T.cannons, z: 1.1, x: 540, y: 1150}, {t: T.fleet, z: 1.18, x: 560, y: 1140}], t);
  return (
    <Cam c={c} shake={shakeAt(t, st + 0.5, 6, 0.25)}>
      <SeaBackdrop t={t} tod="overcast" horizon={840} sunX={300} seed="cn" />
      <Meadow t={t} top={(x) => 1000 + Math.sin(x / 200) * 12} col="#8A9A50" dark="#5E6E36" seed={16} tufts={40} />
      <Earthwork x={540} y={1250} w={1100} h={90} />
      <Earthwork x={540} y={1560} w={1200} h={100} />
      {Array.from({length: 14}, (_, i) => {
        const row = i < 7 ? 0 : 1, j = i % 7;
        const k = easeOut((t - st - i * 0.045) / 0.22);
        if (k <= 0) return null;
        const x = 80 + j * 155 + row * 40, y = row ? 1462 : 1162;
        return <FieldCannon key={i} x={x + (1 - k) * 260} y={y} s={row ? 0.42 : 0.33} />;
      })}
    </Cam>
  );
};

/** "Against five British warships" — the fleet, gunports open. */
const S_Fleet: React.FC<{t: number}> = ({t}) => {
  const fv = w('five', 29.8);
  const c = camAt([{t: T.fleet, z: 1.4, x: 700, y: 1040}, {t: fv - 0.03, z: 1.4, x: 680, y: 1040}, {t: fv + 0.2, z: 1.15, x: 560, y: 1010, ease: 'expo'}, {t: T.bmen, z: 1.12, x: 540, y: 1000}], t);
  return (
    <Cam c={c}>
      <Bay t={t} tod="overcast" id="fl" ports={1} ships={[{x: 180, y: 990, s: 0.22}, {x: 470, y: 1000, s: 0.26, d: 2}, {x: 800, y: 980, s: 0.22, enter: fv - 0.4}, {x: 300, y: 1130, s: 0.38}, {x: 780, y: 1160, s: 0.42, enter: fv - 0.25}]} />
    </Cam>
  );
};

/** "And over two thousand men." — on deck: Royal Marines and sailors, rows of them. */
const DeckSet: React.FC<{t: number; id: string; tod?: 'overcast' | 'day'}> = ({t, id, tod = 'overcast'}) => (
  <g>
    <SeaBackdrop t={t} tod={tod} horizon={880} sunX={300} seed={id} />
    <Warship x={160} y={960} s={0.2} t={t} id={id + 'a'} />
    <Warship x={900} y={970} s={0.22} t={t} id={id + 'b'} flip />
    {/* bulwark + rail */}
    <rect x={-300} y={1150} width={1680} height={150} fill="#3A2E28" stroke={INK} strokeWidth={5} />
    <rect x={-300} y={1140} width={1680} height={22} fill="#6A5038" stroke={INK} strokeWidth={4} />
    {Array.from({length: 9}, (_, k) => <rect key={k} x={-40 + k * 150} y={1190} width={46} height={46} fill="#141216" stroke="#6A5038" strokeWidth={4} />)}
    {/* deck planks */}
    <rect x={-300} y={1300} width={1680} height={900} fill="#B89A6E" />
    {Array.from({length: 14}, (_, k) => <path key={k} d={`M ${-300} ${1310 + k * k * 4.4} L 1380 ${1310 + k * k * 4.4}`} stroke="#8A7050" strokeWidth={3} />)}
    {/* the mainmast foot */}
    <rect x={880} y={0} width={56} height={1460} fill="#5A3E28" stroke={INK} strokeWidth={5} />
  </g>
);
const S_BMen: React.FC<{t: number}> = ({t}) => {
  const tm = w('2000');
  const c = camAt([{t: T.bmen, z: 1.35, x: 420, y: 1200}, {t: tm - 0.03, z: 1.33, x: 440, y: 1190}, {t: T.hinge, z: 1.05, x: 540, y: 1100, ease: 'cubic'}], t);
  const rows: [Look, number, number, number][] = [];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) rows.push([[MARINE_1, MARINE_2, SAILOR_RN][(i + r) % 3], 70 + i * 175 + (r % 2) * 60, 1360 + r * 150, 0.42 + r * 0.1]);
  return (
    <Cam c={c}>
      <DeckSet t={t} id="bm" />
      {rows.map(([L, x, y, s], i) => <Stick key={i} look={L} x={x} y={y} scale={s} t={t} seed={70 + i} expression={i % 5 === 0 ? 'worried' : 'determined'} pose="idle" lookX={-0.4 + (i % 3) * 0.3} shadow={false} />)}
    </Cam>
  );
};

/** "One shot, and it is a war." — SPLIT: a US soldier and a Royal Marine, both sweating, both very still. The colour drains. */
const HingeSplit: React.FC<{t: number; grey: number; freeze?: number}> = ({t, grey, freeze}) => {
  const tt = freeze ?? t;
  const wr = w('war', 34.5);
  const z = 1.0 + ramp(tt, T.hinge, wr) * 0.18 + (tt > wr ? easeOut((tt - wr) / 0.15) * 0.12 : 0);
  const half = (side: -1 | 1) => {
    const L = side < 0 ? US_2 : MARINE_1;
    const x = side < 0 ? 270 : 810;
    return (
      <g transform={`translate(${x} 1000) scale(${z}) translate(${-x} -1000)`}>
        <rect x={side < 0 ? -300 : 540} y={-300} width={840} height={2600} fill={side < 0 ? '#9AA4AC' : '#A8A098'} />
        <ellipse cx={x} cy={1500} rx={520} ry={120} fill="#7A8088" opacity={0.6} />
        <Stick look={L} x={x} y={1860} scale={1.45} t={tt} seed={side < 0 ? 81 : 82} expressions={[[0, 'worried'], [w('war', 34.5), 'scared']]} pose="idle"
          lookX={side < 0 ? 0.85 : -0.85} lookY={0} turn={side < 0 ? 0.25 : -0.25} shadow={false} />
      </g>
    );
  };
  return (
    <AbsoluteFill style={{filter: `saturate(${1 - grey})`}}>
      <AbsoluteFill style={{clipPath: 'polygon(0px 0px, 560px 0px, 520px 1920px, 0px 1920px)'}}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{half(-1)}</svg></AbsoluteFill>
      <AbsoluteFill style={{clipPath: 'polygon(560px 0px, 1080px 0px, 1080px 1920px, 520px 1920px)'}}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{half(1)}</svg></AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}><path d="M 560 0 L 520 1920" stroke="#FFF8EC" strokeWidth={14} /><path d="M 560 0 L 520 1920" stroke={INK} strokeWidth={4} /></svg>
    </AbsoluteFill>
  );
};
const S_Hinge: React.FC<{t: number}> = ({t}) => <HingeSplit t={t} grey={0.35 + ramp(t, T.hinge, w('war', 34.5)) * 0.55} />;
const S_Drop: React.FC<{t: number}> = ({t}) => <HingeSplit t={t} grey={0.95} freeze={T.drop} />;

/** "A British admiral arrives." — Rear Admiral Baynes steps onto the deck, telescope under his arm. */
const S_Admiral: React.FC<{t: number}> = ({t}) => {
  const k = t - T.admiral;
  const x = 820 - easeOut(k / 0.9) * 280;
  const c = camAt([{t: T.admiral, z: 1.3, x: 560, y: 1160}, {t: T.refuse, z: 1.38, x: 540, y: 1150}], t);
  const s = 0.86, gy = 1600;
  return (
    <AbsoluteFill {...whipIn(t, T.admiral, -1)}>
      <Cam c={c}>
        <DeckSet t={t} id="ad" />
        <Stick look={SAILOR_RN} x={170} y={gy - 30} scale={s * 0.92} t={t} seed={91} expression="neutral" pose="idle" lookX={0.6} turn={0.3} />
        <Stick look={BAYNES} x={x} y={gy} scale={s} t={t} seed={92} expression="neutral" pose="idle" walk={k < 0.9 ? 1.5 : 0} lookX={-0.3} turn={-0.2} flip />
        {/* gold epaulettes */}
        {[-1, 1].map((sg) => <ellipse key={sg} cx={x + sg * 52 * s} cy={gy - 334 * s} rx={30 * s} ry={13 * s} fill="#D9B24A" stroke={INK} strokeWidth={3} />)}
      </Cam>
    </AbsoluteFill>
  );
};

/** "He will not start a war over a squabble about a pig." — the parlour: Douglas pushes for force; Baynes says no. DECISION 5. */
const Parlour2: React.FC<{t: number; baynesExpr: [number, Expr][]; douglasPose: [number, string][]; baynesPose: [number, string][]}> = ({t, baynesExpr, douglasPose, baynesPose}) => {
  const A = PCAM.wide;
  const d = A.frontL, b = A.front;
  const sd = scaleAt(DOUGLAS, d.pxPerM, 1.5), sb = scaleAt(BAYNES_IN, b.pxPerM, 1.45);
  const shake = t > w('not', 37) && t < w('war', 37.6) + 0.2 ? Math.sin((t - w('not', 37)) * 16) * 7 : 0;
  return (
    <g>
      <Plate src={PLATE('wide')} />
      <Stick look={DOUGLAS} x={d.x + 30} y={d.y} scale={sd} t={t} seed={13} expressions={[[0, 'determined'], [w('not', 37) + 0.2, 'angry'], [w('squabble') + 0.2, 'shocked']]}
        poses={douglasPose as [number, never][]} lookX={0.7} turn={0.35} light={{color: '#FFE7CF', amount: 0.18}} />
      <Stick look={BAYNES_IN} x={b.x + 80} y={b.y} scale={sb} t={t} seed={92} expressions={baynesExpr} poses={baynesPose as [number, never][]} lookX={-0.6} turn={-0.3} tilt={shake} light={{color: '#FFE7CF', amount: 0.18}} flip />
      {[-1, 1].map((sg) => <ellipse key={sg} cx={b.x + 80 + sg * 52 * sb} cy={b.y - 334 * sb} rx={30 * sb} ry={13 * sb} fill="#D9B24A" stroke={INK} strokeWidth={3} />)}
    </g>
  );
};
const S_Refuse: React.FC<{t: number}> = ({t}) => {
  const nt = w('not', 37), sq = w('squabble');
  const c = camAt([{t: T.refuse, z: 1.12, x: 520, y: 1060}, {t: nt - 0.03, z: 1.14, x: 520, y: 1060}, {t: nt + 0.2, z: 1.3, x: 600, y: 1000, ease: 'expo'}, {t: sq - 0.03, z: 1.32, x: 600, y: 1000}, {t: sq + 0.2, z: 1.2, x: 520, y: 1030, ease: 'expo'}, {t: T.reasonable, z: 1.22, x: 520, y: 1030}], t);
  return (
    <Cam c={c}>
      <Parlour2 t={t} baynesExpr={[[0, 'neutral'], [nt, 'determined'], [sq, 'smug']]} douglasPose={[[0, 'explain'], [nt + 0.3, 'point']]} baynesPose={[[0, 'idle'], [nt - 0.12, 'stop'], [sq - 0.1, 'shrug']]} />
    </Cam>
  );
};
/** "Reasonable." — Baynes, calm, turns to camera. */
const S_Reasonable: React.FC<{t: number}> = ({t}) => {
  const b = PCAM.wide.front;
  const sb = scaleAt(BAYNES_IN, b.pxPerM, 1.45);
  const hy = headY(BAYNES_IN, b.y, sb);
  const c = camAt([{t: T.reasonable, z: 1.9, x: b.x + 70, y: hy + 120}, {t: T.camps, z: 2.0, x: b.x + 76, y: hy + 112}], t);
  return (
    <Cam c={c}>
      <Plate src={PLATE('wide')} />
      <Stick look={BAYNES_IN} x={b.x + 80} y={b.y} scale={sb} t={t} seed={92} expressions={[[0, 'smug'], [T.reasonable + 0.15, 'content']]} pose="idle" lookX={ramp(t, T.reasonable, T.reasonable + 0.3) * 0.6 - 0.6} turn={-0.3 + ramp(t, T.reasonable, T.reasonable + 0.3) * 0.3} light={{color: '#FFE7CF', amount: 0.18}} flip />
      {[-1, 1].map((sg) => <ellipse key={sg} cx={b.x + 80 + sg * 52 * sb} cy={b.y - 334 * sb} rx={30 * sb} ry={13 * sb} fill="#D9B24A" stroke={INK} strokeWidth={3} />)}
    </Cam>
  );
};

/** "For twelve years, two small camps share the island." — MAP: the two camps; the years flip 1860 → 1872. */
const S_Camps: React.FC<{t: number}> = ({t}) => {
  const cm = w('camps');
  const yr = Math.round(1860 + 12 * clamp((t - w('12') - 0.1) / (we('island', 43) - w('12') - 0.2), 0, 1));
  const c = camAt([{t: T.camps, z: 1.25, x: 540, y: 900}, {t: T.holidays, z: 1.45, x: 540, y: 930}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.camps, 1)}>
      <Cam c={c}>
        <IslandMap t={t} rosario={1} haro={1} both={0} flags={0} camps={ramp(t, cm - 0.15, cm + 0.2)} award={0} labels={false} />
        <g transform="translate(600 600)">
          <rect x={-150} y={-62} width={300} height={100} rx={16} fill="#241A28" stroke="#FFF8EC" strokeWidth={4} />
          <text x={0} y={14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={66} letterSpacing={4} fill="#FFF8EC">{yr}</text>
        </g>
      </Cam>
    </AbsoluteFill>
  );
};

/** "They celebrate each other's holidays." — a US soldier and a Royal Marine toast under the bunting. */
const S_Holidays: React.FC<{t: number}> = ({t}) => {
  const ot = w('others');
  const flipB = ot > 0 ? easeOut((t - ot) / 0.2) : 0;
  const c = camAt([{t: T.holidays, z: 1.15, x: 540, y: 1080}, {t: T.kaiser, z: 1.24, x: 540, y: 1070}], t);
  const toast = 0.5 + 0.5 * Math.sin((t - T.holidays) * 5);
  const s = 0.8;
  const cupL: Pt = [505 + toast * 18, 1272 - toast * 14], cupR: Pt = [575 - toast * 18, 1272 - toast * 14];
  return (
    <AbsoluteFill {...whipIn(t, T.holidays, -1)}>
      <Cam c={c}>
        <SeaBackdrop t={t} tod="day" horizon={820} sunX={760} seed="hd" />
        <Meadow t={t} top={(x) => 1000 + Math.sin(x / 190) * 14} col="#8AA656" dark="#5E7E38" seed={18} tufts={60} />
        <Tent x={140} y={1120} s={0.5} t={t} seed={3} />
        <Tent x={940} y={1130} s={0.5} t={t} seed={6} />
        <WavingFlag x={60} y={1110} t={t} kind="union" id="hdU" pole={300} W={110} />
        <WavingFlag x={1020} y={1120} t={t} kind="us" id="hdA" pole={300} W={110} flip />
        <Bunting a={[40, 820]} b={[1040, 830]} sag={70} t={t} n={14} />
        {/* banner: 4TH OF JULY → QUEEN'S BIRTHDAY */}
        <g transform={`translate(540 700) scale(1 ${Math.abs(1 - 2 * flipB)})`}>
          <rect x={-300} y={-52} width={600} height={104} rx={14} fill={flipB < 0.5 ? '#24386E' : '#B3302A'} stroke={INK} strokeWidth={5} />
          <text x={0} y={18} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={56} fill="#FFF8EC">{flipB < 0.5 ? '4TH OF JULY' : "QUEEN'S BIRTHDAY"}</text>
        </g>
        <Stick look={US_2} x={400} y={1560} scale={s} t={t} seed={83} expression="joy" pose="idle" hands={{r: toB(400, 1560, s, cupL)}} handShape={{r: 'hold'}} lookX={0.7} turn={0.35} />
        <Stick look={MARINE_1} x={680} y={1560} scale={s} t={t} seed={84} flip expression="joy" pose="idle" hands={{r: toB(680, 1560, s, cupR, true)}} handShape={{r: 'hold'}} lookX={-0.7} turn={-0.35} />
        <g transform={`translate(${cupL[0]} ${cupL[1] + 8})`}><TinCup s={0.9} /></g>
        <g transform={`translate(${cupR[0]} ${cupR[1] + 8}) scale(-1 1)`}><TinCup s={0.9} /></g>
      </Cam>
    </AbsoluteFill>
  );
};

/** "In 1872, the German emperor settles it." — Kaiser Wilhelm I, asked to arbitrate, signs the award in Berlin. */
const S_Kaiser: React.FC<{t: number}> = ({t}) => {
  const st = w('settles');
  const s = 0.95, gx = 540, gy = 1500;
  const deskTop = 1300;
  const write = t > st ? Math.sin((t - st) * 22) * 10 : 0;
  const pen: Pt = [640 + (t > st ? ramp(t, st, st + 0.5) * 60 : 0) + write * 0.3, deskTop - 30 + write * 0.2];
  const hands = {l: toB(gx, gy, s, [450, deskTop - 26]), r: toB(gx, gy, s, [pen[0] - 6, pen[1] - 10])};
  const c = camAt([{t: T.kaiser, z: 1.1, x: 540, y: 1020}, {t: st - 0.03, z: 1.15, x: 540, y: 1030}, {t: st + 0.2, z: 1.45, x: 560, y: 1080, ease: 'expo'}, {t: T.award, z: 1.48, x: 562, y: 1080}], t);
  return (
    <Cam c={c}>
      <PalaceRoom t={t} />
      <Stick look={KAISER} x={gx} y={gy} scale={s} t={t} seed={95} expressions={[[0, 'neutral'], [st, 'determined']]} layer="body" hands={hands} handShape={{l: 'open', r: 'hold'}} lookX={0.2} lookY={t > st - 0.2 ? 0.7 : 0.1} id="kzB" />
      <Desk x={540} y={1640} w={820} h={310} depth={70} />
      {/* the award paper */}
      <g transform={`translate(560 ${deskTop - 34}) skewX(-8)`}>
        <rect x={-120} y={-30} width={240} height={64} fill="#F4EEE0" stroke={INK} strokeWidth={4} />
        <text x={0} y={-6} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={18} letterSpacing={2} fill="#241A28">AWARD · 1872</text>
        <text x={0} y={20} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={15} letterSpacing={1} fill="#2E4E9A">HARO STRAIT LINE</text>
        {t > st && <path d={`M 20 28 q 10 -8 20 0 q 10 8 ${clamp((t - st) / 0.5, 0, 1) * 30} -4`} stroke="#241A28" strokeWidth={3} fill="none" />}
      </g>
      <g transform={`translate(${pen[0]} ${pen[1]}) rotate(-10)`}><Quill s={0.9} /></g>
      <Stick look={KAISER} x={gx} y={gy} scale={s} t={t} seed={95} expressions={[[0, 'neutral'], [st, 'determined']]} layer="arms" hands={hands} handShape={{l: 'open', r: 'hold'}} lookX={0.2} lookY={t > st - 0.2 ? 0.7 : 0.1} id="kzA" />
    </Cam>
  );
};

/** "America gets the island." — MAP: the Haro line wins; the island turns blue; the Union flag pin leaves. */
const S_Award: React.FC<{t: number}> = ({t}) => {
  const ge = w('gets');
  const c = camAt([{t: T.award, z: 1.2, x: 540, y: 880}, {t: ge - 0.03, z: 1.25, x: 540, y: 890}, {t: ge + 0.2, z: 1.65, x: 530, y: 920, ease: 'expo'}, {t: T.final, z: 1.7, x: 530, y: 920}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.award, 1)}>
      <Cam c={c}><IslandMap t={t} rosario={1} haro={1} both={0} flags={1} camps={0} award={ramp(t, ge - 0.1, ge + 0.5)} /></Cam>
    </AbsoluteFill>
  );
};

/** FINAL COUNT on the standoff, from new angles: wide (men) → ships low → the bird on the cold cannon → the portrait. */
const S_Final: React.FC<{t: number}> = ({t}) => {
  const mn = w('men', 51.5);
  const c = camAt([{t: T.final, z: 1.25, x: 540, y: 820}, {t: mn - 0.05, z: 1.2, x: 420, y: 880}, {t: T.f2, z: 1.45, x: 240, y: 1000, ease: 'cubic'}], t);
  return <AbsoluteFill {...whipIn(t, T.final, -1)}><Cam c={c}><Standoff t={t} /></Cam></AbsoluteFill>;
};
const S_F2: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.f2, z: 2.0, x: 930, y: 1060}, {t: T.f3, z: 2.1, x: 780, y: 1040}], t);
  return <Cam c={c}><Standoff t={t} /></Cam>;
};
const S_F3: React.FC<{t: number}> = ({t}) => {
  const ze = w('zero');
  const c = camAt([{t: T.f3, z: 2.4, x: 330, y: 1090}, {t: T.f4, z: 2.55, x: 340, y: 1092}], t);
  return <Cam c={c}><Standoff t={t} bird={ramp(t, ze - 0.05, ze + 0.45)} /></Cam>;
};
const S_F4: React.FC<{t: number}> = ({t}) => {
  const pg = w('pig', 54.9);
  const c = camAt([{t: T.f4, z: 1.7, x: 540, y: 1120}, {t: pg - 0.03, z: 1.85, x: 540, y: 1118}, {t: pg + 0.2, z: 2.5, x: 540, y: 1122, ease: 'expo'}, {t: PIG_END + 0.2, z: 2.6, x: 540, y: 1120}], t);
  return <Cam c={c}><Standoff t={t} bird={1} /></Cam>;
};

const SHOTS: [number, React.FC<{t: number}>][] = [
  [0, S_Hook], [T.h2, S_H2], [T.h3, S_H3], [T.june, S_June], [T.map, S_Map], [T.farmer, S_Farmer], [T.shoot, S_Shoot],
  [T.company, S_Company], [T.money, S_Money], [T.arrest, S_Arrest], [T.settlers, S_Settlers], [T.landing, S_Landing],
  [T.douglas, S_Douglas], [T.ships, S_Ships], [T.camp, S_Camp], [T.cannons, S_Cannons], [T.fleet, S_Fleet], [T.bmen, S_BMen],
  [T.hinge, S_Hinge], [T.drop, S_Drop], [T.admiral, S_Admiral], [T.refuse, S_Refuse], [T.reasonable, S_Reasonable],
  [T.camps, S_Camps], [T.holidays, S_Holidays], [T.kaiser, S_Kaiser], [T.award, S_Award], [T.final, S_Final], [T.f2, S_F2],
  [T.f3, S_F3], [T.f4, S_F4],
];
export const PIG_SHOT_STARTS = SHOTS.map(([s]) => s);
export const PIG_T = T;

/** value of a keyed counter with its own per-step durations + the time of its last rise */
const counter = (keys: [number, number][], durs: number[] | number, t: number) => {
  let v = keys[0][1], rise = -99;
  for (let i = 0; i < keys.length; i++) {
    const [kt, kv] = keys[i];
    if (t < kt) break;
    const prev = i > 0 ? keys[i - 1][1] : kv;
    const d = Array.isArray(durs) ? durs[i] || 0.3 : durs;
    v = prev + (kv - prev) * clamp((t - kt) / d, 0, 1);
    if (kv > prev) rise = kt + d;
  }
  return {v, age: t - rise};
};

export const PigVideo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  let idx = 0;
  while (idx + 1 < SHOTS.length && SHOTS[idx + 1][0] <= t) idx++;
  const Shot = SHOTS[idx][1];
  const men = counter(MEN, MEN_DUR, t);
  const ships = counter(SHIPS, 0.25, t);
  const finalBumps = {men: w('men', 51.5), ships: w('warships', 52.4), shots: w('zero')};
  const menAge = t >= finalBumps.men && t < finalBumps.men + 0.5 ? t - finalBumps.men : men.age;
  const shipAge = t >= finalBumps.ships && t < finalBumps.ships + 0.5 ? t - finalBumps.ships : ships.age;
  const shotOn = SHOTS_ON(t);
  const shotAge = t >= w('one', 33) + 0.08 && t < w('one', 33) + 0.6 ? t - w('one', 33) - 0.08 : t >= finalBumps.shots ? t - finalBumps.shots : 99;
  let pigAge = 99;
  for (const b of PIG_BUMPS) if (t >= b && t < b + 0.4) pigAge = t - b;
  const greyHud = t >= T.hinge && t < T.admiral ? ramp(t, T.hinge, T.drop) * 0.9 : 0;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="whipblur" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="34 0" /></filter>
          <filter id="whipblurV" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="0 30" /></filter>
        </defs>
      </svg>
      <Shot t={t} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <Labels t={t} list={LABELS} />
        <Receipts t={t} list={RECEIPTS} />
        <ArmsCounter t={t} men={men.v} ships={ships.v} shots={shotOn ? 0 : null} menAge={menAge} shipAge={shipAge} shotAge={shotAge} pigAge={pigAge} grey={greyHud} goldShots={t >= finalBumps.shots} />
        <Stamps t={t} list={DECISIONS} grey={greyHud} y={600} />
      </svg>
      <StickCaptions words={CAP_WORDS} y={1440} keys={['2600', '2,600', 'pig', 'shoots', '100', '$100', '64', '461', '14', '2000', 'war', 'reasonable', '1872', 'zero']} hideFrom={[[T.drop, T.admiral]]} />
      <Audio src={staticFile('stickman/pig/voice.mp3')} />
    </AbsoluteFill>
  );
};

/** Review helper: the middle of each shot. */
export const pigShotMids = () => SHOTS.map(([s], i) => (s + (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : PIG_END)) / 2);
