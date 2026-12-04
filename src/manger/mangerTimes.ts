import wordsJson from '../data/manger_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlM = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlM.at(p, after);
export const T: Times = {
  god: A('God'), who: A('who ran'), universe: A('universe'), aBaby: A('a baby'), baby: A('baby'),
  did: A('Did the stars'), stars1: A('stars just'), just: A('just'), run: A('run on'), own: A('own'),
  st: A('St Athanasius'), answered: A('answered'), n1700: A('1700'), years: A('years ago'),
  son: A('The Son of'), never: A('never'), trapped: A('trapped'), little: A('little'), body: A('body'),
  nothing: A('Nothing could'), contain: A('contain him'), he2: A('He contained'), contained: A('contained everything'), everything: A('everything'),
  so: A('So at'), mother: A('his mother'), laid: A('laid'), manger: A('manger'),
  still: A('he was still'), holding: A('holding every'), every: A('every star'), star: A('star in'), place: A('place'),
  hands: A('The hands'), hung: A('hung'), stars3: A('stars were'), were: A('were holding'), holding2: A('holding his'), mothers: A("mother's"), finger: A('finger'),
};
T.last = tlM.end("his mother's finger");
T.loop = T.finger + 1.1;         // cut to the frame-1 composition (loop)
T.end = 30.0;                    // 900 frames: held ending with ambience
export const MANGER_TOTAL = T.end;
