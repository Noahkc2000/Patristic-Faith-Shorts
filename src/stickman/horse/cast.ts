/* "The Horse That Could Count" — Clever Hans, Berlin 1904–07. Real people as ordinary Doodle Folk with name labels, never
   caricatures. Dress (PEOPLE_AND_DRESS.md, Wilhelmine Berlin ~1904): men in dark wool suits or frock coats, waistcoats,
   starched collars; hats outdoors (bowler, top hat, soft felt hat); officers in uniform with the spiked helmet.
   Wilhelm von Osten (b. 1838, ~66): the well-known photos show a long white beard and a black wide-brimmed soft hat with a
   long dark coat — those identifiers are kept. Everyone else's face is a neutral, distinct design (not documented). */
import type {Look} from '../Stick';

/** Wilhelm von Osten — retired maths teacher, Hans's owner */
export const OSTEN: Look = {
  name: 'Osten', skin: '#EFC9AA', height: 0.98, build: 1.0,
  hair: {style: 'short', color: '#E9E6E0'}, brows: {color: '#D8D4CC', thick: 1.45}, nose: 'long', eyeGap: 30,
  beard: {style: 'full', color: '#F1EEE8'}, mustache: {style: 'walrus', color: '#F1EEE8'},
  hat: {style: 'slouch', color: '#25222A', accent: '#18161C'},
  top: {style: 'coat', color: '#2C2A33'}, bottom: '#2A2830', shoes: '#18161C',
};
/** Oskar Pfungst — psychology student (b. 1874, ~30) */
export const PFUNGST: Look = {
  name: 'Pfungst', skin: '#F2CFB2', height: 1.0, build: 0.94,
  hair: {style: 'short', color: '#4A3424'}, brows: {color: '#3E2B1E', thick: 1.2}, nose: 'button', eyeGap: 30,
  mustache: {style: 'handlebar', color: '#4A3424'}, glasses: 'round',
  top: {style: 'suit', color: '#5C6170'}, tie: '#2A2E3A', bottom: '#4E5260', shoes: '#2A2420',
};
/** Commission: a professor (psychologist) */
export const PROF: Look = {
  name: 'Prof', skin: '#EBC3A2', height: 1.0, build: 1.04,
  hair: {style: 'combover', color: '#8E8478'}, brows: {color: '#7A7064', thick: 1.3}, nose: 'round', eyeGap: 31,
  beard: {style: 'chin', color: '#9A9084'}, glasses: 'round',
  hat: {style: 'tophat', color: '#1E1C22', accent: '#3A3640'},
  top: {style: 'suit', color: '#2E2C36'}, tie: '#1A1820', bottom: '#2C2A32', shoes: '#16141A',
};
/** Commission: the circus manager (top hat, bright waistcoat-and-coat — label carries the job) */
export const CIRCUS: Look = {
  name: 'Circus', skin: '#E9B994', height: 1.02, build: 1.12,
  hair: {style: 'short', color: '#2A1E18'}, brows: {color: '#22180F', thick: 1.5}, nose: 'round', eyeGap: 32,
  mustache: {style: 'handlebar', color: '#22180F'},
  hat: {style: 'tophat', color: '#1E1C22', accent: '#B8243A'},
  top: {style: 'coat', color: '#9E2430'}, bottom: '#24222A', shoes: '#16141A',
};
/** Commission: a cavalry officer (Prussian blue tunic, spiked helmet) */
export const OFFICER: Look = {
  name: 'Officer', skin: '#F0C8A6', height: 1.0, build: 1.0,
  hair: {style: 'short', color: '#6A5038'}, brows: {color: '#5A4230', thick: 1.3}, nose: 'long', eyeGap: 29,
  mustache: {style: 'pencil', color: '#5A4230'},
  hat: {style: 'pickelhaube', color: '#1E1E24'},
  top: {style: 'coat', color: '#22305A'}, bottom: '#1C1E28', shoes: '#121216',
};
/** Commission: the zoo director */
export const ZOO: Look = {
  name: 'Zoo', skin: '#EDC6A4', height: 0.97, build: 1.08,
  hair: {style: 'short', color: '#5A4A3C'}, brows: {color: '#4A3C30', thick: 1.3}, nose: 'button', eyeGap: 32,
  mustache: {style: 'walrus', color: '#5A4A3C'},
  hat: {style: 'bowler', color: '#3A2E26'},
  top: {style: 'suit', color: '#6B5440'}, tie: '#3A2A1E', bottom: '#58463A', shoes: '#2A2018',
};
/** a stranger from the crowd (woman) */
export const LADY: Look = {
  name: 'Lady', skin: '#F4D2B8', height: 0.94, build: 0.96,
  hair: {style: 'bun', color: '#7A4A2A'}, brows: {color: '#6A3E22', thick: 1.0}, nose: 'button', eyeGap: 30, lashes: true,
  top: {style: 'dress', color: '#4F6E8A'}, bottom: '#4F6E8A', shoes: '#2A2420',
};
/** a stranger from the crowd (workman) */
export const WORKMAN: Look = {
  name: 'Workman', skin: '#DDB08A', height: 1.0, build: 1.02,
  hair: {style: 'short', color: '#3A2A1E'}, brows: {color: '#2E2018', thick: 1.3}, nose: 'round', eyeGap: 31,
  beard: {style: 'stubble', color: '#3A2A1E'},
  hat: {style: 'cap', color: '#4A4640'},
  top: {style: 'vest', color: '#5A4E42', color2: '#E8E2D4'}, bottom: '#3E3830', shoes: '#2A2018',
};
/** background spectators (small, at the back) */
export const CROWD: Look[] = [
  {...WORKMAN, name: 'c1', hat: {style: 'bowler', color: '#2A2620'}, top: {style: 'suit', color: '#3A3A44'}},
  {...LADY, name: 'c2', top: {style: 'dress', color: '#8A5A6A'}, bottom: '#8A5A6A'},
  {...ZOO, name: 'c3', hat: {style: 'cap', color: '#5A5650'}, top: {style: 'coat', color: '#4A3E34'}},
  {...LADY, name: 'c4', hair: {style: 'bun', color: '#2A1E16'}, top: {style: 'dress', color: '#3E5A4A'}, bottom: '#3E5A4A'},
  {...PFUNGST, name: 'c5', glasses: undefined, hat: {style: 'bowler', color: '#1E1C22'}, top: {style: 'suit', color: '#2E3440'}},
  {...WORKMAN, name: 'c6', top: {style: 'vest', color: '#6A5A3A', color2: '#EEE6D6'}},
];
