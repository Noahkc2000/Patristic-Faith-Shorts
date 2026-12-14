import wordsJson from '../data/unforgivable_words.json';
import mouthJson from '../data/unforgivable_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "The unforgivable sin" — Marcus (ElevenLabs v4; v2 script 2026-12-14 names the sin and says why; take 2, STT-timed, tightened 59.2 → 51.7 s).
   Matthew 12:22–32 · Mark 3:22–30 · Mark 14:71–72 · John 21:15–17 · Acts 9:1 · 1 Timothy 1:13.
   Every cut, label, punch-in and sound is keyed to these word times. */
export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlU = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlU.at(p, after);
export const T: Times = {
  jesus1: A('Jesus named'), one1: A('one sin'), sin1: A('sin God'), never: A('never'), forgive1: A('forgive.'),
  many: A('Many'), christians: A('Christians fear'), fear: A('fear'), done: A('done'),
  curse: A('curse?'), lie: A('lie?'),
  man1: A('A man'), brought: A('brought'), demon: A('demon-possessed,'), blind: A('blind,'), mute: A('mute.'),
  heals: A('heals'), sees: A('sees,'), speaks: A('speaks.'),
  but1: A('But the Pharisees'), pharisees: A('Pharisees'), quote1: A('"He does'), satan: A("Satan's"), power: A('power."'),
  every1: A('"Every'), sinAll: A('sin can'), forgiven1: A('forgiven,"'), says: A('Jesus says'), even: A('"even words'), against: A('against him.'), him: A('him.', 22),
  but2: A('But blasphemy'), blasphemy: A('blasphemy'), holy: A('Holy Spirit?'), spirit0: A('Spirit?'), never2: A('Never."', 25),
  why: A('Why?'), saidQ: A('They said,'), quote2: A('"He has'), unclean: A('unclean'), spirit1: A('spirit."', 28),
  gods: A("God's Spirit"), freed: A('freed'), front: A('in front'), called: A('called it'), devils: A("devil's"), work: A('work.'),
  thats: A("That's the sin."), sinIs: A('sin.', 34),
  early: A('Early Christians'), explained: A('explained'), call: A('"Call'), healer: A('healer'), evilH: A('evil,'), wont: A("won't"), come: A('come to'), healed: A('healed."'),
  peter: A('Peter'), denied: A('denied'), curses: A('curses,'), forgiven2: A('forgiven.', 42.5),
  paul: A('Paul,'), blasphemer: A('blasphemer,'), forgiven3: A('forgiven.', 45),
  afraid0: A('Afraid'), doneIt: A("you've done it?"), men: A('The men'), warned: A('warned'), afraid: A("weren't afraid"), atAll: A('at all.'),
  certain0: A('They were certain'), certain: A('certain.'),
};
T.lastWord = tlU.end('certain.');
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff → whip into frame 0
export const UNFORGIVABLE_TOTAL = T.end;

/* lip sync: only a QUOTED speaker's mouth moves, only during his quote (narration = off-screen narrator) */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => { for (const c of CUES) if (t >= c.start && t < c.end) return c.value; return 'X'; };
const span = (a: number, b: number) => (t: number) => (t >= a - 0.04 && t <= b + 0.04 ? cueAt(t) : 'X');
/** the accuser's charge (Matthew 12:24 · Mark 3:22) */
export const scribeLip = span(T.quote1, tlU.end('power."'));
/** Jesus' warning (Mark 3:28–29), only on His own words — not on the narrator's "Jesus says" */
const jl1 = span(T.every1, tlU.end('forgiven,"')), jl2 = span(T.even, tlU.end('Never."'));
export const jesusLip = (t: number) => (t < T.says - 0.05 ? jl1(t) : jl2(t));
/** "He has an unclean spirit" (Mark 3:30) — reported, said by the accusers */
export const scribeLip2 = span(T.quote2, tlU.end('spirit."'));
