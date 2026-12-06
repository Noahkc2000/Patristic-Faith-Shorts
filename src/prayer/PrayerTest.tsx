import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext, Person} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {Kneeling, PrayerRock} from './PrayerProps';
/* QA / samples sheet (not part of the video): Christ's hair variants — portrait + kneeling at the rock as in the video. */
const VARS = [['icon', 'A'], ['behind', 'B'], ['both', 'C']] as const;
const H = {l: [-20, -304] as [number, number], r: [18, -308] as [number, number]};
export const PrayerPoseTest: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#2A3048'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {VARS.map(([v, lab], i) => {
          const look = {...CHRIST, hairVariant: v};
          const x = 180 + i * 360;
          return (
            <g key={v}>
              <Person look={look} x={x} y={1080} scale={0.95} t={1.3} seed={61} expression="solemn" hands={{l: [-104, -218], r: [104, -218]}} handShape={{l: 'relaxed', r: 'relaxed'}} />
              <Kneeling look={look} x={x} ground={1760} scale={0.62} t={1} seed={61} pose="idle" hands={H} handShape={{l: 'fist', r: 'grip'}} lookY={-0.7} pitch={-0.2} expression="anguish" part="body" />
              <PrayerRock x={x - 8} y={1760 + 24 * 0.62} s={0.62 * 1.05} />
              <Kneeling look={look} x={x} ground={1760} scale={0.62} t={1} seed={61} pose="idle" hands={H} handShape={{l: 'fist', r: 'grip'}} lookY={-0.7} pitch={-0.2} expression="anguish" part="arms" />
              <text x={x} y={1880} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={64} fill="#FFD93B" stroke="#000" strokeWidth={6} paintOrder="stroke">{lab}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
