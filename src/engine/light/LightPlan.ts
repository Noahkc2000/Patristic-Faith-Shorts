/* LIGHT PLAN — one light per shot, worked out once, and every figure lit from it (Ultra Upgrade T21, 2026-12-19).

   WHY: light was set in four places that did not know about each other (SceneWrapper `light`, CharacterRig `light` /
   `formLight` / `rim` / `bounce`, the AtmosphericLighting rig for cast shadows, the Pro Look grade). So a figure could
   have its rim on the left, its floor shadow falling left as well, and a set lit from the right.

   NOW: say what the light IS and WHERE it is, once:
        const plan = lightPlan({view, when: {season: 'passover', sunHour: 9}});          // the sun, found for you
        const plan = lightPlan({view, near: {kind: 'lamp', at: [0.6, 1.1, 3.2]}});      // an oil lamp, in metres
   and ask it for each figure's settings:
        const lit = figureLight(plan, {X: -0.4, Z: 3});
        <LampRig {...lit.rig} ... />      (or wrap the figure in <Lit plan at> from LightKit.tsx, which does all of it)

   The plan gives, from that ONE light: which side of the figure is lit (the on-screen angle), how dark the shadow side
   is, whether there is a rim and how wide, the cast shadow on the floor in true perspective (direction, length, blur),
   the contact shadow, how bright the figure is by its distance from a flame, the floor's bounce and the sky's wrap.

   SKIN IS SAFE BY CONSTRUCTION: everything here changes BRIGHTNESS only. No figure is ever tinted by the plan (the
   rim is a thin edge in the light's colour; the grade is the Pro Look's job and is hue-checked there).

   Units: metres. X to the right of the camera, Y up from the ground, Z away from the camera. Compass in degrees
   (0 north, 90 east). Pure functions of their inputs: no randomness, nothing read from the clock. */
import {sunAt, moonAt, shadowLength, dayness, type When, type SkyBody} from '../nature/SunMoon';

const RAD = Math.PI / 180, DEG = 180 / Math.PI;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sst = (a: number, b: number, x: number) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };

export type LightKind = 'sun' | 'lowSun' | 'overcast' | 'dusk' | 'moon' | 'lamp' | 'candle' | 'torch' | 'fire' | 'window';

export type LightType = {
  name: string;
  /** colour temperature, kelvin (for the notes and the self-test) */
  kelvin: number;
  /** the light's own colour (what a white wall turns under it): used for rims and for SETS, never to tint a figure */
  colour: string;
  /** what the shadow side of a SET turns to (cool where the light is warm). Sets only. */
  shade: string;
  /** how dark the shadow side of a figure is: the share of brightness taken off (0.10 flat ... 0.45 hard) */
  depth: number;
  /** the edge between light and shadow on a form */
  edge: 'cel' | 'soft';
  /** how strong a rim can be when the light is behind the figure, 0..1 */
  rim: number;
  /** darkness of the cast shadow on the floor, 0..1 (0 = this light throws no readable shadow) */
  cast: number;
  /** blur of the cast shadow at the feet, px on a figure about 600 px tall; it grows along the shadow */
  soft: number;
  /** darkness of the contact shadow right under the feet */
  contact: number;
  /** a flame: candela, the distance (m) at which a figure is shown fully lit, and how much it flickers (0..1) */
  cd?: number; full?: number; flicker?: number;
  /** the darkest a figure may get in this light (phone screens lose anything darker) */
  floor: number;
  /** how bright a figure is drawn under this light when it is fully lit (1 = as designed). Night and dusk are drawn
      darker so a figure sits in a dark set; a flame's figures go from 1 down to `floor` with distance. */
  level?: number;
  note: string;
};

