// StampCallout — three small signalling devices (Mayer's SIGNALLING principle: highlight what matters).
//
//   <Stamp text="MYTH" at={T.myth} x={540} y={700} />              a rubber-stamp verdict slams onto the picture
//   <LayerTag kind="tradition" text="EARLY TRADITION" at={…} />     how sure a claim is (scholar-script FACT_ILLUSTRATION §2)
//   <Callout to={[620, 820]} from={[300, 560]} text="MYRRH" at={…} /> a leader line draws to the thing named, label pops
//
// Rules (creative-visuals SKILL §5): ONE stamp per video at most (it is a punchline — it wears out); a stamp states a
// verdict the narration has EARNED (never "FALSE" before the evidence); never stamp a holy figure or a verse card; the
// layer tag is on screen whenever tradition, a Father or a debated reading could be mistaken for Scripture.
import React from 'react';
import {CRIMSON, INK, OFFWHITE, PARCH, cue, easeOut, easeOutBack, easeOutExpo, outlined, rnd, smooth, useT} from './core';

/* ------------------------------------------------------------------ Stamp */
export type StampProps = {
  text: string;
  /** seconds: the moment it lands (put it ON the verdict word) */
  at: number;
  x?: number;
  y?: number;
  /** degrees (default −9: stamps are never square) */
  rotate?: number;
  color?: string;
  size?: number;
  /** a small line under the main word ("MATTHEW 2:1–12", "c. AD 354") */
  sub?: string;
  /** seconds the stamp stays (default: until the Sequence ends) */
  until?: number;
  t?: number;
  /** id for the ink-texture mask (unique per stamp on screen) */
  id?: string;
};

export const Stamp: React.FC<StampProps> = ({text, at, x = 540, y = 760, rotate = -9, color = CRIMSON, size = 110, sub, until, t: tp, id = 'stamp'}) => {
  const t = useT(tp);
  if (t < at - 0.12 || (until !== undefined && t > until)) return null;
  // 4-frame fall from 1.7× (anticipation: it rises a touch first), slam, 3-frame shake that decays
  const pre = cue(t, at - 0.12, 0.12, smooth);                  // lift 1.0 → 1.08 before the drop (anticipation)
  const drop = cue(t, at, 0.14, easeOutExpo);
  const scale = t < at ? 1.7 + 0.12 * pre : 1.7 - 0.7 * drop;
  const op = t < at ? 0.35 * pre : 1;
  const u = (t - at) * 30;                                       // frames since impact
  const shake = u > 0 && u < 6 ? Math.sin(u * 2.6) * 6 * Math.exp(-u * 0.55) : 0;
  const w = text.length * size * 0.74 + size * 0.9;
  const h = size * (sub ? 1.75 : 1.35);
  // ink texture: seeded gaps so it reads as a real stamp, not a sticker
  const specks = Array.from({length: 46}, (_, i) => ({
    cx: (rnd(`${id}x${i}`) - 0.5) * w, cy: (rnd(`${id}y${i}`) - 0.5) * h, r: 2 + rnd(`${id}r${i}`) * 7,
  }));
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, pointerEvents: 'none', opacity: op}}>
      <defs>
        <mask id={`${id}-ink`} maskUnits="userSpaceOnUse" x={-w} y={-h} width={2 * w} height={2 * h}>
          <rect x={-w} y={-h} width={2 * w} height={2 * h} fill="#fff" />
          {specks.map((s, i) => <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#000" opacity={0.75} />)}
        </mask>
      </defs>
      <g transform={`translate(${x + shake} ${y}) rotate(${rotate}) scale(${scale})`}>
        {/* a faint landing shadow so it sits ON the picture */}
        <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={size * 0.14} fill="none" stroke="#000" strokeOpacity={0.25} strokeWidth={size * 0.1} />
        <g mask={`url(#${id}-ink)`}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={size * 0.14} fill="none" stroke={color} strokeWidth={size * 0.1} />
          <rect x={-w / 2 + size * 0.14} y={-h / 2 + size * 0.14} width={w - size * 0.28} height={h - size * 0.28} rx={size * 0.08} fill="none" stroke={color} strokeWidth={size * 0.035} />
          <text x={0} y={sub ? -size * 0.04 : size * 0.36} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={900} fontSize={size} fill={color} letterSpacing={size * 0.06}>{text}</text>
          {sub && <text x={0} y={size * 0.56} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={size * 0.3} fill={color} letterSpacing={size * 0.03}>{sub}</text>}
        </g>
      </g>
    </svg>
  );
};

