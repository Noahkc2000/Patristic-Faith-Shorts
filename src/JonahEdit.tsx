import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from './data/jonah_words.json';
import {Timeline, Word} from './lib/timing';
import {FPS} from './theme';
import {Captions} from './components/Captions';

/*
  Jonah and the Descent into Hades: the owner's six Google Flow clips (10 s each) cut to the six paragraphs
  of the ElevenLabs narration, with bold "viral Shorts" captions (white capitals, black outline, the spoken
  word in yellow, 1–3 words). Clip audio muted; voice only (quiet music is added by tools/finish_video.sh).
*/
const tl = new Timeline(wordsJson as Word[], FPS);
const TOTAL = 57.4; // voice ends at 56.3 s; a short hold, then fade
export const jonahEditDuration = Math.round(TOTAL * FPS);
const X = 0.25; // short crossfade at each cut
const f = (s: number) => Math.max(0, Math.round(s * FPS));

// Each cut sits just before its paragraph begins (paragraph starts: 0.2, 10.1, 20.5, 30.2, 38.4, 48.0 s).
type Seg = {clip: number; src0: number; src1: number; start: number; end: number; zoom: [number, number]};
const SEGS: Seg[] = [
  {clip: 1, src0: 0, src1: 9.85, start: 0, end: 9.85, zoom: [1.0, 1.04]}, // thrown overboard, swallowed
  {clip: 2, src0: 0, src1: 10.0, start: 9.85, end: 20.25, zoom: [1.0, 1.03]}, // praying inside the creature
  {clip: 3, src0: 0.3, src1: 10.0, start: 20.25, end: 29.95, zoom: [1.0, 1.03]}, // Christ teaching, points to the sea
  {clip: 4, src0: 1.4, src1: 10.0, start: 29.95, end: 38.15, zoom: [1.0, 1.04]}, // descending into Hades
  {clip: 5, src0: 0.4, src1: 10.0, start: 38.15, end: 47.75, zoom: [1.0, 1.03]}, // the shattered gates, Adam and Eve
  {clip: 6, src0: 0, src1: 9.65, start: 47.75, end: TOTAL, zoom: [1.0, 1.04]}, // Jonah on the shore, the empty tomb
];

const CAPTIONS = {emphasis: ['risen'], maxWords: 2, maxChars: 12};

const SegView: React.FC<{seg: Seg; i: number}> = ({seg, i}) => {
  const frame = useCurrentFrame();
  const pre = i === 0 ? 0 : X;
  const durF = f(seg.end) - f(seg.start - pre);
  const speed = (seg.src1 - seg.src0) / (seg.end - seg.start);
  const p = Math.min(1, frame / durF);
  const e = 0.5 - Math.cos(Math.PI * p) / 2;
  const z = seg.zoom[0] + (seg.zoom[1] - seg.zoom[0]) * e;
  const o = i === 0 ? 1 : interpolate(frame, [0, f(X)], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{transform: `scale(${z})`}}>
        <OffthreadVideo src={staticFile(`jonah/c${seg.clip}.mp4`)} startFrom={f(Math.max(0, seg.src0 - pre * speed))} playbackRate={speed} volume={0}
          style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const EndFade: React.FC = () => {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [jonahEditDuration - 18, jonahEditDuration - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#0B1638', opacity: o}} />;
};

export const JonahEdit: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SEGS.map((s, i) => {
      const from = f(s.start - (i === 0 ? 0 : X));
      return (
        <Sequence key={i} from={from} durationInFrames={Math.min(f(s.end), jonahEditDuration) - from} name={`Clip ${s.clip}`}>
          <SegView seg={s} i={i} />
        </Sequence>
      );
    })}
    <Captions tl={tl} options={CAPTIONS} top={1180} size={98} highlight="#FFD93B" base="#FFFFFF" />
    <EndFade />
    <Audio src={staticFile('jonah/voice.mp3')} />
  </AbsoluteFill>
);
