/* The hero sets, by name (Ultra T18). Add a new place here and it shows up in the sheet and in the checks. */
import type {HeroSetDef} from './HeroSet';
import {NAZARETH_HOUSE} from './places/Nazareth';
import {GARDEN_TOMB, GOLGOTHA} from './places/Golgotha';
import {BETHLEHEM_CAVE} from './places/Bethlehem';
import {UPPER_ROOM} from './places/UpperRoom';
import {GALILEE_SHORE} from './places/Galilee';
import {SYNAGOGUE} from './places/Synagogue';
import {CITY_STREET} from './places/Street';
import {TEMPLE_COURTS} from './places/Temple';

export const HERO_SETS = {nazarethHouse: NAZARETH_HOUSE, bethlehemCave: BETHLEHEM_CAVE, upperRoom: UPPER_ROOM, galileeShore: GALILEE_SHORE, synagogue: SYNAGOGUE, cityStreet: CITY_STREET, templeCourts: TEMPLE_COURTS, golgotha: GOLGOTHA, gardenTomb: GARDEN_TOMB} satisfies Record<string, HeroSetDef>;
export type HeroSetId = keyof typeof HERO_SETS;
export const heroSet = (id: string): HeroSetDef => { const d = (HERO_SETS as Record<string, HeroSetDef>)[id]; if (!d) throw new Error(`no hero set "${id}" (there are: ${Object.keys(HERO_SETS).join(', ')})`); return d; };
export * from './HeroSet';
export * from './SeenThrough';
