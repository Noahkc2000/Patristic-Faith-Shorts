import wordsJson from '../data/joseph_words.json';
import mouthJson from '../data/joseph_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlJ = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlJ.at(p, after);
/* "Joseph never says a single word in the Bible" — owner's Marcus VO (tightened 44.7 → 41.4 s).
   Matthew 1:18–25 · 2:13–23 (ἐγερθείς "he got up" at 1:24, 2:14, 2:21) · Luke 2:48 · Matthew 1:21, 25.
   Every cut, label, punch-in and sound is keyed to these word times. */
export const T: Times = {
  man: A('man who'), raised: A('raised'), jesus1: A('Jesus never'), never: A('never'), speaks1: A('speaks,'),
  not1: A('not one'), sentence: A('sentence'), anywhere: A('anywhere'), bible1: A('Bible.'),
  joseph: A("Joseph's"), bride: A('bride-to-be'), pregnant: A('pregnant,'), not2: A('not by'), him1: A('him.'),
  he1: A('He plans'), plans: A('plans'), quietly: A('quietly'), off: A('off.'),
  an: A('An angel'), angel: A('angel'), take: A('"Take'), mary1: A('Mary as'), wife: A('wife."'),
  he2: A('He wakes'), wakes: A('wakes'), does: A('does'),
  herod1: A('Herod wants'), child: A('child'), dead: A('dead.'),
  flee: A('"Flee'), egypt: A('Egypt."'),
  he3: A('He gets up that'), gets1: A('gets up that'), night: A('night.'),
  herod2: A('Herod dies.'), dies: A('dies.'),
  go: A('"Go'), home: A('home."'),
  he4: A('He gets up. Three'), gets2: A('gets up. Three'), up2: A('up. Three'),
  three: A('Three'), times: A('times'), matthew: A('Matthew'), writes: A('writes'), same: A('same', 25), words: A('words,'),
  he5: A('"He got'), got: A('got'), up3: A('up."', 27),
  even: A('Even'), jesus2: A('Jesus goes'), missing: A('missing'), twelve: A('12,'), mary2: A('Mary who'), speaks2: A('speaks.', 30),
  he6: A("He doesn't"), doesnt: A("doesn't"), believes: A('believes,'), he7: A('he just'), just: A('just'), gets3: A('gets up.', 34), up4: A('up.', 35),
  but: A('But the'), bible2: A('Bible does'), one: A('one word'), word: A('word,'),
  the: A('the name'), name: A('name'), gave: A('gave'), boy: A('boy,'), jesus3: A('Jesus.', 40),
};
T.lastWord = tlJ.end('Jesus.', 40);
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving → loop
export const JOSEPH_TOTAL = T.end;

/* lip sync — Joseph never speaks in the Bible, so his mouth stays CLOSED the whole video … except the one word Scripture
   gives him: the name (Matthew 1:25 "he called his name Jesus"). His mouth forms "Jesus." on the last word only. */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
const span = (a: number, b: number) => (t: number) => (t >= a - 0.04 && t <= b + 0.04 ? cueAt(t) : 'X');
export const josephLip = span(T.jesus3, T.lastWord);
