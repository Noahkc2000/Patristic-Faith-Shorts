// Coal miner — the underground shots (S1 cage … S13 dust). Each shot is a pure function of the video time t → its camera
// (world → screen) and its world drawing. Every cut and key action is keyed to a spoken word (timing.at).
import React from 'react';
import {Human, HandFrame, Look, Pose, armTo, humanSkeleton} from '../rig/Human';
import {Act, Cam, GRIP, combine, crawlTight, coughingFit, flinchHazard, handheld, upperToLocal, walkHeavy, camDollyTension} from '../engine/commands';
import {keyed, hash01} from '../engine/presets';
import {ImpactBurst} from '../engine/WorkProps';
import {blink as blinkAt, microIdle} from '../../utils/organicPhysics';
import {INK, mix} from '../rig/style';
import {DAI, crawlHandsKnees, holing, shovelLoad, pushTram} from './miner';
import {SafetyLamp, LAMP_FLAME, MinerPick, CoalHeap, Tram, TimberSet, SeamWall, Shovel} from './Props';
import {ShaftWall, ShaftDown, RoadwaySide, PitProp} from './Sets';
import {LampDark, DustMotes, Light} from './Kit';
import {at} from './timing';

export type ShotOut = {cam: Cam; node: React.ReactNode; blur?: number};
const D = Math.PI / 180;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const S = humanSkeleton(DAI);
type HR = {l?: HandFrame; r?: HandFrame};
const flick = (t: number) => 0.6 * Math.sin(t * 4.7) + 0.4 * Math.sin(t * 7.9 + 1.3);
const blendArm = (a0: any, b: {out: number; down: number; fwd: number; elbow: number}, k: number) => { const a = a0 && typeof a0 === 'object' && 'out' in a0 ? a0 : {out: 0.1, down: 0.8, fwd: 0.3, elbow: 0};
  return {out: a.out + (b.out - a.out) * k, down: a.down + (b.down - a.down) * k, fwd: a.fwd + (b.fwd - a.fwd) * k, elbow: (a.elbow ?? 0) + (b.elbow - (a.elbow ?? 0)) * k}; };
const Later: React.FC<{f: () => React.ReactNode}> = ({f}) => <>{f()}</>;
const palm = (h: HandFrame, k = GRIP): [number, number] => [h.x + Math.cos(h.angle * D) * h.handLen * k, h.y + Math.sin(h.angle * D) * h.handLen * k];
const damp = (tau: number, f = 7, d = 3) => (tau > 0 ? Math.exp(-tau * d) * Math.sin(tau * f * 2 * Math.PI) : 0);
const idle = (t: number, seed: string): Act => { const i = microIdle(t, seed); return {pose: {breath: i.breath * 0.5 + 0.5, headTilt: i.headTiltDeg * 0.6}, cues: []}; };
const hand = (c: Cam, t: number, seed: string, amp = 1): Cam => { const p = (i: number) => hash01(seed, i) * 6.283; const h = {dx: amp * (2.4 * Math.sin(t * 0.55 + p(1)) + 1.1 * Math.sin(t * 0.85 + p(2))), dy: amp * (1.8 * Math.sin(t * 0.45 + p(3)) + 0.9 * Math.sin(t * 0.8 + p(4))), dr: amp * 0.12 * Math.sin(t * 0.35 + p(5))}; return {...c, x: c.x + h.dx / c.zoom, y: c.y + h.dy / c.zoom, rot: (c.rot ?? 0) + h.dr}; };
/** dirt on the clothes (k1) and on the skin (k2) — separate so "clothes" and "skin" land on their own words */
export const dirty = (k1: number, k2: number): Look => ({...DAI, shirt: mix(DAI.shirt, '#2C2723', 0.62 * k1), pants: mix(DAI.pants, '#2C2723', 0.5 * k1),
  accent: mix(DAI.accent!, '#1C1917', 0.35 * k1), hatColor: mix(DAI.hatColor!, '#1F1B18', 0.45 * k1), skin: mix(DAI.skin, '#4A403A', 0.66 * k2)});
/** the grime of the whole shift, by video time (clean at the cage → black by the pit-head) */
export const grimeAt = (t: number) => ({k1: 0.12 + 0.5 * smooth((t - 11) / 22) + 0.38 * smooth((t - 34.5) / 2.2), k2: 0.08 + 0.3 * smooth((t - 11) / 22) + 0.6 * smooth((t - 36.86) / 0.7)});
const lookAt = (t: number) => { const g = grimeAt(t); return dirty(g.k1, g.k2); };

/** a lamp hanging from a hand (hook ring in the fist), pendulum `swing` deg */
const lampIn = (t: number, swing: number, blue = 0) => (h: HandFrame) => { const [x, y] = palm(h); return <SafetyLamp x={x} y={y - 6} t={t} swing={swing} blue={blue} />; };
const flameOf = (h: HandFrame, swing: number, X: number, Y: number, sc: number): [number, number] => {
  const [x, y] = palm(h); const fx = x - Math.sin(swing * D) * (LAMP_FLAME[1] - 6), fy = y - 6 + Math.cos(swing * D) * LAMP_FLAME[1];
  return [X + fx * sc, Y + fy * sc];
};

