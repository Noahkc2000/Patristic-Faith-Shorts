/* "Why Isn't Faith Alone Enough?" (faith): THE SOUND PLAN, keyed to the picture's own times (word times, CUT[n], the shots' constants).
   NO MUSIC in this draft: the owner has not chosen the track. Nothing here is a typed second; a small number added to a word or a cut is
   the shot file's own offset. What carries the film:
     - the first sentence (to "front.") is the voice ALONE;
     - before "Alone" everything steps back and the pen's scratch is the only sound (brief, section 7.5);
     - THE HARD SILENCE (`hush`): from the cut to the last day until the light turns, only the quiet of a room; then the wind on the hill.
   Export for the mix:  npx tsx tools/faith_sound_export.ts  ->  src/data/faith_sound.json, read by tools/sfx_faith.py.
   `db` of a spot = how far its loudest 50 ms sits UNDER the voice's speech level as heard (the mix takes it 4 dB lower when it lands on a
   word). `db` of a bed = its average under the voice, before the 4 dB duck under every spoken word. */
import {CUT, FAITH_SEC, FPS, T_SHUT, at, endOf} from './faithTimes';
import {LOOKUP_AT, PROOF} from './FaithShotsA';
import {HERO, LIFT, aloneAt} from './FaithShotsB';
import {DOOR_SHUT, LAMP_OUT} from './FaithShotsC';
import {GIFT_T, TAKERS} from './FaithShotsD';

export const DUR = FAITH_SEC;
/** the hook sentence ends here: before it only the voice */
export const HOOK_END = endOf('front', 4);
const W = {
  line: at('line', 29.5), wordEnd: endOf('word', 34), aloneEnd: endOf('Alone', 34.5), gift: at('gift', CUT[15]), agrees: at('agrees', 49.7), gives: at('He gives', 50.6),
  knocks: at('knocks', 52), wish: at('wish', 55.5), shut: at('shut', 56.5), door: at('door', 57), alone24: at('Faith alone', CUT[24]), gave: at('gave', 80), nothing: at('nothing', 88), breathe: at('breathe', 90),
};
/** seconds from the cut to the last day until its light turns (brief, section 5: 76.07) */
const T_TURN = CUT[26] + 0.97;
export const hush: [number, number] = [CUT[26], T_TURN];

/* ------------------------------------------------------------------ the music
   "Intervention" by Scott Buckley (2019), CC BY 4.0, played by people; the owner's yes to the download: 2026-12-28 (docs/faith/music.md).
   The files stay outside the repo (C:/Users/user/SFX_Library). We cut it to the story ourselves:
   - nothing under the first sentence; the low opening of the piece comes in after it
   - the piano melody (track second 18.9) lands on "In 1522", where the answer to "where did 'alone' come from" starts
   - the rain night plays the mix WITHOUT the melody (same bars, so there is no join to hear): the tune is gone while the man is left outside
   - the melody is back for the preacher in the morning church
   - nothing in the hard silence; on the turn the piece jumps to its lift (track second 84.6, a strong note)
   - when the door shuts the melody goes again, and the piece is cut on the last second, unresolved
   `v0`/`v1` video seconds, `T0` the track second played at v0, `fi`/`fo` fades in seconds, `shape` a gain ride in dB over video time. */
