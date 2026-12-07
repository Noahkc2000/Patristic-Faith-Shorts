/* "The War Over One Pig" (San Juan Island, 1859–1872) — the people, as ordinary Doodle Folk in period clothes.
   Real people get a name label and are never caricatures of real faces.
   Period checks: US Army 1858 regulations = dark-blue coat, sky-blue trousers, the 1858 forage cap (kepi); Royal Marines =
   red coat, dark trousers, shako; British colonial officials and Governor Douglas = dark frock coats (top hats outdoors);
   Royal Navy officers = navy coat with gold buttons/epaulettes and the peaked undress cap; Kaiser Wilhelm I (1872) =
   Prussian blue tunic, spiked helmet, white whiskers. */
import type {Look} from '../Stick';

/** Lyman Cutlar, the American farmer (Kentucky-born, a big man): slouch hat, shirt + waistcoat, work trousers. */
export const CUTLAR: Look = {
  name: 'Cutlar', skin: '#E8B892', height: 1.03, build: 1.1, headSize: 1.02,
  hair: {style: 'short', color: '#6A4428'}, brows: {color: '#5A3A22', thick: 1.3}, nose: 'round', eyeGap: 32,
  beard: {style: 'stubble', color: '#5A3A22'},
  hat: {style: 'slouch', color: '#8A6E4E', accent: '#4A3A2A'},
  top: {style: 'vest', color: '#5E4A3A', color2: '#EDE4D2'}, bottom: '#4E4A5A', shoes: '#3A2A20',
};
/** Charles Griffin, the Hudson's Bay Company farm manager (Belle Vue Sheep Farm): bowler, tweed coat, sideburns. */
export const GRIFFIN: Look = {
  name: 'Griffin', skin: '#F0C6A8', height: 0.99, build: 0.98,
  hair: {style: 'short', color: '#B0703A'}, brows: {color: '#8A5428', thick: 1.2}, nose: 'long', eyeGap: 30,
  mustache: {style: 'walrus', color: '#A0642E'},
  hat: {style: 'bowler', color: '#3A3430', accent: '#1E1A18'},
  top: {style: 'suit', color: '#7A6A4E', color2: '#EFE8DA'}, tie: '#2A3A5A', bottom: '#5A503E', shoes: '#2A2220',
};
/** British colonial officials (top hats, frock coats). */
export const OFFICIAL_1: Look = {
  name: 'Official1', skin: '#F2CDB2', height: 1.0, build: 0.95,
  hair: {style: 'short', color: '#4A3A30'}, brows: {color: '#3A2C24', thick: 1.3}, nose: 'long', eyeGap: 29,
  mustache: {style: 'handlebar', color: '#4A3A30'},
  hat: {style: 'tophat', color: '#22202A', accent: '#111116'},
  top: {style: 'suit', color: '#24222E', color2: '#F4F1EA'}, tie: '#111116', bottom: '#3A3644', shoes: '#141418',
};
export const OFFICIAL_2: Look = {
  name: 'Official2', skin: '#EBC09E', height: 0.97, build: 1.06,
  hair: {style: 'combover', color: '#8C8680'}, brows: {color: '#6E6860', thick: 1.2}, nose: 'button', eyeGap: 31, glasses: 'round',
  hat: {style: 'tophat', color: '#2E2A26', accent: '#16130F'},
  top: {style: 'suit', color: '#3A3026', color2: '#F4F1EA'}, tie: '#5A1E22', bottom: '#2E2A26', shoes: '#141418',
};
/** an American settler neighbour */
export const SETTLER: Look = {
  name: 'Settler', skin: '#D9A27C', height: 0.98, build: 1,
  hair: {style: 'curly', color: '#3A2A1E'}, brows: {color: '#2E2018'}, nose: 'button',
  beard: {style: 'full', color: '#3A2A1E'},
  hat: {style: 'slouch', color: '#5A4E40', accent: '#2E2820'},
  top: {style: 'stripes', color: '#C9B48A', accent: '#8A3A2E'}, bottom: '#3E4A5A', shoes: '#2E2420',
};
/** US Army infantry, 1859: 1858 forage cap with the infantry bugle, dark-blue coat, sky-blue trousers. */
const US_BASE = {
  hat: {style: 'kepi' as const, color: '#1E2A4E', accent: '#D9B24A'},
  top: {style: 'coat' as const, color: '#1E2A4E', color2: '#26345C', accent: '#D9B24A'}, bottom: '#7FA3C8', shoes: '#141418',
};
export const PICKETT: Look = {
  name: 'Pickett', skin: '#F0C8A6', height: 1.02, build: 0.98, ...US_BASE,
  hair: {style: 'long', color: '#5A3A1E'}, brows: {color: '#4A2E18', thick: 1.15}, nose: 'long', eyeGap: 30,
  mustache: {style: 'handlebar', color: '#5A3A1E'}, beard: {style: 'chin', color: '#5A3A1E'},
};
export const US_1: Look = {name: 'US1', skin: '#E8B892', height: 0.99, build: 1, ...US_BASE, hair: {style: 'short', color: '#4A3020'}, brows: {color: '#3A2418'}, nose: 'button'};
export const US_2: Look = {name: 'US2', skin: '#F0CBAA', height: 1.0, build: 0.96, ...US_BASE, hair: {style: 'short', color: '#C89A5A'}, brows: {color: '#A07840'}, nose: 'round', freckles: true};
export const US_3: Look = {name: 'US3', skin: '#C98E6A', height: 1.01, build: 1.04, ...US_BASE, hair: {style: 'short', color: '#2A1E18'}, brows: {color: '#22160F', thick: 1.2}, nose: 'long', mustache: {style: 'walrus', color: '#2A1E18'}};
/** Royal Marines (English Camp): red coat, dark trousers, shako. */
const RM_BASE = {
  hat: {style: 'shako' as const, color: '#1E1C24', accent: '#F2EEE4'},
  top: {style: 'coat' as const, color: '#B3302A', color2: '#C23A32', accent: '#F2EEE4'}, bottom: '#2A2A3A', shoes: '#141418',
};
export const MARINE_1: Look = {name: 'RM1', skin: '#F2CBB0', height: 1.0, build: 0.98, ...RM_BASE, hair: {style: 'short', color: '#7A4A28'}, brows: {color: '#5A3418'}, nose: 'round', mustache: {style: 'walrus', color: '#7A4A28'}};
export const MARINE_2: Look = {name: 'RM2', skin: '#E6B896', height: 0.98, build: 1.02, ...RM_BASE, hair: {style: 'short', color: '#2E241E'}, brows: {color: '#241A14'}, nose: 'button'};
/** Royal Navy sailors (1859): white frock with a blue collar, dark trousers, straw/flat hat → a dark beanie-like flat cap. */
export const SAILOR_RN: Look = {
  name: 'RN', skin: '#E8BC9A', height: 0.98, build: 1,
  hair: {style: 'short', color: '#5A3A22'}, brows: {color: '#4A2E18'}, nose: 'button',
  hat: {style: 'beanie', color: '#1C2440', accent: '#1C2440'},
  top: {style: 'tee', color: '#F2EEE4', accent: '#2A3A66'}, bottom: '#1C2440', shoes: '#141418',
};
/** James Douglas, Governor of the Colony of Vancouver Island (a tall, heavy-set man; grey hair; dark frock coat). */
export const DOUGLAS: Look = {
  name: 'Douglas', skin: '#D9A884', height: 1.06, build: 1.1, headSize: 1.03,
  hair: {style: 'short', color: '#B8B2AA'}, brows: {color: '#7A746C', thick: 1.45}, nose: 'long', eyeGap: 31,
  top: {style: 'suit', color: '#22202A', color2: '#F4F1EA'}, tie: '#111116', bottom: '#2A2832', shoes: '#141418',
};
/** Rear Admiral R. Lambert Baynes, commander of the Pacific Station (white hair, side whiskers, navy coat with gold). */
export const BAYNES: Look = {
  name: 'Baynes', skin: '#F0C6A6', height: 1.0, build: 1.02,
  hair: {style: 'combover', color: '#E4E0D8'}, brows: {color: '#C8C2B8', thick: 1.35}, nose: 'round', eyeGap: 30,
  beard: {style: 'chin', color: '#E4E0D8'}, mustache: {style: 'walrus', color: '#E4E0D8'},
  hat: {style: 'officer', color: '#141A30', accent: '#141A30'},
  top: {style: 'suit', color: '#141A30', color2: '#F4F1EA'}, tie: '#0E0E14', bottom: '#141A30', shoes: '#0E0E12',
};
export const BAYNES_IN: Look = {...BAYNES, hat: undefined};
/** Kaiser Wilhelm I (1872): bald crown, white whiskers + moustache, Prussian blue tunic, spiked helmet. */
export const KAISER: Look = {
  name: 'Kaiser', skin: '#F0C6A8', height: 1.02, build: 1.04,
  hair: {style: 'tufts', color: '#ECE8E0'}, brows: {color: '#D8D2C8', thick: 1.4}, nose: 'round', eyeGap: 30,
  mustache: {style: 'handlebar', color: '#ECE8E0'},
  hat: {style: 'pickelhaube', color: '#1A1A20', accent: '#D9B24A'},
  top: {style: 'coat', color: '#1E2E5A', color2: '#26386A', accent: '#C8322A'}, bottom: '#14141C', shoes: '#0E0E12',
};
