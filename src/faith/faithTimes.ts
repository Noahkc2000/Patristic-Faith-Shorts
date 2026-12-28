import wordsJson from '../data/faith_words.json';
import {Timeline, Word} from '../lib/timing';

/* "Why Isn't Faith Alone Enough?" (faith). Voice: Marcus, the owner's one take; pauses shortened inside silence, never
   stretched. Beat times: docs/faith/timing.md. Shots: docs/faith/shots.json. Brief: docs/faith/build_brief.md (sections 10
   and 11 win). Every cut, label and gesture is keyed to the word times through at() / endOf(), never to typed seconds. */
export const FPS = 30;
export const wordsF = wordsJson as Word[];
export const tlF = new Timeline(wordsF, FPS);
/** seconds at which a spoken phrase starts; `after` (seconds) picks a later occurrence */
export const at = (p: string, after = 0) => tlF.at(p, after);
/** seconds at which a spoken phrase ends */
export const endOf = (p: string, after = 0) => tlF.end(p, after);
/** seconds to frames */
export const fr = (s: number) => Math.round(s * FPS);

/** 92.40 s: the end runs into frame 0 (no hold, no fade) */
export const FAITH_FRAMES = 2772;
export const FAITH_SEC = FAITH_FRAMES / FPS;

/** the start of a shot: the last whole frame that is at least 0.02 s before its first word */
const cut = (p: string, after: number) => Math.floor((at(p, after) - 0.02) * FPS + 1e-6) / FPS;

/** Where shot n STARTS (seconds), n = the number in docs/faith/shots.json (index 0 unused). CUT[32] = the end of the video.
    Shots 12 and 13 are ONE shot (brief, section 10): CUT[13] === CUT[12]; the turn to Paul's Greek inside it is GREEK_AT.
    For the end of a shot use shotEnd(n), never CUT[n + 1]. */
export const GREEK_AT = cut('and Luther said', 37);
export const CUT: number[] = [
  0, // (index 0 unused)
  0, // 01 the finger uncovers NOT
  cut('with not', 2.5) - 4 / FPS, // 02 with NOT in front (the picture leads the word by four frames: the first cut lands inside 2.8 s)
  cut('James wrote', 4), // 03 the whole sentence
  cut('But many', 9), // 04 she stops
  cut('Just believe', 11), // 05 just believe
  cut('In 1522', 15), // 06 the portrait in the book
  cut('was translating', 18), // 07 the room in the Wartburg
  cut("He'd once", 21), // 08 a troubled conscience
  cut('He was never', 25), // 09 the tall shadow
  cut('Then he', 28), // 10 Paul's line
  cut('He wrote', 32), // 11 one extra word (the hero moment)
  cut("Paul's Greek", 35), // 12 + 13 the printed page, then Paul's Greek
  cut("Paul's Greek", 35), // 13 is part of 12
  cut('Was Paul', 39), // 14 two letters
  cut("Paul's point", 42), // 15 the gift
  cut('In his very', 45), // 16 made for good works
  cut('James agrees', 49), // 17 James agrees
  cut('A hungry man', 52), // 18 the knock
  cut('cold', 53.9), // 19 his face in the light (on "cold": the door is already open wide enough to show him)
  cut('You wish', 55), // 20 the door shuts
  cut('What good', 58), // 21 what good is that
  cut('Even the demons', 61), // 22 they shudder
  cut('Around 390', 64), // 23 the church in Antioch
  cut('Faith alone', 67), // 24 not sufficient
  cut('Even Luther', 70), // 25 Luther's own words
  Math.round((endOf('stops doing good', 73) + 0.23) * FPS) / FPS, // 26 the last day: cuts INSIDE the silence (75.10)
  cut('I was hungry', 79), // 27 the door opens
  cut('So faith', 82), // 28 faith matters
  cut('but faith alone', 83), // 29 the word lifts
  cut('Faith that does', 87), // 30 the breath
  cut('which is why', 91), // 31 frame 0 again
  FAITH_SEC, // the end
];
/** shot 29 is cut in two (the blind review of draft 4: "behind a shut door" had no door in the picture): the paper until here, then the shut door (shot 29b, FaithShotsC) until shot 30 */
export const T_SHUT = cut('behind a shut', 84);
/** where shot n ENDS (seconds); 12 and 13 both end where 14 starts */
export const shotEnd = (n: number) => (n === 12 || n === 13 ? CUT[14] : CUT[n + 1]);
/** frames from / to (to is not included) of shot n */
export const shotFrames = (n: number): [number, number] => [fr(CUT[n]), fr(shotEnd(n))];
/** which shot is on screen at t (13 is never returned: it is part of 12) */
export const shotAt = (t: number) => { let n = 1; for (let i = 2; i <= 31; i++) if (i !== 13 && t >= CUT[i] - 1e-4) n = i; return n; };
