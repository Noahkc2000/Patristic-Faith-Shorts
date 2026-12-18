/* QA sheet (2026-12-18, owner: "dont let hands on characters look like mits"): every hand kind at 4× — the ORIGINAL hand (left
   column) vs the opt-in `CharacterStyleContext hands: 'defined'` (right column), plus a real character close-up with both. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext, HANDS, HandKind, Person} from '../characters/Person';
import {GOLIATH, DAVID} from '../goliath/GoliathCast';
import {GiantSpear} from '../goliath/GoliathSets';

const KINDS = Object.keys(HANDS) as HandKind[];
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const};

const Cell: React.FC<{kind: HandKind; defined: boolean; x: number; y: number}> = ({kind, defined, x, y}) => (
  <CharacterStyleContext.Provider value={{...STYLE, hands: defined ? 'defined' : undefined}}>
    <g transform={`translate(${x} ${y}) scale(0.62)`}>
      <Person look={DAVID} x={0} y={0} t={1} seed={3} pose="idle" handShape={{l: kind, r: kind}} hands={{l: [-150, -300], r: [150, -300]}} />
    </g>
  </CharacterStyleContext.Provider>
);

export const HandDefinitionTest: React.FC = () => (
  <AbsoluteFill style={{background: '#E8DDC6'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <text x={270} y={60} fontSize={40} textAnchor="middle" fontFamily="Montserrat" fontWeight={800}>BEFORE</text>
      <text x={810} y={60} fontSize={40} textAnchor="middle" fontFamily="Montserrat" fontWeight={800}>DEFINED</text>
      {KINDS.map((k, i) => {
        const col = i % 2, row = Math.floor(i / 2);
        return <g key={k}>
          <g transform={`translate(${col * 270} ${row * 260}) `}>
            <svg x={0} y={80} width={270} height={250} viewBox="-240 -480 480 300"><Cell kind={k} defined={false} x={0} y={0} /></svg>
            <svg x={540} y={80} width={270} height={250} viewBox="-240 -480 480 300"><Cell kind={k} defined x={0} y={0} /></svg>
            <text x={135} y={325} fontSize={24} textAnchor="middle" fontFamily="Montserrat">{k}</text>
            <text x={675} y={325} fontSize={24} textAnchor="middle" fontFamily="Montserrat">{k}</text>
          </g>
        </g>;
      })}
      {/* Goliath's spear grip at true video size, both ways */}
      {[false, true].map((d, i) => (
        <svg key={i} x={i * 540} y={1440} width={540} height={480} viewBox="-60 -480 300 260">
          <CharacterStyleContext.Provider value={{...STYLE, hands: d ? 'defined' : undefined}}>
            <Person look={GOLIATH} x={0} y={0} t={1} seed={41} pose="spear" hands={{l: [-112, -250], r: [128, -330]}} hold={{r: <GiantSpear up={760} down={300} />}} />
          </CharacterStyleContext.Provider>
        </svg>
      ))}
    </svg>
  </AbsoluteFill>
);
