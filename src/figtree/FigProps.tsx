/* Props and sets for "Why did Jesus kill a fig tree out of season?" (Mark 11:12–25).
   Researched looks (src/lore/03 + 02):
   - Fig (Ficus carica): low spreading tree, SMOOTH PALE GREY bark, big rough lobed hand-shaped leaves (3–5 lobes). In spring the
     leaves come with small green early figs (Hebrew "paggim") at the leaf bases — the common commentary reading of Mark 11:13 [B].
   - Passover week (spring): green grass, red anemones/poppies, olives in leaf. NO almond blossom (that is January–February).
   - Herod's Temple (Josephus War 5.184–227, Mishnah Middot): Herodian ashlar walls with drafted margins, porticoes, the Royal Stoa
     (Corinthian columns), the sanctuary of white stone plated with gold, facing EAST (toward the Mount of Olives), gold spikes on
     the roof, a golden vine over the porch. Money-changers and dove sellers in the outer court (Mark 11:15).
   - Solomon's Temple (1 Kings 6–7): a tall narrow house with the two bronze pillars Jachin and Boaz in front; burned by Babylon in
     586 BC (2 Kings 25:9). Shown symbolically: fire, smoke, no people. */
import React from 'react';
import {random} from 'remotion';
import {uidOf} from '../props/Nature';
import {AshlarWall, Column} from '../fx/Architecture';
import {Glow} from '../god2/God2Scenes';

export const INK = '#1B1611';
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const p01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (u: number) => 1 - Math.pow(1 - cl(u), 3);
export const eio = (u: number) => { const x = cl(u); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const lin = (a: number, b: number, u: number) => a + (b - a) * cl(u);
export const rnd = (s: string) => random(s);
const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a: string, b: string, k: number) => {
  const A = hx(a), B = hx(b), u = cl(k);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join('');
};

