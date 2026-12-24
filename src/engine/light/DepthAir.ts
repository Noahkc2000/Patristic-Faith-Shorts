/* DEEPER AIR (top-tier worlds, second pass, 2026-12-24). OPT-IN, DEFAULT OFF.
   Two things were wrong with distance in a 3D set, and this switch mends both from one set of numbers:

   1. FAR PEOPLE NEVER FADED. The set's fog greys a far wall, but the 2D people are drawn over the set, so a person 25 m
      away stood crisp and full-coloured in front of a hazy wall. With the switch on, a person BEHIND the main person takes
      the share of haze their wall has there (less what lies at the main person's own distance), 35 % at most.
   2. A SHORT SET HAD NO AIR AT ALL. The default fog of a plain set starts 12 m away and ends at 35 m, so in a lane 15 m
      long the near wall and the far wall have the same value and the picture is flat. When the set's own fog leaves the
      deepest wall under 30 % haze, the fog is moved for THIS shot: none at the main person, 30 to 55 % at the deepest wall.
      When the set's own fog already does that much (every deep set, every outdoor hour of a hero set) it is KEPT exactly
      as it is: this switch never thins a fog somebody designed.

     const air = depthAir({cam, subject: hero.pos, deepest: [0, 0, -14], haze: '#46527A', own: {near: 12, far: 35}});
     <Stylized3DEnvironment air={air} ... />                        // the fog and the far people, from the same numbers
     <HeroSetShot air={{subject: hero.pos, deepest: [0, 0, -14]}} ... />   // a hero set does all of it (haze = the hour's own)
     <WorldSwitches air={{subject: 4.2, deepest: 16}}>...</WorldSwitches>   // or for everything inside, in metres from the camera

   WHO IS TOUCHED: only people BEHIND the main person. Nobody at or in front of the main person's distance is changed at
   all: the skin of the main characters never changes. In a room where the deepest wall is under 3 m behind the main
   person, leave it off (it reads as smoke). Pure maths: no three.js, no clock. */
import {toCam3, type CamLike, type V3} from './LightPlan3';

export const AIR_MIN = 0.3, AIR_MAX = 0.55, PEOPLE_MAX = 0.35, SUBJECT_MAX = 0.05;
export type DepthAirSpec = {/** the main person: a floor spot, or metres from the camera */ subject: V3 | number; /** the deepest wall in the picture: a point, or metres */ deepest: V3 | number;
  /** the hour's haze, six-digit hex */ haze: string; /** only when the fog is moved: 0 (30 % haze at the deepest wall) .. 1 (55 %); default 0.5 */ strength?: number;
  /** how strong the set's own fog is when full: 1 for plain fog, a painted hour's `fogAmt` (0.35 to 0.92) for a painted set */ amt?: number;
  /** the set's own fog distances (12 and 35 for a plain set, a painted hour's `fogNear` and `fogFar`). When that fog already puts 30 % haze or more on the deepest wall it is kept. Leave out = always work the distances out. */
  own?: {near: number; far: number};
  /** true = never move the fog, whatever it does (a stage that cannot reach the set's fog, or a switch thrown from outside): only the far people fade */
  keep?: boolean};
export type DepthAir = {haze: string; /** metres where the air starts and where it would be full */ near: number; far: number; subjectAt: number; deepestAt: number; /** haze share at the deepest wall */ wallMix: number; amt: number;
  /** true = the set's own fog stays exactly as it is, only the far people change */ kept: boolean; /** haze share of the set at the main person's own distance: people fade from there */ base: number;
  /** for LightRig3D (`light={{...light, fog: air.fog}}`) */ fog: [string, number, number]; /** for a painted hour (`<PaintedWorld over>`): only the two distances change, the hour keeps its colours */ over: {fogNear: number; fogFar: number}; notes: string[]};

