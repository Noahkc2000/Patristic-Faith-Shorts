import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {TexRect} from '../components/Tex';
import {CharacterRig} from '../engine/CharacterRig';
import * as M from '../manger/MangerSets';
import {Floor, MangerBack, MangerFront} from '../manger/MangerThumb2';
import {ChristmasTree, GiftBox, INK, SolStatue} from './XmSets';
import {LEO} from './XmScenes';

/* Christmas holiday thumbnails (owner 2026-12-16: "an engaging christmas thumbnail for the holidays"). Title: "Was Christmas
   Stolen From Pagans?" — the words ADD a question, ≤ 3 words, the picture carries the curiosity on its own.
   d  WHOSE / BIRTHDAY?  a cosy lit tree whose shadow on the wall is the radiate sun god; Leo looks up at it (the video's
      own last line: "when we forget whose birthday it is")
   e  WHY / DEC 25?      the Christ Child in the manger, the shadow of a cross falling on the cave wall behind (the video's
      twist: the oldest reason Christians gave for the date was the cross)
   f  A PAGAN / GIFT?    under the tree a bronze hand of the sun god reaches in for the wrapped gifts */
const t = 1;
const Shadow: React.FC<{id: string; o?: number; blur?: number; children: React.ReactNode}> = ({id, o = 0.82, blur = 5, children}) => (
  <g>
    <defs><filter id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feColorMatrix type="matrix" values={`0 0 0 0 0.13  0 0 0 0 0.06  0 0 0 0 0.05  0 0 0 ${o} 0`} />
      <feGaussianBlur stdDeviation={blur} /></filter></defs>
    <g filter={`url(#${id})`}>{children}</g>
  </g>
);
/* warm living-room wall + wooden floor, lit by a fire out of frame on the left */
const Room: React.FC<{floor?: number}> = ({floor = 1560}) => (
  <g>
    <defs>
      <radialGradient id="rmL" cx="0.15" cy="0.85" r="0.95"><stop offset="0" stopColor="#E8925A" /><stop offset="0.5" stopColor="#A2523A" /><stop offset="1" stopColor="#4A2222" /></radialGradient>
      <linearGradient id="rmF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6A3E24" /><stop offset="1" stopColor="#2A160C" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={floor} fill="url(#rmL)" />
    <TexRect x={0} y={0} w={1080} h={floor} name="plaster" s={1.2} blend="multiply" o={0.3} />
    <rect x={0} y={floor - 60} width={1080} height={60} fill="#5A2E22" stroke={INK} strokeWidth={5} />
    <rect x={0} y={floor} width={1080} height={1920 - floor} fill="url(#rmF)" />
    <TexRect x={0} y={floor} w={1080} h={1920 - floor} name="wood" s={1} blend="multiply" o={0.5} />
    {/* a string of warm lights along the top of the wall */}
    <path d="M -20 70 Q 270 150 540 90 Q 810 150 1100 80" stroke="#2A1A14" strokeWidth={4} fill="none" />
    {Array.from({length: 13}).map((_, i) => { const x = -10 + i * 90, y = 70 + Math.sin((i / 12) * Math.PI * 2) * -20 + 50 * Math.sin((i % 6) / 6 * Math.PI);
      const c = ['#FFD36A', '#FF6A5A', '#7AD8FF', '#9AF07A'][i % 4];
      return <g key={i}><circle cx={x} cy={y + 18} r={34} fill={c} opacity={0.25} style={{filter: 'blur(8px)'}} /><ellipse cx={x} cy={y + 18} rx={9} ry={13} fill={c} stroke={INK} strokeWidth={3} /></g>; })}
  </g>
);

