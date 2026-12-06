/* QA / design sheets for the Stickman videos cast (not videos). Render: npx remotion still StickCast out/x.png */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Stick, EXPR, POSES, stickMetrics, type Expr, type Viseme} from './Stick';
import {CAST, WALT, ROSA, MURK, BENNY} from './cast';

const BG = 'linear-gradient(180deg,#F5EBDD 0%,#E9DCC8 100%)';
const Label: React.FC<{x: number; y: number; s?: number; children: React.ReactNode}> = ({x, y, s = 34, children}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={s} fill="#2A1F2E">{children}</text>
);

export const StickCast: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.2 + f / 30;
  const row1 = CAST.slice(0, 4), row2 = CAST.slice(4);
  const exprs: Expr[] = ['happy', 'curious', 'neutral', 'smug', 'determined', 'furious', 'proud'];
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Label x={540} y={90} s={54}>DOODLE FOLK — CAST v1</Label>
        {row1.map((L, i) => (
          <g key={L.name}>
            <Stick look={L} x={140 + i * 266} y={860} scale={0.62} t={t + i} seed={i + 2} expression={exprs[i]} pose={i === 1 ? 'wave' : i === 2 ? 'hips' : 'idle'} />
            <Label x={140 + i * 266} y={920}>{L.name}</Label>
          </g>
        ))}
        {row2.map((L, i) => (
          <g key={L.name}>
            <Stick look={L} x={190 + i * 350} y={1700} scale={0.7} t={t + i} seed={i + 9} expression={exprs[4 + i]} pose={i === 0 ? 'point' : i === 1 ? 'hips' : 'thumbsUp'} />
            <Label x={190 + i * 350} y={1770}>{L.name}</Label>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const StickExpressions: React.FC = () => {
  const names = Object.keys(EXPR) as Expr[];
  const looks = [WALT, ROSA, MURK, BENNY];
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Label x={540} y={70} s={46}>EXPRESSIONS (head close-ups)</Label>
        {names.map((n, i) => {
          const L = looks[i % looks.length];
          const cx = 140 + (i % 4) * 266, cy = 130 + Math.floor(i / 4) * 355;
          return (
            <g key={n}>
              <clipPath id={`xc${i}`}><rect x={cx - 132} y={cy - 10} width={264} height={286} rx={24} /></clipPath>
              <rect x={cx - 128} y={cy - 6} width={256} height={278} rx={22} fill="#FFFFFF" opacity={0.35} />
              <g clipPath={`url(#xc${i})`}>
                <Stick look={L} x={cx} y={cy + 150 - stickMetrics(L).headY * 0.95} scale={0.95} t={i % 3 === 0 ? 0.25 : 1.9} seed={i + 1} expression={n} shadow={false} pose={n === 'thinking' ? 'think' : n === 'cry' ? 'relaxed' : 'idle'} />
              </g>
              <Label x={cx} y={cy + 312} s={30}>{n}</Label>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const StickPoses: React.FC = () => {
  const names = Object.keys(POSES);
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Label x={540} y={60} s={46}>POSES</Label>
        {names.map((n, i) => {
          const cx = 95 + (i % 6) * 178, cy = 470 + Math.floor(i / 6) * 420;
          return (
            <g key={n}>
              <Stick look={i % 2 ? ROSA : WALT} x={cx} y={cy} scale={0.44} t={0.4} seed={i + 3} pose={n as keyof typeof POSES} expression="neutral" />
              <Label x={cx} y={cy + 40} s={26}>{n}</Label>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export const StickVisemes: React.FC = () => {
  const vs: Viseme[] = ['X', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  return (
    <AbsoluteFill style={{background: BG}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Label x={540} y={70} s={46}>MOUTHS (Rhubarb visemes)</Label>
        {vs.map((v, i) => {
          const cx = 180 + (i % 3) * 360, cy = 300 + Math.floor(i / 3) * 560;
          return (
            <g key={v}>
              <Stick look={i % 2 ? ROSA : MURK} x={cx} y={cy + 470} scale={0.95} t={0.4} seed={i} viseme={v} expression="neutral" />
              <Label x={cx} y={cy + 510} s={36}>{v}</Label>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
