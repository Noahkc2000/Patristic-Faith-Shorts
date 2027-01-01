/* GROUP C of "eucharist": the PLACES and THINGS of shots S17 to S18b and S20 to S23b (docs/eucharist/build_brief.md, cards.md).
     ROOM_C      the upper room at night for this video: the hero set's room (src/engine/sets/places/UpperRoom.tsx) made deeper,
                 with ONE low T-shaped table, so that thirteen people can sit round it and all be seen from the door side.
     CStage      a stage for a place built from Kit pieces: the set, the people in the set's light, flat art over them.
     RomeRoom    a large plain room of a house in Rome, about AD 155, early light.
     Harbour     the deck of a ship in a harbour, as painted flat art (no hero set has a ship's rail).
     StairWall   an outside stair on a house wall in Rome, as painted flat art.
     the things  the one round loaf (whole and breaking), the linen, the chain, the sheet, the scroll case, a close hand.
   Nothing here is shared: only EuchShotsC.tsx uses it. 400 rig units = 1 m. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {Char3, InkBox, Stylized3DEnvironment, V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedPreset, PaintedSky, PaintedWorld, paintedRig} from '../engine/PaintedLight';
import {LampstandStyle} from '../engine/Lampstand';
import {pickPlan, type LightKind, type LightPlan} from '../engine/light/LightPlan';
import {at3, charKey3, lampPlans3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit} from '../engine/light/LightKit';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import type {HeroSetDef, SetProps} from '../engine/sets/HeroSet';
import {UPPER_ROOM} from '../engine/sets/places/UpperRoom';
import {Beams, Bench, Chest, Cushion, FlatBox, Ground, K, LampNiche, LampStand, Lathe, Lattice, LightPool, LowTable, OilLamp, Paving, ReedMat, Vessel, Wall} from '../engine/sets/Kit';
import {drawTrueHand, poseAt, type AnyHandKind, type HandOpts} from '../characters/HandModel';

export type Pt = [number, number];
export const INK = '#1B1611';
/** the 2027 body is drawn this much larger than the classic rig units the hand targets are written in */
export const FIT = 1.0805;
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (u: number) => { const x = cl(u); return x * x * x * (x * (x * 6 - 15) + 10); };
export const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export const place = (cam: Cam3, p: V3) => { const a = projectPoint(cam, p), b = projectPoint(cam, [p[0], p[1] + 1, p[2]]), ppm = Math.abs(a.y - b.y); return {x: a.x, y: a.y, ppm, scale: ppm / 400, depth: a.depth}; };

/* ================================================================================================ the stage */
export type P3 = {id: string; pos: V3; height?: number; noShadow?: boolean; /** drawn as it is: no light plan (a thing, not a person) */ raw?: boolean;
  draw: (p: {x: number; y: number; scale: number}) => React.ReactNode};
export type Lamp3 = {kind: 'lamp' | 'candle' | 'torch' | 'fire' | 'window'; at: V3; n?: number};
type Grade = React.ComponentProps<typeof Wrap>['grade'];
/** people of a 3D place as Char3, each in the place's own light */
export const litPeople = (people: P3[], cam: Cam3, plans: LightPlan[], key: V3, dim: number | undefined, close?: boolean): Char3[] => people.map((q) => {
  if (q.raw) return {id: q.id, pos: q.pos, height: q.height, noShadow: true, render: q.draw};
  const at = at3(cam, q.pos, q.height ?? 1.75), plan = pickPlan(plans, at);
  return {id: q.id, pos: q.pos, height: q.height, noShadow: q.noShadow, keyDir: charKey3(plan, q.pos, cam, key),
    render: (p) => <LampstandStyle people="2027" close={close}><Lit plan={plan} at={at} shadow={false} dim={dim} edge={2}>{q.draw(p)}</Lit></LampstandStyle>};
});
export const CStage: React.FC<{t: number; cam: Cam3; preset: PaintedPreset; light?: LightKind; lamps?: Lamp3[]; lampsOnly?: boolean; seed: string; grade?: Grade; horizon?: number; dim?: number; close?: boolean;
  set: React.ReactNode; front?: React.ReactNode; people: P3[]; sky?: boolean; setBlur?: number; over?: React.ReactNode; top?: React.ReactNode; children?: React.ReactNode}> =
({t, cam, preset, light = 'sun', lamps = [], lampsOnly, seed, grade = 'neutral', horizon = 900, dim = 0.45, close, set, front, people, sky = true, setBlur, over, top, children}) => {
  const PL = paintedRig(preset);
  const plans = [...(lampsOnly && lamps.length ? [] : [lightPlan3({cam, key: preset.keyDir, kind: light, t})]), ...(lamps.length ? lampPlans3({cam, lamps: lamps as never, t}) : [])];
  return (
    <AbsoluteFill>
      <Wrap t={t} seed={seed} grade={grade} particles={null}>
        <AbsoluteFill style={{background: preset.bg}}>
          {sky && <Over><PaintedSky preset={preset} t={t} horizon={horizon} sunY={-520} /></Over>}
          <Stylized3DEnvironment t={t} camera={cam as never} transparent light={PL.light} setBlur={setBlur}
            set={<PaintedWorld preset={preset} t={t}>{set}</PaintedWorld>} foreground={front ? <PaintedWorld preset={preset} t={t}>{front}</PaintedWorld> : undefined}
            characters={litPeople(people, cam, plans, preset.keyDir as V3, dim, close)} />
          {over && <Over>{over}</Over>}
        </AbsoluteFill>
        {children}
      </Wrap>
      {top && <Over>{top}</Over>}
    </AbsoluteFill>
  );
};

/* ================================================================================================ sitting on the floor
   The rig stands. A person who sits on a mat is the same rig moved down until the hips are a hand above the floor, cut
   at the hip line, with the folded legs under the robe drawn here as one soft mound. `turned` is the way the person faces
   (degrees: 0 toward us, 90 the picture's right, 180 away). `cutY`: the screen height of a table edge the person sits BEHIND
   (everything under it is hidden, so no lap is drawn). Hands that rest in the lap: classic y about -262. */
export const SEAT_DROP = 212;
export const Seat: React.FC<{id: string; x: number; y: number; scale: number; robe: string; shade: string; turned?: number; cutY?: number; /** the arms layer too is cut at this height (hands held just above a table edge: the wrists go down behind it) */ overCutY?: number; rig: (x: number, y: number, scale: number) => React.ReactNode; /** drawn after, not cut (arms that reach over the table edge) */ over?: (x: number, y: number, scale: number) => React.ReactNode}> =
({id, x, y, scale, robe, shade, turned = 0, cutY, overCutY, rig, over}) => {
  const u = scale * FIT, a = Math.abs(turned), dir = turned >= 0 ? 1 : -1, sw = 4.2;
  const body = rig(x, y + SEAT_DROP * scale, scale);
  if (cutY !== undefined) return <g><clipPath id={`${id}c`}><rect x={x - 900 * scale} y={y - 2600 * scale} width={1800 * scale} height={cutY - (y - 2600 * scale)} /></clipPath><g clipPath={`url(#${id}c)`}>{body}</g>{overCutY !== undefined && <clipPath id={`${id}o`}><rect x={x - 900 * scale} y={y - 2600 * scale} width={1800 * scale} height={overCutY - (y - 2600 * scale)} /></clipPath>}<g clipPath={overCutY !== undefined ? `url(#${id}o)` : undefined}>{over?.(x, y + SEAT_DROP * scale, scale)}</g></g>;
  const lap = (d: string, lines?: string) => <g transform={`translate(${x} ${y}) scale(${u})`}><path d={d} fill={robe} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />{lines && <path d={lines} fill="none" stroke={shade} strokeWidth={5} strokeLinecap="round" />}</g>;
  const clip = <clipPath id={`${id}c`}><rect x={x - 900 * scale} y={y - 2600 * scale} width={1800 * scale} height={2600 * scale - 38 * u} /></clipPath>;
  if (a > 120) {
    // from behind: the hips and the knees that show past them, one mound; a little more on the side the knees point to
    const k = a < 165 ? dir * 34 : 0;
    return <g>{clip}<g clipPath={`url(#${id}c)`}>{body}</g>{lap(`M ${-158 + k} 2 Q ${-176 + k} -62 ${-104 + k * 0.4} -84 L ${104 + k * 0.4} -84 Q ${176 + k} -62 ${158 + k} 2 Z`, `M ${-60} -40 Q 0 -30 60 -40`)}</g>;
  }
  if (a > 55) {
    // the side: the knees reach forward
    const m = `scale(${dir} 1)`;
    return <g>{clip}
      <g transform={`translate(${x} ${y}) scale(${u})`}><g transform={m}><path d="M -98 2 Q -116 -58 -46 -82 L 70 -84 Q 196 -80 222 -40 Q 232 2 204 2 Z" fill={robe} stroke={INK} strokeWidth={sw} strokeLinejoin="round" /></g></g>
      <g clipPath={`url(#${id}c)`}>{body}</g>
      <g transform={`translate(${x} ${y}) scale(${u})`}><g transform={m}><path d="M -100 3 Q -112 -34 -70 -46 Q 60 -36 150 -62 Q 214 -62 224 -34 Q 232 3 204 3 Z" fill={robe} stroke={INK} strokeWidth={sw} strokeLinejoin="round" /><path d="M 40 -22 Q 120 -30 180 -44" fill="none" stroke={shade} strokeWidth={5} strokeLinecap="round" /></g></g>
    </g>;
  }
  const k = dir * a * 0.7;
  return <g>{clip}
    {lap(`M ${-176 + k} 2 Q ${-196 + k} -52 ${-124 + k} -72 Q -60 -86 0 -82 Q 60 -86 ${124 + k} -72 Q ${196 + k} -52 ${176 + k} 2 Z`)}
    <g clipPath={`url(#${id}c)`}>{body}</g>
    {lap(`M ${-178 + k} 3 Q ${-196 + k} -40 ${-132 + k} -54 Q -60 -34 0 -42 Q 60 -34 ${132 + k} -54 Q ${196 + k} -40 ${178 + k} 3 Z`, `M ${-118 + k} -30 Q -30 -22 44 -8 M ${118 + k} -30 Q 30 -22 -44 -8`)}
  </g>;
};

