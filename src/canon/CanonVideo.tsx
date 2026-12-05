import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import * as S from './CanonScenes';
import {CANON_TOTAL, ShotProps, T, tlC} from './canonTimes';

/* "Who actually chose the books of the Bible?" (canon) — Nicaea's creed + 20 canons; Justin, 1 Apology 67; 2 Peter 3:16;
   Eusebius, Church History 3.25; Athanasius, Festal Letter 39 (367). Hook H6 myth vs truth · S4 myth-bust + time travel ·
   E3 quiet revelation as a hidden ending (cut 0.45 s after the last word, mid-push, loop into frame 1). */
export const canonDuration = Math.round(CANON_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
export const SHOTS_CANON: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: Constantine sorts scrolls into the BIBLE chest'},
  {s: T.didnt, C: S.S2, name: "S2 He didn't: freeze + MYTH stamp"},
  {s: T.story, C: S.S3, name: 'S3 the story: a show of hands at the council'},
  {s: T.nicaea1, C: S.S4, name: 'S4 Nicaea, AD 325 (exterior)'},
  {s: T.but, C: S.S5, name: 'S5 the real council: the creed raised'},
  {s: T.and20, C: S.S6, name: 'S6 20 canons, magnifier: 0 mentions'},
  {s: T.so, C: S.S7, name: 'S7 so who chose them? map, AD 325 → 155, Rome'},
  {s: T.christian, C: S.S8, name: 'S8 Justin writing in Rome'},
  {s: T.sunday, C: S.S9, name: 'S9 Sunday worship at dawn (wide)'},
  {s: T.theyRead, C: S.S10, name: 'S10 the reader: memoirs of the apostles = the Gospels'},
  {s: T.right, C: S.S11, name: 'S11 Gospels set beside the Prophets'},
  {s: T.peter, C: S.S12, name: 'S12 Peter writing'},
  {s: T.pauls, C: S.S13, name: "S13 Paul's letters = SCRIPTURE (2 Pet 3:16)"},
  {s: T.aFew, C: S.S14, name: 'S14 the shelf: a few wobble, most never needed a vote'},
  {s: T.then, C: S.S15, name: 'S15 map: AD 155 → 367, Alexandria'},
  {s: T.aBishop, C: S.S16, name: 'S16 Athanasius writes his Easter letter'},
  {s: T.listed, C: S.S17, name: 'S17 the 27 titles written'},
  {s: T.same, C: S.S18, name: 'S18 match cut: a Bible contents page today'},
  {s: T.heDidnt, C: S.S19, name: "S19 He didn't vote them in — he wrote down"},
  {s: T.what, C: S.S20, name: 'S20 payoff: the churches light up, scrolls gather, dive (loop)'},
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ["didn't", '27'],
  keep: ['New Testament', "Paul's letters", 'Sunday worship', '20 rules', '200 years', 'the Gospels', 'the prophets'],
  // the place/year stamps and year counters replace these words (never the same name as a caption and a card)
  hide: [['at Nicaea', '325'], ['Around the year', '155'], ['Then in', '367']] as [string, string][],
};

export const CanonVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_CANON.length; i++) if (t >= SHOTS_CANON[i].s) idx = i;
  const Cur = SHOTS_CANON[idx].C;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <Cur t={t} T={T} />
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.34) 100%)'}} />
        {!hideCaptions && <Captions tl={tlC} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />}
        <Audio src={staticFile('canon/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
