import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {CharacterStyleContext, Person} from '../characters/Person';
import {TexPath, TexRect} from '../components/Tex';
import {QuillHeld} from '../sack/SackScenes';
import {uidOf} from '../props/Nature';
import {ScrollRolled} from '../canon/CanonProps';
import {ATHAN, JUSTIN, OpenScrollHeld, READER} from '../canon/CanonScenes';
import {Camera3D, V3} from '../lib/camera3d';
import {BronzeStand, HeroFlame, HeroLamp} from './BrandProps';
import {Glow} from '../god2/God2Scenes';

/* CHANNEL BANNER v2 — "the lamplit library" (owner 2026-12-05: "make it way better and professional").
   2560x1440. TV = all · desktop = the strip y 508–931 · phone = the centre 1546x423 (x 507–2053, y 508–931).
   The room is built in REAL 3D through ONE camera (INTERIORS_AND_3D.md, Path B: src/lib/camera3d.ts): a long barrel-vaulted
   library, eye height 1.25 m (seated), 22.5 mm lens, vanishing point at the centre right behind the name. Every wall, shelf,
   book, rib and floor face is lit by the lamps with real distance falloff (near = warm, far end = dark), so the gold name
   sits on darkness. Characters are the channel's 2D rig (option A); the hero lamp and the lettering are drawn last. */

const BW = 2560, BH = 1440, CX = 1280;
const cam = Camera3D.look([0, 0, 1.25], 0, 0, 22.5, BW, BH);
const HW = 4.2, PIL = 0.3, ZS = 3.4;                     // half width, pilaster depth, vault springing (m)
const RIBS = [3.2, 5.8, 8.4, 11.0, 13.6, 16.2];
const END = 18.8;
const TB = 857, TF = 923;                                // table top: back edge / front edge on screen (0.9 m high)

type Light = {p: V3; i: number; f: number};
const LIGHTS: Light[] = [
  {p: [0, 2.0, 1.55], i: 1.8, f: 3.0},                   // the lamp on the bronze stand
  {p: [-1.4, 2.0, 1.0], i: 0.55, f: 1.2},                // Justin's lamp
  {p: [2.33, 2.0, 1.0], i: 0.6, f: 1.2},                 // Athanasius's lamp
  {p: [-3.17, 3.0, 2.0], i: 0.5, f: 1.4},                // the hanging lamp over the reader
];
const lit = (P: V3) => {
  let v = 0.06;
  for (const l of LIGHTS) {
    const d = Math.hypot(P[0] - l.p[0], P[1] - l.p[1], P[2] - l.p[2]);
    v += l.i / (1 + (d / l.f) ** 2);
  }
  return Math.min(v, 1.25);
};
const rgb = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const c8 = (x: number) => Math.max(0, Math.min(255, Math.round(x)));
/** Base colour lit at a world point: brightness only, warmed a little by the lamp light. */
const tone = (hex: string, P: V3, k = 1) => {
  const v = lit(P) * k;
  const [r, g, b] = rgb(hex);
  return `rgb(${c8(r * v * 1.06)},${c8(g * v * 0.97)},${c8(b * v * 0.84)})`;
};
const pathOf = (pts: V3[]) => 'M ' + pts.map((p) => { const q = cam.project(p); return `${q.x.toFixed(1)} ${q.y.toFixed(1)}`; }).join(' L ') + ' Z';
const centre = (pts: V3[]): V3 => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length, pts.reduce((a, p) => a + p[2], 0) / pts.length];

let FK = 0;
const face = (pts: V3[], col: string, k = 1, line = 0) => (
  <path key={`f${FK++}`} d={pathOf(pts)} fill={tone(col, centre(pts), k)} stroke={line ? '#0E0804' : 'none'} strokeWidth={line} strokeLinejoin="round" />
);

const BOOKS = ['#7A2A1E', '#2A3E62', '#6A5226', '#3E5232', '#8A6A36', '#5A2A42', '#A08A60', '#3A2A1A', '#6A2E22', '#24364E'];