/* ================================================================================================ the upper room (night) */
export const RM = {x: 3, z0: -3.9, z1: 8.9, h: 3.7, /** where He sits */ zJ: -3.25, /** the one low table: its far end, its near end, half its width, its height */ tBack: -2.92, tNear: 0.6, tHalf: 0.5, tH: 0.3};
const WALLC = '#D9CDB4', DADO = '#A86A50';
/** the flames that burn in the room (metres): two niches and a stand behind Him, four niches down the side walls, two lamps on the table */
export const ROOM_FLAMES: V3[] = [[-1.48, 2.45, RM.z0 + 0.12], [1.57, 2.5, RM.z0 + 0.12], [-2.69, 1.31, RM.z0 + 0.41], [-RM.x + 0.12, 1.55, -1.2], [-RM.x + 0.12, 1.55, 2.2], [RM.x - 0.12, 1.55, -0.2], [RM.x - 0.12, 1.55, 3.2], [0.26, RM.tH + 0.05, -1.2], [-0.04, RM.tH + 0.05, -2.02]];
const LOAF3: [number, number][] = [[0.001, 0.05], [0.045, 0.047], [0.08, 0.034], [0.098, 0.016], [0.1, 0.006], [0.094, 0], [0.001, 0]];
/** the one round loaf as a 3D thing on a table */
export const Loaf3: React.FC<{pos: V3; s?: number}> = ({pos, s = 1}) => <Lathe pos={pos} profile={LOAF3} s={s} color="#C79A56" tex="sand" seg={18} hull={0.008} />;
/** what stands on the table besides the loaf and the lamps (metres across, metres along): His plain cup and a dish first, then the meal */
export const TABLE_THINGS: {kind: 'cup' | 'dish'; x: number; z: number; his?: boolean}[] = [
  {kind: 'cup', x: 0.27, z: RM.tBack + 0.36, his: true}, {kind: 'dish', x: -0.27, z: RM.tBack + 0.42, his: true},
  {kind: 'dish', x: 0.22, z: -1.9}, {kind: 'cup', x: -0.3, z: -1.72}, {kind: 'cup', x: 0.34, z: -1.5}, {kind: 'dish', x: -0.14, z: -1.2}, {kind: 'cup', x: 0.1, z: -0.85},
  {kind: 'cup', x: -0.34, z: -0.6}, {kind: 'dish', x: 0.24, z: -0.4}, {kind: 'cup', x: -0.08, z: -0.05}, {kind: 'dish', x: -0.26, z: 0.28}, {kind: 'cup', x: 0.32, z: 0.3},
];
/** the two oil lamps on the table (metres across, metres along, which way the nozzle points): flat art in the near views */
export const TABLE_LAMPS: [number, number, 1 | -1][] = [[-0.06, -2.02, 1], [0.24, -1.2, -1]];
const TableC: React.FC<{t: number; loaf: boolean; /** a near shot: the cups and dishes are drawn by the shot (flat, clean); only the lamp farther than this z stays (0 = a wide shot, all of it in 3D) */ close: number}> = ({t, loaf, close}) => {
  const {tBack, tNear, tHalf, tH} = RM, zc = (tBack + tNear) / 2, far = (z: number) => !close || z < close;
  return (
    <group>
      {/* a near shot: the table is drawn wider than the frame. At its true width the men beside Him ended in a straight cut with bare mat under it (three blind reviewers: "cut-out busts") */}
      <LowTable pos={[0, 0, zc]} size={[(close ? 1.0 : tHalf) * 2, tNear - tBack]} h={tH} />
      {/* His place: the one loaf; the one plain cup and a dish are the first two of TABLE_THINGS */}
      {loaf && <Loaf3 pos={[0, tH, tBack + 0.3]} s={1.9} />}
      {far(-2.02) && <OilLamp pos={[-0.06, tH, -2.02]} t={t} seed={21} s={1.3} rotY={0.4} />}
      {far(-1.2) && <OilLamp pos={[0.24, tH, -1.2]} t={t} seed={23} s={1.3} rotY={2.2} />}
      {!close && TABLE_THINGS.map((q, i) => q.kind === 'cup'
        ? <Vessel key={i} kind="cup" pos={[q.x, tH, q.z]} s={q.his ? 1.4 : 0.9} {...(q.his ? {color: K.chalk} : {})} />
        : <Vessel key={i} kind="bowl" pos={[q.x, tH, q.z]} s={0.95} />)}
      {!close && <Vessel kind="juglet" pos={[-0.3, tH, -0.95]} s={1.2} />}
    </group>
  );
};
const RoomC: React.FC<SetProps> = ({t, opts}) => {
  const {x, z0, z1, h} = RM, loaf = (opts?.loaf ?? 1) !== 0, close = Number(opts?.close ?? 0);
  return (
    <group>
      <Ground x0={-x - 0.3} x1={x + 0.3} z0={z0 - 0.3} z1={z1 + 0.3} color="#B9AB90" tex="plaster" noClouds />
      <Wall a={[-x - 0.25, z0 - 0.25]} b={[x + 0.25, z0 - 0.25]} h={h + 0.4} t={0.5} color={WALLC} tex="plaster" shadow={false} />
      <Wall a={[-x - 0.25, z0 - 0.25]} b={[-x - 0.25, z1 + 0.25]} h={h + 0.4} t={0.5} color={WALLC} tex="plaster" shadow={false} openings={[{at: 5.9, w: 0.62, h: 0.9, y: 1.4}]} />
      <Wall a={[x + 0.25, z0 - 0.25]} b={[x + 0.25, z1 + 0.25]} h={h + 0.4} t={0.5} color={WALLC} tex="plaster" shadow={false} />
      <Lattice pos={[-x - 0.25, 1.85, z0 + 5.65]} size={[0.62, 0.9]} rotY={Math.PI / 2} />
      <Beams x0={-x + 0.3} x1={x - 0.3} z0={z0} z1={z1} y={h - 0.09} n={6} r={0.09} along="z" shadow={false} />
      <InkBox pos={[0, h + 0.14, (z0 + z1) / 2]} size={[x * 2 + 0.6, 0.26, z1 - z0 + 0.6]} color={K.mudD} kind="painted" tex="mud" edge={0} shadow={false} />
      {/* reed mats round the table */}
      <ReedMat pos={[0, 0, -3.42]} size={[3.4, 0.94]} />
      <ReedMat pos={[-1.32, 0, -1.2]} size={[1.5, 3.5]} />
      <ReedMat pos={[1.32, 0, -1.2]} size={[1.5, 3.5]} />
      <ReedMat pos={[0, 0, 1.2]} size={[2.7, 1.3]} />
      {/* toward the door, in the half dark: a basin, a jug of water and a towel (John 13:4-5) */}
      <Vessel kind="basin" pos={[-2.2, 0, 0.9]} s={1.15} />
      <Vessel kind="juglet" pos={[-2.5, 0, 0.3]} s={2.4} />
      <InkBox pos={[-2.25, 0.03, 1.5]} size={[0.44, 0.05, 0.27]} color="#E6DFCC" kind="painted" tex="plaster" edge={2} shadow={false} />
      <TableC t={t} loaf={loaf} close={close} />
      {/* the lamps: niches in the walls and one tall stand, all behind or beside the people */}
      <LampNiche pos={[-1.55, 2.4, z0 + 0.005]} t={t} seed={2} wall={WALLC} pool={1.7} />
      <LampNiche pos={[1.5, 2.45, z0 + 0.005]} t={t} seed={3} wall={WALLC} pool={1.7} />
      <LampStand pos={[-2.75, 0, z0 + 0.45]} h={1.28} t={t} seed={5} />
      <LampNiche pos={[-x + 0.005, 1.5, -1.2]} rotY={Math.PI / 2} t={t} seed={4} wall={WALLC} pool={1.5} />
      <LampNiche pos={[-x + 0.005, 1.5, 2.2]} rotY={Math.PI / 2} t={t} seed={6} wall={WALLC} pool={1.5} />
      <LampNiche pos={[x - 0.005, 1.5, -0.2]} rotY={-Math.PI / 2} t={t} seed={8} wall={WALLC} pool={1.5} />
      <LampNiche pos={[x - 0.005, 1.5, 3.2]} rotY={-Math.PI / 2} t={t} seed={9} wall={WALLC} pool={1.5} />
      <LightPool pos={[0, 0.03, -1.2]} r={3.8} amt={0.34} />
      <LightPool pos={[-1.55, 2.3, z0 + 0.03]} rot={[0, 0, 0]} r={3.4} amt={0.3} />
      <LightPool pos={[1.5, 2.35, z0 + 0.03]} rot={[0, 0, 0]} r={3.4} amt={0.26} />
      {/* by the walls: the stone water jar, a basin, store jars */}
      <Vessel kind="stoneJar" pos={[2.5, 0, -3.3]} />
      <Vessel kind="amphora" pos={[-2.78, 0, -2.6]} tilt={-0.14} />
      <Vessel kind="storage" pos={[-2.55, 0, 3.6]} />
    </group>
  );
};
/** the upper room of this video: the hero set's light, hours and facts, with the deeper room and the one table */
export const ROOM_C: HeroSetDef = {...UPPER_ROOM, Set: RoomC, Front: undefined,
  lamps: () => ROOM_FLAMES.map((at) => ({at})),
  room: {box: {min: [-RM.x, 0, RM.z0], max: [RM.x, RM.h, RM.z1]}}};

