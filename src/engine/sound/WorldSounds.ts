/* WORLD SOUNDS — the named sound SLOTS the scene sound planner uses, the reverb SPACE per place, and the PLACE × HOUR
   soundscape table (sound-design skill `.claude/skills/sound-design/`, 2026-12-18; research docs/research/MASTERY_2026-12/05_SOUND.md).

   FILES: every slot is a set of prepared files `public/sfx_lib/world/<slot>-<n>.wav` (git-ignored), built from the big
   library by `python tools/sfx_prep_world.py` (picks in tools/sfx_world_picks.json). The prep tool NORMALISES them so the
   planner can set levels without listening:
     beds / walla / room tones → integrated loudness −20 LUFS, seamless loop (equal-power crossfade at the seam), a gentle
                                 −3 dB "voice pocket" at 1–4 kHz baked in
     one-shots (spots)         → loudest 400 ms (momentary max) = −20 LUFS
   and also writes a "-far" copy of every one-shot (low-passed at 3.5 kHz + a short room) for sources more than ~14 m away,
   so the Remotion-only path gets distance colour without filters. A missing file is skipped with one warning.

   LEVELS in this file are in LU RELATIVE TO THE VOICE (the narration measured as integrated loudness, default −16 LUFS = the
   tools/voice_polish.sh target). Evidence (05_SOUND.md §4): Torcoli et al., JAES 2019 — listeners want ≥ 10 LU between
   commentary and music and ≥ 15 LU between commentary and ambience, and non-experts want ≈ 4 LU MORE than experts; the
   channel's own rule "effects 10–14 dB under the VO". So: beds −19 LU under speech, rising to −14 LU in pauses; spots
   −12…−16 LU at the reference distance. */

export type SlotKind = 'bed' | 'walla' | 'spot' | 'roomtone';
export type Slot = {
  kind: SlotKind;
  /** how many variants to look for (`<slot>-1.wav` … `-n.wav`) — spots round-robin through them, beds pick by seed */
  variants: number;
  /** level relative to the voice (LU) at the reference distance (spots) or as a bed under speech */
  rel: number;
  /** spots: reference distance in metres for `rel` (inverse-distance law beyond it) */
  refM?: number;
  /** what the slot is for (shown in the planner report + skill docs) */
  what: string;
  /** a vocal / call (animal cry, bird call, human gasp): scheduled into narration PAUSES, never on top of words */
  vocal?: boolean;
};

/** dB of loudness every prepared file is normalised to (see the header) */
export const WORLD_FILE_LUFS = -20;
export const WORLD_DIR = 'sfx_lib/world';