/* =============================== one fig leaf (petiole at 0,0, pointing up, ~106 units long) =============================== */
const LEAF = 'M 0 -6 C -8 -4 -22 -6 -34 -14 C -46 -20 -56 -30 -51 -37 C -44 -40 -36 -37 -30 -39 C -43 -49 -55 -63 -50 -77 C -40 -80 -28 -71 -18 -63 C -21 -77 -14 -95 0 -107 C 14 -95 21 -77 18 -63 C 28 -71 40 -80 50 -77 C 55 -63 43 -49 30 -39 C 36 -37 44 -40 51 -37 C 56 -30 46 -20 34 -14 C 22 -6 8 -4 0 -6 Z';
const VEINS = 'M 0 -6 L 0 -98 M 0 -16 L -42 -70 M 0 -16 L 42 -70 M 0 -10 L -44 -33 M 0 -10 L 44 -33';
const GREEN = ['#3C5824', '#4F7430', '#64903A', '#82B048'];
const BROWN = ['#5A4022', '#7A5A2E', '#93703A', '#A8844A'];
/** wither 0 = fresh green, 1 = brown, curled and drooping. tone 0..3 = shadow → lit. */
export const FigLeaf: React.FC<{x: number; y: number; s?: number; rot?: number; tone?: number; wither?: number; outline?: number; flipX?: boolean}> =
  ({x, y, s = 1, rot = 0, tone = 2, wither = 0, outline = 3.5, flipX}) => {
  const ti = Math.max(0, Math.min(3, Math.round(tone)));
  const col = mix(GREEN[ti], BROWN[ti], wither);
  const vein = mix(mix(GREEN[3], '#C8E08A', 0.4), '#C9A66A', wither);
  const curl = 1 - 0.5 * cl(wither);
  const droop = 55 * cl(wither) * (flipX ? -1 : 1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + droop}) scale(${s * curl * (flipX ? -1 : 1)} ${s * (1 - 0.15 * cl(wither))})`}>
      <path d="M 0 -4 L 0 16" stroke={mix('#6A7A3A', '#6A4A26', wither)} strokeWidth={5} strokeLinecap="round" />
      <path d={LEAF} fill={col} stroke={INK} strokeWidth={outline / Math.max(0.2, s)} strokeLinejoin="round" />
      <path d={VEINS} fill="none" stroke={vein} strokeWidth={2.4 / Math.max(0.4, s)} opacity={0.75} strokeLinecap="round" />
      {wither > 0.35 && <path d="M -30 -40 Q -20 -50 -36 -62 M 24 -30 Q 34 -44 22 -58" stroke="#3A2614" strokeWidth={2.5} fill="none" opacity={cl((wither - 0.35) * 2)} />}
    </g>
  );
};

/** a small green early fig ("paggim"): a knob with a tiny eye at its tip. */
export const EarlyFig: React.FC<{x: number; y: number; r?: number; k?: number; rot?: number}> = ({x, y, r = 14, k = 1, rot = 0}) => {
  if (k <= 0) return null;
  const sc = 0.4 + 0.6 * eo(k) + 0.08 * Math.sin(cl(k) * Math.PI);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <path d={`M 0 ${r * 0.9} C ${-r * 1.1} ${r * 0.6} ${-r * 1.05} ${-r * 0.9} 0 ${-r * 1.1} C ${r * 1.05} ${-r * 0.9} ${r * 1.1} ${r * 0.6} 0 ${r * 0.9} Z`} fill="#7FA43E" stroke={INK} strokeWidth={3} />
      <ellipse cx={-r * 0.35} cy={-r * 0.3} rx={r * 0.28} ry={r * 0.45} fill="#B8D878" opacity={0.7} />
      <circle cx={0} cy={-r * 1.02} r={r * 0.16} fill="#4E6A26" />
      <path d={`M 0 ${r * 0.9} L 0 ${r * 1.4}`} stroke="#5E7A2E" strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

/* =============================== the fig tree =============================== */
type Seg = [number, number, number, number, number, number, number]; // x0 y0 cx cy x1 y1 width
const BR: Seg[] = [
  [0, 0, -14, -80, -10, -150, 66],
  [-10, -150, -110, -196, -200, -300, 40], [-10, -150, 90, -206, 180, -320, 42], [-10, -150, -48, -262, -40, -380, 34],
  [-200, -300, -270, -318, -335, -362, 22], [-200, -300, -226, -372, -232, -452, 20],
  [180, -320, 250, -340, 322, -386, 22], [180, -320, 170, -398, 150, -470, 20],
  [-40, -380, 0, -440, 40, -504, 18], [-40, -380, -90, -420, -132, -482, 16],
  [-110, -220, -170, -236, -232, -224, 14], [92, -232, 160, -246, 236, -236, 14],
];
const TIPS: [number, number, number][] = [ // x, y, leaves
  [-335, -362, 8], [-232, -452, 8], [322, -386, 8], [150, -470, 8], [40, -504, 7], [-132, -482, 7], [-232, -224, 6], [236, -236, 6],
  [-200, -300, 6], [180, -320, 6], [-40, -380, 6], [-30, -440, 5], [90, -400, 5], [-120, -360, 5],
];
type LeafSpec = {x: number; y: number; rot: number; s: number; tone: number; h: number; back: boolean; fallSeed: number; dx: number};
const leafCache = new Map<string, LeafSpec[]>();
const leavesFor = (seed: string): LeafSpec[] => {
  const hit = leafCache.get(seed);
  if (hit) return hit;
  const out: LeafSpec[] = [];
  TIPS.forEach(([tx, ty, n], j) => {
    for (let i = 0; i < n; i++) {
      const a = rnd(`${seed}a${j}-${i}`) * Math.PI * 2;
      const rr = 18 + rnd(`${seed}r${j}-${i}`) * 62;
      const x = tx + Math.cos(a) * rr, y = ty + Math.sin(a) * rr * 0.8;
      const out0 = (Math.atan2(y + 250, x) * 180) / Math.PI + 90; // point away from the crown's centre
      out.push({x, y, rot: out0 + (rnd(`${seed}o${j}-${i}`) - 0.5) * 50, s: 0.62 + rnd(`${seed}s${j}-${i}`) * 0.3,
        tone: rnd(`${seed}t${j}-${i}`) * 3.4, h: cl(-y / 500), back: rnd(`${seed}b${j}-${i}`) < 0.42, fallSeed: rnd(`${seed}f${j}-${i}`), dx: (rnd(`${seed}d${j}-${i}`) - 0.5) * 520});
    }
  });
  leafCache.set(seed, out);
  return out;
};
/** A fig tree in rig-like units (ground at 0, crown ~520 high, ~700 wide).
    wither 0..1 (leaves brown + curl, bark darker), fall 0..1 (fraction of leaves dropped to the ground), shiver 0..1 (a shudder),
    figs 0..1 (small early figs at the leaf bases), light = side the sun is on (1 = right). */
export const FigTree: React.FC<{x: number; y: number; s?: number; t: number; seed?: string; wither?: number; fall?: number; shiver?: number; figs?: number;
  light?: 1 | -1; wind?: number; roots?: number; bare?: number}> =
  ({x, y, s = 1, t, seed = 'fig', wither = 0, fall = 0, shiver = 0, figs = 0, light = 1, wind = 1, roots = 0, bare = 0}) => {
  const leaves = leavesFor(seed);
  const bark = mix('#B4B0A4', '#857C6C', wither), barkLit = mix('#D6D2C6', '#A49A86', wither), barkSh = mix('#8A867A', '#5E5648', wither);
  const sway = (L: LeafSpec, i: number) => wind * (Math.sin(t * 1.3 + L.x * 0.012 + i) * 3.5 + Math.sin(t * 0.43 + i * 0.7) * 2.5) * (0.4 + L.h)
    + shiver * Math.sin(t * 38 + i * 1.7) * 9;
  const leafNode = (L: LeafSpec, i: number) => {
    const goes = L.fallSeed < fall * 1.05;
    const k = goes ? cl((fall * 1.05 - L.fallSeed) / 0.22) : 0;
    if (bare > 0 && !goes && L.fallSeed < bare) return null;
    const wl = cl(wither * (0.75 + 0.5 * L.fallSeed));
    if (k > 0) {
      // falls in a swaying arc and lies on the ground (y≈0) once k reaches 1
      const fx = L.x + L.dx * 0.35 * k + Math.sin(k * 9 + i) * 26 * (1 - k);
      const fy = lin(L.y, 4 + L.fallSeed * 30, k * k);
      return <FigLeaf key={i} x={fx} y={fy} s={L.s * 0.9} rot={L.rot + k * 260 * (L.dx > 0 ? 1 : -1)} tone={1 + (i % 2)} wither={Math.max(wl, 0.8)} />;
    }
    return <FigLeaf key={i} x={L.x} y={L.y} s={L.s} rot={L.rot + sway(L, i)} tone={L.back ? Math.min(1, L.tone) : L.tone + (Math.sign(L.x) === light ? 0.8 : -0.4)} wither={wl} />;
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={300} ry={30} fill="#1B1208" opacity={0.22} />
      {/* exposed, dried roots (Mark 11:20 "withered away from the roots") */}
      {roots > 0 && <g opacity={roots}>
        {[[-1, 120, 20], [1, 140, 24], [-1, 60, 30], [1, 70, 14]].map(([d, len, dy], i) => (
          <path key={i} d={`M ${d * 20} -6 Q ${d * len * 0.5} ${dy - 12} ${d * len} ${dy}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />))}
        {[[-1, 120, 20], [1, 140, 24], [-1, 60, 30], [1, 70, 14]].map(([d, len, dy], i) => (
          <path key={`r${i}`} d={`M ${d * 20} -6 Q ${d * len * 0.5} ${dy - 12} ${d * len} ${dy}`} stroke={barkSh} strokeWidth={13} fill="none" strokeLinecap="round" />))}
        {[-90, -40, 30, 80, 120].map((cx, i) => <path key={`c${i}`} d={`M ${cx} 18 l 14 10 l -6 12 l 12 8`} stroke="#5A4630" strokeWidth={3} fill="none" />)}
      </g>}
      {leaves.map((L, i) => (L.back ? leafNode(L, i) : null))}
      {/* branches: ink outline, bark, then a lit stripe on the sun side */}
      {BR.map(([x0, y0, cx, cy, x1, y1, w], i) => <path key={`o${i}`} d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`} stroke={INK} strokeWidth={w + 10} fill="none" strokeLinecap="round" />)}
      {BR.map(([x0, y0, cx, cy, x1, y1, w], i) => <path key={`b${i}`} d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`} stroke={bark} strokeWidth={w} fill="none" strokeLinecap="round" />)}
      {BR.map(([x0, y0, cx, cy, x1, y1, w], i) => <path key={`s${i}`} d={`M ${x0 - light * w * 0.3} ${y0} Q ${cx - light * w * 0.3} ${cy} ${x1 - light * w * 0.25} ${y1}`} stroke={barkSh} strokeWidth={w * 0.32} fill="none" strokeLinecap="round" opacity={0.8} />)}
      {BR.map(([x0, y0, cx, cy, x1, y1, w], i) => <path key={`l${i}`} d={`M ${x0 + light * w * 0.28} ${y0} Q ${cx + light * w * 0.28} ${cy} ${x1 + light * w * 0.22} ${y1}`} stroke={barkLit} strokeWidth={w * 0.22} fill="none" strokeLinecap="round" opacity={0.85} />)}
      {BR.slice(4).map(([x0, y0, cx, cy, x1, y1, w], i) => {
        const ang = Math.atan2(y1 - cy, x1 - cx);
        return [-0.6, 0.15, 0.7].map((da, j) => {
          const L = 46 + ((i * 7 + j * 13) % 30), a2 = ang + da;
          const ex = x1 + Math.cos(a2) * L, ey = y1 + Math.sin(a2) * L;
          return <g key={`tw${i}-${j}`}><path d={`M ${x1} ${y1} L ${ex} ${ey}`} stroke={INK} strokeWidth={w * 0.45 + 6} strokeLinecap="round" /><path d={`M ${x1} ${y1} L ${ex} ${ey}`} stroke={bark} strokeWidth={w * 0.45} strokeLinecap="round" />
            <path d={`M ${(x1 + ex) / 2} ${(y1 + ey) / 2} l ${Math.cos(a2 - 0.8) * 22} ${Math.sin(a2 - 0.8) * 22}`} stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d={`M ${(x1 + ex) / 2} ${(y1 + ey) / 2} l ${Math.cos(a2 - 0.8) * 22} ${Math.sin(a2 - 0.8) * 22}`} stroke={bark} strokeWidth={4} strokeLinecap="round" /></g>;
        });
      })}
      {/* smooth bark: a few soft rings, no deep cracks (unless withered) */}
      {[[-8, -40], [-12, -90], [-6, -125]].map(([cx, cy], i) => <path key={`k${i}`} d={`M ${cx - 24} ${cy} q 24 6 48 0`} stroke={barkSh} strokeWidth={3} fill="none" opacity={0.6} />)}
      {wither > 0.4 && <path d="M -14 -20 l 6 -30 l -8 -24 l 6 -30 M 10 -60 l -4 -22 l 6 -18" stroke="#3A3026" strokeWidth={3} fill="none" opacity={cl((wither - 0.4) * 2)} />}
      {leaves.map((L, i) => (!L.back ? leafNode(L, i) : null))}
      {figs > 0 && TIPS.slice(0, 10).map(([tx, ty], i) => <EarlyFig key={`f${i}`} x={tx + 8} y={ty + 16} r={11} k={cl(figs * 1.6 - i * 0.06)} />)}
    </g>
  );
};

/* =============================== a close-up fig branch (macro insert): 4 big leaves, early figs pop at the leaf bases =============================== */
export const FigBranchMacro: React.FC<{t: number; figs?: number; wither?: number; shake?: number}> = ({t, figs = 0, wither = 0, shake = 0}) => {
  const sw = (i: number) => Math.sin(t * 1.1 + i) * 2.5 + shake * Math.sin(t * 30 + i) * 6;
  const nodes: [number, number][] = [[260, 1420], [470, 1220], [650, 1060], [830, 900]];
  return (
    <g>
      <path d="M -40 1640 Q 300 1420 560 1150 Q 760 950 1120 760" stroke={INK} strokeWidth={70} fill="none" strokeLinecap="round" />
      <path d="M -40 1640 Q 300 1420 560 1150 Q 760 950 1120 760" stroke="#B2AEA2" strokeWidth={56} fill="none" strokeLinecap="round" />
      <path d="M -40 1622 Q 300 1402 560 1132 Q 760 932 1120 742" stroke="#D8D4C8" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d="M -40 1660 Q 300 1440 560 1170 Q 760 970 1120 780" stroke="#86827A" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
      {[[360, 1330], [600, 1112], [760, 975]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx={9} ry={5} fill="#7E7A70" transform={`rotate(-38 ${cx} ${cy})`} />)}
      {nodes.map(([nx, ny], i) => (
        <FigLeaf key={i} x={nx + (i % 2 ? 30 : -20)} y={ny - 20} s={2.5 + (i % 2) * 0.4} rot={(i % 2 ? 24 : -30) + sw(i)} tone={2 + (i % 2)} wither={wither} flipX={i % 2 === 1} outline={5} />
      ))}
      {nodes.map(([nx, ny], i) => <EarlyFig key={`f${i}`} x={nx + 6} y={ny + 18} r={30} rot={i % 2 ? 18 : -16} k={cl((figs - i * 0.18) / 0.3)} />)}
    </g>
  );
};

