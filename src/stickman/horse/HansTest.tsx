import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Stick} from '../Stick';
import {Hans} from './Hans';
import {OSTEN, PFUNGST, PROF, CIRCUS, OFFICER, ZOO} from './cast';
export const HansTest: React.FC = () => {
  const f = useCurrentFrame(), t = f / 30;
  return (
    <AbsoluteFill style={{background: '#E8DCC0'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <rect x={0} y={1300} width={1080} height={620} fill="#B8A882" />
        <Hans x={640} y={1300} pm={256} t={t} id="h1" taps={[0.3, 0.8, 1.3]} ears={0.8} rim="#FFF1C8" />
        <Stick look={OSTEN} x={-200} y={1300} scale={0.7} t={t} />
        {[PFUNGST, PROF, CIRCUS, OFFICER, ZOO].map((L, i) => <Stick key={i} look={L} x={110 + i * 200} y={1850} scale={0.55} t={t} />)}
      </svg>
    </AbsoluteFill>
  );
};
