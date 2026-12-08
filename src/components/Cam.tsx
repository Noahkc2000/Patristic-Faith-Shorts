import React from 'react';

/* The channel's virtual camera (Animation Standards v2, section 2).
   Keys: {t, x, y, z, r, ease}. Each key inherits missing values from the one before. Moves always ease:
   'cubic' (normal), 'expo' (punch-ins, fast settle), 'sine' (slow drifts). Rotation in degrees (dutch tilt).
   The zoom is raised automatically so a rotated frame never shows past the picture's edges. */
type CamEase = 'cubic' | 'expo' | 'sine' | 'film';
export type CamKey = {t: number; x?: number; y?: number; z?: number; r?: number; ease?: CamEase};
type Full = {t: number; x: number; y: number; z: number; r: number; ease: CamEase};

const E = {
  cubic: (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
  expo: (u: number) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
  sine: (u: number) => -(Math.cos(Math.PI * u) - 1) / 2,
  // 'film' = Easing.bezier(0.25, 0.1, 0.25, 1) (cinematic-polish rule, 2026-12-08)
  film: (u: number) => filmBezier(u),
};
/** cubic-bezier(0.25, 0.1, 0.25, 1) solved for y at x = u (Newton steps) */
export function filmBezier(u: number, x1 = 0.25, y1 = 0.1, x2 = 0.25, y2 = 1): number {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  const bx = (s: number) => 3 * (1 - s) * (1 - s) * s * x1 + 3 * (1 - s) * s * s * x2 + s * s * s;
  const by = (s: number) => 3 * (1 - s) * (1 - s) * s * y1 + 3 * (1 - s) * s * s * y2 + s * s * s;
  let s = u;
  for (let i = 0; i < 8; i++) {
    const d = (bx(s + 1e-4) - bx(s - 1e-4)) / 2e-4;
    if (Math.abs(d) < 1e-6) break;
    s = Math.max(0, Math.min(1, s - (bx(s) - u) / d));
  }
  return by(s);
}

export const camAt = (t: number, keys: CamKey[]) => {
  const full: Full[] = [];
  let prev: Full = {t: 0, x: 540, y: 960, z: 1, r: 0, ease: 'cubic'};
  for (const k of keys) {
    prev = {t: k.t, x: k.x ?? prev.x, y: k.y ?? prev.y, z: k.z ?? prev.z, r: k.r ?? prev.r, ease: k.ease ?? 'cubic'};
    full.push(prev);
  }
  if (t <= full[0].t) return full[0];
  for (let i = 0; i < full.length - 1; i++) {
    const a = full[i], b = full[i + 1];
    if (t < b.t) {
      const u = E[b.ease]((t - a.t) / (b.t - a.t));
      return {t, x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, z: a.z + (b.z - a.z) * u, r: a.r + (b.r - a.r) * u, ease: b.ease};
    }
  }
  return full[full.length - 1];
};

/** Decaying camera shake: events = [startTime, amplitude px, duration s]. */
export const shakeAt = (t: number, events: [number, number, number][]) => {
  let dx = 0, dy = 0, dr = 0;
  for (const [t0, amp, dur] of events) {
    if (t < t0 || t > t0 + dur) continue;
    const k = 1 - (t - t0) / dur;
    const a = amp * k * k;
    dx += Math.sin((t - t0) * 61) * a;
    dy += Math.cos((t - t0) * 47) * a * 0.8;
    dr += Math.sin((t - t0) * 39) * a * 0.04;
  }
  return {dx, dy, dr};
};

/** the camera as numbers: screen = translate(tx ty) rotate(r) scale(z) translate(−cx −cy) · world (for CSS layers too) */
export const camParts = (t: number, keys: CamKey[], shake: [number, number, number][] = []) => {
  const c = camAt(t, keys);
  const s = shakeAt(t, shake);
  const rr = Math.abs(((c.r + s.dr) * Math.PI) / 180);
  const cover = Math.max(Math.cos(rr) + (1920 / 1080) * Math.sin(rr), Math.cos(rr) + (1080 / 1920) * Math.sin(rr));
  const z = Math.max(c.z, cover * 1.002);
  const zx = z / cover;
  const cx = Math.min(1080 - 540 / zx, Math.max(540 / zx, c.x));
  const cy = Math.min(1920 - 960 / zx, Math.max(960 / zx, c.y));
  return {tx: 540 + s.dx, ty: 960 + s.dy, r: c.r + s.dr, z, cx, cy, rawX: c.x, rawY: c.y};
};

export const camTransform = (t: number, keys: CamKey[], shake: [number, number, number][] = []) => {
  const c = camAt(t, keys);
  const s = shakeAt(t, shake);
  const rr = Math.abs(((c.r + s.dr) * Math.PI) / 180);
  const cover = Math.max(Math.cos(rr) + (1920 / 1080) * Math.sin(rr), Math.cos(rr) + (1080 / 1920) * Math.sin(rr));
  const z = Math.max(c.z, cover * 1.002);
  const zx = z / cover;
  const cx = Math.min(1080 - 540 / zx, Math.max(540 / zx, c.x));
  const cy = Math.min(1920 - 960 / zx, Math.max(960 / zx, c.y));
  return `translate(${540 + s.dx} ${960 + s.dy}) rotate(${c.r + s.dr}) scale(${z}) translate(${-cx} ${-cy})`;
};

const CamCtx = React.createContext<{x: number; y: number}>({x: 540, y: 960});
export const Cam: React.FC<{t: number; keys: CamKey[]; shake?: [number, number, number][]; children: React.ReactNode}> = ({t, keys, shake, children}) => {
  const c = camAt(t, keys);
  return (
    <CamCtx.Provider value={{x: c.x, y: c.y}}>
      <g transform={camTransform(t, keys, shake)}>{children}</g>
    </CamCtx.Provider>
  );
};
/** Parallax layer: depth < 1 = farther away (moves less with the camera), > 1 = nearer (moves more). */
export const Layer: React.FC<{depth: number; children: React.ReactNode}> = ({depth, children}) => {
  const c = React.useContext(CamCtx);
  const k = 1 - depth;
  return <g transform={`translate(${(c.x - 540) * k} ${(c.y - 960) * k})`}>{children}</g>;
};