/** One bay of a side wall (s = −1 left, +1 right) between y0 and y1: plaster frieze, bookcase, shelves, book spines. */
const bayWall = (s: number, y0: number, y1: number) => {
  const out: React.ReactNode[] = [];
  const X = s * HW;
  out.push(face([[X, y0, 2.75], [X, y1, 2.75], [X, y1, ZS], [X, y0, ZS]], '#9A7A5A'));
  // painted frieze on the plaster: a red band between gold lines, with small gold rosettes (fills the empty upper wall)
  const xp = s * (HW - 0.01);
  out.push(face([[xp, y0, 2.98], [xp, y1, 2.98], [xp, y1, 3.18], [xp, y0, 3.18]], '#7A2A1E'));
  for (const z of [2.96, 3.2]) out.push(face([[xp, y0, z], [xp, y1, z], [xp, y1, z + 0.025], [xp, y0, z + 0.025]], '#D9AE52', 1.1));
  for (let yy = y0 + 0.25; yy < y1 - 0.1; yy += 0.5) {
    const ring: V3[] = Array.from({length: 10}).map((_, i) => [xp - s * 0.001, yy + 0.06 * Math.cos((i / 10) * Math.PI * 2), 3.08 + 0.06 * Math.sin((i / 10) * Math.PI * 2)] as V3);
    out.push(face(ring, '#E0BE6A', 1.1));
  }
  out.push(face([[X, y0, 0], [X, y1, 0], [X, y1, 2.75], [X, y0, 2.75]], '#3A2414'));
  const xs = s * (HW - 0.03);
  for (let j = 0; j < 5; j++) {
    const z0 = 0.2 + j * 0.5;
    let y = y0 + 0.1;
    let n = 0;
    while (y < y1 - 0.16) {
      const w = 0.05 + random(`bw${s}${y0}${j}${n}`) * 0.07;
      const h = 0.28 + random(`bh${s}${y0}${j}${n}`) * 0.14;
      if (random(`bg${s}${y0}${j}${n}`) > 0.93) { y += 0.12; n++; continue; }    // a gap now and then
      const col = BOOKS[Math.floor(random(`bc${s}${y0}${j}${n}`) * BOOKS.length)];
      out.push(face([[xs, y, z0 + 0.05], [xs, y + w, z0 + 0.05], [xs, y + w, z0 + 0.05 + h], [xs, y, z0 + 0.05 + h]], col));
      y += w + 0.008;
      n++;
    }
    const xb = s * (HW - 0.05);
    out.push(face([[xb, y0 + 0.05, z0], [xb, y1 - 0.05, z0], [xb, y1 - 0.05, z0 + 0.05], [xb, y0 + 0.05, z0 + 0.05]], '#7A5230'));
  }
  const xc = s * (HW - 0.08);
  out.push(face([[xc, y0, 2.68], [xc, y1, 2.68], [xc, y1, 2.8], [xc, y0, 2.8]], '#8A6038'));          // cornice
  return out;
};

/** The barrel vault between y0 and y1 (radius HW about the springing line), in strips. */
const vault = (y0: number, y1: number) => {
  const out: React.ReactNode[] = [];
  const N = 14;
  for (let i = 0; i < N; i++) {
    const a0 = (Math.PI * i) / N, a1 = (Math.PI * (i + 1)) / N;
    const p = (a: number, y: number): V3 => [HW * Math.cos(a), y, ZS + HW * Math.sin(a)];
    out.push(face([p(a0, y0), p(a1, y0), p(a1, y1), p(a0, y1)], '#8A6C50'));
    if (i % 2 === 1 && i < N - 1) out.push(<path key={`v${FK++}`} d={pathOf([p(a1, y0), p(a1, y1)]).replace(' Z', '')} stroke={tone('#C9A24A', p(a1, (y0 + y1) / 2), 1.1)} strokeWidth={2} opacity={0.6} fill="none" />);
  }
  return out;
};

