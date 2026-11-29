import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import wordsJson from './data/episode1_words.json';
import meta from './data/episode1_meta.json';
import {Timeline, Word} from './lib/timing';
import {FPS} from './theme';
import type {CaptionOptions} from './components/Captions';
import {PhraseCaptions} from './components/PhraseCaptions';
import {PaperAndVignette} from './components/Look';
import {SceneProps} from './scenes/common';
import {Scene1} from './scenes/Scene1';
import {Scene2} from './scenes/Scene2';
import {Scene3} from './scenes/Scene3';
import {Scene4} from './scenes/Scene4';
import {Scene5} from './scenes/Scene5';
import {Scene6} from './scenes/Scene6';
import {Scene7} from './scenes/Scene7';

// Episode 1 — "Every Baptism Is a Red Sea". Every scene starts exactly when its words are spoken.
export const tl = new Timeline(wordsJson as Word[], FPS);
const TAIL = 1.3; // seconds after the last word (time for the loop dissolve)
const total = tl.duration + TAIL;
export const episode1Duration = Math.ceil(total * FPS);

const SCENES: {cue: string | null; C: React.FC<SceneProps>}[] = [
  {cue: null, C: Scene1},
  {cue: 'You know the story', C: Scene2},
  {cue: 'But St. Paul', C: Scene3},
  {cue: 'Centuries later', C: Scene4},
  {cue: 'St. Cyril of Jerusalem', C: Scene5},
  {cue: "Israel didn't defeat", C: Scene6},
  {cue: "That's why", C: Scene7},
];
const starts = SCENES.map((s) => (s.cue ? tl.at(s.cue) - 0.15 : 0));
const FADE = 15; // 0.5 s crossfade

const CAPTIONS: CaptionOptions = {
  titles: [{phrase: "Pharaoh's army drowns again", lines: ["PHARAOH'S ARMY", 'DROWNS AGAIN']}],
  emphasis: ['crash'],
  hide: [['The tyrant', 'salvation']], // the Cyril quote is shown on screen instead
};

const Fade: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const f = useCurrentFrame();
  const o = first ? 1 : interpolate(f, [0, FADE], [0, 1], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o}}>{children}</AbsoluteFill>;
};

/** Gentle fade to the deep brand blue over the last ~1 s. */
const EndFade: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [episode1Duration - 30, episode1Duration - 3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#0B1638', opacity: o}} />;
};

export const Episode1: React.FC = () => {
  const f = (s: number) => Math.max(0, Math.round(s * FPS));
  const boilSeed = 1 + (Math.floor(useCurrentFrame() / 3) % 5); // lines 'boil' ~10 times a second, like hand-drawn animation
  return (
    <AbsoluteFill style={{background: '#0B1638'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="ink-boil" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.011 0.016" numOctaves={2} seed={boilSeed} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill style={{filter: 'url(#ink-boil) saturate(0.92) sepia(0.12)'}}>
      {SCENES.map(({C}, i) => {
        const from = i === 0 ? 0 : f(starts[i]) - Math.round(FADE / 2);
        const endSec = i < SCENES.length - 1 ? starts[i + 1] : total;
        const to = i < SCENES.length - 1 ? f(endSec) + Math.round(FADE / 2) : episode1Duration;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`Scene ${i + 1}`}>
            <Fade first={i === 0}>
              <C tl={tl} from={from} start={starts[i]} end={endSec} />
            </Fade>
          </Sequence>
        );
      })}
      </AbsoluteFill>
      <PaperAndVignette />
      <PhraseCaptions tl={tl} options={CAPTIONS} />
      <EndFade />

      {/* ---- sound ---- */}
      {meta.hasAudio && <Audio src={staticFile('audio/episode1.mp3')} />}
      {/* sound effects removed at the owner's request — voice only (sfx files kept in public/sfx) */}
    </AbsoluteFill>
  );
};
