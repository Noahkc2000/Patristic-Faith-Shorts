import wordsJson from '../data/christmas_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlX = new Timeline(wordsJson as Word[], FPS);
export const wordsX = wordsJson as Word[];
const A = (p: string, after = 0) => tlX.at(p, after);
/* "Was Christmas stolen from pagans?" — owner's Marcus VO (eleven_v4, stability 0.35; clean edit 2026-12-16: tools/voice_edit_clean.py — cuts only inside measured silence,
   natural pauses ≤ 0.46 s, "counting" line re-voiced; no stretch; v4 2026-12-16: the "righteous die on the day their life
   began" line added (owner: make the story 10/10 clear) — re-voiced in place of "And many believed He was conceived…"). Chronograph of 354 · Tertullian, Against the Jews 8 · Augustine, On the Trinity 4.5.9 · Luke 2:11.
   Every cut, label, punch-in and sound is keyed to these word times (docs/christmas/claims.md). */
export const T: Times = {
  christmas1: A('Christmas was'), stolen: A('stolen'), pagans: A('pagans.'),
  saturnalia1: A('Saturnalia.'), sun1: A('sun god.'), dec1: A('December twenty-fifth.'),
  check: A('check the'), calendar1: A('calendar.'), saturnalia2: A('Saturnalia ended'), ended: A('ended'), dec23: A('twenty-third.'),
  feast1: A("sun god's"), feastQ: A('feast?'),
  first: A('first clear'), record: A('record'), y354: A('354.'),
  roman: A('Roman calendar'), lists: A('lists'), christs: A("Christ's"), birth: A('birth that'),
  but1: A('But Christians'), counting: A('counting'), before: A('before that.'),
  around: A('Around'), y200: A('200,'), tertullian: A('Tertullian'), dated: A('dated'), death: A('death'), march: A('March'),
  many: A('many believed'), righteous: A('righteous'), began1: A('day their life began.'), so2: A('So His'), his: A('His life'), began2: A('began on'), same: A('same day.'),
  count: A('count nine'), nine: A('nine'), calendar2: A('calendar.', 31), dec25: A('December twenty-fifth.', 33),
  oldest: A('oldest'), pagan2: A('pagan feast.'), it: A('It was'), cross: A('cross.'),
  but2: A('But Christmas'), turn: A('turn pagan.'), forget: A('forget'), birthday: A('birthday'),
  unto: A('Unto'), born: A('born'), saviour: A('Saviour.'),
};
T.lastWord = tlX.end('Saviour.');
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving → loop
export const XM_TOTAL = T.end;
