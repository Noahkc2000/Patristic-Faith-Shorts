import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterRig} from '../engine/CharacterRig';
import {CharacterStyleContext, Look} from '../characters/Person';
import {CAST} from './unfCast';

/* QA sheet: every character of the unforgivable video at large size (hair, faces, dress). Composition `UnfLookSheet`. */
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const};

export const UnfLookSheet: React.FC<{names?: string[]; s?: number}> = ({names, s = 0.62}) => {
  const list = (names ?? Object.keys(CAST)).map((n) => [n, CAST[n]] as [string, Look]);
  const cols = 3, cw = 1080 / cols, rows = Math.ceil(list.length / cols), rh = 1920 / Math.max(rows, 3);
  return (
    <CharacterStyleContext.Provider value={STYLE}>
      <AbsoluteFill style={{background: '#C9B89A'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {list.map(([n, look], i) => {
            const cx = (i % cols) * cw + cw / 2, by = Math.floor(i / cols) * rh + rh - 20;
            return (
              <g key={n}>
                <CharacterRig look={look} x={cx} y={by + 220 * s} scale={s} t={1} seed={10 + i} shadow={false}
                  acting={[[-1, 'neutral']]} turn={0.25} turnMode="threeQuarter" aim={[0.2, 0]} viseme="X" />
                <rect x={cx - cw / 2} y={by - 4} width={cw} height={40} fill="#00000088" />
                <text x={cx} y={by + 26} textAnchor="middle" fontSize={26} fill="#fff" fontFamily="Montserrat" fontWeight={800}>{n}</text>
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

/* QA sheet: old hair vs the opt-in REAL hair (hairReal), front and 3/4, heads large. Composition `UnfHairTest`. */
export const UnfHairTest: React.FC<{names?: string[]}> = ({names = ['CHRIST', 'MAN', 'HELPER_A', 'DEBTOR']}) => {
  const s = 0.9, cw = 360, rh = 1920 / names.length;
  const cols: [string, boolean, number][] = [['old', false, 0], ['real', true, 0], ['real 3/4', true, 0.55]];
  return (
    <CharacterStyleContext.Provider value={STYLE}>
      <AbsoluteFill style={{background: '#C9B89A'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {names.map((n, r) => cols.map(([lab, real, turn], c) => {
            const look = {...CAST[n], hairReal: real} as Look;
            const x0 = c * cw, y0 = r * rh, id = `hc${r}_${c}`;
            return (
              <g key={id}>
                <clipPath id={id}><rect x={x0} y={y0} width={cw} height={rh} /></clipPath>
                <g clipPath={`url(#${id})`}>
                  <CharacterRig look={look} x={x0 + cw / 2} y={y0 + rh + 300} scale={s} t={1} seed={10 + r} shadow={false}
                    acting={[[-1, 'neutral']]} turn={turn} turnMode="threeQuarter" aim={[turn * 0.4, 0]} viseme="X" />
                </g>
                <rect x={x0} y={y0} width={cw} height={rh} fill="none" stroke="#0006" strokeWidth={2} />
                <text x={x0 + 12} y={y0 + 34} fontSize={26} fill="#000" fontFamily="Montserrat" fontWeight={800}>{n} · {lab}</text>
              </g>
            );
          }))}
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

/* QA sheet (2026-12-14): OLD vs NEW — boxy vs round shoulders, and back-of-hand vs palmOut on raised / "stop" / face hands.
   Composition `UnfShoulderHandTest`. */
type Row = {n: string; lab: string; hands?: {l: [number, number]; r: [number, number]}; shape?: {l?: 'open' | 'relaxed'; r?: 'open' | 'relaxed'}; free?: boolean};
const ROWS: Row[] = [
  {n: "MAN", lab: "rest"},
  {n: "CHRIST", lab: "explain", hands: {l: [-104, -218], r: [168, -300]}, shape: {r: "open"}},
  {n: 'MAN', lab: 'cheer', hands: {l: [-168, -628], r: [170, -640]}, shape: {l: 'open', r: 'open'}, free: true},
  {n: 'PETER', lab: 'stop / deny', hands: {l: [-120, -400], r: [128, -404]}, shape: {l: 'open', r: 'open'}},
  {n: 'MAN', lab: 'hands to face', hands: {l: [-60, -540], r: [62, -540]}, shape: {l: 'open', r: 'open'}, free: true},
];
export const UnfShoulderHandTest: React.FC = () => {
  const s = 0.7, cw = 540, rh = 1920 / ROWS.length;
  return (
    <CharacterStyleContext.Provider value={STYLE}>
      <AbsoluteFill style={{background: '#C9B89A'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {ROWS.map((r, i) => [false, true].map((neu, c) => {
            const x0 = c * cw, y0 = i * rh, id = `sh${i}_${c}`;
            return (
              <g key={id}>
                <clipPath id={id}><rect x={x0} y={y0} width={cw} height={rh} /></clipPath>
                <g clipPath={`url(#${id})`}>
                  <CharacterRig look={CAST[r.n]} x={x0 + cw / 2} y={y0 + rh + 130} scale={s} t={1} seed={10 + i} shadow={false}
                    acting={[[-1, 'neutral']]} turn={0.15} turnMode="threeQuarter" aim={[0.1, 0]} viseme="X" autoPose={false}
                    hands={r.hands} handShape={r.shape} elbowsAtSides={!!r.hands && !r.free}
                    roundShoulders={neu} palmOut={neu && r.hands ? {l: true, r: true} : undefined} />
                </g>
                <rect x={x0} y={y0} width={cw} height={rh} fill="none" stroke="#0006" strokeWidth={2} />
                <text x={x0 + 12} y={y0 + 34} fontSize={26} fill="#000" fontFamily="Montserrat" fontWeight={800}>{r.n} · {r.lab} · {neu ? 'NEW' : 'old'}</text>
              </g>
            );
          }))}
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};