export const SLOTS: Record<string, Slot> = {
  /* ---------------- beds (ambience) — one per place family, looped, crossfaded at changes ---------------- */
  'bed.town.day': {kind: 'bed', variants: 2, rel: -19, what: 'a stone town by day: distant life, birds, faint far voices, no traffic'},
  'bed.town.night': {kind: 'bed', variants: 2, rel: -20, what: 'a town at night: crickets, a far dog, stillness'},
  'bed.village.day': {kind: 'bed', variants: 2, rel: -19, what: 'a village / farmyard: hens, far goats, sparrows, breeze'},
  'bed.countryside': {kind: 'bed', variants: 2, rel: -19, what: 'fields and hills: larks, insects, wind in grass'},
  'bed.lakeshore': {kind: 'bed', variants: 2, rel: -18, what: 'small waves lapping on pebbles/sand, light wind (Sea of Galilee)'},
  'bed.sea': {kind: 'bed', variants: 2, rel: -18, what: 'open sea / harbour swell, surf on a beach'},
  'bed.stream': {kind: 'bed', variants: 1, rel: -20, what: 'a brook / the Jordan running over stones'},
  'bed.garden.dawn': {kind: 'bed', variants: 2, rel: -21, what: 'a garden at dawn: sparse birds, hush, a breath of wind'},
  'bed.desert.wind': {kind: 'bed', variants: 2, rel: -19, what: 'wilderness wind over rock and sand, very sparse life'},
  'bed.night.insects': {kind: 'bed', variants: 2, rel: -21, what: 'night insects / crickets in the open'},
  'bed.rain': {kind: 'bed', variants: 2, rel: -17, what: 'rain (outdoor)'},
  'bed.storm': {kind: 'bed', variants: 2, rel: -15, what: 'storm wind + rain (sea storm, Mark 4)'},
  'bed.fire.camp': {kind: 'bed', variants: 1, rel: -20, what: 'a fire of coals / campfire crackle (John 18:18, 21:9)'},
  'bed.interior.stone': {kind: 'roomtone', variants: 2, rel: -27, what: 'a stone room: low air, faint outside life through the door'},
  'bed.interior.large': {kind: 'roomtone', variants: 1, rel: -25, what: 'a large stone hall / basilica / Temple stoa air'},
  'bed.cave': {kind: 'roomtone', variants: 2, rel: -26, what: 'a cave / rock-cut tomb: dark air, a rare drip'},
  'bed.battle.camp': {kind: 'bed', variants: 1, rel: -18, what: 'an army camp: distant men, metal, fires (no gunfire)'},
  /* ---------------- walla (crowd voices — never intelligible words) ---------------- */
  'walla.sparse': {kind: 'walla', variants: 2, rel: -23, what: 'a few far voices, occasional laugh'},
  'walla.medium': {kind: 'walla', variants: 2, rel: -21, what: 'a market / street: many voices, no single word'},
  'walla.busy': {kind: 'walla', variants: 2, rel: -19, what: 'a dense crowd (festival, Temple court)'},
  'walla.group': {kind: 'walla', variants: 3, rel: -15, refM: 3, what: 'one small group talking (an F-formation): murmur at its position'},
  'walla.tense': {kind: 'walla', variants: 1, rel: -20, what: 'an uneasy crowd murmur (trial, Golgotha)'},
  /* ---------------- spots (one-shots tied to something seen) ---------------- */
  'step.stone': {kind: 'spot', variants: 8, rel: -14, refM: 2, what: 'sandal / bare foot on stone paving'},
  'step.dirt': {kind: 'spot', variants: 8, rel: -14, refM: 2, what: 'sandal on packed earth / gravel'},
  'step.sand': {kind: 'spot', variants: 8, rel: -15, refM: 2, what: 'foot on sand / pebble beach'},
  'step.wood': {kind: 'spot', variants: 6, rel: -14, refM: 2, what: 'foot on a wooden deck / floor'},
  'step.grass': {kind: 'spot', variants: 6, rel: -16, refM: 2, what: 'foot in grass / leaves'},
  'hoof.donkey': {kind: 'spot', variants: 6, rel: -15, refM: 3, what: 'small hoof on stone/earth (donkey, goat)'},
  'hoof.horse': {kind: 'spot', variants: 6, rel: -13, refM: 3, what: 'horse hoof'},
  'cloth.move': {kind: 'spot', variants: 6, rel: -18, refM: 1.5, what: 'robe / wool cloth movement'},
  'vox.donkey': {kind: 'spot', variants: 3, rel: -14, refM: 6, vocal: true, what: 'donkey bray'},
  'vox.sheep': {kind: 'spot', variants: 4, rel: -16, refM: 6, vocal: true, what: 'sheep / lamb bleat'},
  'vox.goat': {kind: 'spot', variants: 3, rel: -16, refM: 6, vocal: true, what: 'goat bleat'},
  'vox.rooster': {kind: 'spot', variants: 2, rel: -16, refM: 15, vocal: true, what: 'rooster crow (dawn; Mark 14:72)'},
  'vox.hen': {kind: 'spot', variants: 3, rel: -18, refM: 4, vocal: true, what: 'hen cluck'},
  'vox.dog': {kind: 'spot', variants: 3, rel: -17, refM: 15, vocal: true, what: 'dog bark (far)'},
  'vox.camel': {kind: 'spot', variants: 2, rel: -15, refM: 6, vocal: true, what: 'camel groan'},
  'vox.cattle': {kind: 'spot', variants: 2, rel: -16, refM: 10, vocal: true, what: 'ox / cow low'},
  'vox.horse': {kind: 'spot', variants: 2, rel: -15, refM: 8, vocal: true, what: 'horse snort / whinny'},
  'bird.pigeon': {kind: 'spot', variants: 4, rel: -19, refM: 5, vocal: true, what: 'rock dove coo / wing claps'},
  'bird.sparrow': {kind: 'spot', variants: 4, rel: -20, refM: 5, vocal: true, what: 'house sparrow chirps'},
  'bird.swift': {kind: 'spot', variants: 3, rel: -21, refM: 20, vocal: true, what: 'swifts screaming overhead (dusk)'},
  'bird.gull': {kind: 'spot', variants: 4, rel: -18, refM: 20, vocal: true, what: 'gull calls'},
  'bird.lark': {kind: 'spot', variants: 2, rel: -21, refM: 20, vocal: true, what: 'crested lark / skylark song'},
  'bird.raven': {kind: 'spot', variants: 2, rel: -18, refM: 20, vocal: true, what: 'raven / hooded crow call'},
  'bird.kite': {kind: 'spot', variants: 2, rel: -20, refM: 40, vocal: true, what: 'kite / raptor cry high above'},
  'bird.wings': {kind: 'spot', variants: 3, rel: -19, refM: 4, what: 'wing flutter (pigeons lifting off)'},
  'boat.creak': {kind: 'spot', variants: 4, rel: -16, refM: 6, what: 'wooden hull / mast / rope creak'},
  'boat.oar': {kind: 'spot', variants: 4, rel: -15, refM: 6, what: 'oar dip + pull'},
  'water.slap': {kind: 'spot', variants: 4, rel: -16, refM: 4, what: 'small wave slap on a hull / stones'},
  'rope.creak': {kind: 'spot', variants: 3, rel: -18, refM: 3, what: 'rope under load'},
  'fire.crackle': {kind: 'spot', variants: 3, rel: -18, refM: 3, what: 'oven / brazier crackle (loopable)'},
  'pottery.clink': {kind: 'spot', variants: 4, rel: -17, refM: 3, what: 'clay jar / bowl knock'},
  'wood.knock': {kind: 'spot', variants: 4, rel: -17, refM: 4, what: 'wooden stall / box / tool knock'},
  'carpentry.far': {kind: 'spot', variants: 3, rel: -20, refM: 15, what: 'a far mallet / adze at work'},
  'metal.armour': {kind: 'spot', variants: 4, rel: -16, refM: 3, what: 'mail / armour jingle (Roman soldier moving)'},
  'stone.scrape': {kind: 'spot', variants: 3, rel: -14, refM: 3, what: 'stone on stone scrape (millstone, tomb stone)'},
  'paper.scroll': {kind: 'spot', variants: 3, rel: -16, refM: 1.5, what: 'scroll / parchment handled'},
  /* Ultra T30 (automatic foley): three actions the engines can now report by themselves */
  'water.pour': {kind: 'spot', variants: 4, rel: -16, refM: 2, what: 'water poured from a jar into a basin / cup'},
  'pottery.break': {kind: 'spot', variants: 4, rel: -13, refM: 3, what: 'a clay jar breaking on a stone floor'},
  'metal.coin': {kind: 'spot', variants: 4, rel: -17, refM: 2, what: 'coins on wood or stone (a few, not a bag)'},
  'door.wood': {kind: 'spot', variants: 3, rel: -16, refM: 3, what: 'a wooden door swinging on its pivots (creak)'},
  'human.gasp': {kind: 'spot', variants: 3, rel: -16, refM: 2, vocal: true, what: 'a crowd / person gasp (reaction)'},
};

