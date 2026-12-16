/* QA sheet: crowns and Phrygian caps wrapping the head, at turn −0.45 / 0 / +0.45 (owner 2026-12-16). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterRig} from '../engine/CharacterRig';
import {CharacterStyleContext, Look} from '../characters/Person';
import {WM_TEST_LOOKS} from './WmScenes';

export const WmHeadTest: React.FC = () => {
  const rows: {look: Look; label: string}[] = WM_TEST_LOOKS;
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <AbsoluteFill style={{background: '#7A6A58'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {rows.map((r, ri) => [-0.45, 0, 0.45].map((tn, ci) => (
            <g key={`${ri}${ci}`} transform={`translate(${190 + ci * 350} ${ri * 380 + 200}) scale(0.62) translate(0 ${545 + 120})`}>
              <CharacterRig look={r.look} x={0} y={0} scale={1} t={1} seed={ri * 3 + ci} turn={tn} turnMode="threeQuarter" acting={[[-1, 'calm']]} roundShoulders />
            </g>
          )))}
          {rows.map((r, ri) => <text key={ri} x={20} y={ri * 380 + 60} fontSize={30} fill="#fff" fontFamily="sans-serif">{r.label}</text>)}
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
