import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Person, CharacterStyleContext, Pose, Expression} from '../characters/Person';
import {MONK} from '../characters/cast';
import {MODERN_MAN} from '../moral/MoralProps';

/* Check sheets that mirror the channel's reference sheets (.claude/skills/apostolic-shorts/references/01 + 02).
   Render: npx remotion still ExpressionSheet out/expr.png · npx remotion still GestureSheet out/gest.png */
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number]};
export const REF_EXPRESSIONS: Expression[] = ['neutral', 'serene', 'warm', 'joy', 'sad', 'grief', 'worried', 'afraid', 'shocked', 'angry', 'stern', 'disgust',
  'smug', 'curious', 'confused', 'ashamed', 'awe', 'prayerful', 'determined', 'realization'];
export const REF_GESTURES: Pose[] = ['idle', 'explain', 'pointing', 'shrug', 'thinkChin', 'welcome', 'orans', 'praying', 'handOnHeart', 'blessing', 'book', 'carry',
  'reachUp', 'reachDown', 'headInHands', 'handsToCheeks', 'recoil', 'stop', 'armsUp', 'comfort'];

export const ExpressionSheet: React.FC = () => (
  <CharacterStyleContext.Provider value={STYLE}>
    <AbsoluteFill style={{background: '#F7F1E6'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {REF_EXPRESSIONS.map((e, i) => {
          const cx = 135 + (i % 4) * 270, cy = 60 + Math.floor(i / 4) * 372;
          return (
            <g key={e}>
              <clipPath id={`ec${i}`}><rect x={cx - 130} y={cy} width={260} height={320} rx={18} /></clipPath>
              <rect x={cx - 130} y={cy} width={260} height={320} rx={18} fill="#fff" stroke="#DDD3C3" strokeWidth={3} />
              <g clipPath={`url(#ec${i})`}><Person look={MODERN_MAN} x={cx} y={cy + 760} scale={1.05} t={0.2} seed={3} expression={e} pose="idle" lookY={e === 'ashamed' || e === 'sad' ? 0.6 : e === 'awe' ? -0.6 : 0} /></g>
              <text x={cx} y={cy + 350} textAnchor="middle" fontSize={26} fontWeight={800} fontFamily="Montserrat, sans-serif">{e}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);

export const GestureSheet: React.FC = () => (
  <CharacterStyleContext.Provider value={STYLE}>
    <AbsoluteFill style={{background: '#F7F1E6'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {REF_GESTURES.map((p, i) => {
          const cx = 135 + (i % 4) * 270, cy = 30 + Math.floor(i / 4) * 378;
          return (
            <g key={p}>
              <rect x={cx - 130} y={cy} width={260} height={350} rx={18} fill="#fff" stroke="#DDD3C3" strokeWidth={3} />
              <Person look={i % 2 ? MONK : MODERN_MAN} x={cx} y={cy + 318} scale={0.4} t={1.3} seed={i} pose={p} />
              <text x={cx} y={cy + 342} textAnchor="middle" fontSize={22} fontWeight={800} fontFamily="Montserrat, sans-serif">{p}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
);