/* ---------------- spaces: the reverb each place puts on everything IN it (never on the narrator) ---------------- */
export type SpaceName = 'openField' | 'street' | 'courtyard' | 'lakeshore' | 'stoneRoom' | 'largeHall' | 'caveTomb';
export type Space = {
  /** reverberation time (s) — how long the room rings */
  rt60: number;
  /** time from the direct sound to the first reflections (ms) */
  preDelayMs: number;
  /** the tail loses highs above this (Hz) — stone + air damp the tail */
  dampHz: number;
  /** early reflections: [delay ms, gain dB] (walls / buildings nearby) */
  early: [number, number][];
  /** wet level for a source 2 m away (dB below the dry) — grows with distance in the planner */
  wetAt2m: number;
  what: string;
};
/** Values: Sabine-style RT60 estimates for the materials and volumes (05_SOUND.md §6): small plastered stone room 0.6–0.9 s,
 *  large stone hall/basilica 2–4 s (we use 2.2 so it never smears the voice), rock-cut tomb/cave 1.0–1.6 s and dark,
 *  courtyards ≈ 0.4–0.6 s with strong early slaps from the walls, open country ≈ no tail (a little ground reflection). */
export const SPACES: Record<SpaceName, Space> = {
  openField: {rt60: 0.18, preDelayMs: 8, dampHz: 6000, early: [[9, -14]], wetAt2m: -26, what: 'hills, fields, wilderness, a garden'},
  street: {rt60: 0.45, preDelayMs: 12, dampHz: 7000, early: [[11, -10], [23, -13], [37, -16]], wetAt2m: -20, what: 'a lane between stone houses, a market'},
  courtyard: {rt60: 0.6, preDelayMs: 14, dampHz: 7500, early: [[13, -9], [27, -11], [41, -14]], wetAt2m: -18, what: 'an open courtyard ringed by walls, a city gate passage'},
  lakeshore: {rt60: 0.25, preDelayMs: 10, dampHz: 6500, early: [[16, -16]], wetAt2m: -24, what: 'a beach / shore (water reflects a little)'},
  stoneRoom: {rt60: 0.8, preDelayMs: 6, dampHz: 6000, early: [[5, -8], [9, -10], [14, -12]], wetAt2m: -15, what: 'a house room, a cell, a small chamber'},
  largeHall: {rt60: 2.2, preDelayMs: 28, dampHz: 5000, early: [[25, -10], [48, -12], [71, -14]], wetAt2m: -12, what: 'a basilica, the Temple stoa, a palace hall, a synagogue'},
  caveTomb: {rt60: 1.3, preDelayMs: 5, dampHz: 3500, early: [[4, -7], [8, -9], [12, -11]], wetAt2m: -12, what: 'a cave, a rock-cut tomb, a cistern'},
};