/** A transverse stone rib on its two pilasters at depth y. */
const rib = (y: number) => {
  const out: React.ReactNode[] = [];
  const yf = y - 0.25, yb = y + 0.25, Ri = HW - PIL, N = 24;
  for (const s of [-1, 1]) {
    out.push(face([[s * HW, yf, 0], [s * Ri, yf, 0], [s * Ri, yf, ZS], [s * HW, yf, ZS]], '#8A7860', 1.05, 3));       // near side
    out.push(face([[s * Ri, yf, 0], [s * Ri, yb, 0], [s * Ri, yb, ZS], [s * Ri, yf, ZS]], '#9A866C', 1, 3));          // face
    for (let z = 0.45; z < ZS - 0.3; z += 0.45) out.push(<path key={`c${FK++}`} d={pathOf([[s * (Ri - 0.002), yf, z], [s * (Ri - 0.002), yb, z]]).replace(' Z', '')} stroke="#3A2C1E" strokeWidth={2} opacity={0.55} fill="none" />);
    for (let z = 0.45; z < ZS - 0.3; z += 0.45) out.push(<path key={`c${FK++}`} d={pathOf([[s * HW, yf - 0.002, z], [s * Ri, yf - 0.002, z]]).replace(' Z', '')} stroke="#3A2C1E" strokeWidth={2} opacity={0.55} fill="none" />);
    out.push(face([[s * (Ri - 0.04), yf - 0.04, ZS - 0.22], [s * (Ri - 0.04), yb + 0.04, ZS - 0.22], [s * (Ri - 0.04), yb + 0.04, ZS], [s * (Ri - 0.04), yf - 0.04, ZS]], '#B49C7C', 1, 2));  // capital
  }
  for (let i = 0; i < N; i++) {
    const a0 = (Math.PI * i) / N, a1 = (Math.PI * (i + 1)) / N;
    const q = (a: number, r: number, yy: number): V3 => [r * Math.cos(a), yy, ZS + r * Math.sin(a)];
    out.push(face([q(a0, Ri, yf), q(a1, Ri, yf), q(a1, Ri, yb), q(a0, Ri, yb)], '#8E7A62'));                     // soffit
  }
  const front: V3[] = [];
  for (let i = 0; i <= N; i++) front.push([HW * Math.cos((Math.PI * i) / N), yf, ZS + HW * Math.sin((Math.PI * i) / N)]);
  for (let i = N; i >= 0; i--) front.push([Ri * Math.cos((Math.PI * i) / N), yf, ZS + Ri * Math.sin((Math.PI * i) / N)]);
  out.push(<path key={`r${FK++}`} d={pathOf(front)} fill={tone('#A08A6E', [0, yf, ZS + 2], 1.15)} stroke="#0E0804" strokeWidth={3} />);
  return out;
};

const floor = (y0: number, y1: number) => [face([[-HW, y0, 0], [HW, y0, 0], [HW, y1, 0], [-HW, y1, 0]], '#6A5A48')];

/** The far end: plaster wall and a dark doorway (hidden behind the name). No window: it read as a glass chimney behind the flame. */
const endWall = () => {
  const out: React.ReactNode[] = [];
  const N = 20;
  const lun: V3[] = [];
  for (let i = 0; i <= N; i++) lun.push([HW * Math.cos((Math.PI * i) / N), END, ZS + HW * Math.sin((Math.PI * i) / N)]);
  out.push(face([[-HW, END, 0], [HW, END, 0], [HW, END, ZS], [-HW, END, ZS]], '#8A6C50'));
  out.push(<path key="lun" d={pathOf(lun)} fill={tone('#8A6C50', [0, END, 5])} />);
  const arch = (w: number, z0: number, z1: number): V3[] => {
    const pts: V3[] = [[-w, END - 0.01, z0], [w, END - 0.01, z0]];
    for (let i = 0; i <= 12; i++) pts.push([w * Math.cos((Math.PI * i) / 12), END - 0.01, z1 + w * Math.sin((Math.PI * i) / 12)]);
    return pts;
  };
  out.push(<path key="door" d={pathOf(arch(1.0, 0, 2.0))} fill="#0A0604" stroke="#0E0804" strokeWidth={3} />);
  return out;
};

const Room: React.FC = () => {
  FK = 0;
  const parts: React.ReactNode[] = [...endWall()];
  const bounds = [1.2, ...RIBS, END];
  for (let k = bounds.length - 2; k >= 0; k--) {
    const y0 = bounds[k] + (k > 0 ? 0.25 : 0), y1 = bounds[k + 1] - (k + 1 < bounds.length - 1 ? 0.25 : 0);
    parts.push(...floor(bounds[k], bounds[k + 1]));
    parts.push(...bayWall(-1, y0, y1), ...bayWall(1, y0, y1));
    parts.push(...vault(y0, y1));
    if (k > 0) parts.push(...rib(bounds[k]));
  }
  return <g>{parts}</g>;
};

