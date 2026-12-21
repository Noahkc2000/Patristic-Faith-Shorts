/* THE PERIOD PROP KIT (Ultra T19, 2026-12-19, opt-in). One object, three ways to use it:

     on the ground    <KitProp id="waterJar" x={520} groundY={1400} k={0.9} />      (k = the SAME scale as the people beside it)
     in a hand        <KitHeld id="staff" look={lampLook(FISHERMAN)} t={t} x={540} y={1500} scale={0.9} />
     in a 3D place    characters={[...people, ...scatterChars(scatterRoom('villageRoom', 7, room))]}

   Sizes are never typed here: they come from the object card (PropCards.ts, real centimetres x 4 = rig units), so a jar is
   the right size beside any person drawn at the same scale. The hand always comes from the hand planner (TwoHands.ts).
   `scatterRoom` fills a place the way people really kept their things: at the edges, grouped by job, few, never in a neat row. */
import React from 'react';
import type {Look} from '../../characters/Person';
import {LampRig} from '../../engine/Lampstand';
import type {Char3, V3} from '../../engine/Stylized3DEnvironment';
import {gripFor} from '../../engine/hands/Grips';
import {HandPlan, Pt, TH, jarHold, oneHand, rigProps, shaftHold} from '../../engine/hands/TwoHands';
import {PROP_BY_ID, propCard, propSize, U} from './PropCards';
import {ART} from './PropArt';
import {rnd} from './artKit';

const f = (n: number) => Math.round(n * 10) / 10;

