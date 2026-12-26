/* STAGE 7 (turned views, 2026-12-26): the seven test people. Each differs in what a turn has to draw: a beard, a head
   cloth, long loose hair, a child's round head, a bald crown with a long beard, bare arms and legs, and Christ.
   Used by the stage 7 sheets and clips only. No video imports this file. */
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027} from '../../characters/Casting';
import {CHRIST} from '../../characters/cast';
import {lampLook} from '../../engine/Lampstand';

export type TurnPerson = {id: string; name: string; rig: {look: Look; build?: number; age?: number; heightK?: number; headW?: number}; holy?: boolean; seed: number};

const cast = (spec: Parameters<typeof castPerson>[0]) => castRig2027(castPerson(spec));
const J = 'herodianJudea' as const;
const man = cast({era: J, sex: 'm', age: 38, seed: 42});
const veil = cast({era: J, sex: 'f', age: 30, seed: 19});
const hair0 = cast({era: J, sex: 'f', age: 26, seed: 3, indoors: true});
const child = cast({era: J, sex: 'm', age: 8, seed: 7});
const old = cast({era: J, sex: 'm', age: 72, seed: 7});
const bare0 = cast({era: J, sex: 'm', age: 28, seed: 3, role: 'fisherman'});
const cloth = cast({era: J, sex: 'm', age: 38, seed: 31});
const girl = cast({era: J, sex: 'f', age: 9, seed: 11});

export const TURN_PEOPLE: TurnPerson[] = [
  {id: 'man', name: 'a bearded man, long robe', rig: man, seed: 5},
  {id: 'veil', name: 'a woman, head covered', rig: veil, seed: 8},
  // at home, her head uncovered: long loose hair
  {id: 'hair', name: 'a woman, long loose hair', rig: {...hair0, look: {...hair0.look, head: undefined, hairStyle: 'womanLong'}}, seed: 11},
  {id: 'child', name: 'a boy of eight', rig: child, seed: 14},
  {id: 'old', name: 'an old man', rig: old, seed: 17},
  {id: 'bare', name: 'a fisherman, bare arms and legs', rig: {...bare0, look: {...bare0.look, sleeves: 'bare'}}, seed: 20},
  {id: 'christ', name: 'Christ', rig: {look: lampLook(CHRIST)}, holy: true, seed: 23},
];
/** two more for the crowd and the back views */
export const TURN_EXTRA: TurnPerson[] = [
  {id: 'cloth', name: 'a man, head cloth', rig: cloth, seed: 26},
  {id: 'girl', name: 'a girl of nine, a braid', rig: girl, seed: 29},
];
export const turnPerson = (id: string): TurnPerson => [...TURN_PEOPLE, ...TURN_EXTRA].find((p) => p.id === id) ?? TURN_PEOPLE[0];
export const TURN_ANGLES = [0, 30, 60, 90, 120, 150, 180];
