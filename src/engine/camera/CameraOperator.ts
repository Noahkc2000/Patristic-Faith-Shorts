/* VIRTUAL CAMERA OPERATOR — a Cinemachine-style follow/aim camera for the 3D sets, but DETERMINISTIC and frame-pure
   (T4 camera upgrade 2026-12-18; doc docs/research/2026-12-18_UPGRADE/04_CAMERA.md §Operator).

   Plain words for the owner: until now every camera move was hand-placed keys. A real camera operator does three things
   keys don't: (1) lets a person move a little without chasing them (a DEAD ZONE), (2) follows smoothly and a little late,
   the way a heavy camera on a person's shoulder does (DAMPING), and (3) leaves space in front of someone who walks or looks
   (LEAD ROOM), even glancing ahead of where they are going (LOOK-AHEAD). This file does all of that, so a walk, a chase or
   a procession is filmed like a real operator would film it — and the face never drifts into the caption band.

   Model (Unity Cinemachine Position/Rotation Composer — dead zone, soft zone, damping, lookahead + smoothing; docs cited in
   the doc): the subject point is tracked in the camera's own axes (right / up / forward). Inside the dead zone nothing
   happens; past it the camera closes the gap with a CRITICALLY DAMPED spring (no wobble, Ryan Juckett's exact update so it
   is stable at any step); past the soft zone the gap is hard-clamped so the subject can never leave the frame.
   Determinism: the state is simulated from the shot's start time `t0` to t with a FIXED step (1/120 s) every frame → the
   same frame always renders the same, in any render order, on any machine. A 10 s shot costs ~1,200 tiny steps — fine.

   USE:
     const cam = operate(t, {
       t0: 3.0, subject: (t) => [walkerX(t), 1.6, -1],        // the face point over time (world metres)
       H: 2.6, yaw: 20, elev: 4, mm: 35,                       // shot size (picture height in m), angle, lens
       gaze: (t) => [1, 0, 0],                                 // which way they look/walk → lead room (else velocity)
       mode: 'follow',                                         // 'follow' = truck with them; 'aim' = stand still and pan
       handheld: 0.6,                                          // optional operator sway (Shake.ts 'handheld')
     });
     <Stylized3DEnvironment camera={cam} … />   — and <CameraFrame roll={cam.roll}> if handheld/roll is on. */
import {
  ASPECT, Basis, Cam3, FRAME_H, FRAME_W, V3, add, basisOf, clamp, cross, dirFromYawElev, distanceForHeight, dot, fovFromMM,
  frameHeightAt, len, mul, norm, sub,
} from './Lens';
import {ShakeLayer, applyShake3, shake3} from './Shake';

/* ---------------- springs (exact critically damped step + a sub-stepped under-damped one) ---------------- */
/** ω (rad/s) so a critically damped spring covers ~90 % of a step in `seconds` (1 − (1+ωt)e^{−ωt} = 0.9 at ωt ≈ 3.89). */
export const omegaFor = (seconds: number) => 3.89 / Math.max(1e-3, seconds);
/** One exact critically damped step toward a constant goal (Juckett, "Damped Springs"). Returns [x, v]. */
export const critStep = (x: number, v: number, goal: number, omega: number, dt: number): [number, number] => {
  const e = x - goal, k = Math.exp(-omega * dt), tmp = (v + omega * e) * dt;
  return [goal + (e + tmp) * k, (v - omega * tmp) * k];
};
/** General damped spring step (zeta < 1 = a human operator's tiny overshoot). Semi-implicit Euler in 4 sub-steps. */
export const springStep = (x: number, v: number, goal: number, omega: number, zeta: number, dt: number): [number, number] => {
  if (Math.abs(zeta - 1) < 1e-3) return critStep(x, v, goal, omega, dt);
  const h = dt / 4;
  for (let i = 0; i < 4; i++) { v += (-2 * zeta * omega * v - omega * omega * (x - goal)) * h; x += v * h; }
  return [x, v];
};
/** Deterministic spring-smoothing of ANY scalar signal f(t), simulated from t0 (frame-pure). Use it to take the pops out of a
    hand-keyed value (qa_motion M1) — e.g. smooth(t, 0, (t) => camAt(t, KEYS).fov, 0.25). */
