/* "Three wise men" — the painted 2D sets and props (manger-video method: SVG world inside <Cam>, rig people placed in it).
   OBJECT CARDS (object-truth):
   • GOLD — a small wooden casket with bronze corner straps (a gift box, ~30 cm), gold ingots/coins inside that catch light.
   • FRANKINCENSE — pale yellow resin "tears" heaped in a small turned-wood bowl; smoke only when one is set on a coal.
   • MYRRH — red-brown resin and scented oil kept in an ALABASTRON (tall narrow alabaster flask, flared lip, rounded foot,
     ~20 cm, cream with honey veins). The SAME jar is drawn in every shot so the viewer tracks it (gift → tomb).
   • THE CHRISTMAS-CARD STABLE — the popular picture (a wooden lean-to, thatch, a star), shown only as the myth.
   • TOMB — cut into a rock hillside (no built walls): a hewn facade, a LOW dark doorway, a round stone in a cut channel.
   • HOUSE (Matthew 2:11 "into the house") — a 1st-century Bethlehem house: stone + mud-plaster walls, a lamp niche, a raised
     living floor, a wooden door frame with real thickness, clay jars, a woven mat. */
import React from 'react';
import {TexPath, TexRect} from '../components/Tex';
import {uidOf} from '../props/Nature';
import {HerodianLamp, LampGlow} from '../props/Period1st';
import * as M from '../manger/MangerSets';

