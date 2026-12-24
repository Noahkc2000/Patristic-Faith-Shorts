/* HERO SETS: the format (Ultra T18, 2026-12-19; opt-in). A hero set is a place that comes back in many stories, built ONCE
   to a high standard: the 3D place itself, the hours of day it may be filmed at, FIVE saved camera angles (each with a
   reason, a place for the people to stand and a gentle move), named floor spots, and an ACCURACY CARD (every important
   claim with its confidence: A = excavated or directly attested, B = well-supported reconstruction, C = debated or our
   own estimate) with the period traps for that place.

   Use in a video:
     <HeroSetShot def={HERO_SETS.nazarethHouse} angle="doorway" hour="golden" t={t} characters={[...]} />
   The people are ordinary Char3 entries; `def.spots` and `angle.subject` say where the floor is free.
   Units: metres, y up, floor y = 0, deeper = more negative z (the 3D engine's own convention). */
import React from 'react';
import {Cam3, Char3, Stylized3DEnvironment, V3, camPath, makeCamera, project as project3} from '../Stylized3DEnvironment';

const project = (cam: Cam3, p: V3) => project3(makeCamera(cam), p);
import {PaintedPreset, PaintedPresetName, PaintedSky, PaintedWorld, PAINTED_PRESETS, paintedRig} from '../PaintedLight';
import type {PlaceKind} from '../world/Density';
import {depthAir, type DepthAirSpec} from '../light/DepthAir';
import {WorldSwitchContext} from '../light/WorldSwitches';
import {RoomShade, checkRoomShade, type RoomBox, type RoomFlame, type RoomOpening} from '../light/RoomShade';
import {RoomDimContext} from '../light/LitContext';
import {lampPlans3} from '../light/LightPlan3';
import type {LightPlan} from '../light/LightPlan';

