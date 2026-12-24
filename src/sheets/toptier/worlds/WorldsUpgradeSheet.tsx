/* WORLDS UPGRADE SHEET (top-tier worlds, second pass, 2026-12-24). A QA composition, never part of a video.
   One page per composition frame; an even page is BEFORE (today), the next odd page is the same shot with ONE switch on.

     0 / 1    a plain yard in low sun, a wall behind      shaped shadows off / on
     2 / 3    the Temple's outer court, golden hour       shaped shadows off / on   (a hero set, painted stone)
     4 / 5    down Solomon's Porch, golden hour           deeper air off / on       (a hero set 130 m deep: the fog is moved)
     6 / 7    a short plain lane at dusk                  deeper air off / on       (15 m: the fog is moved)
     8 / 9    a street in Jerusalem, up the steps         deeper air off / on       (the hour's own fog is kept: only far people fade)
     10 / 11  the hidden bodies painted red, with the outline the maths uses: stand + kneel, sit + lie (a check)
     12 / 13  the same two pages as a video would show them
     14 to 16 the yard again with a coarser shadow map (how fine the shadow's edge is: 1.4 cm, 2.9 cm, 1.5 cm a dot)

   Stills (under the render lock):  GL=angle node tools/stills.mjs WorldsUpgradeSheet out/toptier/worlds/sheet 0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16 1 */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampstandStyle, LampRig, lampLook} from '../../../engine/Lampstand';
import {BodyActor} from '../../../engine/BodyActions';
import type {Look} from '../../../characters/Person';
import {FISHERMAN, GALILEAN_WOMAN, SCRIBE, SAMARITAN, LEVITE, PHARISEE} from '../../../lore/loreCast';
import {Stylized3DEnvironment, InkBox, type Cam3, type Char3, type V3} from '../../../engine/Stylized3DEnvironment';
import {HeroSetShot, presetFor, hourFor, angleOf, angleCam} from '../../../engine/sets/HeroSet';
import {heroSet} from '../../../engine/sets';
import {streetY} from '../../../engine/sets/places/Street';
import {lightPlan3, at3} from '../../../engine/light/LightPlan3';
import type {LightPlan} from '../../../engine/light/LightPlan';
import {Lit} from '../../../engine/light/LightKit';
import {ShapeCaster} from '../../../engine/light/ShapeCaster';
import {shadowOutline, drawnHeight, checkShapedShadow, outlineTop, lieHead, type ShapedPose} from '../../../engine/light/ShapedShadow';
import {depthAir, personAir, type DepthAir} from '../../../engine/light/DepthAir';

export const WORLDS_UPGRADE_PAGES = 17;
const T = 2;                                             // one fixed moment: a sheet does not move
const RIGX = {roundShoulders: true, turnMode: 'threeQuarter', armSolve: 'natural'} as const;
type Who = {id: string; pos: V3; look: Look; kind?: ShapedPose; flip?: boolean; head?: [number, number]};

const person = (w: Who, cam: Cam3, plan: LightPlan, i: number, dim: boolean | number = true): Char3 => {
  const at = at3(cam, w.pos), look = lampLook(w.look);
  const body = (p: {x: number; y: number; scale: number}) => (w.kind && w.kind !== 'stand'
    ? <BodyActor {...(RIGX as object)} kneelSoft look={look} x={p.x} y={p.y} scale={p.scale} t={T} seed={20 + i} plan={[{at: -20, do: w.kind === 'kneel' ? 'kneelDown' : w.kind === 'sit' ? 'sitDown' : 'lieDown', dur: 0.3}]} view="front" shadow={false} darts={false} weight={false} />
    : <LampRig look={look} x={p.x} y={p.y} scale={p.scale} t={T} seed={20 + i} flip={w.flip} pose="idle" shadow={false} darts={false} blinks={false} life={{blink: 0}} />);
  return {id: w.id, pos: w.pos, shadowPose: w.kind, shadowHead: w.head, render: (p) => <LampstandStyle><Lit plan={plan} at={at} shadow={false} dim={dim}>{body(p)}</Lit></LampstandStyle>};
};

