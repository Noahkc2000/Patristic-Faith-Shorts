import wordsJson from '../data/santa_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlS = new Timeline(wordsJson as Word[], FPS);
export const wordsS = wordsJson as Word[];
const A = (p: string, after = 0) => tlS.at(p, after);
/* "Santa Claus was a real man" — Marcus (eleven_v4, stability 0.35, take d, 2026-12-16; no edits, no stretch).
   Sources: docs/santa/claims.md. Every cut, label and sound is keyed to these word times. */
export const T: Times = {
  santa1: A('Santa Claus was'), real: A('real man.'), man: A('man.'),
  bones: A('His bones'), church: A('church'), italy: A('Italy.'),
  scientists: A('Scientists'), face1: A('face from'), skull: A('skull.'),
  name: A('His name'), nicholas1: A('Nicholas.'), bishop: A('bishop,'), years: A('seventeen'), ago: A('ago.'),
  but1: A('But his'), legend: A('legend'), sleigh: A('sleigh.'), just: A('Just gold.'),
  poor: A('A poor'), father1: A('father'), three: A('three'), weddings: A('weddings.'),
  sell: A('He was about'), them: A('them.'),
  night1: A('One night,'), flew: A('flew'), window: A('window.'),
  night2: A('The next night,'), more: A('more gold.'),
  third: A('But on the'), hid: A('hid'), caught: A('caught'),
  itwas: A('It was Nicholas.'), nicholas2: A('Nicholas.', 31), begged: A('begged:'), tell: A('tell no one.'),
  jesus: A('Just like Jesus'), give: A('give in secret.'), secret: A('secret.'),
  how: A('How did'), become: A('become Santa?'),
  dutch: A('The Dutch'), sinter: A('Sinterklaas.'), america: A('In America,'), santa2: A('Santa Claus.', 42),
  gave: A('He gave'), know: A('know.'), now: A('Now the'), world: A('world'), does: A('does.'),
};
T.lastWord = tlS.end('does.');
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving → loop
export const SANTA_TOTAL = T.end;
