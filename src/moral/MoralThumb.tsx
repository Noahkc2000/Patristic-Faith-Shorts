import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {Person, CharacterStyleContext} from '../characters/Person';
import {MONK} from '../characters/cast';
import {Flame} from './MoralProps';
import {ClayLampHeld} from './MoralBackgrounds';

/* SIGNATURE THUMBNAIL FORMAT (reuse for every video):
   1. One face, big and lit by ONE warm light (the storyteller monk, a saint, or Christ) — eyes to the viewer.
   2. One honest question or claim in 2 short lines: line 1 white, the key word line in yellow #FFD93B (same as the captions).
   3. Dark background with the cold/warm contrast of the video's colour script; one small symbol of the topic (here: the lamp —
      evil as the absence of light).
   4. A small gold three-bar cross in the top-left corner as the channel mark. No arrows, no red circles, no shock faces.
   5. Skin-hue protection: warm light is drawn BEHIND the face; darkness is a hue-neutral black mask. */
const INK = C.ink;
const T: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 30, right: 30, lineHeight: 0.98};

export const MoralThumb: React.FC = () => {
  const lamp = {x: 790, y: 1452, s: 1.6};
  const flame = {x: lamp.x - 82 * 1.35 * lamp.s, y: lamp.y + 30 * 1.35 * lamp.s};
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <defs>
            <linearGradient id="thBg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#101A28" /><stop offset="0.55" stopColor="#1E1610" /><stop offset="1" stopColor="#3A2410" /></linearGradient>
            <radialGradient id="thGlow" cx={flame.x / 1080} cy={(flame.y - 120) / 1920} r="0.62"><stop offset="0" stopColor="#FFC56A" stopOpacity={0.75} /><stop offset="0.45" stopColor="#E8A54B" stopOpacity={0.3} /><stop offset="1" stopColor="#E8A54B" stopOpacity={0} /></radialGradient>
            <radialGradient id="thDark" cx={(flame.x - 60) / 1080} cy={(flame.y - 260) / 1920} r="0.75"><stop offset="0.35" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.62} /></radialGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#thBg)" />
          {/* faint cell wall: stone courses */}
          {Array.from({length: 18}).map((_, r) => <line key={r} x1={0} y1={700 + r * 70} x2={1080} y2={700 + r * 70} stroke="#000" strokeWidth={3} opacity={0.25} />)}
          {/* warm lamplight BEHIND the monk */}
          <rect width={1080} height={1920} fill="url(#thGlow)" />
          {/* the storyteller: big, head-and-shoulders above his table, eyes to the viewer */}
          <g transform="translate(450 2270) scale(1.95) translate(-540 -1760)">
            <Person look={MONK} x={540} y={1760} scale={1} t={1.3} seed={21} hideBelow expression="solemn" pose="idle" lookX={0} lookY={0} turn={0.06} />
          </g>
          {/* the table and the clay lamp on it, its flame toward him */}
          <rect x={-20} y={1590} width={1120} height={400} fill="#3A2416" />
          <rect x={-20} y={1580} width={1120} height={24} fill="#6A4428" stroke={INK} strokeWidth={6} />
          {[1660, 1740, 1830].map((y) => <path key={y} d={`M -20 ${y} Q 540 ${y - 12} 1100 ${y}`} stroke="#2A180C" strokeWidth={4} fill="none" opacity={0.7} />)}
          <ellipse cx={lamp.x - 40} cy={1592} rx={190} ry={16} fill="#000" opacity={0.35} />
          <g transform={`translate(${lamp.x} ${lamp.y - 15}) scale(${lamp.s})`}>
            <ClayLampHeld t={0.4} flame={<Flame x={0} y={0} s={0.85} t={0.4} o={1} glow={1.2} />} />
          </g>
          {/* hue-neutral darkness toward the edges */}
          <rect width={1080} height={1920} fill="url(#thDark)" />
          {/* channel mark: small gold three-bar cross */}
          <g transform="translate(92 150) scale(0.9)">
            <rect x={-8} y={-70} width={16} height={150} fill={C.gold} stroke={INK} strokeWidth={4} />
            <rect x={-26} y={-56} width={52} height={12} fill={C.gold} stroke={INK} strokeWidth={4} />
            <rect x={-44} y={-24} width={88} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
            <rect x={-32} y={34} width={64} height={12} fill={C.gold} stroke={INK} strokeWidth={4} transform="rotate(-18 0 40)" />
          </g>
        </svg>
        <div style={{...T, top: 235, fontSize: 116, color: '#FFFFFF', WebkitTextStroke: '17px #000'}}>WHO DECIDES<br />WHAT'S</div>
        <div style={{...T, top: 460, fontSize: 270, color: '#FFD93B', WebkitTextStroke: '26px #000', letterSpacing: -4}}>EVIL?</div>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
