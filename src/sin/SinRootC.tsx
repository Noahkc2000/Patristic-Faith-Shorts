import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {LampCaptions} from '../engine/words/WordsKit';
import {CUT, at, tlS} from './sinTimes';
import {C_FRAMES, SinShotsC} from './SinShotsC';
/* The composition of the sin video that belongs to builder C (shots 29 to 33, 70.53 to 84.47 s): its test clip.
   One file per builder so two builders never edit the same registration file. Included once from src/Root.tsx.
   SinShotsCTest = shots 29 to 33 alone, with the voice from the cut of shot 29 and the channel's captions (to judge the
   caption band). C_QUIET = the captions are quiet from the cut of shot 31 until "Not", while the word SIN on the ground
   says the same word the voice says (the assembler can use the same window). Not part of the video. */
export const C_QUIET: [number, number][] = [[CUT[31], at('Not', 75.6) - 0.05]];
/** inside the shifted sequence the frame is the whole video's own frame, so the captions follow the voice */
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SinShotsC frame={f} />
      <LampCaptions tl={tlS} quiet={C_QUIET} maxChars={9} fitWidth={760} clearAt={[CUT[29], CUT[30], CUT[31], CUT[32], CUT[33], CUT[34]]} />
    </AbsoluteFill>
  );
};
const SinShotsCTest: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#000'}}>
    <Sequence from={-C_FRAMES[0]}><Inner /></Sequence>
    <Audio src={staticFile('audio/sin.mp3')} startFrom={C_FRAMES[0]} />
  </AbsoluteFill>
);
export const SinCompsC: React.FC = () => (
  <>
    <Composition id="SinShotsCTest" component={SinShotsCTest} durationInFrames={C_FRAMES[1] - C_FRAMES[0]} fps={FPS} width={1080} height={1920} />
  </>
);
