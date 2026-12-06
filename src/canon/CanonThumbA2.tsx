import React from 'react';
import {random} from 'remotion';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {Person} from '../characters/Person';
import {Glow} from '../god2/God2Scenes';
import {TexRect} from '../components/Tex';
import {INK, ScrollHeld, ScrollRolled} from './CanonProps';
import {CONSTANTINE, GoldChest, ThroneHall} from './CanonScenes';

/* canon thumbnail A, v2 (owner 2026-12-06: "fix everything… arms, anything cutting through another object, clean up the
   background"). Fixes over v1: BOTH arms visible and resting naturally (left hand flat on the table, right hand holding the
   scroll upright beside the head, not across the face); the ✕ removed from the BIBLE chest (it read as "not the Bible" —
   the words "NOT HIM." carry the point); the empty marble slab replaced by a real table (moulded marble top, imperial-purple
   cloth with a gold border and fringe); the throne hall shown at its own detail level instead of blown up and blurred;
   both pearl pendilia visible; scrolls fully inside the frame and resting on the table. */

const t = 0.9;
const PX = 470, PY = 1960, PS = 1.55;           // Constantine
const TOP = 1640;                               // table surface

const TableFront: React.FC = () => (
  <g>
    {/* the table's top surface, seen from just above (back edge under his chest): hands and props rest ON it */}
    <path d={`M -20 ${TOP - 86} L 1100 ${TOP - 86} L 1100 ${TOP - 6} L -20 ${TOP - 6} Z`} fill="#D8CDB4" stroke={INK} strokeWidth={5} />
    <TexRect x={-20} y={TOP - 86} w={1120} h={80} name="marble_white" s={0.7} blend="multiply" o={0.55} />
    <rect x={-20} y={TOP - 86} width={1120} height={22} fill="#000" opacity={0.18} />
    {/* marble top with a moulded edge */}
    <rect x={-20} y={TOP - 8} width={1120} height={50} fill="#E6DCC6" stroke={INK} strokeWidth={6} />
    <TexRect x={-20} y={TOP - 8} w={1120} h={50} name="marble_white" s={0.6} blend="multiply" o={0.6} />
    <rect x={-20} y={TOP - 8} width={1120} height={8} fill="#FFFFFF" opacity={0.35} />
    <rect x={-20} y={TOP + 42} width={1120} height={20} fill="#B8A88A" stroke={INK} strokeWidth={5} />
    {/* imperial purple cloth hanging over the front, gold border, fringe */}
    <path d={`M -20 ${TOP + 62} L 1100 ${TOP + 62} L 1100 1940 L -20 1940 Z`} fill="#4A1F5E" />
    <TexRect x={-20} y={TOP + 62} w={1120} h={300} name="cloth" s={0.6} blend="multiply" o={0.55} />
    {[60, 230, 400, 570, 740, 910, 1060].map((x, i) => (
      <path key={x} d={`M ${x} ${TOP + 64} Q ${x + (i % 2 ? 14 : -12)} ${TOP + 200} ${x + 4} 1940`} stroke="#2A0E36" strokeWidth={26} fill="none" opacity={0.45} />
    ))}
    {[140, 480, 820].map((x) => <path key={x} d={`M ${x} ${TOP + 64} Q ${x + 10} ${TOP + 200} ${x + 2} 1940`} stroke="#7A4A90" strokeWidth={10} fill="none" opacity={0.35} />)}
    <rect x={-20} y={TOP + 74} width={1120} height={30} fill="#C9A24A" stroke={INK} strokeWidth={4} />
    {Array.from({length: 22}).map((_, i) => <rect key={i} x={i * 52 + 8} y={TOP + 82} width={14} height={14} fill="#7A1F1F" stroke={INK} strokeWidth={2} transform={`rotate(45 ${i * 52 + 15} ${TOP + 89})`} />)}
    <rect x={-20} y={TOP + 62} width={1120} height={60} fill="#000" opacity={0.18} />
  </g>
);

