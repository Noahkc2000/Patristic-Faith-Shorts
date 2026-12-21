import wordsJson from '../data/furnace_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "The fire burned one thing" (furnace), Daniel 3. Voice: Marcus, eleven_v4, take a of three (docs/furnace/takes.md),
   pauses capped at 0.46 s with tools/voice_edit_clean.py (never time-stretched). Sources: docs/furnace/claims.md.
   Every cut, label, gesture and sound is keyed to these word times. */
export type Times = Record<string, number>;
export const tlF = new Timeline(wordsJson as Word[], FPS);
export const wordsF = wordsJson as Word[];
const A = (p: string, after = 0) => tlF.at(p, after);

export const T: Times = {
  // 1 "Three men were tied up and thrown into a furnace."
  three1: A('Three men'), tied: A('tied up'), thrown: A('thrown into'), into: A('into a'), furnace1: A('furnace.'),
  // 2 "They walked out alive. You'd guess the fire burned nothing."
  they1: A('They walked'), alive: A('alive.'), youd: A("You'd guess"), guess: A('guess the'), nothing: A('nothing'),
  // 3 "But it killed the soldiers who threw them in."
  but1: A('but it'), killed: A('killed the'), soldiers: A('soldiers who'), threw: A('threw them'),
  // 4 "Shadrach, Meshach and Abednego would not bow to the king's gold statue."
  shadrach: A('Shadrach'), meshach: A('Meshach'), abednego: A('Abednego'), would: A('would not'), bow1: A('bow to'), kings: A("king's gold"), gold: A('gold statue'), statue: A('statue.'),
  // 5 "They told him: Our God can save us. But even if He doesn't, we will not bow."
  told: A('They told'), our: A('Our God'), god1: A('God can'), save: A('save us'), but2: A('but even'), even: A('even if'), doesnt: A("doesn't"), we1: A('we will'), not2: A('not', 19.9), bow2: A('bow', 20.2),
  // 6 "Furious, he made the furnace seven times hotter."
  furious: A('Furious'), made: A('he made'), furnace2: A('furnace seven'), seven: A('seven times'), hotter: A('hotter.'),
  // 7 "But when he looked into the fire, he jumped up."
  but3: A('But when'), looked: A('looked into'), fire2: A('fire, he'), jumped: A('jumped up'), up: A('up', 27.1),
  // 8 "Didn't we throw in three? I see four, walking in the fire. And the fourth looks like a god."
  didnt: A("Didn't we"), throwIn: A('throw in'), three2: A('three', 28.5), isee: A('I see'), four: A('four'), walking: A('walking in'), fire3: A('fire, and'), and4: A('and the fourth'), fourth: A('fourth looks'), looks: A('looks like'), god2: A('god', 33.5),
  // 9 "The king said their God had sent an angel."
  theKing: A('The king said'), said: A('said their'), god3: A('God had'), sent: A('sent an'), angel: A('angel.'),
  // 10 "They came out. Hair not singed. Clothes not burned. No smell of smoke."
  came: A('They came'), out: A('out', 38), hair: A('hair not'), singed: A('singed'), clothes: A('clothes not'), burned2: A('burned', 41), no: A('no smell'), smell: A('smell of'), smoke: A('smoke.'),
  // 11 "On those three, the fire burned one thing: the ropes."
  on: A('On those'), three3: A('three, the'), fire4: A('fire burned one'), burned3: A('burned one'), one: A('one thing'), thing: A('thing,'), the9: A('the ropes'), ropes: A('ropes.'),
  end: (wordsJson as Word[])[(wordsJson as Word[]).length - 1].end + 0.47,
};

/** the cuts (seconds), each on a word of the voice */
export const CUT = {
  s1: 0,                          // H1a  thrown in, one by one, seen from inside the fire (the opening event)
  s2: T.into - 0.03,              // H1b  the flames come out (seen from outside)
  s3: T.they1 - 0.12,             // H2   they walked out alive
  s4: T.youd - 0.1,               // H3   the guess: NOTHING?
  s5: T.but1 - 0.09,              // H4   it killed the soldiers (the proof)
  s6: T.shadrach - 0.1,           // S5a  the three, named
  s7: T.would - 0.1,              // S5b  they would not bow: the statue
  s8: T.told - 0.09,              // S6a  they told him
  s9: T.but2 - 0.1,               // S6b  but even if He doesn't
  s10: T.we1 - 0.1,               // S6c  we will not bow (the king)
  s11: T.furious - 0.1,           // S7a  furious
  s12: T.made - 0.08,             // S7b  seven times hotter
  s13: T.but3 - 0.1,              // S8   he looked into the fire and jumped up
  s14: T.didnt + 0.0,             // S9a  didn't we throw in three?
  s15: T.isee - 0.09,             // S9b  I see four, walking in the fire
  s16: T.and4 - 0.1,              // S9c  the fourth looks like a god (the one spectacle)
  s17: T.theKing - 0.1,           // S10  their God had sent an angel
  s18: T.came - 0.09,             // S11a they came out
  s19: T.hair - 0.1,              // S11b hair not singed
  s20: T.clothes - 0.1,           // S11c clothes not burned
  s21: T.no - 0.1,                // S11d no smell of smoke
  s22: T.on - 0.12,               // S12  the ropes (the hero moment, the answer)
  end: 0,
};
CUT.end = T.end;
export const FURNACE_TOTAL = T.end;
export const furnaceFrames = Math.round(T.end * FPS);