const Label: React.FC<{on: boolean; what: string; place: string; lines?: string[]}> = ({on, what, place, lines = []}) => (
  <div style={{position: 'absolute', left: 36, right: 36, top: 150, fontFamily: 'Montserrat, sans-serif', color: '#FFFFFF', textShadow: '0 2px 6px #000, 0 0 3px #000, 0 0 12px #000'}}>
    <div style={{fontSize: 40, fontWeight: 800}}>{on ? `AFTER: ${what}` : 'BEFORE: today'}</div>
    <div style={{fontSize: 26, fontWeight: 700}}>{place}</div>
    {lines.map((l, i) => <div key={i} style={{fontSize: 19, fontWeight: 600}}>{l}</div>)}
  </div>
);
const airLines = (air: DepthAir, cam: Cam3, who: Who[]) => [
  air.kept ? `the set's own fog is kept (${(air.wallMix * 100).toFixed(0)} % haze at the deepest wall, ${air.deepestAt.toFixed(0)} m): only the far people change`
    : `the fog is moved for this shot: it starts at the main person (${air.near.toFixed(1)} m) and is ${(air.wallMix * 100).toFixed(0)} % at the deepest wall (${air.deepestAt.toFixed(0)} m)`,
  who.map((w) => `${at3(cam, w.pos).Z.toFixed(0)} m: ${(personAir(air, at3(cam, w.pos).Z) * 100).toFixed(0)} %`).join('   ') + '   (how much of the haze each person takes)',
];

