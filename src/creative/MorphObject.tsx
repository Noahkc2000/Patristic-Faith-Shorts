// MorphObject — one thing visibly BECOMES another, so the viewer sees the link the script is making ("the debt was nailed
// to the cross" → the debt tablet turns into the cross; "Gold for a King" → the gold becomes a crown).
//
//   <MorphShape at={[T.debt, T.cross]} shapes={[{pts: SHAPES.tablet(540, 760, 420, 300), fill: '#C9B48A'},
//                                               {pts: SHAPES.cross(540, 760, 300, 560, 74), fill: '#6B4A2E'}]} />
//      an outline morph: both outlines are resampled to the same number of points and blended (eased, with a tiny
//      anticipation squash and overshoot), the colour blends with it, the ink outline stays crisp.
//   <MorphSwap at={T.king} a={<GoldCasket/>} b={<Crown/>} />
//      for detailed drawings: a quick turn (anticipation → the object turns edge-on → turns back as the other object,
//      overshoots and settles) with a small light ring at the swap. Reads as "this becomes that" without any crossfade.
//
// Rules (creative-visuals SKILL §4): a morph says "A IS / BECOMES / POINTS TO B" — so the script must say that link
// (Scripture's own pictures first). Never morph a holy figure's body or face; morph OBJECTS and SYMBOLS only.
import React from 'react';
import {INK, OFFWHITE, alignStart, cue, easeOutBack, lerp, mix, polyPath, resample, signedArea, smooth, useT} from './core';

/* --------------------------------------------------------- shape library */
type P = [number, number];
const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n: number): P[] =>
  Array.from({length: n + 1}, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as P; });

export const SHAPES = {
  circle: (cx: number, cy: number, r: number): P[] => arc(cx, cy, r, -Math.PI / 2, Math.PI * 1.5, 72).slice(0, 72),
  /** a star with n points (n = 8, inner 0.45 ≈ the star of Bethlehem as painted; n = 12, inner 0.7 ≈ a sun) */
  star: (cx: number, cy: number, r: number, n = 8, inner = 0.45): P[] =>
    Array.from({length: n * 2}, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n; const rr = i % 2 ? r * inner : r; return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr] as P; }),
  /** a Latin cross: overall w × h, beam thickness k, crossbeam at 30 % of the height */
  cross: (cx: number, cy: number, w: number, h: number, k: number): P[] => {
    const top = cy - h / 2, bar = top + h * 0.3;
    return [[cx - k / 2, top], [cx + k / 2, top], [cx + k / 2, bar - k / 2], [cx + w / 2, bar - k / 2], [cx + w / 2, bar + k / 2],
      [cx + k / 2, bar + k / 2], [cx + k / 2, cy + h / 2], [cx - k / 2, cy + h / 2], [cx - k / 2, bar + k / 2], [cx - w / 2, bar + k / 2],
      [cx - w / 2, bar - k / 2], [cx - k / 2, bar - k / 2]];
  },
  /** a rounded tablet / page (corner radius rr) */
  tablet: (cx: number, cy: number, w: number, h: number, rr = 24): P[] => [
    ...arc(cx + w / 2 - rr, cy - h / 2 + rr, rr, -Math.PI / 2, 0, 6),
    ...arc(cx + w / 2 - rr, cy + h / 2 - rr, rr, 0, Math.PI / 2, 6),
    ...arc(cx - w / 2 + rr, cy + h / 2 - rr, rr, Math.PI / 2, Math.PI, 6),
    ...arc(cx - w / 2 + rr, cy - h / 2 + rr, rr, Math.PI, Math.PI * 1.5, 6),
  ],
  /** a crown band with 5 points */
  crown: (cx: number, cy: number, w: number, h: number): P[] => {
    const l = cx - w / 2, r = cx + w / 2, b = cy + h / 2, t = cy - h / 2, mid = cy + h * 0.1;
    return [[l, b], [l, t + h * 0.1], [l + w * 0.17, mid], [l + w * 0.32, t], [cx, mid - h * 0.05], [r - w * 0.32, t], [r - w * 0.17, mid], [r, t + h * 0.1], [r, b]];
  },
  /** a flame (oil-lamp flame / tongue of fire) */
  flame: (cx: number, cy: number, w: number, h: number): P[] => {
    const pts: P[] = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, y = cy + h / 2 - u * h;
      const half = (w / 2) * Math.sin(Math.PI * Math.pow(1 - u, 0.8)) * (1 - u * 0.15);
      pts.push([cx + half + Math.sin(u * 7) * w * 0.03 * u, y]);
    }
    for (let i = 39; i > 0; i--) {
      const u = i / 40, y = cy + h / 2 - u * h;
      const half = (w / 2) * Math.sin(Math.PI * Math.pow(1 - u, 0.8)) * (1 - u * 0.15);
      pts.push([cx - half + Math.sin(u * 7) * w * 0.03 * u, y]);
    }
    return pts;
  },
  /** a water drop */
  drop: (cx: number, cy: number, r: number): P[] => [[cx, cy - r * 1.9], ...arc(cx, cy, r, -Math.PI / 2 + 0.75, Math.PI * 1.5 - 0.75, 40).slice(1)],
  /** an arched doorway (a tomb's low door, a church door) — flat bottom, round top */
  arch: (cx: number, cy: number, w: number, h: number): P[] => {
    const r = w / 2, spring = cy - h / 2 + r;
    return [[cx - r, cy + h / 2], ...arc(cx, spring, r, Math.PI, Math.PI * 2, 30), [cx + r, cy + h / 2]];
  },
};

