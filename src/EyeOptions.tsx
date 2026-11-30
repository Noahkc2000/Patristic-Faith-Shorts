import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, FONT} from './theme';
import {Expression, FaceStyle, Person} from './characters/Person';
import {AUGUSTINE, PATRIARCH, WOMAN_4C} from './characters/cast';

/** Eye options, as close-ups: the same three faces with five eye styles. */
const ROWS: {style: FaceStyle; a: string; b: string}[] = [
  {style: 'storybook', a: '1 · GLOSSY OVAL (current)', b: 'simplest, a little doll-like'},
  {style: 'iris', a: '2 · OVAL + BROWN IRIS', b: 'same shape, more alive'},
  {style: 'lidded', a: '3 · OVAL + SOFT EYELID', b: 'calm, natural, expressive'},
  {style: 'soft', a: '4 · SMALL ALMOND + IRIS', b: 'most realistic'},
  {style: 'almond', a: '5 · ICON ALMOND', b: 'like Byzantine icons'},
];
const COLS: {look: typeof PATRIARCH; e: Expression; name: string}[] = [
  {look: PATRIARCH, e: 'peaceful', name: 'Noah · peaceful'},
  {look: WOMAN_4C, e: 'smile', name: 'Woman · smile'},
  {look: AUGUSTINE, e: 'concern', name: 'Augustine · concern'},
];
export const EyeOptions: React.FC = () => {
  const t = 0.35; // a moment when nobody is blinking
  return (
    <AbsoluteFill style={{background: '#F6EFE0'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <text x={540} y={70} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={46} fill={C.blue}>EYE OPTIONS</text>
        {COLS.map((c, ci) => <text key={c.name} x={200 + ci * 340} y={120} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={26} fill="#6A5A44">{c.name}</text>)}
        {ROWS.map((r, ri) => {
          const y0 = 140 + ri * 352;
          return (
            <g key={r.a}>
              <rect x={20} y={y0} width={1040} height={340} rx={14} fill={ri % 2 ? '#EFE5CF' : '#FBF6EA'} stroke="#D8C9A8" strokeWidth={3} />
              <clipPath id={`eo${ri}`}><rect x={20} y={y0 + 52} width={1040} height={288} rx={14} /></clipPath>
              <text x={44} y={y0 + 38} fontFamily={FONT.title} fontWeight={700} fontSize={27} fill={C.ink}>{r.a}</text>
              <text x={1036} y={y0 + 38} textAnchor="end" fontFamily={FONT.quote} fontStyle="italic" fontSize={24} fill="#6A5A44">{r.b}</text>
              <g clipPath={`url(#eo${ri})`}>
                {COLS.map((c, ci) => (
                  <Person key={ci} look={c.look} faceStyle={r.style} headScale={1.12} headStretch={[0.9, 1.1]} x={200 + ci * 340} y={y0 + 192 + 0.95 * 584} scale={0.95} t={t} seed={ri * 3 + ci} expression={c.e} pose="idle" />
                ))}
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