/* ---------------------------------------------------------------- a plain yard in low sun (pages 0, 1) */
const YARD_KEY: V3 = [-0.45, 0.5, 0.8], YARD_CAM: Cam3 = {pos: [0.5, 2.3, 10.5], target: [0.3, 0.9, -1.0], fov: 36};
const YARD_PEOPLE: Who[] = [
  {id: 'man', pos: [-1.1, 0, -0.7], look: FISHERMAN},
  {id: 'woman', pos: [0.2, 0, -0.9], look: GALILEAN_WOMAN, flip: true},
  {id: 'kneeler', pos: [1.45, 0, -0.3], look: SCRIBE, kind: 'kneel'},
];
const Yard: React.FC<{on: boolean; map?: {mapSize: number; extent: number}}> = ({on, map}) => {
  const plan = lightPlan3({cam: YARD_CAM, key: YARD_KEY, kind: 'lowSun', floor: '#CDB98F'});
  return (
    <AbsoluteFill>
      <Stylized3DEnvironment t={T} camera={YARD_CAM} light={{keyDir: YARD_KEY, fog: ['#D8C4A2', 12, 35], bg: '#D8C4A2', ...(map ?? {})}} shapeShadows={on} characters={YARD_PEOPLE.map((w, i) => person(w, YARD_CAM, plan, i))}
        set={<><InkBox pos={[0, -0.1, -1]} size={[18, 0.2, 22]} color="#CDB98F" /><InkBox pos={[0.3, 1.6, -2.2]} size={[9, 3.2, 0.3]} color="#D9C9A6" /><InkBox pos={[2.05, 0.35, -1.45]} size={[0.7, 0.7, 0.7]} color="#B9A27A" /></>} />
      <Label on={on} what="shaped shadows" place="A plain yard, low sun from the front left, a wall 1.4 m behind"
        lines={map ? [`a check: the shadow map has ${map.mapSize} dots a side over ${2 * map.extent} m, so one dot is ${((2 * map.extent) / map.mapSize * 100).toFixed(1)} cm`] : on ? ['each person throws their own shape, across the floor and up the wall', 'the kneeling man throws a shorter one; the crate keeps its own shadow as before'] : ['every person: the same soft oval, whatever they do']} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- the Temple's outer court (pages 2, 3) */
const COURT_CAM: Cam3 = {pos: [-6.6, 3.4, 40.4], target: [-7.0, 0.7, 27.4], fov: 40};
const Court: React.FC<{on: boolean}> = ({on}) => {
  const def = heroSet('templeCourts'), a = angleOf(def, 'soreg'), P = presetFor(def, hourFor(def, a, 'golden'), a);
  const plan = lightPlan3({cam: COURT_CAM, key: P.keyDir, kind: 'lowSun', floor: '#D8C8A0'});
  const who: Who[] = [{id: 'a', pos: [-8.3, 0, 28.6], look: PHARISEE}, {id: 'b', pos: [-6.9, 0, 27.9], look: GALILEAN_WOMAN, flip: true}, {id: 'c', pos: [-5.6, 0, 29.4], look: LEVITE, kind: 'kneel'}];
  const o = a.origin ?? [0, 0, 0], sh = (p: V3): V3 => [p[0] - o[0], p[1], p[2] - o[2]], camW = {...COURT_CAM, pos: sh(COURT_CAM.pos), target: sh(COURT_CAM.target)};
  const checks = who.map((w) => checkShapedShadow({cam: camW, pos: sh(w.pos), key: P.keyDir, pose: w.kind, reach: {extent: a.extent}}));
  return (
    <AbsoluteFill>
      <HeroSetShot def={def} angle="soreg" hour="golden" camera={COURT_CAM} t={T} t0={T} shapeShadows={on} characters={who.map((w, i) => person(w, COURT_CAM, plan, i))} />
      <Label on={on} what="shaped shadows" place="The Temple's outer court, golden hour (a hero set)"
        lines={on ? checks.map((c, i) => `person ${i + 1}: a ${c.length.toFixed(1)} m shadow, ${(c.inPicture * 100).toFixed(0)} % of it in the picture${c.warns.length ? ' (WARN)' : ''}`) : ['every person: the same soft oval']} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- down Solomon's Porch (pages 4, 5) */
const Porch: React.FC<{on: boolean}> = ({on}) => {
  const def = heroSet('templeCourts'), a = angleOf(def, 'colonnade'), cam = angleCam(a, 0), P = presetFor(def, hourFor(def, a, 'golden'), a);
  const plan = lightPlan3({cam, key: P.keyDir, kind: 'lowSun', floor: '#D8C8A0'});
  const who: Who[] = [{id: 'near', pos: a.subject, look: PHARISEE}, {id: 'p15', pos: [-19.5, 0, 85.5], look: GALILEAN_WOMAN, flip: true}, {id: 'p27', pos: [-7.5, 0, 82.4], look: FISHERMAN},
    {id: 'p42', pos: [7.5, 0, 85.4], look: SCRIBE, flip: true}, {id: 'p60', pos: [25.5, 0, 82.6], look: LEVITE}, {id: 'p85', pos: [50.5, 0, 85.2], look: SAMARITAN, flip: true}];
  const far: V3 = [95, 3, 83.6], air = depthAir({cam, subject: a.subject, deepest: far, haze: P.fog[1], amt: P.fogAmt, own: {near: P.fogNear, far: P.fogFar}});
  return (
    <AbsoluteFill>
      <HeroSetShot def={def} angle="colonnade" hour="golden" t={T} t0={T} air={on ? {subject: a.subject, deepest: far} : undefined} characters={who.map((w, i) => person(w, cam, plan, i, 0.45))} />
      <Label on={on} what="deeper air" place="Down Solomon's Porch, golden hour (a hero set, 130 m deep)" lines={on ? airLines(air, cam, who) : [`the hour's own fog: from ${P.fogNear} m to ${P.fogFar} m, strength ${P.fogAmt}`, 'far people keep their full colour']} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- a short plain lane at dusk (pages 6, 7) */
const LANE_CAM: Cam3 = {pos: [0.2, 2.7, 10.5], target: [0, 1.0, -6], fov: 40}, LANE_HAZE = '#7C86A8', LANE_KEY: V3 = [-0.5, 0.5, 0.7], LANE_END = -5.7;
const LaneSet: React.FC = () => (
  <>
    <InkBox pos={[0, -0.1, 2]} size={[7, 0.2, 18]} color="#9A8E7C" />
    {Array.from({length: 5}).map((_, i) => (
      <React.Fragment key={i}>
        <InkBox pos={[-2.6, 1.3 + (i % 3) * 0.25, 7.6 - i * 2.9]} size={[1.4, 2.6 + (i % 3) * 0.5, 2.6]} color={i % 2 ? '#B8A68C' : '#C4B294'} />
        <InkBox pos={[2.6, 1.5 + ((i + 1) % 3) * 0.25, 7.6 - i * 2.9]} size={[1.4, 3.0 + ((i + 1) % 3) * 0.5, 2.6]} color={i % 2 ? '#C4B294' : '#AE9C82'} />
      </React.Fragment>
    ))}
    <InkBox pos={[0, 2.4, LANE_END - 0.2]} size={[7, 4.8, 0.4]} color="#BCAA8E" />
  </>
);
const LANE_PEOPLE: Who[] = [{id: 'near', pos: [-0.75, 0, 3.6], look: FISHERMAN}, {id: 'p10', pos: [0.72, 0, 0.9], look: GALILEAN_WOMAN, flip: true}, {id: 'p15', pos: [-0.12, 0, -4.4], look: LEVITE}];
const Lane: React.FC<{on: boolean}> = ({on}) => {
  const plan = lightPlan3({cam: LANE_CAM, key: LANE_KEY, kind: 'dusk', floor: '#9A8E7C'});
  const air = depthAir({cam: LANE_CAM, subject: LANE_PEOPLE[0].pos, deepest: [0, 1.5, LANE_END], haze: LANE_HAZE, own: {near: 12, far: 35}});
  return (
    <AbsoluteFill>
      <Stylized3DEnvironment t={T} camera={LANE_CAM} set={<LaneSet />} air={on ? air : undefined} characters={LANE_PEOPLE.map((w, i) => person(w, LANE_CAM, plan, i, 0.5))}
        light={{keyDir: LANE_KEY, keyColor: '#FFD2A8', keyI: 1.9, sky: '#8E9AC0', ground: '#5A5048', fillI: 1.5, fog: [LANE_HAZE, 12, 35], bg: LANE_HAZE}} />
      <Label on={on} what="deeper air" place="A short plain lane at dusk, 16 m deep" lines={on ? airLines(air, LANE_CAM, LANE_PEOPLE) : ['the default fog: from 12 m to 35 m. The end wall is as clear as the near wall', 'far people keep their full colour']} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- a street in Jerusalem (pages 8, 9) */
const Street: React.FC<{on: boolean}> = ({on}) => {
  const def = heroSet('cityStreet'), a = angleOf(def, 'up'), cam = angleCam(a, 0), P = presetFor(def, hourFor(def, a, 'golden'), a), st = (x: number, z: number): V3 => [x, streetY(z), z];
  const plan = lightPlan3({cam, key: P.keyDir, kind: 'lowSun', floor: '#D8C8A0'});
  const who: Who[] = [{id: 'near', pos: a.subject, look: FISHERMAN}, {id: 'p14', pos: st(-1.5, -1.5), look: GALILEAN_WOMAN, flip: true}, {id: 'p19', pos: st(0.15, -7), look: SCRIBE, flip: true},
    {id: 'p25', pos: st(-1.0, -13), look: LEVITE}, {id: 'p31', pos: st(0.75, -19), look: SAMARITAN, flip: true}, {id: 'p38', pos: st(-0.2, -26), look: PHARISEE}];
  const top: V3 = st(0, -44), air = depthAir({cam, subject: a.subject, deepest: top, haze: P.fog[1], amt: P.fogAmt, own: {near: P.fogNear, far: P.fogFar}});
  return (
    <AbsoluteFill>
      <HeroSetShot def={def} angle="up" hour="golden" t={T} t0={T} air={on ? {subject: a.subject, deepest: top} : undefined} characters={who.map((w, i) => person(w, cam, plan, i, 0.45))} />
      <Label on={on} what="deeper air" place="A street in Jerusalem, up the steps, golden hour (a hero set)" lines={on ? airLines(air, cam, who) : [`the hour's own fog: from ${P.fogNear} m to ${P.fogFar} m, strength ${P.fogAmt}`, 'far people keep their full colour in front of hazy walls']} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- the four shapes, from above (pages 10 to 13) */
const TOP_CAM: Cam3 = {pos: [0.2, 5.2, 7.0], target: [0.3, 0.4, -0.6], fov: 38}, TOP_KEY: V3 = [-0.35, 0.75, 0.56];
const LIE_FEET: V3 = [1.55, 0, 1.1];
const PAIRS: Who[][] = [
  [{id: 'stand', pos: [-0.9, 0, 0.2], look: FISHERMAN}, {id: 'kneel', pos: [0.7, 0, 0.2], look: SCRIBE, kind: 'kneel'}],
  // the rig lays a lying figure with its head to the viewer's LEFT of the feet: the stage works the head spot out by itself
  [{id: 'sit', pos: [-0.9, 0, 0], look: LEVITE, kind: 'sit'}, {id: 'lie', pos: LIE_FEET, look: SAMARITAN, kind: 'lie'}],
];
const Shapes: React.FC<{pair: number; show: boolean}> = ({pair, show}) => {
  const people = PAIRS[pair], plan = lightPlan3({cam: TOP_CAM, key: TOP_KEY, kind: 'sun', floor: '#CDB98F'});
  const chars = people.map((w, i) => person(w, TOP_CAM, plan, i));
  if (show) for (const w of people) if (w.kind !== 'lie') chars.push({id: w.id + '_outline', pos: w.pos, noShadow: true, render: (p) => {
    const k = drawnHeight() * 400 * p.scale;             // px for one drawn height (the engine draws 400 rig units to a metre)
    return <path d={shadowOutline((w.kind ?? 'stand') as 'stand' | 'kneel' | 'sit').map(([x, y], i) => `${i ? 'L' : 'M'} ${(p.x + x * k).toFixed(1)} ${(p.y - y * k).toFixed(1)}`).join(' ') + ' Z'} fill="none" stroke="#00D0FF" strokeWidth={4} />;
  }});
  return (
    <AbsoluteFill>
      <Stylized3DEnvironment t={T} camera={TOP_CAM} light={{keyDir: TOP_KEY, fog: ['#D8C4A2', 12, 35], bg: '#D8C4A2'}} shapeShadows characters={chars}
        set={<><InkBox pos={[0, -0.1, 0]} size={[16, 0.2, 16]} color="#CDB98F" />{show && people.map((w) => <ShapeCaster key={w.id} show pos={w.pos} camPos={TOP_CAM.pos} pose={w.kind} head={w.head ?? (w.kind === 'lie' ? lieHead(TOP_CAM, w.pos) : undefined)} />)}</>} />
      <Label on what={show ? 'the hidden bodies, painted red' : people.map((w) => w.id).join(' and ')} place="A check of the shapes, from above, sun 49 degrees high"
        lines={show ? ['blue line = the outline the maths uses; red = the body that throws the shadow (never seen in a video)', people.map((w) => `${w.id}: ${outlineTop(w.kind).toFixed(2)} of the drawn height`).join('   ')] : ['what a video would show']} />
    </AbsoluteFill>
  );
};

export const WorldsUpgradeSheet: React.FC<{page?: number}> = ({page}) => {
  const frame = useCurrentFrame(), n = Math.max(0, Math.min(WORLDS_UPGRADE_PAGES - 1, page ?? frame)), on = n % 2 === 1;
  if (n <= 1) return <Yard on={on} />;
  if (n <= 3) return <Court on={on} />;
  if (n <= 5) return <Porch on={on} />;
  if (n <= 7) return <Lane on={on} />;
  if (n <= 9) return <Street on={on} />;
  if (n <= 13) return <Shapes pair={n % 2} show={n <= 11} />;
  return <Yard on map={[{mapSize: 2048, extent: 14}, {mapSize: 2048, extent: 30}, {mapSize: 4096, extent: 30}][n - 14]} />;
};