/** The light types. Numbers: `21_LIGHT_COLOUR_RESEARCH.md` (value gaps by light type, colour temperatures, lamp output). */
export const LIGHT_TYPES: Record<LightKind, LightType> = {
  sun: {name: 'direct sun', kelvin: 5500, colour: '#FFF4E0', shade: '#7C8CB0', depth: 0.45, edge: 'cel', rim: 0.9, cast: 0.5, soft: 3, contact: 0.55, floor: 0.6,
    note: 'hard-edged shadows, light side about twice as bright as the shadow side; the shadow side is filled by blue sky and warm ground'},
  lowSun: {name: 'low golden sun', kelvin: 3500, colour: '#FFC98A', shade: '#6E78A8', depth: 0.42, edge: 'cel', rim: 1, cast: 0.42, soft: 5, contact: 0.5, floor: 0.55,
    note: 'long shadows, warm light, blue-violet shade; the best rim light of the day'},
  overcast: {name: 'overcast sky', kelvin: 6500, colour: '#E6EAF0', shade: '#8A93A0', depth: 0.14, edge: 'soft', rim: 0, cast: 0, soft: 26, contact: 0.4, floor: 0.6, level: 0.94,
    note: 'light from the whole sky: no cast shadow, no rim, only a soft dark under things; forms are turned by top light'},
  dusk: {name: 'dusk skylight', kelvin: 9000, colour: '#B8C8E8', shade: '#5A648A', depth: 0.16, edge: 'soft', rim: 0, cast: 0, soft: 30, contact: 0.38, floor: 0.5, level: 0.8,
    note: 'the sun is down: cool, soft, shadowless; no rim (research 7.2: a rim needs a source, and there is none)'},
  moon: {name: 'full moon', kelvin: 4100, colour: '#C8D6F0', shade: '#2A3458', depth: 0.32, edge: 'soft', rim: 0.7, cast: 0.3, soft: 6, contact: 0.45, floor: 0.42, level: 0.64,
    note: 'drawn blue because the eye sees it so; one hard-ish shadow, no colour in the dark; shapes are read by their edges'},
  lamp: {name: 'olive-oil lamp', kelvin: 1850, colour: '#FFB45E', shade: '#3A2A28', depth: 0.45, edge: 'soft', rim: 0.6, cast: 0.4, soft: 9, contact: 0.5, cd: 1, full: 0.5, flicker: 0.25, floor: 0.36,
    note: 'about one candle of light: bright within arm\'s reach, gone by three metres; long soft shadows thrown away from it'},
  candle: {name: 'candle', kelvin: 1900, colour: '#FFB868', shade: '#3A2A28', depth: 0.45, edge: 'soft', rim: 0.6, cast: 0.4, soft: 9, contact: 0.5, cd: 1, full: 0.5, flicker: 0.3, floor: 0.36,
    note: 'one candela by definition; the same reach as a lamp'},
  torch: {name: 'torch', kelvin: 1900, colour: '#FFA24A', shade: '#33221E', depth: 0.45, edge: 'soft', rim: 0.75, cast: 0.46, soft: 8, contact: 0.52, cd: 30, full: 2.7, flicker: 0.5, floor: 0.36,
    note: 'tens of candles and a restless flame: lights a group, throws hard moving shadows'},
  fire: {name: 'charcoal or wood fire', kelvin: 1700, colour: '#FF9440', shade: '#2E1E1C', depth: 0.45, edge: 'soft', rim: 0.7, cast: 0.44, soft: 12, contact: 0.5, cd: 60, full: 3.9, flicker: 0.4, floor: 0.36,
    note: 'light from BELOW the faces of people standing round it; reddest of the flames'},
  window: {name: 'window daylight', kelvin: 6000, colour: '#EEF2F8', shade: '#6A5E58', depth: 0.42, edge: 'soft', rim: 0.5, cast: 0.3, soft: 16, contact: 0.5, full: 2.5, floor: 0.45,
    note: 'a soft patch of sky: one clear light side, a slow turn into a deep room; the room behind stays dark'},
};

export type LightView = {f?: number; horizon?: number; cx?: number; camH?: number; heading?: number; W?: number; H?: number};
const V = (v: LightView = {}) => ({f: v.f ?? 1883, horizon: v.horizon ?? 900, cx: v.cx ?? (v.W ?? 1080) / 2, camH: v.camH ?? 1.6, heading: v.heading ?? 0, W: v.W ?? 1080, H: v.H ?? 1920});

export type NearLight = {kind: 'lamp' | 'candle' | 'torch' | 'fire' | 'window'; /** metres: X right of the camera, Y above the floor, Z away */ at: [number, number, number]; /** candela, if not the type's own */ cd?: number; /** how many flames burn together at this place */ n?: number};

export type LightSpec = {
  view?: LightView;
  /** the sky: a date and an hour. The sun is found for you; at night the moon is, if you give `moonPhase` (0.5 = full). */
  when?: When & {moonPhase?: number};
  weather?: 'clear' | 'overcast' | 'storm' | 'dust';
  /** or the light's direction by hand: the compass direction it comes FROM and how high it stands */
  from?: {az: number; height: number; kind?: LightKind};
  /** or a light at a place in the scene */
  near?: NearLight;
  /** the floor's colour (its bounce lifts the undersides) and the bright thing behind the figures (sky, window) */
  floor?: string; behind?: string;
  /** seconds, for a flame's flicker */
  t?: number; seed?: number;
};

