import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from './theme';
import {Expression, Person, Pose} from './characters/Person';
import {EGYPTIAN, EMPEROR, GREGORY, ISRAELITE_CHILD, ISRAELITE_ELDER, ISRAELITE_MAN, ISRAELITE_WOMAN, MONK, PAUL} from './characters/cast';
import {PaperAndVignette} from './components/Look';

const EXPRESSIONS: Expression[] = ['neutral', 'smile', 'surprised', 'serious', 'thinking', 'sad'];
const POSES: Pose[] = ['talking', 'pointing', 'scroll', 'writing', 'praying'];

/** Reference sheet: the monk's expressions and poses, plus the rest of the cast. */
export const CharacterSheet: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  const label = (x: number, y: number, s: string) => (
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={30} fill={C.ink}>{s}</text>
  );
  return (
    <AbsoluteFill style={{background: `linear-gradient(${C.parchment}, #E2D2AE)`}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <text x={540} y={90} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={54} fill={C.blue}>THE MONK · NARRATOR</text>
        {EXPRESSIONS.map((e, i) => (
          <g key={e}>
            <Person look={MONK} x={110 + (i % 3) * 430 - (i % 3) * 0} y={i < 3 ? 520 : 960} scale={0.5} expression={e} t={t} seed={i} talking={false} />
            {label(110 + (i % 3) * 430, i < 3 ? 560 : 1000, e)}
          </g>
        ))}
        {POSES.map((p, i) => (
          <g key={p}>
            <Person look={MONK} x={110 + i * 215} y={1380} scale={0.36} pose={p} expression={p === 'praying' ? 'serious' : 'smile'} t={t} seed={i + 3} talking={p === 'talking'} extra={p === 'scroll' ? ({l, r}) => <rect x={l[0]} y={l[1] - 40} width={r[0] - l[0]} height={80} fill={C.parchment} stroke={C.ink} strokeWidth={6} /> : undefined} />
            {label(110 + i * 215, 1420, p)}
          </g>
        ))}
        <text x={540} y={1490} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={40} fill={C.blue}>THE CAST</text>
        {[GREGORY, PAUL, ISRAELITE_ELDER, ISRAELITE_MAN, ISRAELITE_WOMAN, ISRAELITE_CHILD, EGYPTIAN, EMPEROR].map((lk, i) => (
          <Person key={i} look={lk} x={75 + i * 133} y={1880} scale={i === 5 ? 0.25 : 0.32} t={t} seed={i * 2} expression="neutral" />
        ))}
      </svg>
      <PaperAndVignette />
    </AbsoluteFill>
  );
};
