/* PREMIUM STYLIZED WATER (2D, opt-in) — a lake or calm sea that reads "real work went into this" inside the storybook look
   (living-world kit, 2026-12-18; owner: "real work that goes into the backgrounds texture qualities like water").

   What made our old water read cheap (audit, docs/research/MASTERY_2026-12/04_LIVING_WORLDS.md §3): rows of identical dashes
   repeated across the whole width (= a pattern, not waves), one flat colour, no reflection of the far shore, no foam where the
   water touches things, nothing moving on it.

   What premium stylized water has (Sea of Thieves SIGGRAPH 2018 talk — large low-frequency swells + small high-frequency ripples,
   foam where objects cut the surface and at crests, dispersed over time; Wind Waker / Rime-style flat colour + crisp foam shapes;
   Fresnel: water at a grazing angle mirrors the sky, under you it shows its own deep colour):
     1. DEPTH/FRESNEL COLOUR — far = sky-tinted and pale, near = the water's own deep teal; a lighter, greener band in the shallows.
     2. REFLECTION of the far shore (hills, town, boats) — mirrored, softened, broken into horizontal slivers by the ripples.
     3. SHORT-CRESTED WAVES at 2 scales, placed in WORLD space (X, Z) through the camera so they compress with distance — crest
        highlights with a trough shadow under them; they come and go (never a fixed stamp) and travel toward the shore.
     4. CAT'S-PAWS — darker wind-ruffled patches drifting across.
     5. SUN/SKY GLITTER — short-lived glints concentrated in the column under the sun.
     6. SHORE SWASH — a foam lace that runs up and back, a thin water sheet and a darker wet band on the sand.
   Everything is a pure function of (seed, t); no Math.random. */
import React from 'react';
import {type Ground2D, toScreen, depthAtY, mixHex, h01} from './Ground2D';

const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** smooth 2D value noise, −1..1 */
export function vnoise2(x: number, y: number, seed = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const r = (i: number, j: number) => h01(seed + i * 57.31, j * 13.7) * 2 - 1;
  const s = (u: number) => u * u * (3 - 2 * u);
  const a = r(xi, yi), b = r(xi + 1, yi), c = r(xi, yi + 1), d = r(xi + 1, yi + 1);
  return a + (b - a) * s(xf) + (c - a) * s(yf) + (a - b - c + d) * s(xf) * s(yf);
}

/** an irregular wind-patch outline (a cat's-paw is ragged, never an ellipse) */
function pawPath(cx: number, cy: number, rx: number, ry: number, seed: number) {
  let d = '';
  for (let k = 0; k <= 14; k++) { const a = (k / 14) * Math.PI * 2, r = 0.65 + 0.5 * h01(seed, k); d += `${k ? 'L' : 'M'} ${cx + Math.cos(a) * rx * r} ${cy + Math.sin(a) * ry * r}`; }
  return d + ' Z';
}

export type WaterPalette = {sky: string; far: string; near: string; deep: string; shallow: string; crest: string; trough: string; glint: string; foam: string; sand: string; wetSand: string};
export const WATER_PALETTES: Record<'galileeMorning' | 'galileeDawn' | 'galileeNoon' | 'seaDusk', WaterPalette> = {
  galileeMorning: {sky: '#C9DCE6', far: '#A9C6D2', near: '#3E7484', deep: '#2C5C6C', shallow: '#6FA49E', crest: '#E8F2F4', trough: '#24505E', glint: '#FFFBEA', foam: '#F6F6F0', sand: '#B8A88A', wetSand: '#8A7C64'},
  galileeDawn: {sky: '#E8C8B0', far: '#D8B8A8', near: '#4A6A80', deep: '#34506A', shallow: '#7A9A98', crest: '#FBE8D8', trough: '#2A4458', glint: '#FFE6B8', foam: '#F8EEE4', sand: '#B09A80', wetSand: '#7E6E5C'},
  galileeNoon: {sky: '#D6E6EE', far: '#B4D2DC', near: '#3A7C8C', deep: '#256070', shallow: '#78B4A8', crest: '#F2FAFA', trough: '#1E5462', glint: '#FFFFFF', foam: '#FAFAF6', sand: '#C2B496', wetSand: '#948670'},
  seaDusk: {sky: '#E0A890', far: '#C89A9A', near: '#3E5A78', deep: '#2A4262', shallow: '#6A8A92', crest: '#F8D8C0', trough: '#22344E', glint: '#FFD8A0', foam: '#F4E4D8', sand: '#A89078', wetSand: '#766452'},
};

