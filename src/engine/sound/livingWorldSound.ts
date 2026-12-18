/* The sound plan for the LivingWorldTest composition (market 0–179, Galilee shore 180–359, tomb garden at dawn 360–539,
   3D market 540–719) — the worked example of planSound(): every input is the SAME plan object the picture draws from
   (walkers, groups, the led donkey, the boats, birds, the oven smoke), so what is seen is heard and stays in sync.
   Used by SoundPlannerTest (src/engine/sound/SoundPlannerTest.tsx) and tools/sound_plan_export.ts. */
import {planSound, personStepTimes, hoofTimes, type SoundSceneInput, type Word} from './planSound';
import {MARKET, MARKET_WALKERS, BUYERS, SHORE, SHORE_WALKERS, GARDEN, M3_WALKERS, M3_BUYERS, m3Cam, truck} from '../world/LivingWorldTest';
import {extraFor} from '../world/Extras';
import {rigSpeed} from '../world/LifePlan';
import {ground3D} from '../world/World3D';
import {toScreen} from '../world/Ground2D';

export const LW_FPS = 30;
const SCENE = 180;

/** the led donkey in the market scenes: a man (seed 88, 'stroll') and the donkey 1.75 m behind (quadrupedGait walk hz 1.05, seed 3) */
const ledDonkey = (x0: number, z: number) => {
  const man = {...extraFor('man', 88, {region: 'judea'}), gait: 'stroll' as const, carry: 'staff' as const};
  const v = rigSpeed('stroll', 1.7);
  const at = (t: number): [number, number] => [x0 + v * t, z];
  return {
    person: {id: 'donkeyman', at, steps: personStepTimes(man, 88, 0, 6), focus: false},
    animal: {id: 'donkey', kind: 'donkey' as const, at: (t: number): [number, number] => [x0 + v * t - 1.75, z + 0.3], steps: hoofTimes(0, 6, {hz: 1.05, seed: 3}), calls: 3},
  };
};

export function livingWorldScenes(): SoundSceneInput[] {
  const m = ledDonkey(-4.6, 8.4), m3 = ledDonkey(-5.8, 9.0);
  const g3 = (t: number) => ground3D(m3Cam(t));
  return [
    {id: 'market', from: 0, to: SCENE, place: 'market', hour: 'morning', density: MARKET, surface: 'stone', seed: 11,
      camX: (t) => truck(t, -0.06, 0.06), walkers: MARKET_WALKERS, people: [m.person], animals: [m.animal, {id: 'dog', kind: 'dog', at: () => [-3.2, 7.4], calls: 0}],
      groups: [{id: 'buyers', centre: BUYERS.centre, n: 3}, {id: 'pair', centre: [0, 2.05], n: 2}],
      birds: [{kind: 'swift', n: 6, distM: 60, screenX: 700}, {kind: 'pigeon', n: 5, distM: 13}],
      fires: [{id: 'oven', at: [13.5, 23]}], focus: [0, 2.05]},
    {id: 'shore', from: SCENE, to: 2 * SCENE, place: 'shore', hour: 'morning', density: SHORE, surface: 'sand', seed: 23, camH: 1.1, spotMaxM: 60,
      camX: (t) => truck(t, -0.06, 0.06), walkers: SHORE_WALKERS, groups: [{id: 'fishers', centre: [0, 2.6], n: 2}],
      boats: [{id: 'boat', at: (t) => [-10.5 + 2.4 * t, 46]}],
      birds: [{kind: 'gull', n: 5, distM: 40, screenX: 620}], focus: [0, 2.6]},
    {id: 'garden', from: 2 * SCENE, to: 3 * SCENE, place: 'tombGarden', hour: 'dawn', density: GARDEN, surface: 'dirt', seed: 37, camH: 1.5,
      camX: (t) => truck(t, 0.25, -0.25), birds: [{kind: 'sparrow', n: 2, distM: 5.2, screenX: 640}, {kind: 'swift', n: 2, distM: 80, screenX: 260}]},
    {id: 'market3d', from: 3 * SCENE, to: 4 * SCENE, place: 'market', hour: 'noon', density: MARKET, surface: 'stone', seed: 12, camH: 2.05,
      camX: (t) => m3Cam(t).pos[0], screenX: (X, Z, t) => toScreen(g3(t), X, Z).x,
      walkers: M3_WALKERS, people: [m3.person], animals: [m3.animal],
      groups: [{id: 'buyers3', centre: M3_BUYERS.centre, n: 3}, {id: 'pair3', centre: [0.1, 5.3], n: 2}],
      birds: [{kind: 'swift', n: 6, distM: 30}, {kind: 'pigeon', n: 5, distM: 12.6}], fires: [{id: 'oven3', at: [12.2, 22.6]}], focus: [0.1, 5.3]},
  ];
}

/** the demo voice: the first 24 s of the Goliath narration; the hook sentence ends at "armor." (4.24 s) */
export function livingWorldPlan(words: Word[], available?: Record<string, number>) {
  const w = words.filter((x) => x.start < 4 * SCENE / LW_FPS);
  return planSound({fps: LW_FPS, scenes: livingWorldScenes(), words: w, hookEnd: 4.3, silences: [Math.round(16.21 * LW_FPS)], available});
}