/* =============================== spring land around Bethany (morning) =============================== */
/** red anemones / poppies and small white flowers scattered over the grass (Passover-time spring) */
export const Wildflowers: React.FC<{x0: number; x1: number; y0: number; y1: number; n?: number; t: number; seed?: string; o?: number}> = ({x0, x1, y0, y1, n = 60, t, seed = 'wf', o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const u = rnd(`${seed}y${i}`), y = y0 + (y1 - y0) * u, x = x0 + (x1 - x0) * rnd(`${seed}x${i}`);
      const r = 3 + 9 * u, sw = Math.sin(t * 1.6 + i) * 2 * u;
      const red = rnd(`${seed}c${i}`) < 0.7;
      return (
        <g key={i} transform={`translate(${x + sw} ${y})`}>
          <path d={`M 0 0 L ${-sw} ${r * 2.4}`} stroke="#4E6A2A" strokeWidth={Math.max(1, r * 0.3)} />
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * r * 0.6} cy={Math.sin((a * Math.PI) / 180) * r * 0.6} rx={r * 0.62} ry={r * 0.5} fill={red ? '#D2342A' : '#F2EEE2'} />)}
          <circle r={r * 0.32} fill={red ? '#1E1612' : '#E8C040'} />
        </g>
      );
    })}
  </g>
);

/** grass tufts that sway (base → tip) */
export const GrassTufts: React.FC<{x0: number; x1: number; y0: number; y1: number; n?: number; t: number; seed?: string; col?: string; o?: number}> = ({x0, x1, y0, y1, n = 70, t, seed = 'gt', col = '#5E7A30', o = 1}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const u = rnd(`${seed}y${i}`), y = y0 + (y1 - y0) * u, x = x0 + (x1 - x0) * rnd(`${seed}x${i}`);
      const h = 10 + 36 * u, sw = (Math.sin(t * 1.4 + x * 0.01) * 5 + Math.sin(t * 3.1 + i) * 1.5) * u;
      return <path key={i} d={`M ${x - 8 * u} ${y} Q ${x - 4 * u} ${y - h * 0.6} ${x - 6 * u + sw} ${y - h} M ${x} ${y} Q ${x + 2} ${y - h * 0.7} ${x + 3 + sw} ${y - h * 1.15} M ${x + 8 * u} ${y} Q ${x + 6 * u} ${y - h * 0.5} ${x + 12 * u + sw} ${y - h * 0.85}`}
        stroke={i % 3 ? col : mix(col, '#A8B85A', 0.5)} strokeWidth={1.5 + 2.5 * u} fill="none" strokeLinecap="round" />;
    })}
  </g>
);

/** a dry-stone terrace wall (field boundary on the slopes of the Mount of Olives) */
export const DryWall: React.FC<{x: number; y: number; w: number; s?: number; seed?: string; col?: string}> = ({x, y, w, s = 1, seed = 'dw', col = '#C2B08A'}) => {
  const stones: React.ReactNode[] = [];
  let cx = 0, row = 0;
  for (let i = 0; i < 400 && row < 3; i++) {
    const sw = (26 + rnd(`${seed}w${i}`) * 34) * s, sh = (18 + rnd(`${seed}h${i}`) * 8) * s;
    stones.push(<rect key={i} x={x + cx} y={y - (row + 1) * 22 * s} width={sw - 3} height={sh} rx={7 * s} fill={mix(col, '#8A7A5A', rnd(`${seed}c${i}`) * 0.5)} stroke={INK} strokeWidth={2} strokeOpacity={0.55} />);
    cx += sw;
    if (cx > w) { cx = -rnd(`${seed}o${row}`) * 20 * s; row++; }
  }
  return <g>{stones}</g>;
};

/* =============================== Herod's Temple seen from the Mount of Olives (the sanctuary faces EAST, toward us) =============================== */
const FAC_BLOCKS: [number, number, number, number][] = []; // x, y, w, h of the sanctuary facade blocks (collapse)
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) FAC_BLOCKS.push([-70 + c * 60, -420 + r * 65, 60, 65]);
/** fire 0..1 (AD 70 burning), collapse 0..1 (the sanctuary falls block by block, dust rises), gold glints. Local units: platform
    top at y = -160, ground at 0, ~1000 wide. */
