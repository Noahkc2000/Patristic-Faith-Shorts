import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from '../data/arkedit_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';
import {PhraseCaptions} from '../components/PhraseCaptions';

import {SceneProps} from '../scenes/common';
import {CharacterStyleContext} from '../characters/Person';
import {ManuscriptFrame} from './Signature';
import {A1, A2, A3, A4, A5, A6} from './ArkScenes';

/* The Noah's Ark short, drawn entirely in code (no AI clips): same narration, same captions, same timing. */
const tl = new Timeline(wordsJson as Word[], FPS);
const TOTAL = 57.6; // voice ends at 55.95 s; the closing page holds about 1.5 s
export const arkCodeDuration = Math.round(TOTAL * FPS);
const FADE = 12;
const SCENES: {start: number; C: React.FC<SceneProps>}[] = [
  {start: 0, C: A1}, {start: 10.4, C: A2}, {start: 18.6, C: A3}, {start: 28.9, C: A4}, {start: 36.3, C: A5}, {start: 45.2, C: A6},
];
const f = (s: number) => Math.round(s * FPS);

/** Very light edge darkening only — no paper texture, no tint, no wobble (those made the picture hazy). */
const SoftVignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 62%, rgba(10,6,2,0.16) 100%)'}} />
);

const FadeIn: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{opacity: first ? 1 : interpolate(fr, [0, FADE], [0, 1], {extrapolateRight: 'clamp'})}}>{children}</AbsoluteFill>;
};
const EndFade: React.FC = () => {
  const fr = useCurrentFrame();
  const o = interpolate(fr, [arkCodeDuration - 12, arkCodeDuration - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#0B1638', opacity: o}} />;
};

export const ArkCode: React.FC = () => {
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#0B1638'}}>
      <ManuscriptFrame inEnd={tl.at('a boat that') + 0.2} outStart={tl.at('The ark was never') + 0.3} outEnd={tl.at('The ark was never') + 1.6} title={['N', "OAH'S ARK"]}>
      <AbsoluteFill>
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
      <SoftVignette />
      </ManuscriptFrame>
      <PhraseCaptions tl={tl} options={{}} top={150} size={92} maxChars={26} maxWords={5} />
      <EndFade />
      <Audio src={staticFile('ark/voice.mp3')} />
    </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
