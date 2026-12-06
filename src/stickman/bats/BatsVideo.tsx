/* STICKMAN VIDEOS #021 — "The bats that burned their own base" (true story, 1941–1944). Script + claim ledger:
   scripts_library/021_bats_burn_their_own_base.md. Voice: the owner's own recording. Every shot is keyed to the STT word
   timings (src/data/stick_bats_words.json). House style: the Clock (bomb-timer dial + flip date), 4 Decision stamps with a
   tally (2 grades), 3 Receipts, one silence drop, same-second loop (the last picture = frame 1). */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Stick, stickMetrics, type Pt, type Expr} from '../Stick';
import {StickCaptions, type Word} from '../StickCaptions';
import words from '../../data/stick_bats_words.json';
import {ADAMS, ADAMS_TRIP, PRESIDENT, FIESER, TECH, NAVY} from './cast';
import {Bat} from './Bat';
import {DesertBackdrop, FuelTank, ControlTower, Barracks, Flag, Crate, Table, Smoke, Flames, Scrub, BARRACKS_EAVE} from './BaseSet';
import {CaveScene, NewspaperScene, Blueprint, Mailbox, Envelope, MapTrail, Memo, IdeaPile, LabBack, BenchTop, Glassware, Tweezers, FridgeScene, CasingCutaway, NMMap, nmXY, ProjectFile, MoneySlide} from './StoryProps';
import {BombClock, Stamps, Receipts, Labels, track, type Decision, type Receipt, type LabelDef} from './BatsHUD';
import {INK} from '../Stick';

const W = words as Word[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** start time of the first `word` at or after `after` seconds */
const w = (word: string, after = 0) => W.find((x) => norm(x.word) === word && x.start >= after - 0.001)?.start ?? 0;
const we = (word: string, after = 0) => W.find((x) => norm(x.word) === word && x.start >= after - 0.001)?.end ?? 0;

const LAST = W[W.length - 1].end;
export const BATS_END = LAST + 0.4; // cut 0.4 s after "own", camera still moving
export const BATS_FRAMES = Math.round(BATS_END * 30);

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (k: number) => {
  const x = clamp(k, 0, 1);
  return x * x * (3 - 2 * x);
};
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));

