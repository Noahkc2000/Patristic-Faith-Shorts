/* David and Goliath — sets and props (scene-detail + object-truth cards in docs/goliath/casting.md).
   THE VALLEY OF ELAH (1 Sam 17:1–3, 40): the Philistines on the hill to the south (Socoh–Azekah), Israel on the hill to the
   north, the valley between; a dry stream bed (wadi) of smooth pale stones with a thin trickle in it; low rounded limestone
   hills of the Shephelah (NOT mountains), terraces, scrub, and terebinths — "Elah" means terebinth: a broad, round, dense
   dark-green crown on a short, thick, gnarled trunk. Late-morning sun from the left, clean blue sky with a few cumulus. */
import React from 'react';
import {INK, clamp, lerp, smooth} from '../joseph/JosephScenes';
import {chainAt, tipAngle, chainPath} from '../engine/VerletChain';

export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const BG = 3.2; // background line weight

/* ------------------------------------------------------------------ sky ------------------------------------------------------------------ */
export const Sky: React.FC<{t: number; y1?: number; dusk?: number}> = ({t, y1 = 1300, dusk = 0}) => (
  <g>
    <defs>
      <linearGradient id="gsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={dusk > 0.5 ? '#3A4E7A' : '#4F8FCB'} />
        <stop offset="0.6" stopColor={dusk > 0.5 ? '#C98A6A' : '#9CC4E4'} />
        <stop offset="1" stopColor={dusk > 0.5 ? '#E8B888' : '#E4E6DA'} />
      </linearGradient>
    </defs>
    <rect x={-400} y={-600} width={1880} height={y1 + 600} fill="url(#gsky)" />
    {[[180, 260, 1.0], [620, 180, 1.3], [960, 330, 0.8], [-120, 420, 0.9], [420, 470, 0.7]].map(([x, y, s], i) => {
      const dx = ((x + t * (6 + i * 2)) % 1600) - 200;
      return (
        <g key={i} transform={`translate(${dx} ${y}) scale(${s})`} opacity={0.92}>
          <ellipse cx={0} cy={0} rx={130} ry={46} fill="#FFFFFF" />
          <ellipse cx={-70} cy={12} rx={80} ry={34} fill="#F4F6F8" />
          <ellipse cx={60} cy={-22} rx={90} ry={50} fill="#FFFFFF" />
          <ellipse cx={10} cy={26} rx={150} ry={20} fill="#D8E2EC" />
        </g>
      );
    })}
  </g>
);

