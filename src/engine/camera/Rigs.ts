/* CAMERA RIGS FOR 3D SETS — jib/crane arcs, foreground wipes, rack focus and the SCALE kit (Mastery 6/7 cinematography,
   2026-12-18; doc docs/research/MASTERY_2026-12/06_CINEMATOGRAPHY.md; rules shot-design/references/LENS_AND_MOVE_MEANING.md).

   Plain words for the owner: real film crews have machines that move the camera in particular ways, and each way FEELS
   different. A jib is an arm on a pivot: the camera rises in a curve over the foreground and the world opens up behind it.
   A "foreground wipe" is a person or pillar crossing very close to the lens so it fills the frame for a moment — the cut is
   hidden inside it. A rack focus moves the sharp plane from near to far so the viewer's attention moves without a cut. And
   SCALE is a camera choice: a giant only looks giant if the camera stands where a normal person's eyes would be and looks
   UP at him, with a normal man beside him to compare (Godzilla 2014 kept the camera at the humans' ground level; Pacific
   Rim slowed the giants' motion). All functions are pure (time in, numbers out) and deterministic.

   Coordinates: three.js world (x right, y up, z toward the camera side); `to3` (World3D) turns living-world X/Z into it.
   Cam3 = {pos, target, fov(vertical deg)} — the same object Stylized3DEnvironment / World3DStage take. */
import {Cam3, V3, FRAME_H, FRAME_W, add, clamp, clamp01, dist, dofBlurPx, fovFromMM, lerp, lerpV, mul, norm, projectPoint, sub, basisOf, DofOpts} from './Lens';
const D2R_SAFE = Math.PI / 180;
import {moveCurve, CurveOpts} from './Moves';
import type {Walker, WalkPath} from '../world/LifePlan';
import type {ExtraSpec} from '../world/Extras';

/* ======================================================= 0. shot sizes for OUR rig ======================================================= */
/** Picture height H (m at the subject) per shot size for the STORYBOOK rig. ShotPresets.SIZE assumes real proportions (a head
    ≈ 0.23 m); our cartoon head with headcloth and beard is ≈ 0.7–0.8 m tall at 1.75 m body height, so the same H frames far
    tighter (measured in CinematographyTest 2026-12-18: SIZE.MCU H 1.1 filled the frame with one face). Use these H values with
    frameCam / frameOn for Person / ActingPerson / Extra2D figures; full figures (FS and wider) are unchanged. */
export const RIG_H = {ECU: 0.75, CU: 1.4, MCU: 2.0, MS: 2.6, FS: 2.9, WS: 7, EWS: 24, INSERT: 0.4} as const;

/* ======================================================= 1. jib / crane ======================================================= */
/** A jib arm: the camera sits at the end of an arm of length `arm` (m) on a pivot. `swing` turns the arm around the pivot
    (deg, 0 = arm pointing toward +z, i.e. the camera toward the viewer's side), `boom` raises it (deg above level). The
    camera keeps looking at `target` (a point or a function of the move's progress u, so the look can travel too). */
export type JibPose = {swing: number; boom: number};
export const jibPos = (pivot: V3, arm: number, p: JibPose): V3 => {
  const s = p.swing * D2R_SAFE, b = p.boom * D2R_SAFE;
  return [pivot[0] + Math.sin(s) * Math.cos(b) * arm, pivot[1] + Math.sin(b) * arm, pivot[2] + Math.cos(s) * Math.cos(b) * arm];
};
export const jibArc = (t: number, a: {t0: number; t1: number; pivot: V3; arm: number; from: JibPose; to: JibPose; target: V3 | ((u: number) => V3); mm?: number; fov?: number} & CurveOpts): Cam3 => {
  const u = moveCurve(clamp01((t - a.t0) / Math.max(1e-6, a.t1 - a.t0)), {ease: a.ease ?? 'film', anticipation: a.anticipation, overshoot: a.overshoot});
  const pose = {swing: lerp(a.from.swing, a.to.swing, u), boom: lerp(a.from.boom, a.to.boom, u)};
  const target = typeof a.target === 'function' ? a.target(u) : a.target;
  return {pos: jibPos(a.pivot, a.arm, pose), target, fov: a.fov ?? fovFromMM(a.mm ?? 24)};
};

