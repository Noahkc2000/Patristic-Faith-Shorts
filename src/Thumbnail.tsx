import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, DAY_SKY, FONT} from './theme';
import {CharacterStyleContext, Person} from './characters/Person';
import {PATRIARCH} from './characters/cast';
import {Cloud, Sky} from './props/Nature';
import {Sun} from './props/Sea';
import {Birds, Hills, PalmTree, Rock, SandRipples} from './props/Scenery';
import {Animal, Ark} from './ark/ArkProps';

/* Thumbnail / Shorts cover: the huge ark, its single glowing door, Noah small in front. Calm, intriguing, not clickbait. */
const Title: React.FC<{lines: string[]; x: number; y: number; size: number}> = ({lines, x, y, size}) => (
  <g>
    {lines.map((l, i) => (
      <text key={i} x={x} y={y + i * size * 1.08} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={size}
        fill={i === lines.length - 1 ? '#F2C94C' : '#FFFDF6'} stroke={C.ink} strokeWidth={size * 0.12} paintOrder="stroke" letterSpacing={2}>{l}</text>
    ))}
  </g>
);

const Scene: React.FC<{t: number}> = ({t}) => (
  <>
    <Sky top={DAY_SKY.top} mid={DAY_SKY.mid} bottom={DAY_SKY.bottom} horizon={1100} />
    <Sun x={880} y={760} r={52} />
    <Cloud x={220} y={760} s={1.3} color="#fff" light="#fff" seed={3} />
    <Cloud x={900} y={900} s={1.0} color="#fff" light="#fff" seed={4} />
    <Birds t={t} y={820} n={3} seed={1} />
    <Hills y={1110} amp={80} color="#C9B39C" shade="#A8927C" seed={2} />
    <Hills y={1170} amp={42} color="#D8BA8A" shade="#B89A6A" seed={5} />
    <PalmTree x={1020} y={1185} s={0.5} t={t} seed={1} />
    <rect x={-200} y={1200} width={1480} height={900} fill="#D9B987" />
    <SandRipples y0={1260} y1={1900} seed={1} />
    {/* warm light pouring out of the one door */}
    <defs><radialGradient id="th-door"><stop offset="0" stopColor="#FFE9A8" stopOpacity={0.95} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient></defs>
    <Ark x={420} y={1200} s={1.4} doorGlow={1} />
    <circle cx={630} cy={1060} r={330} fill="url(#th-door)" />
    <polygon points="540,1200 720,1200 1080,1460 880,1460" fill="#8B5A2B" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    <Animal kind="sheep" x={760} y={1290} s={0.75} flip t={t} walking={false} />
    <Animal kind="sheep" x={880} y={1380} s={0.85} flip t={t} seed={2} walking={false} />
    <Rock x={980} y={1840} s={1.2} />
    <Person look={PATRIARCH} x={230} y={1840} scale={0.82} t={0.35} seed={2} expression="awe" pose="idle" lookX={0.7} lookY={-0.6} turn={0.45} />
  </>
);

/** Vertical Shorts cover, 1080×1920. The scene sits lower so the text has open sky; text stays clear of YouTube's buttons. */
export const ThumbnailVertical: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#4F9BDB'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <rect x={0} y={0} width={1080} height={400} fill="#3F8FD6" />
        <g transform="translate(0 300)"><Scene t={2} /></g>
        <Title lines={['NOAH’S ARK HAD', 'ONE DOOR']} x={530} y={250} size={92} />
        <text x={530} y={470} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={56} fill="#FFFDF6" stroke={C.ink} strokeWidth={8} paintOrder="stroke">and it was never just a boat</text>
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);

/** Horizontal 1280×720 version: brand-blue panel with the text on the left, the ark and Noah on the right. */
export const ThumbnailWide: React.FC = () => (
  <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
    <AbsoluteFill style={{background: '#1F3A93'}}>
      <svg viewBox="0 0 1280 720" width={1280} height={720}>
        <g transform="translate(600 -420) scale(0.6)"><Scene t={2} /></g>
        <defs><linearGradient id="th-panel" x1="0" y1="0" x2="1" y2="0"><stop offset="0.8" stopColor="#1F3A93" /><stop offset="1" stopColor="#1F3A93" stopOpacity={0} /></linearGradient></defs>
        <rect x={0} y={0} width={700} height={720} fill="url(#th-panel)" />
        <Title lines={['NOAH’S ARK', 'HAD ONE DOOR']} x={320} y={300} size={56} />
        <text x={330} y={440} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={42} fill="#FFFDF6" stroke={C.ink} strokeWidth={7} paintOrder="stroke">never just a boat</text>
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