export const INK = '#1B1611';
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const sm = (u: number) => { const k = cl(u); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * cl(k);
const rnd = (i: number, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

/* ============================== HEADWEAR (drawn over the rig head) ============================== */
/** The Christmas-card crown (myth layer). (x, y) = top of the head, s = rig scale. `k` 0..1 = how present (fades + lifts away). */
export const Crown: React.FC<{x: number; y: number; s: number; k?: number; tilt?: number}> = ({x, y, s, k = 1, tilt = 0}) => {
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y - (1 - k) * 60 * s}) rotate(${tilt}) scale(${s})`} opacity={k}>
      <path d="M -62 14 L -70 -46 L -42 -14 L -22 -62 L 0 -20 L 22 -62 L 42 -14 L 70 -46 L 62 14 Q 0 26 -62 14 Z" fill="#E2B33C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -62 14 Q 0 26 62 14 L 60 -2 Q 0 10 -60 -2 Z" fill="#B8862A" />
      {[[-70, -46], [-22, -62], [22, -62], [70, -46]].map(([px, py], i) => <circle key={i} cx={px} cy={py} r={7} fill="#FFF0B0" stroke={INK} strokeWidth={3} />)}
      <circle cx={0} cy={4} r={9} fill="#B0202A" stroke={INK} strokeWidth={3} />
      <circle cx={-34} cy={6} r={6} fill="#1F5AA0" stroke={INK} strokeWidth={2.5} />
      <circle cx={34} cy={6} r={6} fill="#1F7A50" stroke={INK} strokeWidth={2.5} />
      <path d="M -50 -6 L -54 -30 M 50 -6 L 54 -30" stroke="#FFF3C4" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};
/** The Persian "Phrygian" cap of the earliest Christian pictures of the magi (3rd-c. catacomb of Priscilla; 6th-c. Ravenna):
 *  a soft felt cap whose top flops FORWARD, with flaps over the ears. (x, y) = top of the head, s = rig scale, dir = facing. */
export const PhrygianCap: React.FC<{x: number; y: number; s: number; col: string; dir?: 1 | -1; band?: string}> = ({x, y, s, col, dir = 1, band = '#E8C860'}) => (
  <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
    <path d="M -74 40 Q -84 -20 -50 -60 Q -10 -104 40 -92 Q 92 -80 96 -40 Q 98 -14 78 -10 Q 70 -40 40 -50 Q 70 -10 74 40 Q 0 58 -74 40 Z"
      fill={col} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -50 -40 Q -10 -78 34 -70" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.22} strokeLinecap="round" />
    <path d="M -74 40 Q 0 58 74 40 L 72 24 Q 0 42 -72 24 Z" fill={band} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/* ============================== THE THREE GIFTS ============================== */
/** gold casket: (x, y) = middle of its base, s = 1 → 120 px wide. `open` 0..1 lifts the lid, `glint` sparkles the gold. */
export const GoldCasket: React.FC<{x: number; y: number; s?: number; open?: number; glint?: number; t: number}> = ({x, y, s = 1, open = 0, glint = 0, t}) => {
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7A4E2C" /><stop offset="1" stopColor="#4E301A" /></linearGradient></defs>
      <ellipse cx={0} cy={4} rx={74} ry={9} fill="#000" opacity={0.35} />
      {open > 0.05 && (
        <g>
          {/* inner face of the open lid, standing on the back hinge line (y −66), with its two hinge straps */}
          <path d={`M -58 -66 L -54 ${-66 - 54 * open} Q 0 ${-74 - 60 * open} 54 ${-66 - 54 * open} L 58 -66 Z`} fill="#5A3A20" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M -44 -70 L -42 ${-62 - 46 * open} Q 0 ${-68 - 52 * open} 42 ${-62 - 46 * open} L 44 -70 Z`} fill="#4A2E18" opacity={0.8} />
          {[-40, 40].map((hx) => <rect key={hx} x={hx - 5} y={-72} width={10} height={10} rx={2} fill="#C08A3A" stroke={INK} strokeWidth={2.5} />)}
        </g>
      )}
      <rect x={-60} y={-62} width={120} height={62} rx={6} fill={`url(#${id}w)`} stroke={INK} strokeWidth={5} />
      {open > 0.05 && (
        <g>
          <path d="M -54 -62 L 54 -62 L 50 -56 L -50 -56 Z" fill="#2A180C" />
          {[-36, -14, 8, 30].map((gx, i) => <rect key={i} x={gx} y={-74 + (i % 2) * 5} width={20} height={14} rx={3} fill="#F2C440" stroke="#8A6414" strokeWidth={2.5} />)}
          <g style={{mixBlendMode: 'screen'}}><ellipse cx={0} cy={-70} rx={70} ry={30} fill="#FFD86A" opacity={0.45 * open} style={{filter: 'blur(14px)'}} /></g>
        </g>
      )}
      {/* bronze straps + clasp */}
      {[-60, 52].map((sx, i) => <rect key={i} x={sx} y={-62} width={8} height={62} fill="#C08A3A" stroke={INK} strokeWidth={2.5} />)}
      <rect x={-8} y={-44} width={16} height={18} rx={3} fill="#D8A84A" stroke={INK} strokeWidth={3} />
      {/* the closed domed lid (gone once it has swung open behind) */}
      {open < 0.5 && <path d="M -64 -62 Q -60 -90 0 -96 Q 60 -90 64 -62 Z" fill="#8A5A32" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={1 - open * 2} />}
      {glint > 0 && [[-30, -78], [18, -84], [40, -66]].map(([gx, gy], i) => {
        const k = Math.max(0, Math.sin((t * 3 + i * 1.3) % (Math.PI))) * glint;
        return <path key={i} d={`M ${gx} ${gy - 16 * k} L ${gx + 3} ${gy - 3} L ${gx + 16 * k} ${gy} L ${gx + 3} ${gy + 3} L ${gx} ${gy + 16 * k} L ${gx - 3} ${gy + 3} L ${gx - 16 * k} ${gy} L ${gx - 3} ${gy - 3} Z`} fill="#FFF8D8" opacity={k} />;
      })}
    </g>
  );
};
/** frankincense: a turned-wood bowl heaped with pale resin tears; `smoke` 0..1 = a thin curl rising (a tear on a coal) */
export const IncenseBowl: React.FC<{x: number; y: number; s?: number; smoke?: number; t: number}> = ({x, y, s = 1, smoke = 0, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={66} ry={8} fill="#000" opacity={0.35} />
    <path d="M -58 -40 Q -54 -4 -20 0 L 20 0 Q 54 -4 58 -40 Z" fill="#6E4A2C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -50 -30 Q -40 -10 -10 -8" stroke="#9A6E46" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
    {/* frankincense = dried resin "tears": irregular, milky pale-yellow lumps (never round coins), a few glassy highlights */}
    <ellipse cx={0} cy={-40} rx={56} ry={9} fill="#2A1A10" />
    {Array.from({length: 22}).map((_, i) => {
      const a = rnd(i, 3), b = rnd(i, 7), r = 6 + rnd(i, 11) * 6;
      const cx = -44 + a * 88, cy = -42 - b * 16 + Math.abs(a - 0.5) * 20;
      const pts = Array.from({length: 7}).map((__, k) => {
        const ang = (k / 7) * Math.PI * 2, rr = r * (0.7 + rnd(i * 7 + k, 13) * 0.55) * (k % 2 ? 1 : 0.86);
        return `${(cx + Math.cos(ang) * rr * 1.2).toFixed(1)} ${(cy + Math.sin(ang) * rr * 0.85).toFixed(1)}`;
      });
      const col = ['#F4EED8', '#EADFB4', '#F0E4C0', '#DCCB94'][i % 4];
      return <g key={i}><path d={`M ${pts.join(' L ')} Z`} fill={col} stroke="#9A8A5A" strokeWidth={1.6} strokeLinejoin="round" />
        <ellipse cx={cx - r * 0.3} cy={cy - r * 0.3} rx={r * 0.32} ry={r * 0.18} fill="#FFFFFF" opacity={0.75} /></g>;
    })}
    {smoke > 0.01 && <g opacity={smoke}><path d="M -4 -52 L 6 -56 L 12 -50 L 4 -46 Z" fill="#FF8A3A" /><ellipse cx={4} cy={-51} rx={10} ry={6} fill="#FFB050" opacity={0.5} style={{filter: 'blur(3px)'}} /></g>}
    <ellipse cx={0} cy={-40} rx={58} ry={9} fill="none" stroke={INK} strokeWidth={4} />
    {smoke > 0.01 && (
      <g opacity={smoke} style={{filter: 'blur(3px)'}}>
        {[0, 1, 2].map((k) => {
          const ph = t * 1.4 + k * 2.1;
          const d = `M 4 -58 C ${10 + Math.sin(ph) * 20} -110 ${-16 + Math.sin(ph + 1) * 26} -170 ${6 + Math.sin(ph + 2) * 30} -240 C ${20 + Math.sin(ph + 2.6) * 30} -290 ${-10 + Math.sin(ph + 3) * 30} -340 ${4 + Math.sin(ph + 3.6) * 34} -400`;
          return <path key={k} d={d} stroke="#F4EEE4" strokeWidth={9 - k * 2} fill="none" opacity={0.55 - k * 0.12} strokeLinecap="round" />;
        })}
      </g>
    )}
  </g>
);
/** myrrh: the alabastron. (x, y) = its foot, s = 1 → 170 px tall. `glow` = a soft cold/gold rim. */
export const MyrrhJar: React.FC<{x: number; y: number; s?: number; glow?: number; glowCol?: string; tilt?: number}> = ({x, y, s = 1, glow = 0, glowCol = '#FFE6A8', tilt = 0}) => {
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#B8A07C" /><stop offset="0.38" stopColor="#F2E6CC" /><stop offset="1" stopColor="#9A8462" /></linearGradient>
      </defs>
      <ellipse cx={0} cy={3} rx={44} ry={7} fill="#000" opacity={0.38} />
      {glow > 0 && <g style={{mixBlendMode: 'screen'}}><ellipse cx={0} cy={-84} rx={70} ry={110} fill={glowCol} opacity={0.35 * glow} style={{filter: 'blur(22px)'}} /></g>}
      <path d="M -14 -150 L -12 -132 Q -42 -120 -44 -76 Q -46 -24 -20 -6 L -16 0 L 16 0 L 20 -6 Q 46 -24 44 -76 Q 42 -120 12 -132 L 14 -150 Z" fill={`url(#${id}a)`} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* honey veins in the alabaster */}
      <path d="M -30 -104 Q -10 -96 -20 -70 Q -30 -44 -6 -30 M 14 -116 Q 30 -90 22 -64 Q 14 -40 28 -20" stroke="#C8A870" strokeWidth={3} fill="none" opacity={0.6} />
      {/* flared lip + a cloth stopper tied with cord */}
      <path d="M -26 -150 Q 0 -160 26 -150 L 22 -144 Q 0 -150 -22 -144 Z" fill="#E8DABE" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -16 -150 Q 0 -176 16 -150 Z" fill="#8A3A2A" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -15 -146 Q 0 -140 15 -146" stroke="#C8A060" strokeWidth={3} fill="none" />
      <path d="M -26 -100 Q -30 -70 -22 -40" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.35} strokeLinecap="round" />
    </g>
  );
};
/** red-brown myrrh resin pieces (for the still life) */
export const MyrrhTears: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({length: 7}).map((_, i) => (
      <path key={i} d={`M ${-40 + i * 13} ${-4 - rnd(i, 9) * 6} q 6 -12 12 0 q -2 8 -12 0 Z`} fill={i % 2 ? '#7A2E16' : '#9A4020'} stroke="#3A140A" strokeWidth={2} />
    ))}
  </g>
);