/** CRANE REVEAL: start low BEHIND a foreground piece (its top `blockTop` m high, at `block`), rise over it and tilt from the
    piece's edge to the place beyond (`reveal`). The reveal lands when the lens clears the piece's top — time it to the word.
    Returns the camera AND the time (s) the lens clears the top, so the sound/caption can land there. */
export const craneReveal = (t: number, a: {t0: number; t1: number; block: V3; blockTop: number; reveal: V3; back?: number; lowY?: number; highY?: number; mm?: number} & CurveOpts) => {
  const dir = norm([a.reveal[0] - a.block[0], 0, a.reveal[2] - a.block[2]]);
  const back = a.back ?? 2.2;
  const base: V3 = [a.block[0] - dir[0] * back, 0, a.block[2] - dir[2] * back];
  const lowY = a.lowY ?? Math.max(0.6, a.blockTop - 0.5), highY = a.highY ?? a.blockTop + 2.4;
  const ease = (x: number) => moveCurve(x, {ease: a.ease ?? 'film', anticipation: a.anticipation, overshoot: a.overshoot});
  const u = ease(clamp01((t - a.t0) / Math.max(1e-6, a.t1 - a.t0)));
  const pos: V3 = [base[0] - dir[0] * 0.6 * u, lerp(lowY, highY, u), base[2] - dir[2] * 0.6 * u];
  // look: from the piece's top edge to the reveal point (a tilt-up then over)
  const lookA: V3 = [a.block[0], a.blockTop * 0.92, a.block[2]];
  const target = lerpV(lookA, a.reveal, clamp01(u * 1.15));
  // when does the lens clear the block top? (solve lerp(lowY, highY, ease(x)) = blockTop + 0.15 by bisection)
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (lerp(lowY, highY, ease(m)) < a.blockTop + 0.15) lo = m; else hi = m; }
  return {cam: {pos, target, fov: fovFromMM(a.mm ?? 24)} as Cam3, clearsAt: a.t0 + hi * (a.t1 - a.t0)};
};

/* ======================================================= 2. foreground wipe ======================================================= */
/** A camera's view direction flattened onto the ground (living-world X/Z: X = x, Z = −z) and its right vector. */
const groundBasis = (cam: Cam3) => {
  const B = basisOf(cam.pos, cam.target);
  const f = norm([B.f[0], 0, B.f[2]]), r = norm([B.r[0], 0, B.r[2]]);
  return {f, r};
};
/** Plan a person crossing the lens so their body fills the frame at `tCross` (the hidden cut goes there).
    `d` = distance in front of the lens (0.9–1.6 m fills a 24–35 mm frame); `dir` 1 = walks screen left→right. Returns a
    LifePlan Walker you add to the walker list (walkers3D draws it) plus the frame coverage at the crossing. */
export const wipeWalker = (cam: Cam3, a: {tCross: number; d?: number; speed?: number; dir?: 1 | -1; spec: ExtraSpec; id?: string; seed?: number; halfLen?: number}) => {
  const {f, r} = groundBasis(cam);
  const d = a.d ?? 1.2, speed = a.speed ?? 1.25, halfLen = a.halfLen ?? 4, dir = a.dir ?? 1;
  const P: V3 = [cam.pos[0] + f[0] * d, 0, cam.pos[2] + f[2] * d];
  const A: V3 = sub(P, mul(r, halfLen)), B: V3 = add(P, mul(r, halfLen));
  const path: WalkPath = {a: [A[0], -A[2]], b: [B[0], -B[2]], laneGap: 0};
  const w: Walker = {id: a.id ?? 'wipe', spec: a.spec, path, dir, t0: a.tCross - halfLen / speed, speed, lateral: 0, groupId: -1, groupSize: 1, lod: 'rig', seed: a.seed ?? 7};
  return {walker: w, coverage: wipeCoverage(cam, P, a.spec.heightM, 0.5), crossAt: a.tCross};
};
/** Share of the frame WIDTH a body of `widthM` (shoulders ≈ 0.5 m, a robe ≈ 0.6 m) covers when it stands at `feet`.
    ≥ 0.6 hides a cut well; < 0.35 reads as a passer-by, not a wipe. */
