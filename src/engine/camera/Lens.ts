/* LENS + CAMERA MATHS for the 9:16 frame (T4 camera upgrade, 2026-12-18; doc docs/research/2026-12-18_UPGRADE/04_CAMERA.md).
   Pure maths, NO three.js / React / remotion import, so the continuity checker (tools/qa_continuity.ts) can run in node.
   Everything matches Stylized3DEnvironment exactly: Cam3 = {pos, target, fov} with `fov` = VERTICAL field of view in
   degrees, up = +Y, frame 1080 × 1920.

   Plain words for the owner: a real camera has a LENS (24 mm = wide, 50 mm = normal, 85 mm = portrait). Wide lenses up
   close make a scene feel big and energetic; long lenses far away make faces calm and flatten the background. This file
   turns "use an 85 mm close-up" into the numbers our 3D camera needs, and works out how blurred things in front of or
   behind the subject should be (depth of field).

   LENS CONVENTION (fixed for the channel): our frame is 9:16 portrait. We describe lenses as if a FULL-FRAME camera were
   turned on its side, so the 36 mm side of the sensor is the frame HEIGHT. vertical fov = 2·atan(18 / f).
     18 mm → 90°   24 mm → 73.7°   28 mm → 65.5°   35 mm → 54.4°   40 mm → 48.5°   50 mm → 39.6°
     65 mm → 31.0° 85 mm → 23.9°  100 mm → 20.4°  135 mm → 15.2°
   The old shot-design table (CU fov 28–32) is therefore ≈ 63–72 mm: a portrait lens, which is right. */

export type V3 = [number, number, number];
export type Cam3 = {pos: V3; target: V3; fov: number};
export type Cam3Key = Cam3 & {t: number};

export const FRAME_W = 1080, FRAME_H = 1920, ASPECT = FRAME_W / FRAME_H;
/** the sensor side mapped to the frame height (mm) — full frame turned on its side */
export const SENSOR_H = 36;
/** circle of confusion for that sensor (mm) — the standard full-frame value */
export const COC = 0.03;

const D2R = Math.PI / 180;
export const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
export const clamp01 = (x: number) => clamp(x, 0, 1);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ---------------- vectors ---------------- */
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: V3) => Math.hypot(a[0], a[1], a[2]);
export const norm = (a: V3): V3 => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const dist = (a: V3, b: V3) => len(sub(a, b));

/* ---------------- lens ↔ field of view ---------------- */
/** focal length (mm, full-frame-on-its-side equivalent) → vertical fov in degrees (what Cam3.fov wants) */
export const fovFromMM = (mm: number) => (2 * Math.atan(SENSOR_H / 2 / mm)) / D2R;
/** vertical fov (deg) → focal length (mm) */
export const mmFromFov = (fov: number) => SENSOR_H / 2 / Math.tan((fov * D2R) / 2);
/** the standard lens set (named the way a director talks) */
export const LENSES = {ultraWide: 18, wide: 24, wideNormal: 35, normal: 50, portrait: 65, tele: 85, longTele: 135} as const;
/** what each lens does to the picture (for the shot plan) */
export const LENS_MEANING: Record<keyof typeof LENSES, string> = {
  ultraWide: 'distortion, energy, chaos, a huge space around a small figure; never on a holy face up close',
  wide: 'establishing a place; walking WITH someone; foreground passes fast (strong parallax)',
  wideNormal: 'two-shots and medium shots that still show the room; POV',
  normal: 'honest, documentary; medium shots and OTS',
  portrait: 'close-ups: flattering faces, calm background, the channel default for CU (old table fov 28–32)',
  tele: 'tight CUs and inserts; compresses distance (a crowd looks packed, the far city looms behind a figure)',
  longTele: 'voyeur / far observer; heat-haze, a figure walking toward us that barely grows; the cross seen from afar',
};

/** metres of picture HEIGHT at distance d for a vertical fov */
export const frameHeightAt = (d: number, fov: number) => 2 * d * Math.tan((fov * D2R) / 2);
/** distance (m) that makes `H` metres fill the frame height with this fov */
export const distanceForHeight = (H: number, fov: number) => H / (2 * Math.tan((fov * D2R) / 2));
/** fov (deg) that makes `H` metres fill the frame height from distance d (the dolly-zoom solver) */
export const fovForHeight = (H: number, d: number) => (2 * Math.atan(H / (2 * Math.max(1e-6, d)))) / D2R;

/* ---------------- depth of field (thin lens) ---------------- */
export type DofOpts = {
  /** focal length mm */ mm: number;
  /** f-stop (1.4 … 16). Small number = shallow focus. */ fStop: number;
  /** focus distance in metres */ focus: number;
  /** our toon look tolerates less blur than photography: multiply the physical blur (default 0.6) */ strength?: number;
  /** cap in CSS px (default 8; SceneWrapper's own cap is 6) */ maxPx?: number;
};
/** Physical blur-circle diameter in FRAME pixels for something at distance `d` (m). Thin-lens formula:
    b = f² / (N·(s − f)) · |d − s| / d  (mm on the sensor) → px = b / SENSOR_H · 1920. */
