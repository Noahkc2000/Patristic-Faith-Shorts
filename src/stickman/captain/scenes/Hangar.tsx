/* The rewind — "A day earlier": the night shift in the Birmingham hangar (AAIB 1/92: the windscreen was replaced
   ~27 h before the flight by the shift maintenance manager, who picked replacement bolts by matching them by eye at
   the parts carousel instead of checking the parts catalogue).
   Light: cold fluorescent strips overhead (one light, from above, slightly green-white); night sky through the door. */
import React from 'react';
import {Stick, snapK, INK, LIMB, Mitten} from '../../Stick';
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
    {/* v3 detail: a lit shift office on a mezzanine (right), a hoist on the roof beam, a reel of air hose, signs */}
    <rect x={800} y={330} width={320} height={230} fill="#2E3742" stroke={INK} strokeWidth={6} />
    {[830, 960].map((x) => (
      <g key={x}>
        <rect x={x} y={360} width={110} height={90} fill="#F2D59A" stroke={INK} strokeWidth={5} />
        <path d={`M ${x + 55} 360 V 450`} stroke="#3A4452" strokeWidth={5} />
        <rect x={x + 10} y={415} width={36} height={35} fill="#C9A46A" opacity={0.7} />
      </g>
    ))}
    <rect x={790} y={556} width={340} height={14} fill="#4A5462" stroke={INK} strokeWidth={4} />
    {Array.from({length: 8}, (_, i) => <path key={i} d={`M ${800 + i * 44} 520 V 556`} stroke="#E2B33C" strokeWidth={5} />)}
    <path d="M 790 520 H 1130" stroke="#E2B33C" strokeWidth={7} />
    <path d="M 380 120 V 250" stroke="#3A4452" strokeWidth={10} />
    <rect x={350} y={250} width={60} height={46} rx={8} fill="#E2B33C" stroke={INK} strokeWidth={5} />
    {Array.from({length: 9}, (_, i) => <ellipse key={i} cx={380} cy={310 + i * 22} rx={6} ry={11} fill="none" stroke="#9AA3AE" strokeWidth={4} />)}
    <path d="M 380 508 q -16 20 0 34 q 14 6 18 -10" fill="none" stroke="#9AA3AE" strokeWidth={7} strokeLinecap="round" />
    <circle cx={640} cy={420} r={46} fill="#B8392E" stroke={INK} strokeWidth={6} />
    <circle cx={640} cy={420} r={18} fill="#3A4452" stroke={INK} strokeWidth={4} />
    <path d="M 640 466 q 10 50 -10 110" fill="none" stroke="#B8392E" strokeWidth={9} />
    <g transform="translate(180 400)">
      <rect x={-62} y={-44} width={124} height={88} rx={6} fill="#F4F1E8" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-6} r={24} fill="none" stroke="#C8352B" strokeWidth={6} />
      <path d="M -17 11 L 17 -23" stroke="#C8352B" strokeWidth={6} />
      <rect x={-12} y={-9} width={22} height={6} fill="#2A2A2A" />
      <text x={0} y={36} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={13} fill="#2A2A2A">NO SMOKING</text>
    </g>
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
  const off: Pt = [8 * (1 - k), 24 * (1 - k)]; // a short final lift into the frame (both hands stay within reach)
  const at = {x: 470, y: 1200, s: 1}; // v3: closer to the frame so both hands reach the pane without crossing his face
  const H = (p: Pt): Pt => [(p[0] + off[0] - at.x) / at.s, (p[1] + off[1] - at.y) / at.s];
  return (
    <CameraRig t={t} base={{x: 560, y: 900, z: 1.12}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.12, z1: 1.24, to: [600, 880]}]}>
      <Front t={t} blown={1} sun={0.25} door={0} bg={<HangarBg t={t} />} />
      <WorkStand x={430} top={1200} />
      {/* the pane is on the aircraft, BEHIND him (he stands outside the nose): drawn first, his hands grip over its edge */}
      <NewPane off={off} rot={3 * (1 - k)} />
      <Stick look={MANAGER} x={at.x} y={at.y} scale={at.s} t={t} seed={17} id="mg5" snap expressions={[[beat.start, 'determined'], [w('windscreen', beat.start), 'content']]}
        hands={{l: H([548, 950]), r: H([596, 884])}} handShape={{l: 'hold', r: 'hold'}} turn={0.5} lookX={0.8} lookY={-0.2} />
      <StandRail x={430} top={1200} />
      <rect x={-300} y={-300} width={1700} height={2600} fill="#0A1020" opacity={0.15} />
    </CameraRig>
  );
};

