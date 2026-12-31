/* "eucharist" ("Why Did Jesus Let Them Leave?"): THE SOUND PLAN, keyed to the picture's own times (S.*, word times, the shots' constants).
   Cue list from docs/eucharist/beats.md, [SFX & PACING]; the shape is src/faith2/faith2Sound.ts. No typed second: a small number added to a
   word or a cut is the shot file's own offset (the lines are listed in MIRRORS and checked by the export: a changed line is a WARNING).
     - "The crowd walked out on Jesus." is the voice ALONE (to HOOK_END = S.S02): no step, no bread, no music under it;
     - the sandals are the drawn walkers' own footfalls (stepsFromRoute on the same routes the picture uses);
     - Christ's words get the fewest sounds: under them only the room, and what moves;
     - THE HARD SILENCE (`hush`): the gap between "symbol." and "He wouldn't say it"; music and effects do not come back after it (`stay`),
       so the last three seconds are the voice over the room's own quiet, exactly like the first sentence it loops into.
   Export for the mix:  npx tsx tools/euch_sound_export.ts  ->  src/data/eucharist_sound.json, read by tools/sfx_eucharist.py.
   `db` of a spot = how far its loudest 50 ms sits UNDER the voice as heard (4 dB lower on a word). `db` of a bed = its average under it. */
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import {LAMP_STEP_2027} from '../engine/Lampstand';
import {planRoute, routeAt, type Route} from '../engine/motion/Locomotion';
import {stepsFromRoute} from '../engine/sound/Foley';
import type {Bed, Cue} from '../faith/faithSound';
import {MAIN_CAM, NEAR_CAM, SYN_PEOPLE, leaver, leavers, type Leaver} from './EuchSynA';
import {D_CAMS} from './EuchSynD';
import {E_SEC, FPS, S, at, endOf} from './euchTimes';

export const DUR = E_SEC;
/** the hook sentence ends here: before it only the voice */
export const HOOK_END = S.S02;
/** the hard silence, and everything after it: only the voice and the room tone */
export const hush: [number, number] = [endOf('symbol', 90.5) + 0.02, at("He wouldn't", 91.5)];
export const stay = true;

const frame = (t: number) => Math.ceil(t * FPS - 1e-6) / FPS;
const ease = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * u * (u * (u * 6 - 15) + 10); };
/** the moment a smooth move that starts at `a` and lasts `d` is `k` done: when it can be seen to go */
const under = (a: number, d: number, k = 0.1) => { let u = 0; while (u < 1 && ease(u) < k) u += 0.002; return a + d * u; };
const cue = (id: string, t: number, slot: string, db: number, seen: string, o: Partial<Cue> = {}): Cue => ({id, at: t, t: frame(t), slot, db, seen, ...o});

