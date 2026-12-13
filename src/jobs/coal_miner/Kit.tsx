// Shared pieces for the coal-miner video: lamp light (true dark outside the flame's pool — a safety lamp is ~1 candle),
// coal dust motes that only show inside the light, captions (Jobs style), stamp labels, the hook headline, a counter.
import React from 'react';
import {INK} from '../rig/style';
import {hash01} from '../engine/presets';
import type {Word} from './timing';

export type Light = {x: number; y: number; r: number; k?: number};
/** Darkness everywhere except soft pools around each light (world coords, drawn INSIDE the camera group). `base` = how
 *  dark the dark is (0.97 ≈ black rock you can just make out). Warm glow added on top. */
export const LampDark: React.FC<{id: string; lights: Light[]; base?: number; warm?: number; box?: [number, number, number, number]}> = ({id, lights, base = 0.965, warm = 0.22, box = [-3000, -3000, 9000, 9000]}) => (
  <g pointerEvents="none">
    <defs>
      <radialGradient id={`${id}-g`}>
        <stop offset="0" stopColor="#000" stopOpacity={1} />
        <stop offset="0.42" stopColor="#000" stopOpacity={0.96} />
        <stop offset="0.75" stopColor="#000" stopOpacity={0.5} />
        <stop offset="1" stopColor="#000" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-w`}>
        <stop offset="0" stopColor="#FFC66A" stopOpacity={0.9} />
        <stop offset="0.5" stopColor="#E08A2E" stopOpacity={0.25} />
        <stop offset="1" stopColor="#E08A2E" stopOpacity={0} />
      </radialGradient>
      <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={box[0]} y={box[1]} width={box[2]} height={box[3]}>
        <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} fill="#FFF" />
        {lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r * 1.3 * (l.k ?? 1)} fill={`url(#${id}-g)`} />)}
      </mask>
    </defs>
    <rect x={box[0]} y={box[1]} width={box[2]} height={box[3]} fill="#050407" opacity={base} mask={`url(#${id}-m)`} />
    {lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r * 0.95 * (l.k ?? 1)} fill={`url(#${id}-w)`} opacity={warm * 1.4} style={{mixBlendMode: 'screen'}} />)}
    {lights.map((l, i) => <circle key={`h${i}`} cx={l.x} cy={l.y} r={Math.max(18, l.r * 0.05)} fill="#FFF4D2" opacity={0.55} style={{mixBlendMode: 'screen', filter: 'blur(6px)'}} />)}
  </g>
);

/** Coal dust motes drifting in the lamp light (seeded Brownian-ish drift, slow settle). Only visible near a light. */
export const DustMotes: React.FC<{t: number; light: Light; n?: number; seed?: string; amt?: number; fall?: number}> = ({t, light, n = 40, seed = 'dust', amt = 1, fall = 6}) => (
  <g pointerEvents="none">
    {Array.from({length: n}, (_, i) => {
      const a = hash01(seed, i) * 6.283, rr = Math.sqrt(hash01(seed, i + 50)) * light.r * 0.85;
      const x = light.x + Math.cos(a) * rr + 14 * Math.sin(t * (0.3 + hash01(seed, i + 3) * 0.5) + i);
      const y0 = light.y + Math.sin(a) * rr * 0.8;
      const y = y0 + (((t * fall * (0.5 + hash01(seed, i + 9)) + i * 17) % 120) - 60);
      const d = Math.hypot(x - light.x, y - light.y) / light.r;
      const o = Math.max(0, 1 - d) * amt * (0.4 + 0.6 * hash01(seed, i + 2));
      return <circle key={i} cx={x} cy={y} r={1.6 + 2.2 * hash01(seed, i + 4)} fill="#FFE2A8" opacity={o * 0.8} />;
    })}
  </g>
);

/* ------------------------------------------------------------- text ------------------------------------------------------------- */
const FONT = "'Fredoka', 'Baloo 2', sans-serif";
const CREAM = '#F3E6CC', HONEY = '#E0A43A', UMBER = '#2A1D14';
const outline = (w: number) => ({paintOrder: 'stroke' as const, stroke: UMBER, strokeWidth: w, strokeLinejoin: 'round' as const});

/** Hook headline: the whole hook on screen from frame 0 (FACT in cream, TWIST in honey), y 10–24 %. */
export const HookHead: React.FC<{lines: [string, string]; frame: number}> = ({lines, frame}) => {
  const pop = (d: number) => { const u = Math.min(1, Math.max(0, (frame - d) / 3)); return 0.88 + 0.12 * u; };
  return (
    <g fontFamily={FONT} fontWeight={700} textAnchor="middle">
      <text x={540} y={250} fontSize={86} fill={CREAM} style={outline(16)} transform={`translate(540 250) scale(${pop(0)}) translate(-540 -250)`}>{lines[0]}</text>
      <text x={540} y={370} fontSize={98} fill={HONEY} style={outline(18)} transform={`translate(540 370) scale(${pop(2)}) translate(-540 -370)`}>{lines[1]}</text>
    </g>
  );
};

/** Captions: 1–3 words (≤ 14 letters), cut at punctuation, hard swap + 3-frame pop, cream with the KEY words in honey and a
 *  hand-drawn underline swoosh on the emphasis words. y ≈ 66 %. Hidden while `off(t)`. */
