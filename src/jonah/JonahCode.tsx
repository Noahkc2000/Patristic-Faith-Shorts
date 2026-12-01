import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from '../data/jonah_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';
import {PhraseCaptions} from '../components/PhraseCaptions';
import {SceneProps} from '../scenes/common';
import {CharacterStyleContext} from '../characters/Person';
import {J1, J2, J3, J4, J5, J6} from './JonahScenes';

/* Jonah and the Descent into Hades, drawn entirely in code in the channel's signature style, on the owner's voiceover. */
const tl = new Timeline(wordsJson as Word[], FPS);
const TOTAL = 57.4;
export const jonahCodeDuration = Math.round(TOTAL * FPS);
const FADE = 12;
const SCENES: {start: number; C: React.FC<SceneProps>}[] = [
  {start: 0, C: J1}, {start: 9.95, C: J2}, {start: 20.3, C: J3}, {start: 30.0, C: J4}, {start: 38.2, C: J5}, {start: 47.8, C: J6},
];
const f = (s: number) => Math.round(s * FPS);
const FadeIn: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{opacity: first ? 1 : interpolate(fr, [0, FADE], [0, 1], {extrapolateRight: 'clamp'})}}>{children}</AbsoluteFill>;
};
const EndFade: React.FC = () => {
  const fr = useCurrentFrame();
  return <AbsoluteFill style={{background: '#0B1638', opacity: interpolate(fr, [jonahCodeDuration - 18, jonahCodeDuration - 1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />;
};
const SoftVignette: React.FC = () => (
  <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse 85% 70% at 50% 45%, rgba(0,0,0,0) 62%, rgba(10,6,2,0.16) 100%)'}} />
);

export const JonahCode: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#0B1638'}}>
      {SCENES.map(({start, C}, i) => {
        const from = i === 0 ? 0 : f(start) - FADE / 2;
        const endSec = i < SCENES.length - 1 ? SCENES[i + 1].start : TOTAL;
        const to = i < SCENES.length - 1 ? f(endSec) + FADE / 2 : jonahCodeDuration;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`Scene ${i + 1}`}>
            <FadeIn first={i === 0}><C tl={tl} from={from} start={start} end={endSec} /></FadeIn>
          </Sequence>
        );
      })}
      <SoftVignette />
      <PhraseCaptions tl={tl} options={{}} top={150} size={92} maxChars={26} maxWords={5} />
      <EndFade />
      <Audio src={staticFile('jonah/voice.mp3')} />
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