export type LightPlan = {
  kind: LightKind; type: LightType; view: Required<LightView>;
  /** far light (parallel rays): the direction TO the light as [right, up, away from the camera], length 1; and its height */
  far: {dir: [number, number, number]; height: number; rel: number} | null;
  near: (NearLight & {cd: number; full: number}) | null;
  /** other flames in the room: they add brightness and soften this light's shadows, but give no light side of their own */
  others?: {at: [number, number, number]; cd: number}[];
  /** 0..1 flame flicker multiplier at this instant (1 for steady lights) */
  flick: number;
  floor?: string; behind?: string;
  /** which Pro Look grade suits this light */
  grade: 'dawn' | 'noon' | 'golden' | 'dusk' | 'night' | 'lamp' | 'storm';
  /** plain-words notes: what this light does and what to watch for */
  notes: string[];
};

/** A smooth, seeded flicker for a flame: three slow sines, never a jump. Returns 1 - amount .. 1. */
export const flameFlick = (t: number, amount = 0.3, seed = 1) => 1 - amount * (0.5 + 0.22 * Math.sin(t * 9.1 + seed) + 0.17 * Math.sin(t * 15.7 + seed * 2.3) + 0.11 * Math.sin(t * 23.3 + seed * 4.1));

/** Work out the shot's one light. */
export function lightPlan(spec: LightSpec): LightPlan {
  const view = V(spec.view), notes: string[] = [];
  if (spec.near) {
    const type = LIGHT_TYPES[spec.near.kind], n = Math.max(1, spec.near.n ?? 1), cd = (spec.near.cd ?? type.cd ?? 1) * n;
    // more flames reach further: the fully-lit distance grows with the square root of the light (inverse-square law)
    const full = (type.full ?? 1) * Math.sqrt(cd / (type.cd ?? cd));
    notes.push(`${type.name}${n > 1 ? ` x ${n}` : ''}: ${type.note}`);
    if (spec.near.at[1] < 0.9 && spec.near.kind !== 'window') notes.push('the light is below the faces: it lights chins and the undersides of brows; keep holy figures a little further from it so the face is not lit like a mask');
    return {kind: spec.near.kind, type, view, far: null, near: {...spec.near, cd, full}, flick: type.flicker ? flameFlick(spec.t ?? 0, type.flicker * 0.5, spec.seed ?? 1) : 1,
      floor: spec.floor, behind: spec.behind, grade: spec.near.kind === 'window' ? 'noon' : 'lamp', notes};
  }
  let body: SkyBody, kind: LightKind;
  if (spec.from) { body = {az: spec.from.az, height: spec.from.height}; kind = spec.from.kind ?? (spec.from.height < 12 ? 'lowSun' : 'sun'); }
  else {
    const when = spec.when ?? {season: 'passover' as const, sunHour: 9}, sun = sunAt(when);
    if (sun.height > -2) { body = sun; kind = sun.height < 12 ? 'lowSun' : 'sun'; }
    else { const moon = when.moonPhase != null ? moonAt({...when, phase: when.moonPhase}) : null;
      if (moon && moon.height > 4 && moon.lit > 0.4 && dayness(sun.height) < 0.35) { body = moon; kind = 'moon'; }
      else { body = {az: sun.az, height: 8}; kind = 'dusk'; notes.push(sun.height < -12 ? 'no sun and no moon: only starlight. A scene here needs its own flame, or it must be drawn as a moonlit night' : 'the sun has set: soft cool skylight, no shadows'); } }
  }
  if (spec.weather === 'overcast' || spec.weather === 'storm') { kind = 'overcast'; notes.push('a covered sky: no cast shadows and no rim light, whatever the hour'); }
  const type = LIGHT_TYPES[kind], h = clamp(body.height, 2, 89) * RAD, rel = ((((body.az - view.heading) % 360) + 540) % 360) - 180;
  const dir: [number, number, number] = [Math.cos(h) * Math.sin(rel * RAD), Math.sin(h), Math.cos(h) * Math.cos(rel * RAD)];
  notes.push(`${type.name}: ${type.note}`);
  if (kind !== 'overcast' && kind !== 'dusk') {
    const a = Math.abs(rel);
    notes.push(a < 35 ? 'the light is in front of the camera: figures are back-lit (a strong rim, faces in shade, shadows fall toward the camera)' : a > 145 ? 'the light is behind the camera: flat front light (little form, no rim, shadows fall away behind the figures)' : `the light comes from the ${rel > 0 ? 'right' : 'left'}: side light, the best for form`);
    if (body.height > 70) notes.push('the light is nearly overhead: eye sockets go dark and shadows pool at the feet. Move the hour, or turn the faces up');
  }
  return {kind, type, view, far: {dir, height: body.height, rel}, near: null, flick: 1, floor: spec.floor, behind: spec.behind,
    grade: spec.weather === 'storm' ? 'storm' : kind === 'moon' ? 'night' : kind === 'dusk' ? 'dusk' : kind === 'lowSun' ? (body.az < 180 ? 'dawn' : 'golden') : 'noon', notes};
}