/* ------------------------------------------------------------------------------------------------ 1. on the ground */
/** things that are drawn upright (as they are held) but LIE on their side when put down: degrees they are turned */
const LAY: Record<string, number> = {spindle: 84, mirror: 87, mallet: 80, adze: 82, torch: 86, gladius: 87, rod: 84, vineStick: 88, sickle: 0};
/** things that touch the ground with only part of their width: [where that part is, how wide], as fractions of the width */
const FOOT: Record<string, [number, number]> = {plough: [-0.25, 0.3], bowDrill: [0.12, 0.3], balance: [0, 0.9], yoke: [0, 0.86], lyre: [0, 0.6], winnowingFork: [0, 0.4], oar: [0, 0.6]};
export type KitPropProps = {
  id: string; x: number; groundY: number; /** px per rig unit: use the scale of the people in the same shot */ k?: number;
  flip?: boolean; /** degrees it leans (a staff against a wall, a jar tipped over) */ lean?: number;
  lit?: boolean; t?: number; seed?: number;
  /** opt-in (cana v5): draw at EXACTLY `k`. By default the drawing's scale is rounded to one decimal place (0.64 is drawn at
      0.6), which is up to 8 % off and makes the thing JUMP in size when `k` changes over time (a camera move, a 3D floor). Pass
      it on every prop whose size changes during a shot or that stands on a 3D floor. Default off: finished videos unchanged. */
  exact?: boolean;
  /** false = no contact shadow (it is on a table that already has one) */ shadow?: boolean;
  /** it hangs on a wall peg: a peg is drawn above it and its shadow falls on the wall, not the floor */ hang?: boolean;
  /** 0..1 darker (hue-neutral), to sit the object into a dim room */ dim?: number;
  /** it stands in a small niche cut into the wall: the recess and its sill are drawn behind it */ niche?: boolean;
};
/** An object standing, leaning, lying or hanging, at its true size. (x, groundY) = the middle of its base. */
export const KitProp: React.FC<KitPropProps> = ({id, x, groundY, k = 1, flip, lean = 0, lit, t = 0, seed = 0, shadow = true, hang, dim = 0, niche, exact}) => {
  const fk = (n: number) => (exact ? Math.round(n * 10000) / 10000 : f(n));
  const art = ART[id];
  if (!art) throw new Error(`prop kit: no drawing for "${id}"`);
  const {W, H} = propSize(id), lay = !hang && !lean ? LAY[id] ?? 0 : 0, foot = FOOT[id] ?? [0, 1];
  // a thing that lies down is turned onto its side: it then rests on the ground along its length
  const gw = lay ? H : W * foot[1], gh = lay ? W : H, ox = lay ? 0 : W * foot[0] * k;
  const rx = Math.max(5, (gw / 2) * 1.04 * k), ry = Math.max(2, Math.min(rx * 0.24, 20 * k + 3, gh * k * 0.3 + 2.5));
  const top = Math.sin((lean * Math.PI) / 180) * H * k;
  const place = lay ? `translate(${f(x - (H / 2) * k)} ${f(groundY - (W / 2) * k * 0.92)}) rotate(${lay})` : `translate(${f(x)} ${f(groundY)}) rotate(${f(lean)})`;
  return (
    <g style={dim ? {filter: `brightness(${f(1 - dim)})`} : undefined}>
      {niche && (() => { const nw = Math.max(W * 1.5, 46) * k, nh = Math.max(H * 1.45, 50) * k, r = nw * 0.5;
        // a niche: a small arched recess, dark at the top and back, a lit sill the thing stands on
        return <g>
          <path d={`M ${f(x - nw / 2)} ${f(groundY)} V ${f(groundY - nh + r * 0.6)} Q ${f(x - nw / 2)} ${f(groundY - nh)} ${f(x)} ${f(groundY - nh)} Q ${f(x + nw / 2)} ${f(groundY - nh)} ${f(x + nw / 2)} ${f(groundY - nh + r * 0.6)} V ${f(groundY)} Z`} fill="#5A4632" stroke="#1B1611" strokeWidth={f(Math.max(1.2, 2.4 * k))} />
          <path d={`M ${f(x - nw / 2)} ${f(groundY)} V ${f(groundY - nh + r * 0.6)} Q ${f(x - nw / 2)} ${f(groundY - nh)} ${f(x)} ${f(groundY - nh)} L ${f(x)} ${f(groundY - nh + 5 * k)} Q ${f(x - nw / 2 + 6 * k)} ${f(groundY - nh + 5 * k)} ${f(x - nw / 2 + 6 * k)} ${f(groundY - nh + r * 0.6)} V ${f(groundY)} Z`} fill="#000" opacity={0.28} />
          <rect x={f(x - nw / 2 - 2 * k)} y={f(groundY - 1.5 * k)} width={f(nw + 4 * k)} height={f(4.5 * k)} rx={f(1.5 * k)} fill="#D9C9A6" stroke="#1B1611" strokeWidth={f(Math.max(1, 1.8 * k))} />
          {lit && <ellipse cx={f(x)} cy={f(groundY - nh * 0.5)} rx={f(nw * 0.46)} ry={f(nh * 0.44)} fill="#FFC56A" opacity={0.3} />}
        </g>; })()}
      {shadow && !hang && <g>
        <ellipse cx={f(x + ox + top * 0.3)} cy={f(groundY + ry * 0.2)} rx={f(rx * 1.12 + Math.abs(top) * 0.3)} ry={f(ry * 1.3)} fill="#000" opacity={0.14} />
        <ellipse cx={f(x + ox)} cy={f(groundY + ry * 0.1)} rx={f(rx * 0.86)} ry={f(ry * 0.78)} fill="#000" opacity={0.26} />
      </g>}
      {hang && <g>
        <g transform={`translate(${f(x + 7 * k)} ${f(groundY + 9 * k)}) scale(${f(k * (flip ? -1 : 1))} ${f(k)})`} opacity={0.2} style={{filter: 'brightness(0)'}}>{art(W, H, {t, lit: false, seed})}</g>
        {id !== 'torch' && <rect x={f(x - 3 * k)} y={f(groundY - (H + 9) * k)} width={f(6 * k)} height={f(13 * k)} rx={f(2 * k)} fill="#6B4320" stroke="#1B1611" strokeWidth={f(Math.max(1.2, 2.2 * k))} />}
      </g>}
      <g transform={`${place} scale(${fk(k * (flip && !lay ? -1 : 1))} ${fk(k)})`}>{art(W, H, {t, lit, seed})}</g>
      {hang && id === 'torch' && <g>{/* the iron ring of a wall bracket, across the shaft */}
        <rect x={f(x - (W / 2 + 5) * k)} y={f(groundY - H * 0.42 * k)} width={f((W + 10) * k)} height={f(7 * k)} rx={f(2.5 * k)} fill="#4A4A4E" stroke="#1B1611" strokeWidth={f(Math.max(1.2, 2.2 * k))} />
        <rect x={f(x - (W / 2 + 4) * k)} y={f(groundY - H * 0.1 * k)} width={f((W + 8) * k)} height={f(6 * k)} rx={f(2.5 * k)} fill="#4A4A4E" stroke="#1B1611" strokeWidth={f(Math.max(1.2, 2.2 * k))} />
      </g>}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ 2. in a hand */
/** the direction of the part the hand closes on, in the DRAWING (0 level, 90 upright). Everything not listed is upright. */
const GRIP_DIR: Record<string, number> = {key: 0, shofar: 12, trumpet: 0, letter: 0, sickle: 32, bowDrill: 24, sling: 0, handDrum: 90, lyre: 78, bowSaw: 90};
/** small corrections so the object sits IN the grip, not beside it: [dx, dy] in rig units after the grip point is on the hand */
const NUDGE: Record<string, Pt> = {coins: [5, -6], purse: [0, 6], stoneMug: [0, -16], cup: [0, -12], juglet: [0, -16], alabasterFlask: [0, -14], perfumeFlask: [0, -12]};

export type HeldKit = {
  id: string; plan: HandPlan; side: 'l' | 'r';
  /** one hand: give these to the rig */
  hold?: {l?: React.ReactNode; r?: React.ReactNode}; holdOver?: {l?: boolean; r?: boolean};
  /** both hands on a big thing: it is drawn BETWEEN the body and the arms (see <KitHeld>) */
  between?: React.ReactNode;
  /** the grip in plain words, and anything the planner wants looked at */
  grip: string; notes: string[];
};
/** The object in a hand (or in both): the hand plan and the drawing, placed so that the card's grip point is in the grip.
    Returns null for things one person never carries (a loom, a plough, a stone jar). */
export function heldKit(id: string, o: {t?: number; lit?: boolean; seed?: number; at?: Pt; tilt?: number; side?: 'l' | 'r'} = {}): HeldKit | null {
  const card = propCard(id), h = card.held, art = ART[id];
  if (h.plan === 'none' || !art) return null;
  const {W, H} = propSize(id), at: Pt = o.at ?? (h.at as Pt) ?? [100, -280], tilt = o.tilt ?? h.tilt ?? 0;
  const side: 'l' | 'r' = o.side ?? (at[0] < 0 ? 'l' : 'r');
  const drawn = art(W, H, {t: o.t ?? 0, lit: o.lit, seed: o.seed ?? 0, held: true});
  if (h.plan === 'two') {
    const spread = h.shape === 'jar' || h.shape === 'ball' ? (h.d ?? W) : Math.min(W * 0.6, 170);
    const plan = jarHold(at, Math.min(spread, 180));
    return {id, plan, side, grip: 'two-hand hold', notes: plan.notes,
      between: <g transform={`translate(${f(at[0])} ${f(at[1])}) rotate(${f(tilt)}) translate(0 ${f(H / 2)})`}>{drawn}</g>};
  }
  const g = gripFor({shape: h.shape, d: h.d});
  const gp = h.grip ?? [0, 0.5], n = NUDGE[id] ?? [0, 0], dir = (GRIP_DIR[id] ?? 90) + tilt;
  const hold = <g transform={`translate(${f(n[0])} ${f(n[1])}) rotate(${f(tilt)}) translate(${f(-gp[0] * W)} ${f(gp[1] * H)})`}>{drawn}</g>;
  let plan: HandPlan;
  if (h.plan === 'shaft') plan = shaftHold({through: at, angle: dir, d: h.d ?? 14, at: {[side]: 0} as {l?: number; r?: number}});
  else {
    const th: TH = {kind: g.kind, ...g.opts, ...(h.plan === 'palm' ? {point: side === 'r' ? 0 : 180} : {}), ...(g.across && !['cup', 'handle', 'rope'].includes(h.shape) ? {aim: dir} : {})} as TH;
    plan = oneHand(side, at, th);
  }
  return {id, plan, side, grip: g.name, notes: plan.notes, hold: {[side]: hold}, ...(g.layer === 'on' ? {holdOver: {[side]: true}} : {})};
}

type RigX = Partial<React.ComponentProps<typeof LampRig>>;
/** A person holding a kit object. Everything else about the person (look, light, face, pose of the free arm) passes through. */
export const KitHeld: React.FC<{id: string; look: Look; t: number; x: number; y: number; scale: number; seed?: number; lit?: boolean; at?: Pt; tilt?: number; side?: 'l' | 'r'} & RigX> =
  ({id, look, t, x, y, scale, seed = 3, lit, at, tilt, side, ...rest}) => {
    const hk = heldKit(id, {t, lit, seed, at, tilt, side});
    if (!hk) throw new Error(`prop kit: "${id}" is not carried by one person (see its card)`);
    const base = {look, t, seed, x: 0, y: 0, scale: 1, pose: 'idle' as const, weight: false, ...rest};
    return (
      <g transform={`translate(${f(x)} ${f(y)}) scale(${f(scale)})`}>
        {hk.between
          ? <g><LampRig {...base} layer="body" />{hk.between}<LampRig {...base} {...rigProps(hk.plan)} layer="arms" feetHidden /></g>
          : <LampRig {...base} {...rigProps(hk.plan)} hold={hk.hold} {...(hk.holdOver ? {holdOver: hk.holdOver} : {})} />}
      </g>
    );
  };

/* ------------------------------------------------------------------------------------------------ 3. in a 3D place */
/** The object standing on the floor of a 3D set at `pos` (metres), drawn through the set's own camera like a person. */
export const propChar3 = (id: string, pos: V3, o: Omit<KitPropProps, 'id' | 'x' | 'groundY' | 'k'> & {key?: string} = {}): Char3 => {
  const {key, ...rest} = o;
  return {id: key ?? `kit-${id}-${f(pos[0])}-${f(pos[2])}-${f(pos[1])}`, pos, noShadow: true, render: ({x, y, scale}) => <KitProp id={id} x={x} groundY={y} k={scale} {...rest} />};
};

/* ------------------------------------------------------------------------------------------------ 4. the scatter rule */
export type PlaceKit = 'villageRoom' | 'courtyard' | 'upperRoom' | 'shore' | 'moneyChanger' | 'synagogue' | 'workshop' | 'shepherdCamp' | 'guardPost' | 'tomb';
export type Room = {
  /** the floor, metres: x0..x1 across, z0 = the BACK wall, z1 = the front (toward the camera) */
  x0: number; x1: number; z0: number; z1: number;
  /** which sides are real walls (things lean on walls; an open side gets nothing) */
  walls?: {back?: boolean; left?: boolean; right?: boolean};
  /** the door: nothing is put in front of it */
  door?: {wall: 'back' | 'left' | 'right'; from: number; to: number};
  /** the part of the floor kept clear for the people (default: the middle 56 % by 60 %) */
  keep?: {x0: number; x1: number; z0: number; z1: number};
};
export type ScatterItem = {
  id: string; x: number; z: number; /** metres above the floor: 0, a table top, a wall peg, a niche */ y: number;
  on: 'floor' | 'top' | 'peg' | 'niche'; lean: number; flip: boolean; lit: boolean;
  /** the job this thing belongs to (water, stores, cooking ...) */ job: string; wall: 'back' | 'left' | 'right' | 'floor';
  /** true when this cluster is ALLOWED in the middle of the floor (the supper table) */ centre?: boolean; seed: number;
};
type Slot = {id: string; n?: [number, number]; /** 0..1 chance this thing is here at all */ chance?: number; on?: 'top' | 'peg' | 'niche'; y?: number; lit?: boolean;
  /** a small thing set in FRONT of the big ones of its cluster */ front?: boolean; /** rides on the thing before it (a jug on the water jar) */ onPrev?: boolean;
  /** several of these are nested in ONE stack (bowls), not set side by side */ stack?: boolean};
type Cluster = {job: string; wall: 'back' | 'left' | 'right' | 'floor'; /** 0..1 along the wall (back: left to right; sides: back to front) or, for the floor, [across, depth] */ u: number | [number, number];
  items: Slot[]; chance?: number; centre?: boolean};

/** What each place holds (research file 19, section B). Counts are ranges; the seed picks inside them. */
export const SCATTER_RECIPES: Record<PlaceKit, {name: string; clusters: Cluster[]; total: [number, number]; not: string}> = {
  villageRoom: {name: 'A village house room', total: [12, 26], not: 'chairs, a raised bed, glass, shelves of books, a fireplace with a chimney',
    clusters: [
      {job: 'stores', wall: 'back', u: 0.26, items: [{id: 'storageJar', n: [2, 4]}, {id: 'sack', n: [1, 1]}]},
      {job: 'cooking', wall: 'back', u: 0.62, items: [{id: 'cookingPot', n: [1, 1]}, {id: 'bowl', n: [2, 3], front: true, stack: true}]},
      {job: 'light', wall: 'back', u: 0.84, items: [{id: 'lamp', on: 'niche', y: 1.15, lit: true}, {id: 'juglet', on: 'niche', y: 1.15}]},
      {job: 'sleeping', wall: 'left', u: 0.3, items: [{id: 'matRoll', n: [2, 3]}, {id: 'cushion', n: [1, 2], front: true}, {id: 'chest', chance: 0.6}]},
      {job: 'pegs', wall: 'left', u: 0.72, items: [{id: 'basket', on: 'peg', y: 1.05}, {id: 'sickle', on: 'peg', y: 1.3, chance: 0.5}]},
      {job: 'weaving', wall: 'left', u: 0.74, chance: 0.34, items: [{id: 'loom'}, {id: 'spindle', front: true}]},
      {job: 'water', wall: 'right', u: 0.66, items: [{id: 'waterJar'}, {id: 'jug', onPrev: true}, {id: 'broom'}, {id: 'sandals', front: true}]},
      {job: 'grinding', wall: 'right', u: 0.3, items: [{id: 'handMill'}]},
    ]},
  courtyard: {name: 'A shared courtyard', total: [10, 24], not: 'a well with a winding handle, glass, a chimney',
    clusters: [
      {job: 'grinding', wall: 'back', u: 0.24, items: [{id: 'handMill', n: [1, 2]}, {id: 'mortar', front: true}]},
      {job: 'water', wall: 'back', u: 0.7, items: [{id: 'stoneJar', n: [1, 2]}, {id: 'waterJar'}, {id: 'wellBucket', front: true}]},
      {job: 'cooking', wall: 'left', u: 0.42, items: [{id: 'cookingPot', n: [2, 3]}, {id: 'bowl', n: [1, 3], front: true, stack: true}]},
      {job: 'baskets', wall: 'right', u: 0.3, items: [{id: 'basket', n: [2, 3]}, {id: 'hamper', chance: 0.5}]},
      {job: 'farm tools', wall: 'right', u: 0.74, items: [{id: 'winnowingFork'}, {id: 'yoke', chance: 0.6}, {id: 'sickle', on: 'peg', y: 1.2}]},
    ]},
  upperRoom: {name: 'An upper room set for a feast', total: [14, 30], not: 'a high table with chairs, a plate for each person, candles, glass goblets',
    clusters: [
      {job: 'the table', wall: 'floor', u: [0.5, 0.5], centre: true, items: [{id: 'lowTable'}, {id: 'bowl', n: [4, 6], on: 'top'}, {id: 'cup', n: [2, 4], on: 'top'}, {id: 'jug', on: 'top'}, {id: 'breadStack', on: 'top'}]},
      {job: 'washing', wall: 'right', u: 0.7, items: [{id: 'stoneJar'}, {id: 'jug', front: true}, {id: 'sandals', n: [2, 3], front: true}]},
      {job: 'wine', wall: 'back', u: 0.22, items: [{id: 'amphora', n: [1, 2]}, {id: 'chest'}]},
      {job: 'light', wall: 'back', u: 0.74, items: [{id: 'lampstandBronze', lit: true}, {id: 'lamp', on: 'niche', y: 1.2, lit: true}]},
      {job: 'cushions', wall: 'left', u: 0.5, items: [{id: 'cushion', n: [2, 3]}, {id: 'matRoll'}]},
    ]},
  shore: {name: 'A fisherman\'s shore', total: [8, 20], not: 'ice, crates, fishing rods, a modern anchor with flukes',
    clusters: [
      {job: 'nets', wall: 'back', u: 0.3, items: [{id: 'castNet', n: [1, 2]}, {id: 'stoneAnchor'}]},
      {job: 'the catch', wall: 'back', u: 0.72, items: [{id: 'fishBasket', n: [2, 3]}, {id: 'basket', n: [1, 2]}]},
      {job: 'boat gear', wall: 'left', u: 0.5, items: [{id: 'oar', n: [2, 2]}, {id: 'wineskin', front: true}]},
      {job: 'water', wall: 'right', u: 0.4, items: [{id: 'waterJar'}, {id: 'sandals', front: true}]},
    ]},
  moneyChanger: {name: 'A money changer\'s table', total: [5, 9], not: 'paper, a till, neat towers of identical coins',
    clusters: [
      {job: 'the table', wall: 'floor', u: [0.5, 0.42], centre: true, items: [{id: 'lowTable'}, {id: 'coins', n: [2, 3], on: 'top'}, {id: 'balance', on: 'top'}, {id: 'purse', on: 'top'}]},
      {job: 'strong box', wall: 'back', u: 0.5, items: [{id: 'chest'}, {id: 'stool'}]},
    ]},
  synagogue: {name: 'A village synagogue', total: [5, 11], not: 'pews, a pulpit, a standing seven-branched lampstand, a Star of David, scrolls on two rollers',
    clusters: [
      {job: 'scrolls', wall: 'back', u: 0.5, items: [{id: 'chest'}, {id: 'scroll', n: [1, 2], on: 'top'}, {id: 'scrollJar', chance: 0.5}]},
      {job: 'light', wall: 'left', u: 0.4, items: [{id: 'lampstandVillage', lit: true}, {id: 'lamp', on: 'niche', y: 1.2, lit: true}]},
      {job: 'water', wall: 'right', u: 0.78, items: [{id: 'stoneJar'}, {id: 'stoneMug', front: true}]},
    ]},
  workshop: {name: 'A carpenter\'s workshop', total: [9, 16], not: 'a modern bench vice, a hand plane with a knob, nails in boxes',
    clusters: [
      {job: 'tools on pegs', wall: 'back', u: 0.3, items: [{id: 'bowSaw', on: 'peg', y: 1.25}, {id: 'adze', on: 'peg', y: 1.15}, {id: 'bowDrill', on: 'peg', y: 1.3}]},
      {job: 'tools at hand', wall: 'back', u: 0.34, items: [{id: 'basket'}, {id: 'mallet', front: true}]},
      {job: 'work in progress', wall: 'left', u: 0.5, items: [{id: 'yoke'}, {id: 'plough', chance: 0.5}, {id: 'stool'}]},
      {job: 'water and light', wall: 'right', u: 0.6, items: [{id: 'waterJar'}, {id: 'lamp', on: 'niche', y: 1.15}]},
    ]},
  shepherdCamp: {name: 'A shepherds\' camp at night', total: [6, 12], not: 'tents with guy ropes, lanterns, a wagon',
    clusters: [
      {job: 'by the fire', wall: 'floor', u: [0.5, 0.36], centre: true, items: [{id: 'cookingPot'}, {id: 'wineskin'}]},
      {job: 'each man\'s kit', wall: 'left', u: 0.5, items: [{id: 'staff'}, {id: 'rod'}, {id: 'shepherdBag', front: true}, {id: 'sling', front: true}]},
      {job: 'each man\'s kit', wall: 'right', u: 0.5, items: [{id: 'staff'}, {id: 'shepherdBag', front: true}]},
    ]},
  guardPost: {name: 'A Roman guard post', total: [8, 14], not: 'plate armour, curved rectangular shields, an eagle standard, red crests on everyone',
    clusters: [
      {job: 'arms', wall: 'back', u: 0.36, items: [{id: 'ovalShield', n: [2, 4]}, {id: 'spear', n: [2, 3]}, {id: 'helmet', n: [1, 2], front: true}]},
      {job: 'rations', wall: 'right', u: 0.5, items: [{id: 'amphora'}, {id: 'waterJar'}, {id: 'sack'}]},
      {job: 'light', wall: 'left', u: 0.6, items: [{id: 'torch', on: 'peg', y: 1.05, lit: true}, {id: 'lantern', lit: true}]},
    ]},
  tomb: {name: 'A family tomb in use', total: [5, 11], not: 'coffins, headstones with crosses, flowers in vases, candles',
    clusters: [
      {job: 'bone boxes', wall: 'back', u: 0.4, items: [{id: 'ossuary', n: [2, 4]}]},
      {job: 'left by the family', wall: 'left', u: 0.5, items: [{id: 'perfumeFlask', n: [2, 3], on: 'niche', y: 0.9}, {id: 'lamp', on: 'niche', y: 0.9}]},
      {job: 'left by the family', wall: 'right', u: 0.5, items: [{id: 'cookingPot'}, {id: 'juglet', front: true}]},
    ]},
};

const M = (id: string) => { const s = propCard(id).size; return {w: s.w / 100, h: s.h / 100, d: (s.d ?? s.w) / 100}; };
/** the lean a thing takes when it is stood against a wall */
const leanOf = (id: string, r: number): number => {
  const c = PROP_BY_ID[id];
  if (!c || c.sits !== 'lean') return 0;
  return (id === 'loom' || id === 'ovalShield' ? 4 : 7 + r * 6) * (r > 0.5 ? 1 : -1) * (id === 'amphora' ? 1.5 : 1);
};

/** Fill a place. Same place + same seed + same room = the same result, always. Read `scatterNotes` for what was left out. */
export function scatterRoom(place: PlaceKit, seed: number, room: Room): ScatterItem[] {
  const R = SCATTER_RECIPES[place];
  if (!R) throw new Error(`prop kit: no scatter recipe for "${place}"`);
  const walls = {back: true, left: true, right: true, ...(room.walls ?? {})};
  const wx = room.x1 - room.x0, wz = room.z1 - room.z0;
  const keep = room.keep ?? {x0: room.x0 + wx * 0.22, x1: room.x1 - wx * 0.22, z0: room.z0 + wz * 0.26, z1: room.z1 - wz * 0.14};
  const out: ScatterItem[] = [];
  let q = seed * 97 + 13;
  const r = () => rnd(q++);
  const count = (s: Slot) => { if (s.chance !== undefined && r() > s.chance) return 0; if (!s.n) return 1; const [a, b] = s.n; return a + Math.floor(r() * (b - a + 1)); };

  type Laid = {c: Cluster; big: {id: string; w: number; s: Slot}[]; rest: {id: string; s: Slot}[]; len: number; pos: number};
  const laid: Record<'back' | 'left' | 'right', Laid[]> = {back: [], left: [], right: []};
  const floor: {c: Cluster; list: {id: string; s: Slot}[]}[] = [];
  for (const c of R.clusters) {
    if (c.chance !== undefined && r() > c.chance) continue;
    const list: {id: string; s: Slot}[] = [];
    for (const s of c.items) { const n = count(s); for (let i = 0; i < n; i++) list.push({id: s.id, s}); }
    if (!list.length) continue;
    if (c.wall === 'floor') { floor.push({c, list}); continue; }
    if (!walls[c.wall]) continue;
    const side = c.wall !== 'back';
    const big = list.filter((e) => !e.s.front && !e.s.onPrev && !e.s.on).map((e) => ({...e, w: Math.max(0.2, side ? Math.min(M(e.id).d, 0.9) : M(e.id).w) + 0.05 + r() * 0.09}));
    const rest = list.filter((e) => e.s.front || e.s.onPrev || e.s.on);
    const len = Math.max(0.35, big.reduce((a, e) => a + e.w, 0));
    laid[c.wall].push({c, big, rest, len, pos: 0});
  }
  // lay the clusters out along each wall: wanted place first, then pushed apart, kept clear of the door and the corners
  (['back', 'left', 'right'] as const).forEach((w) => {
    const L = w === 'back' ? wx : wz, m = 0.18, gap = 0.3, list = laid[w].sort((a, b) => (a.c.u as number) - (b.c.u as number));
    const door = room.door && room.door.wall === w ? room.door : null;
    while (list.length && list.reduce((a, e) => a + e.len + gap, 0) + m * 2 + (door ? door.to - door.from : 0) > L) {
      const big = list.reduce((a, e) => (e.big.length > a.big.length ? e : a), list[0]);
      if (big.big.length > 1) { const x = big.big.pop()!; big.len -= x.w; } else list.pop();
    }
    list.forEach((e) => { e.pos = (e.c.u as number) * L - e.len / 2 + (r() - 0.5) * 0.3; });
    for (let pass = 0; pass < 4; pass++) {
      let end = m;
      for (const e of list) { e.pos = Math.max(e.pos, end); if (door && e.pos < door.to && e.pos + e.len > door.from) e.pos = e.pos + e.len / 2 < (door.from + door.to) / 2 && door.from - e.len >= end ? door.from - e.len : door.to; end = e.pos + e.len + gap; }
      let start = L - m;
      for (const e of [...list].reverse()) { e.pos = Math.min(e.pos, start - e.len); if (door && e.pos < door.to && e.pos + e.len > door.from) e.pos = door.from - e.len; start = e.pos - gap; }
    }
    for (const e of list) {
      let a = e.pos, tipped = false, prev: ScatterItem | null = null;
      const stacks: Record<string, {it: ScatterItem; n: number}> = {}, bySlot = new Map<Slot, ScatterItem>();
      const place = (id: string, along: number, off: number, o: Partial<ScatterItem>) => {
        const mm = M(id), half = (w === 'back' ? mm.d : mm.w) / 2 + 0.03 + off;
        const it: ScatterItem = {id, x: w === 'back' ? room.x0 + along : w === 'left' ? room.x0 + half : room.x1 - half, z: w === 'back' ? room.z0 + half : room.z0 + along,
          y: 0, on: 'floor', lean: 0, flip: r() > 0.5, lit: false, job: e.c.job, wall: w, seed: Math.floor(r() * 90), ...o};
        out.push(it); return it;
      };
      e.big.forEach((b, i) => {
        const rr = r();
        let lean = leanOf(b.id, rr);
        // three or more of the same thing: one stands a little crooked, so it is never a neat row
        if (!lean && !tipped && e.big.filter((x) => x.id === b.id).length >= 3 && i === 1) { lean = rr > 0.5 ? 6 : -6; tipped = true; }
        prev = place(b.id, a + b.w / 2, r() * 0.08, {lean, lit: !!b.s.lit});
        bySlot.set(b.s, prev);
        a += b.w;
      });
      // things on pegs and in niches hang SIDE BY SIDE along the wall, each with room for itself (never one on another)
      const hung = e.rest.filter((q2) => q2.s.on === 'peg' || q2.s.on === 'niche'), hungW = hung.reduce((a2, q2) => a2 + M(q2.id).w + 0.16, 0);
      const hung0 = Math.max(0.2, Math.min(L - 0.2 - hungW, e.pos + e.len / 2 - hungW / 2));
      e.rest.forEach((x) => {
        const s = x.s, mm = M(x.id);
        const under: ScatterItem | null = bySlot.get(e.c.items[e.c.items.indexOf(s) - 1]) ?? [...bySlot.values()][0] ?? prev;
        if ((s.onPrev || s.on === 'top') && under) { const prev = under, pm = M(prev.id), dx = s.on === 'top' ? (r() - 0.5) * pm.w * 0.5 : 0;
          out.push({...prev, id: x.id, x: prev.x + (w === 'back' ? dx : 0), y: pm.h, on: 'top', lean: 0, z: prev.z + 0.01 + (w === 'back' ? 0 : dx), lit: !!s.lit, seed: Math.floor(r() * 90)}); return; }
        if (s.on === 'peg' || s.on === 'niche') { const hi = hung.indexOf(x), before = hung.slice(0, hi).reduce((a2, q2) => a2 + M(q2.id).w + 0.16, 0);
          place(x.id, hung0 + before + (mm.w + 0.16) / 2 + (r() - 0.5) * 0.04, -((w === 'back' ? mm.d : mm.w) / 2), {y: (s.y ?? 1.1) + (s.on === 'peg' ? (r() - 0.5) * 0.12 : 0), on: s.on, lit: !!s.lit, lean: 0}); return; }
        // a small thing in front: beside or between the big ones, a short step out from the wall
        const fronts = e.rest.filter((q2) => q2.s.front), fi = fronts.indexOf(x);
        const deep = Math.max(0.1, ...e.big.map((b) => (w === 'back' ? M(b.id).d : Math.min(M(b.id).w, 0.6))));
        const span = Math.max(e.len, fronts.reduce((a2, q2) => a2 + footprint(q2.id) * 2 + 0.07, 0)), from = e.pos + e.len / 2 - span / 2;
        if (s.stack && stacks[x.id]) { const b0 = stacks[x.id]; b0.n++; out.push({...b0.it, y: mm.h * 0.42 * (b0.n - 1), on: 'top', z: b0.it.z + 0.004 * b0.n, flip: r() > 0.5, seed: Math.floor(r() * 90)}); return; }
        const it = place(x.id, Math.max(0.15, Math.min(L - 0.15, from + span * ((fi + 0.5) / fronts.length) + (r() - 0.5) * 0.05)), Math.min(0.68, deep * 0.5 + (w === 'back' ? mm.d : mm.w) * 0.5 + 0.07 + r() * 0.1 + (fi % 2) * 0.1), {lit: !!s.lit, lean: 0});
        if (s.stack) stacks[x.id] = {it, n: 1};
      });
    }
  });
  // clusters that stand on the open floor (a table). `centre` ones are the action itself; the others stay out of the kept area
  for (const {c, list} of floor) {
    const [ux, uz] = c.u as [number, number];
    let cx = room.x0 + wx * ux, cz = room.z0 + wz * uz;
    if (!c.centre && cx > keep.x0 && cx < keep.x1 && cz > keep.z0 && cz < keep.z1) cz = keep.z0 - 0.3;
    const base = list[0], bm = M(base.id), tops = list.slice(1).filter((e) => e.s.on === 'top'), beside = list.slice(1).filter((e) => e.s.on !== 'top');
    out.push({id: base.id, x: cx, z: cz, y: 0, on: 'floor', lean: 0, flip: false, lit: false, job: c.job, wall: 'floor', centre: c.centre, seed: Math.floor(r() * 90)});
    tops.forEach((e, i) => {
      const a = (i / tops.length) * Math.PI * 2 + r() * 0.5, rad = bm.w * (0.14 + 0.2 * ((i * 7) % 3) / 2);
      out.push({id: e.id, x: cx + Math.cos(a) * rad, z: cz + 0.02 + Math.sin(a) * 0.04, y: bm.h, on: 'top', lean: 0, flip: r() > 0.5, lit: !!e.s.lit, job: c.job, wall: 'floor', centre: c.centre, seed: Math.floor(r() * 90)});
    });
    beside.forEach((e, i) => {
      const sd = i % 2 ? 1 : -1, mm = M(e.id);
      out.push({id: e.id, x: cx + sd * (bm.w / 2 + mm.w / 2 + 0.12 + r() * 0.1), z: cz + (r() - 0.5) * 0.2, y: 0, on: 'floor', lean: 0, flip: sd < 0, lit: !!e.s.lit, job: c.job, wall: 'floor', centre: c.centre, seed: Math.floor(r() * 90)});
    });
  }
  // nothing but the action's own table may stand in the kept area: a thing that strayed in is pulled back to its wall
  for (const it of out) {
    if (it.centre || it.on !== 'floor') continue;
    if (it.x > keep.x0 && it.x < keep.x1 && it.z > keep.z0 && it.z < keep.z1) {
      if (it.wall === 'back') it.z = keep.z0 - 0.05; else if (it.wall === 'left') it.x = keep.x0 - 0.05; else if (it.wall === 'right') it.x = keep.x1 + 0.05;
    }
  }
  // nothing stands in the doorway: a thing put there is moved to the side of the door that has more wall
  const fl = out.filter((i) => i.on === 'floor');
  const D = room.door, alOf = (it: ScatterItem) => (D && D.wall === 'back' ? it.x - room.x0 : it.z - room.z0), Lw = D ? (D.wall === 'back' ? wx : wz) : 0;
  const doorSide = D ? (D.from >= Lw - D.to ? -1 : 1) : 0;
  const setAl = (it: ScatterItem, v: number) => { if (D && D.wall === 'back') it.x = room.x0 + v; else it.z = room.z0 + v; };
  const inDoor = (it: ScatterItem) => { if (!D || it.wall !== D.wall || it.centre) return false; const al = alOf(it), fp = footprint(it.id); return al > D.from - fp * 0.5 && al < D.to + fp * 0.5; };
  const clearDoor = () => { if (!D) return; for (const it of fl) if (inDoor(it)) { const fp = footprint(it.id); setAl(it, doorSide < 0 ? D.from - fp - 0.04 : D.to + fp + 0.04); } };
  clearDoor();
  // things that landed on top of each other are stepped apart along their wall (on the door's wall: away from the door)
  for (let pass = 0; pass < 16; pass++) for (let i = 0; i < fl.length; i++) for (let j = 0; j < i; j++) {
    const a = fl[i], b = fl[j], ra = footprint(a.id), rb = footprint(b.id), d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d >= ra + rb) continue;
    const push = ra + rb - d + 0.02;
    if (D && a.wall === D.wall && b.wall === D.wall && !a.centre && !b.centre) {
      const mv = (alOf(a) - alOf(b)) * doorSide >= 0 ? a : b;
      setAl(mv, alOf(mv) + doorSide * push);
    } else {
      const mv = ra <= rb ? a : b, ot = mv === a ? b : a;
      if (mv.wall === 'back' || mv.wall === 'floor') mv.x += (mv.x >= ot.x ? 1 : -1) * push; else mv.z += (mv.z >= ot.z ? 1 : -1) * push;
      if (inDoor(mv)) { const fp = footprint(mv.id); setAl(mv, doorSide < 0 ? D!.from - fp - 0.04 : D!.to + fp + 0.04); }
    }
    for (const mv of [a, b]) { mv.x = Math.max(room.x0 + 0.08, Math.min(room.x1 - 0.08, mv.x)); mv.z = Math.max(room.z0 + 0.08, Math.min(room.z1 - 0.05, mv.z)); }
  }
  // never a neat row: three or more of the same thing in one cluster must not all stand the same way
  const rows: Record<string, ScatterItem[]> = {};
  for (const it of fl) (rows[`${it.job}|${it.id}|${it.wall}`] ??= []).push(it);
  // Turning one over is not enough (a shield or a jar looks the same turned over). Every second one is moved against its
  // neighbour, a little out from the wall, and leaning things lean on each other: pairs and a loner, never soldiers on parade.
  for (const g of Object.values(rows)) if (g.length >= 3) {
    const back = g[0].wall === 'back' || g[0].wall === 'floor', al = (i: ScatterItem) => (back ? i.x : i.z);
    g.sort((p, q) => al(p) - al(q));
    for (let i = 1; i < g.length; i += 2) { const p = g[i - 1], q = g[i], gap = al(q) - al(p), sits = PROP_BY_ID[q.id]?.sits, leans = sits === 'lean';
      // close, but never into each other (only things that LEAN may overlap, one propped on the next)
      const mv = Math.max(0, Math.min(gap * 0.42, gap - (footprint(p.id) + footprint(q.id) + 0.04))), out2 = leans ? 0.04 : 0;
      if (back) { q.x -= mv; q.z += out2; } else { q.z -= mv; q.x += g[0].wall === 'left' ? out2 : -out2; }
      if (leans) { q.lean = -8; if (!p.lean) p.lean = 3; } else if (sits === 'lie') q.lean = 7; else q.flip = !p.flip; }
  }
  return out.map((i) => ({...i, x: Math.round(i.x * 1000) / 1000, z: Math.round(i.z * 1000) / 1000, y: Math.round(i.y * 1000) / 1000, lean: Math.round(i.lean * 10) / 10}));
}
/** the floor a thing takes up, as a circle (metres). Tall thin things that lean take the room of their foot. */
export const footprint = (id: string): number => { const m = M(id), c = PROP_BY_ID[id]; return Math.max(0.04, (c?.sits === 'lean' && m.h > m.w * 2 ? Math.min(m.w, m.d) : Math.min(Math.max(m.w, m.d), 0.9)) * 0.42); };

/** The scattered things as billboards for a 3D set. Lamps marked `lit` burn. `dim` sits them into a dark room. */
export const scatterChars = (items: ScatterItem[], o: {t?: number; dim?: number; floorY?: number} = {}): Char3[] =>
  items.map((it, i) => propChar3(it.id, [it.x, (o.floorY ?? 0) + it.y, it.z], {key: `sc${i}-${it.id}`, lean: it.lean, flip: it.flip, lit: it.lit, t: o.t, seed: it.seed, dim: o.dim,
    shadow: it.on === 'floor' || it.on === 'top', hang: it.on === 'peg', niche: it.on === 'niche'}));

export {U};
