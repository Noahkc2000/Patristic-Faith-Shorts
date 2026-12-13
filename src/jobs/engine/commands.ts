// JOBS CHANNEL — animation commands (skill: animation-commands). Every command is a PURE function of time:
//   cmd(t, look, options) → Act {pose, root, expr, blink, cues, prop}
// so a scene stays a list of commands keyed to word times, renders identically every time, and the SAME numbers drive
// the sound (cues → SFX markers on the exact frames). Layer several with combine(). Camera commands return a Cam.
// Physics/timing rules: .claude/skills/human-biomechanics-physics/SKILL.md. Presets: ./presets.ts.
import type {Look, Pose, ArmT, V3, HandFrame} from '../rig/Human';
import {armTo, humanSkeleton} from '../rig/Human';
import {plantedStride} from '../../engine/PhysicsEngine';
import {springProgress, springImpulse, SPRINGS} from '../../utils/organicPhysics';
import {WORK_SPRINGS, LOAD, LoadClass, keyed, curve, hash01, FPS} from './presets';

/* ------------------------------------------------------------------ types ------------------------------------------------------------------ */
export type CueKind = 'step' | 'impact' | 'clank' | 'creak' | 'breath' | 'grunt' | 'cough' | 'whoosh' | 'scrape' | 'hiss' | 'pour' | 'tick' | 'cloth';
/** An SFX marker. `t` in seconds = the exact frame the sound starts (impacts: the contact frame). */
export type Cue = {t: number; kind: CueKind; gain?: number; note?: string};
export type Act = {
  pose: Pose;
  root?: {fwd?: number; up?: number};   // travel along the facing (rig units) and climb height (rig units, + = up)
  expr?: string; blink?: number;        // face overrides (null = leave the scene's own)
  cues: Cue[];
  prop?: Record<string, number>;        // numbers the scene needs to draw the prop (tool angle, wheel angle, flow…)
};
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const DEG = Math.PI / 180;
/** palm-centre grip (fraction of the hand length past the wrist) for every hand that holds something */
export const GRIP = 0.42;

/** Layer acts: later arms/hands/feet override earlier ones; pelvis, lean, sway, head angles ADD; shrug/breath take the max. */
export function combine(...acts: (Act | null | undefined)[]): Act {
  const out: Act = {pose: {}, cues: [], prop: {}};
  for (const a of acts) {
    if (!a) continue;
    const p = a.pose, o = out.pose;
    for (const k of ['armL', 'armR', 'handL', 'handR', 'wristL', 'wristR', 'footL', 'footR', 'thumbL', 'thumbR', 'backL', 'backR'] as const)
      if (p[k] !== undefined) (o as any)[k] = p[k];
    if (p.pelvis) o.pelvis = [(o.pelvis?.[0] ?? 0) + p.pelvis[0], (o.pelvis?.[1] ?? 0) + p.pelvis[1], (o.pelvis?.[2] ?? 0) + p.pelvis[2]];
    for (const k of ['lean', 'sway', 'headTurn', 'headTilt', 'headNod'] as const) if (p[k] !== undefined) o[k] = (o[k] ?? 0) + p[k]!;
    for (const k of ['shrug', 'breath'] as const) if (p[k] !== undefined) o[k] = o[k] === undefined ? p[k] : Math.max(o[k]!, p[k]!);
    if (a.root) out.root = {fwd: (out.root?.fwd ?? 0) + (a.root.fwd ?? 0), up: (out.root?.up ?? 0) + (a.root.up ?? 0)};
    if (a.expr) out.expr = a.expr;
    if (a.blink !== undefined) out.blink = Math.max(out.blink ?? 0, a.blink);
    out.cues.push(...a.cues);
    Object.assign(out.prop!, a.prop ?? {});
  }
  out.cues.sort((x, y) => x.t - y.t);
  return out;
}

/** World point (relative to the standing spot, y up = negative) → the upper-body frame the arm targets live in (undoes the
 *  rig's lean about the hips) — for "put the hand ON the knee / ON the rung" while the body is bent. */
export function worldToUpper(L: Look, pose: Pose, p: V3): V3 {
  const S = humanSkeleton(L);
  const pel = pose.pelvis ?? [0, 0, 0];
  const la = ((pose.lean ?? 0) + (L.stoop ?? 0)) * DEG;
  const dy = (p[1] - (S.hipY + pel[1])) / Math.max(0.2, Math.cos(la));
  return [p[0] - pel[0], dy + S.hipY, p[2] - pel[2] + dy * Math.sin(la)];
}

/** Breathing phase with a rate that decays from f0 to f1 Hz with time constant T (exact integral, so no pops). */
export function breathPhase(tau: number, f0: number, f1: number, T: number): number {
  const s = Math.max(0, tau);
  return 2 * Math.PI * (f1 * s + (f0 - f1) * T * (1 - Math.exp(-s / T)));
}

/** Contact-frame blink/squint: eyes shut for ~3 f at an impact or flash. */
export const impactBlink = (t: number, at: number) => (t >= at && t < at + 3 / FPS ? 1 : t >= at + 3 / FPS && t < at + 6 / FPS ? 0.5 : 0);

/* =============================================== BODY & LOCOMOTION =============================================== */
export type Carry = 'none' | 'twoHands' | 'shoulder' | 'oneHand' | 'back';
/** /walk-heavy — planted walk under a load class. Weight → slower, shorter steps, deeper bob, forward lean; a FRONT load
 *  leans the upper body BACK; a one-hand load leans AWAY and the free arm goes out to balance. Stops ease out. */
