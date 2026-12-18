/* Goliath v2 (pro-animation remake, 2026-12-18) — the planned coverage as shots.json for tools/qa_continuity.ts.
   World (metres): the Valley of Elah runs along x. Israel's camp on the LEFT (x < 0), the Philistines on the RIGHT.
   David meets Goliath with David screen-LEFT and Goliath screen-RIGHT in every shot (one screen direction, camera on the
   z < 0 side of the David→Goliath line = lineSide +1). Goliath's eyes ≈ 2.7 m (a very big man), David ≈ 1.5 m (a youth).
   Run:  npx tsx docs/goliath/make_shots.ts  &&  npx tsx tools/qa_continuity.ts docs/goliath/shots.json */
import * as fs from 'fs';
import {T} from '../../src/goliath/goliathTimes';
import {CUT1} from '../../src/goliath/GoliathScenes';
import {otsShot, shot} from '../../src/engine/camera/ShotPresets';
import type {ShotEntry} from '../../src/engine/camera/Continuity';
import type {V3} from '../../src/engine/camera/Lens';

const GOL: V3 = [6, 2.7, 0], GOL_CHEST: V3 = [6, 1.9, 0], DAV: V3 = [-6, 1.5, 0], DAV_CAMP: V3 = [-30, 1.5, 4];
const SAUL: V3 = [-30.4, 1.95, 5.2], BEARER: V3 = [4.8, 1.6, -0.6], SOLD: V3 = [-28, 1.6, 2];
const BROOK: V3 = [-14, 0.1, -2], CARD: V3 = [0, 1.5, -3];
const c = (k: {pos: V3; target: V3; fov: number; roll?: number}) => ({pos: k.pos, target: k.target, fov: k.fov, roll: k.roll});
const g = (o: Partial<{gazeAt: string | V3; vel: V3; off: boolean}> = {}) => ({id: 'goliath', head: GOL, gazeAt: o.gazeAt ?? 'camera', vel: o.vel, offscreen: o.off});
const d = (head: V3 = DAV, o: Partial<{gazeAt: string | V3; vel: V3; off: boolean}> = {}) => ({id: 'david', head, gazeAt: o.gazeAt ?? 'goliath', vel: o.vel, holy: true, offscreen: o.off});

