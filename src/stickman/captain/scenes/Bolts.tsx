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

/** v3.1 (owner: the cut-away blocks "almost dont look recognizable as screws … if they at least had threads"): a big,
 *  realistic A211 windscreen bolt in side view — 100° countersunk head (head Ø ≈ 1.9 × shank, its flat top tipped toward
 *  us with the cross recess), a short plain shank, then a FINE thread to a chamfered tip: UNF pitch ≈ 0.16 × Ø
 *  (10-32 / 8-32), flanks drawn as slanted helix grooves with a lit crest and a shadowed root, brushed-steel shading.
 *  (x, top) = centre of the head's top face; d = shank Ø px. */
const BigBolt: React.FC<{x: number; top: number; d: number; len: number; id: string; tint?: string}> = ({x, top, d, len, id, tint}) => {
  const r = d / 2, D = d * 1.9, hh = (D - d) / 2 / Math.tan((50 * Math.PI) / 180);
  const y0 = top + hh, yT = y0 + len * 0.16, yEnd = top + hh + len; // plain shank → thread start → tip
  const p = d * 0.16, root = r * 0.86;
  const teeth = (sg: 1 | -1) => {
    const pts: string[] = [];
    for (let y = yT; y < yEnd - p; y += p) pts.push(`${x + sg * r} ${y + (sg > 0 ? p * 0.5 : 0)}`, `${x + sg * root} ${y + p * 0.5 + (sg > 0 ? p * 0.5 : 0)}`);
    return pts;
  };
  const L = teeth(-1), R = teeth(1).reverse();
  const body = `M ${x - r} ${y0} L ${x - r} ${yT} L ${L.join(' L ')} L ${x - r * 0.62} ${yEnd} L ${x + r * 0.62} ${yEnd} L ${R.join(' L ')} L ${x + r} ${yT} L ${x + r} ${y0} Z`;
  const n = Math.floor((yEnd - yT) / p) - 1;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}m`} x1={x - D / 2} y1="0" x2={x + D / 2} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5E656F" /><stop offset="0.28" stopColor="#E9EDF2" /><stop offset="0.45" stopColor="#C4CAD2" />
          <stop offset="0.78" stopColor="#8D949E" /><stop offset="1" stopColor="#4E545D" />
        </linearGradient>
        <clipPath id={`${id}c`}><path d={body} /></clipPath>
      </defs>
      {/* soft cast shadow on the blueprint */}
      <path d={body} transform="translate(14 16)" fill="#0B1E3A" opacity={0.35} />
      <path d={body} fill={`url(#${id}m)`} stroke="#1B1F26" strokeWidth={5} strokeLinejoin="round" />
      {tint && <path d={body} fill={tint} opacity={0.18} />}
      {/* thread flanks: a dark groove (root) and a lit crest per turn, slanted like a right-hand helix */}
      <g clipPath={`url(#${id}c)`}>
        {Array.from({length: n}, (_, i) => {
          const y = yT + i * p;
          return (
            <g key={i}>
              <path d={`M ${x - r - 4} ${y + p * 0.15} L ${x + r + 4} ${y + p * 0.65}`} stroke="#3E444C" strokeWidth={p * 0.32} opacity={0.85} />
              <path d={`M ${x - r - 4} ${y + p * 0.62} L ${x + r + 4} ${y + p * 1.12}`} stroke="#FFFFFF" strokeWidth={p * 0.14} opacity={0.55} />
            </g>
          );
        })}
        <rect x={x - r * 0.55} y={y0} width={r * 0.22} height={len} fill="#FFFFFF" opacity={0.35} />
      </g>
      {/* countersunk head (cone) + its tipped top face with the cross recess */}
      <path d={`M ${x - D / 2} ${top} L ${x + D / 2} ${top} L ${x + r} ${y0} L ${x - r} ${y0} Z`} fill={`url(#${id}m)`} stroke="#1B1F26" strokeWidth={5} strokeLinejoin="round" />
      <ellipse cx={x} cy={top} rx={D / 2} ry={D * 0.13} fill="#D7DCE2" stroke="#1B1F26" strokeWidth={5} />
      <ellipse cx={x - D * 0.08} cy={top - D * 0.02} rx={D * 0.3} ry={D * 0.06} fill="#FFFFFF" opacity={0.45} />
      <path d={`M ${x - D * 0.2} ${top} L ${x + D * 0.2} ${top} M ${x} ${top - D * 0.06} L ${x} ${top + D * 0.06}`} stroke="#2A2F36" strokeWidth={D * 0.055} strokeLinecap="round" />
    </g>
  );
};

