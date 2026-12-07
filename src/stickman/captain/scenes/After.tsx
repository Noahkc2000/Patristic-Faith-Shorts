/* After the bang — the diversion map (Birmingham → over Didcot, where the windscreen went → Southampton; the plan was
   Málaga), the ~20-minute clock, the hospital (frostbite + fractures: AAIB 1/92 / press), and the calendar to his return
   to flying "less than five months" later. */
import React from 'react';
import {Stick, INK} from '../../Stick';
import {CAPTAIN} from '../cast';
import {CameraRig} from '../../engine/CameraRig';
import type {BeatProps} from '../../timeline';

type Pt = [number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);

// map projection (equirectangular, cos(lat) squeeze): lon/lat → px
const SC = 460;
const P = (lat: number, lon: number): Pt => [600 + (lon + 1.4) * 0.622 * SC, 760 - (lat - 51.6) * SC];
const BHAM = P(52.48, -1.9), DIDCOT = P(51.61, -1.24), SOTON = P(50.9, -1.4);
const COAST: [number, number][] = [
  [50.62, -3.4], [50.62, -2.4], [50.7, -1.95], [50.73, -1.7], [50.82, -1.5], [50.86, -1.45], [50.93, -1.41], [50.87, -1.36],
  [50.81, -1.3], [50.8, -1.1], [50.78, -0.8], [50.81, -0.4], [50.79, 0.0], [50.77, 0.3], [50.85, 0.6], [50.95, 1.0], [51.2, 1.4], [51.4, 1.5],
];
const WIGHT: [number, number][] = [[50.66, -1.58], [50.72, -1.45], [50.77, -1.3], [50.73, -1.12], [50.66, -1.08], [50.58, -1.3]];
const toPath = (pts: [number, number][]) => pts.map(([la, lo], i) => `${i ? 'L' : 'M'} ${P(la, lo).join(' ')}`).join(' ');

const Pin: React.FC<{p: Pt; name: string; sub?: string; col?: string; side?: 1 | -1; s?: number; up?: boolean}> = ({p, name, sub, col = '#C8352B', side = 1, s = 1, up = false}) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
    <circle r={16} fill={col} stroke={INK} strokeWidth={5} />
    <circle r={6} fill="#FFFFFF" />
    <text x={side * 30} y={up ? -26 : 12} textAnchor={side > 0 ? 'start' : 'end'} fontFamily="Montserrat" fontWeight={800} fontSize={38} fill="#FFFFFF" stroke={INK} strokeWidth={7} paintOrder="stroke">{name}</text>
    {sub && <text x={side * 30} y={48} textAnchor={side > 0 ? 'start' : 'end'} fontFamily="Montserrat" fontWeight={800} fontSize={24} fill="#FFE9A8" stroke={INK} strokeWidth={5} paintOrder="stroke">{sub}</text>}
  </g>
);

