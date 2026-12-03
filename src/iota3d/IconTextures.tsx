import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Person, Look} from '../characters/Person';
import {CHRIST, NICHOLAS} from '../characters/cast';
import {THEOTOKOS} from '../god/GodProps';
import {GospelHeld} from '../moral/MoralV2Scenes';

/* Icon panels rendered as image textures for the Blender sets (cell icon corner, iconostasis). One icon per frame:
   0 Christ (IC XC, blessing, Gospel) · 1 Theotokos (ΜΡ ΘΥ, hands raised in prayer toward Christ) · 2 St. John the Baptist
   (camel-hair tunic, scroll) · 3 St. Nicholas (bishop, Gospel). Gold ground, red border line, NO halos (owner rule). */
const BAPTIST: Look = {skin: '#C99A70', skinShade: '#A87C54', robe: '#7A5A3A', robeShade: '#5A4028', sleeves: 'normal', sleeveColor: '#7A5A3A',
  himation: '#4E6A3A', beard: 'long', beardColor: '#3A2A1E', hair: '#3A2A1E', hairStyle: 'long', face: {eyeShape: 'deep', nose: 'long', stache: 'droop', hollow: true}};
const ICONS: {look: Look; label: [string, string]; pose: string; hold?: boolean; turn?: number}[] = [
  {look: CHRIST, label: ['IC', 'XC'], pose: 'iconBlessing', hold: true},
  {look: THEOTOKOS, label: ['ΜΡ', 'ΘΥ'], pose: 'orans', turn: 0.3},
  {look: BAPTIST, label: ['Ο ΑΓ.', 'ΙΩΑΝΝΗΣ'], pose: 'iconBlessing', turn: -0.3},
  {look: NICHOLAS, label: ['Ο ΑΓ.', 'ΝΙΚΟΛΑΟΣ'], pose: 'iconBlessing', hold: true},
];
export const IconTextures: React.FC = () => {
  const f = useCurrentFrame();
  const ic = ICONS[Math.min(ICONS.length - 1, f)];
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.0, headStretch: [0.92, 1.08]}}>
      <AbsoluteFill style={{background: '#5A3A1E'}}>
        <svg viewBox="0 0 600 800" width={600} height={800}>
          <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E4C25A" /><stop offset="1" stopColor="#C9A23A" /></linearGradient></defs>
          <rect x={18} y={18} width={564} height={764} fill="url(#g)" />
          <rect x={30} y={30} width={540} height={740} fill="none" stroke="#9E2B22" strokeWidth={6} />
          <rect x={30} y={640} width={540} height={130} fill="#5E6E3E" />
          <Person look={ic.look} x={300} y={890} scale={0.92} t={2.0} seed={61 + f} expression="serene" pose={ic.pose as never} turn={ic.turn ?? 0}
            lookY={0.1} hold={ic.hold ? {r: <GospelHeld />} : undefined} />
          <text x={120} y={110} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={ic.label[0].length > 3 ? 30 : 64} fill="#9E2B22">{ic.label[0]}</text>
          <text x={480} y={110} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={ic.label[1].length > 3 ? 30 : 64} fill="#9E2B22">{ic.label[1]}</text>
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
