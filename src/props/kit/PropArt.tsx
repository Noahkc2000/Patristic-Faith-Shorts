/* Prop kit: every drawing in one table (Ultra T19). The key is the object card's id. */
import {ART_VESSELS} from './ArtVessels';
import type {Art, ArtOpts} from './ArtVessels';
import {ART_WORK} from './ArtWork';
import {ART_LIFE} from './ArtLife';
import {ART_WORLD} from './ArtWorld';

export const ART: Record<string, Art> = {...ART_VESSELS, ...ART_WORK, ...ART_LIFE, ...ART_WORLD};   // ART_WORLD: stage 6 (2026-12-26), new ids only
export const hasArt = (id: string): boolean => !!ART[id];
export type {Art, ArtOpts};
