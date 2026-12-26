/* THE SIX "WAS / NOW" SHOTS OF STAGE 6 (backgrounds, objects and every shot, 2026-12-26). Test comps only: used by no
   video. Each one rebuilds one of the worst shots the pass over every finished video found, with the opt-in pieces of
   stage 6, so the old frame and the new one can be laid side by side (out/characters/stage6/sheets/).

     cana_fill       cana 0:21.7      water poured into a stone jar: a tipped jar, a stream that narrows, a ring, the level
     night_room      nicholas 0:19.9  the room at night: a lamp in a real niche, things at the walls, the man clear of them
     king_dawn       daniel80 0:29.3  the king at the den at first light: the Persian crown, a wall, the sealed stone
     furnace_fire    furnace 0:23.4   the furnace: fire that rises, smoke, floors that do not flicker
     elah_two        goliath 0:36.0   Goliath and his shield-bearer, both whole: bronze cap, round shield, the Philistine band
     steward_bowl    cana 0:23.7      the master of the feast with a drinking bowl that can be SEEN in his hand

   People: 2027 people, each cast with its own seed. No holy figure is in any of the six. Every camera is a stage 5 recipe
   (a held frame) and its own check is printed by `npx tsx src/sheets/stage6/qa_stage6.ts`. The light kit's soft edge
   (`edge` on <Lit>, an existing opt-in) is ON in all six, and that is written on every sheet. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Cam3, V3, Char3} from '../../engine/Stylized3DEnvironment';
import {LampRig, LampstandStyle} from '../../engine/Lampstand';
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027, type CastSpec} from '../../characters/Casting';
import {routePlace3} from '../../engine/motion/WalkPlace3';
import {HeroSetShot} from '../../engine/sets/HeroSet';
import {Lit} from '../../engine/light/LightKit';
import {at3, charKey3, lightPlan3} from '../../engine/light/LightPlan3';
import {lockOff, type Recipe, type Subject} from '../../engine/camera/Recipes';
import {frameExact} from '../../engine/camera/CameraStd';
import {rigProps} from '../../engine/hands/TwoHands';
import {heldKit, propChar3, type HeldKit} from '../../props/kit/PropKit';
import {fillAt, pourAt, smokeAt} from '../../engine/physics/WorldMotion';
import {LiquidTop, PourArt, RisingFire, SmokeArt, SplashArt} from '../../engine/world/WorldFx';
import {FURNACE, NIGHT, NIGHT_LAMP, STAGE6_PLACE, type Stage6PlaceId} from './Stage6Place';

export type Stage6Shot = 'cana_fill' | 'night_room' | 'king_dawn' | 'furnace_fire' | 'elah_two' | 'steward_bowl';
export const STAGE6_FPS = 30;

/* ------------------------------------------------------------------------------------------------ the people */
type Body = ReturnType<typeof castRig2027>;
const cast = (spec: CastSpec, over: Partial<Look> = {}, more: Partial<Body> = {}): Body => {
  const r = castRig2027(castPerson(spec));
  return {...r, ...more, look: {...r.look, ...over, face: {...r.look.face, ...(over.face ?? {})}}};
};
const PLAIN = {stripes: undefined, himation: undefined, tassels: undefined, gammadia: undefined} as const;
const J = {era: 'herodianJudea', people: 'israelite'} as const;
/** Cana: a servant of the house (John 2:5, 7) and the master of the feast (2:8-9) */
const POURER = cast({...J, sex: 'm', age: 24, role: 'servant', seed: 8601}, {...PLAIN, short: true, hairStyle: 'short', head: 'none', belt: '#4A2E1A', robe: '#B08A56', robeShade: '#8A693C', sleeveColor: '#B08A56', feet: '#6A4A2E'});
const STEWARD = cast({...J, sex: 'm', age: 58, cls: 'wealthy', role: 'official', seed: 8603}, {short: undefined, sleeves: 'normal', robe: '#E4D8BC', robeShade: '#C0B292', sleeveColor: '#E4D8BC', himation: '#6A3B52', feet: '#6A4A2E'});
/** Patara in Lycia, about AD 280: a father who has lost his money (the Life of Nicholas) */
const FATHER = cast({era: 'earlyChurch', people: 'greek', sex: 'm', age: 61, cls: 'poor', seed: 8604}, {...PLAIN, short: undefined, sleeves: 'normal', robe: '#8A6E52', robeShade: '#6A523A', sleeveColor: '#8A6E52', feet: '#5A4028'});
/** Darius at the den (Daniel 6:19): a Persian king, the crown of stepped battlements, a long purple robe */
const KING = cast({era: 'persian', people: 'persian', sex: 'm', age: 62, cls: 'elite', seed: 8605}, {...PLAIN, short: undefined, sleeves: 'normal', robe: '#5C2E70', robeShade: '#431F54', sleeveColor: '#5C2E70', belt: '#C9A227', head: 'persianCrown', headColor: '#D8A83A', feet: '#3A2A1C'});
/** two of the king of Babylon's soldiers (Daniel 3:20) */
const B = {era: 'babylonExile', people: 'mesopotamian'} as const;
const SOLDIER_A = cast({...B, sex: 'm', age: 29, seed: 8606}, {...PLAIN, short: true, sleeves: 'bare', head: 'band', headColor: '#7A2E22', headBand: '#7A2E22', belt: '#3A2618', robe: '#7C5A3A', robeShade: '#5E4228', sleeveColor: '#7C5A3A', feet: '#4A3220'});
const SOLDIER_B = cast({...B, sex: 'm', age: 41, seed: 8607}, {...PLAIN, short: true, sleeves: 'bare', head: 'band', headColor: '#2E4A6A', headBand: '#2E4A6A', belt: '#3A2618', robe: '#8E7450', robeShade: '#6E5838', sleeveColor: '#8E7450', feet: '#4A3220'});
/** the Valley of Elah (1 Samuel 17:4-7): the Philistine champion in a bronze helmet and a coat of scales, and his shield-bearer */
const P = {era: 'unitedMonarchy', people: 'greek'} as const;   // the Philistines came from the Aegean: our choice of faces, grade C
const GOLIATH = cast({...P, sex: 'm', age: 34, seed: 8608}, {...PLAIN, short: true, sleeves: 'bare', robe: '#8E2A22', robeShade: '#6A1C16', sleeveColor: '#8E2A22', armor: 'scale', helm: 'bronze', greaves: '#B8833A', belt: '#4A2E1A', feet: '#4A2E1A', beard: 'none', hairStyle: 'short', head: 'none'}, {heightK: 1.3, build: 1.1});
const BEARER = cast({...P, sex: 'm', age: 23, seed: 8609}, {...PLAIN, short: true, sleeves: 'bare', robe: '#7A4A2E', robeShade: '#5C3620', sleeveColor: '#7A4A2E', belt: '#3A2618', feet: '#4A2E1A', beard: 'none', hairStyle: 'short', head: 'featherBand'});

