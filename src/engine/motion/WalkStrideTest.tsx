/* WALK TEST (owner 2026-12-18: "Build the walk test") — today's walk next to the upgraded walk, same character, 12 s.
     A  BEFORE — the built-in walk: 110 rig units/s at 1.7 steps/s = a 65-unit step (0.27 × leg). Reads as a shuffle/glide.
     B  AFTER — a real step: rigGait('normal', {match: 'look'}) = 150-unit step at 1.83 steps/s (110 steps/min, a normal adult
        cadence), with the opt-in `life.robeStride` so the robe hem opens over the striding foot instead of hiding it.
     C  AFTER — start, walk, stop, turn, walk back: planWalk/walkAt drive the feet through the opt-in `life.feet`
        (distance-matched: a planted foot never moves on the ground, whatever the speed does).
   Every strip prints its measured numbers: step / leg, body-heights per second, and the largest slide of a planted foot (px)
   measured frame to frame from the same maths the rig draws with. Footprints mark each foot's landing spot.
   Old videos are untouched: robeStride and feet are opt-in (pixel-identical default, checked 2026-12-18). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Person} from '../../characters/Person';
import {PETER_GOSPEL} from '../../lore/loreCast';
import {BASIL, CHRIST} from '../../characters/cast';
import type {Look} from '../../characters/Person';
import {plantedStride} from '../PhysicsEngine';
import {auditWalk, planWalk, rigGait, walkAt, type WalkPlan} from './Gait';

type V = [number, number];
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as V, eyeTurn: 'physical' as const};
const FPS = 30;
const MONO = 'Montserrat, Arial';
const S = 0.56;                   // rig → screen scale (figure ≈ 415 px tall)
const TURN = 0.55;                // 3/4 view toward the walk
const FW = 1 - 0.45 * TURN;       // Person's feet spacing in a 3/4 view
const STRIP = 640;
const GROUND = 528;               // ground line inside a strip
const WRAP = 1500;                // wrap distance for the looping walkers (screen px), off-screen both ends
const SEED_A = 2, SEED_B = 2;

// ---------- strip A: the built-in walk ----------
const OLD = {speed: 110, sps: 1.7};
// ---------- strip B: real step length ----------
const G = rigGait('normal', {match: 'look'});
const NEW_LIFE = {stepsPerSec: G.sps, stride: {k: 1, duty: G.duty, liftH: G.liftH, arm: 1.15, lean: 2.5}, robeStride: true};

type Foot = {x: number; planted: boolean; lift: number};
/** where each foot of a clock-driven walker is on screen (same maths as Person.tsx) — unwrapped x */
function clockFeet(t: number, speed: number, o: {sps?: number; duty?: number; liftH?: number; seed: number}): Foot[] {
  const st = plantedStride(t, {speed, seed: o.seed, stepsPerSec: o.sps, duty: o.duty, liftH: o.liftH});
  const root = 60 + speed * S * t;
  return [st.footL, st.footR].map((f, k) => ({x: root + ((k === 0 ? -52 : 52) * FW + f.fwd) * S, planted: f.planted, lift: f.lift}));
}

// ---------- strip C: planned walks (there and back) ----------
const X0 = 170 / S, X1 = 900 / S;                       // rig units along the walk (screen x / S)
const PLAN1 = planWalk({t0: 0.8, x0: X0, x1: X1, style: 'normal', match: 'look'});
const TURN_AT = PLAN1.tEnd + 0.7, TURN_DUR = 0.45;
const PLAN2 = planWalk({t0: TURN_AT + TURN_DUR + 0.15, x0: X1, x1: X0, style: 'normal', match: 'look'});
const smooth = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
function stripC(t: number) {
  const plan: WalkPlan = t < TURN_AT ? PLAN1 : PLAN2;
  const wf = walkAt(plan, t);
  const turn = TURN * (1 - 2 * smooth((t - TURN_AT) / TURN_DUR));
  const fw = 1 - 0.45 * Math.abs(turn), wDir = turn < 0 ? -1 : 1;
  const feet: Foot[] = [wf.l, wf.r].map((f, k) => ({x: wf.x * S + ((k === 0 ? -52 : 52) * fw + wDir * f.fwd) * S, planted: f.planted || wf.k < 0.02, lift: f.lift}));
  return {wf, turn, feet, plan};
}