/* ======================================== S1 — the cage drops (HOOK, frame 0) ======================================== */
export const T_DROP = 0.98;   // the cage lurches on "he dropped" (the visible change at ~1 s)
export function S1(t: number): ShotOut {
  const SC = 2.25, X = 560, Y = 1905;
  const u = (t - T_DROP) / 0.35;
  const F = u <= 0 ? 0 : u <= 1 ? u * u * u - u * u * u * u / 2 : 0.5 + (u - 1);
  const off = 240 * t + 1700 * 0.35 * F;
  const v = 240 + 1700 * smooth(u);
  const jolt = damp(t - T_DROP, 3.2, 4);
  const swing = 4 * Math.sin(t * 2.3) - 16 * damp(t - T_DROP, 1.4, 2.2);
  const pose: Pose = {...idle(t, 's1').pose, armL: armTo(DAI, 'l', [S.sw * 0.3, S.shoulderY + 0.3 * S.armLen, 0.6 * S.armLen], -0.6, GRIP), handL: 'grip',
    pelvis: [0, 10 * jolt, 0], shrug: 0.15 + 0.25 * clamp(jolt), headNod: -3 + 6 * jolt, headTurn: 6};
  const hr: HR = {};
  const node = (
    <g>
      <ShaftWall off={off} blur={v > 500 ? (v - 500) / 60 : 0} />
      {[150, 930].map((x) => <rect key={x} x={x - 40} y={-400} width={80} height={2800} fill="#4A3324" stroke={INK} strokeWidth={3} />)}
      {/* water streaking up past the cage */}
      {Array.from({length: 9}, (_, i) => { const y = 2100 - ((off * 1.6 + i * 260) % 2400); return <path key={i} d={`M${120 + i * 105} ${y}v${30 + v * 0.06}`} stroke="#A9BCC6" strokeWidth={3} opacity={0.35} />; })}
      {/* cage back + Dai */}
      <rect x={40} y={-200} width={1000} height={60} fill="#2E2B29" stroke={INK} strokeWidth={3} />
      <Human look={lookAt(t)} id="dai1" x={X} y={Y} scale={SC} theta={-12} pose={pose} expr="determined" blink={blinkAt(t + 1.3, 'dai1')} lookX={0.05} lookY={-0.05}
        hold={{lOver: lampIn(t, swing)}} onHands={(h) => { hr.l = h.l; hr.r = h.r; }} shadow={false} />
      {/* cage front: side bars + a gate rail at the waist, rivets */}
      {[60, 1020].map((x) => <g key={x}><rect x={x - 30} y={-300} width={60} height={2600} fill="#2A2725" stroke={INK} strokeWidth={4} />
        {Array.from({length: 12}, (_, i) => <circle key={i} cx={x} cy={-200 + i * 200} r={7} fill="#55504B" />)}</g>)}
      <rect x={30} y={1690} width={1020} height={44} fill="#2A2725" stroke={INK} strokeWidth={4} />
      <Later f={() => { const [fx, fy] = flameOf(hr.l!, swing, X, Y, SC); const L: Light = {x: fx, y: fy, r: 1050, k: 1 + 0.03 * flick(t)}; return <><LampDark id="s1" lights={[L]} base={0.9} warm={0.3} /><DustMotes t={t} light={{...L, r: 500}} n={30} seed="s1d" amt={0.6} fall={-60} /></>; }} />
    </g>
  );
  const z = 1 + 0.04 * smooth(t / 2.05) + 0.12 * smooth(u * 2.5);
  const sh = t > T_DROP && t < T_DROP + 0.2 ? 8 * (1 - (t - T_DROP) / 0.2) * Math.sin((t - T_DROP) * 20 * Math.PI) : 0;
  return {cam: hand({x: 560, y: 790 + sh, zoom: 1.45 * z}, t, 'c1', 1), node};
}

/* ================================ S1b — looking down the shaft: the cage falls into the dark ================================ */
export function S1b(t: number): ShotOut {
  const u = clamp((t - 2.0) / 0.95);
  const zc = 0.25 + 6 * Math.pow(u, 1.5);
  return {cam: hand({x: 540, y: 1000, zoom: 1 + 0.06 * u, rot: 4 * u}, t, 'c1b', 0.6), node: <ShaftDown zc={zc} t={t} />};
}

/* =============================== S2a — pit bottom: the cage lands, "SOUTH WALES, 1890" =============================== */
export function S2a(t: number): ShotOut {
  const SC = 1.25, FL = 1420;
  const land = 2.98;
  const drop = t < land ? -900 * Math.pow(1 - clamp((t - 2.9) / (land - 2.9)), 2) : 14 * damp(t - land, 2.6, 5);
  const cx = 720, cageY = FL + drop;
  const out = t > 3.45;
  const w = walkHeavy(t, DAI, {t0: 3.45, load: 'light', speed: 125, seed: 2});
  const fwd = out ? (w.root?.fwd ?? 0) : 0;
  const th = out ? -78 : -20 + -58 * smooth((t - 3.2) / 0.25);
  const X = cx + fwd * SC * Math.sin(th * D), Y = cageY;
  const swing = out ? 10 * Math.sin((t - 3.45) * Math.PI * 2 * 0.9) : 3 * Math.sin(t * 2);
  const act = combine(idle(t, 's2'), out ? w : null, {pose: {armL: {out: 0.04, down: 0.88, fwd: 0.16}, handL: 'grip', lean: 4}, cues: []});
  const hr: HR = {};
  const wallLamps: Light[] = [{x: 250, y: 860, r: 520, k: 1 + 0.03 * flick(t)}, {x: 1010, y: 820, r: 420}];
  const node = (
    <g>
      {/* brick pit-bottom: back wall with the arched roadway mouth, rails going in */}
      <rect x={-400} y={-400} width={1900} height={FL + 400} fill="#6A4836" />
      {Array.from({length: 40}, (_, r) => <path key={r} d={`M-400 ${FL - r * 46}H1500`} stroke="#4A3226" strokeWidth={5} />)}
      {Array.from({length: 40}, (_, r) => Array.from({length: 18}, (_, c) => <path key={`${r}-${c}`} d={`M${-400 + c * 120 + (r % 2) * 60} ${FL - r * 46}v-46`} stroke="#4A3226" strokeWidth={4} />))}
      <path d={`M120 ${FL} L120 760 Q300 520 480 760 L480 ${FL}Z`} fill="#0C0A09" stroke={INK} strokeWidth={4} />
      <path d={`M100 ${FL} L100 760 Q300 480 500 760 L500 ${FL}`} fill="none" stroke="#8A5A44" strokeWidth={22} />
      <path d={`M190 ${FL} L280 900 M410 ${FL} L320 900`} stroke="#8A8784" strokeWidth={7} />
      <rect x={-400} y={FL} width={1900} height={700} fill="#2A2420" stroke={INK} strokeWidth={4} />
      <Tram x={-380} y={FL} s={SC * 0.72} heap={1} seed="pb1" />
      {/* wall lamps on hooks */}
      <SafetyLamp x={250} y={800} s={SC} t={t} /><SafetyLamp x={1010} y={760} s={SC} t={t + 1} />
      {/* cage (back half), Dai, cage front posts */}
      <g transform={`translate(${cx} ${cageY})`}>
        <rect x={-260} y={-920} width={520} height={920} fill="#1B1917" stroke={INK} strokeWidth={4} />
        <rect x={-280} y={-940} width={560} height={40} fill="#2E2B29" stroke={INK} strokeWidth={4} />
        <rect x={-280} y={-10} width={560} height={26} fill="#2E2B29" stroke={INK} strokeWidth={4} />
      </g>
      <Human look={lookAt(t)} id="dai2" x={X} y={Y} scale={SC} theta={th} pose={act.pose} expr="content" blink={blinkAt(t, 'dai2')} hold={{lOver: lampIn(t, swing)}} onHands={(h) => { hr.l = h.l; }} />
      {[-270, 270].map((dx) => <rect key={dx} x={cx + dx - 18} y={cageY - 960} width={36} height={980} fill="#2A2725" stroke={INK} strokeWidth={4} />)}
      {t < land + 0.5 && t >= land && <ImpactBurst t={t} at={land} x={cx} y={FL} n={12} color="#4A423C" seed="land" scale={1.4} />}
      <Later f={() => { const [fx, fy] = flameOf(hr.l!, swing, X, Y, SC); return <LampDark id="s2a" lights={[...wallLamps.map((l) => ({...l, y: l.y + 62 * SC})), {x: fx, y: fy, r: 700}]} base={0.84} warm={0.28} />; }} />
    </g>
  );
  const sh = t >= land && t < land + 0.17 ? 5 * (1 - (t - land) / 0.17) * Math.sin((t - land) * 35 * Math.PI) : 0;
  return {cam: hand({x: 560 - 30 * smooth((t - 3.4) / 1), y: 1000 + sh, zoom: 1.02 + 0.03 * smooth((t - 2.9) / 1.5)}, t, 'c2a', 1), node};
}