/* ------------------------------------------------------------------ the shots' own times */
const T = {
  handUp: at('my flesh', 8.5) - 0.45, ask: S.S05b - 0.3, handCollar: S.S08 + 0.04, rise: S.S09b + 0.3,
  w0: S.S10 + 0.2, per: (S.S11 - 0.35 - S.S10 - 0.2) / 5, markA: at('plain', 33) - 0.1, markB: at('rough', 35.4) - 0.1, chew: at('chewing', 36),
  m0: S.S12 + 0.12, four: at('four', 38.3),
  breakAt: at('body', 62.5) - 0.06, tA0: S.S19 + 0.45, tA1: at('first', 64.5) + 0.1, tR1: at('those', 65.5), pen2: at('the flesh', 69.5) - 0.8, gives: [S.S22c + 0.62, S.S22c + 1.5],
};
/** a town's mark turns red when the road to it is this much drawn (Town: k = cl(kA * 3 - 2) > 0.5) */
const townAt = (a: number, b: number) => under(a, b - a, 2.5 / 3);
export const MIRRORS: {file: string; line: string}[] = [
  {file: 'src/eucharist/EuchOpen.tsx', line: "F('c12', -1, 0.5), F('c2', 1, 1.1, 'stroll'), F('c8', -1, 1.9, 'brisk'), F('c14', 1, 2.5), F('c16', -1, 3.1, 'elder'), F('c0', 1, 3.6),"},
  {file: 'src/eucharist/EuchOpen.tsx', line: 'leaver(key, [side * 1.05, 0, 0.8], side * 0.05, style, {back: 6, cameBy: FWD, via: [side * 1.2, 0, 2.2], lead})'},
  {file: 'src/eucharist/EuchSynA.tsx', line: 'const k = ease((t - (T04.flesh - 0.45)) / 0.5)'},
  {file: 'src/eucharist/EuchSynA.tsx', line: 'const ask = ease((t - (S.S05b - 0.3)) / 0.36)'},
  {file: 'src/eucharist/EuchSynD.tsx', line: 'up = sm(0.04, 0.5, u)'},
  {file: 'src/eucharist/EuchSynD.tsx', line: 'rise = riseAt(t, T.S09b + 0.3, 0.85)'},
  {file: 'src/eucharist/EuchSynD.tsx', line: "[['c2', -0.2, 0.15, 'brisk'], ['c10', -0.45, 0.6, 'normal'], ['c13', -0.1, 0.72, 'child8'], ['c0', 0.3, 1.05, 'normal'], ['argB', -0.35, 1.45, 'elder'], ['c8', 0.35, 1.8, 'normal']]"},
  {file: 'src/eucharist/EuchSynD.tsx', line: "leaver(key, who(key).spot, dx, style, {back: 0.02, lead})"},
  {file: 'src/eucharist/EuchSynD.tsx', line: 'const CLOCK14 = 2.0;'},
  {file: 'src/eucharist/EuchSynD.tsx', line: "leaver('bread', [1.1, 0, 0.4], 0.3, 'normal', {back: 3})"},
  {file: 'src/eucharist/EuchSynD.tsx', line: 'breath = b < 0 ? 0 : sm(0.1, 0.75, b)'},
  {file: 'src/eucharist/EuchSynD.tsx', line: 'const P16C_FROM: V3 = [0.2, 0, -0.4], P16C_TO: V3 = [0.05, 0, 0.17];'},
  {file: 'src/eucharist/EuchSynD.tsx', line: 'const ROUTE16C = planRoute({t0: T.S16c - 0.9'},
  {file: 'src/eucharist/EuchShotsB.tsx', line: 'const w0 = S.S10 + 0.2, per = (S.S11 - 0.35 - w0) / 5'},
  {file: 'src/eucharist/EuchShotsB.tsx', line: "const mA = outExpo((t - (at('plain', 33) - 0.1)) * FPS / 7), mB = outExpo((t - (T_ROUGH - 0.1)) * FPS / 7);"},
  {file: 'src/eucharist/EuchShotsB.tsx', line: 'const t0 = S.S12 + 0.12, step = (T_FOUR - t0) / 3'},
  {file: 'src/eucharist/EuchShotsB.tsx', line: "const tA0 = S.S19 + 0.45, tA1 = at('first', 64.5) + 0.1, tR0 = tA1 + 0.3, tR1 = at('those', 65.5);"},
  {file: 'src/eucharist/EuchShotsC.tsx', line: "const T_BREAK = at('body', 62.5) - 0.06;"},
  {file: 'src/eucharist/EuchShotsC.tsx', line: 'const k = go(t, S.S17b + 0.25, 0.8);'},
  {file: 'src/eucharist/EuchShotsC.tsx', line: 'crack: go(t, S.S18 + 0.35, 0.4)'},
  {file: 'src/eucharist/EuchShotsC.tsx', line: "tw = at('the flesh', 69.5), wr = cl((t - (tw - 0.8)) / 2.1);"},
  {file: 'src/eucharist/EuchShotsC.tsx', line: 'const k = go(t, S.S21b + 0.1, 0.75)'},
  {file: 'src/eucharist/EuchShotsC.tsx', line: 'bow = go(t, S.S22b + 0.3, 0.8)'},
  {file: 'src/eucharist/EuchShotsC.tsx', line: 'const gives = [t0 - 1, t0 + 0.62, t0 + 1.5];'},
  {file: 'src/eucharist/EuchShotsC.tsx', line: 'const s1 = go(t, t0 + 0.05, 0.6), s2 = go(t, t0 + 0.72, 0.6)'},
  {file: 'src/eucharist/EuchShotsC.tsx', line: 'open = go(t, t0 + 0.18, 0.95)'},
];

