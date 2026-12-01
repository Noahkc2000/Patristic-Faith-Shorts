import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person, CharacterStyleContext, Pose} from '../characters/Person';
import {BASIL, CHRIST, CHRYSOSTOM, MONK} from '../characters/cast';
import {Codex} from '../props/Objects';
import {MODERN_MAN, OilLamp} from './MoralProps';

/* QA pose sheet: every character in every gesture this video uses (H2). */
const ROWS = [{look: MODERN_MAN, poses: ['idle', 'talking', 'shrug', 'pointing'] as Pose[]},
  {look: MONK, poses: ['idle', 'hold', 'talking', 'carry'] as Pose[]},
  {look: BASIL, poses: ['book', 'teach', 'talking', 'idle'] as Pose[]},
  {look: CHRYSOSTOM, poses: ['talking', 'pointing', 'idle', 'teach'] as Pose[]},
  {look: CHRIST, poses: ['blessing', 'idle', 'talking', 'outstretch'] as Pose[]}];
export const PoseSheet: React.FC = () => {
  const t = useCurrentFrame() / 30 + 1.3;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#D9CFBE'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {ROWS.map((row, ri) => row.poses.map((p, ci) => {
            const hold = p === 'book' || p === 'teach' ? {r: <Codex x={4} y={-6} s={0.75} />, ...(p === 'book' ? {} : {})} : p === 'carry' ? {r: <OilLamp x={30} y={-6} s={0.55} t={t} />} : undefined;
            return (
              <g key={`${ri}${ci}`}>
                <Person look={row.look} x={135 + ci * 270} y={340 + ri * 380} scale={0.42} t={t} seed={ri * 7 + ci} pose={p} talking={p === 'talking'} hold={hold} viseme={ci === 2 ? 'D' : undefined} />
                <text x={135 + ci * 270} y={370 + ri * 380} textAnchor="middle" fontSize={22} fontFamily="sans-serif">{p}</text>
              </g>
            );
          }))}
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
