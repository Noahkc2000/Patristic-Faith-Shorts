/* QA sheet for src/engine: every acting preset on a real character (settled 0.6 s after its cue), then the reverence-guarded
   versions on Christ. Frame N shows the sheet at t = 0.6 + N/30 so a few frames show the life layers moving. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ActingPerson, Emotion} from './FacialActingController';
import {FISHERMAN, LoreStyle} from '../lore/loreCast';
import {CHRIST} from '../characters/cast';

const EMOS: Emotion[] = ['awe', 'conviction', 'shock', 'skepticism', 'grief', 'righteousAnger', 'fear', 'joy', 'confusion', 'exhaustion', 'humility', 'contempt'];
const HOLY: Emotion[] = ['righteousAnger', 'joy', 'shock', 'contempt'];
const Cell: React.FC<{i: number; label: string; children: React.ReactNode; w: number; h: number; cols: number; y0: number}> = ({i, label, children, w, h, cols, y0}) => {
  const x = (i % cols) * w, y = y0 + Math.floor(i / cols) * h;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={`c${y0}_${i}`}><rect width={w} height={h} /></clipPath>
      <rect width={w} height={h} fill={i % 2 ? '#E9DFC8' : '#DED2B6'} />
      <g clipPath={`url(#c${y0}_${i})`}>{children}</g>
      <text x={w / 2} y={h - 14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={26} fill="#1B1611">{label}</text>
    </g>
  );
};
export const EngineTest: React.FC = () => {
  const t = 0.6 + useCurrentFrame() / 30;
  const W = 270, Hc = 380;
  return (
    <AbsoluteFill style={{background: '#1B1611'}}>
      <LoreStyle>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {EMOS.map((e, i) => (
            <Cell key={e} i={i} label={e.toUpperCase()} w={W} h={Hc} cols={4} y0={0}>
              <ActingPerson look={FISHERMAN} t={t} x={W / 2} y={690} scale={0.85} seed={i * 7} acting={[[-1, 'neutral'], [0, e]]} />
            </Cell>
          ))}
          {HOLY.map((e, i) => (
            <Cell key={`h${e}`} i={i} label={`CHRIST · ${e === 'righteousAnger' ? 'ZEAL' : e.toUpperCase()}`} w={W} h={Hc + 40} cols={4} y0={3 * Hc + 60}>
              <ActingPerson look={CHRIST} holy t={t} x={W / 2} y={710} scale={0.85} seed={i * 5 + 3} acting={[[-1, 'neutral'], [0, e]]} />
            </Cell>
          ))}
          <text x={540} y={3 * Hc + 44} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#E6C65C">REVERENCE GUARD (holy)</text>
        </svg>
      </LoreStyle>
    </AbsoluteFill>
  );
};