/** every kit object a person holds in these shots, with the options it is held with: read by the shots and by the check */
export const STAGE6_HELD: Record<string, {id: string; o: (t: number) => {t: number; seed: number; side: 'l' | 'r'; at: [number, number]; tilt?: number}}> = {
  cana_fill: {id: 'jug', o: (t) => ({t, seed: 5, side: 'l', at: [-214, -366], tilt: -62})},
  elah_two: {id: 'roundShield', o: (t) => ({t, seed: 2, side: 'l', at: [-186, -272]})},
  steward_bowl: {id: 'drinkingBowl', o: (t) => ({t, seed: 2, side: 'r', at: [150, -384]})},
};
/** hands that hang at rest, thumbs toward the body (the stage 2 values) */
const HANG = {hands: {l: [-104, -232] as [number, number], r: [103, -228] as [number, number]}, trueHand: {l: {kind: 'relaxed' as const, roll: 30}, r: {kind: 'relaxed' as const, roll: 30}}};
const tall = (b: {heightK?: number}) => ({h: 1.92 * (b.heightK ?? 1), eye: 1.5 * (b.heightK ?? 1)});

/* ------------------------------------------------------------------------------------------------ light */
type Light = (cam: Cam3, pos: V3, body: React.ReactNode, t: number) => React.ReactNode;
/** the light kit's soft edge (`edge` on <Lit>, an opt-in of 2026-12-21) is ON in all six shots: without it the shade on a sleeve or a cheek has a stepped edge
 *  at this size (the pass found that fault in three finished videos). Every sheet says so. */