export function walkHeavy(t: number, L: Look, o: {t0?: number; tStop?: number; load?: LoadClass; speed?: number; carry?: Carry; side?: 'l' | 'r'; seed?: number} = {}): Act {
  const S = humanSkeleton(L), lc = LOAD[o.load ?? 'medium'], t0 = o.t0 ?? 0;
  const sps = lc.sps, sp = (o.speed ?? 120) * lc.stride;
  const tEnd = o.tStop ?? Infinity;
  const tw = clamp(t - t0, 0, tEnd - t0);
  const st = plantedStride(tw, {speed: sp, stepsPerSec: sps, liftH: 12 * (1 - lc.kg / 140), seed: o.seed});
  const walkOut = t < t0 ? 0 : 1 - (o.tStop !== undefined ? springProgress(t - o.tStop, WORK_SPRINGS.exhaustedWalk) : 0);
  const carry = o.carry ?? 'none', sgn = (o.side ?? 'r') === 'r' ? 1 : -1;
  const sink = lc.sink * S.hh;
  let lean: number = lc.lean, sway = 0;
  const swing = (deg: number) => Math.sin(deg * DEG) * 0.9 * walkOut * (1 - lc.kg / 100);
  let armL: ArmT = {out: 0.12, down: 0.95, fwd: 0.06 + swing(st.armL)}, armR: ArmT = {out: 0.12, down: 0.95, fwd: 0.06 + swing(st.armR)};
  let handL: Pose['handL'] = 'relaxed', handR: Pose['handR'] = 'relaxed';
  // REAL FRONT CARRY: the load rides against the belly, hands UNDER its bottom corners, elbows bent ~90° at the sides,
  // and the upper body leans BACK to put the combined centre of mass over the feet (heavier = further back).
  if (carry === 'twoHands') { lean = -lc.lean * 0.6; armL = {out: 0.2, down: 0.66, fwd: 0.38}; armR = {...armL}; handL = handR = 'grip'; }
  if (carry === 'back') { lean = lc.lean * 1.2; armL = {out: 0.04, down: -0.02, fwd: 0.12, elbow: 0.35}; armR = {...armL}; handL = handR = 'grip'; }
  if (carry === 'shoulder') {
    lean = lc.lean * 0.7; sway = sgn * lc.lean * 0.25;
    const up: ArmT = {out: -0.04, down: -0.04, fwd: 0.16, elbow: 0.3};
    if (sgn > 0) { armR = up; handR = 'grip'; } else { armL = up; handL = 'grip'; }
  }
  if (carry === 'oneHand') {
    sway = sgn * lc.lean * 0.5;
    const load: ArmT = {out: 0.2, down: 0.98, fwd: 0.02}, bal: ArmT = {out: 0.12 + lc.armOut, down: 0.86, fwd: 0.05 + swing(sgn > 0 ? st.armL : st.armR)};
    if (sgn > 0) { armR = load; armL = bal; handR = 'grip'; } else { armL = load; armR = bal; handL = 'grip'; }
  }
  const br = 0.5 + 0.5 * Math.sin(2 * Math.PI * t * 0.28 * lc.breath);
  const cues: Cue[] = [];
  for (let k = 1; t0 + k / sps <= Math.min(t, tEnd) + 1e-6; k++) {
    cues.push({t: t0 + k / sps, kind: 'step', gain: 0.6 + lc.kg / 150});
    if (lc.kg >= 40 && k % 2 === 0) cues.push({t: t0 + k / sps + 0.05, kind: 'breath', gain: 0.5});
  }
  return {
    pose: {footL: [0, st.footL.lift * walkOut, st.footL.fwd], footR: [0, st.footR.lift * walkOut, st.footR.fwd],
      pelvis: [0, st.hipBob * lc.bob * walkOut + sink, 0], lean, sway, armL, armR, handL, handR, breath: br, headNod: -lean * 0.45},
    root: {fwd: tw * sp}, cues, expr: lc.kg >= 40 ? 'determined' : undefined,
  };
}

/** /crawl-tight — low-seam / tunnel / chimney-flue travel. Rig v2 has no prone body, so this is the STOOPED crawl-walk
 *  (hips low, back near horizontal, short shuffling steps, lead hand feeling the roof/wall, head lifted to see ahead).
 *  A true prone crawl needs a prone rig layer — build it the first time a script needs one (see the skill). */
export function crawlTight(t: number, L: Look, o: {t0?: number; tStop?: number; speed?: number; seed?: number} = {}): Act {
  const S = humanSkeleton(L), t0 = o.t0 ?? 0, sps = 1.25, sp = o.speed ?? 45;
  const tw = clamp(t - t0, 0, (o.tStop ?? Infinity) - t0);
  const st = plantedStride(tw, {speed: sp, stepsPerSec: sps, liftH: 6, seed: o.seed});
  const out = o.tStop !== undefined ? 1 - springProgress(t - o.tStop, WORK_SPRINGS.exhaustedWalk) : 1;
  const feel = Math.sin(2 * Math.PI * tw * sps / 2) * 0.06 * out;
  const cues: Cue[] = [];
  for (let k = 1; t0 + k / sps <= t + 1e-6; k++) cues.push({t: t0 + k / sps, kind: 'scrape', gain: 0.4});
  return {
    pose: {footL: [0, st.footL.lift * out, st.footL.fwd], footR: [0, st.footR.lift * out, st.footR.fwd],
      pelvis: [0, S.legLen * 0.34 + st.hipBob * out, -S.legLen * 0.06], lean: 40, headNod: -24,
      armR: {out: 0.12, down: 0.05 + feel, fwd: 0.82, elbow: 0.15}, armL: {out: 0.16, down: 0.58, fwd: 0.42}, handR: 'open', handL: 'flat', breath: 0.5 + 0.5 * Math.sin(t * 3.4)},
    root: {fwd: tw * sp}, cues,
  };
}

/** half-width of a ladder in shoulder-widths (≈ 45 cm ladder for a ≈ 45 cm-shouldered adult; hands just inside the rails) */
export const LADDER_HALF = 0.95;   // owner 2026-12-13: rails just outside the shoulders, so hands never sit on the head (back view)
/** /climb-ladder — 3-point contact: right hand, left foot, left hand, right foot, one limb at a time, one rung per cycle;
 *  the body rises with the legs (never pulled up by the arms alone). Draw the rungs from prop.rungGap / prop.ladderZ. */
