/* CONTACT SOLVER — hands that STAY on what they touch, people who touch EACH OTHER (T3 secondary physics, 2026-12-18; opt-in).

   Owner complaints this targets: a hand on someone's shoulder that slides off or floats when either person moves; "two hands
   attached to each other"; hands through tables; the healed man lifted by a hand that doesn't meet his; leaders whose rope or
   hand pulls nothing. MotionLibrary 08 lists `embrace`, `give`, `receive` and says "contact points must be constrained" —
   this file is that constraint layer:

     toRig / toWorld      convert between a figure's rig units and the screen (feet point, scale, flip).
     clampToArm           keep a target inside the arm's real ring (≤ 189 from the shoulder, ≥ 97 — MotionLibrary rule 1).
     handOn               a hand pinned to a MOVING point on someone else (shoulder, wrist, back) with an eased approach,
                          a held contact, and a report when it is out of reach (then the FEET must move — FootLock).
     joinHands            two people holding hands: both arms solved together toward one shared point (the leader's arm
                          wins more), never two hands overlapping as one blob.
     leadByHand           a follower pulled along: their body lags the leader on a spring, the joined arms never stretch past
                          the two arms' span, and a `tension` (0..1) to straighten the arm and lean the follower forward.
     embraceTargets       where the hands go on the partner's back (near hand at the shoulder blade, far hand lower).
     liftPartner          "he took him by the right hand and lifted him up" (Acts 3:7): the lifter braces and leans back, the
                          partner rises through a sit → stand with his hand locked in the lifter's.
     onSurface            a hand / object resting ON a surface (never through it), with the press-in of arrival.
   Rig facts (Person.tsx / MotionLibrary.ts): shoulders at (±80·build, −405) (±94 with roundShoulders), arm 98 + 92,
   reach ≤ 189, ≥ 97; 400 rig units = 1 m; feet at (0, 0); +x = the viewer's right in the rig before `flip`. */
import {V2, clamp, lerp, smoother} from './SimCore';

export type Figure = {x: number; y: number; scale: number; flip?: boolean; build?: number; roundShoulders?: boolean};
export const ARM_REACH = 189, ARM_MIN = 97, SHOULDER_Y = -405;
export const shoulderOf = (f: Figure, side: 1 | -1): V2 => [side * (f.roundShoulders ? 94 : 80) * (f.build ?? 1), SHOULDER_Y];
/** world px → this figure's rig units (undoing its feet point, scale and mirror) */
export const toRig = (f: Figure, w: V2): V2 => [((w[0] - f.x) / f.scale) * (f.flip ? -1 : 1), (w[1] - f.y) / f.scale];
export const toWorld = (f: Figure, r: V2): V2 => [f.x + r[0] * f.scale * (f.flip ? -1 : 1), f.y + r[1] * f.scale];

/** Clamp a rig-unit hand target into the arm's ring around its shoulder. `slack` = how far it had to move (0 = reachable). */
export function clampToArm(f: Figure, side: 1 | -1, target: V2): {hand: V2; slack: number; reachable: boolean} {
  const S = shoulderOf(f, side), dx = target[0] - S[0], dy = target[1] - S[1], d = Math.hypot(dx, dy) || 1e-6;
  const dd = clamp(d, ARM_MIN, ARM_REACH - 1);
  const hand: V2 = [S[0] + (dx / d) * dd, S[1] + (dy / d) * dd];
  const slack = Math.abs(d - dd);
  return {hand, slack, reachable: slack < 2};
}

/** A hand going to — and then staying on — a moving point (world px, e.g. a partner's shoulder from toWorld(partner, …)).
 *  Before `tTouch` the hand travels from `from` (rig units) on an arc and SLOWS for the last part (precision, 04 G1);
 *  the contact frame is held (no overshoot into the body); after `tRelease` it leaves on an arc back to `from`.
 *  Returns the rig target for Person `hands`, plus `reachable`/`slack` so the scene can step the feet (FootLock) instead of
 *  stretching the arm. Pass the target BELOW the beard line for a shoulder (y ≈ −330, CLAUDE.md 2026-12-14). */
