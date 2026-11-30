import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from './theme';
import {FaceStyle, Person} from './characters/Person';
import {AUGUSTINE, ISRAELITE_CHILD, ISRAELITE_WOMAN, NOAH} from './characters/cast';

/** Concept sheet: the same four people in five different face styles, for the owner to choose from. */
const ROWS: {label: string; sub: string; style: FaceStyle; white?: boolean}[] = [
  {label: 'A · CLASSIC (current)', sub: 'big white eyes, heavy brows', style: 'classic'},
  {label: 'B · FRIENDLY DOTS', sub: 'dot eyes, like the animals', style: 'dots'},
  {label: 'C · STORYBOOK', sub: 'glossy eyes, rosy cheeks', style: 'storybook'},
  {label: 'D · ICON-INSPIRED', sub: 'almond eyes, gentle', style: 'almond'},
  {label: 'E · STICK-FIGURE HYBRID', sub: 'white faces, dot eyes', style: 'dots', white: true},
];
const CAST = [
  {look: NOAH, name: 'Noah', e: 'neutral' as const, s: 0.3},
  {look: ISRAELITE_WOMAN, name: 'Mother', e: 'smile' as const, s: 0.3},
  {look: ISRAELITE_CHILD, name: 'Child', e: 'awe' as const, s: 0.3},
  {look: AUGUSTINE, name: 'Augustine', e: 'serious' as const, s: 0.3},
];

export const FaceStyles: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps;
  return (
    <AbsoluteFill style={{background: '#F6EFE0'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <text x={540} y={80} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={50} fill={C.blue}>CHARACTER STYLE OPTIONS</text>
        {ROWS.map((r, ri) => {
          const y0 = 150 + ri * 355;
          return (
            <g key={r.label}>
              <rect x={30} y={y0} width={1020} height={335} rx={16} fill={ri % 2 ? '#EFE5CF' : '#FBF6EA'} stroke="#D8C9A8" strokeWidth={3} />
              <text x={54} y={y0 + 38} fontFamily={FONT.title} fontWeight={700} fontSize={28} fill={C.ink}>{r.label}</text>
              <text x={1026} y={y0 + 38} textAnchor="end" fontFamily={FONT.quote} fontStyle="italic" fontSize={26} fill="#6A5A44">{r.sub}</text>
              {CAST.map((c, ci) => (
                <Person
                  key={c.name}
                  look={r.white ? {...c.look, skin: '#FFFFFF', skinShade: '#E6E0D2'} : c.look}
                  faceStyle={r.style}
                  x={150 + ci * 255}
                  y={y0 + 322}
                  scale={c.s}
                  t={t}
                  seed={ri * 4 + ci}
                  expression={c.e}
                  pose="idle"
                />
              ))}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
