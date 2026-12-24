/* WORLDS LAMP SHEET (top-tier worlds, second pass, 2026-12-24). A QA composition, never part of a video.
   Does a lamp that lights the ROOM (engine/light/LampRoom3.tsx) work? Plain walls first, then the painted walls of the hero sets.

     0   a plain room at night as a scene is lit today: one big light on the whole set, the people lit by the lamp plan
     1   the same room: the flame lights the walls and the floor (as tuned)
     2,3 the same with a weaker and a stronger flame (to choose the strength)
     4   a PAINTED room (the material every hero set uses) as it is lit today, at the lamp hour
     5   the painted room with the flame's light: does it draw rings?
     6   the plain room with two flames
     7   the plain room, one flame, and the people throw their own shadows from it (`shapeShadows` in a lamp room); people dimmed 75 % of the way
     8   the same with a lighter, softer shadow (to choose)

   Stills (under the render lock):  GL=angle node tools/stills.mjs WorldsLampSheet out/toptier/worlds/lamp 0,1,2,3,4,5,6,7,8 1 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampstandStyle, LampRig, lampLook} from '../../../engine/Lampstand';
import type {Look} from '../../../characters/Person';
import {FISHERMAN, GALILEAN_WOMAN, SCRIBE} from '../../../lore/loreCast';
import {Stylized3DEnvironment, InkBox, InkCylinder, type Cam3, type Char3, type V3} from '../../../engine/Stylized3DEnvironment';
import {PaintedWorld, PAINTED_PRESETS, paintedRig} from '../../../engine/PaintedLight';
import {at3, lampPlans3, charKey3} from '../../../engine/light/LightPlan3';
import {pickPlan, type LightPlan} from '../../../engine/light/LightPlan';
import {Lit} from '../../../engine/light/LightKit';
import {lampRoom3, lampFall, LAMP_I, type RoomLamp} from '../../../engine/light/LampRoom3';

export const WORLDS_LAMP_PAGES = 9;
const T = 2;
const CAM: Cam3 = {pos: [0.65, 2.4, 6.4], target: [0.15, 0.9, -2.0], fov: 40};
const FLAME: V3 = [-1.2, 1.22, -2.2], FLAME2: V3 = [2.25, 1.22, -2.2];
const WALL = '#D9C9A6', FLOOR = '#B9A27A';
type Who = {id: string; pos: V3; look: Look; flip?: boolean};
// in a row along the back wall on purpose: each one farther from the flame (a light test, not a staged shot)
const PEOPLE: Who[] = [{id: 'near', pos: [-0.5, 0, -2.0], look: SCRIBE}, {id: 'mid', pos: [0.4, 0, -1.6], look: GALILEAN_WOMAN, flip: true}, {id: 'far', pos: [1.3, 0, -1.9], look: FISHERMAN}];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);

const Room: React.FC<{painted?: boolean; flames: V3[]}> = ({painted, flames}) => {
  const k = painted ? {kind: 'painted' as const, tex: 'plaster' as const} : {};
  return (
    <>
      <InkBox pos={[0, -0.1, 0]} size={[9, 0.2, 10]} color={FLOOR} {...(painted ? {kind: 'painted' as const, tex: 'stone' as const} : {})} />
      <InkBox pos={[0, 1.7, -3.55]} size={[9, 3.4, 0.3]} color={WALL} {...k} />
      <InkBox pos={[-3.6, 1.7, 0]} size={[0.3, 3.4, 7.4]} color={WALL} {...k} />
      <InkBox pos={[3.6, 1.7, 0]} size={[0.3, 3.4, 7.4]} color={WALL} {...k} />
      {/* a bench along the back wall and a chest: things that should take the light and throw a shadow */}
      <InkBox pos={[1.9, 0.24, -3.05]} size={[1.9, 0.48, 0.6]} color="#A68E68" {...k} />
      <InkBox pos={[-2.5, 0.3, -2.9]} size={[0.8, 0.6, 0.6]} color="#8E6E4A" {...(painted ? {kind: 'painted' as const, tex: 'wood' as const} : {})} />
      {flames.map((f, i) => (
        <group key={i}>
          <InkCylinder pos={[f[0], (f[1] - 0.1) / 2, f[2]]} r={0.028} h={f[1] - 0.1} color="#5A4630" shadow={false} />
          <InkCylinder pos={[f[0], 0.02, f[2]]} r={0.16} h={0.04} color="#5A4630" shadow={false} />
          <InkCylinder pos={[f[0], f[1] - 0.08, f[2]]} r={0.085} h={0.05} color="#B8763E" shadow={false} />
          <mesh position={[f[0], f[1] + 0.02, f[2]]}><sphereGeometry args={[0.04, 12, 10]} /><meshBasicMaterial color="#FFE9B0" fog={false} /></mesh>
        </group>
      ))}
    </>
  );
};

const person = (w: Who, i: number, plan: LightPlan, keyDir: V3 | undefined, dim: boolean | number): Char3 => ({id: w.id, pos: w.pos, keyDir,
  render: (p) => <LampstandStyle><Lit plan={plan} at={at3(CAM, w.pos)} shadow={false} dim={dim}><LampRig look={lampLook(w.look)} x={p.x} y={p.y} scale={p.scale} t={T} seed={40 + i} flip={w.flip} pose="idle" shadow={false} darts={false} blinks={false} life={{blink: 0}} /></Lit></LampstandStyle>});

