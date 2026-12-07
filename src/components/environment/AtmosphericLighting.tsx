/* ATMOSPHERIC LIGHTING — cinematic light, shadow and air for Remotion scenes (Christian channel).
   Research: src/lore/03_levantine_landscapes_and_flora.md §5 (light by time of day), src/lore/README.md.
   Works with: src/lore/historicalPalettes.ts (colours), src/fx/Weather.tsx (LightShafts, Bloom, Fog), src/fx/Sky.tsx (TimeSky).

   WHAT'S HERE
   1. LIGHT RIG — `LIGHT_PRESETS` (dawn, harshNoon, goldenHour, torchlight, moonlight) + `<LightRig>` (a context every
      shadow/ray inside reads) + `shadowFor()` (angle, length, softness, opacity from the sun's height or a torch's position).
   2. SHADOWS — `<ContactShadow>` (tight, dark, blurred ellipse right under feet/objects; shrinks and fades when lifted) and
      `<CastShadow>` (the SAME drawing you pass as children, flattened onto the ground plane, skewed away from the light,
      foreshortened for perspective, blurred more the farther it falls). Use both together → `<Grounded>`.
   3. AIR — `<GodRays>` (fan of crepuscular rays from a point: a sun behind clouds, a window, a temple opening) and
      `<DustMotes>` (slow drifting dust/pollen with depth, brighter inside a lit region).
   4. `<LightGrade>` — hue-neutral vignette + optional rim of key light at the frame edge (never tints skin).

   RULES (CLAUDE.md §7, skill references/MOTION_PHYSICS_AND_REALISTIC_SETS.md §2)
   - One motivated light per scene: put ONE <LightRig> at the scene root; everything follows its direction.
   - Shadows are hue-neutral (dark cool grey/black), drawn UNDER characters, never as a coloured overlay on them.
   - Rays and dust blend with `screen` and sit BEHIND or AROUND characters; never a ring/disc at a holy figure's head.
   - All motion is seeded and eased (no random flicker per render); `t` is seconds, like the FX kit. */

import React, {createContext, useContext} from 'react';
import {uidOf} from '../../props/Nature';
import {noise1, rnd} from '../../fx/noise';

/* ───────────── 1. LIGHT RIG ───────────── */

export type LightPresetName = 'dawn' | 'harshNoon' | 'goldenHour' | 'torchlight' | 'moonlight';

export type LightPreset = {
  /** 'sun' = parallel rays from far away (sun/moon); 'point' = a nearby flame (torch, lamp, fire). */
  kind: 'sun' | 'point';
  /** Sun/moon height above the horizon in degrees (sun kind). Low = long shadows. */
  elevation: number;
  /** Horizontal direction the light COMES FROM on screen: −1 = from the left, +1 = from the right, 0 = straight behind camera/overhead. */
  side: number;
  /** Depth direction: +1 = light behind the subject (shadows fall toward the camera/down-screen), −1 = light in front (shadows fall back). */
  depth: number;
  color: string;
  /** Overall shadow darkness 0..1 (contact shadows are always darker than cast shadows). */
  shadowOpacity: number;
  /** Blur of the shadow at its base in px (soft skies = bigger). Grows along the shadow. */
  softness: number;
  /** Cool/neutral shadow tone (kept dark and desaturated: skin-hue protection). */
  shadowColor: string;
  /** Strength of rays/dust for this light. */
  rays: number;
  dust: number;
  /** Flame flicker amount (point lights). */
  flicker: number;
  /** Notes for the director. */
  note: string;
};

