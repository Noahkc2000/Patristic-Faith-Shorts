import wordsJson from '../data/figtree_words.json';
import mouthJson from '../data/figtree_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlF = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlF.at(p, after);
/* Every cut, label, punch-in and sound is keyed to these word times (owner's v4 recording, tightened + 3.5 % faster, 53.1 s of speech). */
export const T: Times = {
  jesus: A('Jesus killed'), killed: A('killed'), tree1: A('a tree for'), fruit1: A('no fruit'),
  mark1: A('Mark admits'), admits: A('admits'), season: A('fig season'), but1: A('but it was'), spring: A('spring'), full1: A('full leaf'), leaf: A('leaf'),
  those: A('Those leaves'), little: A('little'), early: A('early figs'), figs1: A('figs', 9), leaves2: A('The leaves were'), promise: A('promise'),
  this: A('This tree'), all: A('all leaves'), nothing: A('nothing to eat'), eat: A('eat'),
  then: A('Then Mark'), cuts: A('cuts'), half: A('half'),
  in: A('In the middle'), middle: A('middle'), overturns: A('overturns'), tables: A('tables'),
  my: A('My house'), house1: A('house shall'), prayer1: A('prayer', 22), but2: A('but you'), made: A('made it'), den1: A('den of robbers'), robbers1: A('robbers', 25),
  a1: A('A tree full'), fruit2: A('no fruit', 27), a2: A('a Temple full'), people: A('people'), no2: A('no prayer'), prayer2: A('prayer', 30.5),
  tree2: A('The tree was', 31), warning: A('warning'),
  den2: A('Den of robbers', 31), jeremiahs: A("Jeremiah's line"), line: A('line'),
  temple5: A('to the temple of'), day: A('his day'), trust: A('Trust the'), building: A('building'), god: A('God'), fall: A('will fall'), fall2: A('fall', 39),
  jer2: A('He also'), wrote: A('wrote'), nofigs: A('No figs'), figTree: A('fig tree', 36), even: A('even the leaves'), leaves3: A('leaves are'), withered: A('withered'),
  and3: A('And that temple'), temple3: A('Temple burned'), burned: A('burned'),
  by: A('By morning'), morning: A('morning'), dead: A('dead'), roots: A('roots'),
  within: A('Within'), forty: A('40'), years: A('years'), temple4: A('Temple fell'), fell: A('fell'),
  not: A('not one'), one: A('one stone'), stone: A('stone'), left: A('left on'), another: A('another'),
};
T.last = tlF.end('on another');
T.end = Math.round((T.last + 0.45) * FPS) / FPS;   // HIDDEN ENDING: cut 0.45 s after the payoff, camera still moving
export const FIG_TOTAL = T.end;

/* lip sync — ONLY Christ, ONLY while His words are quoted (Mark 11:17). Everyone else's mouth stays closed. */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
export const christLip = (t: number) => (t >= T.my - 0.05 && t <= tlF.end('den of robbers') + 0.1 ? cueAt(t) : 'X');
