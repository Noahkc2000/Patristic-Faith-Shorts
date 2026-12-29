import wordsJson from '../data/faith2_words.json';
import {Timeline, Word} from '../lib/timing';
import {CUT as OC, GREEK_AT, T_SHUT, at as atO, endOf as endO, shotEnd as oEnd} from '../faith/faithTimes';

/* "Why Isn't Faith Alone Enough?", version 2 (faith2): the owner's second recording, 306 words, 118.50 s. Voice: public/audio/faith2.mp3
   (pauses shortened inside silence, never stretched). Plan: docs/faith2/camera_plan.json, docs/faith2/clarity_plan.json, docs/faith2/cards.md.
   Every cut lies on a spoken word of THIS recording. A shot kept from the first cut is drawn by the first cut's own code at the first cut's
   own second: `warp` carries each spoken word of the new voice to the same word of the old one, so every gesture still lands on its word. */
export const FPS = 30;
export const words2 = wordsJson as Word[];
export const tl2 = new Timeline(words2, FPS);
export const at = (p: string, after = 0) => tl2.at(p, after);
export const endOf = (p: string, after = 0) => tl2.end(p, after);
export const fr = (s: number) => Math.round(s * FPS);
/** 118.50 s; the last frame runs into frame 0 */
export const F2_FRAMES = 3555;
export const F2_SEC = F2_FRAMES / FPS;
/** the start of a shot: the last whole frame that is at least 0.02 s before its first word */
const cut = (p: string, after: number) => Math.floor((at(p, after) - 0.02) * FPS + 1e-6) / FPS;

/** where each shot of version 2 STARTS (seconds), in order. The names are the rows of the camera plan (docs/faith2/camera_plan.json) */
export const S = {
  B01: 0,                                          // the door shuts on the hungry man (the first-second event)
  B01b: Math.round((endOf('once', 1.5) + 0.1) * 30) / 30 + 2 / 30,                      // the page: NOT in front
  B02: cut('James wrote', 4),                      // the whole sentence
  B03: cut('Justified means', 9),                  // two plain notes
  B04a: cut('But many', 13.5),                     // she stops in the street
  B04p: cut('Just believe', 15.5),                 // the page in her hands
  B04b: cut('So where', 17.5),                     // she looks up
  B05a: cut('In 1522', 20),                        // his portrait is laid on her table
  B05b: cut('was translating', 23),                // the page of his German Bible
  B06a: cut('For years', 25.5),                    // his bent back
  B06b: cut('he could never', 27),                 // the tall shadow and the scales
  B07: cut('Then he read', 30),                    // Paul's line
  B08a: cut('Luther wrote', 34.8),                 // one extra word (the hero moment)
  B08b: cut('But Paul wrote', 38),                 // the Greek copy on her table
  B08c: cut('that word', 40),                      // the proof: an empty box
  B08d: cut('Luther admitted', 42),                // his face
  B11: cut('Was Paul', 46.8),                      // two letters
  B12: cut('In another letter', 49.8),             // the gift
  B13: cut('But read', 54.8),                      // the very next line
  B14: cut('Good works', 59.5),                    // two cards
  B15: cut('James agrees', 64),                    // James on Paul
  B16a: cut('A hungry man', 66.5),                 // the knock
  B16b: cut('cold', 68.5),                         // his face in the light
  B17: cut('You wish', 70),                        // the door shuts
  B18: cut('What good', 72.1),                     // what good is that
  B19: cut('Even the demons', 75.4),               // they tremble
  B20a: cut('That warning', 78.1),                 // the ribbon of years
  B20b: cut('Long before', 79.9),                  // the church
  B20c: cut('Faith alone', 82.4),                  // his own words
  B21: cut('In plain words', 85.3),                // not enough to save you
  B22a: cut('And Luther', 88.3),                   // Luther's face
  B22b: cut('even he', 89.4),                      // his desk again
  B23: cut('He wrote', 92.1),                      // his own sentence
  B24a: cut('Jesus himself', 96.5),                // the day He judges the world
  B24c: cut('I was hungry', 101.2),                // the door opens
  B24e: cut('Jesus says', 103.8),                  // the fed man
  B27a: cut('Faith matters', 107.4),               // the warm table
  B27b: cut('but faith alone', 108.8),             // the shut door
  B28a: cut('Faith that does', 112.6),             // two tables
  B28b: cut('James put', 116.2),                   // the page again: runs into frame 0
  END: F2_SEC,
} as const;
export type ShotId = Exclude<keyof typeof S, 'END'>;
export const ORDER = Object.keys(S).filter((k) => k !== 'END') as ShotId[];
export const endOfShot = (id: ShotId) => { const i = ORDER.indexOf(id); return i === ORDER.length - 1 ? F2_SEC : S[ORDER[i + 1]]; };
export const shotAt = (t: number): ShotId => { let n: ShotId = 'B01'; for (const id of ORDER) if (t >= S[id] - 1e-4) n = id; return n; };
export const inShot = (id: ShotId, t: number) => t >= S[id] - 1e-4 && t < endOfShot(id) - 1e-4;