/** b23 — "to Southampton." The map: route already flown to Didcot (✕ = the bang), then it bends south to Southampton. */
export const B23Map: React.FC<BeatProps> = ({t, beat, w}) => {
  const k = easeOut((t - w('southampton', beat.start) + 0.1) / 0.8);
  // the diversion: a gentle curve from Didcot down to Southampton
  const c: Pt = [DIDCOT[0] - 140, (DIDCOT[1] + SOTON[1]) / 2];
  const q = (u: number): Pt => [(1 - u) * (1 - u) * DIDCOT[0] + 2 * (1 - u) * u * c[0] + u * u * SOTON[0], (1 - u) * (1 - u) * DIDCOT[1] + 2 * (1 - u) * u * c[1] + u * u * SOTON[1]];
  const pts = Array.from({length: 31}, (_, i) => q((i / 30) * k));
  const plane = q(k), ahead = q(Math.min(1, k + 0.02));
  const ang = (Math.atan2(ahead[1] - plane[1], ahead[0] - plane[0]) * 180) / Math.PI;
  return (
    <CameraRig t={t} base={{x: 560, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end + 0.2, z0: 1.0, z1: 1.06, to: [560, 900]}]}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#4F86B6" />
      {Array.from({length: 30}, (_, i) => <path key={i} d={`M -200 ${1100 + i * 40} q 300 ${10 * Math.sin(t + i)} 1500 0`} stroke="#6E9DC6" strokeWidth={3} opacity={0.5} />)}
      <path d={`M -200 -200 L 1300 -200 L 1300 ${P(51.4, 1.5)[1]} ${toPath(COAST.slice().reverse()).replace(/^M/, 'L')} L -200 ${P(50.62, -3.4)[1]} Z`} fill="#E6DDBC" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`${toPath(WIGHT)} Z`} fill="#E6DDBC" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* the planned way on: grey dashes off the bottom toward Spain */}
      <path d={`M ${DIDCOT[0]} ${DIDCOT[1]} L ${DIDCOT[0] + 120} 1900`} stroke="#5A6470" strokeWidth={8} strokeDasharray="18 16" opacity={0.6} />
      <text x={DIDCOT[0] + 150} y={1500} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#3A4450" opacity={0.7} transform={`rotate(-80 ${DIDCOT[0] + 150} 1500)`}>MÁLAGA</text>
      {/* flown so far */}
      <path d={`M ${BHAM.join(' ')} L ${DIDCOT.join(' ')}`} stroke="#C8352B" strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />
      {/* the diversion */}
      <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke="#C8352B" strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />
      <Pin p={BHAM} name="BIRMINGHAM" />
      <g transform={`translate(${DIDCOT[0]} ${DIDCOT[1]})`}>
        <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke={INK} strokeWidth={16} strokeLinecap="round" />
        <path d="M -22 -22 L 22 22 M 22 -22 L -22 22" stroke="#FF4A3D" strokeWidth={9} strokeLinecap="round" />
        <text x={36} y={10} fontFamily="Montserrat" fontWeight={800} fontSize={32} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">DIDCOT</text>
        <text x={36} y={44} fontFamily="Montserrat" fontWeight={800} fontSize={22} fill="#FFE9A8" stroke={INK} strokeWidth={5} paintOrder="stroke">THE WINDSCREEN GOES</text>
      </g>
      <Pin p={SOTON} name="SOUTHAMPTON" side={-1} up s={0.8 + 0.2 * k} col={k > 0.95 ? '#3DA35D' : '#C8352B'} />
      {/* the little jet riding the line */}
      <g transform={`translate(${plane[0]} ${plane[1]}) rotate(${ang})`}>
        <path d="M 30 0 L -24 -10 L -30 0 L -24 10 Z M 6 0 L -8 -28 L -16 -28 L -10 0 L -16 28 L -8 28 Z M -22 0 L -30 -12 L -34 -12 L -30 0 L -34 12 L -30 12 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    </CameraRig>
  );
};