/* ================================================================================================ a house in Rome, about AD 155 */
export const ROME = {x: 3.3, z0: -4.2, z1: 5.6, h: 3.5, /** the table */ tz: -2.6, tw: 1.3, td: 0.66, th: 0.78};
export const ROME_MORNING: PaintedPreset = {...PAINTED_PRESETS.temple, keyDir: [-0.62, 0.62, 0.42], keyColor: '#FFE9C2', keyI: 2.9, hemiSky: '#DCD6C4', hemiGround: '#8A7458', sky: 'day', bg: '#E9DFC8', fogNear: 14, fogFar: 60, fogAmt: 0.25};
const R_WALL = '#E7DDC6', R_RED = '#8E3B2E', R_OCHRE = '#C9A14A';
/** the table's things, also drawn in front of whoever stands behind the table */
export const RomeTableThings: React.FC = () => (
  <group>
    <Loaf3 pos={[-0.2, ROME.th, ROME.tz + 0.02]} s={1.05} />
    {/* (the final: the kit cup is an open shell, and its ink came out as two black bars beside it with no line at the rim or the foot: two blind
        reviewers. This is the cup that is prayed over, so it is turned as a closed form: the wall, the rim, the wine a little below it) */}
    <Lathe pos={[0.26, ROME.th, ROME.tz]} profile={[[0, 0], [0.028, 0], [0.036, 0.04], [0.04, 0.075], [0.034, 0.075], [0.03, 0.068], [0, 0.068]]} s={1.7} color={K.clay} tex="plaster" hull={0.008} />
    <Lathe pos={[0.26, ROME.th + 0.0695 * 1.7, ROME.tz]} profile={[[0, 0], [0.029, 0]]} s={1.7} color="#5A1B20" tex="plaster" hull={0.0005} />
  </group>
);
export const RomeTable: React.FC = () => {
  const {tz, tw, td, th} = ROME;
  return (
    <group>
      <InkBox pos={[0, th - 0.03, tz]} size={[tw, 0.06, td]} color={K.woodL} kind="painted" tex="wood" edge={3} />
      <InkBox pos={[0, th - 0.11, tz]} size={[tw - 0.12, 0.1, td - 0.12]} color={K.wood} kind="painted" tex="wood" edge={2} />
      {[[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => <InkBox key={i} pos={[sx * (tw / 2 - 0.09), (th - 0.06) / 2, tz + sz * (td / 2 - 0.09)]} size={[0.08, th - 0.06, 0.08]} color={K.wood} kind="painted" tex="wood" edge={2} />)}
    </group>
  );
};
export const RomeRoom: React.FC<{t: number; table?: boolean}> = ({t, table}) => {
  const {x, z0, z1, h} = ROME, zm = (z0 + z1) / 2, zl = z1 - z0;
  return (
    <group>
      <Paving x0={-x - 0.3} x1={x + 0.3} z0={z0 - 0.3} z1={z1 + 0.3} size={[0.46, 0.46]} color="#B79C84" tex="stone" seed={4} noClouds />
      <Wall a={[-x - 0.25, z0 - 0.25]} b={[x + 0.25, z0 - 0.25]} h={h + 0.4} t={0.5} color={R_WALL} tex="plaster" shadow={false} />
      <Wall a={[-x - 0.25, z0 - 0.25]} b={[-x - 0.25, z1 + 0.25]} h={h + 0.4} t={0.5} color={R_WALL} tex="plaster" shadow={false} openings={[{at: 2.6, w: 0.7, h: 0.6, y: 2.35}, {at: 6.2, w: 0.7, h: 0.6, y: 2.35}]} />
      <Wall a={[x + 0.25, z0 - 0.25]} b={[x + 0.25, z1 + 0.25]} h={h + 0.4} t={0.5} color={R_WALL} tex="plaster" shadow={false} />
      {/* plain colour bands: a deep red band below, one ochre line, pale plaster above */}
      {[[R_RED, 0.55, 1.1, 0.012], [R_OCHRE, 1.14, 0.08, 0.014]].map(([c, y, hh, off], i) => (
        <group key={i}>
          <InkBox pos={[0, y as number, z0 + (off as number)]} size={[x * 2, hh as number, 0.02]} color={c as string} kind="painted" tex="plaster" edge={i ? 0 : 2} shadow={false} />
          <InkBox pos={[-x + (off as number), y as number, zm]} size={[0.02, hh as number, zl]} color={c as string} kind="painted" tex="plaster" edge={i ? 0 : 2} shadow={false} />
          <InkBox pos={[x - (off as number), y as number, zm]} size={[0.02, hh as number, zl]} color={c as string} kind="painted" tex="plaster" edge={i ? 0 : 2} shadow={false} />
        </group>
      ))}
      {/* (the beams now run INTO the back wall: ending at its face, their cut ends showed as stumps in front of it) */}
      <Beams x0={-x + 0.3} x1={x - 0.3} z0={z0 - 0.3} z1={z1 + 0.3} y={h - 0.1} n={6} r={0.1} along="z" shadow={false} />
      <InkBox pos={[0, h + 0.14, zm]} size={[x * 2 + 0.6, 0.26, zl + 0.6]} color="#B9A888" kind="painted" tex="plaster" edge={0} shadow={false} />
      {table && <group><RomeTable /><RomeTableThings /></group>}
      {/* the wall of the street door, behind the people */}
      <Wall a={[-x - 0.25, z1 + 0.25]} b={[x + 0.25, z1 + 0.25]} h={h + 0.4} t={0.5} color={R_WALL} tex="plaster" shadow={false} openings={[{at: x + 0.25 - 0.9, w: 1.1, h: 2.1}]} />
      <InkBox pos={[1.75, 0.55, z1 - 0.012]} size={[x * 2 - 3.5, 1.1, 0.02]} color={R_RED} kind="painted" tex="plaster" edge={2} shadow={false} />
      <FlatBox pos={[-0.9, 1.05, z1 + 0.7]} size={[1.3, 2.3, 0.1]} color="#F6EBCB" />
      <LampStand pos={[-2.2, 0, -3.95]} h={1.3} t={t} seed={11} />
      <LampStand pos={[2.05, 0, -3.98]} h={1.15} t={t} seed={12} />
      {/* the early sun through the two high windows: two soft patches on the floor and the far wall */}
      <LightPool pos={[0.9, 0.03, -1.9]} r={1.5} amt={0.34} color="#FFE7B4" />
      <LightPool pos={[1.4, 0.03, 1.7]} r={1.5} amt={0.3} color="#FFE7B4" />
      <LightPool pos={[0.6, 1.9, z0 + 0.03]} rot={[0, 0, 0]} r={2.6} amt={0.2} color="#FFE7B4" />
      <Bench pos={[x - 0.3, 0.22, 1.2]} size={[0.44, 0.44, 2.6]} color={K.woodL} tex="wood" />
      <Chest pos={[-x + 0.42, 0, -3.3]} rotY={Math.PI / 2} />
      <Vessel kind="amphora" pos={[x - 0.45, 0, -3.6]} tilt={0.12} />
      <Vessel kind="storage" pos={[-x + 0.5, 0, 3.9]} />
    </group>
  );
};

/* ================================================================================================ the one round loaf, in the hands
   A round loaf about 20 cm across and 5 cm high, plain crust, seen a little from above. Each HALF is drawn in the space of
   the hand that holds it (origin = the middle of that hand's grip, which is the middle of its half). `open` 0 = whole
   (the two halves meet with no line), 1 = broken (a torn pale edge on each half). `d` = the loaf's width in rig units. */
const CRUST = '#C79A56', CRUST_D = '#A67A3C', CRUST_L = '#E2BE7E', CRUMB = '#F1DFB4', CRUMB_D = '#D9BF8A';
export const LoafHalf: React.FC<{side: 1 | -1; d?: number; open?: number; crack?: number; uid: string; /** how far this hand's grip is from the middle of the loaf (default: the middle of its half) */ g?: number; /** the grip's height on the loaf: + = the hand is lower than the loaf's middle */ gy?: number; /** the holding hand's THUMB, laid on the top of the loaf (the hand's fingers are drawn over the rim by the rig; without the thumb two blind hand reviewers read them as four loose finger blocks, three rounds running). Base and tip are places on the loaf, from its middle, toward this hand. */ thumb?: {skin: string; shade: string; base?: Pt; tip?: Pt; w?: number}; /** the WHOLE holding hand, drawn by hand with the loaf (round 6): the thumb lies on the top, the fingers are under the near rim, seen from the thumb's side. Use it with `holdOver` on the rig, so the rig's own hand is under the loaf. `wrist` = where the hand goes into the cuff, from the loaf's middle */ hand?: {skin: string; shade: string; wrist?: Pt; /** the sleeve's colour: it is brought down to `cuff` (a height from the loaf's middle) */ sleeve?: string; cuff?: number; finger?: number}}> = ({side, d = 80, open = 0, crack = 0, uid, g, gy = 0, thumb, hand}) => {
  const rx = d / 2, ry = d * 0.2, th = d * 0.085, o = cl(open), iw = Math.max(3.2, d * 0.03);
  // drawn in this hand's space, mirrored for the left half: `side * X` is a place on the whole loaf, so both halves agree
  const cut = `${uid}${side > 0 ? 'r' : 'l'}`, L = (X: number) => side * X, lap = o < 0.02 ? 1.6 : 0;
  const tear = `M 0 ${-ry - 1} L ${0.06 * rx * o} ${-ry * 0.55} L ${-0.04 * rx * o} ${-ry * 0.1} L ${0.08 * rx * o} ${ry * 0.35} L ${-0.03 * rx * o} ${ry * 0.8} L ${0.04 * rx * o} ${ry + th}`;
  const crk: Pt[] = [[0, -ry + 1], [L(0.035 * rx), -ry * 0.55], [L(-0.03 * rx), -ry * 0.1], [L(0.03 * rx), ry * 0.35], [L(-0.02 * rx), ry * 0.8], [0, ry + th * 0.7]];
  return (
    <g transform={`scale(${side} 1) translate(${-(g ?? rx / 2)} ${-gy})`}>
      <clipPath id={cut}><path d={`M ${-0.05 * rx * o - lap} ${-ry - 8} L ${0.06 * rx * o - lap} ${-ry * 0.55} L ${-0.04 * rx * o - lap} ${-ry * 0.1} L ${0.08 * rx * o - lap} ${ry * 0.35} L ${-0.03 * rx * o - lap} ${ry * 0.8} L ${0.04 * rx * o - lap} ${ry + th + 8} L ${rx + 10} ${ry + th + 8} L ${rx + 10} ${-ry - 8} Z`} /></clipPath>
      {hand && (() => {
        // round 7: the hand is ONE piece that clamps the END of the loaf. Behind the loaf: the back of the hand, from the cuff down
        // beside the loaf's end, turning under it into the first finger, which lies along under the near rim (the other fingers
        // are behind it). In front of the loaf (below): only the thumb. One outline, nothing separate, nothing below the finger.
        const w = d * 0.105, W0 = hand.wrist ?? [rx * 1.02, -ry * 1.5], ft = hand.finger ?? d * 0.075, x1 = rx * 0.6;
        const rim = (x: number) => ry * Math.sqrt(Math.max(0, 1 - (x / rx) * (x / rx))) + th;
        const n = 8, xs = Array.from({length: n + 1}, (_, i) => rx * 0.98 + (x1 - rx * 0.98) * i / n);
        const up = xs.map((x) => `${x.toFixed(1)} ${(rim(x) + 1).toFixed(1)}`), lo = xs.slice().reverse().map((x) => `${x.toFixed(1)} ${(rim(x) + 1 + ft).toFixed(1)}`);
        const body = `M ${W0[0] - w * 0.8} ${W0[1] - 4} C ${W0[0] - w * 0.8} ${W0[1] + w * 1.0} ${rx * 0.9} ${-ry * 0.8} ${rx * 0.91} ${-ry * 0.45} L ${rx * 0.92} ${th} L ${up.join(' L ')} A ${ft / 2} ${ft / 2} 0 0 0 ${lo[0]} L ${lo.join(' L ')} C ${rx * 1.14} ${th + ft + 3} ${rx * 1.33} ${th + ft * 0.6} ${rx * 1.36} ${th * 0.1} C ${rx * 1.39} ${-ry * 0.5} ${W0[0] + w * 0.9} ${W0[1] + w * 1.3} ${W0[0] + w * 0.8} ${W0[1] - 4} Z`;
        return <g>
          <path d={body} fill={hand.skin} stroke={INK} strokeWidth={iw} strokeLinejoin="round" />
          {/* the soft shade on the back of the hand toward the knuckle, and under the finger */}
          <path d={`M ${rx * 1.29} ${-ry * 0.2} C ${rx * 1.3} ${th * 0.6} ${rx * 1.22} ${th + ft * 0.55} ${rx * 1.08} ${th + ft * 0.7}`} fill="none" stroke={hand.shade} strokeWidth={w * 0.22} strokeLinecap="round" opacity={0.7} />
          <path d={`M ${rx * 0.92} ${rim(rx * 0.92) + ft * 0.72} L ${rx * 0.8} ${rim(rx * 0.8) + ft * 0.72} L ${rx * 0.68} ${rim(rx * 0.68) + ft * 0.72}`} fill="none" stroke={hand.shade} strokeWidth={ft * 0.2} strokeLinecap="round" strokeLinejoin="round" opacity={0.65} />
        </g>;
      })()}
      <g clipPath={`url(#${cut})`}>
        {/* the side of the loaf (its height), then the flat top: plain crust, a soft sheen, a few darker baked spots */}
        <path d={`M ${-rx} 0 L ${-rx} ${th} A ${rx} ${ry} 0 0 0 ${rx} ${th} L ${rx} 0 Z`} fill={CRUST_D} stroke={INK} strokeWidth={iw} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={rx} ry={ry} fill={CRUST} stroke={INK} strokeWidth={iw} />
        <path d={`M ${L(-rx * 0.78)} ${-ry * 0.18} Q ${L(-rx * 0.5)} ${-ry * 0.86} ${L(rx * 0.1)} ${-ry * 0.82} Q ${L(-rx * 0.3)} ${-ry * 0.5} ${L(-rx * 0.78)} ${-ry * 0.18} Z`} fill={CRUST_L} opacity={0.6} />
        {Array.from({length: 11}, (_, i) => { const a = h1(i + 61) * Math.PI * 2, r = 0.2 + 0.62 * h1(i + 67); return <ellipse key={i} cx={L(Math.cos(a) * r * rx)} cy={Math.sin(a) * r * ry} rx={rx * (0.025 + 0.03 * h1(i + 71))} ry={ry * (0.04 + 0.05 * h1(i + 73))} fill={CRUST_D} opacity={0.55} />; })}
      </g>
      {o > 0.02 && <g opacity={cl(o * 3)}>
        {/* the broken face: pale crumb, the lamplight on it */}
        <path d={`${tear} L ${rx * (0.12 + 0.07 * o)} ${ry + th * 0.5} L ${rx * (0.14 + 0.07 * o)} ${-ry * 0.2} L ${rx * (0.1 + 0.06 * o)} ${-ry * 0.8} Z`} fill={CRUMB} stroke={INK} strokeWidth={iw * 0.8} strokeLinejoin="round" />
        <path d={`M ${rx * (0.07 + 0.05 * o)} ${-ry * 0.5} L ${rx * (0.1 + 0.06 * o)} ${ry * 0.1} L ${rx * (0.07 + 0.06 * o)} ${ry * 0.7}`} fill="none" stroke={CRUMB_D} strokeWidth={iw * 0.65} strokeLinecap="round" />
        <path d={`M ${rx * (0.035 + 0.035 * o)} ${-ry * 0.62} L ${rx * (0.05 + 0.05 * o)} ${ry * 0.2}`} fill="none" stroke="#FFF6DC" strokeWidth={iw * 0.7} strokeLinecap="round" opacity={0.9} />
      </g>}
      {hand && (() => {
        const w = d * 0.105, W0 = hand.wrist ?? [rx * 1.02, -ry * 1.5], S = hand.cuff ?? -ry * 1.0;
        const B: Pt = [rx * 1.0, -ry * 0.1], T: Pt = [rx * 0.5, -ry * 0.46];   // the thumb: its root at the loaf's end, its tip on the top of the loaf
        const dx = T[0] - B[0], dy = T[1] - B[1], len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
        return <g>
          {/* the thumb, laid on the top of the loaf, one piece with the hand: its two edges start OUTSIDE the loaf's end, on the hand, and the skin patch hides the loaf's outline under its root */}
          <g transform={`translate(${B[0]} ${B[1]}) rotate(${ang})`}>
            <path d={`M ${w * 0.3} ${-w * 0.66} C ${len * 0.4} ${-w * 0.66} ${len * 0.62} ${-w * 0.54} ${len - w * 0.48} ${-w * 0.47} A ${w * 0.48} ${w * 0.48} 0 0 1 ${len - w * 0.48} ${w * 0.47} C ${len * 0.62} ${w * 0.56} ${len * 0.3} ${w * 0.68} ${-w * 0.05} ${w * 0.72}`} fill={hand.skin} stroke={INK} strokeWidth={iw} strokeLinejoin="round" strokeLinecap="round" />
            <path d={`M ${-w * 1.0} ${-w * 0.62} L ${w * 0.28} ${-w * 0.52} L ${w * 0.5} ${-w * 0.3} L ${w * 0.3} ${w * 0.5} L ${-w * 0.02} ${w * 0.58} L ${-w * 1.0} ${w * 0.5} Z`} fill={hand.skin} />
            <path d={`M ${len * 0.12} ${w * 0.4} C ${len * 0.4} ${w * 0.36} ${len * 0.7} ${w * 0.26} ${len - w * 0.42} ${w * 0.18}`} fill="none" stroke={hand.shade} strokeWidth={w * 0.2} strokeLinecap="round" opacity={0.75} />
            <path d={`M ${len * 0.5} ${-w * 0.28} q ${w * 0.1} ${w * 0.28} 0 ${w * 0.56}`} fill="none" stroke={hand.shade} strokeWidth={iw * 0.5} strokeLinecap="round" />
            <path d={`M ${len - w * 0.92} ${-w * 0.3} L ${len - w * 0.3} ${-w * 0.27} A ${w * 0.28} ${w * 0.28} 0 0 1 ${len - w * 0.3} ${w * 0.27} L ${len - w * 0.92} ${w * 0.3} Z`} fill="#F1D3B4" stroke={hand.shade} strokeWidth={iw * 0.35} strokeLinejoin="round" />
          </g>
          {/* the sleeve, brought down to the wrist: without it the bare arm above the hand was three times as long as it was wide and was read as "a thumb on a forearm" */}
          {hand.sleeve && <g>
            <path d={`M ${W0[0] - w * 0.86} ${W0[1] - 10} L ${W0[0] - w * 0.9} ${S} L ${W0[0] + w * 0.95} ${S} L ${W0[0] + w * 0.86} ${W0[1] - 10} Z`} fill={hand.sleeve} />
            <path d={`M ${W0[0] - w * 0.86} ${W0[1] - 10} L ${W0[0] - w * 0.9} ${S} L ${W0[0] + w * 0.95} ${S} L ${W0[0] + w * 0.86} ${W0[1] - 10}`} fill="none" stroke={INK} strokeWidth={iw} strokeLinejoin="round" strokeLinecap="round" />
          </g>}
        </g>;
      })()}
      {thumb && (() => {
        const b = thumb.base ?? [rx * 0.96, -ry * 0.1], q = thumb.tip ?? [rx * 0.5, -ry * 0.5], w = thumb.w ?? d * 0.1;
        const dx = q[0] - b[0], dy = q[1] - b[1], len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
        // one thumb: a wide root (hidden under the fingers the rig draws next), a narrower end, a soft shade under it and the crease of its joint
        return <g transform={`translate(${b[0]} ${b[1]}) rotate(${ang})`}>
          <path d={`M ${-w * 0.5} ${-w * 0.72} C ${len * 0.3} ${-w * 0.74} ${len * 0.62} ${-w * 0.56} ${len - w * 0.5} ${-w * 0.5} A ${w * 0.5} ${w * 0.5} 0 0 1 ${len - w * 0.5} ${w * 0.5} C ${len * 0.62} ${w * 0.6} ${len * 0.3} ${w * 0.86} ${-w * 0.5} ${w * 0.9} Z`} fill={thumb.skin} stroke={INK} strokeWidth={iw} strokeLinejoin="round" />
          <path d={`M ${len * 0.12} ${w * 0.5} C ${len * 0.4} ${w * 0.42} ${len * 0.7} ${w * 0.3} ${len - w * 0.42} ${w * 0.2}`} fill="none" stroke={thumb.shade} strokeWidth={w * 0.2} strokeLinecap="round" opacity={0.75} />
          <path d={`M ${len * 0.56} ${-w * 0.3} q ${w * 0.1} ${w * 0.3} 0 ${w * 0.6}`} fill="none" stroke={thumb.shade} strokeWidth={iw * 0.5} strokeLinecap="round" />
        </g>;
      })()}
      {/* the thumbs press: a crack runs across the middle, from the far edge toward us */}
      {o <= 0.02 && crack > 0.02 && <g clipPath={`url(#${cut})`}><path d={`M ${crk.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ')}`} fill="none" stroke="#6E4A20" strokeWidth={iw * 0.7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${cl(crack).toFixed(3)} 2`} /></g>}
    </g>
  );
};
/** a plain clay cup with wine in it, flat art for the near views: its base middle at 0,0, `ppm` px per metre */
export const CupFlat: React.FC<{ppm: number}> = ({ppm}) => {
  const w = 0.047 * ppm, b = 0.03 * ppm, h = 0.085 * ppm, e = w * 0.3, iw = Math.max(3, ppm * 0.0055);
  return (
    <g>
      <ellipse cx={w * 0.3} cy={b * 0.1} rx={w * 1.5} ry={e * 0.9} fill="#1A0E06" opacity={0.3} />
      <path d={`M ${-w} ${-h} L ${-b} ${-b * 0.1} Q 0 ${b * 0.42} ${b} ${-b * 0.1} L ${w} ${-h} Z`} fill="#B9895C" stroke={INK} strokeWidth={iw} strokeLinejoin="round" />
      <path d={`M ${w * 0.25} ${-h} L ${b * 0.3} ${b * 0.1} Q ${b * 0.7} ${b * 0.12} ${b} ${-b * 0.1} L ${w} ${-h} Z`} fill="#8E6238" opacity={0.75} />
      <ellipse cx={0} cy={-h} rx={w} ry={e} fill="#D2A678" stroke={INK} strokeWidth={iw} />
      <ellipse cx={0} cy={-h + e * 0.22} rx={w * 0.8} ry={e * 0.66} fill="#4A1C1C" />
      <path d={`M ${-w * 0.5} ${-h + e * 0.2} Q 0 ${-h - e * 0.1} ${w * 0.4} ${-h + e * 0.1}`} fill="none" stroke="#8A3A36" strokeWidth={iw * 0.6} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};
/** a shallow clay dish, flat art for the near views: its base middle at 0,0, `ppm` px per metre */
export const DishFlat: React.FC<{ppm: number}> = ({ppm}) => {
  const W = 0.115 * ppm, H = 0.042 * ppm, e = W * 0.3, iw = Math.max(3, ppm * 0.0055);
  return (
    <g>
      <ellipse cx={W * 0.12} cy={H * 0.1} rx={W * 1.05} ry={e * 0.7} fill="#1A0E06" opacity={0.3} />
      <path d={`M ${-W} ${-H} Q ${-W * 0.8} ${H * 0.2} ${-W * 0.36} ${H * 0.22} L ${W * 0.36} ${H * 0.22} Q ${W * 0.8} ${H * 0.2} ${W} ${-H} Z`} fill="#A86A40" stroke={INK} strokeWidth={iw} strokeLinejoin="round" />
      <ellipse cx={0} cy={-H} rx={W} ry={e} fill="#C48A5A" stroke={INK} strokeWidth={iw} />
      <ellipse cx={0} cy={-H + e * 0.16} rx={W * 0.8} ry={e * 0.68} fill="#8A5636" />
      <ellipse cx={-W * 0.06} cy={-H + e * 0.3} rx={W * 0.5} ry={e * 0.36} fill="#5A6B36" />
      {[[-0.3, 0.22], [0.02, 0.4], [0.24, 0.2], [-0.1, 0.12]].map(([a, c], i) => <ellipse key={i} cx={W * a} cy={-H + e * c} rx={W * 0.1} ry={e * 0.11} fill="#7A8C48" />)}
    </g>
  );
};
/** a torn piece of the loaf, about 6 cm (drawn in rig units about its middle) */
export const BreadPiece: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    {/* (redrawn for the final: the pale oval in a dark ring read as a coin or a ring. Now a torn wedge: crust on top, the pale torn side) */}
    <path d="M -14 2 Q -13 -9 0 -10 Q 11 -10 14 -3 L 9 0 L 13 4 L 7 9 Q -8 11 -14 2 Z" fill={CRUST} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M 14 -3 L 9 0 L 13 4 L 7 9 L 3 8.5 Q 0 3 5 -5 Q 10 -6 14 -3 Z" fill={CRUMB} />
    <path d="M -12 4 Q -6 8 3 8.5" fill="none" stroke={CRUST_D} strokeWidth={2.2} strokeLinecap="round" />
    <path d="M -9 -3 Q -3 -7 3 -6" fill="none" stroke={CRUST_L} strokeWidth={2} strokeLinecap="round" />
    <ellipse cx={-5} cy={1} rx={1} ry={0.7} fill={CRUST_D} /><ellipse cx={0} cy={-2} rx={0.9} ry={0.6} fill={CRUST_D} />
  </g>
);
/** crumbs that fall from the break: `s` seconds since the loaf broke. Drawn in rig units about the middle of the break. Gravity is real (400 units = 1 m). */
export const Crumbs: React.FC<{s: number; n?: number; floor?: number}> = ({s, n = 9, floor = 150}) => {
  if (s <= 0) return null;
  return <g>{Array.from({length: n}, (_, i) => {
    const late = h1(i + 3) * 0.22, tt = s - late; if (tt <= 0) return null;
    const vx = (h1(i + 11) - 0.5) * 150, vy = -20 - 50 * h1(i + 17), x = (h1(i + 29) - 0.5) * 26 + vx * tt, y = 4 + vy * tt + 0.5 * 9.81 * 400 * tt * tt, r = 1.1 + 1.5 * h1(i + 41), col = i % 3 ? CRUMB_D : CRUST;
    if (y > floor) {
      // it has landed: it lies where it fell
      const vy0 = vy, tl = (-vy0 + Math.sqrt(vy0 * vy0 + 4 * 0.5 * 9.81 * 400 * (floor - 4))) / (9.81 * 400), xl = (h1(i + 29) - 0.5) * 26 + vx * tl, yl = floor + 3 + h1(i + 53) * 12;
      return <ellipse key={i} cx={xl} cy={yl} rx={r * 1.3} ry={r * 0.7} fill={col} stroke={CRUST_D} strokeWidth={0.7} />;
    }
    return <ellipse key={i} cx={x} cy={y} rx={r * 1.2} ry={r} transform={`rotate(${(h1(i + 5) * 360 + tt * 500 * (h1(i + 7) - 0.5)).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})`} fill={col} stroke={CRUST_D} strokeWidth={0.7} />;
  })}</g>;
};

/* ================================================================================================ linen, chain, sheets */
/** a clean white linen cloth folded over a piece of bread, about 14 cm (rig units about its middle). `open` 0 = folded shut, 1 = the two flaps laid back and the piece seen. */
export const LinenFold: React.FC<{open?: number; s?: number; /** the size of the piece of bread in it */ piece?: number}> = ({open = 0, s = 1, piece = 1.05}) => {
  const o = ease(open), W = '#F4F0E6', WS = '#D6D0C2', WL = '#FFFFFF';
  return (
    <g transform={`scale(${s})`}>
      {/* shut, the END OF THE BREAD shows past the cloth (four blind reviewers read the shut white bundle as a bandaged hand) */}
      {o < 0.3 && <g><path d="M -30 -10 Q -52 -12 -53 -1 Q -53 9 -30 10 Z" fill={CRUST} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -47 -4 Q -42 -8 -36 -7" fill="none" stroke={CRUST_L} strokeWidth={2} strokeLinecap="round" /><ellipse cx={-44} cy={2} rx={1.1} ry={0.8} fill={CRUST_D} /><ellipse cx={-39} cy={5} rx={1} ry={0.7} fill={CRUST_D} /></g>}
      {/* the cloth under everything, lying in the hands */}
      <path d="M -36 -6 Q -30 -15 0 -16 Q 30 -15 36 -6 Q 40 6 28 12 Q 0 17 -28 12 Q -40 6 -36 -6 Z" fill={W} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M -26 8 Q 0 12 26 8" fill="none" stroke={WS} strokeWidth={2.4} strokeLinecap="round" />
      {o > 0.3 && <g opacity={cl((o - 0.3) * 3)} transform="translate(0 -3)"><BreadPiece s={piece} /></g>}
      {/* the two flaps: shut they meet over the piece; open they lie back over the fingers on each side */}
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 22} 0) rotate(${k * 150 * o}) translate(${-k * 22} 0)`}>
          <path d={`M ${k * 22} -15 Q ${k * 8} -19 ${-k * 3} -15 L ${-k * 5} 11 Q ${k * 8} 15 ${k * 22} 12 Z`} fill={o > 0.5 ? WS : W} stroke={o < 0.3 ? '#B4AC9B' : INK} strokeWidth={o < 0.3 ? 2 : 3} strokeLinejoin="round" />
          <path d={`M ${k * 6} -12 L ${k * 4} 8`} fill="none" stroke={o > 0.5 ? W : WS} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      ))}
      {o < 0.2 && <path d="M -3 -15 L -1 11" fill="none" stroke={WL} strokeWidth={1.6} opacity={0.8} />}
    </g>
  );
};
/** an iron chain from a to b (px), hanging `sag` px, with a ring (a wrist iron) drawn by the caller. Links alternate flat and edge-on. */
export const Chain: React.FC<{a: Pt; b: Pt; sag: number; link?: number; t?: number; seed?: number}> = ({a, b, sag, link = 15, t = 0, seed = 0}) => {
  const sw = Math.sin(t * 1.9 + seed) * 2.2, n = Math.max(6, Math.round((Math.hypot(b[0] - a[0], b[1] - a[1]) + sag * 1.1) / (link * 0.78)));
  const at = (u: number): Pt => [a[0] + (b[0] - a[0]) * u + sw * Math.sin(Math.PI * u), a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u)];
  return <g>{Array.from({length: n}, (_, i) => {
    const p = at((i + 0.5) / n), q = at((i + 0.6) / n), ang = (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI;
    return <g key={i} transform={`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${ang.toFixed(1)})`}>
      {i % 2 ? <rect x={-link * 0.5} y={-link * 0.13} width={link} height={link * 0.26} rx={link * 0.13} fill="#3E4046" stroke={INK} strokeWidth={link * 0.1} />
        : <ellipse cx={0} cy={0} rx={link * 0.52} ry={link * 0.3} fill="none" stroke="#5A5D66" strokeWidth={link * 0.2} />}
    </g>;
  })}</g>;
};
/** a wrist iron: a dark band round a wrist at p (px), `w` wide, turned `ang` degrees (the forearm's direction) */
export const WristIron: React.FC<{p: Pt; w: number; ang: number}> = ({p, w, ang}) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`}>
    <rect x={-w * 0.2} y={-w * 0.56} width={w * 0.4} height={w * 1.12} rx={w * 0.12} fill="#4A4C54" stroke={INK} strokeWidth={Math.max(2, w * 0.07)} />
    <path d={`M ${-w * 0.07} ${-w * 0.44} L ${-w * 0.07} ${w * 0.44}`} stroke="#7A7E88" strokeWidth={Math.max(1.4, w * 0.05)} strokeLinecap="round" />
  </g>
);
/** a papyrus sheet lying flat, seen from above: its middle at 0,0, w by h px, turned `rot`. `lines` = written lines (0..1 = how much of each is written). */
export const Sheet: React.FC<{w: number; h: number; rot?: number; lines?: number[]; ink?: string; children?: React.ReactNode}> = ({w, h, rot = 0, lines = [], ink = '#3A2A1C', children}) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-w / 2 + 5} y={-h / 2 + 7} width={w} height={h} fill="#00000030" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#E9D9AE" stroke={INK} strokeWidth={Math.max(2.4, w * 0.008)} />
    {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-w / 2 + 4} ${-h / 2 + (h * (i + 0.5)) / 9} L ${w / 2 - 4} ${-h / 2 + (h * (i + 0.5)) / 9}`} stroke="#CDBB8A" strokeWidth={1.4} opacity={0.6} />)}
    {lines.map((k, i) => k > 0 && <path key={i} d={`M ${-w * 0.4} ${-h * 0.36 + i * h * 0.105} L ${-w * 0.4 + w * 0.8 * cl(k) * (0.86 + 0.14 * h1(i + 2))} ${-h * 0.36 + i * h * 0.105}`} stroke={ink} strokeWidth={Math.max(2, h * 0.016)} strokeLinecap="round" strokeDasharray={`${w * 0.05} ${w * 0.018} ${w * 0.09} ${w * 0.02} ${w * 0.03} ${w * 0.02}`} opacity={0.82} />)}
    {children}
  </g>
);

