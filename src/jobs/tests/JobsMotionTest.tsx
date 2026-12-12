// JOBS CHANNEL crisp-motion test (CRISP_MOTION.md): a planted walk that stops on a double-support frame with a closing
// step, a turn with the eyes leading and a blink, a talking line with the face leading the words, one gesture with
// anticipation → snap → hold → recovery, a shrug, idle life everywhere; the dog walks in on planted feet and reacts.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Human, Pose, ArmT} from '../rig/Human';
import {TOMO} from '../rig/cast';
import {EXPR, Expr, blendExpr} from '../rig/Face';
import {HAND, HandShape, blendHand} from '../rig/Hand';
import {Quadruped, quadWalk, DOG} from '../rig/Quadruped';
import {Owl} from '../rig/Owl';
import {INK} from '../rig/style';
import {SPRINGS, springProgress, keyedSpring, microIdle, blink as blinkAt} from '../../utils/organicPhysics';
import {plantedStride} from '../../engine/PhysicsEngine';

const FPS = 30;
export const JOBS_MOTION_FRAMES = 300;

const exprAt = (t: number, keys: [number, keyof typeof EXPR][]): Expr => {
  let cur = EXPR[keys[0][1]];
  for (let i = 1; i < keys.length; i++) cur = blendExpr(cur, EXPR[keys[i][1]], Math.min(1.06, springProgress(t - keys[i][0], SPRINGS.face)));
  return cur;
};
const handAt = (t: number, keys: [number, keyof typeof HAND][]): HandShape => {
  let cur = HAND[keys[0][1]];
  for (let i = 1; i < keys.length; i++) cur = blendHand(cur, HAND[keys[i][1]], Math.min(1, springProgress(t - keys[i][0], SPRINGS.snap)));
  return cur;
};
const armAt = (t: number, keys: [number, ArmT][], delay = 0): ArmT => ({
  out: keyedSpring(t, keys.map(([k, a]) => [k, a.out]), SPRINGS.snap, delay),
  down: keyedSpring(t, keys.map(([k, a]) => [k, a.down]), SPRINGS.snap, delay),
  fwd: keyedSpring(t, keys.map(([k, a]) => [k, a.fwd]), SPRINGS.snap, delay),
  elbow: keyedSpring(t, keys.map(([k, a]) => [k, a.elbow ?? 0]), SPRINGS.snap, delay),
});
// a tiny viseme track for "Morning! Look what came in." (stand-in for Rhubarb output)
const VIS: [number, string][] = [[3.2, 'A'], [3.27, 'F'], [3.36, 'C'], [3.46, 'B'], [3.55, 'H'], [3.64, 'B'], [3.72, 'X'],
  [3.95, 'H'], [4.03, 'F'], [4.12, 'B'], [4.2, 'F'], [4.28, 'B'], [4.36, 'C'], [4.45, 'A'], [4.5, 'D'], [4.62, 'B'], [4.7, 'B'], [4.78, 'X']];
const visAt = (t: number) => { let v = 'X'; for (const [k, s] of VIS) if (t >= k) v = s; return v; };

