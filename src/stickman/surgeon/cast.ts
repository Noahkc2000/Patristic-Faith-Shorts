/* "The navy surgeon who never went to medical school" (1951) — the people, as ordinary Doodle Folk in 1950s clothes.
   Real people (Fred Demara, Dr. Joseph Cyr, the captain) get a name label and are never caricatures of real faces.
   Demara was a big, heavy-set man: build 1.14. */
import type {Look} from '../Stick';

const DEMARA_BASE: Omit<Look, 'name' | 'top' | 'bottom' | 'shoes'> = {
  skin: '#EDC2A0', height: 1.02, build: 1.14, headSize: 1.02,
  hair: {style: 'short', color: '#3B2A20'}, brows: {color: '#33241B', thick: 1.25}, nose: 'round', eyeGap: 33,
};
/** Fred Demara as himself (grey-brown suit, fedora). */
export const DEMARA: Look = {
  ...DEMARA_BASE, name: 'Demara', hat: {style: 'fedora', color: '#6E6458', accent: '#2E2822'},
  top: {style: 'suit', color: '#6E6458', color2: '#F1ECE2'}, tie: '#8C3A2E', bottom: '#5A5248', shoes: '#2E2622',
};
/** quick costume changes for "serial impostor" */
export const DEMARA_TEACHER: Look = {...DEMARA_BASE, name: 'Demara', glasses: 'square', top: {style: 'cardigan', color: '#7E8C5A', color2: '#F3EEE2', accent: '#5E6A40'}, tie: '#2F4E7A', bottom: '#4E4A44', shoes: '#2E2622'};
export const DEMARA_BROTHER: Look = {...DEMARA_BASE, name: 'Demara', top: {style: 'coat', color: '#2E2A30', color2: '#3E3A40', accent: '#1E1A20'}, bottom: '#2E2A30', shoes: '#1E1A1C'};
/** In uniform: Royal Canadian Navy officer (peaked cap, navy suit). */
export const DEMARA_NAVY: Look = {
  ...DEMARA_BASE, name: 'Demara', hat: {style: 'officer', color: '#1C2440', accent: '#F7F5EE'},
  top: {style: 'suit', color: '#1C2440', color2: '#F7F5EE'}, tie: '#111118', bottom: '#1C2440', shoes: '#141418',
};
/** As the ship's surgeon: surgeon's cap + pale gown (mask down so his face reads). */
export const DEMARA_SURGEON: Look = {
  ...DEMARA_BASE, name: 'Demara', hat: {style: 'surgical', color: '#CFE2D6'},
  top: {style: 'coat', color: '#DCEBE1', color2: '#C6DACD', accent: '#9DB8A6'}, bottom: '#1C2440', shoes: '#141418',
};
/** Operating: mask up. */
export const DEMARA_MASKED: Look = {...DEMARA_SURGEON, mask: '#EEF3EF'};
/** In the captain's cabin: white doctor's coat over the uniform, head mirror. */
export const DEMARA_DOC: Look = {
  ...DEMARA_BASE, name: 'Demara', headMirror: true,
  top: {style: 'coat', color: '#F4F2EC', color2: '#1C2440', accent: '#9AA8B6'}, bottom: '#1C2440', shoes: '#141418',
};

/** Dr. Joseph Cyr, the real doctor (slimmer, glasses, tidy dark hair). */
export const CYR: Look = {
  name: 'Cyr', skin: '#F0CBAA', height: 0.98, build: 0.92,
  hair: {style: 'combover', color: '#2A2220'}, brows: {color: '#2A2220'}, glasses: 'round', nose: 'long', eyeGap: 29,
  top: {style: 'suit', color: '#3E4A5C', color2: '#F4F1EA'}, tie: '#6A2E3A', bottom: '#3E4A5C', shoes: '#221C1E',
};
/** Dr. Cyr at work in his own clinic (white coat). */
export const CYR_CLINIC: Look = {...CYR, top: {style: 'coat', color: '#F4F2EC', color2: '#3E4A5C', accent: '#9AA8B6'}};

/** The recruiting officer (RCN). */
export const RECRUITER: Look = {
  name: 'Recruiter', skin: '#E6B892', height: 1, build: 1.02,
  hair: {style: 'short', color: '#8C8680'}, brows: {color: '#6E6860', thick: 1.2}, nose: 'button',
  mustache: {style: 'walrus', color: '#8C8680'},
  hat: {style: 'officer', color: '#1C2440', accent: '#F7F5EE'},
  top: {style: 'suit', color: '#1C2440', color2: '#F7F5EE'}, tie: '#111118', bottom: '#1C2440', shoes: '#141418',
};
/** The ship's captain (grey hair, gold on the cap). */
export const CAPTAIN: Look = {
  name: 'Captain', skin: '#EBBE9C', height: 1.03, build: 1.04,
  hair: {style: 'short', color: '#D8D4CC'}, brows: {color: '#B8B2A8', thick: 1.35}, nose: 'long', eyeGap: 30,
  hat: {style: 'officer', color: '#1C2440', accent: '#F7F5EE'},
  top: {style: 'suit', color: '#1C2440', color2: '#F7F5EE'}, tie: '#111118', bottom: '#1C2440', shoes: '#141418',
};
/** A sailor (rating) in working dress: chambray shirt, navy trousers, watch cap. */
export const SAILOR: Look = {
  name: 'Sailor', skin: '#D9A27C', height: 0.99, build: 1,
  hair: {style: 'short', color: '#4A3020'}, brows: {color: '#3A2418'}, nose: 'button',
  hat: {style: 'beanie', color: '#1E2A44'},
  top: {style: 'tee', color: '#8FB0CF', accent: '#6E8FAE'}, bottom: '#1E2A44', shoes: '#141418',
};
export const SAILOR_2: Look = {...SAILOR, name: 'Sailor2', skin: '#F0C8A6', hair: {style: 'short', color: '#B07A3A'}, brows: {color: '#8C5E2A'}, nose: 'round', freckles: true};
/** The real Dr. Cyr's mother (grey bun, cardigan, reading glasses). */
export const MOTHER: Look = {
  name: 'Mother', skin: '#F1CDB0', height: 0.94, build: 1.02,
  hair: {style: 'bun', color: '#CFCAC4'}, brows: {color: '#A8A29A'}, glasses: 'round', lashes: true, nose: 'button', cheeks: '#EBA0A0',
  top: {style: 'cardigan', color: '#7A4E68', color2: '#F3EAD8', accent: '#5E3A50'}, bottom: '#4E3A48', shoes: '#2E2226', necklace: '#F4F0E6',
};
