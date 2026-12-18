/* BodyTiming.ts — measured whole-body timing for TURNS and REACHES (mastery workstream 2, 2026-12-17; opt-in, new file).
   Numbers measured on CMU motion capture with tools/mocap_curves.py (doc: docs/research/MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md):

   TURN / LOOK ROUND (CMU 77_01 standing and looking around; 36_02 walking turns)
     · the eyes go first (a saccade, 0.05–0.1 s), then the head; the chest follows ≈ 0.08–0.17 s after the head and turns only
       about HALF as far (52 %); the hips follow ≈ 0.15 s after the head and turn ≈ 40 % — a look round is never one stiff piece
     · a big head turn (60–90°) takes ≈ 0.6–0.8 s
   REACH (CMU 15_06, 143_19, 13_10)
     · one reach to a new place: 0.6–0.9 s (on tiptoe / overhead ≈ 1.2 s); the speed curve is a bell with its peak at 0.47–0.58
       of the movement — the minimum-jerk shape (Flash & Hogan 1985; error vs the measured curve 0.26–0.28 RMS)
     · the shoulder rises with the arm (≈ 0.12 upper-arm lengths on a forward reach) — `arms: 'real'` on the rig does that
     · past ~72 % of arm's length the body leans / hinges toward it — Balance.reachLean

   Pure functions of time. The reverence guard (holy) slows them by 1.25 and never overshoots. */

import {minJerk} from './Mannerisms';

export type Vec2 = [number, number];

/** A look / turn toward `amount` (−1 … 1 in the rig's `turn` units) starting at `at` (s). Returns the eyes (`lookX`), the head
 *  (`turn`), the chest share and the hips share (0..1 of the head turn already done × the measured share) so a 3/4 body view
 *  (`widthK`, a body x shift, or a turned torso) can follow late and smaller. */
export function lookTurn(t: number, at: number, amount: number, o: {from?: number; dur?: number; holy?: boolean} = {}) {
  const from = o.from ?? 0, slow = o.holy ? 1.25 : 1;
  const big = Math.min(1, Math.abs(amount - from));
  const dur = (o.dur ?? 0.45 + 0.35 * big) * slow;        // ≈ 0.45 s small glance … 0.8 s big turn
  const eyes = minJerk((t - at) / (0.12 * slow));
  const head = minJerk((t - at - 0.05 * slow) / dur);
  const chest = minJerk((t - at - (0.05 + 0.12) * slow) / dur);
  const hips = minJerk((t - at - (0.05 + 0.15) * slow) / (dur * 1.1));
  const d = amount - from;
  return {
    lookX: Math.max(-1, Math.min(1, (from + d * eyes) * 1.2)),
    turn: from + d * head,
    chest: 0.52 * d * chest,      // share of the head turn the chest makes (measured 52 %)
    hips: 0.42 * d * hips,        // … and the hips (measured 42 %)
  };
}

/** How long a reach of `dist` rig units should take (measured: 0.6–0.9 s; overhead / tiptoe ≈ 1.2 s). */
export function reachDuration(dist: number, o: {overhead?: boolean; holy?: boolean} = {}) {
  const base = 0.5 + Math.min(0.4, dist / 600);
  return (o.overhead ? base + 0.3 : base) * (o.holy ? 1.25 : 1);
}

/** The hand of a reach from `a` to `b` starting at `at`: minimum jerk along a gently curved path (real hand paths are nearly
 *  straight — bow 6 % of the distance, away from the body), plus how far along it is (0..1). */
export function reachAt(t: number, at: number, a: Vec2, b: Vec2, o: {dur?: number; holy?: boolean; overhead?: boolean} = {}) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const dur = o.dur ?? reachDuration(len, o);
  const u = minJerk((t - at) / dur);
  const nx = len ? -(b[1] - a[1]) / len : 0, ny = len ? (b[0] - a[0]) / len : 0;
  const side = Math.sign((a[0] + b[0]) / 2) || 1, flip = nx * side >= 0 ? 1 : -1;
  const bow = Math.sin(Math.PI * u) * len * 0.06 * flip;
  return {hand: [a[0] + (b[0] - a[0]) * u + nx * bow, a[1] + (b[1] - a[1]) * u + ny * bow] as Vec2, u, dur};
}

/** Measured sit / stand numbers (CMU 143_18, normal chair; young adult). Our MotionLibrary sitDown 1.0 s / standFromSit 1.4 s
 *  include the settle and story pace; elders are slower (1.5–2.5 s in the clinic literature). */
export const SIT_STAND = {
  standHipRise: 0.36,           // s: seat-off → standing
  standTrunkLean: 12,           // deg forward, peaking ≈ 0.25 s BEFORE the hips finish rising
  sitHipDrop: 0.5,              // s: sitting down is slower (the legs brake)
  sitTrunkLean: 13,
  hipTravel: 0.33,              // m the hips travel
};
