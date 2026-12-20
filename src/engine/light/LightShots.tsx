/* LightShots — three real places, each filmed twice from the same code: BEFORE (today's rig defaults) and AFTER
   (one light plan for the set and every figure). Ultra T21.
   0 the upper room by one lamp · 1 a Jerusalem street at noon · 2 the lake shore under the moon, with a fire
   Stills: npx remotion still LightShots out.png --props='{"shot":0,"after":true}' --gl=angle */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampstandStyle, LampRig} from '../Lampstand';
import {castPerson, castRig} from '../../characters/Casting';
import {HeroSetShot, presetFor, hourFor, angleOf, type HeroSetDef} from '../sets/HeroSet';
import {heroSet} from '../sets';
import type {Char3} from '../Stylized3DEnvironment';
import {figureLight, pickPlan, describeLight, type LightPlan} from './LightPlan';
import {lightPlan3, lampPlans3, at3, charKey3, type V3, type CamLike} from './LightPlan3';
import {Lit} from './LightKit';

const WHO = [castPerson({era: 'herodianJudea', sex: 'm', age: 34, seed: 31}), castPerson({era: 'herodianJudea', sex: 'f', age: 30, seed: 32}), castPerson({era: 'herodianJudea', sex: 'm', age: 56, seed: 33})];
type Cam = CamLike & {fov: number};
type Person3 = {pos: V3; who: number; flip?: boolean; shade?: boolean};
const sy = (z: number) => (z >= 6.5 ? 0.91 : Math.max(-0.5, 0.14 * z)), sh = (x: number, z: number): V3 => [x, sy(z), z];      // the shore's own ground height
type Shot = {id: string; title: string; note: string; set: string; hour: 'lamp' | 'noon' | 'night' | 'dawn'; cam: Cam; people: Person3[];
  /** the light(s): the set's key, and / or a flame at a place */ flame?: {kind: 'lamp' | 'fire'; at: V3; draw?: boolean}; /** how much of the dimming is drawn (see <Lit dim>) */ dim?: number; /** a room with several lamps */ lamps?: V3[]; useKey?: 'sun' | 'moon'; floor: string};

const yOf = (set: string, spot: string) => (heroSet(set).spots as Record<string, V3>)[spot][1];
export const LIGHT_SHOTS: Shot[] = [
  {id: 'room', title: 'The upper room, six oil lamps', note: 'each person takes the light side of the lamp nearest to them', set: 'upperRoom', hour: 'lamp', floor: '#B89A6E', dim: 0.45,
    cam: {pos: [0.7, 1.45, 3.3], target: [1.15, 1.0, -3.2], fov: 50},
    lamps: [[2.6, 1.36, -3.5], [-2.6, 1.36, -3.5], [-1.2, 1.5, -3.85], [-2.95, 1.5, 0.3], [2.95, 1.5, -1.9], [2.95, 1.5, 0.6]],
    people: [{pos: [2.05, 0, -3.0], who: 0, flip: true}, {pos: [1.05, 0, -2.75], who: 1}, {pos: [-0.1, 0, -2.5], who: 2}]},
  {id: 'street', title: 'A street in Jerusalem, noon', note: 'two people in the sun, one in the shade of the shops', set: 'cityStreet', hour: 'noon', floor: '#D8C8A0',
    cam: {pos: [-0.7, 1.25, 12.2], target: [0.3, yOf('cityStreet', 'low') + 1.0, 4], fov: 46}, useKey: 'sun',
    people: [{pos: [0.6, yOf('cityStreet', 'low'), 4.6], who: 0}, {pos: [-0.9, yOf('cityStreet', 'low'), 5.4], who: 1, flip: true}, {pos: [1.2, yOf('cityStreet', 'low'), 5.6], who: 2, flip: true, shade: true}]},
  {id: 'shore', title: 'The lake shore, full moon and a fire', note: 'the fire lights each person from its own side; shadows run away from it', set: 'galileeShore', hour: 'night', floor: '#3E4658',
    cam: {pos: [2.75, 2.25, 6.3], target: [2.05, 0.95, 1.6], fov: 58}, useKey: 'moon', flame: {kind: 'fire', at: [2.4, sy(1.7) + 0.25, 1.7], draw: true},
    people: [{pos: sh(1.3, 1.9), who: 0}, {pos: sh(2.15, 0.2), who: 1, flip: true}, {pos: sh(3.0, 2.5), who: 2, flip: true}]},
  {id: 'lake', title: 'The lake shore, noon', note: 'the same shore by day: open water and sky', set: 'galileeShore', hour: 'noon', floor: '#C8B890',
    cam: {pos: [2.75, 2.0, 6.3], target: [1.6, 1.75, -2], fov: 58}, useKey: 'sun',
    people: [{pos: sh(1.3, 1.9), who: 0}, {pos: sh(2.5, 1.2), who: 1, flip: true}]},
];