export type Conf = 'A' | 'B' | 'C';
export type SetFact = {what: string; conf: Conf; src?: string};
export type ShotSize = 'EWS' | 'WS' | 'MWS' | 'MS' | 'MCU' | 'CU' | 'INSERT';
export type ShotAngle = 'eye' | 'low' | 'high' | 'overhead' | 'ots' | 'pov';
export type SetAngle = {
  id: string; name: string; size: ShotSize; angle: ShotAngle;
  /** what this angle is FOR, tied to something real in the place */
  why: string;
  cam: Cam3;
  /** the gentle move this angle makes: it ends here after `moveSec` seconds (default: a 3 % push toward the target) */
  to?: Cam3; moveSec?: number;
  /** where the main person stands for this angle (feet, on the floor) and, if there is one, a second person */
  subject: V3; second?: V3;
  /** true when the set's Front piece (something near the lens, or something a person stands BEHIND) is in this angle */
  fg?: boolean;
  /** this angle's own hours, when they differ from the set's (an inside view of an outdoor place); the first is its default */
  hours?: PaintedPresetName[];
  /** true when this angle is filmed in a separately built part of the place (the inside of the tomb): the set's floor limits do not apply */
  elsewhere?: boolean;
  /** light changes for this angle only (an inside view lit through a door) */
  over?: Partial<PaintedPreset>;
  /** VERY LARGE SETS ONLY. Shadows reach only about 14 m round the world's origin and a camera sees 200 m. For an angle far
      from the middle of the plan, give the point [x, 0, z] of the plan that should become the origin: the shot draws the set,
      the camera and the people shifted by it (you still write everything in plan coordinates). */
  origin?: V3;
  /** how far this angle's camera sees, metres (default 200) and how far round the origin shadows are cast (default 14) */
  far?: number; extent?: number;
};
export type SetProps = {t: number; hour: PaintedPresetName; /** which saved angle is being filmed (a set may hide a wall for it) */ angle?: string; /** Ultra T26 (opt-in): a per-shot setting a set may read (the tomb: stone 'open' | 'shut', glow 0..1) */ opts?: Record<string, string | number>};
export type HeroSetDef = {
  id: string; name: string; /** Bible scenes that happen here */ scenes: string[];
  interior: boolean;
  /** hours of day this place may be filmed at (one hour per shot: every window and sky agrees) */
  hours: PaintedPresetName[]; hour: PaintedPresetName;
  /** per-hour changes to the light preset (a small room needs nearer fog; a cave needs a darker fill) */
  over?: Partial<Record<PaintedPresetName, Partial<PaintedPreset>>>;
  Set: React.FC<SetProps>;
  /** pieces drawn IN FRONT of the people (a jamb, a column, a branch passing the lens) */
  Front?: React.FC<SetProps>;
  angles: SetAngle[];
  /** named places on the floor where a person can stand or sit (feet) */
  spots: Record<string, V3>;
  /** the walkable floor, for checks */
  bounds: {x: [number, number]; z: [number, number]};
  /** for the living-world density planner and the sound planner */
  place: PlaceKind;
  /** the matching palette in src/lore/historicalPalettes.ts */
  palette: string;
  /** switches a video may set on this place (for example which closing stone a tomb has) */
  options?: Record<string, string>;
  /** Top-tier worlds: the flames that BURN in this place at an hour, for an angle (metres, the flame itself). The people's light
      plans (`setLampPlans`) and the room shade read this one list, so walls and people answer to the same lamps. */
  lamps?: (hour: PaintedPresetName, angle: string) => RoomFlame[];
  /** Top-tier worlds: the inside of the room for the room shade (light/RoomShade.tsx): floor, walls and ceiling as a box, its
      openings on the night (a door, a cave mouth), and the angles the shade does not fit (a camera that stands OUTSIDE the room). */
  room?: {box: RoomBox; open?: RoomOpening[]; skip?: string[];
    /** this place's own softness, chosen by eye on a still: how much of the fall is used (default 1; a place with ONE lamp is too dark at 1), the darkest it gets, the colour of the dark */
    amount?: number; floor?: number; warmth?: number};
  facts: SetFact[]; traps: string[];
  /** where scholars disagree and which choice this set draws */
  choices: string[];
};

/** the screen height of the horizon for a camera (so the painted sky sits where the 3D ground ends) */
export function horizonY(cam: Cam3): number {
  const dx = cam.target[0] - cam.pos[0], dz = cam.target[2] - cam.pos[2], l = Math.hypot(dx, dz) || 1;
  return project(cam, [cam.pos[0] + (dx / l) * 4000, cam.pos[1], cam.pos[2] + (dz / l) * 4000]).y;
}
export const angleOf = (def: HeroSetDef, angle: string | number): SetAngle => {
  const a = typeof angle === 'number' ? def.angles[angle] : def.angles.find((q) => q.id === angle);
  if (!a) throw new Error(`hero set ${def.id}: no angle "${angle}" (it has: ${def.angles.map((q) => q.id).join(', ')})`);
  return a;
};
/** the camera of a saved angle at `s` seconds into the shot: never fully still (a 3 % push when no move is given) */
export function angleCam(a: SetAngle, s: number): Cam3 {
  const sec = a.moveSec ?? 6;
  const to: Cam3 = a.to ?? {pos: [0, 1, 2].map((i) => a.cam.pos[i] + (a.cam.target[i] - a.cam.pos[i]) * 0.03) as V3, target: a.cam.target, fov: a.cam.fov};
  return camPath(Math.max(0, Math.min(sec, s)), [{t: 0, ...a.cam}, {t: sec, ...to}], 'inOut');
}
/** the hour a shot is filmed at: the one asked for if this angle allows it, otherwise an error that lists the ones it allows */
export function hourFor(def: HeroSetDef, a: SetAngle, hour?: PaintedPresetName): PaintedPresetName {
  const ok = a.hours ?? def.hours;
  if (!hour) return a.hours ? a.hours[0] : def.hour;
  if (!ok.includes(hour)) throw new Error(`hero set ${def.id}, angle "${a.id}": not built for the hour "${hour}" (use one of: ${ok.join(', ')})`);
  return hour;
}
export const presetFor = (def: HeroSetDef, hour: PaintedPresetName, a?: SetAngle): PaintedPreset => ({...PAINTED_PRESETS[hour], ...(def.over?.[hour] ?? {}), ...(a?.over ?? {})});
/** The set's own lit lamps as light plans for its people (give the list to `pickPlan(plans, at3(cam, pos))`): the same flames
    the room shade uses. Empty when no lamp burns at that hour (then light the people with `lightPlan3({cam, key: preset.keyDir})`). */
