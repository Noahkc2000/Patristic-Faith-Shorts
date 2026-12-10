/* REF MOTION — plays "act it out" video reference (tools/ref_motion.py) back on our rigs. (motion-lab skill, 2026-12-10)

   The owner (or anyone) films the beat on a phone; ref_motion.py tracks the body and writes src/data/ref_<name>.json.
   Here that real performance drives the rig, so the TIMING, ARCS and OVERLAP are a real person's:

     import ref from '../data/ref_lift.json';
     const r = refAt(ref, t - T.lift, {speed: 1, mix: env});         // env 0→1 blends in from the pose
     <CharacterRig hands={r.hands} tilt={r.tilt} turn={r.turn} pitch={r.pitch} … />   // + r.lean / r.hip on the wrapper <g>

   Rules: every target goes through ikLimited (the rig's joint limits win over the actor); holy figures keep the reverence
   guard (pass `holy` → big gestures are softened, no fast snaps); reference is a START, not a cage — exaggerate the
   extremes 10–20 % (`exaggerate`), keep the actor's timing. */
import {ikLimited} from '../characters/Person';

type P2 = [number, number];
export type RefFrame = {f: number; hands: {l: P2; r: P2}; lean: number; hip: P2; tilt: number; turn: number; pitch: number;
  knee: {l: number; r: number}; conf: number};
export type RefAction = {hand: 'l' | 'r'; start: number; peak: number; end: number; frames: number; anticipation_frames: number;
  overshoot_frames: number; peak_speed: number; travel: number};
export type RefMotionData = {fps: number; mirror?: boolean; frames: RefFrame[]; actions: RefAction[]; keys: number[]};

export type RefOpts = {
  fps?: number;        // composition fps (default 30)
  speed?: number;      // 1 = real time; 0.8 = a little slower (weightier); never > 1.3 for holy figures
  mirror?: boolean;    // swap screen-left/right (character faces the other way)
  loop?: boolean;      // loop the take (idle cycles); otherwise holds the last frame
  exaggerate?: number; // 0.15 = push hands 15 % further from the rest pose (animation reads bigger than life)
  mix?: number;        // 0..1 blend from `from` (the pose's hands) to the reference
  from?: {l: P2; r: P2};
  build?: number;      // the character's build (shoulder x = ±80·build)
  holy?: boolean;      // reverence guard: softer extremes, lean ≤ 6°, no head roll beyond 8°
  ik?: boolean;        // run hand targets through ikLimited (default true)
};

const REST: {l: P2; r: P2} = {l: [-104, -218], r: [104, -218]};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp2 = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** Catmull-Rom between four samples — smooth retiming without flattening the arcs */
const cr = (p0: number, p1: number, p2: number, p3: number, u: number) =>
  0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);

function sample(ref: RefMotionData, x: number): RefFrame {
  const F = ref.frames; const n = F.length;
  const i1 = Math.max(0, Math.min(n - 1, Math.floor(x))); const u = Math.max(0, Math.min(1, x - i1));
  const g = (k: number) => F[Math.max(0, Math.min(n - 1, k))];
  const a = g(i1 - 1), b = g(i1), c = g(i1 + 1), d = g(i1 + 2);
  const s = (fn: (q: RefFrame) => number) => cr(fn(a), fn(b), fn(c), fn(d), u);
  return {
    f: x, conf: s((q) => q.conf),
    hands: {l: [s((q) => q.hands.l[0]), s((q) => q.hands.l[1])], r: [s((q) => q.hands.r[0]), s((q) => q.hands.r[1])]},
    lean: s((q) => q.lean), hip: [s((q) => q.hip[0]), s((q) => q.hip[1])], tilt: s((q) => q.tilt), turn: s((q) => q.turn),
    pitch: s((q) => q.pitch), knee: {l: s((q) => q.knee.l), r: s((q) => q.knee.r)},
  };
}

/** The reference pose at time t (seconds since the take starts). */
export function refAt(ref: RefMotionData, t: number, o: RefOpts = {}): RefFrame {
  const speed = o.holy ? Math.min(o.speed ?? 1, 1.0) : (o.speed ?? 1);
  let x = Math.max(0, t) * ref.fps * speed;
  const n = ref.frames.length;
  if (o.loop) x = x % Math.max(1, n - 1); else x = Math.min(x, n - 1);
  const fr = sample(ref, x);
  let {l, r} = fr.hands;
  let lean = fr.lean, tilt = fr.tilt, turn = fr.turn;
  if (o.mirror) {
    [l, r] = [[-r[0], r[1]], [-l[0], l[1]]];
    lean = -lean; tilt = -tilt; turn = -turn;
  }
  const b = o.build ?? 1;
  if (b !== 1) { l = [l[0] + (b - 1) * -80, l[1]]; r = [r[0] + (b - 1) * 80, r[1]]; }
  const ex = (o.exaggerate ?? 0) * (o.holy ? 0.5 : 1);
  if (ex) { l = lerp2(REST.l, l, 1 + ex); r = lerp2(REST.r, r, 1 + ex); }
  if (o.mix !== undefined && o.mix < 1) { const f0 = o.from ?? REST; l = lerp2(f0.l, l, o.mix); r = lerp2(f0.r, r, o.mix); lean *= o.mix; tilt *= o.mix; turn *= o.mix; }
  if (o.holy) { lean = Math.max(-6, Math.min(6, lean)); tilt = Math.max(-8, Math.min(8, tilt)); }
  if (o.ik !== false) {
    l = ikLimited([-80 * b, -405], l, -1, false).H as P2;
    r = ikLimited([80 * b, -405], r, 1, false).H as P2;
  }
  return {...fr, hands: {l, r}, lean, tilt, turn, hip: o.mirror ? [-fr.hip[0], fr.hip[1]] : fr.hip};
}

/** The actor's timing for one move, in COMPOSITION frames (use it to time a hand-keyed pose change the same way). */
export function refTiming(ref: RefMotionData, idx = 0, fps = 30) {
  const a = ref.actions[idx]; if (!a) return null;
  const k = fps / ref.fps;
  return {anticipation: Math.round(a.anticipation_frames * k), move: Math.round(a.frames * k), overshoot: Math.round(a.overshoot_frames * k),
    peakAt: Math.round((a.peak - a.start) * k)};
}

/** Stickman rig: same arm directions, rescaled to its arm length (pass the rig's shoulder point and arm length). */
export function toStick(h: P2, side: -1 | 1, shoulder: P2, armLen: number): P2 {
  const S: P2 = [side * 80, -405]; const k = armLen / 190;
  return [shoulder[0] + (h[0] - S[0]) * k, shoulder[1] + (h[1] - S[1]) * k];
}
