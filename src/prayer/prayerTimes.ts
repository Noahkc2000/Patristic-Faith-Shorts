import wordsJson from '../data/prayer_words.json';
import mouthJson from '../data/prayer_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlP = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlP.at(p, after);
/* Every cut, label, punch-in and sound is keyed to these word times (tightened Marcus VO, 51.8 s). */
export const T: Times = {
  no1: A('no to'), jesus1: A('Jesus'), the: A('The night'), cross1: A('cross'), gethsemane: A('Gethsemane'),
  fell: A('he fell'), face: A('face'), begged1: A('begged,'), father: A('Father'), possible: A('possible'),
  let1: A('let this'), cup1: A('cup'), pass1: A('pass'), me1: A('me.'), nevertheless: A('Nevertheless'), will1: A('will,'),
  but: A('but as'), youWill: A('you will'), three1: A('Three times'), times1: A('times'), prayed1: A('prayed it'),
  years: A('Years later'), paul: A('Paul'), begged2: A('begged God'), three2: A('three times', 17), times2: A('times', 18.7), take: A('take away'),
  thorn: A('thorn'), flesh: A('flesh'), same: A('Same answer'), no2: A('no.', 22.5), instead: A('Instead'), godTold: A('God told'),
  my: A('"My grace'), grace: A('grace'), sufficient: A('sufficient'), power: A('power'), perfect: A('perfect'), weakness: A('weakness'),
  so: A('So was'), ignored: A('ignored'), hebrews: A('Hebrews'), loud: A('loud'), tears: A('tears'), heard: A('heard'),
  yet: A('Yet hours'), hours: A('hours'), they: A('they nailed'), nailed: A('nailed'), cross2: A('cross.', 40),
  god3: A("God didn't"), from: A('from death'), death: A('death,'), he3: A('he saved'), out: A('out of'), it3: A('it.', 44),
  let2: A('"Let this', 45), cup2: A('cup', 45), me2: A('me."', 46), it4: A('It didn\'t'), didnt: A("didn't.", 47),
  and5: A('And that'), no3: A('no is'), reason: A('reason'), you: A('you can'), saved: A('saved.', 50),
};
T.last = tlP.end('be saved');
T.end = Math.round((T.last + 0.45) * FPS) / FPS;   // HIDDEN ENDING: cut 0.45 s after the payoff, camera still moving
export const PRAYER_TOTAL = T.end;

/* lip sync — ONLY Christ, ONLY while His words are quoted (Matt 26:39 twice). Everyone else's mouth stays closed. */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
export const christLip = (t: number) => {
  const q1 = t >= T.father - 0.05 && t <= tlP.end('you will') + 0.1;
  const q2 = t >= T.let2 - 0.05 && t <= tlP.end('pass from me', 45) + 0.1;
  return q1 || q2 ? cueAt(t) : 'X';
};
