/* The painted backdrops of LifeStage2Clip: calm, simple, no 3D set, so the eye stays on the people. Light from the upper left.
   Drawn for the full 1080 x 1920 frame; the half windows show y 420 to 1360 of it. */
import React from 'react';

export type BackProps = {uid: string};
const W = 1080, INK = '#1B1611';

/** a courtyard: a plaster wall that catches the sun from the left, a stone plinth, beaten earth */
export const Wall: React.FC<BackProps & {door?: boolean}> = ({uid, door}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}wl`} x1="0" y1="0" x2="1" y2="0.55"><stop offset="0" stopColor="#F3E4C1" /><stop offset="0.55" stopColor="#E6D0A2" /><stop offset="1" stopColor="#CDB284" /></linearGradient>
      <linearGradient id={`${uid}gr`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B99663" /><stop offset="0.25" stopColor="#CBAA76" /><stop offset="1" stopColor="#B8935E" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={1060} fill={`url(#${uid}wl)`} />
    {/* worn places in the plaster: soft, wide, low contrast */}
    {[[150, 560, 120, 40], [880, 470, 150, 46], [640, 760, 110, 34], [330, 880, 160, 38], [960, 900, 90, 30], [520, 300, 170, 50]].map(([x, y, a, b], i) => <ellipse key={i} cx={x} cy={y} rx={a} ry={b} fill={i % 2 ? '#F7EBCD' : '#D3B988'} opacity={0.32} />)}
    {door && <g transform="translate(-790 0)"><path d="M 838 1024 V 640 Q 838 560 940 560 Q 1042 560 1042 640 V 1024 Z" fill="#5E4630" /><path d="M 838 1024 V 640 Q 838 560 940 560 Q 1042 560 1042 640 V 1010" fill="none" stroke="#B79A68" strokeWidth={20} /><path d="M 850 1024 V 640 Q 850 574 940 574 L 940 590 Q 872 590 872 650 V 1024 Z" fill="#000" opacity={0.25} /></g>}
    <rect x={0} y={1010} width={W} height={56} fill="#C3A777" /><rect x={0} y={1010} width={W} height={7} fill="#E9D6AC" />
    {[120, 330, 520, 760, 950].map((x) => <path key={x} d={`M ${x} 1018 V 1064`} stroke="#9F8354" strokeWidth={4} />)}
    <rect x={0} y={1062} width={W} height={860} fill={`url(#${uid}gr)`} />
    <rect x={0} y={1062} width={W} height={16} fill="#7E6238" opacity={0.35} />
    {[[90, 1140, 30], [610, 1105, 22], [980, 1180, 34], [420, 1390, 40], [830, 1450, 46], [180, 1560, 50]].map(([x, y, a], i) => <ellipse key={i} cx={x} cy={y} rx={a} ry={a * 0.22} fill="#A5834F" opacity={0.6} />)}
  </g>
);

/** open country: a soft morning sky, hills, and either a field or the lake behind a low stone wall. `low` = a lower eye (more sky) */
export const HillsLake: React.FC<BackProps & {lake: boolean; wall?: boolean; low?: boolean}> = ({uid, lake, wall, low}) => {
  const dy = low ? 150 : 0;
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}sk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8FBBD6" /><stop offset="0.62" stopColor="#CFE0DC" /><stop offset="1" stopColor="#F6E6C2" /></linearGradient>
        <linearGradient id={`${uid}lk`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B7D0D2" /><stop offset="1" stopColor="#5E95A8" /></linearGradient>
        <linearGradient id={`${uid}fd`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFB878" /><stop offset="0.3" stopColor="#CDB985" /><stop offset="1" stopColor="#B99B66" /></linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={1100 + dy} fill={`url(#${uid}sk)`} />
      {[[250, 520, 190], [860, 600, 150], [640, 330, 210]].map(([x, y, a], i) => <g key={i} fill="#FFF8E6" opacity={0.55}><ellipse cx={x} cy={y} rx={a} ry={a * 0.13} /><ellipse cx={x - a * 0.2} cy={y - a * 0.08} rx={a * 0.5} ry={a * 0.14} /></g>)}
      <path d={`M 0 ${850 + dy} C 160 ${790 + dy}, 300 ${800 + dy}, 420 ${840 + dy} C 560 ${780 + dy}, 720 ${760 + dy}, 860 ${815 + dy} C 960 ${800 + dy}, 1030 ${805 + dy}, 1080 ${820 + dy} V ${1120 + dy} H 0 Z`} fill="#9DB2AE" />
      <path d={`M 0 ${905 + dy} C 200 ${865 + dy}, 330 ${900 + dy}, 520 ${890 + dy} C 700 ${875 + dy}, 900 ${850 + dy}, 1080 ${895 + dy} V ${1120 + dy} H 0 Z`} fill="#93A07C" />
      {lake && <g>
        <rect x={0} y={915} width={W} height={260} fill={`url(#${uid}lk)`} /><rect x={0} y={912} width={W} height={5} fill="#7E8F70" />
        {[[180, 950, 90], [700, 962, 130], [430, 1000, 120], [930, 1015, 100], [250, 1050, 140], [760, 1070, 150]].map(([x, y, a], i) => <path key={i} d={`M ${x - a} ${y} Q ${x} ${y - 5} ${x + a} ${y}`} fill="none" stroke="#E4F0EC" strokeWidth={4} strokeLinecap="round" opacity={0.6} />)}
      </g>}
      <rect x={0} y={(lake ? 1160 : 960) + dy} width={W} height={1000} fill={`url(#${uid}fd)`} />
      {!lake && <path d={`M 0 ${975 + dy} C 260 ${945 + dy}, 700 ${985 + dy}, 1080 ${950 + dy} V ${1010 + dy} H 0 Z`} fill="#AEB077" />}
      {wall && <g strokeLinejoin="round">
        {/* a low wall of field stones, hip high, between him and the water */}
        <rect x={-10} y={1062} width={1100} height={140} fill="#8C7656" stroke={INK} strokeWidth={5} />
        {[0, 1, 2].map((r) => Array.from({length: 11}).map((_, i) => { const w = 88 + ((i * 37 + r * 53) % 34), x = -40 + i * 108 + (r % 2) * 46, y = 1070 + r * 44; return <rect key={`${r}${i}`} x={x} y={y} width={w} height={37} rx={13} fill={['#C9B48C', '#B8A27A', '#D3C09A', '#AE9870'][(i * 3 + r) % 4]} stroke="#6B573B" strokeWidth={3.5} />; }))}
        <rect x={-10} y={1046} width={1100} height={26} rx={9} fill="#DCCBA4" stroke={INK} strokeWidth={5} />
        <rect x={-10} y={1200} width={1100} height={16} fill="#6E5836" opacity={0.4} />
      </g>}
    </g>
  );
};