/** The light's bearing round the figure, seen from above: 0 = behind the camera (front light), 90 = from the side,
    180 = straight behind the figure (back light). A light almost overhead counts as 90. */
export const rimPhi = (dir: [number, number, number]) => (Math.hypot(dir[0], dir[2]) < 0.2 ? 90 : Math.atan2(Math.abs(dir[0]), -dir[2]) * DEG);

/** How bright a figure in open shade is drawn beside one in the sun. True open shade is 2.5 to 3 stops down (about 0.4);
    a figure that dark dies on a phone, so the ORDER is kept and the gap is eased (house number). */
export const SHADE_LEVEL = 0.68;

export type CastGeom = {
  /** the figure's feet and the tip of its shadow, screen px */
  x0: number; y0: number; x1: number; y1: number;
  /** shadow width at the feet and at the tip, px */
  w0: number; w1: number;
  /** blur at the feet and at the tip, px */
  blur0: number; blur1: number;
  opacity: number;
  /** length on the GROUND as a multiple of the figure's height (before the camera foreshortens it) */
  lengthK: number;
  /** true when the tip runs out of the picture or behind the camera and was cut short */
  cut: boolean;
};

export type FigureLight = {
  /** spread these on <LampRig> / <CharacterRig> */
  rig: {light: {color: string; angle: number; strength: number}; formLight: false | 'soft' | 'cel'; formDepth: number; rim: boolean; rimWidth: number; bounce?: string; lightWrap?: string; shadowOpacity: number};
  /** the cast shadow on the floor (null when this light throws none) */
  cast: CastGeom | null;
  /** brightness of the whole figure, 0..1 (1 = fully lit); a flame far away leaves a figure dim */
  level: number;
  /** direction TO the light from the figure: [right, up, away from the camera], length 1 */
  dir: [number, number, number];
  /** which way the light falls on the figure as the camera sees it */
  side: 'left' | 'right' | 'front' | 'back' | 'top' | 'below';
  /** the figure's place on screen: feet x, y and pixels per metre */
  px: {x: number; y: number; k: number};
  /** metres from the light (near lights) */
  dist?: number;
};

/** A point on the floor, in the picture. */
export const floorPx = (view: LightView | undefined, X: number, Z: number) => { const v = V(view), z = Math.max(0.2, Z); return {x: v.cx + (v.f * X) / z, y: v.horizon + (v.f * v.camH) / z, k: v.f / z}; };

/** One figure's light, from the plan. `at` = where its feet are on the floor (metres); `h` = its height (m);
    `px` = give the figure's own screen place and scale instead when the shot was not laid out in metres. */