export function climbLadder(t: number, L: Look, o: {t0?: number; rate?: number; gap?: number; tStop?: number; material?: 'wood' | 'iron'} = {}): Act {
  const S = humanSkeleton(L), t0 = o.t0 ?? 0, rate = o.rate ?? 0.85;
  const gap = o.gap ?? S.legLen * 0.3, ladderZ = S.armLen * 0.7;   // body a forearm off the ladder: arms long, elbows down
  const c = Math.max(0, Math.min(t, o.tStop ?? Infinity) - t0) * rate;
  const n = Math.floor(c), fr = c - n;
  const limb = (a: number) => n + smooth((fr - a) / 0.22);   // rungs climbed by a limb whose move starts at fraction a
  const rH = limb(0), lF = limb(0.25), lH = limb(0.5), rF = limb(0.75);
  const h = gap * (lF + rF) / 2;                             // hips ride on the feet
  const sink = S.legLen * 0.18;                              // knees always a little bent → the trailing foot still reaches
  // hands grip rungs on the SAME lattice as the feet. REAL CLIMB: the hands are ONE RUNG APART (the leading hand at about
  // head height, the other at the shoulder), arms nearly straight, elbows DOWN — never both hands by the head (reads as
  // "hands up"). The right hand leads.
  const handBase = Math.round((-S.shoulderY * 0.8) / gap) * gap;
  const hand = (side: 'l' | 'r', rungs: number, a: number): ArmT => {
    const lift = Math.sin(Math.PI * clamp((fr - a) / 0.22)) * gap * 0.25;   // arc out and up, not a straight slide
    const y = -(handBase + rungs * gap - h);                            // world, relative to the climber's standing spot
    return armTo(L, side, worldToUpper(L, {lean: 4, pelvis: [0, sink, 0]}, [(side === 'l' ? 1 : -1) * S.sw * LADDER_HALF, y, ladderZ - lift * 0.4 - S.armLen * 0.02]), -0.85, GRIP);   // elbows tucked down
  };
  const foot = (rungs: number, a: number): V3 => [0, rungs * gap - h + Math.sin(Math.PI * clamp((fr - a) / 0.22)) * gap * 0.35, ladderZ * 0.55];
  const cues: Cue[] = [];
  const kind: CueKind = o.material === 'iron' ? 'clank' : 'creak';
  for (let k = 0; k <= n; k++) for (const [a, kk] of [[0.22, kind], [0.47, 'step'], [0.72, kind], [0.97, 'step']] as [number, CueKind][]) {
    const tc = t0 + (k + a) / rate;
    if (tc <= t) cues.push({t: tc, kind: kk, gain: 0.5});
  }
  return {
    pose: {armR: hand('r', rH + 1, 0), armL: hand('l', lH, 0.5), handL: 'grip', handR: 'grip',
      footL: foot(lF, 0.25), footR: foot(rF, 0.75), pelvis: [0, sink, 0], lean: 4, headNod: -10, breath: 0.5 + 0.5 * Math.sin(t * 2.6)},
    root: {up: h}, cues, prop: {rungGap: gap, ladderZ, handBase},
  };
}

/** /brace-impact — set BEFORE the hit (crouch, wide stance, guard up, chin tucked), take it ON the frame (thrown back by a
 *  spring impulse), settle. `dir` +1 = the force comes from the front. */
export function braceImpact(t: number, L: Look, o: {at: number; strength?: number; dir?: 1 | -1}): Act {
  const S = humanSkeleton(L), k = o.strength ?? 1, d = o.dir ?? 1;
  const set = keyed(t, [[o.at - 0.4, 0], [o.at - 0.08, 1, 'windUp'], [o.at + 0.5, 1, 'push'], [o.at + 1.1, 0.25, 'recover']]);
  const kick = springImpulse(t - o.at, 90 * k, WORK_SPRINGS.recoil);
  const guard: ArmT = {out: 0.14, down: 0.18, fwd: 0.48, elbow: 0.25};
  return {
    pose: {pelvis: [0, S.legLen * 0.1 * set, -d * kick * 0.6], lean: 6 * set - d * kick * 0.12, footL: [S.sw * 0.18 * set, 0, S.legLen * 0.1 * set], footR: [-S.sw * 0.18 * set, 0, -S.legLen * 0.08 * set],
      shrug: 0.55 * set, headNod: 8 * set, armL: set > 0.05 ? guard : undefined, armR: set > 0.05 ? guard : undefined, handL: set > 0.5 ? 'fist' : undefined, handR: set > 0.5 ? 'fist' : undefined},
    expr: set > 0.3 ? 'determined' : undefined, blink: impactBlink(t, o.at),
    cues: [{t: o.at, kind: 'impact', gain: k}, {t: o.at + 0.06, kind: 'grunt', gain: 0.6 * k}],
  };
}

/** /exhausted-slump — the body gives up its posture: shoulders drop, chest caves, head hangs, knees soften, breathing
 *  starts fast and deep and slows over seconds. `handsOnKnees` = the classic bent-over recovery. */
export function exhaustedSlump(t: number, L: Look, o: {at: number; variant?: 'standing' | 'handsOnKnees'; depth?: number}): Act {
  const S = humanSkeleton(L), k = springProgress(t - o.at, WORK_SPRINGS.exhaustedWalk) * (o.depth ?? 1);
  const knees = o.variant === 'handsOnKnees';
  const lean = (knees ? 40 : 14) * k, sink = (knees ? 0.12 : 0.05) * S.legLen * k;
  const ph = breathPhase(t - o.at, 1.1, 0.35, 3.5);
  const br = t < o.at ? 0.5 : 0.5 + 0.5 * Math.sin(ph);
  const pose: Pose = {lean, pelvis: [0, sink, 0], shrug: -0.25 * k + 0.22 * br * k, headNod: (knees ? 6 : 16) * k, breath: br};
  if (knees) {
    for (const side of ['l', 'r'] as const) {
      const sx = (side === 'l' ? 1 : -1) * S.hw * 0.9;
      const knee = worldToUpper(L, pose, [sx, -S.legLen * 0.5 + sink, S.legLen * 0.1]);
      const a = armTo(L, side, knee);
      pose[side === 'l' ? 'armL' : 'armR'] = {out: lerp(0.12, a.out, k), down: lerp(0.95, a.down, k), fwd: lerp(0.06, a.fwd, k)};
    }
    pose.handL = pose.handR = 'flat';
  } else { pose.armL = pose.armR = {out: 0.08, down: 1.0, fwd: 0.12 * k}; }
  const cues: Cue[] = [];
  for (let f = Math.ceil(o.at * FPS); f <= t * FPS; f++) {      // one breath cue per inhale start
    const a = breathPhase(f / FPS - o.at, 1.1, 0.35, 3.5), b = breathPhase((f - 1) / FPS - o.at, 1.1, 0.35, 3.5);
    if (Math.floor((a + Math.PI / 2) / (2 * Math.PI)) > Math.floor((b + Math.PI / 2) / (2 * Math.PI))) cues.push({t: f / FPS, kind: 'breath', gain: 0.5 * k});
  }
  return {pose, expr: k > 0.3 ? 'tired' : undefined, cues};
}

