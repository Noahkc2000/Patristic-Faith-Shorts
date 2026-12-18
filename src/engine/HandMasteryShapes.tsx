/* QA sheet (mastery workstream 1, hands): every TRUE hand shape big, with a forearm stub, plus a roll sweep.
   props: {view: 'shapes' | 'roll'} */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TrueHand, TRUE_HANDS, TrueHandKind} from '../characters/HandModel';

const SKIN = '#E0A97E', SHADE = '#C98D66', INK = '#1B1611';
const KINDS = Object.keys(TRUE_HANDS) as TrueHandKind[];

const Stub: React.FC<{x: number; y: number; ang: number; w?: number}> = ({x, y, ang, w = 22}) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    <rect x={-150} y={-w} width={150} height={w * 2} fill="#7A4E8C" stroke={INK} strokeWidth={8} />
  </g>
);

export const HandMasteryShapes: React.FC<{view?: 'shapes' | 'roll'}> = ({view = 'shapes'}) => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{background: '#E8DDC6'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {view === 'shapes' && KINDS.map((k, i) => {
          const col = i % 3, row = Math.floor(i / 3);
          const cx = 90 + col * 360, cy = 90 + row * 370;
          const ang = k === 'pray' || k === 'bless' ? -90 : k === 'palmUp' || k === 'cup' ? 0 : 60;
          const hold = k === 'grip' ? <rect x={-9} y={-200} width={18} height={400} fill="#8A5A2B" stroke={INK} strokeWidth={4} />
            : k === 'tripod' || k === 'pinch' ? <line x1={-40} y1={70} x2={60} y2={-90} stroke="#C9A86A" strokeWidth={7} strokeLinecap="round" />
            : k === 'hook' ? <path d="M -90 -10 Q 0 -60 90 -10" fill="none" stroke="#6B4A2B" strokeWidth={8} /> : undefined;
          const wx = cx + (ang === 0 ? -10 : 60), wy = cy + (ang === -90 ? 230 : ang === 0 ? 120 : 40);
          return <g key={k}>
            <Stub x={wx} y={wy} ang={ang} />
            <TrueHand x={wx} y={wy} ang={ang} side={1} kind={k} skin={SKIN} shade={SHADE} L={150} t={t} uid={`s${i}`}>{hold}</TrueHand>
            <text x={cx + 90} y={cy - 30} fontSize={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={700}>{k}</text>
          </g>;
        })}
        {view === 'roll' && ['relaxed', 'fist', 'point', 'open'].map((k, r) => [0, 45, 90, 135, 180].map((roll, c) => (
          <g key={`${k}${roll}`}>
            <Stub x={120 + c * 210} y={200 + r * 440} ang={90} w={18} />
            <TrueHand x={120 + c * 210} y={200 + r * 440} ang={90} kind={k as TrueHandKind} opts={{roll}} skin={SKIN} shade={SHADE} L={140} t={t} uid={`r${r}${c}`} />
            <text x={120 + c * 210} y={40 + r * 440} fontSize={24} textAnchor="middle" fontFamily="Montserrat">{k} {roll}°</text>
          </g>
        )))}
      </svg>
    </AbsoluteFill>
  );
};
