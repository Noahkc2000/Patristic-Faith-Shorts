/* The rewind — "A day earlier": the night shift in the Birmingham hangar (AAIB 1/92: the windscreen was replaced
   ~27 h before the flight by the shift maintenance manager, who picked replacement bolts by matching them by eye at
   the parts carousel instead of checking the parts catalogue).
   Light: cold fluorescent strips overhead (one light, from above, slightly green-white); night sky through the door. */
import React from 'react';
import {Stick, snapK, INK} from '../../Stick';
import {MANAGER} from '../cast';
import {CameraRig} from '../../engine/CameraRig';
import {Motes} from '../../engine/DepthStage';
import {Bolt, WIN} from '../Aircraft';
import {Front} from './Cockpit';
import type {BeatProps} from '../../timeline';

type Pt = [number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const FLUO = '#E4F6EA';

/** hangar at night behind the nose: corrugated wall, trusses, fluorescent strips, the open door with night sky */
export const HangarBg: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-300} y={-300} width={1700} height={2600} fill="#1F2630" />
    {Array.from({length: 40}, (_, i) => <rect key={i} x={-300 + i * 44} y={-300} width={20} height={2600} fill="#252D38" />)}
    {/* open hangar door on the left: night sky + stars + far runway lights */}
    <rect x={-300} y={160} width={420} height={1200} fill="#0E1630" />
    {Array.from({length: 14}, (_, i) => <circle key={i} cx={-280 + ((i * 97) % 390)} cy={200 + ((i * 53) % 300)} r={2 + (i % 3)} fill="#FFFFFF" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={-250 + i * 80} cy={600} r={5} fill="#7FB2FF" opacity={0.8} />)}
    <rect x={110} y={160} width={18} height={1200} fill="#3A4452" />
    {/* roof trusses */}
    <path d="M -300 120 L 1400 120 M -300 250 L 1400 250" stroke="#3A4452" strokeWidth={14} />
    {Array.from({length: 18}, (_, i) => <path key={i} d={`M ${-300 + i * 100} 120 L ${-250 + i * 100} 250`} stroke="#3A4452" strokeWidth={8} />)}
    {/* fluorescent strips + their glow (the ONE light, from above) */}
    {[200, 540, 880].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={290} rx={260} ry={90} fill={FLUO} opacity={0.12} />
        <rect x={x - 130} y={276} width={260} height={22} rx={6} fill={FLUO} />
        <rect x={x - 140} y={270} width={280} height={8} fill="#4A5462" />
      </g>
    ))}
  </g>
);

/** a yellow maintenance work stand (platform + rail) in front of the nose */
const WorkStand: React.FC<{x: number; top: number; w?: number}> = ({x, top, w = 260}) => (
  <g>
    <rect x={x - w / 2} y={top} width={w} height={24} fill="#E2B33C" stroke={INK} strokeWidth={6} />
    {[x - w / 2 + 16, x + w / 2 - 16].map((lx) => <rect key={lx} x={lx - 9} y={top + 24} width={18} height={900} fill="#C9982C" stroke={INK} strokeWidth={5} />)}
    <path d={`M ${x - w / 2 + 16} ${top + 120} L ${x + w / 2 - 16} ${top + 320}`} stroke="#C9982C" strokeWidth={12} />
  </g>
);
/** the stand's front rail — drawn OVER the person's legs */
const StandRail: React.FC<{x: number; top: number; w?: number}> = ({x, top, w = 260}) => (
  <g>
    <rect x={x - w / 2} y={top - 110} width={w} height={14} rx={6} fill="#E2B33C" stroke={INK} strokeWidth={5} />
    <rect x={x - w / 2} y={top - 56} width={w} height={12} rx={6} fill="#E2B33C" stroke={INK} strokeWidth={5} />
    {[x - w / 2 + 6, x + w / 2 - 6].map((lx) => <rect key={lx} x={lx - 7} y={top - 110} width={14} height={112} fill="#E2B33C" stroke={INK} strokeWidth={4} />)}
  </g>
);

