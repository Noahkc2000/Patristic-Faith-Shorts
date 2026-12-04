import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import * as S from './MangerScenes';
import {MANGER_TOTAL, ShotProps, T, tlM} from './mangerTimes';

/* "If Jesus was God, who ran the universe when He was a baby?" (manger) — St. Athanasius, On the Incarnation 17.
   Hook H8 (skeptic's question) · S1 mystery box · E3 quiet revelation + compositional loop into frame 1. */
export const mangerDuration = Math.round(MANGER_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
export const SHOTS_MANGER: Shot[] = [
  {s: 0, C: S.S1a, name: 'S1a hook: the newborn in the manger under the whole sky'},
  {s: T.who, C: S.S1b, name: 'S1b who ran the universe: the sky wheels over the cave mouth'},
  {s: T.aBaby, C: S.S1c, name: 'S1c …a baby? (punch-in)'},
  {s: T.did, C: S.S2, name: 'S2 did the stars run on their own? (a star wanders off)'},
  {s: T.st, C: S.S3, name: 'S3 St. Athanasius in Alexandria + 1,700 years'},
  {s: T.son, C: S.S4, name: 'S4 never trapped: the light pours out through the rock'},
  {s: T.nothing, C: S.S5, name: 'S5 nothing could contain Him: cosmic pull-out + gold threads'},
  {s: T.so, C: S.S6, name: 'S6 his mother laid Him in a manger'},
  {s: T.still, C: S.S7a, name: 'S7a the tiny hand opens'},
  {s: T.holding, C: S.S7b, name: 'S7b every star held in place (the star returns)'},
  {s: T.hands, C: S.S8a, name: 'S8a the hands that hung the stars (tilt down)'},
  {s: T.were, C: S.S8b, name: "S8b holding his mother's finger"},
  {s: T.loop, C: S.S8c, name: 'S8c loop: back to frame 1'},
];
const CAPTIONS = {maxWords: 3, maxChars: 12, emphasis: ['universe', 'everything', 'finger'], keep: ['St. Athanasius', 'Son of God', 'every star', "mother's finger", 'a baby', 'on their own'],
  hide: [['1700', 'ago']] as [string, string][]};

export const MangerVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_MANGER.length; i++) if (t >= SHOTS_MANGER[i].s) idx = i;
  const Cur = SHOTS_MANGER[idx].C;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <Cur t={t} T={T} />
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.34) 100%)'}} />
        <S.CountUp1700 t={t} T={T} />
        {!hideCaptions && <Captions tl={tlM} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />}
        <Audio src={staticFile('manger/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
