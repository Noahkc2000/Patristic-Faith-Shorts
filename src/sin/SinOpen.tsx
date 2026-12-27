/* THE OPENING of "sin": shots 1 to 3 (0 to CUT[4], 9.77 s). Brief: docs/sin/build_brief.md, section 3. PRIORITY ONE.
   Three versions of the first-second event, one prop:
     B (the pick)  frame 0 holds Eve's face, her hand and the fruit. The hand is already rising out of the leaves; it stops an
                   inch from the fruit at 0.85 s while the branch still sways. 2.0 s her eyes go UP to the rays (the light on
                   her face grows); 3.0 s they come back to the fruit.
     A             the same reach with NO face: only the hand and the fruit.
     C             B's framing; the first half second is her eyes (to the rays and back), the hand starts at 0.5 s.
   Line 1 is the voice ALONE. No garden air is laid here: sound belongs to the later sound step.
   The reach is an honest flash-forward: shot 15 finishes it and shot 41 runs into frame 0. Both reuse what is exported here:
   reachK (how far the hand is, by time), OpenReach (the whole frame-0 picture at any time, negative too), HandShot. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {HookHeadline} from '../engine/HookHeadline';
import {KeyWord, LampCaptions, VerseCard} from '../engine/words/WordsKit';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {drawTrueHand, handGeometry, poseAt, type AnyHandKind, type HandOpts, type HandPose3} from '../characters/HandModel';
import {CUT, at, tlS, wordsS} from './sinTimes';
import {BODY, EVE_BODY, EVE_SKIN, EVE_SKIN_SHADE, Eve, FIT, handAt, rigToPx} from './SinCast';
import {BRANCH_TIP, EVE_AT_TREE, FRUIT, Fruit, FruitBranch, INK, LeafCover, OvalLeaf, Rays, SinP3, SinStage, branchPose, c01, ease, gardenLook, lerp, place} from './SinWorld';

/** D (the pick since the coordinator's look of 2026-12-26): frame 0 is the hand and the fruit alone (A's picture, the hand
    RISING to the fruit from below, not sliding along its own forearm); her face comes at the first cut, the close hand after it. */
export type OpenV = 'A' | 'B' | 'C' | 'D';
const FPS = 30;
/** the moments of shot 1 (seconds) */
export const T_STOP = 0.85, T_UP = 2.0, T_BACK = 3.0;
/** the hand starts up out of the leaves this long BEFORE frame 0 (shot 41 is that stretch) */
export const REACH_LEAD = 0.8;
const sm = (a: number, b: number, x: number) => ease((x - a) / (b - a));
/** HOW FAR THE HAND IS on its way from under the leaves (0) to an inch from the fruit (1), at `t` seconds (negative = before
    frame 0, for shot 41). Version B: it is past halfway and at full speed on frame 0 and stops at 0.85 s. */
export const reachK = (t: number, v: OpenV = 'B') => {
  if (v === 'C') return sm(0.5, 1.45, t);
  // half way and moving on frame 0; it slows as it nears the fruit (she is not sure) and stops at 0.85 s
  if (t <= 0) return 0.58 * Math.pow(c01(1 + t / REACH_LEAD), 1.6);
  return 0.58 + 0.42 * (1 - Math.pow(1 - c01(t / T_STOP), 2.2));
};
/** the branch she brushed: degrees of sway, dying away (never still before the cut) */
export const swayAt = (t: number) => 4.4 * Math.exp(-Math.max(0, t + 0.2) / 2.4) * Math.sin(6.9 * (t + 0.2) + 0.6) + 0.5 * Math.sin(t * 1.3);
export const swingAt = (t: number) => 10 * Math.exp(-Math.max(0, t + 0.2) / 2.6) * Math.sin(5.4 * (t + 0.2) + 1.9) + 0.8 * Math.sin(t * 1.1 + 1);
/** Eve's eye height at the tree (m) */
const EYE_H = (-BODY.eyes / 400) * EVE_BODY.heightK;
/** THE FRAME-0 CAMERA: her eyes at y 650, her face centred near x 700, the picture 2.05 m high (px per metre 937: her face
    about 415 px wide, the fruit 140 px, the hand about 150 px). The brief's 2.4 m left the hand and the fruit small.
    It drifts a hand's width to the left over the shot (the garden behind her slides; she is not pushed in on). */
export const openCam = (t: number, eyeY = 650): Cam3 => {
  const a = frameExact(0, [EVE_AT_TREE[0], EYE_H, EVE_AT_TREE[2]], 2.05, eyeY, 0, 0, 34, 700) as Cam3, d = 0.07 * ease(c01((t + REACH_LEAD) / 4.7));
  return {pos: [a.pos[0] - d, a.pos[1], a.pos[2]], target: [a.target[0] - d * 0.45, a.target[1], a.target[2]], fov: a.fov};
};
type Pt = [number, number];
/** the reaching hand, the same in the wide picture and close: the rig's ball grip, open for a fruit it has not yet touched,
    seen from the thumb's side (fingers lead, the thumb under them) */
export const REACH_HAND = {kind: 'ball' as const, roll: 44};
/** the elbow of an arm from shoulder S to wrist W (px), upper arm U and forearm F long; `side` picks the bend */
const elbowIK = (S: Pt, W: Pt, U: number, F: number, side: 1 | -1): Pt => {
  const dx = W[0] - S[0], dy = W[1] - S[1], d0 = Math.hypot(dx, dy) || 1, D = Math.min(d0, (U + F) * 0.999), ux = dx / d0, uy = dy / d0;
  const a = (U * U - F * F + D * D) / (2 * D), h = Math.sqrt(Math.max(0, U * U - a * a));
  return [S[0] + ux * a - uy * h * side, S[1] + uy * a + ux * h * side];
};
/** ONE ARM, drawn the same in the wide picture and close: skin from the shoulder to the wrist as ONE soft tapering shape (no
    joint lines; the elbow is a soft bend, the forearm swells a little below it), a shade on its under side and a lighter
    line on the side of the light. S, E, W: shoulder, elbow, wrist (px). ws, we, ww: half widths there. The hand is drawn
    after it by the caller with the rig's own hand model (TrueHand) and the same ink width. */
