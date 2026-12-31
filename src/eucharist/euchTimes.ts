import wordsJson from '../data/eucharist_words.json';
import {Timeline, Word} from '../lib/timing';

/* "Jesus let them leave. Why?" (eucharist). Voice: public/audio/eucharist.mp3, the owner's take of 2026-12-30, 94.04 s, 248 heard
   words, used as recorded (no pause over 0.92 s: nothing cut, nothing stretched). Plan: docs/eucharist/build_brief.md and cards.md.
   Every cut, card, gesture and sound is keyed to a spoken word through at() / endOf(), never to typed seconds. */
export const FPS = 30;
export const wordsE = wordsJson as Word[];
export const tlE = new Timeline(wordsE, FPS);
/** seconds at which a spoken phrase starts; `after` (seconds) picks a later occurrence */
export const at = (p: string, after = 0) => tlE.at(p, after);
/** seconds at which a spoken phrase ends */
export const endOf = (p: string, after = 0) => tlE.end(p, after);
export const fr = (s: number) => Math.round(s * FPS);
/** 0.28 s after the last word: 94.20 s. The last frame runs into frame 0 (no hold, no fade). */
export const E_FRAMES = 2826;
export const E_SEC = E_FRAMES / FPS;
/** the start of a shot: the last whole frame that is at least 0.02 s before its first word */
const cut = (p: string, after: number) => Math.floor((at(p, after) - 0.02) * FPS + 1e-6) / FPS;

/** where each shot STARTS (seconds), in order. The names are the rows of the shot table in docs/eucharist/build_brief.md.
    A name with a letter (S04b) is a cut or a change INSIDE that beat. */
export const S = {
  S01: 0,                                  // frame 0: the crowd walks out on Him                         (group A)
  S02: cut("He didn't stop", 2),           // 2.50 nearer on Him: He does not lift a hand
  S03: cut('A day earlier', 3.5),          // 4.00 the hillside, five loaves                               (group B)
  S04: cut('but he told', 7.6) - 1 / FPS,  // 8.00 the synagogue: the bread is My flesh (one frame before the word's own cut: the first BUT is on screen at 8.0 s)   (group A)
  S04b: cut('The bread that', 8.5),        // 8.70 the verse lights
  S05: cut('They argued', 12),             // 12.50 two men turn on each other
  S05b: cut('How can', 13),                // 13.57 their line
  S06: cut('Any teacher', 16),             // 16.67 the way out
  S06b: cut('I only meant', 18),           // 18.90 the grey words
  S07: cut("He didn't", 20),               // 20.67 the grey words are gone
  S08: cut('He said it harder', 21),       // 21.70 the faces                                              (group D)
  S09: cut('Unless you eat', 22.5),        // 22.63 the verse
  S09b: cut('you have no life', 26),       // 27.47 its last line
  S10: cut('John who wrote', 29),          // 29.77 the papyrus                                            (group B)
  S11: cut('Here his plain', 32),          // 32.80 EAT
  S11b: cut('turns into', 33.5),           // 34.93 ... CHEW
  S12: cut('He uses', 37),                 // 37.50 four marks
  S13: cut('For my flesh', 39),            // 39.37 true food                                              (group D)
  S13b: cut('and my blood', 41),           // 42.23
  S14: cut('So many left', 44.5),          // 45.10 the room empties
  S15: cut('He asked', 46.8),              // 47.17 the twelve
  S15b: cut('Do you want', 48.5),          // 48.97
  S16: cut('Peter', 50.5),                 // 51.07 Peter
  S16b: cut('He said', 53),                // 53.40
  S16c: cut('to whom', 54.9),              // 55.13 he steps nearer
  S17: cut('About a year', 56.8),          // 57.23 the upper room                                         (group C)
  S17b: cut('he picked up', 59),           // 59.63
  S18: cut('He said', 60.9),               // 61.13 the loaf in His hands (the turn)
  S18b: cut('This is my body', 61.8),      // 62.03
  S19: cut('So how did', 63.5),            // 64.10 the ribbon of years                                    (group B)
  S20: cut('Eighty years', 66.8),          // 67.13 Ignatius at the ship's rail                            (group C)
  S20b: cut('called that bread', 69),      // 69.33 his letter
  S21: cut('By 155', 72),                  // 72.40 a house in Rome
  S21b: cut('told the emperor', 74.5),     // 75.30
  S22: cut('Readings', 77.6),              // 78.00 the reader
  S22b: cut('a prayer over', 78.8),        // 78.97 the hands over the loaf and the cup
  S22c: cut('then everyone', 81),          // 81.20 open hands receive
  S23: cut('Justin wrote', 83),            // 83.33 the helper on the stair
  S23b: cut('not as common', 85),          // 85.03 the linen opens
  S24: cut('One word', 86.8),              // 87.13 the empty benches                                      (group A)
  S24b: cut('symbol', 90.5),               // 90.80 the grey word
  S25: cut("He wouldn't", 91.5),           // 91.90 the word is gone
  S25b: cut('He meant it', 93),            // 93.20 the match cut into frame 0
  END: E_SEC,
} as const;
export type ShotId = keyof typeof S;
/** [from, to) of a stretch of the video, in frames */
export const span = (a: ShotId, b: ShotId): [number, number] => [fr(S[a]), fr(S[b])];
/** which group draws which frames */
export const GROUPS = {
  A1: span('S01', 'S03'), B1: span('S03', 'S04'), A2: span('S04', 'S08'), D1: span('S08', 'S10'), B2: span('S10', 'S13'),
  D2: span('S13', 'S17'), C1: span('S17', 'S19'), B3: span('S19', 'S20'), C2: span('S20', 'S24'), A3: span('S24', 'END'),
} as const;
