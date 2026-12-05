import React from 'react';
import {random} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';
import {uidOf} from '../props/Nature';
import {Flame} from '../moral/MoralProps';
import {TexRect} from '../components/Tex';

/* Shared pieces for "Who actually chose the books of the Bible?" (canon). No boxes or borders behind text (owner rule):
   labels are outlined lettering with a soft shadow. */
export const INK = '#1B1611';
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const p01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (u: number) => 1 - Math.pow(1 - cl(u), 3);
export const eio = (u: number) => {
  const x = cl(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const lin = (a: number, b: number, u: number) => a + (b - a) * cl(u);
/** 3-frame pop (0.9 → 1.0), hard in — no opacity fades on text (captions v2 rule). */
export const pop = (t: number, t0: number) => (t < t0 ? 0 : 0.9 + 0.1 * eo((t - t0) / 0.1));

/* ---------------- lettering ---------------- */
type LabelP = {x: number; y: number; text: string; t: number; at: number; size?: number; col?: string; font?: 'cinzel' | 'mont' | 'garamond'; anchor?: 'middle' | 'start' | 'end'; stroke?: number; spacing?: number; until?: number; rot?: number};
/** Outlined lettering that pops in on a word time (screen or world space). */
export const Label: React.FC<LabelP> = ({x, y, text, t, at, size = 56, col = '#F2D27A', font = 'cinzel', anchor = 'middle', stroke, spacing, until, rot = 0}) => {
  const k = pop(t, at);
  if (k <= 0 || (until !== undefined && t >= until)) return null;
  const fam = font === 'cinzel' ? "'Cinzel', serif" : font === 'mont' ? "'Montserrat', sans-serif" : "'EB Garamond', serif";
  const w = font === 'garamond' ? 600 : font === 'mont' ? 800 : 900;
  const sw = stroke ?? Math.max(6, size * 0.16);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
      {text.split('\n').map((ln, i) => (
        <g key={i}>
          <text x={4} y={i * size * 1.12 + 5} textAnchor={anchor} fontFamily={fam} fontWeight={w} fontStyle={font === 'garamond' ? 'italic' : undefined} fontSize={size} letterSpacing={spacing} fill="#000" opacity={0.35} stroke="#000" strokeWidth={sw} strokeLinejoin="round">{ln}</text>
          <text x={0} y={i * size * 1.12} textAnchor={anchor} fontFamily={fam} fontWeight={w} fontStyle={font === 'garamond' ? 'italic' : undefined} fontSize={size} letterSpacing={spacing} fill={col} stroke={INK} strokeWidth={sw} strokeLinejoin="round" paintOrder="stroke">{ln}</text>
        </g>
      ))}
    </g>
  );
};

/** A red stamp that SLAMS down (big → 1.0 over 3 frames, then a tiny settle): ✕ + a word. */
export const Stamp: React.FC<{x: number; y: number; t: number; at: number; word: string; s?: number; rot?: number; col?: string; cross?: boolean}> = ({x, y, t, at, word, s = 1, rot = -12, col = '#E0352B', cross = true}) => {
  if (t < at) return null;
  const u = (t - at) / 0.1;
  const k = u < 1 ? lin(1.9, 0.96, eo(u)) : 0.96 + 0.04 * eo(cl((t - at - 0.1) / 0.12));
  const o = u < 1 ? lin(0.4, 1, u) : 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k * s})`} opacity={o}>
      {cross && (
        <g>
          <path d="M -150 -150 L 150 150 M 150 -150 L -150 150" stroke={INK} strokeWidth={70} strokeLinecap="round" opacity={0.85} />
          <path d="M -150 -150 L 150 150 M 150 -150 L -150 150" stroke={col} strokeWidth={50} strokeLinecap="round" />
        </g>
      )}
      <text x={0} y={cross ? 260 : 40} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={900} fontSize={130} letterSpacing={10} fill={col} stroke={INK} strokeWidth={16} paintOrder="stroke">{word}</text>
    </g>
  );
};

/* ---------------- scrolls and books ---------------- */
/** A rolled scroll lying on its side (length along x), with a tie. */
export const ScrollRolled: React.FC<{x: number; y: number; s?: number; a?: number; col?: string; tie?: string; len?: number}> = ({x, y, s = 1, a = 0, col = '#EADBB4', tie = '#9E2B22', len = 150}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-len / 2} y={-22} width={len} height={44} rx={6} fill={col} stroke={INK} strokeWidth={5} />
    <rect x={-len / 2} y={-22} width={len} height={14} rx={6} fill="#FFF6DC" opacity={0.45} />
    <rect x={-len / 2} y={8} width={len} height={14} rx={6} fill="#000" opacity={0.12} />
    <ellipse cx={len / 2} cy={0} rx={10} ry={22} fill="#D9C69A" stroke={INK} strokeWidth={5} />
    <ellipse cx={len / 2} cy={0} rx={4} ry={9} fill="#8A6A44" />
    <rect x={-12} y={-24} width={14} height={48} fill={tie} stroke={INK} strokeWidth={4} />
  </g>
);
/** A scroll held open (two rollers), optional lines of text; `w` = open width. */
export const ScrollOpen: React.FC<{x: number; y: number; w?: number; h?: number; s?: number; a?: number; lines?: number; title?: string; titleSize?: number; children?: React.ReactNode}> = ({x, y, w = 260, h = 170, s = 1, a = 0, lines = 6, title, titleSize = 26, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#F2E6C8" stroke={INK} strokeWidth={5} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#C9A96A" opacity={0.12} />
    {Array.from({length: lines}).map((_, i) => <line key={i} x1={-w / 2 + 22} x2={w / 2 - 22 - (i % 3) * 18} y1={-h / 2 + (title ? 52 : 26) + i * ((h - (title ? 64 : 40)) / Math.max(1, lines - 1))} y2={-h / 2 + (title ? 52 : 26) + i * ((h - (title ? 64 : 40)) / Math.max(1, lines - 1))} stroke="#7A5E3E" strokeWidth={3} opacity={0.75} />)}
    {title && <text x={0} y={-h / 2 + 34} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={titleSize} fill="#7A1F1F">{title}</text>}
    {children}
    <rect x={-w / 2 - 20} y={-h / 2 - 14} width={22} height={h + 28} rx={10} fill="#D9C69A" stroke={INK} strokeWidth={5} />
    <rect x={w / 2 - 2} y={-h / 2 - 14} width={22} height={h + 28} rx={10} fill="#D9C69A" stroke={INK} strokeWidth={5} />
    {[-1, 1].map((sd) => [-1, 1].map((v) => <circle key={`${sd}${v}`} cx={sd * (w / 2 + 9) - (sd < 0 ? 0 : 0)} cy={v * (h / 2 + 22)} r={9} fill="#8A6A44" stroke={INK} strokeWidth={4} />))}
  </g>
);
/** Held scroll (for `hold`): a closed scroll gripped in the middle. */
export const ScrollHeld: React.FC<{a?: number; s?: number}> = ({a = -10, s = 1.6}) => (
  <g transform={`rotate(${a}) scale(${s})`}><ScrollRolled x={0} y={0} len={120} /></g>
);
/** Held open scroll for a reader (two hands would be ideal; held at the chest in one hand, the free end hanging). */
export const ReaderScroll: React.FC = () => (
  <g transform="translate(-60 -40) rotate(-4)">
    <rect x={-10} y={-70} width={150} height={190} fill="#F2E6C8" stroke={INK} strokeWidth={5} />
    {Array.from({length: 7}).map((_, i) => <line key={i} x1={8} x2={122 - (i % 2) * 14} y1={-46 + i * 24} y2={-46 + i * 24} stroke="#7A5E3E" strokeWidth={4} opacity={0.75} />)}
    <rect x={-22} y={-82} width={24} height={214} rx={11} fill="#D9C69A" stroke={INK} strokeWidth={5} />
    <rect x={130} y={-82} width={24} height={214} rx={11} fill="#D9C69A" stroke={INK} strokeWidth={5} />
  </g>
);

/* ---------------- the Roman world (real coastlines) ---------------- */
const landGeo = feature(land50 as never, (land50 as never as {objects: {land: never}}).objects.land) as never;
const proj = geoMercator().center([20.5, 38.6]).scale(2000).translate([540, 1000]);
const LAND_D = geoPath(proj)(landGeo) ?? '';
export const MP = (lon: number, lat: number) => proj([lon, lat]) as [number, number];
export const PLACES: Record<string, [number, number]> = {
  Rome: [12.5, 41.9], Alexandria: [29.92, 31.2], Nicaea: [29.72, 40.43], Jerusalem: [35.21, 31.77], Antioch: [36.2, 36.2],
  Ephesus: [27.34, 37.94], Corinth: [22.88, 37.91], Carthage: [10.32, 36.85], Lyon: [4.83, 45.76], Smyrna: [27.14, 38.42],
  Thessalonica: [22.94, 40.64], Caesarea: [34.9, 32.5], Athens: [23.73, 37.98],
};
/** Old-map Mediterranean: sea with gentle ripples, parchment land, optional night dimming. */
export const MedMap: React.FC<{t: number; dim?: number; warm?: number; children?: React.ReactNode}> = ({t, dim = 0, warm = 0, children}) => {
  const id = uidOf();
  return (
    <g>
      <defs><radialGradient id={`${id}s`} cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#3A5A72" /><stop offset="1" stopColor="#1A2A3A" /></radialGradient></defs>
      <rect x={-400} y={-400} width={1880} height={2720} fill={`url(#${id}s)`} />
      {Array.from({length: 30}).map((_, i) => {
        const x = random(`cmx${i}`) * 1180 - 50, y = 650 + random(`cmy${i}`) * 900;
        return <path key={i} d={`M ${x - 18} ${y} q 9 -6 18 0 t 18 0`} stroke="#6A8AA2" strokeWidth={2.5} fill="none" opacity={0.22 + 0.2 * Math.sin(t * 1.4 + i)} />;
      })}
      <path d={LAND_D} fill="#D9C49A" stroke="#6A4E2E" strokeWidth={3} />
      <path d={LAND_D} fill="none" stroke="#B89A6A" strokeWidth={14} opacity={0.25} />
      <TexRect x={-400} y={-400} w={1880} h={2720} name="grime" s={1.2} blend="multiply" o={0.18} />
      {warm > 0 && <rect x={-400} y={-400} width={1880} height={2720} fill="#FFB24A" opacity={0.1 * warm} style={{mixBlendMode: 'soft-light'}} />}
      {dim > 0 && <rect x={-400} y={-400} width={1880} height={2720} fill="#06080C" opacity={dim} />}
      {children}
    </g>
  );
};
export const CityDot: React.FC<{name: string; t: number; lit?: number; label?: boolean; size?: number; side?: 'l' | 'r'; dy?: number}> = ({name, t, lit = 1, label = true, size = 40, side, dy = 0}) => {
  const [x, y] = MP(...PLACES[name]);
  const left = side ? side === 'l' : x > 760;
  return (
    <g>
      {lit > 0 && <circle cx={x} cy={y} r={52 * lit} fill="#FFD27A" opacity={0.45 * lit * (0.85 + 0.15 * Math.sin(t * 3 + x))} />}
      <circle cx={x} cy={y} r={14} fill={lit > 0.5 ? '#FFE7A0' : '#5A3A22'} stroke={INK} strokeWidth={4} />
      {label && <text x={left ? x - 22 : x + 22} y={y - 14 + dy} textAnchor={left ? 'end' : 'start'} fontFamily="'Cinzel', serif" fontWeight={900} fontSize={size} fill="#3A2614" stroke="#F4E8CC" strokeWidth={8} paintOrder="stroke">{name.toUpperCase()}</text>}
    </g>
  );
};

/* ---------------- lamps ---------------- */
export const HangingLamp: React.FC<{x: number; y: number; t: number; seed?: number; s?: number; chain?: number}> = ({x, y, t, seed = 0, s = 1, chain = 200}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 0.9 + seed) * 1.5})`}>
    <line x1={0} y1={-chain} x2={0} y2={0} stroke="#6A5A3A" strokeWidth={3} />
    <ellipse cx={0} cy={10} rx={30} ry={12} fill="#C99A3A" stroke={INK} strokeWidth={3} />
    <Flame x={0} y={4} s={0.3} t={t} seed={seed} />
  </g>
);