/** /flinch-hazard — startle reflex 2 f after the hazard: body away, shoulders up, near arm guards the face, head turns
 *  away, eyes shut for ~6 f; recovers in ~0.6 s with a slower settle. `side` = the hazard's side of the character. */
export function flinchHazard(t: number, L: Look, o: {at: number; side?: 'l' | 'r'; size?: number}): Act {
  const sgn = (o.side ?? 'r') === 'l' ? 1 : -1, s = o.size ?? 1;
  const tr = o.at + 2 / FPS;
  const amt = springProgress(t - tr, WORK_SPRINGS.flinch) * (1 - 0.85 * springProgress(t - tr - 0.6, SPRINGS.settle)) * s;
  // REAL STARTLE: the near FOREARM comes up level between the face and the hazard (hand past the far cheek, elbow in front
  // of the chest), the head turns away and ducks, shoulders up, eyes SQUEEZED shut, and the body steps back off the hazard.
  const S = humanSkeleton(L);
  const guard: ArmT = {out: -0.42, down: -0.22, fwd: 0.4, elbow: 0.35};
  const pose: Pose = {sway: -sgn * 8 * amt, lean: -10 * amt, shrug: 0.85 * amt, headTurn: -sgn * 38 * amt, headTilt: -sgn * 6 * amt, headNod: 10 * amt,
    pelvis: [-sgn * 8 * amt, S.legLen * 0.05 * amt, -S.legLen * 0.1 * amt], footL: [0, 0, -S.legLen * 0.2 * amt], footR: [0, 0, -S.legLen * 0.06 * amt]};
  if (amt > 0.05) { if (sgn > 0) { pose.armL = guard; pose.handL = 'fist'; } else { pose.armR = guard; pose.handR = 'fist'; } }
  const shut = t >= tr && amt > 0.35 ? 1 : t >= tr && amt > 0.2 ? 0.6 : 0;
  return {pose, expr: t > tr && amt > 0.25 ? 'afraid' : undefined, blink: shut, cues: [{t: tr, kind: 'cloth', gain: 0.4}]};
}

/** coughingFit — bursts of sharp chest contractions (dust, smoke, damp). Each cough: 3-f fold forward + shoulders up,
 *  hand to mouth on the first, seeded gaps 0.3–0.55 s. */
export function coughingFit(t: number, o: {at: number; count?: number; seed?: string}): Act {
  const n = o.count ?? 4, times: number[] = [];
  let tc = o.at;
  for (let i = 0; i < n; i++) { times.push(tc); tc += 0.3 + 0.25 * hash01(o.seed ?? 'cough', i); }
  let fold = 0;
  for (const c of times) fold += springImpulse(t - c, 60, WORK_SPRINGS.coughingFit);
  const on = clamp((t - o.at + 0.1) / 0.15) * (1 - springProgress(t - tc - 0.2, SPRINGS.settle));
  return {
    pose: {lean: fold * 0.5 + 6 * on, headNod: fold * 0.6, shrug: clamp(fold / 30) * 0.6, breath: 0.2,
      armR: on > 0.05 ? {out: -0.08, down: -0.1, fwd: 0.34, elbow: -0.8} : undefined, handR: on > 0.05 ? 'fist' : undefined},
    expr: on > 0.3 ? 'worried' : undefined, blink: times.some((c) => t >= c && t < c + 4 / FPS) ? 1 : 0,
    cues: times.filter((c) => c <= t + 1).map((c) => ({t: c, kind: 'cough' as const, gain: 0.7})),
  };
}

/* ================================================== TOOL & WORK ================================================== */
export type HeavyTool = 'sledge' | 'axe' | 'pickaxe' | 'hammer';
/** /swing-heavy-tool — two-handed swing, right-handed by default: ready (head near the work) → WIND-UP over the shoulder
 *  with a short loaded hang → STRIKE accelerating into contact (fastest on the impact frame) → impact (blink, vibration
 *  ring, chips from the scene) → recover. Hands sit ON the haft (both radii from one pivot), so the tool and the hands
 *  never disagree. prop.toolAngle = haft angle in the upper-body frame (deg; 0 = forward, 90 = straight up). */
