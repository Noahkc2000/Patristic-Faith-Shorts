import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {CharacterStyleContext, Look, withCleanBeard} from '../characters/Person';
import {CharacterRig} from '../engine/CharacterRig';
import {ReedPenHeld} from '../props/Period1st';
import {LAYMAN_4C} from '../characters/cast';
import {TexPath, TexRect} from '../components/Tex';
import {uidOf} from '../props/Nature';
import {ScrollRolled} from '../canon/CanonProps';
import {OpenScrollHeld} from '../canon/CanonScenes';
import {GospelHeld} from '../moral/MoralV2Scenes';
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
const TB = 852, TF = 936;                                // table top: back edge / front edge on screen (0.9 m high)

type Light = {p: V3; i: number; f: number};
const LIGHTS: Light[] = [
  {p: [0, 2.0, 1.55], i: 1.8, f: 3.0},                   // the lamp on the bronze stand
  {p: [-1.4, 2.0, 1.0], i: 0.55, f: 1.2},                // Justin's lamp
  {p: [2.33, 2.0, 1.0], i: 0.6, f: 1.2},                 // Athanasius's lamp
  {p: [-3.17, 3.0, 2.0], i: 0.5, f: 1.4},                // the hanging lamp over the reader
  // bracket lamps on the pilasters, down both walls (they light the shelves: a lived-in, working library)
  ...[5.8, 8.4, 11.0, 13.6].flatMap((y) => [-1, 1].map((sd) => ({p: [sd * (HW - PIL - 0.12), y - 0.3, 2.05] as V3, i: 0.42, f: 1.1}))),
];
/** Wall bracket-lamp positions (the flame), nearest first. */
const SCONCES: V3[] = [5.8, 8.4, 11.0, 13.6].flatMap((y) => [-1, 1].map((sd) => [sd * (HW - PIL - 0.12), y - 0.3, 2.05] as V3));
const lit = (P: V3) => {
  let v = 0.08;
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

/** One bay of a side wall (s = −1 left, +1 right) between y0 and y1 — a late-Roman library wall: plaster frieze above, and
    below it a wooden armarium (cupboard) whose pigeonholes hold SCROLLS lying end-on (the round ends face the room, a few
    with hanging title tags), with a few codices lying FLAT on the lowest shelf (codices were stored flat, not spine-out). */
const bayWall = (s: number, y0: number, y1: number) => {
  const out: React.ReactNode[] = [];
  const X = s * HW;
  out.push(face([[X, y0, 2.75], [X, y1, 2.75], [X, y1, ZS], [X, y0, ZS]], '#A8896A'));
  // painted frieze on the plaster: a deep red band between thin gold lines, with small gold rosettes
  const xp = s * (HW - 0.01);
  out.push(face([[xp, y0, 2.98], [xp, y1, 2.98], [xp, y1, 3.18], [xp, y0, 3.18]], '#6E2A1E'));
  for (const z of [2.96, 3.2]) out.push(face([[xp, y0, z], [xp, y1, z], [xp, y1, z + 0.022], [xp, y0, z + 0.022]], '#D9AE52', 1.05));
  for (let yy = y0 + 0.25; yy < y1 - 0.1; yy += 0.5) {
    const ring: V3[] = Array.from({length: 12}).map((_, i) => [xp - s * 0.001, yy + 0.05 * Math.cos((i / 12) * Math.PI * 2), 3.08 + 0.05 * Math.sin((i / 12) * Math.PI * 2)] as V3);
    out.push(face(ring, '#D8B562', 1.05));
  }
  // the cupboard carcass (dark walnut) and its cornice
  out.push(face([[X, y0, 0], [X, y1, 0], [X, y1, 2.75], [X, y0, 2.75]], '#3A2414'));
  const xf = s * (HW - 0.02);                                   // front plane of the frame
  const xi = s * (HW - 0.012);                                  // back of the pigeonholes (a hair behind the frame)
  const cols = Math.max(2, Math.round((y1 - y0 - 0.1) / 0.62));
  const cw = (y1 - y0 - 0.12) / cols;
  const rows = [0.32, 0.86, 1.4, 1.94];                         // pigeonhole bottoms (m); each 0.46 m tall
  for (let j = 0; j < rows.length; j++) {
    for (let c = 0; c < cols; c++) {
      const ya = y0 + 0.06 + c * cw + 0.035, yb = ya + cw - 0.07, za = rows[j], zb = za + 0.44;
      out.push(face([[xi, ya, za], [xi, yb, za], [xi, yb, zb], [xi, ya, zb]], '#140A04'));   // the dark inside of the hole
      const key = `${s}${y0.toFixed(1)}${j}${c}`;
      if (j <= 1) {
        // lower shelves: codices lying flat, stacked (covers in leather tones, cream page edges)
        let z = za;
        const n = 3 + Math.floor(random(`cn${key}`) * 3);
        for (let k = 0; k < n; k++) {
          const h = 0.055 + random(`ch${key}${k}`) * 0.035, inset = 0.03 + random(`ci${key}${k}`) * 0.08;
          const col = ['#7A2E20', '#2E4466', '#7A5A30', '#4A3020', '#5A3A4A', '#3E5236'][Math.floor(random(`cc${key}${k}`) * 6)];
          out.push(face([[xf, ya + inset, z], [xf, yb - inset, z], [xf, yb - inset, z + h], [xf, ya + inset, z + h]], col));
          out.push(face([[xf - s * 0.001, ya + inset + 0.02, z + h * 0.3], [xf - s * 0.001, yb - inset - 0.02, z + h * 0.3], [xf - s * 0.001, yb - inset - 0.02, z + h * 0.7], [xf - s * 0.001, ya + inset + 0.02, z + h * 0.7]], '#D8C8A2'));
          z += h + 0.004;
        }
        continue;
      }
      // scrolls stacked end-on in the hole, in rows, each end a little disc with a darker rolled centre
      const r = 0.042;
      const per = Math.floor((yb - ya) / (2 * r + 0.006));
      const layers = 3 + (random(`sl${key}`) > 0.6 ? 1 : 0);
      for (let L = 0; L < layers; L++) {
        const zc = za + r + 0.004 + L * (2 * r - 0.012);
        const off = L % 2 ? r : 0;
        for (let i = 0; i < per - (L % 2); i++) {
          if (random(`sg${key}${L}${i}`) > 0.9) continue;                 // a gap where a scroll is out being read
          const yc = ya + r + 0.004 + off + i * (2 * r + 0.004) + (random(`sj${key}${L}${i}`) - 0.5) * 0.008;
          const disc: V3[] = Array.from({length: 12}).map((_, q) => [xf - s * 0.002 * random(`sd${key}${L}${i}`), yc + r * Math.cos((q / 12) * Math.PI * 2), zc + r * Math.sin((q / 12) * Math.PI * 2)] as V3);
          const tone2 = ['#E6D4A8', '#D9C291', '#EADDBA', '#CDB283'][Math.floor(random(`st${key}${L}${i}`) * 4)];
          out.push(face(disc, tone2, 1, 1.2));
          const core: V3[] = Array.from({length: 8}).map((_, q) => [xf - s * 0.003, yc + r * 0.32 * Math.cos((q / 8) * Math.PI * 2), zc + r * 0.32 * Math.sin((q / 8) * Math.PI * 2)] as V3);
          out.push(face(core, '#8A6A3E'));
          if (random(`tg${key}${L}${i}`) > 0.86) {                          // a hanging title tag (sillybos)
            const tc = random(`tc${key}${L}${i}`) > 0.5 ? '#8A2A1E' : '#C8A050';
            out.push(face([[xf - s * 0.004, yc - 0.012, zc - r - 0.07], [xf - s * 0.004, yc + 0.012, zc - r - 0.07], [xf - s * 0.004, yc + 0.012, zc - r * 0.6], [xf - s * 0.004, yc - 0.012, zc - r * 0.6]], tc));
          }
        }
      }
    }
  }
  // the wooden frame: uprights between the columns and shelf boards, drawn over the holes so every edge is clean
  for (let c = 0; c <= cols; c++) {
    const yc = y0 + 0.06 + c * cw;
    out.push(face([[xf, yc - 0.035, 0.26], [xf, yc + 0.035, 0.26], [xf, yc + 0.035, 2.44], [xf, yc - 0.035, 2.44]], '#6A4426', 1, 1.5));
  }
  for (const z of [0.26, 0.8, 1.34, 1.88, 2.42]) out.push(face([[xf, y0 + 0.02, z], [xf, y1 - 0.02, z], [xf, y1 - 0.02, z + 0.06], [xf, y0 + 0.02, z + 0.06]], '#7A5230', 1.05, 1.5));
  out.push(face([[xf, y0, 2.48], [xf, y1, 2.48], [xf, y1, 2.62], [xf, y0, 2.62]], '#5A3820', 1, 1.5));       // top board
  const xc = s * (HW - 0.08);
  out.push(face([[xc, y0, 2.62], [xc, y1, 2.62], [xc, y1, 2.74], [xc, y0, 2.74]], '#8A6038', 1, 1.5));          // cornice
  out.push(face([[xf, y0, 0], [xf, y1, 0], [xf, y1, 0.26], [xf, y0, 0.26]], '#2E1C0E'));                      // plinth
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

/** Stone floor: large limestone flags in courses, with a darker mosaic border strip along each wall. */
const floor = (y0: number, y1: number) => {
  const out: React.ReactNode[] = [face([[-HW, y0, 0], [HW, y0, 0], [HW, y1, 0], [-HW, y1, 0]], '#7A6650')];
  for (const s of [-1, 1]) out.push(face([[s * (HW - 0.32), y0, 0.001], [s * HW, y0, 0.001], [s * HW, y1, 0.001], [s * (HW - 0.32), y1, 0.001]], '#5A3A28'));
  for (let x = -HW + 0.32; x <= HW - 0.32 + 1e-6; x += 0.76) out.push(<path key={`fj${FK++}`} d={pathOf([[x, y0, 0.002], [x, y1, 0.002]]).replace(' Z', '')} stroke="#2A1C12" strokeWidth={1.6} opacity={0.5} fill="none" />);
  for (let y = Math.ceil(y0 / 0.9) * 0.9; y < y1; y += 0.9) out.push(<path key={`fk${FK++}`} d={pathOf([[-HW + 0.32, y, 0.002], [HW - 0.32, y, 0.002]]).replace(' Z', '')} stroke="#2A1C12" strokeWidth={1.6} opacity={0.5} fill="none" />);
  return out;
};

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
/** v5: the warm pool the central lamp throws on the table top (soft, wide, brightest under the stand). */
const TablePool: React.FC = () => {
  const id = uidOf();
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><radialGradient id={`${id}p`} cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFB45A" stopOpacity={0.7} /><stop offset="0.55" stopColor="#E08A30" stopOpacity={0.26} /><stop offset="1" stopColor="#E08A30" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={CX} cy={(TB + TF) / 2} rx={820} ry={70} fill={`url(#${id}p)`} />
    </g>
  );
};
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
      {Array.from({length: 34}).map((_, i) => {
        const a = random(`da${i}`) * Math.PI * 2, r = 80 + random(`dr${i}`) * 520;
        return <circle key={`d${i}`} cx={CX + Math.cos(a) * r * 1.4} cy={600 + Math.sin(a) * r * 0.5 + Math.sin(t + i) * 4} r={1 + random(`ds${i}`) * 2.4} fill="#FFE8B8" opacity={0.2 + 0.45 * random(`do${i}`)} />;
      })}
    </g>
  );
};

