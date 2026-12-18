/* CAMERA MOVES — every move a director uses, as eased, frame-pure functions with anticipation and settle
   (T4 camera upgrade 2026-12-18; doc docs/research/2026-12-18_UPGRADE/04_CAMERA.md §Moves; shot-design §4 says WHY each).

   Plain words: a "move" is the camera travelling during a shot. Each one means something — pushing in = "this matters",
   pulling out = "look how alone / how big", craning up = "hope, rising", a whip = "meanwhile, elsewhere". A real camera
   also has WEIGHT: it eases out of rest, sometimes dips back a hair before it goes (anticipation), and settles a little past
   its mark before resting (settle). Linear moves look like a slideshow; these never are.

   The core: a FRAME = {h, H, faceY, screenX?, yaw, elev, fov|mm}. `frameMove(t, t0, t1, A, B)` blends two frames:
   H in LOG space (so a zoom feels the same speed all the way), yaw/elev in degrees, fov in tan space, the subject point
   linearly. Because the camera distance is always solved from H and the lens, changing ONLY the lens while keeping H gives
   a true DOLLY-ZOOM for free, changing H is a dolly push, changing yaw is an arc, changing elev is a crane.

   Every move also works with the `landOn()` timing helper: moves START 4–10 frames before the motivating line and LAND on
   the key word (shot-design §4). */
import {Cam3, Cam3Key, FRAME_H, FRAME_W, V3, add, basisOf, clamp01, dist, frameAt, fovFromMM, lerp, lerpV, mul, norm, sub} from './Lens';

/* ---------------- curves ---------------- */
const cubicInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const cubicOut = (x: number) => 1 - Math.pow(1 - x, 3);
const expoOut = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x));
const sineInOut = (x: number) => -(Math.cos(Math.PI * x) - 1) / 2;
/** cubic-bezier(0.25, 0.1, 0.25, 1) — the channel's 'film' curve */
const film = (u: number) => {
  if (u <= 0) return 0; if (u >= 1) return 1;
  const bx = (s: number) => 3 * (1 - s) * (1 - s) * s * 0.25 + 3 * (1 - s) * s * s * 0.25 + s * s * s;
  const by = (s: number) => 3 * (1 - s) * (1 - s) * s * 0.1 + 3 * (1 - s) * s * s + s * s * s;
  let s = u;
  for (let i = 0; i < 8; i++) { const d = (bx(s + 1e-4) - bx(s - 1e-4)) / 2e-4; if (Math.abs(d) < 1e-6) break; s = Math.max(0, Math.min(1, s - (bx(s) - u) / d)); }
  return by(s);
};
export type EaseName = 'inOut' | 'out' | 'expo' | 'sine' | 'film';
export const EASES: Record<EaseName, (x: number) => number> = {inOut: cubicInOut, out: cubicOut, expo: expoOut, sine: sineInOut, film};
export type CurveOpts = {ease?: EaseName; anticipation?: number; overshoot?: number};
/** The move curve 0→1 with optional ANTICIPATION (a dip back of `anticipation` × the move before it starts, inside the first
    25 %, zero slope at both ends) and SETTLE (`overshoot` × the move past the mark at ~85 %, back to exactly 1 at the end,
    zero slope). anticipation 0.03–0.06 and overshoot 0.02–0.04 read as a real heavy camera; more reads as a cartoon. */
export const moveCurve = (u: number, o: CurveOpts = {}) => {
  const x = clamp01(u);
  const ease = EASES[o.ease ?? 'film'];
  const ov = o.overshoot ?? 0;
  // with a settle, the base move arrives at 85 %; the overshoot hump rises and falls back over the last 30 %
  let v = ov > 0 ? ease(clamp01(x / 0.85)) : ease(x);
  if (ov > 0 && x > 0.7) { const k = (x - 0.7) / 0.3; v += ov * Math.sin(Math.PI * k) ** 2 * (1 - 0.35 * k); }
  if (ov > 0 && x >= 1) v = 1;
  const an = o.anticipation ?? 0;
  if (an > 0 && x < 0.25) v -= an * Math.sin(Math.PI * (x / 0.25)) ** 2;
  return v;
};