const ReachArm: React.FC<{id: string; S: Pt; E: Pt; W: Pt; ws: number; we: number; ww: number; ink: number; lit?: number; /** degrees: where the hand's fingers point. The arm's end turns into that line, so the hand's wrist joins it with no step */ hand?: number}> = ({id, S, E, W, ws, we, ww, ink, lit = 0.6, hand}) => {
  const hA: Pt | null = hand === undefined ? null : [Math.cos((hand * Math.PI) / 180), Math.sin((hand * Math.PI) / 180)];
  const C: Pt = [2 * E[0] - (S[0] + W[0]) / 2, 2 * E[1] - (S[1] + W[1]) / 2], N = 24, a: string[] = [], b: string[] = [], rim: number[][] = [];
  let mid: [number, number, number, number] = [E[0], E[1], 0, -1];
  for (let i = 0; i <= N; i++) {
    const u = i / N, v = 1 - u, x = v * v * S[0] + 2 * u * v * C[0] + u * u * W[0], y = v * v * S[1] + 2 * u * v * C[1] + u * u * W[1];
    const dx = 2 * v * (C[0] - S[0]) + 2 * u * (W[0] - C[0]), dy = 2 * v * (C[1] - S[1]) + 2 * u * (W[1] - C[1]), dl = Math.hypot(dx, dy) || 1, n0x = -dy / dl, n0y = dx / dl;
    let nx = n0x, ny = n0y, mit = 1;
    if (i === N && hA) { const bx = n0x - hA[1], by = n0y + hA[0], bl = Math.hypot(bx, by) || 1; nx = bx / bl; ny = by / bl; mit = 1 / Math.max(0.8, nx * n0x + ny * n0y); }
    const hw = mit * ((u < 0.5 ? lerp(ws, we, ease(u / 0.5)) : lerp(we, ww, ease((u - 0.5) / 0.5))) + we * 0.1 * Math.sin(Math.PI * c01((u - 0.5) / 0.4)));
    a.push(`${(x + nx * hw).toFixed(1)} ${(y + ny * hw).toFixed(1)}`); b.unshift(`${(x - nx * hw).toFixed(1)} ${(y - ny * hw).toFixed(1)}`);
    if (u > 0.1 && u < 0.9) rim.push([x, y, nx, ny, hw]);
    if (i === N / 2) mid = [x, y, nx, ny];
    // the arm runs on a little way UNDER the heel of the hand, so no gap can open at the wrist when the hand is turned
    if (i === N) { const ex = ink + 6, tx = hA ? hA[0] : dx / dl, ty = hA ? hA[1] : dy / dl, mx = hA ? -hA[1] : nx, my = hA ? hA[0] : ny, h1 = hw / mit; a.push(`${(x + tx * ex + mx * h1).toFixed(1)} ${(y + ty * ex + my * h1).toFixed(1)}`); b.unshift(`${(x + tx * ex - mx * h1).toFixed(1)} ${(y + ty * ex - my * h1).toFixed(1)}`); }
  }
  // the light is upper right in this video (the rays): shadows fall down and a little to the left
  const sg = mid[2] * FLESH_DOWN[0] + mid[3] * FLESH_DOWN[1] >= 0 ? 1 : -1;
  const rimD = rim.map((q) => `${(q[0] - sg * q[2] * q[4] * 0.52).toFixed(1)} ${(q[1] - sg * q[3] * q[4] * 0.52).toFixed(1)}`);
  return (
    <g>
      {/* the flesh look's own shading: one shadow tone (#3A1A0A at 0.2, as on the rig's bare arm and hand) on the side away from the light */}
      <defs><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={mid[0] - sg * mid[2] * we} y1={mid[1] - sg * mid[3] * we} x2={mid[0] + sg * mid[2] * we} y2={mid[1] + sg * mid[3] * we}><stop offset="0" stopColor="#3A1A0A" stopOpacity={0} /><stop offset="0.56" stopColor="#3A1A0A" stopOpacity={0} /><stop offset="0.72" stopColor="#3A1A0A" stopOpacity={0.2} /><stop offset="1" stopColor="#3A1A0A" stopOpacity={0.2} /></linearGradient></defs>
      <path d={`M ${a.join(' L ')} L ${b.join(' L ')} Z`} fill={EVE_SKIN} />
      <path d={`M ${a.join(' L ')} L ${b.join(' L ')} Z`} fill={`url(#${id}g)`} />
      {/* only the two SIDES carry the outline: no line across the wrist and no corner at its end (the hand's own wrist joins on) */}
      <path d={`M ${a.join(' L ')} M ${b.join(' L ')}`} fill="none" stroke={INK} strokeWidth={ink} strokeLinejoin="round" strokeLinecap="butt" />
      <path d={`M ${rimD.join(' L ')}`} fill="none" stroke={LIT_SKIN} strokeWidth={ink * 0.9} strokeLinecap="round" strokeLinejoin="round" opacity={0.55 * lit} />
    </g>
  );
};
/** where shadows fall on the screen in this video: down and a little LEFT (the rays come from the upper right) */
const FLESH_DOWN: Pt = [-0.3, 0.954];
/** THE HAND of the reach, wide and close: the rig's own hand model with the FLESH look (skill real-hands, section 2:
    dark-skin lines between the fingers, a shadow tone, knuckles and creases, slim fingers, the thinner outline) and the
    wrist joined to OUR forearm: no line across it. `ang` = where the fingers point (degrees), `wristW` = the forearm's
    half width at the wrist, `ink` = the ARM's outline (the hand's own is 0.8 of it). */