const EDGE = 2;
const sun = (key: V3): Light => (cam, pos, body) => <Lit plan={lightPlan3({cam, key, kind: 'sun'})} at={at3(cam, pos)} shadow={false} dim={0.35} edge={EDGE}>{body}</Lit>;
const lamp = (at: V3, n = 1): Light => (cam, pos, body, t) => <Lit plan={lightPlan3({cam, lamp: {kind: 'lamp', at, n}, t})} at={at3(cam, pos)} shadow={false} dim={0.5} edge={EDGE}>{body}</Lit>;

/* ------------------------------------------------------------------------------------------------ a person, with or without a kit object */
type Thing3 = {id: string; pos: (t: number) => V3; draw: (t: number, cam: Cam3) => React.ReactNode; person?: boolean; flat?: boolean};
type RigSay = {hands?: {l?: [number, number]; r?: [number, number]}; trueHand?: Record<string, unknown>; elbows?: Record<string, unknown>} & Record<string, unknown>;
const person = (id: string, body: Body, pos: V3, seed: number, light: Light, rig: (t: number) => RigSay = () => HANG, kit?: (t: number) => HeldKit | null): Thing3 => ({
  id, pos: () => pos, person: true, draw: (t, cam) => {
    const c = routePlace3(cam, () => pos)(0), hk = kit ? kit(t) : null, say = rig(t);
    const hands = {...HANG.hands, ...(say.hands ?? {})}, trueHand = {...HANG.trueHand, ...(say.trueHand ?? {})} as never;
    // `life.groundShadow: false`: the rig's own faint ellipse under the feet is left out. Inside <Lit> it came out PALER than the floor
    // (the pale oval the fresh eyes of stage 5 named); the 3D floor already draws each person's shadow
    const base = {...body, t, seed, pose: 'idle' as const, autoPose: false, weight: false, shadow: false, life: {groundShadow: false}, ...say, hands, trueHand};
    // a thing held in BOTH hands is drawn between the body and the arms (as <KitHeld> does)
    if (hk && hk.between) return light(cam, pos, <g transform={`translate(${c.x.toFixed(2)} ${c.y.toFixed(2)}) scale(${c.scale.toFixed(5)})`}><LampRig {...base} x={0} y={0} scale={1} layer="body" />{hk.between}<LampRig {...base} x={0} y={0} scale={1} {...rigProps(hk.plan)} layer="arms" feetHidden /></g>, t);
    // a thing in ONE hand: that hand, its shape and its elbow come from the hand plan; the free hand stays as the shot says
    let hand: Record<string, unknown> = {};
    if (hk) {
      const rp = rigProps(hk.plan) as {hands: Record<string, unknown>; trueHand: Record<string, unknown>; elbows?: Record<string, unknown>; palmOut?: unknown}, sd = hk.side;
      hand = {hands: {...hands, [sd]: rp.hands[sd]}, trueHand: {...(trueHand as Record<string, unknown>), [sd]: rp.trueHand[sd]},
        elbows: {...(say.elbows ?? {}), ...(rp.elbows && rp.elbows[sd] ? {[sd]: rp.elbows[sd]} : {})}, ...(rp.palmOut ? {palmOut: rp.palmOut} : {}), hold: hk.hold, ...(hk.holdOver ? {holdOver: hk.holdOver} : {})};
    }
    return light(cam, pos, <LampRig {...base} x={c.x} y={c.y} scale={c.scale} {...hand} />, t);
  }});
/** a kit object on the floor (or on a top), through the same camera */
const thing = (id: string, kitId: string, pos: V3, o: Record<string, unknown> = {}): Thing3 => {
  const ch = propChar3(kitId, pos, {exact: true, key: id, ...o});
  return {id, pos: () => pos, draw: (_t, cam) => { const c = routePlace3(cam, () => pos)(0); return ch.render({x: c.x, y: c.y, scale: c.scale}); }};
};

/* ------------------------------------------------------------------------------------------------ the shots */
type Shot = {dur: number; place: Stage6PlaceId; hour: 'golden' | 'noon' | 'night' | 'dawn'; recipe: Recipe; things: Thing3[]; title: string; /** the second the sheet's still is taken at */ still: number; lamp?: V3; shapeShadows?: boolean; was: string};
const held = (id: string, target: V3, H: number, eyeY: number, yaw: number, elev: number, subject: Subject, why: string, dur: number): Recipe =>
  lockOff({t0: 0, t1: dur, cam: frameExact(0, target, H, eyeY, yaw, elev, 34), subject, id, why, holy: false});

