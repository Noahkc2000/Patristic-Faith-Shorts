/* "Why Isn't Faith Alone Enough?", version 2 (faith2), 118.50 s = 3555 frames. THE ASSEMBLY.
   Kept shots are drawn by the first cut's own code (src/faith) at the first cut's own second (faith2Times.oldT), inside <FaithV2.Provider>:
   there a kept shot leaves out the labels of the first cut. New shots: Faith2New.tsx (the reader's table, the ribbon of years, the two cards),
   Faith2Door.tsx (the opening, the fed man, the warm table, the two tables). The words over the pictures: LABELS below (Faith2Words.tsx).
   Captions and the voice are laid here. The last frame runs into frame 0: no hold, no fade. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {LampCaptions} from '../engine/words/WordsKit';
import {FaithV2, FaithV2Preacher, type V2Preacher} from '../faith/FaithV2';
import {makePhonemeMouth, type PhoneTrack} from '../engine/face/PhonemeMouth';
import phones2 from '../data/faith2_phones.json';
import {OpenHeadline, ShotThree, ShotTwo} from '../faith/FaithOpen';
import {FaithShotsA} from '../faith/FaithShotsA';
import {FaithShotsB, Shot12b} from '../faith/FaithShotsB';
import {FaithShotsC} from '../faith/FaithShotsC';
import {FaithShotsD, Shot24} from '../faith/FaithShotsD';
import {F2_SEC, FPS, ORDER, S, at, endOf, endOfShot, inShot, oldT, shotAt, tl2, GREEK_AT, type ShotId} from './faith2Times';
import {LABELS} from './Faith2Labels';
import {NEW_SHOTS} from './Faith2New';

/** which group of the first cut draws a kept shot */
const GROUP: Partial<Record<ShotId, 'A' | 'B' | 'C' | 'D' | 'two' | 'three'>> = {
  B01b: 'two', B02: 'three', B03: 'three', B04a: 'A', B04p: 'A', B04b: 'A', B06a: 'B', B06b: 'B', B07: 'B', B08a: 'B', B08c: 'A', B11: 'A', B12: 'D', B13: 'D', B15: 'A',
  B16a: 'C', B16b: 'C', B17: 'C', B18: 'C', B19: 'C', B20b: 'D', B20c: 'D', B22b: 'B', B23: 'B', B24a: 'D', B24c: 'C', B27b: 'C', B28b: 'two',
};
const Kept: React.FC<{id: ShotId; t: number}> = ({id, t}) => {
  const g = GROUP[id], o = oldT(id, t);
  switch (g) {
    case 'two': return <AbsoluteFill><ShotTwo t={o} /><OpenHeadline /></AbsoluteFill>;
    case 'three': return <ShotThree t={o} />;
    case 'A': return <FaithShotsA t={o} />;
    case 'B': return <FaithShotsB t={o} />;
    case 'C': return <FaithShotsC t={o} />;
    case 'D': return <FaithShotsD t={o} />;
    default: return null;
  }
};

/** a slow breath closer on the shots that would stand dead still, and one step nearer on "his very next line": [scale at the start, at the end, the point that stays] */
const DRIFT: Partial<Record<ShotId, number[]>> = {B02: [1, 1.04, 200, 270, at('not', 7), 0.05], B03: [1.09, 1.12, 200, 270], B08b: [1, 1.04, 540, 900], B08d: [1, 1.012, 540, 700], B12: [1, 1.02, 540, 1010, at('Nobody', 53), 0.06], B13: [1.13, 1.15, 540, 1010, at('good', 57.5), 0.05], B14: [1, 1.04, 540, 700], B20a: [1, 1.03, 540, 900], B21: [1, 1.025, 540, 440], B27b: [1, 1.05, 540, 900]};
/** the picture of version 2 at second `t`, without captions */
/** THE PREACHER'S OWN WORDS, from this recording (the first cut's mouth was made from the first recording and ran on, slowed, into the next shot).
    B20c: his lips follow "Faith alone isn't sufficient to salvation" sound by sound. B21: the narrator explains, so his lips are closed; on "not enough" he shakes his head once, slowly */
