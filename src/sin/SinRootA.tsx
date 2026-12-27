import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {A_FRAMES, SinShotsA} from './SinShotsA';
/* The compositions of the sin video that belong to the builder of SinShotsA.tsx (its test clips). One file per builder so
   two builders never edit the same registration file. Included once from src/Root.tsx.
   SinShotsATest = shots 4 to 12 alone (9.77 to 32.97 s), with the voice from the cut of shot 4. Not part of the video. */
const SinShotsATest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <SinShotsA frame={A_FRAMES[0] + f} />
      <Audio src={staticFile('audio/sin.mp3')} startFrom={A_FRAMES[0]} />
    </AbsoluteFill>
  );
};
export const SinCompsA: React.FC = () => (
  <>
    <Composition id="SinShotsATest" component={SinShotsATest} durationInFrames={A_FRAMES[1] - A_FRAMES[0]} fps={FPS} width={1080} height={1920} />
  </>
);