/* ==================================== S2b — walking in, stooped, along the roadway ==================================== */
const FLW = 1400;
export function S2b(t: number): ShotOut {
  const SC = 1.3, X0 = 1700;
  const w = walkHeavy(t, DAI, {t0: 4.3, load: 'light', speed: 120, seed: 3});
  const X = X0 - (w.root?.fwd ?? 0) * SC, th = -90;
  const swing = 9 * Math.sin((t - 4.3) * Math.PI * 2 * 0.9 + 0.6);
  const act = combine(idle(t, 's2b'), w, {pose: {lean: 16, headNod: -10, armL: {out: 0.05, down: 0.86, fwd: 0.18}, handL: 'grip'}, cues: []});
  const hr: HR = {};
  const roof = (x: number) => FLW - 640 * SC;
  const node = (
    <g>
      <RoadwaySide x0={X - 1400} x1={X + 1400} floor={FLW} roofAt={roof} seed="rw2" />
      <Human look={lookAt(t)} id="dai2b" x={X} y={FLW} scale={SC} theta={th} pose={act.pose} expr="determined" blink={blinkAt(t, 'dai2b')} hold={{lOver: lampIn(t, swing)}} onHands={(h) => { hr.l = h.l; }} />
      {/* foreground prop streaming past */}
      <PitProp x={X0 - 200 - (t - 4.45) * 260} floor={FLW + 400} roof={-300} w={80} seed="fg2" />
      <Later f={() => { const [fx, fy] = flameOf(hr.l!, swing, X, FLW, SC); const L = {x: fx, y: fy, r: 760}; return <><LampDark id="s2b" lights={[L]} base={0.93} /><DustMotes t={t} light={L} n={30} seed="s2bd" /></>; }} />
    </g>
  );
  return {cam: hand({x: X - 90, y: FLW - 430, zoom: 1.05}, t, 'c2b', 1), node};
}

/* ================================ S3 — the roof comes down: he can't stand (cap bumps) ================================ */
export const T_BUMP = 8.38;
export function S3(t: number): ShotOut {
  const SC = 1.45, X0 = 1500, ROOF_U = 470;
  const base = crawlTight(t, DAI, {t0: 6.2, tStop: 7.95, speed: 52, seed: 4});
  const a = keyed(t, [[7.95, 0], [T_BUMP, 1, 'heavyLift'], [T_BUMP + 0.06, 0.82, 'strike'], [T_BUMP + 0.5, 0, 'recover']]);
  const pose: Pose = {...base.pose, lean: 40 - 20 * a, pelvis: [0, S.legLen * (0.34 - 0.16 * a), -S.legLen * 0.06], headNod: -24 + 10 * a + 14 * damp(t - T_BUMP, 2, 5),
    armL: {out: 0.05, down: 0.72, fwd: 0.3}, handL: 'grip', armR: blendArm(base.pose.armR, {out: 0.14, down: -0.15, fwd: 0.5, elbow: -0.5}, smooth(a / 0.6)), handR: 'open', shrug: 0.4 * clamp(damp(t - T_BUMP, 1.5, 4))};
  const X = X0 - (base.root?.fwd ?? 0) * SC;
  // the roof sits exactly where the top of his cap reaches at the peak of the stand-up (so the bump is real contact)
  const peak = {...pose, lean: 20, pelvis: [0, S.legLen * 0.18, -S.legLen * 0.06] as [number, number, number], headNod: -14};
  const capTop = upperToLocal(DAI, peak, [0, -S.total - 10, S.hh * 0.15], -90)[1];
  const roofY = FLW + capTop * SC;
  const roof = (x: number) => (x > X + 260 ? FLW - 640 * SC + (FLW - 640 * SC - roofY) * 0 + Math.min(0, 0) : roofY) * 1 + (x > X + 260 ? -(roofY - (FLW - 640 * SC)) * smooth((x - X - 260) / 300) : 0);
  const swing = 6 * Math.sin(t * 3) + 12 * damp(t - T_BUMP, 1.6, 3);
  const hr: HR = {};
  const node = (
    <g>
      <RoadwaySide x0={X - 1300} x1={X + 1300} floor={FLW} roofAt={roof} seed="rw3" />
      <Human look={lookAt(t)} id="dai3" x={X} y={FLW} scale={SC} theta={-90} pose={pose} expr={t > T_BUMP ? 'worried' : 'determined'} blink={t > T_BUMP && t < T_BUMP + 0.15 ? 1 : blinkAt(t, 'dai3')} hold={{lOver: lampIn(t, swing)}} onHands={(h) => { hr.l = h.l; }} />
      {t > T_BUMP && <g>{Array.from({length: 14}, (_, i) => { const tau = t - T_BUMP - i * 0.02; if (tau < 0) return null; const x = X - 40 * SC + (hash01('bd', i) - 0.5) * 120; const y = roofY + 0.5 * 1800 * tau * tau; return y < FLW ? <rect key={i} x={x} y={y} width={5 + 4 * hash01('bd', i + 3)} height={5} fill="#5E564E" opacity={Math.max(0, 1 - tau)} /> : null; })}</g>}
      <Later f={() => { const [fx, fy] = flameOf(hr.l!, swing, X, FLW, SC); const L = {x: fx, y: fy, r: 780}; return <><LampDark id="s3" lights={[L]} base={0.93} /><DustMotes t={t} light={L} n={34} seed="s3d" amt={t > T_BUMP ? 1.6 : 0.8} fall={30} /></>; }} />
    </g>
  );
  const pz = keyed(t, [[6.3, 1.0], [at('low') - 0.05, 1.0], [at('low') + 0.22, 1.16, 'punch'], [9.3, 1.2]]);
  const shake = t > T_BUMP && t < T_BUMP + 0.17 ? 4 * (1 - (t - T_BUMP) / 0.17) * Math.sin((t - T_BUMP) * 32 * Math.PI) : 0;
  return {cam: hand({x: X - 70, y: FLW - 380 + shake, zoom: pz}, t, 'c3', 1), node};
}