/** footprints (landing spots) and the largest frame-to-frame slide of a planted foot, from frame 0 to f */
function history(f: number, feetAt: (t: number) => Foot[]) {
  const prints: {x: number; side: number}[] = [];
  let slide = 0;
  let prev = feetAt(0);
  for (let i = 1; i <= f; i++) {
    const cur = feetAt(i / FPS);
    cur.forEach((c, k) => {
      if (c.planted && prev[k].planted) slide = Math.max(slide, Math.abs(c.x - prev[k].x));
      if (c.planted && !prev[k].planted) prints.push({x: c.x, side: k});
    });
    prev = cur;
  }
  return {prints, slide};
}

const Strip: React.FC<{y: number; title: string; sub: string; tone: string; children: React.ReactNode}> = ({y, title, sub, tone, children}) => (
  <g transform={`translate(0 ${y})`}>
    <defs>
      <linearGradient id={`sky${y}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E9DCC0" /><stop offset="1" stopColor="#D8C7A2" />
      </linearGradient>
    </defs>
    <rect x={0} y={0} width={1080} height={STRIP} fill={`url(#sky${y})`} />
    <path d={`M 0 ${GROUND - 120} Q 270 ${GROUND - 175} 540 ${GROUND - 130} T 1080 ${GROUND - 140} L 1080 ${GROUND} L 0 ${GROUND} Z`} fill="#C9B48A" opacity={0.55} />
    <rect x={0} y={GROUND} width={1080} height={STRIP - GROUND} fill="#A68B5E" />
    <line x1={0} x2={1080} y1={GROUND} y2={GROUND} stroke="#5A4A38" strokeWidth={3} />
    {Array.from({length: 23}).map((_, i) => <line key={i} x1={i * 50} x2={i * 50} y1={GROUND + 8} y2={GROUND + 18} stroke="#5A4A38" strokeWidth={2} opacity={0.5} />)}
    <rect x={0} y={0} width={1080} height={86} fill={tone} />
    <text x={28} y={42} fontFamily={MONO} fontWeight={800} fontSize={34} fill="#FFFFFF">{title}</text>
    <text x={28} y={74} fontFamily={MONO} fontSize={22} fill="#F3EBDD">{sub}</text>
    {children}
    <line x1={0} x2={1080} y1={STRIP} y2={STRIP} stroke="#1B1611" strokeWidth={4} />
  </g>
);

const Prints: React.FC<{prints: {x: number; side: number}[]; wrap?: boolean}> = ({prints, wrap}) => (
  <g>
    {prints.map((p, i) => {
      const x = wrap ? (((p.x + 150) % WRAP) + WRAP) % WRAP - 150 : p.x;
      return <ellipse key={i} cx={x} cy={GROUND + 2} rx={20} ry={6} fill={p.side === 0 ? '#1F3A93' : '#9E2B22'} opacity={0.45} />;
    })}
  </g>
);

const Readout: React.FC<{lines: [string, string][]}> = ({lines}) => (
  <g>
    {lines.map(([a, b], i) => (
      <text key={i} x={28} y={GROUND + 32 + i * 26} fontFamily={MONO} fontSize={21} fill="#1B1611">
        <tspan fontWeight={800}>{a}</tspan><tspan>{` ${b}`}</tspan>
      </text>
    ))}
  </g>
);

/** `who` (input prop) swaps the walker to check the robe stride on other costumes: 'christ' (himation), 'basil' (phelonion) */
export const WalkStrideTest: React.FC<{who?: 'peter' | 'christ' | 'basil'}> = ({who = 'peter'}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const wrapX = (x: number) => ((((x + 150) % WRAP) + WRAP) % WRAP) - 150;

  // A
  const auA = auditWalk(OLD.speed, OLD.sps);
  const hA = history(f, (tt) => clockFeet(tt, OLD.speed, {seed: SEED_A}));
  const xA = wrapX(60 + OLD.speed * S * t);
  // B
  const auB = auditWalk(G.speed, G.sps);
  const hB = history(f, (tt) => clockFeet(tt, G.speed, {sps: G.sps, duty: G.duty, liftH: G.liftH, seed: SEED_B}));
  const xB = wrapX(60 + G.speed * S * t);
  // C
  const c = stripC(t);
  const hC = history(f, (tt) => stripC(tt).feet);
  const auC = auditWalk(c.plan.stepLen * c.plan.gait.sps, c.plan.gait.sps);

  const LOOK: Look = who === 'christ' ? CHRIST : who === 'basil' ? BASIL : {...PETER_GOSPEL, hairReal: true};
  const person = (x: number, extra: Record<string, unknown>) => (
    <Person look={LOOK} t={t} x={x} y={GROUND} scale={S} seed={SEED_A} expression="peaceful"
      turn={TURN} turnMode="threeQuarter" roundShoulders {...extra} />
  );

  return (
    <AbsoluteFill style={{background: '#EFE3C8'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <Strip y={0} title="A · BEFORE — today's walk" sub="110 u/s · 1.7 steps/s · the robe hides a short shuffle" tone="#7A1F1F">
            <Prints prints={hA.prints} wrap />
            {person(xA, {walking: true, walkSpeed: OLD.speed})}
            <Readout lines={[
              ['step', `${auA.stepOverLeg.toFixed(2)} × leg (real adult 0.75–0.85)`],
              ['speed', `${auA.bodyHeightsPerSec.toFixed(2)} body-heights/s · ${(OLD.sps * 60).toFixed(0)} steps/min`],
              ['planted foot slide', `${hA.slide.toFixed(1)} px · ${auA.warnings.length ? auA.warnings[0].split(':')[0] : 'OK'}`],
            ]} />
          </Strip>
          <Strip y={STRIP} title="B · AFTER — a real step" sub="rigGait normal · 110 steps/min · robe opens over the foot" tone="#1F3A5F">
            <Prints prints={hB.prints} wrap />
            {person(xB, {walking: true, walkSpeed: G.speed, life: NEW_LIFE})}
            <Readout lines={[
              ['step', `${auB.stepOverLeg.toFixed(2)} × leg (capped at 150 u so the robe still reads)`],
              ['speed', `${auB.bodyHeightsPerSec.toFixed(2)} body-heights/s · ${(G.sps * 60).toFixed(0)} steps/min`],
              ['planted foot slide', `${hB.slide.toFixed(1)} px · ${auB.warnings.length ? auB.warnings[0].split(':')[0] : 'no walk warnings'}`],
            ]} />
          </Strip>
          <Strip y={STRIP * 2} title="C · AFTER — start, stop, turn, back" sub="planWalk + walkAt → life.feet · feet locked to the ground" tone="#2E5A3A">
            <Prints prints={hC.prints} />
            <g transform={`rotate(${(c.turn < 0 ? -1 : 1) * c.wf.lean} ${c.wf.x * S} ${GROUND})`}>
              {person(c.wf.x * S, {walking: false, turn: c.turn,
                life: {robeStride: true, feet: {l: c.wf.l, r: c.wf.r, armL: c.wf.armL * 1.15, armR: c.wf.armR * 1.15, hipBob: c.wf.hipBob}}})}
            </g>
            <Readout lines={[
              ['step', `${auC.stepOverLeg.toFixed(2)} × leg · ${c.plan.steps} steps, last one lands feet together`],
              ['now', `${c.wf.walking ? 'walking' : 'standing'} · speed ${(c.wf.k * 100).toFixed(0)} %`],
              ['planted foot slide', `${hC.slide.toFixed(1)} px (incl. speeding up and slowing down)`],
            ]} />
          </Strip>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
