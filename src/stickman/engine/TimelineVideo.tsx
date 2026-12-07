/* STICKMAN VIDEOS — plays a beat Timeline: one <Sequence> per beat (hard cuts only), captions + voice on top.
   Each beat's scene gets {t, lt, beat, w, we}. Register a video in Root.tsx with
     <Composition id="XVideo" component={XVideo} durationInFrames={timelineFrames(TIMELINE)} … />
   where XVideo = () => <TimelineVideo tl={TIMELINE} keys={[…]} />. */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {resolveTimeline, finder, FPS, type Timeline, type ResolvedBeat} from '../timeline';
import {StickCaptions} from '../StickCaptions';

const BeatHost: React.FC<{beat: ResolvedBeat; tl: Timeline}> = ({beat, tl}) => {
  const f = useCurrentFrame(); // local to the Sequence
  const {w, we} = finder(tl.words);
  const Scene = beat.scene;
  return <Scene t={(beat.from + f) / FPS} lt={f / FPS} beat={beat} w={w} we={we} />;
};

export const TimelineVideo: React.FC<{tl: Timeline; keys?: string[]; captionGroup?: 1 | 2 | 3; hideCaptions?: number[][]; overlay?: (t: number) => React.ReactNode}> = ({tl, keys = [], captionGroup = 1, hideCaptions = [], overlay}) => {
  const beats = resolveTimeline(tl);
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {beats.map((b) => (
        <Sequence key={b.id} from={b.from} durationInFrames={b.dur} name={`${b.id} · ${b.action}`}>
          <BeatHost beat={b} tl={tl} />
        </Sequence>
      ))}
      {overlay?.(f / FPS)}
      <StickCaptions words={tl.words} keys={keys} group={captionGroup} hideFrom={hideCaptions} />
      {tl.audio && <Audio src={staticFile(tl.audio)} />}
    </AbsoluteFill>
  );
};
