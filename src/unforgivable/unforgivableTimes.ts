import wordsJson from '../data/unforgivable_words.json';
import mouthJson from '../data/unforgivable_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "The unforgivable sin" — Marcus (ElevenLabs v4; v2 script 2026-12-14 names the sin and says why; v3 2026-12-14: clearer script — take 3, tightened 61.8 → 57.6 s, ×1.06 tempo → 54.4 s; v4 2026-12-14: the tail from "It's not one bad word" re-recorded and spliced at 37.74 s — the head is unchanged → 54.0 s).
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
  man1: A('A man'), brought: A('brought'), blind: A('blind,'), mute: A('mute,'), demon: A('possessed by'), demonW: A('a demon.'),
  heals: A('Jesus drives'), drives: A('drives'), out: A('out.'), sees: A('sees'), speaks: A('speaks'),
  but1: A('but the Pharisees'), pharisees: A('Pharisees'), quote1: A('He does this'), satan: A("Satan's"), power: A('power.'),
  every1: A('Every sin'), sinAll: A('sin can'), forgiven1: A('forgiven, Jesus'), says: A('Jesus says'), even: A('even words'), against: A('against him.'), him: A('him.', 22),
  but2: A('But blasphemy'), blasphemy: A('blasphemy'), holy: A('Holy Spirit'), spirit0: A('Spirit, never'), never2: A('never. Why?'),
  why: A('Why?'), saidQ: A('they said'), quote2: A('He has an'), unclean: A('unclean'), spirit1: A('spirit. They'),
  they: A('They saw'), gods: A("God's spirit free"), freed: A('free a man'), front: A('a man and'), called: A('called it'), devils: A("devil's."), work: A("devil's."),
  thats: A("That's the sin"), sinIs: A('sin, calling'), calling: A('calling'), workG: A("God's work"), evilW: A('work evil.'),
  its: A("It's not one"), badWord: A('bad word.'), call: A('Call the'), healer: A('healer'), evilH: A('healer evil', 0), wont: A("you'll never"), come: A('come to'), healed: A('healed.'),
  peter: A('Peter'), lied: A('lied'), curses: A('cursed,'), forgiven2: A('cursed, forgiven.'),
  paul: A('Paul'), blasphemer: A('blasphemed,'), forgiven3: A('blasphemed, forgiven.'),
  afraid0: A('Afraid'), doneIt: A("you've done it?"), then: A('Then you'), havent: A("haven't."), men: A('The men'), warned: A('warned'), afraid: A("weren't afraid"),
  certain0: A('They were certain'), certain: A('certain Jesus'), jesusE: A('certain Jesus was'), evilE: A('was evil.'),
};
T.forgiven2 = tlU.at('forgiven.', 43.5); T.forgiven3 = tlU.at('forgiven.', 46);
T.evilH = tlU.at('evil,', 40); T.evilE = tlU.at('evil.', 52.5);
T.lastWord = tlU.end('was evil.');
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff → whip into frame 0
export const UNFORGIVABLE_TOTAL = T.end;

/* lip sync: only a QUOTED speaker's mouth moves, only during his quote (narration = off-screen narrator) */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => { for (const c of CUES) if (t >= c.start && t < c.end) return c.value; return 'X'; };
const span = (a: number, b: number) => (t: number) => (t >= a - 0.04 && t <= b + 0.04 ? cueAt(t) : 'X');
/** the accuser's charge (Matthew 12:24 · Mark 3:22) */
export const scribeLip = span(T.quote1, tlU.end('power.'));
/** Jesus' warning (Mark 3:28–29), only on His own words — not on the narrator's "Jesus says" */
const jl1 = span(T.every1, tlU.end('forgiven,', 20)), jl2 = span(T.even, tlU.end('Spirit, never.'));
export const jesusLip = (t: number) => (t < T.says - 0.05 ? jl1(t) : jl2(t));
/** "He has an unclean spirit" (Mark 3:30) — reported, said by the accusers */
export const scribeLip2 = span(T.quote2, tlU.end('unclean spirit.'));