/* ============================== THE CHRISTMAS-CARD STABLE (the myth) ============================== */
const CARD_STARS = M.makeStars('wmcard', 260, -300, -500, 1700, 1500);
/** the night behind the card stable (sky, stars, the star with its ray, hills, a few far houses) */
export const CardSky: React.FC<{t: number; starX?: number; starY?: number; ray?: {x: number; y: number}}> = ({t, starX = 760, starY = 220, ray}) => (
  <g>
    <M.NightSky y0={-600} y1={2400} warm={0.3} />
    <M.Stars stars={CARD_STARS} t={t} glintMin={4.5} />
    <M.NightHills y={1060} t={t} />
    <M.BethlehemStar x={starX} y={starY} s={0.95} t={t} ray={ray} />
  </g>
);
/** wooden lean-to: posts, cross beam, thatched roof, plank back wall, straw floor. `k` 0..1 = how present (1 = solid). */
export const CardStable: React.FC<{t: number; k?: number; children?: React.ReactNode}> = ({t, k = 1, children}) => {
  const id = uidOf();
  return (
    <g>
      <g opacity={k}>
        {/* back plank wall in lamplit shadow */}
        <path d="M 40 640 L 1040 640 L 1040 1560 L 40 1560 Z" fill="#3A2416" />
        <TexRect x={40} y={640} w={1000} h={920} name="wood" s={0.9} blend="multiply" o={0.85} />
        {Array.from({length: 9}).map((_, i) => <line key={i} x1={40 + i * 125} y1={640} x2={40 + i * 125} y2={1560} stroke="#1E120A" strokeWidth={5} opacity={0.8} />)}
        <defs><radialGradient id={`${id}g`} cx="0.5" cy="0.72" r="0.6"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient></defs>
        <rect x={40} y={640} width={1000} height={920} fill={`url(#${id}g)`} style={{mixBlendMode: 'screen'}} />
      </g>
      {children}
      <g opacity={k}>
        {/* posts and beam (in front of the back wall, behind nobody's face: they sit at the frame edges) */}
        {[[-10, 70], [1010, 70]].map(([px, w], i) => (
          <g key={i}>
            <rect x={px} y={600} width={w} height={1500} fill="#5A3A22" stroke={INK} strokeWidth={6} />
            <TexRect x={px} y={600} w={w} h={1500} name="wood" s={0.6} blend="multiply" o={0.7} />
            <rect x={px + (i ? 6 : w - 18)} y={600} width={12} height={1500} fill="#C88A4A" opacity={0.35} />
          </g>
        ))}
        <path d="M -60 640 L 1140 640 L 1140 700 L -60 700 Z" fill="#5A3A22" stroke={INK} strokeWidth={6} />
        <TexRect x={-60} y={640} w={1200} h={60} name="wood" s={0.6} blend="multiply" o={0.7} />
        {/* thatched roof: a sloping straw mass with hanging stalks */}
        <path d="M -120 650 L 540 420 L 1200 650 L 1200 700 Q 540 660 -120 700 Z" fill="#B08A48" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {Array.from({length: 70}).map((_, i) => {
          const x0 = -110 + i * 19, y0 = x0 < 540 ? 650 - ((x0 + 120) / 660) * 230 : 420 + ((x0 - 540) / 660) * 230;
          return <line key={i} x1={x0} y1={y0 + 8} x2={x0 + (rnd(i) - 0.5) * 16} y2={690 + rnd(i, 2) * 34} stroke={i % 3 ? '#8A6A32' : '#D8B468'} strokeWidth={3} opacity={0.8} />;
        })}
        <path d="M -120 650 L 540 420 L 1200 650" stroke="#E8CC88" strokeWidth={6} fill="none" opacity={0.6} />
        {/* straw floor */}
        <path d="M -100 1560 Q 540 1520 1180 1560 L 1180 2600 L -100 2600 Z" fill="#8A6A3A" />
        <TexPath d="M -100 1560 Q 540 1520 1180 1560 L 1180 2600 L -100 2600 Z" name="dirt" s={0.6} blend="multiply" o={0.55} />
        <M.Hay x={540} y={1620} w={1300} t={t} n={110} />
      </g>
    </g>
  );
};

