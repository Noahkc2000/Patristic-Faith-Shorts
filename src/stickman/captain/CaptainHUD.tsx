import React from 'react';
import {AbsoluteFill} from 'remotion';
import words from '../../data/stick_captain_words.json';
import {finder, type Word} from '../timeline';
import {Altimeter, HoldWatch} from './HUD';
import {Stamps, Receipts, Labels, type Decision, type Receipt, type LabelDef} from '../bats/BatsHUD';

const {w, we} = finder(words as Word[]);
export const T = {
  earlier: w('a', 5), takeoff: w('off', 19), climb17: w('17000', 20), bang: w('blows'), grabs: w('grabs'),
  land: w('land'), close: w('close'), alone: w('alone'), hold: w('hold', 38), eye: w('eye'),
};

/** the altitude track (ft) — the Clock */
export function altitude(t: number) {
  if (t < T.earlier) return 17300;
  if (t < T.takeoff) return 0;
  const cut = w('climbing'); // b11 shows the lift-off: only a few hundred feet; b12 time-lapses the climb
  if (t < cut) return 450 * Math.max(0, (t - T.takeoff - 0.4) / (cut - T.takeoff - 0.4));
  if (t < T.climb17) return 450 + (17300 - 450) * Math.pow((t - cut) / (T.climb17 - cut), 0.8);
  if (t < T.bang + 1.2) return 17300;
  if (t < T.land) return 17300 * (1 - Math.pow((t - T.bang - 1.2) / (T.land - T.bang - 1.2), 1.15));
  return 0;
}

export const DECISIONS: Decision[] = [
  {t: T.close, n: 1, line: 'MATCH THE BOLTS BY EYE', grade: {t: we('enough') - 0.1, good: false}},
  {t: T.grabs + 0.05, n: 2, line: 'GRAB HIS BELT'},
  {t: T.hold, n: 3, line: 'HOLD ON ANYWAY'},
  {t: T.alone, n: 4, line: 'FLY ON ALONE'},
];
export const RECEIPTS: Receipt[] = [
  {t: w('millimetre') - 0.1, dur: 1.8, top: 'AAIB 1/92', main: '84 OF 90 BOLTS', sub: '0.66 MM TOO THIN'},
  {t: w('20') - 0.05, dur: 1.8, top: 'AAIB 1/92', main: 'HELD ON FOR', sub: 'ABOUT 20 MINUTES'},
  {t: w('months') - 0.1, dur: 1.5, top: 'NEWS REPORTS', main: 'BACK FLYING', sub: 'IN UNDER 5 MONTHS'},
];
export const LABELS: LabelDef[] = [
  {t0: T.earlier, t1: w('he', 8), text: 'THE DAY BEFORE', x: 540, y: 600, kind: 'place', sub: 'BIRMINGHAM · 1990'},
  {t0: w('flight', 17), t1: w('climbing'), text: 'FLIGHT 5390', x: 540, y: 600, kind: 'place', sub: 'BIRMINGHAM → MÁLAGA'},
  {t0: w('nigel'), t1: w('grabs'), text: 'NIGEL OGDEN', x: 540, y: 600, kind: 'name', sub: 'FLIGHT ATTENDANT'},
  {t0: w('two', 33), t1: w('by', 35) , text: 'JOHN HEWARD · SIMON ROGERS', x: 540, y: 600, kind: 'name', sub: 'CABIN CREW'},
  {t0: w('alastair'), t1: w('to', 41.5), text: 'ALASTAIR ATCHISON', x: 540, y: 600, kind: 'name', sub: 'CO-PILOT'},
];

export const CaptainHUD: React.FC<{t: number}> = ({t}) => {
  const ft = altitude(t);
  const flash = t >= T.bang && t < T.bang + 1.4 ? 1 : 0;
  const drop = t >= we('out', 23) && t < w('out', 24.3); // silence drop: everything greys
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Altimeter t={t} ft={ft} flash={flash} ground={ft < 1 && t > 1} grey={drop ? 1 : 0} />
        <HoldWatch t={t} t0={T.grabs} t1={T.land} minutes={20} show={t < T.land + 1.5 && !(t >= w('about', 43) - 0.05 && t < T.land - 0.25) ? 1 : 0} />
        <Stamps t={t} list={DECISIONS} y={1462} />
        <Labels t={t} list={LABELS} />
        <Receipts t={t} list={RECEIPTS} />
      </svg>
    </AbsoluteFill>
  );
};
