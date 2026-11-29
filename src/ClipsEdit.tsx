import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from './data/clipsedit_words.json';
import {Timeline, Word} from './lib/timing';
import {FPS} from './theme';
import {PhraseCaptions} from './components/PhraseCaptions';

/*
  The owner's three ChatGPT clips (clip1 Red Sea, clip2 Paul + font, clip3 bishops at the font)
  laid over the ElevenLabs voiceover, cut so each clip appears at the words it fits, with
  hand-lettered captions timed to the voice. The clips' own sound is muted — voice only.
  The narration (51.5 s) is longer than the clips (30 s), so clips are slowed a little and clip 3
  is reused with different zoom framings.
*/

const tl = new Timeline(wordsJson as Word[], FPS);
const TOTAL = 30.0; // voice is 30.04 s; the three clips are 10 s each
export const clipsEditDuration = Math.round(TOTAL * FPS);
const X = 0.25; // short crossfade (s) at the two clip joins
const f = (s: number) => Math.max(0, Math.round(s * FPS));

type Seg = {clip: 1 | 2 | 3; src0: number; src1: number; start: number; end: number; zoom: [number, number]; pan: [number, number]};
const SEGS: Seg[] = [
  // Natural speed, in order — the shortened voiceover fits the clips exactly.
  {clip: 1, src0: 0, src1: 10.0, start: 0, end: 10.0, zoom: [1.0, 1.04], pan: [0, 0]}, // Red Sea crossing; chariots in the waves on "crashing down"
  {clip: 2, src0: 0, src1: 10.0, start: 10.0, end: 20.0, zoom: [1.0, 1.0], pan: [0, 0]}, // wave crash, Paul writes (13s), font + Israelites (16s), bishops (18.5s)
  {clip: 3, src0: 0, src1: 10.0, start: 20.0, end: 30.0, zoom: [1.0, 1.0], pan: [0, 0]}, // bishops at the font; chariots in the water; the sea splits in the font
];

const SegView: React.FC<{seg: Seg; i: number}> = ({seg, i}) => {
  const frame = useCurrentFrame();
  const pre = i === 0 ? 0 : X;
  const durF = f(seg.end) - f(seg.start - pre);
  const speed = (seg.src1 - seg.src0) / (seg.end - seg.start);
  const p = Math.min(1, frame / durF);
  const e = 0.5 - Math.cos(Math.PI * p) / 2;
  const z = seg.zoom[0] + (seg.zoom[1] - seg.zoom[0]) * e;
  const px = seg.pan[0] + (seg.pan[1] - seg.pan[0]) * e;
  const o = i === 0 ? 1 : interpolate(frame, [0, f(X)], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{transform: `translateX(${px}%) scale(${z})`}}>
        <OffthreadVideo
          src={staticFile(`clips/clip${seg.clip}.mp4`)}
          startFrom={f(Math.max(0, seg.src0 - pre * speed))}
          playbackRate={speed}
          volume={0}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const EndFade: React.FC = () => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [clipsEditDuration - 15, clipsEditDuration - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#0B1638', opacity: o}} />;
};

export const ClipsEdit: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SEGS.map((s, i) => {
      const from = f(s.start - (i === 0 ? 0 : X));
      return (
        <Sequence key={i} from={from} durationInFrames={Math.min(f(s.end), clipsEditDuration) - from} name={`Clip ${s.clip} · ${s.start}s`}>
          <SegView seg={s} i={i} />
        </Sequence>
      );
    })}
    <PhraseCaptions tl={tl} options={{}} top={150} size={92} maxChars={26} maxWords={5} />
    <EndFade />
    <Audio src={staticFile('clips/voice2.mp3')} volume={(fr) => interpolate(fr, [clipsEditDuration - 12, clipsEditDuration], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
  </AbsoluteFill>
);