export const LIGHT_PRESETS: Record<LightPresetName, LightPreset> = {
  dawn: {
    kind: 'sun', elevation: 6, side: 1, depth: 0.35, color: '#FFC98E', shadowOpacity: 0.42, softness: 10,
    shadowColor: '#1C1E34', rays: 0.55, dust: 0.5, flicker: 0,
    note: 'Sun just over the eastern (Moab/Golan) hills: very long, soft, blue-violet shadows. Resurrection morning, Red Sea dawn.',
  },
  harshNoon: {
    kind: 'sun', elevation: 72, side: 0.25, depth: 0.15, color: '#FFF7E6', shadowOpacity: 0.72, softness: 2.5,
    shadowColor: '#121014', rays: 0.15, dust: 0.35, flicker: 0,
    note: 'Summer noon: short, sharp, dense shadows pooled under people; bleached limestone. Damascus road, trials, the well at noon.',
  },
  goldenHour: {
    kind: 'sun', elevation: 14, side: -1, depth: 0.25, color: '#FFD08A', shadowOpacity: 0.5, softness: 6,
    shadowColor: '#241A20', rays: 0.7, dust: 0.85, flicker: 0,
    note: 'Late afternoon over the Mediterranean (west): long warm-brown shadows, dusty haze, god-rays. Galilee, Emmaus, feeding of the 5,000.',
  },
  torchlight: {
    kind: 'point', elevation: 25, side: -1, depth: 0, color: '#FFB45E', shadowOpacity: 0.78, softness: 5,
    shadowColor: '#0C0806', rays: 0.25, dust: 0.6, flicker: 1,
    note: 'Oil lamp / torch / brazier: shadows radiate AWAY from the flame and lengthen with distance; flicker. Upper room, catacombs, the arrest.',
  },
  moonlight: {
    kind: 'sun', elevation: 38, side: 1, depth: 0.2, color: '#C9D6F2', shadowOpacity: 0.48, softness: 4,
    shadowColor: '#0E1022', rays: 0.3, dust: 0.25, flicker: 0,
    note: 'Passover full moon: cool silver-blue, soft-edged medium shadows, low contrast. Gethsemane, shepherds, Abraham under the stars.',
  },
};

type Rig = LightPreset & {
  name: LightPresetName;
  /** World position of a point light (screen px) and its height above the ground in px (torch kind). */
  lightX: number; lightY: number; lightHeight: number;
  /** Ground foreshortening: how much a shadow lying on the floor is squashed vertically on screen (0.2 = low camera, 0.6 = high). */
  foreshorten: number;
  t: number;
};

const RigCtx = createContext<Rig | null>(null);

/** Put ONE at the root of a scene. Override any preset field with `override`. For torchlight, give the flame's screen
    position (lightX, lightY = the point on the GROUND below the flame) and its height above the floor in px. */
export const LightRig: React.FC<{
  preset: LightPresetName; t: number; children: React.ReactNode;
  lightX?: number; lightY?: number; lightHeight?: number; foreshorten?: number; override?: Partial<LightPreset>;
}> = ({preset, t, children, lightX = 540, lightY = 1500, lightHeight = 260, foreshorten = 0.38, override}) => {
  const base = {...LIGHT_PRESETS[preset], ...override};
  return (
    <RigCtx.Provider value={{...base, name: preset, lightX, lightY, lightHeight, foreshorten, t}}>{children}</RigCtx.Provider>
  );
};

/** Read the current rig (falls back to goldenHour if a component is used outside a <LightRig>). */
export const useLightRig = (): Rig => useContext(RigCtx) ?? {...LIGHT_PRESETS.goldenHour, name: 'goldenHour', lightX: 540, lightY: 1500, lightHeight: 260, foreshorten: 0.38, t: 0};

/** Seeded, smooth flame flicker in ~[0.85, 1.1] (point lights). Two noise octaves + a rare gutter. */
export const torchFlicker = (t: number, seed = 'fl') =>
  1 + 0.07 * noise1(t * 7.3, `${seed}a`) + 0.04 * noise1(t * 17.1, `${seed}b`) - 0.06 * Math.max(0, noise1(t * 0.9, `${seed}c`) - 0.6);

export type ShadowGeom = {
  /** Unit direction the shadow falls in SCREEN space on the ground (already foreshortened in y). */
  ux: number; uy: number;
  /** Shadow length as a multiple of the object's height (on the ground plane, before foreshortening). */
  lengthK: number;
  /** Blur at the base and at the tip (px). */
  blurBase: number; blurTip: number;
  /** Cast-shadow opacity (contact shadows use ~1.3× this). */
  opacity: number;
  /** Shadow-casting angle in degrees on screen (0 = to the right, 90 = straight down-screen). */
  angleDeg: number;
};

/** Shadow geometry for an object standing at (x, y) on the ground with height h px, under the current rig.
    Sun: length = h / tan(elevation) (capped at 4× h so dawn shadows stay on screen); direction = away from the light.
    Point light: direction = from the light's ground point through the object; length = h·H/(H − h) (similar triangles),
    so things near a torch get short shadows and far things long ones; softness grows with distance from the flame. */