/** A small clay lamp on a bronze wall bracket, drawn at its projected place and size (lively points of light down the room). */
const Sconces: React.FC<{t: number}> = ({t}) => (
  <g>
    {SCONCES.map((P, k) => {
      const q = cam.project(P), base = cam.project([P[0] + Math.sign(P[0]) * 0.12, P[1], P[2] - 0.25]);
      const d = Math.hypot(P[0], P[1], P[2] - 1.25), sc = 3.2 / d;
      return (
        <g key={k}>
          <path d={`M ${base.x} ${base.y} Q ${(base.x + q.x) / 2} ${base.y + 4 * sc} ${q.x} ${q.y + 14 * sc}`} stroke="#5A3E1E" strokeWidth={5 * sc} fill="none" strokeLinecap="round" />
          <g transform={`translate(${q.x} ${q.y + 10 * sc}) scale(${sc * (P[0] < 0 ? 1 : -1)} ${sc})`}>
            <path d="M -26 0 C -28 -10 -14 -14 0 -14 C 12 -14 20 -12 26 -9 L 36 -8 C 42 -7 42 0 36 1 L 24 2 C 16 6 8 7 0 7 C -14 7 -24 5 -26 0 Z" fill="#A8643C" stroke="#1B1208" strokeWidth={3.2} strokeLinejoin="round" />
            <path d="M -18 -9 C -6 -13 10 -12 22 -9" stroke="#F0B07A" strokeWidth={2.4} fill="none" opacity={0.75} />
          </g>
          <HeroFlame x={q.x + (P[0] < 0 ? 36 : -36) * sc} y={q.y + 4 * sc} s={0.32 * sc} t={t + k * 0.7} bloom={0.8} />
        </g>
      );
    })}
  </g>
);