/* ------------------------------------------------------------------ the sandals: every drawn walker's own footfalls */
export type Foot = {t: number; /** dB under the voice, by distance */ db: number; pan: number; lp: number; n: number};
/** the footfalls of `l` while the shot [a, b) shows the walk-out clock `T0` at second a */
const feetOf = (l: {route: Route; path: Leaver['path']}, a: number, b: number, T0: number, cam: Cam3, near: number, seed: number): Foot[] =>
  stepsFromRoute(l.route, {from: T0, to: T0 + b - a}).map((T_, i) => {
    const p = projectPoint(cam, l.path.at(routeAt(l.route, T_).x)), d = Math.max(1.2, p.depth);
    // 6 dB a doubling of the distance, and the top closes with it
    return {t: frame(a + T_ - T0), db: near + 20 * Math.log10(d / 2.5), pan: Math.max(-0.5, Math.min(0.5, (p.x - 540) / 1000)), lp: Math.round(Math.max(1500, 6500 - 520 * d)), n: 1 + ((seed * 3 + i * 5) % 8)};
  }).filter((f) => f.t >= a && f.t < b - 0.03);
const later = (key: string, side: 1 | -1, lead: number, style: 'normal' | 'stroll' | 'brisk' | 'elder' = 'normal') => leaver(key, [side * 1.05, 0, 0.8], side * 0.05, style, {back: 6, cameBy: [0, 1], via: [side * 1.2, 0, 2.2], lead});
const S02: Leaver[] = [later('c12', -1, 0.5), later('c2', 1, 1.1, 'stroll'), later('c8', -1, 1.9, 'brisk'), later('c14', 1, 2.5), later('c16', -1, 3.1, 'elder'), later('c0', 1, 3.6)];
const GO13: [string, number, number, 'normal' | 'brisk' | 'elder' | 'child8'][] = [['c2', -0.2, 0.15, 'brisk'], ['c10', -0.45, 0.6, 'normal'], ['c13', -0.1, 0.72, 'child8'], ['c0', 0.3, 1.05, 'normal'], ['argB', -0.35, 1.45, 'elder'], ['c8', 0.35, 1.8, 'normal']];
const S13B = GO13.map(([k, dx, lead, style]) => leaver(k, SYN_PEOPLE.find((w) => w.key === k)!.spot, dx, style, {back: 0.02, lead}));
const S14 = [...leavers(), leaver('bread', [1.1, 0, 0.4], 0.3, 'normal', {back: 3})];
/** S16c: Peter's own short walk to Him (0.59 m); its last footfall is on or after the cut */
const PETER = stepsFromRoute(planRoute({t0: S.S16c - 0.9, x0: 0, legs: [{to: Math.hypot(-0.15, 0.57) * 400, style: 'normal', maxStep: LAMP_STEP_2027}], legU: 236 * 0.99, seed: 77}));
export const feet: Foot[] = [
  ...S02.flatMap((l, i) => feetOf(l, S.S02, S.S03, S.S02, NEAR_CAM, 17, i)),
  ...S13B.flatMap((l, i) => feetOf(l, S.S13b, S.S14, 0, D_CAMS.S13b, 18, i)),          // under His words: only just there
  ...S14.flatMap((l, i) => feetOf(l, S.S14, S.S15, 2.0, D_CAMS.S14, 13, i)),
  // the empty room: the same crowd, five seconds on, going away down the street outside; gone before "symbol"
  ...leavers().flatMap((l, i) => feetOf(l, S.S24, S.S24b - 0.1, 4.6, MAIN_CAM, 13, i)).map((f) => ({...f, lp: 1500, db: f.db + 3.2 * (f.t - S.S24)})),
].sort((a, b) => a.t - b.t);

