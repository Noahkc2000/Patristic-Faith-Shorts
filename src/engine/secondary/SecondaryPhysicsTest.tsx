/* QA composition `SecondaryPhysicsTest` (T3 secondary + object physics, 2026-12-18). 8 panels, 6 s (180 f), 1080×1920:
   1 ROBE + FEET  — a robed figure walks with an EASED path, stops and steps back: FootLock keeps planted feet at 0 px/frame
                    slide (meter), the simulated hem (robeHem) trails, is kicked by the feet and lifts in a breeze gust.
   2 HAIR + VEIL  — a head turns and nods: long hair clumps + beard tips lag and settle, a veil tail streams in the wind.
   3 PROPS        — a lantern on a bail swings as the hand moves (true pendulum), a firm staff only lags a little, a
                    hand-off with shared contact + receiver dip, a jar set down that rocks and settles.
   4 TOPPLE       — a column topples (θ'' = 3g/2L·sinθ), hit-stop + 3–6 px shake + ground dust at the slap; a stone rolls.
   5 SPLASH       — a stone into water: crown → jet → droplets → rings (repeats every 2.5 s).
   6 ANIMALS      — donkey: head dips on each fore footfall, ears jiggle + swivel independently, tail lashes; a fish swims
                    with a carangiform wave; a dove walks with a hold-and-thrust head-bob.
   7 CROWD        — six people in a press; a shove at 1.2 s travels through them (lean + recovery).
   8 CONTACT      — A reaches to B's moving shoulder (handOn, clamped to the arm ring), then leads B by the hand (leadByHand).
   Register in src/Root.tsx (proposed, not done by T3):
     import {SecondaryPhysicsTest} from './engine/secondary/SecondaryPhysicsTest';
     <Composition id="SecondaryPhysicsTest" component={SecondaryPhysicsTest} durationInFrames={180} fps={FPS} width={W} height={H} /> */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {V2, Xform, smoother, smoothPath, applyX} from './SimCore';
import {WIND_PRESETS, makeWind} from './WindField';
import {robeHem, robePathFromSheet, foldLines, clothStrip, ribbonPath} from './ClothStrip';
import {hairClumps, LONG_HAIR_CLUMPS, BEARD_TIP_CLUMPS, Clump} from './HairBeard';
import {footLock, FootLockSpec} from './FootLock';
import {heldProp, handOff, setDown} from './PropCoupling';
import {impactSpec, hitStop, topple, dustPlume, waterSplash, rollBody} from './ImpactKit';
import {foreFootNod, earPair, tailSwish, tailPoints, fishBody, doveHeadBob, strideHzFor} from './AnimalSecondary';
import {crowdJostle, Agent} from './CrowdJostle';
import {handOn, leadByHand, Figure, toWorld} from './ContactSolver';
import {quadrupedGait} from '../PhysicsEngine';
import {ANIMAL_GAITS} from '../MotionLibrary';

const INK = '#16110C';
const PW = 540, PH = 480;
const ease = (u: number) => smoother(u);
const Panel: React.FC<{i: number; label: string; bg: string; children: React.ReactNode; shake?: V2}> = ({i, label, bg, children, shake}) => {
  const x = (i % 2) * PW, y = Math.floor(i / 2) * PH;
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={`sp${i}`}><rect width={PW} height={PH} /></clipPath>
      <rect width={PW} height={PH} fill={bg} />
      <g clipPath={`url(#sp${i})`}><g transform={shake ? `translate(${shake[0].toFixed(2)} ${shake[1].toFixed(2)})` : undefined}>{children}</g></g>
      <rect width={PW} height={PH} fill="none" stroke={INK} strokeWidth={3} />
      <text x={12} y={30} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={22} fill={INK}>{label}</text>
    </g>
  );
};
const ribbon = (pts: V2[], w0: number, w1: number, fill: string, k: string) => <path key={k} d={ribbonPath(pts, w0, w1)} fill={fill} stroke={INK} strokeWidth={2} strokeLinejoin="round" />;