/** The long table across the foreground: walnut top lit by the lamps, a carved front falling into shadow (TV only). */
const Table: React.FC = () => {
  const id = uidOf();
  const top = `M -20 ${TB} L ${BW + 20} ${TB} L ${BW + 20} ${TF} L -20 ${TF} Z`;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}p`} cx={CX} cy={TB + 30} r={1000} gradientUnits="userSpaceOnUse" gradientTransform={`translate(0 ${(TB + 30) * 0.9}) scale(1 0.1)`}>
          <stop offset="0" stopColor="#FFC870" stopOpacity={0.55} /><stop offset="1" stopColor="#FFC870" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.15} /><stop offset="1" stopColor="#000" stopOpacity={0.92} /></linearGradient>
      </defs>
      <path d={top} fill="#4A2E18" />
      <TexPath d={top} name="wood" s={0.55} blend="multiply" o={0.7} />
      <path d={top} fill={`url(#${id}p)`} style={{mixBlendMode: 'screen'}} />
      {[[650, 260], [2330, 280]].map(([x, r]) => <ellipse key={x} cx={x} cy={TB + 34} rx={r} ry={30} fill="#FFC060" opacity={0.18} style={{mixBlendMode: 'screen'}} />)}
      <line x1={-20} x2={BW + 20} y1={TB + 1} y2={TB + 1} stroke="#0E0804" strokeWidth={4} />
      {/* rounded front edge catching the light */}
      <rect x={-20} y={TF} width={BW + 40} height={16} fill="#6A4424" stroke="#0E0804" strokeWidth={4} />
      <rect x={300} y={TF + 2} width={1960} height={4} fill="#FFD58A" opacity={0.35} />
      {/* carved front (TV only): a gilded vine frieze under the top, then fielded panels with lit top bevels */}
      <rect x={-20} y={TF + 16} width={BW + 40} height={BH - TF} fill="#2E1C0E" />
      <TexRect x={-20} y={TF + 16} w={BW + 40} h={BH - TF} name="wood" s={0.7} blend="multiply" o={0.75} />
      <rect x={-20} y={TF + 26} width={BW + 40} height={54} fill="#3A2412" stroke="#140A04" strokeWidth={3} />
      <path d={Array.from({length: 33}).map((_, i) => { const x = -20 + i * 80; return `M ${x} ${TF + 53} C ${x + 20} ${TF + 33} ${x + 40} ${TF + 33} ${x + 40} ${TF + 53} C ${x + 40} ${TF + 73} ${x + 60} ${TF + 73} ${x + 80} ${TF + 53}`; }).join(' ')} fill="none" stroke="#B8893E" strokeWidth={4} opacity={0.75} />
      {Array.from({length: 33}).map((_, i) => <g key={i}>
        <ellipse cx={i * 80} cy={TF + 41} rx={9} ry={5} fill="#C9A24A" opacity={0.7} transform={`rotate(-30 ${i * 80} ${TF + 41})`} />
        <ellipse cx={i * 80 + 40} cy={TF + 65} rx={9} ry={5} fill="#C9A24A" opacity={0.7} transform={`rotate(-30 ${i * 80 + 40} ${TF + 65})`} />
      </g>)}
      <line x1={-20} x2={BW + 20} y1={TF + 28} y2={TF + 28} stroke="#D9AE52" strokeWidth={2} opacity={0.5} />
      {Array.from({length: 6}).map((_, i) => {
        const x = 70 + i * 410, y0 = TF + 110, w = 360, h = 290, b = 26;
        return (
          <g key={i}>
            <rect x={x} y={y0} width={w} height={h} rx={4} fill="#24160A" stroke="#140A04" strokeWidth={4} />
            <path d={`M ${x} ${y0} L ${x + w} ${y0} L ${x + w - b} ${y0 + b} L ${x + b} ${y0 + b} Z`} fill="#6A4424" opacity={0.85} />
            <path d={`M ${x} ${y0} L ${x + b} ${y0 + b} L ${x + b} ${y0 + h - b} L ${x} ${y0 + h} Z`} fill="#4A2E16" opacity={0.85} />
            <path d={`M ${x + w} ${y0} L ${x + w - b} ${y0 + b} L ${x + w - b} ${y0 + h - b} L ${x + w} ${y0 + h} Z`} fill="#1A0E06" opacity={0.85} />
            <path d={`M ${x} ${y0 + h} L ${x + b} ${y0 + h - b} L ${x + w - b} ${y0 + h - b} L ${x + w} ${y0 + h} Z`} fill="#120A04" opacity={0.85} />
            <rect x={x + b} y={y0 + b} width={w - 2 * b} height={h - 2 * b} fill="#3A2412" stroke="#140A04" strokeWidth={2} />
            <TexRect x={x + b} y={y0 + b} w={w - 2 * b} h={h - 2 * b} name="wood" s={0.5} blend="multiply" o={0.6} />
            <line x1={x + b} x2={x + w - b} y1={y0 + b + 2} y2={y0 + b + 2} stroke="#E8B868" strokeWidth={2} opacity={0.35} />
          </g>
        );
      })}
      {/* a red runner under the lampstand, hanging over the front with a gold border and fringe */}
      <path d={`M ${CX - 250} ${TB + 6} L ${CX + 250} ${TB + 6} L ${CX + 262} ${TF} L ${CX - 262} ${TF} Z`} fill="#7A1E18" stroke="#0E0804" strokeWidth={3} />
      <path d={`M ${CX - 236} ${TB + 12} L ${CX + 236} ${TB + 12} L ${CX + 246} ${TF - 6} L ${CX - 246} ${TF - 6} Z`} fill="none" stroke="#D9AE52" strokeWidth={3} opacity={0.8} />
      <path d={`M ${CX - 262} ${TF} L ${CX + 262} ${TF} L ${CX + 262} ${TF + 330} L ${CX - 262} ${TF + 330} Z`} fill="#6A1814" stroke="#0E0804" strokeWidth={4} />
      <TexRect x={CX - 262} y={TF} w={524} h={330} name="cloth" s={0.5} blend="multiply" o={0.55} />
      {[-180, -60, 60, 180].map((dx) => <path key={dx} d={`M ${CX + dx} ${TF + 4} Q ${CX + dx + 8} ${TF + 170} ${CX + dx - 4} ${TF + 326}`} stroke="#3A0A08" strokeWidth={10} fill="none" opacity={0.35} />)}
      <rect x={CX - 240} y={TF + 16} width={480} height={296} fill="none" stroke="#D9AE52" strokeWidth={5} opacity={0.85} />
      <rect x={CX - 226} y={TF + 30} width={452} height={268} fill="none" stroke="#D9AE52" strokeWidth={2} opacity={0.6} />
      {/* embroidered lamp emblem: the channel's mark, in gold thread */}
      <g transform={`translate(${CX} ${TF + 210}) scale(0.9)`} opacity={0.9}>
        <path d="M -86 -26 C -92 -52 -50 -64 0 -62 C 36 -61 56 -54 70 -46 L 104 -42 C 120 -41 122 -22 106 -20 L 72 -18 C 56 -8 30 -4 0 -4 C -46 -4 -82 -8 -86 -26 Z" fill="none" stroke="#E0B85A" strokeWidth={6} strokeLinejoin="round" />
        <path d="M -82 -40 C -118 -56 -124 -12 -86 -18" fill="none" stroke="#E0B85A" strokeWidth={6} strokeLinecap="round" />
        <path d="M 110 -48 C 124 -60 116 -86 108 -104 C 100 -86 94 -62 110 -48 Z" fill="#E0B85A" />
        <path d="M -40 8 L 40 8" stroke="#E0B85A" strokeWidth={6} strokeLinecap="round" />
      </g>
      {Array.from({length: 27}).map((_, i) => { const x = CX - 256 + i * 19.7; return <g key={i}><line x1={x} y1={TF + 330} x2={x + 1} y2={TF + 362} stroke="#C9A24A" strokeWidth={5} strokeLinecap="round" /><circle cx={x} cy={TF + 332} r={4} fill="#E0B85A" /></g>; })}
      <rect x={-20} y={TF + 16} width={BW + 40} height={BH - TF} fill={`url(#${id}f)`} />
    </g>
  );
};