/** A real open codex on the table, seen from the front and a little above: wooden boards in tooled leather peeking out at
    the edges, the page block's thickness on both sides, pages that curve up from the sunken gutter, two columns of text
    with a red initial, and a ribbon marker. */
const OpenCodex3: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={4} cy={6} rx={176} ry={12} fill="#000" opacity={0.5} />
    {/* boards (leather over wood) */}
    <path d="M -168 2 L -150 -40 L 150 -40 L 168 2 Z" fill="#5A2216" stroke="#100804" strokeWidth={4} strokeLinejoin="round" />
    <path d="M -160 -2 L -146 -34 L 146 -34 L 160 -2" fill="none" stroke="#C9A24A" strokeWidth={2} opacity={0.7} />
    {/* page blocks: the thickness shows as fine stacked lines on each side */}
    <path d="M -156 -4 L -142 -38 L -6 -40 L -4 -8 Q -80 -14 -156 -4 Z" fill="#DCCBA4" stroke="#100804" strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 156 -4 L 142 -38 L 6 -40 L 4 -8 Q 80 -14 156 -4 Z" fill="#DCCBA4" stroke="#100804" strokeWidth={2.5} strokeLinejoin="round" />
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${-154 + k * 1.2} ${-6 - k * 1.6} Q -80 ${-16 - k * 1.6} -6 ${-10 - k * 1.6}`} stroke="#A8946C" strokeWidth={0.9} fill="none" />)}
    {[0, 1, 2, 3].map((k) => <path key={`r${k}`} d={`M ${154 - k * 1.2} ${-6 - k * 1.6} Q 80 ${-16 - k * 1.6} 6 ${-10 - k * 1.6}`} stroke="#A8946C" strokeWidth={0.9} fill="none" />)}
    {/* top pages, curving up out of the gutter */}
    <path d="M -148 -12 Q -80 -22 -4 -14 Q -10 -38 -6 -50 Q -70 -60 -136 -48 Z" fill="#F2E6C8" stroke="#100804" strokeWidth={3} strokeLinejoin="round" />
    <path d="M 148 -12 Q 80 -22 4 -14 Q 10 -38 6 -50 Q 70 -60 136 -48 Z" fill="#F2E6C8" stroke="#100804" strokeWidth={3} strokeLinejoin="round" />
    <path d="M -4 -14 Q 0 -32 -2 -50 M 4 -14 Q 0 -32 2 -50" stroke="#8A7656" strokeWidth={1.4} fill="none" opacity={0.6} />
    <path d="M -36 -48 Q -20 -30 -8 -16" stroke="#C8B48C" strokeWidth={6} fill="none" opacity={0.35} />
    <path d="M 36 -48 Q 20 -30 8 -16" stroke="#C8B48C" strokeWidth={6} fill="none" opacity={0.35} />
    {/* two text columns per page, a red initial */}
    {[0, 1, 2, 3, 4].map((k) => <g key={k} stroke="#5E4A30" strokeWidth={1.6} opacity={0.75}>
      <path d={`M ${-124 + k * 1.6} ${-46 + k * 6.4} Q -96 ${-48 + k * 6.6} -72 ${-46 + k * 6.6}`} fill="none" />
      <path d={`M ${-64} ${-47 + k * 6.6} Q -40 ${-48 + k * 6.6} -16 ${-44 + k * 6.6}`} fill="none" />
      <path d={`M 16 ${-44 + k * 6.6} Q 40 ${-48 + k * 6.6} 64 ${-47 + k * 6.6}`} fill="none" />
      <path d={`M 72 ${-46 + k * 6.6} Q 96 ${-48 + k * 6.6} ${124 - k * 1.6} ${-46 + k * 6.4}`} fill="none" />
    </g>)}
    <rect x={-128} y={-52} width={9} height={11} fill="#9E2B22" />
    <path d="M 2 -14 Q 8 4 0 22" stroke="#9E2B22" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

/** Closed codices lying flat, the way they were kept: wooden boards covered in leather with blind-tooled borders, brass
    corner pieces and centre boss, a leather clasp strap, and the cream page block with fine lines. */
const Codex: React.FC<{w: number; h: number; col: string; dy: number; dx?: number; a?: number}> = ({w, h, col, dy, dx = 0, a = 0}) => (
  <g transform={`translate(${dx} ${dy}) rotate(${a})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={3} fill={col} stroke="#100804" strokeWidth={3.5} />
    <rect x={-w / 2 + 8} y={-h + h * 0.28} width={w - 16} height={h * 0.44} fill="#EDE0BE" stroke="#100804" strokeWidth={1.6} />
    {[0.38, 0.5, 0.62].map((k) => <line key={k} x1={-w / 2 + 10} x2={w / 2 - 10} y1={-h + h * k} y2={-h + h * k} stroke="#B8A47C" strokeWidth={0.9} />)}
    <line x1={-w / 2 + 3} x2={w / 2 - 3} y1={-h + 3} y2={-h + 3} stroke="#FFFFFF" strokeWidth={1.6} opacity={0.18} />
    <rect x={-6} y={-h * 0.92} width={12} height={h * 0.84} fill="#6A4022" stroke="#100804" strokeWidth={1.5} />
    <circle cx={0} cy={-h / 2} r={3} fill="#D9B060" stroke="#100804" strokeWidth={1} />
    {[-1, 1].map((sd) => <rect key={sd} x={sd > 0 ? w / 2 - 9 : -w / 2 + 1} y={-h + 1} width={8} height={h - 2} fill="#C9A24A" opacity={0.85} stroke="#100804" strokeWidth={1} />)}
  </g>
);
const BookPile: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={3} rx={96} ry={9} fill="#000" opacity={0.5} />
    <Codex w={170} h={26} col="#2E4466" dy={0} />
    <Codex w={150} h={22} col="#6A2A1E" dy={-26} dx={-6} a={-2.5} />
  </g>
);