export const TempleFar: React.FC<{x: number; y: number; s?: number; t: number; fire?: number; collapse?: number; haze?: string; night?: number}> =
  ({x, y, s = 1, t, fire = 0, collapse = 0, haze = '#C8B49A', night = 0}) => {
  const id = uidOf();
  const stone = mix('#E2D2AE', '#6A4A3A', night), stoneSh = mix('#B8A47E', '#3A2A26', night), white = mix('#F6F0E2', '#9A7A6A', night);
  const gold = '#E8BE48';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={8} /></filter>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={haze} stopOpacity={0.0} /><stop offset="1" stopColor={haze} stopOpacity={0.35} /></linearGradient></defs>
      {/* the city on the western hill behind (hazier) */}
      {Array.from({length: 26}).map((_, i) => {
        const bx = -560 + i * 44 + rnd(`tc${i}`) * 10, bh = 40 + rnd(`th${i}`) * 70;
        return <rect key={i} x={bx} y={-170 - bh - (i > 12 ? 30 : 0)} width={40} height={bh} fill={mix(mix('#D8C6A0', haze, 0.55), '#4A3030', night)} stroke={INK} strokeOpacity={0.25} strokeWidth={1.5} />;
      })}
      {/* Antonia fortress (NW corner, our right) */}
      <rect x={390} y={-300} width={110} height={140} fill={stoneSh} stroke={INK} strokeWidth={2.5} />
      {[390, 470].map((tx, i) => <rect key={i} x={tx} y={-350} width={30} height={60} fill={stone} stroke={INK} strokeWidth={2.5} />)}
      {/* the platform's east wall (Herodian ashlars) */}
      <rect x={-520} y={-160} width={1040} height={160} fill={stone} />
      <AshlarWall x={-520} y={-160} w={1040} h={160} style="herodian" course={22} col={stone} light="right" seed="tfe" grime={0.25} outline={1} tex={false} />
      <rect x={-520} y={-160} width={1040} height={160} fill="none" stroke={INK} strokeWidth={3} />
      {/* Solomon's Porch: a long colonnade along the top of the east wall */}
      <rect x={-500} y={-186} width={1000} height={10} fill={white} stroke={INK} strokeWidth={2} />
      {Array.from({length: 40}).map((_, i) => <rect key={i} x={-496 + i * 25} y={-176} width={6} height={16} fill={white} />)}
      <path d="M -506 -186 L -500 -198 L 500 -198 L 506 -186 Z" fill="#9A6A48" stroke={INK} strokeWidth={2} />
      {/* the Royal Stoa (south end, our left) seen end-on: higher nave with a clerestory */}
      <path d="M -520 -186 L -520 -262 L -470 -290 L -420 -262 L -420 -186 Z" fill={white} stroke={INK} strokeWidth={2.5} />
      {[-505, -485, -455, -435].map((cx, i) => <rect key={i} x={cx - 4} y={-250} width={8} height={56} fill={stoneSh} opacity={0.6} />)}
      {/* inner court walls and gates */}
      <rect x={-200} y={-232} width={420} height={46} fill={white} stroke={INK} strokeWidth={2.5} />
      <rect x={-12} y={-232} width={44} height={46} fill={mix('#C9A050', '#6A4030', night)} stroke={INK} strokeWidth={2} />
      {/* the sanctuary: white stone plated with gold, built of blocks so it can fall */}
      {FAC_BLOCKS.map(([bx, by, bw, bh], i) => {
        const row = Math.floor(i / 3), delay = (3 - row) * 0.12 + (i % 3) * 0.05;
        const k = cl((collapse - delay) / 0.5);
        const dir = (i % 3) - 1 || (i % 2 ? 1 : -1);
        const dy = k * k * (260 + row * 10), dx = k * dir * 70, rr = k * dir * 70;
        if (k >= 1) return null;
        return (
          <g key={i} transform={`translate(${bx + bw / 2 + dx} ${by + bh / 2 + dy}) rotate(${rr})`} opacity={1 - k * 0.6}>
            <rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} fill={row === 0 ? gold : white} stroke={INK} strokeWidth={2.5} />
            {row > 0 && <rect x={-bw / 2 + 4} y={-bh / 2 + 4} width={bw - 8} height={bh - 8} fill="none" stroke={stoneSh} strokeWidth={2} opacity={0.6} />}
            {i === 4 && <><rect x={-14} y={-bh / 2} width={28} height={bh} fill="#2A2016" /><path d={`M -24 ${-bh / 2 + 8} Q 0 ${-bh / 2 - 6} 24 ${-bh / 2 + 8}`} stroke={gold} strokeWidth={6} fill="none" /></>}
            {(i === 7 || i === 10) && <rect x={-14} y={-bh / 2} width={28} height={bh} fill="#2A2016" />}
            {(i === 7 || i === 10 || i === 4) && <><rect x={-20} y={-bh / 2} width={4} height={bh} fill={gold} /><rect x={16} y={-bh / 2} width={4} height={bh} fill={gold} /></>}
          </g>
        );
      })}
      {/* gold spikes on the roof (to keep birds off) */}
      {collapse < 0.15 && Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${-68 + i * 10} -420 l 2 -12 l 2 12`} fill={gold} stroke={INK} strokeWidth={0.8} />)}
      {/* sun glints moving across the gold */}
      {night < 0.5 && collapse < 0.2 && [0, 1, 2].map((i) => <circle key={i} cx={-60 + ((t * 40 + i * 60) % 180)} cy={-410 + i * 4} r={4} fill="#FFF8D8" opacity={0.8} />)}
      {/* AD 70: fire along the porticoes and in the sanctuary, smoke columns */}
      {fire > 0 && <g>
        <g style={{mixBlendMode: 'screen'}} opacity={fire}>
          <Glow x={20} y={-300} r={360} o={0.9} col="#FF7A2A" />
          <Glow x={-380} y={-200} r={220} o={0.7} col="#FF6A20" />
          <Glow x={300} y={-210} r={220} o={0.7} col="#FF6A20" />
        </g>
        {Array.from({length: 22}).map((_, i) => {
          const fx = -500 + i * 47 + rnd(`ff${i}`) * 20, base = i % 4 === 0 ? -232 : -186;
          const hgt = (24 + rnd(`fh${i}`) * 40 + Math.sin(t * 9 + i * 2.1) * 10) * cl(fire * 1.6 - rnd(`fd${i}`) * 0.6);
          if (hgt <= 2) return null;
          return <path key={i} d={`M ${fx - 12} ${base} Q ${fx - 10} ${base - hgt * 0.6} ${fx + Math.sin(t * 7 + i) * 6} ${base - hgt} Q ${fx + 10} ${base - hgt * 0.5} ${fx + 12} ${base} Z`} fill={i % 2 ? '#FFB43A' : '#FF7A22'} opacity={0.95} />;
        })}
        {Array.from({length: 5}).map((_, i) => {
          const sx = -380 + i * 190, hgt = 500 * fire;
          return <g key={`s${i}`} filter={`url(#${id}b)`} opacity={0.75 * fire}>
            {Array.from({length: 7}).map((__, k) => {
              const u = ((t * 0.18 + k / 7 + i * 0.13) % 1);
              return <circle key={k} cx={sx + u * 160 + Math.sin(u * 6 + i) * 30} cy={-200 - u * hgt} r={30 + u * 90} fill={mix('#3A3230', '#6A6460', u)} opacity={1 - u * 0.8} />;
            })}
          </g>;
        })}
      </g>}
      {/* the dust cloud when it falls */}
      {collapse > 0.05 && <g filter={`url(#${id}b)`} opacity={0.85 * cl(collapse * 2) * (1 - 0.3 * cl(collapse - 0.7))}>
        {Array.from({length: 10}).map((_, i) => <circle key={i} cx={-140 + i * 32 + Math.sin(i) * 20} cy={-200 - cl(collapse) * (60 + (i % 3) * 50)} r={50 + collapse * 70 + (i % 3) * 14} fill={mix('#C8B89A', '#6A5E54', fire)} />)}
      </g>}
      <rect x={-560} y={-520} width={1120} height={520} fill={`url(#${id}h)`} />
    </g>
  );
};

/* =============================== the outer court: money-changers' table, coins, dove cages =============================== */
type Coin = {x: number; y: number; vx: number; vy: number; col: string; spin: number};
const COINS: Coin[] = Array.from({length: 34}).map((_, i) => ({
  x: -120 + rnd(`cx${i}`) * 240, y: -134 - rnd(`cy${i}`) * 26, vx: 120 + rnd(`cv${i}`) * 520, vy: -420 - rnd(`cw${i}`) * 520,
  col: ['#E2B840', '#C8CCD2', '#C07A3E'][i % 3], spin: 6 + rnd(`cs${i}`) * 14,
}));
/** Side view of a money-changer's table (local units, floor y = 0, ~300 wide, top at y = -120). It tips over AWAY from Christ
    (pivoting on its far legs) from time `tipAt`; coins fly in arcs and land on the paving at y = floor. dir = 1 tips to the right. */
export const MoneyTable: React.FC<{x: number; y: number; s?: number; sx?: number; t: number; tipAt?: number; dir?: 1 | -1; slow?: [number, number]}> =
  ({x, y, s = 1, sx = 1, t, tipAt = 1e9, dir = 1, slow}) => {
  // time warp: 6 frames of slow motion at the top of the flip
  let tt = t - tipAt;
  if (slow && t > slow[0]) tt = (Math.min(t, slow[1]) - tipAt) - (Math.min(t, slow[1]) - slow[0]) * 0.65 + Math.max(0, t - slow[1]);
  const k = cl(tt / 0.5);
  // fully OVERTURNED in two steps (world units): tip over the far legs onto its side (0→90°), then over the top's corner onto its top (90→180°)
  const a = 180 * (k < 0.5 ? eio(k * 2) * 0.5 : 0.5 + 0.5 * eo((k - 0.5) * 2));
  const LX = 130 * s * sx, TX = 160 * s * sx, TH = 134 * s;
  const bounce = k >= 1 ? Math.sin(Math.min(1, (tt - 0.5) / 0.22) * Math.PI) * 4 * (1 - cl((tt - 0.5) / 0.22)) : 0;
  const rot = a <= 90 ? `rotate(${dir * a} ${dir * LX} 0)`
    : `rotate(${dir * (a - 90 + bounce)} ${dir * (LX + TH)} ${TX - LX}) rotate(${dir * 90} ${dir * LX} 0)`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={dir * (a > 90 ? LX + TH * 0.9 : 0)} cy={4} rx={190 * s * sx + 30} ry={16} fill="#000" opacity={0.25} />
      <g transform={rot}>
        <g transform={`scale(${s * sx} ${s})`}>
          {/* legs + stretcher */}
          {[-130, 130].map((lx) => <rect key={lx} x={lx - 9 / sx} y={-118} width={18 / sx} height={118} fill="#6A4A2C" stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />)}
          <rect x={-130} y={-50} width={260} height={10} fill="#5A3E24" stroke={INK} strokeWidth={3} vectorEffect="non-scaling-stroke" />
          {/* the top board: plank lines */}
          <rect x={-160} y={-134} width={320} height={20} rx={3} fill="#8A6038" stroke={INK} strokeWidth={4} vectorEffect="non-scaling-stroke" />
          <path d="M -150 -126 L 150 -126" stroke="#6A4628" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </g>
        {/* a small balance scale, a coin box and stacks of coins (not scaled sideways; gone once it tips) */}
        {tt < 0.08 && <g transform={`scale(${s})`}>
          <path d="M -40 -134 L -40 -190 M -70 -186 L -10 -186" stroke="#7A6A4A" strokeWidth={4} />
          <path d="M -76 -186 L -70 -160 L -64 -186 M -16 -186 L -10 -160 L -4 -186" stroke="#7A6A4A" strokeWidth={2} fill="none" />
          <path d="M -82 -160 Q -70 -150 -58 -160 Z M -22 -160 Q -10 -150 2 -160 Z" fill="#C9A050" stroke={INK} strokeWidth={2} />
          <rect x={30} y={-160} width={56} height={26} fill="#5A3E24" stroke={INK} strokeWidth={3} />
          {[[-80, 5], [-62, 3], [6, 6], [100 * sx - 10, 4]].map(([cx, n], i) => Array.from({length: n}).map((_, j) => <ellipse key={`${i}-${j}`} cx={cx} cy={-138 - j * 5} rx={11} ry={4} fill={['#E2B840', '#C8CCD2', '#C07A3E'][(i + j) % 3]} stroke={INK} strokeWidth={1.5} />))}
        </g>}
      </g>
      {/* coins fly once the table tips (ballistic, land on the paving) */}
      {tt > 0.06 && COINS.map((c, i) => {
        const u = tt - 0.06 - (i % 6) * 0.015;
        if (u <= 0) return null;
        const vx = dir * c.vx, g = 2200, c0x = c.x * sx * s, c0y = c.y * s;
        let cx = c0x + vx * u, cy = c0y + c.vy * u + 0.5 * g * u * u;
        const floorY = -4 - (i % 5) * 3;
        const landed = cy >= floorY;
        if (landed) { const tl = (-c.vy + Math.sqrt(c.vy * c.vy + 2 * g * (floorY - c0y))) / g; cx = c0x + vx * tl + dir * Math.min(1, (u - tl) * 4) * 30; cy = floorY; }
        const sq = landed ? 0.35 : Math.abs(Math.cos(u * c.spin));
        return <ellipse key={i} cx={cx} cy={cy} rx={10} ry={Math.max(2, 10 * sq)} fill={c.col} stroke={INK} strokeWidth={1.5} />;
      })}
    </g>
  );
};

