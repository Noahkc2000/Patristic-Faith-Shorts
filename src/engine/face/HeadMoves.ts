/* =====================================================================================================================
   HeadMoves — small head actions on a clock: nods, a double nod, a tilt, a slow "no", a bowed head, a lift, a turn away
   (Ultra T11, 2026-12-19). Pure functions of time. OPT-IN: used by FaceLife's `head` list and by Conversation.ts.

   PLAIN WORDS: a listener's nod, the bowed head of shame and the lifted head of hope are part of the FACE performance —
   they must start and stop with it. Before this, nods only existed inside the FacePerformance presets, so a face driven by
   the muscle layer (AUFace) had no way to nod.

   THE NUMBERS
   • A nod is DOWN first, fast, then back up slower with a small overshoot: ~0.13 s down, ~0.3 s up (whole nod 0.4–0.5 s).
     Listener nods are small: 3–6° (Hadar, Steiner & Rose 1985: most conversational head moves are under 5°).
   • A double nod: the second dip is ~60 % of the first, 0.32 s later.
   • A bowed head (shame, reverence, grief) goes down over 0.5–0.8 s and STAYS until the next cue; it never snaps.
   • A head shake is slow and small on this channel (never on holy figures: they answer with stillness).
   • Units match the rig: pitch + = chin down (0.1 ≈ 4°), tilt in degrees, turn in rig units (0.1 ≈ 5°).
   ===================================================================================================================== */
import {clamp, flowCurve, smoothstep} from './faceMath';

export type HeadMove = 'nod' | 'nods' | 'tilt' | 'shake' | 'bow' | 'lift' | 'away' | 'level';
/** [seconds, move, amount 0..1.5 (default 1), side −1 | 1 for tilt / away] */
export type HeadCue = [number, HeadMove, number?, (-1 | 1)?];
export type HeadFrame = {pitch: number; tilt: number; turn: number};

const dip = (u: number) => {
  // 0..1 over the nod: fast down (30 %), slower up with a 6 % overshoot
  if (u <= 0 || u >= 1) return 0;
  if (u < 0.3) return Math.sin((u / 0.3) * Math.PI / 2) ** 2;
  const v = (u - 0.3) / 0.7;
  return (1 - smoothstep(v)) - 0.06 * Math.sin(Math.PI * v) * (v > 0.5 ? 1 : 0.3);
};

/** the held moves (bow, lift, away, tilt, level) ease from the previous held value to the new one */
const HOLD: Record<string, (k: number, side: number) => HeadFrame> = {
  bow: (k) => ({pitch: 0.42 * k, tilt: 0, turn: 0}),
  lift: (k) => ({pitch: -0.2 * k, tilt: 0, turn: 0}),
  // away = the face turns from the other person TOWARD the camera (turn is facing-relative, so minus), so we still read it
  away: (k, s) => ({pitch: 0.22 * k, tilt: -4 * k * s, turn: -0.3 * k}),
  tilt: (k, s) => ({pitch: 0, tilt: 5 * k * s, turn: 0}),
  level: () => ({pitch: 0, tilt: 0, turn: 0}),
};
const HOLD_T: Record<string, number> = {bow: 0.7, lift: 0.5, away: 0.6, tilt: 0.45, level: 0.6};

export function headMovesAt(cues: HeadCue[], t: number, o: {holy?: boolean; style?: {tempo: number; antic: number; over: number}} = {}): HeadFrame {
  const holy = !!o.holy, st = o.style;       // `style` (opt-in, life engine 2026-12-25): this person's own tempo, wind-up and overshoot
  let pitch = 0, tilt = 0, turn = 0;
  // 1. held moves: blend from the previous hold into the current one
  const holds = cues.filter((c) => c[1] in HOLD).sort((a, b) => a[0] - b[0]);
  let prev: HeadFrame = {pitch: 0, tilt: 0, turn: 0};
  if (st) {
    // moves add up: a new one that comes in the middle of the last never stops it
    let from: HeadFrame = {pitch: 0, tilt: 0, turn: 0};
    for (const c of holds) {
      if (c[0] > t) break;
      const target = HOLD[c[1]]((c[2] ?? 1) * (holy ? 0.7 : 1), c[3] ?? 1);
      const u = (t - c[0]) / ((HOLD_T[c[1]] * (holy ? 1.9 : 1.25)) / st.tempo);
      const k = u >= 1 ? 1 : flowCurve(u, holy ? 0 : st.antic, holy ? Math.min(0.03, st.over) : st.over);
      prev = {pitch: prev.pitch + (target.pitch - from.pitch) * k, tilt: prev.tilt + (target.tilt - from.tilt) * k, turn: prev.turn + (target.turn - from.turn) * k};
      from = target;
    }
  } else
  for (const c of holds) {
    if (c[0] > t) break;
    const k = (c[2] ?? 1) * (holy ? 0.7 : 1);
    const target = HOLD[c[1]](k, c[3] ?? 1);
    const u = smoothstep((t - c[0]) / (HOLD_T[c[1]] * (holy ? 1.3 : 1)));
    prev = {pitch: prev.pitch + (target.pitch - prev.pitch) * u, tilt: prev.tilt + (target.tilt - prev.tilt) * u, turn: prev.turn + (target.turn - prev.turn) * u};
  }
  pitch += prev.pitch; tilt += prev.tilt; turn += prev.turn;
  // 2. short moves ride on top
  for (const c of cues) {
    const k = (c[2] ?? 1) * (holy ? 0.6 : 1), dt = (t - c[0]) * (st ? st.tempo : 1);
    if (dt <= 0 || dt > 2) continue;
    if (c[1] === 'nod') pitch += 0.12 * k * dip(dt / (holy ? 0.6 : 0.46));
    else if (c[1] === 'nods') pitch += 0.12 * k * (dip(dt / 0.42) + 0.6 * dip((dt - 0.32) / 0.42));
    else if (c[1] === 'shake' && !holy) {
      const u = clamp(dt / 1.1);
      turn += 0.1 * k * Math.sin(u * Math.PI * 3) * (1 - u) * (c[3] ?? 1);
    }
  }
  return {pitch, tilt, turn};
}
