// Jobs channel recurring cast (CHARACTER_BIBLE §4). Each one has a different head shape, nose, hair silhouette and build so
// the silhouette test passes. Pending the owner's approval of the turnaround + expression sheets.
import {Look} from './Human';
import {PAL, SKIN} from './style';

export const NELL: Look = {
  name: 'Nell', heads: 5.7, hh: 100, headW: 0.9, shape: 'round', skin: SKIN.light, iris: '#5B7A99', nose: 'bulb',
  hair: 'bun', hairColor: '#D9D6D0', browColor: '#B9B4AC', shoulder: 0.62, hip: 0.3, belly: 0.25, stoop: 4,
  shirt: '#A8667A', sleeve: 'long', pants: '#6B5A4E', skirt: '#5E6B8A', socks: '#7A6656', shoes: '#4A3426',
  outfit: 'cardigan', under: '#F1E4CE', accent2: '#E9D9B4', glasses: true, blush: 0.22, eyeScale: 0.92, lashes: true,
};
export const TOMO: Look = {
  name: 'Tomo', heads: 6.4, hh: 100, headW: 0.8, shape: 'long', skin: SKIN.tan, iris: '#3B2A1E', nose: 'straight',
  hair: 'short', hairColor: '#1E1A1A', shoulder: 0.76, hip: 0.32, armW: 1.05,
  shirt: '#3E4A57', sleeve: 'short', pants: '#4D5A3E', shoes: '#3A2B22',
  outfit: 'vest', accent: '#D8DE55', accent2: '#ECEBE4',
};
export const GRAVES: Look = {
  name: 'Mr. Graves', heads: 6.1, hh: 100, headW: 0.92, shape: 'square', skin: SKIN.fair, iris: '#4A5A3A', nose: 'hook',
  hair: 'sidepart', hairColor: '#57514C', browColor: '#3E3934', shoulder: 0.76, hip: 0.34, belly: 0.35, browThick: 1.2,
  shirt: PAL.navy, sleeve: 'long', pants: PAL.navy, shoes: '#1A1410', outfit: 'suit', accent: PAL.barn, under: '#F4F1EA',
  accent2: '#C9B37A', moustache: '#4A433D',
};
export const ADA: Look = {
  name: 'Ada', heads: 4.6, hh: 96, headW: 0.94, shape: 'round', skin: SKIN.brown, iris: '#2E1E14', nose: 'button',
  hair: 'pigtails', hairColor: '#2A1A12', shoulder: 0.56, hip: 0.3, kid: true, eyeScale: 1.12, blush: 0.25, lashes: true,
  shirt: '#E7B83A', sleeve: 'long', pants: '#3F5E8A', shoes: '#B4532A', outfit: 'raincoat', accent: '#C9493B', accent2: '#5B4632',
};
export const JUN: Look = {
  name: 'Jun', heads: 4.7, hh: 96, headW: 0.86, shape: 'egg', skin: SKIN.fair, iris: '#2A1E16', nose: 'button',
  hair: 'messy', hairColor: '#191514', shoulder: 0.58, hip: 0.3, kid: true, eyeScale: 1.08, blush: 0.18,
  shirt: '#5F8F4E', sleeve: 'long', pants: '#3B3F4A', shoes: '#E9E3D6', outfit: 'hoodie', accent2: '#F2EAD8',
};
export const CAST = [NELL, TOMO, GRAVES, ADA, JUN];