/* ------------------------------------------------------------------ what is seen */
const stepP = PETER.filter((t) => t >= S.S16c - 1e-6);
export const cues: Cue[] = [
  cue('handToChest', under(T.handUp, 0.5, 0.15), 'cloth', 20, 'S04: His open hand comes up to His chest on "my flesh"', {n: 1, dur: 0.5, fi: 0.06, fo: 0.25}),
  cue('asksSleeve', under(T.ask, 0.36), 'cloth', 16, 'S05: the man who asks throws out his open hand', {n: 2, dur: 0.45, fi: 0.02, fo: 0.2, pan: -0.15}),
  cue('breathIn', S.S08 + 0.08, 'breath', 15, 'S08: the faces take the blow: one breath drawn in by several people', {dur: 0.6, fi: 0.05, fo: 0.12}),
  cue('collar', under(T.handCollar, 0.46, 0.3), 'cloth', 19, 'S08: his hand goes to his collar, hers to her chest', {n: 1, from: 0.25, dur: 0.45, fi: 0.04, fo: 0.2, pan: 0.1}),
  cue('getsUp', T.rise + 0.22 * 0.85, 'cloth', 16, 'S09b: a fisherman gets to his feet from the stone bench', {n: 3, dur: 0.75, fi: 0.05, fo: 0.3, pan: 0.2}),
  // John's page
  ...[0, 1, 2, 3, 4].map((i) => cue(`pen${i + 1}`, T.w0 + i * T.per, 'reed', 18, `S10: the reed pen writes letter ${i + 1} of 5`, {n: 1 + (i % 4), dur: 0.72 * T.per, fi: 0.01, fo: 0.06, pan: -0.1 + 0.06 * i})),
  cue('markEat', T.markA, 'skin', 18, 'S11: the light runs over the plain word', {dur: 0.24, fi: 0.03, fo: 0.12}),
  cue('markChew', T.markB, 'skin', 18, 'S11: the light runs over the rough word', {from: 0.35, dur: 0.24, fi: 0.03, fo: 0.12}),
  cue('flip', T.chew + 2 / FPS, 'tap', 12, 'S11: CHEW lands: one soft tap', {n: 1, dur: 0.18, fo: 0.1}),
  ...[0, 1, 2, 3].map((i) => cue(`count${i + 1}`, T.m0 + (i * (T.four - T.m0)) / 3, 'tap', 13, `S12: mark ${i + 1} of 4 lights up`, {n: 1 + (i % 2), dur: 0.16, fo: 0.09})),
  // the twelve, Peter
  cue('twelveShift', endOf('stayed', 48) + 0.04, 'cloth', 19, 'S15: the twelve shift where they stand', {n: 2, from: 0.3, dur: 0.4, fi: 0.05, fo: 0.2}),
  cue('peterBreath', S.S16b + 0.1 + 0.65 * 0.55, 'inhale', 17, "S16: Peter's breath goes in before he speaks", {dur: 0.42, fi: 0.05, fo: 0.1}),
  ...stepP.slice(-1).map((t) => cue('peterStep', t, 'step', 14, 'S16c: his last step toward Him', {n: 2, dur: 0.3, fo: 0.12, pan: -0.1})),
  // the upper room
  cue('dish', endOf('later', 57.7) + 0.08, 'clay', 19, 'S17: twelve men at a laid table: one clay cup touched', {dur: 0.3, fi: 0.002, fo: 0.15, pan: 0.25}),
  cue('takesLoaf', under(S.S17b + 0.25, 0.8, 0.08), 'skin', 18, 'S17b: He lifts the loaf from the table', {dur: 0.5, fi: 0.08, fo: 0.25}),
  cue('crack', under(S.S18 + 0.35, 0.4, 0.08), 'crust', 15, 'S18: the crust begins to give', {n: 1, dur: 0.34, fi: 0.02, fo: 0.12}),
  cue('breaks', under(T.breakAt, 0.5, 0.03), 'crust', 12, 'S18b: the loaf breaks on "body"', {n: 2, dur: 0.62, fi: 0.008, fo: 0.2}),
  // the map
  cue('jerusalem', S.S19 + 0.03, 'tap', 15, 'S19: Jerusalem is marked', {n: 1, dur: 0.16, fo: 0.09, pan: 0.25}),
  cue('antioch', townAt(T.tA0, T.tA1), 'tap', 14, 'S19: the road reaches Antioch', {n: 2, dur: 0.16, fo: 0.09, pan: 0.25}),
  cue('rome', townAt(T.tA1 + 0.3, T.tR1), 'tap', 14, 'S19: the road reaches Rome', {n: 1, dur: 0.16, fo: 0.09, pan: -0.25}),
  // Ignatius
  cue('writesRail', S.S20 + 0.03, 'write', 16, 'S20: he writes at the rail', {n: 1, dur: S.S20b - S.S20 - 0.08, fi: 0.03, fo: 0.08, pan: -0.1}),
  cue('irons', endOf('later', 67.6) + 0.04, 'chain', 18, 'S20: the chain between his wrists moves with the pen', {n: 1, dur: 0.5, fi: 0.03, fo: 0.25}),
  cue('rope', S.S20 + 1.35, 'rope', 20, 'S20: a rope of the ship takes the swell', {dur: 0.9, fi: 0.08, fo: 0.3, pan: 0.35}),
  cue('writesLine1', Math.max(T.pen2, S.S20b), 'write', 20, 'S20b: he writes "the flesh of"', {n: 2, dur: T.pen2 + 0.42 * 2.1 - Math.max(T.pen2, S.S20b), fi: 0.02, fo: 0.05}),
  cue('ironsAgain', T.pen2 + 0.42 * 2.1, 'chain', 26, 'S20b: the hand goes back to the start of the line and the chain with it', {n: 2, dur: 0.4, fi: 0.02, fo: 0.2}),
  cue('writesLine2', T.pen2 + 0.56 * 2.1, 'write', 17, 'S20b: he writes "our Saviour"', {n: 3, dur: 0.44 * 2.1, fi: 0.02, fo: 0.05}),
  // Rome
  cue('sheetLaid', under(S.S21b + 0.1, 0.75, 0.7), 'sheet', 14, 'S21b: a hand lays the written sheet on the pile', {dur: 0.46, fi: 0.02, fo: 0.2}),
  cue('scroll', S.S22 + 0.03, 'scroll', 18, 'S22: the scroll is open in the reader\'s hands', {dur: 0.55, fi: 0.05, fo: 0.25, pan: 0.15}),
  cue('bow', under(S.S22b + 0.3, 0.8, 0.15), 'cloth', 20, 'S22b: every head bows', {n: 3, dur: 0.6, fi: 0.1, fo: 0.3}),
  ...T.gives.map((t, i) => cue(`given${i + 1}`, t, 'skin', 19, `S22c: a piece of the bread is laid in an open hand (${i + 1} of 2)`, {from: 0.1 + 0.3 * i, dur: 0.22, fi: 0.02, fo: 0.12})),
  cue('stair1', under(S.S23 + 0.05, 0.6, 0.93), 'step', 15, 'S23: the helper climbs: the first step', {n: 4, dur: 0.3, fo: 0.12, pan: -0.15}),
  cue('stair2', under(S.S23 + 0.72, 0.6, 0.93), 'step', 16, 'S23: the second step', {n: 7, dur: 0.3, fo: 0.12, pan: -0.05}),
  cue('linen', under(S.S23b + 0.18, 0.95, 0.06), 'linen', 16, 'S23b: the linen opens in her hands', {dur: 0.8, fi: 0.08, fo: 0.3}),
].sort((a, b) => a.t - b.t);