/* ------------------------------------------------------------------ hills ------------------------------------------------------------------ */
/** a rolling ridge line between x0..x1 whose top follows `top(x)`; lit edge on top, soft shade toward the base */
const ridgePath = (top: (x: number) => number, x0: number, x1: number, base: number) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 24) pts.push(`${x} ${top(x).toFixed(1)}`);
  return `M ${x0} ${base} L ${pts.join(' L ')} L ${x1} ${base} Z`;
};
export const Ridge: React.FC<{top: (x: number) => number; base: number; color: string; shade: string; lit?: string; x0?: number; x1?: number; ink?: boolean; id: string}> = ({top, base, color, shade, lit, x0 = -500, x1 = 1580, ink = true, id}) => (
  <g>
    <defs>
      <linearGradient id={`rg${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={color} /><stop offset="1" stopColor={shade} />
      </linearGradient>
    </defs>
    <path d={ridgePath(top, x0, x1, base)} fill={`url(#rg${id})`} stroke={ink ? INK : 'none'} strokeWidth={BG} strokeLinejoin="round" />
    {lit && <path d={(() => { const p: string[] = []; for (let x = x0; x <= x1; x += 24) p.push(`${x} ${(top(x) + 6).toFixed(1)}`); return `M ${p.join(' L ')}`; })()} fill="none" stroke={lit} strokeWidth={8} opacity={0.55} />}
  </g>
);
/** a terebinth (Pistacia atlantica — "elah"): short thick gnarled trunk, a broad round dense crown in lobes, lit from the left */
export const Terebinth: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; far?: boolean}> = ({x, y, s = 1, t, seed = 0, far = false}) => {
  const sw = Math.sin(t * 0.8 + seed) * 2.2;
  const lobes = [[-70, -190, 80], [0, -230, 95], [74, -192, 82], [-118, -140, 58], [122, -142, 60], [-36, -150, 78], [44, -152, 80]];
  const dark = far ? '#5E7048' : '#3E5A2E', mid = far ? '#7A8A5A' : '#5E7E3C', lit = far ? '#9AA672' : '#86A452';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={20} cy={4} rx={150} ry={20} fill="#2A2416" opacity={far ? 0.12 : 0.22} />
      <path d="M -26 0 Q -18 -60 -34 -112 Q -10 -122 0 -96 Q 12 -130 34 -118 Q 18 -60 28 0 Z" fill="#5A4632" stroke={INK} strokeWidth={far ? 2 : 4} strokeLinejoin="round" />
      <path d="M 6 -10 Q 12 -60 2 -100" stroke="#3E2E20" strokeWidth={5} fill="none" opacity={0.6} />
      <g transform={`rotate(${sw * 0.4} 0 -110)`}>
        {lobes.map(([lx, ly, r], i) => <circle key={`d${i}`} cx={lx} cy={ly} r={r + 4} fill={INK} opacity={far ? 0 : 1} />)}
        {lobes.map(([lx, ly, r], i) => <circle key={`m${i}`} cx={lx} cy={ly} r={r} fill={mid} />)}
        {lobes.map(([lx, ly, r], i) => <circle key={`s${i}`} cx={lx + r * 0.25} cy={ly + r * 0.3} r={r * 0.75} fill={dark} opacity={0.7} />)}
        {lobes.map(([lx, ly, r], i) => <circle key={`l${i}`} cx={lx - r * 0.3} cy={ly - r * 0.32} r={r * 0.45} fill={lit} opacity={0.85} />)}
        {!far && Array.from({length: 26}).map((_, i) => (
          <circle key={`f${i}`} cx={-130 + rnd(seed * 31 + i) * 260} cy={-250 + rnd(seed * 17 + i) * 160} r={6 + rnd(i + seed) * 6} fill={rnd(i * 3 + seed) > 0.5 ? lit : dark} opacity={0.55} />
        ))}
      </g>
    </g>
  );
};
export const Scrub: React.FC<{x: number; y: number; s?: number; seed?: number}> = ({x, y, s = 1, seed = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-26, -14, 22], [0, -22, 26], [24, -12, 20]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={i === 1 ? '#7A8448' : '#6A7440'} stroke={INK} strokeWidth={2.5} />)}
    <circle cx={-8} cy={-30} r={9} fill="#9CA460" opacity={0.7 + rnd(seed) * 0.3} />
  </g>
);
export const RockLump: React.FC<{x: number; y: number; s?: number; seed?: number}> = ({x, y, s = 1, seed = 0}) => {
  const w = 60 + rnd(seed) * 40, h = 30 + rnd(seed + 3) * 22;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M ${-w} 0 Q ${-w * 0.9} ${-h} ${-w * 0.2} ${-h * 1.1} Q ${w * 0.6} ${-h * 1.05} ${w} 0 Z`} fill="#C8BCA2" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={`M ${w * 0.1} ${-h * 1.05} Q ${w * 0.7} ${-h} ${w} 0 L ${w * 0.3} 0 Z`} fill="#A0937A" opacity={0.7} />
      <path d={`M ${-w * 0.7} ${-h * 0.7} Q ${-w * 0.4} ${-h} ${-w * 0.05} ${-h * 1.02}`} stroke="#EDE4CE" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** tiny distant soldiers on a slope (a line of heads, bodies and upright spears; Philistines with feathered crowns as in the
 *  Medinet Habu reliefs, Israelites in plain tunics). Rows follow the slope; a slow sway keeps them alive. */
export const TinyArmy: React.FC<{t: number; x0: number; x1: number; y: (x: number) => number; n: number; s?: number; side: 'israel' | 'philistia'; seed?: number}> = ({t, x0, x1, y, n, s = 1, side, seed = 0}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x = lerp(x0, x1, (i + rnd(i + seed) * 0.6) / n);
      const yy = y(x) - rnd(i * 7 + seed) * 8;
      const b = Math.sin(t * 1.3 + i) * 1.2;
      const robe = side === 'israel' ? ['#7A6A52', '#5E6A58', '#8A5A3E', '#6A5A7A'][i % 4] : ['#8E2A22', '#7A3A2A', '#A0522D'][i % 3];
      return (
        <g key={i} transform={`translate(${x} ${yy + b}) scale(${s})`}>
          <line x1={9} y1={-4} x2={11} y2={-62} stroke="#4A3826" strokeWidth={2.4} />
          <path d="M 9 -62 l 2 -9 l 2 9 Z" fill="#5A5E62" />
          <rect x={-7} y={-34} width={14} height={30} rx={4} fill={robe} stroke={INK} strokeWidth={1.6} />
          <circle cx={0} cy={-41} r={6.5} fill="#B88660" stroke={INK} strokeWidth={1.6} />
          {side === 'philistia'
            ? <path d="M -7 -44 Q 0 -60 7 -44 M -5 -46 l -1 -9 M 0 -47 l 0 -10 M 5 -46 l 1 -9" stroke="#E8DCC0" strokeWidth={2} fill="none" />
            : <path d="M -6.5 -43 Q 0 -50 6.5 -43" stroke="#2A2018" strokeWidth={3} fill="none" />}
          {i % 3 === 0 && <circle cx={-8} cy={-20} r={8} fill={side === 'israel' ? '#8A6A44' : '#B8833A'} stroke={INK} strokeWidth={1.6} />}
        </g>
      );
    })}
  </g>
);
const Tent: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#3E3428'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -50 0 L -36 -34 L 36 -34 L 50 0 Z" fill={c} stroke={INK} strokeWidth={2} />
    <path d="M -36 -34 L 36 -34" stroke="#6A5A46" strokeWidth={3} />
    <path d="M -10 0 L 0 -24 L 10 0 Z" fill="#1A140E" />
  </g>
);

/** the Valley of Elah, painted in depth. `view` frames it: 'wide' = both camps and the valley floor; 'floor' = down on the
 *  valley floor (the two hills rise on both sides, the wadi in front); 'israel' = up on Israel's slope looking across. */
export const Elah: React.FC<{t: number; view?: 'wide' | 'floor' | 'israel'; armies?: number; wadiY?: number}> = ({t, view = 'wide', armies = 1, wadiY = 1640}) => {
  const far = (x: number) => 900 - 60 * Math.sin(x / 260 + 1) - 34 * Math.sin(x / 120);
  const L = (x: number) => (view === 'floor' ? 980 : 1010) - Math.max(0, 560 - x) * 0.5 + 18 * Math.sin(x / 90);          // Israel's hill (left)
  const Rr = (x: number) => (view === 'floor' ? 1000 : 1040) - Math.max(0, x - 520) * 0.46 + 16 * Math.sin(x / 80 + 2);  // Philistia (right)
  return (
    <g>
      <Sky t={t} y1={1300} />
      {/* far Shephelah and Judean hills, hazy */}
      <Ridge id="far" top={far} base={1400} color="#A9B6C0" shade="#B9C2C2" ink={false} />
      <Ridge id="far2" top={(x) => far(x) + 70 + 20 * Math.sin(x / 70)} base={1400} color="#9CA894" shade="#AEB49A" ink={false} />
      {/* the two hills with terraces + scrub */}
      <Ridge id="L" top={L} base={1500} color="#B4A57A" shade="#8E8258" lit="#E4D6A8" />
      <Ridge id="R" top={Rr} base={1500} color="#B8A67C" shade="#94845A" lit="#E8D8AA" />
      {[0, 1, 2, 3].map((k) => <path key={`tl${k}`} d={`M -500 ${L(-500) + 60 + k * 70} Q 200 ${L(200) + 50 + k * 66} 520 ${1150 + k * 60}`} stroke="#8E8258" strokeWidth={3} fill="none" opacity={0.5} />)}
      {[0, 1, 2, 3].map((k) => <path key={`tr${k}`} d={`M 1580 ${Rr(1580) + 60 + k * 70} Q 900 ${Rr(900) + 50 + k * 66} 560 ${1160 + k * 60}`} stroke="#94845A" strokeWidth={3} fill="none" opacity={0.5} />)}
      {Array.from({length: 18}).map((_, i) => <Scrub key={`sl${i}`} x={-300 + i * 48 + rnd(i) * 30} y={L(-300 + i * 48) + 40 + rnd(i + 9) * 120} s={0.45 + rnd(i + 2) * 0.3} seed={i} />)}
      {Array.from({length: 18}).map((_, i) => <Scrub key={`sr${i}`} x={620 + i * 50 + rnd(i + 40) * 30} y={Rr(620 + i * 50) + 40 + rnd(i + 19) * 120} s={0.45 + rnd(i + 5) * 0.3} seed={i + 40} />)}
      {/* camps + armies on the hilltops */}
      {armies > 0 && (
        <g opacity={armies}>
          {[-260, -150, -40, 70].map((x, i) => <Tent key={`ti${i}`} x={x} y={L(x) + 8} s={0.7} c="#4A3E30" />)}
          {[880, 1000, 1120, 1240].map((x, i) => <Tent key={`tp${i}`} x={x} y={Rr(x) + 8} s={0.7} c="#5A2E22" />)}
          <TinyArmy t={t} x0={-200} x1={420} y={(x) => L(x) + 34} n={26} s={0.9} side="israel" seed={3} />
          <TinyArmy t={t} x0={-260} x1={360} y={(x) => L(x) + 70} n={22} s={1.0} side="israel" seed={8} />
          <TinyArmy t={t} x0={660} x1={1300} y={(x) => Rr(x) + 34} n={26} s={0.9} side="philistia" seed={5} />
          <TinyArmy t={t} x0={720} x1={1340} y={(x) => Rr(x) + 70} n={22} s={1.0} side="philistia" seed={11} />
        </g>
      )}
      {/* terebinths on both slopes */}
      <Terebinth x={-60} y={L(-60) + 150} s={0.55} t={t} seed={1} far />
      <Terebinth x={1160} y={Rr(1160) + 170} s={0.6} t={t} seed={2} far />
      {/* valley floor */}
      <path d={`M -500 1330 Q 540 1290 1580 1330 L 1580 2800 L -500 2800 Z`} fill="#C2B088" stroke={INK} strokeWidth={BG} />
      <path d={`M -500 1330 Q 540 1290 1580 1330 L 1580 1400 Q 540 1370 -500 1400 Z`} fill="#A8986E" opacity={0.6} />
      {/* the wadi: a dry bed of pale smooth stones, a thin trickle */}
      <path d={`M -500 ${wadiY - 70} Q 200 ${wadiY - 40} 540 ${wadiY - 10} Q 900 ${wadiY + 20} 1580 ${wadiY - 20} L 1580 ${wadiY + 90} Q 900 ${wadiY + 120} 540 ${wadiY + 100} Q 200 ${wadiY + 70} -500 ${wadiY + 40} Z`} fill="#D8CCB0" stroke={INK} strokeWidth={BG} />
      <path d={`M -500 ${wadiY - 10} Q 200 ${wadiY + 12} 540 ${wadiY + 44} Q 900 ${wadiY + 66} 1580 ${wadiY + 30}`} stroke="#7EA6B8" strokeWidth={12} fill="none" opacity={0.75} />
      <path d={`M -500 ${wadiY - 14} Q 200 ${wadiY + 8} 540 ${wadiY + 40} Q 900 ${wadiY + 62} 1580 ${wadiY + 26}`} stroke="#E6F2F6" strokeWidth={3} fill="none" strokeDasharray="40 60" strokeDashoffset={-t * 60} opacity={0.8} />
      {Array.from({length: 40}).map((_, i) => {
        const x = -480 + i * 52 + rnd(i) * 30, k = (x + 500) / 2080;
        const yy = wadiY - 50 + k * 40 + rnd(i + 3) * 110 + Math.sin(k * 3) * 20;
        return <ellipse key={`p${i}`} cx={x} cy={yy} rx={10 + rnd(i + 1) * 12} ry={6 + rnd(i + 2) * 6} fill={rnd(i + 5) > 0.5 ? '#E8E0CC' : '#BEB29A'} stroke={INK} strokeWidth={1.8} />;
      })}
      {/* foreground grass tufts + stones */}
      {Array.from({length: 14}).map((_, i) => {
        const x = -400 + i * 140 + rnd(i + 70) * 60, y = 1440 + rnd(i + 71) * 60;
        return <path key={`g${i}`} d={`M ${x} ${y} q -6 -30 -14 -40 M ${x} ${y} q 2 -34 0 -46 M ${x} ${y} q 8 -28 16 -38`} stroke="#7A7A40" strokeWidth={4} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.4 + i) * 3} ${x} ${y})`} />;
      })}
      <RockLump x={-120} y={1470} s={0.9} seed={3} />
      <RockLump x={1180} y={1480} s={1.1} seed={7} />
    </g>
  );
};