/** a small charcoal fire, drawn as a 2D thing standing on the 3D floor */
const FireArt: React.FC<{x: number; y: number; scale: number; t: number}> = ({x, y, scale, t}) => { const k = scale * 400, f = (i: number) => 0.8 + 0.2 * Math.sin(t * (7 + i * 2.3) + i * 1.7);
  return (
    <g>
      <defs><radialGradient id="fireglow"><stop offset="0" stopColor="#FFB060" stopOpacity="0.5" /><stop offset="1" stopColor="#FF9440" stopOpacity="0" /></radialGradient></defs>
      <ellipse cx={x} cy={y - 0.1 * k} rx={1.5 * k} ry={0.75 * k} fill="url(#fireglow)" />
      {[-0.16, 0.02, 0.17].map((dx, i) => <rect key={i} x={x + dx * k - 0.12 * k} y={y - 0.05 * k} width={0.26 * k} height={0.06 * k} rx={0.03 * k} fill="#2A1A12" transform={`rotate(${[-14, 6, 18][i]} ${x + dx * k} ${y})`} />)}
      {[-0.1, 0.03, 0.13].map((dx, i) => <path key={i} d={`M ${x + (dx - 0.07) * k} ${y - 0.04 * k} Q ${x + (dx - 0.05) * k} ${y - 0.2 * k * f(i)} ${x + dx * k} ${y - 0.36 * k * f(i)} Q ${x + (dx + 0.06) * k} ${y - 0.18 * k * f(i)} ${x + (dx + 0.07) * k} ${y - 0.04 * k} Z`} fill={i === 1 ? '#FFD27A' : '#FF9A3C'} opacity={0.92} />)}
    </g>
  ); };

export const LightShots: React.FC<{shot?: number; after?: boolean; label?: boolean}> = ({shot = 0, after = true, label = true}) => {
  const frame = useCurrentFrame(), t = frame / 30, S = LIGHT_SHOTS[Math.max(0, Math.min(LIGHT_SHOTS.length - 1, shot))];
  const def: HeroSetDef = heroSet(S.set);
  const P = presetFor(def, hourFor(def, angleOf(def, 0), S.hour));
  const plans: LightPlan[] = [];
  if (S.useKey) plans.push(lightPlan3({cam: S.cam, key: P.keyDir, kind: S.useKey, floor: S.floor, t}));
  if (S.lamps) plans.push(...lampPlans3({cam: S.cam, lamps: S.lamps.map((at) => ({kind: 'lamp' as const, at})), floor: S.floor, t}));
  if (S.flame) plans.push(lightPlan3({cam: S.cam, lamp: {kind: S.flame.kind, at: S.flame.at}, floor: S.floor, t}));
  const chars: Char3[] = S.people.map((q, i) => {
    const at = at3(S.cam, q.pos), plan = pickPlan(plans, at), rig = {...castRig(WHO[q.who]), t, seed: 40 + i * 7, flip: q.flip, pose: 'idle' as const, darts: false, blinks: false, life: {blink: 0}};
    return {id: 'p' + i, pos: q.pos, ...(after ? {keyDir: charKey3(plan, q.pos, S.cam, P.keyDir)} : {}),
      render: (p) => <LampstandStyle>{after ? <Lit plan={plan} at={at} shadow={false} shade={q.shade} dim={S.dim ?? true}><LampRig {...rig} {...p} shadow={false} /></Lit> : <LampRig {...rig} {...p} shadow={false} />}</LampstandStyle>};
  });
  if (S.flame?.draw) chars.push({id: 'fire', pos: [S.flame.at[0], S.flame.at[1] - 0.25, S.flame.at[2]], noShadow: true, render: (p) => <FireArt {...p} t={t} />});
  const lines = after ? S.people.map((q, i) => { const at = at3(S.cam, q.pos), plan = pickPlan(plans, at), l = figureLight(plan, at, {cast: false, shade: q.shade}); return `person ${i + 1}: ${q.shade ? 'in shade' : plan.type.name}, ${l.side} light, ${((1 - (1 - l.level) * (S.dim ?? 1)) * 100).toFixed(0)} % bright, shadow side ${(l.rig.formDepth * 100).toFixed(0)} % darker, ${l.rig.rim ? 'rim' : 'no rim'}${l.dist ? `, ${l.dist.toFixed(1)} m from the flame` : ''}`; }) : ['every figure: the same fixed light, the same brightness, a rim from the upper left'];
  return (
    <AbsoluteFill>
      <HeroSetShot def={def} angle={0} hour={S.hour} t={t} camera={S.cam} characters={chars} />
      {label && <div style={{position: 'absolute', left: 36, right: 170, bottom: 440, fontFamily: 'Montserrat, sans-serif', color: '#FFFFFF', textShadow: '0 2px 6px #000, 0 0 3px #000'}}>
        <div style={{fontSize: 40, fontWeight: 800}}>{after ? 'AFTER: one light plan' : 'BEFORE: today'}</div>
        <div style={{fontSize: 26, fontWeight: 700}}>{S.title}</div>
        <div style={{fontSize: 20, fontWeight: 600}}>{S.note}</div>
        {after && plans.slice(0, 2).map((p, i) => <div key={i} style={{fontSize: 17, fontWeight: 600}}>{describeLight(p)}</div>)}
        {lines.map((l, i) => <div key={'l' + i} style={{fontSize: 17, fontWeight: 600}}>{l}</div>)}
      </div>}
    </AbsoluteFill>
  );
};
