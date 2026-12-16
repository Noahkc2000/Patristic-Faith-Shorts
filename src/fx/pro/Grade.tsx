/* PRO VFX — COLOUR GRADE (2026-12-16). Opt-in. Research: skill references §6 (ASC CDL — the industry's standard
   "slope / offset / power + saturation" grade that colourists exchange between DaVinci, Nuke and Baselight; Pixar colour
   scripts — Lou Romano: colour carries "the emotional tone of each scene"; a colour ARC across the film).
   • gradeTable()   a per-channel 1D LUT from CDL numbers (what a .cube LUT does, as an SVG feComponentTransfer table)
   • <Grade>        wrap a picture (HTML) in one CDL grade
   • <GradeArc>     the colour SCRIPT of a video as keys [seconds, preset]: the grade eases from one look to the next over
                    `blend` seconds (e.g. cold doubt → dark trial → warm dawn), so the whole video has one designed arc
   • skinCheck()    proves a grade keeps skin hue within ±5° and saturation within ±10 % (CLAUDE.md skin-hue protection)
   SceneWrapper's `grade` (soft-light tint) stays as it is; this is the finer, LUT-style tool for when a video needs an arc. */
import React from 'react';
import {clamp01, easeInOutSine, fxId} from './core';

export type CDL = {slope: [number, number, number]; offset: [number, number, number]; power: [number, number, number]; sat: number};
const I: CDL = {slope: [1, 1, 1], offset: [0, 0, 0], power: [1, 1, 1], sat: 1};

/** Looks for the channel's colour scripts. All are gentle (skin-safe; checked by skinCheck in the QA comp). */
export const LOOKS = {
  neutral: I,
  /** golden glory / revelation / Resurrection dawn: warm highlights, lifted gold, a touch more saturation */
  dawnGold: {slope: [1.06, 1.01, 0.93], offset: [0.012, 0.004, -0.006], power: [0.97, 0.99, 1.03], sat: 1.06} as CDL,
  /** covenant / promise: warm amber, soft contrast */
  amber: {slope: [1.04, 1.0, 0.92], offset: [0.01, 0.006, -0.004], power: [1.0, 1.0, 1.04], sat: 1.0} as CDL,
  /** doubt / sin / exile: cool blue-grey, slightly desaturated, deeper shadows */
  coldDoubt: {slope: [0.95, 0.99, 1.05], offset: [-0.01, -0.004, 0.012], power: [1.06, 1.03, 1.0], sat: 0.9} as CDL,
  /** trial / Passion / grief: umber shadows, muted, heavier contrast */
  trial: {slope: [1.0, 0.96, 0.92], offset: [-0.006, -0.01, -0.012], power: [1.08, 1.08, 1.06], sat: 0.9} as CDL,
  /** night: blue shadows, kept highlights (lamps stay warm because they are bright) */
  night: {slope: [0.96, 0.98, 1.03], offset: [-0.012, -0.006, 0.01], power: [1.08, 1.05, 1.0], sat: 0.93} as CDL,
  /** "teal & orange" — warm skin and lights, cool shadows (the blockbuster split-tone), very light */
  cinema: {slope: [1.03, 1.0, 0.97], offset: [-0.008, 0.0, 0.012], power: [1.02, 1.0, 0.98], sat: 1.03} as CDL,
} satisfies Record<string, CDL>;
export type LookName = keyof typeof LOOKS;

const lerpCDL = (a: CDL, b: CDL, p: number): CDL => {
  const L = (x: number, y: number) => x + (y - x) * p;
  const V = (x: number[], y: number[]) => [L(x[0], y[0]), L(x[1], y[1]), L(x[2], y[2])] as [number, number, number];
  return {slope: V(a.slope, b.slope), offset: V(a.offset, b.offset), power: V(a.power, b.power), sat: L(a.sat, b.sat)};
};
/** apply a CDL to one 0–1 channel value (ASC CDL: out = clamp(in·slope + offset) ^ power) */
const cdl1 = (x: number, s: number, o: number, pw: number) => Math.pow(clamp01(x * s + o), pw);
/** the per-channel lookup table (17 points is plenty: the browser interpolates linearly between them) */
export const gradeTable = (g: CDL, n = 17) => [0, 1, 2].map((c) => Array.from({length: n}, (_, i) => cdl1(i / (n - 1), g.slope[c], g.offset[c], g.power[c]).toFixed(4)).join(' '));