export type RoomShadeProp = boolean | {amount?: number; floor?: number; warmth?: number};
/** How much of the lamps' fall a shot uses (the place's own number unless the shot says another). Give the people's <Lit dim>
    this same number, so that a wall and the person in front of it are dimmed alike. 0 when the shade is off. */
export const roomShadeAmount = (def: HeroSetDef, rs?: RoomShadeProp): number => (!rs || !def.room ? 0 : typeof rs === 'object' && rs.amount != null ? rs.amount : def.room.amount ?? 1);
export const setLampPlans = (def: HeroSetDef, angle: string | number, hour: PaintedPresetName | undefined, cam: Cam3, t = 0): LightPlan[] => {
  const a = angleOf(def, angle), fl = def.lamps?.(hourFor(def, a, hour), a.id) ?? [];
  return fl.length ? lampPlans3({cam, t, lamps: fl.map((f) => ({kind: f.kind ?? ('lamp' as const), at: f.at, n: f.n}))}) : [];
};

/** One shot in a hero set. `characters` get the set's own light through `light` in their render (see paintedCharLight). */
export const HeroSetShot: React.FC<{def: HeroSetDef; angle: string | number; hour?: PaintedPresetName; t: number; /** when this shot began, seconds */ t0?: number;
  characters?: Char3[] | ((cam: Cam3, a: SetAngle) => Char3[]); /** use your own camera instead of the saved one (still inside this set) */ camera?: Cam3; /** Ultra T23 (opt-in): blur the set by this many px (lens focus on a near person) */ setBlur?: number; /** Ultra T26 (opt-in): per-shot settings handed to the set (see SetProps.opts) */ opts?: Record<string, string | number>;
  /** Top-tier worlds (opt-in, default off): people lit by the key light throw a shadow in their own shape (light/ShapedShadow.ts) */ shapeShadows?: boolean;
  /** Top-tier worlds (opt-in, default off): deeper air for this shot (light/DepthAir.ts): the main person and the deepest wall, as floor spots of the plan or as metres from the camera. The haze is the hour's own unless given. */
  air?: Omit<DepthAirSpec, 'haze' | 'amt'> & {haze?: string};
  /** Top-tier worlds (opt-in, default off): a lamp-lit place goes dark away from its own lamps (light/RoomShade.tsx; only where the set lists `lamps` and `room`). Light the people with `setLampPlans` + `pickPlan` and <Lit plan at shadow={false}>: with the shade on, <Lit> takes the place's own strength by itself (say `dim` only to differ). */
  roomShade?: RoomShadeProp; children?: React.ReactNode}> =
  ({def, angle, hour, t, t0 = 0, characters = [], camera, setBlur, opts, shapeShadows, air, roomShade, children}) => {
    const sw = React.useContext(WorldSwitchContext), airSpec = air ?? sw.air, rs = roomShade ?? sw.roomShade;
    const a = angleOf(def, angle), h = hourFor(def, a, hour);
    const cam = camera ?? angleCam(a, t - t0), P0 = presetFor(def, h, a);
    // deeper air keeps the hour's fog (or, in a short set, moves only its two distances); with the switch off P is the very same preset as before
    const A = airSpec ? depthAir({...airSpec, cam, haze: airSpec.haze ?? P0.fog[1], amt: P0.fogAmt, own: {near: P0.fogNear, far: P0.fogFar}}) : undefined, P = A ? {...P0, ...A.over} : P0, PL = paintedRig(P);
    const o: V3 = a.origin ? [a.origin[0], 0, a.origin[2]] : [0, 0, 0], sh = (p: V3): V3 => [p[0] - o[0], p[1], p[2] - o[2]];
    const camW: Cam3 = {pos: sh(cam.pos), target: sh(cam.target), fov: cam.fov, far: cam.far ?? a.far};
    const kl = Math.hypot(P.keyDir[0], P.keyDir[1], P.keyDir[2]) || 1, sp = project(camW, [camW.pos[0] + (P.keyDir[0] / kl) * 5000, camW.pos[1] + (P.keyDir[1] / kl) * 5000, camW.pos[2] + (P.keyDir[2] / kl) * 5000]);
    const sun = sp.depth > 0 ? {sunX: sp.x, sunY: sp.y} : {sunX: -1400, sunY: -900};
    const people = (typeof characters === 'function' ? characters(cam, a) : characters).map((c) => (a.origin ? {...c, pos: sh(c.pos)} : c));
    // the room shade: only when asked for, and only where this set knows its lamps and walls and this angle is filmed from inside
    const flames = rs && def.room && !def.room.skip?.includes(a.id) ? def.lamps?.(h, a.id) ?? [] : [], shb = <B extends RoomBox>(b: B): B => ({...b, min: sh(b.min), max: sh(b.max)});
    const shade = flames.length && def.room ? <RoomShade cam={camW} flames={flames.map((f) => ({...f, at: sh(f.at)}))} box={shb(def.room.box)} open={def.room.open?.map(shb)}
      amount={def.room.amount} floor={def.room.floor} warmth={def.room.warmth} {...(typeof rs === 'object' ? rs : {})} /> : undefined;
    const stage = (
      <div style={{position: 'absolute', inset: 0, background: P.bg}}>
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><PaintedSky preset={P} t={t} {...sun} horizon={Math.max(200, Math.min(1700, horizonY(camW)))} /></svg>
        <Stylized3DEnvironment t={t} camera={camW} transparent light={a.extent ? {...PL.light, extent: a.extent, dist: Math.max(25, a.extent * 2.4), shadowFar: Math.max(60, a.extent * 4.8 + 40)} : PL.light}
          set={<PaintedWorld preset={P} t={t}><group position={[-o[0], 0, -o[2]]}><def.Set t={t} hour={h} angle={a.id} opts={opts} /></group></PaintedWorld>}
          foreground={def.Front && a.fg ? <PaintedWorld preset={P} t={t}><group position={[-o[0], 0, -o[2]]}><def.Front t={t} hour={h} angle={a.id} opts={opts} /></group></PaintedWorld> : undefined}
          characters={people} setBlur={setBlur} shapeShadows={shapeShadows} air={A} lights={shade} />
        {children}
      </div>
    );
    // with the shade on, every <Lit> inside takes the place's own strength unless it says its own `dim`
    return shade ? <RoomDimContext.Provider value={roomShadeAmount(def, rs)}>{stage}</RoomDimContext.Provider> : stage;
  };