/* =================================== S4 — on hands and knees into the low seam =================================== */
const SEAM_U = 430;   // ≈ 1.2 m from floor to roof at the face (a thin South Wales seam)
export function S4(t: number): ShotOut {
  const SC = 1.35, X0 = 1150;
  const act = combine(idle(t, 's4'), crawlHandsKnees(t, DAI, {t0: 9.3, rate: 0.85}));
  const X = X0 - (act.root?.fwd ?? 0) * SC;
  const roofY = FLW - SEAM_U * SC;
  // lamp hooked on his belt: hangs from the front of the hip, swings with the crawl
  const hip = upperToLocal(DAI, act.pose, [0, S.hipY + 6, S.hh * 0.32], -90);
  const swing = 10 * Math.sin((t - 9.3) * 0.85 * 2 * Math.PI * 2);
  const lx = X + hip[0] * SC, ly = FLW + hip[1] * SC;
  const fl: [number, number] = [lx - Math.sin(swing * D) * 56 * SC, ly + Math.cos(swing * D) * 56 * SC];
  const node = (
    <g>
      <RoadwaySide x0={X - 1300} x1={X + 1300} floor={FLW} roofAt={() => roofY} seed="rw4" rails={false} propEvery={300} />
      <Human look={lookAt(t)} id="dai4" x={X} y={FLW} scale={SC} theta={-90} pose={act.pose} expr="determined" blink={blinkAt(t, 'dai4')} />
      <SafetyLamp x={lx} y={ly} s={SC} t={t} swing={swing} />
      <LampDark id="s4" lights={[{x: fl[0], y: fl[1], r: 760}]} base={0.93} />
      <DustMotes t={t} light={{x: fl[0], y: fl[1], r: 600}} n={30} seed="s4d" />
    </g>
  );
  return {cam: hand({x: X - 60, y: FLW - 300, zoom: 1.12 + 0.05 * smooth((t - 9.3) / 2)}, t, 'c4', 1), node};
}

