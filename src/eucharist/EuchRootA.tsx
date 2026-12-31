import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {LampCaptions} from '../engine/words/WordsKit';
import {FPS, GROUPS, tlE} from './euchTimes';
import {EuchShotsA, QUIET_A} from './EuchSynA';
import {EuchOpenComp} from './EuchOpen';
/* The test compositions of group A of the eucharist video (docs/eucharist/build_brief.md). Included once from src/Root.tsx.
     EuchOpenA                         the opening (ONE version since the lead's review), frames 0 to 119, with the voice
     EuchATest                         group A's three stretches one after the other (0 to 120, 241 to 651, 2614 to 2826), with the
                                       voice and the captions as the group's quiet windows leave them. Not part of the video. */
const A1 = GROUPS.A1, A2 = GROUPS.A2, A3 = GROUPS.A3, L1 = A1[1] - A1[0], L2 = A2[1] - A2[0], L3 = A3[1] - A3[0];
/** the frame of the whole video that frame `f` of EuchATest shows */
export const aTestFrame = (f: number) => (f < L1 ? A1[0] + f : f < L1 + L2 ? A2[0] + (f - L1) : A3[0] + (f - L1 - L2));
const EuchATest: React.FC<{open?: 'A' | 'B' | 'C'}> = ({open = 'A'}) => {
  const f = useCurrentFrame(), frame = aTestFrame(f);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <EuchShotsA frame={frame} open={open} />
      {/* the captions read the composition's own frame: each stretch is put in a Sequence that starts so that its frame IS the video's frame */}
      <Sequence key={frame - f} from={f - frame} layout="none"><LampCaptions tl={tlE} quiet={QUIET_A} maxChars={9} fitWidth={760} /></Sequence>
      <Sequence from={0} durationInFrames={L1}><Audio src={staticFile('audio/eucharist.mp3')} startFrom={A1[0]} /></Sequence>
      <Sequence from={L1} durationInFrames={L2}><Audio src={staticFile('audio/eucharist.mp3')} startFrom={A2[0]} /></Sequence>
      <Sequence from={L1 + L2}><Audio src={staticFile('audio/eucharist.mp3')} startFrom={A3[0]} /></Sequence>
    </AbsoluteFill>
  );
};
export const EuchCompsA: React.FC = () => (
  <>
    <Composition id="EuchOpenA" component={EuchOpenComp} durationInFrames={L1} fps={FPS} width={1080} height={1920} />
    <Composition id="EuchATest" component={EuchATest} durationInFrames={L1 + L2 + L3} fps={FPS} width={1080} height={1920} defaultProps={{open: 'A' as const}} />
  </>
);
