import React from 'react';
import {C} from '../theme';
import {Look, Person, PersonProps} from './Person';

// ---- Looks (costumes) — all on the same base body ----

/** YOUR narrator: Orthodox monk — long grey beard, black klobuk with veil, black riassa with wide sleeves, prayer rope. */
export const MONK: Look = {
  skin: '#F0C9A0', skinShade: '#D9A97E',
  robe: '#2A2730', robeShade: '#18161D', sleeves: 'wide',
  beard: 'long', beardColor: '#C9C4BC', hairStyle: 'none',
  head: 'klobuk', headColor: '#1F1C24', prayerRope: true, feet: '#1a1714',
  face: {eyeScale: 0.85, brow: 1.35, nose: 'button', stache: 'droop', lines: true},
};

/** St. Gregory of Nyssa (4th c.): bare head, grey beard, white polystavrion phelonion + omophorion, halo. */
export const GREGORY: Look = {
  skin: '#EDC39A', skinShade: '#D2A274',
  robe: C.blue, robeShade: C.blueDeep, sleeves: 'wide',
  beard: 'medium', beardColor: '#D8D3CB', hair: '#D8D3CB', hairStyle: 'baldSides',
  bishop: true, phelonion: '#F2EAD8', halo: true, feet: '#3a2a1e',
};

/** St. Cyril of Jerusalem (4th c.): darker beard, same bishop vestments. */
export const CYRIL: Look = {...GREGORY, beard: 'medium', beardColor: '#8A8178', hair: '#8A8178', hairStyle: 'baldSides'};

/** Generic 4th-c. bishop (no halo) for liturgical scenes. */
export const BISHOP: Look = {...GREGORY, halo: false, beardColor: '#9a9088', hair: '#9a9088'};

/** St. Paul: iconographic — balding, dark pointed beard, blue chiton + red himation. */
export const PAUL: Look = {
  skin: '#E8BC90', skinShade: '#CC9C6E',
  robe: C.blue, robeShade: C.blueDeep, sleeves: 'normal', sleeveColor: C.red,
  beard: 'medium', beardColor: '#3b2a1f', hair: '#3b2a1f', hairStyle: 'baldSides', halo: true,
};

/** Israelites: simple robes, head coverings, earthy colours. */
export const ISRAELITE_MAN: Look = {
  skin: '#D9A577', skinShade: '#BC8758',
  robe: '#B08A5A', robeShade: '#8E6C42', belt: '#6B4A2B', stripes: '#8A5A36',
  beard: 'short', beardColor: '#3a2618', head: 'headcloth', headColor: '#E6D8B8', headShade: '#C9B88E', headBand: '#6B4A2B',
};
export const ISRAELITE_ELDER: Look = {
  ...ISRAELITE_MAN, robe: '#7E6A55', robeShade: '#5F4F3E', stripes: undefined,
  beard: 'long', beardColor: '#DCD6CC', headColor: '#D7CBB0', headShade: '#B8A982', headBand: undefined,
};
export const ISRAELITE_WOMAN: Look = {
  skin: '#DDAA7E', skinShade: '#C08B5E',
  robe: '#4F6C8F', robeShade: '#3A5170', belt: '#B08A5A',
  beard: 'none', head: 'mantle', headColor: '#A64B3C', headShade: '#843A2E',
};
export const ISRAELITE_CHILD: Look = {
  skin: '#E0AE80', skinShade: '#C69062',
  robe: '#C9A878', robeShade: '#A88A5E', belt: '#7A5232',
  beard: 'none', hair: '#2a1a10', hairStyle: 'short',
};
export const ISRAELITE_YOUTH: Look = {
  ...ISRAELITE_MAN, robe: '#8C5A3C', robeShade: '#6E4530', stripes: '#C9A878', headColor: '#EFE3C8', headShade: '#D2C29E', beard: 'none',
};

/** Egyptian chariot soldier (New Kingdom): bare chest, broad collar, linen kilt, black bob. */
export const EGYPTIAN: Look = {
  skin: '#B97A4C', skinShade: '#99603A',
  robe: '#F4EFE4', robeShade: '#E2D9C6', kilt: true, sleeves: 'bare',
  hair: '#141010', hairStyle: 'bob', head: 'band', headBand: C.red, collar: C.gold, belt: C.red, beard: 'none',
};

/** Second Egyptian soldier: white linen headcloth (khat-style), different face colouring. */
export const EGYPTIAN_2: Look = {
  ...EGYPTIAN, skin: '#A86C42', skinShade: '#8A5534', hairStyle: 'none', head: 'headcloth', headColor: '#F4EFE4', headShade: '#DCD3BF', headBand: C.blue,
};

