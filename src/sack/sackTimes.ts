import wordsJson from '../data/sack1204_words.json';
import mouthJson from '../data/sack1204_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlS = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlS.at(p, after);
export const T: Times = {
  looted: A('looted'),   wearing: A('wearing crosses'), crusaders: A('Crusaders sworn'), jerusalem: A('Jerusalem'), but: A('But they owed'), venice: A('Venice a fortune'),
  fortune: A('fortune'), so: A("So Venice's"), blind: A('blind'), deal: A('deal'), pay: A('pay me'), plunder: A('plunder'), first: A('First'),
  zara: A('Zara'), pope1: A('The pope forbade'), forbade: A('forbade'), they: A('They did it'), anyway: A('anyway'), then: A('Then Constantinople'),
  constantinople: A('Constantinople'), for3: A('For three days'), stripped: A('stripped'), inHagia: A('In Hagia Sophia'), smashed: A('smashed'),
  led: A('led mules'), mules: A('mules'), sanctuary: A('sanctuary'), andA: A('and a prostitute'), throne: A('throne'), singing: A('singing'), even1: A('Even the pope'),
  furious: A('furious'), in2001: A('In 2001'), pope2: A('Pope John Paul'), athens: A('Athens'), said: A('said Catholics'), catholics: A('Catholics feel'), regret: A('regret'),
  and2004: A('And in 2004'), toTheDay: A('to the day'), patriarch: A('the Patriarch of'), answered: A('answered'), spirit: A('the spirit of'),
  stronger: A('stronger than hatred'), even2: A('Even the hatred'),
};
T.quoteEnd = tlS.end('stronger than hatred');
T.jpEnd = tlS.end('deep regret');
T.payEnd = tlS.end('pay me in plunder');
T.last = tlS.end('Even the hatred of 1204');
T.smash = T.furious + 0.72;      // smash to black after "furious"
T.end = T.last + 1.5;            // held, ambient ending
export const SACK_TOTAL = T.end;

const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
export const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
/** Only the quoted speaker moves his mouth, only during his own words (narrator is off screen). */
export const lip = (t: number, who: 'dandolo' | 'jp2' | 'bartholomew') => {
  const w = who === 'dandolo' ? [T.pay - 0.05, T.payEnd + 0.1] : who === 'jp2' ? [T.catholics - 0.05, T.jpEnd + 0.1] : [T.spirit - 0.05, T.quoteEnd + 0.1];
  return t >= w[0] && t <= w[1] ? cueAt(t) : 'X';
};