// ───────────── camera ─────────────
type CamKey = {t: number; z: number; x: number; y: number; r?: number; ease?: 'sine' | 'expo' | 'cubic'};
const EASE = {
  sine: (k: number) => 0.5 - Math.cos(Math.PI * k) / 2,
  expo: (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)),
  cubic: (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
};
function camAt(keys: CamKey[], t: number) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  if (a === b || t <= a.t) return {...a, r: a.r ?? 0};
  const k = EASE[b.ease ?? 'sine'](Math.min(1, (t - a.t) / (b.t - a.t)));
  return {t, z: a.z + (b.z - a.z) * k, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: (a.r ?? 0) + ((b.r ?? 0) - (a.r ?? 0)) * k};
}
const shakeAt = (t: number, at: number, amp = 14, dur = 0.35): Pt => {
  const a = t - at;
  if (a < 0 || a > dur) return [0, 0];
  const d = Math.exp(-a * 9);
  return [Math.sin(a * 97) * amp * d, Math.cos(a * 83) * amp * 0.8 * d];
};
const Cam: React.FC<{c: {z: number; x: number; y: number; r?: number}; shake?: Pt; filter?: string; children: React.ReactNode}> = ({c, shake = [0, 0], filter, children}) => {
  const z = Math.max(1, c.z);
  const cx = Math.min(1080 - 540 / z, Math.max(540 / z, c.x)), cy = Math.min(1920 - 960 / z, Math.max(960 / z, c.y));
  return (
    <AbsoluteFill style={{overflow: 'hidden', filter}}>
      <AbsoluteFill style={{transform: `translate(${540 + shake[0]}px, ${960 + shake[1]}px) rotate(${c.r ?? 0}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`, transformOrigin: '0 0'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {children}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/** whip-pan entrance: the first ~7 frames of a shot slide in from the side with a horizontal motion blur */
const whipIn = (t: number, t0: number, dir = 1): {style: React.CSSProperties} => {
  const k = (t - t0) / 0.24;
  if (k >= 1 || k < 0) return {style: {}};
  // slide only ~70 px under a 1.15× overscan, so no edge of the frame ever shows (the blur sells the speed)
  const off = (1 - easeOut(k)) * 70 * dir;
  return {style: {transform: `translateX(${off}px) scale(${1.15 - 0.15 * easeOut(k)})`, filter: `url(#whipblur)`}};
};

const sk = (L: typeof TECH) => -stickMetrics(L).top;

// ───────────── shot boundaries (cut ~2 frames before the first word of each line) ─────────────
const T = {
  rewind: w('seventeen') - 0.06,
  cave: w('seventeen') + 0.38,
  paper: w('then') - 0.06,
  plan: w('his') - 0.06,
  mail: w('he', 14) - 0.06,
  map: w('white') - 0.08,
  pres: w('the', 16.3) - 0.06,
  memo: w('this') - 0.08,
  pile: w('reasonable') - 0.04,
  lab: w('a', 20.5) - 0.06,
  batCU: w('small') - 0.04,
  fridge: w('they', 24) - 0.06,
  casing: w('over', 26) - 0.06,
  nm: w('first') - 0.06,
  base: w('a', 31.5) - 0.04,
  tech: w('the', 33.4) - 0.06,
  crate: w('some') - 0.06,
  drop: we('loose') + 0.05,
  hinge: w('they', 37.5) - 0.06,
  barr: w('in', 41) - 0.06,
  tower: w('the', 41.6) - 0.06,
  tank: w('under', 43) - 0.06,
  burn: w('the', 44.2) - 0.06,
  navy: w('the', 45.5) - 0.06,
  file: w('in', 46.8) - 0.06,
  money: w('two') - 0.06,
  aerial: w('in', 51.6) - 0.06,
  loop: w('their', 55) - 0.04,
};

// ───────────── Clock, stamps, receipts, labels ─────────────
const FUSE: [number, number][] = [
  [0, 0.08], [T.rewind + 0.05, 1], [w('mails'), 0.76], [w('reasonable'), 0.54], [w('chill'), 0.34], [w('live'), 0.1],
  [w('they', 37.5), 0.1], [w('says', 39), 0], [T.loop, 0.08],
];
const DATES: [number, string][] = [[0, '15 MAY 1943'], [T.rewind + 0.15, 'DEC 1941'], [T.memo + 0.1, '1942'], [w('may', 29), 'MAY 1943'], [w('1944'), '1944'], [T.loop, '15 MAY 1943']];
const DECISIONS: Decision[] = [
  {t: w('mails'), n: 1, line: 'MAIL IT TO THE PRESIDENT'},
  {t: w('reasonable') + 0.06, n: 2, line: '"WORTH LOOKING INTO"', grade: {t: w('reasonable') + 1.3, good: true}},
  {t: w('chill'), n: 3, line: 'CHILL THE BATS'},
  {t: w('live'), n: 4, line: 'TEST WITH LIVE BOMBS', grade: {t: w('less'), good: false}},
];
const RECEIPTS: Receipt[] = [
  {t: w('this') + 0.25, dur: 1.9, top: '1942', main: 'WHITE HOUSE MEMO', sub: '"This man is not a nut."'},
  {t: w('burns') + 0.08, dur: 2.0, top: '15 MAY 1943', main: 'CARLSBAD AUX. AIR BASE', sub: 'U.S. Army records'},
  {t: w('cancels') + 0.25, dur: 2.9, top: '1944', main: 'PROJECT CANCELLED', sub: 'Cost: about $2,000,000'},
];
const LABELS: LabelDef[] = [
  {t0: 0.3, t1: T.rewind, text: 'ARMED BAT.', x: 790, y: 985, kind: 'tag', rot: -3},
  {t0: T.rewind, t1: T.cave + 0.9, text: '◀◀ 17 MONTHS EARLIER', x: 540, y: 600, kind: 'tag', rot: -2},
  {t0: T.cave + 0.95, t1: T.paper, text: 'NEW MEXICO · DEC 1941', x: 540, y: 600},
  {t0: w('dentist') - 0.05, t1: T.paper, text: 'LYTLE ADAMS', sub: 'DENTIST', x: 330, y: 745, kind: 'name'},
  {t0: w('pearl') - 0.1, t1: T.plan, text: '7 DEC 1941', x: 540, y: 1100},
  {t0: T.plan + 0.12, t1: T.mail, text: 'THE PLAN', x: 540, y: 330, kind: 'tag'},
  {t0: w('presidents') - 0.05, t1: T.memo, text: 'PRESIDENT ROOSEVELT', x: 540, y: 600, kind: 'name'},
  {t0: w('harvard') - 0.04, t1: T.batCU, text: 'LOUIS FIESER', sub: 'HARVARD CHEMIST', x: 500, y: 690, kind: 'name'},
  {t0: w('thousand') - 0.03, t1: T.nm, text: '1,000+', sub: 'BATS · ONE BOMB', x: 540, y: 1080, kind: 'big'},
  {t0: T.nm + 0.4, t1: T.base, text: 'CARLSBAD', sub: 'TEST BASE', x: 690, y: 880, kind: 'name'},
  {t0: T.base + 0.1, t1: T.tech, text: 'CARLSBAD AUX. AIR BASE', x: 540, y: 600},
  {t0: T.barr, t1: T.tower, text: 'BARRACKS', x: 540, y: 1100, kind: 'tag'},
  {t0: T.tower, t1: T.tank, text: 'CONTROL TOWER', x: 540, y: 1100, kind: 'tag'},
  {t0: T.tank, t1: T.burn, text: 'FUEL TANK', x: 760, y: 1110, kind: 'tag', rot: -4},
  {t0: w('navy') - 0.04, t1: T.file, text: 'U.S. NAVY', x: 700, y: 640, kind: 'name'},
  {t0: w('million') - 0.03, t1: T.aerial, text: '$2,000,000', x: 540, y: 640, kind: 'big', rot: -3},
  {t0: w('one', 53.5) - 0.03, t1: T.loop, text: '1 BASE.', x: 540, y: 640, kind: 'big', rot: -3},
];

// ───────────── shared sets ─────────────
/** Frame 1 (and the last frames): a bat hangs under the fuel tank, its bomb ticking. Low angle, white + red. */
const TankUnder: React.FC<{t: number; dial: number; alarm?: boolean; blink?: number[]; ash?: number}> = ({t, dial, alarm = false, blink = [], ash = 0}) => (
  <g>
    <DesertBackdrop h={1920} horizon={1180} t={t} id="tu" ash={ash} />
    <Scrub x={90} y={1330} s={1.5} t={t} seed={2} />
    <Scrub x={990} y={1400} s={1.8} t={t} seed={5} />
    <Scrub x={420} y={1520} s={2.2} t={t} seed={8} />
    <FuelTank x={700} y={1204} s={2.4} t={t} id="tuT" stencil={-0.027} />
    <Bat x={500} y={700} s={2.6} t={t} seed={11} mode="hang" bomb={{dial, alarm}} blinkAt={blink} />
  </g>
);

const BASE = {horizon: 1010, barracks: {x: 20, y: 1240, s: 0.74}, tower: {x: 850, y: 1196, s: 0.6}, tank: {x: 690, y: 1300, s: 0.44}, flag: {x: 1010, y: 1300, s: 0.72}};
/** The test base, wide. heat/ash tint the sky, burn chars the buildings, fire 0..1 = the tank fire. */
const BaseWide: React.FC<{t: number; heat?: number; ash?: number; burn?: number; fire?: number; smoke?: number; idp: string; batsUnder?: boolean}> = ({t, heat = 0, ash = 0, burn = 0, fire = 0, smoke = 0, idp, batsUnder = false}) => {
  const B = BASE;
  const tankUnder = B.tank.y - 210 * B.tank.s;
  return (
    <g>
      <DesertBackdrop h={1920} horizon={B.horizon} t={t} id={idp} heat={heat} ash={ash} mesaScale={0.8} />
      {/* runway strip */}
      <path d={`M -200 ${B.horizon + 70} L 1280 ${B.horizon + 40} L 1280 ${B.horizon + 96} L -200 ${B.horizon + 130} Z`} fill="#BBA98A" opacity={0.7} />
      {smoke > 0 && <Smoke x={860} y={1000} s={0.6} t={t} k={smoke} seed={3} />}
      <ControlTower x={B.tower.x} y={B.tower.y} s={B.tower.s} t={t} burn={burn} />
      {fire > 0 && <Flames x={B.tower.x} y={B.tower.y - 520 * B.tower.s} w={150} h={140} t={t} k={fire} seed={4} />}
      <Barracks x={B.barracks.x} y={B.barracks.y} s={B.barracks.s} burn={burn} />
      {smoke > 0 && <Smoke x={240} y={1060} s={0.75} t={t} k={smoke} seed={7} />}
      {fire > 0 && <Flames x={B.barracks.x + 230} y={B.barracks.y - 270 * B.barracks.s} w={360} h={150} t={t} k={fire} seed={9} />}
      <Flag x={B.flag.x} y={B.flag.y} s={B.flag.s} t={t} />
      <Scrub x={720} y={1330} s={0.9} t={t} seed={4} />
      <Scrub x={130} y={1420} s={1.1} t={t} seed={6} />
      <FuelTank x={B.tank.x} y={B.tank.y} s={B.tank.s} t={t} scorch={burn} id={idp + 'T'} drip={false} />
      {batsUnder && [0, 1, 2].map((k) => <Bat key={k} x={B.tank.x - 100 + k * 100} y={tankUnder} s={0.26} t={t} seed={30 + k} mode="hang" bomb={{dial: 0}} />)}
      <Scrub x={930} y={1600} s={1.4} t={t} seed={12} />
    </g>
  );
};

// ───────────── the shots ─────────────
const S_Hook: React.FC<{t: number}> = ({t}) => {
  const b = w('bomb');
  const under = w('under'), carry = w('carrying');
  // three steps in: "under" (the stencil + the bat), "carrying" (closer), "bomb" (the punch) — a change every ~1–1.5 s
  const c = camAt([{t: 0, z: 1.0, x: 540, y: 960}, {t: under - 0.02, z: 1.02, x: 538, y: 955}, {t: under + 0.18, z: 1.2, x: 522, y: 945, ease: 'expo'},
    {t: carry - 0.02, z: 1.21, x: 520, y: 943}, {t: carry + 0.2, z: 1.31, x: 512, y: 938, ease: 'expo'},
    {t: b - 0.02, z: 1.32, x: 510, y: 936}, {t: b + 0.24, z: 1.46, x: 505, y: 930, ease: 'expo'}, {t: T.rewind, z: 1.5, x: 505, y: 932}], t);
  return (
    <Cam c={c} shake={shakeAt(t, b, 8, 0.25)}>
      <TankUnder t={t} dial={0.08} blink={[b + 0.1]} />
    </Cam>
  );
};

const S_Rewind: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, T.rewind, T.cave);
  const c = {z: 1.5 - k * 0.45, x: 505, y: 932 + k * 20};
  return (
    <AbsoluteFill style={{background: '#2A2430'}}>
    <AbsoluteFill style={{transform: `rotate(${-k * 300}deg) scale(${1 + k * 0.9})`, filter: `blur(${2 + k * 12}px) saturate(${1 - k * 0.6})`}}>
      <Cam c={c}><TankUnder t={T.rewind - k * 2} dial={0.08} /></Cam>
    </AbsoluteFill>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.09) 0 3px, rgba(0,0,0,0) 3px 9px)'}} />
    </AbsoluteFill>
  );
};

