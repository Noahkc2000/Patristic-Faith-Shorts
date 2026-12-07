/* "The Captain Outside His Own Plane" — British Airways Flight 5390, 10 June 1990 (AAIB report 1/92). Real people as
   ordinary Doodle Folk with name labels, never caricatures. Dress (PEOPLE_AND_DRESS.md §4): BA pilots on the flight deck in
   white uniform shirts with navy epaulettes — captain 4 gold stripes, first officer 3 — dark tie, navy trousers; cabin crew in
   BA navy uniform waistcoat, white shirt, tie, name badge; the night-shift maintenance manager in navy work overalls.
   Hair/face details of the real crew are NOT documented here, so each is a neutral, distinct design. */
import type {Look} from '../Stick';

/** Captain Tim Lancaster (left seat) */
export const CAPTAIN: Look = {
  name: 'Captain', skin: '#EDC2A0', height: 1.0, build: 1.0,
  hair: {style: 'short', color: '#5A3E2B'}, brows: {color: '#4A3222', thick: 1.25}, nose: 'long', eyeGap: 31,
  top: {style: 'shirt', color: '#F4F6F8', color2: '#FFFFFF'}, tie: '#1C2340', epaulettes: {n: 4},
  bottom: '#1E2640', shoes: '#15151A',
  hat: {style: 'headset', color: '#3A3F4A', accent: '#6B7380'}, // flight-deck headset (1990: lightweight band + boom mic)
};
/** the captain OUTSIDE the aircraft / in hospital: the headset is gone (torn off by the airflow) */
export const CAPTAIN_BARE: Look = {...CAPTAIN, hat: undefined};
/** First Officer Alastair Atchison (right seat) */
export const ATCHISON: Look = {
  name: 'Atchison', skin: '#F2CCAE', height: 1.0, build: 0.96,
  hair: {style: 'combover', color: '#7A6A5A'}, brows: {color: '#5E5044', thick: 1.15}, nose: 'button', eyeGap: 29,
  glasses: 'square',
  top: {style: 'shirt', color: '#F4F6F8', color2: '#FFFFFF'}, tie: '#1C2340', epaulettes: {n: 3},
  bottom: '#1E2640', shoes: '#15151A',
  hat: {style: 'headset', color: '#3A3F4A', accent: '#6B7380'},
};
/** Flight attendant (steward) Nigel Ogden */
export const OGDEN: Look = {
  name: 'Ogden', skin: '#F0C7A6', height: 1.0, build: 1.02,
  hair: {style: 'curly', color: '#3A2A22'}, brows: {color: '#2E2018', thick: 1.3}, nose: 'round', eyeGap: 32,
  mustache: {style: 'pencil', color: '#3A2A22'},
  top: {style: 'vest', color: '#1E2A4E', color2: '#F4F6F8'}, tie: '#B8243A', nameTag: true,
  bottom: '#1E2640', shoes: '#15151A',
};
/** Chief steward John Heward */
export const HEWARD: Look = {
  name: 'Heward', skin: '#E6B896', height: 1.02, build: 1.0,
  hair: {style: 'short', color: '#2A2A2E'}, brows: {color: '#22222A', thick: 1.35}, nose: 'round', eyeGap: 30,
  top: {style: 'vest', color: '#1E2A4E', color2: '#F4F6F8'}, tie: '#B8243A', nameTag: true,
  bottom: '#1E2640', shoes: '#15151A',
};
/** Flight attendant Simon Rogers */
export const ROGERS: Look = {
  name: 'Rogers', skin: '#F4D0B4', height: 0.98, build: 0.94,
  hair: {style: 'tufts', color: '#8A6A3E'}, brows: {color: '#A07A44', thick: 1.1}, nose: 'button', eyeGap: 30,
  top: {style: 'vest', color: '#1E2A4E', color2: '#F4F6F8'}, tie: '#B8243A', nameTag: true,
  bottom: '#1E2640', shoes: '#15151A',
};
/** The night-shift maintenance manager (not named on screen) */
export const MANAGER: Look = {
  name: 'Manager', skin: '#E9BE9A', height: 1.0, build: 1.06,
  hair: {style: 'short', color: '#8A8278'}, brows: {color: '#6E665C', thick: 1.3}, nose: 'round', eyeGap: 31,
  beard: {style: 'stubble', color: '#6E665C'},
  top: {style: 'overalls', color: '#2C3E66', accent: '#C9CED6'},
  bottom: '#2C3E66', shoes: '#2A2420',
};
/** the captain in hospital: no headset, no uniform — a pale hospital gown */
export const PATIENT: Look = {...CAPTAIN_BARE, top: {style: 'tee', color: '#CFE3EE'}, tie: undefined, epaulettes: undefined};
