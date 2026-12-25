import wordsJson from '../data/baptism_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "Jesus Had No Sins. So Why Was He Baptized?" (baptism). Voice: Marcus, one take, pauses tightened in real silence (never
   time-stretched). Sources: docs/baptism/claims.md. Beats: docs/baptism/beats.md.
   Every cut, label, gesture and sound is keyed to these word times, never to typed seconds. */
export type Times = Record<string, number>;
export const wordsB = wordsJson as Word[];
export const tlB = new Timeline(wordsB, FPS);
const A = (p: string, after = 0) => tlB.at(p, after);

export const T: Times = {
  // B01 "John baptizes sinners. Then Jesus gets in line,"
  john1: A('John'), baptizes: A('baptizes'), sinners: A('sinners.'), then: A('Then'), jesus1: A('Jesus'), gets: A('gets'), line: A('line,'),
  // B02 "but Jesus has no sins to wash away."
  but1: A('but', 4), jesus2: A('Jesus', 4), no: A('no', 5), sins1: A('sins', 5), wash: A('wash', 6), away: A('away.', 6),
  // B03 "John tries to stop him. 'I need to be baptized by you, and you come to me?'"
  john2: A('John', 7), tries: A('tries'), stop: A('stop'), him: A('him.', 8), i1: A('I need'), need: A('need'), byYou: A('by you'), you1: A('you,', 10), and1: A('and you'), youCome: A('you come'), come: A('come', 11), toMe: A('to me'),
  // B04 "But Jesus says, 'Allow it now.' So John allows it."
  but2: A('But', 12), jesus3: A('Jesus', 12), says1: A('says,', 13), allow: A('Allow'), now: A('now.', 14), so: A('So', 15), john3: A('John', 15), allows: A('allows'), it2: A('it.', 16),
  // B05 "Jesus steps into the water where they confessed their sins,"
  jesus4: A('Jesus', 16.6), steps: A('steps'), into: A('into'), water: A('water'), where1: A('where', 18), confessed: A('confessed'), sins2: A('sins,', 19),
  // B07 "but the sky opens. A voice says, 'This is my beloved Son, with whom I am well pleased.'"
  but3: A('but', 22), sky: A('sky'), opens: A('opens.'), voice: A('voice'), says2: A('says,', 24), this1: A('This', 25), beloved: A('beloved'), son: A('son,', 26), withWhom: A('with whom'), well: A('well'), pleased: A('pleased'),
  // B08 "Christians have long read it this way. He went in to stand where we stand."
  christians: A('Christians'), long: A('long'), readIt: A('read it'), way: A('way.'), he: A('He', 32), went: A('went'), stand1: A('stand', 33), where2: A('where', 33.5), we: A('we'), stand2: A('stand.', 34),
};

/** the cuts (seconds): each in the gap before a word of the voice */
export const CUT = {
  a: 0,                       // B01 A  John pours over the bowed man; the line on the bank
  b: T.then - 0.08,           // B01 B  Jesus at the water's edge
  c2: T.but1 - 0.125,         // B02    empty hands between two shut ones
  c3: T.john2 - 0.275,        // B03    John bars the way
  c4: T.but2 - 0.12,          // B04    allow it now
  c4b: T.so - 0.1,            // B04 b  John gives way
  c5: T.jesus4 - 0.17,        // B05    the same water
  c5b: T.into - 0.09,         // B05 b  into the water
  c6: tlB.end('sins,', 19) + 0.04,   // B06  under (no words)
  c7: T.but3 - 0.04,          // B07    the sky opens
  c8: T.christians - 0.16,    // B08    the line in the new light
  c8b: T.he - 0.3,            // B08 b  where we stand
};
/** 0.45 s after the last word, rounded up to a whole number of frames: 1050 frames = 35.0 s */
export const baptismFrames = 1050;