/* ================================================================================================ a close hand, drawn by the hand model
   A hand seen close from its owner's side (the pen hand on the sheet, the hand that lays a sheet down): the same hand model
   and flesh look as every rig hand, with a forearm and a sleeve joined to it. `wrist` px, `ang` = the way the fingers point
   (degrees: 0 right, -90 up), `side` 1 = a LEFT hand seen from its back (its thumb on the right when the fingers point up), -1 = a RIGHT hand. */
const downIn = (angDeg: number, side: number): Pt => { const a = (angDeg * Math.PI) / 180; return [0.6 * Math.cos(a) + 0.8 * Math.sin(a), (-0.6 * Math.sin(a) + 0.8 * Math.cos(a)) * side]; };
export const CloseHand: React.FC<{wrist: Pt; ang: number; side?: 1 | -1; kind: AnyHandKind; L: number; skin: string; shade: string; opts?: HandOpts; t?: number; seed?: number; uid: string;
  /** the sleeve: its colour, where it ends behind the wrist (in hand lengths) */ sleeve?: {color: string; shade: string; from?: number}; arm?: number; /** the shot draws the forearm itself, up to the wrist */ noArm?: boolean; iron?: boolean; /** where the wrist iron starts and how wide it is, in hand lengths (default: up the forearm) */ ironAt?: number; ironW?: number;
  /** opt-in: inner marks to leave out (the thumbnail picture; the video passes nothing) */ omit?: {nails?: boolean; palm?: boolean; joints?: boolean; dimples?: boolean; lights?: boolean};
  /** opt-in: a held hand's finger grows out of the hand, no outline round its root (the thumbnail picture) */ join?: boolean;
  /** a held thing, drawn at the grip, upright on the screen (not turned with the hand) */ held?: React.ReactNode; /** the held thing is drawn over the whole hand */ heldOver?: boolean; /** drawn last, in the hand's own space (the wrist at 0,0, the fingers along +x) */ over?: React.ReactNode}> =
