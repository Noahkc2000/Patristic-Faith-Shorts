import wordsJson from '../data/wisemen_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlW = new Timeline(wordsJson as Word[], FPS);
export const wordsW = wordsJson as Word[];
const A = (p: string, after = 0) => tlW.at(p, after);
/* "The Bible never says there were three wise men" — owner's Marcus VO (tightened 49.9 → 44.7 s, pauses only, no stretch).
   Matthew 2:1–16 · John 19:39 · Irenaeus, Against Heresies 3.9.2. Every cut, label, punch-in and sound is keyed to these. */
export const T: Times = {
  kings1: A('kings bring'), gold1: A('gold to'), stable1: A('stable.'),
  matthew: A('Matthew'), never: A('never says'), three1: A('three.', 3), kings2: A('kings.', 4), stable2: A('stable.', 5),
  and: A('And one'), gifts1: A('gifts belonged'), tomb: A('tomb.'),
  he: A('He calls'), magi: A('magi...'), men: A('men who'), stars: A('stars,'), east: A('east.'),
  they1: A("They don't"), baby: A('baby'), manger: A('manger.'),
  they2: A('They walk'), house: A('house'), see: A('see the'), child: A('child.'),
  herod: A("Herod's"), order: A('order,'), every: A('every boy'), two: A('two and'), under: A('under,'), says: A('says time'), time: A('time had'), passed: A('passed.'),
  so: A('So where'), three2: A('three', 23), from: A('from?', 24),
  probably: A('Probably'), gifts2: A('gifts.', 24), gold2: A('Gold.', 26), frank: A('Frankincense.'), myrrh1: A('Myrrh.'),
  myrrh2: A('Myrrh was'), wrap: A('wrap'), dead: A('dead.'),
  but: A('But years'), later: A('later,'), jesus: A('Jesus was'), buried: A('buried,'), nicodemus: A('Nicodemus'), myrrh3: A('myrrh.', 33),
  around: A('Around'), y180: A('180,'), bishop: A('bishop'), irenaeus: A('Irenaeus'), read: A('read the'), this: A('this.'),
  gold3: A('Gold for', 40), king: A('King,'), incense: A('incense'), god: A('God,'), myrrh4: A('myrrh for'), grave: A('grave.'),
};
T.lastWord = tlW.end('grave.');
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving → loop
export const WM_TOTAL = T.end;
