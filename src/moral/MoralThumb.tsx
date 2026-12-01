import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Person, CharacterStyleContext} from '../characters/Person';
import {MONK} from '../characters/cast';
import {Lamplit} from '../ark/Signature';
import {OilLamp} from './MoralProps';

/* SIGNATURE THUMBNAIL FORMAT (reuse for every video):
   1. One face, big and lit by ONE warm light (the storyteller monk, a saint, or Christ) — eyes to the viewer.
   2. One honest question or claim in 2 short lines: line 1 white, the key word line in yellow #FFD93B (same as the captions).
   3. Dark background with the cold/warm contrast of the video's colour script; one small symbol of the topic.
   4. A small gold three-bar cross in the top-left corner as the channel mark. No arrows, no red circles, no shock faces. */
const INK = C.ink;
const T: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 40, right: 40, lineHeight: 1.0};

export const MoralThumb: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="thBg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#14202E" /><stop offset="0.5" stopColor="#1E1712" /><stop offset="1" stopColor="#3A2410" /></linearGradient>
          <radialGradient id="thGlow" cx="0.72" cy="0.62"><stop offset="0" stopColor="#FFC56A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFC56A" stopOpacity={0} /></radialGradient>
        </defs>
        <rect width={1080} height={1920} fill="url(#thBg)" />
        <rect width={1080} height={1920} fill="url(#thGlow)" />
        {/* the storyteller, lit from below by his lamp on the table */}
        <g transform="translate(470 2250) scale(1.55) translate(-540 -1760)">
          <Person look={MONK} x={540} y={1760} scale={1} t={1.3} seed={21} hideBelow expression="solemn" pose="hold" lookX={0.05} lookY={0} />
        </g>
        <rect x={-20} y={1640} width={1120} height={300} fill="#3A2416" />
        <rect x={-20} y={1632} width={1120} height={22} fill="#5A3A22" stroke={INK} strokeWidth={6} />
        <OilLamp x={790} y={1642} s={1.8} t={0.4} lit={1} glow={1.3} />
        <Lamplit lights={[{x: 900, y: 1480, r: 1000}]} darkness={0.5} warmth={0.45} />
        {/* channel mark: small gold three-bar cross */}
        <g transform="translate(92 150) scale(0.9)">
          <rect x={-8} y={-70} width={16} height={150} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-26} y={-56} width={52} height={12} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-44} y={-24} width={88} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
          <rect x={-32} y={34} width={64} height={12} fill={C.gold} stroke={INK} strokeWidth={4} transform="rotate(-18 0 40)" />
        </g>
      </svg>
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 65% at 55% 55%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />
      <div style={{...T, top: 250, fontSize: 108, color: '#FFFFFF', WebkitTextStroke: '16px #000'}}>WHO DECIDES<br />WHAT'S</div>
      <div style={{...T, top: 470, fontSize: 250, color: '#FFD93B', WebkitTextStroke: '24px #000'}}>EVIL?</div>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