/* ---------------- frames ---------------- */
export type Frame = {
  /** subject point (usually the face) */
  h: V3;
  /** picture height in metres at the subject */
  H: number;
  /** screen y of the subject point (px). CU 640 · MCU 620 · MS 560 */
  faceY?: number;
  /** screen x of the subject point (px). 540 = centre; ~360 / 720 = thirds */
  screenX?: number;
  yaw: number;
  elev: number;
  /** lens in mm (preferred) or vertical fov in degrees */
  mm?: number; fov?: number;
};
const fovOf = (F: Frame) => F.fov ?? fovFromMM(F.mm ?? 50);
export const frameCam = (t: number, F: Frame): Cam3Key => frameAt(t, F.h, F.H, F.faceY ?? 640, F.yaw, F.elev, fovOf(F), F.screenX ?? FRAME_W / 2);

/** Blend two frames over [t0, t1] with the move curve. THE building block for push/pull/arc/crane/tilt/dolly-zoom. */
export const frameMove = (t: number, t0: number, t1: number, A: Frame, B: Frame, o: CurveOpts = {}): Cam3 => {
  const k = moveCurve((t - t0) / Math.max(1e-6, t1 - t0), o);
  const fa = fovOf(A), fb = fovOf(B);
  const tanF = lerp(Math.tan((fa * Math.PI) / 360), Math.tan((fb * Math.PI) / 360), k);
  const fov = (Math.atan(tanF) * 360) / Math.PI;
  const H = Math.exp(lerp(Math.log(A.H), Math.log(B.H), k));
  return frameAt(t, lerpV(A.h, B.h, k), H, lerp(A.faceY ?? 640, B.faceY ?? 640, k), lerp(A.yaw, B.yaw, k), lerp(A.elev, B.elev, k), fov, lerp(A.screenX ?? 540, B.screenX ?? 540, k));
};

/* ---------------- named moves (each = frameMove with the right defaults; see MOVE_MENU for meaning + timing) ---------------- */
type MoveArgs = {t0: number; t1: number; from: Frame} & CurveOpts;
/** PUSH-IN: a thought lands. H shrinks 15–30 % (default ×0.75) over 1.5–3 s, landing ON the key word. */
export const pushIn = (t: number, a: MoveArgs & {by?: number}) => frameMove(t, a.t0, a.t1, a.from, {...a.from, H: a.from.H * (a.by ?? 0.75)}, {ease: a.ease ?? 'film', anticipation: a.anticipation, overshoot: a.overshoot});
/** PUNCH-IN: the stressed word. H −10…−15 % in 6–10 frames, expo out. Never on a holy face (use pushIn). */
export const punchIn = (t: number, a: MoveArgs & {by?: number}) => frameMove(t, a.t0, a.t1, a.from, {...a.from, H: a.from.H * (a.by ?? 0.87)}, {ease: 'expo'});
/** PULL-OUT: isolation, or revealing scale / consequence. H grows 30–100 % over 2–4 s. */
export const pullOut = (t: number, a: MoveArgs & {by?: number}) => frameMove(t, a.t0, a.t1, a.from, {...a.from, H: a.from.H * (a.by ?? 1.6)}, {ease: a.ease ?? 'inOut', overshoot: a.overshoot});
/** ARC / ORBIT: a decision, a turn of thought; the background swings behind the face. 15–40° of yaw. */
export const arc = (t: number, a: MoveArgs & {deg?: number}) => frameMove(t, a.t0, a.t1, a.from, {...a.from, yaw: a.from.yaw + (a.deg ?? 25)}, {ease: a.ease ?? 'inOut', anticipation: a.anticipation, overshoot: a.overshoot});
/** CRANE UP (hope, rising, revealing what lies beyond) / DOWN (arriving, "here"). Camera rises by changing elevation;
    pass `liftH` to also rise past the subject (a reveal of the world behind). */
export const crane = (t: number, a: MoveArgs & {toElev: number; liftH?: number; widen?: number}) => {
  const B: Frame = {...a.from, elev: a.toElev, H: a.from.H * (a.widen ?? 1), h: add(a.from.h, [0, a.liftH ?? 0, 0])};
  return frameMove(t, a.t0, a.t1, a.from, B, {ease: a.ease ?? 'inOut', overshoot: a.overshoot});
};
/** TILT-UP REVEAL: dignity; the figure is revealed feet → face. `fromY` = the feet point; ends on the face frame. */
export const tiltReveal = (t: number, a: {t0: number; t1: number; feet: V3; face: Frame} & CurveOpts) =>
  frameMove(t, a.t0, a.t1, {...a.face, h: a.feet, faceY: 960}, a.face, {ease: a.ease ?? 'sine'});
/** DOLLY-ZOOM (Vertigo effect): the subject stays the same size while the world behind stretches (lens wider) or crowds in
    (lens longer). A stomach-drop realisation — max ONCE per video, never on a holy face. toMM < fromMM = background looms
    closer (the classic "dread"); toMM > fromMM… is the reverse (the world falls away). */
