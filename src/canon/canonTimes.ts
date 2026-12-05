import wordsJson from '../data/canon_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlC = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlC.at(p, after);
/* Every cut, stamp, punch-in and sound is keyed to these word times (tightened Marcus VO, 49.8 s). */
export const T: Times = {
  heard: A('heard'), constantine: A('Constantine'), picked: A('picked'), books1: A('books of the Bible'), bible: A('Bible'),
  didnt: A("He didn't"), didnt2: A("didn't"),
  story: A('The story'), bishops: A('bishops voted'), voted: A('voted'), nicaea1: A('Nicaea'), in325: A('in 325'), n325: A('325'),
  but: A('but Nicaea'), wrote1: A('wrote a creed'), creed: A('creed'), and20: A('and 20'), n20: A('20'), rules: A('rules'),
  notOne: A('not one word'), word: A('word about'), books2: A('books', 13), so: A('So who'), chose: A('chose them'),
  around: A('Around the year'), n155: A('155'), christian: A('a Christian named'), justin: A('Justin'), described: A('described'), sunday: A('Sunday'),
  theyRead: A('They read'), memoirs: A('memoirs'), apostles: A('apostles'), gospels: A('the Gospels'), right: A('right beside'), beside: A('beside'), prophets: A('prophets'),
  peter: A('Peter had'), called: A('called'), pauls: A("Paul's"), letters: A('letters'), scripture: A('scripture'),
  aFew: A('A few books'), debated: A('debated'), most: A('Most never'), never: A('never needed'), vote1: A('vote', 32),
  then: A('Then in'), n367: A('367'), aBishop: A('a bishop in Egypt'), egypt: A('Egypt'), athanasius: A('Athanasius'), listed: A('listed'),
  n27: A('27 books'), nt: A('New Testament'), same: A('the same 27'), n27b: A('27 you'), you: A('you have'), today: A('today'),
  heDidnt: A("He didn't vote"), vote2: A('vote the books'), in2: A('in', 44.9),
  heWrote: A('He wrote down'), down: A('down'), what: A('what the churches'), churches: A('churches'), already2: A('already been'), reading: A('reading'),
  for200: A('for 200'), n200: A('200'), years: A('years'),
};
T.last = tlC.end('200 years');
T.end = Math.round((T.last + 0.45) * FPS) / FPS;   // HIDDEN ENDING: cut 0.45 s after the payoff, camera still moving
export const CANON_TOTAL = T.end;