/* ========================= the coal FACE (S5 holing, S6 macro, S7 the tiny lamp, S11 all day) ========================= */
const FLF = 1300;
const FACE_SC = 1.35;
const FACE_ROOF = FLF - SEAM_U * FACE_SC;
export const HITS = [12.82, 13.24, 13.62, 14.22, 14.95, 15.3, 15.95, 16.4, 16.9, 17.4, 17.9, 18.4];
const HITS_DAY = [27.5, 27.95, 28.6, 29.05, 29.7, 30.1];
const BIG = 15.48;   // "swing" — he can't: the ghost of a full swing hits the roof
const FACE_PX = 1050, FACE_PY = FLF - 102 * FACE_SC;   // lying: feet origin (the figure is rotated −90° about it)
/** local (unrotated figure) point → world (rotation −90° about the feet origin) */
const faceW = (p: [number, number]): [number, number] => [FACE_PX + p[1] * FACE_SC, FACE_PY - p[0] * FACE_SC];
export function faceAct(t: number) {
  const day = t > 27;
  const hits = day ? HITS_DAY : HITS;
  const look = day ? -37 - 25 * Math.sin(((t - 27) / 1.6) * 2 * Math.PI) ** 3 : -20;   // all day: the head keeps turning to check the lamp
  return combine(idle(t, 'face'), holing(t, DAI, {hits}), {pose: {headTurn: look - -20}, cues: []});
}
export function pickWorld(t: number) {
  const act = faceAct(t), p = act.prop!;
  const b = upperToLocal(DAI, act.pose, [p.bx, p.by, p.bz], 155), e = upperToLocal(DAI, act.pose, [p.ex, p.ey, p.ez], 155);
  return {act, bL: b, eL: e, eyeW: faceW(e), buttW: faceW(b)};
}
const LAMP_AT: [number, number] = [40, FLF - 88 * FACE_SC];
const FaceSet: React.FC<{t: number; grooveK: number; lampR?: number; ghost?: boolean}> = ({t, grooveK, lampR = 820, ghost}) => {
  const {act, bL, eL, eyeW} = pickWorld(t);
  const hits = t > 27 ? HITS_DAY : HITS;
  const flame: Light = {x: LAMP_AT[0], y: LAMP_AT[1] + 62 * FACE_SC, r: lampR, k: 1 + 0.03 * flick(t)};
  const gx0 = 260, gx1 = 260 + 260 + 300 * grooveK;
  return (
    <g>
      <SeamWall x0={-1400} x1={2400} y0={FACE_ROOF} y1={FLF} seed="face" />
      {/* rock roof + floor */}
      <rect x={-1400} y={-1600} width={3800} height={FACE_ROOF + 1600} fill="#3E3934" stroke={INK} strokeWidth={3} />
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M-1400 ${FACE_ROOF - 40 - i * 80}H2400`} stroke="#4C463F" strokeWidth={6} />)}
      <rect x={-1400} y={FLF} width={3800} height={900} fill="#211D1A" stroke={INK} strokeWidth={3} />
      {/* the holing cut: a dark slot undercutting the coal, chips below it */}
      <path d={`M${gx0} ${FLF - 150} Q${(gx0 + gx1) / 2} ${FLF - 175} ${gx1} ${FLF - 150} L${gx1 + 20} ${FLF - 70} Q${(gx0 + gx1) / 2} ${FLF - 52} ${gx0} ${FLF - 70}Z`} fill="#050404" stroke={INK} strokeWidth={3} />
      <CoalHeap x={(gx0 + gx1) / 2} y={FLF} w={gx1 - gx0} h={34} seed="slack" n={30} />
      {/* pit props along the face and a sprag (short prop) holding up the undercut coal */}
      {[-420, 1330, 1700].map((x, i) => <PitProp key={x} x={x} floor={FLF} roof={FACE_ROOF} seed={`fp${i}`} />)}
      <path d={`M${gx1 - 60} ${FLF - 4} L${gx1 - 20} ${FLF - 150}`} stroke="#6E4E30" strokeWidth={16} strokeLinecap="round" />
      <SafetyLamp x={LAMP_AT[0]} y={LAMP_AT[1]} s={FACE_SC} t={t} blue={0} />
      <ellipse cx={LAMP_AT[0]} cy={FLF + 2} rx={30 * FACE_SC} ry={6} fill="#000" opacity={0.45} />
      {/* Dai lying on his side along the face, back to us, holing */}
      <g transform={`rotate(-90 ${FACE_PX} ${FACE_PY})`}>
        <Human look={lookAt(t)} id="daiF" x={FACE_PX} y={FACE_PY} scale={FACE_SC} theta={155} pose={act.pose} expr="determined" shadow={false}
          blink={Math.max(act.blink ?? 0, blinkAt(t, 'daiF'))} hold={{r: () => <MinerPick butt={bL} eye={eL} />}} />
      </g>
      {hits.map((h) => <ImpactBurst key={h} t={t} at={h} x={eyeW[0] - 20} y={pickWorld(h).eyeW[1]} n={9} color="#1E1B19" seed={`ch${h}`} scale={0.9} />)}
      {ghost && <GhostSwing t={t} />}
      <LampDark id="face" lights={[flame]} base={0.955} warm={0.32} />
      <DustMotes t={t} light={{...flame, r: lampR * 0.8}} n={36} seed="faced" />
    </g>
  );
};
/** "No room to swing it": the ghost of a full overhead swing rises from the pick and smacks into the roof (✕). */
const GhostSwing: React.FC<{t: number}> = ({t}) => {
  if (t < BIG - 0.3 || t > BIG + 0.75) return null;
  const u = clamp((t - (BIG - 0.3)) / 0.3);
  const {eyeW} = pickWorld(BIG - 0.3);
  const end: [number, number] = [eyeW[0] - 140, FACE_ROOF + 14];
  const c: [number, number] = [eyeW[0] + 130, FACE_ROOF - 140];
  const q = (k: number): [number, number] => [(1 - k) * (1 - k) * eyeW[0] + 2 * k * (1 - k) * c[0] + k * k * end[0], (1 - k) * (1 - k) * eyeW[1] + 2 * k * (1 - k) * c[1] + k * k * end[1]];
  const pts = Array.from({length: 25}, (_, n) => q((n / 24) * u));
  const fade = t > BIG + 0.35 ? 1 - (t - BIG - 0.35) / 0.4 : 1;
  const hit = t >= BIG - 0.02;
  return (
    <g opacity={fade}>
      <path d={`M${pts.map((p) => p.join(' ')).join(' L')}`} stroke="#F3E6CC" strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray="22 16" />
      {hit && <g transform={`translate(${end[0]} ${end[1] + 34})`}>
        <path d="M-34 -34 L34 34 M34 -34 L-34 34" stroke="#E0A43A" strokeWidth={14} strokeLinecap="round" />
      </g>}
    </g>
  );
};
export function S5(t: number): ShotOut {
  const g = clamp((t - 12.6) / 6);
  const z = keyed(t, [[11.3, 1.0], [12.7, 1.06, 'dollyTension'], [14.8, 1.12, 'dollyTension']]);
  return {cam: hand({x: 520, y: 1080, zoom: z}, t, 'c5', 1), node: <FaceSet t={t} grooveK={g} />};
}
export function S6(t: number): ShotOut {
  const {eyeW} = pickWorld(14.9);
  return {cam: hand({x: eyeW[0] + 40, y: (eyeW[1] + FACE_ROOF) / 2 + 60, zoom: keyed(t, [[14.8, 1.45], [16.2, 1.55, 'dollyTension']])}, t, 'c6', 0.8), node: <FaceSet t={t} grooveK={clamp((t - 12.6) / 6)} ghost />};
}
export function S7(t: number): ShotOut {
  // pull out from the flame: zoom eased in log space (steady feel), no handheld at 5x (it would be magnified)
  const u = smooth((t - 16.25) / 2.2), z = Math.exp(Math.log(5) + (Math.log(0.62) - Math.log(5)) * u);
  const c: Cam = {x: LAMP_AT[0] + (520 - LAMP_AT[0]) * u, y: LAMP_AT[1] + 70 * FACE_SC + (1000 - LAMP_AT[1] - 70 * FACE_SC) * u, zoom: z};
  return {cam: c, node: <FaceSet t={t} grooveK={clamp((t - 12.6) / 6)} lampR={680} />};
}
export function S11(t: number): ShotOut {
  return {cam: hand({x: 360, y: 1080, zoom: keyed(t, [[27.15, 1.25], [30.25, 1.36, 'dollyTension']])}, t, 'c11', 0.7), node: <FaceSet t={t} grooveK={1} lampR={760} />};
}

/* =================== S8 / S9 / S10b — kneeling, the lamp raised to the roof: the gas test =================== */
const FLK = 1500;
export const T_BLUE = 21.86;
/** kneeling hunched under the low roof (thighs upright, shins on the floor), the lamp in the left hand held up in front of
 *  his face; `raise` 0..1 lifts it toward the roof (the real test: firedamp is lighter than air and gathers up there). */
export function kneelAct(t: number, raise: number): Act {
  const k = crawlHandsKnees(0, DAI, {t0: 0, rate: 0, lean: 30});
  const p: Pose = {...k.pose};
  const body: Pose = {lean: 30, pelvis: p.pelvis};
  p.footL = [S.hw * 0.4, 14, -S.legSeg * 0.95]; p.footR = [-S.hw * 0.4, 14, -S.legSeg * 0.95];
  const lampHand: [number, number, number] = [S.sw * 0.12, S.shoulderY - (0.12 + 0.3 * raise) * S.armLen, (0.66 - 0.1 * raise) * S.armLen];
  p.armL = armTo(DAI, 'l', lampHand, -0.6, GRIP); p.handL = 'grip';
  p.armR = {out: 0.1, down: 0.8, fwd: 0.45}; p.handR = 'relaxed';
  p.headNod = -16 - 24 * raise; p.breath = 0.5 + 0.3 * Math.sin(t * 2);
  return combine(idle(t, 'kneel'), {pose: p, cues: []});
}
const raiseAt = (t: number) => keyed(t, [[21.2, 0], [23.2, 1, 'heavyLift']]);
const blueAt = (t: number) => clamp(smooth((t - T_BLUE) / 0.75));
const KneelSet: React.FC<{t: number; act: Act; SC: number; X: number; th: number; expr: string; lookY: number; blue: number; gas: number; swing: number; spark?: number}> = ({t, act, SC, X, th, expr, lookY, blue, gas, swing}) => {
  const hr: HR = {};
  const roofY = FLK - SEAM_U * SC;
  return (
    <g>
      <SeamWall x0={-1000} x1={2200} y0={roofY} y1={FLK} seed="kn" />
      <rect x={-1000} y={-2000} width={3200} height={roofY + 2000} fill="#3E3934" stroke={INK} strokeWidth={3} />
      {Array.from({length: 7}, (_, i) => <path key={i} d={`M-1000 ${roofY - 40 - i * 80}H2200`} stroke="#4C463F" strokeWidth={6} />)}
      <rect x={-1000} y={FLK} width={3200} height={900} fill="#211D1A" stroke={INK} strokeWidth={3} />
      <PitProp x={X + 760} floor={FLK} roof={roofY} seed="kp1" w={56} />
      <PitProp x={X - 700} floor={FLK} roof={roofY} seed="kp2" w={56} />
      {/* the invisible gas, made visible: a faint shimmering layer gathered under the roof */}
      {gas > 0.01 && <g opacity={gas}>{Array.from({length: 4}, (_, i) => <path key={i} d={`M-1000 ${roofY + 16 + i * 22 + 6 * Math.sin(t * 2 + i)} Q${X} ${roofY + 30 + i * 24 + 10 * Math.sin(t * 1.6 + i * 2)} 2200 ${roofY + 18 + i * 22}`} stroke="#9FC8FF" strokeWidth={14 - i * 2} opacity={0.22 - i * 0.04} fill="none" />)}</g>}
      <Human look={lookAt(t)} id="daiK" x={X} y={FLK} scale={SC} theta={th} pose={act.pose} expr={act.expr ?? expr} blink={Math.max(act.blink ?? 0, blinkAt(t, 'daiK', {min: 3.5, max: 6}))} lookX={0.55} lookY={lookY}
        hold={{lOver: lampIn(t, swing, blue)}} onHands={(h) => { hr.l = h.l; }} />
      <Later f={() => { const [fx, fy] = flameOf(hr.l!, swing, X, FLK, SC); const L = {x: fx, y: fy, r: 900, k: 1 + 0.03 * flick(t)}; return <><LampDark id="kn" lights={[L]} base={0.95} warm={0.36} /><DustMotes t={t} light={{...L, r: 520}} n={26} seed="knd" amt={0.7} /></>; }} />
    </g>
  );
};
export function kneelFlame(t: number, SC: number, X: number, th: number): [number, number] {
  // where the lamp flame is (world) — the same chain the figure uses (hand frame via a dry render is not available here,
  // so the scene asks the rig: upper-frame grip point → local → world, plus the lamp's hang)
  const r = raiseAt(t), act = kneelAct(t, r);
  const hp = upperToLocal(DAI, act.pose, [S.sw * 0.12, S.shoulderY - (0.12 + 0.3 * r) * S.armLen, (0.66 - 0.1 * r) * S.armLen], th);
  return [X + hp[0] * SC, FLK + (hp[1] + LAMP_FLAME[1] - 6) * SC];
}
export function S8(t: number): ShotOut {
  const SC = 2.0, X = 430, th = 62;
  const act = kneelAct(t, raiseAt(t));
  const f = kneelFlame(t, SC, X, th);
  return {cam: camDollyTension(t, {t0: 18.75, dur: 2.3, from: {x: 560, y: 1000, zoom: 1.0}, to: {x: f[0] - 40, y: f[1] - 40, zoom: 1.18}}),
    node: <KneelSet t={t} act={act} SC={SC} X={X} th={th} expr="thinking" lookY={-0.2} blue={0} gas={0} swing={2 * Math.sin(t * 2)} />};
}
export function S9(t: number): ShotOut {
  const SC = 2.0, X = 430, th = 62;
  const act = kneelAct(t, raiseAt(t));
  const f = kneelFlame(t, SC, X, th);
  const z = keyed(t, [[21.1, 2.3], [at('blue') - 0.06, 2.3], [at('blue') + 0.2, 2.75, 'punch'], [24.4, 2.85]]);
  return {cam: hand({x: f[0] + 20, y: f[1] - 40, zoom: z}, t, 'c9', 0.5),
    node: <KneelSet t={t} act={act} SC={SC} X={X} th={th} expr="thinking" lookY={-0.55} blue={blueAt(t)} gas={smooth((t - 23.2) / 0.6)} swing={1.5 * Math.sin(t * 2)} />};
}
export const T_SPARK = 24.72;
export function S10b(t: number): ShotOut {
  const SC = 2.0, X = 430, th = 62;
  const fl = flinchHazard(t, DAI, {at: 26.12, side: 'r', size: 0.3});
  const act = combine(kneelAct(t, 1), {pose: {headNod: -10, headTurn: -14}, cues: []}, {pose: {shrug: fl.pose.shrug, sway: fl.pose.sway}, cues: []});
  const relief = smooth((t - 26.7) / 0.4);
  const f = kneelFlame(t, SC, X, th);
  return {cam: hand({x: f[0] - 120, y: f[1] - 20, zoom: keyed(t, [[25.6, 1.55], [27.15, 1.72, 'dollyTension']])}, t, 'c10b', 0.4),
    node: <KneelSet t={t} act={{...act, expr: 'afraid', blink: t > 26.12 && t < 26.22 ? 1 : 0}} SC={SC} X={X} th={th} expr="afraid" lookY={-0.9 + 0.6 * relief} blue={1} gas={1} swing={1.5 * Math.sin(t * 2)} />};
}

/* ============================== S10a — "One spark": the pick strikes stone in the coal ============================== */
export function S10a(t: number): ShotOut {
  const tau = t - T_SPARK;
  const strike = keyed(t, [[24.4, 0], [T_SPARK - 0.12, -1, 'windUp'], [T_SPARK, 0, 'strike'], [T_SPARK + 0.4, -0.2, 'recover']]);
  const tip: [number, number] = [560 + 40 * strike, 1180 + 70 * strike];
  // the spark: slow-motion arc up toward the gas under the roof, cooling yellow → orange → red, dies before it gets there
  const sp = tau > 0 ? {x: tip[0] + 260 * tau - 40 * tau * tau, y: tip[1] - 520 * tau + 140 * tau * tau} : null;
  const life = clamp(1 - tau / 0.95);
  const col = life > 0.6 ? '#FFF2B0' : life > 0.3 ? '#FFB347' : '#E0452A';
  const node = (
    <g>
      <SeamWall x0={-400} x1={1500} y0={300} y1={1600} seed="sp" />
      <rect x={-400} y={-400} width={1900} height={700} fill="#3E3934" stroke={INK} strokeWidth={3} />
      <g opacity={0.9}>{Array.from({length: 4}, (_, i) => <path key={i} d={`M-400 ${330 + i * 26 + 6 * Math.sin(t * 2 + i)} Q540 ${350 + i * 26} 1500 ${334 + i * 24}`} stroke="#9FC8FF" strokeWidth={16 - i * 3} opacity={0.2} fill="none" />)}</g>
      {/* a grey band of stone in the coal: steel on stone makes sparks */}
      <path d="M-400 1165 Q300 1140 700 1180 Q1100 1215 1500 1175 L1500 1225 Q1000 1262 600 1232 Q200 1205 -400 1215Z" fill="#5F5B55" stroke={INK} strokeWidth={3} />
      <path d="M-400 1190 Q500 1185 1500 1200" stroke="#9A958C" strokeWidth={5} opacity={0.6} fill="none" />
      <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${-150 + 8 * strike})`}>
        <MinerPick butt={[-760, 0]} eye={[-150, 0]} s={2} face={-1} />
      </g>
      {sp && life > 0 && <g>
        <circle cx={sp.x} cy={sp.y} r={34 * life} fill="#FFB347" opacity={0.25 * life} />
        <path d={`M${sp.x} ${sp.y}l${-26} ${34}`} stroke={col} strokeWidth={6} strokeLinecap="round" opacity={0.6 * life} />
        <circle cx={sp.x} cy={sp.y} r={7} fill={col} />
      </g>}
      <ImpactBurst t={t} at={T_SPARK} x={tip[0]} y={tip[1]} n={8} color="#5C5750" seed="spk" scale={1.2} />
      <LampDark id="spk" lights={[{x: 1100, y: 1500, r: 1300}, ...(sp && life > 0 ? [{x: sp.x, y: sp.y, r: 260 * life}] : [])]} base={0.95} warm={0.25} />
    </g>
  );
  const fy = sp ? Math.max(700, Math.min(1100, sp.y + 120)) : 1100;
  return {cam: {x: 600, y: keyed(t, [[24.4, 1100], [T_SPARK + 0.05, 1100], [25.6, fy, 'dollyTension']]), zoom: 1.08}, node};
}

