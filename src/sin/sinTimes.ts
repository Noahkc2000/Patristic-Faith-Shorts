import wordsJson from '../data/sin_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "Where did sin come from?" (sin). Voice: Marcus, the owner's one take; pauses shortened inside real silence, never
   time-stretched. Real beat times: docs/sin/timing.md. Shots: docs/sin/shots.json (41). Brief: docs/sin/build_brief.md.
   Every cut, label, gesture and sound is keyed to these word times through at() / endOf(), never to typed seconds. */
export const wordsS = wordsJson as Word[];
export const tlS = new Timeline(wordsS, FPS);
/** seconds at which a spoken phrase starts; `after` (seconds) picks a later occurrence */
export const at = (p: string, after = 0) => tlS.at(p, after);
/** seconds at which a spoken phrase ends */
export const endOf = (p: string, after = 0) => tlS.end(p, after);
/** seconds to frames */
export const fr = (s: number) => Math.round(s * FPS);

/** the video: 0.30 s after the last word = 100.00 s = 3000 frames. The end runs into frame 0 (no hold, no fade). */
export const SIN_FRAMES = 3000;

/** the 41 cuts (seconds), each in the gap just before a word of the voice. CUT[n] is where shot n STARTS (n = 1 to 41). */
export const CUT: number[] = [
  0, // (index 0 unused)
  0, // 01 the reach
  at('Did', 3.43) - 0.01, // 02 fingers stop short  (3.67 s)
  at('And', 7.31) - 0.03, // 03 what is sin  (7.53 s)
  at('Adam', 9.55) - 0.03, // 04 turned to the light  (9.77 s)
  at('and', 13.09) - 0.01, // 05 God walking  (13.33 s)
  at('Genesis', 15.19) - 0.01, // 06 at ease in the light  (15.43 s)
  at('No', 17.57) - 0.02, // 07 no shadow between them  (17.80 s)
  at('Just', 21.15) - 0.03, // 08 the tree apart  (21.37 s)
  at('eat', 22.65) - 0.03, // 09 the warning  (22.87 s)
  at('A', 25.83) - 0.01, // 10 no fence  (26.07 s)
  at('A', 27.33) - 0.01, // 11 two open paths  (27.57 s)
  at('so', 30.13) - 0.01, // 12 one way to say no  (30.37 s)
  at('But', 32.73) - 0.01, // 13 the serpent  (32.97 s)
  at('you', 34.89) - 0.01, // 14 like God  (35.13 s)
  at('Eve', 37.81) - 0.03, // 15 the reach finished  (38.03 s)
  at('Adam', 39.07) - 0.02, // 16 Adam knows  (39.30 s)
  at('not', 41.41) - 0.03, // 17 he ate anyway  (41.63 s)
  at('Their', 44.05) - 0.03, // 18 their eyes opened  (44.27 s)
  at('but', 45.61) - 0.03, // 19 they saw themselves  (45.83 s)
  at('and', 48.69) - 0.01, // 20 ran for leaves  (48.93 s)
  at('The', 50.39) - 0.01, // 21 among the trees  (50.63 s)
  at('now', 52.63) - 0.01, // 22 shadows in front  (52.87 s)
  at('So', 54.87) - 0.02, // 23 what changed  (55.10 s)
  at('That', 57.75) - 0.03, // 24 the bite made nothing  (57.97 s)
  at('new', 59.61) - 0.03, // 25 something left  (59.83 s)
  at('St.', 62.11) - 0.03, // 26 St Basil writes  (62.33 s)
  at('the', 65.53) - 0.01, // 27 the eye  (65.77 s)
  at('Blindness', 67.63) - 0.01, // 28 sight, gone  (67.87 s)
  at('Nobody', 70.29) - 0.01, // 29 his back to the light  (70.53 s)
  at('It\'s', 72.17) - 0.02, // 30 light, man, shadow  (72.40 s)
  at('That\'s', 74.59) - 0.01, // 31 that is sin  (74.83 s)
  at('but', 77.47) - 0.02, // 32 a good creature, turned  (77.70 s)
  at('And', 80.19) - 0.01, // 33 the cut branch  (80.43 s)
  at('But', 84.25) - 0.03, // 34 the cool of the day  (84.47 s)
  at('"Where', 86.69) - 0.01, // 35 where are you  (86.93 s)
  at('Adam', 88.41) - 0.03, // 36 the finger  (88.63 s)
  at('"The', 90.99) - 0.01, // 37 the woman You gave  (91.23 s)
  at('God', 93.57) - 0.02, // 38 clothed anyway  (93.80 s)
  at('God', 95.39) - 0.01, // 39 the shadow shrinks  (95.63 s)
  at('looking', 97.69) - 0.01, // 40 his face lifts  (97.93 s)
  at('because...', 98.87) - 0.09, // 41 frame 0 again  (99.03 s)
];
/** [from, to) of shot n, in frames */
export const shotFrames = (n: number): [number, number] => [fr(CUT[n]), n < 41 ? fr(CUT[n + 1]) : SIN_FRAMES];