export type PremiumWaterProps = {
  g: Ground2D; t: number;
  /** screen y of the far shore where the water starts (≥ the horizon) */
  yTop: number;
  /** screen y where the water ends if there is no shore (frame bottom) */
  yBottom?: number;
  /** near shoreline: screen y of the water's edge at screen x (water above it, sand below) */
  shore?: (x: number) => number;
  palette?: WaterPalette;
  /** screen x of the sun (or brightest sky) azimuth — the glitter column sits under it */
  sunX?: number;
  /** 0 glassy … 1 breezy */
  wind?: number;
  /** drawn mirrored as the reflection (the far hills/town/boats layer) */
  reflect?: React.ReactNode;
  seed?: number;
  /** swash period (s) for the shore foam (lake ≈ 3–5 s) */
  swashT?: number;
  x0?: number; x1?: number;
};

export const PremiumWater: React.FC<PremiumWaterProps> = ({g, t, yTop, yBottom = 1920, shore, palette = WATER_PALETTES.galileeMorning, sunX = 760, wind = 0.4, reflect, seed = 7, swashT = 4.2, x0 = -20, x1 = 1100}) => {
  const P = palette;
  const uid = React.useId().replace(/:/g, '');
  const STEP = 20;
  // the water region (top = far shore line, bottom = the shoreline or the frame bottom)
  const shoreY = (x: number) => (shore ? shore(x) : yBottom);
  let region = `M ${x0} ${yTop} L ${x1} ${yTop}`;
  for (let x = x1; x >= x0; x -= STEP) region += ` L ${x} ${shoreY(x)}`;
  region += ' Z';
  const yMax = shore ? Math.max(...Array.from({length: Math.ceil((x1 - x0) / STEP) + 1}, (_, i) => shoreY(x0 + i * STEP))) : yBottom;
  const Zfar = depthAtY(g, yTop + 1), Znear = depthAtY(g, yMax);

  /* ---- 3. short-crested waves in world space, two scales, travelling toward the camera ---- */
  const marks: React.ReactNode[] = [];
  const rows = 46, lnF = Math.log(Math.min(Zfar, 600)), lnN = Math.log(Math.max(1.2, Znear * 0.9));
  const rate = 0.05 * (0.5 + wind);            // rows per second (log-depth units) — crests drift shoreward
  for (let j = 0; j < rows; j++) {
    const ph = (j + t * rate * rows) % rows, frac = ph / rows;
    const Z = Math.exp(lnF + (lnN - lnF) * frac);
    const s0 = toScreen(g, g.camX, Z);
    if (s0.y < yTop + 1 || s0.y > yMax + 6) continue;
    const ppm = s0.ppm, persp = g.camH / Z;
    const lam = Z > 60 ? 7 : Z > 20 ? 3.4 : Z > 9 ? 1.8 : 1.1;             // world crest spacing grows with distance (detail at distance)
    const Xa = g.camX + (x0 - g.cx) / ppm, Xb = g.camX + (x1 - g.cx) / ppm;
    const rowSeed = Math.floor(j + t * rate * rows);       // a NEW random row each time it recycles
    const fade = Math.min(1, frac * 6) * Math.min(1, (1 - frac) * 8);
    for (let X = Math.floor(Xa / lam) * lam; X < Xb; X += lam) {
      const jx = X + (h01(seed + rowSeed, X * 3.1) - 0.5) * lam * 0.8;
      const n = vnoise2(jx * 0.18 + t * 0.15 * wind, Z * 0.12 + rowSeed * 0.37, seed);
      const life = 0.5 + 0.5 * Math.sin(t * (1.1 + h01(seed, X) * 0.9) + h01(seed + 1, X + rowSeed) * 6.28);
      const v = n * 0.7 + life * 0.5 - 0.35 + wind * 0.15;
      if (v < 0.1) continue;
      const sx = g.cx + (jx - g.camX) * ppm, sy = s0.y;
      if (shore && sy > shoreY(sx) - 2) continue;
      const w = lam * (0.35 + v * 0.55) * ppm, th = Math.max(0.6, Math.min(5, 0.09 * ppm * persp * 6));
      const a = cl((v - 0.1) * 2.2) * fade * (Z > 120 ? 0.5 : 0.85);
      marks.push(
        <g key={`${j}_${X.toFixed(1)}`} opacity={a}>
          <path d={`M ${sx - w / 2} ${sy + th * 0.9} Q ${sx} ${sy + th * 2.2} ${sx + w / 2} ${sy + th * 0.9}`} stroke={P.trough} strokeWidth={th * 1.1} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d={`M ${sx - w / 2} ${sy} Q ${sx} ${sy - th * 1.2} ${sx + w / 2} ${sy}`} stroke={P.crest} strokeWidth={th} fill="none" strokeLinecap="round" />
        </g>,
      );
    }
  }

  /* ---- 4. cat's-paws: darker wind patches drifting ---- */
  const paws = Array.from({length: Math.round(4 + wind * 6)}, (_, i) => {
    const Z = Math.exp(Math.log(Math.max(4, Znear)) + (Math.log(Math.min(Zfar, 400)) - Math.log(Math.max(4, Znear))) * h01(seed, 300 + i));
    const X = g.camX + (h01(seed, 310 + i) - 0.5) * Z * 1.2 + t * (0.6 + wind) * (h01(seed, 320 + i) < 0.5 ? 1 : 0.7);
    const s = toScreen(g, X, Z);
    const rx = (8 + h01(seed, 330 + i) * 14) * s.ppm, ry = rx * (g.camH / Z) * 0.9;
    const life = 0.5 + 0.5 * Math.sin(t * 0.25 + i * 2.1);
    if (s.y < yTop || (shore && s.y > shoreY(s.x))) return null;
    return <path key={i} d={pawPath(s.x, s.y, rx, Math.max(1.5, ry), seed + i)} fill={P.trough} opacity={0.14 * life * (0.5 + wind)} />;
  });

  /* ---- 5. glitter under the sun ---- */
  const glints = Array.from({length: 70}, (_, i) => {
    const life = 0.35 + h01(seed, 400 + i) * 0.6, off = h01(seed, 410 + i) * life;
    const tt = t + off, gen = Math.floor(tt / life), age = (tt - gen * life) / life;
    const u = h01(seed + gen, 420 + i);           // depth position 0 far … 1 near
    const y = yTop + 2 + (yMax - yTop - 4) * Math.pow(u, 1.6);
    const spread = 18 + 240 * ((y - yTop) / Math.max(1, yMax - yTop));
    const x = sunX + (h01(seed + gen, 430 + i) - 0.5) * 2 * spread * (0.6 + 0.4 * h01(seed, 440 + i));
    if (shore && y > shoreY(x) - 3) return null;
    const a = Math.sin(age * Math.PI);
    const r = 1.2 + 3.2 * ((y - yTop) / Math.max(1, yMax - yTop));
    return <path key={i} d={`M ${x - r * 2.2} ${y} L ${x + r * 2.2} ${y}` + (r > 3.2 && i % 3 === 0 ? ` M ${x} ${y - r * 0.45} L ${x} ${y + r * 0.45}` : '')} stroke={P.glint} strokeWidth={Math.max(0.8, r * 0.55)} strokeLinecap="round" opacity={a * 0.9} />;
  });

  /* ---- 6. shore swash ---- */
  let swash: React.ReactNode = null;
  if (shore) {
    const up = (x: number) => {
      const ph = (t / swashT + h01(seed, Math.floor(x / 220)) * 0.15 + x * 0.0004) % 1;
      // a quick run-up (35 %) and a slower backwash
      const k = ph < 0.35 ? Math.sin((ph / 0.35) * Math.PI / 2) : Math.cos(((ph - 0.35) / 0.65) * Math.PI / 2);
      return k;
    };
    const reach = (x: number) => shoreY(x) + (6 + 16 * up(x)) * (1 + (shoreY(x) - yTop) / 900);
    let sheet = `M ${x0} ${shoreY(x0)}`;
    for (let x = x0; x <= x1; x += STEP) sheet += ` L ${x} ${shoreY(x)}`;
    for (let x = x1; x >= x0; x -= STEP) sheet += ` L ${x} ${reach(x)}`;
    sheet += ' Z';
    let wet = `M ${x0} ${shoreY(x0)}`;
    for (let x = x0; x <= x1; x += STEP) wet += ` L ${x} ${shoreY(x)}`;
    for (let x = x1; x >= x0; x -= STEP) wet += ` L ${x} ${shoreY(x) + 30 * (1 + (shoreY(x) - yTop) / 900)}`;
    wet += ' Z';
    let lace = '';
    for (let x = x0; x <= x1; x += 6) lace += `${x === x0 ? 'M' : 'L'} ${x} ${reach(x) + Math.sin(x * 0.21 + t * 2) * 1.6 + vnoise2(x * 0.05, t * 0.4, seed) * 2.2}`;
    swash = (
      <g>
        <path d={wet} fill={P.wetSand} opacity={0.55} />
        <path d={sheet} fill={P.shallow} opacity={0.45} />
        <path d={lace} stroke={P.foam} strokeWidth={3.2} fill="none" strokeLinecap="round" opacity={0.9} />
        {Array.from({length: 40}, (_, i) => {
          const x = x0 + h01(seed, 500 + i) * (x1 - x0), y = reach(x) - 3 - h01(seed, 510 + i) * 10;
          return <circle key={i} cx={x} cy={y} r={1 + h01(seed, 520 + i) * 1.8} fill={P.foam} opacity={0.55 * up(x)} />;
        })}
      </g>
    );
  }

  return (
    <g>
      <defs>
        <linearGradient id={`wg${uid}`} x1="0" y1={yTop} x2="0" y2={yMax} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={mixHex(P.far, P.sky, 0.35)} />
          <stop offset="0.12" stopColor={P.far} />
          <stop offset="0.55" stopColor={mixHex(P.far, P.near, 0.7)} />
          <stop offset="1" stopColor={P.near} />
        </linearGradient>
        <clipPath id={`wc${uid}`}><path d={region} /></clipPath>
        <filter id={`wb${uid}`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.6 3.2" /></filter>
        <filter id={`wp${uid}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6 2" /></filter>
      </defs>
      <path d={region} fill={`url(#wg${uid})`} />
      {/* 2. reflection of the far shore, mirrored about the water line, softened, broken by slivers */}
      {reflect && (
        <g clipPath={`url(#wc${uid})`}>
          <g transform={`translate(0 ${2 * yTop}) scale(1 -1)`} opacity={0.42} filter={`url(#wb${uid})`}>{reflect}</g>
          {Array.from({length: 26}, (_, i) => {
            const y = yTop + 1 + i * i * 0.55, hh = 1 + i * 0.35;
            return <rect key={i} x={x0} y={y} width={x1 - x0} height={hh} fill={P.far} opacity={0.25 + 0.2 * Math.sin(t * 1.3 + i * 1.7)} transform={`translate(${Math.sin(t * 0.8 + i) * 6} 0)`} />;
          })}
        </g>
      )}
      {/* shallows: lighter and greener toward the shore */}
      {shore && (() => {
        let band = `M ${x0} ${yTop}`;
        for (let x = x0; x <= x1; x += STEP) band += ` L ${x} ${shoreY(x) - 70 * (1 + (shoreY(x) - yTop) / 700)}`;
        for (let x = x1; x >= x0; x -= STEP) band += ` L ${x} ${shoreY(x)}`;
        return <path d={band + ' Z'} fill={P.shallow} opacity={0.32} clipPath={`url(#wc${uid})`} />;
      })()}
      <g clipPath={`url(#wc${uid})`}>
        <g filter={`url(#wp${uid})`}>{paws}</g>
        {marks}
        {glints}
      </g>
      {swash}
    </g>
  );
};

/** Foam + ripple rings where something stands in or touches the water (a rock, a wading leg, a post, a moored boat): a foam lip
 *  hugging the object and 2–3 rings spreading out (perspective-squashed). */
export const WaterContact: React.FC<{x: number; y: number; w: number; ppm: number; t: number; persp?: number; seed?: number; color?: string}> = ({x, y, w, ppm, t, persp = 0.15, seed = 1, color = '#F6F6F0'}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const ph = ((t / 2.4 + i / 3 + h01(seed, i) * 0.1) % 1);
      const r = w / 2 + ph * 0.9 * ppm;
      return <ellipse key={i} cx={x} cy={y} rx={r} ry={Math.max(1, r * persp)} fill="none" stroke={color} strokeWidth={Math.max(0.6, 0.03 * ppm)} opacity={0.5 * (1 - ph)} />;
    })}
    <ellipse cx={x} cy={y} rx={w / 2 + 0.05 * ppm} ry={Math.max(1, (w / 2) * persp + 1)} fill="none" stroke={color} strokeWidth={Math.max(1, 0.05 * ppm)} opacity={0.8} />
  </g>
);
