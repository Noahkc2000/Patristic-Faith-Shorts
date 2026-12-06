import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext, Person} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {Kneeling} from './PrayerProps';
import {PAUL_L} from './PrayerScenes';
/* QA sheet (not part of the video): Christ's head + expressions, and praying-arm variants on the kneeling rig. */
type V = {h?: {l: [number, number]; r: [number, number]}; pose?: any; hs?: any; label: string; paul?: boolean};
const ARMS: V[] = [
  {h: {l: [-10, -345], r: [10, -345]}, hs: {l: 'pray', r: 'pray'}, label: 'pray 345'},
  {h: {l: [-12, -322], r: [12, -322]}, hs: {l: 'pray', r: 'pray'}, label: 'pray 322'},
  {h: {l: [-16, -300], r: [16, -300]}, hs: {l: 'fist', r: 'grip'}, label: 'clasp 300'},
  {h: {l: [-10, -345], r: [10, -345]}, hs: {l: 'pray', r: 'pray'}, label: 'P pray 345', paul: true},
  {h: {l: [-16, -300], r: [16, -300]}, hs: {l: 'fist', r: 'grip'}, label: 'P clasp 300', paul: true},
  {h: {l: [-40, -350], r: [150, -470]}, hs: {l: 'open', r: 'open'}, label: 'P heart+raise', paul: true},
];
const EXPR = ['anguish', 'sad', 'solemn', 'serene'] as const;
export const PrayerPoseTest: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#6A7088'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {EXPR.map((e, i) => (
          <g key={e}>
            <Person look={CHRIST} x={135 + i * 270} y={760} scale={0.62} t={1.3} seed={61} expression={e} lookY={i < 2 ? -0.7 : 0} pitch={i < 2 ? -0.2 : 0} />
            <text x={135 + i * 270} y={800} textAnchor="middle" fontSize={34} fill="#fff">{e}</text>
          </g>
        ))}
        {ARMS.map((v, i) => (
          <g key={i}>
            <Kneeling look={v.paul ? PAUL_L : CHRIST} x={190 + (i % 3) * 350} ground={i < 3 ? 1330 : 1840} scale={0.72} t={1} seed={61} pose={v.pose ?? 'idle'} hands={v.h} handShape={v.hs}
              lookY={-0.6} pitch={-0.2} expressions={[[-1, v.paul ? 'concern' : 'anguish']]} />
            <text x={190 + (i % 3) * 350} y={(i < 3 ? 1330 : 1840) + 50} textAnchor="middle" fontSize={34} fill="#fff">{v.label}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
