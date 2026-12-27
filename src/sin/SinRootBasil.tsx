import React from 'react';
import {AbsoluteFill, Audio, Composition, staticFile, useCurrentFrame} from 'remotion';
import {FPS} from '../theme';
import {LampRig, LampstandStyle} from '../engine/Lampstand';
import {BASIL_FRAMES, ST_BASIL, SinShotsBasil} from './SinBasil';
/* The compositions of the sin video that belong to the ST BASIL room (shots 26 to 28): its test clip.
   One file per builder so two builders never edit the same registration file. Included once from src/Root.tsx.
   SinBasilTest = shots 26, 27 and 28 alone, with the voice from the cut of shot 26 (62.33 s). Not part of the video. */
const SinBasilTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <SinShotsBasil frame={BASIL_FRAMES[0] + f} />
      <Audio src={staticFile('audio/sin.mp3')} startFrom={BASIL_FRAMES[0]} />
    </AbsoluteFill>
  );
};
/* SinBasilLooks = a one-frame sheet of his face under six acting words (top row: the cast's wide sleeves; bottom row: plain
   sleeves), to choose by eye. Not part of the video. */
const EXPR = ['serene', 'serious', 'thinking', 'determined', 'prayerful', 'peaceful'];
const SinBasilLooks: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#8E7556'}}>
    <LampstandStyle people="2027">
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {EXPR.map((e, i) => (
          <g key={e}>
            <LampRig {...({look: i >= 3 ? {...ST_BASIL, sleeves: 'normal'} : ST_BASIL, x: 190 + (i % 3) * 350, y: 900 + Math.floor(i / 3) * 920, scale: 1.0, t: 1, seed: 26, holy: true, build: 0.92,
              autoPose: false, acting: [[-1, e]], aim: [-0.1, 0.86], pitch: 0.34} as unknown as React.ComponentProps<typeof LampRig>)} />
            <text x={190 + (i % 3) * 350} y={960 + Math.floor(i / 3) * 920} fontSize={40} textAnchor="middle" fill="#fff" fontFamily="sans-serif">{e}</text>
          </g>
        ))}
      </svg>
    </LampstandStyle>
  </AbsoluteFill>
);
export const SinCompsBasil: React.FC = () => (
  <>
    <Composition id="SinBasilLooks" component={SinBasilLooks} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="SinBasilTest" component={SinBasilTest} durationInFrames={BASIL_FRAMES[1] - BASIL_FRAMES[0]} fps={FPS} width={1080} height={1920} />
  </>
);