/** The wordmark: gold Cinzel with a metal bevel, dark outline and soft shadow; a small-caps tagline between gold rules. */
const Wordmark: React.FC<{name: string; tagline: string; size: number; y: number; tagW: number; tagSize?: number; rules?: boolean; tagSpace?: number}> = ({name, tagline, size, y, tagW, tagSize = 37, rules = true, tagSpace = 3}) => {
  const id = uidOf();
  const ty = y + Math.round(size * 60 / 164);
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
          <stop offset="0" stopColor="#FFF8DC" /><stop offset="0.3" stopColor="#FADB8A" /><stop offset="0.5" stopColor="#E8B652" />
          <stop offset="0.52" stopColor="#B27A22" /><stop offset="0.78" stopColor="#D9A444" /><stop offset="1" stopColor="#F0C870" />
        </linearGradient>
        <filter id={`${id}s`} x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation={9} /></filter>
        <filter id={`${id}w`} x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation={40} /></filter>
        <clipPath id={`${id}c`}><rect x={0} y={y - size * 0.78} width={BW} height={size * 0.3} /></clipPath>
      </defs>
      {/* SHARP letters (owner 2026-12-15): a soft shadow kept BELOW the letters only, a dark gold "depth" copy 5 px down for a
          struck-metal edge, a crisp thin outline, a high-contrast gold face, and a hairline highlight along the top of each stroke.
          No screen-blend glow over the letters (it blurred their edges). */}
      <text x={CX} y={y + 12} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.1} fill="#000" opacity={0.75} filter={`url(#${id}s)`}>{name}</text>
      <text x={CX} y={y - 6} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.1} fill="#FFB850" opacity={0.16} filter={`url(#${id}w)`}>{name}</text>
      <text x={CX} y={y + 5} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.1} fill="#5A3808" stroke="#120902" strokeWidth={size * 0.034} paintOrder="stroke" strokeLinejoin="round">{name}</text>
      <text x={CX} y={y} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.1} fill={`url(#${id}g)`} stroke="#120902" strokeWidth={size * 0.026} paintOrder="stroke" strokeLinejoin="round">{name}</text>
      <text x={CX} y={y} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} letterSpacing={size * 0.1} fill="none" stroke="#FFF4CC" strokeWidth={1.6} opacity={0.55} clipPath={`url(#${id}c)`}>{name}</text>
      <text x={CX} y={ty} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={tagSize} letterSpacing={tagSpace} fill="#000" opacity={0.8} filter={`url(#${id}s)`}>{tagline}</text>
      <text x={CX} y={ty} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={tagSize} letterSpacing={tagSpace} fill="#F4E8CE" stroke="#120A04" strokeWidth={5} paintOrder="stroke" strokeLinejoin="round">{tagline}</text>
      {rules && <>{rule(-1)}{rule(1)}</>}
    </g>
  );
};