const reachPose = (kind: AnyHandKind, t: number, opts: HandOpts, L: number, seed = 12): HandPose3 => poseAt(kind, t, seed, false, false, opts, opts.gripD ? opts.gripD / L : undefined, 1.16);
/** where the four fingertips are, seen from the wrist, in the hand's own drawing: `phi` degrees off the hand's axis (already
    turned for `side`) and `dist` px. The reach uses it so the FINGERTIPS lie on the line from the wrist to the fruit. */
const tipsOf = (pose: HandPose3, L: number, side: 1 | -1): {phi: number; dist: number} => {
  const tp = handGeometry(pose).tips.slice(0, 4), mx = tp.reduce((q, v) => q + v[0], 0) / 4, my = (tp.reduce((q, v) => q + v[1], 0) / 4) * side;
  return {phi: (Math.atan2(my, mx) * 180) / Math.PI, dist: Math.hypot(mx, my) * L};
};
/** what the hand DOES on top of its held shape: `dx`, `dy` (hand lengths, px of the picture: + = right, + = down) move the wrist,
    `ang` turns the hand in the wrist (degrees, + = the fingertips lift), `roll` turns the forearm, `fing` curls each finger
    (degrees, index to little), `thumb` closes the thumb, `puff` = degrees the fruit swings from the air the hand moves. */
export type HandAct = {dx: number; dy: number; ang: number; roll: number; fing: [number, number, number, number]; thumb: number; puff: number};
/** THE WANTING AND THE DOUBT (fresh eyes of draft 4, F23). `want` and `shy`: 0..1 by time. Wanting, the hand creeps up and the
    fingers come in round the fruit, an inch off it and never on it; in doubt it sinks and the fingers draw in, the little finger
    first, each a little late and a different amount. `puffs`: [when, degrees], each one dies away.
    `drop`: how far it sinks (hand lengths). */