const SAYS_JOHN = makePhonemeMouth(phones2 as unknown as PhoneTrack, {from: at('Faith alone', 82.4) - 0.02, to: endOf('salvation', 84.4) + 0.04, holy: true});
const NOT_ENOUGH = at('not enough', 86);
const preacherAt = (id: ShotId, t: number): V2Preacher | undefined => {
  if (id === 'B20c') return {says: {...SAYS_JOHN, at: () => SAYS_JOHN.at(t)}};
  if (id === 'B21') { const u = Math.min(1, Math.max(0, (t - (NOT_ENOUGH - 0.1)) / 1.35)); return {says: null, turn: 0.02 + 0.1 * Math.sin(2 * Math.PI * u) * Math.sin(Math.PI * u)}; }
  return undefined;
};
export const Faith2Picture: React.FC<{t: number; open?: 1 | 2 | 3}> = ({t, open = 2}) => {
  const id = shotAt(Math.min(t, F2_SEC - 1e-3)), New = NEW_SHOTS[id], dr = DRIFT[id], pic = New ? <New t={t} open={open} /> : <Kept id={id} t={t} />;
  const du = dr ? Math.min(1, Math.max(0, (t - S[id]) / Math.max(0.1, endOfShot(id) - S[id]))) : 0;
  return (
    <FaithV2.Provider value={true}><FaithV2Preacher.Provider value={preacherAt(id, t)}>
      <AbsoluteFill style={{background: '#000'}}>
        {dr ? <AbsoluteFill style={{transform: `scale(${(dr[0] + (dr[1] - dr[0]) * du + (dr.length > 5 ? dr[5] * (1 - Math.pow(1 - Math.min(1, Math.max(0, (t - dr[4]) / 0.13)), 3)) : 0)).toFixed(5)})`, transformOrigin: `${dr[2]}px ${dr[3]}px`}}>{pic}</AbsoluteFill> : pic}
        {LABELS(id, t)}
      </AbsoluteFill>
    </FaithV2Preacher.Provider></FaithV2.Provider>
  );
};

/** every cut: a caption whose words are said never hangs over the next shot */
const CLEAR = ORDER.map((id) => S[id]).filter((v) => v > 0);
/** seconds with no caption: a page or a card already shows the words being said */
export const QUIET: [number, number][] = [
  /* the page: the thumb still hides "not" */ [S.B01b, at('not', 3) - 0.04],
  /* the sentence lights up on the page word by word */ [at('Justified', 5) - 0.07, S.B03],
  /* the two notes say it */ [S.B03, S.B04a],
  /* his name stands under the portrait */ [S.B05a, S.B05b],
  /* the page's own label */ [at('the Bible', 24.3) - 0.05, S.B06a],
  /* the card brings his three words */ [at('Justified', 33) - 0.1, S.B08a],
  /* he writes ALONE while the voice says it */ [at('alone', 37.4) - 0.06, S.B08b],
  /* PAUL WROTE IN GREEK stands over the photograph */ [S.B08b, S.B08c],
  /* the card with his own words */ [at('not', 43.4) - 0.06, at('but', 44.6) - 0.05],
  /* the card with the preacher's words */ [S.B20c, S.B21],
  /* the plain words stand beside him */ [S.B21, S.B22a],
  /* Jesus' words stand on a card */ [S.B24c, S.B24e],
  /* AND LUTHER? stands over him */ [S.B22a, S.B22b],
  /* the line stands over his desk */ [at('never', 90) - 0.1, S.B23],
  /* Luther's sentence on the card */ [at('It', 93) - 0.08, S.B24a],
  /* the question stands at the top again; the end runs into frame 0 */ [at('front', 117.7) + 0.35, F2_SEC + 1],
];
/** words that say the opposite when they stand alone on a page: each stays with its "isn't" */
export const KEEP = ['in front', 'just believe', "isn't enough", "isn't alive", "doesn't breathe", "don't earn", 'never meant', 'not enough', "isn't in", 'does nothing', 'no'];
/** WHERE THE CAPTION STANDS: [from, to, right, down, size] px off its usual place.
 *  2026-12-29, from the six proofs on draft 15: the two-line caption of B04p stands 16 px higher (its box ended at y 1503, the limit is 1490),
 *  and the one long word of B05b ("TRANSLATING", from 23.82 s) is 4.5 % larger, so its capitals reach the caption floor of 60 px. */
const LOW = 88;
export const PLACE: [number, number, number, number, number?][] = [
  [0, S.B01b, 60, LOW], [S.B01b, S.B02, 80, 0], [S.B04p, S.B04b, 0, 72], [S.B04b, S.B05a, 0, LOW], [23.82, S.B06a, 0, 0, 1.045], [S.B06a, S.B07, 0, LOW], [S.B07, S.B08a, 20, 0], [S.B08c, S.B08d, 0, LOW], [S.B20c, S.B22a, 0, LOW], [S.B22b, S.B24a, 0, LOW], [S.B24a, S.B24c, 0, LOW], [S.B24e, S.B27a, 0, LOW],
];

export const Faith2Video: React.FC<{captions?: boolean; sound?: boolean; open?: 1 | 2 | 3}> = ({captions = true, sound = true, open = 2}) => {
  const t = useCurrentFrame() / FPS, e = 1e-4, [, , dx, dy, sz = 1] = PLACE.find(([a, b]) => t >= a - e && t < b - e) ?? [0, 0, 0, 0];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Faith2Picture t={t} open={open} />
      {captions && <div style={{position: 'absolute', inset: 0, transformOrigin: '490px 1240px', transform: `translate(${dx}px, ${dy}px) scale(${sz})`}}><LampCaptions tl={tl2} keep={KEEP} quiet={QUIET} maxChars={9} fitWidth={760} clearAt={CLEAR} questionMarks /></div>}
      {sound && <Audio src={staticFile('audio/faith2.mp3')} />}
    </AbsoluteFill>
  );
};
export {Shot12b, Shot24, GREEK_AT, inShot, endOfShot};