const S_Cave: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.cave;
  const dentist = w('dentist'), cave = w('cave'), bats = w('bats', 7);
  const c = camAt([
    {t: T.cave, z: 1.12, x: 520, y: 1050},
    {t: dentist - 0.02, z: 1.08, x: 520, y: 1040},
    {t: dentist + 0.22, z: 1.38, x: 360, y: 1010, ease: 'expo'},
    {t: cave - 0.05, z: 1.4, x: 370, y: 1000},
    {t: cave + 0.45, z: 1.06, x: 560, y: 980, ease: 'cubic'},
    {t: T.paper, z: 1.1, x: 560, y: 960},
  ], t);
  const hatOff = t < bats + 0.02 ? 0 : easeOut((t - bats - 0.02) / 0.55) * 5;
  const look = hatOff > 0.12 ? ADAMS : ADAMS_TRIP;
  const s = 0.95, gx = 300, gy = 1540;
  const expr: [number, Expr][] = [[0, 'curious'], [bats + 0.02, 'shocked'], [bats + 0.6, 'curious']];
  return (
    <AbsoluteFill {...whipIn(t, T.cave, -1)}>
      <Cam c={c}>
        <CaveScene t={t} out={clamp(0.25 + lt * 0.3, 0, 1)} />
        {/* the fedora flying off (drawn on its own after it leaves the head) */}
        <Stick look={look} x={gx} y={gy} scale={s} t={t} seed={3} expressions={expr} poses={[[0, 'idle'], [cave - 0.1, 'point'], [bats - 0.2, 'idle']]}
          lookX={0.75} lookY={t > cave - 0.1 ? -0.5 : -0.2} turn={0.35} hatOff={hatOff} light={{color: '#FFE2C2', amount: 0.12}} />
      </Cam>
    </AbsoluteFill>
  );
};

const S_Paper: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.paper, z: 1.02, x: 540, y: 900}, {t: T.plan, z: 1.2, x: 520, y: 760}], t);
  return <Cam c={c}><NewspaperScene t={t} /></Cam>;
};

/** half-plane clip of a polygon: keep the side where (x − p)·u has the sign `sgn` */
const clipHalf = (poly: Pt[], p: Pt, u: Pt, sgn: 1 | -1): Pt[] => {
  const side = (q: Pt) => sgn * ((q[0] - p[0]) * u[0] + (q[1] - p[1]) * u[1]);
  const out: Pt[] = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const sa = side(a), sb = side(b);
    if (sa >= 0) out.push(a);
    if ((sa >= 0) !== (sb >= 0)) { const k = sa / (sa - sb); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]); }
  });
  return out;
};
const reflectOver = (q: Pt, p: Pt, u: Pt): Pt => {
  const d = (q[0] - p[0]) * u[0] + (q[1] - p[1]) * u[1];
  return [q[0] - 2 * d * u[0], q[1] - 2 * d * u[1]];
};
const polyCss = (poly: Pt[]) => `polygon(${poly.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(', ')})`;