export const smooth = (t: number, t0: number, f: (t: number) => number, seconds: number, zeta = 1, dt = 1 / 120) => {
  let x = f(t0), v = 0;
  const w = omegaFor(seconds);
  const n = Math.max(0, Math.floor((t - t0) / dt));
  for (let i = 1; i <= n; i++) [x, v] = springStep(x, v, f(t0 + i * dt), w, zeta, dt);
  const rest = t - t0 - n * dt;
  if (rest > 1e-6) [x, v] = springStep(x, v, f(t), w, zeta, rest);
  return x;
};
/** Smooth a whole camera path (pos, target, fov) with one damping time — removes one-frame jumps from clamped keys. */
export const smoothCam = (t: number, t0: number, raw: (t: number) => Cam3, seconds = 0.2): Cam3 => {
  const c = (i: number, k: 'pos' | 'target') => smooth(t, t0, (tt) => raw(tt)[k][i], seconds);
  return {pos: [c(0, 'pos'), c(1, 'pos'), c(2, 'pos')], target: [c(0, 'target'), c(1, 'target'), c(2, 'target')], fov: smooth(t, t0, (tt) => raw(tt).fov, seconds)};
};

/* ---------------- the operator ---------------- */
export type OperatorSpec = {
  /** shot start (s): the state starts settled on the subject here */
  t0: number;
  /** the point to frame over time — usually the FACE (eyes) point; for a full figure the chest */
  subject: (t: number) => V3;
  /** which way the subject looks or travels (world vector) → lead room. Default: its velocity (if moving > 0.15 m/s). */
  gaze?: (t: number) => V3 | null;
  /** picture height in metres at the subject (ShotPresets SIZE.H; CU 0.7, MS 1.6, FS 2.7, WS 7) */
  H: number;
  /** camera angle around the subject (deg; frameOn convention) — yaw ≥ 15 off the face unless it is direct address */
  yaw: number;
  elev: number;
  /** lens: either mm (preferred) or fov (deg) */
  mm?: number; fov?: number;
  /** where the subject should sit (fractions of the frame). Default x 0.5, y 0.34 (eyes at the upper-third line; keeps the
      face out of the caption band 62–72 %) */
  screen?: {x?: number; y?: number};
  /** lead room: how far the subject shifts AGAINST its gaze/travel (fraction of width). 0.13 → subject at x 0.37. */
  lead?: number;
  /** dead zone (fraction of frame width/height). Inside it the camera does not move at all. */
  deadZone?: {w: number; h: number};
  /** soft zone (fraction). Past it the subject is hard-clamped — it can never leave the frame. */
  softZone?: {w: number; h: number};
  /** damping time in seconds per axis (screen-right, screen-up, depth). Bigger = heavier, later camera. */
  damping?: {x?: number; y?: number; z?: number};
  /** look-ahead (s): frame where the subject will be this far in the future (0 = off; 0.2–0.5 for walks).
      'auto' (default) = exactly the lag of the damping spring (2/ω), so a steady walker sits ON the composition point. */
  lookahead?: number | 'auto';
  /** how the future is predicted: 'future' (default) = read the subject's real future position — we render OFFLINE, so the
      operator can "know" where the actor goes (a rehearsed camera); 'velocity' = Cinemachine-style velocity estimate
      (reacts late, like a live operator; good for chaos / documentary feel). */
  predict?: 'future' | 'velocity';
  /** smoothing of the look-ahead velocity (s) — trades jitter for lag */
  lookaheadSmoothing?: number;
  /** ignore vertical motion for look-ahead (a walker's head bob must not bob the camera) — default true */
  lookaheadIgnoreY?: boolean;
  /** 'follow' = the camera body moves with the subject (truck/dolly) · 'aim' = the camera body stays where it starts and
      only pans/tilts (a tripod, a watcher) */
  mode?: 'follow' | 'aim';
  /** 1 = critically damped (no overshoot, default). 0.75–0.9 = a human operator who overshoots a little then corrects. */
  zeta?: number;
  /** operator sway amount (Shake 'handheld'); 0 = off */
  handheld?: number;
  /** extra shake layers (impacts, footsteps…) */
  shake?: ShakeLayer[];
  /** reverence guard for holy subjects (limits shake) */
  reverent?: boolean;
  seed?: string;
};
export type OperatorDebug = {anchor: V3; tracked: V3; screenX: number; screenY: number; deadZonePx: {x: number; y: number; w: number; h: number}; softZonePx: {x: number; y: number; w: number; h: number}};