const MELODY_IN = 18.9, TRACK_LIFT = 84.6;
export const score = {
  dir: 'C:/Users/user/SFX_Library/music_scott_buckley_intervention', full: 'sb_intervention.mp3', bare: 'sb_intervention_nomelody.mp3',
  segs: [
    {v0: HOOK_END + 0.12, v1: CUT[18], T0: MELODY_IN - CUT[7] + HOOK_END + 0.12, mix: 'full', fi: 1.4, fo: 0.3},
    {v0: CUT[18], v1: CUT[23], T0: MELODY_IN - CUT[7] + CUT[18], mix: 'bare', fi: 0.3, fo: 0.3},
    {v0: CUT[23], v1: hush[0], T0: MELODY_IN - CUT[7] + CUT[23], mix: 'full', fi: 0.3, fo: 0.14},
    {v0: hush[1], v1: T_SHUT, T0: TRACK_LIFT, mix: 'full', fi: 0.012, fo: 0.2},
    {v0: T_SHUT, v1: DUR, T0: TRACK_LIFT + T_SHUT - hush[1], mix: 'bare', fi: 0.2, fo: 0.25},
  ] as {v0: number; v1: number; T0: number; mix: 'full' | 'bare'; fi: number; fo: number}[],
  shape: [[0, 4], [CUT[7] - 1, 4], [CUT[7] + 1.5, 0], [CUT[18], 0], [CUT[18] + 0.6, -1], [CUT[23], -1], [CUT[23] + 0.6, 0], [hush[0], 0], [hush[1], -2], [T_SHUT, -2], [T_SHUT + 0.5, -3.5], [DUR, -3.5]] as [number, number][],
};

/** the lines of the shot files these times repeat (a changed line is a warning: look at the cue again) */
export const MIRRORS: {file: string; line: string}[] = [
  {file: 'src/faith/FaithOpen.tsx', line: 'press = sm(CUT[3] - 0.1, CUT[3] + 0.3, t)'},
  {file: 'src/faith/FaithOpen.tsx', line: '[-0.24, nm[0] + THUMB_ON + 6, nm[1] + 6]'},
  {file: 'src/faith/FaithShotsA.tsx', line: "k = sm(CUT[5] - 0.25, at('believe', 11.9) - 0.05, t)"},
  {file: 'src/faith/FaithShotsA.tsx', line: 'const down = CUT[6] + 0.8, turn = lerp(0.5, 1,'},
  {file: 'src/faith/FaithShotsA.tsx', line: 'join = ease((t - CUT[17] - 0.05) / (agree + 0.22 - CUT[17] - 0.05))'},
  {file: 'src/faith/FaithShotsA.tsx', line: "up = sm(at('He gives', 50.6) - 0.15, at('picture', 51), t)"},
  {file: 'src/faith/FaithShotsB.tsx', line: "sink = sm(at('extremely', 22) - 0.1, at('troubled', 23) + 0.25, t)"},
  {file: 'src/faith/FaithShotsB.tsx', line: "press = sm(at('never', 25) - 0.1, at('never', 25) + 0.25, t)"},
  {file: 'src/faith/FaithShotsB.tsx', line: 'const run = sm(CUT[10] + 0.1, T + 0.05, t)'},
  {file: 'src/faith/FaithShotsD.tsx', line: "export const GIFT_T = {come: CUT[15] + 0.3, land: at('earns', CUT[15]) + 0.1, untie: at(\"God's\", CUT[15]) - 0.12, open: at(\"God's\", CUT[15]) + 0.08"},
  {file: 'src/faith/FaithShotsD.tsx', line: 'taken = TAKERS.map((k) => sm(k.shut, k.shut + 0.4, t))'},
  {file: 'src/faith/FaithShotsC.tsx', line: "knock: [at('knocks', 52), at('knocks', 52) + 0.28, at('knocks', 52) + 0.56]"},
  {file: 'src/faith/FaithShotsC.tsx', line: 'sm(CUT[19] - 0.12, CUT[19] + 0.75, t)'},
  {file: 'src/faith/FaithShotsC.tsx', line: 'const pat = [W.wish + 0.12, W.wish + 0.42]'},
  {file: 'src/faith/FaithShotsC.tsx', line: 'export const DOOR_SHUT = Math.round((W.door + 0.107) * 30) / 30;'},
  {file: 'src/faith/FaithShotsC.tsx', line: 'const go = sm(W.gave - 0.42, W.gave + 0.16, t), take = sm(W.gave + 0.3, W.food + 0.16, t)'},
  {file: 'src/faith/FaithShotsC.tsx', line: 'export const LAMP_OUT = Math.round((W.doesnt + 0.2) * 30) / 30;'},
];

