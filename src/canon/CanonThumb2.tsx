import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {Person} from '../characters/Person';
import {Glow} from '../god2/God2Scenes';
import {CONSTANTINE, GoldChest, Pile, Table, ThroneHall} from './CanonScenes';
import {ScrollHeld, Stamp} from './CanonProps';

/* canon thumbnail v2 (owner 2026-12-05: "an engaging thumbnail without the orthodox cross"). Same honest paradox as v1 —
   the emperor everyone says picked the books, holding a scroll over a chest marked BIBLE, the red ✕ on the CHEST (never on
   his face) — but built for the feed: the hall is pushed into shadow so the yellow words and his warm-lit face pop (v1 had
   yellow text on a yellow wall), he looks at the viewer with a mild "curious" look (not a shock face), and no cross mark. */
const t = 0.9;
export const CanonThumb2: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="NOT" keyWord="HIM." top={200} leadSize={136} keySize={270} />}>
    <g transform="translate(415 1330) scale(1.6) translate(-540 -1000)">
      <ThroneHall t={t} />
    </g>
    {/* the hall falls into shadow; one warm light on the emperor and the chest */}
    <rect x={0} y={0} width={1080} height={1920} fill="#0B0705" opacity={0.62} />
    <Glow x={440} y={1180} r={720} o={0.95} col="#FFC46A" />
    <Glow x={860} y={1380} r={340} o={0.6} col="#FFD98A" />
    <g transform="translate(415 1330) scale(1.6) translate(-540 -1000)">
      <Person look={CONSTANTINE} x={520} y={1530} scale={1.05} t={t} seed={190} hideBelow turn={0.08} lookX={0} lookY={0} expression="curious"
        hands={{l: [-170, -360], r: [150, -560]}} handShape={{l: 'open', r: 'grip'}} hold={{r: <ScrollHeld a={-60} s={1.5} />}} />
      <Table y={1170} />
      <Pile x={200} y={1150} />
      <GoldChest x={830} y={1150} t={t} glow={0.8} />
      <Stamp x={835} y={1015} t={1} at={0.5} word="" s={0.44} rot={-8} />
    </g>
    <rect x={0} y={0} width={1080} height={760} fill="url(#ct2Top)" />
    <defs><linearGradient id="ct2Top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.55} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
    <ThumbVignette cy={0.62} k={0.8} />
  </ThumbFrame>
);