/* ============================== NIGHT DESERT (the magi travel west under the star) ============================== */
const DES_STARS = M.makeStars('wmdes', 380, -300, -400, 1700, 1500);
export const DesertNight: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#060A22" /><stop offset="0.55" stopColor="#1A2350" /><stop offset="1" stopColor="#3A3458" /></linearGradient>
        <linearGradient id={`${id}d1`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A4E66" /><stop offset="1" stopColor="#3A3048" /></linearGradient>
        <linearGradient id={`${id}d2`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A6E62" /><stop offset="1" stopColor="#4E3A38" /></linearGradient>
      </defs>
      <rect x={-400} y={-600} width={1880} height={3000} fill={`url(#${id}s)`} />
      <M.MilkyWay t={t} cx={420} cy={420} ang={-62} len={3000} o={0.8} />
      <M.Stars stars={DES_STARS} t={t} glintMin={4.0} />
      {/* far mesas in haze, then the dune the caravan walks along */}
      <path d="M -400 1240 L -200 1180 L -60 1180 L 20 1120 L 210 1120 L 260 1170 L 520 1180 L 640 1130 L 820 1130 L 880 1180 L 1480 1200 L 1480 1400 L -400 1400 Z" fill="#2E2A48" opacity={0.95} />
      <path d="M -400 1330 Q 120 1250 520 1300 Q 900 1350 1480 1280 L 1480 1600 L -400 1600 Z" fill={`url(#${id}d1)`} />
      <path d="M -400 1460 Q 300 1380 700 1420 Q 1100 1460 1480 1400 L 1480 2400 L -400 2400 Z" fill={`url(#${id}d2)`} />
      <TexPath d="M -400 1460 Q 300 1380 700 1420 Q 1100 1460 1480 1400 L 1480 2400 L -400 2400 Z" name="dirt" s={0.7} blend="multiply" o={0.35} />
      {/* wind ripples on the near dune, catching starlight */}
      {Array.from({length: 14}).map((_, i) => (
        <path key={i} d={`M ${-300 + i * 120} ${1560 + (i % 4) * 70} q 60 -14 120 0`} stroke="#B89A88" strokeWidth={3} fill="none" opacity={0.35} />
      ))}
    </g>
  );
};

