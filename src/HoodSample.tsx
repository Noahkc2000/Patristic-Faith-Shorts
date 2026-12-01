import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from './theme';
import {CharacterStyleContext, Person} from './characters/Person';
import {ISRAELITE_MAN, ISRAELITE_WOMAN, PATRIARCH, WOMAN_4C} from './characters/cast';

/** Sample: head coverings from the front and from behind, in the channel's character style. */
const ROWS = [
  {look: ISRAELITE_WOMAN, name: "Noah's wife · mantle"},
  {look: WOMAN_4C, name: '4th-century woman · palla'},
  {look: PATRIARCH, name: 'Noah · headcloth with cord'},
  {look: ISRAELITE_MAN, name: 'Israelite · headcloth'},
];
export const HoodSample: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#F6EFE0'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <text x={540} y={70} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={44} fill={C.blue}>HEAD COVERINGS · FRONT & BACK</text>
        <text x={290} y={118} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={28} fill="#6A5A44">front</text>
        <text x={790} y={118} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={28} fill="#6A5A44">back</text>
        {ROWS.map((r, i) => {
          const y0 = 140 + i * 444;
          return (
            <g key={r.name}>
              <rect x={20} y={y0} width={1040} height={430} rx={14} fill={i % 2 ? '#EFE5CF' : '#FBF6EA'} stroke="#D8C9A8" strokeWidth={3} />
              <text x={1036} textAnchor="end" y={y0 + 40} fontFamily={FONT.title} fontWeight={700} fontSize={26} fill={C.ink}>{r.name}</text>
              <Person look={r.look} x={290} y={y0 + 418} scale={0.47} t={0.35} seed={i} expression="peaceful" pose="idle" />
              <Person look={r.look} back x={790} y={y0 + 418} scale={0.47} t={0.35} seed={i + 4} pose="idle" />
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
