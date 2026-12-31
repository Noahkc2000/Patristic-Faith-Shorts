import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {E_FRAMES, GROUPS} from './euchTimes';
import {EuchVideo} from './EuchVideo';
import {EuchShotsB} from './EuchShotsB';
import {EuchHeroLabComp} from './EuchHeroLab';
/* The test composition of group B of the eucharist video (docs/eucharist/build_brief.md). Included once from src/Root.tsx.
     EuchBTest   group B's three stretches one after the other (frames 120 to 241, 893 to 1181, 1923 to 2014), with the voice.
                 Not part of the video. */
const PARTS = [GROUPS.B1, GROUPS.B2, GROUPS.B3], LENS = PARTS.map(([a, b]) => b - a), TOTAL = LENS.reduce((a, b) => a + b, 0);
/** the video's frame shown at frame `f` of the test */
export const bFrame = (f: number) => { let r = f; for (let i = 0; i < PARTS.length; i++) { if (r < LENS[i]) return PARTS[i][0] + r; r -= LENS[i]; } return PARTS[2][1] - 1; };
const EuchBTest: React.FC = () => {
  const f = useCurrentFrame();
  let from = 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <EuchShotsB frame={bFrame(f)} />
      {PARTS.map(([a], i) => { const el = <Sequence key={i} from={from} durationInFrames={LENS[i]}><Audio src={staticFile('audio/eucharist.mp3')} startFrom={a} /></Sequence>; from += LENS[i]; return el; })}
    </AbsoluteFill>
  );
};
export const EuchCompsB: React.FC = () => (
  <>
    <EuchHeroLabComp />
    <Composition id="EuchBTest" component={EuchBTest} durationInFrames={TOTAL} fps={30} width={1080} height={1920} />
    {/* THE VIDEO (the assembly of all four groups). EuchVideo = the voice alone; EuchVideoMix = the finished sound mix. */}
    <Composition id="EuchVideo" component={EuchVideo} durationInFrames={E_FRAMES} fps={30} width={1080} height={1920} defaultProps={{captions: true, sound: true, mix: false}} />
    <Composition id="EuchVideoMix" component={EuchVideo} durationInFrames={E_FRAMES} fps={30} width={1080} height={1920} defaultProps={{captions: true, sound: true, mix: true}} />
  </>
);
