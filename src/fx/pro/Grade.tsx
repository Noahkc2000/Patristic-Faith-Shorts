/* PRO VFX — COLOUR GRADE (2026-12-16). Opt-in. Research: skill references §6.
   How colourists grade WITHOUT hurting skin: (1) a gentle global contrast curve (ASC CDL slope/offset/power — the industry's
   exchange format), (2) SPLIT-TONING — tint the SHADOWS one way and the HIGHLIGHTS another through luminance masks, leaving the
   MIDTONES (where faces live) almost untouched, (3) a small saturation change. Pixar's colour scripts (Lou Romano: colour
   carries "the emotional tone of each scene") are an ARC of such looks across the film.
   • <Grade look>     one look on a picture (HTML)
   • <GradeArc keys>  the video's colour script: [[seconds, look], …] easing from look to look over `blend` s, landing on the beat
   • skinCheck(look)  simulates the SAME filter maths on 6 skin tones of the cast: hue must stay within ±5°, HSL saturation
                      within ±10 % (CLAUDE.md skin-hue protection). Every preset below passes (ProVfxTest §6 prints it).
   SceneWrapper's `grade` (one soft-light tint) stays as it is; this is the finer tool for when a video needs a designed arc. */
import React from 'react';
import {clamp01, easeInOutSine, fxId, mix, smoothstep} from './core';

export type Look = {
  /** ASC CDL per channel (keep the three channels EQUAL here — colour goes in the split-tone): out = (in·slope + offset)^power */
  slope: number; offset: number; power: number;
  /** shadow tint colour + strength (soft-light, masked to luminance < ~0.4) */
  shadow: string; shadowAmt: number;
  /** highlight tint colour + strength (soft-light, masked to luminance > ~0.7) */
  high: string; highAmt: number;
  sat: number;
};
const I: Look = {slope: 1, offset: 0, power: 1, shadow: '#808080', shadowAmt: 0, high: '#808080', highAmt: 0, sat: 1};

/** the channel's looks (all pass skinCheck). Name them in the shot list's colour script. */
export const LOOKS = {
  neutral: I,
  /** revelation, Resurrection dawn, glory: cool-violet shadows, golden highlights, a little richer */
  dawnGold: {slope: 1.01, offset: 0, power: 0.985, shadow: '#3C4A86', shadowAmt: 0.23, high: '#FFC56A', highAmt: 0.28, sat: 1.015} as Look,
  /** covenant, promise, home: warm amber all through, soft */
  amber: {slope: 1.0, offset: 0.01, power: 1.0, shadow: '#6A4224', shadowAmt: 0.4, high: '#FFD08A', highAmt: 0.45, sat: 1.0} as Look,
  /** doubt, sin, exile: blue-grey shadows, pale cold highlights, a bit flatter and less saturated */
  coldDoubt: {slope: 0.985, offset: 0.005, power: 1.03, shadow: '#1E3658', shadowAmt: 0.46, high: '#BFD0E4', highAmt: 0.31, sat: 0.962} as Look,
  /** trial, Passion, grief: umber shadows, heavier contrast, muted */
  trial: {slope: 1.0, offset: -0.007, power: 1.055, shadow: '#3A2418', shadowAmt: 0.36, high: '#E6CFA6', highAmt: 0.18, sat: 0.965} as Look,
  /** night: deep blue shadows, lamps stay warm in the highlights */
  night: {slope: 0.988, offset: -0.0046, power: 1.035, shadow: '#14224E', shadowAmt: 0.37, high: '#FFD49A', highAmt: 0.2, sat: 0.977} as Look,
  /** blockbuster split-tone: teal shadows, warm highlights — light touch */
  cinema: {slope: 1.016, offset: -0.005, power: 1.016, shadow: '#14505E', shadowAmt: 0.36, high: '#FFB876', highAmt: 0.32, sat: 1.016} as Look,
} satisfies Record<string, Look>;
export type LookName = keyof typeof LOOKS;

const lerpLook = (a: Look, b: Look, p: number): Look => {
  const L = (x: number, y: number) => x + (y - x) * p;
  return {slope: L(a.slope, b.slope), offset: L(a.offset, b.offset), power: L(a.power, b.power),
    shadow: mix(a.shadowAmt ? a.shadow : b.shadow, b.shadowAmt ? b.shadow : a.shadow, p), shadowAmt: L(a.shadowAmt, b.shadowAmt),
    high: mix(a.highAmt ? a.high : b.high, b.highAmt ? b.high : a.high, p), highAmt: L(a.highAmt, b.highAmt), sat: L(a.sat, b.sat)};
};
const resolve = (l: LookName | Look) => (typeof l === 'string' ? LOOKS[l] : l);

/* ───── the masks (same curves in the filter tables and in the JS check) ───── */
export const shadowW = (l: number) => 1 - smoothstep(0.06, 0.42, l);
export const highW = (l: number) => smoothstep(0.7, 0.98, l);
const table = (f: (x: number) => number, n = 17) => Array.from({length: n}, (_, i) => f(i / (n - 1)).toFixed(4)).join(' ');
const cdl = (x: number, g: Look) => Math.pow(clamp01(x * g.slope + g.offset), g.power);

