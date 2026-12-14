import wordsJson from '../data/unforgivable_words.json';
import mouthJson from '../data/unforgivable_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "The unforgivable sin" — Marcus (ElevenLabs v4, the owner's recording 2026-12-14; tightened 60.2 → 54.9 s).
   Matthew 12:22–32 · Mark 3:22–30 · Mark 14:71–72 · John 21:15–17 · Acts 9:1 · 1 Timothy 1:13.
   Every cut, label, punch-in and sound is keyed to these word times. */
export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlU = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlU.at(p, after);
export const T: Times = {
  jesus1: A('Jesus named'), one1: A('one sin'), sin1: A('sin God'), never: A('never'), forgive1: A('forgive.'),
  many: A('Many'), christians: A('Christians quietly'), fear: A('fear'), done: A('done'),
  curse: A('curse?'), lie: A('lie?'), dark: A('dark thought'), church: A('church?'),
  right: A('Right before'), man1: A('man is'), brought: A('brought'), demon: A('demon-possessed,'), blind: A('blind,'), mute: A('mute.'),
  heals: A('heals'), sees: A('sees,'), speaks: A('speaks.'),
  but1: A('But religious'), teachers: A('teachers'), jerusalem: A('Jerusalem'), quote1: A('"He does'), satan: A("Satan's"), power: A('power."'),
  then: A('Then Jesus'), every1: A('"Every'), blasphemy: A('blasphemy'), forgiven1: A('forgiven,'), even: A('even words'), against: A('against'), himself: A('himself,'),
  notThis: A('but not'), not: A('not this'), one2: A('one."', 32),
  mark: A('Mark tells'), why: A('why.'), saying: A('saying,'), quote2: A('"He has'), unclean: A('unclean'), spirit1: A('spirit."'),
  watched: A('watched'), gods: A("God's"), free: A('free'), called: A('called it'), evil: A('evil.'),
  peter: A('Peter'), cursed: A('cursed'), denied: A('denied'), three: A('three'), forgiven2: A('forgiven.', 45),
  paul: A('Paul'), hunted: A('hunted'), self: A('self-confessed'), blasphemer: A('blasphemer,'), forgiven3: A('forgiven.', 49.5),
  men: A('The men'), warned: A('warned'), afraid: A("weren't afraid"), certain0: A('They were certain'), certain: A('certain.'),
};
T.lastWord = tlU.end('certain.');
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff → whip into frame 0
export const UNFORGIVABLE_TOTAL = T.end;

/* lip sync: only a QUOTED speaker's mouth moves, only during his quote (narration = off-screen narrator) */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => { for (const c of CUES) if (t >= c.start && t < c.end) return c.value; return 'X'; };
const span = (a: number, b: number) => (t: number) => (t >= a - 0.04 && t <= b + 0.04 ? cueAt(t) : 'X');
/** the scribe's accusation (Mark 3:22) */
export const scribeLip = span(T.quote1, tlU.end('power."'));
/** Jesus' warning (Mark 3:28–29) */
export const jesusLip = span(T.every1, tlU.end('one."', 32));
/** "He has an unclean spirit" (Mark 3:30) — reported, said by the scribes */
export const scribeLip2 = span(T.quote2, tlU.end('spirit."'));