/* ---- the cast: three different men of the 4th-century Roman East (owner 2026-12-15: "diverse in looks"), all in the
   channel's CURRENT look (real hair, clean beards, round shoulders, 3/4 heads, form light). No named saints: they are the
   readers and copyists who kept the Scriptures. ---- */
const R = (l: Look): Look => ({...l, hairReal: true} as Look);
/** A young reader from Syria: olive skin, short dark curly hair, a short beard, a sage-green tunic and ochre mantle. */
const READER3: Look = R(withCleanBeard({...LAYMAN_4C, skin: '#CF9A68', skinShade: '#B07E50', robe: '#7C8A6C', robeShade: '#606E52', sleeveColor: '#7C8A6C',
  stripes: '#3A2A1E', himation: '#B8893E', hair: '#2A1C14', hairStyle: 'short', beard: 'trimmed', beardColor: '#2A1C14',
  face: {eyeShape: 'round', eyeGap: 44, nose: 'button', stache: 'thin', brow: 1.0, blush: 0.5}} as Look));
/** A middle-aged copyist from Egypt: deep brown skin, close black hair, a short black beard, white linen tunic with
    dark red stripes (clavi) and a brown mantle. */
const SCRIBE_EG: Look = R(withCleanBeard({...LAYMAN_4C, skin: '#9C6644', skinShade: '#7C4C30', robe: '#EDE5D2', robeShade: '#CFC4AA', sleeveColor: '#EDE5D2',
  stripes: '#7A1F1F', himation: '#7A5638', hair: '#1E1612', hairStyle: 'short', beard: 'short', beardColor: '#1E1612',
  face: {eyeShape: 'round', eyeGap: 44, nose: 'button', stache: 'full', brow: 1.0, blush: 0.15}} as Look));
