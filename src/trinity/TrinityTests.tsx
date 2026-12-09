/* QA sheets for the Trinity video: the dove at full size in several flap phases, and the gesture poses. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Dove, SKY_TOP} from './TrinitySets';

export const TrinityDoveTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: `linear-gradient(${SKY_TOP}, #E9DCC0)`}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Dove x={540} y={420} s={3.4} t={f / 30} />
        <Dove x={280} y={1150} s={1.7} t={f / 30 + 0.11} />
        <Dove x={800} y={1150} s={1.7} t={f / 30 + 0.26} />
        <Dove x={280} y={1600} s={1.0} t={f / 30 + 0.05} glide={1} rot={8} />
        <Dove x={800} y={1600} s={0.6} t={f / 30 + 0.18} />
      </svg>
    </AbsoluteFill>
  );
};
