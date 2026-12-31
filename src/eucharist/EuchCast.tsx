/* THE CAST of "eucharist" (docs/eucharist/cards.md). One look per person, kept in every shot and every place.
   Everyone stands inside <LampstandStyle people="2027"> and is drawn through LampRig.
     <Jesus/>        the channel's own look: long centre-parted hair, full beard, dark red tunic, blue cloak. Always `holy`.
     <Peter/>        the Gospel years: dark hair, short dark beard, blue tunic, ochre cloak. `holy`.
     <Apostle i/>    the other eleven (i 0..10), eleven different faces, ages 20 to 45; i 0 is Andrew, i 1 the youngest (John). `holy`.
     ARGUER_A/B/C, BREAD_MAN, crowdPerson(i)   the people of Capernaum (bodies for <LampRig {...body} />)
     IGNATIUS (holy), SOLDIER_1/2, PRESIDER, READER, HELPER, OLD_WOMAN, romePerson(i)   AD 110 and AD 155
   SAYS: the mouth tracks. A mouth moves ONLY on its own track: <Jesus says={SAYS.flesh} />. Everyone else gets nothing and stays shut. */
import React from 'react';
import type {Look} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {ANDREW, PETER_GOSPEL, ROMAN_AUXILIARY} from '../lore/loreCast';
import {castPerson, castRig2027, type CastSpec} from '../characters/Casting';
import {LampRig, lampLook, type LampRigProps} from '../engine/Lampstand';
import {makePhonemeMouth, type PhoneTrack} from '../engine/face/PhonemeMouth';
import phonesJson from '../data/eucharist_phones.json';
import {at, endOf} from './euchTimes';

const SANDAL = '#6A4A2E';
const phones = phonesJson as unknown as PhoneTrack;
const says = (from: string, to: string, after: number, holy = false) => makePhonemeMouth(phones, {from: at(from, after) - 0.03, to: endOf(to, after) + 0.05, ...(holy ? {holy: true} : {})});
/** the mouth of ONE speaker on his own words (recording time = video time) */
export const SAYS = {
  /** Jesus, 8.7 to 12.3 s: "The bread that I will give... is my flesh." */
  flesh: says('The bread that', 'my flesh', 8.5, true),
  /** the arguing man, 13.6 to 16.4 s: "How can this man give us his flesh to eat?" */
  how: says('How can', 'to eat', 13),
  /** Jesus, 22.7 to 28.9 s: "Unless you eat ... you have no life in you." */
  unless: says('Unless you eat', 'life in you', 22.5, true),
  /** Jesus, 39.4 to 44.3 s: "For my flesh is true food, and my blood is true drink." */
  trueFood: says('For my flesh', 'true drink', 39, true),
  /** Jesus, 49.0 to 50.9 s: "Do you want to go away as well?" */
  goAway: says('Do you want', 'as well', 48.5, true),
  /** Peter, 55.2 to 56.5 s: "Lord, to whom shall we go?" (his "Lord" starts a little before the cut S16c) */
  peter: says('Lord', 'we go', 54, true),
  /** Jesus, 62.1 to 63.3 s: "This is my body." */
  body: says('This is my body', 'my body', 61.8, true),
} as const;

type P = Omit<LampRigProps, 'look'>;
/* ---------------------------------------------------------------- the holy figures */
export const JESUS: Look = lampLook({...CHRIST, feet: SANDAL} as Look);
export const PETER_L: Look = lampLook({...PETER_GOSPEL, feet: SANDAL} as Look);
export const Jesus: React.FC<P> = (p) => <LampRig {...p} look={JESUS} holy />;
export const Peter: React.FC<P> = (p) => <LampRig {...({build: 1.12, heightK: 0.99, ...p} as P)} look={PETER_L} holy />;

type Body = ReturnType<typeof castRig2027>;
const judea = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}): Body => {
  const r = castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', ...spec}));
  /* cast sheet 2026-12-30: hair style 'long' has no drawn locks and read as a dark hood on a bare head: such a man gets the jaw-length cut */
  const hairStyle = r.look.hairStyle === 'long' ? 'bob' : r.look.hairStyle;
  return {...r, look: lampLook({...r.look, hairStyle, feet: SANDAL, ...over, face: {...r.look.face, ...(over.face ?? {})}} as Look)};
};
/** the other eleven. Fixed seeds: the same eleven men in the synagogue and at the supper. Plain Galilean dress, bare heads. */
/* cast sheet 2026-12-30: the first eleven were too much alike (short dark hair, short dark beard, six times) and two heads were far
   bigger than the rest. Now: four hair cuts, five hair colours, seven beards, heads within 0.95 to 1.02. No corner marks on any cloak. */
