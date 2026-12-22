/* QA sheet (mastery workstream 1, hands, 2026-12-17): OLD hands (left, `hands: 'defined'`) vs TRUE hands (right,
   `handModel: 'true'`) on real characters, for every common action. props: {page: 0 | 1 | 2, size?: number}
   page 0: rest · point · offer (palmUp) · stop (palmOut) · fist · staff (power grip)
   page 1: reed pen (tripod) · bucket (hook) · blessing (Christ) · praying · hand on a shoulder · woman offering (slender)
   page 2: size options at full body (old, 0.85, 1.0, 1.15) for a man, a woman and Goliath
   page 3: FINGER TIMING film strips (one column per frame at 30 fps): relaxed → fist (little finger first, thumb last),
           fist → open (thumb + index first, a small fan overshoot), open → point; and a live rig hand running the same plan */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Person} from '../characters/Person';
import {DAVID, GOLIATH, SAUL} from '../goliath/GoliathCast';
import {CHRIST} from '../characters/cast';
import {GALILEAN_WOMAN} from '../lore/loreCast';
import {ReedPenHeld} from '../props/Period1st';
import {GiantSpear} from '../goliath/GoliathSets';
import {TrueHand, TrueHandKind} from '../characters/HandModel';

const BASE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const, hands: 'defined' as const};
const INK = '#1B1611';
const Staff = () => <g><rect x={-7} y={-260} width={14} height={520} rx={5} fill="#8A5A2B" stroke={INK} strokeWidth={4} /></g>;
const Bucket = () => (
  <g>
    <path d="M -34 6 Q 0 -30 34 6" fill="none" stroke="#5A4630" strokeWidth={5} />
    <path d="M -40 40 L 40 40 L 32 112 L -32 112 Z" fill="#9A6A3A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -38 58 L 38 58 M -35 90 L 35 90" stroke="#6E4A28" strokeWidth={5} />
    <path d="M -34 6 L -40 40 M 34 6 L 40 40" stroke="#5A4630" strokeWidth={4} />
  </g>
);

type Cell = {label: string; render: () => React.ReactNode; view: string};
const P = (props: Partial<React.ComponentProps<typeof Person>>) => (t: number) =>
  <Person look={DAVID} x={0} y={0} t={t} seed={3} pose="idle" roundShoulders elbowsAtSides {...props} />;

const cells = (t: number): Cell[][] => [[
  {label: 'REST (arms hang)', view: '-260 -560 520 460', render: () => P({})(t)},
  {label: 'POINT', view: '-200 -620 600 520', render: () => P({pose: 'pointing'})(t)},
  {label: 'OFFER (palm up)', view: '-220 -600 560 500', render: () => P({hands: {l: [-104, -218], r: [168, -262]}, handShape: {r: 'palmUp'}})(t)},
  {label: 'STOP (palm out)', view: '-220 -660 560 500', render: () => P({pose: 'stop', palmOut: {r: true}})(t)},
  {label: 'FIST', view: '-220 -600 560 500', render: () => P({hands: {l: [-104, -218], r: [140, -300]}, handShape: {r: 'fist'}})(t)},
  {label: 'STAFF (power grip)', view: '-200 -620 560 520', render: () => P({hands: {l: [-104, -218], r: [172, -308]}, hold: {r: <Staff />}})(t)},
], [
  {label: 'REED PEN (tripod)', view: '-200 -600 520 460', render: () => P({hands: {l: [-76, -232], r: [66, -236]}, hold: {r: <ReedPenHeld s={1} />}, trueHand: {r: {kind: 'tripod'}}})(t)},
  {label: 'BUCKET (hook grip)', view: '-220 -560 560 500', render: () => P({hands: {l: [-104, -218], r: [112, -214]}, hold: {r: <Bucket />}, trueHand: {r: {kind: 'hook', gripD: 8}}})(t)},
  {label: 'BLESSING (IC XC)', view: '-300 -660 560 520', render: () => <Person look={CHRIST} x={0} y={0} t={t} seed={5} pose="iconBlessing" roundShoulders />},
  {label: 'PRAYING', view: '-220 -620 440 440', render: () => P({pose: 'praying'})(t)},
  {label: 'HAND ON A SHOULDER', view: '-120 -640 640 540', render: () => (
    <g>
      <g transform="translate(300 40) scale(0.94)"><Person look={SAUL} x={0} y={0} t={t} seed={9} pose="idle" roundShoulders flip /></g>
      <Person look={DAVID} x={0} y={0} t={t} seed={3} pose="idle" roundShoulders elbowsAtSides hands={{l: [-104, -218], r: [206, -326]}} trueHand={{r: {kind: 'rest', roll: 10}}} handShape={{r: 'open'}} />
    </g>)},
  {label: 'WOMAN OFFERING (slender)', view: '-220 -600 560 500', render: () => <Person look={GALILEAN_WOMAN} x={0} y={0} t={t} seed={4} pose="idle" roundShoulders elbowsAtSides
    hands={{l: [-124, -260], r: [124, -260]}} handShape={{l: 'palmUp', r: 'palmUp'}} trueHand={{l: {slender: true, size: 0.93}, r: {slender: true, size: 0.93}}} />},
]];