export const CanonThumbA2: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="NOT" keyWord="HIM." top={190} leadSize={136} keySize={270} />}>
    <g transform="translate(540 980) scale(1.12) translate(-540 -900)">
      <ThroneHall t={t} chiRho={false} />
      {/* the apse mosaic, filled in: a starry blue vault at the top, a jewelled border, a field of gold tesserae */}
      <path d="M 210 760 L 210 560 Q 540 220 870 560 L 870 760 Z" fill="#1A2448" opacity={0.85} />
      {Array.from({length: 34}).map((_, i) => { const x = 250 + random(`sx${i}`) * 580, y = 440 + random(`sy${i}`) * 300; const inside = y > 560 || Math.abs(x - 540) < 330 - (560 - y) * 0.9; return inside ? <path key={i} d={`M ${x} ${y - 9} L ${x + 3} ${y - 3} L ${x + 9} ${y} L ${x + 3} ${y + 3} L ${x} ${y + 9} L ${x - 3} ${y + 3} L ${x - 9} ${y} L ${x - 3} ${y - 3} Z`} fill="#E8C870" opacity={0.85} /> : null; })}
      <path d="M 232 1300 L 232 566 Q 540 250 848 566 L 848 1300" fill="none" stroke="#7A1F1F" strokeWidth={16} />
      <path d="M 232 1300 L 232 566 Q 540 250 848 566 L 848 1300" fill="none" stroke="#F2DC9A" strokeWidth={5} strokeDasharray="10 14" />
      <line x1={210} x2={870} y1={760} y2={760} stroke="#6A4A1A" strokeWidth={10} />
      {Array.from({length: 14}).map((_, r) => <line key={r} x1={232} x2={848} y1={790 + r * 36} y2={790 + r * 36} stroke="#8A6A2A" strokeWidth={2} opacity={0.35} />)}
      {/* the throne behind him: gilded back with a red cushion */}
      <g transform="translate(-23 0)">
      <path d="M 300 1300 L 300 860 Q 300 760 400 760 L 600 760 Q 700 760 700 860 L 700 1300 Z" fill="#B8862E" stroke={INK} strokeWidth={8} />
      <path d="M 330 1300 L 330 870 Q 330 790 410 790 L 590 790 Q 670 790 670 870 L 670 1300 Z" fill="#7A1F2A" stroke={INK} strokeWidth={5} />
      {Array.from({length: 7}).map((_, i) => <circle key={i} cx={360 + i * 47} cy={776} r={7} fill="#FBF8F0" stroke={INK} strokeWidth={2.5} />)}
      <path d="M 340 880 Q 500 860 660 880" stroke="#A8384A" strokeWidth={6} fill="none" opacity={0.6} />
      </g>
    </g>
    <rect x={0} y={0} width={1080} height={1920} fill="#0B0705" opacity={0.45} />
    <Glow x={420} y={1150} r={680} o={0.9} col="#FFC46A" />
    <Glow x={890} y={1380} r={300} o={0.5} col="#FFD98A" />
    <Person look={CONSTANTINE} x={PX} y={PY} scale={PS} t={t} seed={190} hideBelow turn={0.08} lookX={0} lookY={0} expression="curious" layer="body"
      hands={{l: [-112, -250], r: [178, -560]}} handShape={{l: 'relaxed', r: 'grip'}} hold={{r: <ScrollHeld a={-86} s={1.5} />}} />
    <TableFront />
    {/* scrolls waiting on the table, all inside the frame */}
    <g>
      <ellipse cx={170} cy={TOP - 34} rx={150} ry={12} fill="#000" opacity={0.3} />
      {[[100, -20, 3, '#9E2B22'], [230, -18, -4, '#1F3A5F'], [160, -60, -6, '#1F3A5F'], [120, -100, 8, '#9E2B22']].map(([x, dy, a, tie], i) => (
        <ScrollRolled key={i} x={x as number} y={TOP - 40 + (dy as number)} a={a as number} s={0.8} len={160} tie={tie as string} />
      ))}
    </g>
    <g transform={`translate(895 ${TOP - 34}) scale(1.08) translate(0 0)`}><GoldChest x={0} y={0} t={t} glow={0.7} /></g>
    <Person look={CONSTANTINE} x={PX} y={PY} scale={PS} t={t} seed={190} hideBelow turn={0.08} lookX={0} lookY={0} expression="curious" layer="arms"
      hands={{l: [-112, -250], r: [178, -560]}} handShape={{l: 'relaxed', r: 'grip'}} hold={{r: <ScrollHeld a={-86} s={1.5} />}} />
    <defs><linearGradient id="cta2Top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.7} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
    <rect x={0} y={0} width={1080} height={760} fill="url(#cta2Top)" />
    <ThumbVignette cy={0.6} k={0.75} />
  </ThumbFrame>
);