({wrist, ang, side = 1, kind, L, skin, shade, opts = {}, t = 0, seed = 1, uid, sleeve, arm = 1.7, noArm, iron, ironAt = -0.3, ironW = 0.2, held, heldOver, over, omit, join}) => {
  const pose = poseAt(kind, t, seed, held !== undefined, false, opts, opts.gripD ? opts.gripD / L : undefined, 1.3);
  const w = L * 0.18, d = drawTrueHand(pose, {skin, shade, ink: INK, inkW: Math.max(3, L * 0.026), innerW: Math.max(1.4, L * 0.011), L, uid, omit, join, flesh: {down: downIn(ang, side), wrist: {back: 0, w, ink: Math.max(3, L * 0.026), at: [0, 0]}}}, held !== undefined, uid);
  const A = L * arm, sf = (sleeve?.from ?? 0.32) * L, iw = Math.max(3, L * 0.026);
  return (
    <g transform={`translate(${wrist[0]} ${wrist[1]}) rotate(${ang}) scale(1 ${side})`}>
      {/* the forearm runs back from the wrist along -x, a little wider toward the elbow */}
      {!noArm && <path d={`M 2 ${-w} L ${-A} ${-w * 1.5} L ${-A} ${w * 1.5} L 2 ${w} Z`} fill={skin} stroke={INK} strokeWidth={iw} strokeLinejoin="round" />}
      {!noArm && <path d={`M 0 ${w * 0.25} L ${-A} ${w * 0.5} L ${-A} ${w * 1.5} L 0 ${w} Z`} fill={shade} opacity={0.5} />}
      <rect x={-6} y={-w + iw * 0.6} width={12} height={w * 2 - iw * 1.2} fill={skin} />
      {d.back}
      {held !== undefined && !heldOver && <g transform={`translate(${d.anchor[0]} ${d.anchor[1]}) scale(1 ${side}) rotate(${-ang})`}>{held}</g>}
      {d.front}
      {held !== undefined && heldOver && <g transform={`translate(${d.anchor[0]} ${d.anchor[1]}) scale(1 ${side}) rotate(${-ang})`}>{held}</g>}
      {iron && <g><rect x={L * ironAt} y={-w * 1.16} width={L * ironW} height={w * 2.32} rx={L * 0.03} fill="#4A4C54" stroke={INK} strokeWidth={iw} /><path d={`M ${L * (ironAt + 0.06)} ${-w * 0.9} L ${L * (ironAt + 0.06)} ${w * 0.9}`} stroke="#7A7E88" strokeWidth={iw * 0.7} strokeLinecap="round" /></g>}
      {sleeve && <g>
        <path d={`M ${-sf} ${-w * 1.42} L ${-A - 20} ${-w * 2.1} L ${-A - 20} ${w * 2.1} L ${-sf} ${w * 1.42} Q ${-sf + w * 0.34} 0 ${-sf} ${-w * 1.42} Z`} fill={sleeve.color} stroke={INK} strokeWidth={iw} strokeLinejoin="round" />
        <path d={`M ${-sf - w * 0.2} ${w * 0.5} L ${-A - 20} ${w * 0.9} L ${-A - 20} ${w * 2.1} L ${-sf} ${w * 1.42} Z`} fill={sleeve.shade} opacity={0.75} />
        <path d={`M ${-sf - w * 0.9} ${-w * 1.2} Q ${-sf - w * 0.5} 0 ${-sf - w * 0.9} ${w * 1.3}`} fill="none" stroke={sleeve.shade} strokeWidth={iw * 0.9} strokeLinecap="round" />
      </g>}
      {over}
    </g>
  );
};