/* ============================ S12a — shovelling into the tram; S12b — pushing it out ============================ */
const FLS = 1450, SCS = 1.22, ROOF_S = FLS - 660 * SCS;
const TRAM_X = 600;
export function S12a(t: number): ShotOut {
  const X = 260;
  const act = combine(idle(t, 's12'), shovelLoad(t, DAI, {t0: 30.1, period: 1.15, tramTop: 290, pileZ: 250, tramZ: 400}));
  const p = act.prop!;
  const grip: [number, number] = [X + p.gripZ * SCS, FLS + p.gripY * SCS], tip: [number, number] = [X + p.bladeZ * SCS, FLS + p.bladeY * SCS];
  const filled = clamp((t - 30.1) / 2.4);
  const lamp: Light = {x: X + 520 * SCS + 10, y: ROOF_S + 160 + 62 * SCS, r: 900};
  const node = (
    <g>
      <RoadwaySide x0={-1200} x1={2300} floor={FLS} roofAt={() => ROOF_S} seed="rw12" />
      <TimberSet x={X + 520 * SCS} floor={FLS} roof={ROOF_S} side seed="lh" />
      <SafetyLamp x={X + 520 * SCS + 10} y={ROOF_S + 160} s={SCS} t={t} />
      <Tram x={X + 340 * SCS} y={FLS} s={SCS} heap={0.35 + 0.65 * filled} chalk="37" seed="t37" />
      <CoalHeap x={X + 255 * SCS} y={FLS} w={200} h={70 * (1 - 0.5 * filled)} seed="pile12" />
      <Human look={lookAt(t)} id="dai12" x={X} y={FLS} scale={SCS} theta={90} pose={act.pose} expr="determined" blink={blinkAt(t, 'dai12')} />
      <ShovelDraw grip={grip} tip={tip} load={p.scoopFull} turn={p.tip} />
      <LampDark id="s12" lights={[lamp]} base={0.93} />
      <DustMotes t={t} light={lamp} n={40} seed="s12d" amt={1.2} />
    </g>
  );
  return {cam: hand({x: 520, y: FLS - 380, zoom: keyed(t, [[30.25, 1.02], [32.55, 1.1, 'dollyTension']])}, t, 'c12', 1), node};
}
const ShovelDraw: React.FC<{grip: [number, number]; tip: [number, number]; load: number; turn: number}> = (p) => {
  return <Shovel grip={p.grip} tip={p.tip} s={SCS} load={p.load} turn={p.turn} />;
};
export function S12b(t: number): ShotOut {
  const X0 = 200;
  const act = combine(idle(t, 's12b'), pushTram(t, DAI, {t0: 32.5, tramBackY: 262, speed: 120}));
  const fwd = act.root?.fwd ?? 0, X = X0 + fwd * SCS;
  const tramX = X0 + act.prop!.tramZ * SCS;
  const roll = ((tramX - X0) / (48 * SCS)) * 180 / Math.PI;
  const lamp: Light = {x: X + 60, y: FLS - 380, r: 820};
  const node = (
    <g>
      <RoadwaySide x0={-1000} x1={3000} floor={FLS} roofAt={() => ROOF_S} seed="rw12b" />
      <Tram x={tramX} y={FLS} s={SCS} heap={1} chalk="37" seed="t37" roll={roll} />
      <Human look={lookAt(t)} id="dai12b" x={X} y={FLS} scale={SCS} theta={90} pose={act.pose} expr="determined" blink={blinkAt(t, 'dai12b')}
        hold={{}} />
      {/* his lamp hooked on the tram's back edge (lamps rode on the drams) */}
      <SafetyLamp x={tramX + 8} y={FLS - 290 * SCS - 4} s={SCS} t={t} swing={6 * Math.sin(t * 5)} />
      <LampDark id="s12b" lights={[{x: tramX + 8, y: FLS - 290 * SCS + 58 * SCS, r: 900}]} base={0.93} />
    </g>
  );
  void lamp;
  return {cam: hand({x: X + 260, y: FLS - 380, zoom: 1.04}, t, 'c12b', 1.2), node};
}