/** Hue-neutral darkness with soft holes where the lamps light the scene. */
const SceneShade: React.FC<{lights: {x: number; y: number; r: number}[]; dark: number}> = ({lights, dark}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <radialGradient id={`${id}h`}><stop offset="0" stopColor="#000" /><stop offset="0.45" stopColor="#000" stopOpacity={0.85} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        <mask id={`${id}m`}><rect x={0} y={0} width={BW} height={BH} fill="#fff" />{lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={`url(#${id}h)`} />)}</mask>
      </defs>
      <rect x={0} y={0} width={BW} height={BH} fill="#000" opacity={dark} mask={`url(#${id}m)`} />
    </g>
  );
};

/** An open codex lying on the table. */
const OpenCodex: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={150} ry={10} fill="#000" opacity={0.45} />
    <path d="M -140 0 L -126 -22 L 126 -22 L 140 0 Z" fill="#4A1C12" stroke="#0E0804" strokeWidth={5} strokeLinejoin="round" />
    <path d="M -130 -4 Q -64 -14 0 -6 Q 64 -14 130 -4 L 114 -30 Q 56 -40 0 -28 Q -56 -40 -114 -30 Z" fill="#EFE0BE" stroke="#0E0804" strokeWidth={4} strokeLinejoin="round" />
    <path d="M 0 -28 L 0 -6" stroke="#B8A27C" strokeWidth={3} />
    {[0, 1, 2].map((k) => <g key={k}>
      <path d={`M ${-100 + k * 4} ${-26 + k * 6} Q -56 ${-32 + k * 6} -14 ${-24 + k * 6}`} stroke="#7A5E3E" strokeWidth={2.4} fill="none" opacity={0.75} />
      <path d={`M 14 ${-24 + k * 6} Q 56 ${-32 + k * 6} ${100 - k * 4} ${-26 + k * 6}`} stroke="#7A5E3E" strokeWidth={2.4} fill="none" opacity={0.75} />
    </g>)}
    <path d="M -76 -27 L -70 -27" stroke="#9E2B22" strokeWidth={5} />
    <path d="M 4 -6 Q 8 12 2 24" stroke="#9E2B22" strokeWidth={4} fill="none" />
  </g>
);

