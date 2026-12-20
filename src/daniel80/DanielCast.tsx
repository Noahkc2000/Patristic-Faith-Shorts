/* THE CAST of "Daniel was about eighty" (casting cards: docs/daniel80/cards.md).
   ONE man at three ages. What ties the three together so a viewer knows it is the same person: the same skin, the same
   eye spacing and nose, a cream robe and a BLUE SASH at every age. What changes is only what years change: hair colour,
   the beard, lines, how deep the eyes sit, how he stands.
   Era: Neo-Babylonian (605 BC) and Medo-Persian court (539 BC and after); src/lore/05_old_testament_eras.md sections 8-9.
   Everyone is drawn through the one switch (lampLook -> LampstandStyle + LampRig). */
import {withCleanBeard, type Look} from '../characters/Person';
import {lampLook} from '../engine/Lampstand';

const SKIN = '#C8946A', SKIN_SH = '#A8764E', CREAM = '#E9DFC8', CREAM_SH = '#CDBF9F', SASH = '#2E4A7A';

/** the storybook Daniel: the young man the pictures show (rosy, beardless, smiling): the myth, drawn on purpose */
export const DANIEL_BOOK: Look = lampLook({skin: '#DDAA80', skinShade: '#C08C62', robe: '#F2E8D0', robeShade: '#D8CAA8', sleeves: 'normal', sleeveColor: '#F2E8D0',
  belt: '#3A62A8', hair: '#4A2E1A', hairStyle: 'short', beard: 'none', feet: '#7A5636',
  face: {eyeGap: 44, eyeScale: 1.06, eyeShape: 'round', nose: 'dot', brow: 0.95, blush: 0.55, smile: 0.9}} as Look);

/** Daniel at about fifteen, 605 BC: a Judean noble's son, taken (Dan 1:3-6). Beardless; the same face younger still. */
export const DANIEL_TEEN: Look = lampLook({skin: SKIN, skinShade: SKIN_SH, robe: CREAM, robeShade: CREAM_SH, sleeves: 'normal', sleeveColor: CREAM,
  belt: SASH, stripes: '#B8A888', hair: '#2E1E12', hairStyle: 'short', beard: 'none', feet: '#6A4E34',
  face: {eyeGap: 44, eyeScale: 1.04, eyeShape: 'round', nose: 'long', brow: 0.9, blush: 0.25, smile: 0}} as Look);

/** Daniel at about eighty, 539 BC and after: white hair and a full white beard, deep-set eyes, lines; a long cream court
    robe with the blue sash. Upright and unhurried. Always `holy`. */
export const DANIEL_OLD: Look = lampLook(withCleanBeard({skin: SKIN, skinShade: SKIN_SH, robe: CREAM, robeShade: CREAM_SH, sleeves: 'wide', sleeveColor: CREAM,
  belt: SASH, hemBand: SASH, hair: '#A39C93', hairStyle: 'short', beard: 'medium', beardColor: '#D9D3CA', feet: '#6A4E34',
  face: {eyeGap: 44, eyeScale: 0.9, eyeShape: 'deep', nose: 'long', stache: 'full', brow: 0.82, blush: 0, lines: true, hollowSoft: true, smile: 0.25, long: 1.04}} as Look));

/** King Darius (Dan 6): a Persian king: tall crown, long squared dark beard, purple robe with a gold border. He is
    worried and trapped, never a villain (6:14: "he laboured till the going down of the sun to rescue him"). */
export const KING_DARIUS: Look = lampLook(withCleanBeard({skin: '#C08A5E', skinShade: '#A06E44', robe: '#5A2E6A', robeShade: '#42204E', sleeves: 'wide', sleeveColor: '#5A2E6A',
  belt: '#D8A83A', hemBand: '#D8A83A', hair: '#1E1410', hairStyle: 'short', beard: 'long', beardColor: '#1E1410', head: 'crown', headColor: '#D8A83A', feet: '#4A2E1E',
  face: {eyeGap: 46, eyeScale: 0.94, eyeShape: 'almond', nose: 'hook', stache: 'full', brow: 1.12, blush: 0, smile: 0}} as Look));

/** the two rivals: court officials in Median and Persian dress (round felt cap; soft pointed cap). Serious, smooth men. */
export const RIVAL_A: Look = lampLook(withCleanBeard({skin: '#B88458', skinShade: '#986A40', robe: '#2E5A40', robeShade: '#1E402C', sleeves: 'wide', sleeveColor: '#2E5A40',
  belt: '#C8A050', hemBand: '#C8A050', hair: '#241812', hairStyle: 'short', beard: 'full', beardColor: '#241812', head: 'pilleus', headColor: '#7A2E2A', feet: '#4A2E1E',
  face: {eyeGap: 43, eyeScale: 0.9, eyeShape: 'almond', nose: 'long', stache: 'thin', brow: 1.05, blush: 0, smile: 0}} as Look));
