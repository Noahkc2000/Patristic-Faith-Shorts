import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {Kneeling} from './PrayerProps';
import {PAUL_L} from './PrayerScenes';
/* QA sheet: praying-hand variants on the kneeling rig (not part of the video). */
const V: {h?: {l: [number, number]; r: [number, number]}; pose?: any; hs?: any; label: string}[] = [
  {pose: 'praying', label: 'praying'},
  {h: {l: [-12, -410], r: [12, -410]}, hs: {l: 'pray', r: 'pray'}, label: 'chin 410'},
  {h: {l: [-10, -380], r: [10, -380]}, hs: {l: 'pray', r: 'pray'}, label: 'chest 380'},
  {h: {l: [-24, -440], r: [24, -440]}, hs: {l: 'pray', r: 'pray'}, label: 'chin 440'},
  {pose: 'handOnHeart', label: 'heart'},
  {h: {l: [-130, -330], r: [130, -330]}, hs: {l: 'open', r: 'open'}, label: 'open 330'},
];
export const PrayerPoseTest: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#6A7088'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {V.map((v, i) => (
          <g key={i}>
            <Kneeling look={i % 2 ? PAUL_L : CHRIST} x={190 + (i % 3) * 350} ground={i < 3 ? 900 : 1750} scale={0.75} t={1} seed={61} pose={v.pose ?? 'idle'} hands={v.h} handShape={v.hs}
              lookY={-0.6} pitch={-0.3} expressions={[[-1, 'concern']]} />
            <text x={190 + (i % 3) * 350} y={(i < 3 ? 900 : 1750) + 60} textAnchor="middle" fontSize={36} fill="#fff">{v.label}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
