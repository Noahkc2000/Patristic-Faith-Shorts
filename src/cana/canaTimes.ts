import wordsJson from '../data/cana_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "How much wine did Jesus make?" (cana). Voice: Marcus, eleven_v4, one take, pauses capped at 0.48 s with
   tools/voice_edit_clean.py (never time-stretched). Facts: docs/cana/claims.md. Every cut, label, gesture and sound is
   keyed to these word times; the cuts are the ones the animatic passed (docs/cana/animatic.json, version 2). */
export type Times = Record<string, number>;
export const tlC = new Timeline(wordsJson as Word[], FPS);
export const wordsC = wordsJson as Word[];
const A = (p: string, after = 0) => tlC.at(p, after);

export const T: Times = {
  // 1 "Jesus' first miracle made far too much wine."
  jesus1: A("Jesus' first"), miracle: A('miracle'), made1: A('made far'), far1: A('far too'), much1: A('much wine.'), wine1: A('wine.'),
  // 2 "You picture a few clay jugs, enough for one wedding,"
  you: A('You picture'), few: A('few clay'), clay: A('clay jugs,'), jugs: A('jugs,'), enough: A('enough for'), wedding: A('wedding,'),
  // 3 "but John counted six stone jars, 20 to 30 gallons each."
  but: A('but John'), john1: A('John counted'), counted: A('counted'), six1: A('six stone'), stone: A('stone jars,'), jars1: A('jars,'), twenty: A('20 to'), thirty: A('30 gallons'), gallons: A('gallons'), each: A('each.'),
  // 4 "When the wine ran out, his mother told him, "They have no wine.""
  when: A('When the wine'), ran: A('ran out,'), out: A('out,'), mother: A('his mother'), they: A('"They have'), no: A('no wine."'), noWine: A('wine."'),
  // 5 "Jesus said, Fill those jars with water, to the brim."
  said: A('Jesus said,'), fill: A('Fill those'), jars2: A('jars with'), water: A('water,'), to: A('to the brim.'), brim: A('brim.'),
  // 6 "The servants drew out wine. The man running the feast tasted it. "You have kept the good wine until now.""
  servants: A('The servants'), drew: A('drew out'), wine3: A('wine.', 20), man: A('The man'), feast: A('feast tasted'), tasted: A('tasted it.'), youHave: A('"You have'), kept: A('kept the'), good: A('good wine'), until: A('until now'), now: A('now."'),
  // 7 "Why so much?"
  why: A('Why so'), much2: A('much?'),
  // 8 "John calls it a sign. It points to something."
  john2: A('John calls'), sign: A('sign.'), points: A('It points'), something: A('something.'),
  // 9 "The prophets had promised, when God comes to rescue his people, the hills will flow with wine."
  prophets: A('The prophets'), promised: A('promised,'), god: A('God comes'), rescue: A('rescue his'), people: A('people,'), hills: A('the hills'), flow: A('flow with'), wine4: A('wine.', 38),
  // 10 "With Jesus, that day had come."
  withJ: A('With Jesus,'), jesus2: A('Jesus,', 39), day: A('day had'), come: A('come.'),
  // 11 "That's why he made far too much wine. Six jars, six to nine hundred bottles."
  thats: A("That's why"), made2: A('made far', 42), wine5: A('wine.', 44), six2: A('Six jars,'), six3: A('six to'), nine: A('nine hundred'), hundred: A('hundred'), bottles: A('bottles.'),
};
T.lastWord = tlC.end('bottles.');
T.end = Math.round((T.lastWord + 0.42) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, then the loop into frame 0

/** the cuts (seconds), each on a word; the names are the animatic's shot ids */
export const CUT = {
  s1: 0,                         // the wine appears (the hook headline)
  s2: T.far1 - 0.02,             // the red cup, closer
  s3: T.you - 0.02,              // the guess: a few clay jugs
  s4: T.wedding + 0.40,          // six stone jars (the first proof): in the breath after "wedding," so the jars are on screen by 7 s
  s5: T.twenty - 0.02,           // one jar, a man for size
  s6: T.when - 0.02,             // no wine
  s7: T.mother - 0.02,           // his mother
  s8: T.said - 0.36,             // fill the jars ("Jesus said" starts on Jesus' own face)
  s9: T.to - 0.02,               // to the brim
  s10: T.servants - 0.02,        // drawn out
  s11: T.man - 0.02,             // he tastes
  s12: T.youHave - 0.02,         // the good wine
  s13: T.why - 0.02,             // why so much (high, wide)
  s14: T.john2 - 0.02,           // a sign (tilt up to the hills)
  s15: T.prophets - 0.02,        // the promise: the hills flow (the spectacle)
  s16: T.withJ - 0.02,           // that day
  s17: T.thats - 0.02,           // far too much: the jugs beside the jars
  s18: T.six2 - 0.02,            // the count
  end: T.end,
};
export const canaFrames = Math.round(T.end * FPS);
