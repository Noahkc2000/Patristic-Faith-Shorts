/* STICKMAN VIDEOS — the original "Doodle Folk" cast. Offshoots of the genre, NOT copies of any channel's characters:
   warm skin tones (not white heads), white eyes with pupils + lids, thick brows, a soft nose, ears, mitten hands, coloured shoes.
   Each character has a silhouette hook (hair/hat/prop) readable at phone size. Add new ones here (see CHARACTERS.md). */
import type {Look} from './Stick';

export const WALT: Look = { // grandpa — the "sentimental lead" archetype
  name: 'Walt', skin: '#F2C9A0', height: 0.97, build: 1.02,
  hair: {style: 'tufts', color: '#EDEDEA'}, brows: {color: '#E4E4E0', thick: 1.35},
  mustache: {style: 'walrus', color: '#F2F2EE'}, glasses: 'round', nose: 'round',
  top: {style: 'cardigan', color: '#C9873A', color2: '#EFE6D2', accent: '#7A4A1E'}, bottom: '#5B4A6B', shoes: '#6E3B2A',
};

export const ROSA: Look = { // young clerk / helper — warm, quick, clever
  name: 'Rosa', skin: '#B9764E', height: 0.96, build: 0.9,
  hair: {style: 'puff', color: '#2B1B17', accent: '#F2B33D'}, brows: {color: '#2B1B17'},
  earrings: '#F2B33D', lashes: true, cheeks: '#E07A6A',
  top: {style: 'polo', color: '#2E8C7A', accent: '#F6F1E4'}, bottom: '#34364A', shoes: '#E25C4B',
};

export const BENNY: Look = { // the kid — curious, gets into trouble
  name: 'Benny', skin: '#F6D2B4', height: 0.78, build: 1,
  hair: {style: 'spiky', color: '#C8642C'}, hat: {style: 'cap', color: '#3F6FD8', accent: '#2A4C9E'},
  freckles: true, brows: {color: '#A24E22'},
  top: {style: 'hoodie', color: '#F2C230', color2: '#FFFFFF'}, bottom: '#3D5A80', shoes: '#F4F4F4',
};

export const JUNE: Look = { // grandma — the voice everyone remembers
  name: 'June', skin: '#7A4B32', height: 0.92, build: 1.05,
  hair: {style: 'bob', color: '#D9D7DE'}, brows: {color: '#C9C6CF'},
  glasses: 'square', lashes: true, necklace: '#FFF6E0', cheeks: '#B5534A',
  top: {style: 'cardigan', color: '#9A7FC8', color2: '#F4EEF8', accent: '#5E4A86'}, bottom: '#4B3F5E', shoes: '#3B2A3A',
};

export const HAL: Look = { // history / sea captain — the storyteller of clever tricks
  name: 'Captain Hal', skin: '#EBB79A', height: 1.02, build: 1.08,
  hair: {style: 'short', color: '#B0552B'}, beard: {style: 'full', color: '#B0552B'},
  hat: {style: 'tricorn', color: '#22263A', accent: '#D9A93B'}, brows: {color: '#8E3F1C', thick: 1.2},
  top: {style: 'coat', color: '#1F3A6E', color2: '#F3EEE2', accent: '#D9A93B'}, bottom: '#E9E2D0', shoes: '#2A2026',
};

export const MURK: Look = { // the boss / antagonist — loud, hot-headed, gets proven wrong
  name: 'Boss Murk', skin: '#D9A77A', height: 1.0, build: 1.25,
  hair: {style: 'combover', color: '#2A2422'}, mustache: {style: 'handlebar', color: '#231C1A'},
  brows: {color: '#231C1A', thick: 1.45}, nose: 'long',
  top: {style: 'suit', color: '#5C6270', color2: '#F2EFE8'}, tie: '#C8323B', bottom: '#454A56', shoes: '#1E1A1C',
};

export const PIP: Look = { // the young inventor / underdog engineer
  name: 'Pip', skin: '#E8B48C', height: 0.94, build: 0.88,
  hair: {style: 'curly', color: '#3B2B22'}, glasses: 'square',
  brows: {color: '#3B2B22'},
  top: {style: 'vest', color: '#7D9A54', color2: '#F3EDDF'}, tie: '#C8632C', bottom: '#5A4636', shoes: '#7A4A2A',
};

export const CAST = [WALT, ROSA, BENNY, JUNE, HAL, MURK, PIP];
