/* The shared data and the LIFE SPECS of the proof clips (stage 2, 2026-12-25). Plain data, no React, so that the timetables can be read
   without a render:  npx tsx src/sheets/stage2/print_life.ts
   What is typed here for the NEW side: who stands where, who looks where and when, what happens, who speaks. Nothing else. */
import {cardFor, lifeCard, shotLife, type LifeCard, type ShotLifeSpec, type ShotPerson} from '../../engine/life';
import momentMouth from '../../data/moment_mouth.json';
import figtreeMouth from '../../data/figtree_mouth.json';

/* ---------------------------------------------------------------- the voices: the narrator's own takes, with the mouth cues made for them */
export type Cue = {start: number; end: number; value: string};
/** a line of narration placed in the clip: it starts at `at` (clip s) and is `from`..`to` in the recording */
export type Line = {src: string; cues: Cue[]; from: number; to: number; at: number; words: {word: string; start: number; end: number}[]};
/** "What happens the moment you die?": Paul's words, 2 Corinthians 5:8 */
export const LINE_TALK: Line = {src: 'moment/voice.mp3', cues: (momentMouth as {mouthCues: Cue[]}).mouthCues, from: 18.64, to: 21.32, at: 1.5,
  words: [['Away', 18.64, 19.02], ['from', 19.08, 19.22], ['the', 19.26, 19.34], ['body,', 19.4, 19.72], ['at', 20.12, 20.26], ['home', 20.36, 20.62], ['with', 20.66, 20.78], ['the', 20.82, 20.9], ['Lord.', 20.96, 21.3]].map(([word, start, end]) => ({word, start, end}) as {word: string; start: number; end: number})};
/** "Jesus killed a fig tree": Mark 11:17, standing and teaching in the Temple court */
export const LINE_HOLY: Line = {src: 'figtree/voice.mp3', cues: (figtreeMouth as {mouthCues: Cue[]}).mouthCues, from: 20.79, to: 23.2, at: 2.7,
  words: [['My', 20.812, 21.043], ['house', 21.121, 21.372], ['shall', 21.411, 21.546], ['be', 21.585, 21.681], ['called', 21.758, 22.068], ['a', 22.145, 22.222], ['house', 22.3, 22.531], ['of', 22.589, 22.705], ['prayer,', 22.802, 23.15]].map(([word, start, end]) => ({word, start, end}) as {word: string; start: number; end: number})};
/** a word's times in the clip */
export const wordsInClip = (l: Line) => l.words.map((w) => ({word: w.word, start: w.start - l.from + l.at, end: w.end - l.from + l.at}));

/** the mouth cues of a line in clip time */
const cuesInClip = (l: Line): Cue[] => l.cues.filter((c) => c.end > l.from - 0.02 && c.start < l.to + 0.02).map((c) => ({...c, start: Math.max(c.start, l.from - 0.02) - l.from + l.at, end: Math.min(c.end, l.to + 0.02) - l.from + l.at}));

/* ---------------------------------------------------------------- places and moments (both sides) */
export const TALK_AT = {youth: [240, 1300], old: [858, 1262], woman: [655, 1165]} as const;
export const WAIT_AT = {servant: [450, 1310]} as const;
export const GROUP_TURN = 2.6;
export type GK = 'father' | 'mother' | 'child' | 'elder' | 'youth' | 'widow';
/** places by depth: [x, y, size]. Farther = higher and smaller; three depths, nobody in a row */
export const GROUP_AT: Record<GK, [number, number, number]> = {youth: [402, 1128, 0.7], widow: [745, 1112, 0.68], father: [236, 1262, 0.92], elder: [860, 1218, 0.82], mother: [572, 1262, 0.88], child: [726, 1318, 0.94]};
export const HOLY_LOOK = 1.2, HOLY_HAND = 2.35;
export const HOLY_AT = {jesus: [540, 1640, 1.56], left: [46, 1925, 1.36], right: [1062, 1945, 1.32]} as const;
export const BACK_TURN = 3.0;

/* ================================================================ NEW LIFE: the specs */
const UNTIL = 7;
/* 1. TALK. The youth (quick) says a hard thing to the old man, who weighs it and nods late; the woman watches how he takes it */
const talkWords = wordsInClip(LINE_TALK), talkEnd = talkWords[talkWords.length - 1].end;
export const TALK: ShotLifeSpec = {until: UNTIL,
  people: {
    youth: {seed: 8, card: 'youth', sex: 'm', facing: 1, at: [259, 650], hands: 'free', base: 'concern', baseK: 0.6, look: [[0, 'old']]},
    old: {seed: 23, card: lifeCard('elder', {tempo: 0.72}), age: 71, sex: 'm', longBeard: true, nod: [talkEnd + 2.15], facing: -1, at: [852, 692], base: 'sadness', baseK: 0.35, feel: [[talkEnd + 1.5, 'compassion', 0.8]], look: [[0, 'youth'], [talkEnd + 0.7, [750, 1700]], [talkEnd + 1.8, 'youth']]},
    woman: {seed: 21, card: lifeCard('mother', {headMover: 0.95}), age: 41, sex: 'f', facing: -1, at: [646, 702], does: [[talkEnd + 0.1, 'handOnChest']], base: 'concern', baseK: 0.6, feel: [[talkEnd + 1.2, 'compassion', 0.8]], look: [[0, 'youth'], [talkEnd + 0.4, [1080, 690]]]},
  },
  turns: [{who: 'youth', words: talkWords, cues: cuesInClip(LINE_TALK), stress: ['home']}]};
