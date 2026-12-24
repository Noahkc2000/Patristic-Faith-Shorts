/* Transitions (Ultra T13, 2026-12-19) — down to the ground and up again, and on and off a donkey, at REAL speeds. OPT-IN.

   PLAIN WORDS: the body actions already existed (kneel, sit) but ran faster than people really move, and two were missing
   (lie down / get up, mount / dismount). This file gives each one its measured time, by age, and plays it with the
   existing BodyActor. Numbers: docs/research/ULTRA_2026-12/13_LOCOMOTION_RESEARCH.md §14-17. */
import React from 'react';
import {BodyActor, type KneelSoft} from '../BodyActions';
import {Donkey} from '../world/BackgroundLife';
import {bodyAt, type Plan, type ActionName} from '../MotionLibrary';
import type {Look} from '../../characters/Person';

export type FloorAct = 'sitDown' | 'kneelDown' | 'lieDown';
export type AgeBand = 'child' | 'adult' | 'old';
/** seconds [down, up] by age. Sit: young adults stand up in 1.5-2 s and sit down in 2-2.8 s; older adults 2.6 / 2.75 s.
 *  Kneel: no measured study (estimates). Lie: lying to standing 2.1-2.4 s (child), 4.2 s (young adult), 6 s (healthy old). */
export const REAL_TIMES: Record<FloorAct, Record<AgeBand, [number, number]>> = {
  sitDown: {child: [1.2, 1.0], adult: [2.0, 1.7], old: [2.75, 2.6]},
  kneelDown: {child: [1.2, 1.2], adult: [1.8, 2.0], old: [3.6, 4.2]},
  lieDown: {child: [2.4, 2.2], adult: [3.6, 4.2], old: [6.0, 6.0]},
};
export const FLOOR_ACTS: Record<FloorAct, {up: ActionName; label: string}> = {
  sitDown: {up: 'standFromSit', label: 'sit down (lean, lower slowly) and stand up (lean forward, then rise)'},
  kneelDown: {up: 'standFromKneel', label: 'kneel down and rise (a hand pushes on the knee)'},
  lieDown: {up: 'getUp', label: 'lie down (knees, hip, elbow, back) and get up again'},
};
/** the plan for one floor action: go down at `t0`, come up at `up` (leave `up` out to stay down) */
export const floorPlan = (act: FloorAct, t0: number, up?: number, o: {age?: AgeBand; sleep?: boolean} = {}): Plan => {
  const [d, u] = REAL_TIMES[act][o.age ?? 'adult'];
  // BodyActor's `elder` flag already stretches every action by about 1.5x, so an old person's times are given as adult times
  const k = o.age === 'old' ? 1 / 1.5 : 1;
  return [{at: t0, do: act, dur: d * k, ...(act === 'lieDown' ? {amount: o.sleep ? 1 : 0} : {})}, ...(up !== undefined ? [{at: up, do: FLOOR_ACTS[act].up, dur: u * k}] : [])];
};

type ActorP = {act: FloorAct; t: number; t0: number; up?: number; look: Look; x: number; y: number; scale: number; seed?: number; age?: AgeBand; sleep?: boolean; flip?: boolean; holy?: boolean;
  /** opt-in (2026-12-24): the drawn lap while a ROBED figure is on its knees, in place of the squashed robe (BodyActor `kneelSoft`) */ kneelSoft?: KneelSoft};
export const FloorActor: React.FC<ActorP> = ({act, t, t0, up, look, x, y, scale, seed = 1, age = 'adult', sleep, flip, holy, kneelSoft}) => {
  const plan = floorPlan(act, t0, up, {age, sleep});
  // a lying body casts a long shadow along the ground, not a round one under the feet
  const st = bodyAt(t, plan, {elder: age === 'old', holy}), lie = Math.min(1, Math.abs(st.lean) / 90), dir = flip ? -1 : 1;
  return (
    <g>
      <ellipse cx={x - dir * lie * 330 * scale} cy={y + 3} rx={(150 + 290 * lie) * scale} ry={(26 - 6 * lie) * scale} fill="#0A0705" opacity={0.22} />
      <BodyActor look={look} x={x} y={y} scale={scale} t={t} seed={seed} plan={plan} elder={age === 'old'} holy={holy} shadow={false}
        turn={0.7} turnMode="threeQuarter" view="side" roundShoulders armSolve="natural" flip={flip} acting={[[-1, holy ? 'peaceful' : 'neutral']]}
        {...(kneelSoft ? {kneelSoft} : {})} />
    </g>
  );
};

/* ---------------------------------------------- the donkey ---------------------------------------------- */
/** how big the donkey is drawn beside our storybook figure: its back comes to 430 rig units = 57 % of the figure's height,
 *  the same share as a real donkey (1.0-1.1 m) beside a real man. Sized to the BODY, never to the big head. */
export const DONKEY_BACK = 430;
const SEAT_LIFT = DONKEY_BACK - 152;       // the rig's hips sit 152 units above its feet when seated
const smooth = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

/** A 12-second ride for the QA sheet: stand by the donkey, mount, ride at a donkey's pace (about 1.0-1.1 m/s loaded: a man on
 *  foot keeps up easily), stop, dismount. The rider's hips rock once per donkey stride and the upper body stays quiet. */
export const DonkeyRide: React.FC<{t: number; look: Look; x: number; y: number; scale: number; seed?: number}> = ({t, look, x, y, scale, seed = 2}) => {
  const tMount = 1.0, tGo = 3.4, tStop = 7.2, tOff = 8.6;
  const ppm = (DONKEY_BACK * scale) / 1.24;                    // the donkey is drawn in cm with its back at 124 cm
  const speed = 1.05 * 400 * scale * (DONKEY_BACK / 496);                     // px/s: a donkey's walk, scaled to the small donkey
  const ramp = (a: number, b: number) => smooth((t - a) / (b - a));
  // distance = the integral of a speed that eases in over 0.8 s and out over 0.8 s
  const dist = (() => {
    let d = 0; const dt = 1 / 60;
    for (let q = tGo; q < Math.min(t, tStop + 0.8); q += dt) d += speed * smooth((q - tGo) / 0.8) * (1 - smooth((q - tStop) / 0.8)) * dt;
    return d;
  })();
  const moving = t > tGo + 0.15 && t < tStop + 0.6;
  const dx = x + dist;
  const riding = t > tMount + 1.5 && t < tOff + 0.4;
  const rock = riding && moving ? Math.sin(t * Math.PI * 2 * 1.05) * 1.6 : 0;       // hips rock side to side once per stride
  const bob = riding && moving ? Math.abs(Math.sin(t * Math.PI * 2 * 1.05)) * 2.5 * scale : 0;
  const plan: Plan = [{at: tMount, do: 'mount', amount: SEAT_LIFT}, {at: tOff, do: 'dismount', amount: SEAT_LIFT}];
  const seatX = dx - 24 * (ppm / 100);                          // sitting well back, behind the shoulders
  void ramp;
  return (
    <g>
      <Donkey x={dx} y={y} ppm={ppm} t={t} walk={moving} seed={seed} />
      <g transform={`translate(0 ${-bob}) rotate(${rock} ${seatX} ${y - DONKEY_BACK * scale})`}>
        <BodyActor look={look} x={seatX} y={y} scale={scale} t={t} seed={seed} plan={plan} seat={false} shadow={false} inPlace
          turn={0.7} turnMode="threeQuarter" view="side" roundShoulders armSolve="natural" acting={[[-1, 'neutral']]} />
      </g>
    </g>
  );
};
