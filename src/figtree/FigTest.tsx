import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {LoreStyle} from '../lore/loreCast';

/* QA sheet for the fig tree video: frame 0 = Christ's candidate gestures. */
const POSES = ['pointing', 'reach', 'outstretch', 'explain', 'stop', 'welcome'] as const;
export const FigTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <LoreStyle>
      <AbsoluteFill style={{background: '#CFC6B4'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {f === 0 && POSES.map((p, i) => (
            <g key={p}>
              <Person look={CHRIST} t={1} x={190 + (i % 3) * 350} y={860 + Math.floor(i / 3) * 900} scale={0.62} pose={p} flip={i % 2 === 1} expression="serene" />
              <text x={190 + (i % 3) * 350} y={900 + Math.floor(i / 3) * 900} fontSize={34} textAnchor="middle" fontFamily="sans-serif">{p}{i % 2 ? ' (flip)' : ''}</text>
            </g>
          ))}
        </svg>
      </AbsoluteFill>
    </LoreStyle>
  );
};
