/* THE CAST of "Why Santa comes at night" (nicholas). Casting cards: docs/nicholas/cards.md.
   Era: Roman Lycia (today Turkey), about AD 300. The story is the legend in the oldest Life of Saint Nicholas (Michael the
   Archimandrite, sections 9 to 18): Nicholas is YOUNG and "not yet a bishop": no vestments, no white beard.
   Santa and Nicholas share ONE face (the same eyes, brows and nose): that is the point of the two match cuts.
   Everyone is drawn through the one switch (lampLook -> LampstandStyle + LampRig). */
import type {Look} from '../characters/Person';
import {lampLook} from '../engine/Lampstand';

const SKIN = '#D6A67C', SKIN_S = '#B6865C';
/** the face Santa and Nicholas share */
const FACE = {eyeGap: 46, eyeScale: 0.96, eyeShape: 'deep', nose: 'hook', brow: 1.05, blush: 0.1} as const;

/** NICHOLAS, about 20 to 25: short dark hair, a short dark beard, a good cream tunic with two dark-red stripes (clavi).
    Always `holy`: calm, grave, kind; lips closed. */
export const NICHOLAS: Look = lampLook({skin: SKIN, skinShade: SKIN_S, robe: '#E8DCC2', robeShade: '#C8BA9C', sleeves: 'normal', sleeveColor: '#E8DCC2',
  stripes: '#7A2A26', belt: '#5A3A22', hair: '#2A1C12', hairStyle: 'short', beard: 'short', beardColor: '#2A1C12', feet: '#4A3220',
  face: {...FACE, stache: 'thin', smile: 0.22}} as Look);
/** Nicholas in the lane at night: a dark-brown wool cloak with its hood up (seen from BEHIND until the hood falls back) */
export const NICHOLAS_HOODED: Look = lampLook({skin: SKIN, skinShade: SKIN_S, robe: '#4A3A2E', robeShade: '#33271E', sleeves: 'normal', sleeveColor: '#4A3A2E',
  belt: '#2E2018', hair: '#2A1C12', hairStyle: 'short', beard: 'short', beardColor: '#2A1C12', head: 'mantle', headColor: '#4A3A2E', headShade: '#33271E', mantleLen: 0.6, feet: '#4A3220',
  face: {...FACE, stache: 'thin', smile: 0.22}} as Look);
/** the same cloak with the hood fallen back on his shoulders (bare head): from the moment he is caught */
export const NICHOLAS_CLOAK: Look = {...NICHOLAS_HOODED, head: 'none'} as Look;

/** SANTA, tonight: the same face grown old. White hair and a short rounded white beard, the red coat, a soft red cap with a
    white band, a black belt. Careful and kind, never goofy. Not `holy` (a folk figure), but he is drawn with the same respect. */
export const SANTA: Look = lampLook({skin: SKIN, skinShade: SKIN_S, robe: '#C2202A', robeShade: '#8E141C', sleeves: 'normal', sleeveColor: '#C2202A',
  belt: '#1B1611', hemBand: '#F4F1EA', hair: '#F2EFE8', hairStyle: 'short', beard: 'medium', beardColor: '#F6F4EE', head: 'santaCap', headColor: '#C2202A', headBand: '#F6F4EE', feet: '#1B1611', build: 1.1,
  face: {...FACE, stache: 'full', blush: 0.22, smile: 0.3}} as Look);

/** THE FATHER, about 50: "from being well-off to extreme indigence" (Life, sec. 10). Grey hair and beard, a once-good tunic
    now faded, a thin tired face. Not holy: he may weep and run. */
export const FATHER: Look = lampLook({skin: '#C89A70', skinShade: '#A87A52', robe: '#8C7C64', robeShade: '#6C5E4A', sleeves: 'normal', sleeveColor: '#8C7C64',
  stripes: '#6A5444', belt: '#4A3220', hair: '#77706A', hairStyle: 'short', beard: 'medium', beardColor: '#8A827A', beardRear: 'full', feet: '#6A4A2E',   // soft low leather shoes, worn pale (he stayed up dressed to catch the giver; closed leather shoes are found in the Roman East of the 200s)
 
  face: {eyeGap: 44, eyeScale: 0.92, eyeShape: 'almond', nose: 'long', stache: 'full', lines: true, brow: 1.1, blush: 0, smile: 0, hollowSoft: true}} as Look);

/** THE THREE DAUGHTERS (the Life gives no ages or names; ours: about 18, 16 and 13). Long tunics, a mantle over the head. */
const girl = (skin: string, shade: string, robe: string, robeS: string, palla: string, pallaS: string, face: Look['face']): Look =>
  lampLook({skin, skinShade: shade, robe, robeShade: robeS, sleeves: 'normal', sleeveColor: robe, belt: '#8A6A3A', head: 'mantle', headColor: palla, headShade: pallaS,
    hair: '#2E1E14', beard: 'none', feet: '#7A5A3A', face} as Look);
export const ELDEST: Look = girl('#DDB088', '#BF9068', '#5E7A6A', '#465E50', '#E2D6BC', '#C4B698', {eyeGap: 44, eyeScale: 1.02, eyeShape: 'almond', nose: 'button', brow: 0.96, blush: 0.18, smile: 0.1});
export const SECOND: Look = girl('#D4A47A', '#B6865C', '#7A5A6A', '#5E4252', '#D8C8A0', '#B8A880', {eyeGap: 45, eyeScale: 1.06, eyeShape: 'round', nose: 'dot', brow: 0.98, blush: 0.22, smile: 0.1});
export const YOUNGEST: Look = girl('#E2B890', '#C49A70', '#66688A', '#4C4E6C', '#E6DCC6', '#C8BEA6', {eyeGap: 46, eyeScale: 1.12, eyeShape: 'round', nose: 'button', brow: 1.0, blush: 0.28, smile: 0.1, long: 0.95});
export const DAUGHTERS: Look[] = [ELDEST, SECOND, YOUNGEST];
/** a daughter on her wedding morning: the saffron veil over head and shoulders (the wreath is drawn on it by the shot) */
export const bride = (d: Look): Look => ({...d, headColor: '#E2A53A', headShade: '#B87E22', mantleLen: 1.5} as Look);