export function handOn(t: number, o: {me: (t: number) => Figure; side: 1 | -1; point: (t: number) => V2; from: V2; tTouch: number;
  approach?: number; tRelease?: number; leave?: number; bulge?: number}) {
  const me = o.me(t), ap = o.approach ?? 0.45;
  const onRig = toRig(me, o.point(t));
  const c = clampToArm(me, o.side, onRig);
  let u = clamp((t - (o.tTouch - ap)) / ap);
  if (o.tRelease !== undefined && t > o.tRelease) u = 1 - clamp((t - o.tRelease) / (o.leave ?? 0.4));
  // ease-out on the way in (fast start, gentle touch), a sideways bulge so the path is an arc, never a straight line
  const e = 1 - Math.pow(1 - smoother(u), 1.6);
  const b = (o.bulge ?? 0.15) * Math.sin(Math.PI * e);
  const dx = c.hand[0] - o.from[0], dy = c.hand[1] - o.from[1];
  const hand: V2 = [lerp(o.from[0], c.hand[0], e) - dy * b * 0.3, lerp(o.from[1], c.hand[1], e) + dx * b * 0.3];
  return {hand, contact: u >= 1, reachable: c.reachable, slack: c.slack};
}

/** Two people holding hands. Each figure's hand reaches toward one SHARED point; the point sits between their natural
 *  hand positions, weighted toward the leader (`lead` 0.5 = equal, 0.8 = the leader's arm stays near its own pose and the
 *  follower reaches). Both results are clamped to their own arm ring and re-balanced (4 passes) so they end at the SAME
 *  world point (± 1 px) whenever the two figures are close enough; `apart` = the remaining gap (> 0 → move the feet). */
export function joinHands(a: Figure, aSide: 1 | -1, aRest: V2, b: Figure, bSide: 1 | -1, bRest: V2, lead = 0.6) {
  let p: V2 = (() => { const wa = toWorld(a, aRest), wb = toWorld(b, bRest); return [lerp(wb[0], wa[0], lead), lerp(wb[1], wa[1], lead)]; })();
  let ha: V2 = aRest, hb: V2 = bRest;
  for (let k = 0; k < 4; k++) {
    ha = clampToArm(a, aSide, toRig(a, p)).hand; hb = clampToArm(b, bSide, toRig(b, p)).hand;
    const wa = toWorld(a, ha), wb = toWorld(b, hb);
    p = [lerp(wb[0], wa[0], lead), lerp(wb[1], wa[1], lead)];
  }
  const wa = toWorld(a, ha), wb = toWorld(b, hb);
  return {a: ha, b: hb, point: p, apart: Math.hypot(wa[0] - wb[0], wa[1] - wb[1])};
}

/** Leading someone by the hand (or by a rope with `span`): the follower's root x follows the leader's on a critically damped
 *  spring (natural lag ≈ `lag` s) but never falls farther behind than the joined arms allow (`span`, world px). Pure (windowed
 *  re-integration). `tension` 0..1 → straighten the follower's arm, lean him 0–6° toward the leader, lengthen his step. */
export function leadByHand(t: number, o: {leaderX: (t: number) => number; gap: number; span: number; lag?: number; fps?: number; window?: number}) {
  const fps = o.fps ?? 30, win = o.window ?? 3, sub = 4, dt = 1 / (fps * sub);
  const w = 2 * Math.PI / Math.max(0.1, (o.lag ?? 0.45) * 2.2);  // ζ = 1 spring whose response time ≈ lag
  const dirAt = (tt: number) => Math.sign(o.leaderX(tt + 0.05) - o.leaderX(tt - 0.05)) || 1;
  let tt = t - win, x = o.leaderX(tt) - dirAt(tt) * o.gap, v = 0;
  for (let i = 0; i < Math.round(win * fps * sub); i++) {
    tt = t - win + (i + 1) * dt;
    const goal = o.leaderX(tt) - dirAt(tt) * o.gap;
    const a = w * w * (goal - x) - 2 * w * v;
    v += a * dt; x += v * dt;
    const L = o.leaderX(tt), d = x - L;
    if (Math.abs(d) > o.span) { x = L + Math.sign(d) * o.span; v *= 0.5; }   // the arm is taut: he is dragged at the span
  }
  const d = Math.abs(x - o.leaderX(t));
  const tension = clamp((d - o.gap) / Math.max(1, o.span - o.gap));
  return {x, tension, lean: 6 * tension};
}

