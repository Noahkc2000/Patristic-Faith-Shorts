import React from 'react';
import {ThumbFrame, ThumbText, ThumbVignette} from '../components/ThumbKit';
import {random} from 'remotion';
import {TexPath} from '../components/Tex';
import * as M from './MangerSets';

/* manger thumbnail v3 (owner: "zoom out a bit… show he is laying in something… realistic") — zoomed out: He lies IN a carved
   limestone manger (hay bed, hay over the lip, chisel marks, contact shadow, straw on the cave floor) with the ox and donkey of
   the Nativity icon in the half-dark, so it reads as the Christ Child at a glance. v2 was a close-up. Original v2 note: the paradox as ONE picture: a newborn in the manger, warm-lit, looking at the viewer, his tiny open
   hand raised — and a whole spiral galaxy resting just above the palm (St Athanasius, On the Incarnation 17: in the body,
   yet holding all creation together). Two-word text that adds to the title: NEWBORN. / ALMIGHTY?  (≤ 3 words — what
   breakout thumbnails use). The galaxy sits by the HAND, far from the head (never a disc of light at a holy head). */
const t = 1.3;
const SKY = M.makeStars('thm2', 300, -40, 0, 1160, 1500);
const SKIN = '#EDC29C', SHADE = '#D9A985', INK = '#1B1611';

/* a NEWBORN's arm + hand, sized to His head (head ≈ 210 px tall → hand ≈ 0.45 of that, forearm ≈ 0.5): short, chubby
   forearm with a soft wrist crease, a broad little palm, short tapering fingers splayed a little as babies do when they
   reach, a short thumb. Outline-then-fill so no ink lines run inside; one blurred shadow tone, a soft highlight. */
