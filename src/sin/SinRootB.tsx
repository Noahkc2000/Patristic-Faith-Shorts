import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {LampCaptions} from '../engine/words/WordsKit';
import {tlS} from './sinTimes';
import {B_CUTS, B_FRAMES, B_QUIET, HandSheetB, SinShotsB} from './SinShotsB';
/* The compositions of the sin video that belong to the builder of SinShotsB.tsx (its test clips). One file per builder so
   two builders never edit the same registration file. Included once from src/Root.tsx.
   SinShotsBTest = shots 13 to 25 alone (32.97 to 62.33 s), with the voice from the cut of shot 13 and the channel's caption
   band, so the band is judged with the pictures. Not part of the video. The captions here are quiet while a card of these
   shots says the same words (the assembler does the same in the whole video: docs/sin/build_notes_B.md).
   The same composition with the prop `sheet` (1 or 2) shows a sheet of candidate hands instead: a builder's aid. */
export {B_QUIET};
/** inside the shifted sequence the frame is the whole video's own frame, so the captions follow the voice */
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SinShotsB frame={f} />
      <LampCaptions tl={tlS} quiet={B_QUIET} maxChars={9} fitWidth={760} clearAt={B_CUTS} />
    </AbsoluteFill>
  );
};
const SinShotsBTest: React.FC<{sheet?: number}> = ({sheet}) => {
  if (sheet) return <HandSheetB page={sheet - 1} />;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Sequence from={-B_FRAMES[0]}><Inner /></Sequence>
      <Audio src={staticFile('audio/sin.mp3')} startFrom={B_FRAMES[0]} />
    </AbsoluteFill>
  );
};
export const SinCompsB: React.FC = () => (
  <>
    <Composition id="SinShotsBTest" component={SinShotsBTest} durationInFrames={B_FRAMES[1] - B_FRAMES[0]} fps={FPS} width={1080} height={1920} defaultProps={{}} />
  </>
);