/** the moment a smooth move from `a` to `b` is `k` done (smootherstep): when it can be seen to go */
const under = (a: number, b: number, k = 0.1) => { let u = 0; while (u < 1 && u * u * u * (u * (u * 6 - 15) + 10) < k) u += 0.002; return a + (b - a) * u; };
/** the first whole frame at or after t: the picture cannot show it sooner */
const frame = (t: number) => Math.ceil(t * FPS - 1e-6) / FPS;
/** the frame on which the pen has written the share `k` of ALONE */
const penAtK = (k: number) => { let t = HERO.down; while (t < HERO.whole && aloneAt(t) < k) t += 1 / 300; return frame(t); };

export type Cue = {id: string; /** when the thing happens in the picture */ at: number; /** when it is heard (never before `at`) */ t: number; slot: string; n?: number; db: number; from?: number; dur?: number; fi?: number; fo?: number; lp?: number;
  /** -1 left to 1 right, or [at its start, at its end] */ pan?: number | [number, number]; seen: string};
const cue = (id: string, t: number, slot: string, db: number, seen: string, o: Partial<Cue> = {}): Cue => ({id, at: t, t: frame(t), slot, db, seen, ...o});
export const cues: Cue[] = [
  // the opening page (after the first sentence)
  cue('pageHand', under(CUT[3] - 0.1, CUT[3] + 0.3, 0.6), 'pagesoft', 17, 'shot 3: her hand comes to rest on the corner of the page', {dur: 0.3, fo: 0.15, pan: 0.2}),
  // the street
  cue('thumb', under(CUT[5] - 0.25, at('believe', 11.9) - 0.05, 0.85), 'tap', 20, 'shot 5: her thumb comes to rest under the two words', {dur: 0.15, fo: 0.08, lp: 2500}),
  cue('leaf', CUT[6] + 0.1, 'page', 12, 'shot 6: a leaf of the book turns over and the portrait lies open', {dur: 0.68, fi: 0.05, fo: 0.2, pan: [0.3, -0.3]}),
  // the room in the Wartburg
  cue('sinks', under(at('extremely', 22) - 0.1, at('troubled', 23) + 0.25, 0.2), 'cloth', 17, 'shot 8: his head sinks and his shoulders drop; the wool of the coat moves', {dur: 0.5, fi: 0.08, fo: 0.25}),
  cue('grip', under(at('never', 25) - 0.1, at('never', 25) + 0.25, 0.3), 'grip', 20, 'shot 9: his fingers press on the edge of the desk on "never sure"; the wood takes it', {dur: 0.3, fo: 0.12}),
  cue('fingerDown', under(CUT[10] + 0.1, at("Paul's line", 29) + 0.05, 0.06), 'skin', 15, "shot 10: his finger runs down the Greek page to Paul's line", {dur: 0.75, fi: 0.08, fo: 0.25}),
  cue('fingerTap', W.line, 'tap', 16, 'shot 10: one tap on "line"', {dur: 0.18, fo: 0.1}),
  // THE HERO MOMENT: the pen writes ALONE, letter after letter, in the silence before the word
  cue('penAL', HERO.down, 'scratch', 9, 'shot 11: the pen comes down and writes A and L', {n: 1, dur: 0.25, fi: 0.004, fo: 0.05}),
  cue('penO', penAtK(0.36), 'scratch', 8, 'shot 11: O', {n: 2, dur: 0.18, fi: 0.01, fo: 0.05}),
  cue('penN', penAtK(0.57), 'scratch', 8, 'shot 11: N', {n: 3, dur: 0.14, fi: 0.01, fo: 0.05}),
  cue('penE', penAtK(0.74), 'scratch', 9, 'shot 11: E; the pen lifts as the voice says the word', {n: 1, dur: 0.17, fi: 0.01, fo: 0.06}),
  // the evidence and the two letters
  cue('greekIn', PROOF.sheet + 0.04, 'sheet', 13, "shot 12: the sheet with Paul's Greek slides in and lies down", {n: 1, dur: 0.46, fi: 0.02, fo: 0.18, pan: [0.5, 0.1]}),
  cue('giftLands', GIFT_T.land, 'cloth', 14, 'shot 15: the tied linen bundle comes to rest in her open hands', {n: 2, dur: 0.7, fi: 0.02, fo: 0.3}),
  cue('giftOpens', GIFT_T.open, 'cloth', 17, 'shot 15: the cord slips and the cloth falls open on the loaves', {n: 1, from: 0.3, dur: 0.45, fi: 0.04, fo: 0.2}),
  ...TAKERS.map((k, i) => cue(`loaf${i + 1}`, k.shut, 'pagesoft', 19, `shot 16: a hand closes on a loaf (${i + 1} of 3)`, {dur: 0.22, fo: 0.12, pan: k.hand === 'r' ? 0.25 : -0.25})),
  cue('lettersMeet', under(CUT[17] + 0.05, W.agrees + 0.22, 0.12), 'sheet', 14, 'shot 17: the two letters slide together', {n: 2, dur: 0.45, fi: 0.05, fo: 0.2}),
  cue('jamesUp', under(W.gives - 0.15, at('picture', 51)), 'lift', 14, 'shot 17: the letter of James is lifted to the lamp', {dur: 0.5, fi: 0.04, fo: 0.2, pan: 0.15}),
  // the door
  ...[0, 0.28, 0.56].map((d, i) => cue(`knock${i + 1}`, W.knocks + d, 'knock', 8 + (i === 1 ? 1 : 0), 'shot 18: his knuckles on the shut door', {n: i + 1, dur: 0.18, fi: 0.002, fo: 0.06, pan: -0.1})),
  cue('hinge', CUT[19] + 0.02, 'creak', 19, 'shot 19: the door swings open', {dur: 0.7, fi: 0.02, fo: 0.2, pan: 0.2}),
  cue('pat1', W.wish + 0.12, 'pat', 15, "shot 20: the householder's palm on the wet shoulder", {n: 1, dur: 0.15, fo: 0.06}),
  cue('pat2', W.wish + 0.42, 'pat', 16, 'shot 20: once more', {n: 2, dur: 0.14, fo: 0.06}),
  cue('shut', DOOR_SHUT, 'shut', 7, 'shot 20: the door meets its frame just after "door"', {dur: 0.36, fi: 0.002, fo: 0.15}),
  // the church
  // (the preacher holds one pose through shots 23 and 24 since draft 4: no sleeve sounds)
  // Luther writes on
  cue('writes', CUT[25] + 0.02, 'write', 15, 'shot 25: his pen runs along the line', {dur: CUT[26] - CUT[25] - 0.04, fi: 0.03, fo: 0.06}),
  // the door again, open
  cue('bread', under(W.gave - 0.42, W.gave + 0.16, 0.15), 'cloth', 15, 'shot 27: his arm goes out with the loaf', {n: 1, dur: 0.5, fi: 0.05, fo: 0.25, pan: [0.2, -0.1]}),
  cue('taken', under(W.gave + 0.3, at('food', 81) + 0.16, 0.7), 'cloth', 18, 'shot 27: the loaf lies in the hungry man\'s hands', {n: 2, dur: 0.35, fi: 0.02, fo: 0.2, pan: -0.2}),
  // the word lifts; the breath; the page again
  cue('dust', under(LIFT.go, LIFT.gone, 0.02), 'skin', 18, 'shot 29: the ink of ALONE lifts off the line like dust', {from: 0.35, dur: 0.58, fi: 0.15, fo: 0.3}),
  cue('fingerAgain', DUR - 0.24, 'skin', 13, 'shot 31: her thumb comes down on the page, over the word', {from: 0.4, dur: 0.24, fi: 0.02, fo: 0.02}),
].sort((a, b) => a.t - b.t);