/** Byzantine emperor (for later episodes): diadem, purple robe, chlamys. */
export const EMPEROR: Look = {
  skin: '#EBC197', skinShade: '#D0A070',
  robe: '#5B2A6E', robeShade: '#42204F', sleeves: 'normal',
  beard: 'short', beardColor: '#5a3a22', hair: '#5a3a22', hairStyle: 'short',
  head: 'diadem', chlamys: '#6E3383',
};

/** Newly baptised / catechumen: plain white garment. */
export const NEOPHYTE: Look = {
  skin: '#E2B184', skinShade: '#C79466',
  robe: '#F7F3EA', robeShade: '#E0D8C6', beard: 'short', beardColor: '#3a2618', hair: '#3a2618', hairStyle: 'short',
};

export const Monk: React.FC<Omit<PersonProps, 'look'>> = (p) => <Person look={MONK} {...p} />;

// ---- More Church Fathers (all on the St. Gregory design: halo, bishop's vestments or monastic habit,
// ---- a beard that fits the saint; robe colours vary from saint to saint) ----

/** St. Basil the Great: tall and thin (draw at a slightly narrower scale), long dark pointed beard. */
export const BASIL: Look = {...GREGORY, skin: '#DDB088', skinShade: '#C08F66', robe: '#1F3A5F', robeShade: '#132A47', phelonion: '#E9DFC8', sleeveColor: '#E9DFC8',
  beard: 'pointed', beardColor: '#2E2018', hair: '#2E2018', hairStyle: 'bob', // icons: full dark hair, long dark pointed beard, thin face
  face: {eyeShape: 'almond', eyeGap: 44, nose: 'long', stache: 'thin', brow: 1.15}};

/** St. Gregory the Theologian: older, balding, full white bushy beard. */
export const GREGORY_THEOLOGIAN: Look = {...GREGORY, robe: '#7A1F1F', robeShade: '#5A1616', phelonion: '#E9DFC8',
  beard: 'long', beardColor: '#EEEAE2', hair: '#EEEAE2', hairStyle: 'baldSides'};

/** St. John Chrysostom: high forehead, balding, short dark-to-grey beard, thin face. */
export const CHRYSOSTOM: Look = {...GREGORY, skin: '#E6BC95', skinShade: '#C49670', robe: '#141414', robeShade: '#0A0A0A', phelonion: '#1F3A5F',
  beard: 'trimmed', beardColor: '#5A4A3E', hair: '#5A4A3E', hairStyle: 'baldSides', // icons: balding, high forehead, short sparse beard, gaunt
  face: {eyeShape: 'deep', eyeGap: 46, nose: 'hook', stache: 'thin', lines: true, hollow: true}};

/** St. Athanasius: older, white beard, bishop's vestments. */
export const ATHANASIUS: Look = {...GREGORY, skin: '#D9A97E', skinShade: '#BC8A5E', robe: '#1F3A5F', robeShade: '#132A47', phelonion: '#F2EAD8',
  beard: 'medium', beardColor: '#F2EFE8', hair: '#F2EFE8', hairStyle: 'baldSides'};

/** St. Nicholas: bald on top, short rounded white beard, kind face. */
export const NICHOLAS: Look = {...GREGORY, robe: '#7A1F1F', robeShade: '#5A1616', phelonion: '#E0D2A8',
  beard: 'short', beardColor: '#F2EFE8', hair: '#F2EFE8', hairStyle: 'none'};

/** St. Anthony the Great (monk): black habit with a hood, long white beard, prayer rope. */
export const ANTHONY: Look = {
  skin: '#D9A97E', skinShade: '#BC8A5E', robe: '#1B1816', robeShade: '#0F0D0C', sleeves: 'wide',
  beard: 'long', beardColor: '#EEEAE2', hairStyle: 'none', head: 'headcloth', headColor: '#1B1816', headShade: '#0F0D0C',
  prayerRope: true, halo: true, feet: '#3a2a1e',
};

/** St. Ephrem the Syrian (monk-deacon): thin grey beard, dark habit, prayer rope. */
export const EPHREM: Look = {...ANTHONY, skin: '#DDB088', skinShade: '#C08F66', beard: 'medium', beardColor: '#8A847B', headColor: '#2A2730', headShade: '#18161D', robe: '#2A2730', robeShade: '#18161D'};