export function chunk(words: Word[]): {w: Word[]; t0: number; t1: number}[] {
  const out: {w: Word[]; t0: number; t1: number}[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) out.push({w: cur, t0: cur[0].start, t1: cur[cur.length - 1].end}); cur = []; };
  for (const w of words) {
    const len = cur.reduce((a, x) => a + x.word.length + 1, 0) + w.word.length;
    if (cur.length >= 3 || len > 15) flush();
    cur.push(w);
    if (/[.,?!]$/.test(w.word)) flush();
  }
  flush();
  for (let i = 0; i < out.length; i++) out[i].t1 = Math.min(out[i + 1]?.t0 ?? out[i].t1 + 0.6, out[i].t1 + 0.6);
  return out;
}
const clean = (s: string) => s.replace(/[^A-Za-z0-9'£]/g, '');
export const Captions: React.FC<{t: number; words: Word[]; keys: string[]; swoosh: string[]; off: (t: number) => boolean; y?: number}> = ({t, words, keys, swoosh, off, y = 1270}) => {
  if (off(t)) return null;
  const ch = chunk(words).find((c) => t >= c.t0 - 0.04 && t < c.t1);
  if (!ch) return null;
  const pop = 0.86 + 0.14 * Math.min(1, (t - ch.t0 + 0.04) * 10);
  const txt = ch.w.map((w) => clean(w.word).toUpperCase());
  const size = Math.min(96, 920 / Math.max(6, txt.join(' ').length * 0.7));
  const widths = txt.map((s) => s.length * size * 0.64 + size * 0.42);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = 540 - total / 2;
  return (
    <g fontFamily={FONT} fontWeight={700} transform={`translate(540 ${y}) scale(${pop}) translate(-540 ${-y})`}>
      {txt.map((s, i) => {
        const cx = x + widths[i] / 2; x += widths[i];
        const isKey = keys.includes(s), sw = swoosh.includes(s);
        const prog = Math.min(1, Math.max(0, (t - ch.w[i].start) / (4 / 30)));
        return (
          <g key={i}>
            <text x={cx} y={y} fontSize={size} textAnchor="middle" fill={isKey ? HONEY : CREAM} style={outline(size * 0.16)}>{s}</text>
            {sw && t >= ch.w[i].start && <path d={`M${cx - widths[i] * 0.42} ${y + size * 0.22} q${widths[i] * 0.42} ${size * 0.16} ${widths[i] * 0.84} ${-size * 0.05}`} stroke={HONEY} strokeWidth={size * 0.09} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} style={outline(0) as any} />}
          </g>
        );
      })}
    </g>
  );
};

/** Stamp label (place/date, "STOPPED"): slams on with a 4-frame overshoot, slight rotation, inked double border. */
export const Stamp: React.FC<{t: number; at: number; until?: number; x: number; y: number; text: string; color?: string; size?: number; rot?: number; sub?: string}> = ({t, at, until = Infinity, x, y, text, color = CREAM, size = 64, rot = -3, sub}) => {
  if (t < at || t > until) return null;
  const u = (t - at) * 30;
  const sc = u < 3 ? 1.45 - 0.17 * u : u < 6 ? 0.94 + 0.02 * (u - 3) : 1;
  const w = text.length * size * 0.62 + size * 0.9, h = size * 1.55 + (sub ? size * 0.7 : 0);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} fontFamily={FONT} fontWeight={700} textAnchor="middle">
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke={color} strokeWidth={7} style={outline(16) as any} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke={color} strokeWidth={7} />
      <text x={0} y={sub ? -size * 0.05 : size * 0.34} fontSize={size} fill={color} style={outline(size * 0.16)}>{text}</text>
      {sub && <text x={0} y={size * 0.78} fontSize={size * 0.5} fill={color} style={outline(size * 0.1)}>{sub}</text>}
    </g>
  );
};

/** Small arrow label pointing at something ("BLUE TIP = GAS"). */
export const Callout: React.FC<{t: number; at: number; x: number; y: number; tx: number; ty: number; text: string; color?: string}> = ({t, at, x, y, tx, ty, text, color = HONEY}) => {
  if (t < at) return null;
  const u = Math.min(1, (t - at) * 7);
  return (
    <g fontFamily={FONT} fontWeight={700} opacity={1}>
      <path d={`M${x} ${y + 20} Q${(x + tx) / 2 + 40} ${(y + ty) / 2} ${tx} ${ty}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - u} style={outline(14) as any} />
      <path d={`M${x} ${y + 20} Q${(x + tx) / 2 + 40} ${(y + ty) / 2} ${tx} ${ty}`} stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - u} />
      <text x={x} y={y} fontSize={62} textAnchor="middle" fill={color} style={outline(12)} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * u}) translate(${-x} ${-y})`}>{text}</text>
    </g>
  );
};

/** HOUR counter for "all day": big numerals top-left that tick with a click. */
export const HourCounter: React.FC<{t: number; t0: number; t1: number; from: number; to: number; x?: number; y?: number}> = ({t, t0, t1, from, to, x = 540, y = 300}) => {
  if (t < t0 - 0.05 || t > t1 + 0.6) return null;
  const n = Math.round(from + (to - from) * Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
  return (
    <g fontFamily={FONT} fontWeight={700} textAnchor="middle">
      <text x={x} y={y} fontSize={64} fill={CREAM} style={outline(12)}>HOUR</text>
      <text x={x} y={y + 120} fontSize={140} fill={n >= to ? HONEY : CREAM} style={outline(20)}>{n}</text>
    </g>
  );
};