/** An old Greek teacher: fair-olive skin, short white hair, a pointed white beard, deep blue tunic, cream mantle. */
const ELDER_GR: Look = R(withCleanBeard({...LAYMAN_4C, skin: '#E2B690', skinShade: '#C49670', robe: '#2E4462', robeShade: '#22344C', sleeveColor: '#2E4462',
  stripes: '#C9A24A', himation: '#E4DAC4', hair: '#E8E4DC', hairStyle: 'short', beard: 'pointed', beardColor: '#ECE8E0',
  face: {eyeShape: 'deep', eyeGap: 42, nose: 'hook', stache: 'droop', lines: true, hollowSoft: true, brow: 0.95, blush: 0.4}} as Look));

/** A young student from Cappadocia: light warm skin, wavy brown hair, a light young beard, a terracotta tunic, cream mantle. */
const STUDENT: Look = R(withCleanBeard({...LAYMAN_4C, skin: '#E0AE84', skinShade: '#C2906A', robe: '#9A5A3E', robeShade: '#7A4430', sleeveColor: '#9A5A3E',
  stripes: '#2A1C14', himation: '#E4DAC4', hair: '#6A4A30', hairStyle: 'short', beard: 'trimmed', beardColor: '#6A4A30',
  face: {eyeShape: 'almond', eyeGap: 44, nose: 'long', brow: 1.05, blush: 0.15, smile: 0.25, long: 1.05}} as Look));

export type Banner3Props = {name: string; tagline: string; nameSize?: number; tagW?: number; t?: number; mobile?: boolean;
  /** v5 (owner 2026-12-18, opt-in): true hands with defined fingers + real arms, each man doing his own thing (the reader looks
      up at the lamp, the copyist writes head down, the old teacher looks up at the student's question), the room lit from the
      lamp (warm pool on the table, darker edges), a larger tagline for the phone strip. */
  v5?: boolean};
/** Where everything stands. `wide` = v3.1 (desktop look). `mobile` (owner 2026-12-15: "on mobile I can't see the characters"):
    the YouTube phone app shows only the centre strip x 507–2053 / y 508–931, so the two WRITERS sit inside it on either side of
    a smaller wordmark, and the two standing men stay just outside it (they still show on desktop and TV). */