/* ================================================================================================ the harbour and the ship (flat art)
   Seen from just outside the ship's side, at eye level. Far to near: sky, the far shore and its town, the sea, two ships at
   anchor, then this ship: the far rail, the mast with its furled linen sail and ropes. The people and the near rail are
   drawn by the shot. `hz` = the horizon (the eye line), px. */
const SKY_T = '#9CC7EA', SKY_B = '#E4F1F8', SEA_F = '#7FB1CE', SEA_N = '#2F6E96';
export const HarbourBack: React.FC<{t: number; hz?: number}> = ({t, hz = 640}) => {
  const marks = Array.from({length: 46}, (_, i) => { const d = h1(i + 1), y = hz + 8 + d * d * 300, k = 0.25 + 0.75 * ((y - hz) / 300), x = ((h1(i + 60) * 1300 + t * (9 + 16 * k) + i * 31) % 1300) - 110, a = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1); return {x, y, w: 26 + 70 * k, a}; });
  return (
    <g>
      <defs>
        <linearGradient id="hbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SKY_T} /><stop offset="1" stopColor={SKY_B} /></linearGradient>
        <linearGradient id="hbSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SEA_F} /><stop offset="1" stopColor={SEA_N} /></linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={hz + 4} fill="url(#hbSky)" />
      {/* high thin clouds */}
      {[[180, 150, 250], [660, 96, 320], [930, 330, 220], [330, 420, 280]].map(([x, y, w], i) => <ellipse key={i} cx={x + Math.sin(t * 0.05 + i) * 8} cy={y} rx={w} ry={w * 0.085} fill="#FFFFFF" opacity={0.5} />)}
      {/* the far shore: hills in the haze, a town of pale flat-roofed houses, the harbour mole */}
      <path d={`M 0 ${hz - 58} Q 140 ${hz - 112} 300 ${hz - 78} Q 430 ${hz - 128} 590 ${hz - 84} Q 760 ${hz - 132} 900 ${hz - 70} Q 1010 ${hz - 96} 1080 ${hz - 60} L 1080 ${hz} L 0 ${hz} Z`} fill="#A9C2CE" />
      <path d={`M 0 ${hz - 26} Q 200 ${hz - 52} 420 ${hz - 30} Q 700 ${hz - 58} 1080 ${hz - 24} L 1080 ${hz} L 0 ${hz} Z`} fill="#B9BFA6" />
      {Array.from({length: 26}, (_, i) => { const x = 20 + i * 41 + h1(i + 5) * 16, w = 22 + h1(i + 9) * 22, hh = 12 + h1(i + 13) * 20; return <g key={i}><rect x={x} y={hz - 14 - hh} width={w} height={hh + 6} fill={i % 3 ? '#E9E0CC' : '#DCCFB2'} /><rect x={x + w * 0.62} y={hz - 14 - hh} width={w * 0.38} height={hh + 6} fill="#00000018" /></g>; })}
      <rect x={0} y={hz - 9} width={1080} height={12} fill="#C9BEA4" />
      <rect x={0} y={hz - 1} width={1080} height={5} fill="#8FA9B4" />
      {/* the sea */}
      <rect x={0} y={hz + 2} width={1080} height={420} fill="url(#hbSea)" />
      {marks.map((m, i) => <path key={i} d={`M ${m.x.toFixed(1)} ${m.y.toFixed(1)} q ${(m.w / 2).toFixed(1)} ${-3 - m.w * 0.03} ${m.w.toFixed(1)} 0`} fill="none" stroke="#EAF6FB" strokeWidth={1.6 + m.w * 0.02} strokeLinecap="round" opacity={0.22 + 0.4 * m.a} />)}
      {/* two ships at anchor far off: a round hull, a mast, a furled sail on its yard */}
      {[[150, hz + 26, 0.8], [905, hz + 40, 1.1]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y + Math.sin(t * 0.9 + i * 2) * 1.6}) scale(${s})`}>
          <path d="M -62 -12 Q -70 -34 -52 -40 L -44 -14 L 52 -14 Q 70 -22 74 -40 Q 80 -16 60 4 L -46 6 Q -60 2 -62 -12 Z" fill="#6A4A30" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
          <rect x={-3} y={-126} width={6} height={114} fill="#5A3E28" stroke={INK} strokeWidth={2} />
          <path d="M -58 -112 L 58 -118" stroke="#5A3E28" strokeWidth={5} strokeLinecap="round" />
          <path d="M -54 -110 Q -30 -96 -8 -108 Q 14 -96 34 -110 Q 46 -104 56 -115" fill="none" stroke="#EDE6D2" strokeWidth={9} strokeLinecap="round" />
          <path d="M -3 -122 L -52 -14 M 3 -122 L 56 -16" stroke={INK} strokeWidth={1.2} opacity={0.7} />
        </g>
      ))}
    </g>
  );
};
/** this ship, behind the people: the far rail, the deck, the mast, the furled sail on its yard, the ropes */
export const ShipBehind: React.FC<{t: number; hz?: number}> = ({t, hz = 640}) => {
  const sway = Math.sin(t * 0.8) * 3;
  return (
    <g>
      {/* the far rail and the strip of deck this side of it */}
      <rect x={-10} y={hz + 122} width={1100} height={330} fill="#9A7A52" />
      {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-200 + i * 185} ${hz + 460} L ${240 + i * 75} ${hz + 150}`} stroke="#7C5E3C" strokeWidth={3} opacity={0.6} />)}
      <rect x={-10} y={hz + 120} width={1100} height={56} fill="#6E4E32" stroke={INK} strokeWidth={3.4} />
      <rect x={-10} y={hz + 104} width={1100} height={24} rx={6} fill="#8A6440" stroke={INK} strokeWidth={3.4} />
      {[70, 300, 560, 800, 1010].map((x, i) => <rect key={i} x={x} y={hz + 126} width={16} height={50} fill="#5A3E28" stroke={INK} strokeWidth={2.4} />)}
      {/* the mast, and the ropes that hold it */}
      <path d={`M 714 ${hz + 470} L 724 -40 L 768 -40 L 778 ${hz + 470} Z`} fill="#7A5636" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M 762 -40 L 769 ${hz + 470}`} stroke="#00000030" strokeWidth={12} />
      {[[742, 120, 96, hz + 110], [742, 120, 1010, hz + 110], [742, 60, 430, hz + 110]].map(([x0, y0, x1, y1], i) => <path key={i} d={`M ${x0} ${y0} Q ${(x0 + x1) / 2 + sway * (i ? 1 : -1)} ${(y0 + y1) / 2 + 18} ${x1} ${y1}`} fill="none" stroke="#6E5A3C" strokeWidth={5} strokeLinecap="round" />)}
      {/* the yard and the furled linen sail, tied up in bunches */}
      <path d="M -30 214 L 1110 150" stroke="#6A4A2E" strokeWidth={22} strokeLinecap="round" />
      {Array.from({length: 9}, (_, i) => { const x = 20 + i * 128, y = 216 - i * 7.2; return <g key={i}><path d={`M ${x - 62} ${y + 4} Q ${x} ${y + 62 + (i % 2) * 10 + sway * 0.4} ${x + 66} ${y - 4} Q ${x} ${y + 16} ${x - 62} ${y + 4} Z`} fill="#EFE8D6" stroke={INK} strokeWidth={3} strokeLinejoin="round" /><path d={`M ${x - 30} ${y + 20} Q ${x} ${y + 40} ${x + 34} ${y + 14}`} fill="none" stroke="#CFC6AE" strokeWidth={3} strokeLinecap="round" /><path d={`M ${x + 64} ${y - 14} L ${x + 66} ${y + 12}`} stroke="#6E5A3C" strokeWidth={5} strokeLinecap="round" /></g>; })}
    </g>
  );
};
/** the near rail of the ship, a thick wooden rail seen a little from above: its top face from y to y + d, its front face below. A coil of rope lies on it. */
export const ShipRail: React.FC<{y: number; d?: number; rope?: boolean; /** the waterline, px (the sea laps the hull below it) */ water?: number; t?: number}> = ({y, d = 64, rope = true, water, t = 0}) => (
  <g>
    <rect x={-10} y={y + d} width={1100} height={1920 - y - d + 10} fill="#5E4129" />
    {Array.from({length: 5}, (_, i) => <path key={i} d={`M -10 ${y + d + 90 + i * 150} L 1090 ${y + d + 84 + i * 150}`} stroke="#3E2A1A" strokeWidth={5} opacity={0.75} />)}
    {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${40 + i * 80 + h1(i) * 30} ${y + d + 20 + h1(i + 3) * 500} l ${60 + h1(i + 7) * 80} ${-2 + h1(i + 9) * 4}`} stroke="#4C3422" strokeWidth={2.4} opacity={0.5} />)}
    <rect x={-10} y={y + d - 4} width={1100} height={34} fill="#70502F" stroke={INK} strokeWidth={4} />
    <rect x={-10} y={y} width={1100} height={d} fill="#A47C4E" stroke={INK} strokeWidth={4} />
    {Array.from({length: 7}, (_, i) => <path key={i} d={`M ${-10 + i * 170 + h1(i + 20) * 60} ${y + 12 + h1(i + 23) * (d - 24)} l ${120 + h1(i + 27) * 120} ${-1 + h1(i + 29) * 2}`} stroke="#86633C" strokeWidth={2.6} strokeLinecap="round" opacity={0.8} />)}
    <path d={`M -10 ${y + 5} L 1090 ${y + 5}`} stroke="#C9A06A" strokeWidth={3} opacity={0.8} />
    {water !== undefined && <g>
      <rect x={-10} y={y + d + 150} width={1100} height={30} fill="#4C3422" stroke={INK} strokeWidth={4} />
      {Array.from({length: 9}, (_, i) => <circle key={i} cx={60 + i * 125} cy={y + d + 165} r={5} fill="#2E2016" />)}
      <rect x={-10} y={water} width={1100} height={1930 - water} fill="#2F6E96" />
      <path d={`M -10 ${water} ${Array.from({length: 12}, (_, i) => `q 25 ${-10 - 4 * Math.sin(t * 2.1 + i)} 50 0 q 25 ${9 + 4 * Math.sin(t * 1.7 + i * 2)} 50 0`).join(' ')} L 1090 ${water + 40} L -10 ${water + 40} Z`} fill="#3F7FA6" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <rect x={-10} y={water + 30} width={1100} height={1930 - water} fill="#2F6E96" />
      {Array.from({length: 14}, (_, i) => <path key={i} d={`M ${((h1(i + 80) * 1300 + t * 30) % 1300) - 110} ${water + 50 + h1(i + 84) * (1880 - water)} q 36 -7 72 0`} fill="none" stroke="#DDF0F8" strokeWidth={3} strokeLinecap="round" opacity={0.4} />)}
      <rect x={-10} y={water + 30} width={1100} height={70} fill="#1E1611" opacity={0.18} />
    </g>}
    {water !== undefined && (() => { const g = water + 70 + 5 * Math.sin(t * 1.3);
      return <g>
        {/* the ship's boat alongside (Acts 27:16 names such a boat): oars, a coil of rope and a water jar in it, a line up to the rail */}
        <path d={`M 1010 ${y + d + 34} Q 1000 ${g - 160} 962 ${g - 6}`} fill="none" stroke="#B49A66" strokeWidth={8} strokeLinecap="round" />
        <path d={`M 1010 ${y + d + 34} Q 1000 ${g - 160} 962 ${g - 6}`} fill="none" stroke={INK} strokeWidth={1.6} opacity={0.5} />
        <path d={`M 250 ${g - 22} L 990 ${g - 34} Q 968 ${g + 60} 880 ${g + 96} L 360 ${g + 100} Q 268 ${g + 70} 250 ${g - 22} Z`} fill="#7A5636" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={`M 262 ${g + 22} Q 620 ${g + 40} 978 ${g + 6}`} fill="none" stroke="#5A3E26" strokeWidth={5} opacity={0.8} />
        <path d={`M 250 ${g - 22} L 990 ${g - 34} L 968 ${g - 62} L 286 ${g - 52} Z`} fill="#4E3622" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        {/* two oars laid along, a thwart */}
        <path d={`M 200 ${g - 74} L 830 ${g - 46}`} stroke="#C9A06A" strokeWidth={11} strokeLinecap="round" /><path d={`M 200 ${g - 74} L 830 ${g - 46}`} stroke={INK} strokeWidth={1.6} opacity={0.5} />
        <path d={`M 150 ${g - 82} Q 178 ${g - 96} 214 ${g - 80} Q 186 ${g - 62} 150 ${g - 82} Z`} fill="#C9A06A" stroke={INK} strokeWidth={3.4} />
        <rect x={560} y={g - 60} width={34} height={30} fill="#8A6642" stroke={INK} strokeWidth={3.4} />
        {/* the water jar and the coil of rope */}
        <g transform={`translate(432 ${g - 38})`}><path d="M -26 0 Q -44 -50 -22 -86 L -14 -112 L 14 -112 L 22 -86 Q 44 -50 26 0 Z" fill="#B5703F" stroke={INK} strokeWidth={4.4} strokeLinejoin="round" /><ellipse cx={0} cy={-112} rx={17} ry={6} fill="#6E3E22" stroke={INK} strokeWidth={3.4} /><path d="M -15 -100 Q -40 -92 -30 -66 M 15 -100 Q 40 -92 30 -66" fill="none" stroke={INK} strokeWidth={4} /><path d="M 8 -80 Q 24 -50 12 -8" fill="none" stroke="#8E5028" strokeWidth={7} opacity={0.6} /></g>
        <g transform={`translate(740 ${g - 52})`}>{[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={-i * 7} rx={56 - i * 8} ry={17 - i * 2} fill="none" stroke="#B49A66" strokeWidth={11} />)}{[0, 1, 2].map((i) => <ellipse key={`o${i}`} cx={0} cy={-i * 7} rx={56 - i * 8} ry={17 - i * 2} fill="none" stroke={INK} strokeWidth={1.6} opacity={0.55} />)}</g>
        {/* the water at the boat's side */}
        <path d={`M 230 ${g + 92} ${Array.from({length: 8}, (_, i) => `q 26 ${-9 - 3 * Math.sin(t * 2 + i)} 52 0 q 26 ${8 + 3 * Math.sin(t * 1.6 + i * 2)} 52 0`).join(' ')} L 1062 ${g + 150} L 230 ${g + 150} Z`} fill="#2F6E96" />
        <path d={`M 230 ${g + 92} ${Array.from({length: 8}, (_, i) => `q 26 ${-9 - 3 * Math.sin(t * 2 + i)} 52 0 q 26 ${8 + 3 * Math.sin(t * 1.6 + i * 2)} 52 0`).join(' ')}`} fill="none" stroke="#DDF0F8" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      </g>; })()}
    {rope && <g transform={`translate(900 ${y + d * 0.46})`}>
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={0} cy={-i * 5} rx={74 - i * 9} ry={22 - i * 2.4} fill="none" stroke="#B49A66" strokeWidth={12} />)}
      {[0, 1, 2, 3].map((i) => <ellipse key={`o${i}`} cx={0} cy={-i * 5} rx={74 - i * 9} ry={22 - i * 2.4} fill="none" stroke={INK} strokeWidth={1.6} opacity={0.55} />)}
    </g>}
  </g>
);

