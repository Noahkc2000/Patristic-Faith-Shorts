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
/** opt-in window view (owner 2026-12-17, santa 0:01: "keep it snowing the same and nighttime, just a bit more detailed or
 *  clear on what is outside"): a snowy village at night — sky with moon glow, far snowy hills, a church tower, roofs heavy
 *  with snow, lit windows, chimney smoke, a snow-laden fir by the street, a lamp-lit snowy street. Drawn inside the glass only. */
const VillageView: React.FC<{t: number}> = ({t}) => {
  const X0 = 620, Y0 = 500, W = 370, H = 460;
  const house = (x: number, y: number, w: number, h: number, wall: string, i: number) => (
    <g key={i}>
      <rect x={x} y={y - h} width={w} height={h} fill={wall} stroke="#0C0E1C" strokeWidth={2.5} />
      <path d={`M ${x - 8} ${y - h + 2} L ${x + w / 2} ${y - h - w * 0.42} L ${x + w + 8} ${y - h + 2} Z`} fill="#2A2436" stroke="#0C0E1C" strokeWidth={2.5} />
      <path d={`M ${x - 10} ${y - h + 4} L ${x + w / 2} ${y - h - w * 0.42 - 4} L ${x + w + 10} ${y - h + 4} Q ${x + w * 0.75} ${y - h - w * 0.14} ${x + w / 2} ${y - h - w * 0.3} Q ${x + w * 0.25} ${y - h - w * 0.12} ${x - 10} ${y - h + 4} Z`} fill="#EEF2FA" />
      {[0.22, 0.6].map((f, k) => (
        <g key={k}>
          <rect x={x + w * f} y={y - h * 0.68} width={w * 0.2} height={h * 0.3} fill="#FFC870" opacity={(i + k) % 3 === 0 ? 0.35 : 0.95} />
          <path d={`M ${x + w * (f + 0.1)} ${y - h * 0.68} L ${x + w * (f + 0.1)} ${y - h * 0.38} M ${x + w * f} ${y - h * 0.53} L ${x + w * (f + 0.2)} ${y - h * 0.53}`} stroke="#5A3A20" strokeWidth={1.5} />
        </g>
      ))}
      <rect x={x + w * 0.72} y={y - h - w * 0.34} width={w * 0.1} height={w * 0.22} fill="#3A3040" stroke="#0C0E1C" strokeWidth={2} />
      <rect x={x + w * 0.7} y={y - h - w * 0.36} width={w * 0.14} height={w * 0.04} fill="#EEF2FA" />
      {[0, 1, 2].map((k) => {
        const u = ((t * 0.25 + k / 3 + i * 0.17) % 1);
        return <circle key={k} cx={x + w * 0.77 + u * 26 + Math.sin(u * 6 + i) * 4} cy={y - h - w * 0.36 - u * 70} r={4 + u * 9} fill="#AAB2C8" opacity={0.35 * (1 - u)} />;
      })}
    </g>
  );
  return (
    <g>
      <defs>
        <clipPath id="xmGlass"><rect x={X0} y={Y0} width={W} height={H} /></clipPath>
        <linearGradient id="xmNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1634" /><stop offset="0.6" stopColor="#24305C" /><stop offset="1" stopColor="#3A4474" /></linearGradient>
      </defs>
      <g clipPath="url(#xmGlass)">
        <rect x={X0} y={Y0} width={W} height={H} fill="url(#xmNight)" />
        {Array.from({length: 18}).map((_, i) => <circle key={i} cx={X0 + rnd(i + 200) * W} cy={Y0 + 90 + rnd(i + 230) * 150} r={1.2 + rnd(i + 260) * 1.6} fill="#FFFFFF" opacity={0.5 + 0.4 * Math.sin(t * 1.5 + i)} />)}
        <circle cx={950} cy={628} r={70} fill="#F4F0DC" opacity={0.14} /><circle cx={950} cy={628} r={24} fill="#F6F2E0" />
        {/* far snowy hills, the church tower with its lit window and cross */}
        <path d={`M ${X0} 760 Q 700 700 790 730 Q 880 690 ${X0 + W} 720 L ${X0 + W} 800 L ${X0} 800 Z`} fill="#8A96B8" />
        <g transform="translate(860 36)">
          <rect x={-22} y={640} width={44} height={130} fill="#4A4660" stroke="#0C0E1C" strokeWidth={2.5} />
          <path d="M -30 642 L 0 588 L 30 642 Z" fill="#EEF2FA" stroke="#0C0E1C" strokeWidth={2.5} />
          <path d="M 0 588 L 0 560 M -9 570 L 9 570" stroke="#D8C890" strokeWidth={4} />
          <path d="M -8 700 L -8 680 Q 0 670 8 680 L 8 700 Z" fill="#FFC870" />
        </g>
        {/* the village rows: back (small, bluer) then front */}
        {[[640, 800, 60, 46, '#5A5672'], [700, 806, 70, 54, '#625C78'], [770, 800, 54, 44, '#58546E'], [900, 806, 72, 50, '#605A74']].map(([x, y, w, h, c], i) => house(x as number, y as number, w as number, h as number, c as string, i))}
        <path d={`M ${X0} 800 L ${X0 + W} 800 L ${X0 + W} 830 L ${X0} 830 Z`} fill="#D8E0F0" />
        {[[630, 880, 96, 74, '#7A5A4A'], [748, 872, 80, 66, '#6A6A7E'], [880, 884, 104, 80, '#7A6656']].map(([x, y, w, h, c], i) => house(x as number, y as number, w as number, h as number, c as string, i + 4))}
        {/* the snowy street, warm light pooling under a lamp, a snow-laden fir */}
        <path d={`M ${X0} 880 Q 800 860 ${X0 + W} 884 L ${X0 + W} ${Y0 + H} L ${X0} ${Y0 + H} Z`} fill="#EEF2FA" />
        <ellipse cx={850} cy={915} rx={70} ry={16} fill="#FFD890" opacity={0.45} />
        <line x1={850} y1={910} x2={850} y2={850} stroke="#20202A" strokeWidth={4} /><circle cx={850} cy={846} r={8} fill="#FFD27A" /><circle cx={850} cy={846} r={22} fill="#FFD27A" opacity={0.25} />
        <g transform="translate(700 950)">
          {[0, 1, 2, 3].map((k) => (
            <g key={k}>
              <path d={`M ${-46 + k * 9} ${-k * 30} L 0 ${-48 - k * 30} L ${46 - k * 9} ${-k * 30} Z`} fill="#1E3A2E" stroke="#0C0E1C" strokeWidth={2} />
              <path d={`M ${-40 + k * 9} ${-4 - k * 30} Q 0 ${-24 - k * 30} ${40 - k * 9} ${-4 - k * 30} Q 0 ${-14 - k * 30} ${-40 + k * 9} ${-4 - k * 30} Z`} fill="#EEF2FA" />
            </g>
          ))}
        </g>
      </g>
    </g>
  );
};
export const LivingRoom: React.FC<{t: number; fire?: number; view?: 'simple' | 'village'}> = ({t, fire = 1, view = 'simple'}) => {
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
        {view === 'village' ? <VillageView t={t} /> : (
          <g>
            <rect x={620} y={500} width={370} height={460} fill="#16203E" />
            <path d="M 620 860 Q 760 820 990 870 L 990 960 L 620 960 Z" fill="#E8EEF6" />
            {[[660, 800, 70, 60], [880, 780, 80, 80]].map(([hx, hy, w, h], i) => <g key={i}><rect x={hx} y={hy} width={w} height={h} fill="#2A2A40" /><rect x={hx + w * 0.3} y={hy + h * 0.3} width={w * 0.35} height={h * 0.35} fill="#FFC870" /></g>)}
          </g>
        )}
        <rect x={620} y={500} width={370} height={460} fill="none" stroke="#E8DCC8" strokeWidth={22} />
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
/** a bronze statue of Sol Invictus (v2, 2026-12-16 owner: "make the sun god look a bit better"). Object card: as on Roman
 *  coins and statues of the 3rd c. (Aurelian's SOLI INVICTO coins; the Sol of the Vatican mosaic): a beardless youth with
 *  thick curls under a RADIATE CROWN (rays rising from a band round the head), RIGHT hand raised palm-out, a GLOBE in the left,
 *  a short belted chiton and a CHLAMYS pinned at the right shoulder and thrown over the left forearm, weight on one leg
 *  (contrapposto), on a moulded marble base with the dedication. Polished bronze: dark core, warm mid, hot rim on the lit
 *  edges, a little green patina in the creases. `grey` 0..1 = the same statue drained to dull grey stone. */
export const SolStatue: React.FC<{x: number; y: number; s?: number; t: number; grey?: number; rays?: number}> = ({x, y, s = 1, t, grey = 0, rays = 1}) => {
  const id = `sol${Math.round(x)}_${Math.round(y)}_${Math.round(s * 100)}`;
  const g = grey > 0.5;
  const C = g ? {d: '#55524E', m: '#8A8680', l: '#B4B0A8', h: '#D2CEC6', p: '#6E6A64'} : {d: '#5A3412', m: '#A8682A', l: '#D89A48', h: '#FFE0A0', p: '#5E7A5A'};
  const F = `url(#${id}b)`, O = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const};
  const ray = (i: number, n: number) => { const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.27, r0 = 64, r1 = i % 2 ? 150 : 178, w = 0.085;
    return `M ${Math.cos(a - w) * r0} ${Math.sin(a - w) * r0} L ${Math.cos(a) * r1} ${Math.sin(a) * r1} L ${Math.cos(a + w) * r0} ${Math.sin(a + w) * r0} Z`; };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{filter: grey > 0 ? `saturate(${1 - grey * 0.9}) brightness(${1 - grey * 0.3})` : undefined}}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor={C.l} /><stop offset="0.35" stopColor={C.m} /><stop offset="1" stopColor={C.d} /></linearGradient>
        <radialGradient id={`${id}g`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor={C.h} /><stop offset="0.45" stopColor={C.l} /><stop offset="1" stopColor={C.d} /></radialGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2EEE4" /><stop offset="1" stopColor="#C8C0B0" /></linearGradient>
      </defs>
      {/* sun rays behind (they dim with the statue) */}
      <g opacity={0.5 * (1 - grey) * rays}>{Array.from({length: 18}).map((_, i) => { const a = (i / 18) * Math.PI * 2 + t * 0.04; return <path key={i} d={`M 0 -840 L ${Math.cos(a - 0.07) * 1000} ${-840 + Math.sin(a - 0.07) * 1000} L ${Math.cos(a + 0.07) * 1000} ${-840 + Math.sin(a + 0.07) * 1000} Z`} fill="#FFD27A" opacity={0.22} />; })}</g>
      <circle cx={0} cy={-840} r={260} fill="#FFE2A0" opacity={0.25 * (1 - grey) * rays} style={{filter: 'blur(40px)'}} />
      {/* marble base: plinth, dado with the dedication, cornice */}
      <rect x={-260} y={-40} width={520} height={40} fill={`url(#${id}m)`} {...O} />
      <rect x={-225} y={-165} width={450} height={128} fill={`url(#${id}m)`} {...O} />
      <TexRect x={-225} y={-165} w={450} h={128} name="marble_white" s={0.6} blend="multiply" o={0.45} />
      <rect x={-200} y={-145} width={400} height={88} fill="none" stroke="#9A9284" strokeWidth={3} />
      <text x={0} y={-86} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={46} letterSpacing={7} fill="#5A5044">SOLI INVICTO</text>
      <path d="M -250 -165 L 250 -165 L 236 -192 L -236 -192 Z" fill="#ECE6DA" {...O} />
      {/* LEGS — weight on the viewer's-left leg (straight), the other relaxed, knee forward */}
      <path d="M -78 -629 Q -86 -485 -72 -357 Q -70 -277 -66 -205 L -26 -205 Q -22 -293 -20 -357 Q -14 -501 -6 -629 Z" fill={F} {...O} />
      <path d="M 8 -629 Q 26 -517 42 -437 Q 52 -373 50 -309 Q 56 -253 66 -200 L 104 -200 Q 96 -261 92 -317 Q 92 -405 74 -485 Q 64 -565 70 -629 Z" fill={F} {...O} />
      <path d="M -58 -405 Q -46 -392 -40 -408 M 52 -389 Q 64 -376 72 -392" stroke={C.d} strokeWidth={4} fill="none" />
      {/* laced boots */}
      <path d="M -74 -232 L -22 -232 L -18 -192 L -86 -192 Q -92 -206 -74 -214 Z" fill={C.d} {...O} />
      <path d="M 60 -228 L 104 -228 L 116 -194 L 52 -194 Z" fill={C.d} {...O} />
      {[-226, -214].map((yy) => <path key={yy} d={`M -70 ${yy} L -26 ${yy - 6} M 62 ${yy + 2} L 102 ${yy - 4}`} stroke={C.l} strokeWidth={3} />)}
      <g transform="translate(0 -159)">
      {/* short belted chiton */}
      <path d="M -116 -762 Q -104 -660 -92 -580 Q -116 -510 -112 -452 Q -40 -438 0 -450 Q 50 -436 112 -456 Q 118 -510 94 -580 Q 108 -660 116 -762 Z" fill={F} {...O} />
      {[-70, -36, 4, 40, 76].map((fx, i) => <path key={i} d={`M ${fx} -560 Q ${fx + (i % 2 ? 8 : -6)} -505 ${fx + 2} -452`} stroke={C.d} strokeWidth={5} fill="none" opacity={0.8} />)}
      <path d="M -60 -740 Q -30 -680 -36 -610 M 50 -740 Q 30 -690 34 -612" stroke={C.d} strokeWidth={4} fill="none" opacity={0.6} />
      <path d="M -96 -592 Q 0 -570 96 -592 L 94 -568 Q 0 -546 -94 -568 Z" fill={C.d} {...O} />
      {/* LEFT ARM (viewer's right) lowered, forearm forward, the GLOBE in the hand */}
      <path d="M 96 -752 Q 150 -720 160 -640 Q 166 -600 196 -580 L 214 -612 Q 194 -630 196 -660 Q 190 -738 120 -778 Z" fill={F} {...O} />
      <circle cx={238} cy={-628} r={62} fill={`url(#${id}g)`} {...O} />
      <path d="M 180 -640 Q 238 -604 296 -640 M 238 -690 Q 214 -628 238 -566" stroke={C.d} strokeWidth={4} fill="none" opacity={0.7} />
      <path d="M 200 -594 Q 222 -572 250 -578 Q 260 -592 246 -600 Q 226 -598 210 -612 Z" fill={C.m} {...O} />
      {/* one solid limb (2026-12-16, owner: the arm "isn't connected to itself"): shoulder → elbow → wrist as a single stroked
          path with round joins, rooted INSIDE the torso so the shoulder is a rounded deltoid that joins the body, and the wrist
          running straight into the hand — reads as one arm in the bronze and in a silhouette */}
      <path d="M -100 -742 L -118 -772 Q -170 -800 -194 -846 Q -200 -890 -188 -936" stroke={INK} strokeWidth={62} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -100 -742 L -118 -772 Q -170 -800 -194 -846 Q -200 -890 -188 -936" stroke={F} strokeWidth={50} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M -150 -810 Q -182 -834 -186 -870" stroke={C.d} strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
      {/* CHLAMYS: pinned at the right shoulder (viewer's left), across the chest, thrown over the left forearm, hanging in folds */}
      <path d="M -112 -770 Q -40 -730 40 -700 Q 120 -676 170 -650 Q 196 -620 186 -560 Q 180 -480 196 -420 L 150 -430 Q 150 -500 146 -560 Q 120 -610 40 -640 Q -40 -664 -104 -712 Z" fill={C.m} {...O} />
      {[[160, -560, 166, -440], [176, -570, 186, -430], [60, -690, 110, -640]].map(([x1, y1, x2, y2], i) => <path key={i} d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke={C.d} strokeWidth={5} opacity={0.75} />)}
      <circle cx={-104} cy={-752} r={16} fill={C.h} {...O} strokeWidth={4} />
      {/* RIGHT ARM (viewer's left) raised, palm toward us */}
      <path d="M -216 -936 Q -222 -990 -214 -1030 L -200 -1032 L -198 -996 L -194 -1046 L -178 -1046 L -178 -998 L -170 -1040 L -156 -1036 L -158 -992 L -148 -1024 L -136 -1018 L -140 -976 Q -138 -950 -156 -934 Z" fill={`url(#${id}g)`} {...O} strokeWidth={5} />
      {/* thumb on the INNER side (toward the head): a raised RIGHT hand with the palm to the viewer has its thumb on the viewer's
          right — it was drawn on the outer side (owner 2026-12-16: "the thumb is on the wrong side") */}
      <path d="M -142 -952 Q -118 -966 -112 -992 Q -124 -1000 -136 -984 Q -140 -968 -150 -962" fill={C.l} {...O} strokeWidth={5} />
      {/* neck + head */}
      <path d="M -28 -790 L -26 -750 L 28 -750 L 30 -790 Z" fill={C.m} {...O} />
      <ellipse cx={0} cy={-842} rx={60} ry={70} fill={`url(#${id}g)`} {...O} />
      {/* curls framing the face, under the crown band */}
      {Array.from({length: 11}).map((_, i) => { const a = Math.PI + (i / 10) * Math.PI; const cx = Math.cos(a) * 62, cy = -858 + Math.sin(a) * 58;
        return <circle key={i} cx={cx} cy={cy} r={18} fill={i % 2 ? C.m : C.l} stroke={INK} strokeWidth={4} />; })}
      <circle cx={-58} cy={-818} r={16} fill={C.m} stroke={INK} strokeWidth={4} /><circle cx={58} cy={-818} r={16} fill={C.d} stroke={INK} strokeWidth={4} />
      {/* idealised face: blank statue eyes under a brow ridge, straight nose, full closed lips */}
      <path d="M -36 -852 Q -22 -864 -8 -854 M 8 -854 Q 22 -864 36 -852" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d="M -32 -840 Q -21 -847 -10 -840 Q -21 -834 -32 -840 Z M 10 -840 Q 21 -847 32 -840 Q 21 -834 10 -840 Z" fill={C.h} stroke={INK} strokeWidth={3} />
      <path d="M 0 -846 L -6 -806 Q 0 -800 8 -806" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -16 -788 Q 0 -794 16 -788 Q 0 -780 -16 -788 Z" fill={C.d} stroke={INK} strokeWidth={3} />
      <path d="M -10 -776 Q 0 -770 10 -776" stroke={C.d} strokeWidth={3} fill="none" />
      {/* RADIATE CROWN: a band round the head, rays rising from it */}
      <g transform="translate(0 -862)">{Array.from({length: 9}).map((_, i) => <path key={i} d={ray(i, 9)} fill={i % 2 ? C.l : C.h} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />)}</g>
      <path d="M -62 -872 Q 0 -902 62 -872 L 60 -856 Q 0 -884 -60 -856 Z" fill={C.l} {...O} strokeWidth={4.5} />
      {/* hot rim light on the lit edges + patina in the creases */}
      <path d="M -200 -930 Q -208 -884 -200 -850 Q -176 -806 -124 -786 M -104 -748 Q -110 -650 -96 -580 M -70 -470 Q -78 -380 -64 -300" stroke={C.h} strokeWidth={5} fill="none" opacity={0.75} strokeLinecap="round" />
      <path d="M -44 -900 Q -60 -880 -58 -850" stroke={C.h} strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
      {!g && [[-40, -620], [70, -500], [-30, -330], [150, -470]].map(([px, py], i) => <ellipse key={i} cx={px} cy={py} rx={14} ry={6} fill={C.p} opacity={0.35} />)}
      </g>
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
/** an open illustrated codex on a desk: left page a painted picture, right page the calendar entries IN ENGLISH (owner
 *  2026-12-16: viewers must read along) with the original Latin small and italic under each entry. `lines` = [english,
 *  latin] rows (english may hold '\n'); `hi` = [rows to light, k 0..1]; `pic` = the painting on the left page */
export const Codex: React.FC<{x: number; y: number; s?: number; title: string; sub?: string; lines: [string, string][]; hi?: [number[], number]; pic?: 'sun' | 'star'; picLabel?: string}> =
  ({x, y, s = 1, title, sub, lines, hi, pic = 'sun', picLabel}) => {
  let yy = -150;
  return (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={330} rx={520} ry={40} fill="#000" opacity={0.4} />
    {/* page block thickness under the open leaves */}
    <path d="M -505 318 L -10 338 L 10 338 L 505 318 L 505 334 L 10 356 L -10 356 L -505 334 Z" fill="#CDB990" stroke={INK} strokeWidth={4} />
    <path d="M -500 -360 L -10 -340 L -10 330 L -500 310 Z" fill="#E8D8B2" stroke={INK} strokeWidth={6} />
    <path d="M 500 -360 L 10 -340 L 10 330 L 500 310 Z" fill="#EEE0BC" stroke={INK} strokeWidth={6} />
    <TexPath d="M -500 -360 L -10 -340 L -10 330 L -500 310 Z" name="parchment" s={0.7} blend="multiply" o={0.5} />
    <TexPath d="M 500 -360 L 10 -340 L 10 330 L 500 310 Z" name="parchment" s={0.7} blend="multiply" o={0.5} />
    <path d="M -10 -340 Q 0 -350 10 -340 L 10 330 Q 0 340 -10 330 Z" fill="#B8A07A" />
    <path d="M -60 -344 L -10 -340 L -10 330 L -60 328 Z" fill="#000" opacity={0.08} />
    <path d="M 60 -344 L 10 -340 L 10 330 L 60 328 Z" fill="#000" opacity={0.08} />
    {/* left page: a painted panel in a red-and-gold frame (the Chronograph was an illustrated book) */}
    <rect x={-440} y={-290} width={370} height={520} fill="#2E3A6A" stroke="#A8262A" strokeWidth={10} />
    <rect x={-428} y={-278} width={346} height={496} fill="none" stroke="#D8A84A" strokeWidth={3} />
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
    <text x={-255} y={180} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={38} fill="#F2E2B8">{picLabel ?? (pic === 'sun' ? 'DECEMBER' : 'BETHLEHEM')}</text>
    {/* right page: English title + entries, Latin original small beneath */}
    <text x={255} y={-270} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={36} fill="#7A2A1E">{title}</text>
    {sub && <text x={255} y={-232} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={26} fill="#7A6A54">{sub}</text>}
    {lines.map(([en, la], i) => {
      const k = hi && hi[0].includes(i) ? hi[1] : 0;
      const parts = en.split('\n'); const y0 = yy; const h = parts.length * 44 + 40; yy += h + 18;
      return (
        <g key={i}>
          {k > 0 && <rect x={44} y={y0 - 40} width={430 * k} height={h} rx={6} fill="#FFD93B" opacity={0.55} />}
          {parts.map((p, j) => <text key={j} x={60} y={y0 + j * 44} fontFamily={FONT} fontWeight={k > 0.3 ? 900 : 700} fontSize={36} fill={k > 0.3 ? '#3A0E08' : '#3A2E22'}>{p}</text>)}
          <text x={60} y={y0 + parts.length * 44 - 6} fontFamily={SERIF} fontStyle="italic" fontSize={26} fill="#8A7A64">{la}</text>
        </g>
      );
    })}
  </g>
  );
};

/** Tertullian's working sheet, seen close: his own words in English (Against the Jews 8, paraphrased), written line by line
 *  (`write` 0..1), the date entry lit (`hi`) and glossed "= 25 MARCH" (`gloss`) */
export const TertPage: React.FC<{write: number; hi: number; gloss: number}> = ({write, hi, gloss}) => {
  const L = [['CHRIST SUFFERED', 0], ['IN THE MONTH OF MARCH,', 0], ['AT THE PASSOVER,', 0], ['ON THE 8TH DAY BEFORE', 1], ['THE KALENDS OF APRIL.', 1]] as const;
  return (
    <g>
      <rect x={-400} y={-400} width={1880} height={2800} fill="#5A3A24" />
      <TexRect x={-400} y={-400} w={1880} h={2800} name="wood" s={1.1} blend="multiply" o={0.6} />
      <path d="M 120 380 L 980 350 L 1000 1560 L 90 1590 Z" fill="#000" opacity={0.35} style={{filter: 'blur(14px)'}} />
      <path d="M 100 360 L 960 330 L 985 1540 L 80 1570 Z" fill="#EEDDB4" stroke="#8A6E48" strokeWidth={6} />
      <TexPath d="M 100 360 L 960 330 L 985 1540 L 80 1570 Z" name="parchment" s={0.8} blend="multiply" o={0.55} />
      <text x={530} y={470} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={40} fill="#7A6A54">Against the Jews, ch. 8</text>
      {L.map(([txt, key], i) => {
        const k = cl(write * L.length - i);
        const yy = 590 + i * 100;
        const lit = key ? hi : 0;
        return (
          <g key={i}>
            {lit > 0 && <rect x={150} y={yy - 58} width={780 * lit} height={80} rx={8} fill="#FFD93B" opacity={0.6} />}
            <clipPath id={`tp${i}`}><rect x={140} y={yy - 80} width={800 * k} height={110} /></clipPath>
            <text x={170} y={yy} clipPath={`url(#tp${i})`} fontFamily={FONT} fontWeight={900} fontSize={50} fill="#2A1C10">{txt}</text>
          </g>
        );
      })}
      {gloss > 0.01 && <g transform={`translate(540 1150) rotate(-4) scale(${0.8 + 0.2 * gloss})`} opacity={gloss}>
        <text textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#C8262A" stroke={INK} strokeWidth={8} paintOrder="stroke">= 25 MARCH</text></g>}
    </g>
  );
};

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

/** Mount Nebo at sunset (Deuteronomy 34:1–4) — v4 2026-12-16, for "Many believed the righteous die on the day their life began"
 *  (Jewish tradition: Moses was born and died on 7 Adar — b. Kiddushin 38a, b. Sotah 13b). Looking WEST from the summit, as
 *  the place really is: the rounded limestone top of Nebo with scrub (no trees), the Moab slopes falling away, the Jordan
 *  valley floor with the river's dark thicket ribbon, the green oasis of Jericho with flat roofs, the Dead Sea to the left,
 *  and the Judean hills beyond with the sun going down behind them. Ridges are long and rounded — never pyramids. */
export const NeboView: React.FC<{t: number}> = ({t}) => {
  const ridge = (y: number, amp: number, seed: number) => {
    const p: string[] = [];
    for (let x = -400; x <= 1480; x += 40) { const k = x / 1080; p.push(`L ${x} ${(y - Math.sin(k * 3.1 + seed) * amp * 0.6 - Math.sin(k * 7.7 + seed * 2) * amp * 0.25 - Math.sin(k * 1.3 + seed * 3) * amp * 0.5).toFixed(1)}`); }
    return `M -400 2600 ${p.join(' ')} L 1480 2600 Z`;
  };
  return (
    <g>
      <defs>
        <linearGradient id="nbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A3E6A" /><stop offset="0.45" stopColor="#B4708A" /><stop offset="0.8" stopColor="#F2A868" /><stop offset="1" stopColor="#FFD69A" /></linearGradient>
        <linearGradient id="nbSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8B890" /><stop offset="1" stopColor="#B88A8A" /></linearGradient>
      </defs>
      <rect x={-400} y={-400} width={1880} height={1700} fill="url(#nbSky)" />
      {/* long thin cloud rows lit from below by the setting sun */}
      {[[200, 640, 520], [760, 720, 420], [-100, 820, 380], [980, 880, 300]].map(([x, y, w], i) => (
        <g key={i} transform={`translate(${x + Math.sin(t * 0.15 + i) * 8} ${y})`}>
          <path d={`M ${-w / 2} 0 Q ${-w / 4} -26 0 -18 Q ${w / 4} -34 ${w / 2} 0 Z`} fill="#8A5A78" opacity={0.75} />
          <path d={`M ${-w / 2} 0 Q 0 10 ${w / 2} 0`} stroke="#FFC890" strokeWidth={5} fill="none" opacity={0.8} />
        </g>
      ))}
      {/* the sun setting behind the Judean hills (kept to the right, away from any head) */}
      <circle cx={860} cy={1050} r={70} fill="#FFE6B0" />
      <g style={{mixBlendMode: 'screen'}}><circle cx={860} cy={1050} r={230} fill="#FFB870" opacity={0.35} style={{filter: 'blur(50px)'}} /></g>
      {/* Judean hills — far, hazy, long and rounded */}
      <path d={ridge(1075, 46, 1.3)} fill="#8E6A86" />
      <path d={ridge(1110, 30, 4.1)} fill="#9E7A88" opacity={0.9} />
      {/* the Jordan valley floor */}
      <rect x={-400} y={1110} width={1880} height={300} fill="#C89A80" />
      <rect x={-400} y={1110} width={1880} height={40} fill="#E0B090" opacity={0.6} />
      {/* the Dead Sea to the left (south-west), catching the sky */}
      <path d="M -400 1150 Q -100 1132 160 1142 Q 330 1150 360 1168 Q 300 1196 60 1204 Q -200 1210 -400 1206 Z" fill="url(#nbSea)" stroke="#7A5A60" strokeWidth={3} />
      <path d="M 40 1160 L 250 1158 M -80 1176 L 180 1174" stroke="#FFE2B8" strokeWidth={3} opacity={0.7} />
      {/* the Jordan's thicket ribbon winding down into the sea */}
      <path d="M 1100 1116 Q 980 1130 1000 1146 Q 1020 1162 880 1170 Q 720 1176 760 1188 Q 800 1200 560 1196 Q 420 1190 360 1172" stroke="#4E5A3A" strokeWidth={14} fill="none" strokeLinecap="round" />
      {/* Jericho: the green oasis with flat-roofed houses */}
      <ellipse cx={640} cy={1158} rx={110} ry={20} fill="#5E6E40" />
      {[[590, 1150], [612, 1146], [640, 1152], [668, 1147], [694, 1153]].map(([x, y], i) => <rect key={i} x={x - 8} y={y - 10} width={16} height={10} fill="#E2CFA8" stroke="#5A4A3A" strokeWidth={1.5} />)}
      {[560, 720, 760].map((x, i) => <g key={i}><path d={`M ${x} 1160 L ${x + 2} 1134`} stroke="#4A3A28" strokeWidth={3} /><ellipse cx={x + 2} cy={1132} rx={12} ry={5} fill="#4E6236" /></g>)}
      {/* the plains of Moab and the slopes of Nebo falling away (mid distance, warmer, more detail) */}
      <path d={ridge(1300, 40, 2.2)} fill="#9A6E56" />
      <path d={ridge(1300, 40, 2.2)} fill="none" stroke="#6A4A3A" strokeWidth={3} />
      <path d={ridge(1400, 55, 5.7)} fill="#86604A" />
      <TexPath d={ridge(1400, 55, 5.7)} name="dirt" s={0.7} blend="multiply" o={0.35} />
      {/* the summit: rounded limestone, ledges, boulders, low scrub */}
      <path d="M -400 1500 Q 100 1452 520 1478 Q 860 1500 1480 1640 L 1480 2600 L -400 2600 Z" fill="#B89A78" stroke={INK} strokeWidth={6} />
      <TexPath d="M -400 1500 Q 100 1452 520 1478 Q 860 1500 1480 1640 L 1480 2600 L -400 2600 Z" name="dirt" s={0.9} blend="multiply" o={0.45} />
      <TexPath d="M -400 1500 Q 100 1452 520 1478 Q 860 1500 1480 1640 L 1480 2600 L -400 2600 Z" name="cracks" s={1.1} blend="multiply" o={0.25} />
      <path d="M -400 1560 Q 200 1530 700 1560 M -400 1640 Q 300 1610 900 1660" stroke="#8A6E54" strokeWidth={4} fill="none" opacity={0.7} />
      {[[760, 1520, 70], [930, 1560, 50], [-60, 1500, 60], [120, 1490, 34]].map(([x, y, r], i) => (
        <g key={i}><ellipse cx={x} cy={y + r * 0.5} rx={r * 1.1} ry={r * 0.18} fill="#3A2A1E" opacity={0.35} />
          <path d={`M ${x - r} ${y + r * 0.45} Q ${x - r * 0.9} ${y - r * 0.5} ${x - r * 0.1} ${y - r * 0.6} Q ${x + r * 0.9} ${y - r * 0.4} ${x + r} ${y + r * 0.45} Z`} fill="#C8AE8C" stroke={INK} strokeWidth={5} />
          <path d={`M ${x - r * 0.5} ${y - r * 0.2} Q ${x} ${y - r * 0.45} ${x + r * 0.6} ${y - r * 0.15}`} stroke="#E8D4B4" strokeWidth={4} fill="none" /></g>
      ))}
      {[[560, 1500], [640, 1508], [40, 1486], [1040, 1600], [220, 1494]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${Math.sin(t * 1.3 + i) * 2})`}>
          {[-18, -6, 6, 18].map((a) => <path key={a} d={`M 0 0 Q ${a * 0.6} -16 ${a} -26`} stroke="#6A7044" strokeWidth={5} strokeLinecap="round" fill="none" />)}
        </g>
      ))}
    </g>
  );
};