/* ------------------------------------------------------------------------------------------------ old seconds for the kept shots */
/** a straight line through timed pairs [new second, old second]; flat outside them */
export const warp = (pairs: [number, number][], t: number) => {
  if (t <= pairs[0][0]) return pairs[0][1];
  for (let i = 1; i < pairs.length; i++) if (t <= pairs[i][0]) { const [a, x] = pairs[i - 1], [b, y] = pairs[i]; return x + ((y - x) * (t - a)) / Math.max(1e-6, b - a); }
  return pairs[pairs.length - 1][1];
};
const E = 1 / 60;   // half a frame inside the old shot: its last drawn frame
/** the pairs of a kept shot: its start and end, and the words between */
const span = (id: ShotId, o0: number, o1: number, ...mid: [number, number][]): [number, number][] => [[S[id], o0], ...mid, [endOfShot(id) - 1 / FPS, o1 - E]];
const w = (n: string, na: number, o: string, oa: number): [number, number] => [at(n, na), atO(o, oa)];

/** THE FIRST CUT'S SECOND for a second of version 2, shot by shot (only the kept shots) */
export const OLD: Partial<Record<ShotId, [number, number][]>> = {
  B01b: span('B01b', OC[2], OC[3], w('with', 2.5, 'with', 2.5), w('not', 3, 'not', 3), w('front', 3.5, 'front', 3.5)),
  B02: span('B02', OC[3], OC[4], w('Justified', 5, 'Justified', 5), w('works', 6, 'works', 6), w('not', 7, 'not', 7), w('alone', 8, 'alone', 8.5), [endOf('alone', 8) + 0.3, endO('alone', 8.5) + 0.3]),
  B03: [[S.B03, endO('alone', 8.5) + 0.3], [S.B04a - 1 / FPS, OC[4] - E]],
  B04a: span('B04a', OC[4], OC[5], w('many', 14, 'many', 9.5), w('opposite', 15, 'opposite', 10.5)),
  B04p: span('B04p', OC[5], Math.floor((atO('So where', 13) - 0.02) * FPS + 1e-6) / FPS, w('Just', 15.5, 'Just', 11.5), w('believe', 16.5, 'believe', 12)),
  B04b: span('B04b', Math.floor((atO('So where', 13) - 0.02) * FPS + 1e-6) / FPS, OC[6], w('where', 18, 'where', 13.4), w('faith', 18.6, 'faith', 13.9), w('from', 19.6, 'from', 15)),
  B06a: span('B06a', OC[8], OC[9]),
  B06b: span('B06b', OC[9], OC[10], w('enough', 28, 'enough', 26.3), w('God', 29.3, 'God', 27.5)),
  B07: span('B07', OC[10], OC[11], w('Paul', 31, "Paul's", 29.2), w('Justified', 33, 'justified', 30.7), w('faith', 34, 'faith', 31.7)),
  B08a: span('B08a', OC[11], OC[12], w('wrote', 35.2, 'wrote', 32.7), w('one', 36, 'one', 33.3), w('extra', 36.3, 'extra', 33.6), w('word', 36.7, 'word', 34), w('alone', 37.4, 'Alone', 34.8), [endOf('alone', 37.4) + 0.25, endO('Alone', 34.8) + 0.25]),
  B08c: span('B08c', OC[12], GREEK_AT, [at('word', 40.3), atO('Greek', 36.2)], [at("isn't", 40.6), atO("doesn't", 36.5)], [at('in his', 41), atO('have it', 36.9)]),
  B11: span('B11', OC[14], OC[15], w('Paul', 47.2, 'Paul', 39.8), w('against', 47.5, 'against', 40.1), w('James', 48, 'James', 40.7), w('then', 48.4, 'then', 41.1), w('No', 49.2, 'No', 41.7)),
  B12: span('B12', OC[15], OC[16], [at('gift', 52.8) + 0.1, atO('earns', 44) + 0.1], [at('Nobody', 53.6), atO("God's", 44.4) - 0.12], [at('earns', 54), atO('gift', 44.8)], [at('it', 54.4), atO('gift', 44.8) + 0.2]),
  B13: span('B13', OC[16], OC[17], w('very', 55.6, 'very', 45.9), w('line', 56.2, 'line', 46.5), w('God', 56.5, 'God', 47.5), w('made', 57.4, 'made', 47.9), w('for', 58.1, 'for', 48.4), w('works', 58.8, 'works', 48.8)),
  B15: span('B15', OC[17], OC[18], w('agrees', 64.4, 'agrees', 49.9), w('He', 65.3, 'He', 50.8), w('picture', 65.8, 'picture', 51.3)),
  B16a: span('B16a', OC[18], OC[19], w('hungry', 66.7, 'hungry', 52.3), w('knocks', 67.4, 'knocks', 53), w('door', 68, 'door', 53.6)),
  B16b: span('B16b', OC[19], OC[20], w('wet', 69.1, 'wet', 54.8), w('night', 69.4, 'night', 55.1)),
  B17: span('B17', OC[20], OC[21], w('wish', 70.2, 'wish', 55.9), w('well', 70.6, 'well', 56.3), w('shut', 71.2, 'shut', 57), w('door', 71.5, 'door', 57.3)),
  B18: span('B18', OC[21], OC[22], w('good', 72.4, 'good', 58.2), w('that', 72.8, 'that', 58.6), w('Believing', 73.6, 'Believing', 59.3), w('enough', 74.6, 'enough', 60.2)),
  B19: span('B19', OC[22], OC[23], w('demons', 76, 'demons', 61.6), w('believe', 76.4, 'believe', 62), w('tremble', 77.3, 'shudder', 63.4)),
  B20b: span('B20b', OC[23], OC[24], [at('a famous', 81.2), atO('John', 65.8)], [at('said', 82.2), atO('preached', 66.7)]),
  B20c: span('B20c', OC[24], OC[25], w('alone', 82.8, 'alone', 68), w("isn't", 83.3, "isn't", 68.6), w('sufficient', 83.6, 'sufficient', 69.1), w('salvation', 84.4, 'salvation', 69.8), [endOf('salvation', 84.4), endO('salvation', 69.8)]),
  B22b: span('B22b', OC[25], atO('Real', 72.5) - 0.1),
  B23: span('B23', atO('Real', 72.5) - 0.1, OC[26]),
  B24a: span('B24a', OC[26], OC[27], [at('judges', 98.7), atO('plainly', 77.4) - 0.5], [at('world', 99.2) + 0.2, atO('plainly', 77.4)]),
  B24c: span('B24c', OC[27], OC[28], w('hungry', 101.7, 'hungry', 79.7), w('gave', 102.6, 'gave', 80.8), w('food', 103.1, 'food', 81.3)),
  B27b: span('B27b', T_SHUT, OC[30]),
  B28b: [[S.B28b, OC[2]], [at('not', 117), atO('not', 3)], [F2_SEC - 1 / FPS, OC[3] - E]],
};
/** the first cut's second at `t` of version 2 in shot `id` */
/** never nearer than a frame and a half to the old shot's end: half a frame (E) was not enough. The first cut changes its picture on whole frames, so the last
    frame of a kept shot drew the old NEXT shot, or nothing at all (a black frame at three cuts, found 2026-12-29 by comparing the two frames before every cut) */
export const oldT = (id: ShotId, t: number) => { const k = OLD[id]!; return Math.min(warp(k, t), k[k.length - 1][1] + E - 0.05); };
export {oEnd, OC, GREEK_AT, T_SHUT, atO, endO};