/* ============================== THE ROCK TOMB AT DUSK ============================== */
/** cut into a rock hillside: a hewn facade, a LOW dark doorway (~1 m), a round rolling stone in its channel (open = rolled aside).
 *  (x, y) = the doorway's sill centre, s = px per metre / 400 (a rig scale). */
export const RockTomb: React.FC<{x: number; y: number; s: number; roll?: number; t: number; dusk?: number; inner?: number}> = ({x, y, s, roll = 1, t, dusk = 1, inner = 0}) => {
  const id = uidOf();
  const m = 400 * s;                                  // px per metre
  const dw = 0.75 * m, dh = 1.05 * m;                  // the low doorway
  const R = 0.72 * m;                                  // the rolling stone (≈1.45 m across)
  const sx = x - dw / 2 - R * 0.95 - roll * 1.15 * m;  // stone centre: over the door (roll 0) → rolled aside (roll 1)
  return (
    <g>
      <defs>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={dusk ? '#B08870' : '#C8B08A'} /><stop offset="1" stopColor={dusk ? '#6A4E44' : '#8E7A5A'} /></linearGradient>
        <radialGradient id={`${id}d`} cx="0.5" cy="0.6" r="0.6"><stop offset="0" stopColor={inner ? '#5A3A22' : '#120C08'} /><stop offset="1" stopColor="#060404" /></radialGradient>
      </defs>
      {/* the hillside rock mass, with ledges, boulders on top and scrub */}
      <path d={`M ${x - 4.2 * m} ${y + 0.2 * m} L ${x - 4.2 * m} ${y - 2.4 * m} Q ${x - 3.2 * m} ${y - 3.1 * m} ${x - 2.0 * m} ${y - 2.9 * m} Q ${x - 0.6 * m} ${y - 3.5 * m} ${x + 0.9 * m} ${y - 3.0 * m}
        Q ${x + 2.4 * m} ${y - 3.4 * m} ${x + 3.6 * m} ${y - 2.6 * m} L ${x + 4.4 * m} ${y - 2.2 * m} L ${x + 4.4 * m} ${y + 0.2 * m} Z`} fill={`url(#${id}r)`} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <TexPath d={`M ${x - 4.2 * m} ${y + 0.2 * m} L ${x - 4.2 * m} ${y - 2.4 * m} Q ${x - 3.2 * m} ${y - 3.1 * m} ${x - 2.0 * m} ${y - 2.9 * m} Q ${x - 0.6 * m} ${y - 3.5 * m} ${x + 0.9 * m} ${y - 3.0 * m} Q ${x + 2.4 * m} ${y - 3.4 * m} ${x + 3.6 * m} ${y - 2.6 * m} L ${x + 4.4 * m} ${y - 2.2 * m} L ${x + 4.4 * m} ${y + 0.2 * m} Z`}
        name="grime" s={1.3} blend="multiply" o={0.6} />
      <TexPath d={`M ${x - 4.2 * m} ${y + 0.2 * m} L ${x - 4.2 * m} ${y - 2.4 * m} Q ${x - 0.6 * m} ${y - 3.5 * m} ${x + 4.4 * m} ${y - 2.2 * m} L ${x + 4.4 * m} ${y + 0.2 * m} Z`} name="cracks" s={1.1} blend="multiply" o={0.35} />
      {[[-2.6, -2.2, 0.5], [1.6, -2.4, 0.42], [3.2, -1.6, 0.36], [-3.5, -1.3, 0.32]].map(([bx, by, r], i) => (
        <path key={i} d={`M ${x + (bx - r) * m} ${y + by * m} Q ${x + (bx - r * 0.8) * m} ${y + (by - r * 0.9) * m} ${x + bx * m} ${y + (by - r) * m} Q ${x + (bx + r) * m} ${y + (by - r * 0.7) * m} ${x + (bx + r) * m} ${y + by * m} Z`}
          fill="#7A5E50" stroke={INK} strokeWidth={4} opacity={0.9} />
      ))}
      {/* hewn facade: a flat dressed panel around the door, a little lighter, chisel lines */}
      <rect x={x - 1.15 * m} y={y - 1.85 * m} width={2.3 * m} height={1.85 * m} fill="#C8A888" opacity={0.55} stroke={INK} strokeWidth={4} />
      {Array.from({length: 10}).map((_, i) => <line key={i} x1={x - 1.1 * m + i * 0.23 * m} y1={y - 1.8 * m} x2={x - 1.05 * m + i * 0.23 * m} y2={y - 0.05 * m} stroke="#8E6E5A" strokeWidth={2} opacity={0.35} />)}
      {/* the low doorway, cut deep (inner jamb visible = thickness) */}
      <rect x={x - dw / 2} y={y - dh} width={dw} height={dh} fill={`url(#${id}d)`} stroke={INK} strokeWidth={6} />
      <path d={`M ${x + dw / 2} ${y - dh} L ${x + dw / 2 - 0.1 * m} ${y - dh + 0.08 * m} L ${x + dw / 2 - 0.1 * m} ${y} L ${x + dw / 2} ${y} Z`} fill="#5A3E32" />
      {inner > 0 && <g style={{mixBlendMode: 'screen'}}><ellipse cx={x} cy={y - dh * 0.4} rx={dw * 0.6} ry={dh * 0.5} fill="#FFB060" opacity={0.25 * inner} style={{filter: `blur(${0.2 * m}px)`}} /></g>}
      {/* the channel the stone rolls in, then the stone (a thick disc seen edge-on at 3/4: face + rim) */}
      <path d={`M ${x - 3.0 * m} ${y + 0.02 * m} L ${x + 0.9 * m} ${y + 0.02 * m} L ${x + 0.9 * m} ${y - 0.08 * m} L ${x - 3.0 * m} ${y - 0.08 * m} Z`} fill="#4A3428" />
      <ellipse cx={sx + 0.12 * m} cy={y - R} rx={R * 0.98} ry={R} fill="#6A5244" stroke={INK} strokeWidth={6} />
      <ellipse cx={sx} cy={y - R} rx={R * 0.98} ry={R} fill="#A88A72" stroke={INK} strokeWidth={6} />
      <TexPath d={`M ${sx - R} ${y - R} a ${R} ${R} 0 1 0 ${2 * R} 0 a ${R} ${R} 0 1 0 ${-2 * R} 0 Z`} name="grime" s={0.7} blend="multiply" o={0.55} />
      <ellipse cx={sx} cy={y - R} rx={R * 0.16} ry={R * 0.16} fill="none" stroke="#7A604E" strokeWidth={4} opacity={0.6} />
      {/* ground */}
      <path d={`M ${x - 4.4 * m} ${y} L ${x + 4.6 * m} ${y} L ${x + 4.6 * m} ${y + 2.2 * m} L ${x - 4.4 * m} ${y + 2.2 * m} Z`} fill="#6A5240" />
      <TexPath d={`M ${x - 4.4 * m} ${y} L ${x + 4.6 * m} ${y} L ${x + 4.6 * m} ${y + 2.2 * m} L ${x - 4.4 * m} ${y + 2.2 * m} Z`} name="dirt" s={0.7} blend="multiply" o={0.6} />
      {[-3.4, -2.2, 2.6, 3.7].map((gx, i) => <M.Shrub key={i} x={x + gx * m} y={y + 0.05 * m} s={s * 1.3} t={t} seed={i} />)}
    </g>
  );
};

