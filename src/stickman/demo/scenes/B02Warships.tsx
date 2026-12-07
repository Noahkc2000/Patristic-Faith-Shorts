/* b02 "five warships, one pig." — a physically driven sea (Beaufort 5, 9 m/s), ships riding the SAME Gerstner surface
   (heave + pitch via floatAt), a crisp punch-in on "one". */
import React from 'react';
import {TimeSky} from '../../../fx/Sky';
import {CameraRig} from '../../engine/CameraRig';
import {GerstnerSea, floatAt} from '../../engine/Sea';
import type {BeatProps} from '../../timeline';

const Hull: React.FC<{len: number}> = ({len}) => (
  <g>
    <path d={`M ${-len / 2} -14 L ${len / 2} -14 Q ${len / 2 - 8} 22 ${len / 2 - 26} 26 L ${-len / 2 + 14} 26 Q ${-len / 2 - 4} 10 ${-len / 2} -14 Z`} fill="#2B2230" stroke="#120C16" strokeWidth={3} />
    <rect x={-len * 0.18} y={-48} width={len * 0.3} height={34} fill="#3C3342" />
    {[-0.3, 0, 0.3].map((k) => <line key={k} x1={k * len} y1={-14} x2={k * len} y2={-len * 0.75} stroke="#1E1822" strokeWidth={4} />)}
  </g>
);

export const B02Warships: React.FC<BeatProps> = ({t, beat, w}) => {
  const one = w('one', beat.start);
  const horizon = 900, wind = 9;
  return (
    <CameraRig t={t} base={{x: 540, y: 960, z: 1.04}} moves={[{kind: 'push', t0: beat.start, t1: beat.end}, {kind: 'punch', t: one, to: [540, 1100], z: 1.2}]}>
      <TimeSky tod="day" t={t} horizon={horizon} sunX={760} sunY={420} />
      <GerstnerSea t={t} wind={wind} horizon={horizon} pxPerM={60} sunX={760} />
      {[[180, 960, 0.45], [420, 990, 0.6], [690, 975, 0.5], [880, 1020, 0.75], [300, 1080, 1]].map(([x, y, s], i) => {
        const f = floatAt(x, t, wind, 60 * s, i + 1);
        // the hull sits IN the water: drawn, then the sea's near band redrawn over its lower third
        return <g key={i} transform={`translate(${x} ${y + f.dy * 0.6}) rotate(${f.rotDeg * 0.6}) scale(${s})`}><Hull len={190} /></g>;
      })}
      <rect x={0} y={1110} width={1080} height={810} fill="#0F3B52" opacity={0.0} />
    </CameraRig>
  );
};
