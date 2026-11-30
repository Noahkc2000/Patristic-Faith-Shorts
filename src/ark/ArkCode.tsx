import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from '../data/arkedit_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';
import {PhraseCaptions} from '../components/PhraseCaptions';
import {PaperAndVignette} from '../components/Look';
import {SceneProps} from '../scenes/common';
import {A1, A2, A3, A4, A5, A6} from './ArkScenes';

/* The Noah's Ark short, drawn entirely in code (no AI clips): same narration, same captions, same timing. */
const tl = new Timeline(wordsJson as Word[], FPS);
const TOTAL = 56.45;
export const arkCodeDuration = Math.round(TOTAL * FPS);
const FADE = 12;
const SCENES: {start: number; C: React.FC<SceneProps>}[] = [
  {start: 0, C: A1}, {start: 10.4, C: A2}, {start: 18.6, C: A3}, {start: 28.9, C: A4}, {start: 36.3, C: A5}, {start: 45.2, C: A6},
];
const f = (s: number) => Math.round(s * FPS);

const FadeIn: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{opacity: first ? 1 : interpolate(fr, [0, FADE], [0, 1], {extrapolateRight: 'clamp'})}}>{children}</AbsoluteFill>;
};
const EndFade: React.FC = () => {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [arkCodeDuration - 18, arkCodeDuration - 2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#0B1638', opacity: o}} />;
};

export const ArkCode: React.FC = () => {
  const boilSeed = 1 + (Math.floor(useCurrentFrame() / 3) % 5);
  return (
    <AbsoluteFill style={{background: '#0B1638'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="ink-boil2" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves={2} seed={boilSeed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={6} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill style={{filter: 'url(#ink-boil2) saturate(0.95) sepia(0.1)'}}>
        {SCENES.map(({start, C}, i) => {
          const from = i === 0 ? 0 : f(start) - FADE / 2;
          const endSec = i < SCENES.length - 1 ? SCENES[i + 1].start : TOTAL;
          const to = i < SCENES.length - 1 ? f(endSec) + FADE / 2 : arkCodeDuration;
          return (
            <Sequence key={i} from={from} durationInFrames={to - from} name={`Scene ${i + 1}`}>
              <FadeIn first={i === 0}>
                <C tl={tl} from={from} start={start} end={endSec} />
              </FadeIn>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <PaperAndVignette />
      <PhraseCaptions tl={tl} options={{}} top={150} size={92} maxChars={26} maxWords={5} />
      <EndFade />
      <Audio src={staticFile('ark/voice.mp3')} />
    </AbsoluteFill>
  );
};