export const RaisedHand: React.FC = () => {
  const fingers = [
    {x: -15, a: -20, l: 19}, {x: -5, a: -7, l: 23}, {x: 5, a: 5, l: 22}, {x: 14, a: 17, l: 18},
  ];
  const arm = 'M -24 128 Q -28 70 -19 18 L 19 18 Q 30 70 26 128 Z';
  const parts = (stroke: boolean) => (
    <g fill={stroke ? INK : SKIN} stroke={stroke ? INK : 'none'} strokeWidth={stroke ? 8 : 0} strokeLinejoin="round">
      <path d={arm} />
      {/* soft roll at the wrist (baby fat) */}
      <ellipse cx={0} cy={24} rx={22} ry={9} />
      <ellipse cx={0} cy={0} rx={25} ry={23} />
      {fingers.map((f, i) => (
        <rect key={i} x={f.x - 6} y={-14 - f.l} width={12} height={f.l + 12} rx={6} transform={`rotate(${f.a} ${f.x} -6)`} />
      ))}
      <rect x={-38} y={-2} width={22} height={13} rx={6.5} transform="rotate(-40 -20 5)" />
    </g>
  );
  return (
    <g>
      <defs>
        <clipPath id="rhc"><path d={arm} /><ellipse cx={0} cy={0} rx={25} ry={23} /><ellipse cx={0} cy={24} rx={22} ry={9} /></clipPath>
        <filter id="rhb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={4} /></filter>
      </defs>
      {parts(true)}
      {parts(false)}
      <g clipPath="url(#rhc)" filter="url(#rhb)" opacity={0.75}>
        <path d="M 10 10 Q 24 70 22 130 L 40 130 L 40 0 Z" fill={SHADE} />
        <ellipse cx={0} cy={33} rx={20} ry={3.5} fill={SHADE} />
        <ellipse cx={4} cy={6} rx={10} ry={8} fill={SHADE} opacity={0.5} />
      </g>
      <g filter="url(#rhb)" opacity={0.5}>
        {fingers.map((f, i) => <circle key={i} cx={f.x + Math.sin(f.a * Math.PI / 180) * f.l} cy={-8 - f.l} r={5} fill="#FFF4DC" />)}
      </g>
      {/* the swaddling band the little arm has worked free of */}
      <path d="M -38 96 Q -2 84 36 94 Q 42 120 48 136 Q 0 128 -46 136 Q -40 118 -38 96 Z" fill="#F3EAD6" />
      <path d="M -58 132 Q -42 118 -38 96 Q -2 84 36 94 Q 44 116 58 130" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -34 112 Q 0 102 40 112" fill="none" stroke="#CDBB94" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

/* a carved limestone manger (feeding trough), seen a little from above, like the rock-cut troughs of Bethlehem's cave stables.
   Drawn in two parts so the baby lies IN it: `back` (inner walls + hay bed, drawn behind him) and `front` (the front lip,
   front face and the hay spilling over it, drawn in front of his lower swaddling). Coordinates are screen pixels. */
const L = 96, R = 1036, BACK = 1236, LIP = 1392, FOOT = 1640;
const HAY_FRONT = (n: number, seed: string, x0: number, x1: number, y: number, len: number, droop: number) =>
  Array.from({length: n}).map((_, i) => {
    const hx = x0 + random(`${seed}x${i}`) * (x1 - x0), a = (random(`${seed}a${i}`) - 0.5) * 140, l = len * (0.5 + random(`${seed}l${i}`));
    const ex = hx + Math.sin((a * Math.PI) / 180) * l, ey = y - Math.cos((a * Math.PI) / 180) * l * 0.45 + droop * random(`${seed}d${i}`);
    const c = ['#E2BC6A', '#C99A48', '#F0D088', '#A87E38'][i % 4];
    return <path key={seed + i} d={`M ${hx} ${y} Q ${(hx + ex) / 2} ${Math.min(y, ey) - 8} ${ex} ${ey}`} stroke={c} strokeWidth={3 + (i % 3)} fill="none" strokeLinecap="round" />;
  });
export const MangerBack: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="smIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6E5E48" /><stop offset="1" stopColor="#3E3226" /></linearGradient>
      <radialGradient id="smHay" cx="0.42" cy="0.4" r="0.7"><stop offset="0" stopColor="#F2CF84" /><stop offset="0.6" stopColor="#C89A4C" /><stop offset="1" stopColor="#7A5A2C" /></radialGradient>
    </defs>
    {/* top rim (back edge + side ends, the stone's thickness) */}
    <path d={`M ${L} ${LIP} L ${L + 20} ${BACK} Q ${(L + R) / 2} ${BACK - 22} ${R - 20} ${BACK} L ${R} ${LIP} Z`} fill="#D8C7A4" stroke={M.INK} strokeWidth={7} strokeLinejoin="round" />
    <TexPath d={`M ${L} ${LIP} L ${L + 20} ${BACK} Q ${(L + R) / 2} ${BACK - 22} ${R - 20} ${BACK} L ${R} ${LIP} Z`} name="grime" s={0.5} blend="multiply" o={0.5} />
    {/* the hollow */}
    <path d={`M ${L + 44} ${LIP} L ${L + 58} ${BACK + 26} Q ${(L + R) / 2} ${BACK + 6} ${R - 58} ${BACK + 26} L ${R - 44} ${LIP} Z`} fill="url(#smIn)" />
    <path d={`M ${L + 58} ${BACK + 26} Q ${(L + R) / 2} ${BACK + 6} ${R - 58} ${BACK + 26}`} stroke="#F4E6C6" strokeWidth={4} fill="none" opacity={0.6} />
    {/* hay bed heaped inside */}
    <path d={`M ${L + 50} ${LIP} Q ${L + 70} ${BACK + 70} ${L + 230} ${BACK + 50} Q ${(L + R) / 2} ${BACK + 24} ${R - 200} ${BACK + 54} Q ${R - 70} ${BACK + 66} ${R - 50} ${LIP} Z`} fill="url(#smHay)" />
    {HAY_FRONT(140, 'hb', L + 70, R - 70, BACK + 80, 46, 30)}
  </g>
);
export const MangerFront: React.FC = () => {
  const face = `M ${L} ${LIP} Q ${(L + R) / 2} ${LIP + 14} ${R} ${LIP} L ${R + 6} ${FOOT} Q ${(L + R) / 2} ${FOOT + 12} ${L - 6} ${FOOT} Z`;
  return (
    <g>
      <defs>
        <linearGradient id="smF" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8C7A5E" /><stop offset="0.38" stopColor="#CDB892" /><stop offset="0.62" stopColor="#C2AC86" /><stop offset="1" stopColor="#6E5E46" /></linearGradient>
        <linearGradient id="smV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></linearGradient>
        <clipPath id="smC"><path d={face} /></clipPath>
      </defs>
      {/* hay heaped over the front lip, drawn behind the lip edge */}
      {HAY_FRONT(120, 'hf', L + 330, R - 50, LIP + 2, 64, 2)}
      {HAY_FRONT(50, 'hj', L + 50, L + 330, LIP + 4, 30, 2)}
      {HAY_FRONT(70, 'hg', L + 330, R - 70, LIP - 14, 50, 0)}
      {HAY_FRONT(40, 'hk', L + 60, L + 330, LIP - 2, 26, 0)}
      {/* front face of the block */}
      <path d={face} fill="url(#smF)" />
      <TexPath d={face} name="grime" s={0.6} blend="multiply" o={0.6} />
      <TexPath d={face} name="cracks" s={0.7} blend="multiply" o={0.35} />
      <g clipPath="url(#smC)">
        {/* chisel marks: short diagonal tool strokes in rows */}
        {Array.from({length: 46}).map((_, i) => {
          const cx = L + 40 + random(`ch${i}`) * (R - L - 80), cy = LIP + 30 + random(`cy${i}`) * (FOOT - LIP - 60);
          return <path key={i} d={`M ${cx} ${cy} l 26 ${-10 - random(`cz${i}`) * 8}`} stroke="#5E4E3A" strokeWidth={3} opacity={0.35} strokeLinecap="round" />;
        })}
        {/* a chipped corner, a crack, ground dirt and the darker bottom */}
        <path d={`M ${R - 120} ${LIP + 8} l 30 46 l 40 -10 l 30 -38 Z`} fill="#6A5A44" opacity={0.7} />
        <path d={`M ${L + 300} ${LIP + 12} l 10 34 l -8 30`} stroke="#3A2E22" strokeWidth={4} fill="none" opacity={0.5} strokeLinecap="round" />
        <rect x={L} y={LIP} width={R - L} height={FOOT - LIP + 20} fill="url(#smV)" />
        {/* warm light from the Child catching the top of the front face */}
        <path d={`M ${L} ${LIP} Q ${(L + R) / 2} ${LIP + 14} ${R} ${LIP} L ${R} ${LIP + 40} Q ${(L + R) / 2} ${LIP + 54} ${L} ${LIP + 40} Z`} fill="#FFD9A0" opacity={0.25} />
      </g>
      <path d={face} fill="none" stroke={M.INK} strokeWidth={7} strokeLinejoin="round" />
      {/* the front lip: rounded worn edge with a highlight */}
      <path d={`M ${L - 4} ${LIP} Q ${(L + R) / 2} ${LIP + 16} ${R + 4} ${LIP}`} stroke="#E8DABA" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={`M ${L - 4} ${LIP - 6} Q ${(L + R) / 2} ${LIP + 10} ${R + 4} ${LIP - 6}`} stroke={M.INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {/* a few straws hanging over the edge, in front */}
      {HAY_FRONT(26, 'hh', L + 120, R - 120, LIP + 2, 34, 40)}
    </g>
  );
};
/* cave floor in front of the manger: packed earth, scattered straw, the manger's contact shadow */
export const Floor: React.FC = () => (
  <g>
    <defs><linearGradient id="flG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6A4A2E" /><stop offset="1" stopColor="#2A1A10" /></linearGradient></defs>
    <path d="M -20 1500 Q 540 1440 1100 1500 L 1100 1940 L -20 1940 Z" fill="url(#flG)" />
    <TexPath d="M -20 1500 Q 540 1440 1100 1500 L 1100 1940 L -20 1940 Z" name="dirt" s={0.6} blend="multiply" o={0.75} />
    <ellipse cx={566} cy={FOOT + 10} rx={540} ry={46} fill="#000" opacity={0.55} />
    {Array.from({length: 70}).map((_, i) => {
      const fx = random(`fx${i}`) * 1080, fy = 1665 + random(`fy${i}`) * 200, a = (random(`fa${i}`) - 0.5) * 50, l = 18 + random(`fl${i}`) * 30;
      const k = 0.4 + 0.6 * (1 - Math.abs(fx - 560) / 600);
      return <line key={i} x1={fx} y1={fy} x2={fx + Math.cos((a * Math.PI) / 180) * l} y2={fy + Math.sin((a * Math.PI) / 180) * l * 0.4} stroke={['#C99A48', '#A87E38', '#E2BC6A'][i % 3]} strokeWidth={3} strokeLinecap="round" opacity={0.85 * k} />;
    })}
  </g>
);

export const MangerThumb2: React.FC = () => (
  <ThumbFrame text={<ThumbText lead="NEWBORN." keyWord="ALMIGHTY?" leadSize={124} keySize={156} top={250} />}>
    <M.NightSky y0={0} y1={1920} warm={0.15} />
    <M.MilkyWay t={t} cx={600} cy={760} len={2600} ang={-62} />
    <M.Stars stars={SKY} t={t} glintMin={3.6} />
    <M.Bloom x={560} y={830} r={540} o={0.6} col="#C9B8FF" core="#FFF4E0" />
    <M.GoldThreads x={560} y={830} grow={1} t={0} o={0.3} n={12} len={720} />
    {/* the cave around the stable: dark rock arching in from both sides (the sky shows through the cave mouth) */}
    <path d="M -40 1960 L -40 560 Q 40 700 70 900 Q 96 1080 60 1300 L 120 1960 Z" fill="#120E16" />
    <path d="M 1120 1960 L 1120 600 Q 1040 760 1010 940 Q 990 1110 1030 1300 L 980 1960 Z" fill="#120E16" />
    <path d="M -40 560 Q 40 700 70 900 Q 96 1080 60 1300" stroke="#8A6A9A" strokeWidth={4} fill="none" opacity={0.35} />
    <path d="M 1120 600 Q 1040 760 1010 940 Q 990 1110 1030 1300" stroke="#8A6A9A" strokeWidth={4} fill="none" opacity={0.35} />
    <M.Bloom x={520} y={1330} r={600} o={0.8} />
    {/* the ox and the donkey of the Nativity icon, in the half-dark behind the manger */}
    <M.OxHead x={240} y={1110} s={0.95} t={t} />
    <M.DonkeyHead x={900} y={1090} s={1.0} t={t} flip />
    {/* half-dark: hue-neutral shade over the animals, lighter toward the Child */}
    <defs><radialGradient id="anSh"><stop offset="0" stopColor="#000" stopOpacity={0.5} /><stop offset="0.6" stopColor="#000" stopOpacity={0.35} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={120} cy={1180} rx={360} ry={330} fill="url(#anSh)" />
    <ellipse cx={1000} cy={1160} rx={340} ry={340} fill="url(#anSh)" />
    <Floor />
    <MangerBack />
    <M.Infant x={600} y={1300} s={2.1} rot={-2} t={0.2} eyes={1} lookX={0} lookY={-0.05} glow={0.5} wide={1} innerUp={0.45} />
    <MangerFront />
    <M.Galaxy x={560} y={830} r={220} t={0} rot={30} />
    <M.Galaxy x={560} y={830} r={220} t={0} rot={30} />
    <g transform="translate(468 1104) rotate(9) scale(1.12)"><RaisedHand /></g>
    <ThumbVignette cy={0.6} k={0.6} />
  </ThumbFrame>
);
