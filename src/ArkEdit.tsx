import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from './data/arkedit_words.json';
import {Timeline, Word} from './lib/timing';
import {FPS} from './theme';
import {PhraseCaptions} from './components/PhraseCaptions';

/*
  Noah's Ark / baptism short: six clips (10 s each) cut to the six paragraphs of the ElevenLabs narration.
  Each clip's key image is placed on its words, using small speed changes (0.78x–1.0x) and trims:
   c2 door shuts on "shut the door", storm on "saved through water"; c3 cross on "pierced on the cross",
   blood on "blood and water flowing"; c5 wolf at the door on "even to the wolf"; c6 wolf→lamb on
   "The wolf becomes a lamb", flock enters on "the flock walks through the open door".
  Clip audio is muted — voice only. Hand-lettered captions come from the voice's own word timings.
*/

const tl = new Timeline(wordsJson as Word[], FPS);
const TOTAL = 56.45; // voice is 55.95 s, plus a short fade-out
export const arkEditDuration = Math.round(TOTAL * FPS);
const X = 0.2; // short crossfade at each join (s)
const f = (s: number) => Math.max(0, Math.round(s * FPS));
const CLIP = 10.03;

type Seg = {clip: number; src0: number; src1: number; start: number; end: number; zoom: [number, number]; pan: [number, number]};
const SEGS: Seg[] = [
  {clip: 1, src0: 0, src1: CLIP, start: 0, end: 10.4, zoom: [1.0, 1.05], pan: [0, 0]}, // Noah leads the animals into the ark
  {clip: 2, src0: 3.6, src1: CLIP, start: 10.4, end: 18.6, zoom: [1.0, 1.04], pan: [0, 0]}, // family at the door → door shuts → storm → sealed door
  {clip: 3, src0: 0, src1: CLIP, start: 18.6, end: 28.9, zoom: [1.0, 1.0], pan: [0, 0]}, // church door, Christ, cross (≈25 s), blood and water (≈26.8 s)
  {clip: 4, src0: 2.0, src1: 9.4, start: 28.9, end: 36.3, zoom: [1.0, 1.0], pan: [0, 0]}, // water pours, Augustine, the ark in the font
  {clip: 5, src0: 1.6, src1: CLIP, start: 36.3, end: 45.2, zoom: [1.0, 1.0], pan: [0, 0]}, // font, bread and chalice, wolf at the door (≈43.2 s)
  {clip: 6, src0: 0.7, src1: CLIP, start: 45.2, end: TOTAL, zoom: [1.0, 1.05], pan: [0, 0]}, // wolf → lamb (≈48 s), storm, flock enters the church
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
          src={staticFile(`ark/c${seg.clip}.mp4`)}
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
  const o = interpolate(frame, [arkEditDuration - 18, arkEditDuration - 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#0B1638', opacity: o}} />;
};

export const ArkEdit: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SEGS.map((s, i) => {
      const from = f(s.start - (i === 0 ? 0 : X));
      return (
        <Sequence key={i} from={from} durationInFrames={Math.min(f(s.end), arkEditDuration) - from} name={`Clip ${s.clip} · ${s.start}s`}>
          <SegView seg={s} i={i} />
        </Sequence>
      );
    })}
    <PhraseCaptions tl={tl} options={{}} top={150} size={92} maxChars={26} maxWords={5} />
    <EndFade />
    <Audio src={staticFile('ark/voice.mp3')} />
  </AbsoluteFill>
);