const handAct = (t: number, want: (t: number) => number, shy: (t: number) => number, puffs: [number, number][], drop = 0.13): HandAct => {
  const w = want(t), y = shy(t), late = [0.1, 0.06, 0.03, 0], open = [0, 0.05, 0.09, 0.15];
  return {
    dx: -0.006 * w + 0.045 * y, dy: -0.06 * w + drop * y, ang: 1.4 * want(t - 0.05) - 7 * shy(t + 0.03), roll: 9 * want(t - 0.08) - 11 * y,
    fing: [8, 7, 11, 15].map((a, i) => a * want(t - open[i]) + [52, 60, 70, 80][i] * shy(t - late[i]) + 1.6 * Math.sin(t * (1.9 + i * 0.35) + i * 1.9)) as HandAct['fing'],
    thumb: 7 * want(t - 0.12) + 20 * shy(t - 0.07), puff: puffs.reduce((q, [t0, a]) => q + (t > t0 ? a * Math.exp(-(t - t0) / 0.75) * Math.sin(5.6 * (t - t0)) : 0), 0),
  };
};
const FleshHand: React.FC<{thumb?: number; x: number; y: number; ang: number; side: 1 | -1; kind: AnyHandKind; t: number; L: number; ink: number; wristW: number; opts: HandOpts; uid: string; seed?: number}> = ({x, y, ang, side, kind, t, L, ink, wristW, opts, uid, seed = 12, thumb = 0}) => {
  const a = (ang * Math.PI) / 180, down: Pt = [FLESH_DOWN[0] * Math.cos(a) + FLESH_DOWN[1] * Math.sin(a), (-FLESH_DOWN[0] * Math.sin(a) + FLESH_DOWN[1] * Math.cos(a)) * side];
  const pose0 = reachPose(kind, t, opts, L, seed), pose: HandPose3 = thumb ? {...pose0, th: {...pose0.th, mcp: pose0.th.mcp + 0.6 * thumb, ip: pose0.th.ip + thumb}} : pose0;
  const d = drawTrueHand(pose, {skin: EVE_SKIN, shade: EVE_SKIN_SHADE, ink: INK, L, inkW: ink, innerW: Math.max(1.6, ink * 0.4), uid, flesh: {down, wrist: {back: 0, w: wristW, ink: ink * 0.5, at: [0, 0]}}}, false, 'h');
  return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(2)}) scale(1 ${side})`}>{d.back}{d.front}</g>;
};
/** skin where the light lies on it: the same hue, only lighter */
const LIT_SKIN = '#D2A27A';
const unit = (x: number, y: number): Pt => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };

/** THE FRAME-0 PICTURE at any time `t` (seconds from frame 0; negative for shot 41; shot 15 passes its own `reach`, `gaze`).
    Eve behind the leaves from the collarbone down, the branch with the one fruit, the rays from the top right.
    `reach` 0..1 overrides the hand; `eyes` 'fruit' | 'rays' | [lookX, lookY] overrides her look; `lightK` 0..1 the rays. */
export const OpenReach: React.FC<{t: number; v?: OpenV; reach?: number; eyes?: 'fruit' | 'rays' | Pt; lightK?: number; fruit?: boolean; cam?: Cam3; seed?: string; children?: React.ReactNode; top?: React.ReactNode}> = ({t, v = 'B', reach, eyes, lightK, fruit = true, cam: camIn, seed = 'open1', children, top}) => {
  const look = gardenLook('dawn'), cam = camIn ?? openCam(t), pose = branchPose(cam, swayAt(t), swingAt(t)), rest = branchPose(cam, 0, 0);
  const k = reach ?? reachK(t, v);
  // the eyes: on the fruit; at 2.0 s up to the rays; at 3.0 s back (C: a quick look to the rays and back before the hand starts)
  const up = eyes === 'rays' ? 1 : eyes === 'fruit' || Array.isArray(eyes) ? 0 : v === 'C' ? Math.max(sm(0.06, 0.2, t) * (1 - sm(0.34, 0.5, t)), sm(T_UP, T_UP + 0.14, t) * (1 - sm(T_BACK, T_BACK + 0.14, t))) : sm(T_UP, T_UP + 0.14, t) * (1 - sm(T_BACK, T_BACK + 0.14, t));
  const headUp = eyes === 'rays' ? 1 : eyes ? 0 : v === 'C' ? Math.max(sm(0.08, 0.3, t) * (1 - sm(0.36, 0.6, t)) * 0.5, sm(T_UP + 0.03, T_UP + 0.42, t) * (1 - sm(T_BACK + 0.03, T_BACK + 0.4, t))) : sm(T_UP + 0.03, T_UP + 0.42, t) * (1 - sm(T_BACK + 0.03, T_BACK + 0.4, t));
  // the stop shows on her face (version B and A's hidden face alike): the eyes drop from the fruit to her own hand, the lids
  // lower, the head draws back a little; by 1.6 s the eyes are on the fruit again
  const doubt = eyes || v === 'C' ? 0 : sm(T_STOP - 0.08, T_STOP + 0.12, t) * (1 - sm(1.35, 1.65, t));
  const lx = Array.isArray(eyes) ? eyes[0] : lerp(-0.85, 0.62, up) + 0.25 * doubt, ly = Array.isArray(eyes) ? eyes[1] : lerp(-0.5, -0.95, up) + 0.5 * doubt;
  const grow = lightK ?? 0.45 + 0.55 * (eyes ? 0 : sm(T_UP, T_UP + 0.6, t) * (1 - 0.5 * sm(T_BACK, T_BACK + 0.5, t)));
  // after the stop: the fingers draw in a little (she holds back), and the hand keeps a living float
  const held = sm(T_STOP + 0.25, T_STOP + 0.7, t), float: Pt = [Math.sin(t * 1.7) * 2.2 * held, Math.sin(t * 2.3 + 1) * 2.6 * held];
  const glow = c01((grow - 0.45) / 0.55);
  const people: SinP3[] = [
    {id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true, draw: () => <FruitBranch pose={pose} look={look} t={t} fruit={fruit} lit={0.7 + 0.3 * grow} id="ofb" />},
    {id: 'eve', pos: EVE_AT_TREE, height: 1.8 * EVE_BODY.heightK, dim: 0.3 - 0.22 * glow, draw: (p) => {
      // HER RIGHT ARM is drawn here (ReachArm), not by the rig: the rig's bare arm has joint lines and stands its hand
      // upright. The rig's own arm hangs under the leaves. The arm ends nearly straight, the hand carries the forearm's
      // line and its fingers lead toward the fruit; the fingertips stop an inch short.
      const k1 = p.scale * FIT * EVE_BODY.heightK, Lh = 62 * k1 * 1.2, U = 111 * k1, F = 95 * k1, r = rest.r, gap = 44 /* from the fruit's own edge to the MIDDLE of the four fingertips: about 30 px of clear air to the nearest one */, lag = branchPose(cam, swayAt(t - 0.04), swingAt(t - 0.04)).fruit, fr: Pt = [lag[0], lag[1]];   // she reaches for the fruit where it IS: it still swings a little
      const shut = 1 - sm(0.6, 0.97, k);   // a rising hand hangs curled (little finger most); it opens toward the fruit as it nears
      const hopts: HandOpts = {roll: REACH_HAND.roll, gripD: 2 * r * lerp(1.25, 1.08, k), slender: true, curl: [3 + 8 * held + 14 * shut, 5 + 9 * held + 20 * shut, 7 + 11 * held + 27 * shut, 9 + 13 * held + 34 * shut]}, tips = tipsOf(reachPose(REACH_HAND.kind, t, hopts, Lh), Lh, -1), hr = tips.dist;
      const sh0 = rigToPx(p, [-84, -405], EVE_BODY.heightK), d = unit(sh0[0] - fr[0], sh0[1] - fr[1]);
      // the shoulder gives a little with the reach (it is under the leaves): the pivot sits where the arm ends nearly straight
      const S: Pt = [fr[0] + d[0] * (r + gap + hr + 0.99 * (U + F)), fr[1] + d[1] * (r + gap + hr + 0.99 * (U + F))];
      const end: Pt = [fr[0] + d[0] * (r + gap + hr + 0.05 * Lh * held), fr[1] + d[1] * (r + gap + hr + 0.05 * Lh * held)], st: Pt = [S[0] - 0.3 * Lh, S[1] + 1.15 * Lh], cc: Pt = [S[0] - 1.05 * Lh, S[1] - 0.7 * Lh], v = 1 - k;
      const tr = held * 0.012 * Lh, W: Pt = [v * v * st[0] + 2 * k * v * cc[0] + k * k * end[0] + float[0] + Math.sin(t * 23) * tr * 0.5, v * v * st[1] + 2 * k * v * cc[1] + k * k * end[1] + float[1] + Math.sin(t * 29 + 1) * tr];
      const E = elbowIK(S, W, U, F, -1), fd = unit(W[0] - E[0], W[1] - E[1]), tf = unit(fr[0] - W[0], fr[1] - W[1]), q = 0.3 + 0.6 * k, aim = unit(fd[0] * (1 - q) + tf[0] * q, fd[1] * (1 - q) + tf[1] * q);
      const ink = Math.max(5, Math.min(8.5, Lh * 0.062)), handAng = (Math.atan2(aim[1], aim[0]) * 180) / Math.PI - tips.phi * (0.35 + 0.65 * k);
      // (her head stays on ONE side of the front: nearer than 0.12 the rig changes her nose from a line to a dot, F6; the EYES go to the rays)
      return (
        <g>
          <Eve state="bare" {...p} t={t + 3} seed={12} turn={lerp(-0.36, -0.2, headUp)} pitch={lerp(-0.18, -0.34, headUp) + 0.1 * doubt} eyesClosed={0.12 * doubt} headOffset={[5 * doubt, 3 * doubt]} tilt={lerp(-4, 1.5, headUp)} aim={[-lx, ly]}
            acting={[[0, 'wonder', 0.5], [T_STOP + 2.8, 'concern', 0.7], [T_UP + 2.85, 'wonder', 0.6], [T_BACK + 2.85, 'concern', 0.7]]} hairRim={0.55 + 0.45 * glow} hands={{l: [-98, -214], r: [98, -214]}} />
          <ReachArm id="ora" S={S} E={E} W={W} ws={0.25 * Lh} we={0.2 * Lh} ww={0.158 * Lh} ink={ink} lit={0.55 + 0.45 * glow} hand={handAng} />
          <FleshHand x={W[0]} y={W[1]} ang={handAng} side={-1} kind={REACH_HAND.kind} t={t} L={Lh} ink={ink} wristW={0.158 * Lh} uid="orh" opts={hopts} />
        </g>
      );
    }},
  ];
  // this close shot keeps its cover just under her chin (the draft 2 line): with the lower line of the other shots the rig's own shoulders showed here as ball joints with skin over her hair
  const pe = place(cam, EVE_AT_TREE), line = pe.y - 446 * pe.scale * EVE_BODY.heightK;
  // the bush: level under her chin, higher and uneven away from her
  const bushTop = (x: number) => line - c01((Math.abs(x - pe.x) - 250) / 190) * (40 + 26 * Math.sin(x * 0.013 + 1));
  // one leaf shaken loose by the branch she brushed: it lets go at 0.95 s and rocks down into the leaves (life between 1 and 2.4 s)
  const fu = c01((t - 0.95) / 1.5), fy = lerp(rest.tip[1] - 0.05 * rest.s, line + 20, fu * fu * 0.55 + fu * 0.45), fx = rest.tip[0] - 0.2 * rest.s + Math.sin(fu * 9.5) * 26 * (0.4 + 0.6 * fu) + 16 * fu;
  const fall = t > 0.95 && fu < 1 ? <OvalLeaf x={fx} y={fy} L={0.17 * rest.s} rot={150 + Math.cos(fu * 9.5) * 52} fill={look.cover[2]} vein={look.rim} ink={4.5} w={0.3 + 0.14 * Math.abs(Math.sin(fu * 9.5))} /> : null;
  // THE RAYS, in the picture from frame 0: broad shafts from the upper right that cross the sky and the dark crown behind her
  // and lie on the bush in front of her. At her glance (2.0 s) they brighten and one more shaft opens.
  const rx = pe.x - 170, ry = line + 120, ra = 27, lowX = rx - (1820 - ry) * Math.tan((ra * Math.PI) / 180);
  return (
    <SinStage t={t} cam={cam} look={look} seed={seed} close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      ground={<>
        <Rays id="or1" x={rx} y={ry} ang={ra} w={640} n={5} k={0.8 + 0.2 * glow} t={t} look={look} color="#FFFBE8" blur={15} />
        <Rays id="or3" x={rx + 230} y={ry} ang={ra} w={190} n={1} k={0.9 * glow} t={t} look={look} color="#FFFFFF" />
      </>}
      over={<>
        {fall}
        <LeafCover id="olc" top={bushTop} look={look} t={t} leaf={0.2 * pe.ppm} rise={30 * pe.scale} calm={[1080, 1330]} seed={2} lit={0.8 + 0.2 * glow} lift={0.85} sprigs={[36, 150, 1010, 1072]} />
        <Rays id="or2" x={lowX} y={1820} ang={ra} w={600} n={4} k={0.22 + 0.2 * glow} t={t} look={look} clip={[-60, line + 30, 1140, 1980]} blur={30} />
      </>} top={top}>{children}</SinStage>
  );
};

/* ------------------------------------------------------------------------------------------------ the hand, close */
/** the camera of the close hand: from just beside her face, looking past the fruit into the garden. `dist` metres. */
export const handCam = (dist: number, sx = 0.07, sy = -0.2): Cam3 => ({pos: [FRUIT[0] - 0.1 + sx, FRUIT[1] - 0.02 + sy, FRUIT[2] + dist], target: [FRUIT[0] + sx, FRUIT[1] + sy, FRUIT[2]], fov: 34});
/** CLOSE ON THE SAME HAND AND THE FRUIT, no face (shot 2; version A's frame 0). The hand is drawn here with the rig's own
    hand model in Eve's skin, the forearm coming up from the lower right as her arm does in the wide picture.
    `k` 0..1 the reach (1 = an inch short); `back` px the fingers have drawn back; `curl` 0..1; `turnLeaf` 0..1. */
export const HandShot: React.FC<{t: number; /** the hand's own acting on top of all this (none = the held hand) */ act?: HandAct; k?: number; /** px the hand is still BELOW its place under the fruit (it rises; the forearm lies flatter while it is low) */ rise?: number; /** metres the camera looks below the fruit (the fruit sits higher in the picture when this is more negative) */ sy?: number; back?: number; curl?: number; turnLeaf?: number; dist?: number; sway?: number; swing?: number; lightK?: number; fruit?: boolean; seed?: string; children?: React.ReactNode; top?: React.ReactNode}> =
({t, k = 1, rise = 0, sy = -0.2, back = 0, curl = 0, turnLeaf = 0, dist = 2.05, sway = 0, swing = 0, lightK = 0.6, fruit = true, seed = 'open2', act, children, top}) => {
  const look = gardenLook('dawn'), cam = handCam(dist, 0.07, sy), hold = branchPose(cam, sway, swing), pose = act ? branchPose(cam, sway, swing + act.puff) : hold, rest = branchPose(cam, 0, 0), s = rest.s;
  const Lh = ((62 * FIT * EVE_BODY.heightK) / 400) * s * 1.2, r = rest.r, fr: Pt = [lerp(rest.fruit[0], hold.fruit[0], 0.8), lerp(rest.fruit[1], hold.fruit[1], 0.8)];   // the hand keeps its inch from the fruit where it IS
  // THE SAME HAND, closer: it has come from below and beside; the fingers lie under the fruit's lower half and curl up round
  // it without touching, the thumb on the near side. The forearm comes up from the lower right, as her arm does in the wide
  // picture. A small tremble: she has not decided.
  const fa = lerp(28.1, 9, c01(rise / 520)), fdir: Pt = [Math.cos((fa * Math.PI) / 180), Math.sin((fa * Math.PI) / 180)], hAng = fa - 180 + (act?.ang ?? 0), travel = (1 - k) * 0.42 * s + back, tr = 0.011 * Lh;
  const W: Pt = [fr[0] + 0.21 * Lh + fdir[0] * travel + 0.3 * rise + Math.sin(t * 1.7) * 2.5 + Math.sin(t * 23) * tr * 0.5 + (act?.dx ?? 0) * Lh, fr[1] + r + 0.77 * Lh + fdir[1] * travel + 0.954 * rise + Math.sin(t * 2.3 + 1) * 3 + Math.sin(t * 29 + 1) * tr + (act?.dy ?? 0) * Lh];
  const E: Pt = [W[0] + fdir[0] * 1.55 * Lh, W[1] + fdir[1] * 1.55 * Lh], ud = unit(fdir[0] * Math.cos(-0.24) - fdir[1] * Math.sin(-0.24), fdir[0] * Math.sin(-0.24) + fdir[1] * Math.cos(-0.24)), S: Pt = [E[0] + ud[0] * 3.3 * Lh, E[1] + ud[1] * 3.3 * Lh];
  const ink = Math.max(5, Math.min(8.5, Lh * 0.062));
  // the trunk as flat art over the 3D trunk (a box at this distance): dark bark, its lit edge toward the rays, long bark lines
  const e0 = place(cam, [0.33, FRUIT[1], 0]).x + 12, ex = (y: number) => e0 + 15 * Math.sin(y / 240 + 1) + 80 * Math.pow(c01((y - 1450) / 470), 2) + 46 * c01((300 - y) / 300);
  const ys = Array.from({length: 26}, (_, i) => -40 + i * 80), edge = ys.map((y) => `${ex(y).toFixed(1)} ${y}`).join(' L ');
  const people: SinP3[] = [
    {id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true, draw: () => <FruitBranch pose={pose} look={look} t={t} fruit={fruit} lit={0.7 + 0.3 * lightK} turnLeaf={turnLeaf} id="hfb" />},
    {id: 'trunk', pos: [BRANCH_TIP[0] - 0.2, BRANCH_TIP[1], BRANCH_TIP[2]], raw: true, draw: () => (
      <g>
        <defs>
          <linearGradient id="htk" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={e0} y2={0}><stop offset="0" stopColor="#2C241C" /><stop offset="0.6" stopColor="#463A2E" /><stop offset="0.9" stopColor="#5E5142" /><stop offset="1" stopColor="#7A6B56" /></linearGradient>
          <linearGradient id="htc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1E12" stopOpacity={0.95} /><stop offset="1" stopColor="#0C1E12" stopOpacity={0} /></linearGradient>
        </defs>
        <path d={`M -40 -40 L ${edge} L -40 1960 Z`} fill="url(#htk)" />
        {[0.1, 0.24, 0.37, 0.52, 0.66, 0.8].map((u, i) => { const x = e0 * u, y0 = -30 + 90 * ((i * 37) % 5); return <path key={i} d={`M ${x} ${y0} C ${x + 16} ${y0 + 320}, ${x - 14} ${y0 + 660}, ${x + 10} ${y0 + 1000} S ${x - 8} ${y0 + 1600}, ${x + 12} 1960`} fill="none" stroke="#1E1812" strokeOpacity={0.55} strokeWidth={5} strokeLinecap="round" />; })}
        {[0.3, 0.6, 0.86].map((u, i) => { const x = e0 * u, y0 = 380 + i * 420; return <path key={`k${i}`} d={`M ${x} ${y0} q 10 60 -4 130`} fill="none" stroke="#8A7A62" strokeOpacity={0.4} strokeWidth={4} strokeLinecap="round" />; })}
        <path d={`M ${edge}`} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <rect x={-40} y={-40} width={e0 + 140} height={380} fill="url(#htc)" />
      </g>
    )},
    {id: 'hand', pos: [FRUIT[0] + 0.1, FRUIT[1] - 0.2, FRUIT[2] + 0.06], raw: true, draw: () => (
      <g>
        <ReachArm id="hsa" S={S} E={E} W={W} ws={0.25 * Lh} we={0.2 * Lh} ww={0.158 * Lh} ink={ink} lit={0.55 + 0.45 * lightK} hand={hAng} />
        <FleshHand x={W[0]} y={W[1]} ang={hAng} side={1} kind={REACH_HAND.kind} t={t} L={Lh} ink={ink} wristW={0.158 * Lh} uid="hs" thumb={act?.thumb}
          opts={{roll: REACH_HAND.roll + (act?.roll ?? 0), gripD: 2 * r * 1.3, slender: true, curl: [3 + 16 * curl, 5 + 19 * curl, 7 + 22 * curl, 9 + 25 * curl].map((q, i) => q + (act?.fing[i] ?? 0)) as [number, number, number, number]}} />
      </g>
    )},
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed={seed} close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      ground={<Rays id="hr1" x={760} y={1500} ang={27} w={620} n={4} k={0.62 + 0.38 * lightK} t={t} look={look} color="#FFF8DC" />} top={top}>{children}</SinStage>
  );
};

/* ------------------------------------------------------------------------------------------------ shot 3: what is sin */
/** ON BLACK: the fruit with a bite missing. SIN? lands beside it on "sin"; one drop falls from the bite on "exactly". */
const BittenShot: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const u = t - t0, cx = 420, cy = 880, r = 190, rock = 5 * Math.exp(-u / 0.5) * Math.cos(u * 9), tSin = at('sin', 8), tDrop = at('exactly');
  // the drop: it swells at the lower lip of the bite, lets go on "exactly", falls faster and faster, and LANDS on the dark ground the
  // fruit lies on, beside the fruit's own shadow and a little nearer to us; the small wet mark stays
  const a = (20 * Math.PI) / 180, bx = cx + Math.cos(a) * r * 0.86, by = cy + Math.sin(a) * r * 0.86 + r * 0.42, swell = sm(tSin - 0.2, tDrop, t), fall = Math.max(0, t - tDrop), dr = 7 + 9 * swell, gy = cy + r * 1.1, hFall = gy - (by + dr), G = 2600, tHit = Math.sqrt((2 * hFall) / G), dy = 0.5 * G * fall * fall, wet = Math.max(0, fall - tHit), spread = 1.12 * (1 - 0.55 * Math.exp(-wet / 0.07));
  return (
    <AbsoluteFill style={{background: '#070605'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform={`translate(${cx} ${cy}) scale(${(1 + 0.1 * sm(-0.4, 2.6, u)).toFixed(4)}) translate(${-cx} ${-cy})`}>
        <defs>
          <radialGradient id="b3bg" gradientUnits="userSpaceOnUse" cx={cx + 40} cy={cy + 40} r={640}><stop offset="0" stopColor="#8E7048" /><stop offset="0.5" stopColor="#3E3122" /><stop offset="1" stopColor="#070605" /></radialGradient>
          <linearGradient id="b3ray" x1="1" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#FFE7A2" stopOpacity={0.2} /><stop offset="1" stopColor="#FFE7A2" stopOpacity={0} /></linearGradient>
          <filter id="b3blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={24} /></filter>
        </defs>
        <rect width={1080} height={1920} fill="#070605" />
        <rect width={1080} height={1920} fill="url(#b3bg)" />
        {/* the dark it lies on: a soft pool of shade under it */}
        <ellipse cx={cx + 14} cy={cy + r * 0.98} rx={r * 1.05} ry={r * 0.16} fill="#000" opacity={0.7} filter="url(#b3blur)" />
        <Fruit x={cx} y={cy} r={r} rot={rock} bitten biteAt={20} lit={1.2} litFrom={-128 + 26 * sm(0.2, 2.4, u)} id="b3f" />
        {/* where it lands: a small flat wet mark, and three beads that hop out and lie still */}
        {wet > 0 && <g transform={`translate(${bx.toFixed(1)} ${gy.toFixed(1)})`}>
          <ellipse cx={3} cy={4} rx={32 * spread} ry={8.5 * spread} fill="#000" opacity={0.45} />
          <path d={`M ${-27 * spread} 1 C ${-25 * spread} ${-7 * spread}, ${-8 * spread} ${-6 * spread}, ${3 * spread} ${-7 * spread} C ${16 * spread} ${-8 * spread}, ${30 * spread} ${-4 * spread}, ${28 * spread} 1 C ${26 * spread} ${7 * spread}, ${10 * spread} ${5 * spread}, 0 ${7 * spread} C ${-13 * spread} ${8 * spread}, ${-28 * spread} ${7 * spread}, ${-27 * spread} 1 Z`} fill="#CDB987" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M ${-14 * spread} ${-2 * spread} q ${10 * spread} ${-3 * spread} ${22 * spread} ${-1 * spread}`} fill="none" stroke="#FFF8E0" strokeWidth={2.6} strokeLinecap="round" opacity={0.85} />
          {([[-46, 5, 24, 3.6], [43, 7, 32, 4.2], [20, 13, 16, 2.8]] as const).map(([x1, y1, h, q], i) => { const v = c01(wet / (0.2 + 0.04 * i)); return <ellipse key={i} cx={x1 * (1 - (1 - v) * (1 - v))} cy={y1 * v - 4 * h * v * (1 - v)} rx={q * (v < 1 ? 1 : 1.35)} ry={q * (v < 1 ? 1 : 0.6)} fill="#CDB987" stroke={INK} strokeWidth={1.6} />; })}
        </g>}
        {/* the one drop: pale juice */}
        {swell > 0.02 && wet <= 0 && <g transform={`translate(${bx.toFixed(1)} ${(by + dy).toFixed(1)})`}>
          <path d={`M 0 ${-dr * (1.5 + Math.min(1.2, fall * 5))} C ${dr * 0.9} ${-dr * 0.4}, ${dr} ${dr * 0.5}, 0 ${dr} C ${-dr} ${dr * 0.5}, ${-dr * 0.9} ${-dr * 0.4}, 0 ${-dr * (1.5 + Math.min(1.2, fall * 5))} Z`} fill="#EBD9A8" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <ellipse cx={-dr * 0.3} cy={dr * 0.1} rx={dr * 0.2} ry={dr * 0.32} fill="#FFF8E0" opacity={0.85} />
        </g>}
        </g>
      </svg>
      <KeyWord text="SIN?" at={tSin} until={CUT[4]} x={700} y={520} size={150} motion="grow" />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ the opening */