export const SecondaryPhysicsTest: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  const breeze = makeWind({...WIND_PRESETS.breeze, seed: 3});

  /* 1 — robe + feet */
  const S1 = 0.34, G1 = 420;
  const root1 = (tt: number) => 110 + 280 * ease((tt - 0.4) / 3.0) - 50 * ease((tt - 4.4) / 0.6);
  const fl: FootLockSpec = {key: 'spt:feet', t, rootX: root1, groundY: G1, scale: S1};
  const F = footLock(fl), Fp = footLock({...fl, t: Math.max(0, t - 1 / fps)});
  const slide = Math.max(F.l.planted && Fp.l.planted ? Math.abs(F.l.x - Fp.l.x) : 0, F.r.planted && Fp.r.planted ? Math.abs(F.r.x - Fp.r.x) : 0);
  const body1 = (tt: number): Xform => ({x: root1(tt), y: G1, s: S1});
  const feet1 = (tt: number) => { const q = footLock({...fl, t: tt}); return {l: [q.l.fwd * q.dir, -q.l.lift] as V2, r: [q.r.fwd * q.dir, -q.r.lift] as V2}; };
  const robe = robeHem({key: 'spt', t, body: body1, feet: feet1, wind: breeze.accel, fabric: 'wool'});

  /* 2 — hair, beard, veil on a moving head */
  const head2 = (tt: number): Xform => ({x: 270 + 60 * Math.sin(tt * 1.3) * ease(tt / 0.6), y: 470 + (tt > 2.2 && tt < 2.8 ? 18 * Math.sin(((tt - 2.2) / 0.6) * Math.PI) : 0),
    rot: 10 * ease((tt - 1.0) / 0.4) - 18 * ease((tt - 3.4) / 0.35) + 8 * ease((tt - 4.6) / 0.5), s: 0.5});
  const hairSpecs: Clump[] = [...LONG_HAIR_CLUMPS(1), ...LONG_HAIR_CLUMPS(-1)];
  const hair = hairClumps({key: 'spt:hair', t, head: head2, clumps: hairSpecs, wind: breeze.accel});
  const beardSpecs = BEARD_TIP_CLUMPS(true);
  const beard = hairClumps({key: 'spt:beard', t, head: head2, clumps: beardSpecs, headCollider: false});
  const veil = clothStrip({key: 'spt:veil', t, n: 7, length: 150, fabric: 'veil', wind: breeze.accel, pxPerM: 200,
    root: (tt) => applyX(head2(tt), [-120, -600]), rootDir: (tt) => -20 - (head2(tt).rot ?? 0)});

  /* 3 — props */
  const hand3 = (tt: number): Xform => ({x: 140 + 120 * ease((tt - 0.5) / 0.7) - 90 * ease((tt - 1.6) / 0.5), y: 170 - 20 * Math.sin(Math.min(1, Math.max(0, (tt - 0.5) / 1.6)) * Math.PI), rot: 0, s: 0.5});
  const lantern = heldProp(t, {hand: hand3, grip: 'hanging', comDist: 70, massKg: 0.6});
  const staffHand = (tt: number): Xform => ({x: 420 + 40 * ease((tt - 0.8) / 0.25) - 40 * ease((tt - 1.8) / 0.25), y: 150, rot: 0, s: 0.5});
  const staff = heldProp(t, {hand: staffHand, grip: 'firm', comDist: 30, rest: 180, massKg: 2});
  const giver = (tt: number): V2 => [120 + 120 * ease((tt - 2.4) / 0.6), 330];
  const recv = (tt: number): V2 => [400 - 110 * ease((tt - 2.5) / 0.6) + 60 * ease((tt - 3.5) / 0.6), 330];
  const ho = handOff(t, {giver, receiver: recv, at: 3.2, massKg: 3, giverOffset: [-18, 0], receiverOffset: [18, 0]});
  const jar = setDown(t, {carry: (tt) => [270, 300 + 140 * ease((tt - 4.0) / 0.7)], surfaceY: 440, tContact: 4.7, material: 'tippable'});

  /* 4 — topple + dust + roll */
  const tp = topple(t, {t0: 0.6, lengthPx: 230, pxPerM: 160, theta0: 3, e: 0.15});
  const imp = tp.impacts[0];
  const spec = impactSpec({massKg: 400, speed: 6, material: 'stone'});
  const local4 = hitStop(t, imp !== undefined ? [{at: imp, frames: spec.hitStopFrames}] : []);
  const tp2 = topple(local4, {t0: 0.6, lengthPx: 230, pxPerM: 160, theta0: 3, e: 0.15});
  const since = imp !== undefined ? t - imp : -1;
  const shakeK = since >= 0 && since * fps < spec.shakeFrames ? Math.pow(1 - (since * fps) / spec.shakeFrames, 2) : 0;
  const shake4: V2 = [spec.shakePx * shakeK * Math.sin(f * 2.7), spec.shakePx * shakeK * Math.cos(f * 3.1)];
  const dust4 = imp !== undefined ? dustPlume({seed: 4, tSince: since, x: 160 + 230, groundY: 420, count: spec.dust, dir: 1}) : [];
  const roll = rollBody(t, {t0: 3.2, v0: 260, radius: 38, crr: 0.06, pxPerM: 160});

  /* 5 — splash */
  const ts5 = ((t - 0.6) % 2.5 + 2.5) % 2.5;
  const sp = waterSplash({seed: Math.floor((t - 0.6) / 2.5) + 7, tSince: t < 0.6 ? -1 : ts5, x: 270, surfaceY: 300, size: 40});
  const stoneY = t < 0.6 ? 60 + 240 * (t / 0.6) ** 2 : ts5 > 2.1 ? 60 + 240 * ((ts5 - 2.1) / 0.4) ** 2 : -100;

  /* 6 — animals */
  const g = ANIMAL_GAITS.donkeyWalk, dHz = strideHzFor(200);
  const qg = quadrupedGait(t, 'walk', {hz: dHz});
  const dPh = (t * dHz) % 1;
  const nod = foreFootNod(dPh, g.LF, g.RF, 7);
  const dX = 160 + ((t * 40) % 140);
  const headX = (tt: number): Xform => ({x: 160 + ((tt * 40) % 140) + 110, y: 150 + quadrupedGait(tt, 'walk', {hz: dHz}).bob, rot: foreFootNod((tt * dHz) % 1, g.LF, g.RF, 7), s: 1});
  const ears = earPair(t, {head: headX, base: {l: [-6, -22], r: [6, -22]}, attend: [[0, 0], [3, -25], [4.5, 10]], seed: 2});
  const tail = tailPoints([dX - 85, 135 + qg.bob], 10, 13, tailSwish(t, {seed: 3, strideHz: dHz}));
  const fish = fishBody(t, {L: 120, speedBL: 1.6});
  const fishX = 80 + ((t * 120 * 1.6 * 0.5) % 420);
  const doveBody = (tt: number) => 60 + tt * 70;
  const dove = doveHeadBob(t, doveBody);

  /* 7 — crowd */
  const agents: Agent[] = [0, 1, 2, 3, 4, 5].map((i) => ({x: 70 + i * 80, r: 42}));
  const cj = crowdJostle({key: 'spt:crowd', t, agents, shoves: [{at: 1.2, x: 40, strength: 1.4, dir: 1, radius: 140}, {at: 3.6, x: 500, strength: 1.1, dir: -1, radius: 120}]});

  /* 8 — contact: A's hand on B's shoulder, then A leads B */
  const Bx = (tt: number) => 360 + 20 * Math.sin(tt * 2);
  const A = (tt: number): Figure => ({x: 180 + 140 * ease((tt - 3.2) / 1.8), y: 430, scale: 0.4});
  const leadX = (tt: number) => A(tt).x;
  const lb = leadByHand(t, {leaderX: leadX, gap: 120, span: 150});
  const B = (tt: number): Figure => ({x: tt < 3.2 ? Bx(tt) : leadByHand(tt, {leaderX: leadX, gap: 120, span: 150}).x + (Bx(3.2) - leadByHand(3.2, {leaderX: leadX, gap: 120, span: 150}).x) * (1 - ease((tt - 3.2) / 0.6)), y: 430, scale: 0.4, flip: true});
  const ho8 = handOn(t, {me: A, side: 1, point: (tt) => toWorld(B(tt), [80, -330]), from: [92, -217], tTouch: 1.2, tRelease: 2.8});
  const aHand = toWorld(A(t), ho8.hand);
  const fig = (F8: Figure, col: string) => {
    const hd = toWorld(F8, [0, -545]), sh = toWorld(F8, [0, -405]);
    return <g><path d={`M ${F8.x - 45} ${F8.y} L ${F8.x - 35} ${sh[1]} L ${F8.x + 35} ${sh[1]} L ${F8.x + 45} ${F8.y} Z`} fill={col} stroke={INK} strokeWidth={3} /><circle cx={hd[0]} cy={hd[1]} r={50} fill="#C99A72" stroke={INK} strokeWidth={3} /></g>;
  };

  return (
    <AbsoluteFill style={{background: '#EDE4D3'}}>
      <svg width={1080} height={1920}>
        <Panel i={0} label={`1 ROBE + FOOT LOCK  slide ${slide.toFixed(2)} px/f`} bg="#E8DCC4">
          <line x1={0} y1={G1} x2={PW} y2={G1} stroke={INK} strokeWidth={2} />
          {[F.l, F.r].map((q, k) => <ellipse key={k} cx={q.x} cy={q.y - 4} rx={16} ry={6} fill={q.planted ? '#3A2A1A' : '#8A6A4A'} stroke={INK} strokeWidth={2} />)}
          <g transform={`translate(${root1(t)} ${G1 + F.hipBob * S1}) scale(${S1})`}>
            <path d={robePathFromSheet(robe, true)} fill="#7A5A3A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            {foldLines(robe).map(([d, a], k) => <path key={k} d={d} fill="none" stroke="#3E2A18" strokeWidth={7} opacity={a} strokeLinecap="round" />)}
            <circle cx={0} cy={-545} r={125} fill="#C99A72" stroke={INK} strokeWidth={8} />
          </g>
        </Panel>
        <Panel i={1} label="2 HAIR + BEARD + VEIL" bg="#DCE3E8">
          {ribbon(veil, 34, 18, '#E9DFC8', 'v')}
          {hair.map((pts, k) => ribbon(pts, (hairSpecs[k].width ?? 26) * 0.5, 2, '#4A2E1A', `h${k}`))}
          {(() => { const X = head2(t), c = applyX(X, [0, -545]); return <circle cx={c[0]} cy={c[1]} r={125 * 0.5} fill="#C99A72" stroke={INK} strokeWidth={4} />; })()}
          {beard.map((pts, k) => ribbon(pts, (beardSpecs[k].width ?? 22) * 0.5, 2, '#3A2414', `b${k}`))}
        </Panel>
        <Panel i={2} label="3 PROPS: pendulum · staff · hand-off · set down" bg="#E8E2CC">
          <circle cx={hand3(t).x} cy={hand3(t).y} r={10} fill="#C99A72" stroke={INK} strokeWidth={2} />
          <g transform={`translate(${lantern.grip[0]} ${lantern.grip[1]}) rotate(${lantern.rot})`}><line x1={0} y1={0} x2={0} y2={35} stroke={INK} strokeWidth={2} /><rect x={-12} y={35} width={24} height={30} rx={4} fill="#C8A24A" stroke={INK} strokeWidth={2} /></g>
          <g transform={`translate(${staff.grip[0]} ${staff.grip[1]}) rotate(${staff.rot})`}><line x1={0} y1={-110} x2={0} y2={150} stroke="#6A4A2A" strokeWidth={8} strokeLinecap="round" /></g>
          <circle cx={giver(t)[0]} cy={giver(t)[1]} r={10} fill="#C99A72" stroke={INK} strokeWidth={2} />
          <circle cx={recv(t)[0]} cy={recv(t)[1] + ho.receiverDip} r={10} fill="#B88A62" stroke={INK} strokeWidth={2} />
          <rect x={ho.pos[0] - 30} y={ho.pos[1] - 14} width={60} height={28} rx={5} fill="#8A5A2A" stroke={INK} strokeWidth={2} />
          <text x={ho.pos[0] - 26} y={ho.pos[1] - 22} fontSize={16} fill={INK}>{ho.holder}</text>
          <rect x={180} y={440} width={180} height={14} fill="#6A4A2A" stroke={INK} strokeWidth={2} />
          <g transform={`translate(${jar.pos[0]} ${jar.pos[1]}) rotate(${jar.rock}) scale(${jar.sx} ${jar.sy})`}><path d="M -16 0 L -20 -40 Q -20 -60 -8 -64 L 8 -64 Q 20 -60 20 -40 L 16 0 Z" fill="#B06A3A" stroke={INK} strokeWidth={2} /></g>
        </Panel>
        <Panel i={3} label={`4 TOPPLE  hit-stop ${spec.hitStopFrames} f  shake ${spec.shakePx.toFixed(1)} px`} bg="#E4DCCC" shake={shake4}>
          <line x1={0} y1={420} x2={PW} y2={420} stroke={INK} strokeWidth={2} />
          <g transform={`rotate(${tp2.angle} 160 420)`}><rect x={142} y={190} width={36} height={230} fill="#D8CDB8" stroke={INK} strokeWidth={3} /></g>
          {dust4.map((p, k) => <circle key={k} cx={p.x} cy={p.y} r={p.r} fill="#C8B79A" opacity={p.alpha} />)}
          <g transform={`translate(${60 + roll.x} 382) rotate(${roll.rot})`}><circle r={38} fill="#A89C88" stroke={INK} strokeWidth={3} /><line x1={0} y1={-38} x2={0} y2={0} stroke={INK} strokeWidth={3} /></g>
        </Panel>
        <Panel i={4} label="5 SPLASH: crown → jet → rings" bg="#CFE0E6">
          <rect x={0} y={300} width={PW} height={180} fill="#5C8FA3" />
          {sp.rings.map((r, k) => <ellipse key={k} cx={270} cy={300} rx={r.r} ry={r.r * 0.22} fill="none" stroke="#EAF4F7" strokeWidth={3} opacity={r.alpha} />)}
          {sp.crown && <path d={`M ${270 - sp.crown.halfW} 300 Q ${270 - sp.crown.halfW * 0.8} ${300 - sp.crown.h} ${270 - sp.crown.halfW * 0.55} ${300 - sp.crown.h * 1.1} L ${270 - sp.crown.halfW * 0.45} 300 Z M ${270 + sp.crown.halfW} 300 Q ${270 + sp.crown.halfW * 0.8} ${300 - sp.crown.h} ${270 + sp.crown.halfW * 0.55} ${300 - sp.crown.h * 1.1} L ${270 + sp.crown.halfW * 0.45} 300 Z`} fill="#EAF4F7" stroke="#2E5A6A" strokeWidth={2} />}
          {sp.jet && <path d={`M ${270 - sp.jet.w / 2} 300 Q 270 ${300 - sp.jet.h * 1.1} ${270 + sp.jet.w / 2} 300 Z`} fill="#EAF4F7" stroke="#2E5A6A" strokeWidth={2} />}
          {sp.drops.map((d, k) => <circle key={k} cx={d[0]} cy={d[1]} r={4} fill="#EAF4F7" stroke="#2E5A6A" strokeWidth={1} />)}
          {stoneY > 0 && stoneY < 300 && <circle cx={270} cy={stoneY} r={14} fill="#7A7268" stroke={INK} strokeWidth={2} />}
        </Panel>
        <Panel i={5} label="6 DONKEY · FISH · DOVE" bg="#E6E1C8">
          <path d={smoothPath(tail)} fill="none" stroke="#5A4A3E" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={dX} cy={130 + qg.bob} rx={90} ry={40} fill="#8E8378" stroke={INK} strokeWidth={3} />
          {(['LH', 'LF', 'RH', 'RF'] as const).map((k, i) => { const L = qg[k], x0 = dX + (k.endsWith('F') ? 60 : -60) + (i % 2 ? 6 : -6); return <line key={k} x1={x0} y1={150} x2={x0 + Math.sin(L.swing * Math.PI / 180) * 70} y2={215 - L.lift} stroke="#6E645A" strokeWidth={12} strokeLinecap="round" />; })}
          <g transform={`translate(${dX + 70} ${110 + qg.bob}) rotate(${nod})`}>
            <path d="M 0 0 L 40 -40 L 70 -30 L 75 -5 L 30 10 Z" fill="#8E8378" stroke={INK} strokeWidth={3} />
            <g transform={`translate(42 -40) rotate(${ears.l})`}><path d="M -5 0 Q -8 -24 0 -36 Q 8 -24 5 0 Z" fill="#7E7368" stroke={INK} strokeWidth={2} /></g>
            <g transform={`translate(50 -38) rotate(${ears.r})`}><path d="M -5 0 Q -8 -24 0 -36 Q 8 -24 5 0 Z" fill="#8E8378" stroke={INK} strokeWidth={2} /></g>
          </g>
          <g transform={`translate(${fishX} 320)`}><path d={smoothPath(fish.pts.map(([x, y]) => [-x, y - 10] as V2).concat(fish.pts.slice().reverse().map(([x, y]) => [-x, y + 10] as V2)), true)} fill="#9AA6A0" stroke={INK} strokeWidth={2} /></g>
          <g transform={`translate(${(doveBody(t) % 520)} 430)`}><ellipse cx={0} cy={0} rx={18} ry={11} fill="#9AA0AC" stroke={INK} strokeWidth={2} /><circle cx={18 + dove} cy={-12} r={7} fill="#9AA0AC" stroke={INK} strokeWidth={2} /></g>
        </Panel>
        <Panel i={6} label="7 CROWD PRESS: shove at 1.2 s and 3.6 s" bg="#E2D8CE">
          <line x1={0} y1={380} x2={PW} y2={380} stroke={INK} strokeWidth={2} />
          {agents.map((a, i) => <g key={i} transform={`translate(${a.x + cj[i].dx} 380) rotate(${cj[i].lean})`}><path d="M -28 0 L -22 -120 L 22 -120 L 28 0 Z" fill={cj[i].step ? '#9E2B22' : '#5A6A7A'} stroke={INK} strokeWidth={3} /><circle cx={0} cy={-148} r={28} fill="#C99A72" stroke={INK} strokeWidth={3} /></g>)}
        </Panel>
        <Panel i={7} label={`8 HAND ON SHOULDER ${ho8.reachable ? '✓' : 'OUT OF REACH'} · LEAD ${lb.tension.toFixed(2)}`} bg="#DED8E6">
          <line x1={0} y1={430} x2={PW} y2={430} stroke={INK} strokeWidth={2} />
          {fig(B(t), '#3E5A7A')}
          {fig(A(t), '#7A3A2A')}
          <line x1={toWorld(A(t), [80, -405])[0]} y1={toWorld(A(t), [80, -405])[1]} x2={aHand[0]} y2={aHand[1]} stroke="#7A3A2A" strokeWidth={9} strokeLinecap="round" />
          <circle cx={aHand[0]} cy={aHand[1]} r={9} fill="#C99A72" stroke={INK} strokeWidth={2} />
        </Panel>
      </svg>
    </AbsoluteFill>
  );
};
