// TimelineRibbon — TIME MADE VISIBLE, to scale (scholar-script FACT_ILLUSTRATION §4: "a time jump gets a counter or a
// timeline bar drawn TO SCALE"). One reusable ribbon for every "years later", "before that", "the first record is from…".
//
//   <TimelineRibbon at={T.check} from={150} to={400}
//     view={[[T.check, 150, 400], [T.counting, 180, 380]]}          // the camera glides along time (eased)
//     pins={[{year: 200, label: 'TERTULLIAN', at: T.tert, color: GOLD}, {year: 354, label: 'FIRST SUN FEAST', at: T.rec}]}
//     gaps={[{a: 200, b: 354, at: T.before, label: 'YEARS EARLIER'}]} />
//
// A value is a year by default (negative = BC; the label says "AD 200" / "500 BC"); pass `fmt` for months or days.
// The window, pins, spans and gaps are all keyed to SECONDS so each lands on its word.
import React from 'react';
import {INK, OFFWHITE, PARCH, YELLOW, cue, easeOut, easeOutBack, lerp, outlined, smooth, useT} from './core';

export type Pin = {year: number; label: string; sub?: string; at: number; color?: string; side?: 'up' | 'down'};
export type Span = {from: number; to: number; label?: string; at: number; dur?: number; color?: string};
export type Gap = {a: number; b: number; at: number; dur?: number; label?: string; color?: string};

export type TimelineRibbonProps = {
  at: number;
  /** the whole ribbon's extent */
  from: number;
  to: number;
  /** camera keys [seconds, windowStart, windowEnd]; eased between keys (default: the whole ribbon) */
  view?: [number, number, number][];
  pins?: Pin[];
  spans?: Span[];
  gaps?: Gap[];
  /** ribbon centre line (px). Default 760 — inside the action zone, clear of the caption band */
  y?: number;
  fmt?: (v: number) => string;
  /** unique id when two ribbons are on screen */
  id?: string;
  /** label every this many units (default: a nice step for ~5 labels in view) */
  step?: number;
  t?: number;
};

export const yearFmt = (v: number) => (v <= 0 ? `${Math.round(1 - v)} BC` : `AD ${Math.round(v)}`);
const niceStep = (span: number) => {
  const raw = span / 5;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
};

const PAD = 90;

