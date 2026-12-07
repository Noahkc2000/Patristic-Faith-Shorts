/* The Receipt beats — AAIB 1/92: 90 bolts hold the captain's windscreen; 84 of them were 0.026 in (0.66 mm) too small in
   diameter (8C instead of 8D); the other 6 were the right diameter but too short. We show the 6 in neutral grey with no
   label (never as "correct"). Sizes in the macro are TO SCALE: 4.83 mm vs 4.17 mm shank diameter. */
import React from 'react';
import {INK} from '../../Stick';
import {CameraRig} from '../../engine/CameraRig';
import {BoltHead} from '../Aircraft';
import type {BeatProps} from '../../timeline';

type Pt = [number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const BLUE = '#1C4F8C', LINE = '#DCEBFA', RED = '#FF4A3D';

const Blueprint: React.FC = () => (
  <g>
    <rect x={-200} y={-200} width={1500} height={2400} fill={BLUE} />
    {Array.from({length: 40}, (_, i) => <path key={'v' + i} d={`M ${-200 + i * 40} -200 V 2200`} stroke={LINE} strokeWidth={1} opacity={i % 5 ? 0.08 : 0.18} />)}
    {Array.from({length: 60}, (_, i) => <path key={'h' + i} d={`M -200 ${-200 + i * 40} H 1300`} stroke={LINE} strokeWidth={1} opacity={i % 5 ? 0.08 : 0.18} />)}
  </g>
);

// the windscreen outline (big) and its 90 bolt positions, evenly along the perimeter
const PANE: Pt[] = [[220, 600], [860, 650], [820, 1160], [250, 1180]];
const SHORT6 = new Set([7, 22, 38, 51, 66, 81]); // the 6 the right diameter but too short (shown neutral grey)
const HOLES: Pt[] = (() => {
  const len = PANE.map((a, i) => Math.hypot(PANE[(i + 1) % 4][0] - a[0], PANE[(i + 1) % 4][1] - a[1]));
  const tot = len.reduce((a, b) => a + b, 0);
  const cx = 537, cy = 897;
  const out: Pt[] = [];
  for (let n = 0; n < 90; n++) {
    let d = (n / 90) * tot, e = 0;
    while (d > len[e]) d -= len[e++];
    const a = PANE[e], b = PANE[(e + 1) % 4], k = d / len[e];
    const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k;
    out.push([x + (cx - x) * 0.06, y + (cy - y) * 0.06]);
  }
  return out;
})();
// order in which the 84 thin ones turn red (all except the 6)
const THIN = Array.from({length: 90}, (_, i) => i).filter((i) => !SHORT6.has(i));

/** b08 — "84 of the 90 are too thin": the pane's ring of 90 bolts; 84 turn red one after another; the counter runs. */
export const B08Count: React.FC<BeatProps> = ({t, beat, w}) => {
  const t0 = w('84', beat.start), t1 = w('thin', beat.start);
  const n = Math.round(clamp((t - t0) / (t1 - t0), 0, 1) * 84);
  const pulse = t >= t1 ? 1 + 0.15 * Math.max(0, Math.sin((t - t1) * 14)) * Math.exp(-(t - t1) * 3) : 1;
  return (
    <CameraRig t={t} base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: beat.end + 0.3, z0: 1.0, z1: 1.1, to: [540, 880]}]}>
      <Blueprint />
      <path d={`M ${PANE.map((p) => p.join(' ')).join(' L ')} Z`} fill="#2A66AA" stroke={LINE} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${PANE.map(([x, y]) => [x + (537 - x) * 0.13, y + (897 - y) * 0.13].join(' ')).join(' L ')} Z`} fill="none" stroke={LINE} strokeWidth={2} strokeDasharray="10 8" opacity={0.6} />
      <text x={540} y={560} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} letterSpacing={4} fill={LINE}>CAPTAIN'S WINDSCREEN · 90 BOLTS</text>
      {HOLES.map(([x, y], i) => {
        const order = THIN.indexOf(i);
        const red = order >= 0 && order < n;
        const s = red ? pulse : 1;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
            {/* each bolt as fitted, seen from the front: countersunk head with its cross recess */}
            <BoltHead x={0} y={0} r={12} col={red ? RED : SHORT6.has(i) ? '#9AA3AE' : '#E6EDF5'} sw={3} />
          </g>
        );
      })}
      {/* the counter in the middle of the glass */}
      <text x={537} y={930} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={190} fill={n > 0 ? RED : LINE} stroke={INK} strokeWidth={8} paintOrder="stroke">{n}</text>
      <text x={537} y={1010} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} letterSpacing={3} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">OF 90 TOO THIN</text>
    </CameraRig>
  );
};

/** a bolt shank in its threaded hole, in cut-away. d = shank px, hole = hole px */
const Section: React.FC<{x: number; d: number; hole: number; title: string; good: boolean; t: number}> = ({x, d, hole, title, good}) => {
  const top = 760, bot = 1200;
  const teeth = (side: 1 | -1, cx: number, r: number, col: string, inward: boolean) => {
    const pts: string[] = [];
    for (let y = top; y <= bot; y += 34) {
      const tip = inward ? -side * 16 : side * 16;
      pts.push(`${cx + side * r} ${y}`, `${cx + side * r + tip} ${y + 17}`);
    }
    return <path d={`M ${pts.join(' L ')}`} fill="none" stroke={col} strokeWidth={5} strokeLinejoin="round" />;
  };
  return (
    <g>
      {/* the nut plate block with its threaded hole */}
      <rect x={x - 200} y={top} width={400} height={bot - top} fill="#8792A0" stroke={INK} strokeWidth={6} />
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M ${x - 200 + i * 36} ${top} l -40 ${bot - top}`} stroke="#6E7886" strokeWidth={3} opacity={0.6} />)}
      <rect x={x - hole / 2} y={top} width={hole} height={bot - top} fill="#0F2442" />
      {teeth(-1, x, hole / 2, '#C4CCD6', true)}
      {teeth(1, x, hole / 2, '#C4CCD6', true)}
      {/* the shank */}
      <rect x={x - d / 2} y={top - 120} width={d} height={bot - top + 120} fill="#D3D8DF" stroke={INK} strokeWidth={6} />
      {teeth(-1, x, d / 2, '#9EA6B0', false)}
      {teeth(1, x, d / 2, '#9EA6B0', false)}
      <rect x={x - d / 2 - 50} y={top - 170} width={d + 100} height={56} rx={8} fill="#C0C7D0" stroke={INK} strokeWidth={6} />
      {/* the gap glows red when the shank is too thin */}
      {!good && [-1, 1].map((sg) => <rect key={sg} x={sg < 0 ? x - hole / 2 : x + d / 2} y={top} width={(hole - d) / 2} height={bot - top} fill={RED} opacity={0.75} />)}
      <text x={x - 20} y={top - 236} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={36} letterSpacing={1} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">{title}</text>
      <g transform={`translate(${x + (good ? 160 : 180)} ${top - 250}) scale(0.7)`}>
        <circle r={34} fill={good ? '#3DA35D' : '#D93A2B'} stroke={INK} strokeWidth={5} />
        <path d={good ? 'M -14 0 L -4 11 L 16 -12' : 'M -12 -12 L 12 12 M 12 -12 L -12 12'} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** b09 — "by less than a millimetre." Cut-away, to scale: the right bolt fills its thread; the fitted one leaves a gap. */
export const B09Macro: React.FC<BeatProps> = ({t, beat, w}) => {
  const PX = 52; // px per mm → 4.83 mm = 251 px, 4.17 mm = 217 px, gap 0.66 mm = 34 px
  const m = w('millimetre', beat.start);
  const dim = clamp((t - m + 0.1) / 0.2, 0, 1);
  return (
    <CameraRig t={t} base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: m + 0.4, z0: 1.0, z1: 1.1, to: [700, 980]}]}>
      <Blueprint />
      <Section x={300} d={4.83 * PX} hole={4.83 * PX} title="THE RIGHT ONE" good t={t} />
      <Section x={780} d={4.17 * PX} hole={4.83 * PX} title="THE ONE FITTED" good={false} t={t} />
      {/* dimension: the difference in diameter */}
      <g opacity={dim}>
        <path d={`M ${780 - 2.415 * PX} 760 V 706 M ${780 - 2.085 * PX} 760 V 706`} stroke="#FFFFFF" strokeWidth={4} />
        <text x={780} y={660} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill="#FFD93B" stroke={INK} strokeWidth={7} paintOrder="stroke">0.66 MM THINNER</text>
      </g>
    </CameraRig>
  );
};
