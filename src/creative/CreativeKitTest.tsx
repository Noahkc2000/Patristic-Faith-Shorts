/* QA composition for the creative-visuals kit (composition `CreativeKitTest`, ≈ 37 s). Each segment demos one device with
   an example from the channel's own videos, so the owner can see how a non-literal picture still reads in one second:
   0 KineticWords "NOT SOMEDAY → TODAY" (Moment) · 4 SplitCompare "=" (Hell) · 8 identical-frame wipe, debt wiped (Forgive)
   · 12 TimelineRibbon AD 200 → 354 (Christmas) · 16 UnitGrid 60,000,000 days' wages (Forgive) · 20 ScaleCompare the ark
   (Genesis 6:15) · 24 ZoomThrough Judea → Bethlehem → a house (Wise men) · 28.5 MorphShape debt tablet → cross (Col 2:14)
   + MorphSwap gold → crown (Irenaeus) · 33 Stamp + LayerTag + Callout (Christmas card myth). */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {INK, OFFWHITE, PARCH, YELLOW, GOLD, CRIMSON, outlined, polyPath} from './core';
import {KineticWords} from './KineticWords';
import {SplitCompare} from './SplitCompare';
import {TimelineRibbon} from './TimelineRibbon';
import {ScaleCompare, UnitGrid} from './ScaleCompare';
import {ZoomThrough, windowAt} from './ZoomThrough';
import {MorphShape, MorphSwap, SHAPES} from './MorphObject';
import {Stamp, LayerTag, Callout} from './StampCallout';