/** a dove (side view, wing flapping); used for the dove sellers' birds and the birds over the court */
export const Dove: React.FC<{x: number; y: number; s?: number; t: number; flap?: number; dir?: 1 | -1; seed?: number}> = ({x, y, s = 1, t, flap = 1, dir = 1, seed = 0}) => {
  const w = Math.sin(t * 22 * flap + seed * 2) * flap;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <path d={`M -4 -2 Q -10 ${-28 * w - 6} -34 ${-36 * w - 4} Q -18 ${-10 * w} 6 -2 Z`} fill="#C8C4BC" stroke={INK} strokeWidth={2.5} />
      <path d="M -26 2 Q -6 -12 14 -6 Q 26 -10 30 -4 Q 26 2 16 4 Q -4 12 -26 2 Z" fill="#E6E2DA" stroke={INK} strokeWidth={2.5} />
      <path d="M -26 2 L -38 -4 L -36 8 Z" fill="#B8B4AC" stroke={INK} strokeWidth={2} />
      <circle cx={22} cy={-6} r={1.8} fill={INK} />
      <path d="M 30 -4 L 35 -2 L 30 -1" fill="#C07A6A" />
      <path d={`M 2 -2 Q 8 ${-22 * w - 8} 26 ${-30 * w - 6} Q 14 ${-8 * w} 12 -2 Z`} fill="#DAD6CE" stroke={INK} strokeWidth={2.5} />
    </g>
  );
};

/** a wicker dove cage on a crate; the door bursts open at `openAt` and the doves fly out up and away */
export const DoveCage: React.FC<{x: number; y: number; s?: number; t: number; openAt?: number; n?: number}> = ({x, y, s = 1, t, openAt = 1e9, n = 4}) => {
  const k = t - openAt;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-70} y={-50} width={140} height={50} fill="#7A5A36" stroke={INK} strokeWidth={4} />
      <path d="M -60 -50 Q -60 -150 0 -158 Q 60 -150 60 -50 Z" fill="#3A2A1C" opacity={0.35} />
      {Array.from({length: n}).map((_, i) => {
        const inside = k < i * 0.06;
        if (inside) return <Dove key={i} x={-34 + i * 22} y={-70 - (i % 2) * 26} s={0.9} t={t} flap={0.05} dir={i % 2 ? -1 : 1} seed={i} />;
        const u = k - i * 0.06;
        return <Dove key={i} x={-20 + i * 14 + u * (160 + i * 90) * (i % 2 ? -1 : 1)} y={-90 - u * (420 + i * 60) + Math.sin(u * 8 + i) * 12} s={0.9 + u * 0.3} t={t} flap={1.2} dir={i % 2 ? -1 : 1} seed={i} />;
      })}
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${-60 + i * 15} -50 Q ${-60 + i * 15 + (i - 4) * 2} -140 ${(i - 4) * 4} -156`} stroke="#B8945A" strokeWidth={4} fill="none" />)}
      <path d="M -60 -50 Q -60 -150 0 -158 Q 60 -150 60 -50" stroke={INK} strokeWidth={4} fill="none" />
      {[-110, -80].map((cy) => <path key={cy} d={`M -58 ${cy + 30} Q 0 ${cy + 10} 58 ${cy + 30}`} stroke="#9A784A" strokeWidth={5} fill="none" />)}
      {/* the door flaps open */}
      <g transform={`rotate(${k > 0 ? -lin(0, 110, k / 0.15) : 0} 20 -50)`}><rect x={20} y={-108} width={34} height={58} fill="none" stroke="#C8A468" strokeWidth={5} /></g>
    </g>
  );
};

/* =============================== Jeremiah's scroll (English rendering of the key lines; other lines as ink) =============================== */
export const JerScroll: React.FC<{x: number; y: number; s?: number; cols: {lines: string[]; key: number[]; hl: number[]; ref: string}[]; t: number; lamp?: number}> = ({x, y, s = 1, cols, t, lamp = 1}) => {
  const id = uidOf();
  const W = 620 * cols.length + 80;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8D6A8" /><stop offset="0.5" stopColor="#F2E4BC" /><stop offset="1" stopColor="#D8C292" /></linearGradient></defs>
      <rect x={0} y={0} width={W} height={720} fill={`url(#${id}p)`} stroke={INK} strokeWidth={5} />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${40 + i * (W / 7)} 0 l 0 720`} stroke="#C8B080" strokeWidth={2} opacity={0.5} />)}
      {cols.map((c, ci) => (
        <g key={ci} transform={`translate(${60 + ci * 620} 70)`}>
          <text x={0} y={0} fontFamily="'Cinzel', serif" fontWeight={900} fontSize={34} fill="#7A2A20">{c.ref}</text>
          {c.lines.map((ln, li) => {
            const ki = c.key.indexOf(li), isKey = ki >= 0;
            return (
              <g key={li}>
                {isKey && <rect x={-8} y={50 + li * 58} width={(ln.length * 18 + 16) * cl(c.hl[ki])} height={50} rx={6} fill="#F2C440" opacity={0.75} />}
                <text x={0} y={88 + li * 58} fontFamily="'EB Garamond', serif" fontStyle="italic" fontWeight={isKey ? 700 : 500} fontSize={isKey ? 40 : 36} fill={isKey ? INK : '#4A3A26'} opacity={isKey ? 1 : 0.75}>{ln}</text>
              </g>
            );
          })}
        </g>
      ))}
      {/* the two wooden rollers */}
      {[-30, W + 30].map((rx, i) => <g key={i}><rect x={rx - 26} y={-30} width={52} height={780} rx={20} fill="#C8B48A" stroke={INK} strokeWidth={5} /><rect x={rx - 12} y={-60} width={24} height={840} rx={10} fill="#6A4A2C" stroke={INK} strokeWidth={4} /></g>)}
      <rect x={-60} y={-60} width={W + 120} height={840} fill="#000" opacity={0.18 * (1 - lamp)} />
    </g>
  );
};