export function figureLight(plan: LightPlan, at: {X: number; Z: number; /** feet height in the plan's own frame (3D sets); default the floor */ Y?: number; h?: number; w?: number}, o: {close?: boolean; /** false = no floor shadow worked out (a 3D set draws its own) */ cast?: boolean;
  /** this figure stands in the shade of a wall, a porch or a tree: the light cannot reach it. It gets no light side, no rim and no cast shadow, only soft
      sky light and a contact shadow, and it is drawn darker. The plan cannot see walls: you say so. */ shade?: boolean;
  /** leave the other flames out (used to find which flame lights this figure most) */ alone?: boolean} = {}): FigureLight {
  if (o.shade && plan.far) { const T0 = plan.type, px0 = floorPx(plan.view, at.X, at.Z);
    return {rig: {light: {color: LIGHT_TYPES.overcast.colour, angle: 90, strength: 0.3}, formLight: 'soft', formDepth: 0.12, rim: false, rimWidth: 0, shadowOpacity: T0.contact * 0.8}, cast: null, level: Math.max(T0.floor, SHADE_LEVEL * (T0.level ?? 1)), dir: [0, 1, 0], side: 'top', px: px0}; }
  const T = plan.type, v = plan.view, h = at.h ?? 1.7, wBody = at.w ?? 0.5, px = floorPx(v, at.X, at.Z);
  let dir: [number, number, number], level = T.level ?? 1, share = 1, dist: number | undefined, tipX: number, tipZ: number, lengthK: number, soft = T.soft, castO = T.cast;
  if (plan.far) {
    dir = plan.far.dir; lengthK = Math.min(6, shadowLength(plan.far.height));
    const hz = Math.hypot(dir[0], dir[2]) || 1; tipX = at.X - (dir[0] / hz) * lengthK * h; tipZ = at.Z - (dir[2] / hz) * lengthK * h;
  } else {
    const L = plan.near!, chest: [number, number, number] = [at.X, (at.Y ?? 0) + h * 0.72, at.Z], d: [number, number, number] = [L.at[0] - chest[0], L.at[1] - chest[1], L.at[2] - chest[2]];
    dist = Math.hypot(d[0], d[1], d[2]) || 0.01; dir = [d[0] / dist, d[1] / dist, d[2] / dist];
    // THE HALF-STOPS RULE (research 5.3): the true inverse-square fall is too dark for a phone, so the ORDER is kept and
    // the stops are halved: brightness = (full / distance) ^ 0.4545, never above 1, never under the light's floor
    const own = L.cd / (dist * dist), extra = o.alone ? 0 : (plan.others ?? []).reduce((a, q) => a + q.cd / Math.max(0.09, (q.at[0] - chest[0]) ** 2 + (q.at[1] - chest[1]) ** 2 + (q.at[2] - chest[2]) ** 2), 0);
    share = own / (own + extra); const dEq = Math.sqrt(L.cd / (own + extra));      // the distance at which this one flame alone would give the same light
    level = clamp(Math.min(1, Math.pow(L.full / dEq, 0.4545)) * (0.94 + 0.06 * plan.flick), T.floor, 1);
    // the shadow of the head: the ray from the flame over the top of the figure meets the floor
    const gx = at.X - L.at[0], gz = at.Z - L.at[2], g = Math.hypot(gx, gz) || 0.01;
    lengthK = L.at[1] > h * 1.04 ? Math.min(6, g / (L.at[1] - h)) : 6;
    tipX = at.X + (gx / g) * lengthK * h; tipZ = at.Z + (gz / g) * lengthK * h;
    soft = T.soft * (0.7 + 0.5 * Math.min(4, g)); castO = T.cast * clamp((L.full * 1.6) / dist, 0.25, 1) * (0.85 + 0.15 * plan.flick) * (0.35 + 0.65 * share);
  }
  // as the camera sees it: the on-screen angle of the light (0 = from the right, 90 = from above, 180 = from the left)
  const [r, u, f] = dir, flat = Math.hypot(r, u), angle = flat < 0.12 ? 90 : Math.atan2(u, r) * DEG;
  const side: FigureLight['side'] = u > 0.9 ? 'top' : u < -0.25 && Math.abs(r) < 0.5 ? 'below' : Math.abs(r) < 0.34 ? (f > 0 ? 'back' : 'front') : r > 0 ? 'right' : 'left';
  // FORM: strongest in side light, weakest when the light is behind the camera (the shadow side is turned away from us)
  const sideness = clamp(flat / 0.75), back = clamp(f), front = clamp(-f);
  const depth = clamp(T.depth * (0.45 + 0.55 * sideness) * (1 - 0.35 * front) + 0.1 * back * (T.rim > 0 ? 1 : 0), 0.08, 0.45) * (0.55 + 0.45 * share);
  // RIM: only when the light is beside or behind the figure; none in flat front light or under a covered sky
  // (research 7.2: a rim comes from a source BEHIND the figure. phi = the light's bearing from behind the camera;
  //  allowed from 100 degrees, one side up to 150, both sides and the top beyond)
  const phi = rimPhi(dir), rimK = T.rim * sst(100, 150, phi) * (0.55 + 0.45 * clamp(back / 0.6)) + (phi >= 100 ? 0.3 * T.rim : 0), rim = phi >= 100 && T.rim > 0;
  const rimWidth = rim ? clamp(lerp(1.5, 3.4, rimK) * (o.close ? 1.25 : 1), 1.5, 4) : 0;
  // BACK LIGHT: the side we see is the shadow side, so the whole figure is a little darker and the rim does the work
  level = Math.max(T.floor, level * (1 - 0.24 * sst(0.3, 0.9, f) * (T.cast > 0 ? 1 : 0)));
  // CAST SHADOW, in true perspective
  let cast: CastGeom | null = null;
  if (castO > 0.02 && o.cast !== false) {
    let cut = false, tz = tipZ, tx = tipX;
    if (tz < 0.6) { const k = (at.Z - 0.6) / Math.max(1e-6, at.Z - tz); tx = at.X + (tx - at.X) * k; tz = 0.6; cut = true; }       // runs under the camera
    const tip = floorPx(v, tx, tz);
    cast = {x0: px.x, y0: px.y, x1: tip.x, y1: tip.y, w0: wBody * px.k, w1: wBody * tip.k * (plan.far ? 0.9 : 1 + 0.5 * Math.min(3, lengthK)), blur0: Math.max(1.5, soft * (px.k / 350)), blur1: Math.max(3, soft * (tip.k / 350) * (1.6 + lengthK * (plan.far ? 0.5 : 1.3))),
      opacity: castO * clamp(1.15 - 0.09 * lengthK, 0.45, 1), lengthK, cut};
  }
  return {
    rig: {light: {color: T.colour, angle, strength: clamp(0.5 + 0.5 * rimK, 0.3, 1)}, formLight: depth < 0.1 ? false : T.edge, formDepth: depth, rim, rimWidth,
      ...(plan.floor && u > 0.2 ? {bounce: plan.floor} : {}), ...(plan.behind && back > 0.25 ? {lightWrap: plan.behind} : {}), shadowOpacity: T.contact * (0.75 + 0.25 * level)},
    cast, level, dir, side, px, dist,
  };
}

