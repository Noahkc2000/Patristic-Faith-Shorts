/* QA sheet for the B10 brook insert: a POV right hand closed round a sling stone at different forearm rolls / pitches. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TrueHand} from '../../characters/HandModel';

const SKIN = '#DDA47A', SHADE = '#BE865C';
export const WetStone: React.FC<{r: number; c?: string; wet?: number}> = ({r, c = '#B9B09E', wet = 1}) => (
  <g>
    <ellipse rx={r} ry={r * 0.82} fill={c} stroke="#1B1611" strokeWidth={r * 0.09} />
    <ellipse cx={r * 0.18} cy={r * 0.2} rx={r * 0.7} ry={r * 0.5} fill="#00000022" />
    <ellipse cx={-r * 0.35} cy={-r * 0.3} rx={r * 0.28} ry={r * 0.14} fill="#FFFFFF" opacity={0.35 + 0.4 * wet} transform={`rotate(-25 ${-r * 0.35} ${-r * 0.3})`} />
  </g>
);
const ROLLS = [40, 60, 75, 90, 105, 125];
export const BrookHandTest: React.FC = () => (
  <AbsoluteFill style={{background: '#7FA8B4'}}>
    <svg width={1080} height={1920}>
      {ROLLS.map((roll, i) => [0, 25].map((pitch, j) => {
        const x = 220 + (i % 3) * 330, y = 330 + Math.floor(i / 3) * 820 + j * 400;
        return (
          <g key={`${i}${j}`}>
            <text x={x - 150} y={y - 230} fontSize={28} fill="#000">roll {roll} pitch {pitch}</text>
            <TrueHand x={x + 60} y={y + 160} ang={-110} side={-1} kind="grip" t={0} skin={SKIN} shade={SHADE} L={300} inkW={6} stock={1.15} opts={{roll, pitch, gripD: 80, slender: true}} uid={`bh${i}${j}`}>
              <WetStone r={j ? 50 : 56} />
            </TrueHand>
          </g>
        );
      }))}
    </svg>
  </AbsoluteFill>
);