export function swingHeavyTool(t: number, L: Look, o: {hits: number[]; tool?: HeavyTool; stance?: number}): Act {
  const S = humanSkeleton(L);
  const kind = o.tool ?? 'sledge';
  const ready = kind === 'axe' ? -10 : -30, impact = kind === 'axe' ? -5 : -58;
  const keys: [number, number, any?][] = [[0, ready]];
  const lk: [number, number, any?][] = [[0, 16]], sk: [number, number, any?][] = [[0, 0.03]];
  // REAL SWING (owner 2026-12-13, "physics like real life"): the top hand starts choked up near the head and SLIDES down the
  // haft to meet the bottom hand by impact (longer lever = more head speed); the wind-up goes up over the BACK shoulder;
  // the hips and knees DROP into the hit (gravity does the work, the arms only guide) and the back bends over the work.
  const rk: [number, number, any?][] = [[0, 0.86]], xk: [number, number, any?][] = [[0, 0.1]], zk: [number, number, any?][] = [[0, 0.05]];
  // Keys must stay in time order: when hits come close together (< 1.28 s apart) the recovery of one hit is shortened so
  // it ends exactly where the next lift starts (overlapping key lists made the sledge snap up in one frame — test 1.77 s).
  const hs = [...o.hits].sort((a, b) => a - b);
  let prevEnd = -Infinity;
  hs.forEach((h, i) => {
    const next = hs[i + 1] ?? Infinity;
    const start = Math.max(h - 0.68, prevEnd), wind = Math.max(h - 0.2, start + 0.12);
    const recEnd = Math.min(h + 0.6, Math.max(h + 0.3, next - 0.68));
    keys.push([start, ready, 'recover'], [wind, 100, 'windUp'], [h - 0.15, 102, 'push'], [h, impact, 'strike'], [h + 0.12, impact + 2, 'push'], [recEnd, ready, 'recover']);
    lk.push([start, 16, 'recover'], [wind, -9, 'windUp'], [h, 42, 'strike'], [recEnd, 16, 'recover']);
    sk.push([start, 0.03, 'recover'], [wind, -0.01, 'windUp'], [h, 0.19, 'strike'], [recEnd, 0.04, 'recover']);
    rk.push([start, 0.86, 'recover'], [wind, 0.86, 'windUp'], [h - 0.04, 0.66, 'strike'], [h + 0.12, 0.64, 'push'], [recEnd, 0.86, 'recover']);
    xk.push([start, 0.1, 'recover'], [wind, -0.3, 'windUp'], [h, 0.06, 'strike'], [recEnd, 0.1, 'recover']);
    zk.push([start, 0.05, 'recover'], [wind, -0.2, 'windUp'], [h, 0.08, 'strike'], [recEnd, 0.05, 'recover']);   // hands go up BEHIND the head, not past the face
    prevEnd = recEnd;
  });
  let phi = keyed(t, keys);
  for (const h of o.hits) phi += springImpulse(t - h, kind === 'hammer' ? 220 : 90, WORK_SPRINGS.hammerStrike);   // rebound / ring
  const lean = keyed(t, lk), sink = keyed(t, sk) * S.legLen;
  const shY = S.shoulderY + 0.17 * S.hh, pivZ = keyed(t, zk) * S.armLen, pivX = keyed(t, xk) * S.sw;
  const at = (R: number, side: 'l' | 'r'): ArmT => armTo(L, side, [pivX, shY - Math.sin(phi * DEG) * R * S.armLen, pivZ + Math.cos(phi * DEG) * R * S.armLen], 0, GRIP);
  const Rb = 0.56, Rt = keyed(t, rk);            // bottom (left) hand at the butt; the top (right) hand slides along the haft
  const st = o.stance ?? 1;
  const cues: Cue[] = [];
  for (const h of o.hits) cues.push({t: h - 0.1, kind: 'whoosh', gain: 0.35}, {t: h, kind: 'impact', gain: 1}, {t: h + 0.03, kind: 'grunt', gain: 0.5});
  const blink = Math.max(0, ...o.hits.map((h) => impactBlink(t, h)));
  return {
    pose: {armL: at(Rb, 'l'), armR: at(Rt, 'r'), handL: 'grip', handR: 'grip', lean, pelvis: [0, sink, 0],
      footL: [S.sw * 0.22, 0, S.legLen * 0.26 * st], footR: [-S.sw * 0.22, 0, -S.legLen * 0.22 * st], headNod: lean * 0.35},
    expr: 'determined', blink, cues,
    prop: {toolAngle: phi, butt: Rb - 0.1, topHand: Rt, pivX, pivZ, haft: kind === 'hammer' ? 0.55 : kind === 'axe' ? 1.1 : 1.2, armLen: S.armLen},
  };
}

/** Screen angle (deg, SVG) of a direction given in the upper-body frame, after the rig's lean and the body turn θ. */
export function upperDirToScreen(dir: V3, leanDeg: number, thetaDeg: number): number {
  const la = leanDeg * DEG, th = thetaDeg * DEG;
  const dy = dir[1] * Math.cos(la), dz = dir[2] - dir[1] * Math.sin(la);
  return Math.atan2(dy, dir[0] * Math.cos(th) + dz * Math.sin(th)) / DEG;
}
/** Where a haft tool is on screen, from the TOP hand's frame (Human onHands / hold): butt point, head point, angle. */
export function haftFromHand(h: HandFrame, act: Act, leanDeg: number, thetaDeg: number) {
  const p = act.prop!; const a = p.toolAngle * DEG;
  const ang = upperDirToScreen([0, -Math.sin(a), Math.cos(a)], leanDeg, thetaDeg);
  const ux = Math.cos(ang * DEG), uy = Math.sin(ang * DEG), k = Math.abs(Math.cos(ang * DEG)) < 2 ? 1 : 1;
  const back = (p.topHand - p.butt) * p.armLen * k, fwd = (p.butt + p.haft - p.topHand) * p.armLen * k;
  return {angle: ang, butt: [h.x - ux * back, h.y - uy * back] as [number, number], head: [h.x + ux * fwd, h.y + uy * fwd] as [number, number]};
}

/** /precision-craft — sewing, surgery, clockwork, writing: hands close together in front of the lower chest, the steady
 *  hand still, the working hand doing small rhythmic strokes; head forward and down, breath held shallow, blinks rare
 *  (pass blinkAt min 5 / max 8 during it). */
export function precisionCraft(t: number, L: Look, o: {t0?: number; rate?: number; kind?: 'sew' | 'surgery' | 'clockwork' | 'write'; workZ?: number}): Act {
  const S = humanSkeleton(L), t0 = o.t0 ?? 0, rate = o.rate ?? 2.2, kind = o.kind ?? 'surgery';
  const wz = o.workZ ?? 0.5, wy = 0.62;
  const u = Math.max(0, t - t0) * rate;
  const fr = u - Math.floor(u);
  let dx = 0, dy = 0, dz = 0, wrist = 0;
  if (kind === 'sew') { const a = smooth(fr / 0.6) * (1 - smooth((fr - 0.6) / 0.4)); dx = -0.18 * a; dy = -0.22 * a; dz = 0.02 * a; wrist = -25 * a; }
  else if (kind === 'write') { dx = -0.05 * Math.sin(2 * Math.PI * u) - 0.04 * fr; dy = 0.012 * Math.sin(4 * Math.PI * u); }
  else { const tap = Math.sin(Math.PI * clamp(fr / 0.35)); dz = -0.025 * tap; wrist = 6 * tap; }
  const steady = armTo(L, 'l', [S.sw * 0.12, S.shoulderY + wy * S.armLen, wz * S.armLen]);
  const work = armTo(L, 'r', [-S.sw * 0.1 + dx * S.armLen, S.shoulderY + (wy + dy) * S.armLen, (wz + dz) * S.armLen]);
  const cues: Cue[] = [];
  if (kind === 'clockwork' || kind === 'surgery') for (let k = 0; t0 + k / rate <= t; k++) cues.push({t: t0 + k / rate + 0.1 / rate, kind: 'tick', gain: 0.25});
  if (kind === 'sew') for (let k = 0; t0 + k / rate <= t; k++) cues.push({t: t0 + (k + 0.3) / rate, kind: 'cloth', gain: 0.3});
  return {pose: {armL: steady, armR: work, handL: kind === 'sew' ? 'grip' : 'pinch', handR: 'pinch', wristR: wrist, lean: 14, headNod: 14, breath: 0.35 + 0.08 * Math.sin(t * 1.4)},
    expr: 'thinking', cues};
}