/* ---------------- the PLACE × HOUR table: the bed(s), walla, space and the spot menu ---------------- */
import type {PlaceKind, Hour} from '../world/Density';
export type Soundscape = {
  beds: string[];
  /** extra bed by hour (replaces `beds` when present) */
  hourBeds?: Partial<Record<Hour, string[]>>;
  space: SpaceName;
  /** occasional background spots (no picture needed — they live in the bed's world): [slot, per minute] */
  ambientSpots?: [string, number][];
  hourSpots?: Partial<Record<Hour, [string, number][]>>;
  /** this place takes walla from the crowd density */
  walla: boolean;
  surface: 'stone' | 'dirt' | 'sand' | 'wood' | 'grass';
  note?: string;
};
export const SOUNDSCAPES: Record<PlaceKind, Soundscape> = {
  cityStreet: {beds: ['bed.town.day'], hourBeds: {night: ['bed.town.night'], dusk: ['bed.town.day']}, space: 'street', walla: true, surface: 'stone',
    ambientSpots: [['bird.sparrow', 3], ['vox.dog', 0.6], ['carpentry.far', 0.8], ['pottery.clink', 1]], hourSpots: {dawn: [['vox.rooster', 1.2], ['bird.sparrow', 4]], dusk: [['bird.swift', 3]], night: [['vox.dog', 1]]}},
  market: {beds: ['bed.town.day'], space: 'street', walla: true, surface: 'stone',
    ambientSpots: [['pottery.clink', 3], ['wood.knock', 2], ['bird.pigeon', 2], ['vox.hen', 1.5], ['vox.donkey', 0.4], ['vox.sheep', 0.6]],
    note: 'Markets are the loudest everyday place — and still: the walla never wins over the narrator (−19 LU busy).'},
  cityGate: {beds: ['bed.town.day'], space: 'courtyard', walla: true, surface: 'stone',
    ambientSpots: [['vox.donkey', 0.5], ['vox.camel', 0.3], ['bird.pigeon', 1], ['wood.knock', 1]]},
  harbour: {beds: ['bed.sea'], space: 'lakeshore', walla: true, surface: 'stone',
    ambientSpots: [['bird.gull', 4], ['rope.creak', 2], ['boat.creak', 2], ['water.slap', 3]]},
  shore: {beds: ['bed.lakeshore'], space: 'lakeshore', walla: false, surface: 'sand',
    ambientSpots: [['bird.gull', 3], ['water.slap', 2]], hourSpots: {dawn: [['bird.gull', 2]], night: [['bed.night.insects', 0]]}},
  lakeBoat: {beds: ['bed.lakeshore'], space: 'openField', walla: false, surface: 'wood',
    ambientSpots: [['boat.creak', 4], ['water.slap', 4], ['rope.creak', 2], ['bird.gull', 1.5]]},
  village: {beds: ['bed.village.day'], hourBeds: {night: ['bed.night.insects']}, space: 'courtyard', walla: true, surface: 'dirt',
    ambientSpots: [['vox.hen', 2], ['vox.goat', 0.8], ['bird.sparrow', 3], ['vox.dog', 0.5]], hourSpots: {dawn: [['vox.rooster', 1.5]]}},
  well: {beds: ['bed.village.day'], space: 'openField', walla: true, surface: 'stone',
    ambientSpots: [['vox.sheep', 1], ['bird.sparrow', 2]]},
  fieldRoad: {beds: ['bed.countryside'], space: 'openField', walla: false, surface: 'dirt',
    ambientSpots: [['bird.lark', 2], ['bird.kite', 0.4]]},
  pasture: {beds: ['bed.countryside'], space: 'openField', walla: false, surface: 'grass',
    ambientSpots: [['vox.sheep', 3], ['vox.goat', 1], ['bird.lark', 1.5]]},
  wilderness: {beds: ['bed.desert.wind'], space: 'openField', walla: false, surface: 'sand',
    ambientSpots: [['bird.kite', 0.5], ['bird.raven', 0.4]], note: 'Emptiness is the meaning: wind, and one far bird — nothing else.'},
  hillside: {beds: ['bed.countryside'], space: 'openField', walla: true, surface: 'grass', ambientSpots: [['bird.lark', 1.5], ['bird.sparrow', 1]]},
  templeCourt: {beds: ['bed.interior.large', 'bed.town.day'], space: 'largeHall', walla: true, surface: 'stone',
    ambientSpots: [['bird.pigeon', 3], ['vox.sheep', 0.8], ['vox.cattle', 0.3]]},
  houseInterior: {beds: ['bed.interior.stone'], space: 'stoneRoom', walla: false, surface: 'stone',
    note: 'Interiors live through ROOM TONE + the outside heard through the door (a far bed −8 dB, low-passed).'},
  courtyard: {beds: ['bed.village.day'], space: 'courtyard', walla: false, surface: 'stone', ambientSpots: [['vox.hen', 1.5], ['bird.sparrow', 2]]},
  synagogue: {beds: ['bed.interior.large'], space: 'largeHall', walla: false, surface: 'stone'},
  palace: {beds: ['bed.interior.large'], space: 'largeHall', walla: false, surface: 'stone', ambientSpots: [['metal.armour', 0.5]]},
  garden: {beds: ['bed.garden.dawn'], hourBeds: {night: ['bed.night.insects']}, space: 'openField', walla: false, surface: 'dirt',
    note: 'Gethsemane is night: insects and a breath of wind; nothing else under the prayer.'},
  tombGarden: {beds: ['bed.garden.dawn'], space: 'openField', walla: false, surface: 'dirt', ambientSpots: [['bird.sparrow', 0.8]],
    note: 'Resurrection morning: the hush IS the sound. One bird at a time, long gaps.'},
  golgotha: {beds: ['bed.countryside'], space: 'openField', walla: true, surface: 'dirt', ambientSpots: [['bird.raven', 0.4]],
    note: 'Use walla.tense, never festive walla. When He dies, the walla stops (Silence Rule).'},
  battlefield: {beds: ['bed.battle.camp'], space: 'openField', walla: true, surface: 'dirt', ambientSpots: [['metal.armour', 2], ['bird.raven', 0.5]]},
  nightTown: {beds: ['bed.town.night'], space: 'street', walla: false, surface: 'stone', ambientSpots: [['vox.dog', 1]]},
};

/** the walla slot for a crowd density level and mood */
export function wallaSlot(level: 'none' | 'trace' | 'light' | 'medium' | 'busy', mood?: string): string | null {
  if (level === 'none') return null;
  if (mood === 'tense' || mood === 'danger' || mood === 'grief') return 'walla.tense';
  return level === 'busy' ? 'walla.busy' : level === 'medium' ? 'walla.medium' : 'walla.sparse';
}
