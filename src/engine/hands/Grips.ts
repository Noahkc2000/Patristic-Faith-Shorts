/* GRIP LIBRARY (Ultra T10, 2026-12-19) - which grip a real hand uses for an object of a given SHAPE and SIZE.

   Rule 1: the object decides the grip, never the other way round. Say what the object is (`gripFor({shape, d})`) and take the
           hand shape, its options and the layering from the answer.
   Rule 2: sizes are in rig units (400 units = 1 m; a hand is about 72-83 units long, a comfortable handle 12-16 units thick).

   Sources: Napier 1956 (power / precision) · Cutkosky 1989 · Feix, Romero, Schmiedmayer, Dollar & Kragic 2016, "The GRASP
   Taxonomy of Human Grasp Types" (33 grasps on three axes: power / intermediate / precision, opposition by pad / palm / side,
   thumb out or in) · handle ergonomics (NIOSH / CDC: 30-40 mm feels best, strongest near 18 % of the hand length) ·
   G. Bridgman, "The Book of a Hundred Hands" (the hand as palm block + finger mass + thumb wedge).

   Pure data and functions: no React, no randomness. */
import type {AnyHandKind, HandOpts} from '../../characters/HandModel';

export type GripShape =
  | 'shaft'     // staff, spear, sword hilt, oar, axe haft, a closed scroll, a torch
  | 'rope'      // rope, cord, reins, a net line, a sling strap
  | 'handle'    // something that HANGS from the hand: bucket bail, lamp ring, basket handle, bag strap
  | 'pen'       // reed pen, stylus, brush, needle
  | 'small'     // coin, seed, crumb, ring, pebble (up to about 2.5 cm)
  | 'ball'      // stone, fruit, small loaf, a ball of wool
  | 'cup'       // cup, beaker, small jug held round its side
  | 'bowl'      // bowl, plate, dish, basket carried from below
  | 'slab'      // book, tablet, flat bread, a plank: thin and flat
  | 'sheet'     // cloth, a hem, a page, a net's mesh
  | 'jar'       // a big jar, a basket, a stone block: too big for one hand
  | 'roller'    // the two rollers of an open scroll
  | 'limb'      // another person's wrist, forearm or ankle
  | 'hand'      // another person's hand (a handshake, helping someone up)
  | 'surface'   // a shoulder, a table, a wall, a head being blessed
  | 'bundle';   // a swaddled baby, a lamb

export type GripObject = {shape: GripShape; /** diameter (or thickness for a slab) in rig units */ d?: number; /** how it is used */ use?: 'carry' | 'work' | 'offer' | 'rest' | 'write'};
export type GripFamily = 'power' | 'precision' | 'hook' | 'lateral' | 'platform' | 'spherical' | 'contact';
export type GripPlan = {
  name: string; family: GripFamily; kind: AnyHandKind; opts: HandOpts & {gripD?: number};
  /** one hand is enough, or it needs two */
  hands: 1 | 2;
  /** where the object is drawn: 'through' between the palm and the fingers (pass it as `hold`) · 'on' it lies on the hand and
   *  hides the palm (`hold` + `holdOver`) · 'under' the hand lies on it (draw the object first, or `hold` with the 'hug' kind) */
  layer: 'through' | 'on' | 'under';
  /** the fingers must CROSS a long object: the checker measures this for 'shaft' grips */
  across: boolean;
  why: string;
  /** what the wrong version looks like */
  avoid: string;
};