const sst = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
/** the x for which smoothstep(x) = m */
const sstInv = (m: number) => 0.5 - Math.sin(Math.asin(1 - 2 * m) / 3);
export const depthOf = (cam: CamLike, p: V3 | number) => (typeof p === 'number' ? p : toCam3(cam, p)[2]);
/** share of haze over a SET piece at this distance from the camera (the same curve both kinds of material draw) */
export const airMix = (a: Pick<DepthAir, 'near' | 'far'> & {amt?: number}, depth: number) => sst((depth - a.near) / (a.far - a.near)) * (a.amt ?? 1);
/** share of haze over a PERSON at this distance: what their wall has there, less what lies at the main person's distance,
    capped, and exactly 0 up to the main person */
export const personAir = (a: DepthAir, depth: number) => (depth <= a.subjectAt + 0.05 ? 0 : Math.min(PEOPLE_MAX, Math.max(0, airMix(a, depth) - a.base)));

export function depthAir(o: DepthAirSpec & {cam: CamLike}): DepthAir {
  const s = depthOf(o.cam, o.subject), d = Math.max(depthOf(o.cam, o.deepest), s + 0.5), amt = Math.max(0.3, Math.min(1, o.amt ?? 1)), notes: string[] = [];
  const ownMix = o.own ? airMix({...o.own, amt}, d) : 0, kept = !!o.own && (!!o.keep || ownMix >= AIR_MIN);
  const want = AIR_MIN + (AIR_MAX - AIR_MIN) * Math.max(0, Math.min(1, o.strength ?? 0.5));
  const near = kept ? o.own!.near : s, far = kept ? o.own!.far : near + (d - near) / sstInv(Math.min(0.95, want / amt));
  const wallMix = airMix({near, far, amt}, d), base = airMix({near, far, amt}, s);
  if (kept) notes.push(ownMix >= AIR_MIN ? `the set's own fog already puts ${(ownMix * 100).toFixed(0)} % haze on the deepest wall: it stays as it is, and only the people behind the main person fade`
    : `the set's own fog puts only ${(ownMix * 100).toFixed(0)} % haze on the deepest wall and was not moved (\`keep\`): the far people fade by that little. Give the shot its own \`air\` to move the fog`);
  if (d - s < 3) notes.push(`the deepest wall is only ${(d - s).toFixed(1)} m behind the main person: air that thick reads as smoke. Leave it off in a small room`);
  return {haze: o.haze, near, far, subjectAt: s, deepestAt: d, wallMix, amt, kept, base, fog: [o.haze, near, far], over: {fogNear: near, fogFar: far}, notes};
}
/** the rules of deeper air, as checks (tools/qa_light.ts): clear at the main person, a step of 30 to 55 % at the deepest
    wall. A fog that was KEPT is the set's own design: only "at least 30 %" is asked of it. */
export function checkDepthAir(a: Pick<DepthAir, 'near' | 'far'> & {amt?: number; kept?: boolean}, subjectAt: number, deepestAt: number): string[] {
  const m = (x: number) => airMix(a, x), out: string[] = [];
  if (!a.kept && m(subjectAt) > SUBJECT_MAX) out.push(`${(m(subjectAt) * 100).toFixed(0)} % haze lies over the main person at ${subjectAt.toFixed(1)} m (5 % is the most)`);
  if (m(deepestAt) < AIR_MIN - 1e-6 || (!a.kept && m(deepestAt) > AIR_MAX + 1e-6)) out.push(`the deepest wall at ${deepestAt.toFixed(1)} m is ${(m(deepestAt) * 100).toFixed(0)} % haze (it must be 30 to 55 %)`);
  return out;
}
/** an SVG colour matrix that mixes a drawing toward the haze by `m` (its own transparency is kept) */
export const hazeMatrix = (haze: string, m: number) => { const n = parseInt(haze.slice(1), 16), k = (1 - m).toFixed(4), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ((v / 255) * m).toFixed(4)); return `${k} 0 0 0 ${c[0]} 0 ${k} 0 0 ${c[1]} 0 0 ${k} 0 ${c[2]} 0 0 0 1 0`; };