/** the cut-in of shot 1 (version D): just before "So" */
const T_IN = at('So', 1.5) - 0.06;
/** the close hand of shot 1: over "So who made" it opens and creeps up to the fruit and halts once on the way; on "sin?" it shrinks back and
    curls; before the cut it is coming forward again */
const tWho = at('who', 2.4), tSinQ = at('sin', 2.9), tFallW = at('fall', 5.7), tJust = at('just', 6.2), tUs = at('us', 7);
const actIn = (t: number) => handAct(t, (x) => (0.5 * sm(T_IN - 0.25, tWho - 0.02, x) + 0.5 * sm(tWho + 0.06, tSinQ - 0.06, x)) * (1 - sm(tSinQ, tSinQ + 0.3, x)) + 0.6 * sm(tSinQ + 0.34, tSinQ + 0.95, x),
  (x) => 0.34 * (1 - sm(T_IN - 0.12, tWho + 0.12, x)) + sm(tSinQ - 0.02, tSinQ + 0.27, x) * (1 - sm(tSinQ + 0.3, tSinQ + 0.8, x)), [[T_IN - 0.05, 1.7], [tSinQ + 0.05, 3.2]]);
/** the hand of "humanity fall just to test us?": forward on "humanity", back and curled on "fall", then slowly up to the fruit again until the cut */
const actFall = (t: number) => handAct(t, (x) => (0.35 + 0.65 * sm(at('humanity') - 0.1, tFallW - 0.08, x)) * (1 - sm(tFallW, tFallW + 0.32, x)) + 0.55 * sm(tJust + 0.04, tUs - 0.3, x) + 0.45 * sm(tUs - 0.22, tUs + 0.42, x),
  (x) => 0.3 * (1 - sm(at('humanity') - 0.12, tFallW - 0.2, x)) + sm(tFallW - 0.02, tFallW + 0.3, x) * (1 - sm(tJust - 0.02, tJust + 0.62, x)), [[at('humanity'), 1.8], [tFallW + 0.06, 3.4], [tJust + 0.3, 1.4]], 0.075);   // (a smaller drop: the hand stays above the caption)