/** /haul-load — pull (rope/harness, load behind), push (barrow/cart, load in front), carry (crate, front load), stretcher
 *  (one bearer, poles at the sides). Built on walkHeavy; effort pulses on every push-off (prop.tension 0..1). */
export function haulLoad(t: number, L: Look, o: {mode: 'pull' | 'push' | 'carry' | 'stretcher'; t0?: number; tStop?: number; load?: LoadClass; speed?: number; seed?: number}): Act {
  const base = walkHeavy(t, L, {t0: o.t0, tStop: o.tStop, load: o.load ?? 'heavy', speed: o.speed ?? 90, carry: o.mode === 'carry' ? 'twoHands' : 'none', seed: o.seed});
  const lc = LOAD[o.load ?? 'heavy'], sps = lc.sps, t0 = o.t0 ?? 0;
  const ph = Math.max(0, Math.min(t, o.tStop ?? Infinity) - t0) * sps;
  const tension = 0.6 + 0.4 * Math.pow(Math.abs(Math.sin(Math.PI * ph)), 3);
  const p = base.pose;
  if (o.mode === 'pull') { p.lean = lc.lean + 12; p.armL = {out: 0.05, down: 0.28, fwd: 0.24, elbow: 0.2}; p.armR = {out: 0.08, down: 0.38, fwd: 0.3, elbow: 0.2}; p.handL = p.handR = 'grip'; p.headNod = -6; }
  if (o.mode === 'push') { p.lean = lc.lean + 8; p.armL = {out: 0.14, down: 0.42, fwd: 0.7}; p.armR = {...p.armL}; p.handL = p.handR = 'grip'; p.headNod = -12; }
  if (o.mode === 'stretcher') { p.lean = -3; p.armL = {out: 0.2, down: 0.97, fwd: 0.08}; p.armR = {...p.armL}; p.handL = p.handR = 'grip'; p.shrug = -0.2; }
  const cues = [...base.cues];
  if (o.mode !== 'carry') for (let k = 1; t0 + k * 2 / sps <= Math.min(t, o.tStop ?? Infinity); k++) cues.push({t: t0 + k * 2 / sps, kind: 'creak', gain: 0.4});
  return {...base, cues, prop: {tension}, expr: 'determined'};
}

/** /operate-lever-valve — wheel: hands at 10 and 2 o'clock, each pull turns the wheel 60° (the first is the slowest: the
 *  valve is stuck), hands let go and snap back to re-grip; the body leans INTO each pull. lever: both hands high on the
 *  handle, the body's weight pulls it down (knees bend, lean). prop.wheelAngle / prop.leverAngle for the scene. */
export function operateLeverValve(t: number, L: Look, o: {kind: 'wheel' | 'lever'; t0?: number; pulls?: number; period?: number}): Act {
  const S = humanSkeleton(L), t0 = o.t0 ?? 0, n = o.pulls ?? 3, P = o.period ?? 1.1;
  const cues: Cue[] = [];
  if (o.kind === 'wheel') {
    const c = clamp((t - t0) / P, 0, n), k = Math.min(n - 1, Math.floor(c)), fr = c >= n ? 1 : c - k;
    const pullDur = 0.62, slow = k === 0 ? 1.35 : 1;
    const pull = curve('heavyLift')(clamp(fr / (pullDur * slow)));
    const regrip = fr > pullDur * slow ? smooth((fr - pullDur * slow) / 0.2) : 0;
    const wheel = (k + pull) * 60;
    // the wheel is fixed in the WORLD: build the body first, then put the hands on the rim through worldToUpper,
    // so leaning into the pull moves the body, not the wheel
    // REAL: you pull a stuck wheel by leaning BACK and letting body weight do it, arms nearly straight, knees soft
    const body: Pose = {lean: -2 - 9 * pull * (1 - regrip), shrug: 0.15 * pull, pelvis: [0, S.legLen * (0.04 + 0.04 * pull), -S.legLen * 0.04 * pull], headNod: 6 * pull};
    const {cy, cz, r} = valveGeom(L);
    const handAt = (side: 'l' | 'r', base: number) => {
      const a = (base + pull * 60 * (1 - regrip)) * DEG;                // rides the rim during the pull, then back to its start
      return armTo(L, side, worldToUpper(L, body, [Math.cos(a) * r, cy - Math.sin(a) * r, cz]), 0, GRIP);
    };
    for (let i = 0; i < n; i++) if (t0 + i * P <= t) cues.push({t: t0 + i * P + 0.05, kind: 'creak', gain: i === 0 ? 0.8 : 0.5});
    if (t >= t0 + n * P) cues.push({t: t0 + n * P, kind: 'hiss', gain: 0.6});
    const open = regrip > 0.1 && regrip < 0.9;
    return {pose: {...body, armL: handAt('l', 30), armR: handAt('r', 150), handL: open ? 'open' : 'grip', handR: open ? 'open' : 'grip'},
      expr: 'determined', cues, prop: {wheelAngle: wheel, cy, cz, r}};
  }
  const a = keyed(t, [[t0, 60], [t0 + 0.9, -12, 'heavyLift'], [t0 + 1.05, -10, 'push']]);
  const piv: V3 = [0, S.shoulderY - 0.15 * S.armLen, 0.78 * S.armLen], Lh = 0.62 * S.armLen;
  const effort = clamp((60 - a) / 72);
  const body: Pose = {lean: 12 * effort, pelvis: [0, S.legLen * 0.16 * effort, 0]};
  const hp = (side: 'l' | 'r'): ArmT => armTo(L, side, worldToUpper(L, body, [(side === 'l' ? 1 : -1) * S.sw * 0.12, piv[1] - Math.sin(a * DEG) * Lh, piv[2] - Math.cos(a * DEG) * Lh * 0.35]), 0, GRIP);
  cues.push({t: t0, kind: 'creak', gain: 0.6});
  if (t >= t0 + 0.9) cues.push({t: t0 + 0.9, kind: 'clank', gain: 0.9});
  return {pose: {...body, armL: hp('l'), armR: hp('r'), handL: 'grip', handR: 'grip', headNod: 6 * effort},
    expr: 'determined', cues, prop: {leverAngle: a}};
}