/** Embrace: hand targets for `me` on `partner`'s back (rig units of `me`): the near hand at the shoulder blade, the far hand
 *  lower on the back (MotionLibrary `embrace`), both clamped to reach. `closeness` 0..1 (0 = arms open in anticipation). */
export function embraceTargets(me: Figure, partner: Figure, closeness: number) {
  const towards = Math.sign(partner.x - me.x) || 1;
  // partner's back points (partner rig units → world): shoulder blade and mid-back on the side facing away from `me`
  const blade = toWorld(partner, [towards * -10 * (partner.flip ? -1 : 1), -360]);
  const lower = toWorld(partner, [towards * -10 * (partner.flip ? -1 : 1), -280]);
  const nearSide = (towards * (me.flip ? -1 : 1)) as 1 | -1;
  const open: V2 = [nearSide * 175, -330], openFar: V2 = [-nearSide * 170, -300];
  const near = clampToArm(me, nearSide, toRig(me, blade)).hand, far = clampToArm(me, (-nearSide) as 1 | -1, toRig(me, lower)).hand;
  const k = smoother(closeness);
  return {
    near: [lerp(open[0], near[0], k), lerp(open[1], near[1], k)] as V2,
    far: [lerp(openFar[0], far[0], k), lerp(openFar[1], far[1], k)] as V2,
    nearSide, lean: 4 * k, eyesClosed: k > 0.85 ? (k - 0.85) / 0.15 : 0,
  };
}

/** Lifting someone up by the hand (Acts 3:7; Christ raising Jairus' daughter / Peter's mother-in-law, Mark 1:31).
 *  Phases (s from `at`): 0–0.25 the lifter grips and BRACES (leans back 4–8°, knees soften), 0.25–1.2 the partner rises
 *  (smootherstep; his free hand pushes off), 1.2+ both settle. Returns 0..1 `rise` for the partner's sit/kneel → stand blend,
 *  the lifter's lean/knee drop, and how far the locked hands travel up (rig units of the lifter). */
export function liftPartner(t: number, o: {at: number; dur?: number; heavy?: boolean; holy?: boolean}) {
  const u = t - o.at, D = o.dur ?? (o.heavy ? 1.4 : 1.0);
  const brace = clamp(u / 0.25), rise = smoother((u - 0.25) / D), settle = clamp((u - 0.25 - D) / 0.4);
  const leanMax = (o.heavy ? 8 : 5) * (o.holy ? 0.6 : 1);
  return {
    rise,
    lifterLean: -leanMax * smoother(brace) * (1 - settle),       // leans BACK against the partner's weight (counter-lean)
    lifterKnee: (o.heavy ? 18 : 8) * Math.sin(Math.PI * clamp(u / (0.25 + D))) * (o.holy ? 0.5 : 1),
    handsUp: 120 * rise,                                         // the joined hands travel up with the partner's chest
    gripping: u >= 0 && settle < 1,
  };
}

/** Keep a point ON a surface (a hand on a table, a cup on an altar): never below `surfaceY` (y grows down) except, on arrival,
 *  a 2-frame press-in of `press` px (flesh/cloth giving a little) that eases back to the surface — the contact reads as weight, not as a sticker. */
export function onSurface(t: number, p: V2, surfaceY: number, o: {tArrive?: number; press?: number; fps?: number} = {}): V2 {
  let y = Math.min(p[1], surfaceY);
  if (o.tArrive !== undefined) {
    const f = (t - o.tArrive) * (o.fps ?? 30);
    if (f >= 0 && y >= surfaceY - 0.5) y = surfaceY + (o.press ?? 1.5) * (f < 2 ? f / 2 : Math.exp(-(f - 2) * 0.6));
  }
  return [p[0], y];
}
