/* QA sheet (owner 2026-12-11, forgive v1 review: "the mustache looks like the face"): every bearded look of the current
   videos at front / smile / talking / 3/4 both ways, BEFORE (default rig) vs AFTER (opt-in face.clean).
   Composition `FaceHairTest`, input {clean: true|false}. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Expression, Look, Person} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {PETER_ICON, PAUL_ICON} from '../lore/loreCast';
import {DEBTOR, KING, LENDER, SERVANT} from '../forgive/ForgiveScenes';

const ROWS: [string, Look][] = [['DEBTOR', DEBTOR], ['LENDER', LENDER], ['KING', KING], ['SERVANT', SERVANT], ['CHRIST', CHRIST], ['PETER', PETER_ICON], ['PAUL', PAUL_ICON]];
const COLS: {label: string; expr: Expression; viseme?: string; turn?: number}[] = [
  {label: 'neutral', expr: 'neutral'}, {label: 'smile', expr: 'gentle'}, {label: 'talk', expr: 'neutral', viseme: 'C'},
  {label: '3/4 →', expr: 'gentle', turn: 0.55}, {label: '← 3/4', expr: 'concern', turn: -0.8},
];

export const FaceHairTest: React.FC<{clean?: boolean}> = ({clean = false}) => {
  const f = useCurrentFrame();
  const t = 1.2 + f / 30;
  const rh = 1920 / ROWS.length, cw = 1080 / COLS.length;
  return (
    <AbsoluteFill style={{background: '#E9DFC8'}}>
      <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {ROWS.map(([name, look], r) => {
            const lk = {...look, face: {...(look.face ?? {}), clean}} as Look;
            return COLS.map((c, i) => (
              <g key={`${r}_${i}`}>
                <clipPath id={`fh${r}_${i}`}><rect x={i * cw} y={r * rh} width={cw} height={rh} /></clipPath>
                <rect x={i * cw} y={r * rh} width={cw} height={rh} fill={(r + i) % 2 ? '#DCCFB4' : '#E6DAC0'} />
                <g clipPath={`url(#fh${r}_${i})`}>
                  <Person look={lk} x={i * cw + cw / 2} y={r * rh + rh * 0.5 + 0.62 * 560} scale={0.62} t={t} seed={7 + r} expression={c.expr}
                    viseme={c.viseme as never} turn={c.turn ?? 0} turnMode={c.turn ? 'threeQuarter' : undefined} hideBelow />
                </g>
                {i === 0 && <text x={8} y={r * rh + 26} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={22} fill="#16110C">{name}</text>}
                {r === 0 && <text x={i * cw + 8} y={rh - 8} fontFamily="Montserrat, Arial" fontWeight={700} fontSize={18} fill="#16110C">{c.label}</text>}
              </g>
            ));
          })}
          <text x={1072} y={1910} textAnchor="end" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={26} fill="#9E2B22">{clean ? 'AFTER (clean)' : 'BEFORE'}</text>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};

/* QA sheet (owner 2026-12-11): explicit hand targets with and without `elbowsAtSides`. Composition `ArmSideTest`. */
const ARM_SETS: [string, [number, number], [number, number], string][] = [
  ['p112', [-112, -262], [112, -262], 'palmUp'], ['p100', [-100, -270], [100, -270], 'palmUp'], ['m128', [-128, -258], [128, -258], 'palmUp'],
  ['m128 open', [-128, -258], [128, -258], 'open'], ['w150', [-150, -266], [150, -266], 'palmUp'], ['king r168', [-104, -218], [168, -262], 'palmUp'],
];
export const ArmSideTest: React.FC = () => {
  const f = useCurrentFrame();
  const t = 1.2 + f / 30;
  return (
    <AbsoluteFill style={{background: '#E9DFC8'}}>
      <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {ARM_SETS.map(([n, l, r, hs], i) => [false, true].map((on, j) => (
            <g key={`${i}_${j}`}>
              <rect x={j * 540} y={i * 320} width={540} height={320} fill={(i + j) % 2 ? '#DCCFB4' : '#E6DAC0'} />
              <clipPath id={`as${i}_${j}`}><rect x={j * 540} y={i * 320} width={540} height={320} /></clipPath>
              <g clipPath={`url(#as${i}_${j})`}>
                <Person look={{...DEBTOR}} x={j * 540 + 270} y={i * 320 + 160 + 0.5 * 360} scale={0.5} t={t} seed={5} expression="concern"
                  hands={{l, r}} handShape={{l: hs as never, r: hs as never}} elbowsAtSides={on} />
              </g>
              <text x={j * 540 + 10} y={i * 320 + 28} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={22} fill="#16110C">{n} {on ? '· elbowsAtSides' : '· old'}</text>
            </g>
          )))}
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};

/* QA sheet (owner 2026-12-11: "make the characters' eye sizes look realistic when a character rotates their head"):
   the same heads at five turns, OLD eye scaling vs the opt-in physical foreshortening (CharacterStyleContext eyeTurn).
   Composition `EyeTurnTest`, input {physical: true|false, slide: true|false}. */
const EYE_ROWS: [string, Look][] = [['DEBTOR', DEBTOR], ['KING', KING], ['CHRIST', CHRIST], ['PETER', PETER_ICON], ['PAUL', PAUL_ICON]];
const EYE_TURNS = [-0.8, -0.45, 0, 0.45, 0.8];
export const EyeTurnTest: React.FC<{physical?: boolean; slide?: boolean}> = ({physical = false, slide = false}) => {
  const f = useCurrentFrame();
  const t = 1.2 + f / 30;
  const rh = 1920 / EYE_ROWS.length, cw = 1080 / EYE_TURNS.length;
  return (
    <AbsoluteFill style={{background: '#E9DFC8'}}>
      <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: physical ? 'physical' : undefined}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {EYE_ROWS.map(([name, look], r) => EYE_TURNS.map((tn, i) => (
            <g key={`${r}_${i}`}>
              <clipPath id={`et${r}_${i}`}><rect x={i * cw} y={r * rh} width={cw} height={rh} /></clipPath>
              <rect x={i * cw} y={r * rh} width={cw} height={rh} fill={(r + i) % 2 ? '#DCCFB4' : '#E6DAC0'} />
              <g clipPath={`url(#et${r}_${i})`}>
                <Person look={{...look, face: {...(look.face ?? {}), clean: true}} as Look} x={i * cw + cw / 2} y={r * rh + rh * 0.52 + 0.7 * 560} scale={0.7} t={t} seed={7 + r}
                  expression="neutral" turn={tn} turnMode={slide ? undefined : 'threeQuarter'} lookX={tn * 0.6} hideBelow />
              </g>
              {i === 0 && <text x={8} y={r * rh + 26} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={22} fill="#16110C">{name}</text>}
              {r === 0 && <text x={i * cw + 8} y={rh - 8} fontFamily="Montserrat, Arial" fontWeight={700} fontSize={18} fill="#16110C">turn {tn}</text>}
            </g>
          )))}
          <text x={1072} y={1910} textAnchor="end" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={26} fill="#9E2B22">{physical ? 'AFTER (physical eyes)' : 'BEFORE'}{slide ? ' · slide' : ' · 3/4'}</text>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