export const dollyZoom = (t: number, a: {t0: number; t1: number; frame: Frame; fromMM: number; toMM: number} & CurveOpts) =>
  frameMove(t, a.t0, a.t1, {...a.frame, mm: a.fromMM, fov: undefined}, {...a.frame, mm: a.toMM, fov: undefined}, {ease: a.ease ?? 'inOut'});
/** LENS ZOOM (camera body still, only the lens changes) — reads as "the eye of a watcher". Different from a push. */
export const lensZoom = (t: number, a: {t0: number; t1: number; cam: Cam3; toMM: number} & CurveOpts): Cam3 => {
  const k = moveCurve((t - a.t0) / Math.max(1e-6, a.t1 - a.t0), {ease: a.ease ?? 'inOut'});
  const ta = Math.tan((a.cam.fov * Math.PI) / 360), tb = Math.tan((fovFromMM(a.toMM) * Math.PI) / 360);
  return {...a.cam, fov: (Math.atan(lerp(ta, tb, k)) * 360) / Math.PI};
};
/** TRUCK (sideways) / PEDESTAL (straight up-down) / DOLLY (along the view): the camera body translates, aim travels with it.
    `by` in metres along the camera's right / world up / forward. A TRUCK needs a foreground object within 0.5–2 m so it
    passes the lens — that IS the parallax. */
export const translate = (t: number, a: {t0: number; t1: number; cam: Cam3; right?: number; up?: number; forward?: number} & CurveOpts): Cam3 => {
  const k = moveCurve((t - a.t0) / Math.max(1e-6, a.t1 - a.t0), {ease: a.ease ?? 'inOut', anticipation: a.anticipation, overshoot: a.overshoot});
  const B = basisOf(a.cam.pos, a.cam.target);
  const flatF = norm([B.f[0], 0, B.f[2]]);
  const off = add(add(mul(B.r, (a.right ?? 0) * k), [0, (a.up ?? 0) * k, 0]), mul(flatF, (a.forward ?? 0) * k));
  return {pos: add(a.cam.pos, off), target: add(a.cam.target, off), fov: a.cam.fov};
};
/** REVEAL FROM BEHIND: start hidden behind a foreground object (a pillar, a doorway edge, a shoulder) and truck out so the
    subject is uncovered on the key word. `side` = which way the camera slides. */
export const revealFromBehind = (t: number, a: {t0: number; t1: number; frame: Frame; side?: 1 | -1; slide?: number} & CurveOpts) => {
  const end = frameCam(a.t1, a.frame);
  const s = (a.side ?? 1) * (a.slide ?? 1.2);
  const B = basisOf(end.pos, end.target);
  const startCam: Cam3 = {pos: add(end.pos, mul(B.r, -s)), target: add(end.target, mul(B.r, -s)), fov: end.fov};
  return translate(t, {t0: a.t0, t1: a.t1, cam: startCam, right: s, ease: a.ease ?? 'film', overshoot: a.overshoot});
};

/* ---------------- whip pan ---------------- */
/** WHIP PAN between two cameras: the aim swings from A to B in `frames` (6–10). Returns the camera + the horizontal blur (px)
    to apply (SVG feGaussianBlur stdDeviation "blur 0"). Pair it with a whoosh 2 frames early (viral-polish). The far side
    is a CUT hidden inside the blur: at the mid frame the shot switches from A's world to B's world. */
export const whipPan = (t: number, a: {at: number; frames?: number; A: Cam3; B: Cam3; fps?: number; maxBlur?: number}) => {
  const fps = a.fps ?? 30, n = a.frames ?? 8;
  const t0 = a.at - n / 2 / fps, t1 = a.at + n / 2 / fps;
  const u = clamp01((t - t0) / (t1 - t0));
  const k = cubicInOut(u);
  const speed = Math.sin(Math.PI * u);
  const side = k < 0.5 ? 'A' : 'B';
  // swing: A's aim rotates away by up to 35°, B's aim arrives from the other side
  const swing = (cam: Cam3, deg: number): Cam3 => {
    const B = basisOf(cam.pos, cam.target);
    const L = dist(cam.pos, cam.target);
    const r = (deg * Math.PI) / 180;
    const f2 = norm(add(mul(B.f, Math.cos(r)), mul(B.r, Math.sin(r))));
    return {...cam, target: add(cam.pos, mul(f2, L))};
  };
  const cam = side === 'A' ? swing(a.A, 70 * k) : swing(a.B, -70 * (1 - k));
  return {cam, blur: (a.maxBlur ?? 34) * speed, side, active: u > 0 && u < 1};
};