export const shadowFor = (rig: Rig, x: number, y: number, h: number): ShadowGeom => {
  let dx: number, dy: number, lengthK: number, opacity = rig.shadowOpacity, blurBase = rig.softness;
  if (rig.kind === 'sun') {
    const el = Math.max(3, Math.min(88, rig.elevation)) * (Math.PI / 180);
    lengthK = Math.min(4, 1 / Math.tan(el));
    dx = -rig.side; dy = rig.depth; // away from the light; +depth = toward the camera (down-screen)
  } else {
    dx = x - rig.lightX; dy = (y - rig.lightY) / Math.max(0.05, rig.foreshorten);
    const dist = Math.hypot(dx, dy) || 1;
    const H = Math.max(h * 1.05, rig.lightHeight);
    lengthK = Math.min(5, H / (H - Math.min(h, H * 0.95)) - 1 + 0.15);
    const falloff = Math.max(0.25, Math.min(1, 520 / dist));
    opacity *= falloff * torchFlicker(rig.t);
    blurBase = rig.softness + dist * 0.01;
  }
  const m = Math.hypot(dx, dy) || 1;
  const ux = dx / m, uy = (dy / m) * rig.foreshorten;
  return {ux, uy, lengthK, blurBase, blurTip: blurBase * 3.2 + lengthK * 4, opacity, angleDeg: (Math.atan2(uy, ux) * 180) / Math.PI};
};

/* ───────────── 2. SHADOWS ───────────── */

/** CONTACT SHADOW — the tight, dark occlusion right under feet or an object's base. `w` = footprint width px.
    `lift` = how far the object is off the ground in px (jumping, being raised): the shadow shrinks, fades and blurs. */
export const ContactShadow: React.FC<{x: number; y: number; w: number; lift?: number; opacity?: number}> = ({x, y, w, lift = 0, opacity}) => {
  const rig = useLightRig();
  const id = uidOf();
  const k = 1 / (1 + Math.max(0, lift) / 120);
  const o = (opacity ?? Math.min(0.92, rig.shadowOpacity * 1.3)) * k;
  const g = shadowFor(rig, x, y, w);
  const off = rig.kind === 'sun' ? Math.min(w * 0.12, g.lengthK * 4) : 4; // nudged slightly away from the light
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`${id}r`}>
          <stop offset="0" stopColor={rig.shadowColor} stopOpacity={o} />
          <stop offset="0.55" stopColor={rig.shadowColor} stopOpacity={o * 0.55} />
          <stop offset="1" stopColor={rig.shadowColor} stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={2 + (1 - k) * 10} /></filter>
      </defs>
      <ellipse cx={x + g.ux * off} cy={y + g.uy * off * 0.5} rx={(w / 2) * (0.55 + 0.45 * k)} ry={(w / 2) * 0.16 * (0.6 + 0.4 * k)}
        fill={`url(#${id}r)`} filter={`url(#${id}b)`} />
    </g>
  );
};

/** CAST SHADOW — flattens `children` (the same character/object drawing, positioned with its BASE at (x, y)) onto the
    ground: turned into a dark silhouette, laid down away from the light, foreshortened, softened toward the tip.
    `h` = object height in px (for the length). Without children, draws a tapered generic shadow of width `w`.
    `lift` raises the object off the ground (the shadow detaches, shrinks and fades). */