export const wipeCoverage = (cam: Cam3, feet: V3, heightM = 1.75, widthM = 0.5) => {
  const p = projectPoint(cam, [feet[0], feet[1] + heightM * 0.72, feet[2]]);
  if (p.depth <= 0.05) return 0;
  const th = Math.tan((cam.fov * D2R_SAFE) / 2);
  const ppm = FRAME_H / (2 * p.depth * th);
  return clamp01((widthM * ppm) / FRAME_W);
};
/** A foreground OBJECT wipe (column, tree, cart) by moving the camera past it: the time the object's centre crosses screen
    x = 0.5 between two cameras (sampled; null if it never crosses). Put the cut there. */
export const wipeTime = (camAt: (t: number) => Cam3, obj: V3, t0: number, t1: number, fps = 30) => {
  let prev: number | null = null;
  for (let f = Math.floor(t0 * fps); f <= Math.ceil(t1 * fps); f++) {
    const x = projectPoint(camAt(f / fps), obj).xf - 0.5;
    if (prev !== null && Math.sign(x) !== Math.sign(prev)) return (f - 1 + prev / (prev - x)) / fps;
    prev = x;
  }
  return null;
};

/* ======================================================= 3. rack focus ======================================================= */
/** Focus distance (m) over time from keys [time, distance]: each change is a smooth pull over `pull` seconds that ENDS at the
    key time (land the new focus on the word, like Moves.rackTo). Focus pullers ease in and out; never a snap. */
export const rackFocus = (t: number, keys: [number, number][], pull = 0.5) => {
  if (!keys.length) return 10;
  let d = keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [tk, dk] = keys[i];
    const u = clamp01((t - (tk - pull)) / pull);
    if (u <= 0) break;
    // pull in DIOPTRES (1/d), as a real focus ring does: the near end moves slowly, far changes happen fast
    const a = 1 / Math.max(0.2, d), b = 1 / Math.max(0.2, dk);
    d = 1 / lerp(a, b, moveCurve(u, {ease: 'sine'}));
  }
  return d;
};
/** CSS blur (px) for a layer at view depth `depth` with this lens (thin-lens, Lens.dofBlurPx). Toon look: strength 0.6, cap 8. */
export const layerBlur = (depth: number, o: DofOpts) => dofBlurPx(depth, o);
/** The `focus` prop for World3DStage from a lens + the depth of each layer: the back canvas (`backDepth`, the set's typical
    depth), the foreground canvas (`foreDepth`), and per-character blur by the character's own depth. */
export const stageFocus = (o: DofOpts & {backDepth?: number; foreDepth?: number; midDepths?: number[]}) => ({
  back: o.backDepth !== undefined ? dofBlurPx(o.backDepth, o) : 0,
  fore: o.foreDepth !== undefined ? dofBlurPx(o.foreDepth, o) : 0,
  mids: (o.midDepths ?? []).map((d) => dofBlurPx(d, o)),
  chars: (depth: number) => dofBlurPx(depth, o),
});

/* ======================================================= 4. the scale kit ======================================================= */
/** Size a figure of `heightM` for World3DStage/Stylized3DEnvironment: the environment sizes every Char3 as a 1.75 m person,
    so multiply the rig's scale by this inside `render` (and NOT anywhere else — the "applied twice" bug). */
export const giantRenderScale = (heightM: number) => heightM / 1.75;
/** Big bodies move slower: by dynamic similarity (Froude number, Alexander & Jayes 1983) a body L times taller takes √L times
    longer per stride/gesture at the same "effort". Multiply a giant's cycle and gesture durations by this. */
export const giantTime = (heightM: number, refM = 1.75) => Math.sqrt(heightM / refM);

/** Where the giant reads from the HERO's eyes: put the camera at `eyeY` (the small person's eye height, 1.3–1.7 m) on the line
    from `from` (where the hero stands) to the giant, and aim so the giant's crown lands at `crownY` (fraction of the frame
    height; < 0 = head cut by the frame top — the strongest scale cue) and his feet at `feetY`. Solves the distance and tilt. */