/** the new pane: thick glass with a dark edge strip and its ring of bolt holes */
const NewPane: React.FC<{off: Pt; rot?: number}> = ({off, rot = 0}) => {
  const pts = WIN.R.map(([x, y]) => [x + off[0], y + off[1]] as Pt);
  const cx = pts.reduce((a, p) => a + p[0], 0) / 4, cy = pts.reduce((a, p) => a + p[1], 0) / 4;
  const d = `M ${pts.map((p) => p.join(' ')).join(' L ')} Z`;
  const holes: Pt[] = [];
  for (let e = 0; e < 4; e++) {
    const a = pts[e], b = pts[(e + 1) % 4];
    for (let i = 0; i < 9; i++) {
      const k = (i + 0.5) / 9;
      const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
      holes.push([x + (cx - x) * 0.05, y + (cy - y) * 0.05]);
    }
  }
  return (
    <g transform={`rotate(${rot} ${cx} ${cy})`}>
      <path d={d} fill="#BFE0F4" opacity={0.55} stroke="#1C2128" strokeWidth={16} strokeLinejoin="round" />
      <path d={`M ${pts[0][0] + 60} ${pts[0][1] + 60} L ${pts[0][0] + 140} ${pts[0][1] + 40} L ${pts[3][0] + 60} ${pts[3][1] - 140} L ${pts[3][0] + 30} ${pts[3][1] - 160} Z`} fill="#FFFFFF" opacity={0.35} />
      {holes.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#4A515C" />)}
    </g>
  );
};

/** b04 — "A day earlier," — WHIP back in time: the night hangar, the jet on the ground, its captain's pane removed. */
export const B04Earlier: React.FC<BeatProps> = ({t, beat}) => (
  <CameraRig t={t} base={{x: 540, y: 900, z: 1.0}} drift={1}
    moves={[{kind: 'whip', t: beat.start, from: [1000, 900], to: [540, 900], dur: 0.26}, {kind: 'push', t0: beat.start + 0.26, t1: beat.end + 0.3, z0: 1.0, z1: 1.06}]}>
    <Front t={t} blown={1} sun={0.25} door={0} bg={<HangarBg t={t} />} />
    <WorkStand x={430} top={1200} />
    <NewPane off={[60, 190]} rot={6} />
    <Stick look={MANAGER} x={430} y={1200} scale={1} t={t} seed={17} id="mg4" snap expression="thinking" pose="hips" turn={0.4} lookX={0.8} lookY={-0.3} />
    <StandRail x={430} top={1200} />
    <rect x={-300} y={-300} width={1700} height={2600} fill="#0A1020" opacity={0.18} />
  </CameraRig>
);

/** b05 — "a manager replaces this windscreen." He lifts the new pane into the empty frame (lands on "replaces"). */
export const B05Replace: React.FC<BeatProps> = ({t, beat, w}) => {
  const k = snapK(t - w('replaces', beat.start) + 0.1, {mass: 0.6, stiffness: 60, damping: 9});
  const off: Pt = [60 * (1 - k), 190 * (1 - k)];
  const at = {x: 430, y: 1200, s: 1};
  const H = (p: Pt): Pt => [(p[0] + off[0] - at.x) / at.s, (p[1] + off[1] - at.y) / at.s];
  return (
    <CameraRig t={t} base={{x: 560, y: 900, z: 1.12}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.12, z1: 1.24, to: [600, 880]}]}>
      <Front t={t} blown={1} sun={0.25} door={0} bg={<HangarBg t={t} />} />
      <WorkStand x={430} top={1200} />
      <Stick look={MANAGER} x={at.x} y={at.y} scale={at.s} t={t} seed={17} id="mg5" snap expressions={[[beat.start, 'determined'], [w('windscreen', beat.start), 'content']]}
        hands={{l: H([566, 780]), r: H([574, 1010])}} handShape={{l: 'hold', r: 'hold'}} turn={0.5} lookX={0.8} lookY={-0.2} />
      <NewPane off={off} rot={6 * (1 - k)} />
      <StandRail x={430} top={1200} />
      <rect x={-300} y={-300} width={1700} height={2600} fill="#0A1020" opacity={0.15} />
    </CameraRig>
  );
};

// ───────── the stores: a parts carousel (left half of a 2160-wide world) + the parts-catalogue shelf (right half) ─────────
const Stores: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-100} y={-100} width={2400} height={2200} fill="#2B3A36" />
    <rect x={-100} y={1600} width={2400} height={500} fill="#4A4E52" />
    <path d="M -100 1600 L 2300 1600" stroke={INK} strokeWidth={6} />
    {[300, 900, 1500, 2000].map((x) => (
      <g key={x}>
        <ellipse cx={x} cy={170} rx={300} ry={110} fill={FLUO} opacity={0.12} />
        <rect x={x - 150} y={150} width={300} height={22} rx={6} fill={FLUO} />
      </g>
    ))}
    {/* the parts carousel: rows of small labelled drawers */}
    <rect x={600} y={440} width={470} height={1170} rx={10} fill="#5F6B73" stroke={INK} strokeWidth={7} />
    {Array.from({length: 9}, (_, r) => Array.from({length: 4}, (_, c) => {
      const x = 622 + c * 110, y = 462 + r * 124;
      return (
        <g key={`${r}-${c}`}>
          <rect x={x} y={y} width={96} height={108} rx={6} fill="#7D8A92" stroke={INK} strokeWidth={4} />
          <rect x={x + 14} y={y + 16} width={68} height={24} fill="#F1ECDD" stroke={INK} strokeWidth={2} />
          <rect x={x + 30} y={y + 70} width={36} height={12} rx={5} fill="#3A4046" />
        </g>
      );
    }))}
  </g>
);
/** the open drawer with its loose bolts (in front of the carousel) */
const OpenDrawer: React.FC = () => (
  <g>
    <path d="M 612 1074 L 740 1074 L 770 1150 L 600 1150 Z" fill="#8A969E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={600} y={1150} width={170} height={56} fill="#7D8A92" stroke={INK} strokeWidth={5} />
    {Array.from({length: 9}, (_, i) => <g key={i} transform={`rotate(${(i * 37) % 70 - 35} ${630 + (i % 5) * 26} ${1100 + Math.floor(i / 5) * 24})`}><rect x={620 + (i % 5) * 26} y={1096 + Math.floor(i / 5) * 24} width={26} height={8} rx={2} fill="#C4CAD2" stroke={INK} strokeWidth={2} /></g>)}
  </g>
);
const MGR = {x: 440, y: 1600, s: 1.4};
const mH = (p: Pt): Pt => [(p[0] - MGR.x) / MGR.s, (p[1] - MGR.y) / MGR.s];