const LAYOUTS = {
  wide: {reader: 168, eg: 402, elder: 2190, student: 2402, egPot: 575, elPot: 2365, lampL: 650, lampR: 2420, hang: 300,
    codex: [858, 0.98], scroll: 1060, pile: 1590, glowL: 300, glowR: 2360, shadeL: 300, shadeR: 2400, shadeLamp: 650,
    nameSize: 164, nameY: 776, tagSize: 37, rules: true},
  mobile: {reader: 316, eg: 648, elder: 1914, student: 2252, egPot: 808, elPot: 2080, lampL: 470, lampR: 2440, hang: 470,
    codex: [1004, 0.84], scroll: 1700, pile: 1556, glowL: 470, glowR: 2300, shadeL: 520, shadeR: 2200, shadeLamp: 470,
    nameSize: 124, nameY: 772, tagSize: 29, rules: false},
};
export const ChannelBanner3: React.FC<Banner3Props> = ({name, tagline, nameSize: ns, tagW = 1172, t = 1.3, mobile = false, v5 = false}) => {
  const L = mobile ? LAYOUTS.mobile : LAYOUTS.wide;
  type Act = {acting?: any; aim?: [number, number]; pitch?: number; eyesClosed?: number; turn?: number};
  const EG_ACT: Act = v5 ? {acting: [[-1, 'calm', 0.6]], aim: [0.05, 1], pitch: 0.9, eyesClosed: 0.52} : {};
  const EL_ACT: Act = v5 ? {acting: [[-1, 'curious', 0.7]], aim: [0.95, -0.1], pitch: 0.0, eyesClosed: 0, turn: 0.45} : {};
  const nameSize = ns ?? L.nameSize;
  /** A writer seated behind the table, seen from the front: upper arms hang at his sides, forearms lie forward on the table,
      the left hand flat holding the sheet, the right hand writing with a REED pen (never a quill: 4th century). */
  const writer = (look: Look, x: number, y: number, seed: number, layer: 'body' | 'arms', turn0: number, light: {color: string; angle: number; strength: number}, pen: number, act: Act = {}) => {
    const turn = act.turn ?? turn0;
    return (
    <CharacterRig look={look} x={x} y={y} scale={0.72} t={t + seed} seed={seed} layer={layer} hideBelow feetHidden shadow={false} blinks={false} darts={false}
      acting={act.acting ?? [[-1, 'calm', 0.6]]} aim={act.aim ?? [turn * 0.2, 1]} pitch={act.pitch ?? 0.62} turn={turn} turnMode="threeQuarter"
      hands={{l: [-80, -268], r: [60 + pen, -264]}} handShape={{l: 'open', r: 'pinch'}} eyesClosed={act.eyesClosed ?? 0.24} hold={layer === 'arms' ? {r: <ReedPenHeld s={2.2} />} : undefined}
      elbowsAtSides roundShoulders light={light} formLight bounce="#8A6A48" autoPose={false} />
    );
  };
  const LEFT_LIGHT = {color: '#FFC870', angle: 25, strength: 0.9};       // lamps to his right (screen right) and above
  const RIGHT_LIGHT = {color: '#FFC870', angle: 155, strength: 0.9};     // the big lamp is to his left (screen left)
  const WY = 1062;
  return (
    <CharacterStyleContext.Provider value={v5 ? {faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical', hands: 'defined', handModel: 'true', handSize: 1.05, arms: 'real'}
      : {faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1], eyeTurn: 'physical'}}>
      <AbsoluteFill style={{background: '#000'}}>
        <svg viewBox={`0 0 ${BW} ${BH}`} width={BW} height={BH} style={{position: 'absolute', inset: 0}}>
          <Room />
          <Sconces t={t} />
          {/* warm air around the lamps, behind everyone */}
          <Glow x={CX} y={610} r={900} o={0.5} col="#FFB050" />
          <Glow x={L.glowL} y={560} r={420} o={0.36} col="#FFB050" />
          <Glow x={L.glowR} y={760} r={420} o={0.38} col="#FFB050" />
          {/* left: the young reader standing with an open scroll held by both rollers, then the Egyptian copyist */}
          <CharacterRig look={READER3} x={L.reader} y={1060} scale={0.66} t={t + 3} seed={11} hideBelow feetHidden shadow={false} blinks={false} darts={false}
            acting={v5 ? [[-1, 'wonder', 0.9]] : [[-1, 'calm', 0.6]]} aim={v5 ? [0.55, -0.9] : [0.1, 0.6]} pitch={v5 ? -0.4 : 0.3} turn={v5 ? 0.42 : 0.3} turnMode="threeQuarter"
            hands={{l: [-97, -268], r: [97, -268]}} handShape={{l: 'grip', r: 'grip'}} hold={{l: <OpenScrollHeld w={194} />}}
            elbowsAtSides roundShoulders light={LEFT_LIGHT} formLight bounce="#8A6A48" autoPose={false} />
          {writer(SCRIBE_EG, L.eg, WY, 155, 'body', 0.22, LEFT_LIGHT, 0, EG_ACT)}
          {/* right: the old teacher writing in a codex */}
          {writer(ELDER_GR, L.elder, WY, 367, 'body', -0.2, RIGHT_LIGHT, 4, EL_ACT)}
          {/* far right: the young student standing with a codex at his chest, listening toward the centre */}
          <CharacterRig look={STUDENT} x={L.student} y={1060} scale={0.66} t={t + 5} seed={23} hideBelow feetHidden shadow={false} blinks={false} darts={false}
            acting={v5 ? [[-1, 'calm', 0.7]] : [[-1, 'calm', 0.7]]} aim={v5 ? [-0.65, 0.05] : [-0.3, 0.3]} pitch={v5 ? 0.05 : 0.15} turn={v5 ? -0.12 : -0.32} turnMode="threeQuarter" pose="book" hold={{l: <GospelHeld />}}
            roundShoulders light={RIGHT_LIGHT} formLight bounce="#8A6A48" autoPose={false} />
          <Table />
          {v5 && <TablePool />}
          <Sheet cx={L.eg} w={270} />
          <Sheet cx={L.elder} w={270} />
          <InkPot x={L.egPot} y={TB + 34} />
          <InkPot x={L.elPot} y={TB + 36} />
          {writer(SCRIBE_EG, L.eg, WY, 155, 'arms', 0.22, LEFT_LIGHT, 0, EG_ACT)}
          {writer(ELDER_GR, L.elder, WY, 367, 'arms', -0.2, RIGHT_LIGHT, 4, EL_ACT)}
          <OpenCodex3 x={L.codex[0]} y={TB + 48} s={L.codex[1]} />
          <g transform={`translate(${L.scroll} ${TB + 24})`}><ScrollRolled x={0} y={0} a={-4} s={0.5} len={140} /></g>
          <BookPile x={L.pile} y={TB + 50} />
          <SceneShade dark={v5 ? 0.62 : 0.4} lights={[{x: CX, y: 640, r: 1050}, {x: L.shadeL, y: 620, r: 560}, {x: L.shadeR, y: 760, r: 560}, {x: L.shadeLamp, y: 820, r: 320}]} />
          {/* the light sources themselves (drawn after the shade: they ARE the light) */}
          <HangingLamp2 x={L.hang} y={492} t={t} />
          <HeroLamp x={L.lampL} y={TB + 30} s={0.4} t={t + 0.7} bloom={0.7} />
          <HeroLamp x={L.lampR} y={TB + 32} s={0.36} t={t + 1.9} bloom={0.75} />
          <BronzeStand x={CX} y={TB + 26} h={244} dim={0.5} />
          <HeroLamp x={CX - 8} y={TB + 26 - 254} s={0.98} t={t} bloom={1.1} />
          <Bokeh t={t} />
          <Wordmark name={name} tagline={tagline} size={nameSize} y={L.nameY} tagW={tagW} tagSize={v5 ? 33 : L.tagSize} tagSpace={v5 ? 1 : 3} rules={L.rules} />
          <defs><radialGradient id="bn3v" cx="0.5" cy="0.48" r="0.72"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={v5 ? 0.82 : 0.7} /></radialGradient></defs>
          <rect width={BW} height={BH} fill="url(#bn3v)" />
        </svg>
      </AbsoluteFill>
    </CharacterStyleContext.Provider>
  );
};

export const BannerLampstand3: React.FC = () => <ChannelBanner3 name="LAMPSTAND" tagline="Bible Questions · Real History · For Every Christian" />;

export const BannerLampstand4: React.FC = () => <ChannelBanner3 mobile name="LAMPSTAND" tagline="Bible Questions · Real History · For Every Christian" />;

/** v5 (owner 2026-12-18): BannerLampstand4 + true hands, each man his own action, lamp-lit room, larger tagline. */
export const BannerLampstand5: React.FC = () => <ChannelBanner3 mobile v5 name="LAMPSTAND" tagline="Bible Questions · Real History · For Every Christian" />;

/** v5 with the channel NAME taken off (owner 2026-12-24: "take away the name lampstand ... leave all else the same"). */
export const BannerLampstand5NoName: React.FC = () => <ChannelBanner3 mobile v5 name="" tagline="Bible Questions · Real History · For Every Christian" />;
