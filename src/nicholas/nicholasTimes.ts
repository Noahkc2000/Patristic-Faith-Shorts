import wordsJson from '../data/nicholas_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "Why Santa comes at night" (nicholas). Voice: Marcus, eleven_v4, one take, pauses capped at 0.46 s inside real silence
   with tools/voice_edit_clean.py (48.2 s -> 45.6 s; never time-stretched). Sources: docs/nicholas/claims.md.
   Every cut, label, gesture and sound is keyed to these word times. */
export type Times = Record<string, number>;
export const tlN = new Timeline(wordsJson as Word[], FPS);
export const wordsN = wordsJson as Word[];
const A = (p: string, after = 0) => tlN.at(p, after);
const W = wordsN;

export const T: Times = {
  // 1 "Santa only comes at night. Why?"
  santa1: A('Santa only'), only1: A('only comes'), night1: A('night.'), why: A('Why?'),
  // 2 "Santa Claus means Saint Nicholas."
  santa2: A('Santa Claus'), claus: A('Claus'), means: A('means'), saint: A('Saint'), nicholas1: A('Nicholas.'),
  // 3 "Legend says a father next door to him has lost everything."
  legend: A('Legend'), says: A('says a'), father1: A('father next'), next1: A('next door'), toHim: A('to him'), lost: A('lost'), everything: A('everything.'),
  // 4 "He's about to sell his three daughters."
  hes: A("He's about"), sell: A('sell his'), three: A('three daughters'), daughters: A('daughters'),
  // 5 "But young Nicholas is rich. He throws a bag of gold through their window. At night."
  but1: A('but young'), young: A('young Nicholas'), nicholas2: A('Nicholas is'), rich: A('rich.'),
  he1: A('He throws'), throws: A('throws a'), bag1: A('bag of'), gold: A('gold through'), through: A('through their'), window: A('window'), at2: A('at night', 16), night2: A('night.', 16),
  // 6 "Now one daughter is safe."
  now: A('Now'), one: A('one daughter'), daughter1: A('daughter is'), safe: A('safe.'),
  // 7 "A second bag. A second daughter."
  a2: A('A second bag'), second1: A('second bag'), bag2: A('bag', 20.2), second2: A('second daughter'), daughter2: A('daughter', 21.5),
  // 8 "But the father has to know who to thank."
  but2: A('But the father has'), father2: A('father has'), know: A('know who'), who: A('who to'), thank: A('thank'),
  // 9 "So night after night, he stays awake."
  so1: A('so night'), night3: A('night after'), after: A('after night'), night4: A('night, he'), stays: A('stays awake'), awake: A('awake.'),
  // 10 "The third bag lands. The father runs. He catches him."
  third: A('third bag'), bag3: A('bag lands'), lands: A('lands.'), father3: A('father runs'), runs: A('runs.'), heCatches: A('He catches'), catches: A('catches him'), him: A('him.', 31),
  // 11 "It's Nicholas, the young man next door."
  its: A("It's Nicholas"), nicholas3: A('Nicholas, the'), youngMan: A('young man'), next2: A('next door.', 33),
  // 12 "The father falls at his feet in thanks."
  father4: A('father falls'), falls: A('falls at'), feet: A('feet in'), thanks: A('thanks'),
  // 13 "But Nicholas lifts him up. And makes him promise: tell no one..."
  but3: A('but Nicholas lifts'), nicholas4: A('Nicholas lifts'), lifts: A('lifts him'), up: A('up and'), makes: A('makes him'), promise: A('promise'), tell: A('Tell'), no: A('no one'), oneE: A('one.', 41),
  // 14 "Santa comes at night so only God will see."
  santa3: A('Santa comes'), comes3: A('comes', 42.5), night5: A('night, so'), so2: A('so only'), only2: A('only God'), god: A('God will'), will: A('will see'), see: A('see.'),
  end: W[W.length - 1].end + 0.47,
};

/** the cuts (seconds), each in the gap before a word of the voice */
export const CUT = {
  s1: 0,                        // H1  Santa at the bedroom window: the creak, the freeze, his eyes on us
  s2: 2.05,                     // H2  closer: the finger to his lips on "Why?"; the name rewrites to SAINT NICHOLAS
  s3: T.nicholas1 - 0.035,          // S3  MATCH CUT: young Nicholas at his lit window
  s4: T.next1 - 0.08,           // S4  wide: the tall house and the low house next door
  s5: T.everything - 0.02,      // S5  inside the low house: the bare room
  s6: T.hes - 0.06,             // S6  the wax tablet; up to the three sleepers and the unused veil
  s7: T.but1 - 0.0,             // S7  Nicholas at the chest of small bags
  s8: T.he1 - 0.07,             // S8  the throw, from behind, in the lane
  s9: T.window - 0.07,          // S9  inside: the bag lands
  s10: T.at2 - 0.06,            // S10 "at night": the empty lane, his back going
  s11: T.now - 0.05,            // S11 the gold tipped out
  s12: T.one - 0.04,            // S12 the first bride at the door, morning
  s13: T.a2 - 0.02,             // S13 the second bag
  s14: T.second2 - 0.22,        // S14 the second bride (just before "a second daughter")
  s15: T.but2 - 0.05,           // S15 dawn: the father leans out of the window
  s16: T.know - 0.05,           // S16 on his knees, the bag to his chest
  s17: T.so1 - 0.05,            // S17 the watch: three nights, then the third bag (one locked shot)
  s18: T.father3 - 0.22,        // S18 he runs out of the door
  s19: T.runs + 0.03,           // S19 bare feet on the stones
  s20: T.heCatches - 0.01,      // S20 the cloak ahead
  s21: T.him - 0.02 + 0.04,     // S21 the hand on the shoulder
  s22: T.its - 0.02,            // S22 the hood slides back: Nicholas
  s23: T.father4 - 0.22,        // S23 the father falls at his feet
  s24: T.but3 - 0.04,           // S24 Nicholas lifts him; the promise
  s25: T.tell - 0.07,           // S25 "tell no one": his finger to his lips; the verse
  s26: T.santa3 - 0.0,          // S26 MATCH CUT: Santa, the same finger; the pull back to the pillow
  end: T.end,
};
export const nicholasFrames = Math.ceil(T.end * FPS);