export const TimelineRibbon: React.FC<TimelineRibbonProps> = ({at, from, to, view, pins = [], spans = [], gaps = [], y = 760, fmt = yearFmt, step, id = 'a', t: tp}) => {
  const t = useT(tp);
  if (t < at) return null;
  // eased window
  const keys = view && view.length ? view : [[at, from, to] as [number, number, number]];
  let s = keys[0][1], e = keys[0][2];
  for (let i = 1; i < keys.length; i++) {
    const k = smooth((t - keys[i - 1][0]) / Math.max(0.3, keys[i][0] - keys[i - 1][0]));
    if (t >= keys[i - 1][0]) { s = lerp(keys[i - 1][1], keys[i][1], k); e = lerp(keys[i - 1][2], keys[i][2], k); }
  }
  const X = (v: number) => PAD + ((v - s) / (e - s)) * (1080 - 2 * PAD);
  const grow = cue(t, at, 0.45, easeOut);                       // the ribbon unrolls from the left
  const st = step ?? niceStep(e - s);
  const ticks: number[] = [];
  for (let v = Math.ceil(Math.max(from, s - st) / st) * st; v <= Math.min(to, e + st); v += st) ticks.push(v);
  const minor = st / 5;
  const minors: number[] = [];
  for (let v = Math.ceil(Math.max(from, s) / minor) * minor; v <= Math.min(to, e); v += minor) minors.push(v);
  const x0 = Math.max(X(from), -40), x1 = Math.min(X(to), 1120);
  const xr = lerp(x0, x1, grow);
  const H = 54;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <defs>
          <clipPath id={`tl-grow-${id}`}><rect x={-50} y={0} width={xr + 50} height={1920} /></clipPath>
          <linearGradient id="tl-ribbon" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F6ECD2" />
            <stop offset="1" stopColor="#D9C79E" />
          </linearGradient>
        </defs>
        <g clipPath={`url(#tl-grow-${id})`}>
          {/* ribbon body with ink outline + a soft shadow under it */}
          <rect x={x0} y={y - H / 2 + 10} width={x1 - x0} height={H} rx={10} fill="#000" opacity={0.25} />
          <rect x={x0} y={y - H / 2} width={x1 - x0} height={H} rx={10} fill="url(#tl-ribbon)" stroke={INK} strokeWidth={7} />
          {/* spans: coloured bars that GROW along time (a duration you can see) */}
          {spans.map((sp, i) => {
            if (t < sp.at) return null;
            const k = cue(t, sp.at, sp.dur ?? 0.7, smooth);
            const a = X(sp.from), b = lerp(a, X(sp.to), k);
            return <rect key={i} x={Math.min(a, b)} y={y - H / 2 + 8} width={Math.abs(b - a)} height={H - 16} rx={6} fill={sp.color ?? '#B3142A'} opacity={0.92} />;
          })}
          {minors.map((v) => <line key={`m${v}`} x1={X(v)} x2={X(v)} y1={y + H / 2 - 14} y2={y + H / 2 - 4} stroke={INK} strokeWidth={3} opacity={0.5} />)}
          {ticks.map((v) => (
            <g key={`t${v}`} opacity={X(v) < 70 || X(v) > 1010 || pins.some((p) => t >= p.at && Math.abs(X(p.year) - X(v)) < 70) ? 0 : 1}>
              <line x1={X(v)} x2={X(v)} y1={y - H / 2 + 4} y2={y + H / 2 - 4} stroke={INK} strokeWidth={4} opacity={0.75} />
              <text x={X(v)} y={y + H / 2 + 50} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={34} fill={OFFWHITE} stroke={INK} strokeWidth={8} paintOrder="stroke">{fmt(v)}</text>
            </g>
          ))}
        </g>
        {/* gaps: a bracket over the ribbon whose number COUNTS UP as it opens */}
        {gaps.map((g, i) => {
          if (t < g.at) return null;
          const k = cue(t, g.at, g.dur ?? 0.8, smooth);
          const a = X(g.a), b = lerp(a, X(g.b), k);
          const top = y - H / 2 - 64;
          const n = Math.round(Math.abs(g.b - g.a) * k);
          const col = g.color ?? YELLOW;
          return (
            <g key={`g${i}`}>
              <path d={`M${a} ${top + 34} L${a} ${top} L${b} ${top} L${b} ${top + 34}`} fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
              <path d={`M${a} ${top + 34} L${a} ${top} L${b} ${top} L${b} ${top + 34}`} fill="none" stroke={col} strokeWidth={6} strokeLinejoin="round" />
              <text x={(a + b) / 2} y={top - (g.label ? 66 : 22)} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={900} fontSize={64} fill={col} stroke={INK} strokeWidth={12} paintOrder="stroke">{n}</text>
              {g.label && <text x={(a + b) / 2} y={top - 18} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={38} fill={OFFWHITE} stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={k}>{g.label}</text>}
            </g>
          );
        })}
      </svg>
      {/* pins drop onto the ribbon (anticipation from above, small overshoot) — labels stay readable, alternating sides */}
      {pins.map((p, i) => {
        if (t < p.at) return null;
        const k = cue(t, p.at, 0.32, easeOutBack);
        const px = X(p.year);
        if (px < -60 || px > 1140) return null;
        const up = (p.side ?? (i % 2 === 0 ? 'up' : 'down')) === 'up';
        const col = p.color ?? '#B3142A';
        const stem = 150;
        const headY = up ? y - stem : y + stem + 40;
        const drop = (1 - k) * (up ? -70 : 70);
        return (
          <div key={`p${i}`} style={{position: 'absolute', inset: 0, opacity: Math.min(1, k * 2)}}>
            <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
              <line x1={px} x2={px} y1={y + (up ? -H / 2 : H / 2) + drop * 0.2} y2={headY + drop} stroke={INK} strokeWidth={11} strokeLinecap="round" />
              <line x1={px} x2={px} y1={y + (up ? -H / 2 : H / 2) + drop * 0.2} y2={headY + drop} stroke={col} strokeWidth={5} strokeLinecap="round" />
              <circle cx={px} cy={y} r={15} fill={col} stroke={INK} strokeWidth={6} />
              <circle cx={px} cy={headY + drop} r={22} fill={col} stroke={INK} strokeWidth={7} />
            </svg>
            <div style={{position: 'absolute', left: Math.max(150, Math.min(930, px)), top: headY + drop + (up ? -26 : 26),
              transform: `translate(-50%, ${up ? '-100%' : '0'})`, textAlign: 'center'}}>
              <div style={{...outlined(46, col === '#B3142A' ? OFFWHITE : col)}}>{p.label}</div>
              {p.sub && <div style={{...outlined(30, PARCH), marginTop: 4}}>{p.sub}</div>}
            </div>
          </div>
        );
      })}
    </div>
  );
};