/* ------------------------------------------------------------------ the places */
const SYN = {slot: 'bed.stone', lp: 1500, db: 28, xf: 0.1} as const;     // the quiet of a stone room with people in it
export const beds: Bed[] = [
  {...SYN, from: S.S02, to: S.S03, db: 26, what: 'the synagogue: people going out'},
  {slot: 'bed.hill', from: S.S03, to: S.S04, db: 23, xf: 0.08, what: 'the hillside: wind in the grass'},
  {slot: 'walla.far', from: S.S03, to: S.S04, db: 22, xf: 0.08, what: 'five thousand people, spread out in the open'},
  {...SYN, from: S.S04, to: S.S05, start: 6, what: 'the synagogue goes quiet while He speaks'},
  {slot: 'walla.argue', from: S.S05, to: S.S06b + 0.7, db: 20, xf: 0.16, what: 'low voices over each other, rising, then fading as they wait', shape: [[S.S05, -4], [S.S05b, 0], [S.S06 - 0.2, 1], [S.S06 + 0.4, -3], [S.S06b, -9], [S.S06b + 0.7, -18]]},
  {...SYN, from: S.S05, to: S.S10, start: 2, what: 'the same room'},
  {slot: 'bed.flame', from: S.S10, to: S.S13, db: 25, xf: 0.1, what: "the lamp on John's table"},
  {...SYN, db: 32, lp: 700, from: S.S10, to: S.S13, start: 9, what: 'a quiet room at night'},
  {...SYN, from: S.S13, to: S.S15, start: 4, what: 'the synagogue', shape: [[S.S13, 0], [S.S14, 0], [S.S15, -2]]},
  {...SYN, db: 31, from: S.S15, to: S.S17, start: 8, what: 'the same room, nearly empty'},
  {slot: 'bed.flame', from: S.S17, to: S.S19, db: 25, xf: 0.12, start: 4, what: 'the lamps on the supper table'},
  {...SYN, db: 32, lp: 700, from: S.S17, to: S.S19, start: 3, what: 'the upper room at night'},
  {slot: 'bed.harbour', from: S.S19, to: S.S20, db: 29, xf: 0.12, start: 12, what: 'the map: only a little water, for the sea the loaf crosses'},
  {slot: 'bed.harbour', from: S.S20, to: S.S21, db: 22, xf: 0.08, start: 2, what: "water against the ship's side"},
  {...SYN, db: 25, lp: 2200, from: S.S21, to: S.S21b, start: 1, what: 'a house full of people settling'},
  {...SYN, db: 29, from: S.S21b, to: S.S23, start: 5, what: 'the same house, still', shape: [[S.S21b, 0], [S.S22b, 0], [S.S22b + 0.5, -4], [S.S23, -4]]},
  {slot: 'bed.morning', from: S.S23, to: S.S24, db: 25, xf: 0.08, what: 'the street stair in the early light', shape: [[S.S23, 0], [S.S23b, 0], [S.S23b + 0.1, -4], [S.S24, -4]]},
  {...SYN, db: 28, from: S.S24, to: hush[0], start: 7, what: 'the empty synagogue'},
];
export const bedShape: [number, number][] = [[0, 0], [DUR, 0]];