export const scaleFrame = (a: {giantFeet: V3; giantH: number; from: V3; eyeY?: number; mm?: number; crownY?: number; feetY?: number; sideX?: number}) => {
  const fov = fovFromMM(a.mm ?? 24), th = Math.tan((fov * D2R_SAFE) / 2);
  const eyeY = a.eyeY ?? 1.5, crownY = a.crownY ?? -0.02, feetY = a.feetY ?? 0.86;
  const dir = norm([a.giantFeet[0] - a.from[0], 0, a.giantFeet[2] - a.from[2]]);
  // for a camera distance D: pitch puts the crown at crownY; then where do the feet land?
  const feetAt = (D: number) => {
    const angCrown = Math.atan2(a.giantH - eyeY, D), angFeet = Math.atan2(-eyeY, D);
    const offCrown = Math.atan((0.5 - crownY) * 2 * th);
    const pitch = angCrown - offCrown;
    return {pitch, y: 0.5 - Math.tan(angFeet - pitch) / (2 * th)};
  };
  let lo = 0.6, hi = 60;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (feetAt(m).y > feetY) lo = m; else hi = m; }
  const D = (lo + hi) / 2, {pitch} = feetAt(D);
  const pos: V3 = [a.giantFeet[0] - dir[0] * D + (a.sideX ?? 0), eyeY, a.giantFeet[2] - dir[2] * D];
  const target: V3 = [pos[0] + dir[0] * Math.cos(pitch) * 10, eyeY + Math.sin(pitch) * 10, pos[2] + dir[2] * Math.cos(pitch) * 10];
  return {cam: {pos, target, fov} as Cam3, distance: D, pitchDeg: pitch / D2R_SAFE};
};

export type Figure = {id: string; feet: V3; heightM: number};
/** On-screen height (px) of each figure, how much is cut by the frame top, and the depth. */
export const apparentHeights = (cam: Cam3, figs: Figure[]) => figs.map((f) => {
  const a = projectPoint(cam, f.feet), b = projectPoint(cam, [f.feet[0], f.feet[1] + f.heightM, f.feet[2]]);
  return {id: f.id, px: a.y - b.y, crownY: b.yf, feetY: a.yf, depth: a.depth, cutTop: b.yf < 0, cutBottom: a.yf > 1};
});
/** Does the giant READ as giant? Rule (Mastery 6/7): the camera is BELOW his eyes (elev ≤ −5° from his eyes) AND either his
    image is ≥ 1.35× a normal reference figure's at about the same depth, or his head is cut by the frame top while the
    reference stands whole. A giant filmed at his own eye height reads as a normal man (the Goliath v2 audit). */
export const scaleReads = (cam: Cam3, giant: Figure, ref: Figure) => {
  const [G, Rr] = apparentHeights(cam, [giant, ref]);
  const eye: V3 = [giant.feet[0], giant.feet[1] + giant.heightM * 0.93, giant.feet[2]];
  const v = sub(cam.pos, eye);
  const elev = Math.asin(clamp(v[1] / Math.max(1e-6, Math.hypot(v[0], v[1], v[2])), -1, 1)) / D2R_SAFE;
  const sameDepth = Math.abs(G.depth - Rr.depth) / Math.max(G.depth, Rr.depth) < 0.25;
  const ratio = G.px / Math.max(1e-6, Rr.px);
  const byRatio = sameDepth && ratio >= 1.35, byCrop = G.cutTop && !Rr.cutTop && !Rr.cutBottom;
  const ok = elev <= -5 && (byRatio || byCrop);
  const notes: string[] = [];
  if (elev > -5) notes.push(`camera at/above his eye line (elev ${elev.toFixed(0)}°): lower it to a normal man's eye height`);
  if (!sameDepth && !byCrop) notes.push('the reference man is at a different depth — perspective makes the comparison lie; put him beside the giant');
  if (sameDepth && ratio < 1.35 && !byCrop) notes.push(`only ${ratio.toFixed(2)}× the reference — the giant must be ≥ 1.35× (or cut by the frame top)`);
  return {ok, ratio, elev, cutTop: G.cutTop, sameDepth, notes, giant: G, ref: Rr};
};
/** A distance (m) in the haze for a far giant: past the fog's `near`, bigger things get hazier — haze is a scale cue
    (aerial perspective). Returns the 0..1 haze amount a figure at `depth` gets with a painted preset's fog. */
export const hazeAmount = (depth: number, near: number, far: number, max = 0.75) => clamp01((depth - near) / Math.max(1e-6, far - near)) * max;

/* ======================================================= 5. small helpers ======================================================= */
/** Distance the camera moved between two times (m) — use it to keep a "motivated" move honest (a reveal needs real travel). */
export const camTravelM = (camAt: (t: number) => Cam3, t0: number, t1: number) => dist(camAt(t0).pos, camAt(t1).pos);