/** A sheet on the table under a writer's hands. */
const Sheet: React.FC<{cx: number; w?: number}> = ({cx, w = 230}) => (
  <g>
    <path d={`M ${cx - w / 2} ${TF - 10} L ${cx + w / 2 + 10} ${TF - 10} L ${cx + w / 2} ${TB + 8} L ${cx - w / 2 + 8} ${TB + 8} Z`} fill="#EFE2C2" stroke="#0E0804" strokeWidth={4} strokeLinejoin="round" />
    {[0, 1, 2, 3].map((k) => <line key={k} x1={cx - w / 2 + 22} x2={cx + w / 2 - 30 - k * 12} y1={TB + 18 + k * 9} y2={TB + 18 + k * 9} stroke="#7A5E3E" strokeWidth={2.5} />)}
  </g>
);

/** A round clay ink pot with a narrow neck and a dark wet ink surface. */
const InkPot: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={4} cy={2} rx={34} ry={7} fill="#000" opacity={0.5} />
    <path d="M -26 0 C -34 -14 -30 -34 -14 -40 L -12 -50 L 12 -50 L 14 -40 C 30 -34 34 -14 26 0 Z" fill="#5A3A22" stroke="#0E0804" strokeWidth={4} strokeLinejoin="round" />
    <path d="M -20 -10 C -24 -20 -20 -32 -10 -36" stroke="#C88A52" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
    <path d="M -24 -16 Q 0 -10 24 -16" stroke="#3A2210" strokeWidth={3} fill="none" opacity={0.7} />
    <ellipse cx={0} cy={-50} rx={14} ry={4.5} fill="#7A5232" stroke="#0E0804" strokeWidth={3} />
    <ellipse cx={0} cy={-50} rx={8} ry={2.6} fill="#0A0606" />
  </g>
);

/** Two closed codices lying on the table: leather covers, page edges, brass corners, a red ribbon. */
const BookStack: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={2} rx={84} ry={8} fill="#000" opacity={0.5} />
    <rect x={-70} y={-24} width={140} height={24} rx={4} fill="#24364E" stroke="#0E0804" strokeWidth={4} />
    <rect x={-62} y={-19} width={124} height={13} fill="#EFE2C2" stroke="#0E0804" strokeWidth={2} />
    {[0, 1, 2].map((k) => <line key={k} x1={-60} x2={60} y1={-15 + k * 4} y2={-15 + k * 4} stroke="#B8A27C" strokeWidth={1.2} />)}
    <rect x={-58} y={-48} width={118} height={24} rx={4} fill="#6A2A1E" stroke="#0E0804" strokeWidth={4} transform="rotate(-3 0 -36)" />
    <rect x={-50} y={-43} width={102} height={12} fill="#EFE2C2" stroke="#0E0804" strokeWidth={2} transform="rotate(-3 0 -36)" />
    <rect x={-58} y={-48} width={118} height={4} fill="#C9A24A" opacity={0.75} transform="rotate(-3 0 -36)" />
    {[[-70, -24], [62, -24]].map(([cx, cy]) => <rect key={cx} x={cx} y={cy} width={8} height={8} fill="#C9A24A" stroke="#0E0804" strokeWidth={1.5} />)}
    <path d="M 20 -30 Q 26 -10 18 8" stroke="#9E2B22" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

