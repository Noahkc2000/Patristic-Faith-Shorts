/* A LAMP THAT LIGHTS THE ROOM (top-tier worlds, second pass, 2026-12-24, opt-in). ONE lamp list gives the 3D lights for
   the walls AND the light plans for the people, so the two cannot disagree. Until now a lamp lit only the people (the light
   plan) and a painted pool on the wall; the walls themselves stayed evenly bright.

     const room = lampRoom3({cam, t, lamps: [{at: [-0.5, 1.28, -2.4]}]});              // the FLAME's place, set metres
     <Stylized3DEnvironment light={{...light, ...room.light}} lights={room.lights}
       characters={[{id, pos, keyDir: room.keyAt(pos), render: (p) =>
         <Lit plan={room.planAt(pos)} at={at3(cam, pos)} shadow={false}><LampRig {...p} /></Lit>}]} />

   `room.light` turns the set's one big light away and leaves a low fill, so the light falls off from the flame.
   PLAIN WALLS ONLY (toon or matte set pieces). A painted wall (`kind="painted"`, every hero set) measures each light in
   three flat steps, so a flame draws rings on it: see the test sheet WorldsLampSheet and the hand-over before using it there.
   The first lamp throws shadows; ask for more with `shadow: true` (each costs six extra pictures a frame).
   Draw the lamp itself with the prop kit. Flicker is 3 % at most, seeded. */
import React from 'react';
import type {LightRig3D, V3} from '../Stylized3DEnvironment';
import {LIGHT_TYPES, flameFlick, pickPlan, type LightPlan} from './LightPlan';
import {at3, camBasis3, charKey3, lampPlans3, type CamLike} from './LightPlan3';

export type RoomLamp = {/** the flame, in the set's metres */ at: V3; kind?: 'lamp' | 'candle' | 'torch' | 'fire'; /** how many flames burn together here */ n?: number;
  /** moves only the LIGHT away from the flame, metres: a lamp in a wall niche needs about [0, 0.2, 0.4] or its wall gets only grazing light */ out?: V3;
  /** throws shadows (default: only the first lamp) */ shadow?: boolean};
/** how the light falls with distance, and how strong one oil lamp is (tuned by eye on a matte limestone wall: WorldsLampSheet) */
export const LAMP_DECAY = 1.2, LAMP_I = 9, LAMP_FLICKER = 0.03, LAMP_SHADE = 0.55;
export const lampPower = (l: RoomLamp, count = 1, base = LAMP_I) => { const T = LIGHT_TYPES[l.kind ?? 'lamp']; return (base * ((T.full ?? 0.5) / 0.5) * Math.sqrt(Math.max(1, l.n ?? 1))) / Math.sqrt(count); };
/** the share of the light left at `d` metres from the flame (1 at one metre) */
export const lampFall = (d: number, decay = LAMP_DECAY) => 1 / Math.pow(Math.max(0.2, d), decay);

/** One flame's light, as a set piece. The light sits 12 cm over the flame and ignores things nearer than 20 cm, so the lamp's own
    clay body does not black out the floor under it. */
export const LampLight3: React.FC<{at: V3; t: number; power?: number; color?: string; shadow?: boolean; seed?: number; out?: V3; decay?: number; /** how far its shadows reach, m */ reach?: number;
  /** how dark its shadows are, 0 to 1 (a flame's shadow is never black: the walls throw light back) */ shade?: number; /** dots along one side of its shadow map: fewer = a softer edge */ mapSize?: number}> =
  ({at, t, power = LAMP_I, color = LIGHT_TYPES.lamp.colour, shadow = false, seed = 1, out = [0, 0, 0], decay = LAMP_DECAY, reach = 14, shade = LAMP_SHADE, mapSize = 512}) => (
    <pointLight position={[at[0] + out[0], at[1] + 0.12 + out[1], at[2] + out[2]]} color={color} intensity={power * flameFlick(t, LAMP_FLICKER, seed)} decay={decay} castShadow={shadow}
      shadow-mapSize-width={mapSize} shadow-mapSize-height={mapSize} shadow-camera-near={0.2} shadow-camera-far={reach} shadow-bias={-0.004} shadow-normalBias={0.03} shadow-intensity={shade} />
  );

export type LampRoom = {/** spread over the set's own light settings */ light: Partial<React.ComponentProps<typeof LightRig3D>>; lights: React.ReactNode; plans: LightPlan[];
  /** the plan of the flame that lights this spot most (for <Lit plan>) */ planAt: (pos: V3, h?: number) => LightPlan; /** for Char3.keyDir: the way to that flame */ keyAt: (pos: V3) => V3; flames: V3[]};
export function lampRoom3(o: {cam: CamLike; lamps: RoomLamp[]; t: number; floor?: string; /** the low fill that is left in the far corners (1 = as tuned) */ fill?: number;
  /** colour of that fill from above and below */ sky?: string; ground?: string; /** one lamp's strength (default LAMP_I) and its fall-off (default LAMP_DECAY) */ power?: number; decay?: number;
  /** the set is PAINTED (`kind="painted"`): keep the old key light as the ruler that material measures a flame by (see the note below) */ painted?: boolean;
  /** how dark the flame's shadows are (default LAMP_SHADE) and the dots of its shadow map (default 512; fewer = softer) */ shade?: number; shadowMap?: number}): LampRoom {
  const n = o.lamps.length, plans = lampPlans3({cam: o.cam, t: o.t, floor: o.floor, lamps: o.lamps.map((l) => ({kind: l.kind ?? 'lamp', at: l.at, n: l.n}))});
  const planAt = (pos: V3, h = 1.75) => pickPlan(plans, at3(o.cam, pos, h)), f = camBasis3(o.cam).f, fl = Math.hypot(f[0], f[2]) || 1, power = Math.max(...o.lamps.map((l) => lampPower(l, n, o.power)));
  return {plans, planAt, keyAt: (pos) => charKey3(planAt(pos), pos, o.cam), flames: o.lamps.map((l) => l.at),
    // PLAIN walls: the old key light is switched off (strength 0), so only the flames and the low fill are left.
    // PAINTED walls: that material measures every light against the key light, so the key keeps the lamp's strength as a ruler and is
    // sent to the far side, where it mostly touches faces the camera cannot see (a side wall can still catch a little of it).
    light: {keyDir: [f[0] / fl, 0, f[2] / fl], keyColor: LIGHT_TYPES[o.lamps[0]?.kind ?? 'lamp'].colour, keyI: o.painted ? power : 0, shadows: false, flameShadows: true, sky: o.sky ?? '#8A7E86', ground: o.ground ?? '#8A6E58', fillI: 1.1 * (o.fill ?? 1)},
    lights: <>{o.lamps.map((l, i) => <LampLight3 key={i} at={l.at} out={l.out} t={o.t} seed={i + 1} decay={o.decay} power={lampPower(l, n, o.power)} color={LIGHT_TYPES[l.kind ?? 'lamp'].colour} shadow={l.shadow ?? i === 0} shade={o.shade} mapSize={o.shadowMap} />)}</>};
}