const c = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** The grip for an object. Unknown sizes fall back to a typical one for the shape. */
export function gripFor(o: GripObject): GripPlan {
  const d = o.d;
  switch (o.shape) {
    case 'shaft': {
      const D = d ?? 14;
      if (D <= 5) return gripFor({shape: 'pen', d: D, use: o.use});
      if (D <= 34) return {name: 'power grip', family: 'power', kind: 'grip', opts: {gripD: D}, hands: 1, layer: 'through', across: true,
        why: 'the fingers wrap the shaft and the thumb closes over them; the shaft runs ACROSS the palm, about square to the forearm',
        avoid: 'four fingers lying along the shaft, or the shaft drawn on top of a closed fist'};
      if (D <= 70) return {name: 'wide power grip', family: 'power', kind: 'grip', opts: {gripD: D}, hands: 2, layer: 'through', across: true,
        why: 'too thick to close: the fingers reach part of the way round and the thumb lies along the side; a second hand steadies it',
        avoid: 'fingertips meeting the thumb round a post thicker than the hand can span'};
      return gripFor({shape: 'jar', d: D});
    }
    case 'rope': return {name: 'rope grip', family: 'power', kind: 'grip', opts: {gripD: c(d ?? 8, 7, 14)}, hands: 1, layer: 'through', across: true,
      why: 'a tight fist round the rope, the rope leaving the hand on the little-finger side toward the load', avoid: 'the rope lying on an open palm, or leaving the fist toward the thumb when it is being pulled'};
    case 'handle': return {name: 'hook grip', family: 'hook', kind: 'hook', opts: {gripD: c(d ?? 6, 4, 12)}, hands: 1, layer: 'through', across: true,
      why: 'the load hangs from the bent fingers; the knuckles stay nearly straight, the thumb is not needed, the arm hangs', avoid: 'a raised elbow, or the handle pinched by the fingertips'};
    case 'pen': return {name: 'writing tripod', family: 'precision', kind: 'tripod', opts: {}, hands: 1, layer: 'through', across: false,
      why: 'thumb and index pads pinch it, it rests on the middle finger, ring and little fingers are curled; the pen slants back toward the shoulder', avoid: 'a pen held upright in a fist, or floating beside the fingers'};
    case 'small': return {name: 'pad pinch', family: 'precision', kind: 'pinch', opts: {}, hands: 1, layer: 'through', across: false,
      why: 'held between the thumb pad and the index pad; the other fingers curl out of the way', avoid: 'a tiny thing lost inside a fist, or lying on a flat hand while it is being SHOWN'};
    case 'ball': {
      const D = d ?? 26;
      if (D <= 12) return gripFor({shape: 'small', d: D});
      if (D <= 48) return {name: 'spherical grip', family: 'spherical', kind: 'ball', opts: {gripD: D}, hands: 1, layer: 'through', across: false,
        why: 'the fingers fan and curl round the ball, the thumb opposite them; the palm cups it', avoid: 'a ball stuck to the fingertips of a flat hand'};
      if (D <= 90) return {name: 'carried on the palm', family: 'platform', kind: 'platform', opts: {palm: [-90, 40]}, hands: 2, layer: 'on', across: false,
        why: 'too big to close on: it sits on the upturned palm and the other hand steadies it', avoid: 'a loaf gripped from above like a pebble'};
      return gripFor({shape: 'jar', d: D});
    }
    case 'cup': return {name: 'cup wrap', family: 'power', kind: 'grip', opts: {gripD: c(d ?? 26, 18, 40), aim: 90}, hands: 1, layer: 'through', across: true,
      why: 'the fingers wrap round the side of the cup, thumb on the near side, the cup upright', avoid: 'a cup balanced on the fingertips, or tilted while it is full'};
    case 'bowl': return {name: 'platform', family: 'platform', kind: 'platform', opts: {palm: [-90, 40]}, hands: (d ?? 50) > 60 ? 2 : 1, layer: 'on', across: false,
      why: 'the flat upturned palm is under it, fingers together, the thumb at the rim', avoid: 'a full bowl held by its rim with one pinch'};
    case 'slab': {
      if (o.use === 'carry' || o.use === 'work') return {name: 'lateral pinch', family: 'lateral', kind: 'lateral', opts: {}, hands: 1, layer: 'through', across: false,
        why: 'the thumb presses the flat thing against the side of the index finger', avoid: 'a flat thing gripped like a staff'};
      return {name: 'resting on the palm', family: 'platform', kind: 'platform', opts: {palm: [-90, 40]}, hands: 1, layer: 'on', across: false,
        why: 'a book or tablet rests on the open palm at the chest (as in the icons), the fingers under its far edge', avoid: 'a hand passing through the cover, or a book with no hand under it'};
    }
    case 'sheet': return {name: 'lateral pinch', family: 'lateral', kind: 'lateral', opts: {}, hands: 1, layer: 'through', across: false,
      why: 'cloth, a hem or a page is pinched between the thumb pad and the side of the index finger', avoid: 'cloth lying on a stiff open hand'};
    case 'jar': return {name: 'two-hand hold', family: 'contact', kind: 'hug', opts: {gripD: c(d ?? 90, 50, 400)}, hands: 2, layer: 'under', across: false,
      why: 'both palms lie on its sides a little under the widest part and the fingers follow its curve; the weight is close to the body', avoid: 'a big jar held out in front with straight arms, or with the fingertips only'};
    case 'roller': return {name: 'roller grip', family: 'power', kind: 'grip', opts: {gripD: c(d ?? 10, 7, 18)}, hands: 2, layer: 'through', across: true,
      why: 'one hand on each roller, a scroll-width apart, the sheet stretched between them', avoid: 'two fists touching, or an open scroll held by one hand'};
    case 'limb': return {name: 'wrist grip', family: 'power', kind: 'grip', opts: {gripD: c(d ?? 22, 16, 34)}, hands: 1, layer: 'through', across: true,
      why: 'the hand closes round the wrist from above: the fingers cross the forearm, the thumb on the near side', avoid: 'holding the other person by the fingertips when the story says "by the wrist"'};
    case 'hand': return {name: 'handshake', family: 'power', kind: 'grip', opts: {gripD: c(d ?? 30, 24, 36), aim: 90}, hands: 1, layer: 'through', across: true,
      why: 'the two hands meet thumb-side up, web to web; each set of fingers wraps the far edge of the other hand', avoid: 'two flat palms pressed like a clap, or hands meeting far out at arm length'};
    case 'surface': return {name: 'laid hand', family: 'contact', kind: (d ?? 999) < 200 ? 'hug' : 'rest', opts: (d ?? 999) < 200 ? {gripD: d} : {}, hands: 1, layer: 'under', across: false,
      why: 'the whole palm lies on it and the fingers take its shape', avoid: 'a stiff board hand that touches only with the fingertips'};
    case 'bundle': return {name: 'cradle', family: 'contact', kind: 'hug', opts: {gripD: c(d ?? 60, 40, 120)}, hands: 2, layer: 'under', across: false,
      why: 'the head in the crook of one elbow, that forearm under the body, the other hand over the chest or under the legs', avoid: 'a baby held at the belly like a parcel, or out at arm length'};
  }
}

/** How much of a hand to draw at a given size on screen (hand length in pixels) - the simplification rules animators use:
 *  the silhouette first, the thumb always its own wedge, fingers grouped before they turn into a comb of thin lines. */
export const handDetailFor = (handPx: number): 'full' | 'mid' | 'far' => (handPx < 30 ? 'far' : handPx < 62 ? 'mid' : 'full');

/** The grip table as text (for docs and the QA sheet). */
export const gripTable = (): string =>
  (['shaft', 'rope', 'handle', 'pen', 'small', 'ball', 'cup', 'bowl', 'slab', 'sheet', 'jar', 'roller', 'limb', 'hand', 'surface', 'bundle'] as GripShape[])
    .map((s) => { const g = gripFor({shape: s}); return `${s.padEnd(8)} ${g.name.padEnd(20)} ${g.family.padEnd(10)} ${String(g.kind).padEnd(9)} ${g.hands} hand${g.hands > 1 ? 's' : ' '}  ${g.why}`; }).join('\n');