const AP = (spec: Omit<CastSpec, 'era' | 'people'>, robe: [string, string], over: Partial<Look> = {}, rig: Partial<Body> = {}): Body => {
  const b = judea(spec, {robe: robe[0], robeShade: robe[1], sleeveColor: robe[0], head: 'none', gammadia: undefined, ...over});
  return {...b, ...rig};
};
const ELEVEN: Body[] = [
  {...judea({sex: 'm', age: 38, cls: 'common', role: 'fisherman', seed: 6101}), look: lampLook({...ANDREW, hairStyle: 'bob', hair: '#3A2A1E', beardColor: '#3A2A1E', beard: 'full', feet: SANDAL, face: {...ANDREW.face, lines: false}} as Look)},
  AP({sex: 'm', age: 20, cls: 'common', role: 'fisherman', seed: 6102}, ['#A2463A', '#7C3229'], {beard: 'none', hairStyle: 'short', hairLine: 'part', hair: '#5A3A22', himation: undefined}, {headW: 0.98}),
  AP({sex: 'm', age: 27, cls: 'common', role: 'fisherman', seed: 6103}, ['#6C7F5A', '#515F43'], {hairLine: undefined, beard: 'trimmed', hair: '#4A3422', beardColor: '#4A3422'}),
  AP({sex: 'm', age: 33, cls: 'common', role: 'craftsman', seed: 6104}, ['#B89A66', '#95794A'], {beard: 'medium', beardCut: 'round'}, {headW: 1.0}),
  AP({sex: 'm', age: 41, cls: 'wealthy', role: 'official', seed: 6105}, ['#D4C6A4', '#B2A482'], {himation: '#6A4E6E', hair: '#3E362E', beardColor: '#3E362E'}, {headW: 1.0}),
  AP({sex: 'm', age: 30, cls: 'common', role: 'farmer', seed: 6106}, ['#8A5E3C', '#69462B'], {hairStyle: 'bob', beard: 'short', beardCut: 'square'}),
  AP({sex: 'm', age: 24, cls: 'poor', role: 'any', seed: 6107}, ['#C4B28A', '#A1906A'], {himation: '#58705E', hairLine: 'high', hair: '#5E3E26', beard: 'trimmed', beardColor: '#5E3E26'}),
  AP({sex: 'm', age: 45, cls: 'common', role: 'craftsman', seed: 6108}, ['#5E6E86', '#465368'], {hair: '#4E4740', beard: 'short', beardCut: 'square', beardColor: '#544C44'}, {headW: 0.99, heightK: 1.03}),
  AP({sex: 'm', age: 35, cls: 'common', role: 'merchant', seed: 6109}, ['#9A7A4A', '#785E36'], {himation: '#7A3E30'}),
  AP({sex: 'm', age: 29, cls: 'poor', role: 'traveller', seed: 6110}, ['#B3A58C', '#90826A'], {hairLine: 'receding', beard: 'short', beardCut: 'round', hair: '#2E2018', beardColor: '#2E2018'}),
  AP({sex: 'm', age: 32, cls: 'common', role: 'any', seed: 6111}, ['#7C6A8A', '#5E4F6A'], {himation: '#B9A37A', hairLine: 'part', hair: '#3A2A1E'}),
];
export const APOSTLE_BODIES = ELEVEN;
export const Apostle: React.FC<P & {i: number}> = ({i, ...p}) => { const b = ELEVEN[((i % 11) + 11) % 11]; return <LampRig {...({...b, ...p} as LampRigProps)} look={b.look} holy />; };

/* ---------------------------------------------------------------- Capernaum */
export const ARGUER_A: Body = judea({sex: 'm', age: 35, cls: 'common', role: 'craftsman', seed: 6201}, {robe: '#93644A', robeShade: '#704A36', sleeveColor: '#93644A', head: 'none'});
export const ARGUER_B: Body = judea({sex: 'm', age: 55, cls: 'wealthy', role: 'merchant', seed: 6202}, {robe: '#D8CCAE', robeShade: '#B6A98A', sleeveColor: '#D8CCAE', himation: '#4E5E78'});
export const ARGUER_C: Body = judea({sex: 'm', age: 44, cls: 'common', role: 'farmer', seed: 6203}, {robe: '#77804E', robeShade: '#5A6239', sleeveColor: '#77804E', head: 'none'});
/* cast sheet: his long hair read as a black hood; now short hair that has gone back at the temples */
export const BREAD_MAN: Body = judea({sex: 'm', age: 40, cls: 'poor', role: 'fisherman', seed: 6204}, {robe: '#D6CBB0', robeShade: '#B3A88D', sleeveColor: '#D6CBB0', himation: undefined, head: 'none', hairStyle: 'short', hairLine: 'receding',
  /* a pale undyed tunic (was khaki #9C8E72): the brown bread in his hand is the first thing that happens in the video, and on khaki it had little contrast (opening gate, draft 15) */
  /* a slate-blue cloth sash, not the dark leather belt: the bread lies in his hand right in front of it in the first frame; on a brown belt the crust read as the belt's end, on a pale sash the torn end did (opening gate, draft 14) */
  belt: '#56667A'});