/* ------------------------------------------------------------------ props ------------------------------------------------------------------ */
/** Goliath's spear (17:7): a thick shaft "like a weaver's beam", an iron leaf-shaped head (600 shekels ≈ 6.8 kg), a bronze
 *  butt-spike. Drawn in the hand's frame: grip at (0,0), head at `up` units above, butt `down` below. `glow` lights the head. */
export const GiantSpear: React.FC<{up?: number; down?: number; glow?: number; rot?: number}> = ({up = 640, down = 300, glow = 0, rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-13} y={-up} width={26} height={up + down} rx={9} fill="#7A5634" stroke={INK} strokeWidth={6} />
    <rect x={-5} y={-up} width={7} height={up + down} fill="#9A7448" opacity={0.7} />
    <path d={`M -15 ${-up + 6} L 15 ${-up + 6} L 12 ${-up - 30} L -12 ${-up - 30} Z`} fill="#4E5256" stroke={INK} strokeWidth={5} />
    <path d={`M 0 ${-up - 200} Q 40 ${-up - 110} 16 ${-up - 32} L -16 ${-up - 32} Q -40 ${-up - 110} 0 ${-up - 200} Z`} fill="#5E6266" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M 0 ${-up - 190} L 0 ${-up - 40}`} stroke="#8E9296" strokeWidth={5} />
    <path d={`M -10 ${-up - 150} Q -22 ${-up - 100} -8 ${-up - 50}`} stroke="#B8BCC0" strokeWidth={4} fill="none" strokeLinecap="round" />
    {glow > 0 && <path d={`M 0 ${-up - 200} Q 40 ${-up - 110} 16 ${-up - 32} L -16 ${-up - 32} Q -40 ${-up - 110} 0 ${-up - 200} Z`} fill="none" stroke="#FFD93B" strokeWidth={10} opacity={glow} />}
    <path d={`M -11 ${down - 4} L 11 ${down - 4} L 0 ${down + 50} Z`} fill="#B8833A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);
/** a round Philistine shield (Medinet Habu): wood faced with hide, bronze rim and boss; drawn centred at (0,0) */
export const RoundShield: React.FC<{r?: number; tilt?: number}> = ({r = 150, tilt = 0}) => (
  <g transform={`rotate(${tilt}) scale(0.82 1)`}>
    <circle r={r} fill="#8A6234" stroke={INK} strokeWidth={7} />
    <circle r={r - 14} fill="#A27848" />
    {Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * (r - 7)} cy={Math.sin(a) * (r - 7)} r={4} fill="#E0B868" stroke={INK} strokeWidth={1.5} />; })}
    <circle r={r * 0.22} fill="#B8833A" stroke={INK} strokeWidth={5} />
    <circle cx={-r * 0.06} cy={-r * 0.06} r={r * 0.08} fill="#E8C07A" />
    <path d={`M ${-r * 0.7} ${-r * 0.4} Q ${-r * 0.4} ${-r * 0.8} 0 ${-r * 0.86}`} stroke="#C49A64" strokeWidth={6} fill="none" opacity={0.7} />
  </g>
);
/** a smooth stream stone (limestone/chert, a little smaller than an egg) */
export const Stone: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={16} ry={12} fill="#A49C8C" stroke={INK} strokeWidth={3.2} />
    <ellipse cx={4} cy={4} rx={11} ry={7} fill="#9A9282" opacity={0.7} />
    <ellipse cx={-5} cy={-4} rx={6} ry={3.5} fill="#EEE8DA" />
  </g>
);
/** David's sling: two braided cords from the hand (0,0) to a woven pouch at `p` (hand frame). `loose` = cords sag (at rest). */
export const Sling: React.FC<{p: [number, number]; stone?: boolean; loose?: boolean; open?: number; w?: number}> = ({p, stone = true, loose = false, open = 0, w = 1}) => {
  const [px, py] = p;
  const len = Math.hypot(px, py) || 1, nx = -py / len, ny = px / len, ux = px / len, uy = py / len;
  const sag = loose ? 26 : 4;
  const spread = (16 + open * 30) * w;
  const A: [number, number] = [px + nx * spread, py + ny * spread], B: [number, number] = [px - nx * spread, py - ny * spread];
  const mid = (q: [number, number], k: number) => `${q[0] * 0.5 + nx * k} ${q[1] * 0.5 + sag + ny * k}`;
  const cord = (q: [number, number], k: number, c: string) => (
    <g>
      <path d={`M 0 0 Q ${mid(q, k)} ${q[0]} ${q[1]}`} stroke="#16110C" strokeWidth={10 * w} fill="none" strokeLinecap="round" />
      <path d={`M 0 0 Q ${mid(q, k)} ${q[0]} ${q[1]}`} stroke={c} strokeWidth={5.5 * w} fill="none" strokeLinecap="round" />
    </g>
  );
  // the pouch: a woven cradle across the two cord ends, bulging outward (away from the hand) with the stone in it
  const o = 26 * w;
  return (
    <g>
      {cord(A, 6, '#6A4A2A')}
      {cord(B, -6, '#5A3E22')}
      <path d={`M ${A[0]} ${A[1]} Q ${px + ux * o + nx * spread * 0.2} ${py + uy * o + ny * spread * 0.2} ${B[0]} ${B[1]} Q ${px - ux * 6 * w} ${py - uy * 6 * w} ${A[0]} ${A[1]} Z`} fill="#8A6A42" stroke="#16110C" strokeWidth={4 * w} strokeLinejoin="round" />
      {stone && open < 0.5 && <ellipse cx={px + ux * 10 * w} cy={py + uy * 10 * w} rx={13 * w} ry={10 * w} fill="#A49C8C" stroke="#16110C" strokeWidth={3 * w} />}
    </g>
  );
};
/** the shepherd's staff (17:40), held upright: grip at (0,0) */
export const Staff: React.FC<{up?: number; down?: number}> = ({up = 360, down = 360}) => (
  <g>
    <path d={`M 0 ${down} L 0 ${-up} Q 0 ${-up - 60} 40 ${-up - 54}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
    <path d={`M 0 ${down} L 0 ${-up} Q 0 ${-up - 60} 40 ${-up - 54}`} stroke="#8A6A44" strokeWidth={12} fill="none" strokeLinecap="round" />
  </g>
);
/** a bronze helmet as a loose object (held in two hands, set down) — the same shape as the rig's `helm: 'bronze'` */
export const HelmetProp: React.FC<{x: number; y: number; s?: number; sy?: number; rot?: number}> = ({x, y, s = 1, sy = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s} ${s * sy})`}>
    <path d="M -138 0 Q -138 -122 0 -138 Q 138 -122 138 0 Q 0 -24 -138 0 Z" fill="#B8833A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 34 -132 Q 130 -100 138 0 L 104 -6 Q 94 -86 24 -124 Z" fill="#7A5222" opacity={0.6} />
    <path d="M -78 -104 Q -36 -130 6 -132" fill="none" stroke="#E8C07A" strokeWidth={8} strokeLinecap="round" />
    <path d="M -142 -8 Q 0 -36 142 -8 L 134 14 Q 0 -12 -134 14 Z" fill="#7A5222" stroke={INK} strokeWidth={5} />
    <path d="M -10 -138 L 0 -162 L 10 -138 Z" fill="#B8833A" stroke={INK} strokeWidth={4} />
  </g>
);
/** a bundle of bread loaves in a cloth (17:17 — David brings grain and ten loaves to his brothers) */
export const BreadBundle: React.FC = () => (
  <g>
    <path d="M -70 0 Q -80 -60 -20 -70 Q 40 -76 70 -40 Q 84 0 40 16 Q -30 26 -70 0 Z" fill="#E4D6B4" stroke={INK} strokeWidth={5} />
    {[[-30, -46], [12, -52], [44, -30]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={26} ry={16} fill="#C88A44" stroke={INK} strokeWidth={4} />)}
    <path d="M -60 -6 Q 0 10 60 -14" stroke="#B8A880" strokeWidth={5} fill="none" />
  </g>
);

/* ------------------------------------------------------------------ the ledger (tale of the tape) ------------------------------------------------------------------ */
export type LedgerRow = {label: string; value: string; at: number; hot?: boolean};
/** a dark panel that fills in row by row (pop on each), with the source line at the bottom */
export const Ledger: React.FC<{t: number; x: number; y: number; w: number; title: string; rows: LedgerRow[]; source: string; at: number; until?: number; accent?: string; solid?: number;
  /** opt-in (hook 8, phone): the title's size and the space left and right of the rows (defaults = the published panels) */ titleSize?: number; pad?: number}> = ({t, x, y, w, title, rows, source, at, until, accent = '#FFD93B', solid = 0.86, titleSize = 50, pad = 44}) => {
  const k = smooth((t - at) / 0.25) * (until !== undefined ? 1 - smooth((t - until) / 0.15) : 1);
  if (k <= 0.01) return null;
  const rh = 92;
  const h = 120 + rows.length * rh + 70;
  return (
    <g transform={`translate(${x} ${y + (1 - k) * 40})`} opacity={k}>
      <rect x={0} y={0} width={w} height={h} rx={22} fill="#14110E" opacity={solid} stroke="#C9A24A" strokeWidth={4} />
      <text x={w / 2} y={74} textAnchor="middle" fontFamily="'Montserrat', 'Arial Black', sans-serif" fontWeight={900} fontSize={titleSize} fill={accent} letterSpacing={3}>{title}</text>
      <line x1={36} y1={100} x2={w - 36} y2={100} stroke="#C9A24A" strokeWidth={3} opacity={0.7} />
      {rows.map((r, i) => {
        const u = (t - r.at) * 30;
        const sc = u < 0 ? 0 : u < 3 ? 0.85 + (u / 3) * 0.2 : u < 6 ? 1.05 - ((u - 3) / 3) * 0.05 : 1;
        if (sc <= 0) return null;
        const yy = 120 + i * rh + rh * 0.62;
        return (
          <g key={i} transform={`translate(${w / 2} ${yy}) scale(${sc}) translate(${-w / 2} 0)`}>
            <text x={pad} y={0} fontFamily="'Montserrat', 'Arial Black', sans-serif" fontWeight={800} fontSize={44} fill="#FFFFFF">{r.label}</text>
            <text x={w - pad} y={0} textAnchor="end" fontFamily="'Montserrat', 'Arial Black', sans-serif" fontWeight={900} fontSize={48} fill={r.hot ? accent : '#E8DCC0'}>{r.value}</text>
          </g>
        );
      })}
      <text x={w / 2} y={h - 28} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={34} fill="#C9B88A">{source}</text>
    </g>
  );
};

/** a camera-relative helper: ease a value through keyed points */
export const keyed = (t: number, keys: [number, number][]) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], smooth((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0])));
  return keys[keys.length - 1][1];
};
export {clamp};

/* ------------------------------------------------------------------ the sling hanging from a hand (simulated) ------------------------------------------------------------------ */
/** Two braided cords hanging from the fist (one looped on a finger, one pinched) down to the woven pouch. Anything hanging from a
 *  moving hand is SIMULATED (motion-lab), never a keyed curve: the pouch lags, swings and settles. Leather/wool cord:
 *  stiffness 0.25, damping 2. `anchor` = the hand's world point (same function the rig's hand follows). */
export const HangingSling: React.FC<{id: string; t: number; t0: number; anchor: (t: number) => [number, number]; s: number; stone?: boolean}> = ({id, t, t0, anchor, s, stone = false}) => {
  const pts = chainAt({key: `sling-${id}`, t, t0, n: 7, segLen: 24 * s, anchor, pxPerM: 400 * s, damping: 2, stiffness: 0.25, tipMass: stone ? 3 : 1.5, warmup: 1.5});
  const tip = pts[pts.length - 1];
  const a = tipAngle(pts);
  const n = pts.length - 1;
  const side = (k: number) => pts.map((q, i) => [q[0] + k * (2 + 11 * (i / n)) * s, q[1]] as [number, number]);
  const dl = chainPath(side(-1)), dr = chainPath(side(1));
  return (
    <g>
      <path d={dl} stroke="#16110C" strokeWidth={9 * s} fill="none" strokeLinecap="round" />
      <path d={dl} stroke="#5A3E22" strokeWidth={5 * s} fill="none" strokeLinecap="round" />
      <path d={dr} stroke="#16110C" strokeWidth={9 * s} fill="none" strokeLinecap="round" />
      <path d={dr} stroke="#6A4A2A" strokeWidth={5 * s} fill="none" strokeLinecap="round" />
      <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${a}) scale(${s})`}>
        <path d="M -16 -6 Q -22 30 0 40 Q 22 30 16 -6 Q 0 4 -16 -6 Z" fill="#8A6A42" stroke="#16110C" strokeWidth={4} />
        <path d="M -10 6 Q 0 12 10 6" stroke="#6A4A2A" strokeWidth={3} fill="none" />
        {stone && <ellipse cx={0} cy={18} rx={12} ry={9.5} fill="#A49C8C" stroke="#16110C" strokeWidth={2.5} />}
      </g>
    </g>
  );
};

/** Cam never shows past the 1080×1920 world (it clamps the centre). To frame something that sits low in the set inside the
 *  safe band (y 20–58 %), lift the CONTENT instead of lowering the camera: everything inside moves up by `dy`. */
export const Lift: React.FC<{dy: number; children: React.ReactNode}> = ({dy, children}) => <g transform={`translate(0 ${-dy})`}>{children}</g>;
