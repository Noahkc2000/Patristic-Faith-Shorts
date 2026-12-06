/* "The bats that burned their own base" (Stickman script 021) — the people, as ordinary Doodle Folk in 1940s clothes.
   Real people (Adams, Fieser, the President) get a name label in the video and are never caricatures of real faces. */
import type {Look} from '../Stick';

const ADAMS_BASE: Omit<Look, 'name'> = {
  skin: '#EDBE98', height: 1, build: 0.98,
  hair: {style: 'short', color: '#4A3426'}, brows: {color: '#3C2A1E'}, nose: 'round',
  top: {style: 'suit', color: '#7A6248', color2: '#F3EEE2'}, tie: '#2F5E8C', bottom: '#5E4B38', shoes: '#3A2A22',
};
/** Lytle Adams on his trip (felt fedora). */
export const ADAMS_TRIP: Look = {...ADAMS_BASE, name: 'Adams', hat: {style: 'fedora', color: '#8A7458', accent: '#3A2C22'}};
/** Lytle Adams at work (dentist's head mirror). */
export const ADAMS: Look = {...ADAMS_BASE, name: 'Adams', headMirror: true};

/** The President: an older man in a dark suit — a plain Doodle Folk figure, not a likeness. */
export const PRESIDENT: Look = {
  name: 'President', skin: '#EBC3A2', height: 1.02, build: 1.06,
  hair: {style: 'short', color: '#C9C5BD'}, brows: {color: '#9C968C', thick: 1.2}, nose: 'long',
  top: {style: 'suit', color: '#2C3346', color2: '#F4F1EA'}, tie: '#7A2A2E', bottom: '#2C3346', shoes: '#1E1A1C',
};

/** Louis Fieser, Harvard chemist: white lab coat, round glasses. */
export const FIESER: Look = {
  name: 'Fieser', skin: '#F0C7A4', height: 0.98, build: 0.94,
  hair: {style: 'short', color: '#2E2420'}, brows: {color: '#2E2420'}, glasses: 'round', nose: 'button',
  top: {style: 'coat', color: '#F4F2EC', color2: '#DCE3EA', accent: '#9AA8B6'}, bottom: '#4A4E5A', shoes: '#2A2426',
};

/** The Army technician at the test base (khaki shirt, garrison cap). */
export const TECH: Look = {
  name: 'Tech', skin: '#C98E64', height: 0.98, build: 1,
  hair: {style: 'short', color: '#2A1E18'}, brows: {color: '#2A1E18', thick: 1.15}, nose: 'round',
  hat: {style: 'garrison', color: '#A8925F'},
  top: {style: 'polo', color: '#B9A26D', accent: '#8C7848'}, bottom: '#8C7A52', shoes: '#4A3428',
};

/** The Navy officer who takes the project over (navy blue, white-topped cap). */
export const NAVY: Look = {
  name: 'Navy', skin: '#E2B08A', height: 1.01, build: 1.02,
  hair: {style: 'short', color: '#5A3E2A'}, brows: {color: '#4A3222', thick: 1.2}, nose: 'button',
  mustache: {style: 'pencil', color: '#4A3222'},
  hat: {style: 'officer', color: '#1E2A4A', accent: '#F7F5EE'},
  top: {style: 'suit', color: '#1E2A4A', color2: '#F7F5EE'}, tie: '#14141A', bottom: '#1E2A4A', shoes: '#141418',
};