const CROWD_SPECS: Omit<CastSpec, 'era' | 'people'>[] = [
  {sex: 'm', age: 52, cls: 'common', role: 'farmer', seed: 6301}, {sex: 'f', age: 34, cls: 'common', seed: 6302}, {sex: 'm', age: 23, cls: 'poor', role: 'fisherman', seed: 6303},
  {sex: 'f', age: 61, cls: 'common', role: 'widow', seed: 6304}, {sex: 'm', age: 67, cls: 'common', role: 'any', seed: 6305}, {sex: 'm', age: 31, cls: 'common', role: 'craftsman', seed: 6306},
  {sex: 'f', age: 26, cls: 'poor', seed: 6307}, {sex: 'm', age: 9, cls: 'common', seed: 6308}, {sex: 'm', age: 47, cls: 'wealthy', role: 'merchant', seed: 6309},
  {sex: 'm', age: 28, cls: 'common', role: 'shepherd', seed: 6310}, {sex: 'f', age: 45, cls: 'common', seed: 6311}, {sex: 'm', age: 58, cls: 'poor', role: 'fisherman', seed: 6312},
  {sex: 'm', age: 36, cls: 'common', role: 'farmer', seed: 6313}, {sex: 'f', age: 12, cls: 'common', seed: 6314}, {sex: 'm', age: 42, cls: 'common', role: 'scribe', seed: 6315},
  {sex: 'm', age: 19, cls: 'poor', role: 'servant', seed: 6316}, {sex: 'f', age: 52, cls: 'wealthy', seed: 6317}, {sex: 'm', age: 63, cls: 'common', role: 'craftsman', seed: 6318},
  {sex: 'm', age: 33, cls: 'poor', role: 'beggar', seed: 6319}, {sex: 'f', age: 30, cls: 'common', seed: 6320}, {sex: 'm', age: 50, cls: 'common', role: 'fisherman', seed: 6321},
  {sex: 'm', age: 25, cls: 'common', role: 'traveller', seed: 6322}, {sex: 'm', age: 39, cls: 'common', role: 'any', seed: 6323}, {sex: 'f', age: 70, cls: 'poor', role: 'widow', seed: 6324},
  {sex: 'm', age: 44, cls: 'common', role: 'farmer', seed: 6325}, {sex: 'm', age: 30, cls: 'common', role: 'craftsman', seed: 6326}, {sex: 'f', age: 38, cls: 'common', seed: 6327},
  {sex: 'm', age: 56, cls: 'common', role: 'merchant', seed: 6328}, {sex: 'm', age: 21, cls: 'common', role: 'fisherman', seed: 6329}, {sex: 'm', age: 35, cls: 'poor', role: 'any', seed: 6330},
];
const crowdMemo = new Map<number, Body>();
/** person i of the Capernaum crowd (i 0..29; the same i is the same person in every shot) */
/* stills of S09, 2026-12-30: crowd man 0 stands on Christ's other side from the older arguer and read as his twin (the same head-cloth,
   the same long grey beard). He is bare-headed now, with a shorter beard. Nothing else about him changes. */
const CROWD_OVER: Record<number, Partial<Look>> = {0: {head: 'none', beard: 'full'}};
export const crowdPerson = (i: number): Body => { const k = ((i % 30) + 30) % 30; let b = crowdMemo.get(k); if (!b) { b = judea(CROWD_SPECS[k], CROWD_OVER[k] ?? {}); crowdMemo.set(k, b); } return b; };
export const CROWD_N = 30;