export const JobsMotionTest: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  // ---------------- Tomo: planted walk → stop on double support → closing step ----------------
  const speed = 130, sps = 1.9, scale = 1.3;
  const stopPh = 0.56;                                   // both feet on the ground here
  const tStop = (Math.ceil((2.2 * sps) / 2 - stopPh) + stopPh) * 2 / sps;   // first double-support after 2.2 s
  const tw = Math.min(t, tStop);
  const st = plantedStride(tw, {speed, stepsPerSec: sps, liftH: 14});
  const settle = springProgress(t - tStop, SPRINGS.settle);
  const after = t > tStop;
  // closing step: the back foot (fwd < 0) lifts and lands beside the front foot over 9 frames
  const backIsL = st.footL.fwd < st.footR.fwd;
  const cs = Math.max(0, Math.min(1, (t - tStop - 0.05) / 0.3));
  const csE = cs * cs * (3 - 2 * cs);
  const front = backIsL ? st.footR : st.footL, back = backIsL ? st.footL : st.footR;
  const backFwd = after ? back.fwd + (front.fwd - 10 - back.fwd) * csE : back.fwd;
  const backLift = after ? Math.sin(Math.PI * cs) * 9 : back.lift;
  // after the stop, pull both feet under the hips (the pelvis settles over them)
  const center = after ? (front.fwd + (front.fwd - 10)) / 2 * settle : 0;
  const fL = backIsL ? [0, backLift, backFwd - center] : [0, front.lift, front.fwd - center];
  const fR = backIsL ? [0, front.lift, front.fwd - center] : [0, backLift, backFwd - center];
  const x0 = 40;
  const sinTh0 = Math.sin(72 * Math.PI / 180);
  const xT = x0 + (tw * speed + center) * scale * sinTh0;
  // turn toward the camera: eyes lead (2.62), head (+2 f), body (+4 f), blink during the turn
  const tTurn = tStop + 0.42;
  const theta = 72 + (18 - 72) * springProgress(t - tTurn - 0.13, SPRINGS.settle);
  const headTurn = (-22) * springProgress(t - tTurn - 0.07, SPRINGS.snap) * (1 - springProgress(t - tTurn - 0.35, SPRINGS.settle));
  const id = microIdle(t, 'tomo');
  const bl = blinkAt(t, 'tomo', {turns: [tTurn + 0.05]});
  // gesture: present with the near hand (anticipation pull-back 4 f before the stressed "LOOK" at 3.95)
  // the walk's arm swing and hip bob ease out after the stop (st is frozen at tStop) — never drop to rest in one frame
  const walkOut = 1 - settle;
  const walkArmL = Math.sin(st.armL * Math.PI / 180) * 0.9 * walkOut;
  const walkArmR = Math.sin(st.armR * Math.PI / 180) * 0.9 * walkOut;
  const rest: ArmT = {out: 0.1, down: 0.95, fwd: 0.06};
  // present = hand forward and out at waist-chest height, elbow down by the side; shrug = elbows OUT in a V (elbow: 1),
  // forearms up and out, hands at chest height, palms up, shoulders raised
  const armR = armAt(t, [[0, rest], [3.82, {out: 0.12, down: 0.9, fwd: -0.06}], [3.95, {out: 0.62, down: 0.44, fwd: 0.42}], [4.95, {out: 0.14, down: 0.82, fwd: 0.12}],
    [5.55, {out: 0.62, down: 0.46, fwd: 0.24, elbow: 1}], [6.4, rest]]);
  const armL = armAt(t, [[0, rest], [5.55, {out: 0.62, down: 0.46, fwd: 0.24, elbow: 1}], [6.4, rest]], 0.07);
  const wristR = keyedSpring(t, [[0, 0], [3.95, 62], [4.95, 0], [5.55, 55], [6.4, 0]], SPRINGS.snap, 0.03);
  const wristL = keyedSpring(t, [[0, 0], [5.55, -55], [6.4, 0]], SPRINGS.snap, 0.1);
  armR.fwd += walkArmR; armL.fwd += walkArmL;
  const handR = handAt(t, [[0, 'relaxed'], [3.92, 'palmUp'], [4.95, 'relaxed'], [5.55, 'palmUp'], [6.4, 'relaxed']]);
  const handL = handAt(t, [[0, 'relaxed'], [5.6, 'palmUp'], [6.45, 'relaxed']]);
  const shrug = keyedSpring(t, [[0, 0], [5.5, 1], [6.25, 0]], SPRINGS.snap);
  const nod = keyedSpring(t, [[0, 0], [3.2, 4], [3.42, 0], [3.95, 5], [4.15, 0], [4.5, 3], [4.7, 0]], SPRINGS.snap);
  const tilt = keyedSpring(t, [[0, 0], [5.5, -6], [6.3, 0]], SPRINGS.settle);
  const lean = after ? keyedSpring(t, [[0, 3], [tStop, -2.5], [tStop + 0.25, 0], [3.9, 3], [4.6, 0]], SPRINGS.settle) : 3;
  const pose: Pose = {
    armL, armR, handL, handR, wristL, wristR, footL: fL as any, footR: fR as any,
    pelvis: [id.weightX * settle, st.hipBob * walkOut, 0], lean, sway: id.swayDeg * 0.6 * settle,
    shrug, headTurn, headTilt: tilt + id.headTiltDeg * 0.6, headNod: nod, breath: id.breath * 0.5 + 0.5,
  };
  const expr = exprAt(t, [[0, 'content'], [3.05, 'joy'], [4.9, 'content'], [5.45, 'worried'], [6.35, 'content']]);
  const lookX = t < tTurn - 0.05 ? 0.4 : t < 5.0 ? -0.2 : 0.6;

  // ---------------- Biscuit the dog: planted walk in from the right, stops, looks up, wags ----------------
  const dStart = 0.4, dStopAt = dStart + 3.3;
  const dt = Math.max(0, Math.min(t, dStopAt) - dStart);
  const dw = quadWalk(dt, DOG, t >= dStart && t < dStopAt ? 1 : 0);
  const dgSpeed = quadWalk(0, DOG, 1).speed;
  const dScale = 1.05;
  const dX = 1200 - dt * dgSpeed * dScale;
  const dSettle = springProgress(t - dStopAt, SPRINGS.settle);
  const headUp = 18 * springProgress(t - dStopAt - 0.25, SPRINGS.snap);
  const wag = 0.4 + 0.9 * springProgress(t - 4.3, SPRINGS.settle);
  const dBlink = blinkAt(t, 'biscuit', {turns: [dStopAt + 0.2]});
  const dExpr = t < 4.3 ? 'content' : 'happy';

  // camera: slow drift + a push-in that lands on the gesture
  const zoom = 1 + 0.012 * t + 0.06 * springProgress(t - 3.85, SPRINGS.settle);
  const camX = 540 + 20 * Math.sin(t * 0.35);
  return (
    <AbsoluteFill style={{background: '#E8DCC4'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <g transform={`translate(540 1180) scale(${zoom}) translate(${-camX} -1180)`}>
          {/* warehouse set: back wall, shelving, floor */}
          <rect x={-200} y={300} width={1480} height={980} fill="#C9B796" />
          <rect x={-200} y={300} width={1480} height={120} fill="#B8A483" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={-120 + i * 380} y={520} width={300} height={700} fill="#B09C7B" stroke={INK} strokeWidth={4} opacity={0.55} />)}
          {[0, 1, 2, 3].map((i) => [0, 1, 2].map((j) => <rect key={`${i}-${j}`} x={-104 + i * 380} y={560 + j * 220} width={268} height={14} fill="#8C7656" opacity={0.7} />))}
          {[0, 1, 2, 3].map((i) => [0, 1].map((j) => <rect key={`b${i}-${j}`} x={-90 + i * 380 + j * 120} y={480 + j * 220 + 220 - 90} width={100} height={90} fill="#C08B54" stroke={INK} strokeWidth={4} opacity={0.75} />))}
          <Owl id="owl" x={705} y={694} scale={0.55} headTurn={Math.sin(t * 0.6)} blink={blinkAt(t, 'owl', {min: 3, max: 5})} />
          <rect x={-200} y={1270} width={1480} height={700} fill="#A99677" />
          <rect x={-200} y={1270} width={1480} height={10} fill="#8F7C5E" />
          <Quadruped sp={DOG} id="dog" x={dX} y={1540} scale={dScale} facing={-1} t={t} legs={dw} bob={dw.bob} headNod={dw.headNod * (1 - dSettle)} headUp={headUp}
            expr={dExpr} blink={dBlink} tailWag={wag} breath={microIdle(t, 'dog').breath * 0.5 + 0.5} />
          <Human look={TOMO} id="tomo" x={xT} y={1600} scale={scale} theta={theta} pose={pose} expr={expr} viseme={visAt(t)} blink={bl} lookX={lookX} />
        </g>
        <text x={540} y={1860} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill={INK} opacity={0.5}>motion test · frame {f}</text>
      </svg>
    </AbsoluteFill>
  );
};
