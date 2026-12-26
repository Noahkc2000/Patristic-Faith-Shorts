/* STAGE 7 (turned views): measuring rows. ONE person at seven angles, large, so every picture can be read from head to feet.
   `style` 'was' = the turned path as it stood before stage 7 (`yaw` + `yawStyle="clean"`); 'now' = the stage 7 way (`turned`).
   `shape` = the same row as black shapes. `zoom` 'head' = the heads only, close.
   Stills only. Used by no video. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LampstandStyle, LampRig} from '../../engine/Lampstand';
import {turnPerson, TURN_ANGLES} from './Stage7People';

const INK = '#1B1611', FONT = 'Montserrat, Arial, sans-serif';
export const ROW_W = 2520, ROW_H = 960, HEAD_H = 620;

export type TurnRowProps = {who?: string; style?: 'was' | 'now'; shape?: boolean; zoom?: 'full' | 'head'; angles?: number[]; t?: number; pose?: string; label?: boolean};

export const TurnRow: React.FC<TurnRowProps> = ({who = 'man', style = 'was', shape = false, zoom = 'full', angles = TURN_ANGLES, t = 2, label = true}) => {
  const P = turnPerson(who);
  const head = zoom === 'head';
  const H = head ? HEAD_H : ROW_H;
  const colW = ROW_W / angles.length;
  const sc = head ? 1.25 : 0.95;
  const footY = head ? (who === 'child' || who === 'girl' ? 865 : 1050) : 905;   // a child's head is lower: the close row is lifted to it
  return (
    <AbsoluteFill style={{backgroundColor: shape ? '#FFFFFF' : '#EDE3CC'}}>
      <svg width={ROW_W} height={H}>
        <defs>
          <filter id="s7black" x="-10%" y="-10%" width="120%" height="120%"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 60 -8" /></filter>
        </defs>
        {!shape && !head && <rect x={0} y={footY} width={ROW_W} height={H - footY} fill="#D8C9A6" />}
        <LampstandStyle people="2027" close={head}>
          {angles.map((a, c) => (
            <g key={a} filter={shape ? 'url(#s7black)' : undefined}>
              <LampRig {...P.rig} x={colW * (c + 0.5)} y={footY} scale={sc} t={t} seed={P.seed} holy={P.holy} weight={false} rim={false} shadow={!shape}
                {...(style === 'was' ? {yaw: a, yawStyle: 'clean' as const} : ({turned: a}))} />
            </g>
          ))}
        </LampstandStyle>
        {label && angles.map((a, c) => <text key={a} x={colW * (c + 0.5)} y={44} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill={INK}>{a}°</text>)}
        {label && <text x={20} y={H - 16} fontFamily={FONT} fontWeight={700} fontSize={26} fill={INK}>{P.name} · {style}</text>}
      </svg>
    </AbsoluteFill>
  );
};
