import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person, CharacterStyleContext} from './characters/Person';
import {CHRIST, MONK, ATHANASIUS} from './characters/cast';
import {GospelHeld} from './moral/MoralV2Scenes';

/* QA sheet for automatic beard/arm layering: resting arms go behind long beards; raised hands in front of the chest stay on top. */
const cells: {label: string; el: (x: number, y: number) => React.ReactNode}[] = [
  {label: 'idle', el: (x, y) => <Person look={CHRIST} x={x} y={y} scale={0.62} t={1.3} seed={61} expression="solemn" pose="idle" />},
  {label: 'iconBlessing + Gospel', el: (x, y) => <Person look={CHRIST} x={x} y={y} scale={0.62} t={1.3} seed={61} expression="solemn" pose="iconBlessing" hold={{r: <GospelHeld />}} />},
  {label: 'explain', el: (x, y) => <Person look={CHRIST} x={x} y={y} scale={0.62} t={1.3} seed={61} expression="solemn" pose="explain" />},
  {label: 'praying', el: (x, y) => <Person look={ATHANASIUS} x={x} y={y} scale={0.62} t={1.3} seed={44} expression="solemn" pose="praying" />},
  {label: 'pointing', el: (x, y) => <Person look={ATHANASIUS} x={x} y={y} scale={0.62} t={1.3} seed={44} expression="solemn" pose="pointing" />},
  {label: 'monk idle (rope)', el: (x, y) => <Person look={MONK} x={x} y={y} scale={0.62} t={1.3} seed={21} expression="solemn" pose="idle" />},
];
export const BeardLayerTest: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#E9DFC8'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {cells.map((c, i) => {
          const x = 180 + (i % 3) * 360, y = 880 + Math.floor(i / 3) * 900;
          return <g key={i}>{c.el(x, y)}<text x={x} y={y + 50} textAnchor="middle" fontSize={34} fontFamily="sans-serif" fill="#1B1611">{c.label}</text></g>;
        })}
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