const VERY_GOOD = 'It was very good.';
/** shots 1 to 3. `v` = the version of the first-second event. `sound`: the voice. `captions`: the word captions (they start
    at the first cut; line 1 is carried by the question on the picture). */
export const SinOpen: React.FC<{v?: OpenV; sound?: boolean; captions?: boolean}> = ({v = 'B', sound = true, captions = true}) => {
  const f = useCurrentFrame(), t = f / FPS, tFall = at('fall'), tCreate = at('create'), tTest = at('test');
  let shot: React.ReactNode;
  // version D: the cut inside line 2, just before "humanity" (her face holds "Did God create it and let")
  const tHum = at('humanity'), cut2b = v === 'D' ? tHum - 0.04 : CUT[2];
  if (v === 'D' && t < CUT[2]) {
    // FRAME 0: the hand is a third of the way up from below and moving; it stops an inch under the fruit at 0.85 s
    const kk = reachK(t, 'B'), heldK = sm(T_STOP + 0.25, T_STOP + 0.7, t);
    // THE CUT-IN (2.04 s, on "So who made sin?"): the same held hand from close, the inch of air between fingertips and fruit
    const close = t >= T_IN;
    shot = <HandShot t={t} dist={close ? 1.2 : 2.3} sy={close ? -0.13 : -0.4} k={1} rise={(1 - kk) * 786} curl={1.6 * (1 - kk) + 0.4 * heldK } act={close ? actIn(t) : undefined} sway={swayAt(t)} swing={swingAt(t)} lightK={0.45 + 0.55 * sm(T_UP, T_UP + 0.6, t)} seed="open1d" />;
  } else if (v === 'D' && t < cut2b) {
    // WHOSE HAND: her face, the hand held an inch from the fruit; on "God" her eyes go up to the light and come back
    shot = <OpenReach t={t - CUT[2] + 1.75} v="B" reach={1} cam={openCam(t - CUT[2] + 1.75, 690)} seed="open2f" />;
  } else if (v === 'D' && t < CUT[3]) {
    const u = t - cut2b;
    shot = <HandShot t={t} dist={1.6} sy={-0.11} k={1} curl={0.4} act={actFall(t)} turnLeaf={sm(tTest, tTest + 0.4, t)} sway={swayAt(t)} swing={swingAt(t) + 1.2 * Math.sin(u * 2.2)} lightK={0.75} />;
  } else if (t < CUT[2]) {
    shot = v === 'A'
      ? <HandShot t={t} dist={2.75} k={reachK(t, 'B')} curl={0.4 * sm(T_STOP + 0.25, T_STOP + 0.7, t)} sway={swayAt(t)} swing={swingAt(t)} lightK={0.45 + 0.55 * sm(T_UP, T_UP + 0.6, t)} seed="open1a" />
      : <OpenReach t={t} v={v} />;
  } else if (t < CUT[3]) {
    const u = t - CUT[2], back = 30 * sm(tCreate, tCreate + 0.28, t);
    shot = <HandShot t={t} dist={v === 'A' ? 1.75 : 2.05} k={1} back={back} curl={0.4 + 0.6 * sm(tCreate, tCreate + 0.3, t)} turnLeaf={sm(tTest, tTest + 0.4, t)} sway={swayAt(t)} swing={swingAt(t) + 1.2 * Math.sin(u * 2.2)} lightK={0.75} />;
  } else shot = <BittenShot t={t} t0={CUT[3]} />;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {shot}
      <HookHeadline tl={tlS} lines={['WHERE DID SIN', 'COME FROM?']} keyWords={['SIN']} until={CUT[2]} from={90} top={v === 'D' ? 1240 : v === 'A' ? 1290 : 1104} size={80} />
      {captions && <LampCaptions tl={tlS} quiet={[[0, CUT[2] - 0.02], [at('sin', 8) - 0.06, at('exactly') - 0.04]]} maxChars={9} fitWidth={760} questionMarks clearAt={v === 'D' ? [CUT[2], cut2b, CUT[3], CUT[4]] : [CUT[2], CUT[3], CUT[4]]} />}
      {sound && <Audio src={staticFile('audio/sin.mp3')} />}
    </AbsoluteFill>
  );
};
export const SinOpenB: React.FC = () => <SinOpen v="B" />;
export const SinOpenA: React.FC = () => <SinOpen v="A" />;
export const SinOpenC: React.FC = () => <SinOpen v="C" />;
export const SinOpenD: React.FC = () => <SinOpen v="D" />;