/* =============================== Solomon's Temple burning (586 BC) — symbolic, no people =============================== */
export const FirstTempleBurning: React.FC<{t: number; fire: number}> = ({t, fire}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#140606" /><stop offset="0.55" stopColor="#6A1A0E" /><stop offset="1" stopColor="#D2581E" /></linearGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={14} /></filter></defs>
      <rect x={0} y={0} width={1080} height={1920} fill={`url(#${id}s)`} />
      {/* smoke columns */}
      <g filter={`url(#${id}b)`}>
        {Array.from({length: 18}).map((_, i) => {
          const u = (t * 0.25 + i / 18) % 1;
          return <circle key={i} cx={420 + (i % 3) * 120 + Math.sin(u * 5 + i) * 60 + u * 120} cy={1000 - u * 900} r={80 + u * 160} fill={mix('#2A1410', '#4A2A24', u)} opacity={0.85 * (1 - u * 0.7)} />;
        })}
      </g>
      {/* the platform and the house: tall narrow, flat roof, side chambers (1 Kings 6), two bronze pillars in front (Jachin & Boaz) */}
      <rect x={140} y={1430} width={800} height={500} fill="#1A0C08" />
      <path d="M 140 1430 L 940 1430" stroke="#FF8A3A" strokeWidth={4} opacity={0.6} />
      <defs>
        <linearGradient id={`${id}st`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#3A1C12" /><stop offset="0.55" stopColor="#7A3A1E" /><stop offset="1" stopColor="#B4602A" /></linearGradient>
        <linearGradient id={`${id}st2`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2E160E" /><stop offset="0.6" stopColor="#5E2C16" /><stop offset="1" stopColor="#8E4A22" /></linearGradient>
        <linearGradient id={`${id}br`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2A160A" /><stop offset="0.45" stopColor="#7A4A1E" /><stop offset="0.8" stopColor="#E8963A" /><stop offset="1" stopColor="#5A3212" /></linearGradient>
      </defs>
      {/* side chambers (lower) and the tall house, stone lit orange from the burning roof; block courses */}
      <rect x={300} y={1180} width={480} height={250} fill={`url(#${id}st2)`} stroke="#0A0404" strokeWidth={6} />
      <rect x={400} y={860} width={280} height={570} fill={`url(#${id}st)`} stroke="#0A0404" strokeWidth={6} />
      {Array.from({length: 13}).map((_, r) => <path key={`c${r}`} d={`M 403 ${900 + r * 42} L 677 ${900 + r * 42}`} stroke="#1A0A06" strokeWidth={3} opacity={0.55} />)}
      {Array.from({length: 13}).map((_, r) => Array.from({length: 3}).map((__, c) => <path key={`v${r}-${c}`} d={`M ${430 + c * 90 + (r % 2) * 45} ${858 + r * 42} l 0 42`} stroke="#1A0A06" strokeWidth={3} opacity={0.45} />))}
      {Array.from({length: 5}).map((_, r) => <path key={`s${r}`} d={`M 303 ${1220 + r * 42} L 397 ${1220 + r * 42} M 683 ${1220 + r * 42} L 777 ${1220 + r * 42}`} stroke="#1A0A06" strokeWidth={3} opacity={0.5} />)}
      <path d="M 676 862 L 676 1428" stroke="#FFB04A" strokeWidth={5} opacity={0.55} />
      {/* soot climbing above the door and windows */}
      {[[540, 1240, 70, 180], [455, 950, 30, 90], [625, 950, 30, 90]].map(([sx, sy, sw, sh], i) => <ellipse key={`so${i}`} cx={sx} cy={sy - sh * 0.4} rx={sw} ry={sh} fill="#120604" opacity={0.45} filter={`url(#${id}b)`} />)}
      <rect x={500} y={1240} width={80} height={190} fill="#FF9A3A" opacity={0.85 + 0.15 * Math.sin(t * 13)} />
      {[[350, 1250], [440, 950], [610, 950], [710, 1250]].map(([wx, wy], i) => <rect key={i} x={wx} y={wy} width={30} height={60} fill="#FFB24A" opacity={0.7 + 0.3 * Math.sin(t * 11 + i)} />)}
      {/* Jachin and Boaz: two free-standing bronze pillars before the porch (1 Kings 7:15-22), bowl capitals with lily-work */}
      {[455, 625].map((px) => <g key={px}>
        <rect x={px - 20} y={1130} width={40} height={300} fill={`url(#${id}br)`} stroke="#0A0404" strokeWidth={5} />
        <path d={`M ${px - 36} 1132 Q ${px - 40} 1092 ${px} 1086 Q ${px + 40} 1092 ${px + 36} 1132 Z`} fill={`url(#${id}br)`} stroke="#0A0404" strokeWidth={5} />
        {[-22, -8, 8, 22].map((o) => <path key={o} d={`M ${px + o} 1128 q ${o * 0.15} -18 0 -34`} stroke="#3A1E0A" strokeWidth={3} fill="none" />)}
        <path d={`M ${px - 38} 1132 L ${px + 38} 1132`} stroke="#FFC060" strokeWidth={3} opacity={0.7} />
        <path d={`M ${px + 13} 1136 L ${px + 13} 1426`} stroke="#FFC060" strokeWidth={4} opacity={0.6 + 0.2 * Math.sin(t * 9 + px)} />
      </g>)}
      {/* embers rising */}
      {Array.from({length: 26}).map((_, i) => {
        const u = (t * (0.35 + rnd(`e${i}`) * 0.3) + rnd(`eo${i}`)) % 1;
        return <circle key={`em${i}`} cx={330 + rnd(`ex${i}`) * 420 + Math.sin(u * 7 + i) * 40} cy={1200 - u * 1000} r={3 + rnd(`er${i}`) * 4} fill="#FFC24A" opacity={(1 - u) * fire} />;
      })}
      {/* flames on the roof and from the windows */}
      {Array.from({length: 16}).map((_, i) => {
        const fx = 390 + i * 19, hgt = (90 + rnd(`ft${i}`) * 140 + Math.sin(t * 10 + i * 1.9) * 30) * fire;
        return <path key={i} d={`M ${fx - 22} 862 Q ${fx - 14} ${862 - hgt * 0.6} ${fx + Math.sin(t * 8 + i) * 12} ${862 - hgt} Q ${fx + 16} ${862 - hgt * 0.5} ${fx + 22} 862 Z`} fill={i % 2 ? '#FFC24A' : '#FF6A1E'} />;
      })}
      {Array.from({length: 12}).map((_, i) => {
        const fx = 310 + i * 40, hgt = (50 + rnd(`fs${i}`) * 80 + Math.sin(t * 12 + i) * 20) * fire;
        return <path key={`b${i}`} d={`M ${fx - 18} 1182 Q ${fx - 10} ${1182 - hgt * 0.6} ${fx + Math.sin(t * 9 + i) * 10} ${1182 - hgt} Q ${fx + 12} ${1182 - hgt * 0.5} ${fx + 18} 1182 Z`} fill={i % 2 ? '#FFB43A' : '#FF7A22'} />;
      })}
      <g style={{mixBlendMode: 'screen'}}><Glow x={540} y={900} r={520} o={0.8 * fire} col="#FF7A2A" /></g>
    </g>
  );
};

/* =============================== a close view of a Herodian wall: the top courses topple block by block =============================== */
/** blocks[i] falls at times[i] (seconds); each tips outward (toward the camera-right) and drops out of frame with a dust puff. */
export const WallTopple: React.FC<{t: number; times: number[]; fire?: number}> = ({t, times, fire = 1}) => {
  const id = uidOf();
  const rows = 5, bw = 380, bh = 190, y0 = 900;
  const blocks: React.ReactNode[] = [];
  const dust: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 4; c++) {
      const bx = c * bw + (r % 2 ? bw / 2 : 0) - 120, by = y0 + r * bh;
      const top = r === 0 || r === 1;
      const idx = top ? (r === 0 ? c : c + 6) : -1;
      const at = idx >= 0 && idx < times.length ? times[idx] : 1e9;
      const u = t - at;
      const k = cl(u / 0.9);
      const tip = u > 0 ? Math.min(1, u / 0.25) : 0;
      const tx = u > 0 ? u * 160 : 0, ty = u > 0 ? Math.max(0, u - 0.18) ** 2 * 2600 : 0;
      const rot = tip * 24 + Math.max(0, u - 0.25) * 60;
      blocks.push(
        <g key={`${r}-${c}`} transform={`translate(${bx + bw / 2 + tx} ${by + bh / 2 + ty}) rotate(${rot})`} opacity={k >= 1 ? 0 : 1}>
          <rect x={-bw / 2 + 3} y={-bh / 2 + 3} width={bw - 6} height={bh - 6} fill="#D6C29A" stroke={INK} strokeWidth={4} />
          {/* drafted margin + raised boss (Herodian) */}
          <rect x={-bw / 2 + 20} y={-bh / 2 + 18} width={bw - 40} height={bh - 36} fill="#E2D0AA" stroke="#A8946C" strokeWidth={3} />
          <path d={`M ${-bw / 2 + 20} ${bh / 2 - 18} L ${bw / 2 - 20} ${bh / 2 - 18} L ${bw / 2 - 20} ${-bh / 2 + 18}`} stroke="#9A8660" strokeWidth={5} fill="none" opacity={0.7} />
          <path d={`M ${-bw / 2 + 50} ${-bh / 2 + 40} l 30 6 m 80 30 l 24 -4 M ${bw / 2 - 90} ${bh / 2 - 50} l 26 -8`} stroke="#B8A47C" strokeWidth={3} opacity={0.6} />
          {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={-bw / 2 + 40 + ((r * 7 + c * 13 + k * 71) % (bw - 80))} cy={-bh / 2 + 30 + ((r * 11 + k * 37) % (bh - 60))} rx={8 + k * 3} ry={5 + k} fill="#9A8662" opacity={0.25} />)}
          <rect x={-bw / 2 + 3} y={bh / 2 - 24} width={bw - 6} height={21} fill="#5A4A36" opacity={0.25} />
        </g>,
      );
      if (u > 0.15 && u < 1.6) {
        dust.push(<circle key={`d${r}-${c}`} cx={bx + bw / 2 + 60} cy={by + bh} r={60 + u * 140} fill="#B8A88A" opacity={0.5 * (1 - u / 1.6)} />);
      }
    }
  }
  return (
    <g>
      <defs><filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={18} /></filter></defs>
      {blocks}
      <g filter={`url(#${id}b)`}>{dust}</g>
      <g style={{mixBlendMode: 'multiply'}}><rect x={0} y={0} width={1080} height={1920} fill="#C87A4A" opacity={0.25 * fire} /></g>
    </g>
  );
};

