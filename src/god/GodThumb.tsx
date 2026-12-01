import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Person, CharacterStyleContext} from '../characters/Person';
import {CHRIST_CROSS, DivineLight, OrthodoxCross} from './GodProps';

/* Signature thumbnail format (see CLAUDE.md): one face in one warm light, an honest question with the key word in yellow,
   the small gold three-bar cross top-left. */
const INK = C.ink;
const T: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 40, right: 40, lineHeight: 1.0};

export const GodThumb: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs><linearGradient id="gtBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120C10" /><stop offset="0.6" stopColor="#3A1E16" /><stop offset="1" stopColor="#1A100C" /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#gtBg)" />
        <g transform="translate(540 1380) scale(1.1) translate(-540 -1000)">
          <DivineLight x={540} y={1000} s={1.0} o={1.3} t={0.5} />
          <OrthodoxCross x={540} y={1820} s={1} />
          <Person look={CHRIST_CROSS} x={540} y={1590} scale={1.29} t={0.5} seed={61} pose="cross" eyesClosed={1} tilt={14} expression="repose" />
        </g>
        <g transform="translate(92 150) scale(0.9)">
          <rect x={-8} y={-70} width={16} height={150} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-26} y={-56} width={52} height={12} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-44} y={-24} width={88} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-32} y={34} width={64} height={12} fill={C.gold} stroke={INK} strokeWidth={4} transform="rotate(-18 0 40)" />
        </g>
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 65% at 50% 58%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <div style={{...T, top: 250, fontSize: 130, color: '#FFFFFF', WebkitTextStroke: '18px #000'}}>CAN GOD</div>
      <div style={{...T, top: 390, fontSize: 290, color: '#FFD93B', WebkitTextStroke: '26px #000'}}>DIE?</div>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