/** Valve-wheel geometry in the standing (world) frame: centre height cy (y up = negative), distance cz, radius r. */
export function valveGeom(L: Look) { const S = humanSkeleton(L); return {cy: S.shoulderY + 0.5 * S.armLen, cz: 0.76 * S.armLen, r: 0.28 * S.armLen}; }

/** /pour-molten-liquid — two hands on a shank/ladle held low in front; the tilt rises SLOWLY (heavyLift — molten metal
 *  is heavy and sloshes), the body counter-leans back with knees bent, the face turns a little away from the heat and
 *  squints. prop.tilt (deg) and prop.flow (0..1: pour starts at ~25° of tilt) drive the stream. */
export function pourMolten(t: number, L: Look, o: {t0: number; dur?: number}): Act {
  const S = humanSkeleton(L), d = o.dur ?? 2.4;
  const tilt = keyed(t, [[o.t0, 0], [o.t0 + d, 70, 'heavyLift'], [o.t0 + d + 0.7, 0, 'push']]);
  const flow = smooth((tilt - 25) / 20);
  const lift = tilt / 70;
  const front = armTo(L, 'l', [S.sw * 0.05, S.shoulderY + 0.62 * S.armLen, 0.5 * S.armLen], 0, GRIP);
  const rear = armTo(L, 'r', [-S.sw * 0.2, S.shoulderY + (0.7 - 0.14 * lift) * S.armLen, 0.22 * S.armLen], 0, GRIP);
  const cues: Cue[] = [];
  const tStart = o.t0 + d * 0.52;   // ≈ when tilt crosses 25°
  if (t >= tStart) cues.push({t: tStart, kind: 'pour', gain: 0.8}, {t: tStart + 0.25, kind: 'hiss', gain: 0.6});
  return {pose: {armL: front, armR: rear, handL: 'grip', handR: 'grip', lean: -4, pelvis: [0, S.legLen * 0.08, 0], headTurn: 12 * lift, headNod: 10},
    expr: 'determined', blink: flow > 0.2 ? 0.35 : 0, cues, prop: {tilt, flow}};
}

/* ===================================================== CAMERA ===================================================== */
export type Cam = {x: number; y: number; zoom: number; rot?: number; blur?: number};
export const camTransform = (c: Cam, W = 1080, H = 1920) => `translate(${W / 2} ${H / 2}) rotate(${c.rot ?? 0}) scale(${c.zoom}) translate(${-c.x} ${-c.y})`;
/** Always-on handheld drift (seeded sines, ≤ 3 px / 0.25°) — the frame is never dead still. */
export function handheld(t: number, seed = 'cam', amp = 1): {dx: number; dy: number; dr: number} {
  const p = (i: number) => hash01(seed, i) * 6.283;
  return {dx: amp * (2 * Math.sin(t * 0.9 + p(1)) + 1 * Math.sin(t * 2.3 + p(2))), dy: amp * (1.6 * Math.sin(t * 0.7 + p(3)) + 0.8 * Math.sin(t * 1.9 + p(4))), dr: amp * 0.18 * Math.sin(t * 0.5 + p(5))};
}
const withHand = (c: Cam, t: number, seed: string, amp = 1): Cam => { const h = handheld(t, seed, amp); return {...c, x: c.x + h.dx / c.zoom, y: c.y + h.dy / c.zoom, rot: (c.rot ?? 0) + h.dr}; };

/** /cam-macro-hands — punch from a wider framing onto the hands/tool in ~8 f (easeOutExpo), then a slow creep. */
export function camMacroHands(t: number, o: {t0: number; from: Cam; target: [number, number]; zoom?: number; dur?: number}): Cam {
  const u = curve('punch')(clamp((t - o.t0) / (o.dur ?? 0.28)));
  const z = lerp(o.from.zoom, o.zoom ?? 2.6, u) * (1 + 0.015 * Math.max(0, t - o.t0 - (o.dur ?? 0.28)));
  const tau = clamp((t - o.t0) / (o.dur ?? 0.28));
  // a punch moves > 40 px/frame at its fastest: a short blur (peak 6 px) hides the strobing (qa_motion M7)
  return {...withHand({x: lerp(o.from.x, o.target[0], u), y: lerp(o.from.y, o.target[1], u), zoom: z, rot: o.from.rot}, t, 'macro', 0.6), blur: tau > 0 && tau < 1 ? 6 * Math.sin(Math.PI * Math.sqrt(tau)) * (1 - tau) * 2 : 0};
}
/** /cam-whip-cut — whip pan of ~9 f: the first framing races off one side, the second races in from the other; the cut is
 *  hidden at the blur peak. Returns which shot to draw + its camera + a horizontal blur (px) for <SubframeBlur>/a filter. */
