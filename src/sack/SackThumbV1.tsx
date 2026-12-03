import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Person, CharacterStyleContext} from '../characters/Person';
import {KNIGHT} from './SackCast';

/* sack1204 thumbnail — signature format (src/moral/MoralThumb.tsx): ONE helmeted crusader face lit by firelight (warm light drawn
   BEHIND him, hue-neutral dark edges), eyes to the viewer, the red cross on his chest; "LOOTED BY" white + "CRUSADERS?" yellow;
   small gold three-bar cross top-left. No arrows, circles or shock faces. */
const INK = C.ink;
const TX: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 20, right: 20, lineHeight: 0.98};
export const SackThumb: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="sbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A0608" /><stop offset="0.6" stopColor="#2A1010" /><stop offset="1" stopColor="#5A1E0E" /></linearGradient>
          <radialGradient id="sgl" cx="0.72" cy="0.72" r="0.6"><stop offset="0" stopColor="#FF9A40" stopOpacity={0.8} /><stop offset="0.5" stopColor="#D2581E" stopOpacity={0.3} /><stop offset="1" stopColor="#D2581E" stopOpacity={0} /></radialGradient>
          <radialGradient id="sdk" cx="0.6" cy="0.62" r="0.75"><stop offset="0.4" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.7} /></radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#sbg)" />
        {[[880, 1500], [180, 1640], [980, 1180]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={260} ry={140} fill="#1A1012" opacity={0.6} />)}
        <rect width={1080} height={1920} fill="url(#sgl)" />
        <g transform="translate(540 2420) scale(2.25) translate(-540 -1760)">
          <Person look={KNIGHT(0)} x={540} y={1760} scale={1} t={1.3} seed={60} hideBelow expression="determined" pose="idle" lookX={0} lookY={0} turn={-0.06} />
        </g>
        {Array.from({length: 26}, (_, i) => <circle key={i} cx={(i * 397) % 1080} cy={900 + ((i * 613) % 1000)} r={3 + (i % 3) * 2} fill="#FFB050" opacity={0.7} />)}
        <rect width={1080} height={1920} fill="url(#sdk)" />
        <g transform="translate(92 150) scale(0.9)">
          <rect x={-8} y={-70} width={16} height={150} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-26} y={-56} width={52} height={12} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-44} y={-24} width={88} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-32} y={34} width={64} height={12} fill={C.gold} stroke={INK} strokeWidth={4} transform="rotate(-18 0 40)" />
        </g>
      </svg>
      <div style={{...TX, top: 250, fontSize: 130, color: '#FFFFFF', WebkitTextStroke: '18px #000'}}>LOOTED BY</div>
      <div style={{...TX, top: 420, fontSize: 140, color: '#FFD93B', WebkitTextStroke: '22px #000', letterSpacing: -4}}>CRUSADERS?</div>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