/* ---------------------------------------------------------------- AD 110 and AD 155 (no vestments, no mitre, no cross on anyone) */
const PLAIN = {tassels: undefined, gammadia: undefined, head: 'none'} as Partial<Look>;
/** Ignatius of Antioch, an old man on the road to Rome: grey hair, long grey beard, a plain undyed tunic and a brown cloak. `holy` on his rig. */
export const IGNATIUS: Body = judea({sex: 'm', age: 70, cls: 'common', role: 'traveller', seed: 6401}, {...PLAIN, robe: '#D9CFB8', robeShade: '#B7AC93', sleeveColor: '#D9CFB8', himation: '#6E5440', hair: '#B9B4AB', hairStyle: 'short', hairLine: 'receding', beard: 'long', beardColor: '#C4BFB6', skin: '#D2A47C', skinShade: '#B08460'});
/* cast sheet: the `chlamys` cloak draws a gold panel on the chest (court dress of a later century): taken off. His tunic is undyed wool, so the two guards are not "red everything" (cards, trap list). */
export const SOLDIER_1: Body = {...judea({sex: 'm', age: 29, cls: 'common', role: 'any', seed: 6402}), look: lampLook({...ROMAN_AUXILIARY, robe: '#C9BDA2', robeShade: '#A69A80', beard: 'trimmed', beardColor: '#2A1E16'} as Look)};
export const SOLDIER_2: Body = {...judea({sex: 'm', age: 37, cls: 'common', role: 'any', seed: 6403}), look: lampLook({...ROMAN_AUXILIARY, skin: '#C4946A', skinShade: '#A2764E', beard: 'short', beardColor: '#2A1E16'} as Look)};
const rome = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}): Body => {
  const r = castRig2027(castPerson({era: 'earlyChurch', people: 'roman', ...spec}));
  return {...r, look: lampLook({...r.look, feet: SANDAL, ...over, face: {...r.look.face, ...(over.face ?? {})}} as Look)};
};
/** the one who presides: a plain man of about 55 in a white tunic and a plain cloak */
export const PRESIDER: Body = rome({sex: 'm', age: 55, cls: 'common', role: 'any', seed: 6501}, {robe: '#EDE6D4', robeShade: '#CBC3AE', sleeveColor: '#EDE6D4', himation: '#7A6A58'});
export const READER: Body = rome({sex: 'm', age: 26, cls: 'common', role: 'scribe', seed: 6502});
/* cast sheet: he stood a head bigger than everyone in the room: brought back to an ordinary size */
export const HELPER: Body = {...rome({sex: 'm', age: 32, cls: 'common', role: 'servant', seed: 6503}, {robe: '#D8D0BC', robeShade: '#B6AD98', sleeveColor: '#D8D0BC'}), heightK: 1.0, headW: 0.98};
export const OLD_WOMAN: Body = rome({sex: 'f', age: 76, cls: 'poor', role: 'widow', seed: 6504, indoors: false});
const ROME_SPECS: Omit<CastSpec, 'era' | 'people'>[] = [
  {sex: 'f', age: 29, cls: 'common', seed: 6601}, {sex: 'm', age: 64, cls: 'common', role: 'craftsman', seed: 6602}, {sex: 'm', age: 10, cls: 'common', seed: 6603}, {sex: 'f', age: 48, cls: 'wealthy', seed: 6604},
  {sex: 'm', age: 35, cls: 'poor', role: 'servant', seed: 6605}, {sex: 'f', age: 19, cls: 'poor', role: 'servant', seed: 6606}, {sex: 'm', age: 43, cls: 'common', role: 'merchant', seed: 6607}, {sex: 'f', age: 66, cls: 'common', role: 'widow', seed: 6608},
  {sex: 'm', age: 22, cls: 'common', role: 'craftsman', seed: 6609}, {sex: 'f', age: 7, cls: 'common', seed: 6610}, {sex: 'm', age: 51, cls: 'wealthy', role: 'official', seed: 6611}, {sex: 'f', age: 36, cls: 'common', seed: 6612},
  {sex: 'm', age: 30, cls: 'poor', role: 'any', seed: 6613}, {sex: 'm', age: 58, cls: 'common', role: 'any', seed: 6614}, {sex: 'f', age: 24, cls: 'common', seed: 6615}, {sex: 'm', age: 40, cls: 'common', role: 'craftsman', seed: 6616},
];
const romeMemo = new Map<number, Body>();
/** person i of the Sunday gathering in Rome (i 0..15) */
export const romePerson = (i: number): Body => { const k = ((i % 16) + 16) % 16; let b = romeMemo.get(k); if (!b) { b = rome(ROME_SPECS[k]); romeMemo.set(k, b); } return b; };
export const ROME_N = 16;