export const CastShadow: React.FC<{x: number; y: number; h: number; w?: number; lift?: number; children?: React.ReactNode; opacity?: number}> =
  ({x, y, h, w = h * 0.35, lift = 0, children, opacity}) => {
  const rig = useLightRig();
  const id = uidOf();
  const g = shadowFor(rig, x, y, h);
  const L = g.lengthK; // shadow length per unit height
  const lk = 1 / (1 + Math.max(0, lift) / 160);
  const o = (opacity ?? g.opacity) * lk;
  // ground-plane projection: a point (px, py) of the drawing (py < 0 above the base) lands at
  // (px + (−py)·ux·L, (−py)·uy·L) — i.e. matrix(1, 0, −ux·L, −uy·L, 0, 0) around the base.
  const c = -g.ux * L, d = -g.uy * L;
  const shift = lift * L * 0.6;
  const blurMid = (g.blurBase + g.blurTip) / 2;
  return (
    <g style={{pointerEvents: 'none'}} opacity={o}>
      <defs>
        <filter id={`${id}s`} x="-60%" y="-60%" width="220%" height="220%">
          <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="sil" />
          <feGaussianBlur in="sil" stdDeviation={blurMid} />
        </filter>
      </defs>
      <g transform={`translate(${x + g.ux * shift} ${y + g.uy * shift})`} style={{color: rig.shadowColor}}>
        <g transform={`matrix(1 0 ${c.toFixed(4)} ${d.toFixed(4)} 0 0)`} filter={`url(#${id}s)`}>
          {children ? (
            <g transform={`translate(${-x} ${-y})`}>{children}</g>
          ) : (
            <path d={`M ${-w / 2} 0 C ${-w / 2} ${-h * 0.5} ${-w * 0.3} ${-h * 0.95} 0 ${-h} C ${w * 0.3} ${-h * 0.95} ${w / 2} ${-h * 0.5} ${w / 2} 0 Z`} fill="#000" />
          )}
        </g>
      </g>
    </g>
  );
};

/** GROUNDED — the usual combo: cast shadow + contact shadow UNDER a drawing, then the drawing itself.
    `x, y` = the base point (feet/object base); `h` = height px; `w` = footprint width px. */
export const Grounded: React.FC<{x: number; y: number; h: number; w: number; lift?: number; children: React.ReactNode; silhouette?: React.ReactNode}> =
  ({x, y, h, w, lift = 0, children, silhouette}) => (
  <>
    <CastShadow x={x} y={y} h={h} w={w} lift={lift}>{silhouette ?? children}</CastShadow>
    <ContactShadow x={x} y={y} w={w} lift={lift} />
    {children}
  </>
);

/* ───────────── 3. AIR: GOD-RAYS AND DUST ───────────── */

/** GOD-RAYS — a fan of soft crepuscular rays from a source point (sun behind a cloud edge, a high window, the Temple porch,
    light from above in a vision). `angle` = central direction in degrees (90 = straight down), `spread` = fan width in degrees.
    Rays slowly breathe and drift; blend = screen. For a rectangular window beam use src/fx/Weather.tsx `LightShafts`. */
export const GodRays: React.FC<{x: number; y: number; angle?: number; spread?: number; length?: number; n?: number;
  color?: string; strength?: number; seed?: string; t?: number}> =
  ({x, y, angle = 90, spread = 40, length = 1600, n = 9, color, strength = 1, seed = 'gr', t}) => {
  const rig = useLightRig();
  const id = uidOf();
  const tt = t ?? rig.t;
  const col = color ?? rig.color;
  const s = strength * rig.rays;
  if (s <= 0.01) return null;
  return (
    <g style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`${id}g`} cx={x} cy={y} r={length} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={col} stopOpacity={0.55} />
          <stop offset="0.45" stopColor={col} stopOpacity={0.18} />
          <stop offset="1" stopColor={col} stopOpacity={0} />
        </radialGradient>
        <filter id={`${id}b`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={14} /></filter>
      </defs>
      <g filter={`url(#${id}b)`}>
        {Array.from({length: n}).map((_, i) => {
          const base = angle - spread / 2 + (spread * (i + 0.5)) / n + (rnd(`${seed}j${i}`) - 0.5) * (spread / n) * 0.8;
          const a = base + 1.5 * noise1(tt * 0.12 + i * 3.1, `${seed}d`);
          const wDeg = (spread / n) * (0.25 + 0.6 * rnd(`${seed}w${i}`));
          const op = s * (0.35 + 0.65 * (0.5 + 0.5 * noise1(tt * 0.25 + i * 1.7, `${seed}o`)));
          const r1 = ((a - wDeg / 2) * Math.PI) / 180, r2 = ((a + wDeg / 2) * Math.PI) / 180;
          const L = length * (0.7 + 0.3 * rnd(`${seed}l${i}`));
          return (
            <path key={i} opacity={op} fill={`url(#${id}g)`}
              d={`M ${x} ${y} L ${x + Math.cos(r1) * L} ${y + Math.sin(r1) * L} L ${x + Math.cos(r2) * L} ${y + Math.sin(r2) * L} Z`} />
          );
        })}
      </g>
    </g>
  );
};

