/* GROUND 2D — a real pinhole camera for flat (SVG) scenes, so background life sits at TRUE depth (living-world kit, 2026-12-18).

   Why: in a 2D painted scene, extras pasted "by eye" drift in size, slide past each other at the wrong speed and float above the
   ground. With one small camera model every person, animal, boat and house gets its screen size, its height on the ground and its
   parallax from ONE number — its distance Z in metres. Far things are smaller, higher up the ground, and move slower on screen,
   exactly as through a lens.

   Model (camera level, looking at the horizon):  screen x = cx + f·(X − camX)/Z ,  ground y = horizon + f·camH/Z ,
   pixels per metre at that spot = f/Z.  f = focal length in pixels (1080-wide frame: 35 mm-ish ≈ 1100–1400 px).
   Rig scale for <Person>/<CharacterRig> = (f/Z) · heightM / 700 (the storybook rig is 700 units feet→head-top; same rule as
   Stylized3DEnvironment's RIG_HEIGHT). Pure functions, no randomness. */

export type Ground2D = {
  /** screen y of the horizon (eye level), px */
  horizon: number;
  /** focal length in px */
  f: number;
  /** camera height above the ground, m (eye level of a standing adult ≈ 1.6) */
  camH: number;
  /** screen x of the optical centre (540 for a 1080 frame) */
  cx: number;
  /** camera position along X (m) — move it and everything parallaxes correctly */
  camX: number;
  /** ground height at a spot (m, + = higher) — for a hillside; default flat */
  height?: (X: number, Z: number) => number;
  /** optional (round 2): a real 3D camera instead of the level pinhole — set by `ground3D()` (World3D.tsx) so the same
   *  walkers/groups/animals run inside a Stylized3DEnvironment. Returns screen px, px per metre and view depth. */
  proj?: (X: number, Z: number, Y: number) => {x: number; y: number; ppm: number; z: number};
};

export const RIG_UNITS_PER_HEIGHT = 700;

export function ground2D(o: Partial<Ground2D> & {horizon: number}): Ground2D {
  return {f: 1250, camH: 1.6, cx: 540, camX: 0, ...o};
}

/** World point (X across, Z away from the camera, Y up) → screen px + pixels per metre at that depth. */
export function toScreen(g: Ground2D, X: number, Z: number, Y = 0) {
  if (g.proj) return g.proj(X, Z, Y + (g.height ? g.height(X, Z) : 0));
  const z = Math.max(0.3, Z);
  const ppm = g.f / z;
  const gy = g.height ? g.height(X, Z) : 0;
  return {x: g.cx + (X - g.camX) * ppm, y: g.horizon + (g.camH - gy - Y) * ppm, ppm, z};
}

/** Rig scale for a person of `heightM` standing at depth Z. */
export const rigScaleAt = (g: Ground2D, Z: number, heightM = 1.75) => g.proj ? g.proj(g.camX, Z, 0).ppm * heightM / RIG_UNITS_PER_HEIGHT : (g.f / Math.max(0.3, Z)) * heightM / RIG_UNITS_PER_HEIGHT;

/** Depth Z (m) of the flat ground seen at screen y (below the horizon). */
export const depthAtY = (g: Ground2D, y: number) => (g.f * g.camH) / Math.max(1e-3, y - g.horizon);

/** Screen x-range visible at depth Z (with a margin in metres) — use it to start/stop crossers just outside the frame. */
export function visibleX(g: Ground2D, Z: number, marginM = 1, frameW = 1080) {
  if (g.proj) { const c = g.proj(g.camX, Z, 0); return {X0: g.camX + (0 - c.x) / c.ppm - marginM, X1: g.camX + (frameW - c.x) / c.ppm + marginM}; }
  const ppm = g.f / Math.max(0.3, Z);
  return {X0: g.camX + (0 - g.cx) / ppm - marginM, X1: g.camX + (frameW - g.cx) / ppm + marginM};
}

/** Atmospheric (aerial) perspective: 0 near → 1 at `far` metres (exponential fog, Firewatch/Ghibli colour-by-distance). */
export const hazeAt = (Z: number, o: {near?: number; far?: number; max?: number} = {}) => {
  const near = o.near ?? 8, far = o.far ?? 220, max = o.max ?? 0.8;
  if (Z <= near) return 0;
  return Math.min(max, max * (1 - Math.exp(-3 * (Z - near) / (far - near))));
};

/** Hex colour mix (a → b by k). */
export function mixHex(a: string, b: string, k: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), kk = Math.max(0, Math.min(1, k));
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * kk).toString(16).padStart(2, '0')).join('');
}

/** Deterministic hash → 0..1 (no Math.random anywhere in the kit). */
export function h01(seed: number, i = 0) {
  const x = Math.sin(seed * 127.1 + i * 311.7 + 74.7) * 43758.5453123;
  return x - Math.floor(x);
}