/* 2. WAIT. A servant beside his master's jar, watching the door he will come from */
const DOOR: [number, number] = [-120, 760], JAR: [number, number] = [800, 1010];
export const WAIT: ShotLifeSpec = {until: UNTIL, people: {servant: {seed: 14, age: 27, sex: 'm', card: lifeCard('servant', {habit: 'claspFront', tempo: 1, headMover: 1, gaze: 0.9}), role: 'waiting', facing: 1, at: [440, 650],
  look: [[0, JAR], [1.4, DOOR], [2.7, JAR], [4.4, DOOR], [5.3, JAR]]}}};
/* 3. GROUP. Six people look at something on the right; then something happens on the left */
const RIGHT: [number, number] = [1500, 760], LEFT: [number, number] = [-420, 740];
/** the card comes from the cast person's age and seed; `over` = what this shot says about them (how late they notice, how quick they are) */
const who = (seed: number, age: number, sex: 'm' | 'f', at: [number, number], over: Partial<LifeCard> = {}, look?: ShotPerson['look']) => ({seed, age, sex, look, card: lifeCard(cardFor({seed, age, sex}), over), facing: 1 as const, at});
export const GROUP: ShotLifeSpec = {until: UNTIL, people: {
  child: who(42, 7, 'f', [729, 943], {tempo: 1.45, reaction: 4, headMover: 1}), youth: who(35, 19, 'm', [398, 692], {tempo: 1.3, reaction: 9, headMover: 0.8}),
  mother: who(47, 30, 'f', [560, 792], {tempo: 1.1, reaction: 14, headMover: 0.9}, [[GROUP_TURN + 2.5, [1000, 1300]], [GROUP_TURN + 3.4, LEFT]]), father: {...who(49, 44, 'm', [230, 692], {tempo: 0.92, reaction: 20, headMover: 0.85}), longBeard: true},
  widow: who(36, 63, 'f', [734, 723], {tempo: 0.78, reaction: 25, headMover: 0.75}), elder: {...who(115, 68, 'm', [863, 723], {tempo: 0.66, reaction: 31, headMover: 0.9}), longBeard: true}},
  focus: [[0, RIGHT], [GROUP_TURN, LEFT]], events: [{t: GROUP_TURN, at: LEFT}]};
/* 6. HOLY. He looks from one listener to the other, says one line, and opens one hand */
export const HOLY: ShotLifeSpec = {until: UNTIL, people: {
  jesus: {seed: 61, holy: true, facing: 1, at: [539, 692], look: [[0, 'left'], [HOLY_LOOK, 'right']]},
  // the two listeners stand nearer the camera, so their faces are LOWER ON THE SCREEN than His although they are as tall: `seenAt` = His own
  // eye height, a little out to each side. With `at` alone He looked down at them under heavy lids.
  left: {seed: 56, seenAt: [130, 700], age: 36, sex: 'm', back: true, card: lifeCard(cardFor({seed: 62, age: 36, sex: 'm'}), {tempo: 1.1, gaze: 0.95, restless: 8, listens: 'leansIn'}), facing: 1, at: [56, 1110], look: [[0, 'jesus']]},
  right: {seed: 183, seenAt: [985, 700], age: 33, sex: 'f', back: true, card: lifeCard(cardFor({seed: 63, age: 33, sex: 'f'}), {tempo: 0.8, gaze: 0.95, restless: 8, listens: 'tilts'}), facing: -1, at: [1047, 1310], look: [[0, 'jesus']]}},
  turns: [{who: 'jesus', words: wordsInClip(LINE_HOLY), cues: cuesInClip(LINE_HOLY), stress: ['house', 'prayer']}]};
/* 7. BACK. A man looks out over the lake; something on the left takes his eye for a moment.
   His head does not visibly turn (see Back in LifeStage2Clip.tsx): the glance is only in the spec */
const AHEAD: [number, number] = [560, 690];
export const BACK: ShotLifeSpec = {until: UNTIL, people: {man: {seed: 55, back: true, age: 47, sex: 'm', card: lifeCard(cardFor({seed: 71, age: 47, sex: 'm'}), {headMover: 0.95}), role: 'waiting', facing: 1, at: [524, 670], look: [[0, AHEAD], [BACK_TURN, [-300, 760]], [BACK_TURN + 1.6, AHEAD]]}}};

export const STAGE2_LIFE = {talk: shotLife(TALK), wait: shotLife(WAIT), group: shotLife(GROUP), holy: shotLife(HOLY), back: shotLife(BACK)};