/* ───── JS model of the filter (for skinCheck and for colouring things to match a grade) ───── */
const hex3 = (h: string) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255); };
const softLight = (cb: number, cs: number) => {
  if (cs <= 0.5) return cb - (1 - 2 * cs) * cb * (1 - cb);
  const d = cb <= 0.25 ? ((16 * cb - 12) * cb + 4) * cb : Math.sqrt(cb);
  return cb + (2 * cs - 1) * (d - cb);
};
/** feColorMatrix type="saturate" (W3C matrix) */
const saturate = ([r, g, b]: number[], s: number) => [
  (0.213 + 0.787 * s) * r + (0.715 - 0.715 * s) * g + (0.072 - 0.072 * s) * b,
  (0.213 - 0.213 * s) * r + (0.715 + 0.285 * s) * g + (0.072 - 0.072 * s) * b,
  (0.213 - 0.213 * s) * r + (0.715 - 0.715 * s) * g + (0.072 + 0.928 * s) * b,
].map(clamp01);
export const applyLook = (hex: string, look: LookName | Look) => {
  const g = resolve(look);
  let c = hex3(hex).map((v) => cdl(v, g));
  c = saturate(c, g.sat);
  const tint = (col: number[], tc: string, a: number) => { const T = hex3(tc); return col.map((v, i) => (1 - a) * v + a * softLight(v, T[i])); };
  const lum0 = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  c = tint(c, g.shadow, g.shadowAmt * shadowW(lum0));
  c = tint(c, g.high, g.highAmt * highW(lum0));
  return c;
};
const hsl = ([r, g, b]: number[]) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60; if (h < 0) h += 360;
  return [h, s, l];
};
/** skin tones of the cast, light → dark */
export const SKIN_SAMPLES = ['#F1C9A5', '#E0AC8A', '#C68863', '#A8714E', '#8D5A3B', '#6B4128'];
export const skinCheck = (look: LookName | Look) => {
  let dh = 0, ds = 0;
  for (const s of SKIN_SAMPLES) {
    const a = hsl(hex3(s)), b = hsl(applyLook(s, look));
    let h = Math.abs(a[0] - b[0]); if (h > 180) h = 360 - h;
    dh = Math.max(dh, h); ds = Math.max(ds, Math.abs(b[1] - a[1]) / Math.max(0.05, a[1]));
  }
  return {hueShift: dh, satChange: ds, ok: dh <= 5 && ds <= 0.1};
};

/* ───── the SVG filter ───── */
const GradeFilter: React.FC<{id: string; g: Look}> = ({id, g}) => {
  const curve = table((x) => cdl(x, g));
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer in="SourceGraphic" result="c">
          <feFuncR type="table" tableValues={curve} /><feFuncG type="table" tableValues={curve} /><feFuncB type="table" tableValues={curve} />
        </feComponentTransfer>
        <feColorMatrix in="c" type="saturate" values={g.sat.toFixed(4)} result="s" />
        {/* luminance into alpha → two masks */}
        <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.2126 0.7152 0.0722 0 0" result="L" />
        <feComponentTransfer in="L" result="ms"><feFuncA type="table" tableValues={table((x) => shadowW(x) * g.shadowAmt)} /></feComponentTransfer>
        <feComponentTransfer in="L" result="mh"><feFuncA type="table" tableValues={table((x) => highW(x) * g.highAmt)} /></feComponentTransfer>
        <feFlood floodColor={g.shadow} result="fs" />
        <feComposite in="fs" in2="ms" operator="in" result="ts" />
        <feBlend in="ts" in2="s" mode="soft-light" result="o1" />
        <feFlood floodColor={g.high} result="fh" />
        <feComposite in="fh" in2="mh" operator="in" result="th" />
        <feBlend in="th" in2="o1" mode="soft-light" />
      </filter>
    </svg>
  );
};

export const Grade: React.FC<{look: LookName | Look; amount?: number; seed?: string; children: React.ReactNode}> = ({look, amount = 1, seed = 'g', children}) => {
  const g = lerpLook(I, resolve(look), clamp01(amount));
  const id = fxId('grade', seed);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <GradeFilter id={id} g={g} />
      <div style={{position: 'absolute', inset: 0, filter: `url(#${id})`}}>{children}</div>
    </div>
  );
};

/** keys: [[seconds, look], …] in time order. The grade holds, then eases to the next look over `blend` s ENDING at the next
 *  key's time (so the change lands ON the story beat). */
export const gradeAt = (t: number, keys: [number, LookName | Look][], blend = 1.2): Look => {
  if (!keys.length) return I;
  if (t <= keys[0][0]) return resolve(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const [tk, lk] = keys[i];
    if (t < tk) return lerpLook(resolve(keys[i - 1][1]), resolve(lk), easeInOutSine((t - (tk - blend)) / blend));
  }
  return resolve(keys[keys.length - 1][1]);
};
export const GradeArc: React.FC<{t: number; keys: [number, LookName | Look][]; blend?: number; seed?: string; children: React.ReactNode}> =
  ({t, keys, blend = 1.2, seed = 'arc', children}) => {
  const g = gradeAt(t, keys, blend);
  const id = fxId('arc', seed);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <GradeFilter id={id} g={g} />
      <div style={{position: 'absolute', inset: 0, filter: `url(#${id})`}}>{children}</div>
    </div>
  );
};