/* ================== S13a/b/c — black dust: clothes, skin, lungs (MCU, lamp hung on a prop beside him) ================== */
export function S13(t: number, part: 'a' | 'b' | 'c'): ShotOut {
  const SC = part === 'a' ? 2.0 : 2.45, X = 520, FL = part === 'a' ? 1980 : 2160;
  const slap = keyed(t, [[35.55, 0], [35.85, 1, 'windUp'], [35.95, 1.15, 'strike'], [36.4, 0, 'recover']]);
  let act = combine(idle(t, 's13'), {pose: {lean: 8, headNod: 4}, cues: []});
  if (part === 'a') act = combine(act, {pose: {armR: slap > 0.02 ? armTo(DAI, 'r', [S.sw * 0.55, S.shoulderY + 0.62 * S.armLen, 0.3 * S.armLen], -0.3) : undefined, handR: 'flat', armL: {out: 0.06, down: 0.8, fwd: 0.3}}, cues: []});
  if (part === 'b') act = combine(act, {pose: {headNod: -4}, cues: []});
  if (part === 'c') act = combine(act, coughingFit(t, {at: 37.98, count: 3, seed: 'dai'}));
  const lamp: Light = {x: X + 330, y: FL - 760 * SC / 2.0, r: 1000, k: 1 + 0.03 * flick(t)};
  const puffAt = part === 'a' ? 35.95 : 37.98;
  const node = (
    <g>
      <RoadwaySide x0={-800} x1={2000} floor={FL} roofAt={() => FL - 700 * SC} seed="rw13" rails={false} />
      <TimberSet x={X + 330} floor={FL} roof={FL - 700 * SC} side seed="t13" s={1.4} />
      <SafetyLamp x={X + 330} y={lamp.y - 62 * SC} s={SC} t={t} />
      <Human look={lookAt(t)} id="dai13" x={X} y={FL} scale={SC} theta={24} pose={act.pose} expr={act.expr ?? (part === 'b' ? 'tired' : 'determined')}
        blink={Math.max(act.blink ?? 0, blinkAt(t, 'dai13'), part === 'b' && t > 37.2 && t < 37.3 ? 1 : 0)} lookX={0.1} lookY={0.05} />
      {/* falling dust settling on him */}
      <DustMotes t={t} light={{...lamp, x: X, y: lamp.y + 200, r: 700}} n={80} seed="s13d" amt={1.6} fall={70} />
      {t > puffAt && t < puffAt + 1.2 && Array.from({length: 10}, (_, i) => { const tau = t - puffAt; const a = (i / 10) * 6.28;
        const cx = part === 'a' ? X - 40 * SC : X + 20 * SC, cy = part === 'a' ? FL - 330 * SC : FL - 520 * SC;
        return <circle key={i} cx={cx + Math.cos(a) * 90 * tau * (1 + hash01('pf', i))} cy={cy + Math.sin(a) * 60 * tau - 40 * tau} r={14 + 40 * tau} fill="#3A3530" opacity={0.45 * (1 - tau / 1.2)} />; })}
      <LampDark id="s13" lights={[lamp]} base={0.9} warm={0.3} />
    </g>
  );
  const cam = part === 'a' ? {x: 480, y: FL - 640 * SC / 2.0 * 2.0 + 340, zoom: keyed(t, [[34.45, 1.0], [36.8, 1.08, 'dollyTension']])}
    : part === 'b' ? {x: X + 20, y: FL - 560 * SC + 40, zoom: keyed(t, [[36.8, 1.05], [37.8, 1.14, 'dollyTension']])}
      : {x: X, y: FL - 540 * SC + 60, zoom: 1.0};
  return {cam: hand(cam, t, 'c13' + part, 1), node};
}
