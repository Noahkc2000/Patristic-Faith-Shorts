/* THE CAST of "The fire burned one thing" (furnace), Daniel 3. Casting cards: docs/furnace/cards.md.
   Era: Neo-Babylonian court, the plain of Dura, about 590-580 BC (src/lore/05_old_testament_eras.md section 8).
   The three are Judean nobles who serve as officials of the province of Babylon (Dan 2:49, 3:12), young men, in the
   court dress the text lists: "their robes, their tunics, their caps and their other clothes" (Dan 3:21). What tells them
   apart at phone size: the COLOUR of the robe (blue, green, wine), the HEAD (a gold band over dark hair, a soft pointed red cap, a wound cream cloth)
   and the beard (short dark, none, short brown). All three are always `holy` (the Three Holy Youths).
   Everyone is drawn through the one switch (lampLook -> LampstandStyle + LampRig). */
import {withCleanBeard, type Look} from '../characters/Person';
import {lampLook} from '../engine/Lampstand';

const GOLD = '#D8A83A';

/** Shadrach (Hananiah): the eldest of the three and their spokesman. Blue robe, a gold headband over short dark hair (never a round cap: it read as a soldier's helmet), short dark beard. */
export const SHADRACH: Look = lampLook(withCleanBeard({skin: '#C8946A', skinShade: '#A8764E', robe: '#2E5A9A', robeShade: '#20427A', sleeves: 'normal', sleeveColor: '#2E5A9A',
  belt: GOLD, hemBand: GOLD, hair: '#2A1C12', hairStyle: 'short', beard: 'short', beardColor: '#2A1C12', head: 'band', headColor: GOLD, headBand: GOLD, feet: '#6A4E34',
  face: {eyeGap: 44, eyeScale: 0.96, eyeShape: 'round', nose: 'long', stache: 'thin', brow: 1.0, blush: 0.1, smile: 0.25}} as Look));

/** Meshach (Mishael): the youngest. Green robe, soft pointed red cap, no beard, a round open face. */
export const MESHACH: Look = lampLook({skin: '#D6A67C', skinShade: '#B6865C', robe: '#2F6B4A', robeShade: '#1F4E34', sleeves: 'normal', sleeveColor: '#2F6B4A',
  belt: GOLD, hemBand: GOLD, hair: '#3A2616', hairStyle: 'short', beard: 'none', head: 'phrygian', headColor: '#8A2E2A', headBand: GOLD, feet: '#6A4E34',
  face: {eyeGap: 47, eyeScale: 1.04, eyeShape: 'round', nose: 'button', brow: 0.92, blush: 0.2, smile: 0.25}} as Look);

/** Abednego (Azariah): wine-red robe, a wound cream head cloth, a short brown beard, deep-set eyes, darker skin. */
export const ABEDNEGO: Look = lampLook(withCleanBeard({skin: '#B4805A', skinShade: '#94643E', robe: '#8A2E3A', robeShade: '#681E2A', sleeves: 'normal', sleeveColor: '#8A2E3A',
  belt: GOLD, hemBand: GOLD, hair: '#3E2A1A', hairStyle: 'short', beard: 'trimmed', beardColor: '#4A3220', head: 'turban', headColor: '#E6DCC2', feet: '#6A4E34',
  face: {eyeGap: 42, eyeScale: 0.92, eyeShape: 'round', nose: 'hook', stache: 'full', brow: 1.08, blush: 0, smile: 0.25}} as Look));

export const THREE: Look[] = [SHADRACH, MESHACH, ABEDNEGO];
export const THREE_NAMES = ['SHADRACH', 'MESHACH', 'ABEDNEGO'];

/** Nebuchadnezzar II, king of Babylon: a tall gold crown, a long squared black beard, a deep purple robe with a gold
    border. Proud, then furious, then shaken (Dan 3:13, 19, 24, 28). Never a cartoon villain. NOT holy. */
export const KING: Look = lampLook(withCleanBeard({skin: '#BE8A5C', skinShade: '#9E6C42', robe: '#5A2466', robeShade: '#40184A', sleeves: 'wide', sleeveColor: '#5A2466',
  belt: GOLD, hemBand: GOLD, hair: '#1A120E', hairStyle: 'bob', beard: 'long', beardColor: '#1A120E', head: 'crown', headColor: GOLD, feet: '#4A2E1E',
  face: {eyeGap: 46, eyeScale: 0.94, eyeShape: 'almond', nose: 'hook', stache: 'full', brow: 1.2, blush: 0, smile: 0}} as Look));

