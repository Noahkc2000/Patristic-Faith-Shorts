/* =====================================================================================================================
   PoseGraph — pose-to-pose animation the way a classical animator works (Richard Williams, "The Animator's Survival Kit";
   Disney's 12 principles), for ANY set of channels (hand targets, head turn/pitch/tilt, lean, a prop, a camera).
   Body-motion upgrade T1, 2026-12-18. OPT-IN.

   PLAIN WORDS: an animator draws the KEY poses (the story poses), then the BREAKDOWN (the "passing" pose that decides HOW it
   gets there — the arc, which part leads), then spaces the in-betweens with a TIMING CHART (bunched near a key = slow there,
   spread out = fast). Spacing is what makes the same 12 frames feel heavy or light. This module does exactly that, and it
   lands every key ON the time you give it (a stressed word), not after it.

   What each key can carry:
   • at        — the moment the pose is REACHED (key the stressed word)
   • dur       — how long the move takes (default: from the distance, 0.3–1.0 s, like MotionLibrary.moveTime)
   • spacing   — a named timing chart ('slowInOut', 'heavy', 'light', 'halvesIn' …) or your own list of in-between fractions
   • breakdown — a passing pose at u (default 0.5): e.g. the hand passes LOW before rising to a point
   • arc       — 2-D channels travel on an arc (fraction of the chord the path bows out; + = left of travel)
   • anticipation / overshoot — a small move the other way first / past the pose then settle (fractions of the move)
   • hold      — 'moving' (default: keeps drifting 1–2 % so it never freezes) or 'dead'
   And for the whole graph: per-channel `cascade` delays (overlapping action: hips 0 f → torso 2 → head 3 → upper arm 4 →
   hand 6 → cloth 8), `stepped` (animate on 1s = realistic default; 2s = the stylised "Spider-Verse" look for a beat),
   `holy` (half anticipation, no overshoot — reverence guard).
   VELOCITY-CONTINUOUS: a key that starts while the previous move is still going continues from where the channel really is,
   at its real speed (inertialization, see Inertialize.ts) — no pops, ever.
   ===================================================================================================================== */
import {quinticDecay} from './Inertialize';

export type Vec2 = [number, number];
export type Channel = number | Vec2;
export type ChannelMap = Record<string, Channel>;
export type SpacingName = 'even' | 'slowOut' | 'slowIn' | 'slowInOut' | 'halvesIn' | 'halvesOut' | 'heavy' | 'light' | 'snap';
export type Spacing = SpacingName | number[];

/** TIMING CHARTS — where the in-betweens sit between two keys (fractions of the move at evenly spaced frames).
 *  Read them like an animator's chart: numbers close together = slow there. */
export const SPACING: Record<SpacingName, number[]> = {
  even: [0, 1],
  slowOut: [0, 0.04, 0.14, 0.3, 0.5, 0.74, 1],          // leaves the key slowly, arrives at speed (into a contact / a hit)
  slowIn: [0, 0.26, 0.5, 0.7, 0.86, 0.96, 1],           // leaves fast, cushions into the key
  slowInOut: [0, 0.03, 0.15, 0.36, 0.64, 0.85, 0.97, 1],// the default for limbs (≈ smootherstep)
  halvesIn: [0, 0.5, 0.75, 0.875, 0.9375, 1],           // classic "halves" toward the end key (strong cushion)
  halvesOut: [0, 0.0625, 0.125, 0.25, 0.5, 1],          // classic "halves" out of the start key
  heavy: [0, 0.02, 0.07, 0.17, 0.33, 0.56, 0.82, 1],    // weight: slow to get going, arrives hard (add overshoot ≤ 3 %)
  light: [0, 0.32, 0.56, 0.74, 0.87, 0.95, 0.99, 1],    // light things: off fast, float in
  snap: [0, 0.02, 0.08, 0.55, 0.88, 0.97, 1],           // a snap/whip: held back, then most of the move in 2 frames
};

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sine = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));