/* ---------------- rack focus ---------------- */
/** RACK FOCUS keys for SceneWrapper `focus` (plane 0 fore · 1 characters · 2 background) that land on a word:
    the pull starts `lead` s before and takes 12–18 frames. */
export const rackTo = (word: number, plane: number, from = 1, frames = 15, fps = 30): [number, number][] => [[word - frames / fps, from], [word - frames / fps + 1e-3, plane]];

/* ---------------- timing ---------------- */
/** When to run a move so it LANDS on the key word: ends 2 frames after the key word's onset (the eye needs the word first),
    starts `dur` earlier, but never later than `minLead` frames before the line that motivates it. */
export const landOn = (keyWord: number, dur: number, lineStart?: number, fps = 30, minLead = 6): [number, number] => {
  const t1 = keyWord + 2 / fps;
  let t0 = t1 - dur;
  if (lineStart !== undefined) t0 = Math.min(t0, lineStart - minLead / fps);
  return [t0, t1];
};
/** CUT ON ACTION: cut about a third into a visible action (match on action) so the movement carries the eye across. */
export const cutOnAction = (actionStart: number, actionDur: number) => actionStart + actionDur * 0.33;
/** J-CUT: the next shot's SOUND starts this much before its picture (0.2–0.5 s) — pulls the viewer into the next shot.
    L-CUT: the current sound runs on under the next picture (a reaction while the line finishes). */
export const jCut = (cut: number, lead = 0.3) => ({audioIn: cut - lead, pictureIn: cut});
export const lCut = (cut: number, tail = 0.4) => ({pictureIn: cut, audioOut: cut + tail});

/** The move menu (meaning · timing · never) — the shot plan picks from here. */
export const MOVE_MENU = {
  pushIn: {means: 'a thought lands; attention tightens', time: '1.5–3 s, lands on the key word', never: 'two pushes in a row'},
  punchIn: {means: 'the stressed word', time: '6–10 frames, expo', never: 'holy faces; more than 1 per 6 s'},
  pullOut: {means: 'isolation, consequence, scale', time: '2–4 s', never: 'as the last move before the payoff (reads ending-shaped)'},
  arc: {means: 'a decision, a turn of thought', time: '2–4 s, 15–40°', never: 'across the 180° line during a conversation'},
  crane: {means: 'up = hope / rising / reveal beyond; down = arriving, "here"', time: '2–4 s', never: 'up over a death beat'},
  tiltReveal: {means: 'dignity; a figure revealed feet → face', time: '1.5–2.5 s', never: 'a stranger (save it for the hero)'},
  dollyZoom: {means: 'stomach-drop realisation', time: '1.5–3 s', never: 'more than once per video; on a holy face'},
  lensZoom: {means: 'a watcher\'s eye, documentary', time: '1–2 s', never: 'as a substitute for a push on emotion'},
  truck: {means: 'journey, searching, time passing', time: '2–5 s with a foreground pass', never: 'without something near the lens'},
  pedestal: {means: 'rising with someone who stands / kneels', time: 'with the action', never: 'alone (it reads as a glitch)'},
  reveal: {means: 'the hidden thing uncovered ON the word', time: '1–2 s', never: 'revealing before the narration names it'},
  whip: {means: 'meanwhile / elsewhere / cause → effect', time: '6–10 frames + whoosh', never: '≥ 3 whips in a row; into a holy close-up'},
  rack: {means: 'attention passes from near to far', time: '12–18 frames', never: 'on a shot with no foreground'},
  follow: {means: 'we go WITH them (operator)', time: 'the whole walk', never: 'chasing every head bob (use the dead zone)'},
  oner: {means: 'one continuous breath of story (Spielberg)', time: '6–15 s with 3+ stagings', never: 'without something changing every 1.5–2.5 s'},
} as const;

/** Screen-space helpers for 2D (SVG) shots — the same curve on {x, y, z} of components/Cam keys. */
export const move2D = (t: number, t0: number, t1: number, a: {x: number; y: number; z: number}, b: {x: number; y: number; z: number}, o: CurveOpts = {}) => {
  const k = moveCurve((t - t0) / Math.max(1e-6, t1 - t0), o);
  return {x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), k))};
};
export const FRAME_CENTER = {x: FRAME_W / 2, y: FRAME_H / 2};
/** distance between two cameras (m) — handy to assert a cut is a real change */
export const camTravel = (a: Cam3, b: Cam3) => dist(a.pos, b.pos) + dist(sub(a.target, a.pos), sub(b.target, b.pos));