/* ============================== THE BETHLEHEM HOUSE (Matthew 2:11) ============================== */
/** interior, looking across the room to the doorway on the LEFT (evening light outside). `door` = the doorway's centre x. */
export const HouseInside: React.FC<{t: number; doorLight?: number}> = ({t, doorLight = 1}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}o`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F2B878" /><stop offset="1" stopColor="#C8865A" /></linearGradient>
        <radialGradient id={`${id}l`} cx="0.72" cy="0.55" r="0.55"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.45} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient>
      </defs>
      {/* stone + mud-plaster back wall */}
      <rect x={-300} y={-200} width={1680} height={1800} fill="#8E7056" />
      <TexRect x={-300} y={-200} w={1680} h={1800} name="plaster" s={1.0} blend="multiply" o={0.8} />
      <TexRect x={-300} y={1000} w={1680} h={560} name="stone_ashlar" s={1.1} blend="multiply" o={0.35} />
      {/* roof beams with reed matting between (flat roof seen from below) */}
      <rect x={-300} y={-200} width={1680} height={330} fill="#3E2A1C" />
      {Array.from({length: 6}).map((_, i) => <rect key={i} x={-300} y={-160 + i * 52} width={1680} height={22} fill="#5A3E28" stroke={INK} strokeWidth={3} />)}
      {/* the doorway (left): thick wall, a wooden frame, the lit street beyond */}
      <rect x={60} y={560} width={330} height={1000} fill={`url(#${id}o)`} opacity={doorLight} />
      <path d="M 60 1560 L 60 1180 Q 120 1150 200 1170 L 390 1180 L 390 1560 Z" fill="#D89A66" opacity={0.6 * doorLight} />
      <rect x={30} y={530} width={30} height={1040} fill="#4E3422" stroke={INK} strokeWidth={5} />
      <rect x={390} y={530} width={44} height={1040} fill="#5A3E28" stroke={INK} strokeWidth={5} />
      <rect x={390} y={530} width={14} height={1040} fill="#3A2618" />
      <rect x={10} y={500} width={444} height={40} fill="#5A3E28" stroke={INK} strokeWidth={5} />
      {/* a lamp in a wall niche (right), its warm pool on the wall */}
      <rect x={-300} y={-200} width={1680} height={1800} fill={`url(#${id}l)`} style={{mixBlendMode: 'screen'}} />
      <path d="M 830 780 L 830 700 Q 880 650 930 700 L 930 780 Z" fill="#2E1E14" stroke={INK} strokeWidth={4} />
      <HerodianLamp x={872} y={780} s={3.6} t={t} />
      <LampGlow x={900} y={760} r={260} t={t} o={0.35} />
      {/* clay jars against the wall, a shelf with a basket */}
      {[[1000, 1530, 1.0], [1080, 1545, 0.8]].map(([jx, jy, js], i) => (
        <g key={i} transform={`translate(${jx} ${jy}) scale(${js})`}>
          <ellipse cx={0} cy={4} rx={60} ry={10} fill="#000" opacity={0.35} />
          <path d="M -26 -200 L -24 -180 Q -70 -150 -66 -80 Q -60 -10 -22 0 L 22 0 Q 60 -10 66 -80 Q 70 -150 24 -180 L 26 -200 Z" fill="#A8643C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -40 -140 Q -50 -90 -36 -40" stroke="#D08A5C" strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />
        </g>
      ))}
      {/* raised floor of beaten earth with a woven mat */}
      <path d="M -300 1560 L 1380 1560 L 1380 2700 L -300 2700 Z" fill="#7A5A3E" />
      <TexPath d="M -300 1560 L 1380 1560 L 1380 2700 L -300 2700 Z" name="dirt" s={0.6} blend="multiply" o={0.6} />
      <path d="M 520 1600 L 1080 1600 L 1160 1760 L 440 1760 Z" fill="#B8955E" stroke={INK} strokeWidth={4} />
      {Array.from({length: 9}).map((_, i) => <line key={i} x1={520 + i * 70} y1={1600} x2={440 + i * 90} y2={1760} stroke="#8A6A3E" strokeWidth={3} opacity={0.7} />)}
      <line x1={480} y1={1680} x2={1120} y2={1680} stroke="#8E3A26" strokeWidth={6} opacity={0.7} />
    </g>
  );
};

