/* VIEWER FOCUS — visual hierarchy ("squint test"), the focus vignette and the YouTube Shorts safe-zone lock
   (owner, 2026-12-08, skill `.claude/skills/viral-polish/`).
   - Backgrounds, stone, architecture and maps: muted (HSL saturation ≤ 40 %) → `muted(color)`.
   - The active character's clothing, the focal prop and gold/crimson highlights: high contrast, saturation 80–100 % →
     `vivid(color)`. SKIN IS NEVER pushed (skin-hue protection): only clothes, props and highlights.
   - Every scene gets <FocusVignette/> (soft radial darkening toward the edges, hue-neutral black).
   - Safe zones in the 1080×1920 frame: characters + focal action y 20–58 % (`ZONE.action`), captions y 62–72 %
     (`ZONE.captions`), nothing important in the bottom 22 % or the right 15 %. <SafeZoneGuide/> draws them for QA stills. */
import React from 'react';

/* ---------------- colour hierarchy ---------------- */
const hexToHsl = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [hh * 60, s, l];
};
const hslToHex = (h: number, s: number, l: number) => {
  const f = (n: number) => {
    const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
};
/** HSL saturation of a hex colour, 0–1 (for QA). */
export const saturationOf = (hex: string) => hexToHsl(hex)[1];
/** Background / architecture / map colour: saturation capped (default 40 %), hue and lightness kept. */
export const muted = (hex: string, maxSat = 0.4) => {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, Math.min(s, maxSat), l);
};
/** Focal colour (active character's clothes, the focal prop, gold/crimson highlights): saturation lifted to ≥ 80 %. */
export const vivid = (hex: string, minSat = 0.8) => {
  const [h, s, l] = hexToHsl(hex);
  return hslToHex(h, Math.max(s, minSat), Math.min(0.62, Math.max(0.3, l)));
};
/** Channel highlight colours at focal saturation. */
export const FOCAL = {gold: '#E8B422', crimson: '#B3142A'};

/* ---------------- focus vignette ---------------- */
/** Soft radial dark vignette, hue-neutral black (never tints skin). Centre defaults to the action zone (y ≈ 39 %). */
export const FocusVignette: React.FC<{strength?: number; cx?: number; cy?: number; id?: string}> = ({strength = 0.55, cx = 0.5, cy = 0.39, id = 'focusVig'}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <defs>
      <radialGradient id={id} cx={cx} cy={cy} r="0.75" gradientTransform={`translate(${cx} ${cy}) scale(1 0.62) translate(${-cx} ${-cy})`}>
        <stop offset="0.45" stopColor="#000" stopOpacity={0} />
        <stop offset="0.8" stopColor="#000" stopOpacity={strength * 0.55} />
        <stop offset="1" stopColor="#000" stopOpacity={strength} />
      </radialGradient>
    </defs>
    <rect width={1080} height={1920} fill={`url(#${id})`} />
  </svg>
);

/* ---------------- safe-zone lock ---------------- */
export const FRAME = {w: 1080, h: 1920};
/** All values in pixels of the 1080×1920 frame. */
export const ZONE = {
  /** characters and focal action: y 20 %–58 % */
  action: {top: 0.2 * 1920, bottom: 0.58 * 1920},
  /** bold 1–3 word kinetic captions: y 62 %–72 % (caption top ≈ 1190, its text must end by 1382) */
  captions: {top: 0.62 * 1920, bottom: 0.72 * 1920},
  /** never put anything important below this line (bottom 22 %) … */
  bottomLimit: 0.78 * 1920,
  /** … or right of this line (right 15 %) */
  rightLimit: 0.85 * 1080,
};
/** Caption props for the locked caption band (bold, 1–3 words, heavy outline + shadow come from <Captions>). */
export const CAPTION_LOCK = {top: Math.round(ZONE.captions.top), size: 104} as const;
/** True when a point (e.g. a face centre or a label) sits inside the action zone and the safe area. */
export const inActionZone = (x: number, y: number) => y >= ZONE.action.top && y <= ZONE.action.bottom && x <= ZONE.rightLimit;
/** QA overlay for stills only (never in a final render): action zone green, caption band yellow, unsafe areas red. */
export const SafeZoneGuide: React.FC = () => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
    <rect x={0} y={ZONE.action.top} width={ZONE.rightLimit} height={ZONE.action.bottom - ZONE.action.top} fill="#2ECC40" opacity={0.12} stroke="#2ECC40" strokeWidth={4} />
    <rect x={0} y={ZONE.captions.top} width={ZONE.rightLimit} height={ZONE.captions.bottom - ZONE.captions.top} fill="#FFDC00" opacity={0.15} stroke="#FFDC00" strokeWidth={4} />
    <rect x={0} y={ZONE.bottomLimit} width={1080} height={1920 - ZONE.bottomLimit} fill="#FF4136" opacity={0.18} />
    <rect x={ZONE.rightLimit} y={0} width={1080 - ZONE.rightLimit} height={ZONE.bottomLimit} fill="#FF4136" opacity={0.18} />
  </svg>
);
