/* The Clock for this video = Hans's TAP COUNTER (a brass hand tally counter, top-left). Every tap of his hoof clicks it;
   it resets with each new question, and in Pfungst's test it runs away (nobody knows where to stop).
   All tap times live here, so the hoof, the counter, the dust and the sound effects always agree. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import words from '../../data/stick_horse_words.json';
import {finder, type Word} from '../timeline';
import {INK} from '../Stick';
import {Stamps, Receipts, Labels, type Decision, type Receipt, type LabelDef} from '../bats/BatsHUD';

export const W = words as Word[];
const {w, we} = finder(W);
export {w, we};
const even = (a: number, b: number, n: number) => Array.from({length: n}, (_, i) => a + ((b - a) * i) / Math.max(1, n - 1));

export type TapSeg = {id: string; taps: number[]; reset: number; target?: string; runaway?: boolean};
/** each question: the taps (hoof contacts) and the moment the counter resets to 0 for it */
export const SEG: Record<string, TapSeg> = {
  hook: {id: 'hook', reset: -1, taps: [0.06, 0.42, 0.78, 1.14, 1.5]}, // "3 + 2" → 5
  date: {id: 'date', reset: w('berlin'), taps: even(w('friday') + 0.32, we('times') - 0.25, 11)}, // → 11
  frac: {id: 'frac', reset: w('he', 13.5), taps: even(w('fractions') - 0.22, w('he', 15) - 0.16, 9)}, // 2/5 + 1/2 → 9 (then 10)
  time: {id: 'time', reset: w('he', 15) - 0.02, taps: even(w('tells'), w('tells') + 0.62, 3)}, // 3 o'clock → 3
  stranger: {id: 'stranger', reset: w('strangers'), taps: even(w('hans', 24) + 0.05, w('right', 25) - 0.06, 7)}, // "5 + 2" → 7
  test: {id: 'test', reset: w('two', 31.5), taps: even(w('taps', 35.5), 39.0, 15), runaway: true}, // nobody knows the total
  cue: {id: 'cue', reset: w('as', 44), taps: even(w('as', 44) + 0.25, w('lifts'), 6)}, // "4 + 2" → stops on 6
  self: {id: 'self', reset: w('even', 51.8), taps: even(w('even', 51.8) + 0.05, w('and', 53) - 0.17, 5)}, // Pfungst asks "3 + 2"
};
export const ALL_TAPS = Object.values(SEG).flatMap((s) => s.taps);

export const T = {
  maths: w('maths'), berlin: w('berlin'), teacher: w('teacher'), hans1: w('hans'), friday: w('friday'), correct: w('correct'),
  fractions: w('fractions'), time: w('time'), papers: w('papers'), sends: w('sends'), circus: w('circus'), strangers: w('strangers'),
  right1: w('right', 25), verdict: w('verdict'), noTrick: w('no', 27), reasonable: w('reasonable'), pfungst: w('pfungst'),
  changes: w('changes'), whisper: w('whisper'), total: w('total'), t31: w('31'), three: w('three', 40), count: w('count', 41.5),
  watching: w('watching'), lean: w('lean'), lifts: w('lifts'), stops: w('stops'), nobody: w('nobody'), even2: w('even', 51.8),
  secret: w('secret'), experts3: w('experts', 54.5), faces: w('faces'), end: W[W.length - 1].end,
};

/** current counter value + which segment is live */
export function counter(t: number): {n: number; seg: TapSeg; lastTap: number} {
  const segs = Object.values(SEG).filter((s) => s.reset <= t).sort((a, b) => b.reset - a.reset);
  const seg = segs[0] ?? SEG.hook;
  const done = seg.taps.filter((c) => c <= t);
  return {n: done.length, seg, lastTap: done.length ? done[done.length - 1] : -9};
}