/** What a figure's brightness becomes as a CSS filter: brightness only, so skin keeps its hue. */
export const levelFilter = (level: number) => (level >= 0.995 ? undefined : `brightness(${clamp(level, 0.3, 1).toFixed(3)})`);

/** The same skin colour before and after a brightness multiplier: returns the hue shift (degrees) and the saturation
    change (share). Both are zero for a pure multiplier until a channel clips: the self-test uses this. */
export function skinShift(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16), a = [(n >> 16) & 255, (n >> 8) & 255, n & 255], b = a.map((c) => Math.min(255, Math.round(c * k)));
  const hs = (c: number[]) => { const mx = Math.max(...c), mn = Math.min(...c), d = mx - mn; if (d === 0) return [0, 0]; let hh = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; hh *= 60; if (hh < 0) hh += 360; return [hh, d / mx]; };
  const [h0, s0] = hs(a), [h1, s1] = hs(b); return {hue: Math.abs(((h1 - h0 + 540) % 360) - 180), sat: s0 === 0 ? 0 : Math.abs(s1 - s0) / s0};
}

/** How bright a flame's light is at a distance, in lux (1 candela at 1 m = 1 lux). */
export const luxAt = (cd: number, d: number) => cd / Math.max(0.05, d) ** 2;

/** Two lights in one shot (the moon and a fire): each figure takes the one that lights it more. The other is only a
    practical: it does not give this figure a second light side. */
export const pickPlan = (plans: LightPlan[], at: {X: number; Z: number; Y?: number; h?: number}) => plans.map((p) => ({p, l: figureLight(p, at, {cast: false, alone: true}).level})).sort((a, b) => b.l - a.l)[0].p;

/** The plan in plain words. */
export const describeLight = (p: LightPlan) => `${p.type.name} (about ${p.type.kelvin} K)` + (p.far ? `, ${p.far.height.toFixed(0)}° up, ${Math.abs(p.far.rel) < 35 ? 'ahead of the camera' : Math.abs(p.far.rel) > 145 ? 'behind the camera' : p.far.rel > 0 ? 'from the right' : 'from the left'}; shadows ${shadowLength(p.far.height).toFixed(1)} x as long as things are tall` : `, ${p.near!.cd.toFixed(0)} candela at [${p.near!.at.map((q) => q.toFixed(1)).join(', ')}] m; a figure is fully lit within ${p.near!.full.toFixed(1)} m`);