export const RIVAL_B: Look = lampLook(withCleanBeard({skin: '#D0A078', skinShade: '#B0825A', robe: '#7A2E2A', robeShade: '#5A1E1C', sleeves: 'wide', sleeveColor: '#7A2E2A',
  belt: '#C8A050', hemBand: '#C8A050', hair: '#5A4A3A', hairStyle: 'short', beard: 'pointed', beardColor: '#5A4A3A', head: 'phrygian', headColor: '#2E4A3A', headBand: '#C8A050', feet: '#4A2E1E',
  face: {eyeGap: 47, eyeScale: 0.92, eyeShape: 'deep', nose: 'hook', stache: 'droop', brow: 1.0, blush: 0, lines: true, smile: 0}} as Look));

/** Persian guards (the glazed-brick archers of Susa): a long patterned robe, a twisted headband, a short curled beard */
export const guard = (i0: number): Look => guardLook(i0 % 3);
const guardLook = (j: number): Look => j === 2 ? lampLook(withCleanBeard({skin: '#A87650', skinShade: '#8A5A36', robe: '#4A5A2A', robeShade: '#34401C', sleeves: 'wide', sleeveColor: '#4A5A2A',
  robePattern: {kind: 'bands', colors: ['#E0C890', '#7A2E2A']}, belt: '#3A2616', hair: '#2A1C12', hairStyle: 'short', beard: 'full', beardColor: '#2A1C12', head: 'band', headColor: '#7A2E2A', feet: '#4A2E1E',
  face: {eyeGap: 45, eyeScale: 0.9, eyeShape: 'deep', nose: 'hook', stache: 'full', brow: 1.05, blush: 0, lines: true, smile: 0}} as Look)) : guardI(j);
const guardI = (i: number): Look => lampLook(withCleanBeard({skin: i ? '#B07E54' : '#C89468', skinShade: i ? '#90623C' : '#A8764C', robe: i ? '#B8862E' : '#8A5A2A', robeShade: i ? '#94681E' : '#6A421C',
  sleeves: 'wide', sleeveColor: i ? '#B8862E' : '#8A5A2A', robePattern: {kind: 'bands', colors: i ? ['#F0E2B8', '#5A3A1E'] : ['#E8D8A8', '#2E4A3A']}, belt: '#3A2616',
  hair: '#1E1410', hairStyle: 'short', beard: 'short', beardColor: '#1E1410', head: 'band', headColor: i ? '#3A5A4A' : '#C8A050', feet: '#4A2E1E',
  face: {eyeGap: i ? 46 : 43, eyeScale: 0.94, eyeShape: i ? 'round' : 'almond', nose: i ? 'button' : 'long', stache: 'full', brow: 1.1, blush: 0, smile: 0}} as Look));

/** a Babylonian soldier, 605 BC: long beard, fringed tunic to the knee, a pointed bronze helmet */
export const BABYLONIAN: Look = lampLook(withCleanBeard({skin: '#B8845A', skinShade: '#986842', robe: '#8A3A2A', robeShade: '#6A281C', sleeves: 'normal', sleeveColor: '#8A3A2A',
  short: true, belt: '#C8A050', hemBand: '#E0C070', hair: '#2A1C12', hairStyle: 'bob', beard: 'medium', beardColor: '#2A1C12', helm: 'bronze', feet: '#4A2E1E',
  face: {eyeGap: 46, eyeScale: 0.92, eyeShape: 'almond', nose: 'hook', stache: 'full', brow: 1.15, blush: 0, smile: 0}} as Look));

/** two more Judean youths taken with him (Dan 1:6 names three; they are seen small, behind) */
export const captive = (i: number): Look => lampLook({skin: i ? '#D2A078' : '#B88660', skinShade: i ? '#B28258' : '#986A46', robe: i ? '#C8B48E' : '#B49A74', robeShade: i ? '#A89670' : '#947C58',
  sleeves: 'normal', sleeveColor: i ? '#C8B48E' : '#B49A74', belt: '#6A5238', hair: i ? '#3A2616' : '#1E1410', hairStyle: 'short', beard: 'none', feet: '#6A4E34',
  face: {eyeGap: i ? 47 : 42, eyeScale: 1.02, eyeShape: i ? 'almond' : 'round', nose: i ? 'button' : 'dot', brow: 0.95, blush: 0.2, smile: 0}} as Look);

/** the same man in the shots seen from BEHIND: a shorter beard, so its edges do not show past his ears like straps */
export const DANIEL_OLD_BACK: Look = {...DANIEL_OLD, beard: 'short'};
