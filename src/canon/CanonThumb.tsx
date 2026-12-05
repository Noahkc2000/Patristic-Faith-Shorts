import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {Person} from '../characters/Person';
import {Glow} from '../god2/God2Scenes';
import {CONSTANTINE, GoldChest, Pile, Table, ThroneHall} from './CanonScenes';
import {ScrollHeld, Stamp} from './CanonProps';

/* canon thumbnail (THUMBNAILS.md): the myth in ONE picture — the emperor behind a table of scrolls, holding one up, his gold
   chest marked BIBLE — and the red ✕ on the CHEST (never on his face: St Constantine is honoured by many Christians).
   ≤ 3 words that ADD to the title "Who Actually Chose the Books of the Bible?": NOT / HIM. */
const t = 0.9;
export const CanonThumb: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="NOT" keyWord="HIM." top={210} leadSize={130} keySize={260} />}>
    <g transform="translate(415 1330) scale(1.6) translate(-540 -1000)">
      <ThroneHall t={t} />
      <Glow x={520} y={900} r={520} o={0.55} col="#FFD98A" />
      <Person look={CONSTANTINE} x={520} y={1530} scale={1.05} t={t} seed={190} hideBelow turn={0.08} lookX={0} lookY={0} expression="neutral"
        hands={{l: [-170, -360], r: [150, -560]}} handShape={{l: 'open', r: 'grip'}} hold={{r: <ScrollHeld a={-60} s={1.5} />}} />
      <Table y={1170} />
      <Pile x={200} y={1150} />
      <GoldChest x={830} y={1150} t={t} glow={0.6} />
      <Stamp x={835} y={1015} t={1} at={0.5} word="" s={0.36} rot={-8} />
    </g>
    <rect x={0} y={0} width={1080} height={760} fill="url(#ctTop)" />
    <defs><linearGradient id="ctTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.6} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
    <ThumbVignette cy={0.6} k={0.75} />
  </ThumbFrame>
);