/* =============================== the outer court of the Temple (Court of the Gentiles at the Royal Stoa, looking north) =============================== */
export const TempleCourt: React.FC<{t: number; horizon?: number; sun?: number; children?: React.ReactNode; crowd?: React.ReactNode}> = ({t, horizon = 1080, sun = 1, children, crowd}) => {
  const id = uidOf();
  const H = horizon;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A86C8" /><stop offset="0.7" stopColor="#A8CCE8" /><stop offset="1" stopColor="#F2EAD6" /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#D8C8A6" /><stop offset="1" stopColor="#B8A47E" /></linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={H} fill={`url(#${id}s)`} />
      {/* the sanctuary across the court: white and gold, "like a snow-covered mountain" (Josephus) */}
      <g transform={`translate(560 ${H - 30})`}>
        <rect x={-330} y={-120} width={660} height={120} fill="#EDE4D0" stroke={INK} strokeWidth={3} />
        {Array.from({length: 22}).map((_, i) => <rect key={i} x={-324 + i * 30} y={-110} width={10} height={100} fill="#D8CCB0" />)}
        <rect x={-150} y={-560} width={300} height={440} fill="#F6F0E2" stroke={INK} strokeWidth={4} />
        <rect x={-150} y={-560} width={300} height={40} fill="#E8BE48" stroke={INK} strokeWidth={3} />
        {Array.from({length: 26}).map((_, i) => <path key={i} d={`M ${-146 + i * 11.6} -560 l 3 -16 l 3 16`} fill="#E8BE48" stroke={INK} strokeWidth={1} />)}
        <rect x={-48} y={-470} width={96} height={350} fill="#2E2418" stroke={INK} strokeWidth={3} />
        <rect x={-62} y={-484} width={124} height={14} fill="#E8BE48" stroke={INK} strokeWidth={2} />
        {[-62, 48].map((gx) => <rect key={gx} x={gx} y={-470} width={14} height={350} fill="#E8BE48" stroke={INK} strokeWidth={2} />)}
        {/* the golden vine over the porch */}
        <path d="M -40 -450 Q -20 -440 0 -452 Q 20 -464 40 -450" stroke="#E8BE48" strokeWidth={6} fill="none" />
        {[-30, -6, 18, 36].map((gx, i) => <circle key={i} cx={gx} cy={-440 + (i % 2) * 6} r={7} fill="#E8BE48" />)}
        <circle cx={-100 + ((t * 50) % 200)} cy={-546} r={5} fill="#FFFBE8" opacity={0.9} />
      </g>
      {/* the paving of the outer court in perspective */}
      <rect x={0} y={H} width={1080} height={1920 - H} fill={`url(#${id}f)`} />
      {Array.from({length: 14}).map((_, i) => { const yy = H + Math.pow(i / 13, 1.8) * (1920 - H); return <path key={i} d={`M 0 ${yy} L 1080 ${yy}`} stroke="#9A8662" strokeWidth={1 + i * 0.25} opacity={0.6} />; })}
      {Array.from({length: 17}).map((_, i) => <path key={`v${i}`} d={`M ${540 + (i - 8) * 30} ${H} L ${540 + (i - 8) * 260} 1920`} stroke="#9A8662" strokeWidth={2} opacity={0.5} />)}
      {crowd}
      {/* the Royal Stoa's Corinthian columns framing both sides, shaded (we stand inside its shade) */}
      {[[-30, 0.9], [150, 0.7], [930, 0.7], [1110, 0.9]].map(([cx, d], i) => <Column key={i} x={cx} yBase={1920} h={1920} d={110 * d} order="corinthian" col="#D8CCB0" light="right" outline={4} />)}
      <rect x={0} y={0} width={1080} height={120} fill="#5A4430" />
      <path d="M 0 120 L 1080 120" stroke={INK} strokeWidth={6} />
      {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 96} y={20} width={70} height={80} fill="#4A3624" stroke={INK} strokeWidth={2} />)}
      <rect x={0} y={0} width={1080} height={1920} fill="#2A1A10" opacity={0.08 * (1 - sun)} />
      {children}
    </g>
  );
};

/* =============================== market animals (Mark 11:15, John 2:14 "oxen and sheep and pigeons") ===============================
   Drawn in the cast's storybook style (ink outline, flat fill + ONE shadow tone), units = centimetres, feet on y = 0, facing
   +x; `ppm` = the plate's pixels per metre at the feet (groundScale × RIG_H / h). Researched looks: the Judean sheep is the
   fat-tailed (Awassi-type) breed — cream wool, brown face, long drooping ears, a broad fat tail; the cattle are small,
   short-horned, reddish-brown working oxen. Idle life always on (breathing, ear flicks, grazing); `startle` = the moment the
   table crashes: a 3-frame squash, a small hop (½gt²), head up, then they settle. */