const Label: React.FC<{title: string; lines: string[]}> = ({title, lines}) => (
  <div style={{position: 'absolute', left: 36, right: 36, top: 150, fontFamily: 'Montserrat, sans-serif', color: '#FFFFFF', textShadow: '0 2px 6px #000, 0 0 3px #000, 0 0 12px #000'}}>
    <div style={{fontSize: 38, fontWeight: 800}}>{title}</div>
    {lines.map((l, i) => <div key={i} style={{fontSize: 20, fontWeight: 600}}>{l}</div>)}
  </div>
);

const NIGHT = {...PAINTED_PRESETS.lamp, keyDir: [0.2, 0.75, 0.5] as V3, keyI: 2.1};
const Page: React.FC<{mode: 'today' | 'lamp'; painted?: boolean; power?: number; two?: boolean; shapes?: boolean; dim?: number; shade?: number; shadowMap?: number}> = ({mode, painted, power = LAMP_I, two, shapes, dim, shade, shadowMap}) => {
  const lamps: RoomLamp[] = (two ? [FLAME, FLAME2] : [FLAME]).map((at) => ({at}));
  const plans = lampPlans3({cam: CAM, t: T, floor: FLOOR, lamps: lamps.map((l) => ({kind: 'lamp' as const, at: l.at}))});
  const room = lampRoom3({cam: CAM, t: T, lamps, floor: FLOOR, power, painted, shade, shadowMap});
  // today: one big warm light on the whole set (a plain set at night), or the lamp hour of a painted set
  const base = painted ? paintedRig(NIGHT).light : {keyDir: [0.2, 0.75, 0.5] as V3, keyColor: '#F2A54B', keyI: 1.7, sky: '#5A5A70', ground: '#3A2618', fillI: 1.2, fog: ['#2E2018', 5, 24] as [string, number, number], bg: '#1A130D'};
  const light = mode === 'lamp' ? {...base, ...room.light} : base;
  const chars = PEOPLE.map((w, i) => { const plan = mode === 'lamp' ? room.planAt(w.pos) : pickPlan(plans, at3(CAM, w.pos)); return person(w, i, plan, mode === 'lamp' ? room.keyAt(w.pos) : charKey3(plan, w.pos, CAM), mode === 'lamp' ? dim ?? true : 0.45); });
  const set = <Room painted={painted} flames={lamps.map((l) => l.at)} />;
  const near = (w: Who) => Math.min(...lamps.map((l) => dist(l.at, w.pos)));
  return (
    <AbsoluteFill style={{background: '#1A130D'}}>
      <Stylized3DEnvironment t={T} camera={CAM} light={light} lights={mode === 'lamp' ? room.lights : undefined} shapeShadows={shapes} characters={chars} set={painted ? <PaintedWorld preset={NIGHT} t={T}>{set}</PaintedWorld> : set} />
      <Label title={mode === 'today' ? `TODAY: ${painted ? 'a painted room' : 'a plain room'} at night` : `THE LAMP LIGHTS THE ROOM${painted ? ' (painted walls)' : shapes ? ' + SHADOWS' : ''}`}
        lines={mode === 'today' ? ['the whole set is lit by one big light, evenly; only the people know where the lamp is'] : [
          `one oil lamp, strength ${power}${two ? ', two of them' : ''}: the light left at 1 m ${Math.round(lampFall(1) * 100)} %, 2 m ${Math.round(lampFall(2) * 100)} %, 3 m ${Math.round(lampFall(3) * 100)} %, 4 m ${Math.round(lampFall(4) * 100)} %`,
          PEOPLE.map((w) => `${w.id}: ${near(w).toFixed(1)} m from the flame`).join('   '),
          ...(shapes ? [`the flame throws each person's own shape${dim != null ? `; people dimmed ${Math.round(dim * 100)} % of the way` : ''}${shade != null ? `; shadow ${Math.round(shade * 100)} % dark` : ''}${shadowMap ? `; map ${shadowMap}` : ''}`] : [])]} />
    </AbsoluteFill>
  );
};

export const WorldsLampSheet: React.FC<{page?: number}> = ({page}) => {
  const frame = useCurrentFrame(), n = Math.max(0, Math.min(WORLDS_LAMP_PAGES - 1, page ?? frame));
  if (n === 0) return <Page mode="today" />;
  if (n === 1) return <Page mode="lamp" />;
  if (n === 2) return <Page mode="lamp" power={LAMP_I * 0.55} />;
  if (n === 3) return <Page mode="lamp" power={LAMP_I * 1.6} />;
  if (n === 4) return <Page mode="today" painted />;
  if (n === 5) return <Page mode="lamp" painted />;
  if (n === 6) return <Page mode="lamp" two />;
  if (n === 7) return <Page mode="lamp" shapes dim={0.75} />;
  return <Page mode="lamp" shapes dim={0.75} shade={0.4} shadowMap={256} />;
};