/** DUST MOTES / POLLEN — slow drifting particles that give the air density. Three depth layers (far = small/slow/dim,
    near = big/soft/faster). `region` limits them to a box; `litRegion` (optional, e.g. a sunbeam) makes those inside it glow.
    `kind`: 'dust' (warm specks, interiors), 'pollen' (outdoor golden hour), 'ash' (grey, after fire). */
export const DustMotes: React.FC<{region?: {x: number; y: number; w: number; h: number}; litRegion?: {x: number; y: number; w: number; h: number};
  n?: number; kind?: 'dust' | 'pollen' | 'ash'; wind?: number; seed?: string; t?: number; strength?: number}> =
  ({region = {x: 0, y: 0, w: 1080, h: 1920}, litRegion, n = 70, kind = 'dust', wind = 6, seed = 'dm', t, strength = 1}) => {
  const rig = useLightRig();
  const tt = t ?? rig.t;
  const amt = strength * rig.dust;
  if (amt <= 0.01) return null;
  const col = kind === 'ash' ? '#B8B4AE' : kind === 'pollen' ? '#FFE9A8' : '#FFF2D6';
  const count = Math.round(n * Math.min(1.5, amt));
  return (
    <g style={{mixBlendMode: kind === 'ash' ? 'normal' : 'screen', pointerEvents: 'none'}}>
      {Array.from({length: count}).map((_, i) => {
        const depth = rnd(`${seed}z${i}`); // 0 far … 1 near
        const sp = 0.4 + depth * 1.2;
        const fall = kind === 'ash' ? 14 : kind === 'pollen' ? 4 : 2;
        const px = region.x + ((rnd(`${seed}x${i}`) * region.w + tt * wind * sp + 40 * noise1(tt * 0.15 + i, `${seed}nx`)) % region.w + region.w) % region.w;
        const py = region.y + ((rnd(`${seed}y${i}`) * region.h + tt * fall * sp + 30 * noise1(tt * 0.12 + i * 2, `${seed}ny`)) % region.h + region.h) % region.h;
        const r = (kind === 'pollen' ? 1.2 : 0.8) + depth * (kind === 'ash' ? 2.6 : 2.2);
        const inLit = litRegion ? (px > litRegion.x && px < litRegion.x + litRegion.w && py > litRegion.y && py < litRegion.y + litRegion.h) : true;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(tt * (0.6 + rnd(`${seed}f${i}`)) + i));
        const op = Math.min(1, amt) * tw * (0.25 + 0.6 * depth) * (inLit ? 1 : 0.18);
        return <circle key={i} cx={px} cy={py} r={r} fill={col} opacity={op} style={depth > 0.8 ? {filter: 'blur(1.4px)'} : undefined} />;
      })}
    </g>
  );
};

/* ───────────── 4. GRADE ───────────── */

/** LIGHT GRADE — a hue-NEUTRAL vignette (black, never coloured: skin-hue protection) plus an optional soft glow of the key
    light entering from the light's side of the frame (screen blend, kept at the edge, away from faces). */
export const LightGrade: React.FC<{vignette?: number; edgeGlow?: number; w?: number; h?: number}> = ({vignette = 0.3, edgeGlow = 0.18, w = 1080, h = 1920}) => {
  const rig = useLightRig();
  const id = uidOf();
  const gx = rig.side > 0 ? 1 : rig.side < 0 ? 0 : 0.5;
  const flick = rig.kind === 'point' ? torchFlicker(rig.t, 'grade') : 1;
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`${id}v`} cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.55" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={vignette} />
        </radialGradient>
        <radialGradient id={`${id}e`} cx={gx} cy="0.25" r="0.6">
          <stop offset="0" stopColor={rig.color} stopOpacity={edgeGlow * flick} />
          <stop offset="1" stopColor={rig.color} stopOpacity={0} />
        </radialGradient>
      </defs>
      {edgeGlow > 0 && <rect width={w} height={h} fill={`url(#${id}e)`} style={{mixBlendMode: 'screen'}} />}
      <rect width={w} height={h} fill={`url(#${id}v)`} />
    </g>
  );
};
