/* A sample shot list for the continuity checker + the QA comp: John 21 on the shore — "Simon, son of John, do you love Me?"
   Two versions: DEMO_BAD has two planted mistakes the checker must catch (an OTS reverse that jumps the 180° line — exactly
   what happens when overShoulder() gets the same `side` for both reverses — and a near-identical CU re-cut = jump cut);
   DEMO_GOOD is the corrected coverage. Positions in metres; eyes ≈ 1.6 m. */
import {Cam3, V3} from './Lens';
import {ShotEntry} from './Continuity';
import {otsShot, shot} from './ShotPresets';

export const JESUS_EYES: V3 = [0.8, 1.64, -1.1];
export const PETER_EYES: V3 = [-0.8, 1.6, -0.5];
const FIRE: V3 = [0.0, 0.25, -0.55];
const cam = (k: {pos: V3; target: V3; fov: number; roll?: number}): Cam3 & {roll?: number} => ({pos: k.pos, target: k.target, fov: k.fov, roll: k.roll});
const actors = (sub?: 'p' | 'j') => [
  {id: 'jesus', head: JESUS_EYES, gazeAt: 'peter', holy: true, offscreen: sub === 'p' ? false : undefined},
  {id: 'peter', head: PETER_EYES, gazeAt: 'jesus'},
];
const mid: V3 = [0, 1.55, -0.8];

const base = (): ShotEntry[] => [
  {id: '1-est', t0: 0, t1: 2.4, scene: 'shore', cam: cam(shot(0, 'WS', 'high', {h: mid, yaw: 30})), actors: actors(), subject: 'peter', tags: ['establishing'], move: 'crane down'},
  {id: '2-two', t0: 2.4, t1: 4.6, scene: 'shore', cam: cam(shot(0, 'MS', 'eye', {h: mid, yaw: -48, H: 2.6, eyeY: 0.36})), actors: actors(), subject: 'peter', move: 'pushIn'},
  {id: '3-otsP', t0: 4.6, t1: 6.6, scene: 'shore', cam: cam(otsShot(0, PETER_EYES, JESUS_EYES, 1)), actors: [{...actors()[0]}, {...actors()[1], offscreen: true}], subject: 'jesus', tags: ['ots'], move: 'hold'},
];

/** two planted mistakes */
export const DEMO_BAD: ShotEntry[] = [
  ...base(),
  {id: '4-otsJ', t0: 6.6, t1: 8.4, scene: 'shore', cam: cam(otsShot(0, JESUS_EYES, PETER_EYES, -1)), actors: [{...actors()[0], offscreen: true}, actors()[1]], subject: 'peter', tags: ['ots']},
  {id: '5-cuP', t0: 8.4, t1: 10.2, scene: 'shore', cam: cam(shot(0, 'CU', 'eye', {h: PETER_EYES, yaw: -30})), actors: actors(), subject: 'peter', move: 'pushIn'},
  {id: '6-cuP2', t0: 10.2, t1: 11.6, scene: 'shore', cam: cam(shot(0, 'CU', 'eye', {h: PETER_EYES, yaw: -22, H: 0.62})), actors: actors(), subject: 'peter'},
  {id: '7-fire', t0: 11.6, t1: 12.6, scene: 'shore', cam: cam(shot(0, 'INSERT', 'high', {h: FIRE, yaw: 10, elev: 50})), actors: [], tags: ['insert']},
  {id: '8-teach', t0: 12.6, t1: 15.2, scene: 'shore', cam: cam(shot(0, 'MCU', 'low', {h: JESUS_EYES, yaw: 28})), actors: actors(), subject: 'jesus', move: 'pushIn'},
];
/** the corrected coverage: OTS reverse on the SAME side of the line, the second Peter CU replaced by a LOW angle + size change,
    a second insert (the net) and a HIGH establishing of the lake */
export const DEMO_GOOD: ShotEntry[] = [
  ...base(),
  {id: '4-otsJ', t0: 6.6, t1: 8.4, scene: 'shore', cam: cam(otsShot(0, JESUS_EYES, PETER_EYES, 1)), actors: [{...actors()[0], offscreen: true}, actors()[1]], subject: 'peter', tags: ['ots']},
  {id: '5-cuP', t0: 8.4, t1: 10.2, scene: 'shore', cam: cam(shot(0, 'CU', 'eye', {h: PETER_EYES, yaw: -30})), actors: actors(), subject: 'peter', move: 'pushIn'},
  {id: '6-ecuP', t0: 10.2, t1: 11.4, scene: 'shore', cam: cam(shot(0, 'ECU', 'low', {h: PETER_EYES, yaw: -55})), actors: actors(), subject: 'peter', tags: ['punch']},
  {id: '7-fire', t0: 11.4, t1: 12.4, scene: 'shore', cam: cam(shot(0, 'INSERT', 'high', {h: FIRE, yaw: 10, elev: 50})), actors: [], tags: ['insert']},
  {id: '8-teach', t0: 12.4, t1: 15.0, scene: 'shore', cam: cam(shot(0, 'MCU', 'low', {h: JESUS_EYES, yaw: 28})), actors: actors(), subject: 'jesus', move: 'pushIn'},
  {id: '9-net', t0: 15.0, t1: 16.0, scene: 'shore', cam: cam(shot(0, 'INSERT', 'eye', {h: [-1.4, 0.4, 0.4], yaw: -20})), actors: [], tags: ['insert']},
];