const S_Plan: React.FC<{t: number}> = ({t}) => {
  const strap = w('strap'), fire = w('firebombs'), drop = w('drop');
  const c1 = camAt([
    {t: T.plan, z: 1.55, x: 540, y: 640},
    {t: strap, z: 1.3, x: 540, y: 660, ease: 'cubic'},
    {t: fire - 0.02, z: 1.28, x: 535, y: 670},
    {t: fire + 0.2, z: 1.4, x: 505, y: 700, ease: 'expo'},
    {t: drop, z: 1.37, x: 508, y: 704},
  ], t);
  // on "drop" the sheet peels up from the bottom-right corner (its pale back showing) to reveal sheet 2: the drop over Japan
  const f0 = drop - 0.1, f1 = drop + 0.22;
  const c2 = camAt([{t: f0, z: 1.0, x: 540, y: 960}, {t: T.mail, z: 1.04, x: 540, y: 985}], t);
  const kBat = ramp(t, T.plan + 0.1, strap + 0.6), kBomb = ramp(t, fire - 0.1, fire + 0.55);
  const sheet1 = <Cam c={c1}><Blueprint t={t} kBat={kBat} kBomb={kBomb} kDrop={0} kMap={0} /></Cam>;
  if (t < f0) return sheet1;
  const sheet2 = <Cam c={c2}><Blueprint t={t} kBat={1} kBomb={1} kDrop={ramp(t, drop + 0.05, drop + 0.9)} kMap={ramp(t, drop + 0.15, drop + 0.95)} /></Cam>;
  if (t >= f1) return sheet2;
  const k = ease((t - f0) / (f1 - f0));
  const L = Math.hypot(1080, 1920), u: Pt = [1080 / L, 1920 / L];
  const p: Pt = [1080 - 1080 * k * 1.02, 1920 - 1920 * k * 1.02];
  const rect: Pt[] = [[0, 0], [1080, 0], [1080, 1920], [0, 1920]];
  const front = clipHalf(rect, p, u, -1);
  const flapSrc = clipHalf(rect, p, u, 1);
  const flap = flapSrc.map((q) => reflectOver(q, p, u));
  return (
    <AbsoluteFill>
      {sheet2}
      {front.length > 2 && <AbsoluteFill style={{clipPath: polyCss(front)}}>{sheet1}</AbsoluteFill>}
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          <linearGradient id="flapG" gradientUnits="userSpaceOnUse" x1={p[0]} y1={p[1]} x2={p[0] - u[0] * 500} y2={p[1] - u[1] * 500}>
            <stop offset="0" stopColor="#B9CCE6" /><stop offset="0.25" stopColor="#E4EDF8" /><stop offset="1" stopColor="#D2E0F2" />
          </linearGradient>
        </defs>
        {flap.length > 2 && (
          <g>
            <polygon points={flap.map((q) => q.join(',')).join(' ')} fill="#0B1E3A" opacity={0.3} transform="translate(-14 -10)" style={{filter: 'blur(10px)'}} />
            <polygon points={flap.map((q) => q.join(',')).join(' ')} fill="url(#flapG)" stroke="#1B1611" strokeWidth={3} strokeLinejoin="round" />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

const S_Mail: React.FC<{t: number}> = ({t}) => {
  const m = w('mails');
  const c = camAt([{t: T.mail, z: 1.18, x: 620, y: 1060}, {t: m - 0.05, z: 1.22, x: 630, y: 1050}, {t: m + 0.2, z: 1.34, x: 660, y: 1040, ease: 'expo'}, {t: T.map, z: 1.37, x: 662, y: 1035}], t);
  const s = 0.95, gx = 580, gy = 1500;
  const slot: Pt = [(745 - gx) / s, (-330 * 0.95 - 4) / s]; // the mailbox slot, in Adams's body units
  const into = ramp(t, m - 0.12, m + 0.08);
  const held = t < m + 0.06;
  const rest: Pt = [100, -268];
  const hand: Pt = [rest[0] + (slot[0] - rest[0]) * ease((t - (T.mail + 0.02)) / 0.3), rest[1] + (slot[1] - rest[1]) * ease((t - (T.mail + 0.02)) / 0.3)];
  const handB: Pt = t > m + 0.12 ? [slot[0] - (slot[0] - rest[0]) * ease((t - m - 0.12) / 0.3), slot[1] - (slot[1] - rest[1]) * ease((t - m - 0.12) / 0.3)] : hand;
  return (
    <Cam c={c}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#F3DFC1" />
      <rect x={-200} y={-200} width={1480} height={1260} fill="#CFE3DC" />
      {/* brick wall + a street lamp: a small-town street */}
      {Array.from({length: 13}, (_, r) => Array.from({length: 9}, (_, k) => (
        <rect key={r + '-' + k} x={-160 + k * 160 + (r % 2) * 80} y={420 + r * 50} width={150} height={42} rx={4} fill={r % 3 ? '#C98E6A' : '#BD8060'} opacity={0.85} />
      )))}
      <rect x={-200} y={1060} width={1480} height={40} fill="#B9A890" />
      <rect x={-200} y={1500} width={1480} height={700} fill="#A89A88" />
      <path d="M -200 1500 L 1280 1500" stroke={INK} strokeWidth={5} />
      <Mailbox x={790} y={1500} s={0.95} flap={t > m - 0.2 && t < m + 0.3 ? 1 : 0} />
      <Stick look={ADAMS} x={gx} y={gy} scale={s} t={t} seed={5} expressions={[[0, 'warm'], [m + 0.15, 'smug']]}
        hands={{r: t < m + 0.12 ? hand : handB}} handShape={{r: held ? 'hold' : 'open'}}
        hold={held ? {r: <g transform={`translate(${into * 10} ${-into * 12}) rotate(-70)`} opacity={1 - into * 0.9}><Envelope x={0} y={0} s={0.5} /></g>} : undefined}
        lookX={0.7} lookY={0.15} turn={0.3} />
    </Cam>
  );
};

const S_Map: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, T.map + 0.02, T.pres - 0.12);
  const c = camAt([{t: T.map, z: 1.25, x: 300, y: 1000}, {t: T.pres, z: 1.15, x: 640, y: 820, ease: 'sine'}], t);
  return <AbsoluteFill {...whipIn(t, T.map, 1)}><Cam c={c}><MapTrail t={t} k={k} /></Cam></AbsoluteFill>;
};

/** Office corner: window + curtains, a desk; the President reads the letter lying on the desk, hands resting on it. */
const S_Pres: React.FC<{t: number}> = ({t}) => {
  const note = w('note');
  const c = camAt([{t: T.pres, z: 1.05, x: 540, y: 980}, {t: note - 0.02, z: 1.1, x: 540, y: 960}, {t: note + 0.22, z: 1.62, x: 540, y: 905, ease: 'expo'}, {t: T.memo, z: 1.66, x: 540, y: 900}], t);
  const s = 1.12, gx = 540, gy = 1460, sit = 250;
  const deskTop = gy - 268 * s; // front edge of the desk top
  const depth = 62 * s; // visible top surface (seen slightly from above)
  const hands = {l: [-80, -290] as Pt, r: [80, -290] as Pt};
  const elbows = {l: [-118, -318] as Pt, r: [118, -318] as Pt};
  const common = {look: PRESIDENT, x: gx, y: gy, scale: s, t, seed: 9, sit, hands, elbows, handShape: {l: 'open' as const, r: 'open' as const}, shadow: false,
    expressions: [[0, 'neutral'], [note - 0.05, 'thinking']] as [number, Expr][], lookX: 0, lookY: t < note - 0.1 ? 0.85 : 0.2, noLegs: true};
  const ly = gy - 296 * s; // letter centre on the desk
  return (
    <Cam c={c}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#E7DCC2" />
      {/* window with curtains, behind him */}
      <rect x={300} y={420} width={480} height={600} fill="#BFDCE6" stroke={INK} strokeWidth={6} />
      <path d="M 300 720 L 780 720 M 540 420 L 540 1020" stroke="#F4F1EA" strokeWidth={12} />
      <path d="M 300 820 Q 420 760 560 840 Q 680 900 780 860 L 780 1020 L 300 1020 Z" fill="#9CC48A" opacity={0.6} />
      <path d="M 250 380 L 380 380 Q 350 700 400 1080 L 250 1080 Z" fill="#3E5A8A" stroke={INK} strokeWidth={5} />
      <path d="M 830 380 L 700 380 Q 730 700 680 1080 L 830 1080 Z" fill="#3E5A8A" stroke={INK} strokeWidth={5} />
      <rect x={230} y={360} width={620} height={30} rx={10} fill="#C9A227" stroke={INK} strokeWidth={4} />
      {/* bookcase + flag stand at the sides */}
      <rect x={-200} y={300} width={400} height={1000} fill="#8A6A4A" stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3].map((r) => <g key={r}>{Array.from({length: 7}, (_, k) => <rect key={k} x={-150 + k * 44} y={360 + r * 220} width={34} height={160 - (k % 3) * 18} fill={['#7A2A2E', '#2F5E8C', '#C9A227', '#3E6A4A'][(k + r) % 4]} stroke={INK} strokeWidth={3} />)}<rect x={-200} y={520 + r * 220} width={400} height={18} fill="#6E5236" /></g>)}
      <path d="M 960 1300 L 960 470" stroke="#C9A227" strokeWidth={10} />
      <path d="M 960 480 Q 900 560 960 640 Q 1010 720 960 800 L 1060 800 L 1060 480 Z" fill="#E9E4DC" stroke={INK} strokeWidth={4} />
      <rect x={-200} y={1300} width={1480} height={900} fill="#8C6A52" />
      <Stick {...common} id="presB" layer="body" />
      {/* the desk: top surface, front edge, front panel */}
      <path d={`M ${100} ${deskTop - depth} L ${980} ${deskTop - depth} L ${1020} ${deskTop} L ${60} ${deskTop} Z`} fill="#7E5838" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${130} ${deskTop - depth * 0.45} L ${950} ${deskTop - depth * 0.45}`} stroke="#8E6844" strokeWidth={4} opacity={0.7} />
      <rect x={60} y={deskTop} width={960} height={36} rx={4} fill="#6E4A30" stroke={INK} strokeWidth={6} />
      <rect x={90} y={deskTop + 36} width={900} height={700} fill="#5A3A24" stroke={INK} strokeWidth={6} />
      {[0, 1].map((k) => <rect key={k} x={130 + k * 460} y={deskTop + 86} width={360} height={260} rx={10} fill="#64432C" stroke={INK} strokeWidth={4} />)}
      <g transform={`translate(${gx + 330} ${deskTop - depth * 0.4})`}>
        <path d="M -30 0 L -18 -70 L 18 -70 L 30 0 Z" fill="#2F5E3E" stroke={INK} strokeWidth={4} />
        <path d="M -50 -70 L 50 -70 L 30 -120 L -30 -120 Z" fill="#3E7A52" stroke={INK} strokeWidth={4} />
      </g>
      {/* the letter lying on the desk (seen in perspective) */}
      <g transform={`translate(${gx} ${ly})`}>
        <path d={`M ${-66 * s} ${-22 * s} L ${66 * s} ${-22 * s} L ${76 * s} ${22 * s} L ${-76 * s} ${22 * s} Z`} fill="#FFFDF6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {[0, 1, 2].map((k) => <path key={k} d={`M ${(-52 - k * 2) * s} ${(-12 + k * 11) * s} L ${(40 + k * 3 - (k % 2) * 24) * s} ${(-12 + k * 11) * s}`} stroke="#B8B0A2" strokeWidth={4} strokeLinecap="round" />)}
      </g>
      <Stick {...common} id="presA" layer="arms" />
    </Cam>
  );
};

const S_Memo: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.memo, z: 1.06, x: 560, y: 940}, {t: T.pile, z: 1.16, x: 600, y: 930}], t);
  const ws = ['This', 'man', 'is', 'not', 'a', 'nut.'].map((x, i) => ({w: x, at: W.filter((q) => q.start >= T.memo - 0.01)[i].start}));
  return <Cam c={c}><Memo t={t} words={ws} penAt={T.memo} /></Cam>;
};

const S_Pile: React.FC<{t: number}> = ({t}) => {
  const land = w('reasonable') + 0.02;
  const c = camAt([{t: T.pile, z: 1.12, x: 540, y: 1000}, {t: T.lab, z: 1.18, x: 540, y: 990}], t);
  return <Cam c={c} shake={shakeAt(t, land + 0.12, 10, 0.25)}><IdeaPile t={t} land={land} /></Cam>;
};

const S_Lab: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.lab, z: 1.04, x: 540, y: 1000}, {t: w('napalm') - 0.1, z: 1.1, x: 520, y: 1010}, {t: T.batCU, z: 1.14, x: 505, y: 1050, ease: 'cubic'}], t);
  const s = 1.0, gx = 480, gy = 1420, benchY = gy - 250 * s;
  const batX = 830;
  const tip = ramp(t, T.lab + 0.3, T.batCU);
  const rH: Pt = [108 + tip * 30, -268];
  const common = {look: FIESER, x: gx, y: gy, scale: s, t, seed: 13, shadow: false,
    hands: {l: [-122, -262] as Pt, r: rH}, handShape: {l: 'open' as const, r: 'hold' as const},
    hold: {r: <g transform="rotate(4)"><Tweezers len={150} t={t} /></g>},
    expressions: [[0, 'thinking'], [w('napalm'), 'curious']] as [number, Expr][], lookX: 0.8, lookY: 0.55, turn: 0.25};
  return (
    <Cam c={c}>
      <LabBack t={t} />
      <Stick {...common} id="fiB" layer="body" />
      <BenchTop t={t} y={benchY} />
      <Glassware t={t} y={benchY} />
      {/* a wooden block for the bat to perch on, and the bat watching the tweezers */}
      <rect x={batX - 50} y={benchY - 40} width={100} height={40} rx={4} fill="#B68752" stroke={INK} strokeWidth={4} />
      <Bat x={batX} y={benchY - 40 - 40} s={0.82} t={t} seed={21} mode="perch" lookX={-0.9} lookY={0.2} wide={ramp(t, T.batCU - 0.5, T.batCU)} />
      <Stick {...common} id="fiA" layer="arms" />
      <Labels t={t} list={[{t0: w('napalm') - 0.03, t1: T.batCU, text: 'NAPALM', x: 200, y: benchY - 190, kind: 'tag', rot: -4}]} />
    </Cam>
  );
};

const S_BatCU: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.batCU, z: 1.0, x: 540, y: 960}, {t: T.fridge, z: 1.08, x: 540, y: 940}], t);
  const k = ramp(t, T.batCU + 0.15, w('bat', 23.5));
  return (
    <Cam c={c}>
      <g style={{filter: 'blur(9px)'}}><LabBack t={t} /></g>
      <rect x={-200} y={1240} width={1480} height={900} fill="#3E3A3C" />
      <Bat x={560} y={1040} s={3.0} t={t} seed={21} mode="perch" wide={ramp(t, T.batCU, T.batCU + 0.18)} lookX={-0.4 + k * 0.3} lookY={0.5} />
      <g transform={`translate(${-260 + k * 520} ${1030 - k * 20}) scale(2.4)`}><Tweezers len={150} t={t} /></g>
    </Cam>
  );
};

const S_Fridge: React.FC<{t: number}> = ({t}) => {
  const ch = w('chill');
  const c = camAt([{t: T.fridge, z: 1.0, x: 540, y: 960}, {t: ch + 0.3, z: 1.04, x: 540, y: 960}, {t: T.casing, z: 1.36, x: 560, y: 980, ease: 'cubic'}], t);
  return <Cam c={c}><FridgeScene t={t} open={ramp(t, ch - 0.05, ch + 0.4)} /></Cam>;
};

const S_Casing: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.casing, z: 1.3, x: 540, y: 1430}, {t: T.nm, z: 1.08, x: 540, y: 820, ease: 'sine'}], t);
  const count = 1040 * ease((t - w('over', 26)) / (w('thousand') + 0.3 - w('over', 26)));
  return <Cam c={c}><CasingCutaway t={t} count={count} /></Cam>;
};

const S_NM: React.FC<{t: number}> = ({t}) => {
  const [px, py] = nmXY(104.23, 32.42);
  const c = camAt([{t: T.nm, z: 1.0, x: 540, y: 960}, {t: T.base - 0.36, z: 1.22, x: 620, y: 1000}, {t: T.base, z: 3.2, x: px, y: py - 60, ease: 'expo'}], t);
  return <Cam c={c}><NMMap t={t} pin={ramp(t, T.nm + 0.25, T.nm + 0.6)} /></Cam>;
};

const S_Base: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.base, z: 1.45, x: 470, y: 1250}, {t: T.base + 0.5, z: 1.1, x: 540, y: 1100, ease: 'expo'}, {t: T.tech, z: 1.04, x: 540, y: 1060}], t);
  return (
    <Cam c={c}>
      <BaseWide t={t} idp="bw1" />
      <Table x={790} y={1660} s={0.62} />
      <Crate x={720} y={1660 - 230 * 0.62 - 14} s={0.42} />
      <Crate x={860} y={1660 - 230 * 0.62 - 14} s={0.42} />
    </Cam>
  );
};

/** the technician at his table: clips a bomb on a groggy bat, thumbs up … "less so" … then the crate pops. */
const TechTable: React.FC<{t: number; phase: 'clip' | 'crate'}> = ({t, phase}) => {
  const live = w('live'), bombs = w('bombs', 34), less = w('less'), get = w('get', 36);
  const s = 1.04, gx = 420, gy = 1450, tableY = gy - 250 * s;
  const batX = 640;
  const batOn = t >= live + 0.02;
  const rest: Pt = [76, -258];
  let rH: Pt = rest;
  let shape: 'fist' | 'open' | 'thumb' | 'hold' = 'open';
  if (phase === 'clip') {
    const reach = ramp(t, T.tech + 0.2, live - 0.05);
    const clipT: Pt = [(batX - gx) / s - 16, (tableY - 24 - 44 - gy) / s];
    const up: Pt = [150, -350];
    const thumb = ramp(t, bombs - 0.18, bombs + 0.05);
    const lower = ramp(t, less + 0.05, T.crate);
    const base: Pt = [rest[0] + (clipT[0] - rest[0]) * reach, rest[1] + (clipT[1] - rest[1]) * reach];
    const th: Pt = [base[0] + (up[0] - base[0]) * thumb, base[1] + (up[1] - base[1]) * thumb];
    rH = [th[0] + lower * 26, th[1] + lower * 62];
    shape = thumb > 0.5 ? 'thumb' : reach > 0.6 ? 'hold' : 'open';
  }
  const grab = phase === 'crate' ? ramp(t, w('loose') - 0.15, w('loose') + 0.1) : 0;
  const lid = phase === 'crate' ? ramp(t, get - 0.04, get + 0.12) : 0;
  const ex: [number, Expr][] = phase === 'clip'
    ? [[0, 'content'], [bombs - 0.1, 'proud'], [less + 0.08, 'neutral']]
    : [[0, 'neutral'], [get + 0.05, 'shocked']];
  const common = {look: TECH, x: gx, y: gy, scale: s, t, seed: 17, shadow: false,
    hands: phase === 'clip' ? {l: [-76, -258] as Pt, r: rH} : {l: [-76, -258] as Pt, r: [rest[0] + (175 - rest[0]) * grab, rest[1] + (-385 - rest[1]) * grab] as Pt},
    elbows: {l: [-95, -285] as Pt, r: (phase === 'crate' ? [95 + grab * 35, -285 - grab * 15] : [95, -285]) as Pt},
    handShape: {l: 'open' as const, r: phase === 'clip' ? shape : 'open' as const},
    expressions: ex,
    lookX: phase === 'clip' ? (t > bombs - 0.15 ? 0 : 0.8) : 0.6 + grab * 0.2, lookY: phase === 'clip' ? (t > bombs - 0.15 ? 0 : 0.5) : -0.6 * grab,
    turn: phase === 'clip' && t > bombs - 0.15 ? 0 : 0.3};
  const flyers = [0, 1, 2, 3, 4];
  return (
    <g>
      <DesertBackdrop h={1920} horizon={1040} t={t} id={'tt' + phase} mesaScale={0.8} />
      <ControlTower x={180} y={1080} s={0.38} t={t} />
      <FuelTank x={880} y={1100} s={0.3} t={t} id={'ttT' + phase} drip={false} />
      <Stick {...common} id={'teB' + phase} layer="body" />
      <Table x={540} y={gy + 40} s={1.15} w={900} h={(gy + 40 - tableY) / 1.15} />
      <Crate x={860} y={tableY - 22} s={0.62} lid={lid} empty={phase === 'crate'} />
      {phase === 'clip' && <Bat x={batX} y={tableY - 24 - 54 * 0.9} s={0.9} t={t} seed={23} mode="groggy" bomb={batOn ? {dial: 0.12} : null} lookX={-0.3} />}
      <Stick {...common} id={'teA' + phase} layer="arms" />
      {phase === 'crate' && flyers.map((i) => {
        const a = t - get - 0.05 - i * 0.11;
        if (a < 0) return null;
        const dirs = [[-560, -300], [-300, -620], [-700, -80], [-120, -760], [-480, -520]][i];
        const bx = 860 + a * dirs[0] * 1.3 + Math.sin(a * 9 + i) * 26;
        const by = tableY - 70 + a * dirs[1] * 1.3 + Math.sin(a * 7 + i * 2) * 18;
        return <Bat key={i} x={bx} y={by} s={0.42} t={t} seed={40 + i} mode="fly" flapRate={8} rot={(Math.atan2(dirs[1], dirs[0]) * 180) / Math.PI + 90} bomb={{dial: 0.1}} />;
      })}
    </g>
  );
};
const S_Tech: React.FC<{t: number}> = ({t}) => {
  const bombs = w('bombs', 34), less = w('less');
  const c = camAt([
    {t: T.tech, z: 1.12, x: 520, y: 1050}, {t: bombs - 0.05, z: 1.16, x: 520, y: 1040},
    {t: bombs + 0.18, z: 1.36, x: 480, y: 1000, ease: 'expo'}, {t: less - 0.02, z: 1.38, x: 480, y: 1000},
    {t: less + 0.2, z: 1.7, x: 470, y: 960, ease: 'expo'}, {t: T.crate, z: 1.74, x: 470, y: 960},
  ], t);
  return <Cam c={c} filter={`saturate(${1 - ramp(t, w('live'), T.crate) * 0.35})`}><TechTable t={t} phase="clip" /></Cam>;
};
const S_Crate: React.FC<{t: number}> = ({t}) => {
  const get = w('get', 36);
  const c = camAt([{t: T.crate, z: 1.1, x: 600, y: 1040}, {t: T.drop, z: 1.16, x: 600, y: 1020}], t);
  return <Cam c={c} shake={shakeAt(t, get, 12, 0.3)} filter="saturate(0.55)"><TechTable t={t} phase="crate" /></Cam>;
};
/** SILENCE DROP: the empty crate, nearly monochrome, everything still. */
const S_Drop: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.drop, z: 1.0, x: 540, y: 960}, {t: T.hinge, z: 1.03, x: 540, y: 955}], t);
  return (
    <Cam c={c} filter="saturate(0.08) contrast(1.05)">
      <rect x={-200} y={-200} width={1480} height={2400} fill="#2A2A2A" />
      <rect x={-200} y={1180} width={1480} height={900} fill="#3A3A3A" />
      <Crate x={540} y={1260} s={2.1} lid={1} empty />
    </Cam>
  );
};

/** THE HINGE: low and wide from the ground — bats tucked under the barracks eaves and under the tank; dials tick to zero. */
const HingeScene: React.FC<{t: number; alarm: boolean; dial: number}> = ({t, alarm, dial}) => {
  const gy = 1460;
  const bS = 1.55, tS = 1.05;
  const eave = gy + BARRACKS_EAVE * bS;
  const under = gy - 210 * tS;
  const hideT = w('hide');
  return (
    <g>
      <DesertBackdrop h={1920} horizon={gy - 40} t={t} id="hg" ash={0.35} mesaScale={1.2} />
      <Barracks x={-560} y={gy} s={bS} />
      <FuelTank x={720} y={gy} s={tS} t={t} id="hgT" drip />
      {[0, 1, 2].map((k) => <Bat key={k} x={60 + k * 150} y={eave + 4} s={0.48} t={t} seed={50 + k} mode="hang" bomb={{dial, alarm}} />)}
      <Bat x={640} y={under} s={0.66} t={t} seed={11} mode="hang" bomb={{dial, alarm}} />
      <Bat x={840} y={under} s={0.5} t={t} seed={57} mode="hang" bomb={{dial, alarm}} />
      {/* one more darting in under the eave on "hide" */}
      {t > hideT - 0.4 && t < hideT + 0.25 && (() => {
        const k = ramp(t, hideT - 0.4, hideT + 0.25);
        return <Bat x={1150 - k * 690} y={eave + 300 - k * 260} s={0.5} t={t} seed={61} mode="fly" flapRate={9} rot={-14} bomb={{dial, alarm}} />;
      })()}
      {t >= hideT + 0.25 && <Bat x={460} y={eave + 4} s={0.48} t={t} seed={61} mode="hang" bomb={{dial, alarm}} />}
      <Scrub x={360} y={gy + 120} s={2.4} t={t} seed={3} col="#6E7A46" />
      <Scrub x={980} y={gy + 200} s={2.8} t={t} seed={8} col="#6E7A46" />
    </g>
  );
};
const S_Hinge: React.FC<{t: number}> = ({t}) => {
  const says = w('says', 39);
  const c = camAt([{t: T.hinge, z: 1.12, x: 520, y: 700}, {t: says - 0.1, z: 1.3, x: 640, y: 1150, ease: 'sine'}, {t: says + 0.15, z: 1.42, x: 660, y: 1180, ease: 'expo'}, {t: T.barr, z: 1.46, x: 600, y: 1190}], t);
  const red = ramp(t, says, says + 0.3);
  return (
    <Cam c={c} shake={shakeAt(t, says, 7, 0.25)} filter={`saturate(${0.25 + red * 0.55})`}>
      <HingeScene t={t} alarm={t >= says} dial={track([[T.hinge, 0.1], [says - 0.5, 0]], t, 0.5)} />
      {red > 0 && <rect x={-400} y={-400} width={1900} height={2800} fill="#D93A2B" opacity={0.1 * red + 0.06 * red * Math.max(0, Math.sin(t * 16))} />}
    </Cam>
  );
};

const S_Barracks: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.barr, z: 1.15, x: 520, y: 900}, {t: T.tower, z: 1.25, x: 560, y: 880}], t);
  const k = ramp(t, T.barr, T.barr + 0.42);
  const s = 2.6, x0 = -300, gy = 1700;
  const eave = gy + BARRACKS_EAVE * s;
  return (
    <Cam c={c} filter="saturate(0.65)">
      <DesertBackdrop h={1920} horizon={1300} t={t} id="br" ash={0.3} />
      <Barracks x={x0} y={gy} s={s} />
      {k < 1 ? <Bat x={1150 - k * 600} y={eave + 260 - k * 260} s={1.0} t={t} seed={70} mode="fly" flapRate={9} rot={-12} bomb={{dial: 0, alarm: true}} />
        : <Bat x={550} y={eave + 2} s={1.0} t={t} seed={70} mode="hang" bomb={{dial: 0, alarm: true}} />}
      <rect x={-400} y={-400} width={1900} height={2800} fill="#D93A2B" opacity={0.08} />
    </Cam>
  );
};
const S_Tower: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.tower, z: 1.0, x: 540, y: 960}, {t: T.tank, z: 1.1, x: 540, y: 930}], t);
  const s = 2.8, tx = 540, ty = 2130;
  const winTop = ty - 516 * s;
  const k = ramp(t, T.tower, T.tower + 0.4);
  return (
    <Cam c={c} filter="saturate(0.65)">
      <DesertBackdrop h={1920} horizon={1700} t={t} id="tw" ash={0.3} />
      <ControlTower x={tx} y={ty} s={s} t={t} />
      {/* the bat inside the middle window, hanging from the frame */}
      {k < 1 ? <Bat x={1150 - k * 610} y={winTop + 280 - k * 270} s={1.1} t={t} seed={71} mode="fly" flapRate={9} rot={-10} bomb={{dial: 0, alarm: true}} />
        : <Bat x={540} y={winTop + 12} s={1.1} t={t} seed={71} mode="hang" bomb={{dial: 0, alarm: true}} />}
      <rect x={-400} y={-400} width={1900} height={2800} fill="#D93A2B" opacity={0.08} />
    </Cam>
  );
};
const S_Tank: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.tank, z: 1.22, x: 540, y: 1000, r: -5}, {t: T.burn, z: 1.32, x: 530, y: 990, r: -7}], t);
  return (
    <Cam c={c} filter="saturate(0.7)">
      <TankUnder t={t} dial={0} alarm ash={0.3} />
      <rect x={-400} y={-400} width={1900} height={2800} fill="#D93A2B" opacity={0.08 + 0.05 * Math.max(0, Math.sin(t * 16))} />
    </Cam>
  );
};

/** "The base burns." — the technician faces us, calm; behind him the fuel tank goes up. */
const S_Burn: React.FC<{t: number}> = ({t}) => {
  const b = w('burns');
  const boom = ramp(t, b - 0.02, b + 0.3);
  const c = camAt([{t: T.burn, z: 1.06, x: 520, y: 1060}, {t: T.navy, z: 1.12, x: 520, y: 1040}], t);
  const B = BASE;
  const tankC: Pt = [B.tank.x, B.tank.y - (210 + 140) * B.tank.s];
  return (
    <Cam c={c} shake={shakeAt(t, b, 16, 0.4)}>
      <BaseWide t={t} heat={0.6 + boom * 0.4} burn={0.5 + boom * 0.4} fire={0.8} smoke={1} idp="bb" />
      {/* the tank fire */}
      {boom > 0 && (
        <g>
          <circle cx={tankC[0]} cy={tankC[1]} r={60 + boom * 260} fill="#FFD25A" opacity={0.75 * (1 - boom * 0.5)} />
          <circle cx={tankC[0]} cy={tankC[1]} r={40 + boom * 180} fill="#F08A24" opacity={0.85} />
          <Flames x={tankC[0]} y={tankC[1] + 60} w={420} h={340} t={t} k={boom} seed={2} />
          <Smoke x={tankC[0]} y={tankC[1] - 100} s={1.1} t={t} k={boom} seed={5} col="#5A5654" />
        </g>
      )}
      <Stick look={TECH} x={300} y={1540} scale={1.08} t={t} seed={17} expression="neutral" pose="idle" lookX={0} lookY={0} light={{color: '#FFB070', amount: 0.25}} />
    </Cam>
  );
};

/** Morning after, ash grey: the Navy takes the clipboard. */
const Clipboard: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-80} width={120} height={160} rx={8} fill="#A8784A" stroke={INK} strokeWidth={4.5} />
    <rect x={-48} y={-64} width={96} height={134} fill="#FFFDF6" stroke={INK} strokeWidth={3} />
    <rect x={-24} y={-88} width={48} height={22} rx={5} fill="#B8C0C6" stroke={INK} strokeWidth={3.5} />
    {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={-38} y={-44 + k * 20} width={70 - (k % 2) * 20} height={6} rx={3} fill="#B8B0A2" />)}
  </g>
);
const S_Navy: React.FC<{t: number}> = ({t}) => {
  const takes = w('takes');
  const c = camAt([{t: T.navy, z: 1.08, x: 540, y: 1050}, {t: takes - 0.05, z: 1.12, x: 545, y: 1040}, {t: takes + 0.2, z: 1.28, x: 550, y: 1010, ease: 'expo'}, {t: T.file, z: 1.3, x: 550, y: 1005}], t);
  const s = 1.0, gy = 1500, tx = 380;
  const walk = ramp(t, T.navy, T.navy + 0.5);
  const nx = 1010 - walk * 330;
  const handOff = takes + 0.04;
  // the clipboard hangs from whoever holds it, by its top clip (one hand, arm relaxed: no "( )" arms)
  const techIdle: Pt = [66, -161];
  const techOffer: Pt = [118, -196]; // hip height, arm a little out: a natural low hand-over
  const offer = ramp(t, T.navy + 0.3, takes - 0.12);
  const back = ramp(t, handOff, handOff + 0.32);
  const techHand: Pt = t < handOff
    ? [techIdle[0] + (techOffer[0] - techIdle[0]) * offer, techIdle[1] + (techOffer[1] - techIdle[1]) * offer]
    : [techOffer[0] + (techIdle[0] - techOffer[0]) * back, techOffer[1] + (techIdle[1] - techOffer[1]) * back];
  const offerW: Pt = [tx + techOffer[0] * s, gy + techOffer[1] * s];
  // Navy is mirrored (flip): his body +x points to screen-LEFT
  const toNavy = (p: Pt): Pt => [-(p[0] - nx) / s, (p[1] - gy) / s];
  const navyIdle: Pt = [66, -161];
  const navyCarry: Pt = [82, -176];
  const reach = ramp(t, takes - 0.3, takes - 0.02);
  const grip = toNavy([offerW[0] + 30, offerW[1]]);
  const navyHand: Pt = t < handOff
    ? [navyIdle[0] + (grip[0] - navyIdle[0]) * reach, navyIdle[1] + (grip[1] - navyIdle[1]) * reach]
    : [grip[0] + (navyCarry[0] - grip[0]) * back, grip[1] + (navyCarry[1] - grip[1]) * back];
  const navyHandW: Pt = [nx - navyHand[0] * s, gy + navyHand[1] * s];
  const techHandW: Pt = [tx + techHand[0] * s, gy + techHand[1] * s];
  const clip: Pt = t < handOff ? techHandW : [navyHandW[0] - 30 * (1 - back), navyHandW[1]];
    const common = {seed: 17, t, scale: s};
  return (
    <Cam c={c} filter="saturate(0.45)">
      <BaseWide t={t} ash={1} burn={1} smoke={0.6} idp="nv" />
      <rect x={-400} y={-400} width={1900} height={2800} fill="#8C8884" opacity={0.18} />
      {(['body', 'arms'] as const).map((layer) => (
        <React.Fragment key={layer}>
          <Stick {...common} look={TECH} x={tx} y={gy} hands={{r: techHand}} handShape={{r: t < handOff ? 'hold' : 'fist'}} expression="neutral" lookX={0.7} turn={0.25} id={'tn' + layer} layer={layer} />
          <Stick {...common} seed={19} look={NAVY} x={nx} y={gy} flip walk={walk < 1 ? 1.8 : 0} hands={{r: navyHand}}
            handShape={{r: reach > 0.6 || t >= handOff ? 'hold' : 'fist'}} expression="neutral" lookX={0.75} turn={0.25} id={'nn' + layer} layer={layer} />
          {layer === 'body' && <Clipboard x={clip[0]} y={clip[1] + 74} s={0.9} />}
        </React.Fragment>
      ))}
    </Cam>
  );
};

const S_File: React.FC<{t: number}> = ({t}) => {
  const cn = w('cancels');
  const c = camAt([{t: T.file, z: 1.04, x: 540, y: 1040}, {t: cn - 0.05, z: 1.12, x: 600, y: 1020}, {t: cn + 0.16, z: 1.38, x: 700, y: 1010, ease: 'expo'}, {t: T.money, z: 1.42, x: 700, y: 1000}], t);
  return (
    <Cam c={c} shake={shakeAt(t, cn + 0.02, 12, 0.3)} filter="saturate(0.6)">
      <ProjectFile t={t} flips={[T.file + 0.35, T.file + 0.8]} stampAt={cn} />
    </Cam>
  );
};

const S_Money: React.FC<{t: number}> = ({t}) => {
  const m = w('million');
  const c = camAt([{t: T.money, z: 1.15, x: 620, y: 1020}, {t: T.aerial, z: 1.06, x: 640, y: 1080}], t);
  return <Cam c={c} filter="saturate(0.6)"><MoneySlide t={t} at={m - 0.04} /></Cam>;
};

const S_Aerial: React.FC<{t: number}> = ({t}) => {
  const burn = w('burn', 53), one = w('one', 53.5);
  const c = camAt([{t: T.aerial, z: 1.4, x: 520, y: 1300}, {t: burn - 0.05, z: 1.12, x: 520, y: 1080, ease: 'sine'}, {t: one + 0.15, z: 1.2, x: 500, y: 1150, ease: 'expo'}, {t: T.loop, z: 1.24, x: 500, y: 1140}], t);
  return (
    <Cam c={c} filter="saturate(0.35)">
      <BaseWide t={t} ash={1} burn={1} smoke={1} idp="ae" />
      <rect x={-400} y={-400} width={1900} height={2800} fill="#8C8884" opacity={0.15} />
    </Cam>
  );
};

/** The loop: whip down out of the ash into the frame-1 picture, still moving at the cut. */
const S_Loop: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.loop, z: 1.02, x: 540, y: 560}, {t: BATS_END + 0.12, z: 1.0, x: 540, y: 960, ease: 'cubic'}], t);
  const k = (t - T.loop) / 0.2;
  const blur = k < 1 ? `url(#whipblurV)` : undefined;
  return <Cam c={c} filter={blur}><TankUnder t={t} dial={0.08} /></Cam>;
};

const SHOTS: [number, React.FC<{t: number}>][] = [
  [0, S_Hook], [T.rewind, S_Rewind], [T.cave, S_Cave], [T.paper, S_Paper], [T.plan, S_Plan], [T.mail, S_Mail], [T.map, S_Map],
  [T.pres, S_Pres], [T.memo, S_Memo], [T.pile, S_Pile], [T.lab, S_Lab], [T.batCU, S_BatCU], [T.fridge, S_Fridge], [T.casing, S_Casing],
  [T.nm, S_NM], [T.base, S_Base], [T.tech, S_Tech], [T.crate, S_Crate], [T.drop, S_Drop], [T.hinge, S_Hinge], [T.barr, S_Barracks],
  [T.tower, S_Tower], [T.tank, S_Tank], [T.burn, S_Burn], [T.navy, S_Navy], [T.file, S_File], [T.money, S_Money], [T.aerial, S_Aerial],
  [T.loop, S_Loop],
];
export const BATS_SHOT_STARTS = SHOTS.map(([s]) => s);

export const BatsVideo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  let idx = 0;
  while (idx + 1 < SHOTS.length && SHOTS[idx + 1][0] <= t) idx++;
  const Shot = SHOTS[idx][1];
  const fuse = track(FUSE, t, 0.4);
  const alarm = t >= w('says', 39) && t < T.navy;
  const greyHud = t >= T.drop && t < T.hinge ? 0.9 : t >= T.paper && t < T.plan ? 0.6 : 0;
  const spin = t >= T.rewind && t < T.cave + 0.3 ? -ramp(t, T.rewind, T.cave + 0.3) * 720 : 0;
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
        <BombClock t={t} fuse={fuse} dates={DATES} alarm={alarm} grey={greyHud} spin={spin} />
        <Stamps t={t} list={DECISIONS} grey={greyHud} />
      </svg>
      <StickCaptions words={W} keys={['seventeen', 'nut', 'thousand', '1943', 'burns', 'million', 'own']} hideFrom={[[T.drop, T.hinge]]} />
      <Audio src={staticFile('stickman/bats/voice.mp3')} />
    </AbsoluteFill>
  );
};

/** Review helper: one still per shot (the middle of each shot). */
export const batsShotMids = () => SHOTS.map(([s], i) => ((s + (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : BATS_END)) / 2));