/** a dimension line across a shank: |←— 4.83 MM —→| */
const Dim: React.FC<{x: number; y: number; w: number; label: string; col: string}> = ({x, y, w, label, col}) => (
  <g>
    <path d={`M ${x - w / 2} ${y - 26} V ${y + 26} M ${x + w / 2} ${y - 26} V ${y + 26} M ${x - w / 2 + 4} ${y} H ${x + w / 2 - 4}`} stroke={col} strokeWidth={5} />
    <path d={`M ${x - w / 2 + 4} ${y} l 18 -10 v 20 Z M ${x + w / 2 - 4} ${y} l -18 -10 v 20 Z`} fill={col} />
    <text x={x} y={y - 36} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={38} fill={col} stroke={INK} strokeWidth={7} paintOrder="stroke">{label}</text>
  </g>
);

/** b09 — "by less than a millimetre." Cut-away, to scale: the right bolt fills its thread; the fitted one leaves a gap. */
/** b09 backdrop: a dark inspection mat under a lamp (a different look from the blueprint before it, so the cut reads) */
const MacroBg: React.FC = () => (
  <g>
    <defs>
      <radialGradient id="mbLamp" cx="0.5" cy="0.45" r="0.65">
        <stop offset="0" stopColor="#3A4752" />
        <stop offset="0.55" stopColor="#222B33" />
        <stop offset="1" stopColor="#10151A" />
      </radialGradient>
      <pattern id="mbGrid" width="60" height="60" patternUnits="userSpaceOnUse">
        <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#FFFFFF" strokeOpacity={0.05} strokeWidth={2} />
      </pattern>
    </defs>
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#mbLamp)" />
    <rect x={-400} y={-400} width={1880} height={2720} fill="url(#mbGrid)" />
  </g>
);

export const B09Macro: React.FC<BeatProps> = ({t, beat, w}) => {
  const PX = 46; // px per mm, TO SCALE: 4.83 mm = 222 px, 4.17 mm = 192 px (the same length: 8D and 8C differ only in Ø)
  const m = w('millimetre', beat.start);
  const dim = clamp((t - m + 0.1) / 0.2, 0, 1);
  const top = 610, len = 415; // tip at ≈ 1145: clear of the caption band
  const yD = top + 370; // where the diameters are measured (across the thread)
  return (
    <CameraRig t={t} base={{x: 540, y: 900, z: 1.0}} moves={[{kind: 'push', t0: beat.start, t1: m + 0.4, z0: 1.0, z1: 1.08, to: [570, 890]}]}>
      <MacroBg />
      {([[300, 4.83, 'THE RIGHT ONE', true], [780, 4.17, 'THE ONE FITTED', false]] as const).map(([x, mm, title, good]) => (
        <g key={x}>
          <text x={x - 22} y={top - 78} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} fill="#FFFFFF" stroke={INK} strokeWidth={6} paintOrder="stroke">{title}</text>
          <g transform={`translate(${x + (good ? 150 : 162)} ${top - 90}) scale(0.66)`}>
            <circle r={34} fill={good ? '#3DA35D' : '#D93A2B'} stroke={INK} strokeWidth={5} />
            <path d={good ? 'M -14 0 L -4 11 L 16 -12' : 'M -12 -12 L 12 12 M 12 -12 L -12 12'} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <BigBolt x={x} top={top} d={mm * PX} len={len} id={`bb${x}`} />
          <Dim x={x} y={yD} w={mm * PX} label={`${mm.toFixed(2)} MM`} col={good ? '#FFFFFF' : '#FFD93B'} />
        </g>
      ))}
      {/* the right diameter traced as a dashed ghost around the thin one; the missing metal glows red */}
      <g opacity={0.35 + 0.65 * dim}>
        {[-1, 1].map((sg) => <rect key={sg} x={sg < 0 ? 780 - 2.415 * PX : 780 + 2.085 * PX} y={top + 70} width={0.33 * PX} height={len - 90} fill={RED} opacity={0.8} />)}
        <rect x={780 - 2.415 * PX} y={top + 70} width={4.83 * PX} height={len - 90} fill="none" stroke={RED} strokeWidth={4} strokeDasharray="14 10" />
      </g>
      <g opacity={dim}>
        <text x={780} y={top - 150} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill="#FFD93B" stroke={INK} strokeWidth={7} paintOrder="stroke">0.66 MM THINNER</text>
      </g>
    </CameraRig>
  );
};