const hop = (t: number, t0: number, h = 14) => {
  const k = t - t0;
  if (k < 0) return {y: 0, sq: Math.max(0, 1 - Math.abs(k) / 0.1) * 0.06};
  const T = Math.sqrt((2 * h) / 980) * 2;               // up + down at g = 9.8 m/s² (cm units)
  if (k > T) return {y: 0, sq: Math.max(0, 0.08 * (1 - (k - T) / 0.12))};
  const v0 = 980 * (T / 2);
  return {y: -(v0 * k - 490 * k * k), sq: 0};
};
export const Sheep: React.FC<{x: number; y: number; ppm: number; t: number; seed?: number; flip?: boolean; startle?: number; graze?: boolean; wool?: string; face?: string}> =
  ({x, y, ppm, t, seed = 1, flip = false, startle = 1e9, graze = false, wool = '#EDE3CC', face = '#6A4A32'}) => {
  const k = ppm / 100, ph = rnd(`sh${seed}`) * 6.28;
  const h = hop(t, startle + rnd(`shd${seed}`) * 0.18);
  const scared = cl((t - startle) / 0.15) * (1 - cl((t - startle - 1.6) / 0.8));
  const breathe = 1 + 0.012 * Math.sin(t * 2.6 + ph);
  const down = graze && scared < 0.1 ? 0.5 + 0.5 * Math.sin(t * 0.7 + ph) : 0;           // head to the ground and back
  const hx = 50, hy = lin(-74, -30, down) - 10 * scared;
  const ear = 8 * Math.sin(Math.max(0, Math.sin(t * 1.3 + ph * 2)) ** 8 * 6) - 14 * scared;
  const scal = (cx: number, cy: number, rx: number, ry: number, n: number) =>
    Array.from({length: n}).map((_, i) => { const a = (i / n) * Math.PI * 2; return `${i ? 'L' : 'M'} ${cx + Math.cos(a) * rx * (1 + 0.07 * Math.sin(i * 2.3 + seed))} ${cy + Math.sin(a) * ry * (1 + 0.07 * Math.cos(i * 1.7 + seed))}`; }).join(' ') + ' Z';
  const shade = mix(wool, '#8C7A5E', 0.38);
  return (
    <g transform={`translate(${x} ${y}) scale(${k * (flip ? -1 : 1)} ${k})`}>
      <ellipse cx={0} cy={0} rx={48} ry={7} fill="#000" opacity={0.22} />
      <g transform={`translate(0 ${h.y}) scale(${1 + h.sq} ${1 - h.sq})`}>
        {[-34, -22, 26, 38].map((lx, i) => <path key={i} d={`M ${lx} -42 L ${lx + (h.y < -1 ? (i < 2 ? -5 : 5) : 0)} 0`} stroke="#3A2C22" strokeWidth={5.5} strokeLinecap="round" />)}
        <g transform={`scale(1 ${breathe})`} style={{transformOrigin: '0px -40px'}}>
          <path d="M -52 -58 Q -66 -50 -60 -30 Q -52 -24 -46 -36 Z" fill={shade} stroke={INK} strokeWidth={2.2} />
          <path d={scal(0, -60, 54, 27, 22)} fill={wool} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
          <path d={scal(2, -48, 44, 12, 14)} fill={shade} opacity={0.55} />
        </g>
        <g transform={`translate(${hx} ${hy})`}>
          <path d="M -14 4 Q -6 -14 10 -12 Q 26 -8 26 4 Q 24 14 10 14 Q -6 16 -14 4 Z" fill={face} stroke={INK} strokeWidth={2.2} />
          <g transform={`rotate(${30 + ear} -4 -6)`}><path d="M -4 -6 Q -18 0 -22 16 Q -12 14 -2 2 Z" fill={mix(face, '#000', 0.2)} stroke={INK} strokeWidth={2} /></g>
          <circle cx={9} cy={-2} r={2} fill={INK} />
          <path d="M 22 6 Q 25 8 23 10" stroke={INK} strokeWidth={1.6} fill="none" />
          <path d={scal(-6, -12, 10, 6, 9)} fill={wool} stroke={INK} strokeWidth={1.8} />
        </g>
      </g>
    </g>
  );
};

export const Ox: React.FC<{x: number; y: number; ppm: number; t: number; seed?: number; flip?: boolean; startle?: number; hide?: string; rope?: [number, number]}> =
  ({x, y, ppm, t, seed = 2, flip = false, startle = 1e9, hide = '#8A4E2C', rope}) => {
  const k = ppm / 100, ph = rnd(`ox${seed}`) * 6.28;
  const scared = cl((t - startle) / 0.2) * (1 - cl((t - startle - 2.2) / 1.0));
  const back = -14 * eo(cl((t - startle) / 0.35)) * (1 - cl((t - startle - 2.0) / 1.2));          // a heavy step back
  const breathe = 1 + 0.01 * Math.sin(t * 1.9 + ph);
  const headY = lin(-96, -128, scared) + 3 * Math.sin(t * 0.8 + ph), headR = lin(18, -12, scared);
  const tail = 12 * Math.sin(t * 2.1 + ph) + 25 * scared * Math.sin(t * 9);
  const shade = mix(hide, '#2A160C', 0.35), light = mix(hide, '#E8C8A0', 0.35);
  return (
    <g transform={`translate(${x + back * k * (flip ? -1 : 1)} ${y}) scale(${k * (flip ? -1 : 1)} ${k})`}>
      <ellipse cx={0} cy={0} rx={92} ry={11} fill="#000" opacity={0.24} />
      <path d={`M -86 -112 Q ${-104 - tail * 0.4} -80 ${-98 - tail} -40`} stroke={INK} strokeWidth={4} fill="none" />
      <path d={`M ${-98 - tail} -40 l -4 14 l 8 0 z`} fill={shade} stroke={INK} strokeWidth={2} />
      {[[-66, 0], [-48, 1], [44, 0], [62, 1]].map(([lx, i]) => (
        <g key={lx}>
          <path d={`M ${lx} -70 L ${lx + (i ? 2 : -2)} -6`} stroke={i ? shade : hide} strokeWidth={15} strokeLinecap="round" />
          <path d={`M ${lx - 7} -2 L ${lx + 8} -2 L ${lx + 6} -10 L ${lx - 6} -10 Z`} fill="#2A1E16" stroke={INK} strokeWidth={2} />
        </g>
      ))}
      <g transform={`scale(1 ${breathe})`} style={{transformOrigin: '0px -90px'}}>
        <path d="M -92 -112 Q -96 -138 -70 -140 Q -20 -134 30 -144 Q 52 -158 70 -146 Q 86 -130 84 -104 Q 82 -84 74 -74 Q 70 -54 56 -58 Q 40 -66 20 -62 Q -20 -56 -54 -62 Q -84 -64 -90 -84 Z" fill={hide} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -70 -70 Q -10 -60 40 -66 Q 20 -80 -20 -80 Q -54 -80 -70 -70 Z" fill={shade} opacity={0.6} />
        <path d="M -40 -136 Q 10 -142 50 -144" stroke={light} strokeWidth={4} opacity={0.5} fill="none" />
      </g>
      <g transform={`translate(78 ${headY}) rotate(${headR})`}>
        <path d="M -4 -22 Q 10 -30 26 -22 Q 40 -8 42 14 Q 42 30 30 32 Q 16 34 8 22 Q -4 6 -4 -22 Z" fill={hide} stroke={INK} strokeWidth={2.8} />
        <path d="M 22 18 Q 40 16 42 26 Q 40 34 28 33 Q 18 30 22 18 Z" fill={light} stroke={INK} strokeWidth={2} />
        <path d="M -2 -18 Q -14 -34 -6 -44 Q -2 -34 6 -26" fill="#E8DCC0" stroke={INK} strokeWidth={2} />
        <path d="M 14 -24 Q 22 -40 34 -40 Q 26 -32 22 -22" fill="#E8DCC0" stroke={INK} strokeWidth={2} />
        <path d="M -4 -12 Q -20 -14 -24 -4 Q -12 -2 -2 -4 Z" fill={shade} stroke={INK} strokeWidth={2} />
        <ellipse cx={14} cy={-4} rx={3.2} ry={scared > 0.3 ? 4 : 3} fill={INK} />
        {scared > 0.3 && <circle cx={14} cy={-4} r={5.5} fill="none" stroke="#F4EEE2" strokeWidth={1.5} opacity={0.8} />}
      </g>
      {rope && <path d={`M 84 ${headY + 4} Q ${(84 + rope[0]) / 2} ${Math.max(headY + 4, rope[1]) + 18} ${rope[0]} ${rope[1]}`} stroke="#9A7A4E" strokeWidth={2.5} fill="none" />}
    </g>
  );
};

/** a wattle/plank pen hurdle seen side-on (units cm, base at y = 0), w long */
export const Hurdle: React.FC<{x: number; y: number; ppm: number; w?: number}> = ({x, y, ppm, w = 220}) => {
  const k = ppm / 100, posts = Math.max(2, Math.round(w / 70));
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {Array.from({length: posts + 1}).map((_, i) => <rect key={i} x={-w / 2 + (i * w) / posts - 4} y={-82} width={8} height={84} fill="#6A4A2C" stroke={INK} strokeWidth={2} />)}
      {[-68, -40, -14].map((ry) => <rect key={ry} x={-w / 2 - 6} y={ry} width={w + 12} height={9} rx={3} fill="#8A6A44" stroke={INK} strokeWidth={2} />)}
    </g>
  );
};