export function camWhipCut(t: number, o: {at: number; a: Cam; b: Cam; dur?: number; dir?: 1 | -1; W?: number}): {shot: 'a' | 'b'; cam: Cam; blur: number; cues: Cue[]} {
  const dur = o.dur ?? 0.3, dir = o.dir ?? 1, W = o.W ?? 1080;
  const u = clamp((t - (o.at - dur / 2)) / dur), e = curve('whip')(u);
  const blur = Math.sin(Math.PI * u) * 46;
  const cues: Cue[] = [{t: o.at - dur / 2 - 2 / FPS, kind: 'whoosh', gain: 0.6}];
  if (u < 0.5) return {shot: 'a', cam: {...o.a, x: o.a.x + dir * W * 1.2 * e / o.a.zoom}, blur, cues};
  return {shot: 'b', cam: {...o.b, x: o.b.x - dir * W * 1.2 * (1 - e) / o.b.zoom}, blur, cues};
}
/** /cam-dolly-tension — slow push-in (6–12 %) over the tense line, easeInOutSine, that keeps creeping after it arrives. */
export function camDollyTension(t: number, o: {t0: number; dur: number; from: Cam; to: Cam}): Cam {
  const u = curve('dollyTension')(clamp((t - o.t0) / o.dur));
  const creep = 1 + 0.01 * Math.max(0, t - o.t0 - o.dur);
  return withHand({x: lerp(o.from.x, o.to.x, u), y: lerp(o.from.y, o.to.y, u), zoom: lerp(o.from.zoom, o.to.zoom, u) * creep, rot: lerp(o.from.rot ?? 0, o.to.rot ?? 0, u)}, t, 'dolly', 0.5);
}
/** /cam-pov-hazard — the worker's eyes: walking head-bob (2 per stride), breathing drift, then on `hazardAt` a snap toward
 *  the hazard (8 f), a 5-f shake decaying, and a tighter vignette. */
export function camPovHazard(t: number, o: {base: Cam; hazardAt: number; look: [number, number]; sps?: number; shake?: number}): Cam & {vignette: number} {
  const sps = o.sps ?? 1.7;
  const bob = Math.sin(2 * Math.PI * t * sps) * 7, sway = Math.sin(Math.PI * t * sps) * 5;
  const u = curve('punch')(clamp((t - o.hazardAt) / 0.27));
  const f = (t - o.hazardAt) * FPS, sh = f >= 0 && f < 6 ? (o.shake ?? 6) * (1 - f / 6) * (f % 2 < 1 ? 1 : -1) : 0;
  return {x: lerp(o.base.x, o.look[0], u) + sway + sh, y: lerp(o.base.y, o.look[1], u) + bob * (1 - 0.6 * u), zoom: o.base.zoom * (1 + 0.08 * u), rot: Math.sin(t * 1.1) * 0.6 - 3 * u * Math.sign(o.look[0] - o.base.x), vignette: 0.35 + 0.2 * u};
}

/* ============================================== SHIFT PROGRESSION ============================================== */
/** /shift-progression — one number k (0 = start of the shift, 1 = the end) drives how worn the worker looks and moves
 *  across cuts: grime on clothes, sweat, slump, slower tempo, deeper breathing, rarer blinks. Use the SAME k for every
 *  shot of one moment (continuity) and only ever increase it through a video unless the script washes them. */
export function shiftProgression(k: number) {
  const u = clamp(k);
  return {grime: 0.75 * u, sweat: smooth((u - 0.25) / 0.6), slump: 10 * u, tempo: 1 - 0.22 * u, breath: 1 + 0.9 * u, blinkMin: 2.5 + 2 * u, blinkMax: 4 + 3 * u, sat: 1 - 0.25 * u};
}
/** Clothes take the dirt: shirt, trousers, shoes and accents mixed toward soot. Skin keeps its hue (dirt on skin = decals). */
export function withShift(L: Look, k: number, soot = '#2E261F'): Look {
  const g = shiftProgression(k).grime;
  const m = (c?: string, a = 1) => (c ? mixHex(c, soot, g * 0.42 * a) : c);
  return {...L, shirt: m(L.shirt)!, pants: m(L.pants)!, shoes: m(L.shoes, 0.6)!, accent: m(L.accent), accent2: m(L.accent2, 0.7), under: m(L.under, 0.8), skirt: m(L.skirt)};
}
function mixHex(a: string, b: string, t: number) {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Map of trigger commands → functions (animation-commands skill). */
export const COMMANDS = {
  '/walk-heavy': walkHeavy, '/crawl-tight': crawlTight, '/climb-ladder': climbLadder, '/brace-impact': braceImpact,
  '/exhausted-slump': exhaustedSlump, '/flinch-hazard': flinchHazard, '/swing-heavy-tool': swingHeavyTool,
  '/precision-craft': precisionCraft, '/haul-load': haulLoad, '/operate-lever-valve': operateLeverValve, '/pour-molten-liquid': pourMolten,
  '/cam-macro-hands': camMacroHands, '/cam-whip-cut': camWhipCut, '/cam-dolly-tension': camDollyTension, '/cam-pov-hazard': camPovHazard,
  '/shift-progression': shiftProgression,
} as const;

/* ============================================ projection helpers (for props) ============================================ */
/** Upper-body-frame point → the figure's local screen space (exactly the rig's lean + sway + turn). Scene coords =
 *  Human x/y + local × scale. Use it to put a prop where the command's geometry says it is. */
export function upperToLocal(L: Look, pose: Pose, p: V3, thetaDeg: number): [number, number] {
  const S = humanSkeleton(L), pel = pose.pelvis ?? [0, 0, 0];
  const la = ((pose.lean ?? 0) + (L.stoop ?? 0)) * DEG, sa = (pose.sway ?? 0) * DEG;
  const dy = p[1] - S.hipY;
  let y1 = dy * Math.cos(la); const z1 = p[2] - dy * Math.sin(la);
  const x1 = p[0] * Math.cos(sa) - y1 * Math.sin(sa); y1 = p[0] * Math.sin(sa) + y1 * Math.cos(sa);
  const X = x1 + pel[0], Y = y1 + S.hipY + pel[1], Z = z1 + pel[2];
  const th = thetaDeg * DEG;
  return [X * Math.cos(th) + Z * Math.sin(th), Y];
}
/** Butt and head of the swingHeavyTool haft in local screen space (the SAME pivot geometry the hands were placed on). */
export function haftPoints(L: Look, act: Act, thetaDeg: number) {
  const S = humanSkeleton(L), p = act.prop!, a = p.toolAngle * DEG;
  const at = (R: number): V3 => [p.pivX ?? 0, S.shoulderY + 0.17 * S.hh - Math.sin(a) * R * S.armLen, (p.pivZ ?? S.armLen * 0.05) + Math.cos(a) * R * S.armLen];
  return {butt: upperToLocal(L, act.pose, at(p.butt), thetaDeg), head: upperToLocal(L, act.pose, at(p.butt + p.haft), thetaDeg)};
}