/* ================================================================================================ the outside stair (flat art)
   A house wall in Rome in the early sun: plaster with a red band at the foot, a door at the head of an outside stair. The
   stair's own wall hides the legs of whoever climbs. `top` = the height of the landing wall's top, px. */
export const StairWallBack: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs><linearGradient id="swWall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F3E6C8" /><stop offset="1" stopColor="#E2CFA8" /></linearGradient></defs>
    <rect x={0} y={0} width={1080} height={1920} fill="url(#swWall)" />
    {/* worn plaster, a crack, the shadow of the eaves */}
    <rect x={0} y={0} width={1080} height={150} fill="#B99F78" opacity={0.55} />
    <path d="M 0 150 L 1080 118" stroke="#8E7654" strokeWidth={5} opacity={0.7} />
    {Array.from({length: 16}, (_, i) => <ellipse key={i} cx={h1(i + 2) * 1080} cy={200 + h1(i + 8) * 900} rx={50 + h1(i + 4) * 110} ry={16 + h1(i + 6) * 30} fill={i % 2 ? '#FFF5DC' : '#D8C6A0'} opacity={0.3} />)}
    <path d="M 210 330 l 18 60 l -10 44 l 16 52" fill="none" stroke="#B29A74" strokeWidth={3} strokeLinecap="round" />
    {/* a small shuttered window */}
    <rect x={150} y={520} width={150} height={170} fill="#5E4630" stroke={INK} strokeWidth={4} />
    <path d="M 225 520 L 225 690 M 150 560 L 300 560 M 150 605 L 300 605 M 150 650 L 300 650" stroke="#3E2C1C" strokeWidth={3} />
    <rect x={136} y={690} width={178} height={18} fill="#CDB88E" stroke={INK} strokeWidth={3.4} />
    {/* the door at the head of the stair: open, dark inside */}
    <rect x={640} y={300} width={330} height={760} fill="#D9C29A" stroke={INK} strokeWidth={5} />
    <rect x={664} y={324} width={282} height={740} fill="#3A2C22" />
    <path d={`M 946 324 L 992 350 L 992 1064 L 946 1064 Z`} fill="#7A5636" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 958 420 L 982 432 M 958 620 L 982 632 M 958 820 L 982 832" stroke="#4C3422" strokeWidth={3} />
    <rect x={664} y={324} width={282} height={150} fill="#000000" opacity={0.25} />
    {/* the morning sun rakes across the wall from the left */}
    <path d={`M 0 ${170 + Math.sin(t * 0.3) * 2} L 640 250 L 640 1000 L 0 1250 Z`} fill="#FFF3D0" opacity={0.2} />
  </g>
);
/** the stair's own wall, in front of the climber: it rises from the lower left to the landing, then runs level under the door */
export const StairWallFront: React.FC<{top: number}> = ({top}) => {
  const x0 = -20, y0 = top + 470, xk = 600;
  return (
    <g>
      <path d={`M ${x0} ${y0} L ${xk} ${top} L 1100 ${top} L 1100 1930 L ${x0} 1930 Z`} fill="#E6D3AC" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${x0} ${y0 + 34} L ${xk - 6} ${top + 34} L 1100 ${top + 34}`} fill="none" stroke="#C9B48A" strokeWidth={5} />
      <path d={`M ${x0} ${y0 - 22} L ${xk + 4} ${top - 22} L 1100 ${top - 22} L 1100 ${top + 4} L ${xk} ${top + 4} L ${x0} ${y0 + 4} Z`} fill="#F2E4C2" stroke={INK} strokeWidth={4.4} strokeLinejoin="round" />
      {/* the red band at the foot of the wall, a jar, weeds */}
      {/* the street at the foot of the wall: paving, a big water jar, a pot of herbs */}
      <rect x={-200} y={1500} width={1500} height={500} fill="#A8987A" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((r) => <path key={r} d={`M -200 ${1552 + r * 62} L 1300 ${1552 + r * 62}`} stroke="#857659" strokeWidth={3.4} opacity={0.8} />)}
      {Array.from({length: 22}, (_, i) => <path key={i} d={`M ${-180 + i * 70 + (Math.floor(i / 6) % 2) * 34} ${i % 4 === 0 ? 1500 : 1552 + (i % 4 - 1) * 62} l 0 ${i % 4 === 0 ? 52 : 62}`} stroke="#857659" strokeWidth={3.4} opacity={0.8} />)}
      <rect x={-200} y={1500} width={1500} height={26} fill="#1E1611" opacity={0.2} />
      <g transform="translate(860 1530)"><ellipse cx={10} cy={2} rx={120} ry={22} fill="#1E1611" opacity={0.25} /><path d="M -62 0 Q -124 -120 -70 -226 L -52 -262 L 52 -262 L 70 -226 Q 124 -120 62 0 Z" fill="#B5703F" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={0} cy={-262} rx={58} ry={16} fill="#6E3E22" stroke={INK} strokeWidth={4.4} /><path d="M 30 -220 Q 84 -130 40 -20" fill="none" stroke="#8E5028" strokeWidth={14} opacity={0.55} strokeLinecap="round" /><path d="M -70 -180 Q 0 -160 70 -180" fill="none" stroke="#8E5028" strokeWidth={5} opacity={0.7} /></g>
      <g transform="translate(662 1534)"><ellipse cx={6} cy={2} rx={62} ry={13} fill="#1E1611" opacity={0.25} /><path d="M -40 0 L -50 -66 L 50 -66 L 40 0 Z" fill="#A86A40" stroke={INK} strokeWidth={4.4} strokeLinejoin="round" /><rect x={-56} y={-80} width={112} height={18} rx={5} fill="#B97B4E" stroke={INK} strokeWidth={4} />
        {[-34, -14, 8, 30].map((px, i) => <path key={i} d={`M ${px} -80 Q ${px - 14 + i * 7} ${-128 - i * 6} ${px - 6 + i * 5} ${-158 - (i % 2) * 18}`} fill="none" stroke="#5E7A3A" strokeWidth={7} strokeLinecap="round" />)}
        {[[-44, -150], [-20, -178], [12, -160], [38, -182], [-6, -130], [26, -128]].map(([lx, ly], i) => <ellipse key={i} cx={lx} cy={ly} rx={13} ry={7} transform={`rotate(${-30 + i * 24} ${lx} ${ly})`} fill="#6E8C44" stroke={INK} strokeWidth={2.4} />)}</g>
      {Array.from({length: 12}, (_, i) => <ellipse key={i} cx={h1(i + 30) * 1080} cy={top + 200 + h1(i + 34) * 600} rx={40 + h1(i + 36) * 90} ry={14 + h1(i + 38) * 26} fill={i % 2 ? '#F6EACB' : '#D6C298'} opacity={0.32} />)}
      <path d={`M ${x0} ${y0 + 4} L ${xk} ${top + 4} L 1100 ${top + 4} L 1100 ${top + 60} L ${xk + 20} ${top + 60} L ${x0} ${y0 + 80} Z`} fill="#000000" opacity={0.08} />
    </g>
  );
};

/* ================================================================================================ the writing table of S21b (flat art) */
/** a Roman scroll case (capsa): a round leather box with its lid off, rolls standing in it. Its base middle at 0,0; `s` px per cm. */
export const ScrollCase: React.FC<{s: number}> = ({s}) => {
  /* a leather book-box (capsa): a round box with two bands and a sewn seam, its carrying strap fallen to the table, and five
     rolls standing INSIDE it (the front wall is drawn over their lower ends). Each roll shows its wound end and its rod;
     two carry a title tag. (The owner, 2026-12-31: the first one looked unfinished: flat tubes drawn in front of the rim.) */
  const LE = '#8C5833', LD = '#5E3820', LL = '#AD7645', PA = '#EADBB2', PS = '#CBB684', W = 0.6;
  const roll = (x: number, top: number, r: number, lean: number, tag: boolean, k: number) => (
    <g key={k} transform={`rotate(${lean} ${x} -26)`}>
      <path d={`M ${x - r} ${top} L ${x - r} -19 L ${x + r} -19 L ${x + r} ${top} Z`} fill={PA} stroke={INK} strokeWidth={W} strokeLinejoin="round" />
      <path d={`M ${x + r * 0.3} ${top + r * 0.4} L ${x + r * 0.3} -19 L ${x + r - W / 2} -19 L ${x + r - W / 2} ${top + r * 0.2} Z`} fill={PS} opacity={0.75} />
      <path d={`M ${x - r * 0.5} ${top + r * 0.5} L ${x - r * 0.5} -19`} stroke="#B49E6C" strokeWidth={0.34} />
      {tag && <g><path d={`M ${x - r + 0.2} ${top + 2.6} l -2.9 0.9 l 0.2 4.4 l 2.7 -0.5 Z`} fill="#F1E6C6" stroke={INK} strokeWidth={0.42} strokeLinejoin="round" /><path d={`M ${x - r - 1.9} ${top + 4.6} l 1.3 -0.3 M ${x - r - 1.8} ${top + 5.9} l 1.2 -0.3`} stroke="#6A5236" strokeWidth={0.3} strokeLinecap="round" /></g>}
      <ellipse cx={x} cy={top} rx={r} ry={r * 0.42} fill="#F4E9C8" stroke={INK} strokeWidth={W} />
      <ellipse cx={x} cy={top} rx={r * 0.66} ry={r * 0.27} fill="none" stroke="#A58E5A" strokeWidth={0.32} />
      <ellipse cx={x} cy={top} rx={r * 0.32} ry={r * 0.14} fill="#7A5A36" stroke="#4A321E" strokeWidth={0.3} />
    </g>);
  return (
    <g transform={`scale(${s})`}>
      <ellipse cx={1} cy={0.4} rx={18} ry={4.6} fill="#00000030" />
      {/* the strap: from its ring it hangs straight down the box's side and trails on the table (a loop out to the side read as a mug's handle) */}
      {([['#1C140E', 3, undefined], [LD, 1.9, undefined], [LL, 0.4, '1 1']] as [string, number, string | undefined][]).map(([c, w, dash], k) => <path key={k} d="M -14.5 -20.6 L -15 -3.4 Q -15.2 1 -19.4 1.4 L -29 2.2" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={k === 2 ? 0.8 : 1} />)}
      {/* the dark inside, seen over the rim */}
      <ellipse cx={0} cy={-30} rx={14} ry={4.6} fill="#35200F" stroke={INK} strokeWidth={W} />
      {roll(-6.6, -41, 3.4, -3, true, 0)}{roll(1.2, -46.5, 3.6, 1, false, 1)}{roll(8.2, -42.5, 3.3, 4, false, 2)}
      {roll(-2.4, -38.5, 3.5, -1.5, false, 3)}{roll(5.2, -37, 3.2, 2.5, true, 4)}
      {/* the box's front wall, over the rolls' lower ends */}
      <path d="M -14 -30 Q 0 -20.8 14 -30 L 13 -3 Q 0 3.4 -13 -3 Z" fill={LE} stroke={INK} strokeWidth={W} strokeLinejoin="round" />
      <path d="M -14 -30 Q -11.4 -28.2 -9.6 -27.2 L -9 -0.7 Q -11.6 -1.7 -13 -3 Z" fill={LD} opacity={0.5} />
      <path d="M 6.2 -25.7 L 6.6 0.9 L 9 0.1 L 8.7 -26.9 Z" fill={LL} opacity={0.55} />
      <path d="M 13.2 -29.4 L 12.4 -3.4 Q 11.6 -2.6 10.8 -2.2 L 11.4 -28.2 Z" fill={LD} opacity={0.3} />
      {/* two bands and the foot */}
      <path d="M -13.75 -22.8 Q 0 -13.6 13.75 -22.8 L 13.65 -19.8 Q 0 -10.6 -13.65 -19.8 Z" fill={LD} stroke={INK} strokeWidth={0.42} strokeLinejoin="round" />
      <path d="M -13.3 -8.4 Q 0 0.8 13.3 -8.4 L 13.2 -5.6 Q 0 3.6 -13.2 -5.6 Z" fill={LD} stroke={INK} strokeWidth={0.42} strokeLinejoin="round" />
      {/* the sewn seam down the front, and the lip of the rim */}
      <path d="M -2.2 -24.3 L -2 1.4" stroke="#D8B988" strokeWidth={0.46} strokeDasharray="1.1 0.9" strokeLinecap="round" />
      <path d="M -13.5 -28.5 Q 0 -19.4 13.5 -28.5" fill="none" stroke={LL} strokeWidth={0.55} opacity={0.9} />
      {/* the strap's ring */}
      <circle cx={-14.3} cy={-21.3} r={1.5} fill="#B5935B" stroke={INK} strokeWidth={0.42} /><circle cx={-14.3} cy={-21.3} r={0.55} fill="#5E3820" />
    </g>
  );
};
/** a round seal of red wax with a plain stamped ring, `r` px */
export const WaxSeal: React.FC<{r: number}> = ({r}) => (
  <g><path d={`M ${-r} 0 Q ${-r * 1.1} ${-r * 0.8} ${-r * 0.3} ${-r} Q ${r * 0.7} ${-r * 1.15} ${r} ${-r * 0.2} Q ${r * 1.12} ${r * 0.8} ${r * 0.2} ${r} Q ${-r * 0.8} ${r * 1.1} ${-r} 0 Z`} fill="#9E2A22" stroke={INK} strokeWidth={Math.max(2, r * 0.09)} />
    <circle cx={0} cy={0} r={r * 0.56} fill="#B4382C" stroke="#6E1A14" strokeWidth={Math.max(1.6, r * 0.07)} /><path d={`M ${-r * 0.3} ${r * 0.1} L 0 ${-r * 0.3} L ${r * 0.3} ${r * 0.1}`} fill="none" stroke="#6E1A14" strokeWidth={Math.max(1.6, r * 0.07)} strokeLinecap="round" /></g>
);