export type Bed = {slot: string; from: number; to: number; db: number; xf: number; start?: number; lp?: number; /** high-pass: the chimney recording hums at about 160 Hz, which reads as a held note */ hp?: number; pan?: number; shape?: [number, number][]; what: string};
const ROOM = {slot: 'bed.street', db: 31, lp: 700, xf: 0.12} as const;   // a quiet room of today: the street is only just there, behind a window
export const beds: Bed[] = [
  {...ROOM, from: HOOK_END + 0.02, to: CUT[4], start: 14, what: "the reader's quiet room"},
  {slot: 'bed.street', from: CUT[4], to: CUT[6], db: 21, xf: 0.06, start: 5, what: 'a street of today, people walking by', shape: [[CUT[4], 0], [CUT[5], 0], [CUT[5] + 0.3, -3], [LOOKUP_AT, -3], [LOOKUP_AT + 0.3, 0], [CUT[6], 0]]},
  {...ROOM, from: CUT[6], to: CUT[7], start: 10, what: "the reader's quiet room"},
  {slot: 'bed.chimney', hp: 300, from: CUT[7], to: CUT[12], db: 24, xf: 0.1, what: 'wind at the window of the winter room'},
  {slot: 'bed.flame', from: CUT[9], to: CUT[12], db: 27, xf: 0.2, what: 'the small sounds of his candle'},
  {...ROOM, from: CUT[12], to: CUT[18], what: "the reader's quiet room and the plain home corner"},
  {slot: 'bed.rain', from: CUT[18], to: CUT[19], db: 19, xf: 0.06, what: 'rain on the yard'},
  {slot: 'bed.rain', from: CUT[19], to: DOOR_SHUT + 0.05, db: 23, xf: 0.06, lp: 4500, what: 'the same rain through the open door'},
  {slot: 'bed.flame', from: CUT[19], to: CUT[21], db: 28, xf: 0.1, what: 'the clay lamp'},
  {slot: 'bed.rainin', from: DOOR_SHUT, to: CUT[21], db: 26, xf: 0.06, what: 'the rain behind the shut door'},
  {slot: 'bed.rain', from: CUT[21], to: CUT[22], db: 19, xf: 0.06, start: 9, what: 'outside again: the full rain'},
  {slot: 'bed.wind', from: CUT[22], to: CUT[23], db: 25, xf: 0.3, start: 6, what: 'shot 22, the dark empty place of the three shadows: a low wind, no rain'},
  {slot: 'bed.church', from: CUT[23], to: CUT[25], db: 25, xf: 0.1, what: 'the hush of a large church with people standing in it'},
  {slot: 'bed.chimney', hp: 300, from: CUT[25], to: CUT[26], db: 26, xf: 0.1, start: 12, what: 'his winter room again'},
  {slot: 'bed.wind', from: T_TURN, to: CUT[27], db: 22, xf: 0.9, start: 14, what: 'wind over the hill as the light comes; the crowd stands still'},
  {slot: 'bed.rain', from: CUT[27], to: CUT[28], db: 20, xf: 0.06, start: 3, what: 'the rain at the open door', shape: [[CUT[27], 1], [W.gave, 0], [CUT[28], -3]]},
  {slot: 'bed.chimney', hp: 300, from: CUT[28], to: T_SHUT, db: 27, xf: 0.15, start: 4, what: 'the desk again, almost still'},
  {slot: 'bed.flame', from: CUT[28], to: T_SHUT, db: 27, xf: 0.1, start: 5, what: 'the candle on the desk'},
  {slot: 'bed.rain', from: T_SHUT, to: CUT[30], db: 19, xf: 0.06, start: 12, what: 'shot 29b: the full rain at the shut door'},
  {slot: 'bed.flame', from: CUT[30], to: LAMP_OUT, db: 25, xf: 0.08, start: 2, what: 'shot 30: the clay lamp; its small crackle STOPS when the flame goes out (the going-out is heard as the stop)'},
  {slot: 'bed.rainin', from: CUT[30], to: CUT[31], db: 26, xf: 0.1, start: 11, what: 'rain, far off now, behind the shut door'},
  {...ROOM, from: CUT[31], to: DUR, start: 20, what: "the reader's quiet room; the end runs into frame 0"},
];
/** extra dB on all beds: everything steps back in the pause before "Alone" */
export const bedShape: [number, number][] = [[0, 0], [W.wordEnd - 0.15, 0], [W.wordEnd + 0.05, -14], [W.aloneEnd, -14], [CUT[12], -4], [CUT[12] + 0.3, 0], [DUR, 0]];