/** A capsa: a round leather box of scrolls standing on the table. */
const Capsa: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={2} rx={70} ry={9} fill="#000" opacity={0.45} />
    {[-34, -12, 10, 30].map((dx, i) => <g key={i} transform={`translate(${dx} -120) rotate(${-8 + i * 6})`}><rect x={-11} y={-40} width={22} height={90} rx={9} fill="#E6D4A8" stroke="#0E0804" strokeWidth={3} /><ellipse cx={0} cy={-40} rx={11} ry={4} fill="#C9B080" stroke="#0E0804" strokeWidth={2} /><rect x={-11} y={-8} width={22} height={6} fill={i % 2 ? '#9E2B22' : '#2A3E62'} /></g>)}
    <path d="M -58 -110 L 58 -110 L 52 0 L -52 0 Z" fill="#5A2E18" stroke="#0E0804" strokeWidth={5} strokeLinejoin="round" />
    <TexPath d="M -58 -110 L 58 -110 L 52 0 L -52 0 Z" name="cloth" s={0.4} blend="multiply" o={0.5} />
    {[-90, -24].map((yy) => <rect key={yy} x={-57} y={yy} width={114} height={10} fill="#A8743A" stroke="#0E0804" strokeWidth={3} />)}
    <ellipse cx={0} cy={-110} rx={58} ry={10} fill="#3A1C0E" stroke="#0E0804" strokeWidth={4} />
  </g>
);

/** A bronze hanging lamp on chains (the light over the reader). */
const HangingLamp2: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>
    {[-34, 34].map((dx) => <line key={dx} x1={x + dx * 0.15} y1={0} x2={x + dx} y2={y - 6} stroke="#3A2A18" strokeWidth={3} />)}
    <path d={`M ${x - 46} ${y - 8} Q ${x} ${y + 30} ${x + 46} ${y - 8} Z`} fill="#A8743A" stroke="#0E0804" strokeWidth={4} strokeLinejoin="round" />
    <path d={`M ${x - 40} ${y - 6} L ${x + 40} ${y - 6}`} stroke="#F2CF8E" strokeWidth={3} opacity={0.8} />
    <HeroFlame x={x} y={y - 10} s={0.36} t={t} bloom={0.9} />
  </g>
);

/** Out-of-focus specks of light near the lens (depth), and fine dust in the lamp's light. */
const Bokeh: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  const big: [number, number, number, number][] = [];
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={10} /></filter></defs>
      {big.map(([x, y, r, o], i) => <circle key={i} cx={x} cy={y} r={r} fill="#FFC878" opacity={o} filter={`url(#${id}b)`} />)}
      {Array.from({length: 60}).map((_, i) => {
        const a = random(`da${i}`) * Math.PI * 2, r = 80 + random(`dr${i}`) * 520;
        return <circle key={`d${i}`} cx={CX + Math.cos(a) * r * 1.4} cy={600 + Math.sin(a) * r * 0.5 + Math.sin(t + i) * 4} r={1 + random(`ds${i}`) * 2.4} fill="#FFE8B8" opacity={0.2 + 0.45 * random(`do${i}`)} />;
      })}
    </g>
  );
};

/** The wordmark: gold Cinzel with a metal bevel, dark outline and soft shadow; a small-caps tagline between gold rules. */
const Wordmark: React.FC<{name: string; tagline: string; size: number; y: number; tagW: number}> = ({name, tagline, size, y, tagW}) => {
  const id = uidOf();
  const ty = y + 60;
  const rule = (sd: number) => {
    const x0 = CX + sd * (tagW / 2 + 26), x1 = CX + sd * (tagW / 2 + 96);
    return (
      <g key={sd}>
        <line x1={x0} y1={ty - 13} x2={x1} y2={ty - 13} stroke="#D9AE52" strokeWidth={3} />
        <rect x={x1 - 7} y={ty - 20} width={14} height={14} fill="#F2CF7A" stroke="#1A0F06" strokeWidth={2} transform={`rotate(45 ${x1} ${ty - 13})`} />
        <circle cx={x0 - sd * 2} cy={ty - 13} r={3.5} fill="#F2CF7A" />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF6D0" /><stop offset="0.34" stopColor="#F8D57E" /><stop offset="0.54" stopColor="#E0AE4A" />
          <stop offset="0.56" stopColor="#B88228" /><stop offset="0.8" stopColor="#D8A443" /><stop offset="1" stopColor="#8E5C1A" />
        </linearGradient>
        <filter id={`${id}s`} x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation={12} /></filter>
        <filter id={`${id}w`} x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation={22} /></filter>
      </defs>
      <text x={CX} y={y + 8} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.11} fill="#000" opacity={0.85} filter={`url(#${id}s)`}>{name}</text>
      <text x={CX} y={y} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.11} fill="#FFB850" opacity={0.28} filter={`url(#${id}w)`} style={{mixBlendMode: 'screen'}}>{name}</text>
      <text x={CX} y={y} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.11} fill={`url(#${id}g)`} stroke="#160C04" strokeWidth={size * 0.055} paintOrder="stroke" strokeLinejoin="round">{name}</text>
      <text x={CX} y={ty} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={37} letterSpacing={3} fill="#000" opacity={0.8} filter={`url(#${id}s)`}>{tagline}</text>
      <text x={CX} y={ty} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={37} letterSpacing={3} fill="#F4E8CE" stroke="#120A04" strokeWidth={7} paintOrder="stroke" strokeLinejoin="round">{tagline}</text>
      {rule(-1)}{rule(1)}
    </g>
  );
};

