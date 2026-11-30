import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, FONT} from './theme';
import {Expression, FaceStyle, Look, Person, Pose} from './characters/Person';
import {
  ANTHONY, ATHANASIUS, AUGUSTINE, BASIL, BISHOP_HIST, BISHOP_ICON, CHRYSOSTOM, DESERT_FATHER, GREGORY_THEOLOGIAN, ISRAELITE_CHILD,
  ISRAELITE_WOMAN, LAYMAN_4C, NICHOLAS, PATRIARCH, WOMAN_4C,
} from './characters/cast';

const Frame: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <AbsoluteFill style={{background: '#F6EFE0'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <text x={540} y={80} textAnchor="middle" fontFamily={FONT.title} fontWeight={900} fontSize={46} fill={C.blue}>{title}</text>
      {children}
    </svg>
  </AbsoluteFill>
);
const Label: React.FC<{x: number; y: number; a: string; b?: string; size?: number}> = ({x, y, a, b, size = 24}) => (
  <g>
    <text x={x} y={y} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={size} fill={C.ink}>{a}</text>
    {b && <text x={x} y={y + 28} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={size - 2} fill="#6A5A44">{b}</text>}
  </g>
);
const useT = () => useCurrentFrame() / useVideoConfig().fps;

/* Head shapes and proportions */
const HEADS: {a: string; b: string; scale: number; stretch: [number, number]}[] = [
  {a: '1 · ROUND (current)', b: 'big round heads', scale: 1.3, stretch: [1, 1]},
  {a: '2 · EGG', b: 'taller, narrower head', scale: 1.3, stretch: [0.88, 1.12]},
  {a: '3 · WIDE & SOFT', b: 'friendly, squat', scale: 1.3, stretch: [1.1, 0.95]},
  {a: '4 · SMALLER HEAD', b: 'more natural proportions', scale: 1.05, stretch: [1, 1]},
  {a: '5 · BIG CHIBI', b: 'cutest, most childlike', scale: 1.6, stretch: [1, 1]},
  {a: '6 · SMALL OVAL', b: 'storybook-realistic', scale: 1.12, stretch: [0.9, 1.1]},
];
export const HeadShapes: React.FC = () => {
  const t = useT();
  return (
    <Frame title="HEAD SHAPES AND PROPORTIONS">
      {HEADS.map((h, i) => {
        const cx = 30 + (i % 2) * 520;
        const cy = 130 + Math.floor(i / 2) * 590;
        return (
          <g key={h.a}>
            <rect x={cx} y={cy} width={500} height={565} rx={16} fill={i % 3 === 1 ? '#EFE5CF' : '#FBF6EA'} stroke="#D8C9A8" strokeWidth={3} />
            <Label x={cx + 250} y={cy + 38} a={h.a} b={h.b} />
            <Person look={PATRIARCH} faceStyle="storybook" headScale={h.scale} headStretch={h.stretch} x={cx + 150} y={cy + 540} scale={0.44} t={t} seed={i} expression="smile" pose="idle" />
            <Person look={WOMAN_4C} faceStyle="storybook" headScale={h.scale} headStretch={h.stretch} x={cx + 350} y={cy + 540} scale={0.44} t={t} seed={i + 9} expression="relief" pose="idle" />
          </g>
        );
      })}
    </Frame>
  );
};

/* Beards */
const BEARDS: {look: Look; a: string; b: string}[] = [
  {look: BASIL, a: 'St. Basil', b: 'long, dark, pointed'},
  {look: GREGORY_THEOLOGIAN, a: 'St. Gregory Theologian', b: 'full, white, bushy'},
  {look: CHRYSOSTOM, a: 'St. John Chrysostom', b: 'short, grey, thin face'},
  {look: ATHANASIUS, a: 'St. Athanasius', b: 'medium, white'},
  {look: NICHOLAS, a: 'St. Nicholas', b: 'short, rounded, bald top'},
  {look: AUGUSTINE, a: 'St. Augustine', b: 'medium, dark'},
  {look: {...BASIL, beard: 'forked', beardColor: '#6B5A48'}, a: 'FORKED (option)', b: 'two points'},
  {look: {...LAYMAN_4C}, a: '4th-c. layman', b: 'trimmed (Constantine-era)'},
  {look: ANTHONY, a: 'St. Anthony', b: 'long, thin, white'},
];
export const BeardSheet: React.FC = () => {
  const t = useT();
  return (
    <Frame title="BEARD STYLES">
      {BEARDS.map((b, i) => {
        const cx = 25 + (i % 3) * 345;
        const cy = 120 + Math.floor(i / 3) * 595;
        return (
          <g key={b.a}>
            <rect x={cx} y={cy} width={330} height={580} rx={14} fill={i % 2 ? '#EFE5CF' : '#FBF6EA'} stroke="#D8C9A8" strokeWidth={3} />
            <Person look={b.look} faceStyle="storybook" x={cx + 165} y={cy + 525} scale={0.6} t={t} seed={i} expression="neutral" pose="idle" />
            <Label x={cx + 165} y={cy + 560} a={b.a} b={undefined} size={20} />
            <text x={cx + 165} y={cy + 48} textAnchor="middle" fontFamily={FONT.quote} fontStyle="italic" fontSize={22} fill="#6A5A44">{b.b}</text>
          </g>
        );
      })}
    </Frame>
  );
};

/* Period costumes */
const COSTUMES: {look: Look; a: string; b: string; c?: string}[] = [
  {look: PATRIARCH, a: 'Noah / patriarch', b: 'wool tunic, striped mantle,', c: 'rope belt, corded headcloth'},
  {look: {...ISRAELITE_WOMAN}, a: 'Israelite woman', b: 'long tunic, head mantle', c: '(evidence is scarce)'},
  {look: LAYMAN_4C, a: '4th-c. layman', b: 'linen tunic, 2 clavi stripes,', c: 'rope belt, short hair'},
  {look: WOMAN_4C, a: '4th-c. woman', b: 'long tunic, palla over head', c: ''},
  {look: BISHOP_HIST, a: 'Bishop (historical)', b: 'white tunic, PLAIN phelonion,', c: 'omophorion with crosses'},
  {look: BISHOP_ICON, a: 'Bishop (icon style)', b: 'crossed polystavrion pattern', c: '(later convention)'},
  {look: DESERT_FATHER, a: 'Desert Father', b: 'linen tunic, sheepskin melote,', c: 'hood, rope belt'},
  {look: ISRAELITE_CHILD, a: 'Child', b: 'short tunic, belt', c: ''},
];
export const CostumeSheet: React.FC = () => {
  const t = useT();
  return (
    <Frame title="PERIOD COSTUMES">
      {COSTUMES.map((c, i) => {
        const cx = 25 + (i % 2) * 520;
        const cy = 120 + Math.floor(i / 2) * 445;
        return (
          <g key={c.a}>
            <rect x={cx} y={cy} width={510} height={430} rx={14} fill={i % 4 === 1 || i % 4 === 2 ? '#EFE5CF' : '#FBF6EA'} stroke="#D8C9A8" strokeWidth={3} />
            <Person look={c.look} faceStyle="storybook" x={cx + 130} y={cy + 400} scale={0.46} t={t} seed={i} expression="neutral" pose="idle" />
            <text x={cx + 250} y={cy + 150} fontFamily={FONT.title} fontWeight={700} fontSize={26} fill={C.ink}>{c.a}</text>
            <text x={cx + 250} y={cy + 190} fontFamily={FONT.quote} fontStyle="italic" fontSize={22} fill="#6A5A44">{c.b}</text>
            {c.c && <text x={cx + 250} y={cy + 218} fontFamily={FONT.quote} fontStyle="italic" fontSize={22} fill="#6A5A44">{c.c}</text>}
          </g>
        );
      })}
    </Frame>
  );
};

/* Pose test: every pose, to check that arms never bend the wrong way */
const POSES: Pose[] = ['idle', 'talking', 'pointing', 'scroll', 'book', 'writing', 'praying', 'carry', 'staff', 'reins', 'armsUp', 'baptize', 'blessing', 'hold', 'spear', 'tambourine'];
export const PoseTest: React.FC<{flip?: boolean}> = ({flip = false}) => {
  const t = 1.3;
  return (
    <Frame title={flip ? 'POSE TEST (facing left)' : 'POSE TEST (facing right)'}>
      {POSES.map((p, i) => {
        const cx = 20 + (i % 4) * 262;
        const cy = 110 + Math.floor(i / 4) * 450;
        return (
          <g key={p}>
            <rect x={cx} y={cy} width={252} height={440} rx={12} fill={i % 2 ? '#EFE5CF' : '#FBF6EA'} stroke="#D8C9A8" strokeWidth={2} />
            <Person look={PATRIARCH} faceStyle="storybook" flip={flip} x={cx + 126} y={cy + 420} scale={0.36} t={t} seed={i} expression="neutral" pose={p} />
            <text x={cx + 126} y={cy + 30} textAnchor="middle" fontFamily={FONT.title} fontWeight={700} fontSize={20} fill={C.ink}>{p}</text>
          </g>
        );
      })}
    </Frame>
  );
};
export type {Expression, FaceStyle};

/* Facing / head-turn test */
export const TurnTest: React.FC = () => {
  const t = 1.3;
  const turns = [-1, -0.5, 0, 0.5, 1];
  return (
    <Frame title="HEAD TURN (facing direction)">
      {turns.map((tr, i) => {
        const cy = 120 + i * 350;
        return (
          <g key={tr}>
            <rect x={30} y={cy} width={1020} height={335} rx={14} fill={i % 2 ? '#EFE5CF' : '#FBF6EA'} stroke="#D8C9A8" strokeWidth={3} />
            <text x={60} y={cy + 40} fontFamily={FONT.title} fontWeight={700} fontSize={26} fill={C.ink}>{tr === 0 ? 'facing front' : tr < 0 ? `turned left (${tr})` : `turned right (${tr})`}</text>
            <Person look={PATRIARCH} faceStyle="storybook" turn={tr} lookX={tr * 0.8} x={300} y={cy + 322} scale={0.3} t={t} seed={i} pose="idle" expression="neutral" />
            <Person look={WOMAN_4C} faceStyle="storybook" turn={tr} lookX={tr * 0.8} x={540} y={cy + 322} scale={0.3} t={t} seed={i + 4} pose="idle" expression="smile" />
            <Person look={LAYMAN_4C} faceStyle="storybook" turn={tr} lookX={tr * 0.8} x={780} y={cy + 322} scale={0.3} t={t} seed={i + 8} pose="idle" expression="neutral" />
          </g>
        );
      })}
    </Frame>
  );
};
