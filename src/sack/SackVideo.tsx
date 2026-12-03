import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import * as S from './SackScenes';
import {SACK_TOTAL, ShotProps, T, tlS} from './sackTimes';

/* "The Day Crusaders Sacked Constantinople" (sack1204). Hard cuts on words, punch-ins on key words, a smash to black after
   "furious", no crossfades. Colour script: cold dusk → fire red / near-black → grey stillness → daylight → warm gold dawn. */
export const sackDuration = Math.round(SACK_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
export const SHOTS_SACK: Shot[] = [
  {s: 0, C: S.S1, name: 'S1 hook: the red cross → an army wearing crosses'}, {s: T.crusaders, C: S.S2, name: 'S2 sworn to free Jerusalem'},
  {s: T.but, C: S.S3a, name: 'S3a coins + contract'}, {s: T.so, C: S.S3b, name: 'S3b the blind doge'}, {s: T.pay, C: S.S3c, name: 'S3c pay me in plunder'},
  {s: T.first, C: S.S4a, name: 'S4a fleet off Zara (engine)'}, {s: T.pope1, C: S.S4b, name: 'S4b the forbidden letter crumpled'},
  {s: T.then, C: S.S5, name: 'S5 Constantinople at dusk (engine)'}, {s: T.for3, C: S.S6, name: 'S6 the bronze horses'},
  {s: T.inHagia, C: S.S7, name: 'S7 Hagia Sophia: the altar smashed'}, {s: T.led, C: S.S8, name: 'S8 mules on the marble'},
  {s: T.andA, C: S.S9, name: "S9 the patriarch's throne (shadow)"}, {s: T.even1, C: S.S10, name: 'S10 Innocent III: the nib splits'},
  {s: T.smash, C: S.S11, name: 'S11 ember → dust'}, {s: T.pope2, C: S.S12a, name: 'S12a Athens OTS'}, {s: T.said, C: S.S12b, name: 'S12b deep regret'},
  {s: T.and2004, C: S.S13, name: 'S13 1204 → 2004'}, {s: T.patriarch, C: S.S14a, name: 'S14a Patriarch Bartholomew'}, {s: T.spirit, C: S.S14b, name: 'S14b stronger than hatred'},
  {s: T.even2, C: S.S15, name: 'S15 dawn over Hagia Sophia'},
];
const CAPTIONS = {maxWords: 3, maxChars: 12, emphasis: ['crosses', 'plunder', 'stronger'], keep: ['Hagia Sophia', 'John Paul', 'stronger than hatred', 'eight hundred']};
const hideCaps = (t: number) => t >= T.smash && t < T.smash + 0.2;

export const SackVideo: React.FC<{hideCaptions?: boolean}> = ({hideCaptions}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_SACK.length; i++) if (t >= SHOTS_SACK[i].s) idx = i;
  const Cur = SHOTS_SACK[idx].C;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <Cur t={t} T={T} />
        </svg>
        <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 80% 65% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.34) 100%)'}} />
        {!hideCaptions && !hideCaps(t) && <Captions tl={tlS} options={CAPTIONS} top={430} size={112} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />}
        <Audio src={staticFile('sack1204/voice.mp3')} />
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
