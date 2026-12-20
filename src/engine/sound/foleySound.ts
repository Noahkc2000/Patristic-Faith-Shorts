/* The WORKED EXAMPLE of automatic foley (Ultra T30): twenty seconds in a market street, heard two ways from the same plan.
     'old'   = the scene as it was planned before: beds, voices, steps and hooves from a rhythm (not from the feet)
     'foley' = the same scene with every sound read from the picture's own data (src/engine/sound/Foley.ts)
   Export: npx tsx tools/sound_plan_export.ts foleyDemo out/ultra/t30/plan_foley.json   (and foleyOld) */
import bakeJson from '../physics/baked/jarDrop.json';
import type {Bake} from '../physics/Bake';
import {planRoute, routeAt} from '../motion/Locomotion';
import {planQuad, quadAt, QUADS} from '../animals/Quad';
import {giveJar} from '../contact/Touch';
import {extraFor} from '../world/Extras';
import {planSound, personStepTimes, hoofTimes, type SoundSceneInput, type Word} from './planSound';
import {stepsFromRoute, hoofsFromQuad, actionsFromTouch, actionsFromBake, actionsFromPour, actionsFromDoor, clothFromMotion, foleyActions} from './Foley';

export const FOLEY_FPS = 30, FOLEY_FRAMES = 600, FOLEY_HOOK_END = 4.3;
const route = planRoute({t0: 5, x0: -900, legs: [{to: 100, pause: 1.0}, {to: 700}]});
const donkey = planQuad({spec: QUADS.donkey, t0: 5.5, x0: -1700, legs: [{to: -500}]});
const walkerAt = (t: number): [number, number] => [routeAt(route, t).x / 400, 4];
const donkeyAt = (t: number): [number, number] => [quadAt(donkey, t).x / 400, 6];
/** the pour's flow, the same 0..1 number a <PourStreamArt> would be drawn from */
export const demoFlow = (t: number) => (t < 0.3 ? 0 : t < 0.7 ? (t - 0.3) / 0.4 : t < 2.4 ? 1 : t < 2.9 ? (2.9 - t) / 0.5 : 0);
/** a door swinging open over 1.2 s */
export const demoDoor = (t: number) => (t < 0.2 ? 0 : t < 1.4 ? (1 - Math.cos((Math.PI * (t - 0.2)) / 1.2)) / 2 : 1);

export function foleyDemoScene(mode: 'old' | 'foley'): {scene: SoundSceneInput; report: string[]} {
  const base: SoundSceneInput = {id: 'foleyDemo', from: 0, to: FOLEY_FRAMES, place: 'market', hour: 'morning', surface: 'stone', seed: 31, focus: [0, 3.5],
    groups: [{id: 'pair', centre: [-2.5, 7], n: 2}], birds: [{kind: 'pigeon', n: 3, distM: 12}]};
  if (mode === 'old') {
    const man = {...extraFor('man', 88, {region: 'judea'}), gait: 'stroll' as const};
    return {scene: {...base, people: [{id: 'walker', at: walkerAt, steps: personStepTimes(man, 88, 5, 12.5), focus: true}],
      animals: [{id: 'donkey', kind: 'donkey', at: donkeyAt, steps: hoofTimes(5.5, 12.5, {hz: 1.05, seed: 3}), calls: 0}]}, report: ['old: steps and hooves from a rhythm; no action sounds']};
  }
  const f = foleyActions([
    actionsFromTouch(giveJar, {t0: 8.2, thing: 'clay', at: [0.6, 3.2]}),
    actionsFromBake(bakeJson as unknown as Bake, {t0: 12.6, at: [-0.4, 3]}),
    actionsFromPour(demoFlow, {t0: 14.4, from: 0, to: 3.2, at: [0.5, 2.8]}),
    actionsFromDoor(demoDoor, {t0: 17.6, from: 0, to: 2, at: [2.2, 5]}),
    clothFromMotion((t) => [routeAt(route, t).x, 0], 4.5, 13, {at: [0, 4]}),
  ], {hookEnd: FOLEY_HOOK_END});
  return {scene: {...base, people: [{id: 'walker', at: walkerAt, steps: stepsFromRoute(route), focus: true}],
    animals: [{id: 'donkey', kind: 'donkey', at: donkeyAt, steps: hoofsFromQuad(donkey), calls: 0}], actions: f.actions}, report: f.report};
}
export function foleyDemoPlan(mode: 'old' | 'foley', words: Word[], available?: Record<string, number>) {
  const w = words.filter((x) => x.start < FOLEY_FRAMES / FOLEY_FPS), {scene, report} = foleyDemoScene(mode);
  return {plan: planSound({fps: FOLEY_FPS, scenes: [scene], words: w, hookEnd: FOLEY_HOOK_END, available}), report};
}