/* --------------------------------------------------------------- MorphShape */
export type MorphKey = {pts: P[]; fill: string; stroke?: string};
export type MorphShapeProps = {
  shapes: MorphKey[];
  /** seconds each morph STARTS (shapes.length − 1 times) — key them to the linking words */
  at: number[];
  /** seconds per morph (default 0.55) */
  dur?: number;
  /** points per outline (default 180) */
  n?: number;
  strokeWidth?: number;
  /** a soft light ring at the moment of change (default on) */
  ring?: boolean;
  /** extra drawing on top of the outline for each key (e.g. the writing on the tablet), shown only near its key */
  details?: (React.ReactNode | null)[];
  t?: number;
};

const prep = (pts: P[], n: number, wind: number): P[] => {
  let r = resample(pts, n);
  if (Math.sign(signedArea(r)) !== wind) r = [...r].reverse() as P[];
  return alignStart(r);
};

export const MorphShape: React.FC<MorphShapeProps> = ({shapes, at, dur = 0.55, n = 180, strokeWidth = 9, ring = true, details, t: tp}) => {
  const t = useT(tp);
  const loops = React.useMemo(() => shapes.map((s) => prep(s.pts, n, 1)), [shapes, n]);
  // which morph are we in?
  let i = 0, k = 0;
  for (let j = 0; j < at.length; j++) {
    if (t >= at[j]) { i = j; k = cue(t, at[j], dur, smooth); }
  }
  if (t < at[0]) { i = 0; k = 0; }
  const A = loops[i], B = loops[Math.min(i + 1, loops.length - 1)];
  const pts = A.map((p, m) => [lerp(p[0], B[m][0], k), lerp(p[1], B[m][1], k)] as P);
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  // anticipation squash just before, a small overshoot just after (acting on the whole silhouette, about its centre)
  const u = t - (at[i] ?? 0);
  const pre = t < at[i] + dur && t >= at[i] - 0.12 ? cue(t, at[i] - 0.12, 0.12, smooth) * (1 - k) : 0;
  const post = u > dur * 0.7 && u < dur + 0.35 ? Math.sin(((u - dur * 0.7) / (dur * 0.3 + 0.35)) * Math.PI) * 0.045 : 0;
  const sc = 1 - pre * 0.06 + post;
  const fill = mix(shapes[i].fill, shapes[Math.min(i + 1, shapes.length - 1)].fill, k);
  const stroke = shapes[i].stroke ?? INK;
  const ringK = ring && t >= at[i] ? cue(t, at[i] + dur * 0.4, 0.5, smooth) : 0;
  const d = details?.map((node, m) => {
    // a key's detail is shown only while its shape is (nearly) whole: before the morph leaves it / after it arrives
    const w = m === i ? 1 - Math.min(1, k * 4) : m === i + 1 ? Math.max(0, k * 4 - 3) : 0;
    return w > 0 ? <g key={m} opacity={w}>{node}</g> : null;
  });
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {ringK > 0 && ringK < 1 && (
        <circle cx={cx} cy={cy} r={120 + 380 * ringK} fill="none" stroke={OFFWHITE} strokeOpacity={0.55 * (1 - ringK)} strokeWidth={14 * (1 - ringK) + 2} />
      )}
      <g transform={`translate(${cx} ${cy}) scale(${sc}) translate(${-cx} ${-cy})`}>
        <path d={polyPath(pts)} fill="#000" opacity={0.28} transform="translate(8 12)" />
        <path d={polyPath(pts)} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />
        {d}
      </g>
    </svg>
  );
};

/* ---------------------------------------------------------------- MorphSwap */
export type MorphSwapProps = {
  a: React.ReactNode;
  b: React.ReactNode;
  /** seconds: the turn starts (the swap happens 40 % through) */
  at: number;
  dur?: number;
  /** centre of the object on screen (px) — the turn is about this point */
  x?: number;
  y?: number;
  /** turn axis: 'y' = like a coin turning (default), 'x' = tipping forward */
  axis?: 'x' | 'y';
  ring?: boolean;
  t?: number;
};

/** A → B with a quick turn: anticipation (a small counter-turn), edge-on at 40 %, B turns in, overshoots, settles. */
export const MorphSwap: React.FC<MorphSwapProps> = ({a, b, at, dur = 0.5, x = 540, y = 760, axis = 'y', ring = true, t: tp}) => {
  const t = useT(tp);
  const u = (t - at) / dur;
  let s = 1, showB = false;
  if (u < 0) {
    s = 1 + 0.06 * cue(t, at - 0.1, 0.1, smooth);     // anticipation: it swells a touch the other way
  } else if (u < 0.4) {
    s = Math.cos((u / 0.4) * (Math.PI / 2));          // turning edge-on
  } else {
    showB = true;
    s = easeOutBack(Math.min(1, (u - 0.4) / 0.6), 2.2); // turning back as B, overshoot ~8 %, settle
  }
  const ringK = ring ? cue(t, at + dur * 0.35, 0.45, smooth) : 0;
  const tf = axis === 'y' ? `scale(${Math.max(0.001, s)}, 1)` : `scale(1, ${Math.max(0.001, s)})`;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {ringK > 0 && ringK < 1 && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
          <circle cx={x} cy={y} r={100 + 360 * ringK} fill="none" stroke={OFFWHITE} strokeOpacity={0.5 * (1 - ringK)} strokeWidth={12 * (1 - ringK) + 2} />
        </svg>
      )}
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${x}px ${y}px`, transform: tf}}>
        {showB ? b : a}
      </div>
    </div>
  );
};