export const blurCirclePx = (d: number, o: DofOpts) => {
  const f = o.mm / 1000, s = Math.max(o.focus, f * 1.01), dd = Math.max(d, f * 1.01);
  const bMM = ((f * f) / (o.fStop * (s - f))) * (Math.abs(dd - s) / dd) * 1000;
  return (bMM / SENSOR_H) * FRAME_H;
};
/** The CSS `blur(px)` (≈ Gaussian σ) to give a layer at distance d — ready for a filter or SceneWrapper-style planes. */
export const dofBlurPx = (d: number, o: DofOpts) => clamp(blurCirclePx(d, o) * 0.4 * (o.strength ?? 0.6), 0, o.maxPx ?? 8);
/** Hyperfocal distance (m): focus here and everything from half of it to infinity is acceptably sharp. */
export const hyperfocal = (mm: number, fStop: number) => (mm * mm) / (fStop * COC) / 1000 + mm / 1000;
/** Near and far limits of acceptable sharpness (m) for a focus distance. far = Infinity past the hyperfocal. */
export const dofLimits = (mm: number, fStop: number, focus: number) => {
  const H = hyperfocal(mm, fStop), f = mm / 1000;
  const near = (focus * (H - f)) / (H + focus - 2 * f);
  const far = focus >= H ? Infinity : (focus * (H - f)) / (H - focus);
  return {near, far, hyperfocal: H};
};

/* ---------------- camera basis + projection (identical to three.js lookAt with up = +Y) ---------------- */
export type Basis = {f: V3; r: V3; u: V3};
export const basisOf = (pos: V3, target: V3): Basis => {
  const f = norm(sub(target, pos));
  let r = cross(f, [0, 1, 0]);
  if (len(r) < 1e-6) r = [1, 0, 0]; // straight down/up: pick +x as right
  r = norm(r);
  return {f, r, u: cross(r, f)};
};
/** Unit vector from a subject TO the camera for a yaw/elevation in degrees (same convention as frameOn: yaw 0 = camera on
    +z looking toward −z, yaw +90 = camera on +x; elev > 0 = camera above = HIGH angle, elev < 0 = LOW angle). */
export const dirFromYawElev = (yaw: number, elev: number): V3 => {
  const y = yaw * D2R, e = elev * D2R;
  return [Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e)];
};
/** yaw/elev (deg) of the camera as seen from a subject point (inverse of dirFromYawElev) */
export const yawElevOf = (cam: Cam3, subject: V3) => {
  const d = norm(sub(cam.pos, subject));
  return {yaw: Math.atan2(d[0], d[2]) / D2R, elev: Math.asin(clamp(d[1], -1, 1)) / D2R};
};
/** World point → frame pixels + view depth (m). depth ≤ 0 = behind the camera. Same numbers as Stylized3DEnvironment.project. */
export const projectPoint = (cam: Cam3, p: V3) => {
  const B = basisOf(cam.pos, cam.target);
  const v = sub(p, cam.pos);
  const depth = dot(v, B.f);
  const th = Math.tan((cam.fov * D2R) / 2);
  const dd = Math.abs(depth) < 1e-6 ? 1e-6 : depth;
  const xn = dot(v, B.r) / (dd * th * ASPECT), yn = dot(v, B.u) / (dd * th);
  return {x: (xn * 0.5 + 0.5) * FRAME_W, y: (-yn * 0.5 + 0.5) * FRAME_H, depth, xf: xn * 0.5 + 0.5, yf: -yn * 0.5 + 0.5};
};
/** metres of picture height at the subject (the "shot size" number H used by frameOn / ShotPresets) */
export const shotHeightAt = (cam: Cam3, subject: V3) => frameHeightAt(Math.max(0.01, dot(sub(subject, cam.pos), basisOf(cam.pos, cam.target).f)), cam.fov);

/** Rotate a camera's aim by small yaw/pitch angles (radians) about its own axes — used by Shake and whip pans. */
export const aimRotate = (cam: Cam3, yaw: number, pitch: number): Cam3 => {
  const B = basisOf(cam.pos, cam.target);
  const L = dist(cam.pos, cam.target) || 1;
  const f2 = norm(add(add(B.f, mul(B.r, Math.tan(yaw))), mul(B.u, Math.tan(pitch))));
  return {pos: cam.pos, target: add(cam.pos, mul(f2, L)), fov: cam.fov};
};

/* ---------------- framing (independent copy of frameOn's maths so node tools need no three.js) ---------------- */
/** Same result as Stylized3DEnvironment.frameOn: subject point `h` lands at screen y `faceY` px; `H` metres of picture
    height; camera at yaw/elev (deg) around it. Optional `screenX` (px) puts the subject off-centre (rule of thirds,
    lead room) — frameOn always centres it. */
export const frameAt = (t: number, h: V3, H: number, faceY: number, yaw: number, elev: number, fov = 34, screenX = FRAME_W / 2): Cam3Key => {
  const d = distanceForHeight(H, fov);
  const c = dirFromYawElev(yaw, elev);
  // centre point of the frame in world space: shift from the subject by the screen offsets (sign: see CameraOperator)
  const f: V3 = mul(c, -1);
  let r = cross(f, [0, 1, 0]); if (len(r) < 1e-6) r = [1, 0, 0]; r = norm(r);
  const u = cross(r, f);
  const W = H * ASPECT;
  const tg = add(add(h, mul(r, (0.5 - screenX / FRAME_W) * W)), mul(u, -(0.5 - faceY / FRAME_H) * H));
  return {t, pos: add(tg, mul(c, d)), target: tg, fov};
};