/** b06 — "He matches the bolts by eye," — holds an old bolt up beside the drawer and squints at it. */
export const B06ByEye: React.FC<BeatProps> = ({t, beat, w}) => {
  const e = w('eye', beat.start);
  return (
    <CameraRig t={t} base={{x: 560, y: 1000, z: 1.12}} moves={[{kind: 'punch', t: e, to: [640, 960], z: 1.32}]}>
      <Stores t={t} />
      <Stick look={MANAGER} x={MGR.x} y={MGR.y} scale={MGR.s} t={t} seed={17} id="mg6" snap
        expressions={[[beat.start, 'thinking'], [e, 'skeptical']]} hands={{r: mH([700, 1000])}} handShape={{r: 'hold'}} pose="idle" lookX={0.75} lookY={0.05} />
      <g transform="rotate(-12 700 990)"><Bolt x={700} y={972} d={14} len={78} /></g>
      <OpenDrawer />
      <Motes t={t} n={18} color={FLUO} area={[0, 200, 1080, 1400]} o={0.4} />
    </CameraRig>
  );
};

/** b07 — "not from the manual. Close enough." The parts catalogue sits shut on its shelf → WHIP back: he shrugs. */
export const B07Manual: React.FC<BeatProps> = ({t, beat, w}) => {
  const c = w('close', beat.start);
  return (
    <CameraRig t={t} worldW={2160} base={{x: 1620, y: 960, z: 1.1}}
      moves={[{kind: 'push', t0: beat.start, t1: c - 0.2, z0: 1.1, z1: 1.3, to: [1620, 900]}, {kind: 'whip', t: c - 0.2, from: [1620, 900], to: [560, 960], dur: 0.24}, {kind: 'set', t: c + 0.05, x: 560, y: 960, z: 1.12}, {kind: 'push', t0: c + 0.05, t1: beat.end + 0.3, z0: 1.12, z1: 1.2, to: [520, 920]}]}>
      <Stores t={t} />
      {/* the shelf: binders, and the big parts catalogue, shut */}
      <rect x={1200} y={1060} width={860} height={26} fill="#6E5A44" stroke={INK} strokeWidth={6} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={1230 + i * 52} y={880 + (i % 2) * 20} width={44} height={180 - (i % 2) * 20} fill={['#8A3B32', '#33506E', '#5E6E3A', '#7A6A3A', '#3E3E52', '#6A3A5A'][i]} stroke={INK} strokeWidth={4} />)}
      <g transform="translate(1600 1060)">
        <rect x={-140} y={-420} width={300} height={420} rx={10} fill="#1E4A7A" stroke={INK} strokeWidth={8} />
        <rect x={-140} y={-420} width={40} height={420} fill="#163A60" stroke={INK} strokeWidth={6} />
        <rect x={-80} y={-340} width={210} height={130} fill="#F1ECDD" stroke={INK} strokeWidth={4} />
        <text x={25} y={-292} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="#1B2A44">PARTS</text>
        <text x={25} y={-250} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="#1B2A44">MANUAL</text>
        <text x={25} y={-222} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={18} fill="#4A5A70">BAC ONE-ELEVEN</text>
      </g>
      <Motes t={t} n={22} color={FLUO} seed={4} area={[1200, 500, 860, 700]} o={0.5} />
      {/* him, back at the carousel: a shrug on "close" */}
      <Stick look={MANAGER} x={MGR.x} y={MGR.y} scale={MGR.s} t={t} seed={17} id="mg7" snap
        expressions={[[beat.start, 'skeptical'], [c, 'content']]} poses={[[beat.start, 'idle'], [c, 'shrug']]} lookX={0} lookY={0} />
      <OpenDrawer />
      {t < c && <rect x={-100} y={-100} width={0} height={0} />}
    </CameraRig>
  );
};

export {clamp};
