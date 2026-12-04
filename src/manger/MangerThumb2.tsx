import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import * as M from './MangerSets';

/* manger thumbnail v2 — the paradox as ONE picture: a newborn in the manger, warm-lit, looking at the viewer, his tiny open
   hand raised — and a whole spiral galaxy resting just above the palm (St Athanasius, On the Incarnation 17: in the body,
   yet holding all creation together). Two-word text that adds to the title: NEWBORN. / ALMIGHTY?  (≤ 3 words — what
   breakout thumbnails use). The galaxy sits by the HAND, far from the head (never a disc of light at a holy head). */
const t = 1.3;
const SKY = M.makeStars('thm2', 300, -40, 0, 1160, 1500);
const SKIN = '#EDC29C', SHADE = '#D9A985', INK = '#1B1611';

/* a small, soft baby arm + open hand, palm toward the viewer. Outline-then-fill so no ink lines run inside the hand. */
const RaisedHand: React.FC = () => {
  const fingers = [
    {x: -19, a: -24, l: 32}, {x: -6, a: -8, l: 38}, {x: 7, a: 7, l: 36}, {x: 19, a: 23, l: 29},
  ];
  const parts = (stroke: boolean) => (
    <g fill={stroke ? INK : SKIN} stroke={stroke ? INK : 'none'} strokeWidth={stroke ? 10 : 0} strokeLinejoin="round">
      {/* forearm (chubby, tapering to the wrist) */}
      <path d="M -38 184 Q -44 110 -20 24 L 20 24 Q 38 110 40 184 Z" />
      <ellipse cx={0} cy={8} rx={32} ry={30} />
      {fingers.map((f, i) => (
        <rect key={i} x={f.x - 6.5} y={-12 - f.l} width={13} height={f.l + 14} rx={6.5} transform={`rotate(${f.a} ${f.x} -4)`} />
      ))}
      {/* thumb out to the side */}
      <rect x={-54} y={-2} width={34} height={16} rx={8} transform="rotate(-42 -24 8)" />
    </g>
  );
  return (
    <g>
      <defs>
        <clipPath id="rhc"><path d="M -38 184 Q -44 110 -20 24 L 20 24 Q 38 110 40 184 Z" /><ellipse cx={0} cy={8} rx={32} ry={30} /></clipPath>
        <filter id="rhb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6} /></filter>
      </defs>
      {parts(true)}
      {parts(false)}
      {/* one soft shadow tone: the side away from the galaxy light + the wrist crease (blurred, clipped — no ink) */}
      <g clipPath="url(#rhc)" filter="url(#rhb)" opacity={0.75}>
        <path d="M 14 40 Q 34 110 34 184 L 60 184 L 60 30 Z" fill={SHADE} />
        <ellipse cx={0} cy={44} rx={26} ry={5} fill={SHADE} />
      </g>
      {/* warm highlight on the fingertips from the galaxy just above */}
      <g filter="url(#rhb)" opacity={0.55}>
        {fingers.map((f, i) => <circle key={i} cx={f.x + Math.sin(f.a * Math.PI / 180) * f.l} cy={-6 - f.l} r={7} fill="#FFF4DC" />)}
      </g>
      {/* linen swaddle cuff around the forearm */}
      <path d="M -50 160 Q -4 140 50 156 Q 56 178 62 196 Q 0 200 -56 196 Q -52 178 -50 160 Z" fill="#F3EAD6" />
      <path d="M -82 228 Q -58 200 -50 160 Q -4 140 50 156 Q 64 196 92 226" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -46 186 Q 0 170 56 186" fill="none" stroke="#CDBB94" strokeWidth={6} strokeLinecap="round" />
    </g>
  );
};

export const MangerThumb2: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="NEWBORN." keyWord="ALMIGHTY?" leadSize={124} keySize={156} top={250} />}>
    <M.NightSky y0={0} y1={1920} warm={0.15} />
    <M.MilkyWay t={t} cx={600} cy={820} len={2600} ang={-62} />
    <M.Stars stars={SKY} t={t} glintMin={3.6} />
    {/* dark cave rock framing */}
    <path d="M -40 1920 L -40 1240 Q 30 1170 90 1220 Q 110 1380 80 1560 Q 60 1740 120 1920 Z" fill="#100C14" />
    <path d="M 1120 1920 L 1120 1160 Q 1040 1100 980 1150 Q 950 1350 1000 1560 Q 1030 1740 960 1920 Z" fill="#100C14" />
    <M.Bloom x={600} y={800} r={560} o={0.6} col="#C9B8FF" core="#FFF4E0" />
    <M.Bloom x={460} y={1420} r={560} o={0.7} />
    <M.GoldThreads x={600} y={800} grow={1} t={0} o={0.35} n={12} len={760} />
    <M.Manger x={690} y={1500} s={2.64} t={t} />
    <M.Infant x={730} y={1380} s={3.4} rot={-2} t={0.2} eyes={1} lookX={0.1} lookY={-0.1} glow={0.55} wide={1} innerUp={0.45} />
    <M.Galaxy x={600} y={800} r={250} t={0} rot={30} />
    <M.Galaxy x={600} y={800} r={250} t={0} rot={30} />
    <g transform="translate(565 1010) rotate(6) scale(1.5)"><RaisedHand /></g>
    <ThumbVignette cy={0.6} k={0.6} />
  </ThumbFrame>
);