/** b24 — "About 20 minutes after the bang," a big stopwatch sweeps to 20. */
export const B24Twenty: React.FC<BeatProps> = ({t, beat, w}) => {
  const tw = w('20', beat.start);
  const min = t < tw ? 15 + 5 * easeOut((t - beat.start) / (tw - beat.start)) : 20 + Math.min(1.5, (t - tw) * 0.8);
  const R = 300, C: Pt = [540, 860];
  const a = (min / 60) * Math.PI * 2;
  const end: Pt = [C[0] + Math.sin(a) * (R - 40), C[1] - Math.cos(a) * (R - 40)];
  const pop = t >= tw ? 1 + 0.12 * Math.exp(-(t - tw) * 6) : 1;
  return (
    <CameraRig t={t} base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'punch', t: tw, to: [540, 860], z: 1.15}, {kind: 'shake', t: tw, amp: 5, dur: 0.2}]}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#20283A" />
      {Array.from({length: 40}, (_, i) => <path key={i} d={`M ${-200 + i * 40} -200 V 2200`} stroke="#2A3448" strokeWidth={14} />)}
      <g transform={`translate(${C[0]} ${C[1]}) scale(${pop}) translate(${-C[0]} ${-C[1]})`}>
        <rect x={C[0] - 40} y={C[1] - R - 70} width={80} height={60} rx={10} fill="#C9CED6" stroke={INK} strokeWidth={7} />
        <circle cx={C[0]} cy={C[1]} r={R + 26} fill="#C9CED6" stroke={INK} strokeWidth={9} />
        <circle cx={C[0]} cy={C[1]} r={R} fill="#FFF8EC" stroke={INK} strokeWidth={6} />
        {/* elapsed sector */}
        <path d={`M ${C[0]} ${C[1]} L ${C[0]} ${C[1] - (R - 40)} A ${R - 40} ${R - 40} 0 ${min > 30 ? 1 : 0} 1 ${end[0]} ${end[1]} Z`} fill="#E8432F" opacity={0.85} />
        {Array.from({length: 60}, (_, i) => {
          const b = (i / 60) * Math.PI * 2, r0 = i % 5 ? R - 22 : R - 40;
          return <path key={i} d={`M ${C[0] + Math.sin(b) * r0} ${C[1] - Math.cos(b) * r0} L ${C[0] + Math.sin(b) * (R - 8)} ${C[1] - Math.cos(b) * (R - 8)}`} stroke={INK} strokeWidth={i % 5 ? 3 : 7} />;
        })}
        {[0, 10, 20, 30, 40, 50].map((m) => {
          const b = (m / 60) * Math.PI * 2;
          return <text key={m} x={C[0] + Math.sin(b) * (R - 80)} y={C[1] - Math.cos(b) * (R - 80) + 16} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill={INK}>{m}</text>;
        })}
        <path d={`M ${C[0]} ${C[1]} L ${end[0]} ${end[1]}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <circle cx={C[0]} cy={C[1]} r={20} fill={INK} />
        <text x={C[0]} y={C[1] + 150} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} letterSpacing={3} fill={INK}>MINUTES</text>
      </g>
    </CameraRig>
  );
};

// ───────── hospital ─────────
const BED = {x: 540, y: 1560, s: 1.3};
const bH = (p: Pt): Pt => [(p[0] - BED.x) / BED.s, (p[1] - BED.y) / BED.s];
const HANDS: {l: Pt; r: Pt} = {l: [440, 1215], r: [650, 1215]};

const Ward: React.FC<{t: number; beatT?: number; open: boolean; alive: number}> = ({t, open, alive}) => {
  // ECG: a flat-ish trace; on "alive" a clear heartbeat spike sweeps across
  const trace = Array.from({length: 61}, (_, i) => {
    const x = 790 + i * 4;
    const ph = (i / 60 + t * 1.1) % 1;
    const spike = ph > 0.45 && ph < 0.55 ? Math.sin(((ph - 0.45) / 0.1) * Math.PI * 2) * 40 * (0.5 + 0.5 * alive) : 0;
    return `${x} ${560 - spike}`;
  }).join(' L ');
  return (
    <g>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#CFE0DA" />
      <rect x={-200} y={1240} width={1500} height={900} fill="#B9CBC4" />
      {/* daylight window on the left (the one light) */}
      <rect x={60} y={300} width={300} height={420} fill="#E8F4FA" stroke="#8FA6A0" strokeWidth={14} />
      <path d="M 210 300 V 720 M 60 510 H 360" stroke="#8FA6A0" strokeWidth={10} />
      <path d="M 360 300 L 620 1240 L 200 1240 L 60 720 Z" fill="#FFFFFF" opacity={0.18} />
      {/* heart monitor on a pole, right */}
      <rect x={770} y={470} width={280} height={190} rx={14} fill="#1E2A2E" stroke={INK} strokeWidth={7} />
      <path d={`M ${trace}`} fill="none" stroke="#5CF08A" strokeWidth={5} strokeLinejoin="round" />
      <text x={1010} y={640} textAnchor="end" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#5CF08A">{Math.round(64 + 8 * alive)}</text>
      <rect x={900} y={660} width={14} height={900} fill="#9AA6AE" stroke={INK} strokeWidth={4} />
      {/* headboard + pillow */}
      <rect x={250} y={820} width={580} height={70} rx={20} fill="#8A9AA4" stroke={INK} strokeWidth={7} />
      <ellipse cx={540} cy={950} rx={230} ry={90} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      {open && null}
    </g>
  );
};

/** bandaged hands (frostbite) — gauze mitts, drawn over the rig's hands; the right forearm in a cast */
const Bandages: React.FC = () => (
  <g>
    {[HANDS.l, HANDS.r].map(([x, y], i) => (
      <g key={i}>
        <ellipse cx={x} cy={y} rx={40} ry={34} fill="#FBFBF8" stroke={INK} strokeWidth={5} />
        <path d={`M ${x - 34} ${y - 10} q 34 10 68 0 M ${x - 36} ${y + 8} q 36 10 72 0`} stroke="#D8D8D0" strokeWidth={3} fill="none" />
      </g>
    ))}
    <rect x={HANDS.r[0] - 30} y={HANDS.r[1] - 120} width={60} height={100} rx={22} fill="#F4F2EA" stroke={INK} strokeWidth={5} transform={`rotate(-28 ${HANDS.r[0]} ${HANDS.r[1]})`} />
  </g>
);

const Patient: React.FC<{t: number; awake: boolean; seed?: number}> = ({t, awake}) => (
  <g>
    <Stick look={CAPTAIN} x={BED.x} y={BED.y} scale={BED.s} t={t} seed={4} id="pat" noLegs layer="body" snap
      expression={awake ? 'warm' : 'tired'} eyesClosed={!awake} lookY={-0.1} />
    {/* blanket up to the chest */}
    <path d="M 180 1150 Q 540 1110 900 1150 L 960 1700 L 120 1700 Z" fill="#7FA6C9" stroke={INK} strokeWidth={7} />
    <path d="M 180 1150 Q 540 1110 900 1150 L 905 1190 Q 540 1150 175 1190 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    <Stick look={CAPTAIN} x={BED.x} y={BED.y} scale={BED.s} t={t} seed={4} id="pat" noLegs layer="arms" snap
      hands={{l: bH(HANDS.l), r: bH(HANDS.r)}} handShape={{l: 'open', r: 'open'}} />
    <Bandages />
  </g>
);

const Tag: React.FC<{t: number; t0: number; x: number; y: number; text: string; to: Pt}> = ({t, t0, x, y, text, to}) => {
  const k = clamp((t - t0) / 0.15, 0, 1);
  if (k <= 0) return null;
  return (
    <g opacity={k}>
      <path d={`M ${x} ${y + 20} L ${to[0]} ${to[1]}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <path d={`M ${x} ${y + 20} L ${to[0]} ${to[1]}`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) scale(${0.7 + 0.3 * easeOut(k)}) rotate(-4)`}>
        <rect x={-150} y={-36} width={300} height={68} rx={12} fill="#FFF8EC" stroke="#C8352B" strokeWidth={6} />
        <text x={0} y={14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} letterSpacing={2} fill="#C8352B">{text}</text>
      </g>
    </g>
  );
};

/** b26 — "Frostbite, broken bones," — hospital bed, eyes shut; labels pop onto the hands and the cast. */
export const B26Hospital: React.FC<BeatProps> = ({t, beat, w}) => (
  <CameraRig t={t} base={{x: 540, y: 960, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end, z0: 1.0, z1: 1.1, to: [540, 1000]}]}>
    <Ward t={t} open={false} alive={0} />
    <Patient t={t} awake={false} />
    <Tag t={t} t0={w('frostbite', beat.start)} x={260} y={760} text="FROSTBITE" to={[HANDS.l[0] - 20, HANDS.l[1] - 30]} />
    <Tag t={t} t0={w('broken', beat.start)} x={800} y={760} text="BROKEN BONES" to={[HANDS.r[0] + 20, HANDS.r[1] - 80]} />
  </CameraRig>
);

/** b27 — "alive." His eyes open; a small warm smile; the monitor beats. */
export const B27Alive: React.FC<BeatProps> = ({t, beat, w}) => {
  const al = w('alive', beat.start);
  return (
    <CameraRig t={t} base={{x: 540, y: 960, z: 1.15}} moves={[{kind: 'punch', t: al, to: [560, 1010], z: 1.4}]}>
      <Ward t={t} open alive={t >= al ? 1 : 0} />
      <Patient t={t} awake={t >= al + 0.08} />
    </CameraRig>
  );
};

/** b28 — "Within five months," the wall calendar flips June → November 1990. */
export const B28Months: React.FC<BeatProps> = ({t, beat, w}) => {
  const MONTHS = ['JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER'];
  const t0 = w('five', beat.start) - 0.15, t1 = w('months', beat.start) + 0.25;
  const f = clamp((t - t0) / (t1 - t0), 0, 1) * 5;
  const i = Math.min(5, Math.floor(f)), turn = f - i;
  const page = (m: string, n: number) => (
    <g>
      <rect x={260} y={560} width={560} height={620} rx={14} fill="#FFFDF6" stroke={INK} strokeWidth={8} />
      <rect x={260} y={560} width={560} height={150} rx={14} fill="#C8352B" stroke={INK} strokeWidth={8} />
      <text x={540} y={662} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={m.length > 7 ? 64 : 80} fill="#FFFFFF">{m}</text>
      <text x={540} y={760} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="#8A8A8A">1990</text>
      {Array.from({length: 30}, (_, d) => <rect key={d} x={300 + (d % 7) * 70} y={800 + Math.floor(d / 7) * 72} width={56} height={58} rx={6} fill={n === 0 && d === 9 ? '#FFD6CF' : '#EFEBE0'} />)}
    </g>
  );
  return (
    <CameraRig t={t} base={{x: 540, y: 880, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end + 0.2, z0: 1.0, z1: 1.12, to: [540, 860]}]}>
      <rect x={-200} y={-200} width={1500} height={2400} fill="#E9DCC2" />
      {Array.from({length: 30}, (_, k) => <path key={k} d={`M ${-200 + k * 54} -200 V 2200`} stroke="#E1D2B4" strokeWidth={22} />)}
      <circle cx={540} cy={530} r={14} fill="#6A5A48" stroke={INK} strokeWidth={4} />
      {page(MONTHS[Math.min(5, i + (turn > 0 && i < 5 ? 1 : 0))], i + 1)}
      {/* the page being torn off flips up and away */}
      {i < 5 && turn > 0 && (
        <g transform={`translate(540 560) rotate(${-turn * 70}) scale(1 ${1 - turn * 0.8}) translate(-540 -560)`} opacity={1 - turn}>{page(MONTHS[i], i)}</g>
      )}
      {i === 0 && turn === 0 && page(MONTHS[0], 0)}
    </CameraRig>
  );
};
