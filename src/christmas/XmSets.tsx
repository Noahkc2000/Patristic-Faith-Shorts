/* "Was Christmas stolen from pagans?" — sets and props (2D painted sets drawn in world space inside <Cam>).
   Object cards (object-truth): a real decorated fir (tiers of drooping boughs, a trunk in a stand, warm bulbs ON the boughs,
   a star on the leader), a Roman dining room (Pompeian red walls, lamp stands, couches), the bronze statue of Sol (radiate
   crown of seven rays, raised right hand, globe in the left — as on Roman coins of the 3rd c.), a codex page (the Chronograph
   of 354 was an illustrated codex), an empty wooden cross on a rock hill. */
import React from 'react';
import {TexPath, TexRect} from '../components/Tex';
import {Flame} from '../moral/MoralProps';

export const INK = '#1B1611';
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const sm = (u: number) => { const k = cl(u); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * cl(k);
const FONT = "'Montserrat', 'Arial Black', sans-serif";
const SERIF = "'EB Garamond', 'Times New Roman', serif";
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ============================== the modern living room (S1 hook, S15) ============================== */
/** a decorated fir: 7 tiers of drooping boughs (dark at the back, lit edges), a trunk in a red stand, bulbs on the bough tips,
 *  a gold star on the leader. `lit` 0..1 = bulbs switched on (row by row, bottom → top). */
export const ChristmasTree: React.FC<{x: number; y: number; s?: number; t: number; lit?: number}> = ({x, y, s = 1, t, lit = 1}) => {
  const tiers = 7, H = 860, W = 330;
  const bulbCols = ['#FFD66A', '#FF6A5A', '#7AD0FF', '#FFE6A8', '#9AF07A'];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={8} rx={250} ry={30} fill="#000" opacity={0.35} />
      <rect x={-18} y={-90} width={36} height={80} fill="#5A3A22" stroke={INK} strokeWidth={5} />
      <path d="M -90 0 L -76 -70 L 76 -70 L 90 0 Z" fill="#A8262A" stroke={INK} strokeWidth={6} />
      <path d="M -82 -46 L 82 -46" stroke="#E0B050" strokeWidth={6} />
      {Array.from({length: tiers}).map((_, i) => {
        const k = i / (tiers - 1);                                // 0 = bottom tier
        const yb = -70 - k * (H - 160), w = W * (1 - k * 0.82), h = 190 - k * 40;
        const d = `M ${-w} ${yb} Q ${-w * 0.55} ${yb - h * 0.35} 0 ${yb - h} Q ${w * 0.55} ${yb - h * 0.35} ${w} ${yb}
          Q ${w * 0.7} ${yb + 18} ${w * 0.45} ${yb + 4} Q ${w * 0.2} ${yb + 24} 0 ${yb + 6} Q ${-w * 0.2} ${yb + 24} ${-w * 0.45} ${yb + 4} Q ${-w * 0.7} ${yb + 18} ${-w} ${yb} Z`;
        return (
          <g key={i}>
            <path d={d} fill={i % 2 ? '#1E5A36' : '#226A3E'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            {/* needle texture strokes + lit upper edge */}
            {Array.from({length: 9}).map((__, j) => { const u = (j + 0.5) / 9 - 0.5; return <path key={j} d={`M ${u * w * 1.7} ${yb - 4} L ${u * w * 1.2} ${yb - h * 0.55}`} stroke="#164A2C" strokeWidth={4} opacity={0.6} />; })}
            <path d={`M ${-w * 0.8} ${yb - h * 0.12} Q ${-w * 0.4} ${yb - h * 0.5} 0 ${yb - h + 6}`} stroke="#4A9A5A" strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round" />
            {/* bulbs on the bough tips; each tier switches on in turn */}
            {Array.from({length: 7 - Math.floor(k * 4)}).map((__, j, arr) => {
              const u = (j + 0.5) / arr.length - 0.5, bx = u * w * 1.75, by = yb + 2 + (Math.abs(u) < 0.2 ? 10 : 0);
              const on = cl((lit * (tiers + 1) - i) / 1) * (0.85 + 0.15 * Math.sin(t * 3 + i * 2 + j));
              const col = bulbCols[(i * 3 + j) % bulbCols.length];
              return (
                <g key={j}>
                  {on > 0.05 && <circle cx={bx} cy={by} r={26} fill={col} opacity={0.35 * on} style={{filter: 'blur(8px)'}} />}
                  <circle cx={bx} cy={by} r={9} fill={on > 0.05 ? col : '#5A5A4A'} stroke={INK} strokeWidth={3} />
                  <circle cx={bx - 3} cy={by - 3} r={3} fill="#FFFFFF" opacity={0.6 * on} />
                </g>
              );
            })}
            {/* a few glass baubles hanging from the boughs */}
            {i % 2 === 0 && i < 6 && [-0.3, 0.32].map((u, j) => (
              <g key={`b${j}`}><line x1={u * w * 1.4} y1={yb - h * 0.3} x2={u * w * 1.4} y2={yb - h * 0.3 + 26} stroke="#C8A050" strokeWidth={2} />
                <circle cx={u * w * 1.4} cy={yb - h * 0.3 + 44} r={20} fill={j ? '#B82A30' : '#D8A83A'} stroke={INK} strokeWidth={4} />
                <circle cx={u * w * 1.4 - 6} cy={yb - h * 0.3 + 38} r={5} fill="#FFFFFF" opacity={0.6} /></g>
            ))}
          </g>
        );
      })}
      {/* the star on the leader */}
      <g transform={`translate(0 ${-H + 20})`}>
        <circle r={70} fill="#FFE08A" opacity={0.35 * lit} style={{filter: 'blur(14px)'}} />
        <path d={Array.from({length: 10}).map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 54; return `${i ? 'L' : 'M'} ${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join(' ') + ' Z'}
          fill="#F2C440" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** a wrapped gift: box + lid + ribbon cross + bow */
export const GiftBox: React.FC<{x: number; y: number; w: number; h: number; col: string; rib: string; open?: number}> = ({x, y, w, h, col, rib, open = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={4} rx={w * 0.6} ry={10} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-h} width={w} height={h} fill={col} stroke={INK} strokeWidth={5} />
    <rect x={-w / 2} y={-h} width={w * 0.18} height={h} fill="#000" opacity={0.12} />
    <rect x={-8} y={-h} width={16} height={h} fill={rib} stroke={INK} strokeWidth={3} />
    <g transform={`translate(0 ${-h - open * 60}) rotate(${open * -18})`}>
      <rect x={-w / 2 - 8} y={-22} width={w + 16} height={24} fill={col} stroke={INK} strokeWidth={5} />
      <rect x={-8} y={-22} width={16} height={24} fill={rib} stroke={INK} strokeWidth={3} />
      <path d="M 0 -22 Q -34 -60 -44 -30 Q -40 -16 0 -22 Q 34 -60 44 -30 Q 40 -16 0 -22 Z" fill={rib} stroke={INK} strokeWidth={4} />
    </g>
  </g>
);

/** a small nativity set on a side table (figurines: stable roof, Mary kneeling, the Child in the manger, Joseph) */
export const NativitySet: React.FC<{x: number; y: number; s?: number; glow?: number}> = ({x, y, s = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -120 0 L -120 -130 L 0 -190 L 120 -130 L 120 0 Z" fill="#7A5434" stroke={INK} strokeWidth={5} />
    <path d="M -140 -126 L 0 -204 L 140 -126" fill="none" stroke="#C8A870" strokeWidth={14} strokeLinecap="round" />
    <path d="M -100 0 L -100 -118 L 0 -168 L 100 -118 L 100 0 Z" fill="#3A2618" />
    {glow > 0 && <ellipse cx={0} cy={-40} rx={90} ry={70} fill="#FFD08A" opacity={0.5 * glow} style={{filter: 'blur(16px)'}} />}
    {/* Mary (blue), Joseph (brown), the manger with the Child between them */}
    <path d="M -78 0 Q -82 -60 -60 -86 Q -40 -90 -36 -60 L -30 0 Z" fill="#2A4A8A" stroke={INK} strokeWidth={4} />
    <circle cx={-52} cy={-96} r={14} fill="#E2B184" stroke={INK} strokeWidth={3} /><path d="M -68 -96 Q -52 -124 -36 -96" fill="#8A2A2A" stroke={INK} strokeWidth={3} />
    <path d="M 36 0 Q 34 -80 54 -100 Q 76 -96 78 -60 L 80 0 Z" fill="#7A5A3A" stroke={INK} strokeWidth={4} />
    <circle cx={58} cy={-112} r={14} fill="#D2A07A" stroke={INK} strokeWidth={3} />
    <path d="M -26 -8 L 26 -8 L 20 -34 L -20 -34 Z" fill="#9A7448" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-38} rx={16} ry={9} fill="#F2E8D6" stroke={INK} strokeWidth={3} /><circle cx={12} cy={-42} r={7} fill="#EDC29C" stroke={INK} strokeWidth={2} />
  </g>
);

/** the living room: night window with snow, warm walls, a fireplace with stockings, a rug, a sofa, a side table */
export const LivingRoom: React.FC<{t: number; fire?: number}> = ({t, fire = 1}) => {
  const snow = Array.from({length: 40}).map((_, i) => ({x: 640 + rnd(i) * 330, y: ((rnd(i + 50) * 420 + t * (30 + rnd(i + 9) * 30)) % 420) + 520, r: 2 + rnd(i + 3) * 4}));
  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2000} fill="#6A3E32" />
      <TexRect x={-400} y={-400} w={1880} h={2000} name="plaster" s={1.2} blend="multiply" o={0.35} />
      {/* wallpaper stripes + a picture rail */}
      {Array.from({length: 22}).map((_, i) => <rect key={i} x={-400 + i * 90} y={-400} width={30} height={1960} fill="#7A4A3C" opacity={0.5} />)}
      <rect x={-400} y={440} width={1880} height={16} fill="#4A2A20" />
      {/* the window: night, falling snow, the neighbours' lit windows */}
      <g>
        <rect x={620} y={500} width={370} height={460} fill="#16203E" stroke="#E8DCC8" strokeWidth={22} />
        <path d="M 620 860 Q 760 820 990 870 L 990 960 L 620 960 Z" fill="#E8EEF6" />
        {[[660, 800, 70, 60], [880, 780, 80, 80]].map(([hx, hy, w, h], i) => <g key={i}><rect x={hx} y={hy} width={w} height={h} fill="#2A2A40" /><rect x={hx + w * 0.3} y={hy + h * 0.3} width={w * 0.35} height={h * 0.35} fill="#FFC870" /></g>)}
        {snow.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#FFFFFF" opacity={0.85} />)}
        <path d="M 805 500 L 805 960 M 620 730 L 990 730" stroke="#E8DCC8" strokeWidth={12} />
        <rect x={600} y={955} width={410} height={26} fill="#D8C8B0" stroke={INK} strokeWidth={4} />
      </g>
      {/* floor + rug */}
      <rect x={-400} y={1500} width={1880} height={1000} fill="#5A3A26" />
      <TexRect x={-400} y={1500} w={1880} h={1000} name="wood" s={1} blend="multiply" o={0.6} />
      <rect x={-400} y={1490} width={1880} height={20} fill="#3A2418" />
      <ellipse cx={540} cy={1760} rx={620} ry={150} fill="#8A2A2A" opacity={0.85} />
      <ellipse cx={540} cy={1760} rx={540} ry={118} fill="none" stroke="#D8A85A" strokeWidth={8} opacity={0.7} />
      {/* fireplace at the left edge with stockings */}
      <g transform="translate(-60 1500)">
        <rect x={-200} y={-560} width={420} height={560} fill="#B8A890" stroke={INK} strokeWidth={6} />
        <TexRect x={-200} y={-560} w={420} h={560} name="brick_byz" s={0.8} blend="multiply" o={0.55} />
        <rect x={-220} y={-590} width={460} height={40} fill="#E8DCC8" stroke={INK} strokeWidth={5} />
        <path d="M -110 0 L -110 -300 Q 10 -380 130 -300 L 130 0 Z" fill="#1A1210" stroke={INK} strokeWidth={6} />
        {fire > 0 && <g><ellipse cx={10} cy={-40} rx={140} ry={90} fill="#FF8A2A" opacity={0.3 * fire} style={{filter: 'blur(20px)'}} />
          <Flame x={-30} y={-20} s={1.2} t={t} seed={1} /><Flame x={30} y={-20} s={1.5} t={t} seed={2} /><Flame x={80} y={-16} s={1.0} t={t} seed={3} /></g>}
        {[[-140, '#B82A30'], [150, '#2A6A3A']].map(([sx, c], i) => (
          <g key={i} transform={`translate(${sx} -555) rotate(${Math.sin(t * 1.2 + i) * 2})`}>
            <path d="M -26 0 L -26 110 Q -26 150 10 150 L 54 150 Q 70 120 30 110 L 26 0 Z" fill={c as string} stroke={INK} strokeWidth={4} />
            <rect x={-32} y={-4} width={62} height={30} rx={8} fill="#F4F0E8" stroke={INK} strokeWidth={4} />
          </g>
        ))}
      </g>
    </g>
  );
};

/** a sofa seen from the front (people stand in front of it or sit on the seat line y) */
export const Sofa: React.FC<{x: number; y: number; w: number; col?: string}> = ({x, y, w, col = '#3A5A7A'}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={8} rx={w * 0.55} ry={18} fill="#000" opacity={0.3} />
    <rect x={-w / 2} y={-330} width={w} height={200} rx={40} fill={col} stroke={INK} strokeWidth={6} />
    <rect x={-w / 2 + 20} y={-160} width={w - 40} height={110} rx={24} fill={col} stroke={INK} strokeWidth={6} />
    <rect x={-w / 2 - 30} y={-230} width={90} height={230} rx={34} fill={col} stroke={INK} strokeWidth={6} />
    <rect x={w / 2 - 60} y={-230} width={90} height={230} rx={34} fill={col} stroke={INK} strokeWidth={6} />
    <rect x={-w / 2 + 20} y={-60} width={w - 40} height={60} fill="#000" opacity={0.2} />
  </g>
);

/* ============================== Rome: a Saturnalia dinner (S2) ============================== */
/** a Roman dining room at night: Pompeian red panels with black dado, a painted garland frieze, bronze lamp stands, a
 *  low table with bread, fruit and wine cups */
export const RomanDining: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2000} fill="#8E2A1E" />
    <TexRect x={-400} y={-400} w={1880} h={2000} name="plaster" s={1.1} blend="multiply" o={0.45} />
    {[-300, 100, 500, 900].map((px, i) => <g key={i}><rect x={px} y={420} width={330} height={640} fill="none" stroke="#D8A84A" strokeWidth={6} opacity={0.7} />
      <rect x={px + 40} y={470} width={250} height={540} fill="#7A2218" opacity={0.6} /><circle cx={px + 165} cy={740} r={40} fill="none" stroke="#E0C080" strokeWidth={4} opacity={0.6} /></g>)}
    <rect x={-400} y={330} width={1880} height={70} fill="#2A1A14" />
    {Array.from({length: 16}).map((_, i) => <path key={i} d={`M ${-400 + i * 120} 365 Q ${-340 + i * 120} 405 ${-280 + i * 120} 365`} stroke="#5A8A4A" strokeWidth={10} fill="none" />)}
    <rect x={-400} y={1060} width={1880} height={500} fill="#1E1614" />
    <rect x={-400} y={1500} width={1880} height={1000} fill="#B89A72" />
    <TexRect x={-400} y={1500} w={1880} h={1000} name="flagstone" s={0.9} blend="multiply" o={0.55} />
    {/* two bronze lamp stands with lit oil lamps */}
    {[110, 980].map((lx, i) => <g key={i} transform={`translate(${lx} 1500)`}>
      <path d="M -40 0 L 0 -40 L 40 0 M 0 -40 L 0 -560" stroke="#8A6A3A" strokeWidth={12} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-570} rx={46} ry={12} fill="#A8824A" stroke={INK} strokeWidth={4} />
      <path d="M -30 -585 Q 0 -605 34 -588 L 46 -582 Q 20 -570 -30 -575 Z" fill="#C89A5A" stroke={INK} strokeWidth={4} />
      <Flame x={44} y={-588} s={0.9} t={t} seed={4 + i} />
    </g>)}
  </g>
);
/** the low table in front of the diners (drawn after them) */
export const RomanTable: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={6} rx={340} ry={20} fill="#000" opacity={0.35} />
    <rect x={-320} y={-90} width={640} height={30} fill="#6A4428" stroke={INK} strokeWidth={5} />
    <path d="M -280 -60 L -290 0 M 280 -60 L 290 0" stroke="#5A3820" strokeWidth={16} />
    <ellipse cx={-180} cy={-110} rx={70} ry={18} fill="#B8864A" stroke={INK} strokeWidth={4} />
    {[[-210, '#C83A2A'], [-170, '#7A3A8A'], [-150, '#8AB04A']].map(([fx, c], i) => <circle key={i} cx={fx as number} cy={-124} r={16} fill={c as string} stroke={INK} strokeWidth={3} />)}
    <path d="M 40 -90 Q 40 -150 90 -150 Q 140 -150 140 -90 Z" fill="#D8A86A" stroke={INK} strokeWidth={4} />
    {[220, 270].map((cx, i) => <g key={i}><path d={`M ${cx - 20} -150 L ${cx + 20} -150 L ${cx + 10} -110 L ${cx - 10} -110 Z`} fill="#C8A050" stroke={INK} strokeWidth={4} /><rect x={cx - 3} y={-110} width={6} height={20} fill="#C8A050" /></g>)}
  </g>
);

/* ============================== Sol, the sun god (S3, S6, S13) ============================== */
/** a bronze cult statue of Sol on a marble base: radiate crown (7 rays), right hand raised, a globe in the left, a cloak
 *  pinned at the shoulder; rays of light behind it. `grey` 0..1 fades it to a dull, unlit stone-grey. */
export const SolStatue: React.FC<{x: number; y: number; s?: number; t: number; grey?: number}> = ({x, y, s = 1, t, grey = 0}) => {
  const br = '#B8823A', brD = '#7A5222', brL = '#E8B45A';
  const c = (a: string, b: string) => (grey > 0.5 ? b : a);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{filter: grey > 0 ? `saturate(${1 - grey * 0.9}) brightness(${1 - grey * 0.35})` : undefined}}>
      {/* sun rays behind */}
      <g opacity={0.5 * (1 - grey)}>{Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.05; return <path key={i} d={`M 0 -900 L ${Math.cos(a - 0.08) * 900} ${-900 + Math.sin(a - 0.08) * 900} L ${Math.cos(a + 0.08) * 900} ${-900 + Math.sin(a + 0.08) * 900} Z`} fill="#FFD27A" opacity={0.25} />; })}</g>
      {/* marble base */}
      <rect x={-220} y={-160} width={440} height={160} fill="#E2DCCF" stroke={INK} strokeWidth={6} />
      <TexRect x={-220} y={-160} w={440} h={160} name="marble_white" s={0.6} blend="multiply" o={0.5} />
      <rect x={-250} y={-190} width={500} height={36} fill="#EDE8DC" stroke={INK} strokeWidth={5} />
      <text x={0} y={-60} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={50} letterSpacing={6} fill="#6A5A48">SOLI INVICTO</text>
      {/* legs + tunic + cloak */}
      <path d="M -60 -190 L -50 -420 L 50 -420 L 60 -190 Z" fill={c(br, '#8A8680')} stroke={INK} strokeWidth={6} />
      <path d="M -8 -190 L -2 -400 M -40 -300 Q 0 -290 40 -300" stroke={c(brD, '#6A6660')} strokeWidth={5} fill="none" />
      <path d="M -90 -420 Q -110 -560 -70 -700 L 70 -700 Q 110 -560 90 -420 Z" fill={c(br, '#8A8680')} stroke={INK} strokeWidth={6} />
      <path d="M -70 -700 Q -150 -600 -140 -440 L -100 -440 Q -110 -580 -50 -690 Z" fill={c(brD, '#6A6660')} stroke={INK} strokeWidth={5} />
      <path d="M -40 -660 Q 0 -560 40 -660" stroke={c(brL, '#AAA6A0')} strokeWidth={6} fill="none" opacity={0.7} />
      {/* raised right hand (viewer's left) and the globe in the left hand */}
      <path d="M -70 -680 Q -150 -740 -170 -860" stroke={c(br, '#8A8680')} strokeWidth={46} strokeLinecap="round" fill="none" />
      <path d="M -70 -680 Q -150 -740 -170 -860" stroke={INK} strokeWidth={6} fill="none" opacity={0.0} />
      <circle cx={-172} cy={-880} r={30} fill={c(br, '#8A8680')} stroke={INK} strokeWidth={5} />
      <path d="M 70 -680 Q 120 -600 150 -540" stroke={c(br, '#8A8680')} strokeWidth={44} strokeLinecap="round" fill="none" />
      <circle cx={160} cy={-520} r={52} fill={c(brL, '#9A968E')} stroke={INK} strokeWidth={6} />
      <path d="M 116 -520 Q 160 -500 204 -520" stroke={c(brD, '#6A6660')} strokeWidth={4} fill="none" />
      {/* head with the radiate crown */}
      <rect x={-26} y={-750} width={52} height={60} fill={c(br, '#8A8680')} stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={-800} rx={66} ry={76} fill={c(br, '#8A8680')} stroke={INK} strokeWidth={6} />
      <path d="M -66 -820 Q -40 -880 0 -880 Q 40 -880 66 -820 Q 40 -850 0 -850 Q -40 -850 -66 -820 Z" fill={c(brD, '#6A6660')} />
      <path d="M -30 -800 L -12 -800 M 12 -800 L 30 -800 M 0 -790 L -6 -760 L 6 -760 M -16 -740 Q 0 -732 16 -740" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      {Array.from({length: 7}).map((_, i) => { const a = -Math.PI / 2 + (i - 3) * 0.32; return (
        <path key={i} d={`M ${Math.cos(a - 0.07) * 70} ${-820 + Math.sin(a - 0.07) * 70} L ${Math.cos(a) * 160} ${-820 + Math.sin(a) * 160} L ${Math.cos(a + 0.07) * 70} ${-820 + Math.sin(a + 0.07) * 70} Z`}
          fill={c(brL, '#A8A49C')} stroke={INK} strokeWidth={5} strokeLinejoin="round" />); })}
      <path d="M -40 -760 Q -60 -700 -30 -680 M 40 -760 Q 60 -700 30 -680" stroke={c(brL, '#AAA6A0')} strokeWidth={6} fill="none" opacity={0.6} />
    </g>
  );
};

/* ============================== the calendar (S4, S5, S12) ============================== */
const MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
/** a big wall calendar page for one month (7-column grid, 31 days); `shade` = [from, to, colour] days tinted, `ring` = a day
 *  circled (k 0..1 draws the circle), `mark` = a day with a question mark */
export const CalendarPage: React.FC<{x: number; y: number; s?: number; month: number; shade?: [number, number, string, number]; ring?: [number, number, string]; q?: [number, number];
  tags?: {day: number; text: string; col: string; k: number}[]; flip?: number}> = ({x, y, s = 1, month, shade, ring, q, tags = [], flip = 0}) => {
  const W = 840, H = 900, cw = W / 7, ch = 112, gx = -W / 2, gy = -H / 2 + 220;
  const start = [3, 6, 6, 2, 4, 0, 2, 5, 1, 3, 6, 1][month] % 7;   // weekday the month starts on (a generic year; only the grid matters)
  const pos = (d: number) => { const i = start + d - 1; return [gx + (i % 7) * cw + cw / 2, gy + Math.floor(i / 7) * ch + ch / 2]; };
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) scale(1 ${1 - flip * 0.9})`}>
      <rect x={-W / 2 + 14} y={-H / 2 + 18} width={W} height={H} fill="#000" opacity={0.35} style={{filter: 'blur(10px)'}} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} fill="#F6F0E2" stroke={INK} strokeWidth={6} />
      <TexRect x={-W / 2} y={-H / 2} w={W} h={H} name="parchment" s={0.8} blend="multiply" o={0.25} />
      <rect x={-W / 2} y={-H / 2} width={W} height={150} fill="#A8262A" stroke={INK} strokeWidth={6} />
      {[-300, -100, 100, 300].map((rx) => <g key={rx}><rect x={rx - 10} y={-H / 2 - 40} width={20} height={70} rx={10} fill="#9A9A9A" stroke={INK} strokeWidth={4} /></g>)}
      <text x={0} y={-H / 2 + 100} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={76} fill="#FFFFFF" letterSpacing={4}>{MONTHS[month]}</text>
      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <text key={i} x={gx + i * cw + cw / 2} y={gy - 22} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill="#8A7A64">{d}</text>)}
      {Array.from({length: 31}).map((_, i) => {
        const d = i + 1, [cx, cy] = pos(d);
        const inShade = shade && d >= shade[0] && d <= shade[1];
        return (
          <g key={d}>
            <rect x={cx - cw / 2 + 4} y={cy - ch / 2 + 4} width={cw - 8} height={ch - 8} fill={inShade ? shade![2] : '#FFFFFF'} opacity={inShade ? 0.25 + 0.6 * shade![3] : 0.6} stroke="#CFC4B0" strokeWidth={2} />
            <text x={cx} y={cy + 16} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={44} fill={inShade && shade![3] > 0.5 ? '#FFFFFF' : '#3A3028'}>{d}</text>
          </g>
        );
      })}
      {ring && ring[1] > 0.01 && (() => { const [cx, cy] = pos(ring[0]); const r = 70, L = 2 * Math.PI * r; return (
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={ring[2]} strokeWidth={12} strokeDasharray={`${L * ring[1]} ${L}`} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" />); })()}
      {q && q[1] > 0.01 && (() => { const [cx, cy] = pos(q[0]); return <text x={cx + 50} y={cy - 30} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={90} fill="#E0262A" stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={q[1]}>?</text>; })()}
      {tags.map((g, i) => { if (g.k < 0.01) return null; const [cx, cy] = pos(g.day); return (
        <g key={i} transform={`translate(${cx} ${cy - 90}) scale(${0.8 + 0.2 * g.k})`} opacity={g.k}>
          <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill={g.col} stroke={INK} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">{g.text}</text></g>); })}
    </g>
  );
};

/* ============================== the codex of 354 (S7, S8) ============================== */
/** an open illustrated codex on a desk: left page a painted calendar picture, right page the calendar lines. `lines` =
 *  [latin, english] rows; `hi` = index of the lit row (k 0..1) */
export const Codex: React.FC<{x: number; y: number; s?: number; title: string; lines: [string, string][]; hi?: [number, number]; pic?: 'sun' | 'star'}> = ({x, y, s = 1, title, lines, hi, pic = 'sun'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={330} rx={520} ry={40} fill="#000" opacity={0.4} />
    <path d="M -500 -360 L -10 -340 L -10 330 L -500 310 Z" fill="#E8D8B2" stroke={INK} strokeWidth={6} />
    <path d="M 500 -360 L 10 -340 L 10 330 L 500 310 Z" fill="#EEE0BC" stroke={INK} strokeWidth={6} />
    <TexPath d="M -500 -360 L -10 -340 L -10 330 L -500 310 Z" name="parchment" s={0.7} blend="multiply" o={0.5} />
    <TexPath d="M 500 -360 L 10 -340 L 10 330 L 500 310 Z" name="parchment" s={0.7} blend="multiply" o={0.5} />
    <path d="M -10 -340 Q 0 -350 10 -340 L 10 330 Q 0 340 -10 330 Z" fill="#B8A07A" />
    {/* left page: a painted panel in a red-and-gold frame (the codex was illustrated) */}
    <rect x={-440} y={-290} width={370} height={520} fill="#2E3A6A" stroke="#A8262A" strokeWidth={10} />
    <rect x={-440} y={-290} width={370} height={520} fill="none" stroke="#D8A84A" strokeWidth={3} transform="translate(8 8) scale(0.98)" />
    {pic === 'sun' ? (
      <g transform="translate(-255 -40)">
        {Array.from({length: 12}).map((_, i) => { const a = i * Math.PI / 6; return <line key={i} x1={Math.cos(a) * 70} y1={Math.sin(a) * 70} x2={Math.cos(a) * 130} y2={Math.sin(a) * 130} stroke="#F2C440" strokeWidth={10} strokeLinecap="round" />; })}
        <circle r={62} fill="#F2C440" stroke={INK} strokeWidth={4} />
      </g>
    ) : (
      <g transform="translate(-255 -40)">
        <path d={Array.from({length: 16}).map((_, i) => { const a = -Math.PI / 2 + i * Math.PI / 8, r = i % 2 ? 30 : 120; return `${i ? 'L' : 'M'} ${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join(' ') + ' Z'} fill="#F6E2A0" stroke={INK} strokeWidth={4} />
      </g>
    )}
    <text x={-255} y={180} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={44} fill="#F2E2B8">{pic === 'sun' ? 'DECEMBER' : 'DEPOSITIO'}</text>
    {/* right page: title + calendar lines */}
    <text x={255} y={-260} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} fill="#7A2A1E">{title}</text>
    {lines.map(([la, en], i) => {
      const k = hi && hi[0] === i ? hi[1] : 0;
      const yy = -170 + i * 100;
      return (
        <g key={i}>
          {k > 0 && <rect x={50} y={yy - 44} width={410 * k} height={60} fill="#E0262A" opacity={0.35} />}
          <text x={60} y={yy} fontFamily={SERIF} fontWeight={k > 0.3 ? 700 : 500} fontSize={40} fill={k > 0.3 ? '#4A0E08' : '#4A3A2A'}>{la}</text>
          <text x={60} y={yy + 34} fontFamily={SERIF} fontStyle="italic" fontSize={28} fill="#7A6A54" opacity={0.85}>{en}</text>
        </g>
      );
    })}
  </g>
);

/* ============================== the cross on the hill (S10, S11, S14) ============================== */
/** an empty wooden cross (upright + crossbeam, a titulus board, wedges at the foot) on a rocky hill; `sky` 'dusk' | 'dawn' */
export const CrossHill: React.FC<{t: number; sky?: 'dusk' | 'dawn'; rays?: number}> = ({t, sky = 'dusk', rays = 0}) => {
  const stops = sky === 'dawn' ? ['#3A4A7A', '#E89A6A', '#FFD8A0'] : ['#2A2448', '#9A5A6A', '#E89060'];
  return (
    <g>
      <defs><linearGradient id={`xh${sky}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={stops[0]} /><stop offset="0.6" stopColor={stops[1]} /><stop offset="1" stopColor={stops[2]} /></linearGradient></defs>
      <rect x={-400} y={-400} width={1880} height={2000} fill={`url(#xh${sky})`} />
      {rays > 0 && <g style={{mixBlendMode: 'screen'}} opacity={rays}>{Array.from({length: 10}).map((_, i) => { const a = -Math.PI / 2 + (i - 4.5) * 0.17; return <path key={i} d={`M 540 1240 L ${540 + Math.cos(a - 0.04) * 1600} ${1240 + Math.sin(a - 0.04) * 1600} L ${540 + Math.cos(a + 0.04) * 1600} ${1240 + Math.sin(a + 0.04) * 1600} Z`} fill="#FFE2A8" opacity={0.18} />; })}</g>}
      <ellipse cx={540} cy={1250} rx={420} ry={180} fill={sky === 'dawn' ? '#FFE0A8' : '#F0A070'} opacity={0.5} style={{filter: 'blur(40px)'}} />
      {/* distant ridge with the city walls */}
      <path d="M -400 1260 Q 100 1180 540 1220 Q 980 1190 1480 1250 L 1480 1400 L -400 1400 Z" fill={sky === 'dawn' ? '#7A6A7A' : '#4A3A4A'} />
      <path d={`M -400 1300 ${Array.from({length: 20}).map((_, i) => `L ${-400 + i * 100} ${i % 3 ? 1280 : 1250} L ${-350 + i * 100} ${i % 3 ? 1280 : 1250}`).join(' ')} L 1480 1300 L 1480 1420 L -400 1420 Z`} fill={sky === 'dawn' ? '#8A7A80' : '#5A4650'} opacity={0.8} />
      {/* the hill */}
      <path d="M -400 1700 Q 100 1420 540 1400 Q 980 1420 1480 1700 L 1480 2600 L -400 2600 Z" fill={sky === 'dawn' ? '#8A7458' : '#5A4636'} stroke={INK} strokeWidth={6} />
      <TexPath d="M -400 1700 Q 100 1420 540 1400 Q 980 1420 1480 1700 L 1480 2600 L -400 2600 Z" name="stone_grey" s={0.9} blend="multiply" o={0.55} />
      {/* the cross: a squared timber upright, a crossbeam lashed on, the titulus board, wedge stones at the foot */}
      <g transform="translate(540 1420)">
        <path d="M -26 0 L -24 -880 L 24 -880 L 26 0 Z" fill="#5A3A22" stroke={INK} strokeWidth={7} />
        <path d="M -270 -690 L 270 -690 L 270 -640 L -270 -640 Z" fill="#6A4428" stroke={INK} strokeWidth={7} />
        <TexPath d="M -26 0 L -24 -880 L 24 -880 L 26 0 Z" name="wood" s={0.5} blend="multiply" o={0.6} />
        <path d="M -60 -790 L 60 -790 L 60 -740 L -60 -740 Z" fill="#D8C8A0" stroke={INK} strokeWidth={5} />
        <path d="M -44 -770 L 40 -770 M -40 -756 L 30 -756" stroke="#3A2A1A" strokeWidth={3} />
        <path d="M -24 -690 L 24 -640 M 24 -690 L -24 -640" stroke="#3A2A18" strokeWidth={5} />
        <path d="M -90 0 L -50 -40 L 50 -40 L 90 0 Z" fill="#7A6A58" stroke={INK} strokeWidth={5} />
      </g>
    </g>
  );
};

/** the family's wall behind the calendar shots (the same living room: striped wallpaper, picture rail, a lamp glow) and a
 *  sideboard below with a candle, a small plant and a mug — so the calendar hangs somewhere real, not in a void */
export const CalWall: React.FC<{t: number; tone?: 'warm' | 'dusk'}> = ({t, tone = 'warm'}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2800} fill={tone === 'warm' ? '#6A3E32' : '#4A3448'} />
    <TexRect x={-400} y={-400} w={1880} h={2800} name="plaster" s={1.2} blend="multiply" o={0.35} />
    {Array.from({length: 22}).map((_, i) => <rect key={i} x={-400 + i * 90} y={-400} width={30} height={2800} fill={tone === 'warm' ? '#7A4A3C' : '#5A4058'} opacity={0.5} />)}
    <rect x={-400} y={270} width={1880} height={16} fill="#3A2218" />
    <g style={{mixBlendMode: 'screen'}}><ellipse cx={900} cy={1300} rx={520} ry={420} fill="#FFB860" opacity={0.28} style={{filter: 'blur(60px)'}} /></g>
    {/* sideboard */}
    <rect x={-400} y={1460} width={1880} height={40} fill="#7A5434" stroke={INK} strokeWidth={6} />
    <rect x={-400} y={1500} width={1880} height={900} fill="#5A3A24" />
    <TexRect x={-400} y={1500} w={1880} h={900} name="wood" s={1} blend="multiply" o={0.55} />
    {[60, 420, 780].map((dx) => <g key={dx}><rect x={dx} y={1560} width={300} height={260} fill="none" stroke="#3A2416" strokeWidth={6} /><circle cx={dx + 150} cy={1690} r={10} fill="#C8A050" stroke={INK} strokeWidth={3} /></g>)}
    {/* candle in a holder */}
    <g transform="translate(900 1460)"><ellipse cx={0} cy={0} rx={60} ry={12} fill="#C8A050" stroke={INK} strokeWidth={4} />
      <rect x={-22} y={-150} width={44} height={150} fill="#F2E8D6" stroke={INK} strokeWidth={4} /><Flame x={0} y={-152} s={1.1} t={t} seed={7} /></g>
    {/* mug and a sprig of holly */}
    <g transform="translate(170 1460)"><path d="M -40 0 L -36 -90 L 36 -90 L 40 0 Z" fill="#2A5A8A" stroke={INK} strokeWidth={5} /><path d="M 38 -70 Q 70 -60 40 -20" stroke={INK} strokeWidth={8} fill="none" /></g>
    <g transform="translate(330 1450)">{[-30, 0, 30].map((a) => <path key={a} d="M 0 0 Q 20 -30 0 -70 Q -20 -30 0 0 Z" fill="#2A6A3A" stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}
      {[[-8, -6], [6, -10], [0, 4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill="#C8262A" stroke={INK} strokeWidth={3} />)}</g>
  </g>
);