const DT = 1 / 120;
const velOf = (f: (t: number) => V3, t: number): V3 => mul(sub(f(t + 1 / 60), f(t - 1 / 60)), 30);
const toBasis = (B: Basis, p: V3): V3 => [dot(p, B.r), dot(p, B.u), dot(p, B.f)];
const fromBasis = (B: Basis, c: V3): V3 => add(add(mul(B.r, c[0]), mul(B.u, c[1])), mul(B.f, c[2]));

/** Run the operator to time t. Returns the camera (+ roll for <CameraFrame>) and debug numbers for QA overlays. */
export const operateDebug = (t: number, S: OperatorSpec): {cam: Cam3 & {roll: number}; debug: OperatorDebug} => {
  const fov = S.fov ?? fovFromMM(S.mm ?? 35);
  const c = dirFromYawElev(S.yaw, S.elev);              // subject → camera
  const B: Basis = (() => { const f = mul(c, -1); let r = cross(f, [0, 1, 0]); if (len(r) < 1e-6) r = [1, 0, 0]; r = norm(r); return {f, r, u: cross(r, f)}; })();
  const H = S.H, W = H * ASPECT;
  const dz = S.deadZone ?? {w: 0.1, h: 0.06}, sz = S.softZone ?? {w: 0.6, h: 0.45};
  const dmp = {x: S.damping?.x ?? 0.55, y: S.damping?.y ?? 0.45, z: S.damping?.z ?? S.damping?.x ?? 0.55};
  const zeta = S.zeta ?? 1;
  const la = S.lookahead === undefined || S.lookahead === 'auto' ? 2 / omegaFor(S.damping?.x ?? 0.55) : S.lookahead, laS = S.lookaheadSmoothing ?? 0.35, laIgnoreY = S.lookaheadIgnoreY ?? true;
  const lead = S.lead ?? 0.13;
  const sx0 = S.screen?.x ?? 0.5, sy = S.screen?.y ?? 0.34;
  const t0 = Math.min(S.t0, t);

  const anchorAt = (tt: number, v: V3): V3 => {
    const p = S.subject(tt);
    if ((S.predict ?? 'future') === 'future' && la > 0) {
      const q = S.subject(tt + la);
      return laIgnoreY ? [q[0], p[1], q[2]] : q;
    }
    const vv: V3 = laIgnoreY ? [v[0], 0, v[2]] : v;
    return add(p, mul(vv, la));
  };
  const leadGoal = (tt: number): number => {
    let g = S.gaze ? S.gaze(tt) : null;
    if (!g) { const v = velOf(S.subject, tt); g = len([v[0], 0, v[2]]) > 0.15 ? v : null; }
    if (!g) return 0;
    const sgn = dot(g, B.r);
    if (Math.abs(sgn) < 0.2 * len(g)) return 0;         // looking into/away from the lens: centre it
    return -Math.sign(sgn) * lead;                       // looks right → sits left
  };

  // ---- state (in the camera basis): tracked point P, its velocity; smoothed look-ahead velocity; lead offset
  let vS = velOf(S.subject, t0);
  let P = toBasis(B, S.subject(t0)), PV: V3 = [0, 0, 0];
  let L = leadGoal(t0), LV = 0;
  const wx = omegaFor(dmp.x), wy = omegaFor(dmp.y), wz = omegaFor(dmp.z), wl = omegaFor(0.9), wv = omegaFor(laS);
  const steps = Math.max(0, Math.floor((t - t0) / DT));
  const stepTo = (tt: number, h: number) => {
    const vr = velOf(S.subject, tt);
    vS = [critStep(vS[0], 0, vr[0], wv, h)[0], critStep(vS[1], 0, vr[1], wv, h)[0], critStep(vS[2], 0, vr[2], wv, h)[0]];
    const A = toBasis(B, anchorAt(tt, vS));
    const axis = (i: 0 | 1 | 2, half: number, soft: number, w: number) => {
      const d = A[i] - P[i];
      const ex = Math.sign(d) * Math.max(0, Math.abs(d) - half);
      const goal = P[i] + ex;
      [P[i], PV[i]] = springStep(P[i], PV[i], goal, w, zeta, h);
      const gap = A[i] - P[i];
      if (Math.abs(gap) > soft) P[i] = A[i] - Math.sign(gap) * soft;   // hard limit: never leaves the frame
    };
    axis(0, (dz.w / 2) * W, (sz.w / 2) * W, wx);
    axis(1, (dz.h / 2) * H, (sz.h / 2) * H, wy);
    if (S.mode !== 'aim') axis(2, 0, 1e9, wz);
    [L, LV] = springStep(L, LV, leadGoal(tt), wl, 1, h);
  };
  for (let i = 1; i <= steps; i++) stepTo(t0 + i * DT, DT);
  const rest = t - t0 - steps * DT;
  if (rest > 1e-6) stepTo(t, rest);

  const tracked = fromBasis(B, P);
  const sx = clamp(sx0 + L, 0.2, 0.8);
  // aim point so the tracked point lands at (sx, sy)
  const d = distanceForHeight(H, fov);
  let cam: Cam3;
  if (S.mode === 'aim') {
    // the body stays where the shot started; only the aim follows
    const startTracked = S.subject(t0);
    const pos = add(startTracked, mul(c, d));
    const dd = Math.max(0.2, len(sub(tracked, pos)));
    const Hw = frameHeightAt(dd, fov), Ww = Hw * ASPECT;
    const B2 = basisOf(pos, tracked);
    const target = add(add(tracked, mul(B2.r, (0.5 - sx) * Ww)), mul(B2.u, -(0.5 - sy) * Hw));
    cam = {pos, target, fov};
  } else {
    const target = add(add(tracked, mul(B.r, (0.5 - sx) * W)), mul(B.u, -(0.5 - sy) * H));
    cam = {pos: add(target, mul(c, d)), target, fov};
  }
  const layers: ShakeLayer[] = [...(S.handheld ? [{profile: 'handheld' as const, amp: S.handheld, seed: S.seed}] : []), ...(S.shake ?? [])];
  const shaken = layers.length ? applyShake3(cam, shake3(t, layers, {reverent: S.reverent})) : {...cam, roll: 0};
  const anchor = anchorAt(t, vS);
  return {
    cam: shaken,
    debug: {
      anchor, tracked, screenX: sx * FRAME_W, screenY: sy * FRAME_H,
      deadZonePx: {x: (sx - dz.w / 2) * FRAME_W, y: (sy - dz.h / 2) * FRAME_H, w: dz.w * FRAME_W, h: dz.h * FRAME_H},
      softZonePx: {x: (sx - sz.w / 2) * FRAME_W, y: (sy - sz.h / 2) * FRAME_H, w: sz.w * FRAME_W, h: sz.h * FRAME_H},
    },
  };
};
/** The camera only (most scenes). */
export const operate = (t: number, S: OperatorSpec) => operateDebug(t, S).cam;

/** Composition guard: true when a screen-y fraction is inside the caption band (62–72 % + margin). Faces never go there. */
export const inCaptionBand = (yFrac: number) => yFrac >= 0.6 && yFrac <= 0.74;
/** Recommended screen-y of the EYES per shot size so faces stay out of the caption band (shot-design §5). */
export const EYE_LINE: Record<string, number> = {ECU: 0.36, CU: 0.34, MCU: 0.32, MS: 0.29, FS: 0.24, WS: 0.36, EWS: 0.45};