/** a Babylonian soldier: long beard, a fringed tunic to the knee, a pointed bronze helmet ("the strongest soldiers of
    his army", Dan 3:20). `i` = 0 or 1 gives two different men. */
export const soldier = (i: number): Look => lampLook(withCleanBeard({skin: i ? '#A87850' : '#BC8A5E', skinShade: i ? '#885A36' : '#9C6C42', robe: i ? '#6A4A22' : '#8A3A2A', robeShade: i ? '#4E3416' : '#6A281C',
  sleeves: 'normal', sleeveColor: i ? '#6A4A22' : '#8A3A2A', short: true, belt: '#C8A050', hemBand: '#E0C070', hair: '#221610', hairStyle: 'bob',
  beard: i ? 'full' : 'medium', beardColor: '#221610', helm: 'bronze', feet: '#4A2E1E',
  face: {eyeGap: i ? 43 : 46, eyeScale: 0.92, eyeShape: i ? 'deep' : 'almond', nose: i ? 'long' : 'hook', stache: 'full', brow: 1.15, blush: 0, smile: 0}} as Look));

/** the king's counsellors and governors who examine the three afterwards (Dan 3:24, 27). Two different men. */
export const OFFICIAL_A: Look = lampLook(withCleanBeard({skin: '#C49468', skinShade: '#A4764C', robe: '#B8862E', robeShade: '#94681E', sleeves: 'wide', sleeveColor: '#B8862E',
  belt: '#6A2E2A', hemBand: '#6A2E2A', hair: '#6A6058', hairStyle: 'bob', beard: 'long', beardColor: '#8A8078', head: 'band', headColor: '#6A2E2A', feet: '#4A2E1E',
  face: {eyeGap: 45, eyeScale: 0.9, eyeShape: 'deep', nose: 'long', stache: 'full', brow: 1.0, blush: 0, lines: true, smile: 0}} as Look));
export const OFFICIAL_B: Look = lampLook(withCleanBeard({skin: '#AE7C52', skinShade: '#8E6038', robe: '#2E6A6A', robeShade: '#1E4E4E', sleeves: 'wide', sleeveColor: '#2E6A6A',
  belt: GOLD, hemBand: GOLD, hair: '#1E1410', hairStyle: 'bob', beard: 'medium', beardColor: '#1E1410', head: 'pilleus', headColor: '#E6DCC2', feet: '#4A2E1E',
  face: {eyeGap: 43, eyeScale: 0.94, eyeShape: 'round', nose: 'button', stache: 'thin', brow: 1.05, blush: 0, smile: 0}} as Look));

/** a third of the officials who crowd round the three afterwards ("the satraps, the prefects, the governors and the king's
    counsellors", Dan 3:27), seen from behind: a slate-blue wound cloth, a rust robe. (pass 2: he stands where a helmeted
    soldier stood; the soldiers at the mouth are dead by then, Dan 3:22, so a helmet there read as one of them.) */
export const OFFICIAL_C: Look = lampLook(withCleanBeard({skin: '#B8875C', skinShade: '#98693F', robe: '#7A4A2A', robeShade: '#5C3620', sleeves: 'wide', sleeveColor: '#7A4A2A',
  belt: '#3E2A1A', hemBand: '#C8A050', hair: '#2A2018', hairStyle: 'bob', beard: 'medium', beardColor: '#2A2018', head: 'turban', headColor: '#4A6078', feet: '#4A2E1E',
  face: {eyeGap: 44, eyeScale: 0.93, eyeShape: 'almond', nose: 'long', stache: 'full', brow: 1.1, blush: 0, smile: 0}} as Look));

/** people of the crowd on the plain who bow to the statue (seen small, mostly from behind) */
export const bower = (i: number): Look => lampLook({skin: ['#C8946A', '#B4805A', '#D2A078', '#A87650'][i % 4], skinShade: ['#A8764E', '#94643E', '#B28258', '#8A5A36'][i % 4],
  robe: ['#C8B48E', '#9A6A4A', '#7A8A5A', '#B49A74', '#8A6A8A', '#6A7A8A'][i % 6], robeShade: ['#A89670', '#7A4E32', '#5E6E42', '#947C58', '#6A4E6A', '#4E5E6E'][i % 6],
  sleeves: 'normal', belt: '#6A5238', hair: ['#2A1C12', '#1E1410', '#3A2616'][i % 3], hairStyle: 'bob', beard: 'none', head: i % 3 === 0 ? 'band' : 'none', headColor: '#8A2E2A', feet: '#6A4E34',
  face: {eyeGap: 44, eyeScale: 0.95, eyeShape: 'round', nose: 'dot', brow: 1, blush: 0, smile: 0}} as Look);