/** `flesh` (2026-12-21): pages 0 and 1 show the TRUE hands on the left and the FLESH look on the right (skill real-hands) */
export const HandMasteryTest: React.FC<{page?: number; size?: number; flesh?: boolean}> = ({page = 0, size = 1, flesh = false}) => {
  const t = useCurrentFrame() / 30 + 1;
  if (page === 3) {
    const strips: [TrueHandKind, TrueHandKind, string][] = [['relaxed', 'fist', 'CLOSE: relaxed → fist'], ['fist', 'open', 'OPEN: fist → open'], ['open', 'point', 'open → point']];
    const frames = [0, 1, 2, 3, 4, 5, 6, 8, 10];
    // live: the plan runs on the comp clock (frame 0 = relaxed, 15 = fist, 40 = open, 65 = point)
    const plan: [number, TrueHandKind][] = [[0, 'relaxed'], [0.5, 'fist'], [1.333, 'open'], [2.167, 'point']];
    const tc = t - 1;
    return (
      <AbsoluteFill style={{background: '#E8DDC6'}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {strips.map(([a, b, lab], r) => (
            <g key={r}>
              <text x={540} y={60 + r * 400} fontSize={34} textAnchor="middle" fontFamily="Montserrat" fontWeight={800}>{lab}</text>
              {frames.map((f, c) => (
                <g key={c}>
                  <TrueHand x={60 + c * 116} y={120 + r * 400} ang={90} kind={b} t={10 + f / 30} skin="#E0A87A" shade="#B5795080" L={105}
                    opts={{plan: [[0, a], [10, b]], life: false, roll: 30}} uid={`st${r}${c}`} />
                  <text x={60 + c * 116} y={380 + r * 400} fontSize={24} textAnchor="middle" fontFamily="Montserrat" fontWeight={700}>f{f}</text>
                </g>
              ))}
            </g>
          ))}
          <text x={540} y={1260} fontSize={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={800}>LIVE: relaxed → fist (f15) → open (f40) → point (f65)</text>
          <svg x={140} y={1280} width={800} height={620} viewBox="40 -420 260 200">
            <CharacterStyleContext.Provider value={{...BASE, handModel: 'true'}}>
              <Person look={DAVID} x={0} y={0} t={tc} seed={3} pose="idle" roundShoulders elbowsAtSides hands={{l: [-104, -218], r: [150, -300]}}
                trueHand={{r: {plan}}} />
            </CharacterStyleContext.Provider>
          </svg>
        </svg>
      </AbsoluteFill>
    );
  }
  if (page === 2) {
    const opts: [string, number | null][] = [['OLD', null], ['0.85', 0.85], ['1.0', 1.0], ['1.15', 1.15]];
    return (
      <AbsoluteFill style={{background: '#E8DDC6'}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {[DAVID, GALILEAN_WOMAN, GOLIATH].map((look, r) => opts.map(([lab, s], c) => (
            <g key={`${r}${c}`}>
              <svg x={c * 270} y={r * 640} width={270} height={620} viewBox="-230 -800 460 1060">
                <CharacterStyleContext.Provider value={{...BASE, handModel: s === null ? undefined : 'true', handSize: s ?? 1, ...(flesh && c >= 2 ? {handLook: 'flesh' as const, handStock: 1.16} : {})}}>
                  <Person look={look} x={0} y={0} t={t} seed={3 + r} pose={r === 2 ? 'spear' : 'idle'} roundShoulders elbowsAtSides
                    hands={r === 2 ? {l: [-112, -250], r: [128, -330]} : {l: [-104, -218], r: [150, -270]}} handShape={r === 2 ? undefined : {r: 'palmUp'}}
                    hold={r === 2 ? {r: <GiantSpear up={760} down={300} />} : undefined} trueHand={r === 1 ? {l: {slender: true}, r: {slender: true}} : undefined} />
                </CharacterStyleContext.Provider>
              </svg>
              <text x={c * 270 + 135} y={r * 640 + 40} fontSize={30} textAnchor="middle" fontFamily="Montserrat" fontWeight={800}>{flesh ? (c < 2 ? 'BEFORE' : 'NOW') : lab}</text>
            </g>
          )))}
        </svg>
      </AbsoluteFill>
    );
  }
  const rows = cells(t)[page] ?? [];
  return (
    <AbsoluteFill style={{background: '#E8DDC6'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <text x={270} y={44} fontSize={34} textAnchor="middle" fontFamily="Montserrat" fontWeight={800}>{flesh ? 'BEFORE (true hands)' : 'OLD (defined)'}</text>
        <text x={810} y={44} fontSize={34} textAnchor="middle" fontFamily="Montserrat" fontWeight={800}>{flesh ? 'NOW (flesh look)' : 'TRUE HANDS'}</text>
        {rows.map((c, i) => (
          <g key={i}>
            {[false, true].map((tr) => (
              <svg key={String(tr)} x={tr ? 540 : 0} y={60 + i * 310} width={540} height={300} viewBox={c.view} preserveAspectRatio="xMidYMid meet">
                <CharacterStyleContext.Provider value={flesh ? {...BASE, handModel: 'true', handSize: size, ...(tr ? {handLook: 'flesh' as const, handStock: 1.16} : {})} : {...BASE, handModel: tr ? 'true' : undefined, handSize: size}}>{c.render()}</CharacterStyleContext.Provider>
              </svg>
            ))}
            <text x={540} y={60 + i * 310 + 26} fontSize={22} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fill="#5A3A20">{c.label}</text>
            <line x1={540} y1={60 + i * 310} x2={540} y2={60 + i * 310 + 300} stroke="#00000030" strokeWidth={2} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