/* --------------------------------------------------------------- LayerTag */
export type LayerKind = 'scripture' | 'word' | 'witness' | 'tradition' | 'debated' | 'picture';
const LAYER: Record<LayerKind, {bg: string; fg: string; edge: string; mark: string}> = {
  scripture: {bg: PARCH, fg: INK, edge: '#8A6A2A', mark: '✦'},        // the verse card colours
  word: {bg: '#1F2C44', fg: '#F3E6C4', edge: '#C9A227', mark: 'Α'},     // original-language word
  witness: {bg: '#2B231C', fg: '#EBDDBE', edge: '#9C8460', mark: '✎'},  // a Father / early writer (name + date)
  tradition: {bg: '#5A3E12', fg: '#F6DE9A', edge: '#D7A93A', mark: '✧'}, // softer icon-gold: EARLY TRADITION
  debated: {bg: '#3A3D42', fg: '#E8E8E8', edge: '#9AA0A8', mark: '?'},  // MANY SCHOLARS / ONE VIEW / DEBATED
  picture: {bg: 'rgba(20,17,16,0.55)', fg: '#F7F1E3', edge: '#F7F1E3', mark: '◇'}, // an illustration, not a record
};

export type LayerTagProps = {
  kind: LayerKind;
  text: string;
  at: number;
  x?: number;
  y?: number;
  /** 'left' = x is the left edge; 'center' = x is the middle */
  anchor?: 'left' | 'center';
  size?: number;
  until?: number;
  t?: number;
};

/** A small honest label that says WHAT KIND of claim is on screen. Slides in 6 frames, stays put. */
export const LayerTag: React.FC<LayerTagProps> = ({kind, text, at, x = 60, y = 300, anchor = 'left', size = 34, until, t: tp}) => {
  const t = useT(tp);
  if (t < at || (until !== undefined && t > until + 0.2)) return null;
  const k = cue(t, at, 0.2, easeOutBack);
  const out = until !== undefined ? 1 - cue(t, until, 0.2, smooth) : 1;
  const s = LAYER[kind];
  return (
    <div style={{
      position: 'absolute', left: x, top: y, transform: `translateX(${anchor === 'center' ? '-50%' : '0'}) translateY(${(1 - k) * 18}px)`,
      opacity: Math.min(1, k * 1.4) * out, display: 'flex', alignItems: 'center', gap: size * 0.35,
      padding: `${size * 0.22}px ${size * 0.5}px`, borderRadius: size * 0.3, background: s.bg, border: `${Math.max(2, size * 0.08)}px ${kind === 'picture' ? 'dashed' : 'solid'} ${s.edge}`,
      boxShadow: '0 6px 18px rgba(0,0,0,0.35)', pointerEvents: 'none',
    }}>
      <span style={{fontFamily: "'EB Garamond', serif", fontWeight: 500, fontSize: size * 1.05, color: s.edge, lineHeight: 1}}>{s.mark}</span>
      <span style={{fontFamily: "'Montserrat', sans-serif", fontWeight: 800, fontSize: size, color: s.fg, letterSpacing: size * 0.06, whiteSpace: 'nowrap', lineHeight: 1}}>{text}</span>
    </div>
  );
};

/* ---------------------------------------------------------------- Callout */
export type CalloutProps = {
  /** the point the line ends on (the thing named) */
  to: [number, number];
  /** where the label sits */
  from: [number, number];
  text: string;
  at: number;
  until?: number;
  color?: string;
  size?: number;
  t?: number;
};

/** A hand-drawn-feeling leader line that DRAWS from the label to the thing (8 frames), a dot lands on it, the label pops. */
export const Callout: React.FC<CalloutProps> = ({to, from, text, at, until, color = OFFWHITE, size = 54, t: tp}) => {
  const t = useT(tp);
  if (t < at || (until !== undefined && t > until + 0.2)) return null;
  const out = until !== undefined ? 1 - cue(t, until, 0.2, smooth) : 1;
  const draw = cue(t, at + 0.05, 0.28, easeOut);
  const pop = cue(t, at, 0.18, easeOutBack);
  // a gentle arc (lines in nature curve): control point pushed sideways from the middle
  const mx = (from[0] + to[0]) / 2, my = (from[1] + to[1]) / 2;
  const nx = -(to[1] - from[1]), ny = to[0] - from[0];
  const nl = Math.hypot(nx, ny) || 1;
  const c: [number, number] = [mx + (nx / nl) * 60, my + (ny / nl) * 60];
  const d = `M${from[0]} ${from[1]} Q${c[0]} ${c[1]} ${to[0]} ${to[1]}`;
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) * 1.15;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out, pointerEvents: 'none'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <path d={d} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
        <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
        {draw > 0.97 && <circle cx={to[0]} cy={to[1]} r={11 * easeOutBack(cue(t, at + 0.33, 0.15))} fill={color} stroke={INK} strokeWidth={5} />}
      </svg>
      <div style={{position: 'absolute', left: from[0], top: from[1], transform: `translate(-50%, -110%) scale(${pop})`, transformOrigin: '50% 100%', ...outlined(size, color)}}>{text}</div>
    </div>
  );
};
