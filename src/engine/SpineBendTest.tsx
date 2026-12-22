/* QA sheet for BODIES THAT BEND (`spine` on Person; Ultra T06, 2026-12-18).
   page 0 = twelve poses, the first one the old stiff body for comparison.
   page 1 = the same twelve as BLACK SILHOUETTES: each pose must still be told apart from the stiff one with no detail.
   page 2 = motion: people standing and shifting their weight (hips lead, shoulders answer, nothing snaps).
   Stills:  GL=angle node tools/stills_multi.mjs out/ultra/t06 1 'SpineBendTest:30:{"page":0}' 'SpineBendTest:31:{"page":1}'
   Audit:   GL=angle node tools/probe_scene.mjs SpineBendTest --every 15 --props '{"page":0}' ; node tools/qa_rig.mjs out/qa/SpineBendTest_probe.json */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Person} from '../characters/Person';
import type {Look, Pose, SpinePose} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {PETER_GOSPEL, GALILEAN_WOMAN, FISHERMAN, JOHN_ELDER, PHARISEE, ZEALOT} from '../lore/loreCast';
import {LampstandStyle, LampRig, lampLook} from './Lampstand';
import {contrapposto, sideBend, chestTurn, bowHinge, spineAdd, idleStance, stanceAt} from './motion/Spine';

const INK = '#1B1611';
type P2 = [number, number];
type Cell = {name: string; look: Look; spine?: SpinePose; pose?: Pose; hands?: {l: P2; r: P2}; turn?: number; holy?: boolean; note?: string};
const REST_L: P2 = [-104, -218], REST_R: P2 = [104, -218];
const CELLS: Cell[] = [
  {name: '1 old stiff body', look: PETER_GOSPEL},
  {name: '2 weight on one leg', look: PETER_GOSPEL, spine: contrapposto(0.8, 'l')},
  {name: '3 the other leg, full', look: FISHERMAN, spine: contrapposto(1, 'r')},
  {name: '4 Christ: quiet (capped)', look: CHRIST, spine: contrapposto(1, 'l', {holy: true}), holy: true},
  {name: '5 shift, hand on heart', look: GALILEAN_WOMAN, spine: contrapposto(0.7, 'r'), pose: 'handOnHeart'},
  {name: '6 reaching to the side', look: FISHERMAN, spine: sideBend(16), hands: {l: REST_L, r: [226, -372]}},
  {name: '7 leaning on a staff hand', look: JOHN_ELDER, spine: spineAdd(sideBend(-9), {anchor: {l: true}}), hands: {l: [-150, -300], r: REST_R}},
  {name: '8 chest turned', look: PHARISEE, spine: spineAdd(chestTurn(34), contrapposto(0.4, 'r')), turn: 0.55, pose: 'explain'},
  {name: '9 a bow from the hips', look: ZEALOT, spine: bowHinge(32), pose: 'handOnHeart'},
  {name: '10 elder teaching (capped)', look: JOHN_ELDER, spine: contrapposto(1, 'l', {elder: true}), pose: 'teach'},
  {name: '11 pushed lean (1.4)', look: ZEALOT, spine: contrapposto(1.4, 'l')},
  {name: '12 shift + lean away', look: GALILEAN_WOMAN, spine: spineAdd(contrapposto(0.6, 'l'), sideBend(-8))},
];

const Sheet: React.FC<{silhouette?: boolean}> = ({silhouette}) => {
  const t = useCurrentFrame() / 30 + 2;
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={52} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={30} fill={INK}>
          {silhouette ? 'BODIES THAT BEND · silhouette test' : 'BODIES THAT BEND · twelve poses (1 = the old stiff body)'}
        </text>
        {/* a plumb line under each figure: where the middle of the feet is */}
        <LampstandStyle hands="classic">
          {CELLS.map((c, i) => {
            const col = i % 4, row = Math.floor(i / 4);
            const cx = 135 + col * 270, fy = 640 + row * 610;
            const sc = 0.5;
            return (
              <g key={i}>
                {!silhouette && <line x1={cx} y1={fy - 430} x2={cx} y2={fy + 6} stroke="#B33A2B" strokeWidth={2} strokeDasharray="8 8" opacity={0.55} />}
                <g style={silhouette ? {filter: 'brightness(0)'} : undefined}>
                  <LampRig x={cx} y={fy} scale={sc} t={t} seed={3 + i * 5} look={lampLook(c.look)} pose={c.pose ?? 'idle'} hands={c.hands} turn={c.turn}
                    holy={c.holy} spine={c.spine} weight={false} />
                </g>
                <text x={cx} y={fy + 44} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={16} fill={INK}>{c.name}</text>
              </g>
            );
          })}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};

/** page 2: weight moving from foot to foot. Left = the old rig's whole-body sway, the other three = the spine. */
const Motion: React.FC = () => {
  const t = useCurrentFrame() / 30;
  const keys = [{at: -1, side: 'l' as const, k: 0.8}, {at: 1.0, side: 'r' as const, k: 0.9}, {at: 3.4, side: 'l' as const, k: 0.6}, {at: 5.2, side: 'c' as const}];
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={54} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={30} fill={INK}>BODIES THAT BEND · weight shifts in motion</text>
        <LampstandStyle hands="classic">
          <LampRig x={270} y={880} scale={0.72} t={t} seed={3} look={lampLook(PETER_GOSPEL)} />
          <LampRig x={810} y={880} scale={0.72} t={t} seed={9} look={lampLook(PETER_GOSPEL)} spine={stanceAt(keys, t)} weight={false} />
          <LampRig x={270} y={1800} scale={0.72} t={t} seed={14} look={lampLook(FISHERMAN)} spine={idleStance(t + 20, 14, {every: 2.2})} weight={false} pose="talking" />
          <LampRig x={810} y={1800} scale={0.72} t={t} seed={21} look={lampLook(CHRIST)} holy spine={stanceAt(keys, t, {holy: true})} weight={false} />
        </LampstandStyle>
        {[['old: whole body sways', 270, 930], ['new: keyed shifts at 1.0 s, 3.4 s, 5.2 s', 810, 930], ['new: idle shifts while talking', 270, 1850], ['new: Christ, capped', 810, 1850]].map(([s, x, y]) => (
          <text key={String(s)} x={Number(x)} y={Number(y)} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={20} fill={INK}>{s}</text>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const Raw: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
    <svg width={1080} height={1920}>
      <LampstandStyle hands="classic">
        <Person x={300} y={1500} scale={1.5} t={3} seed={8} look={lampLook(PETER_GOSPEL)} spine={contrapposto(0.8, 'l')} roundShoulders />
        <LampRig x={800} y={1500} scale={1.5} t={3} seed={8} look={lampLook(PETER_GOSPEL)} spine={contrapposto(0.8, 'l')} weight={false} rim={false} />
      </LampstandStyle>
    </svg>
  </AbsoluteFill>
);
export const SpineBendTest: React.FC<{page?: number}> = ({page = 0}) => (page === 3 ? <Raw /> : page === 2 ? <Motion /> : <Sheet silhouette={page === 1} />);
