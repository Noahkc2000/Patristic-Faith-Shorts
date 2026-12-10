import React from 'react';
import {random} from 'remotion';
import {uidOf} from '../props/Nature';
import {Flame} from '../moral/MoralProps';
import {Cypress} from '../moral/MoralBackgrounds';
import {Glow} from '../god2/God2Scenes';
import {FormShade, TexPath, TexRect} from '../components/Tex';

/* sack1204 v3 — detailed, textured set pieces (owner 2026-12-03: "make the animals and backgrounds way more realistic …
   utilize your abilities to the fullest"). Every surface gets a real texture (tools/make_textures.py) + light/shadow form. */
export const INK = '#1B1611';
const R = (s: string) => random(s);
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
type Pt = [number, number];
const pts = (a: Pt[]) => a.map(([x, y]) => `${x},${y}`).join(' ');
const pth = (a: Pt[], close = true) => 'M ' + a.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ') + (close ? ' Z' : '');

/** Gold three-bar cross (Orthodox, per channel rules). (x, y) = foot of the cross. */
export const ThreeBar: React.FC<{x: number; y: number; s?: number; col?: string; glow?: number}> = ({x, y, s = 1, col = '#E8C24A', glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round">
    {glow > 0 && <circle cx={0} cy={-34} r={30} fill="#FFE6A0" opacity={0.35 * glow} />}
    <path d="M 0 0 L 0 -66 M -9 -56 L 9 -56 M -16 -42 L 16 -42 M -12 -18 L 12 -26" stroke={INK} strokeWidth={9} fill="none" />
    <path d="M 0 0 L 0 -66 M -9 -56 L 9 -56 M -16 -42 L 16 -42 M -12 -18 L 12 -26" stroke={col} strokeWidth={5} fill="none" />
  </g>
);

/* ===================================== HAGIA SOPHIA (exterior, 1204: NO minarets) ===================================== */
/** Seen from the south-west. `sun` = side the light comes from. `burn` 0..1 = windows glow with fire, smoke rises. */
export const HagiaSophiaExt: React.FC<{cx: number; by: number; s: number; t: number; sun?: 1 | -1; dome?: 'lead' | 'gold'; burn?: number; haze?: number}> = ({cx, by, s, t, sun = 1, dome = 'lead', burn = 0, haze = 0}) => {
  const id = uidOf();
  const X = (x: number) => cx + x * s, Y = (y: number) => by + y * s;
  const P = (a: Pt[]) => pth(a.map(([x, y]) => [X(x), Y(y)] as Pt));
  const wall = '#D9B48E', wallSh = '#A87C62', buttress = '#C99E7C';
  const dl = dome === 'gold' ? ['#F6DE9A', '#C9A04A', '#7A5A24'] : ['#C8D0D6', '#8E989E', '#4E565C'];
  const win = burn > 0 ? '#FF9A40' : '#2E2228';
  const arc = (x0: number, x1: number, y0: number, h: number, n = 32): Pt[] => Array.from({length: n + 1}, (_, a) => [x0 + (x1 - x0) * (a / n), y0 - h * Math.sin((Math.PI * a) / n)]);
  // window rows: arched slots
  const winRow = (x0: number, x1: number, y: number, n: number, w: number, h: number, key: string) => Array.from({length: n}, (_, k) => {
    const x = x0 + ((k + 0.5) * (x1 - x0)) / n;
    return <path key={key + k} d={`M ${X(x - w / 2)} ${Y(y)} L ${X(x - w / 2)} ${Y(y - h + w / 2)} Q ${X(x)} ${Y(y - h - w * 0.15)} ${X(x + w / 2)} ${Y(y - h + w / 2)} L ${X(x + w / 2)} ${Y(y)} Z`} fill={win} opacity={burn > 0 ? 0.6 + 0.4 * Math.sin(t * 9 + k) * burn : 1} />;
  });
  const lowerWall = P([[-300, 0], [-300, -150], [300, -150], [300, 0]]);
  const tymp = P([[-150, -160], [-150, -300], ...arc(-150, 150, -300, 46).slice(1, -1), [150, -300], [150, -160]]);
  const drum = P([[-150, -322], [-150, -362], [150, -362], [150, -322]]);
  const domeP = P(arc(-156, 156, -360, 118));
  const quarter = (sx: number): Pt[] => Array.from({length: 17}, (_, a) => [sx * (150 + 140 * Math.sin((a * Math.PI) / 32)), -208 - 92 * Math.cos((a * Math.PI) / 32)] as Pt);
  const halfL = P([...quarter(-1), [-150, -208]]);
  const halfR = P([...quarter(1), [150, -208]]);
  const exL = P([[-300, -150], ...arc(-300, -200, -150, 52).slice(1, -1), [-200, -150]]);
  const exR = P([[200, -150], ...arc(200, 300, -150, 52).slice(1, -1), [300, -150]]);
  const lit = (x: number) => (Math.sign(x) === sun ? 0 : 0.28);
  return (
    <g strokeLinejoin="round">
      <defs>
        <radialGradient id={`${id}d`} cx={sun > 0 ? 0.68 : 0.32} cy="0.25" r="0.9"><stop offset="0" stopColor={dl[0]} /><stop offset="0.55" stopColor={dl[1]} /><stop offset="1" stopColor={dl[2]} /></radialGradient>
        <linearGradient id={`${id}w`} x1={sun > 0 ? 1 : 0} y1="0" x2={sun > 0 ? 0 : 1} y2="0"><stop offset="0" stopColor="#FFF4E0" stopOpacity={0.25} /><stop offset="1" stopColor="#000" stopOpacity={0.3} /></linearGradient>
      </defs>
      {/* lower body: aisles + galleries (plaster, brick bands, two window rows) */}
      <path d={lowerWall} fill={wall} stroke={INK} strokeWidth={3 * s} />
      <TexPath d={lowerWall} name="plaster" s={0.35 * s} blend="multiply" o={0.55} />
      {[-30, -70, -110].map((y, i) => <rect key={i} x={X(-300)} y={Y(y - 3)} width={600 * s} height={6 * s} fill="#A65A3C" opacity={0.75} />)}
      {winRow(-280, 280, -12, 18, 16, 34, 'a')}
      {winRow(-280, 280, -82, 18, 14, 30, 'b')}
      {/* exedrae half-domes + west narthex roofs */}
      {[exL, exR].map((d, i) => <g key={i}><path d={d} fill={`url(#${id}d)`} stroke={INK} strokeWidth={3 * s} /><path d={d} fill="#000" opacity={lit(i ? 1 : -1)} /></g>)}
      {/* massive buttress piers (brick, sloped tops) */}
      {[-262, -186, 152, 228].map((x, i) => {
        const d = P([[x, -150], [x, -268], [x + 18, -290], [x + 34, -290], [x + 34, -150]]);
        return (
          <g key={i}>
            <path d={d} fill={buttress} stroke={INK} strokeWidth={3 * s} />
            <TexPath d={d} name="brick_byz" s={0.16 * s} blend="multiply" o={0.55} />
            <path d={d} fill="#000" opacity={lit(x + 17) * 1.2} />
            <path d={`M ${X(x + 10)} ${Y(-240)} L ${X(x + 10)} ${Y(-256)} Q ${X(x + 17)} ${Y(-264)} ${X(x + 24)} ${Y(-256)} L ${X(x + 24)} ${Y(-240)} Z`} fill={win} />
          </g>
        );
      })}
      {/* half-domes east + west */}
      {[halfL, halfR].map((d, i) => (
        <g key={i}><path d={d} fill={`url(#${id}d)`} stroke={INK} strokeWidth={3 * s} /><path d={d} fill="#000" opacity={lit(i ? 1 : -1) * 0.8} />
          {Array.from({length: 6}, (_, k) => { const sx = i ? 1 : -1; const a = ((k + 1) / 7) * Math.PI * 0.5; return <path key={k} d={`M ${X(sx * 150)} ${Y(-298)} Q ${X(sx * (150 + 80 * Math.sin(a)))} ${Y(-300 + 10)} ${X(sx * (150 + 140 * Math.sin(a)))} ${Y(-208 - 92 * Math.cos(a) * 0.15)}`} stroke={dl[2]} strokeWidth={1.6 * s} fill="none" opacity={0.6} />; })}
        </g>
      ))}
      {/* south tympanum wall: big arch filled with a window grid */}
      <path d={tymp} fill={wall} stroke={INK} strokeWidth={3 * s} />
      <TexPath d={tymp} name="plaster" s={0.35 * s} blend="multiply" o={0.5} />
      {[0, 1, 2].map((r) => winRow(-120 + r * 10, 120 - r * 10, -184 - r * 40, 7 - r, 14, 28, 't' + r))}
      <path d={tymp} fill={`url(#${id}w)`} />
      {/* drum with 40 windows (≈20 visible) and little buttresses */}
      <path d={drum} fill={wallSh} stroke={INK} strokeWidth={3 * s} />
      {Array.from({length: 20}, (_, k) => {
        const u = (k + 0.5) / 20, x = -150 + 300 * u, w = 10 * Math.sin(Math.PI * u) + 3;
        return <rect key={k} x={X(x - w / 2)} y={Y(-356)} width={w * s} height={26 * s} rx={w * s * 0.45} fill={burn > 0 ? '#FFB060' : '#FFF0C8'} opacity={burn > 0 ? 0.9 : 0.5 + 0.3 * u * (sun > 0 ? 1 : 0)} />;
      })}
      <path d={drum} fill={`url(#${id}w)`} />
      {/* the great shallow dome: lead sheets, 40 ribs, light from the sun side */}
      <path d={domeP} fill={`url(#${id}d)`} stroke={INK} strokeWidth={3.5 * s} />
      {Array.from({length: 19}, (_, k) => {
        const u = (k + 1) / 20, xb = -156 + 312 * u;
        return <path key={k} d={`M ${X(xb)} ${Y(-361)} Q ${X(xb * 0.55)} ${Y(-360 - 118 * Math.sin(Math.PI * u) * 0.95)} ${X(0)} ${Y(-476)}`} stroke={dl[2]} strokeWidth={1.4 * s} fill="none" opacity={0.55} />;
      })}
      <path d={P(arc(-150, 150, -362, 8))} fill="none" stroke={dl[0]} strokeWidth={3 * s} opacity={0.7} />
      <ThreeBar x={X(0)} y={Y(-476)} s={0.9 * s} glow={dome === 'gold' ? 0.6 : 0} />
      {haze > 0 && <path d={`M ${X(-320)} ${Y(10)} L ${X(-320)} ${Y(-500)} L ${X(320)} ${Y(-500)} L ${X(320)} ${Y(10)} Z`} fill="#E8D0C0" opacity={haze} />}
      {burn > 0 && [[-200, -150], [60, -300], [230, -150]].map(([x, y], i) => <Glow key={i} x={X(x)} y={Y(y)} r={110 * s} col="#FF7A2A" o={burn * (0.7 + 0.3 * Math.sin(t * 7 + i))} />)}
    </g>
  );
};

/* ===================================== CONSTANTINOPLE: houses, churches, walls ===================================== */
const House: React.FC<{x: number; y: number; w: number; h: number; s: number; seed: number; tone?: number; fire?: number; t: number}> = ({x, y, w, h, s, seed, tone = 0, fire = 0, t}) => {
  const wallC = ['#E2CBA8', '#D6B894', '#E8D6B8', '#CCAE8A', '#DCC2A0'][seed % 5];
  const roofH = h * 0.32;
  const body = `M ${x} ${y} L ${x} ${y - h} L ${x + w} ${y - h} L ${x + w} ${y} Z`;
  const roof = `M ${x - 6 * s} ${y - h} L ${x + w * 0.5} ${y - h - roofH} L ${x + w + 6 * s} ${y - h} Z`;
  const flat = seed % 4 === 0;
  const nw = Math.max(1, Math.round(w / (26 * s)));
  const burning = fire > 0 && R('hb' + seed) < 0.45;
  return (
    <g>
      <path d={body} fill={wallC} stroke={INK} strokeWidth={2 * s} />
      <TexPath d={body} name="plaster" s={0.18 * s} blend="multiply" o={0.6} />
      <path d={`M ${x + w * 0.62} ${y} L ${x + w * 0.62} ${y - h} L ${x + w} ${y - h} L ${x + w} ${y} Z`} fill="#000" opacity={0.18} />
      {!flat && <><path d={roof} fill="#B4583A" stroke={INK} strokeWidth={2 * s} /><TexPath d={roof} name="roof" s={0.1 * s} blend="multiply" o={0.8} /><path d={`M ${x + w * 0.5} ${y - h - roofH} L ${x + w + 6 * s} ${y - h} L ${x + w * 0.5} ${y - h} Z`} fill="#000" opacity={0.22} /></>}
      {flat && <path d={`M ${x - 3 * s} ${y - h} L ${x + w + 3 * s} ${y - h} L ${x + w + 3 * s} ${y - h - 5 * s} L ${x - 3 * s} ${y - h - 5 * s} Z`} fill="#C8AA86" stroke={INK} strokeWidth={1.5 * s} />}
      {Array.from({length: nw}, (_, k) => [0.32, 0.66].map((fy, j) => {
        const wx = x + ((k + 0.5) * w) / nw, wy = y - h * fy;
        const glowW = fire > 0 && R('hw' + seed + k + j) < 0.5;
        return <path key={k + '-' + j} d={`M ${wx - 4 * s} ${wy + 7 * s} L ${wx - 4 * s} ${wy - 4 * s} Q ${wx} ${wy - 9 * s} ${wx + 4 * s} ${wy - 4 * s} L ${wx + 4 * s} ${wy + 7 * s} Z`} fill={glowW ? '#FF9A40' : '#3A2A26'} opacity={glowW ? 0.6 + 0.4 * Math.sin(t * 8 + k + seed) : 0.9} />;
      }))}
      {seed % 3 === 1 && <path d={`M ${x + w * 0.2} ${y - h * 0.5} L ${x + w * 0.8} ${y - h * 0.5} L ${x + w * 0.8} ${y - h * 0.44} L ${x + w * 0.2} ${y - h * 0.44} Z`} fill="#6A4428" stroke={INK} strokeWidth={1.2 * s} />}
      {tone > 0 && <path d={`M ${x - 8} ${y + 2} L ${x - 8} ${y - h - roofH - 4} L ${x + w + 8} ${y - h - roofH - 4} L ${x + w + 8} ${y + 2} Z`} fill="#C9B6C2" opacity={tone} />}
      {burning && <><Glow x={x + w / 2} y={y - h} r={w * 1.2} col="#FF6A1A" o={fire} /><Flame x={x + w * 0.35} y={y - h - (flat ? 4 : roofH * 0.4)} s={(0.9 + R('hf' + seed)) * s * fire} t={t} seed={seed} glow={0.3} /><Flame x={x + w * 0.7} y={y - h - (flat ? 4 : roofH * 0.2)} s={(0.6 + R('hg' + seed)) * s * fire} t={t + 0.3} seed={seed + 3} glow={0.2} /></>}
    </g>
  );
};
/** Small cross-in-square church: walls, drum with windows, dome, three-bar cross. */
const SmallChurch: React.FC<{x: number; y: number; s: number; t: number; fire?: number; tone?: number}> = ({x, y, s, t, fire = 0, tone = 0}) => {
  const id = uidOf();
  const body = `M ${x - 60 * s} ${y} L ${x - 60 * s} ${y - 70 * s} L ${x + 60 * s} ${y - 70 * s} L ${x + 60 * s} ${y} Z`;
  return (
    <g>
      <defs><radialGradient id={`${id}d`} cx="0.65" cy="0.3" r="0.9"><stop offset="0" stopColor="#C8D0D6" /><stop offset="1" stopColor="#5E666C" /></radialGradient></defs>
      <path d={body} fill="#D2A882" stroke={INK} strokeWidth={2.2 * s} />
      <TexPath d={body} name="brick_byz" s={0.1 * s} blend="multiply" o={0.6} />
      <path d={`M ${x - 64 * s} ${y - 70 * s} L ${x} ${y - 96 * s} L ${x + 64 * s} ${y - 70 * s} Z`} fill="#B4583A" stroke={INK} strokeWidth={2 * s} />
      <rect x={x - 24 * s} y={y - 128 * s} width={48 * s} height={36 * s} fill="#C99E7C" stroke={INK} strokeWidth={2 * s} />
      {[-14, 0, 14].map((dx, i) => <rect key={i} x={x + (dx - 3) * s} y={y - 122 * s} width={6 * s} height={18 * s} rx={3 * s} fill={fire ? '#FF9A40' : '#2E2228'} />)}
      <path d={`M ${x - 28 * s} ${y - 126 * s} Q ${x} ${y - 178 * s} ${x + 28 * s} ${y - 126 * s} Z`} fill={`url(#${id}d)`} stroke={INK} strokeWidth={2.2 * s} />
      <ThreeBar x={x} y={y - 160 * s} s={0.55 * s} />
      {[-36, 36].map((dx, i) => <path key={i} d={`M ${x + (dx - 8) * s} ${y - 8 * s} L ${x + (dx - 8) * s} ${y - 38 * s} Q ${x + dx * s} ${y - 48 * s} ${x + (dx + 8) * s} ${y - 38 * s} L ${x + (dx + 8) * s} ${y - 8 * s} Z`} fill="#2E2228" />)}
      {tone > 0 && <path d={`M ${x - 70 * s} ${y + 2} L ${x - 70 * s} ${y - 180 * s} L ${x + 70 * s} ${y - 180 * s} L ${x + 70 * s} ${y + 2} Z`} fill="#C9B6C2" opacity={tone} />}
    </g>
  );
};
/** A row of the city: houses, churches, cypresses, deterministic. `tone` = atmospheric haze for far rows. */
export const CityRow: React.FC<{y: number; s: number; t: number; seed: string; x0?: number; x1?: number; tone?: number; fire?: number; churches?: number[]}> = ({y, s, t, seed, x0 = -120, x1 = 1200, tone = 0, fire = 0, churches = []}) => {
  const items: React.ReactNode[] = [];
  let x = x0, k = 0;
  while (x < x1) {
    const w = (40 + R(seed + 'w' + k) * 50) * s, h = (36 + R(seed + 'h' + k) * 46) * s;
    const dy = (R(seed + 'y' + k) - 0.5) * 14 * s;
    items.push(<House key={'h' + k} x={x} y={y + dy} w={w} h={h} s={s} seed={Math.floor(R(seed + 's' + k) * 1000)} tone={tone} fire={fire} t={t} />);
    if (R(seed + 'c' + k) < 0.18) items.push(<Cypress key={'c' + k} x={x + w + 4 * s} y={y + dy + 4} h={(90 + R(seed + 'ch' + k) * 60) * s} t={t} seed={k} />);
    x += w + (R(seed + 'g' + k) * 8 - 2) * s;
    k++;
  }
  return <g>{items}{churches.map((cx, i) => <SmallChurch key={'ch' + i} x={cx} y={y + 6 * s} s={s * 1.05} t={t} fire={fire} tone={tone} />)}</g>;
};
/** The Theodosian land walls: inner tall wall + outer wall with square towers, brick bands, crenellations. */
export const LandWalls: React.FC<{y: number; s: number; t: number; fire?: number}> = ({y, s, t, fire = 0}) => {
  const wallD = `M -150 ${y} L -150 ${y - 70 * s} L 1230 ${y - 70 * s} L 1230 ${y} Z`;
  const towers = Array.from({length: 7}, (_, k) => -60 + k * 200);
  return (
    <g>
      <path d={wallD} fill="#B8A486" stroke={INK} strokeWidth={3} />
      <TexPath d={wallD} name="stone_ashlar" s={0.22 * s} blend="multiply" o={0.75} />
      {[0.35, 0.7].map((f, i) => <rect key={i} x={-150} y={y - 70 * s * f - 4 * s} width={1380} height={8 * s} fill="#A4553A" opacity={0.8} />)}
      {Array.from({length: 70}, (_, k) => <rect key={k} x={-150 + k * 20} y={y - 82 * s} width={12} height={13 * s} fill="#A8947A" stroke={INK} strokeWidth={1.5} />)}
      {towers.map((tx, i) => {
        const d = `M ${tx - 34 * s} ${y + 4} L ${tx - 34 * s} ${y - 130 * s} L ${tx + 34 * s} ${y - 130 * s} L ${tx + 34 * s} ${y + 4} Z`;
        return (
          <g key={i}>
            <path d={d} fill="#C2AE8E" stroke={INK} strokeWidth={3} />
            <TexPath d={d} name="stone_ashlar" s={0.2 * s} blend="multiply" o={0.75} />
            {[0.3, 0.62].map((f, j) => <rect key={j} x={tx - 34 * s} y={y - 130 * s * f} width={68 * s} height={7 * s} fill="#A4553A" opacity={0.85} />)}
            <path d={`M ${tx + 8 * s} ${y + 4} L ${tx + 8 * s} ${y - 130 * s} L ${tx + 34 * s} ${y - 130 * s} L ${tx + 34 * s} ${y + 4} Z`} fill="#000" opacity={0.2} />
            {[-24, -8, 8, 24].map((dx, j) => <rect key={j} x={tx + (dx - 6) * s} y={y - 144 * s} width={12 * s} height={15 * s} fill="#B09A7C" stroke={INK} strokeWidth={1.5} />)}
            <path d={`M ${tx - 6 * s} ${y - 70 * s} L ${tx - 6 * s} ${y - 92 * s} Q ${tx} ${y - 100 * s} ${tx + 6 * s} ${y - 92 * s} L ${tx + 6 * s} ${y - 70 * s} Z`} fill={fire ? '#FF9A40' : '#2A2020'} />
            {fire > 0 && i % 2 === 0 && <><Glow x={tx} y={y - 140 * s} r={120 * s} col="#FF6A1A" o={fire} /><Flame x={tx} y={y - 140 * s} s={1.6 * s * fire} t={t} seed={i * 5} glow={0.3} /></>}
          </g>
        );
      })}
    </g>
  );
};
/** Tall smoke column (soft, billowing, leaning with the wind). */
export const SmokeColumn: React.FC<{x: number; y: number; t: number; s?: number; col?: string; o?: number; seed?: number; lean?: number; h?: number; lit?: string}> = ({x, y, t, s = 1, col = '#2A2224', o = 0.6, seed = 0, lean = -0.35, h = 900, lit = '#B8582A'}) => {
  const id = uidOf();
  const puffs = Array.from({length: 26}, (_, i) => {
    const u = ((t * 0.07 + i / 26 + R('sc' + seed + i) * 0.04) % 1);
    const yy = y - u * h * s, xx = x + lean * Math.pow(u, 1.4) * h * s + Math.sin(t * 0.6 + i * 1.7 + seed) * 22 * s * (0.3 + u);
    const r = (34 + u * 190) * s * (0.8 + 0.4 * R('sr' + seed + i));
    return {u, xx, yy, r, a: o * Math.min(1, u * 5) * Math.pow(1 - u, 0.8) * (0.7 + 0.3 * R('so' + seed + i))};
  });
  return (
    <g>
      <defs><filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={14 * s} /></filter></defs>
      <g filter={`url(#${id}b)`}>
        {puffs.map((p, i) => <ellipse key={i} cx={p.xx} cy={p.yy} rx={p.r} ry={p.r * 0.8} fill={col} opacity={p.a} />)}
        {puffs.filter((p) => p.u < 0.35).map((p, i) => <ellipse key={'l' + i} cx={p.xx} cy={p.yy + p.r * 0.35} rx={p.r * 0.7} ry={p.r * 0.4} fill={lit} opacity={p.a * 0.6 * (1 - p.u / 0.35)} />)}
      </g>
    </g>
  );
};

/* ===================================== EQUINES: realistic horse + mule (side view, walk cycle) ===================================== */
type EquineProps = {x: number; y: number; s?: number; t: number; kind?: 'horse' | 'mule'; walk?: number /* speed px/s in world, 0 = standing */;
  coat?: string; shade?: string; mane?: string; flip?: boolean; pack?: boolean; packLoot?: boolean; caparison?: string; slip?: number; seed?: number; silhouette?: string};
/** Side view, facing LEFT (flip = facing right). Walks with a 4-beat gait whose planted hooves stay fixed on the ground. */
export const Equine: React.FC<EquineProps> = ({x, y, s = 1, t, kind = 'horse', walk = 0, coat, shade, mane, flip, pack, packLoot = true, caparison, slip = 0, seed = 0, silhouette}) => {
  const id = uidOf();
  const mule = kind === 'mule';
  const C = silhouette ?? coat ?? (mule ? '#7A6450' : '#6E4A30');
  const Sh = silhouette ?? shade ?? (mule ? '#54443A' : '#4A3020');
  const M = silhouette ?? mane ?? (mule ? '#3A2E26' : '#2A1C14');
  const Tp = mule ? 1.05 : 1.1;
  const ph = walk > 0 ? t / Tp + seed * 0.13 : 0;
  const A = walk > 0 ? (walk / s) * 0.6 * Tp / 2 : 0;
  const bob = walk > 0 ? Math.sin(ph * Math.PI * 4) * 3 : Math.sin(t * 1.4 + seed) * 1.2;
  // hoof offset for a leg with phase offset o
  const hoof = (o: number): Pt => {
    if (walk <= 0) return [0, 0];
    const u = ((ph + o) % 1 + 1) % 1;
    if (u < 0.62) return [-A + 2 * A * (u / 0.62), 0];
    const w = (u - 0.62) / 0.38;
    const e = w * w * (3 - 2 * w);
    return [A - 2 * A * e, -26 * Math.sin(Math.PI * w)];
  };
  // 2-bone leg: top attach (tx,ty), hoof at (hx,hy); joint bends forward (front, toward -x) or backward (hind)
  const leg = (tx: number, ty: number, hx: number, hy: number, front: boolean, col: string, key: string) => {
    const L1 = front ? 92 : 96, L2 = front ? 96 : 100;
    const dx = hx - tx, dy = hy - ty, d = Math.min(Math.hypot(dx, dy), L1 + L2 - 1);
    const a = Math.atan2(dy, dx), c = Math.acos(cl((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
    const sg = front ? 1 : -1;
    const jx = tx + L1 * Math.cos(a + sg * c), jy = ty + L1 * Math.sin(a + sg * c);
    const w0 = front ? 30 : 40, w1 = 13;
    const seg = (x0: number, y0: number, x1: number, y1: number, a0: number, a1: number) => {
      const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l;
      return `M ${x0 + nx * a0} ${y0 + ny * a0} L ${x1 + nx * a1} ${y1 + ny * a1} L ${x1 - nx * a1} ${y1 - ny * a1} L ${x0 - nx * a0} ${y0 - ny * a0} Z`;
    };
    return (
      <g key={key}>
        <path d={seg(tx, ty, jx, jy, w0, front ? 15 : 17)} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d={seg(jx, jy, hx, hy - 20, front ? 13 : 14, w1)} fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={jx} cy={jy} r={front ? 15 : 17} fill={col} stroke={INK} strokeWidth={4} />
        <path d={`M ${jx - 12} ${jy} L ${jx + 12} ${jy}`} stroke={col} strokeWidth={14} />
        <ellipse cx={hx} cy={hy - 22} rx={14} ry={11} fill={col} stroke={INK} strokeWidth={3.5} />
        <path d={`M ${hx - 15} ${hy - 16} L ${hx + 13} ${hy - 16} L ${hx + 17} ${hy} L ${hx - 19} ${hy} Z`} fill="#2A2018" stroke={INK} strokeWidth={3.5} />
      </g>
    );
  };
  const by = -10 + bob;
  // planted positions (body frame): front legs under the chest, hind under the croup
  const legs: [number, number, number, boolean, boolean][] = [ // attachX, attachY, phase, front, far
    [-92, -150, 0.5, true, true], [118, -150, 0.25, false, true], [-108, -146, 0.0, true, false], [132, -146, 0.75, false, false]];
  const slipF = slip > 0 ? [-60 * slip, 0] : [0, 0];
  const body = `M -128 ${-182 + by} C -142 ${-250 + by} -92 ${-262 + by} -46 ${-256 + by} C 14 ${-248 + by} 84 ${-266 + by} 132 ${-256 + by} C 178 ${-246 + by} 186 ${-190 + by} 164 ${-150 + by} C 152 ${-122 + by} 120 ${-112 + by} 92 ${-120 + by} C 36 ${-104 + by} -40 ${-104 + by} -92 ${-118 + by} C -122 ${-124 + by} -138 ${-150 + by} -128 ${-182 + by} Z`;
  const nk = mule ? 0.9 : 1;
  const neck = `M -40 ${-252 + by} C -80 ${-300 + by} -${110 * nk} ${-330 * nk + by} -${146 * nk} ${-346 * nk + by} L -${178 * nk} ${-326 * nk + by} C -${152 * nk} ${-290 + by} -142 ${-232 + by} -128 ${-184 + by} Z`;
  const hx0 = -146 * nk, hy0 = -346 * nk + by;
  const head = `M ${hx0} ${hy0} C ${hx0 - 22} ${hy0 - 10} ${hx0 - 50} ${hy0 + 8} ${hx0 - 70} ${hy0 + 48} L ${hx0 - 86} ${hy0 + 80} C ${hx0 - 90} ${hy0 + 94} ${hx0 - 74} ${hy0 + 100} ${hx0 - 62} ${hy0 + 96} C ${hx0 - 44} ${hy0 + 88} ${hx0 - 34} ${hy0 + 56} ${hx0 - 30} ${hy0 + 20} Z`;
  const earL = mule ? 54 : 26;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF4E0" stopOpacity={silhouette ? 0 : 0.18} /><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={silhouette ? 0 : 0.35} /></linearGradient>
      </defs>
      <ellipse cx={10} cy={2} rx={190} ry={16} fill="#000" opacity={silhouette ? 0 : 0.28} />
      {/* far legs (darker) */}
      {legs.filter((l) => l[4]).map(([ax, ay, o, f], i) => { const [hx, hy] = hoof(o); return leg(ax, ay + by, ax + hx + (f ? -8 : 6), hy, f, Sh, 'f' + i); })}
      {/* tail */}
      {mule
        ? <path d={`M 170 ${-236 + by} Q ${196 + Math.sin(t * 2 + seed) * 6} ${-180 + by} ${190 + Math.sin(t * 2 + seed) * 10} ${-110 + by}`} stroke={C} strokeWidth={10} fill="none" />
        : <path d={`M 168 ${-238 + by} C ${210} ${-220 + by} ${214 + Math.sin(t * 1.8 + seed) * 8} ${-150 + by} ${200 + Math.sin(t * 1.8 + seed) * 14} ${-78 + by} L ${184 + Math.sin(t * 1.8 + seed) * 12} ${-80 + by} C ${190} ${-150 + by} ${178} ${-200 + by} ${160} ${-226 + by} Z`} fill={M} stroke={INK} strokeWidth={4} />}
      {mule && <path d={`M ${186 + Math.sin(t * 2 + seed) * 10} ${-122 + by} Q ${200 + Math.sin(t * 2 + seed) * 12} ${-96 + by} ${186 + Math.sin(t * 2 + seed) * 10} ${-80 + by} Q ${176} ${-100 + by} ${186 + Math.sin(t * 2 + seed) * 10} ${-122 + by} Z`} fill={M} stroke={INK} strokeWidth={3} />}
      {/* body + neck + head */}
      <path d={neck} fill={C} stroke={INK} strokeWidth={4.5} />
      <path d={body} fill={C} stroke={INK} strokeWidth={4.5} />
      {!silhouette && <path d={body} fill={`url(#${id}b)`} />}
      {!silhouette && <path d={neck} fill={`url(#${id}b)`} />}
      {!silhouette && <TexPath d={body} name="grime" s={0.25} blend="multiply" o={0.45} />}
      {/* muscle form lines: shoulder, ribs, hip, stifle */}
      {!silhouette && <g stroke={Sh} strokeWidth={3} fill="none" opacity={0.75}>
        <path d={`M -70 ${-238 + by} Q -98 ${-196 + by} -86 ${-150 + by}`} /><path d={`M 96 ${-246 + by} Q 140 ${-210 + by} 124 ${-150 + by}`} />
        <path d={`M -20 ${-160 + by} Q 20 ${-150 + by} 60 ${-160 + by}`} opacity={0.5} /><path d={`M 140 ${-200 + by} Q 160 ${-170 + by} 150 ${-140 + by}`} />
        <path d={`M -112 ${-200 + by} Q -100 ${-260 + by} -${130 * nk} ${-320 * nk + by}`} opacity={0.6} />
      </g>}
      <path d={head} fill={C} stroke={INK} strokeWidth={4.5} />
      {!silhouette && <path d={`M ${hx0 - 46} ${hy0 + 40} L ${hx0 - 82} ${hy0 + 84}`} stroke={Sh} strokeWidth={3} opacity={0.7} />}
      {/* ears */}
      {[0, 1].map((k) => <path key={k} d={`M ${hx0 + 6 - k * 10} ${hy0 + 2} Q ${hx0 + 2 - k * 12 + Math.sin(t * 1.3 + k + seed) * 3} ${hy0 - earL * 0.7} ${hx0 + 10 - k * 14 + Math.sin(t * 1.3 + k + seed) * 4} ${hy0 - earL} Q ${hx0 + 16 - k * 10} ${hy0 - earL * 0.5} ${hx0 + 14 - k * 10} ${hy0 + 4} Z`} fill={k ? Sh : C} stroke={INK} strokeWidth={3.5} />)}
      {/* mane */}
      {mule
        ? <path d={`M ${hx0 + 10} ${hy0 + 2} ${Array.from({length: 12}, (_, k) => { const u = k / 11; return `L ${hx0 + 10 + u * (100 - hx0 - 60)} ${hy0 + u * (70 - by * 0) + -10 - (k % 2) * 10}`; }).join(' ')} L -40 ${-250 + by} Z`} fill={M} stroke={INK} strokeWidth={3} />
        : <path d={`M ${hx0 + 4} ${hy0} C ${hx0 + 40} ${hy0 + 4} ${-70} ${-300 + by} ${-38} ${-252 + by} C ${-40} ${-220 + by} ${-64 + Math.sin(t * 2 + seed) * 6} ${-230 + by} ${-90} ${-250 + by} C ${-110} ${-280 + by} ${hx0 + 10} ${hy0 + 40} ${hx0 - 4} ${hy0 + 22} Z`} fill={M} stroke={INK} strokeWidth={3.5} />}
      {/* eye, nostril, mouth */}
      {!silhouette && <><ellipse cx={hx0 - 30} cy={hy0 + 22} rx={6} ry={5} fill="#14100C" /><circle cx={hx0 - 32} cy={hy0 + 20} r={1.8} fill="#FFF" opacity={0.8} />
        <path d={`M ${hx0 - 78} ${hy0 + 82} q -4 -8 4 -10`} stroke={INK} strokeWidth={3} fill="none" /><path d={`M ${hx0 - 80} ${hy0 + 92} q 10 4 18 0`} stroke={INK} strokeWidth={2.5} fill="none" /></>}
      {/* halter / bridle */}
      {!silhouette && <g stroke="#3A2414" strokeWidth={5} fill="none"><path d={`M ${hx0 - 4} ${hy0 + 8} L ${hx0 - 60} ${hy0 + 78}`} /><path d={`M ${hx0 - 66} ${hy0 + 60} L ${hx0 - 40} ${hy0 + 84}`} /><path d={`M ${hx0 - 4} ${hy0 + 8} L ${hx0 - 40} ${hy0 + 84}`} /></g>}
      {/* near legs */}
      {legs.filter((l) => !l[4]).map(([ax, ay, o, f], i) => { const [hx, hy] = hoof(o); const sl = f && i === 0 ? slipF : [0, 0]; return leg(ax, ay + by, ax + hx + sl[0], hy + sl[1], f, C, 'n' + i); })}
      {caparison && <><path d={`M -120 ${-250 + by} C -40 ${-268 + by} 80 ${-270 + by} 160 ${-250 + by} L 170 ${-140 + by} Q 30 ${-120 + by} -126 ${-140 + by} Z`} fill={caparison} stroke={INK} strokeWidth={4} /><TexPath d={`M -120 ${-250 + by} C -40 ${-268 + by} 80 ${-270 + by} 160 ${-250 + by} L 170 ${-140 + by} Q 30 ${-120 + by} -126 ${-140 + by} Z`} name="cloth" s={0.3} blend="multiply" o={0.6} />
        <path d={`M 20 ${-250 + by} L 20 ${-150 + by} M -20 ${-206 + by} L 60 ${-206 + by}`} stroke="#B8231A" strokeWidth={16} /></>}
      {pack && <g>
        <path d={`M -60 ${-262 + by} Q 30 ${-290 + by} 120 ${-262 + by} L 112 ${-236 + by} Q 30 ${-258 + by} -52 ${-236 + by} Z`} fill="#6A4428" stroke={INK} strokeWidth={4} />
        {[[-40, '#A08A5E'], [70, '#9A845A']].map(([dx, c], i) => (
          <g key={i}>
            <path d={`M ${(dx as number) - 46} ${-250 + by} Q ${(dx as number) - 60} ${-150 + by} ${dx as number} ${-136 + by} Q ${(dx as number) + 60} ${-150 + by} ${(dx as number) + 46} ${-250 + by} Z`} fill={c as string} stroke={INK} strokeWidth={4} />
            <TexPath d={`M ${(dx as number) - 46} ${-250 + by} Q ${(dx as number) - 60} ${-150 + by} ${dx as number} ${-136 + by} Q ${(dx as number) + 60} ${-150 + by} ${(dx as number) + 46} ${-250 + by} Z`} name="cloth" s={0.25} blend="multiply" o={0.7} />
            <path d={`M ${(dx as number) - 30} ${-236 + by} Q ${dx as number} ${-226 + by} ${(dx as number) + 30} ${-236 + by}`} stroke="#3A2A1A" strokeWidth={4} fill="none" />
          </g>
        ))}
        {/* looted silver poking out: a chalice, a candlestick, a censer chain (packLoot, default on for the sack video) —
            off: a rolled sleeping mat strapped across the saddle instead (a family on the road, Joseph) */}
        {!packLoot && <g><rect x={-30} y={-290 + by} width={110} height={30} rx={15} fill="#8E7A5A" stroke={INK} strokeWidth={4} />
          <ellipse cx={80} cy={-275 + by} rx={9} ry={15} fill="#A8936C" stroke={INK} strokeWidth={3} />
          <path d={`M 0 ${-290 + by} L 0 ${-260 + by} M 50 ${-290 + by} L 50 ${-260 + by}`} stroke="#4A3420" strokeWidth={5} /></g>}
        {packLoot && <>
        <path d={`M -56 ${-262 + by} L -50 ${-300 + by} L -30 ${-300 + by} L -24 ${-262 + by} Z`} fill="#D6DCE0" stroke={INK} strokeWidth={3} />
        <ellipse cx={-40} cy={-300 + by} rx={14} ry={5} fill="#EEF2F4" stroke={INK} strokeWidth={2.5} />
        <path d={`M 84 ${-262 + by} L 92 ${-330 + by} M 80 ${-330 + by} L 104 ${-330 + by}`} stroke="#E0BE4A" strokeWidth={7} strokeLinecap="round" />
        <path d={`M 40 ${-264 + by} q 6 -24 18 -30 q 10 10 4 30`} fill="#C9A23A" stroke={INK} strokeWidth={3} /></>}
      </g>}
    </g>
  );
};

/* ===================================== WEAPONS (two-handed, held by the rig's hands) ===================================== */
/** Long Dane axe drawn from the lower hand (origin) toward/through the upper hand at (ux,uy) in rig units; head beyond it.
    Pass as `hold.l` (left arm draws first, so the right hand's fingers wrap over the haft). blade: +1/-1 which side. */
export const AxeHeld: React.FC<{ux: number; uy: number; blade?: 1 | -1; kind?: 'axe' | 'hammer'; blur?: number}> = ({ux, uy, blade = 1, kind = 'axe', blur = 0}) => {
  const l = Math.hypot(ux, uy) || 1, dx = ux / l, dy = uy / l, nx = -dy * blade, ny = dx * blade;
  const ex = ux + dx * 230, ey = uy + dy * 230, bx = -dx * 70, by = -dy * 70;
  const hx = ux + dx * 200, hy = uy + dy * 200;
  const head = kind === 'axe'
    ? `M ${hx - dx * 26 + nx * 10} ${hy - dy * 26 + ny * 10} L ${hx - dx * 54 + nx * 88} ${hy - dy * 54 + ny * 88} Q ${hx + nx * 112} ${hy + ny * 112} ${hx + dx * 58 + nx * 88} ${hy + dy * 58 + ny * 88} L ${hx + dx * 22 + nx * 10} ${hy + dy * 22 + ny * 10} L ${hx + dx * 22 - nx * 18} ${hy + dy * 22 - ny * 18} L ${hx - dx * 26 - nx * 18} ${hy - dy * 26 - ny * 18} Z`
    : `M ${hx - dx * 30 - nx * 60} ${hy - dy * 30 - ny * 60} L ${hx + dx * 30 - nx * 60} ${hy + dy * 30 - ny * 60} L ${hx + dx * 30 + nx * 60} ${hy + dy * 30 + ny * 60} L ${hx - dx * 30 + nx * 60} ${hy - dy * 30 + ny * 60} Z`;
  return (
    <g>
      {blur > 0 && <path d={`M ${hx} ${hy} L ${hx - nx * 140 * blur - dx * 30} ${hy - ny * 140 * blur - dy * 30}`} stroke="#E8ECEF" strokeWidth={70} strokeLinecap="round" opacity={0.18 * blur} />}
      <path d={`M ${bx} ${by} L ${ex} ${ey}`} stroke={INK} strokeWidth={22} strokeLinecap="round" />
      <path d={`M ${bx} ${by} L ${ex} ${ey}`} stroke="#7A5232" strokeWidth={13} strokeLinecap="round" />
      <path d={`M ${bx + nx * 3} ${by + ny * 3} L ${ex + nx * 3} ${ey + ny * 3}`} stroke="#A8784A" strokeWidth={4} strokeLinecap="round" />
      <path d={head} fill="#9AA2A8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {kind === 'axe' && <path d={`M ${hx - dx * 50 + nx * 84} ${hy - dy * 50 + ny * 84} Q ${hx + nx * 106} ${hy + ny * 106} ${hx + dx * 54 + nx * 84} ${hy + dy * 54 + ny * 84}`} stroke="#E8ECEF" strokeWidth={6} fill="none" />}
      {kind === 'hammer' && <path d={`M ${hx - dx * 24 - nx * 50} ${hy - dy * 24 - ny * 50} L ${hx - dx * 24 + nx * 50} ${hy - dy * 24 + ny * 50}`} stroke="#D6DCE0" strokeWidth={6} />}
    </g>
  );
};

/* ===================================== LOOT DEBRIS (no people hurt; objects only) ===================================== */
export const Candlestick: React.FC<{x: number; y: number; s?: number; r?: number; col?: string}> = ({x, y, s = 1, r = 0, col = '#C9A23A'}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -40 0 L 40 0 L 26 -16 L 8 -22 L 6 -150 L 16 -158 L 16 -168 L -16 -168 L -16 -158 L -6 -150 L -8 -22 L -26 -16 Z" fill={col} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M -2 -150 L -2 -24" stroke="#FFF2C0" strokeWidth={3} opacity={0.6} />
    <ellipse cx={0} cy={-96} rx={12} ry={6} fill={col} stroke={INK} strokeWidth={3} />
  </g>
);
export const Chalice: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -26 0 L 26 0 L 10 -12 L 6 -40 Q 30 -50 32 -84 L -32 -84 Q -30 -50 -6 -40 L -10 -12 Z" fill="#E0BE4A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <ellipse cx={0} cy={-84} rx={32} ry={8} fill="#8A6420" stroke={INK} strokeWidth={3} />
    <circle cx={0} cy={-62} r={5} fill="#B8231A" stroke={INK} strokeWidth={2} />
    <path d="M -20 -78 Q -16 -54 -2 -46" stroke="#FFF2C0" strokeWidth={3} fill="none" opacity={0.6} />
  </g>
);
/** Broken hanging lamp ring (polykandelon) on the floor with its chain and glass cups, some smashed. */
export const BrokenLamp: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={120} ry={30} fill="none" stroke={INK} strokeWidth={14} />
    <ellipse cx={0} cy={0} rx={120} ry={30} fill="none" stroke="#B8902E" strokeWidth={8} />
    {Array.from({length: 7}, (_, k) => { const a = (k / 7) * Math.PI * 2; const cx = Math.cos(a) * 120, cy = Math.sin(a) * 30; return k % 3 === 0
      ? <path key={k} d={`M ${cx - 10} ${cy - 4} l 6 -14 l 4 10 l 6 -12 l 4 16 Z`} fill="#9FD0C8" stroke={INK} strokeWidth={2} opacity={0.85} />
      : <path key={k} d={`M ${cx - 12} ${cy - 18} L ${cx + 12} ${cy - 18} L ${cx + 6} ${cy + 4} L ${cx - 6} ${cy + 4} Z`} fill="#A8DCD2" stroke={INK} strokeWidth={2.5} opacity={0.9} />; })}
    <path d="M 0 -30 C 30 -60 10 -90 40 -120 C 60 -140 40 -170 70 -190" fill="none" stroke="#5A4A3A" strokeWidth={6} strokeDasharray="10 6" />
    {Array.from({length: 9}, (_, k) => <path key={'g' + k} d={`M ${-160 + R('bl' + k) * 320} ${20 + R('bm' + k) * 40} l 8 -6 l 6 8 Z`} fill="#BCE6DE" stroke={INK} strokeWidth={1.5} />)}
    <ellipse cx={30} cy={44} rx={60} ry={10} fill="#C8A040" opacity={0.35} />
  </g>
);
/** An icon panel lying on the floor, cracked, frame split (face mostly turned away — no holy face shown damaged). */
export const FallenIcon: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s} ${s * 0.45})`}>
    <rect x={-80} y={-110} width={160} height={220} fill="#6A4428" stroke={INK} strokeWidth={6} />
    <TexRect x={-80} y={-110} w={160} h={220} name="wood" s={0.4} blend="multiply" o={0.8} />
    <path d="M -80 -20 L -10 10 L 20 -40 L 80 -10" stroke={INK} strokeWidth={6} fill="none" />
    <path d="M -64 -94 L 64 -94 L 64 94 L -64 94 Z" fill="none" stroke="#8A6420" strokeWidth={8} opacity={0.8} />
  </g>
);
export const BrokenChair: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <path d="M -70 -10 L 60 -40 L 70 -20 L -60 10 Z" fill="#7A5232" />
    <path d="M 50 -36 L 90 -150 L 104 -146 L 68 -30 Z" fill="#6A4428" />
    <path d="M -50 0 L -60 60 M 40 -24 L 46 40" stroke="#5A3A20" strokeWidth={10} />
    <path d="M -120 40 L -40 30 L -36 42 L -116 54 Z" fill="#6A4428" />
  </g>
);
export const TornCurtain: React.FC<{x: number; y: number; h: number; t: number; col?: string; s?: number}> = ({x, y, h, t, col = '#7A1F1F', s = 1}) => {
  const w = Math.sin(t * 1.3) * 6;
  const d = `M ${x} ${y} L ${x + 150 * s} ${y} Q ${x + 156 * s + w} ${y + h * 0.4} ${x + 120 * s} ${y + h * 0.7} L ${x + 140 * s} ${y + h * 0.82} L ${x + 90 * s + w} ${y + h * 0.78} L ${x + 70 * s} ${y + h} L ${x + 40 * s} ${y + h * 0.86} Q ${x + 10 * s} ${y + h * 0.6} ${x} ${y + h * 0.5} Z`;
  return (
    <g>
      <path d={d} fill={col} stroke={INK} strokeWidth={4} />
      <TexPath d={d} name="cloth" s={0.3 * s} blend="multiply" o={0.7} />
      {[0.25, 0.5, 0.75].map((f, i) => <path key={i} d={`M ${x + 150 * s * f} ${y} Q ${x + 150 * s * f + w} ${y + h * 0.4} ${x + 130 * s * f} ${y + h * (0.6 + f * 0.2)}`} stroke="#000" strokeOpacity={0.25} strokeWidth={6} fill="none" />)}
      <path d={`M ${x} ${y + 10} L ${x + 150 * s} ${y + 10}`} stroke="#C9A23A" strokeWidth={8} />
    </g>
  );
};
/** Scatter of small loot debris on a floor band (coins, tesserae, wax drips, straw, pages, glass). */
export const FloorDebris: React.FC<{x0: number; x1: number; y0: number; y1: number; n?: number; seed?: string; straw?: boolean}> = ({x0, x1, y0, y1, n = 60, seed = 'fd', straw}) => (
  <g>
    {Array.from({length: n}, (_, k) => {
      const x = x0 + R(seed + 'x' + k) * (x1 - x0), y = y0 + R(seed + 'y' + k) * (y1 - y0), kind = Math.floor(R(seed + 'k' + k) * (straw ? 6 : 5));
      const sz = 0.6 + 0.8 * ((y - y0) / Math.max(1, y1 - y0));
      if (kind === 0) return <ellipse key={k} cx={x} cy={y} rx={9 * sz} ry={4 * sz} fill="#E0BE4A" stroke={INK} strokeWidth={1.5} />;
      if (kind === 1) return <rect key={k} x={x} y={y} width={8 * sz} height={8 * sz} transform={`rotate(${R(seed + 'r' + k) * 90} ${x} ${y})`} fill={['#C9A23A', '#2E5A88', '#B8231A', '#E8E0D0'][k % 4]} stroke={INK} strokeWidth={1} />;
      if (kind === 2) return <path key={k} d={`M ${x} ${y} l ${10 * sz} ${-5 * sz} l ${6 * sz} ${8 * sz} Z`} fill="#BCE6DE" stroke={INK} strokeWidth={1} />;
      if (kind === 3) return <ellipse key={k} cx={x} cy={y} rx={14 * sz} ry={5 * sz} fill="#EADBB4" opacity={0.8} />;
      if (kind === 4) return <path key={k} d={`M ${x} ${y} l ${34 * sz} ${-6 * sz} l ${4 * sz} ${14 * sz} l ${-32 * sz} ${6 * sz} Z`} fill="#E8DCC0" stroke={INK} strokeWidth={1.5} />;
      return <path key={k} d={`M ${x} ${y} l ${30 * sz} ${-8 * sz}`} stroke="#C8A85A" strokeWidth={3} />;
    })}
  </g>
);

/* ===================================== ATHENS (window view, 2001) ===================================== */
/** Daylight Athens seen through a window: the Acropolis rock with the Parthenon (ruined, columns, pediment), Erechtheion,
    Propylaea, olive trees on the slopes, white modern city blocks with balconies, Lycabettus with its white chapel. */
export const AthensView: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => {
  const id = uidOf();
  const X = (u: number) => x + u * w, Y = (v: number) => y + v * h;
  const rock = `M ${X(-0.05)} ${Y(0.72)} L ${X(0.08)} ${Y(0.6)} L ${X(0.14)} ${Y(0.5)} L ${X(0.22)} ${Y(0.47)} L ${X(0.62)} ${Y(0.46)} L ${X(0.72)} ${Y(0.49)} L ${X(0.8)} ${Y(0.58)} L ${X(0.9)} ${Y(0.66)} L ${X(1.05)} ${Y(0.72)} L ${X(1.05)} ${Y(1.05)} L ${X(-0.05)} ${Y(1.05)} Z`;
  const cliff = `M ${X(0.14)} ${Y(0.5)} L ${X(0.22)} ${Y(0.47)} L ${X(0.62)} ${Y(0.46)} L ${X(0.72)} ${Y(0.49)} L ${X(0.7)} ${Y(0.58)} L ${X(0.18)} ${Y(0.6)} Z`;
  const pt = {x: X(0.24), y: Y(0.465), w: w * 0.34, h: h * 0.1};
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5E9ED6" /><stop offset="0.7" stopColor="#B4D6EE" /><stop offset="1" stopColor="#E6EEF2" /></linearGradient>
        <clipPath id={`${id}c`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${id}s)`} />
        {[[0.2, 0.12, 0.2], [0.7, 0.08, 0.16], [0.5, 0.2, 0.12]].map(([u, v, r], i) => (
          <g key={i} transform={`translate(${((t * 4 * (i + 1)) % 60) - 30} 0)`} opacity={0.85}>
            <ellipse cx={X(u)} cy={Y(v)} rx={w * r} ry={h * 0.03} fill="#FFFFFF" /><ellipse cx={X(u + 0.05)} cy={Y(v - 0.02)} rx={w * r * 0.6} ry={h * 0.03} fill="#FFFFFF" />
          </g>
        ))}
        {/* far mountains: Hymettus haze */}
        <path d={`M ${X(-0.05)} ${Y(0.5)} Q ${X(0.2)} ${Y(0.38)} ${X(0.45)} ${Y(0.44)} Q ${X(0.7)} ${Y(0.36)} ${X(1.05)} ${Y(0.42)} L ${X(1.05)} ${Y(0.6)} L ${X(-0.05)} ${Y(0.6)} Z`} fill="#9EB0C0" />
        {/* Lycabettus (right) with the white chapel of St George */}
        <path d={`M ${X(0.66)} ${Y(0.56)} Q ${X(0.8)} ${Y(0.3)} ${X(0.86)} ${Y(0.27)} Q ${X(0.9)} ${Y(0.3)} ${X(1.05)} ${Y(0.55)} Z`} fill="#8A9A7A" stroke={INK} strokeWidth={2} />
        <path d={`M ${X(0.8)} ${Y(0.36)} Q ${X(0.84)} ${Y(0.42)} ${X(0.82)} ${Y(0.5)} M ${X(0.9)} ${Y(0.36)} Q ${X(0.93)} ${Y(0.44)} ${X(0.96)} ${Y(0.5)}`} stroke="#6A7A5A" strokeWidth={4} fill="none" />
        <rect x={X(0.845)} y={Y(0.25)} width={w * 0.03} height={h * 0.025} fill="#F4F2EC" stroke={INK} strokeWidth={1.5} />
        <path d={`M ${X(0.845)} ${Y(0.25)} Q ${X(0.86)} ${Y(0.235)} ${X(0.875)} ${Y(0.25)}`} fill="#F4F2EC" stroke={INK} strokeWidth={1.5} />
        {/* the city: rows of white/cream blocks with balconies + terracotta roofs */}
        {Array.from({length: 3}, (_, row) => Array.from({length: 14}, (_, k) => {
          const bw = w * (0.07 + 0.03 * R('ab' + row + k)), bx = X(-0.04 + k * 0.08 + (row % 2) * 0.03), bh = h * (0.05 + 0.05 * R('ah' + row + k)) * (1 + row * 0.4);
          const byy = Y(0.6 + row * 0.12);
          return (
            <g key={row + '-' + k}>
              <rect x={bx} y={byy - bh} width={bw} height={bh + 4} fill={['#F2EEE4', '#E8E0D0', '#EDE6D8', '#E2D8C4'][k % 4]} stroke={INK} strokeWidth={1.4} />
              <rect x={bx + bw * 0.62} y={byy - bh} width={bw * 0.38} height={bh + 4} fill="#000" opacity={0.08} />
              {Array.from({length: Math.max(1, Math.floor(bh / (h * 0.03)))}, (_, f) => <g key={f}><rect x={bx + bw * 0.1} y={byy - bh + f * h * 0.03 + h * 0.008} width={bw * 0.8} height={h * 0.008} fill="#6A6460" opacity={0.55} /><path d={`M ${bx + bw * 0.08} ${byy - bh + f * h * 0.03 + h * 0.019} L ${bx + bw * 0.92} ${byy - bh + f * h * 0.03 + h * 0.019}`} stroke="#8A8480" strokeWidth={1.2} /></g>)}
              {R('ar' + row + k) < 0.4 && <path d={`M ${bx - 2} ${byy - bh} L ${bx + bw / 2} ${byy - bh - h * 0.02} L ${bx + bw + 2} ${byy - bh} Z`} fill="#B4583A" stroke={INK} strokeWidth={1.2} />}
            </g>
          );
        }))}
        {/* the Acropolis rock: limestone with strata, olive trees on the slope */}
        <path d={rock} fill="#B8A07C" stroke={INK} strokeWidth={2.5} />
        <TexPath d={rock} name="stone_ashlar" s={0.12} blend="multiply" o={0.35} />
        <path d={cliff} fill="#D8C4A0" stroke={INK} strokeWidth={2} />
        <TexPath d={cliff} name="cracks" s={0.12} o={0.6} />
        {Array.from({length: 4}, (_, k) => <path key={k} d={`M ${X(0.16 + k * 0.01)} ${Y(0.52 + k * 0.02)} L ${X(0.7 - k * 0.005)} ${Y(0.51 + k * 0.02)}`} stroke="#A88E6A" strokeWidth={2} />)}
        {Array.from({length: 16}, (_, k) => { const u = 0.02 + R('ol' + k) * 0.94, v = 0.62 + R('ov' + k) * 0.12; return <g key={k}><path d={`M ${X(u)} ${Y(v)} l 0 ${h * 0.02}`} stroke="#4A3A28" strokeWidth={2} /><ellipse cx={X(u)} cy={Y(v)} rx={w * 0.022} ry={h * 0.013} fill={k % 2 ? '#6E7E52' : '#7E8C5E'} stroke={INK} strokeWidth={1.2} /></g>; })}
        {/* fortification wall on top of the rock */}
        <path d={`M ${X(0.15)} ${Y(0.5)} L ${X(0.22)} ${Y(0.47)} L ${X(0.62)} ${Y(0.46)} L ${X(0.72)} ${Y(0.49)} L ${X(0.72)} ${Y(0.5)} L ${X(0.15)} ${Y(0.515)} Z`} fill="#CDB892" stroke={INK} strokeWidth={1.6} />
        {/* Propylaea (left) */}
        <rect x={X(0.16)} y={Y(0.43)} width={w * 0.07} height={h * 0.04} fill="#E8DCC4" stroke={INK} strokeWidth={1.4} />
        {Array.from({length: 5}, (_, k) => <rect key={k} x={X(0.165 + k * 0.013)} y={Y(0.435)} width={w * 0.005} height={h * 0.035} fill="#C8B898" />)}
        {/* the Parthenon: stylobate, 17 columns visible, entablature, ruined pediments, gaps */}
        <rect x={pt.x - pt.w * 0.03} y={pt.y - pt.h * 0.08} width={pt.w * 1.06} height={pt.h * 0.1} fill="#E2D4B6" stroke={INK} strokeWidth={1.6} />
        {Array.from({length: 17}, (_, k) => (k === 6 || k === 7 || k === 11) ? null : <g key={k}><rect x={pt.x + (k / 16) * pt.w - pt.w * 0.012} y={pt.y - pt.h * 0.72} width={pt.w * 0.024} height={pt.h * 0.64} fill="#EFE6D0" stroke={INK} strokeWidth={1} /><rect x={pt.x + (k / 16) * pt.w + pt.w * 0.002} y={pt.y - pt.h * 0.72} width={pt.w * 0.01} height={pt.h * 0.64} fill="#000" opacity={0.12} /></g>)}
        <path d={`M ${pt.x - pt.w * 0.02} ${pt.y - pt.h * 0.72} L ${pt.x + pt.w * 0.38} ${pt.y - pt.h * 0.72} L ${pt.x + pt.w * 0.4} ${pt.y - pt.h * 0.86} L ${pt.x - pt.w * 0.02} ${pt.y - pt.h * 0.86} Z M ${pt.x + pt.w * 0.72} ${pt.y - pt.h * 0.72} L ${pt.x + pt.w * 1.02} ${pt.y - pt.h * 0.72} L ${pt.x + pt.w * 1.02} ${pt.y - pt.h * 0.86} L ${pt.x + pt.w * 0.74} ${pt.y - pt.h * 0.86} Z`} fill="#E6DAC0" stroke={INK} strokeWidth={1.4} />
        <path d={`M ${pt.x - pt.w * 0.02} ${pt.y - pt.h * 0.86} L ${pt.x + pt.w * 0.1} ${pt.y - pt.h * 1.04} L ${pt.x + pt.w * 0.2} ${pt.y - pt.h * 0.86} Z M ${pt.x + pt.w * 0.84} ${pt.y - pt.h * 0.86} L ${pt.x + pt.w * 0.93} ${pt.y - pt.h * 1.0} L ${pt.x + pt.w * 1.02} ${pt.y - pt.h * 0.86} Z`} fill="#EADFC6" stroke={INK} strokeWidth={1.4} />
        {/* a crane (restoration, as in 2001) */}
        <path d={`M ${X(0.51)} ${Y(0.46)} L ${X(0.51)} ${Y(0.33)} L ${X(0.62)} ${Y(0.33)} M ${X(0.49)} ${Y(0.33)} L ${X(0.51)} ${Y(0.33)} M ${X(0.6)} ${Y(0.33)} L ${X(0.6)} ${Y(0.38)}`} stroke="#C8962E" strokeWidth={2.4} fill="none" />
        {/* Erechtheion (right on the rock) */}
        <rect x={X(0.6)} y={Y(0.43)} width={w * 0.07} height={h * 0.035} fill="#E8DCC4" stroke={INK} strokeWidth={1.4} />
        {Array.from({length: 4}, (_, k) => <rect key={k} x={X(0.605 + k * 0.016)} y={Y(0.435)} width={w * 0.006} height={h * 0.028} fill="#C8B898" />)}
        {/* sunlight haze */}
        <rect x={x} y={Y(0.55)} width={w} height={h * 0.45} fill="#FFF8E8" opacity={0.08} />
      </g>
    </g>
  );
};
