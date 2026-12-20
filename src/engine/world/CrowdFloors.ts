/* CROWD FLOORS — where people can walk, stop and work in three of the hero sets (Ultra T22, 2026-12-19).

   A floor is written ONCE per set and camera side: the lanes people walk along (their ends out of the picture, or marked
   `turnAtB` when people walk there and come back), the spots where they stop, and the space the story's own people keep.
   Numbers are the set's own metres (the same as a Char3 `pos`). Lay a new floor out with <CrowdDebug> over a still. */
import {streetY} from '../sets/places/Street';
import {shoreY, SHORE} from '../sets/places/Galilee';
import type {CrowdCam, CrowdFloor, StorySpec} from './Crowd';

/** the stepped street below the Temple Mount as a street market, seen from a first-floor window looking up the steps */
export const MARKET_CAM: CrowdCam = {pos: [-1.7, 3.3, 13.5], target: [0.5, 2.1, -12], fov: 50};
export const MARKET_FLOOR: CrowdFloor = {
  y: (_x, z) => streetY(z),
  keep: [{at: [0.0, 6.0], r: 1.2}],
  lanes: [
    // people come down the street, stop to look, and go back up (nobody walks out past the camera: they would be drawn bigger than the story's own people)
    {id: 'downTheStreet', a: [-0.2, -46], via: [[-0.3, -12]], b: [-0.8, -4.6], width: 1.3, turnAtB: true},
    {id: 'acrossNear', a: [-1.9, -2.6], b: [2.1, -2.2], width: 0.8, stay: true, weight: 0.4},
    {id: 'acrossFar', a: [2.0, -14.6], b: [-2.1, -15.4], width: 0.8, stay: true, weight: 0.4},
  ],
  spots: [
    {id: 'breadSeller', at: [-2.7, -5.2], kind: 'trade', face: [-1.3, -5.2], goods: ['basket', 'breadStack', 'sack']},
    {id: 'potSeller', at: [2.9, -6.5], kind: 'trade', face: [1.5, -6.5], goods: ['storageJar', 'jug', 'bowl', 'juglet']},
    {id: 'grainSeller', at: [-2.8, -18.5], kind: 'trade', face: [-1.4, -18.5], goods: ['sack', 'hamper', 'basket']},
    {id: 'oilSeller', at: [2.9, -17.0], kind: 'trade', face: [1.5, -17.0], goods: ['amphora', 'waterJar', 'cup']},
    {id: 'sweeper', at: [3.1, -12.6], kind: 'work', work: 'sweep', face: [2.0, -12.9]},
  ],
  // the two sides of the street, between the awning posts and the middle where people walk
  areas: [
    {id: 'leftSide', poly: [[-2.3, -1.2], [-1.3, -1.2], [-1.3, -34], [-2.3, -34]]},
    {id: 'rightSide', poly: [[1.0, 1.5], [3.3, 1.5], [3.3, -34], [1.0, -34]]},
  ],
};
export const MARKET_STORIES: StorySpec[] = [
  {kind: 'drawsWater', at: [-1.0, 0.4], side: 1},
  {kind: 'childChasesGoat', path: [[-2.1, -9.6], [0.3, -10.2], [2.0, -9.4]], t0: 2.4},
  {kind: 'doves', at: [-0.9, 3.6], n: 4, spread: 0.9},
];

/** the shore at Capernaum from a roof (the set's own `roof` angle): the beach, the nets drying, the pier and the lake */
export const SHORE_CAM: CrowdCam = {pos: [-3.2, 5.6, 14.2], target: [3.2, 0.2, -14], fov: 46};
const onPier = (x: number, z: number) => x >= SHORE.pier.x0 && x <= SHORE.pier.x1 && z >= SHORE.pier.z0 && z <= SHORE.pier.z1;
export const SHORE_FLOOR: CrowdFloor = {
  y: (x, z) => (onPier(x, z) ? SHORE.pier.top : shoreY(z)),
  keep: [{at: [0.0, 6.0], r: 1.1}],
  lanes: [
    {id: 'pier', a: [4.6, 12], b: [4.6, -17.2], width: 1.5, turnAtB: true},
  ],
  props: [{id: 'castNet', at: [-0.72, 3.5]}],
  spots: [
    {id: 'netLeft', at: [-1.25, 3.3], kind: 'work', work: 'mendNet', face: [0.6, 3.45]},
    {id: 'netRight', at: [-0.2, 3.5], kind: 'work', work: 'mendNet', face: [-2.2, 3.4]},
    {id: 'waterline', at: [-2.25, 0.75], kind: 'talk', people: 2},
    {id: 'pierEnd', at: [5.3, -18.6], kind: 'wait', face: [8, -70]}, {id: 'pierMid', at: [3.7, -9.5], kind: 'wait', face: [-20, -60]},
  ],
};
export const SHORE_STORIES: StorySpec[] = [{kind: 'boatCrossing', from: [4, -75], to: [56, -68], speed: 2.3, t0: 0}];

/** the outer court of the Temple, looking along the stone barrier from a little above head height */
export const COURT_CAM: CrowdCam = {pos: [-24, 2.5, 33.5], target: [6, 3.0, 24.5], fov: 50};
export const COURT_FLOOR: CrowdFloor = {
  y: () => 0,
  keep: [{at: [-16.9, 31.3], r: 1.2}],
  lanes: [
    {id: 'alongTheBarrier', a: [-42, 25.7], b: [74, 25.9], width: 1.2},
    {id: 'throughTheCourt', a: [70, 31], via: [[-2, 31.5]], b: [-12, 34.8], width: 1.6},
    {id: 'intoTheCourt', a: [-21, 26.7], b: [70, 29.0], width: 1.2, weight: 0.7},
  ],
  spots: [
    {id: 'prayNear', at: [-7.4, 24.3], kind: 'pray', face: [-7.4, -100]}, {id: 'prayFar', at: [13.9, 24.2], kind: 'pray', face: [13.9, -100]},
    {id: 'gatekeeper', at: [-2.7, 24.5], kind: 'work', work: 'guard', role: 'levite', face: [-2, 44]},
  ],
  // the open paving between the barrier and the south side of the court
  areas: [{id: 'court', poly: [[-14.5, 26.4], [60, 26.4], [60, 44], [-14.5, 44]]}],
};
export const COURT_STORIES: StorySpec[] = [
  {kind: 'ledAnimal', animal: 'sheep', from: [-7.4, 34.6], to: [-8.6, 30.4], t0: -4.6},
  {kind: 'doves', at: [-14.8, 29.1], n: 5, spread: 0.6},
];