// ---- Noah's Ark short (code-drawn version) ----
/** Noah: weathered elder, grey-brown beard, green-brown robe, simple head covering. */
export const NOAH: Look = {
  skin: '#D9A577', skinShade: '#BC8758', robe: '#7A8F5A', robeShade: '#5E7044', belt: '#6B4A2B', sleeves: 'normal',
  beard: 'long', beardColor: '#9A8E80', head: 'headcloth', headColor: '#D7CBB0', headShade: '#B8A982', headBand: '#6B4A2B',
};
/** Christ, shown reverently (no halo): long dark hair, short beard, red robe with a blue cloak. */
export const CHRIST: Look = {
  skin: '#E8BC90', skinShade: '#CC9C6E', robe: '#8C2A24', robeShade: '#6A1F1B', sleeves: 'normal', sleeveColor: '#8C2A24',
  beard: 'full', beardColor: '#3E2A1E', hair: '#4A3224', hairStyle: 'nazarene', hairVariant: 'icon', himation: '#1F3A5F',
  // adult, strong face (owner 2026-12-06: "not wimpy or a little kid"): no cheek blush, slightly heavier lids, firmer brows
  face: {eyeGap: 45, eyeScale: 0.94, nose: 'long', stache: 'full', smile: 0.25, long: 1.06, blush: 0, lids: 0.04, brow: 1.15},
};
/** St. Augustine of Hippo: dark short beard, bishop's vestments (cream phelonion over maroon). */
export const AUGUSTINE: Look = {...GREGORY, robe: '#7A1F1F', robeShade: '#5A1616', phelonion: '#E9DFC8',
  beard: 'medium', beardColor: '#3A2A1E', hair: '#3A2A1E', hairStyle: 'baldSides'};

// ---- Period-accurate looks (researched: see CLAUDE.md "Period accuracy") ----
/** Bronze-Age patriarch (Noah, Abraham…): undyed wool tunic, striped mantle, belt of rope, headcloth held by a cord. */
export const PATRIARCH: Look = {
  skin: '#D6A074', skinShade: '#B98456', robe: '#D8C8A0', robeShade: '#B8A67E', stripes: '#8A5A36', belt: '#6B4A2B', sleeves: 'normal',
  beard: 'long', beardColor: '#8A7C6A', head: 'headcloth', headColor: '#EFE3C8', headShade: '#D2C29E', headBand: '#3A2A1C',
};
/** 4th-century layman (Roman East): cream linen tunic with two dark-red clavi stripes, rope belt, short hair, trimmed beard. */
export const LAYMAN_4C: Look = {
  skin: '#D9A577', skinShade: '#BC8758', robe: '#EFE6D2', robeShade: '#D6C9AC', stripes: '#7A1F1F', belt: '#6B4A2B', sleeves: 'normal',
  beard: 'trimmed', beardColor: '#3A2A1E', hair: '#3A2A1E', hairStyle: 'short',
};
/** 4th-century woman: long tunic with a palla (mantle) drawn over the head. */
export const WOMAN_4C: Look = {
  skin: '#E2B184', skinShade: '#C79466', robe: '#5E7A6A', robeShade: '#465F51', belt: '#8A6A3A', sleeves: 'normal',
  head: 'mantle', headColor: '#E9DFC8', headShade: '#CBBF9F', beard: 'none',
};
/** Bishop, historically careful (4th–5th c.): white linen tunic, PLAIN phelonion, white omophorion with crosses. */
export const BISHOP_HIST: Look = {
  ...GREGORY, robe: '#F4EFE4', robeShade: '#DDD5C2', phelonion: '#7A1F1F', bishopPattern: 'plain',
  beard: 'medium', beardColor: '#B8B0A4', hair: '#B8B0A4', hairStyle: 'baldSides', halo: false,
};
/** Bishop as shown in icons (crossed polystavrion pattern) — what many Orthodox viewers expect. */
export const BISHOP_ICON: Look = {...GREGORY, beard: 'medium', beardColor: '#D8D3CB', halo: false};
/** Desert Father (Egypt, 4th c.): undyed linen tunic, sheepskin melote on one shoulder, hood, rope belt. */
export const DESERT_FATHER: Look = {
  skin: '#C99A6E', skinShade: '#AE7F55', robe: '#D9CBB0', robeShade: '#B8A98A', belt: '#6B4A2B', sleeves: 'normal',
  melote: '#8A6A3C', head: 'headcloth', headColor: '#CDBB98', headShade: '#AE9C78', beard: 'long', beardColor: '#D8D3CB',
};

/** St. Peter (icon features): short curly grey hair and beard, blue tunic with an ochre outer garment. */
export const PETER: Look = {
  skin: '#E2B184', skinShade: '#C79466', robe: '#C9963A', robeShade: '#A87A2A', sleeves: 'normal', sleeveColor: '#2D4A8A',
  beard: 'short', beardColor: '#CFCAC2', hair: '#CFCAC2', hairStyle: 'short', belt: '#6B4A2B',
};
