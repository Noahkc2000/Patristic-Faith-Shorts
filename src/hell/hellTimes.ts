import wordsJson from '../data/hell_words.json';
import mouthJson from '../data/hell_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

/* "Is hell everlasting fire?" — Marcus (ElevenLabs v4, 2026-12-15), tightened 55.4 → 47.6 s (one pause kept before the last line).
   Matthew 25:30, 34, 41, 46 · Daniel 7:9–11 · Hebrews 12:29 · Basil, Homily on Psalm 28(29):7.
   Every cut, label, punch-in and sound is keyed to these word times. */
export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlH = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlH.at(p, after);
export const T: Times = {
  jesus1: A('Jesus called'), hell: A('hell fire'), fire1: A('fire and'), dark1: A('darkness.'),
  matthew: A('Matthew'), eleven: A('11'), apart: A('apart.'),
  but1: A('But fire'), fire2: A('fire gives'), light1: A('light.'),
  so: A('So,'), flames: A('flames'), black: A('black'), night: A('night?'),
  and1: A('And does'), burn1: A('burn forever'), forever: A('forever?'),
  jesus2: A('Jesus says'), eternal1: A('Eternal punishment'), punish: A('punishment'), eternal2: A('eternal life'), life: A('life.'),
  same: A('Same Greek'), greek: A('Greek'), word: A('word.'),
  where: A('Where'), fireW: A('fire come'), from1: A('from?'),
  daniel: A('Daniel'), river: A('river'), fireR: A('fire flowing'), flowing: A('flowing'), god1: A('God.'),
  hebrews: A('Hebrews'), our: A('Our God'), consuming: A('consuming'), fireH: A('fire', 23),
  but2: A('But in'), s300: A('300s'), bishop: A('bishop'), basil: A('Basil'), two: A('two powers'), powers: A('powers'),
  shines: A('shines'), burns: A('burns.'),
  divides: A('God divides'), saidB: A('he said'), lightS: A('light for'), saved: A('saved,'),
  burning: A('burning'), noLight: A('no light'), lost: A('lost.'),
  fire3: A('Fire and darkness', 37), dark3: A('darkness.', 38),
  who: A('Who'), prepared1: A('prepared for?'),
  devil: A('devil'), angels: A('angels.'),
  kingdom: A("God's kingdom"), prepared2: A('Prepared for you'), you1: A('you.'),
  that: A("That fire wasn't"), fireL: A("fire wasn't"), made: A('made'), youL: A('you.', 46),
};
T.lastWord = tlH.end('you.', 46);
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff → whip into frame 0
export const HELL_TOTAL = T.end;

/* lip sync: only Jesus' mouth, only on His own quoted words (Matthew 25:46); everything else is the off-screen narrator */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => { for (const c of CUES) if (t >= c.start && t < c.end) return c.value; return 'X'; };
const span = (a: number, b: number) => (t: number) => (t >= a - 0.04 && t <= b + 0.04 ? cueAt(t) : 'X');
export const jesusLip = span(T.eternal1, tlH.end('life.'));