/** apply a CDL + saturation to an sRGB colour (for checks and for colouring SVG elements to match a grade) */
export const applyCDL = (hex: string, g: CDL) => {
  const n = parseInt(hex.replace('#', ''), 16);
  let rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, c) => cdl1(v / 255, g.slope[c], g.offset[c], g.power[c]));
  const l = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  rgb = rgb.map((v) => clamp01(l + (v - l) * g.sat));
  return rgb as [number, number, number];
};
const hsl = ([r, g, b]: number[]) => {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60; if (h < 0) h += 360;
  return [h, s, l];
};
/** skin tones from the channel's cast (light → dark) */
export const SKIN_SAMPLES = ['#F1C9A5', '#E0AC8A', '#C68863', '#A8714E', '#8D5A3B', '#6B4128'];
/** returns the worst hue shift (°) and saturation change (fraction) a grade causes on the skin samples */
export const skinCheck = (g: CDL) => {
  let dh = 0, ds = 0;
  for (const s of SKIN_SAMPLES) {
    const n = parseInt(s.slice(1), 16);
    const a = hsl([(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255));
    const b = hsl(applyCDL(s, g));
    let h = Math.abs(a[0] - b[0]); if (h > 180) h = 360 - h;
    dh = Math.max(dh, h); ds = Math.max(ds, Math.abs(b[1] - a[1]) / Math.max(0.05, a[1]));
  }
  return {hueShift: dh, satChange: ds, ok: dh <= 5 && ds <= 0.1};
};

const GradeFilter: React.FC<{id: string; g: CDL}> = ({id, g}) => {
  const [r, gg, b] = gradeTable(g);
  return (
    <svg width={0} height={0} style={{position: 'absolute'}}>
      <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="table" tableValues={r} /><feFuncG type="table" tableValues={gg} /><feFuncB type="table" tableValues={b} />
        </feComponentTransfer>
        {Math.abs(g.sat - 1) > 1e-3 && <feColorMatrix type="saturate" values={g.sat.toFixed(4)} />}
      </filter>
    </svg>
  );
};

export const Grade: React.FC<{look: LookName | CDL; amount?: number; seed?: string; children: React.ReactNode}> = ({look, amount = 1, seed = 'g', children}) => {
  const g = lerpCDL(I, typeof look === 'string' ? LOOKS[look] : look, clamp01(amount));
  const id = fxId('grade', seed);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <GradeFilter id={id} g={g} />
      <div style={{position: 'absolute', inset: 0, filter: `url(#${id})`}}>{children}</div>
    </div>
  );
};

/** keys: [[seconds, look], …] in time order. Between two keys the grade holds, then eases to the next look over `blend` s
 *  ending at the next key's time (so the change lands ON the story beat). */
export const gradeAt = (t: number, keys: [number, LookName | CDL][], blend = 1.2): CDL => {
  const get = (k: LookName | CDL) => (typeof k === 'string' ? LOOKS[k] : k);
  if (!keys.length) return I;
  if (t <= keys[0][0]) return get(keys[0][1]);
  for (let i = 1; i < keys.length; i++) {
    const [tk, lk] = keys[i];
    if (t < tk) {
      const p = easeInOutSine((t - (tk - blend)) / blend);
      return lerpCDL(get(keys[i - 1][1]), get(lk), p);
    }
  }
  return get(keys[keys.length - 1][1]);
};
export const GradeArc: React.FC<{t: number; keys: [number, LookName | CDL][]; blend?: number; seed?: string; children: React.ReactNode}> =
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
