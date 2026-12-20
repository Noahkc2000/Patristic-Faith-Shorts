/* Prop kit drawings, part 3: the house, soldiers, worship and burial, night and the road (Ultra T19). */
import React from 'react';
import {P, INK, K, f, cr, lw, PotArt, Stick, Cord, Blob, Lines, Flame} from './artKit';
import type {Art} from './ArtVessels';
import {lampArt} from './ArtVessels';

const lowTable: Art = (W, H) => {
  const sw = lw(W, H), ry = W * 0.12;
  return (
    <g>
      <Stick a={[0, -H + ry * 0.4]} b={[0, -ry * 1.3]} w={11} fill={K.woodD} sw={sw * 0.8} cap="butt" />
      {[-1, 1].map((sd) => <Stick key={sd} a={[sd * W * 0.3, -H + ry * 0.5]} b={[sd * W * 0.38, -3]} w={12} fill={sd > 0 ? K.woodD : K.wood} sw={sw * 0.8} cap="butt" />)}
      <path d={`M ${f(-W / 2)} ${f(-H)} L ${f(-W / 2)} ${f(-H + 9)} Q 0 ${f(-H + 9 + ry * 2)} ${f(W / 2)} ${f(-H + 9)} L ${f(W / 2)} ${f(-H)} Z`} fill={K.wood} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <ellipse cx={0} cy={f(-H)} rx={f(W / 2)} ry={f(ry)} fill={K.woodL} stroke={INK} strokeWidth={sw} />
      <Lines d={`M ${f(-W * 0.3)} ${f(-H - ry * 0.2)} Q 0 ${f(-H + ry * 0.3)} ${f(W * 0.34)} ${f(-H - ry * 0.3)} M ${f(-W * 0.2)} ${f(-H + ry * 0.4)} Q 0 ${f(-H + ry * 0.7)} ${f(W * 0.24)} ${f(-H + ry * 0.36)}`} c={K.wood} w={1.8} />
    </g>
  );
};
const stool: Art = (W, H) => {
  const sw = lw(W, H);
  return (
    <g>
      {[-1, 1].map((sd) => <Stick key={`b${sd}`} a={[sd * W * 0.3, -H * 0.9]} b={[sd * W * 0.3, -H * 0.16]} w={8} fill={K.woodD} sw={sw * 0.7} cap="butt" />)}
      <Stick a={[-W * 0.3, -H * 0.5]} b={[W * 0.3, -H * 0.5]} w={5} fill={K.woodD} sw={sw * 0.6} />
      {[-1, 1].map((sd) => <Stick key={`f${sd}`} a={[sd * W * 0.44, -H * 0.9]} b={[sd * W * 0.44, 0]} w={10} fill={sd > 0 ? K.woodD : K.wood} sw={sw * 0.8} cap="butt" />)}
      <Stick a={[-W * 0.44, -H * 0.34]} b={[W * 0.44, -H * 0.34]} w={6} fill={K.wood} sw={sw * 0.7} />
      <Blob d={`M ${f(-W * 0.5)} ${f(-H * 0.86)} L ${f(-W * 0.36)} ${f(-H)} L ${f(W * 0.36)} ${f(-H)} L ${f(W * 0.5)} ${f(-H * 0.86)} Z`} fill={K.reed} sw={sw} />
      <Lines d={[-0.3, -0.15, 0, 0.15, 0.3].map((u) => `M ${f(W * u * 1.3)} ${f(-H * 0.87)} L ${f(W * u)} ${f(-H * 0.99)}`).join(' ') + ` M ${f(-W * 0.43)} ${f(-H * 0.93)} L ${f(W * 0.43)} ${f(-H * 0.93)}`} c={K.reedD} w={1.6} />
      <Blob d={`M ${f(-W * 0.5)} ${f(-H * 0.86)} L ${f(W * 0.5)} ${f(-H * 0.86)} L ${f(W * 0.5)} ${f(-H * 0.78)} L ${f(-W * 0.5)} ${f(-H * 0.78)} Z`} fill={K.woodL} sw={sw * 0.9} />
    </g>
  );
};
const matRoll: Art = (W, H) => {
  const r = W / 2, sw = lw(W, H);
  return (
    <g>
      <path d={`M ${f(-r)} ${f(-H + 8)} L ${f(-r)} -4 Q 0 ${f(r * 0.5)} ${f(r)} -4 L ${f(r)} ${f(-H + 8)} Z`} fill={K.reed} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M ${f(r * 0.36)} ${f(-H + 8)} L ${f(r * 0.36)} 3 Q ${f(r * 0.8)} 2 ${f(r)} -4 L ${f(r)} ${f(-H + 8)} Z`} fill={K.reedD} opacity={0.6} />
      <Lines d={[-0.7, -0.4, -0.1, 0.2].map((u) => `M ${f(r * u)} ${f(-H + 12)} L ${f(r * u)} -2`).join(' ')} c={K.reedD} w={1.5} o={0.7} />
      <ellipse cx={0} cy={f(-H + 8)} rx={f(r)} ry={f(r * 0.3)} fill={K.reedL} stroke={INK} strokeWidth={sw} />
      <path d={`M ${f(-r * 0.6)} ${f(-H + 8)} a ${f(r * 0.6)} ${f(r * 0.18)} 0 1 1 ${f(r * 1.06)} ${f(r * 0.05)} a ${f(r * 0.34)} ${f(r * 0.1)} 0 1 1 ${f(-r * 0.62)} ${f(-r * 0.03)}`} fill="none" stroke={K.reedD} strokeWidth={1.8} />
      {[0.28, 0.72].map((y) => <g key={y}><path d={`M ${f(-r)} ${f(-H * y)} Q 0 ${f(-H * y + r * 0.5)} ${f(r)} ${f(-H * y)}`} fill="none" stroke={INK} strokeWidth={7} /><path d={`M ${f(-r)} ${f(-H * y)} Q 0 ${f(-H * y + r * 0.5)} ${f(r)} ${f(-H * y)}`} fill="none" stroke={K.rope} strokeWidth={3.6} /></g>)}
    </g>
  );
};
const cushion: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(-W * 0.5)} ${f(-H * 0.3)} Q ${f(-W * 0.52)} ${f(-H * 0.9)} ${f(-W * 0.3)} ${f(-H * 0.94)} Q 0 ${f(-H * 0.78)} ${f(W * 0.3)} ${f(-H * 0.94)} Q ${f(W * 0.52)} ${f(-H * 0.9)} ${f(W * 0.5)} ${f(-H * 0.3)} Q ${f(W * 0.46)} 0 0 0 Q ${f(-W * 0.46)} 0 ${f(-W * 0.5)} ${f(-H * 0.3)} Z`} fill="#9A4A36" sw={3.4} />
    <path d={`M ${f(W * 0.12)} -2 Q ${f(W * 0.46)} ${f(-H * 0.06)} ${f(W * 0.48)} ${f(-H * 0.4)} Q ${f(W * 0.48)} ${f(-H * 0.8)} ${f(W * 0.34)} ${f(-H * 0.9)} Q ${f(W * 0.36)} ${f(-H * 0.4)} ${f(W * 0.12)} -2 Z`} fill="#6E3024" opacity={0.6} />
    {[-0.24, 0, 0.24].map((u) => <path key={u} d={`M ${f(W * u)} ${f(-H * (u === 0 ? 0.82 : 0.9))} Q ${f(W * u * 1.06)} ${f(-H * 0.4)} ${f(W * u)} -3`} fill="none" stroke={K.linen} strokeWidth={5} opacity={0.75} />)}
    <Lines d={`M ${f(-W * 0.44)} ${f(-H * 0.2)} Q 0 ${f(-H * 0.06)} ${f(W * 0.44)} ${f(-H * 0.2)}`} c="#5E281E" w={2} />
  </g>
);
const key: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(-W / 2)} ${f(-H * 0.2)} L ${f(W * 0.3)} ${f(-H * 0.2)} L ${f(W * 0.3)} ${f(-H * 0.34)} L ${f(W / 2)} ${f(-H * 0.34)} L ${f(W / 2)} ${f(-H * 0.86)} L ${f(W * 0.22)} ${f(-H * 0.86)} L ${f(W * 0.18)} ${f(-H * 0.66)} L ${f(-W / 2)} ${f(-H * 0.66)} Z`} fill={K.woodL} sw={2.6} />
    {/* the pegs that LIFT the pins */}
    {[0.26, 0.35, 0.44].map((u) => <Blob key={u} d={`M ${f(W * u - 3)} ${f(-H * 0.84)} L ${f(W * u - 3)} ${f(-H * 1.3)} L ${f(W * u + 3)} ${f(-H * 1.3)} L ${f(W * u + 3)} ${f(-H * 0.84)} Z`} fill={K.wood} sw={1.8} />)}
    <circle cx={f(-W * 0.42)} cy={f(-H * 0.43)} r={3.4} fill="#3A2A1A" />
    <path d={`M ${f(-W * 0.42)} ${f(-H * 0.43)} Q ${f(-W * 0.6)} ${f(-H * 0.2)} ${f(-W * 0.56)} ${f(H * 0.5)}`} fill="none" stroke={K.leather} strokeWidth={2.6} strokeLinecap="round" />
    <Lines d={`M ${f(-W * 0.34)} ${f(-H * 0.43)} L ${f(W * 0.14)} ${f(-H * 0.43)}`} c={K.wood} w={1.6} />
  </g>
);
const broom: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(-W * 0.14)} ${f(-H)} L ${f(W * 0.14)} ${f(-H)} L ${f(W * 0.2)} ${f(-H * 0.72)} Q ${f(W * 0.44)} ${f(-H * 0.4)} ${f(W * 0.5)} ${f(-H * 0.02)} L ${f(W * 0.26)} ${f(-H * 0.06)} L ${f(W * 0.1)} 0 L ${f(-W * 0.12)} ${f(-H * 0.05)} L ${f(-W * 0.3)} 0 L ${f(-W * 0.5)} ${f(-H * 0.04)} Q ${f(-W * 0.44)} ${f(-H * 0.4)} ${f(-W * 0.2)} ${f(-H * 0.72)} Z`} fill={K.reed} sw={3} />
    <Lines d={[-0.36, -0.2, -0.04, 0.12, 0.3].map((u) => `M ${f(W * u * 0.4)} ${f(-H * 0.7)} Q ${f(W * u * 0.8)} ${f(-H * 0.4)} ${f(W * u)} ${f(-H * 0.06)}`).join(' ')} c={K.reedD} w={1.8} />
    <path d={`M ${f(W * 0.08)} ${f(-H * 0.7)} Q ${f(W * 0.36)} ${f(-H * 0.4)} ${f(W * 0.44)} ${f(-H * 0.06)} L ${f(W * 0.26)} ${f(-H * 0.07)} Q ${f(W * 0.24)} ${f(-H * 0.4)} ${f(W * 0.08)} ${f(-H * 0.7)} Z`} fill={K.reedD} opacity={0.5} />
    {[0.74, 0.8, 0.92].map((y) => <path key={y} d={`M ${f(-W * (0.15 + (0.92 - y) * 0.3))} ${f(-H * y)} L ${f(W * (0.15 + (0.92 - y) * 0.3))} ${f(-H * y)}`} stroke={K.ropeD} strokeWidth={4} strokeLinecap="round" />)}
  </g>
);
const mirror: Art = (W, H) => {
  const r = W * 0.48, cy = -H + r;
  return (
    <g>
      <Blob d={`M ${f(-W * 0.1)} 0 L ${f(W * 0.1)} 0 L ${f(W * 0.07)} ${f(cy + r * 0.9)} L ${f(-W * 0.07)} ${f(cy + r * 0.9)} Z`} fill={K.bronzeD} sw={2.4} />
      <ellipse cx={0} cy={f(-H * 0.06)} rx={f(W * 0.14)} ry={3} fill={K.bronzeD} stroke={INK} strokeWidth={1.8} />
      <circle cx={0} cy={f(cy)} r={f(r)} fill={K.bronze} stroke={INK} strokeWidth={2.8} />
      <circle cx={0} cy={f(cy)} r={f(r * 0.84)} fill={K.bronzeL} stroke={K.bronzeD} strokeWidth={1.4} />
      {/* a DIM reflection: bronze, not glass */}
      <path d={`M ${f(-r * 0.5)} ${f(cy - r * 0.2)} Q ${f(-r * 0.3)} ${f(cy - r * 0.62)} ${f(r * 0.1)} ${f(cy - r * 0.62)}`} fill="none" stroke="#F6E8B4" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};
const gladius: Art = (W, H) => {
  const sw = lw(W, H) * 0.8, top = -H * 0.74;
  return (
    <g>
      <Blob d={`M ${f(-W * 0.34)} ${f(top)} L ${f(W * 0.34)} ${f(top)} L ${f(W * 0.26)} ${f(-H * 0.12)} L 0 ${f(-H * 0.02)} L ${f(-W * 0.26)} ${f(-H * 0.12)} Z`} fill="#7A3A2A" sw={sw} />
      <path d={`M ${f(W * 0.08)} ${f(top)} L ${f(W * 0.34)} ${f(top)} L ${f(W * 0.26)} ${f(-H * 0.12)} L ${f(W * 0.04)} ${f(-H * 0.04)} Z`} fill="#55241A" opacity={0.6} />
      {/* the bronze frame, its bands and the four rings it hangs by */}
      {[0.72, 0.56, 0.16].map((y) => <path key={y} d={`M ${f(-W * (0.26 + y * 0.1))} ${f(-H * y)} L ${f(W * (0.26 + y * 0.1))} ${f(-H * y)}`} stroke={INK} strokeWidth={7} />)}
      {[0.72, 0.56, 0.16].map((y) => <path key={y} d={`M ${f(-W * (0.26 + y * 0.1))} ${f(-H * y)} L ${f(W * (0.26 + y * 0.1))} ${f(-H * y)}`} stroke={K.bronze} strokeWidth={3.6} />)}
      {[0.72, 0.56].flatMap((y) => [-1, 1].map((sd) => <circle key={`${y}${sd}`} cx={f(sd * W * 0.46)} cy={f(-H * y)} r={4} fill="none" stroke={K.bronzeD} strokeWidth={2.4} />))}
      <circle cx={0} cy={f(-H * 0.04)} r={5} fill={K.bronze} stroke={INK} strokeWidth={sw * 0.8} />
      {/* guard, ribbed grip, round pommel */}
      <ellipse cx={0} cy={f(top - 4)} rx={f(W * 0.48)} ry={6} fill={K.woodL} stroke={INK} strokeWidth={sw} />
      <Blob d={`M ${f(-W * 0.18)} ${f(top - 8)} L ${f(W * 0.18)} ${f(top - 8)} L ${f(W * 0.16)} ${f(-H * 0.93)} L ${f(-W * 0.16)} ${f(-H * 0.93)} Z`} fill="#E6DCC0" sw={sw} />
      <Lines d={[0.8, 0.84, 0.88].map((y) => `M ${f(-W * 0.17)} ${f(-H * y)} L ${f(W * 0.17)} ${f(-H * y)}`).join(' ')} c="#A89C7A" w={1.8} />
      <ellipse cx={0} cy={f(-H * 0.96)} rx={f(W * 0.34)} ry={f(H * 0.04)} fill={K.woodL} stroke={INK} strokeWidth={sw} />
    </g>
  );
};
const spear: Art = (W, H) => (
  <g>
    <Stick a={[0, -H * 0.03]} b={[0, -H * 0.9]} w={7.6} fill={K.woodL} sw={2.6} cap="butt" />
    <Blob d={`M -3.4 ${f(-H * 0.03)} L 3.4 ${f(-H * 0.03)} L 0 0 Z`} fill={K.iron} sw={2} />
    <Blob d={`M -4.4 ${f(-H * 0.885)} L 4.4 ${f(-H * 0.885)} L 4 ${f(-H * 0.905)} Q ${f(W * 0.5)} ${f(-H * 0.93)} 0 ${f(-H)} Q ${f(-W * 0.5)} ${f(-H * 0.93)} -4 ${f(-H * 0.905)} Z`} fill={K.iron} sw={2.6} />
    <path d={`M 0 ${f(-H * 0.905)} L 0 ${f(-H * 0.99)}`} stroke={K.ironL} strokeWidth={1.8} />
  </g>
);
const ovalShield: Art = (W, H) => {
  const sw = lw(W, H);
  return (
    <g>
      <ellipse cx={0} cy={f(-H / 2)} rx={f(W / 2)} ry={f(H / 2)} fill={K.bronzeD} stroke={INK} strokeWidth={sw} />
      <ellipse cx={0} cy={f(-H / 2)} rx={f(W / 2 - 9)} ry={f(H / 2 - 9)} fill="#8E3A2C" stroke={INK} strokeWidth={sw * 0.6} />
      <path d={`M ${f(W * 0.1)} ${f(-H * 0.03)} A ${f(W / 2 - 9)} ${f(H / 2 - 9)} 0 0 0 ${f(W * 0.1)} ${f(-H * 0.97)} A ${f(W * 0.3)} ${f(H / 2 - 9)} 0 0 1 ${f(W * 0.1)} ${f(-H * 0.03)} Z`} fill="#5E2218" opacity={0.5} />
      <Lines d={`M 0 ${f(-H * 0.06)} L 0 ${f(-H * 0.38)} M 0 ${f(-H * 0.62)} L 0 ${f(-H * 0.94)}`} c="#6E2A20" w={2.4} />
      {/* the round boss over the hand grip */}
      <circle cx={0} cy={f(-H / 2)} r={f(W * 0.2)} fill={K.ironD} stroke={INK} strokeWidth={sw * 0.8} />
      <circle cx={0} cy={f(-H / 2)} r={f(W * 0.12)} fill={K.iron} stroke={INK} strokeWidth={sw * 0.7} />
      <path d={`M ${f(-W * 0.07)} ${f(-H / 2 - W * 0.03)} Q ${f(-W * 0.04)} ${f(-H / 2 - W * 0.08)} ${f(W * 0.02)} ${f(-H / 2 - W * 0.08)}`} fill="none" stroke={K.ironL} strokeWidth={3} strokeLinecap="round" />
      {[0, 90, 180, 270].map((a) => <circle key={a} cx={f(Math.cos((a * Math.PI) / 180) * W * 0.165)} cy={f(-H / 2 + Math.sin((a * Math.PI) / 180) * W * 0.165)} r={2.6} fill={K.ironL} />)}
    </g>
  );
};
const helmet: Art = (W, H) => {
  const sw = lw(W, H);
  return (
    <g>
      {/* the flat neck guard at the back, seen past the bowl */}
      <Blob d={`M ${f(-W * 0.5)} ${f(-H * 0.4)} L ${f(W * 0.5)} ${f(-H * 0.4)} L ${f(W * 0.42)} ${f(-H * 0.32)} L ${f(-W * 0.42)} ${f(-H * 0.32)} Z`} fill={K.bronzeD} sw={sw * 0.8} />
      {[-1, 1].map((sd) => <Blob key={sd} d={`M ${f(sd * W * 0.4)} ${f(-H * 0.46)} L ${f(sd * W * 0.14)} ${f(-H * 0.46)} Q ${f(sd * W * 0.1)} ${f(-H * 0.2)} ${f(sd * W * 0.2)} ${f(-H * 0.02)} Q ${f(sd * W * 0.36)} ${f(-H * 0.04)} ${f(sd * W * 0.42)} ${f(-H * 0.2)} Z`} fill={sd > 0 ? K.bronzeD : K.bronze} sw={sw * 0.9} />)}
      <Blob d={`M ${f(-W * 0.44)} ${f(-H * 0.44)} Q ${f(-W * 0.46)} ${f(-H * 0.94)} 0 ${f(-H * 0.94)} Q ${f(W * 0.46)} ${f(-H * 0.94)} ${f(W * 0.44)} ${f(-H * 0.44)} Z`} fill={K.bronze} sw={sw} />
      <path d={`M ${f(W * 0.12)} ${f(-H * 0.46)} Q ${f(W * 0.34)} ${f(-H * 0.7)} ${f(W * 0.1)} ${f(-H * 0.92)} Q ${f(W * 0.44)} ${f(-H * 0.88)} ${f(W * 0.42)} ${f(-H * 0.46)} Z`} fill={K.bronzeD} opacity={0.6} />
      <path d={`M ${f(-W * 0.28)} ${f(-H * 0.6)} Q ${f(-W * 0.26)} ${f(-H * 0.82)} ${f(-W * 0.06)} ${f(-H * 0.88)}`} fill="none" stroke={K.bronzeL} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
      {/* the brow bar and the small knob */}
      <Blob d={`M ${f(-W * 0.47)} ${f(-H * 0.52)} L ${f(W * 0.47)} ${f(-H * 0.52)} L ${f(W * 0.47)} ${f(-H * 0.43)} L ${f(-W * 0.47)} ${f(-H * 0.43)} Z`} fill={K.bronzeL} sw={sw * 0.8} />
      <Blob d={`M -6 ${f(-H * 0.93)} L -4 ${f(-H)} L 4 ${f(-H)} L 6 ${f(-H * 0.93)} Z`} fill={K.bronzeL} sw={sw * 0.8} />
    </g>
  );
};
const vineStick: Art = (W, H) => (
  <g>
    <Cord pts={[[0, 0], [W * 0.14, -H * 0.24], [-W * 0.1, -H * 0.5], [W * 0.12, -H * 0.76], [0, -H]]} w={8} fill="#7A5A3A" sw={2.6} />
    {[[0.1, 0.24], [-0.08, 0.5], [0.1, 0.76]].map(([u, v], i) => <ellipse key={i} cx={f(W * u)} cy={f(-H * v)} rx={6} ry={4.4} fill="#5E4228" stroke={INK} strokeWidth={1.6} />)}
  </g>
);
const shofar: Art = (W, H) => {
  const o: P[] = [[-W * 0.5, -H * 0.22], [-W * 0.2, -H * 0.06], [W * 0.14, -H * 0.08], [W * 0.4, -H * 0.4], [W * 0.5, -H * 0.96]];
  const i: P[] = [[W * 0.3, -H], [W * 0.22, -H * 0.56], [W * 0.04, -H * 0.36], [-W * 0.22, -H * 0.3], [-W * 0.5, -H * 0.34]];
  return (
    <g>
      <Blob d={`M ${f(o[0][0])} ${f(o[0][1])} ${cr(o)} L ${f(i[0][0])} ${f(i[0][1])} ${cr(i)} Z`} fill="#C9B48C" sw={2.8} />
      <Lines d={[0.0, 0.14, 0.26, 0.36].map((u) => `M ${f(W * u)} ${f(-H * (0.1 + u * 0.7))} L ${f(W * (u - 0.04))} ${f(-H * (0.34 + u * 0.5))}`).join(' ')} c="#8E7A54" w={1.8} />
      <path d={`M ${f(-W * 0.44)} ${f(-H * 0.2)} Q ${f(-W * 0.1)} ${f(-H * 0.02)} ${f(W * 0.16)} ${f(-H * 0.12)}`} fill="none" stroke="#7A6644" strokeWidth={3} opacity={0.6} />
      <ellipse cx={f(W * 0.4)} cy={f(-H * 0.98)} rx={f(W * 0.1)} ry={3.6} fill="#3A2E1E" stroke={INK} strokeWidth={2} />
    </g>
  );
};
const trumpet: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(-W / 2)} ${f(-H * 0.6)} L ${f(W * 0.2)} ${f(-H * 0.64)} Q ${f(W * 0.38)} ${f(-H * 0.7)} ${f(W / 2)} ${f(-H)} L ${f(W / 2)} 0 Q ${f(W * 0.38)} ${f(-H * 0.3)} ${f(W * 0.2)} ${f(-H * 0.36)} L ${f(-W / 2)} ${f(-H * 0.4)} Z`} fill={K.silver} sw={2.6} />
    <path d={`M ${f(-W * 0.46)} ${f(-H * 0.43)} L ${f(W * 0.2)} ${f(-H * 0.39)} Q ${f(W * 0.38)} ${f(-H * 0.33)} ${f(W * 0.49)} ${f(-H * 0.05)}`} fill="none" stroke={K.silverD} strokeWidth={2.6} opacity={0.8} />
    <ellipse cx={f(W / 2)} cy={f(-H / 2)} rx={3.4} ry={f(H / 2)} fill="#6E747C" stroke={INK} strokeWidth={2} />
    {[-0.1, 0.16].map((u) => <path key={u} d={`M ${f(W * u)} ${f(-H * 0.66)} L ${f(W * u)} ${f(-H * 0.34)}`} stroke={K.silverD} strokeWidth={3} />)}
    <Blob d={`M ${f(-W / 2 - 6)} ${f(-H * 0.68)} L ${f(-W / 2)} ${f(-H * 0.62)} L ${f(-W / 2)} ${f(-H * 0.38)} L ${f(-W / 2 - 6)} ${f(-H * 0.32)} Z`} fill={K.silverD} sw={1.8} />
  </g>
);
const lyre: Art = (W, H) => {
  const sw = lw(W, H), n = 10;
  return (
    <g>
      {/* two arms rising from the box to the crossbar */}
      <Cord pts={[[-W * 0.3, -H * 0.36], [-W * 0.46, -H * 0.62], [-W * 0.34, -H * 0.94]]} w={9} fill={K.wood} sw={sw * 0.7} />
      <Cord pts={[[W * 0.3, -H * 0.36], [W * 0.46, -H * 0.6], [W * 0.38, -H * 0.9]]} w={9} fill={K.woodD} sw={sw * 0.7} />
      <Blob d={`M ${f(-W * 0.34)} ${f(-H * 0.4)} Q ${f(-W * 0.44)} ${f(-H * 0.14)} ${f(-W * 0.24)} ${f(-H * 0.02)} Q 0 ${f(H * 0.03)} ${f(W * 0.24)} ${f(-H * 0.02)} Q ${f(W * 0.44)} ${f(-H * 0.14)} ${f(W * 0.34)} ${f(-H * 0.4)} Z`} fill={K.woodL} sw={sw} />
      <path d={`M ${f(W * 0.1)} ${f(-H * 0.01)} Q ${f(W * 0.4)} ${f(-H * 0.12)} ${f(W * 0.32)} ${f(-H * 0.39)} L ${f(W * 0.16)} ${f(-H * 0.39)} Z`} fill={K.wood} opacity={0.6} />
      {Array.from({length: n}).map((_, i) => { const u = (i - (n - 1) / 2) / (n - 1); return <path key={i} d={`M ${f(W * u * 0.6 + W * 0.01)} ${f(-H * 0.925 + u * H * 0.04)} L ${f(W * u * 0.36)} ${f(-H * 0.16)}`} stroke="#E8DEC0" strokeWidth={1.3} />; })}
      <Stick a={[-W * 0.2, -H * 0.16]} b={[W * 0.2, -H * 0.16]} w={4} fill={K.woodD} sw={1.8} />
      {/* the yoke (crossbar) the strings are tied to */}
      <Stick a={[-W * 0.42, -H * 0.95]} b={[W * 0.46, -H * 0.9]} w={8} fill={K.woodL} sw={sw * 0.8} />
    </g>
  );
};
const handDrum: Art = (W, H) => {
  const sw = lw(W, H);
  return (
    <g>
      <ellipse cx={f(W * 0.05)} cy={f(-H / 2)} rx={f(W * 0.47)} ry={f(H / 2)} fill={K.woodD} stroke={INK} strokeWidth={sw} />
      <ellipse cx={f(-W * 0.02)} cy={f(-H / 2)} rx={f(W * 0.46)} ry={f(H * 0.49)} fill="#E4D6B4" stroke={INK} strokeWidth={sw} />
      <ellipse cx={f(-W * 0.02)} cy={f(-H / 2)} rx={f(W * 0.36)} ry={f(H * 0.39)} fill="none" stroke="#C4B48C" strokeWidth={2} />
      <ellipse cx={f(-W * 0.06)} cy={f(-H * 0.46)} rx={f(W * 0.14)} ry={f(H * 0.12)} fill="#D2C29C" opacity={0.8} />
      {Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={f(-W * 0.02 + Math.cos(a) * W * 0.42)} cy={f(-H / 2 + Math.sin(a) * H * 0.45)} r={1.8} fill={K.leatherD} />; })}
    </g>
  );
};
/** the Temple lampstand: a centre shaft, six branches rising to ONE level, seven OIL lamps, a three-legged base */
const menorah: Art = (W, H, o) => {
  const sw = lw(W, H), topY = -H * 0.9, cy = -H * 0.9;
  const arm = (r: number, sd: number) => `M 0 ${f(cy + r)} A ${f(r)} ${f(r)} 0 0 ${sd > 0 ? 0 : 1} ${f(sd * r)} ${f(cy)}`;
  const R = [W * 0.15, W * 0.3, W * 0.45];
  return (
    <g>
      {[-1, 0, 1].map((sd) => <g key={sd}><Stick a={[0, -H * 0.16]} b={[sd * W * 0.2, -5]} w={10} fill={sd > 0 ? K.goldD : K.gold} sw={sw * 0.7} /><Blob d={`M ${f(sd * W * 0.2 - 12)} 0 L ${f(sd * W * 0.2 + 12)} 0 L ${f(sd * W * 0.2 + 7)} -10 L ${f(sd * W * 0.2 - 7)} -10 Z`} fill={K.goldD} sw={sw * 0.7} /></g>)}
      {R.flatMap((r) => [-1, 1].map((sd) => <g key={`${r}${sd}`}><path d={arm(r, sd)} fill="none" stroke={INK} strokeWidth={11 + sw * 1.4} /><path d={arm(r, sd)} fill="none" stroke={sd > 0 ? K.goldD : K.gold} strokeWidth={10} />
        {[0.35, 0.72].map((k) => { const a = (Math.PI / 2) * k; return <ellipse key={k} cx={f(sd * r * Math.sin(a + 0.0001) * 1)} cy={f(cy + r * Math.cos(a))} rx={9} ry={7} fill={K.goldL} stroke={INK} strokeWidth={sw * 0.6} transform={`rotate(${f(-sd * (90 - k * 90))} ${f(sd * r * Math.sin(a))} ${f(cy + r * Math.cos(a))})`} />; })}</g>))}
      <Stick a={[0, -H * 0.14]} b={[0, topY]} w={12} fill={K.gold} sw={sw * 0.8} cap="butt" />
      <path d={`M 3.4 ${f(-H * 0.15)} L 3.4 ${f(topY)}`} stroke={K.goldD} strokeWidth={3.6} opacity={0.8} />
      {[0.16, 0.3, 0.46, 0.62, 0.78].map((y) => <ellipse key={y} cx={0} cy={f(-H * y)} rx={13} ry={8} fill={K.goldL} stroke={INK} strokeWidth={sw * 0.6} />)}
      {/* seven cups, each with an oil lamp: the wick and flame at the lamp's nozzle */}
      {[-R[2], -R[1], -R[0], 0, R[0], R[1], R[2]].map((x, i) => <g key={i} transform={`translate(${f(x)} ${f(topY)})`}>
        <Blob d="M -16 -14 L 16 -14 L 9 2 L -9 2 Z" fill={K.gold} sw={sw * 0.7} /><ellipse cx={0} cy={-14} rx={16} ry={4.6} fill={K.goldL} stroke={INK} strokeWidth={sw * 0.6} />
        <g transform="translate(-3 -15)">{lampArt(30, 10, {...o, seed: i * 3})}</g>
      </g>)}
    </g>
  );
};
const ossuary: Art = (W, H) => {
  const sw = lw(W, H), lid = H * 0.24, ft = H * 0.06;
  const rosette = (cx: number, cy: number, r: number, k: string) => (
    <g key={k}><circle cx={f(cx)} cy={f(cy)} r={f(r)} fill="none" stroke={K.limeD} strokeWidth={2.2} />
      {Array.from({length: 6}).map((_, i) => { const a = (i / 6) * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r, n: P = [-Math.sin(a), Math.cos(a)];
        return <path key={i} d={`M ${f(cx)} ${f(cy)} Q ${f((cx + x) / 2 + n[0] * r * 0.3)} ${f((cy + y) / 2 + n[1] * r * 0.3)} ${f(x)} ${f(y)} Q ${f((cx + x) / 2 - n[0] * r * 0.3)} ${f((cy + y) / 2 - n[1] * r * 0.3)} ${f(cx)} ${f(cy)} Z`} fill="#C2B89C" stroke={K.limeD} strokeWidth={1.4} />; })}</g>
  );
  return (
    <g>
      {[-1, 1].map((sd) => <Blob key={sd} d={`M ${f(sd * W * 0.44 - 10)} 0 L ${f(sd * W * 0.44 + 10)} 0 L ${f(sd * W * 0.44 + 10)} ${f(-ft - 3)} L ${f(sd * W * 0.44 - 10)} ${f(-ft - 3)} Z`} fill={K.limeD} sw={sw * 0.8} />)}
      <Blob d={`M ${f(-W / 2)} ${f(-ft)} L ${f(W / 2)} ${f(-ft)} L ${f(W / 2)} ${f(-H + lid)} L ${f(-W / 2)} ${f(-H + lid)} Z`} fill={K.lime} sw={sw} />
      <path d={`M ${f(W * 0.34)} ${f(-ft)} L ${f(W / 2)} ${f(-ft)} L ${f(W / 2)} ${f(-H + lid)} L ${f(W * 0.34)} ${f(-H + lid)} Z`} fill={K.limeD} opacity={0.5} />
      <path d={`M ${f(-W * 0.45)} ${f(-ft - 6)} L ${f(W * 0.45)} ${f(-ft - 6)} L ${f(W * 0.45)} ${f(-H + lid + 6)} L ${f(-W * 0.45)} ${f(-H + lid + 6)} Z`} fill="none" stroke={K.limeD} strokeWidth={2} />
      {rosette(-W * 0.22, -(H - lid + ft) / 2, (H - lid - ft) * 0.34, 'a')}{rosette(W * 0.22, -(H - lid + ft) / 2, (H - lid - ft) * 0.34, 'b')}
      {/* the low gabled lid */}
      <Blob d={`M ${f(-W / 2 - 4)} ${f(-H + lid)} L ${f(W / 2 + 4)} ${f(-H + lid)} L ${f(W * 0.3)} ${f(-H)} L ${f(-W * 0.3)} ${f(-H)} Z`} fill="#E4DCC6" sw={sw} />
      <path d={`M ${f(W * 0.2)} ${f(-H + lid)} L ${f(W / 2 + 4)} ${f(-H + lid)} L ${f(W * 0.3)} ${f(-H)} L ${f(W * 0.14)} ${f(-H)} Z`} fill={K.limeD} opacity={0.4} />
    </g>
  );
};
const lantern: Art = (W, H, o) => {
  const sw = lw(W, H), body = H * 0.62, lidH = H * 0.2;
  return (
    <g>
      {/* the carrying handle on its chains */}
      <path d={`M ${f(-W * 0.3)} ${f(-H * 0.86)} L ${f(-W * 0.16)} ${f(-H * 1.42)} M ${f(W * 0.3)} ${f(-H * 0.86)} L ${f(W * 0.16)} ${f(-H * 1.42)}`} stroke={K.bronzeD} strokeWidth={2.4} strokeDasharray="4 3" />
      <path d={`M ${f(-W * 0.18)} ${f(-H * 1.42)} Q 0 ${f(-H * 1.6)} ${f(W * 0.18)} ${f(-H * 1.42)}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /><path d={`M ${f(-W * 0.18)} ${f(-H * 1.42)} Q 0 ${f(-H * 1.6)} ${f(W * 0.18)} ${f(-H * 1.42)}`} fill="none" stroke={K.bronze} strokeWidth={3} strokeLinecap="round" />
      {/* horn panes: cloudy, warm when the lamp inside is lit */}
      <path d={`M ${f(-W * 0.42)} ${f(-H * 0.08)} L ${f(W * 0.42)} ${f(-H * 0.08)} L ${f(W * 0.42)} ${f(-H * 0.08 - body)} L ${f(-W * 0.42)} ${f(-H * 0.08 - body)} Z`} fill={o.lit ? '#F4C86A' : '#C9B894'} stroke={INK} strokeWidth={sw * 0.7} />
      {o.lit && <ellipse cx={0} cy={f(-H * 0.34)} rx={f(W * 0.26)} ry={f(body * 0.34)} fill="#FFF0B0" opacity={0.75} />}
      {o.lit && <g opacity={0.9}><Flame x={0} y={-H * 0.2} s={0.8} t={o.t} seed={o.seed ?? 0} /></g>}
      <path d={`M ${f(W * 0.14)} ${f(-H * 0.08)} L ${f(W * 0.42)} ${f(-H * 0.08)} L ${f(W * 0.42)} ${f(-H * 0.08 - body)} L ${f(W * 0.14)} ${f(-H * 0.08 - body)} Z`} fill="#8E7A54" opacity={0.3} />
      {[-0.42, 0, 0.42].map((u) => <Stick key={u} a={[W * u, -H * 0.08]} b={[W * u, -H * 0.08 - body]} w={u === 0 ? 2.6 : 4.4} fill={u > 0 ? K.bronzeD : K.bronze} sw={1.8} cap="butt" />)}
      <Blob d={`M ${f(-W / 2)} 0 L ${f(W / 2)} 0 L ${f(W / 2)} ${f(-H * 0.09)} L ${f(-W / 2)} ${f(-H * 0.09)} Z`} fill={K.bronze} sw={sw * 0.8} />
      <Blob d={`M ${f(-W / 2)} ${f(-H * 0.07 - body)} L ${f(W / 2)} ${f(-H * 0.07 - body)} Q ${f(W * 0.36)} ${f(-H * 0.07 - body - lidH)} 0 ${f(-H)} Q ${f(-W * 0.36)} ${f(-H * 0.07 - body - lidH)} ${f(-W / 2)} ${f(-H * 0.07 - body)} Z`} fill={K.bronze} sw={sw * 0.8} />
      {[-0.18, 0, 0.18].map((u) => <circle key={u} cx={f(W * u)} cy={f(-H * 0.07 - body - lidH * 0.42)} r={1.8} fill="#2A2012" />)}
    </g>
  );
};
const torch: Art = (W, H, o) => (
  <g>
    <Blob d={`M -6 0 L 6 0 L 9 ${f(-H * 0.7)} L -9 ${f(-H * 0.7)} Z`} fill={K.wood} sw={2.6} />
    <Lines d={`M -2 -4 L -3 ${f(-H * 0.68)} M 3 -4 L 4 ${f(-H * 0.68)}`} c={K.woodD} w={1.6} />
    {[0.2, 0.44, 0.66].map((y) => <path key={y} d={`M ${f(-7 - y * 3)} ${f(-H * y)} L ${f(7 + y * 3)} ${f(-H * y - 3)}`} stroke={K.rope} strokeWidth={3.4} strokeLinecap="round" />)}
    <Blob d={`M -10 ${f(-H * 0.68)} Q ${f(-W * 0.6)} ${f(-H * 0.84)} ${f(-W * 0.34)} ${f(-H * 0.98)} Q 0 ${f(-H * 1.04)} ${f(W * 0.34)} ${f(-H * 0.98)} Q ${f(W * 0.6)} ${f(-H * 0.84)} 10 ${f(-H * 0.68)} Z`} fill="#2E2218" sw={2.8} />
    {o.lit && <g><Flame x={0} y={-H * 0.94} s={2.6} t={o.t} seed={o.seed ?? 0} lean={-3} /><Flame x={-7} y={-H * 0.9} s={1.5} t={o.t * 1.3} seed={(o.seed ?? 0) + 4} lean={-2} /></g>}
  </g>
);
const sandals: Art = (W, H) => (
  <g>
    {[-1, 1].map((sd) => <g key={sd} transform={`translate(${f(sd * W * 0.25)} 0) rotate(${sd * 5})`}>
      <path d={`M ${f(-W * 0.2)} ${f(-H * 0.36)} Q ${f(-W * 0.23)} ${f(-H * 0.8)} 0 ${f(-H * 0.8)} Q ${f(W * 0.23)} ${f(-H * 0.8)} ${f(W * 0.2)} ${f(-H * 0.36)} Q ${f(W * 0.18)} 0 0 0 Q ${f(-W * 0.18)} 0 ${f(-W * 0.2)} ${f(-H * 0.36)} Z`} fill={K.leather} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
      <ellipse cx={0} cy={f(-H * 0.46)} rx={f(W * 0.15)} ry={f(H * 0.22)} fill={K.leatherL} />
      <path d={`M ${f(-W * 0.16)} ${f(-H * 0.5)} Q 0 ${f(-H * 1.5)} ${f(W * 0.16)} ${f(-H * 0.5)} M 0 ${f(-H * 1.0)} L ${f(sd * W * 0.02)} ${f(-H * 0.2)}`} fill="none" stroke={K.leatherD} strokeWidth={3} strokeLinecap="round" />
    </g>)}
  </g>
);

export const ART_LIFE: Record<string, Art> = {
  lowTable, stool, matRoll, cushion, key, broom, mirror, gladius, spear, ovalShield, helmet, vineStick,
  shofar, trumpet, lyre, handDrum, menorah, ossuary, lantern, torch, sandals,
};
export {PotArt};
