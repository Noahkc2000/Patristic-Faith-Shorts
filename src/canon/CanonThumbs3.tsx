import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {Person} from '../characters/Person';
import {Glow} from '../god2/God2Scenes';
import {CONSTANTINE, GoldChest, HouseChurch, Pile, Study, Table, ThroneHall} from './CanonScenes';
import {ScrollHeld, Stamp} from './CanonProps';
import {T} from './canonTimes';

/* canon — three thumbnail options (owner 2026-12-05: "create 3 highly engaging thumbnails for this video").
   Each one is a different honest angle on the title "Who actually chose the books of the Bible?", built with ThumbKit:
   ONE big warm-lit face looking at the viewer, a dark background, ≤ 3 words that ADD to the title, no cross mark.
   A  NOT / HIM.            — the myth: the emperor in his crown over a chest marked BIBLE, a red ✕ on the chest.
   B  NO / VOTE.            — the truth: a bishop writing by lamplight, a red 27 on his letter.
   C  200 YEARS / EARLIER.  — the twist: an ordinary Sunday reader at dawn, already reading the Gospels aloud. */

/** Zoom into a scene: world point (x, y) lands at screen (sx, sy), scaled by z. */
const Zoom: React.FC<{x: number; y: number; z: number; sx?: number; sy?: number; children: React.ReactNode}> = ({x, y, z, sx = 540, sy = 1200, children}) => (
  <g transform={`translate(${sx} ${sy}) scale(${z}) translate(${-x} ${-y})`}>{children}</g>
);
const TopShade: React.FC<{id: string; h?: number; o?: number}> = ({id, h = 780, o = 0.6}) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={o} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
    <rect x={0} y={0} width={1080} height={h} fill={`url(#${id})`} />
  </g>
);

const t = 0.9;

/* A — the myth, with the new imperial regalia (pearl diadem with pendilia, jewelled fibula, gold-bordered chlamys). */
export const CanonThumbA: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="NOT" keyWord="HIM." top={190} leadSize={136} keySize={270} />}>
    <g transform="translate(415 1330) scale(1.6) translate(-540 -1000)"><ThroneHall t={t} /></g>
    <rect x={0} y={0} width={1080} height={1920} fill="#0B0705" opacity={0.62} />
    <Glow x={430} y={1170} r={720} o={0.95} col="#FFC46A" />
    <Glow x={860} y={1380} r={340} o={0.6} col="#FFD98A" />
    <g transform="translate(415 1330) scale(1.6) translate(-540 -1000)">
      <Person look={CONSTANTINE} x={520} y={1530} scale={1.05} t={t} seed={190} hideBelow turn={0.08} lookX={0} lookY={0} expression="curious"
        hands={{l: [-170, -360], r: [160, -548]}} handShape={{l: 'open', r: 'grip'}} hold={{r: <ScrollHeld a={-84} s={1.5} />}} />
      <Table y={1170} />
      <Pile x={200} y={1150} />
      <GoldChest x={830} y={1150} t={t} glow={0.8} />
      <Stamp x={835} y={1015} t={1} at={0.5} word="" s={0.44} rot={-8} />
    </g>
    <TopShade id="ctaTop" />
    <ThumbVignette cy={0.62} k={0.8} />
  </ThumbFrame>
);

/* B — the bishop who wrote the list down: Athanasius by his lamp, looking up from the letter at the viewer. */
export const CanonThumbB: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="NO" keyWord="VOTE." top={190} leadSize={136} keySize={270} />}>
    <Zoom x={650} y={1270} z={1.64} sy={1320}>
      <Study t={t} write={0} lookUp={1} gaze={[0, 0]} expr={[[-1, 'neutral']]} page27 />
    </Zoom>
    <Glow x={400} y={1090} r={480} o={0.3} col="#FFC46A" />
    <TopShade id="ctbTop" h={820} o={0.7} />
    <ThumbVignette cy={0.6} k={0.75} />
  </ThumbFrame>
);

/* C — the twist: an ordinary reader on a Sunday at dawn (Justin, 1 Apology 67, around AD 155), Gospel scroll open,
   looking up from it at the viewer; the listeners' heads in the foreground. */
export const CanonThumbC: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="200 YEARS" keyWord="EARLIER." top={190} leadSize={124} keySize={178} />}>
    <Zoom x={600} y={1250} z={2.15} sy={1300}>
      <HouseChurch t={t} T={T} reading={0} readerExpr="neutral" glow={0.6} />
    </Zoom>
    <TopShade id="ctcTop" h={820} o={0.72} />
    <ThumbVignette cy={0.62} k={0.75} />
  </ThumbFrame>
);