export const TapCounter: React.FC<{t: number; grey?: number}> = ({t, grey = 0}) => {
  const {n, seg, lastTap} = counter(t);
  const click = t - lastTap < 0.1 ? 1 - (t - lastTap) / 0.1 : 0;
  const run = seg.runaway && t > seg.taps[0] && t < w('31') - 0.03;
  const red = run ? 0.5 + 0.5 * Math.sin(t * 18) : 0;
  return (
    <g transform={`translate(60 150)`} style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
      <rect x={6} y={8} width={330} height={150} rx={26} fill="#0A0610" opacity={0.32} />
      {/* brass tally counter body */}
      <rect x={0} y={0} width={330} height={150} rx={26} fill="#C9A23A" stroke={INK} strokeWidth={6} />
      <rect x={12} y={12} width={306} height={30} rx={14} fill="#E3C25E" opacity={0.6} />
      {/* the plunger it clicks with */}
      <rect x={128} y={-26 + click * 12} width={74} height={30} rx={8} fill="#B08A2A" stroke={INK} strokeWidth={5} />
      <text x={22} y={48} fontFamily="Montserrat" fontWeight={800} fontSize={22} letterSpacing={3} fill="#3A2A10">TAPS</text>
      {/* number wheels */}
      <rect x={110} y={58} width={198} height={78} rx={10} fill="#16131A" stroke={INK} strokeWidth={4} />
      {String(n).padStart(2, '0').split('').map((d, i) => (
        <g key={i}>
          <rect x={120 + i * 94} y={64} width={84} height={66} rx={6} fill={red > 0.5 && i === 1 ? '#5A1410' : '#FBF6E6'} />
          <text x={162 + i * 94} y={120 - click * 8 * (i === 1 ? 1 : 0)} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={62} fill={red > 0.5 && i === 1 ? '#FFD0C8' : '#16131A'}>{d}</text>
        </g>
      ))}
      <circle cx={56} cy={100} r={26} fill="#E3C25E" stroke={INK} strokeWidth={5} />
      <circle cx={56} cy={100} r={9} fill="#7A5A1A" />
      {run && <text x={165} y={196} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} letterSpacing={2} fill="#FFFFFF" stroke={INK} strokeWidth={7} paintOrder="stroke">STOP WHERE?</text>}
    </g>
  );
};

export const DECISIONS: Decision[] = [
  {t: T.sends, n: 1, line: 'SEND IN 13 EXPERTS', grade: {t: T.reasonable, good: true}},
  {t: T.changes, n: 2, line: 'NOBODY KNOWS THE ANSWER', grade: {t: T.three, good: true}},
  {t: T.even2, n: 3, line: 'PFUNGST ASKS HIMSELF'},
];
export const RECEIPTS: Receipt[] = [
  {t: T.papers - 0.1, dur: 1.75, top: 'NEW YORK TIMES', main: 'SEPT. 4, 1904', sub: "\"BERLIN'S WONDERFUL HORSE\""},
  {t: T.noTrick - 0.15, dur: 1.5, top: 'COMMISSION, 12 SEPT 1904', main: '13 EXPERTS', sub: 'NO TRICKS FOUND'},
  {t: T.t31 - 0.05, dur: 1.35, top: 'PFUNGST, 1907', main: '31 TRIES · 3 RIGHT', sub: 'WHEN NOBODY KNEW'},
];
export const LABELS: LabelDef[] = [
  {t0: T.berlin, t1: w('a', 5.5), text: 'BERLIN · 1904', x: 540, y: 640, kind: 'place', sub: 'A BACK YARD'},
  {t0: T.teacher, t1: w('if', 8), text: 'WILHELM VON OSTEN', x: 540, y: 640, kind: 'name', sub: 'RETIRED MATHS TEACHER'},
  {t0: T.sends + 0.2, t1: w('even', 20.5), text: 'THE HANS COMMISSION', x: 540, y: 640, kind: 'name', sub: '13 EXPERTS'},
  {t0: T.circus, t1: w('strangers') , text: 'CIRCUS MANAGER', x: 760, y: 560, kind: 'tag', rot: 4},
  {t0: T.pfungst, t1: w('changes'), text: 'OSKAR PFUNGST', x: 540, y: 640, kind: 'name', sub: 'PSYCHOLOGY STUDENT'},
];

export const HorseHUD: React.FC<{t: number}> = ({t}) => {
  const grey = t >= we('right', 40.5) && t < T.watching ? 1 : 0; // the silence drop + the hinge line
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <TapCounter t={t} grey={grey} />
        <Stamps t={t} list={DECISIONS} y={1500} grey={grey} />
        <Labels t={t} list={LABELS} />
        <Receipts t={t} list={RECEIPTS} />
      </svg>
    </AbsoluteFill>
  );
};