/* ------------------------------------------------------------------------------------------------ checks (no rendering) */
export type SetIssue = {set: string; level: 'FAIL' | 'WARN'; what: string};
/** What the room shade does in each saved angle of a place, in numbers (no rendering): how much of its brightness the set keeps at
    its darkest, on average and at its brightest, and what to watch. Used by `tools/qa_sets.ts --shade`. A dark angle is a choice,
    not a fault: a video softens it with `roomShade={{amount: 0.7}}` or `{floor: 0.5}`. */
export function roomShadeReport(def: HeroSetDef) {
  const rows: {angle: string; hour: PaintedPresetName; flames: number; skipped: boolean; min: number; mean: number; max: number; warns: string[]}[] = [];
  if (!def.lamps || !def.room) return rows;
  for (const a of def.angles) for (const h of a.hours ?? def.hours) {
    const fl = def.lamps(h, a.id); if (!fl.length) continue;
    const skipped = !!def.room.skip?.includes(a.id), r = checkRoomShade({cam: a.cam, flames: fl, box: def.room.box, open: def.room.open, amount: def.room.amount, floor: def.room.floor});
    rows.push({angle: a.id, hour: h, flames: fl.length, skipped, min: r.min, mean: r.mean, max: r.max, warns: skipped ? [] : r.warns});
  }
  return rows;
}
const SAFE = {x0: 60, x1: 1020, y0: 250, y1: 1500};
/** The rules every hero set must keep. Used by tools/qa_sets.ts. */
export function checkHeroSet(def: HeroSetDef): SetIssue[] {
  const out: SetIssue[] = [], bad = (what: string) => out.push({set: def.id, level: 'FAIL', what}), warn = (what: string) => out.push({set: def.id, level: 'WARN', what});
  if (def.angles.length < 5) bad(`has ${def.angles.length} saved angles (needs 5)`);
  if (new Set(def.angles.map((a) => a.id)).size !== def.angles.length) bad('two angles share an id');
  if (new Set(def.angles.map((a) => a.size)).size < 3) bad(`only ${new Set(def.angles.map((a) => a.size)).size} shot sizes among its angles (needs 3 or more)`);
  if (new Set(def.angles.map((a) => a.angle)).size < 2) bad('every angle is at the same camera height (needs a low or a high one)');
  if (!def.hours.includes(def.hour)) bad('its default hour is not in its list of hours');
  if (def.interior && def.hours.some((h) => PAINTED_PRESETS[h].sky && !def.over?.[h])) warn('an interior uses an outdoor hour without its own light changes');
  if (def.facts.length < 6) bad(`accuracy card has ${def.facts.length} facts (needs 6 or more)`);
  if (!def.facts.some((f) => f.conf === 'A')) warn('no fact on the card is confidence A');
  if (def.traps.length < 3) bad(`lists ${def.traps.length} period traps (needs 3 or more)`);
  if (!def.choices.length) warn('says nothing about where scholars disagree');
  if (!def.scenes.length) bad('names no Bible scene');
  const inB = (p: V3, pad = 0) => p[0] >= def.bounds.x[0] - pad && p[0] <= def.bounds.x[1] + pad && p[2] >= def.bounds.z[0] - pad && p[2] <= def.bounds.z[1] + pad;
  for (const [k, p] of Object.entries(def.spots)) if (!inB(p)) bad(`spot "${k}" is off the walkable floor`);
  def.angles.forEach((a, i) => {
    if (a.why.length < 20) bad(`angle "${a.id}": no reason given`);
    for (const c of [a.cam, ...(a.to ? [a.to] : [])]) {
      if (c.pos[1] < 0.12) bad(`angle "${a.id}": the camera is under the floor`);
      if (c.fov < 12 || c.fov > 75) bad(`angle "${a.id}": lens angle ${c.fov} is outside 12-75 degrees`);
      const f = project(c, a.subject), hd = project(c, [a.subject[0], a.subject[1] + 1.7, a.subject[2]]);
      if (a.size === 'INSERT') continue;                              // an insert shows a thing; the person is only a hand at the edge
      if (f.depth <= 0.3) bad(`angle "${a.id}": the main person is behind the camera`);
      else {
        const hgt = f.y - hd.y, cx = (f.x + hd.x) / 2;
        if (cx < SAFE.x0 || cx > SAFE.x1) bad(`angle "${a.id}": the main person is off the side of the frame (x ${cx.toFixed(0)})`);
        if (hd.y < 150 && a.size !== 'CU' && a.size !== 'MCU') bad(`angle "${a.id}": the main person's head is under the top bar (y ${hd.y.toFixed(0)})`);
        if (hd.y > SAFE.y1) bad(`angle "${a.id}": the main person's head is in the bottom of the frame (y ${hd.y.toFixed(0)})`);
        const want: Record<ShotSize, [number, number]> = {EWS: [40, 430], WS: [300, 850], MWS: [600, 1250], MS: [1000, 2300], MCU: [1900, 4200], CU: [3200, 9000], INSERT: [0, 99999]};
        if (hgt < want[a.size][0] || hgt > want[a.size][1]) warn(`angle "${a.id}": a person is ${hgt.toFixed(0)} px tall, which is not a ${a.size} (${want[a.size][0]}-${want[a.size][1]})`);
      }
    }
    if (!a.elsewhere && !inB(a.subject, 0.01)) bad(`angle "${a.id}": the main person stands off the walkable floor`);
    if (a.second && !a.elsewhere && !inB(a.second, 0.01)) bad(`angle "${a.id}": the second person stands off the walkable floor`);
    if (a.second && Math.hypot(a.second[0] - a.subject[0], a.second[2] - a.subject[2]) < 0.6) bad(`angle "${a.id}": the two people stand inside each other`);
    for (let j = 0; j < i; j++) {
      const b = def.angles[j]; if (!!a.elsewhere !== !!b.elsewhere) continue;
      const d = Math.hypot(a.cam.pos[0] - b.cam.pos[0], a.cam.pos[1] - b.cam.pos[1], a.cam.pos[2] - b.cam.pos[2]);
      const ya = Math.atan2(a.cam.target[0] - a.cam.pos[0], -(a.cam.target[2] - a.cam.pos[2])), yb = Math.atan2(b.cam.target[0] - b.cam.pos[0], -(b.cam.target[2] - b.cam.pos[2]));
      const dy = Math.abs(((ya - yb) * 180 / Math.PI + 540) % 360 - 180);
      if (d < 1.0 && dy < 25 && Math.abs(a.cam.fov - b.cam.fov) < 12) bad(`angles "${a.id}" and "${b.id}" are nearly the same shot`);
    }
  });
  // the lamps and the room shade (top-tier worlds): every lamp stands in its room. How dark each angle gets is a report, not a fault: `roomShadeReport`
  if (def.room && !def.lamps) bad('gives a room for the room shade but lists no lamps');
  if (def.room) for (const k of def.room.skip ?? []) if (!def.angles.some((a) => a.id === k)) bad(`the room shade skips an angle "${k}" that this set does not have`);
  if (def.lamps) for (const a of def.angles) for (const h of a.hours ?? def.hours) {
    const fl = def.lamps(h, a.id); if (!fl.length) continue;
    if (!def.room) { warn(`lamps burn at "${h}" but no room is given: the room shade cannot be used here`); break; }
    const B = def.room.box;
    for (const f of fl) if ([0, 1, 2].some((k) => f.at[k] < B.min[k] - 0.3 || f.at[k] > B.max[k] + 0.3)) bad(`angle "${a.id}", hour "${h}": a lamp at ${f.at.map((v) => v.toFixed(1)).join(', ')} is outside the room's box`);
    for (const o of def.room.open ?? []) {
      if ([0, 1, 2].some((k) => o.max[k] < B.min[k] || o.min[k] > B.max[k])) bad('an opening of the room does not touch the room\'s box');
      else if (![0, 1, 2].some((k) => o.max[k] - B.max[k] > 0.05 || B.min[k] - o.min[k] > 0.05)) bad('an opening of the room must stand IN THE WALL: outside the room\'s box, against one of its faces, as deep as the wall is thick (it lies inside the room)');
    }
  }
  return out;
}