const plan: ShotEntry[] = [
  {id: 'S1 hook', t0: 0, t1: CUT1, scene: 'elah', cam: c(shot(0, 'FS', 'worm', {h: GOL, yaw: 12})), actors: [g()], subject: 'goliath', tags: ['icon', 'address'], move: 'pushIn'},
  {id: 'S1b coat', t0: CUT1, t1: T.one1 - 0.05, scene: 'elah', cam: c(shot(0, 'INSERT', 'low', {h: GOL_CHEST, yaw: 18})), actors: [{id: 'coat', head: GOL_CHEST}], subject: 'coat', tags: ['insert'], move: 'pushIn'},
  {id: 'S2 flash-fwd', t0: T.one1 - 0.05, t1: T.helmet - 0.1, scene: 'elah', cam: c(shot(0, 'CU', 'eye', {h: GOL, yaw: -20})), actors: [g({gazeAt: DAV})], subject: 'goliath', move: 'pushIn'},
  {id: 'S3 ledger', t0: T.helmet - 0.1, t1: T.forty - 0.1, scene: 'elah', cam: c(shot(0, 'FS', 'eye', {h: GOL, yaw: 30, place: 'left'})), actors: [g()], subject: 'goliath', tags: ['address'], move: 'pushIn'},
  {id: 'S4 forty days', t0: T.forty - 0.1, t1: T.nobody - 0.1, scene: 'elah', cam: c(shot(0, 'WS', 'high', {h: GOL, yaw: 10})), actors: [g({gazeAt: DAV_CAMP, vel: [-0.8, 0, 0]}), {id: 'bearer', head: BEARER, gazeAt: DAV_CAMP, vel: [-0.8, 0, 0]}], subject: 'goliath', tags: ['establishing'], move: 'track'},
  {id: 'S5 nobody went', t0: T.nobody - 0.1, t1: T.then - 0.1, scene: 'camp', cam: c(shot(0, 'MS', 'eye', {h: SOLD, yaw: 35})), actors: [{id: 'soldiers', head: SOLD, gazeAt: GOL}], subject: 'soldiers', move: 'pushIn'},
  {id: 'S6 David arrives', t0: T.then - 0.1, t1: T.king - 0.1, scene: 'camp', cam: c(shot(0, 'FS', 'eye', {h: DAV_CAMP, yaw: 25})), actors: [d(DAV_CAMP, {gazeAt: SOLD, vel: [1.2, 0, 0]})], subject: 'david', move: 'track'},
  {id: 'S7 Saul armour', t0: T.king - 0.1, t1: T.took - 0.1, scene: 'camp', cam: c(shot(0, 'MS', 'low', {h: SAUL, yaw: 20})), actors: [{id: 'saul', head: SAUL, gazeAt: DAV_CAMP}, d([-30.25, 1.5, 3.7], {gazeAt: 'camera'})], subject: 'saul', move: 'pushIn'},
  {id: 'S7b lifts it off', t0: T.took - 0.1, t1: T.chose - 0.1, scene: 'camp', cam: c(shot(0, 'MCU', 'eye', {h: DAV_CAMP, yaw: -15})), actors: [d(DAV_CAMP, {gazeAt: 'camera'})], subject: 'david', tags: ['address'], move: 'pushIn'},
  {id: 'S8 five stones', t0: T.chose - 0.1, t1: T.scoffed - 0.1, scene: 'brook', cam: c(shot(0, 'INSERT', 'overhead', {h: BROOK})), actors: [], tags: ['insert', 'pov']},
  {id: 'S9 OTS David', t0: T.scoffed - 0.1, t1: T.but1 - 0.1, scene: 'elah', cam: c(otsShot(0, DAV, GOL, 1, {mm: 50, aimY: -0.2})), actors: [d(DAV, {off: true}), g({gazeAt: DAV})], subject: 'goliath', tags: ['ots'], move: 'pushIn'},
  {id: 'S10 sling', t0: T.but1 - 0.1, t1: T.best - 0.1, scene: 'elah', cam: c(shot(0, 'MS', 'low', {h: DAV, yaw: -30, place: 'left'})), actors: [d(DAV, {gazeAt: GOL})], subject: 'david', move: 'pushIn'},
  {id: 'S11 Judges 20:16', t0: T.best - 0.1, t1: T.all - 0.1, scene: 'card', cam: c(shot(0, 'INSERT', 'eye', {h: CARD, yaw: 0})), actors: [], tags: ['insert'], move: 'pushIn + the stone grazes the hair'},
  {id: 'S12 except here', t0: T.all - 0.1, t1: T.sank - 0.1, scene: 'elah', cam: c(shot(0, 'CU', 'low', {h: GOL, yaw: 5})), actors: [g({gazeAt: DAV})], subject: 'goliath', tags: ['address'], move: 'pushIn'},
  {id: 'S13 the hit', t0: T.sank - 0.1, t1: T.giant - 0.1, scene: 'elah', cam: c(shot(0, 'MCU', 'eye', {h: GOL, yaw: -38})), actors: [g({gazeAt: DAV})], subject: 'goliath', move: 'hold'},
  {id: 'S13b the fall', t0: T.giant - 0.1, t1: T.never - 0.1, scene: 'elah', cam: c(shot(0, 'FS', 'eye', {h: [6, 1.2, 0], yaw: 25, place: 'right'})), actors: [{id: 'goliath', head: [5.2, 1.0, 0] as V3, gazeAt: [4, 0, 0] as V3}], subject: 'goliath', move: 'hold (the fall is the move)'},
  {id: 'S14 never thanked', t0: T.never - 0.1, t1: T.already - 0.1, scene: 'elah', cam: c(shot(0, 'MCU', 'low', {h: DAV, yaw: -25})), actors: [d(DAV, {gazeAt: [-6, 8, 0]})], subject: 'david', move: 'pushIn'},
  {id: 'S15 already told him', t0: T.already - 0.1, t1: T.battle - 0.12, scene: 'elah', cam: c(shot(0, 'MS', 'low', {h: DAV, yaw: -32, place: 'left'})), actors: [d(DAV, {gazeAt: [-6, 9, 0]})], subject: 'david', move: 'arc'},   // far Goliath = background, not coverage
  {id: "S16 the battle is the Lord's", t0: T.battle - 0.12, t1: T.end, scene: 'elah', cam: c(shot(0, 'CU', 'low', {h: DAV, yaw: -12})), actors: [d(DAV, {gazeAt: [-6, 9, 0]})], subject: 'david', move: "slow push (6 %, holy), lands on Lord's, LoopWhip"},
];
fs.writeFileSync('docs/goliath/shots.json', JSON.stringify(plan, null, 1));
console.log('wrote docs/goliath/shots.json:', plan.length, 'shots');