const FPS = 30;
const Bg: React.FC<{a?: string; b?: string}> = ({a = '#1C2236', b = '#3A2E2A'}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 38%, ${b} 0%, ${a} 75%)`}} />
);
const Title: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center'}}><span style={outlined(40, PARCH)}>{text}</span></div>
);
const Seg: React.FC<{from: number; dur: number; title: string; children: React.ReactNode; bg?: [string, string]}> = ({from, dur, title, children, bg}) => (
  <Sequence from={Math.round(from * FPS)} durationInFrames={Math.round(dur * FPS)}>
    <Bg a={bg?.[0]} b={bg?.[1]} />
    {children}
    <Title text={title} />
  </Sequence>
);

/* a time bar that runs off the edge (for "eternal") */
const RunBar: React.FC<{w: number; h: number; t: number; color: string; start: number}> = ({w, h, t, color, start}) => {
  const k = Math.min(1, Math.max(0, (t - start) / 1.2));
  const e = 1 - Math.pow(1 - k, 3);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#221C1A'}}>
      <div style={{position: 'absolute', left: 60, top: h * 0.55, width: (w * 0.72) * e, height: 46, background: color, border: `6px solid ${INK}`, borderRadius: 10}} />
      <div style={{position: 'absolute', left: 60, top: h * 0.55 + 60, ...outlined(30, PARCH)}}>NOW</div>
      <div style={{position: 'absolute', left: 60 + w * 0.72 + 16, top: h * 0.55 - 10, ...outlined(56, OFFWHITE), opacity: e > 0.95 ? 1 : 0}}>→ ∞</div>
    </div>
  );
};

/* one lender's room, drawn twice IDENTICALLY — only the tablet's writing differs (Forgive v9 rule) */
const DebtRoom: React.FC<{w: number; h: number; wiped: boolean}> = ({w, h, wiped}) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
    <rect width={w} height={h} fill="#3B2C22" />
    <rect x={0} y={h * 0.62} width={w} height={h * 0.38} fill="#5A4030" />
    <ellipse cx={w * 0.5} cy={h * 0.3} rx={w * 0.5} ry={h * 0.45} fill="#E8A54B" opacity={0.18} />
    <rect x={w * 0.22} y={h * 0.2} width={w * 0.56} height={h * 0.42} rx={20} fill="#8A6A44" stroke={INK} strokeWidth={10} />
    <rect x={w * 0.26} y={h * 0.24} width={w * 0.48} height={h * 0.34} rx={10} fill="#C9B48A" stroke={INK} strokeWidth={5} />
    {!wiped && (
      <g fontFamily="'Montserrat', sans-serif" fontWeight={900} fill="#4A3424" textAnchor="middle">
        <text x={w * 0.5} y={h * 0.38} fontSize={86}>DEBT</text>
        <text x={w * 0.5} y={h * 0.5} fontSize={40}>1 YEAR&apos;S WAGES</text>
      </g>
    )}
    {wiped && [0, 1, 2, 3].map((i) => <line key={i} x1={w * 0.3} x2={w * 0.7} y1={h * (0.3 + i * 0.065)} y2={h * (0.3 + i * 0.065)} stroke="#B49E74" strokeWidth={6} strokeLinecap="round" />)}
  </svg>
);

/* zoom levels: Judea (map) → Bethlehem (village) → a house with the star over it */
const MapLevel: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <rect width={1080} height={1920} fill="#5D86A8" />
    <path d="M300 0 L1080 0 L1080 1920 L250 1920 Q330 1500 240 1200 Q190 900 300 600 Q350 300 300 0 Z" fill="#D9C392" stroke={INK} strokeWidth={8} />
    <path d="M790 980 Q830 1050 815 1180 Q790 1260 760 1190 Q745 1080 790 980 Z" fill="#5D86A8" stroke={INK} strokeWidth={6} />
    <path d="M700 420 Q740 450 730 520 Q700 540 690 500 Q685 450 700 420 Z" fill="#5D86A8" stroke={INK} strokeWidth={6} />
    <path d="M760 520 Q780 760 790 980" fill="none" stroke="#5D86A8" strokeWidth={8} />
    <circle cx={665} cy={1000} r={14} fill={INK} /><text x={600} y={980} fontFamily="'Cinzel', serif" fontWeight={700} fontSize={34} fill={INK} textAnchor="end">JERUSALEM</text>
    <circle cx={655} cy={1062} r={12} fill={CRIMSON} stroke={INK} strokeWidth={4} />
  </svg>
);
const House: React.FC<{x: number; y: number; s: number; lit?: boolean}> = ({x, y, s, lit}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-60} y={-70} width={120} height={70} fill="#CDB68C" stroke={INK} strokeWidth={6} />
    <rect x={-66} y={-80} width={132} height={12} fill="#9C8460" stroke={INK} strokeWidth={5} />
    <rect x={-14} y={-38} width={28} height={38} rx={4} fill={lit ? '#F2C46D' : '#3A2C20'} stroke={INK} strokeWidth={4} />
  </g>
);
const VillageLevel: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <rect width={1080} height={1920} fill="#2A3150" />
    <path d="M0 1150 Q300 900 540 920 Q800 930 1080 1120 L1080 1920 L0 1920 Z" fill="#6E5B42" stroke={INK} strokeWidth={8} />
    {[[300, 1080, 0.9], [420, 1010, 1], [660, 1000, 1], [780, 1060, 0.9], [360, 1180, 1.1], [700, 1150, 1.1]].map(([x, y, s], i) => <House key={i} x={x} y={y} s={s} />)}
    <House x={540} y={1000} s={1} lit />
    <circle cx={880} cy={380} r={7} fill="#FFF6D8" />
  </svg>
);
const HouseLevel: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <rect width={1080} height={1920} fill="#1E2440" />
    <rect x={0} y={1180} width={1080} height={740} fill="#5E4C38" />
    <rect x={200} y={700} width={680} height={480} fill="#CDB68C" stroke={INK} strokeWidth={10} />
    <rect x={180} y={660} width={720} height={50} fill="#9C8460" stroke={INK} strokeWidth={8} />
    <rect x={460} y={920} width={160} height={260} rx={10} fill="#F2C46D" stroke={INK} strokeWidth={8} />
    <g transform={`translate(540 ${430 + Math.sin(t * 2) * 6})`}>
      <path d={'M0 -70 L16 -16 L70 0 L16 16 L0 70 L-16 16 L-70 0 L-16 -16 Z'} fill="#FFF3C0" stroke={INK} strokeWidth={5} />
    </g>
  </svg>
);

/* simple drawings for MorphSwap */
const Casket: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect x={380} y={720} width={320} height={170} rx={14} fill="#8A5A2B" stroke={INK} strokeWidth={10} />
    <path d="M370 720 Q540 610 710 720 Z" fill="#A0692F" stroke={INK} strokeWidth={10} />
    {[0, 1, 2, 3, 4].map((i) => <circle key={i} cx={430 + i * 55} cy={705 - Math.sin((i / 4) * Math.PI) * 50} r={22} fill={GOLD} stroke={INK} strokeWidth={5} />)}
    <rect x={520} y={770} width={40} height={50} rx={6} fill={GOLD} stroke={INK} strokeWidth={5} />
  </svg>
);
const Crown: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <path d={polyPath(SHAPES.crown(540, 790, 340, 220))} fill={GOLD} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
    {[430, 540, 650].map((x) => <circle key={x} cx={x} cy={845} r={18} fill={CRIMSON} stroke={INK} strokeWidth={5} />)}
  </svg>
);

/* a Christmas-card picture (the myth) for the stamp demo — three crowns at a stable roofline */
const CardMyth: React.FC = () => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <rect x={140} y={420} width={800} height={700} rx={18} fill="#F3E8CF" stroke={INK} strokeWidth={10} />
    <path d="M220 760 L540 560 L860 760 Z" fill="#B88A4A" stroke={INK} strokeWidth={8} />
    <rect x={260} y={760} width={560} height={300} fill="#7A5634" stroke={INK} strokeWidth={8} />
    {[380, 540, 700].map((x) => <path key={x} d={polyPath(SHAPES.crown(x, 920, 90, 60))} fill={GOLD} stroke={INK} strokeWidth={6} />)}
    <text x={540} y={1100} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={44} fill={INK}>WE THREE KINGS</text>
    <path d="M760 980 L790 1010 L780 1050 L740 1050 L730 1010 Z" fill="#E9E2D0" stroke={INK} strokeWidth={5} />
  </svg>
);

export const CreativeKitTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#111'}}>
      <Seg from={0} dur={4} title="KINETIC WORDS · strike + replace">
        <KineticWords lines={[[{text: 'NOT', at: 0.4}, {text: 'SOMEDAY.', at: 0.8, strikeAt: 1.9, replace: 'TODAY.', key: true}]]} source="LUKE 23:43" sourceAt={2.3} top={700} />
      </Seg>

      <Seg from={4} dur={4} title="SPLIT COMPARE · verdict">
        <SplitCompare at={0.3} bAt={1.2} verdict="=" verdictAt={2.4} labels={['ETERNAL LIFE', 'ETERNAL PUNISHMENT']} labelColors={[YELLOW, '#FF8A6A']}
          renderA={({w, h, t: lt}) => <RunBar w={w} h={h} t={lt} color={GOLD} start={0.5} />}
          renderB={({w, h, t: lt}) => <RunBar w={w} h={h} t={lt} color={CRIMSON} start={1.4} />} />
        <LayerTag kind="scripture" text="MATTHEW 25:46" at={0.6} x={540} y={1210} anchor="center" />
      </Seg>

      <Seg from={8} dur={4} title="SAME FRAME · before / after wipe">
        <SplitCompare mode="wipe" orientation="side" at={0.2} wipeAt={1.6} wipeDur={0.8} labels={['HE OWES YOU', 'WIPED CLEAN']} labelColors={[OFFWHITE, YELLOW]}
          box={{x: 90, y: 360, w: 900, h: 760}}
          renderA={({w, h}) => <DebtRoom w={w} h={h} wiped={false} />} renderB={({w, h}) => <DebtRoom w={w} h={h} wiped />} />
      </Seg>

      <Seg from={12} dur={4} title="TIMELINE · to scale, counting gap">
        <TimelineRibbon at={0.2} from={100} to={420} view={[[0.2, 100, 420], [2.4, 170, 390]]} y={820}
          pins={[{year: 200, label: 'TERTULLIAN', sub: 'c. AD 200', at: 0.9, color: GOLD, side: 'down'}, {year: 354, label: 'SUN FEAST', sub: 'first record, AD 354', at: 1.5, side: 'down'}]}
          gaps={[{a: 200, b: 354, at: 2.2, label: 'YEARS EARLIER'}]} />
      </Seg>

      <Seg from={16} dur={4} title="UNIT GRID · a big number made visible">
        <UnitGrid at={0.3} total={60000000} per={1000000} icon="coin" prefix="≈ " label="DAYS' WAGES" unitLabel="EACH COIN = 1,000,000 DAYS · MATTHEW 18:24" />
      </Seg>

      <Seg from={20} dur={4} title="SCALE · pull back to the real size">
        <ScaleCompare at={0.2} items={[
          {shape: 'person', h: 1.75, label: 'A MAN', color: '#C9A27A'},
          {shape: 'block', h: 6, w: 8, label: 'A HOUSE', at: 1.1, color: '#CDB68C'},
          {shape: 'boat', h: 13.5, w: 135, label: 'THE ARK', sub: '300 CUBITS ≈ 135 m · GENESIS 6:15', at: 2.0, color: '#8A6440'},
        ]} />
      </Seg>

      <Seg from={24} dur={4.5} title="ZOOM THROUGH · map → town → house">
        <ZoomThrough at={0.5} stepDur={1.1} hold={0.4} levels={[
          {render: () => <MapLevel />, window: windowAt(655, 1062, 120), label: 'JUDEA'},
          {render: () => <VillageLevel />, window: windowAt(540, 980, 150), label: 'BETHLEHEM'},
          {render: (lt) => <HouseLevel t={lt} />, label: 'A HOUSE · MATTHEW 2:11'},
        ]} />
      </Seg>

      <Seg from={28.5} dur={2.4} title="MORPH · the debt becomes the cross">
        <MorphShape at={[0.8]} dur={0.7} shapes={[{pts: SHAPES.tablet(540, 780, 460, 320, 28), fill: '#C9B48A'}, {pts: SHAPES.cross(540, 780, 360, 640, 86), fill: '#6B4A2E'}]}
          details={[<text key="d" x={540} y={805} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={900} fontSize={84} fill="#4A3424">DEBT</text>, null]} />
        <LayerTag kind="scripture" text="COLOSSIANS 2:14" at={1.4} x={540} y={1210} anchor="center" />
      </Seg>
      <Seg from={30.9} dur={2.1} title="MORPH SWAP · gold → a King">
        <MorphSwap at={0.6} a={<Casket />} b={<Crown />} x={540} y={790} />
        <LayerTag kind="witness" text="IRENAEUS · c. AD 180" at={1.1} x={540} y={1210} anchor="center" />
      </Seg>

      <Seg from={33} dur={4} title="STAMP · LAYER TAG · CALLOUT">
        <CardMyth />
        <Callout to={[380, 905]} from={[250, 390]} text="KINGS?" at={0.5} until={3.8} />
        <Stamp text="NOT IN MATTHEW" at={1.6} x={520} y={700} size={62} sub="MATTHEW 2:1–12" />
        <LayerTag kind="tradition" text="'THREE' · EARLY TRADITION" at={2.4} x={540} y={1200} anchor="center" />
      </Seg>
      <div style={{position: 'absolute', right: 24, bottom: 24, fontFamily: 'monospace', fontSize: 28, color: '#888'}}>{t.toFixed(2)}s</div>
    </AbsoluteFill>
  );
};