// ───────── the stores at night (v3: detailed room) — painted block wall, caged fluorescent tubes, steel racking with parts
// bins, a STORES sign, a fire extinguisher, a scuffed floor with a yellow aisle line, and the parts CAROUSEL (a tall cabinet
// of small drawers). AAIB 1/92: he took the bolts from the carousel by matching them against an old one, by eye.
const CW = {x0: 600, x1: 1070, y0: 440, y1: 1610}; // carousel body
const DRW = {w: 96, h: 108, gx: 110, gy: 124, x0: 622, y0: 462};
const KEY: Record<string, string> = {'5-0': 'A211-7D', '5-1': 'A211-8C', '5-2': 'A211-8D', '5-3': 'A211-9D'};
const rnd = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** a heap of bolts lying in a drawer (deterministic) inside the quad back-left/back-right/front-right/front-left */
const BoltHeap: React.FC<{q: [Pt, Pt, Pt, Pt]; n: number; d0: number; len0: number; seed?: number}> = ({q, n, d0, len0, seed = 1}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const u = 0.1 + 0.8 * rnd(i * 3 + seed), v = 0.12 + 0.8 * rnd(i * 7 + seed * 5);
      const bx = q[0][0] + (q[1][0] - q[0][0]) * u, fx = q[3][0] + (q[2][0] - q[3][0]) * u;
      const x = bx + (fx - bx) * v, y = q[0][1] + (q[3][1] - q[0][1]) * v;
      const sc = 0.7 + 0.3 * v; // nearer = bigger
      return (
        <g key={i} transform={`rotate(${-90 + (rnd(i + seed * 11) - 0.5) * 150} ${x} ${y})`}>
          <Bolt x={x} y={y - (len0 * sc) / 2} d={d0 * sc} len={len0 * sc} sw={Math.max(1.5, d0 * sc * 0.16)} col={i % 4 ? '#B8BEC6' : '#A7AEB7'} />
        </g>
      );
    })}
  </g>
);
const Stores: React.FC<{t: number; openDrawer?: boolean}> = ({t, openDrawer = true}) => (
  <g>
    {/* painted concrete-block wall */}
    <rect x={-100} y={-100} width={2400} height={2200} fill="#5A6864" />
    {Array.from({length: 26}, (_, r) => (
      <g key={r}>
        <path d={`M -100 ${90 + r * 64} H 2300`} stroke="#4E5B57" strokeWidth={3} />
        {Array.from({length: 20}, (_, c) => <path key={c} d={`M ${-100 + c * 128 + (r % 2) * 64} ${90 + r * 64} v 64`} stroke="#4E5B57" strokeWidth={3} />)}
      </g>
    ))}
    <rect x={-100} y={1240} width={2400} height={370} fill="#3D4A47" />
    <rect x={-100} y={1232} width={2400} height={12} fill="#D8A93A" />
    {/* ceiling + caged fluorescent tubes (the one light, from above) with soft light cones */}
    <rect x={-100} y={-100} width={2400} height={190} fill="#252E2C" />
    {[300, 900, 1500, 2000].map((x, i) => (
      <g key={x}>
        <path d={`M ${x - 150} 176 L ${x + 150} 176 L ${x + 420} 1610 L ${x - 420} 1610 Z`} fill={FLUO} opacity={0.05} />
        <rect x={x - 160} y={146} width={320} height={14} fill="#3E4846" />
        <rect x={x - 150} y={160} width={300} height={18} rx={8} fill={FLUO} opacity={0.85 + 0.15 * Math.sin(t * 40 + i)} />
        {Array.from({length: 7}, (_, k) => <path key={k} d={`M ${x - 150 + k * 50} 158 v 26`} stroke="#3E4846" strokeWidth={3} />)}
      </g>
    ))}
    {/* steel racking with parts bins (left, behind him) */}
    <g opacity={0.9}>
      {[-60, 400].map((x) => <rect key={x} x={x} y={330} width={18} height={1280} fill="#7C8790" stroke={INK} strokeWidth={4} />)}
      {[480, 720, 960, 1200, 1440].map((y, r) => (
        <g key={y}>
          <rect x={-60} y={y} width={478} height={16} fill="#8E99A2" stroke={INK} strokeWidth={4} />
          {Array.from({length: 5}, (_, c) => {
            const col = ['#2F6DB5', '#C9473A', '#E2B33C', '#2F6DB5', '#3E8E5A'][(r + c) % 5];
            const bx = -40 + c * 90;
            return (
              <g key={c}>
                <path d={`M ${bx} ${y} L ${bx + 6} ${y - 92} L ${bx + 70} ${y - 92} L ${bx + 76} ${y} Z`} fill={col} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
                <path d={`M ${bx + 6} ${y - 92} L ${bx + 22} ${y - 120} L ${bx + 54} ${y - 120} L ${bx + 70} ${y - 92}`} fill={col} stroke={INK} strokeWidth={3} opacity={0.85} />
                <rect x={bx + 18} y={y - 70} width={40} height={18} fill="#F1ECDD" />
                <path d={`M ${bx + 23} ${y - 61} h 30`} stroke="#9A9A9A" strokeWidth={3} />
              </g>
            );
          })}
        </g>
      ))}
    </g>
    {/* STORES sign over the carousel */}
    <rect x={690} y={300} width={290} height={76} rx={8} fill="#1C2224" stroke={INK} strokeWidth={5} />
    <text x={835} y={355} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={46} letterSpacing={6} fill="#E2B33C">STORES</text>
    {/* the parts carousel: a tall rotating cabinet of small labelled drawers (curved sides) */}
    <rect x={CW.x0 - 6} y={CW.y0 - 40} width={CW.x1 - CW.x0 + 12} height={50} rx={18} fill="#4C565D" stroke={INK} strokeWidth={6} />
    <rect x={CW.x0} y={CW.y0} width={CW.x1 - CW.x0} height={CW.y1 - CW.y0} rx={10} fill="#5F6B73" stroke={INK} strokeWidth={7} />
    <rect x={CW.x0 + 4} y={CW.y0 + 4} width={16} height={CW.y1 - CW.y0 - 8} fill="#7E8A92" opacity={0.7} />
    <rect x={CW.x1 - 22} y={CW.y0 + 4} width={18} height={CW.y1 - CW.y0 - 8} fill="#454E55" opacity={0.7} />
    {Array.from({length: 9}, (_, r) => Array.from({length: 4}, (_, c) => {
      const x = DRW.x0 + c * DRW.gx, y = DRW.y0 + r * DRW.gy;
      const key = KEY[`${r}-${c}`];
      const isOpen = openDrawer && r === 5 && c === 1;
      if (isOpen) return <rect key={`${r}-${c}`} x={x} y={y} width={DRW.w} height={DRW.h} rx={6} fill="#14181B" stroke={INK} strokeWidth={4} />;
      return (
        <g key={`${r}-${c}`}>
          <rect x={x} y={y} width={DRW.w} height={DRW.h} rx={6} fill="#7D8A92" stroke={INK} strokeWidth={4} />
          <rect x={x + 3} y={y + 3} width={DRW.w - 6} height={6} fill="#97A3AB" />
          <rect x={x + 10} y={y + 16} width={76} height={26} fill="#F1ECDD" stroke={INK} strokeWidth={2} />
          {key
            ? <text x={x + 48} y={y + 35} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={15} fill="#1B2A44">{key}</text>
            : <path d={`M ${x + 18} ${y + 29} h ${30 + ((r * 7 + c * 3) % 5) * 6}`} stroke="#8E8E8E" strokeWidth={4} strokeLinecap="round" />}
          <rect x={x + 30} y={y + 70} width={36} height={12} rx={5} fill="#3A4046" />
        </g>
      );
    }))}
    {/* fire extinguisher on its bracket (right of the carousel) */}
    <rect x={1120} y={1300} width={56} height={160} rx={22} fill="#C8352B" stroke={INK} strokeWidth={5} />
    <rect x={1132} y={1270} width={32} height={34} fill="#2A2A2A" stroke={INK} strokeWidth={4} />
    <path d="M 1164 1282 q 40 10 30 80" fill="none" stroke="#2A2A2A" strokeWidth={8} strokeLinecap="round" />
    <rect x={1134} y={1350} width={28} height={40} fill="#F1ECDD" />
    {/* floor: worn grey with a yellow aisle line and scuffs */}
    <rect x={-100} y={1600} width={2400} height={500} fill="#4A4E52" />
    <path d="M -100 1600 L 2300 1600" stroke={INK} strokeWidth={6} />
    <path d="M -100 1700 L 2300 1700" stroke="#D8A93A" strokeWidth={14} />
    {[[200, 1780, 90], [980, 1760, 120], [1600, 1820, 80]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={10} fill="#3F4347" opacity={0.6} />)}
  </g>
);
/** the open drawer (A211-8C, row 5 / col 1) pulled toward us, its loose bolts inside */
const OpenDrawer: React.FC = () => {
  const x = DRW.x0 + DRW.gx, y = DRW.y0 + 5 * DRW.gy;
  const q: [Pt, Pt, Pt, Pt] = [[x + 4, y + 60], [x + DRW.w - 4, y + 60], [x + DRW.w + 20, y + 150], [x - 20, y + 150]];
  return (
    <g>
      <path d={`M ${q[0].join(' ')} L ${q[1].join(' ')} L ${q[2].join(' ')} L ${q[3].join(' ')} Z`} fill="#4C565D" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${q[0].join(' ')} L ${q[1].join(' ')} L ${q[1][0]} ${q[1][1] + 10} L ${q[0][0]} ${q[0][1] + 10} Z`} fill="#2E363B" />
      <BoltHeap q={q} n={12} d0={6} len0={30} seed={3} />
      <rect x={x - 20} y={y + 150} width={DRW.w + 40} height={52} rx={6} fill="#7D8A92" stroke={INK} strokeWidth={5} />
      <rect x={x + 2} y={y + 158} width={DRW.w - 4} height={24} fill="#F1ECDD" stroke={INK} strokeWidth={2} />
      <text x={x + DRW.w / 2} y={y + 176} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={15} fill="#1B2A44">A211-8C</text>
    </g>
  );
};

const MGR = {x: 440, y: 1600, s: 1.4};
const mH = (p: Pt): Pt => [(p[0] - MGR.x) / MGR.s, (p[1] - MGR.y) / MGR.s];

/** b06 insert (on "eye") — CLOSE-UP: the carousel's drawers (A211-7D · [8C pulled out] · A211-8D), the 8C drawer full of
 *  bolts, and his two hands holding the OLD bolt beside a NEW one from that drawer: they look the same ("≈"). To scale:
 *  the old A211-7D is the right diameter but shorter; the 8C is longer and 0.026 in thinner — too small to see by eye. */
const BoltInsert: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const k = snapK(t - t0, {mass: 0.6, stiffness: 180, damping: 14});
  const cols = [40, 390, 740], W = 300, H = 280;
  const rowY = [160, 470, 780, 1090, 1400, 1710]; // the carousel face fills the frame
  const lab: Record<string, string> = {'1-0': 'A211-7D', '1-2': 'A211-8D'};
  const q: [Pt, Pt, Pt, Pt] = [[404, 720], [676, 720], [780, 1060], [300, 1060]];
  const lift = (1 - k) * 60; // the hands come up into frame
  return (
    <g>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#5F6B73" />
      <g style={{filter: 'blur(1.2px)'}}>
        {rowY.map((y, r) => cols.map((x, c) => {
          if (r === 1 && c === 1) return <rect key={`${r}${c}`} x={x} y={y} width={W} height={H} rx={14} fill="#14181B" stroke={INK} strokeWidth={8} />;
          const key = lab[`${r}-${c}`];
          return (
            <g key={`${r}${c}`}>
              <rect x={x} y={y} width={W} height={H} rx={14} fill="#7D8A92" stroke={INK} strokeWidth={8} />
              <rect x={x + 8} y={y + 8} width={W - 16} height={14} fill="#97A3AB" />
              <rect x={x + 40} y={y + 40} width={220} height={74} fill="#F1ECDD" stroke={INK} strokeWidth={4} />
              {key
                ? <text x={x + 150} y={y + 92} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill="#1B2A44">{key}</text>
                : <path d={`M ${x + 70} ${y + 78} h ${90 + ((r + c) % 3) * 20}`} stroke="#8E8E8E" strokeWidth={9} strokeLinecap="round" />}
              <rect x={x + 100} y={y + 190} width={100} height={30} rx={12} fill="#3A4046" />
            </g>
          );
        }))}
      </g>
      {/* the 8C drawer pulled out toward us: interior, its bolts, and its labelled front */}
      <path d={`M ${q[0].join(' ')} L ${q[1].join(' ')} L ${q[2].join(' ')} L ${q[3].join(' ')} Z`} fill="#4C565D" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${q[0].join(' ')} L ${q[1].join(' ')} L ${q[1][0] + 4} ${q[1][1] + 30} L ${q[0][0] - 4} ${q[0][1] + 30} Z`} fill="#2E363B" />
      <BoltHeap q={q} n={26} d0={20} len0={92} seed={7} />
      <rect x={300} y={1060} width={480} height={118} rx={14} fill="#7D8A92" stroke={INK} strokeWidth={8} />
      <rect x={410} y={1074} width={260} height={64} fill="#F1ECDD" stroke={INK} strokeWidth={4} />
      <text x={540} y={1121} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill="#C8352B">A211-8C</text>
      {/* his two arms (overall sleeves) from the bottom corners; a bolt in each fist */}
      <g transform={`translate(0 ${lift})`}>
        {([[-60, 1300, 262, 960, 0], [1140, 1300, 818, 960, Math.PI]] as const).map(([ex, ey, wx, wy, ang], i) => (
          <g key={i}>
            <path d={`M ${ex} ${ey} Q ${(ex + wx) / 2} ${wy + 160} ${wx} ${wy}`} fill="none" stroke={LIMB} strokeWidth={40} strokeLinecap="round" />
            <path d={`M ${ex} ${ey} Q ${ex + (wx - ex) * 0.3} ${ey - 60} ${ex + (wx - ex) * 0.45} ${ey - 120}`} fill="none" stroke={INK} strokeWidth={104} strokeLinecap="round" />
            <path d={`M ${ex} ${ey} Q ${ex + (wx - ex) * 0.3} ${ey - 60} ${ex + (wx - ex) * 0.45} ${ey - 120}`} fill="none" stroke="#2C3E66" strokeWidth={92} strokeLinecap="round" />
            {/* the bolt passes up through the fist: head above, thread below */}
            <Bolt x={i ? 752 : 328} y={i ? 800 : 760} d={i ? 48 : 41} len={i ? 250 : 300} sw={6} />
            <Mitten W={[wx, wy]} ang={ang} shape="fist" s={4.2} />
          </g>
        ))}
      </g>
      <g opacity={k}>
        <text x={540} y={960} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={160} fill="#FFD93B" stroke={INK} strokeWidth={12} paintOrder="stroke">≈</text>
        {([[328, 'NEW · 8C', 700], [752, 'OLD', 735]] as const).map(([x, txt, y]) => (
          <g key={txt} transform={`translate(${x} ${y}) rotate(-3)`}>
            <rect x={-95} y={-34} width={190} height={58} rx={10} fill="#FFF8EC" stroke={INK} strokeWidth={5} />
            <text x={0} y={10} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#1B2A44">{txt}</text>
          </g>
        ))}
      </g>
    </g>
  );
};

