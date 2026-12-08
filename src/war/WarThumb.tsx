import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {Person} from '../characters/Person';
import {CHRIST, ISRAELITE_CHILD} from '../characters/cast';
import {GALILEAN_WOMAN, PETER_ICON} from '../lore/loreCast';
import {Glow} from '../god2/God2Scenes';
import {OliveBranch} from '../prayer/PrayerProps';
import {Courtyard, DEFENDER, Garden, REST, STAFF_HAND, StaffHeld, SwordHeld} from './WarScenes';

/* "Can a Christian go to war?" thumbnails (THUMBNAILS.md: one warm-lit face to the viewer, dark ground, ≤ 3 words).
   A — "PUT IT / AWAY?": the video's frame-1 moment — Peter's sword drawn in the torch-lit garden, Christ's hand closing on
       his wrist (Matt 26:52). Peter looks at the viewer, uneasy: the question is handed to us.
   B — "SIN / OR LOVE?": the video's turn — a village man with his staff stands between a mother and child and the long
       shadows of armed men; he looks at the viewer. Both answer in the video ("It can be right. It's never clean."). */
const t = 1.3;

export const WarThumbA: React.FC = () => {
  const PX = 270, PG = 2140, PS = 1.62, CX = 1000;
  const ph: [number, number] = [200, -335];
  const wrist: [number, number] = [PX + ph[0] * PS, PG + ph[1] * PS];
  const ch: [number, number] = [(CX - wrist[0]) / PS - 6, (wrist[1] - PG) / PS];
  return (
    <ThumbFrame text={<ThumbText lead="PUT IT" keyWord="AWAY?" top={200} leadSize={130} keySize={250} />}>
      <g transform="translate(540 1100) scale(1.35) translate(-560 -1180)"><Garden t={t} H={1360} moonX={250} torch={0.8} /></g>
      <rect x={0} y={0} width={1080} height={1920} fill="#05030A" opacity={0.42} />
      <Glow x={330} y={1250} r={620} o={0.85} col="#FFB060" />
      <Glow x={980} y={1150} r={420} o={0.45} col="#FFD8A0" />
      <Person look={CHRIST} flip x={CX} y={PG} scale={PS} t={t} seed={61} hideBelow lookX={-0.35} lookY={0.45} expression="solemn"
        hands={{l: REST.l, r: ch}} handShape={{r: 'grip'}} />
      <Person look={PETER_ICON} x={PX} y={PG} scale={PS} t={t} seed={204} hideBelow turn={0.12} lookX={0.05} lookY={0} expression="concern"
        hands={{l: [-80, -260], r: ph}} hold={{r: <SwordHeld a={-72} />}} />
      <OliveBranch x={-90} y={760} s={1.1} t={t} rot={-8} seed="tw1" />
      <defs><linearGradient id="wtaTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.75} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
      <rect x={0} y={0} width={1080} height={780} fill="url(#wtaTop)" />
      <ThumbVignette cy={0.62} k={0.72} />
    </ThumbFrame>
  );
};

export const WarThumbB: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="SIN" keyWord="OR LOVE?" top={200} leadSize={140} keySize={172} />}>
    <g transform="translate(540 1200) scale(1.25) translate(-540 -1300)">
      <Courtyard t={t} threat={0.9} />
      <Person look={ISRAELITE_CHILD} x={190} y={1770} scale={0.62} t={t} seed={221} lookX={0.5} lookY={0} expression="afraid" hands={REST} />
      <Person look={GALILEAN_WOMAN} x={330} y={1765} scale={0.98} t={t} seed={222} lookX={0.5} lookY={0} expression="worried"
        hands={{l: [-186, -244], r: REST.r}} handShape={{l: 'open'}} />
    </g>
    {/* the shadows of three armed men cast on the wall from the torch-light at the right (evil shown as shadow only) */}
    <defs><filter id="wtbBlur"><feGaussianBlur stdDeviation="6" /></filter></defs>
    <g filter="url(#wtbBlur)" opacity={0.72}>
      {[[790, 1180, 1.0], [930, 1130, 1.08], [1070, 1200, 0.98]].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          <ellipse cx={0} cy={0} rx={52} ry={60} fill="#120A06" />
          <path d="M -34 -46 Q 0 -96 34 -46 L 40 -28 L -40 -28 Z" fill="#120A06" />
          <path d="M -110 90 Q -100 50 -40 50 L 40 50 Q 100 50 110 90 L 130 700 L -130 700 Z" fill="#120A06" />
          <path d="M 95 120 L 70 -330" stroke="#120A06" strokeWidth={16} strokeLinecap="round" />
          <path d="M 58 -330 L 68 -400 L 86 -332 Z" fill="#120A06" />
        </g>
      ))}
    </g>
    <rect x={0} y={0} width={1080} height={1920} fill="#05030A" opacity={0.3} />
    <Glow x={560} y={1250} r={520} o={0.7} col="#FFC070" />
    <Person look={DEFENDER} x={600} y={2160} scale={1.55} t={t} seed={223} hideBelow turn={0.1} lookX={0.02} lookY={0} expression="stern"
      hands={{l: [-186, -250], r: STAFF_HAND}} handShape={{l: "open", r: "grip"}} hold={{r: <StaffHeld foot={600} />}} />
    <defs><linearGradient id="wtbTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.75} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
    <rect x={0} y={0} width={1080} height={780} fill="url(#wtbTop)" />
    <ThumbVignette cy={0.62} k={0.7} />
  </ThumbFrame>
);