function build(): Record<Stage6Shot, Shot> {
  /* ---- A. water into the stone jar (John 2:7) */
  const SUN_C: V3 = [0.5, 0.62, 0.6], cSun = sun(SUN_C);
  const A_P: V3 = [0.46, 0, 0], JUG_AT = STAGE6_HELD.cana_fill.o(0).at, TILT = STAGE6_HELD.cana_fill.o(0).tilt ?? 0;
  // the jug's lip in the pourer's own units. The jug is 52 x 84 (13 x 21 cm), held at its handle ([0.46, 0.66] on the card); its
  // handle is on the right of the drawing, so in the left hand it tips AWAY from the hand, to the left
  const rad = (TILT * Math.PI) / 180, lx = -0.26 * 52 - 0.46 * 52, ly = -84 + 0.66 * 84;
  // LIP_FIX: measured on the full-size still after the second fresh look ("the water starts in the air"): the kit draws the jug at the hand's SOLVED
  // place, which sits 4 units left of and 14 units above the planned grip point in this pose. A shot that pours from a held thing must measure this.
  const LIP_FIX: [number, number] = [-4, -14];
  const LIP: [number, number] = [JUG_AT[0] + lx * Math.cos(rad) - ly * Math.sin(rad) + LIP_FIX[0], JUG_AT[1] + lx * Math.sin(rad) + ly * Math.cos(rad) + LIP_FIX[1]];
  const A_JAR: V3 = [A_P[0] + (LIP[0] - 44) / 400, 0, 0];                               // the jar stands so that the stream lands a little inside its near rim
  const POUR = {t0: 0.5, t1: 4.6}, MOUTH_Y = -288, MOUTH_RX = 80;
  const level = (t: number) => fillAt(t, {...POUR, delay: 0.2, flow: 0.5, radius: 17, level0: 62.2, brim: 64});
  const topY = (t: number) => MOUTH_Y + 4 + (64 - level(t).level) * 4;                    // units: 4 under the rim when full
  const pour = (t: number) => pourAt(t, {lip: LIP, toY: topY(t), ...POUR, speed: 150, angle: 22, dir: -1, w0: 17, seed: 4});
  const pourer = person('pourer', POURER, A_P, 8601, cSun, () => ({turn: -0.8, lookX: -1, lookY: 1, pitch: 0.75, hands: {r: [103, -228]}, trueHand: {r: {kind: 'relaxed', roll: 30}}}), (t) => heldKit('jug', STAGE6_HELD.cana_fill.o(t)));
  const fillJar = thing('fillJar', 'stoneJar', A_JAR);
  const water: Thing3 = {id: 'water', pos: () => [A_JAR[0], 0, 0.08], flat: true, draw: (t, cam) => {
    const cj = routePlace3(cam, () => A_JAR)(0), cp = routePlace3(cam, () => A_P)(0), now = pour(t), k = cj.scale, y = cj.y + topY(t) * k;
    const jx = (cp.x + now.landX * cp.scale - cj.x) / k;                                     // where the stream lands, in the stone jar's own units
    return (
      <g>
        <clipPath id="s6mouth"><ellipse cx={cj.x} cy={cj.y + MOUTH_Y * k} rx={MOUTH_RX * k} ry={17 * k} /></clipPath>
        <g clipPath="url(#s6mouth)"><LiquidTop cx={cj.x} y={y} rx={MOUTH_RX - 5} ry={15} k={k} kind="water" /></g>
        <SplashArt x={cj.x + jx * k} y={y} k={k} since={t - now.tLand} running={now.landing} stopped={t > now.tDry ? now.tDry - now.tLand : undefined} size={13} rx={Math.max(14, MOUTH_RX - 8 - Math.abs(jx))} ry={9} kind="water" seed={3} />
        <PourArt now={now} x={cp.x} y={cp.y} k={cp.scale} kind="water" />
      </g>
    );
  }};
  const rA = held('cana_fill', [0.12, 1.5, 0], 3.25, 545, 8, 4, {feet: () => A_P, name: 'the servant who pours', holy: false, halfW: 0.3, ...tall(POURER)},
    'The servants fill the jars to the brim: we hold still so the water is the only thing that moves.', 6);

  /* ---- B. the room at night */
  const F_AT: V3 = [-0.1, 0, -0.75], nLamp = lamp(NIGHT_LAMP, 2);
  const father = person('father', FATHER, F_AT, 8604, nLamp, () => ({turn: -0.85, lookX: -1, lookY: 1, pitch: 0.8}));
  const rB = held('night_room', [-0.2, 1.5 * (FATHER.heightK ?? 1), -0.75], 3.15, 560, 0, 3, {feet: () => F_AT, name: 'the father', holy: false, ...tall(FATHER)},
    'The father has woken and sees what lies on his floor: the room is still, so we are still.', 5);

  /* ---- C. the king at the den at first light */
  const SUN_D: V3 = [0.7, 0.3, 0.45], dSun = sun(SUN_D), K_AT: V3 = [-0.2, 0, -0.4];
  const king = person('king', KING, K_AT, 8605, dSun, () => ({turn: 0.8, lookX: 1, lookY: 1, pitch: 0.8, hands: {l: [-100, -236], r: [172, -258]}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: {kind: 'open', roll: 20}}}));
  const rC = held('king_dawn', [0.2, 1.5, -0.5], 3.4, 600, 0, 3, {feet: () => K_AT, name: 'the king', holy: false, halfW: 0.3, ...tall(KING)},
    'At first light the king has come to the sealed stone: we wait with him for an answer, so the camera does not move.', 5);

  /* ---- D. the furnace */
  const SUN_F: V3 = [-0.45, 0.8, 0.4], fSun = sun(SUN_F), S1: V3 = [-0.8, 0, 0.55], S2: V3 = [0.8, 0, 0.8];
  const sold1 = person('soldier1', SOLDIER_A, S1, 8606, fSun, () => ({turn: -0.6, lookX: -0.7, lookY: 0.3, pitch: 0.3, expression: 'afraid', hands: {l: [-104, -232], r: [126, -560]}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: {kind: 'open', roll: 0}}, elbows: {r: [158, -440]}}));
  const sold2 = person('soldier2', SOLDIER_B, S2, 8607, fSun, () => ({turn: 0.6, lookX: 0.7, lookY: 0.3, pitch: 0.3, expression: 'afraid', hands: {l: [-126, -560], r: [103, -228]}, trueHand: {l: {kind: 'open', roll: 0}, r: {kind: 'relaxed', roll: 30}}, elbows: {l: [-158, -440]}}));
  const fire: Thing3 = {id: 'fire', pos: () => FURNACE.mouth, flat: true, draw: (t, cam) => {
    const c = routePlace3(cam, () => FURNACE.mouth)(0);
    return (
      <g>
        <SmokeArt x={c.x} y={c.y - 700 * c.scale} k={c.scale} puffs={smokeAt(t + 4, {rise: 360, wind: 26, w0: 90, rate: 4, life: 3.4, seed: 6})} color="#8E8378" shade="#6A6058" o={0.85} />
        <RisingFire id="s6fire" x={c.x} y={c.y} k={c.scale} t={t} w={520} h={760} n={6} seed={7} hold={3} heat={1.2} sparks={10} glow={false} fuel="logs" />
      </g>
    );
  }};
  const rD = held('furnace_fire', [0, 1.5, 0.6], 4.5, 640, 0, 2, {feet: () => S1, name: 'the soldiers', holy: false, halfW: 0.3, h: 1.92, eye: 1.5},
    'The furnace is heated seven times over: the fire is the thing that moves, so the frame is held.', 5);

  /* ---- E. Goliath and his shield-bearer */
  const SUN_E: V3 = [-0.45, 0.8, 0.4], eSun = sun(SUN_E), G_AT: V3 = [0.42, 0, 0], B_AT: V3 = [-0.42, 0, 0.55];
  const goliath = person('goliath', GOLIATH, G_AT, 8608, eSun, () => ({turn: -0.2, lookX: -0.2, hands: {l: [-122, -214], r: [120, -210]}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}}}));
  const bearer = person('bearer', BEARER, B_AT, 8609, eSun, () => ({turn: 0.1, lookX: 0.1, hands: {r: [103, -228]}, trueHand: {r: {kind: 'relaxed', roll: 30}}}), (t) => heldKit('roundShield', STAGE6_HELD.elah_two.o(t)));
  const rE = held('elah_two', [-0.1, 1.5, 0.2], 4.7, 720, 0, -3, {feet: () => G_AT, name: 'Goliath', holy: false, ...tall(GOLIATH)},
    'The champion stands in the valley with his shield-bearer before him: both are shown whole, from a little below, so his size is felt.', 5);

  /* ---- F. the master of the feast and the bowl */
  const ST_AT: V3 = [1.6, 0, -0.4];

  const steward = person('steward', STEWARD, ST_AT, 8603, cSun, () => ({turn: 0.5, lookX: 1, lookY: 1, pitch: 0.6, hands: {l: [-100, -236]}, trueHand: {l: {kind: 'relaxed', roll: 30}}}), (t) => heldKit('drinkingBowl', STAGE6_HELD.steward_bowl.o(t)));
  const rF = held('steward_bowl', [1.73, 1.5 * (STEWARD.heightK ?? 1), -0.4], 1.8, 604, 0, 2, {feet: () => ST_AT, name: 'the master of the feast', holy: false, halfW: 0.26, ...tall(STEWARD)},
    'The master of the feast looks at what is in the bowl before he tastes: a held frame from head to thigh, the bowl beside him.', 4);

  return {
    cana_fill: {dur: 6, place: 'cana', hour: 'golden', recipe: rA, things: [fillJar, pourer, water], title: 'WATER INTO THE JAR', still: 2.6, was: 'cana 0:21.7'},
    night_room: {dur: 5, place: 'night', hour: 'night', recipe: rB, lamp: NIGHT_LAMP, title: 'THE ROOM AT NIGHT', still: 1.5, was: 'nicholas 0:19.9',
      things: [thing('storeJar', 'storageJar', [-1.08, 0, NIGHT.wallZ + 0.5], {dim: 0.5}), thing('waterJar', 'waterJar', [0.62, 0, NIGHT.wallZ + 0.42], {dim: 0.56}), father, thing('bag', 'purse', [-0.72, 0, -0.38], {dim: 0.12, lean: 12})]},
    king_dawn: {dur: 5, place: 'dawn', hour: 'dawn', recipe: rC, things: [king], title: 'THE KING AT DAWN', still: 1.5, shapeShadows: true, was: 'daniel80 0:29.3'},
    furnace_fire: {dur: 5, place: 'furnace', hour: 'noon', recipe: rD, things: [fire, sold1, sold2], title: 'THE FURNACE', still: 2.0, was: 'furnace 0:23.4'},
    elah_two: {dur: 5, place: 'elah', hour: 'noon', recipe: rE, things: [goliath, bearer], title: 'GOLIATH AND HIS SHIELD-BEARER', still: 1.5, shapeShadows: true, was: 'goliath 0:36.0'},
    steward_bowl: {dur: 4, place: 'cana', hour: 'golden', recipe: rF, things: [steward], title: 'THE BOWL IN THE HAND', still: 1.5, was: 'cana 0:23.7'},
  };
}
export const STAGE6_SHOTS = build();
export const stage6Frames = (shot: Stage6Shot) => Math.round(STAGE6_SHOTS[shot].dur * STAGE6_FPS);
/** every shot's camera recipe checked by itself (numbers only): `npx tsx src/sheets/stage6/qa_stage6.ts` prints it */
export const stage6Report = () => (Object.keys(STAGE6_SHOTS) as Stage6Shot[]).map((k) => ({shot: k, ...STAGE6_SHOTS[k].recipe.check({}), note: STAGE6_SHOTS[k].recipe.note}));

export const WorldStage6: React.FC<{shot: Stage6Shot}> = ({shot}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), S = STAGE6_SHOTS[shot], t = Math.min(S.dur - 1e-3, frame / fps), cam = S.recipe.camAt(t);
  const chars: Char3[] = S.things.map((p) => ({id: p.id, pos: p.pos(t), noShadow: !p.person,
    keyDir: S.lamp && p.person ? charKey3(lightPlan3({cam, lamp: {kind: 'lamp', at: S.lamp}}), p.pos(t), cam) : undefined,
    render: () => (p.person ? <LampstandStyle people="2027">{p.draw(t, cam)}</LampstandStyle> : p.draw(t, cam))}));
  return (
    <AbsoluteFill style={{background: '#15110D'}}>
      <HeroSetShot def={STAGE6_PLACE} angle="front" hour={S.hour} t={t} camera={cam} characters={chars} shapeShadows={!!S.shapeShadows} opts={{place: S.place}} />
    </AbsoluteFill>
  );
};
