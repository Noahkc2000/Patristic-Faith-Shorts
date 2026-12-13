// JOBS CHANNEL — "Storybook Ink" style constants (CHARACTER_BIBLE.md). Separate from the Christian rig: nothing here is
// shared with src/characters/. Units: rig units, 1 adult head = 100.
export const INK = '#2A1D14';
export const PAL = {
  ink: INK, cream: '#F3E6CC', rust: '#B4532A', olive: '#6F7A3A', dusk: '#4E5F86', navy: '#1F2740', barn: '#9C2F23',
  honey: '#E0A43A', mint: '#7FC8A9', white: '#FBF6EC', mouth: '#5A2320', teeth: '#FBF6EC', tongueless: '#7A2E28',
};
/** outer silhouette and inner line widths (rig units; at the usual 0.55–0.8 screen scale they land at ~5–6 px / 2.5–3 px) */
export const LINE = {outer: 3.6, inner: 1.8};   // owner 2026-12-13: thinner, cleaner (was 5.2 / 2.6)   // screen px at ls = 1

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const hexToHsl = (hex: string): [number, number, number] => {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
};
const hslToHex = (h: number, s: number, l: number) => {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  const to = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
};
/** The cool COLOURED shadow tone (bible §1): hue pulled 10–20° toward blue-violet, value about −18 %. */
export function shadowOf(hex: string, amt = 1) {
  const [h, s, l] = hexToHsl(hex);
  const target = 245, dh = ((target - h + 540) % 360) - 180;
  return hslToHex(h + clamp(Math.abs(dh), 0, 16) * Math.sign(dh) * amt, clamp(s * (1 + 0.08 * amt), 0, 1), clamp(l - 0.17 * amt, 0, 1));
}
/** A warm lit edge (terminator/rim) tone. */
export function rimOf(hex: string) {
  const [h, s, l] = hexToHsl(hex);
  const dh = ((40 - h + 540) % 360) - 180;
  return hslToHex(h + clamp(Math.abs(dh), 0, 12) * Math.sign(dh), clamp(s + 0.05, 0, 1), clamp(l + 0.12, 0, 1));
}
export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = (p: number, k: number) => (p >> k) & 255;
  const c = (k: number) => Math.round(ch(pa, k) + (ch(pb, k) - ch(pa, k)) * t).toString(16).padStart(2, '0');
  return `#${c(16)}${c(8)}${c(0)}`;
};
export const SKIN = {
  fair: '#F2C9A6', light: '#E8B48C', tan: '#C98D62', olive: '#B98058', brown: '#8E5A3B', deep: '#5E3A26',
};
