/* WORLDS LAMP SHEET (top-tier worlds, second pass, 2026-12-24). A QA composition, never part of a video.
   Does a lamp that lights the ROOM (engine/light/LampRoom3.tsx) work? Plain walls first, then the painted walls of the hero sets.

     0   a plain room at night as a scene is lit today: one big light on the whole set, the people lit by the lamp plan
     1   the same room: the flame lights the walls and the floor (as tuned); people dimmed 75 % of the way (see LAMP_DIM below)
     2,3 the same with a weaker and a stronger flame (to choose the strength); people at the full dimming, as first rendered
     4   a PAINTED room (the material every hero set uses) as it is lit today, at the lamp hour
     5   the painted room with the flame's light: does it draw rings? (people dimmed 75 % of the way, as on page 1)
     6   the plain room with two flames
     7   the plain room, one flame, and the people throw their own shadows from it (`shapeShadows` in a lamp room); people dimmed 75 % of the way
     8   the same with a lighter, softer shadow (to choose)

   THE ROOM SHADE (engine/light/RoomShade.tsx): a darkness laid over the finished picture of the set, so it cannot draw rings.
     9   the painted test room of page 4 with the room shade (compare with page 5, the rings)
     10,11  the Upper Room at the lamp hour: as the ready place is lit today / with `roomShade`
     12,13  the one room of the Nazareth house by its niche lamp: today / with `roomShade`
     14,15  the cave at Bethlehem at night, from the back looking out: today / with `roomShade` (the mouth stays as painted)
     16,17  the Upper Room, the door opening on the night: today / with `roomShade` (the doorway stays as painted)

   Stills (under the render lock):  GL=angle node tools/stills.mjs WorldsLampSheet out/toptier/worlds/lamp 0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17 1 */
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
import {RoomShade, checkRoomShade, levelAt, type RoomBox} from '../../../engine/light/RoomShade';
import {heroSet, HeroSetShot, setLampPlans, roomShadeAmount, angleOf, angleCam, hourFor, SeenThrough, checkSeenThrough} from '../../../engine/sets';
import type {PaintedPresetName} from '../../../engine/PaintedLight';

export const WORLDS_LAMP_PAGES = 20;
const T = 2;
const CAM: Cam3 = {pos: [0.65, 2.4, 6.4], target: [0.15, 0.9, -2.0], fov: 40};
const FLAME: V3 = [-1.2, 1.22, -2.2], FLAME2: V3 = [2.25, 1.22, -2.2];
const WALL = '#D9C9A6', FLOOR = '#B9A27A';
type Who = {id: string; pos: V3; look: Look; flip?: boolean};
// in a row along the back wall on purpose: each one farther from the flame (a light test, not a staged shot)
const PEOPLE: Who[] = [{id: 'near', pos: [-0.5, 0, -2.0], look: SCRIBE}, {id: 'mid', pos: [0.4, 0, -1.6], look: GALILEAN_WOMAN, flip: true}, {id: 'far', pos: [1.3, 0, -1.9], look: FISHERMAN}];
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** How far the people of a lamp room are dimmed in the picture the owner sees (1 = all the way, by the same rule as the walls).
    At the full amount the far man's face went muddy on a phone: measured on these stills, the same skin patch is 59 % bright today
    (page 0), 37 % at the full amount and 47 % at three quarters (the independent check of 2026-12-24 found it; my own build notes
    already said three quarters). Pages 1 and 5 are in the owner's picture and use it, as pages 7 and 8 always did. Pages 2, 3
    and 6 keep the full amount, as first rendered: they compare flames, not faces. */