/** b06 — "He matches the bolts by eye," — wide: he holds an old bolt up beside the open drawer; on "eye" → CUT to the
 *  close-up insert of the two bolts side by side over the A211-8C drawer. */
export const B06ByEye: React.FC<BeatProps> = ({t, beat, w}) => {
  const e = w('eye', beat.start);
  if (t >= e - 0.06) {
    return (
      <CameraRig t={t} base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'push', t0: e - 0.06, t1: beat.end + 0.3, z0: 1.0, z1: 1.08, to: [540, 820]}]}>
        <BoltInsert t={t} t0={e - 0.06} />
      </CameraRig>
    );
  }
  return (
    <CameraRig t={t} base={{x: 600, y: 960, z: 1.12}} moves={[{kind: 'push', t0: beat.start, t1: e, z0: 1.12, z1: 1.26, to: [660, 980]}]}>
      <Stores t={t} />
      <Stick look={MANAGER} x={MGR.x} y={MGR.y} scale={MGR.s} t={t} seed={17} id="mg6" snap
        expressions={[[beat.start, 'thinking'], [e - 0.3, 'skeptical']]} hands={{r: mH([706, 1016])}} handShape={{r: 'fist'}} pose="idle" lookX={0.75} lookY={0.05} />
      <Bolt x={706} y={968} d={12} len={70} sw={3} />
      <Mitten W={[690, 1016]} ang={0} shape="fist" s={MGR.s} />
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
      {/* the shelf on two steel brackets, a lower shelf of binders + a dust sheen on the catalogue (nobody opens it) */}
      {[1260, 1980].map((x) => <path key={x} d={`M ${x} 1086 v 90 l 60 -90 Z`} fill="#7C8790" stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
      <rect x={1200} y={1060} width={860} height={26} fill="#6E5A44" stroke={INK} strokeWidth={6} />
      <rect x={1200} y={1420} width={860} height={24} fill="#6E5A44" stroke={INK} strokeWidth={6} />
      {Array.from({length: 11}, (_, i) => <rect key={i} x={1230 + i * 74} y={1250 + (i % 3) * 14} width={62} height={170 - (i % 3) * 14} rx={4} fill={['#2F4F6E', '#7A2E2A', '#3E5E3A', '#6A5A3A', '#2F2F44'][i % 5]} stroke={INK} strokeWidth={4} />)}
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={1230 + i * 52} y={880 + (i % 2) * 20} width={44} height={180 - (i % 2) * 20} fill={['#8A3B32', '#33506E', '#5E6E3A', '#7A6A3A', '#3E3E52', '#6A3A5A'][i]} stroke={INK} strokeWidth={4} />)}
      <g transform="translate(1600 1060)">
        <rect x={-140} y={-420} width={300} height={420} rx={10} fill="#1E4A7A" stroke={INK} strokeWidth={8} />
        <rect x={-140} y={-420} width={40} height={420} fill="#163A60" stroke={INK} strokeWidth={6} />
        <rect x={-80} y={-340} width={210} height={130} fill="#F1ECDD" stroke={INK} strokeWidth={4} />
        <text x={25} y={-292} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="#1B2A44">PARTS</text>
        <text x={25} y={-250} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="#1B2A44">MANUAL</text>
        <text x={25} y={-222} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={18} fill="#4A5A70">BAC ONE-ELEVEN</text>
        <rect x={-140} y={-424} width={300} height={10} fill="#C9C2B0" opacity={0.6} />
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
