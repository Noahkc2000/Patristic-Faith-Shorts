/* Prop kit: every drawing in one table (Ultra T19). The key is the object card's id. */
import {ART_VESSELS} from './ArtVessels';
import type {Art, ArtOpts} from './ArtVessels';
import {ART_WORK} from './ArtWork';
import {ART_LIFE} from './ArtLife';

export const ART: Record<string, Art> = {...ART_VESSELS, ...ART_WORK, ...ART_LIFE};
export const hasArt = (id: string): boolean => !!ART[id];
export type {Art, ArtOpts};