export type Banner2Props = {name: string; tagline: string; nameSize?: number; tagW?: number; t?: number};
export const ChannelBanner2: React.FC<Banner2Props> = ({name, tagline, nameSize = 152, tagW = 1172, t = 1.3}) => {
  const writer = (look: typeof JUSTIN, x: number, seed: number, layer: 'body' | 'arms', turn: number) => (
    <Person look={look} x={x} y={1092} scale={0.72} t={t + seed} seed={seed} hideBelow build={0.92} turn={turn} lookX={turn * 0.5} lookY={0.75} pitch={0.4} layer={layer}
      expression="peaceful" hands={{l: [-96, -297], r: [98, -300]}} handShape={{l: 'relaxed', r: 'pinch'}} hold={{r: <QuillHeld split={0} />}} />
  );
  return (
    <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} style={{position: 'absolute', inset: 0}}>
          <Room />
          {/* warm air around the lamp, behind everyone */}
          <Glow x={CX} y={610} r={900} o={0.55} col="#FFB050" />
          <Glow x={300} y={560} r={420} o={0.4} col="#FFB050" />
          <Glow x={2360} y={760} r={420} o={0.42} col="#FFB050" />
          {/* left: the Sunday reader with the Gospel scroll, and Justin writing down what he saw */}
          <Person look={READER} x={160} y={1015} scale={0.6} t={t + 3} seed={11} turn={0.25} lookX={0.1} lookY={0.55} pitch={0.25} expression="peaceful"
            hands={{l: [-97, -268], r: [97, -268]}} handShape={{l: 'grip', r: 'grip'}} hold={{l: <OpenScrollHeld w={194} />}} />
          {writer(JUSTIN, 392, 155, 'body', 0.2)}
          {/* right: Athanasius writing his Easter letter */}
          {writer(ATHAN, 2196, 367, 'body', -0.15)}
          <Table />
          <Sheet cx={400} w={250} />
          <Sheet cx={2200} w={250} />
          <InkPot x={560} y={TB + 34} />
          <InkPot x={2352} y={TB + 36} />
          {writer(JUSTIN, 392, 155, 'arms', 0.2)}
          {writer(ATHAN, 2196, 367, 'arms', -0.15)}
          <OpenCodex x={850} y={TB + 32} s={0.95} />
          <g transform={`translate(1060 ${TB + 24})`}><ScrollRolled x={0} y={0} a={-4} s={0.5} len={140} /></g>
          <BookStack x={1530} y={TB + 30} />
          <Capsa x={2510} y={TB + 30} />
          <SceneShade dark={0.42} lights={[{x: CX, y: 640, r: 1050}, {x: 300, y: 620, r: 520}, {x: 2400, y: 760, r: 520}, {x: 650, y: 820, r: 300}]} />
          {/* the light sources themselves (drawn after the shade: they ARE the light) */}
          <HangingLamp2 x={300} y={492} t={t} />
          <HeroLamp x={650} y={TB + 30} s={0.4} t={t + 0.7} bloom={0.7} />
          <HeroLamp x={2412} y={TB + 32} s={0.36} t={t + 1.9} bloom={0.75} />
          <BronzeStand x={CX} y={TB + 26} h={244} dim={0.5} />
          <HeroLamp x={CX - 8} y={TB + 26 - 254} s={0.98} t={t} bloom={1.25} />
          <Bokeh t={t} />
          <Wordmark name={name} tagline={tagline} size={nameSize} y={768} tagW={tagW} />
          <defs><radialGradient id="bn2v" cx="0.5" cy="0.48" r="0.72"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.72} /></radialGradient></defs>
          <rect width={BW} height={BH} fill="url(#bn2v)" />
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

export const BannerLampstand2: React.FC = () => <ChannelBanner2 name="LAMPSTAND" tagline="Bible Questions · Real History · For Every Christian" />;