export const XmThumb2: React.FC<{v?: string}> = ({v = 'd'}) => {
  if (v === 'e') return (
    <ThumbFrame text={<ThumbText lead="WHY" keyWord="DEC 25?" leadSize={124} keySize={196} top={230} />}>
      {/* the cave wall of the stable, lit warm from the Child below */}
      <rect x={0} y={0} width={1080} height={1920} fill="#2A1C16" />
      <TexRect x={0} y={0} w={1080} h={1500} name="stone_grey" s={1.3} blend="multiply" o={0.55} />
      <M.Bloom x={560} y={1250} r={760} o={0.75} />
      {/* the shadow of a cross on the wall above the manger */}
      <Shadow id="xcs" o={0.78} blur={7}><g transform="translate(560 1250)">
        <path d="M -34 0 L -34 -720 L 34 -720 L 34 0 Z" fill="#000" />
        <path d="M -250 -560 L 250 -560 L 250 -492 L -250 -492 Z" fill="#000" /></g></Shadow>
      <M.OxHead x={200} y={1150} s={0.9} t={t} />
      <M.DonkeyHead x={930} y={1130} s={0.95} t={t} flip />
      <defs><radialGradient id="eSh"><stop offset="0" stopColor="#000" stopOpacity={0.5} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={100} cy={1200} rx={340} ry={320} fill="url(#eSh)" />
      <ellipse cx={1020} cy={1180} rx={330} ry={330} fill="url(#eSh)" />
      <Floor />
      <MangerBack />
      <M.Infant x={600} y={1300} s={2.1} rot={-2} t={0.2} eyes={1} lookX={0} lookY={-0.05} glow={0.5} wide={1} innerUp={0.3} />
      <MangerFront />
      <ThumbVignette cy={0.62} k={0.55} />
    </ThumbFrame>
  );
  if (v === 'f') return (
    <ThumbFrame text={<ThumbText lead="A PAGAN" keyWord="GIFT?" leadSize={124} keySize={220} top={230} />}>
      <Room floor={1500} />
      <ChristmasTree x={430} y={1560} s={1.18} t={t} lit={1} />
      <GiftBox x={300} y={1660} w={190} h={150} col="#B82A30" rib="#E8C860" />
      <GiftBox x={560} y={1690} w={230} h={170} col="#2A6A3A" rib="#E8C860" />
      <GiftBox x={420} y={1760} w={150} h={110} col="#2A4A8A" rib="#F2F2F2" />
      {/* the bronze sun god's arm reaching in from the right, hand closing on the gifts */}
      <g transform="translate(1180 1240) rotate(18)">
        <clipPath id="fArm"><rect x={-1200} y={-1200} width={2400} height={2400} /></clipPath>
        <SolStatue x={0} y={600} s={1.35} t={t} rays={0} />
      </g>
      <ThumbVignette cy={0.66} k={0.6} />
    </ThumbFrame>
  );
  return (
    <ThumbFrame text={<ThumbText lead="WHOSE" keyWord={'BIRTHDAY?'} leadSize={124} keySize={170} top={230} />}>
      <Room />
      {/* the tree's shadow thrown up the wall by the fire is the sun god — radiate crown, raised hand, globe */}
      {/* a brighter patch of firelight on the wall so the shadow reads hard and dark */}
      <ellipse cx={640} cy={1050} rx={520} ry={640} fill="#F4A468" opacity={0.55} style={{filter: 'blur(60px)'}} />
      <Shadow id="xds" o={0.97} blur={3}><g transform="translate(600 1575) skewX(-5) translate(-600 -1575)"><SolStatue x={640} y={1640} s={0.9} t={t} rays={0} /></g></Shadow>
      <ChristmasTree x={270} y={1580} s={1.02} t={t} lit={1} />
      <GiftBox x={250} y={1660} w={150} h={110} col="#B82A30" rib="#E8C860" />
      <GiftBox x={420} y={1680} w={130} h={100} col="#2A6A3A" rib="#E8C860" />
      <CharacterRig look={LEO} x={880} y={2240} scale={1.35} t={t} seed={33} flip turn={-0.35} turnMode="threeQuarter"
        aim={[-0.6, -0.8]} pitch={-0.5} acting={[[-1, 'awe', 0.6]]} light={{color: '#FFB070', angle: 210, strength: 0.7}} formLight />
      <ThumbVignette cy={0.6} k={0.55} />
    </ThumbFrame>
  );
};
