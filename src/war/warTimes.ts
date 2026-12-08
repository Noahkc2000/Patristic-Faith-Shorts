import wordsJson from '../data/war_words.json';
import mouthJson from '../data/war_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlW = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlW.at(p, after);
/* "Can a Christian go to war?" — every cut, label, punch-in and sound is keyed to these word times (owner's Marcus VO, tightened, 53.4 s). */
export const T: Times = {
  peter: A('Peter cut'), ear1: A('ear to'), protect1: A('to protect Jesus'), jesus1: A('Jesus.'), stopped: A('Jesus stopped'),
  so: A('So,'), fighting: A('fighting'), wrong: A('wrong'), christian: A('Christian?'),
  many: A('Many early'), thought: A('thought so'),
  but1: A('But Jesus'), called: A('called'), n12: A('12'), legions: A('legions'), angels: A('angels'),
  he1: A('He chose'), chose: A('chose'), cross1: A('cross.'),
  but2: A('But what'), someone: A('someone'), save: A('save themselves'),
  said: A('Jesus said'), noGreater: A('"No greater'), love: A('love'), giving: A('giving'), life: A('life'), friends: A('friends."'),
  if1: A('If no'), stands: A('stands'), between: A('between'), weak1: A('weak and'), evil: A('evil,'), weak2: A('weak die'), die: A('die.'),
  in300: A('In the'), s300: A('300s,'), bishop: A('bishop'), basil: A('Basil'), wrote: A('wrote'), killing: A('killing'), war: A('war to'),
  others: A('others'), murder: A('murder,'), but3: A('but he'), advised: A('advised'), soldiers: A('soldiers'), skip: A('skip'),
  communion: A('communion'), three: A('three years'), years: A('years.'),
  why: A('Why,'), right1: A('right?'), because: A('Because'), god: A('God takes'), pleasure: A('pleasure'), death: A('death'), wicked: A('wicked.'),
  he2: A('He wants'), turn: A('turn back'), back: A('back.'),
  it1: A('It can'), right2: A('right.', 40), its: A("It's never"), never: A('never clean'), clean: A('clean.'),
  in2: A('In the garden'), garden: A('garden,'), didnt: A("didn't"), stop: A('stop Peter'),
  last: A('The last'), person: A('person'), healed: A('healed'), before: A('before'), cross2: A('cross was'), man: A('man whose'), ear2: A('ear Peter'), cut2: A('cut off.', 50),
};
T.lastWord = tlW.end('cut off.', 50);
T.end = Math.round((T.lastWord + 0.45) * FPS) / FPS;   // HIDDEN ENDING: cut 0.45 s after the payoff, camera still moving → loops into frame 1
export const WAR_TOTAL = T.end;

/* lip sync — ONLY Christ, ONLY while His words are quoted (John 15:13). Everyone else's mouth stays closed. */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
export const christLip = (t: number) => (t >= T.noGreater - 0.05 && t <= tlW.end('friends."', 15) + 0.05 ? cueAt(t) : 'X');