/* ============================== IRENAEUS' ROOM (Lyon, c. 180) ============================== */
export const StudyRoom: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <g>
      <defs><radialGradient id={`${id}l`} cx="0.3" cy="0.5" r="0.6"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.5} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient></defs>
      <rect x={-300} y={-200} width={1680} height={2400} fill="#5E4A3A" />
      <TexRect x={-300} y={-200} w={1680} h={2400} name="stone_ashlar" s={1.0} blend="multiply" o={0.7} />
      {/* a small round-arched window (Roman Gaul), night blue */}
      <path d="M 760 560 L 760 380 Q 840 290 920 380 L 920 560 Z" fill="#1E2A50" stroke={INK} strokeWidth={6} />
      <path d="M 760 560 L 760 380 Q 840 290 920 380 L 920 560" stroke="#8A6A50" strokeWidth={14} fill="none" />
      {/* a shelf of scrolls in cubbies */}
      <rect x={60} y={360} width={360} height={300} fill="#3A2618" stroke={INK} strokeWidth={5} />
      {Array.from({length: 3}).map((_, r) => Array.from({length: 4}).map((__, c) => (
        <g key={`${r}${c}`}>
          <rect x={72 + c * 86} y={372 + r * 96} width={78} height={86} fill="#24160E" />
          {[0, 1, 2].map((k) => <circle key={k} cx={92 + c * 86 + k * 20} cy={438 + r * 96 - (k % 2) * 16} r={13} fill="#D8C08A" stroke={INK} strokeWidth={3} />)}
        </g>
      )))}
      <rect x={-300} y={-200} width={1680} height={2400} fill={`url(#${id}l)`} style={{mixBlendMode: 'screen'}} />
    </g>
  );
};
/** the writing desk top (deep, seen from a little above), drawn between the writer's body and his arms (the desk method) */
export const DeskTop: React.FC<{y: number}> = ({y}) => (
  <g>
    <path d={`M 120 ${y} L 960 ${y} L 1060 ${y + 300} L 20 ${y + 300} Z`} fill="#6E4C30" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <TexPath d={`M 120 ${y} L 960 ${y} L 1060 ${y + 300} L 20 ${y + 300} Z`} name="wood" s={0.8} blend="multiply" o={0.7} />
    {/* the desk's front: a solid panel down to the floor (nobody's robe shows under a floating top) */}
    <path d={`M 20 ${y + 300} L 1060 ${y + 300} L 1060 ${y + 1100} L 20 ${y + 1100} Z`} fill="#4A3020" stroke={INK} strokeWidth={6} />
    <TexPath d={`M 20 ${y + 300} L 1060 ${y + 300} L 1060 ${y + 1100} L 20 ${y + 1100} Z`} name="wood" s={0.8} blend="multiply" o={0.6} />
    <path d={`M 60 ${y + 380} L 1020 ${y + 380} L 1020 ${y + 1100} M 60 ${y + 380} L 60 ${y + 1100}`} stroke="#2E1E12" strokeWidth={6} fill="none" opacity={0.6} />
    <path d={`M 120 ${y} L 960 ${y}`} stroke="#A8764A" strokeWidth={5} opacity={0.6} />
  </g>
);

