/* QA sheet for the NATURAL ARM solver (`armSolve="natural"` on Person, on by default in LampRig; Ultra T09, 2026-12-18).
   In every pair the LEFT figure uses the old solve and the RIGHT one the natural solve. Same pose, same look, same time.
   Check it with the rig audit:
     GL=angle node tools/probe_scene.mjs ArmSolverTest --every 15 --props '{"page":0}'
     node tools/qa_rig.mjs out/qa/ArmSolverTest_probe.json --evidence 6
   Right-hand figures must have no FAIL. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {Look, Pose} from '../characters/Person';
import {PETER_GOSPEL, GALILEAN_WOMAN, FISHERMAN, JOHN_ELDER, PHARISEE} from '../lore/loreCast';
import {LampstandStyle, LampRig, lampLook} from './Lampstand';

const INK = '#1B1611';
type P2 = [number, number];
type Cell = {name: string; look: Look; pose?: Pose; hands?: {l: P2; r: P2}; shape?: {l?: 'relaxed' | 'open' | 'palmUp' | 'fist' | 'grip'; r?: 'relaxed' | 'open' | 'palmUp' | 'fist' | 'grip'}};
const REST_L: P2 = [-104, -218];
const PAGES: Cell[][] = [
  [
    {name: 'pose staff', look: FISHERMAN, pose: 'staff'},
    {name: 'pose spear', look: PETER_GOSPEL, pose: 'spear'},
    {name: 'pose book', look: JOHN_ELDER, pose: 'book'},
    {name: 'pose praying', look: GALILEAN_WOMAN, pose: 'praying'},
    {name: 'pose hold', look: FISHERMAN, pose: 'hold'},
    {name: 'pose scroll', look: PHARISEE, pose: 'scroll'},
    {name: 'pose thinkChin', look: PETER_GOSPEL, pose: 'thinkChin'},
    {name: 'pose handOnHeart', look: GALILEAN_WOMAN, pose: 'handOnHeart'},
  ],
  [
    {name: 'pose writing', look: PHARISEE, pose: 'writing'},
    {name: 'pose teach', look: JOHN_ELDER, pose: 'teach'},
    {name: 'pose explain', look: PETER_GOSPEL, pose: 'explain'},
    {name: 'pose talking', look: FISHERMAN, pose: 'talking'},
    {name: 'hands: knuckles to the chin', look: PETER_GOSPEL, hands: {l: REST_L, r: [14, -432]}, shape: {r: 'fist'}},
    {name: 'hands: target ACROSS the face', look: FISHERMAN, hands: {l: REST_L, r: [-70, -566]}, shape: {r: 'open'}},
    {name: 'hands: close in by the shoulder', look: GALILEAN_WOMAN, hands: {l: REST_L, r: [112, -372]}, shape: {r: 'grip'}},
    {name: 'hands: both low at the belt', look: JOHN_ELDER, hands: {l: [-22, -252], r: [26, -246]}},
  ],
];

/** page 2 = MOTION: poses changing and a hand swept through the body and the face. Probe it every frame and check that no
 *  elbow or hand jumps (`node tools/qa_rig.mjs … --jumps`). */
const SWEEP_POSES: [number, Pose][] = [[0, 'idle'], [0.5, 'staff'], [1.2, 'thinkChin'], [1.9, 'handOnHeart'], [2.6, 'book'], [3.3, 'praying'], [4.0, 'spear'], [4.7, 'idle']];
const Motion: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const a = t * 1.5;
  const sweep = (cx: number, cy: number, rx: number, ry: number, ph: number): P2 => [cx + rx * Math.cos(a + ph), cy + ry * Math.sin(a + ph)];
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={54} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={30} fill={INK}>ARM SOLVER · motion (natural)</text>
        <LampstandStyle hands="classic">
          <LampRig x={270} y={860} scale={0.7} t={t} seed={3} look={lampLook(PETER_GOSPEL)} poses={SWEEP_POSES} />
          <LampRig x={810} y={860} scale={0.7} t={t} seed={9} look={lampLook(GALILEAN_WOMAN)} hands={{l: REST_L, r: sweep(40, -400, 170, 190, 0)}} handShape={{r: 'open'}} />
          <LampRig x={270} y={1780} scale={0.7} t={t} seed={14} look={lampLook(FISHERMAN)} hands={{l: sweep(-60, -330, 120, 90, 1), r: sweep(60, -330, 120, 90, 2.6)}} />
          <LampRig x={810} y={1780} scale={0.7} t={t} seed={21} look={lampLook(JOHN_ELDER)} hands={{l: REST_L, r: sweep(110, -470, 150, 60, 0.5)}} handShape={{r: 'open'}} />
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};

export const ArmSolverTest: React.FC<{page?: number}> = ({page = 0}) => {
  const t = useCurrentFrame() / 30 + 2;
  if (page === 2) return <Motion />;
  const cells = PAGES[page % PAGES.length];
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={54} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={30} fill={INK}>ARM SOLVER · left of each pair = old · right = natural</text>
        <line x1={540} y1={80} x2={540} y2={1900} stroke={INK} strokeOpacity={0.25} strokeWidth={2} />
        <LampstandStyle hands="classic">
          {cells.map((c, i) => {
            const col = i % 2, row = Math.floor(i / 2);
            const cx = 270 + col * 540, y = 500 + row * 455;
            const common = {y, scale: 0.5, t, seed: 3 + i * 5 + page * 17, turn: 0, pose: c.pose, hands: c.hands, handShape: c.shape, look: lampLook(c.look)};
            return (
              <React.Fragment key={c.name}>
                <text x={cx} y={y - 372} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={22} fill={INK}>{c.name}</text>
                <text x={cx - 125} y={y + 26} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontSize={16} fill="#8E2A22">old</text>
                <text x={cx + 125} y={y + 26} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontSize={16} fill="#1F5A32">natural</text>
                <LampRig {...common} x={cx - 125} armSolve={undefined} elbowsAtSides={false} />
                <LampRig {...common} x={cx + 125} />
              </React.Fragment>
            );
          })}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
