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
T.divides = 31.5;   // v3: STT had 30.92 for "God" (inside the silence); the measured start in the v2 voice is ≈ 31.5
T.lastWord = tlH.end('you.', 46);
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff → whip into frame 0
export const HELL_TOTAL = T.end;

/* lip sync: only Jesus' mouth, only on His own quoted words (Matthew 25:46); everything else is the off-screen narrator */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => { for (const c of CUES) if (t >= c.start && t < c.end) return c.value; return 'X'; };
const span = (a: number, b: number) => (t: number) => (t >= a - 0.04 && t <= b + 0.04 ? cueAt(t) : 'X');
export const jesusLip = span(T.eternal1, tlH.end('life.'));

/* ============ v3 (2026-12-15, clarity + pacing pass) ============
   The narration got ONE new line after "Same Greek word." — Whatever "eternal" means for the life... it means for the punishment.
   (it answers "does it burn forever?" in plain words) — and the three quick questions were slowed ×1.10–1.12 with a short breath
   after them. The shots were built on the v2 clock, so they keep it: `sceneClock(newTime)` gives the v2 time to draw (no freezes,
   the extra breaths are absorbed by slowing the shot a hair), and the new line gets its own shot (S7b) in `INSERT`.
   Captions, sounds and music use the new word times (`tlH3`, `T3`). */
import words3Json from '../data/hell_words_v3.json';
export const tlH3 = new Timeline(words3Json as Word[], FPS);
export const words3 = words3Json as Word[];
/* v3.1 (owner: the slowed parts "sound like in a garage" — no stretching at all now): the v2 voice is untouched; the new line
   (+ a 0.10 s / 0.14 s breath of the recording's own room tone) is spliced into the pause after "Same Greek word." */
const SPLICE = 15.97, SHIFT = 20.26 - 15.97;
/** an old (v2) audio time → the same moment in the v3 voice */
export const toNew = (o: number) => (o < SPLICE ? o : o + SHIFT);
/** the new line's own shot: from the end of "Same Greek word." to the start of "Where does that fire come from?" */
export const INSERT: [number, number] = [16.07, 20.26];
/* picture clock anchors [new, old]: identical to v2 except the insert (S8's first second runs a hair slower to re-sync) */
const ANCH: [number, number][] = [[0, 0], [SPLICE, SPLICE], [INSERT[0], 16.0], [INSERT[1], 16.08], [INSERT[1] + 1.0, SPLICE + 1.0], [200, 200 - SHIFT]];
/** new (v3) time → the v2 time the shots are drawn at */
export const sceneClock = (n: number) => {
  for (let i = 1; i < ANCH.length; i++) {
    const [n0, o0] = ANCH[i - 1], [n1, o1] = ANCH[i];
    if (n <= n1) return o0 + ((n - n0) / (n1 - n0)) * (o1 - o0);
  }
  return n;
};
/** v2 picture time → v3 time (inverse of sceneClock outside INSERT) */
export const toNewVisual = (o: number) => {
  for (let i = 1; i < ANCH.length; i++) {
    const [n0, o0] = ANCH[i - 1], [n1, o1] = ANCH[i];
    if (n0 === INSERT[0]) continue;   // the INSERT span is not a picture span
    if (o <= o1) return n0 + ((o - o0) / (o1 - o0)) * (n1 - n0);
  }
  return o;
};
const A3 = (p: string, after = 0) => tlH3.at(p, after);
export const T3: Times = Object.fromEntries(Object.entries(T).map(([k, v]) => [k, toNew(v)]));
Object.assign(T3, {
  god2: A3('God divides'), whatever: A3('Whatever'), eternalN: A3('eternal means'), lifeN: A3('life', 17.5), itN: A3('it means'),
  punishN: A3('punishment', 16), punishEnd: tlH3.end('punishment', 16), whereN: A3('Where'),
});
T3.divides = T3.god2;   // v2 had a wrong STT time for "God"; the v3 time is measured
T3.lastWord = tlH3.end('you.', 51);
T3.end = Math.round((T3.lastWord + 0.4) * FPS) / FPS;
export const HELL_TOTAL3 = T3.end;