/* ------------------------------------------------------------------ the music
   "Intervention", Scott Buckley, CC BY 4.0 (docs/faith/music.md). faith2 played track seconds 2.9 to 105.4. This video plays only what comes
   AFTER that, in two pieces with the synagogue bare between them:
   1. 114.0 to 149.4, WITHOUT the melody: thin on the hillside, held right down under His words, and the piece's strong bar (139.8) falls on
      the cut to the papyrus; gone when He says "true food". Nothing at all while the room empties and Peter answers.
   2. 185.2 to 219.2: without the melody for the supper, the full version from Ignatius on; its swell (209.1) falls on the open hands that
      receive (S22c), and the piece's own dying away thins it over the empty room until the hard silence stops it. It does not come back. */
const BAR_PAPYRUS = 139.81, BAR_HANDS = 209.12, V1 = S.S03 + 0.02;
const quiet = (a: number, b: number, from: number, by: number): [number, number][] => [[a - 0.35, from], [a, by], [b, by]];
export const score = {
  dir: 'C:/Users/user/SFX_Library/music_scott_buckley_intervention', full: 'sb_intervention.mp3', bare: 'sb_intervention_nomelody.mp3',
  segs: [
    {v0: V1, v1: S.S13, T0: BAR_PAPYRUS - S.S10 + V1, mix: 'bare', fi: 0.5, fo: 0.7},
    {v0: S.S17, v1: S.S20, T0: BAR_HANDS - S.S22c + S.S17, mix: 'bare', fi: 1.6, fo: 0.3},
    {v0: S.S20, v1: hush[0], T0: BAR_HANDS - S.S22c + S.S20, mix: 'full', fi: 0.3, fo: 0.1},
  ] as {v0: number; v1: number; T0: number; mix: 'full' | 'bare'; fi: number; fo: number}[],
  shape: [
    [0, 0], [S.S03, 0], ...quiet(S.S04b, S.S05, 0, -6), [S.S05 + 0.4, -3], [S.S06, -3], [S.S08, -4],
    ...quiet(S.S09, S.S10 - 0.4, -4, -9), [S.S10 + 0.3, -3], [S.S11, -3], [S.S11 + 0.6, -1.5], [S.S13, -1.5],
    [S.S17, -4], [S.S18, -4], ...quiet(S.S18b, S.S19 - 0.3, -4, -8), [S.S19 + 0.2, -3], [S.S20, -3], [S.S20b, -3], [S.S20b + 0.4, -6], [S.S21, -5], [S.S22, -5], [S.S22c, -4], [S.S23, -4.5], ...quiet(S.S23b, S.S24 - 0.2, -4.5, -7), [S.S24 + 0.4, -2], [DUR, -2],
  ] as [number, number][],
};
