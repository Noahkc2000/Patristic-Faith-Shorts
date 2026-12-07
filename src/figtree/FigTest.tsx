import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {LoreStyle, PETER_ICON} from '../lore/loreCast';
import {ActingPerson} from '../engine/FacialActingController';
import {walkTravel} from '../engine/PhysicsEngine';

/* QA sheet for the fig tree video v2.
   frame 0 = Christ's hair: old 'icon' (one lock) vs new 'even' (both sides to the shoulders) + holy anger face.
   frames 1+ = walk test: Christ and Peter cross the frame at walkSpeed; feet must stay planted (no skating, no rocking). */
export const FigTest: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <LoreStyle>
      <AbsoluteFill style={{background: '#CFC6B4'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {f === 0 ? (
            <g>
              <Person look={{...CHRIST, hairVariant: 'icon'}} t={1} x={270} y={1000} scale={1.1} seed={61} expression="serene" />
              <Person look={CHRIST} t={1} x={810} y={1000} scale={1.1} seed={61} expression="serene" />
              <ActingPerson look={CHRIST} t={3} x={540} y={1900} scale={1.1} seed={61} holy acting={[[-1, 'righteousAnger']]} autoPose={false} />
              <text x={270} y={1040} fontSize={40} textAnchor="middle" fontFamily="sans-serif">old icon</text>
              <text x={810} y={1040} fontSize={40} textAnchor="middle" fontFamily="sans-serif">new even</text>
            </g>
          ) : (
            <g>
              <line x1={0} y1={1500} x2={1080} y2={1500} stroke="#000" strokeWidth={2} />
              {Array.from({length: 12}).map((_, i) => <line key={i} x1={i * 100} y1={1490} x2={i * 100} y2={1510} stroke="#000" strokeWidth={3} />)}
              <Person look={CHRIST} t={t} x={walkTravel(t, 0, 150, 110, 0.9)} y={1500} scale={0.9} seed={61} walking walkSpeed={110} turn={0.4} expression="serene" />
              <Person look={PETER_ICON} t={t} x={walkTravel(t, 0, 0, 140, 0.6)} y={1800} scale={0.6} seed={33} walking walkSpeed={140} turn={0.4} expression="peaceful" />
            </g>
          )}
        </svg>
      </AbsoluteFill>
    </LoreStyle>
  );
};
