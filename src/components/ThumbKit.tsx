import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C} from '../theme';
import {CharacterStyleContext} from '../characters/Person';

/* THE CHANNEL THUMBNAIL KIT — use for EVERY thumbnail (owner 2026-12-04: "an engaging thumbnail which I want every time").
   Recipe: .claude/skills/apostolic-shorts/references/THUMBNAILS.md. Pieces:
   <ThumbFrame text={<ThumbText lead="NEWBORN." keyWord="ALMIGHTY?" />}> …picture… (≤ 3 words) </ThumbFrame>
   - ThumbFrame: 1080x1920, storybook character style, the gold three-bar cross mark top-left, picture then text on top.
   - ThumbText: 2 short lines in Montserrat ExtraBold caps with a thick black outline — lead-in white, the KEY word huge in
     caption yellow #FFD93B — in the top third (y ≈ 230–620), so faces sit below it.
   - ThumbVignette: hue-neutral dark edges (never tints skin). */
const INK = C.ink;
const T: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 24, right: 24, lineHeight: 0.98};
export const ThumbMark: React.FC = () => (
  <g transform="translate(92 150) scale(0.9)">
    <rect x={-8} y={-70} width={16} height={150} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-26} y={-56} width={52} height={12} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-44} y={-24} width={88} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
    <rect x={-32} y={34} width={64} height={12} fill={C.gold} stroke={INK} strokeWidth={4} transform="rotate(-18 0 40)" />
  </g>
);
export const ThumbVignette: React.FC<{cx?: number; cy?: number; k?: number}> = ({cx = 0.5, cy = 0.62, k = 0.7}) => (
  <g><defs><radialGradient id="tkv" cx={cx} cy={cy} r="0.8"><stop offset="0.4" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={k} /></radialGradient></defs><rect width={1080} height={1920} fill="url(#tkv)" /></g>
);
export const ThumbText: React.FC<{lead: string; keyWord: string; leadSize?: number; keySize?: number; top?: number}> = ({lead, keyWord, leadSize = 112, keySize = 230, top = 230}) => (
  <>
    <div style={{...T, top, fontSize: leadSize, color: '#FFFFFF', WebkitTextStroke: '17px #000', whiteSpace: 'pre'}}>{lead}</div>
    <div style={{...T, top: top + leadSize * lead.split('\n').length + 10, fontSize: keySize, color: '#FFD93B', WebkitTextStroke: '24px #000', letterSpacing: -4, whiteSpace: 'pre'}}>{keyWord}</div>
  </>
);
export const ThumbFrame: React.FC<{children: React.ReactNode; text: React.ReactNode}> = ({children, text}) => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#000'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}<ThumbMark /></svg>
      {text}
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
