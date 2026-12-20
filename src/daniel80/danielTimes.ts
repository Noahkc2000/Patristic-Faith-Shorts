import wordsJson from '../data/daniel80_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "Daniel in the lions' den was about eighty" (daniel80). Voice: Marcus, eleven_v4, take a, pauses capped at 0.28 s with
   tools/voice_edit_clean.py (never time-stretched). Sources: docs/daniel80/claims.md. Every cut, label, gesture and sound is
   keyed to these word times; the cuts are the ones the animatic passed (docs/daniel80/animatic.json, version 3). */
export type Times = Record<string, number>;
export const tlD = new Timeline(wordsJson as Word[], FPS);
export const wordsD = wordsJson as Word[];
const A = (p: string, after = 0) => tlD.at(p, after);

export const T: Times = {
  // 1 "Most pictures of Daniel and the lions are wrong."
  most: A('Most pictures'), daniel1: A('Daniel and'), lions1: A('lions are'), wrong: A('wrong.'),
  // 2 "They show a young man; count the years."
  they: A('They show'), young1: A('young man;'), man: A('man;'), count: A('count the'), years1: A('years.'),
  // 3 "He came to Babylon as a teenage prisoner."
  came: A('He came'), babylon1: A('Babylon as'), teenage: A('teenage'), prisoner: A('prisoner.'),
  // 4 "He was still there the night Babylon fell."
  still: A('He was still'), stillW: A('still there'), night: A('night Babylon'), fell: A('fell.'),
  // 5 "His rivals wanted him gone, and knew he prayed."
  rivals: A('His rivals'), gone: A('gone,'), knew: A('knew he'), prayed1: A('prayed.'),
  // 6 "So they had the king ban prayer for thirty days."
  so1: A('So they'), king1: A('king ban'), ban: A('ban prayer'), thirty: A('thirty'), days: A('days.'),
  // 7 "But Daniel went home, knelt at his open window, and prayed."
  but1: A('But Daniel'), home: A('home,'), knelt: A('knelt'), open: A('open window,'), window: A('window,'), prayed2: A('prayed.', 20),
  // 8 "As he did before," the Bible says.
  as: A('As he did'), did: A('did before'), before: A('before,'), bible: A('the Bible'), says: A('says.'),
  // 9 "So the king, trapped by his own law, threw him to the lions."
  so2: A('So the king,'), king2: A('king,', 25), trapped: A('trapped'), law: A('law,'), threw: A('threw'), lions2: A('lions.', 25),
  // 10 "At dawn he ran to the pit: "Daniel! Did your God save you?""
  dawn: A('At dawn'), dawnW: A('dawn he'), ran: A('ran to'), pit1: A('pit:'), call: A('Daniel! Did'), didGod: A('Did your'), god1: A('God save'), save: A('save you'),
  // 11 "Daniel called back, unhurt: God had shut the lions' mouths."
  called: A('Daniel called'), back: A('back,'), unhurt: A('unhurt:'), god2: A('God had'), shut: A('shut'), mouths: A('mouths.'),
  // 12 "But he had come as a teenager, sixty-six years earlier."
  but2: A('But he had'), teenager: A('teenager,'), sixty: A('sixty-six'), years2: A('years earlier.'), earlier: A('earlier.'),
  // 13 "In that pit, Daniel was not young: he was about eighty."
  inthat: A('In that'), pit2: A('pit,'), daniel4: A('Daniel was'), not: A('not young:'), young2: A('young:'), hewas: A('he was about'), about: A('about eighty.'), eighty: A('eighty.'),
};
T.lastWord = tlD.end('eighty.');
T.end = Math.round((T.lastWord + 0.42) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving, then the loop

/** the cuts (seconds), each on a word of the voice; the names are the animatic's shot ids */
export const CUT = {
  s1: 0,                         // storybook
  s2: T.wrong - 0.01,            // the young man (close)
  s3: T.came - 0.02,             // the teen at the gate (match cut on the face)
  s4: T.still - 0.01,            // Babylon falls
  s5: T.rivals - 0.03,           // the rivals
  s6: T.so1 - 0.03,              // the ban
  s7: T.but1 - 0.01,             // the window (hero moment)
  s8: T.as - 0.01,               // as he did before
  s9: T.so2 - 0.03,              // the king trapped
  s10: T.threw - 0.02,           // the stone
  s11: T.dawn - 0.03,            // the king runs
  s12: T.call - 0.02,            // the call
  s13: T.called - 0.03,          // the answer
  s14: T.but2 - 0.01,            // count the years
  s15: T.inthat - 0.01,          // about eighty
  end: T.end,
};
export const DANIEL_TOTAL = T.end;
export const danielFrames = Math.round(T.end * FPS);
