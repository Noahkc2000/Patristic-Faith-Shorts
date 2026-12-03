import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {Captions} from '../components/Captions';
import {CharacterStyleContext} from '../characters/Person';
import * as S from './SackScenes';
import * as V3 from './SackScenes3';
import {SACK_TOTAL, ShotProps, T, tlS} from './sackTimes';

/* "The Day Crusaders Sacked Constantinople" (sack1204). Hard cuts on words, punch-ins on key words, a smash to black after
   "furious", no crossfades. Colour script: cold dusk → fire red / near-black → grey stillness → daylight → warm gold dawn. */
export const sackDuration = Math.round(SACK_TOTAL * FPS);
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
export const SHOTS_SACK: Shot[] = [
  {s: 0, C: V3.S1v3, name: 'S1 hook: shield → Constantinople in glory → fire → the army wearing crosses'}, {s: T.crusaders, C: V3.S2v3, name: 'S2 the oath before the vision of Jerusalem'},
  {s: T.but, C: S.S3a, name: 'S3a coins + contract'}, {s: T.so, C: S.S3b, name: 'S3b the blind doge'}, {s: T.pay, C: S.S3c, name: 'S3c pay me in plunder'},
  {s: T.first, C: S.S4a, name: 'S4a fleet off Zara (engine)'}, {s: T.pope1, C: S.S4b, name: 'S4b the forbidden letter crumpled'},
  {s: T.then, C: V3.S5v3, name: 'S5 Constantinople burning (engine)'}, {s: T.for3, C: V3.S6v3, name: 'S6 stripped bare (before → after)'},
  {s: T.inHagia, C: V3.S7v3, name: 'S7 Hagia Sophia: the altar smashed'}, {s: T.led, C: V3.S8v3, name: 'S8 mules led into the sanctuary'},
  {s: T.andA, C: V3.S9v3, name: "S9 the patriarch's throne amid the wreckage"}, {s: T.even1, C: V3.S10v3, name: 'S10 Innocent III, furious'},
  {s: T.smash, C: V3.S11v3, name: 'S11 ember → 1204…2001 over the ruins'}, {s: T.pope2, C: V3.S12aV3, name: 'S12a Athens'}, {s: T.said, C: V3.S12bV3, name: 'S12b deep regret'},
  {s: T.and2004, C: S.S13, name: 'S13 1204 → 2004'}, {s: T.patriarch, C: V3.S14aV3, name: 'S14a Patriarch Bartholomew'}, {s: T.spirit, C: V3.S14bV3, name: 'S14b stronger than hatred'},
  {s: T.even2, C: V3.S15v3, name: 'S15 dawn over Hagia Sophia'},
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