const LAMP_DIM = 0.75;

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
/** the inside of the test room (the walls' inner faces; open toward the camera) */
const TEST_BOX: RoomBox = {min: [-3.45, 0, -3.4], max: [3.45, 3.4, 5]};
const Page: React.FC<{mode: 'today' | 'lamp' | 'shade'; painted?: boolean; power?: number; two?: boolean; shapes?: boolean; dim?: number; shade?: number; shadowMap?: number}> = ({mode, painted, power = LAMP_I, two, shapes, dim, shade, shadowMap}) => {
  const lamps: RoomLamp[] = (two ? [FLAME, FLAME2] : [FLAME]).map((at) => ({at}));
  const plans = lampPlans3({cam: CAM, t: T, floor: FLOOR, lamps: lamps.map((l) => ({kind: 'lamp' as const, at: l.at}))});
  const room = lampRoom3({cam: CAM, t: T, lamps, floor: FLOOR, power, painted, shade, shadowMap});
  // today: one big warm light on the whole set (a plain set at night), or the lamp hour of a painted set
  const base = painted ? paintedRig(NIGHT).light : {keyDir: [0.2, 0.75, 0.5] as V3, keyColor: '#F2A54B', keyI: 1.7, sky: '#5A5A70', ground: '#3A2618', fillI: 1.2, fog: ['#2E2018', 5, 24] as [string, number, number], bg: '#1A130D'};
  const light = mode === 'lamp' ? {...base, ...room.light} : base;
  const chars = PEOPLE.map((w, i) => { const plan = mode === 'lamp' ? room.planAt(w.pos) : pickPlan(plans, at3(CAM, w.pos)); return person(w, i, plan, mode === 'lamp' ? room.keyAt(w.pos) : charKey3(plan, w.pos, CAM), mode === 'today' ? 0.45 : dim ?? true); });
  const spec = {cam: CAM, flames: lamps.map((l) => ({at: l.at})), box: TEST_BOX}, ck = checkRoomShade(spec);
  const set = <Room painted={painted} flames={lamps.map((l) => l.at)} />;
  const near = (w: Who) => Math.min(...lamps.map((l) => dist(l.at, w.pos)));
  return (
    <AbsoluteFill style={{background: '#1A130D'}}>
      <Stylized3DEnvironment t={T} camera={CAM} light={light} lights={mode === 'lamp' ? room.lights : mode === 'shade' ? <RoomShade {...spec} /> : undefined} shapeShadows={shapes} characters={chars} set={painted ? <PaintedWorld preset={NIGHT} t={T}>{set}</PaintedWorld> : set} />
      <Label title={mode === 'today' ? `TODAY: ${painted ? 'a painted room' : 'a plain room'} at night` : mode === 'shade' ? `ROOM SHADE${painted ? ' (painted walls)' : ''}` : `THE LAMP LIGHTS THE ROOM${painted ? ' (painted walls)' : shapes ? ' + SHADOWS' : ''}`}
        lines={mode === 'today' ? ['the whole set is lit by one big light, evenly; only the people know where the lamp is'] : mode === 'shade' ? [
          `a darkness over the finished picture: what a wall keeps at 1 m ${Math.round(levelAt(1) * 100)} %, 2 m ${Math.round(levelAt(0.25) * 100)} %, 3 m ${Math.round(levelAt(1 / 9) * 100)} %, 4 m ${Math.round(levelAt(1 / 16) * 100)} % (the people's own rule)`,
          `this picture keeps ${Math.round(ck.min * 100)} % at its darkest, ${Math.round(ck.mean * 100)} % on average; people drawn at their full dimming`] : [
          `one oil lamp, strength ${power}${two ? ', two of them' : ''}: the light left at 1 m ${Math.round(lampFall(1) * 100)} %, 2 m ${Math.round(lampFall(2) * 100)} %, 3 m ${Math.round(lampFall(3) * 100)} %, 4 m ${Math.round(lampFall(4) * 100)} %`,
          PEOPLE.map((w) => `${w.id}: ${near(w).toFixed(1)} m from the flame`).join('   '),
          ...(shapes ? [`the flame throws each person's own shape${dim != null ? `; people dimmed ${Math.round(dim * 100)} % of the way` : ''}${shade != null ? `; shadow ${Math.round(shade * 100)} % dark` : ''}${shadowMap ? `; map ${shadowMap}` : ''}`]
            : dim != null ? [`people dimmed ${Math.round(dim * 100)} % of the way (at the full amount the far face goes muddy on a phone)`] : [])]} />
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------------------------------- the ready places, lamp-lit */
type Stand = {pos: V3; look: Look; flip?: boolean; /** stands BEYOND the wall, seen through the place's first opening */ beyond?: boolean};
/** `through`: undefined = an ordinary page; false = a person beyond the wall is painted as today (over the wall); true = he is wrapped in <SeenThrough> */
const HeroPage: React.FC<{id: string; angle: string; hour: PaintedPresetName; shade?: boolean; who: Stand[]; name: string; through?: boolean}> = ({id, angle, hour, shade, who, name, through}) => {
  const def = heroSet(id), a = angleOf(def, angle), h = hourFor(def, a, hour), cam0 = angleCam(a, T), fl = def.lamps?.(h, a.id) ?? [];
  const hole = def.room?.open?.[0], far = who.filter((w) => w.beyond);
  const amt = roomShadeAmount(def, true), ck = def.room ? checkRoomShade({cam: cam0, flames: fl, box: def.room.box, open: def.room.open, amount: def.room.amount, floor: def.room.floor}) : null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <HeroSetShot def={def} angle={angle} hour={hour} t={T} roomShade={shade}
        characters={(cam) => { const plans = setLampPlans(def, angle, hour, cam, T); return who.map((w, i): Char3 => { const plan = pickPlan(plans, at3(cam, w.pos)); return {id: `p${i}`, pos: w.pos, keyDir: charKey3(plan, w.pos, cam),
          render: (p) => { const body = <LampstandStyle><Lit plan={plan} at={at3(cam, w.pos)} shadow={false} dim={shade ? undefined : 0.45}><LampRig look={lampLook(w.look)} x={p.x} y={p.y} scale={p.scale} t={T} seed={60 + i} flip={w.flip} pose="idle" shadow={false} darts={false} blinks={false} life={{blink: 0}} /></Lit></LampstandStyle>;
            return through && w.beyond && hole ? <SeenThrough id={`st${i}`} cam={cam} hole={hole}>{body}</SeenThrough> : body; }}; }); }} />
      <Label title={through != null ? (through ? `SEEN THROUGH: ${name}` : `TODAY: ${name}`) : shade ? `ROOM SHADE: ${name}` : `TODAY: ${name}`}
        lines={through != null ? (through ? ['the man outside is cut by BOTH ends of the doorway (the hole is as deep as the wall is thick): he stands behind the wall',
            ...(hole ? checkSeenThrough(cam0, hole, far.map((w) => ({name: 'the man on the landing', at: w.pos}))).map((x) => x.what) : [])]
          : ['a man stands OUTSIDE on the stair landing: people are painted over the set, so he is painted over the wall and the door frame']) : shade ? [`the walls and the floor fall off from the ${fl.length} lamp${fl.length === 1 ? '' : 's'} by the people's own rule, ${Math.round(amt * 100)} % of the way; the people are dimmed the same ${Math.round(amt * 100)} %`,
          ck ? `this picture keeps ${Math.round(ck.min * 100)} % at its darkest, ${Math.round(ck.mean * 100)} % on average${ck.warns.length ? '; ' + ck.warns[0] : ''}` : ''] : ['the ready place as it is lit today: the walls evenly, warm pools painted near the lamps; people dimmed 45 % of the way (today\'s advice)']} />
    </AbsoluteFill>
  );
};
// a light test, not a staged meal: one person beside the back-wall lamp, one out in the room; both whole in the narrow frame, the lamp in view
const UPPER_WHO: Stand[] = [{pos: [-0.42, 0, -3.1], look: FISHERMAN}, {pos: [0.62, 0, -1.7], look: GALILEAN_WOMAN, flip: true}];
const NAZ_WHO: Stand[] = [{pos: [-0.5, 0, -0.6], look: GALILEAN_WOMAN}, {pos: [1.5, 0, 0.6], look: FISHERMAN, flip: true}, {pos: [-1.9, 0, 1.2], look: SCRIBE}];
const CAVE_WHO: Stand[] = [{pos: [-0.7, 0, -0.3], look: GALILEAN_WOMAN}, {pos: [0.9, 0, -1.3], look: FISHERMAN, flip: true}, {pos: [1.6, 0, 1.6], look: SCRIBE, flip: true}];
// beside the door, whole in the frame, clear of the doorway
const DOOR_WHO: Stand[] = [{pos: [2.52, 0, 1.57], look: FISHERMAN}];
// the same, and a second man OUTSIDE on the stair landing, a step beyond the wall ("and it was night", John 13:30)
const DOOR_OUT: Stand[] = [...DOOR_WHO, {pos: [4.05, 0, 2.75], look: SCRIBE, flip: true, beyond: true}];

export const WorldsLampSheet: React.FC<{page?: number}> = ({page}) => {
  const frame = useCurrentFrame(), n = Math.max(0, Math.min(WORLDS_LAMP_PAGES - 1, page ?? frame));
  if (n === 0) return <Page mode="today" />;
  if (n === 1) return <Page mode="lamp" dim={LAMP_DIM} />;
  if (n === 2) return <Page mode="lamp" power={LAMP_I * 0.55} />;
  if (n === 3) return <Page mode="lamp" power={LAMP_I * 1.6} />;
  if (n === 4) return <Page mode="today" painted />;
  if (n === 5) return <Page mode="lamp" painted dim={LAMP_DIM} />;
  if (n === 6) return <Page mode="lamp" two />;
  if (n === 7) return <Page mode="lamp" shapes dim={LAMP_DIM} />;
  if (n === 8) return <Page mode="lamp" shapes dim={LAMP_DIM} shade={0.4} shadowMap={256} />;
  if (n === 9) return <Page mode="shade" painted />;
  if (n === 10 || n === 11) return <HeroPage id="upperRoom" angle="along" hour="lamp" shade={n === 11} who={UPPER_WHO} name="the Upper Room, lamp hour" />;
  if (n === 12 || n === 13) return <HeroPage id="nazarethHouse" angle="room" hour="lamp" shade={n === 13} who={NAZ_WHO} name="the room at Nazareth, one lamp" />;
  if (n === 14 || n === 15) return <HeroPage id="bethlehemCave" angle="back" hour="night" shade={n === 15} who={CAVE_WHO} name="the cave at Bethlehem, night" />;
  if (n === 16 || n === 17) return <HeroPage id="upperRoom" angle="door" hour="lamp" shade={n === 17} who={DOOR_WHO} name="the Upper Room, the door on the night" />;
  return <HeroPage id="upperRoom" angle="door" hour="lamp" shade who={DOOR_OUT} through={n === 19} name="a man outside the door" />;
};