/** A timing chart → a smooth monotone easing (Fritsch–Carlson monotone cubic through the chart, frames evenly spaced). */
export function chartEase(chart: number[]): (u: number) => number {
  const y = chart.length >= 2 ? chart : [0, 1];
  const n = y.length - 1, h = 1 / n;
  const d = y.slice(1).map((v, i) => (v - y[i]) / h);
  const m = y.map((_, i) => (i === 0 ? d[0] : i === n ? d[n - 1] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  // first and last tangents: a chart that bunches at an end starts/ends slow (zero-ish slope) — keep the secant there
  for (let i = 0; i < n; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b;
    if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; }
  }
  return (u: number) => {
    const x = clamp(u);
    if (x >= 1) return y[n];
    const i = Math.min(n - 1, Math.floor(x / h)), s = (x - i * h) / h;
    const s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * y[i] + (s3 - 2 * s2 + s) * h * m[i] + (-2 * s3 + 3 * s2) * y[i + 1] + (s3 - s2) * h * m[i + 1];
  };
}
const easeCache = new Map<string, (u: number) => number>();
export function spacingEase(sp: Spacing = 'slowInOut') {
  const key = typeof sp === 'string' ? sp : sp.join(',');
  let e = easeCache.get(key);
  if (!e) { e = chartEase(typeof sp === 'string' ? SPACING[sp] : sp); easeCache.set(key, e); }
  return e;
}

export type PoseKey = {
  at: number;
  pose: Partial<ChannelMap>;
  dur?: number;
  spacing?: Spacing;
  breakdown?: {u?: number; pose: Partial<ChannelMap>};
  arc?: number;
  anticipation?: number;
  overshoot?: number;
  /** settle time after an overshoot (frames, default 8) */
  settle?: number;
  hold?: 'moving' | 'dead';
};
export type PoseGraphOpts = {
  fps?: number;
  /** per-channel delay in frames (overlapping action / follow-through) */
  cascade?: Record<string, number>;
  /** 1 = on ones (default, realism) · 2 = on twos (stylised beat) */
  stepped?: 1 | 2 | 3;
  holy?: boolean;
  /** moving-hold drift (fraction of the last move, default 0.02; holy 0.01) */
  drift?: number;
};
/** standard cascade for a 2D body (frames): the driver moves first, the ends follow (animation-physics 01 law 5) */
export const BODY_CASCADE: Record<string, number> = {hips: 0, lean: 0, torso: 2, head: 3, pitch: 3, tilt: 3, turn: 2, handL: 5, handR: 5, elbowL: 4, elbowR: 4, cloth: 8, hem: 8, beard: 7};

const isV = (c: Channel | undefined): c is Vec2 => Array.isArray(c);
const sub = (a: Channel, b: Channel): Channel => (isV(a) && isV(b) ? [a[0] - b[0], a[1] - b[1]] : (a as number) - (b as number));
const dist = (a: Channel, b: Channel) => (isV(a) && isV(b) ? Math.hypot(a[0] - b[0], a[1] - b[1]) : Math.abs((a as number) - (b as number)));

type Seg = {start: number; at: number; end: number; S: Channel; P: Channel; key: PoseKey; ant: number; over: number; antT: number; setT: number};

/** One channel's value along a single transition (no inertialization): anticipation → spaced move (+ breakdown + arc) →
 *  overshoot → settle; a moving hold after. */
function segValue(sg: Seg, t: number, c: string, ease: (u: number) => number, drift: number, nextStart: number): Channel {
  const {S, P, key} = sg;
  const D = sub(P, S);
  // progress f along S→P (can dip below 0 / pass 1) and the arc/breakdown weight w(u)
  let f: number, ue: number;
  const mainStart = sg.start + sg.antT;
  if (t <= sg.start) { f = 0; ue = 0; }
  else if (t < mainStart) { f = -sg.ant * sine((t - sg.start) / Math.max(1e-6, sg.antT)); ue = 0; }
  else if (t < sg.at) { ue = ease((t - mainStart) / Math.max(1e-6, sg.at - mainStart)); f = -sg.ant + (1 + sg.over + sg.ant) * ue; }
  else if (t < sg.at + sg.setT) { f = 1 + sg.over - sg.over * sine((t - sg.at) / sg.setT); ue = 1; }
  else {
    ue = 1;
    const holdT = t - (sg.at + sg.setT), hold = key.hold ?? 'moving';
    f = 1 + (hold === 'moving' ? drift * (1 - Math.exp(-holdT / 0.9)) * (nextStart > t ? 1 : 0) : 0);
  }
  if (isV(S) && isV(P) && isV(D)) {
    let x = S[0] + D[0] * f, y = S[1] + D[1] * f;
    const bu = key.breakdown?.u ?? 0.5, B = key.breakdown?.pose[c];
    const w = ue > 0 && ue < 1 ? (ue * (1 - ue)) / (bu * (1 - bu)) : 0;     // 1 at the breakdown, 0 at both keys
    if (isV(B)) { x += (B[0] - (S[0] + D[0] * bu)) * w; y += (B[1] - (S[1] + D[1] * bu)) * w; }
    if (key.arc) { const h = Math.sin(Math.PI * ue) * key.arc; x += -D[1] * h; y += D[0] * h; }
    return [x, y];
  }
  let v = (S as number) + (D as number) * f;
  const bu = key.breakdown?.u ?? 0.5, B = key.breakdown?.pose[c];
  if (typeof B === 'number' && ue > 0 && ue < 1) v += (B - ((S as number) + (D as number) * bu)) * (ue * (1 - ue)) / (bu * (1 - bu));
  return v;
}

/** Evaluate every channel of a key list at time t. Channels missing from a key keep their previous value. */
export function poseAt(keys: PoseKey[], t: number, o: PoseGraphOpts = {}): ChannelMap {
  const fps = o.fps ?? 30, step = o.stepped ?? 1;
  const ks = [...keys].sort((a, b) => a.at - b.at);
  if (!ks.length) return {};
  const chans = new Set<string>();
  ks.forEach((k) => Object.keys(k.pose).forEach((c) => chans.add(c)));
  const out: ChannelMap = {};
  for (const c of chans) {
    const delay = (o.cascade?.[c] ?? 0) / fps;
    let tc = t - delay;
    if (step > 1) tc = Math.floor(tc * fps / step) * step / fps;
    out[c] = channelAt(ks, c, tc, o);
  }
  return out;
}

/** one channel (exported for QA plots) */
export function channelAt(ks: PoseKey[], c: string, t: number, o: PoseGraphOpts = {}): Channel {
  const fps = o.fps ?? 30, holy = !!o.holy, drift = o.drift ?? (holy ? 0.01 : 0.02);
  const withC = ks.filter((k) => k.pose[c] !== undefined);
  if (!withC.length) return 0;
  // build the segments iteratively: each starts from the value the previous one had reached at its start (no pops)
  const segs: Seg[] = [];
  let cur: Channel = withC[0].pose[c] as Channel;
  for (let i = 1; i < withC.length; i++) {
    const k = withC[i], P = k.pose[c] as Channel;
    const prev = segs[segs.length - 1];
    const d0 = dist(P, cur);
    const dur = k.dur ?? (isV(P) ? clamp(0.25 + d0 / 640, 0.3, 1.0) : 0.45) * (holy ? 1.2 : 1);
    const start = Math.max(k.at - dur, prev ? prev.start + 1 / fps : -Infinity);
    const S = prev ? segValue(prev, start, c, spacingEase(prev.key.spacing), drift, start) : cur;
    const ant = (k.anticipation ?? 0) * (holy ? 0.5 : 1), over = holy ? 0 : (k.overshoot ?? 0);
    segs.push({start, at: k.at, end: k.at + (over > 0 ? (k.settle ?? 8) / fps : 0), S, P, key: k, ant, over,
      antT: ant > 0 ? Math.min(dur * 0.25, 6 / fps) : 0, setT: over > 0 ? (k.settle ?? 8) / fps : 0});
    cur = P;
  }
  if (!segs.length || t < segs[0].start) return withC[0].pose[c] as Channel;
  let i = 0;
  for (let k = 0; k < segs.length; k++) if (t >= segs[k].start) i = k;
  const sg = segs[i], next = segs[i + 1]?.start ?? Infinity;
  const base = segValue(sg, t, c, spacingEase(sg.key.spacing), drift, next);
  if (i === 0) return base;
  // velocity mismatch at this segment's start (the previous move was still travelling): carry it and let it die away
  const prev = segs[i - 1], h = 1 / 240, ts = sg.start;
  const vPrev = sub(segValue(prev, ts, c, spacingEase(prev.key.spacing), drift, ts + 1), segValue(prev, ts - h, c, spacingEase(prev.key.spacing), drift, ts + 1));
  const vNew = sub(segValue(sg, ts + h, c, spacingEase(sg.key.spacing), drift, next), segValue(sg, ts, c, spacingEase(sg.key.spacing), drift, next));
  const blend = Math.max(0.12, Math.min(0.35, sg.at - sg.start));
  if (isV(base) && isV(vPrev) && isV(vNew)) {
    const dx = quinticDecay(0, (vPrev[0] - vNew[0]) / h, blend, t - ts).x, dy = quinticDecay(0, (vPrev[1] - vNew[1]) / h, blend, t - ts).x;
    return [base[0] + dx, base[1] + dy];
  }
  return (base as number) + quinticDecay(0, ((vPrev as number) - (vNew as number)) / h, blend, t - ts).x;
}

/** QA: an animator's timing chart for one move — the fraction of the move done on each frame. Bunched numbers = slow. */
export function timingChart(sp: Spacing, frames: number): number[] {
  const e = spacingEase(sp);
  return Array.from({length: frames + 1}, (_, i) => Math.round(e(i / frames) * 1000) / 1000);
}