/** a wooden feeding trough on X-legs (the Christmas card's manger). (x, y) = floor under its middle, s = 1 → 340 px wide */
export const WoodManger: React.FC<{x: number; y: number; s?: number; t: number; straw?: number}> = ({x, y, s = 1, t, straw = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={190} ry={18} fill="#000" opacity={0.35} />
    {[-130, 130].map((lx, i) => (
      <g key={i}>
        <path d={`M ${lx - 40} 0 L ${lx + 30} -170`} stroke="#4A2E1A" strokeWidth={22} strokeLinecap="round" />
        <path d={`M ${lx + 40} 0 L ${lx - 30} -170`} stroke="#5E3C22" strokeWidth={22} strokeLinecap="round" />
        <path d={`M ${lx - 40} 0 L ${lx + 30} -170 M ${lx + 40} 0 L ${lx - 30} -170`} stroke={INK} strokeWidth={4} fill="none" opacity={0.6} />
      </g>
    ))}
    {/* the V-shaped trough of planks */}
    <path d="M -175 -230 L 175 -230 L 120 -130 L -120 -130 Z" fill="#7A5232" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <TexPath d="M -175 -230 L 175 -230 L 120 -130 L -120 -130 Z" name="wood" s={0.5} blend="multiply" o={0.7} />
    <path d="M -160 -200 L 160 -200 M -142 -166 L 142 -166" stroke="#4A2E1A" strokeWidth={4} opacity={0.8} />
    <path d="M -175 -230 L 175 -230" stroke="#B8844E" strokeWidth={6} opacity={0.7} />
    {straw > 0 && Array.from({length: 40}).map((_, i) => {
      const a = (i / 39) * 2 - 1;
      return <line key={i} x1={a * 168} y1={-228} x2={a * 168 + (rnd(i, 4) - 0.5) * 50} y2={-252 - rnd(i, 5) * 30 + (Math.abs(a) > 0.9 ? 40 : 0)}
        stroke={i % 3 ? '#C8A050' : '#E8C878'} strokeWidth={4} strokeLinecap="round" opacity={straw} />;
    })}
  </g>
);
