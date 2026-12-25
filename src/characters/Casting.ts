/* CASTING HELPER (Ultra T08, 2026-12-19) — any person a script names or implies, cast correctly on the first try.

     const p = castPerson({era: 'herodianJudea', sex: 'f', age: 12, seed: 7});          // Jairus' daughter
     <LampRig {...castRig(p)} t={t} x={540} y={1500} scale={0.6} />                      // castRig() already applies lampLook()
     const crowd = castCrowd(20, {era: 'persian', people: 'persian'}, 3);               // twenty DIFFERENT people

   WHAT IT KNOWS (from src/lore/01, 05, 06, 07, 09 and src/lore/eraPresets.ts; each choice carries its confidence
   [A] primary text or excavated / carved evidence, [B] scholarly consensus, [C] reconstruction or convention):
     • who lived there (`people`), their skin and hair range, who wore a beard, how hair was worn
     • what each class wore: the poor in undyed wool, dyed cloth for the better off, purple and scarlet only for the elite
     • era rules that are easy to get wrong: tassels only on Israelite men from the wilderness on (Num 15:38); clavi stripes
       only in the Roman period; Greeks and Romans of the 1st century clean-shaven; Egyptians in white linen with wigs;
       women covered in public from the wilderness on; girls with a braid and no mantle; boys in short tunics
     • bodies: age (a child's proportions under 16), height, build and face width, all seeded
   Every face is generated from the seed (eye shape, spacing and size, brows, nose, moustache, face length, face width), so no
   two people share a template; `castCrowd` re-draws anyone who is too close to someone already cast.

   AFTER THE YEAR 500 (2026-12-24): `era` may also be one of the six later period cards, 'byzantium' | 'medieval_west' |
   'reformation' | 'c18_c19' | 'c20' | 'today', with an optional `year` (the card's phase), and the roles 'monk' | 'nun' |
   'clergy' | 'bishop' | 'soldier' (`order`, `church`). Those people are dressed by src/characters/CastingLate.ts from the cards
   in src/lore/eras/, and each carries `fit` ('true' | 'near' | 'stand-in') and `approx`: the rig has no coat, collar, breeches,
   hose or brimmed hat, so a person the rig cannot draw honestly SAYS SO on the casting card. Read p.fit before a close shot.

   Pure functions of the seed (no Math.random). Nothing here changes an existing look or video. */
import type {Look, FaceShape} from './Person';
import {withCleanBeard} from './Person';
import type {EraKey} from '../lore/eraPresets';
import {h01, mixHex} from '../engine/world/Ground2D';
import {childFace, ADULT_AGE} from './Proportions';
import {dressLate, isCastPeriod, periodPhase, CAST_PERIODS, type CastPeriod, type CastFit, type CastOrder, type CastChurch} from './CastingLate';

export {CAST_PERIODS, isCastPeriod, periodPhase};
export type {CastPeriod, CastFit, CastOrder, CastChurch};
/** an era of the first fifteen (src/lore/eraPresets.ts) or one of the six later period cards (src/lore/eras/) */
export type CastEra = EraKey | CastPeriod;

export type CastPeople = 'israelite' | 'egyptian' | 'mesopotamian' | 'persian' | 'greek' | 'roman' | 'african' | 'european' | 'eastAsian' | 'southAsian';
export type CastClass = 'poor' | 'common' | 'wealthy' | 'elite';
export type CastRole = 'any' | 'shepherd' | 'farmer' | 'fisherman' | 'servant' | 'craftsman' | 'merchant' | 'traveller' | 'official' | 'scribe' | 'widow' | 'beggar'
  // a mourner (2026-12-24): an ordinary person with the signs of mourning, see `mourning()` below; Israel and Judea, before the year 500
  | 'mourner'
  // the later periods only (an older era dresses these as 'any'): church people and soldiers, as far as the period card has them
  | 'monk' | 'nun' | 'clergy' | 'bishop' | 'soldier';
export type CastSpec = {
  era: CastEra;
  /** the later periods only: the year, which picks the card's phase (no year = the period's best-known phase; see CAST_PERIODS) */
  year?: number;
  /** the later periods only: a monk's or nun's order, and which church a cleric belongs to */
  order?: CastOrder;
  church?: CastChurch;
  sex: 'm' | 'f';
  /** years */
  age: number;
  cls?: CastClass;
  role?: CastRole;
  /** which people; default = the era's main people (see ERA_PEOPLE) */
  people?: CastPeople;
  seed: number;
  /** at home: a woman may be without her mantle */
  indoors?: boolean;
};
export type CastPerson = {
  spec: Required<Omit<CastSpec, 'indoors' | 'year' | 'order' | 'church'>> & {indoors: boolean; year?: number; order?: CastOrder; church?: CastChurch};
  look: Look;
  /** shoulder width (Person `build`) */
  build: number;
  /** height against the average adult of the cast (LampRig `heightK`); children get their height from `age` */
  heightK: number;
  /** face width (LampRig `headW`) */
  headW: number;
  /** standing height in metres, for the casting card (ancient adults were shorter than today: about 1.50–1.72 m) */
  heightM: number;
  /** the casting card: who this is and what they wear, each with its confidence */
  card: string[];
  /** what makes this person different from the others (used by castCrowd) */
  sig: (string | number)[];
  /** the later periods only: how honestly the rig can draw this person ('stand-in' = a crowd or a far figure only) */
  fit?: CastFit;
  /** the later periods only: every garment that is only approximated, in plain words (also on the card as "APPROX: ...") */
  approx?: string[];
  /** the later periods only: the period card and phase the dress comes from, and the card words that back each cited line */
  source?: {card: string; phase: string; year: number; keys: string[]; cites: string[]};
};

/** the main people of each era (a scene set in Egypt or Babylon can still ask for 'israelite') */
export const ERA_PEOPLE: Record<EraKey, CastPeople> = {
  primeval: 'israelite', patriarchs: 'israelite', egyptNewKingdom: 'egyptian', wilderness: 'israelite', conquestJudges: 'israelite',
  unitedMonarchy: 'israelite', dividedKingdoms: 'israelite', babylonExile: 'mesopotamian', persian: 'persian', hellenistic: 'greek',
  herodianJudea: 'israelite', apostolicGrecoRoman: 'greek', revelationVision: 'greek', earlyChurch: 'roman', imperialChurch: 'roman',
};
/** the people a later period is cast from when none is named: one for the older three, a mix for the last two (our choice: the
 *  cards say where the stories are set, never what the people look like; today's finished crowd, `crowdLook`, is mixed too) */
export const PERIOD_PEOPLE: Record<CastPeriod, readonly CastPeople[]> = {
  byzantium: ['greek'], medieval_west: ['european'], reformation: ['european'], c18_c19: ['european'],
  c20: ['european', 'european', 'european', 'european', 'african'],
  today: ['european', 'european', 'european', 'african', 'southAsian', 'eastAsian', 'greek'],
};
const PEOPLE_NAME: Partial<Record<CastPeople, string>> = {european: 'European', eastAsian: 'East Asian', southAsian: 'South Asian', african: 'African', greek: 'Mediterranean', roman: 'Mediterranean', israelite: 'Middle Eastern', egyptian: 'Egyptian', mesopotamian: 'Middle Eastern', persian: 'Persian'};
const ERA_ORDER: EraKey[] = ['primeval', 'patriarchs', 'egyptNewKingdom', 'wilderness', 'conquestJudges', 'unitedMonarchy', 'dividedKingdoms', 'babylonExile',
  'persian', 'hellenistic', 'herodianJudea', 'apostolicGrecoRoman', 'revelationVision', 'earlyChurch', 'imperialChurch'];
const eraAt = (e: EraKey) => ERA_ORDER.indexOf(e);
const from = (e: EraKey, start: EraKey) => eraAt(e) >= eraAt(start);

/* ---------------- colours (natural dyes only; src/lore/historicalPalettes.ts, lore 01 §dress) ---------------- */
const SKIN: Record<CastPeople, string[]> = {
  israelite: ['#D8A47A', '#CC9668', '#C58A58', '#DCAC80', '#C99A70', '#BF8A5E', '#D4A076', '#C08A60'],
  egyptian: ['#B87A4E', '#A86C42', '#C08656', '#9A6038', '#B07248', '#C48E60'],
  mesopotamian: ['#D0A078', '#C49468', '#CFA27A', '#B88A5E', '#D8AC84', '#BE8E62'],
  persian: ['#D6A880', '#CA9A6E', '#D2A47C', '#BE9066', '#DCB088'],
  greek: ['#E2B890', '#D8A880', '#E6BC95', '#CFA078', '#DCB088', '#C89A70'],
  roman: ['#E2B890', '#D8A880', '#E6BC95', '#CFA078', '#DCB088', '#C89A70', '#C08A60'],
  african: ['#8A5A3A', '#7A4E30', '#6A4228', '#96643E', '#5E3A24'],
  european: ['#F0C9A0', '#EBC39C', '#E6BC95', '#F2CFAE', '#E4B690', '#DDB088', '#EEC6A4'],
  eastAsian: ['#E8C39A', '#E0B88C', '#EBCBA4', '#D9AE82', '#E4BE94'],
  southAsian: ['#B98A5E', '#A9794E', '#C4956A', '#9A6C44', '#B07E54'],
};
const HAIR_DARK = ['#1E1610', '#2A1E16', '#3A2A1E', '#241A12', '#16100C'];
const HAIR_MED = ['#3A2A1E', '#4A3222', '#5A4030', '#2A1E16', '#6A4A30', '#7A5A3A'];
const HAIR_EURO = ['#3A2A1E', '#4A3222', '#5A4030', '#6A4A30', '#7A5A3A', '#8A6A42', '#A8844E', '#C2A060', '#8A4A2A', '#2A1E16'];
const GREY = ['#8A8278', '#A8A096', '#C8C0B4', '#DCD6CC'];
const UNDYED = ['#E2D6BC', '#CDBE9E', '#B8A07A', '#8A6E50', '#9A8C76', '#7E7468', '#C4B08A', '#D8CCB0'];
const DYED = ['#9A4A34', '#B05A3E', '#4E6278', '#5E6E82', '#B89A50', '#6A7A4E', '#7A5A44', '#8A5A3C'];
const RICH = ['#A83228', '#3E5A8A', '#C8A040', '#4E7A5A', '#8A3A4A', '#2F5A8A'];
const PURPLE = '#6A3A6E', WHITE_LINEN = '#EFE9DA', GOLD = '#C9A227', TZ = '#EDE6D6';
const BELT = ['#5A3E26', '#4A3020', '#6A4A2A', '#3A2A1C', '#7A5A3A'];
const HEADCLOTH = ['#EFE6D2', '#D8CCB0', '#C9B08A', '#A89878'];

const pick = <T,>(arr: readonly T[], u: number): T => arr[Math.min(arr.length - 1, Math.floor(u * arr.length))];
const shade = (c: string, k = 0.2) => mixHex(c, '#20160E', k);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const round2 = (v: number) => Math.round(v * 100) / 100;

function clothFor(cls: CastClass, u: number, o: {women?: boolean} = {}): string {
  if (cls === 'poor') return pick(UNDYED.slice(2), u);
  if (cls === 'common') return u < (o.women ? 0.4 : 0.62) ? pick(UNDYED, u / (o.women ? 0.4 : 0.62)) : pick(DYED, (u - (o.women ? 0.4 : 0.62)) / (o.women ? 0.6 : 0.38));
  if (cls === 'wealthy') return u < 0.25 ? WHITE_LINEN : pick(RICH, (u - 0.25) / 0.75);
  return u < 0.45 ? PURPLE : u < 0.7 ? WHITE_LINEN : pick(RICH, (u - 0.7) / 0.3);
}

/* ---------------- faces ---------------- */
/** A face from a seed. No two seeds give the same set; the cast pack never reuses a template. */
export function castFace(seed: number, o: {sex: 'm' | 'f'; age: number; people: CastPeople; thin?: boolean}): FaceShape {
  const u = (i: number) => h01(seed, 60 + i);
  const f = o.sex === 'f', old = o.age >= 55;
  const noseM = o.people === 'israelite' || o.people === 'mesopotamian' || o.people === 'persian' ? (['long', 'hook', 'long', 'dot', 'button', 'hook'] as const) : (['long', 'dot', 'button', 'hook', 'long'] as const);
  return {
    eyeShape: pick(['round', 'almond', 'deep', 'round', 'almond'] as const, u(1)),
    eyeGap: Math.round(lerp(41, 52, u(2))),
    eyeScale: round2(lerp(0.9, 1.05, u(3)) + (f ? 0.03 : 0)),
    brow: round2(f ? lerp(0.76, 0.9, u(4)) : lerp(0.92, 1.24, u(4))),
    nose: f ? pick(['dot', 'button', 'dot', 'long'] as const, u(5)) : pick(noseM, u(5)),
    stache: f ? undefined : pick(['full', 'droop', 'thin', 'full'] as const, u(6)),
    long: round2(lerp(0.97, 1.08, u(7))),
    lines: old,
    hollowSoft: (o.thin && u(8) < 0.6) || (o.age >= 62 && u(8) < 0.45) ? true : undefined,
    blush: f ? 0.45 : old ? 0.12 : 0.25,
    smile: round2(lerp(0.55, 1, u(9))),
    ...(f ? {lashes: 0.75} : {}),
  };
}

/* ---------------- the person ---------------- */
const WORK: CastRole[] = ['shepherd', 'farmer', 'fisherman', 'servant', 'craftsman'];
const OUTDOOR: CastRole[] = ['shepherd', 'farmer', 'traveller'];

export function castPerson(spec: CastSpec): CastPerson {
  const sex = spec.sex, age = spec.age, seed = spec.seed;
  const u = (i: number) => h01(seed, i);
  /** one of the six later period cards, or null for the first fifteen eras */
  const period: CastPeriod | null = isCastPeriod(spec.era) ? spec.era : null;
  const era = (period ? 'imperialChurch' : spec.era) as EraKey;      // the older dress rules below never run for a later period
  const P = period ? CAST_PERIODS[period] : null;
  const year = P ? Math.max(P.from, Math.min(P.to, Math.round(spec.year ?? P.year))) : 0;
  const people = spec.people ?? (period ? pick(PERIOD_PEOPLE[period], u(90)) : ERA_PEOPLE[era]), role = spec.role ?? 'any';
  const cls: CastClass = spec.cls ?? (role === 'beggar' ? 'poor' : role === 'official' ? 'wealthy' : 'common');
  const child = age < ADULT_AGE, f = sex === 'f', old = age >= 65, greying = age >= 50;
  const card: string[] = [];

  // --- body ---
  const skin0 = pick(SKIN[people], u(1));
  const skin = WORK.includes(role) || role === 'traveller' ? mixHex(skin0, '#A86E40', 0.2) : skin0;       // sun
  const hairPool = people === 'european' ? HAIR_EURO : people === 'greek' || people === 'roman' ? HAIR_MED : HAIR_DARK;
  let hair = pick(hairPool, u(2));
  if (old) hair = pick(GREY.slice(1), u(3)); else if (greying) hair = mixHex(hair, pick(GREY, u(3)), 0.35 + 0.4 * u(4));
  const thin = cls === 'poor' || role === 'beggar';
  const build = round2((f ? lerp(0.86, 1.03, u(5)) : lerp(0.9, 1.13, u(5))) + (thin ? -0.04 : cls === 'wealthy' || cls === 'elite' ? 0.04 : 0));
  const heightK = child ? 1 : round2((f ? lerp(0.88, 0.97, u(6)) : lerp(0.94, 1.06, u(6))) * (old ? 0.97 : 1));
  const headW = round2(lerp(0.93, 1.07, u(7)));
  const heightM = round2((child ? 1.68 * [0.44, 0.44, 0.51, 0.56, 0.6, 0.64, 0.68, 0.72, 0.75, 0.78, 0.81, 0.85, 0.88, 0.92, 0.95, 0.98][Math.max(1, Math.min(15, Math.round(age)))] : (period === 'today' || period === 'c20' ? 1.72 : period ? 1.66 : 1.62) * heightK) * (f && !child ? 0.97 : 1));
  const face0 = castFace(seed, {sex, age, people, thin});
  const base = {skin, skinShade: shade(skin, 0.17), hair, face: face0, feet: '#5A3A22'};
  const noun = child ? (f ? 'girl' : 'boy') : f ? 'woman' : 'man';
  const who = P ? `${period === 'today' ? `${noun[0].toUpperCase()}${noun.slice(1)} of today` : `${P.name[0].toUpperCase()}${P.name.slice(1)} ${noun}`}, ${year}, about ${Math.round(age)}, ${cls}${role !== 'any' ? `, ${role}` : ''}`
    : `${people === 'israelite' ? (from(era, 'babylonExile') ? 'Judean' : eraAt(era) <= eraAt('egyptNewKingdom') ? 'Hebrew' : 'Israelite') : people[0].toUpperCase() + people.slice(1)} ${child ? (f ? 'girl' : 'boy') : f ? 'woman' : 'man'}, about ${Math.round(age)}, ${cls}${role !== 'any' ? `, ${role}` : ''}`;
  card.push(who);
  if (P && period) {
    card.push(`dress from the period card src/lore/eras/${P.card}.md, phase ${periodPhase(period, year)}${spec.year === undefined ? ` (no year given: ${year}, where the card says most and the rig is closest)` : ''}`);
    if (spec.year !== undefined && Math.round(spec.year) !== year) card.push(`the year asked for, ${spec.year}, is outside this card (${P.from} to ${P.to}): drawn as ${year}`);
    card.push(`skin and hair: ${PEOPLE_NAME[people] ?? people} range [C: our choice; the card gives none]`);
  }

  let look: Look;
  const belt = pick(BELT, u(10));
  const mainCloth = clothFor(cls, u(11), {women: f});
  const second = clothFor(cls === 'poor' ? 'poor' : cls, u(12), {women: f});

  const late = period ? dressLate({period, year, sex, age, cls, role, indoors: !!spec.indoors, order: spec.order, church: spec.church, u, base}) : null;
  if (late) { look = late.look; card.push(...late.card); }
  else if (f) look = dressWoman(); else look = dressMan();
  if (child) look = childFace(look, age, {girl: f});
  if (!period && (role === 'monk' || role === 'nun' || role === 'clergy' || role === 'bishop' || role === 'soldier')) card.push(`the role '${role}' has no dress rule before the year 500: dressed as an ordinary person (named looks: src/characters/cast.tsx, src/lore/loreCast.tsx)`);
  if (role === 'beggar' && !period) { look = {...look, robe: '#8A7A64', robeShade: '#6A5C4A', himation: undefined, tassels: undefined, hemBand: undefined, stripes: undefined}; card.push('worn, patched undyed cloth'); }
  // MOURNERS (2026-12-24): the same person as role 'any', with the signs of mourning (src/lore/01 section 3.7)
  if (role === 'mourner') {
    if (period) card.push("the role 'mourner' has no dress rule after the year 500: dressed as an ordinary person");
    else if (people !== 'israelite') card.push(`the mourning signs of ${people} people are not researched (src/lore/01 section 3.7 covers Israel and Judea): dressed as an ordinary person`);
    else {
      // every grown mourner has a torn neckline; a long beard hides a man's, so he always takes the ashes too
      const man = !f && !child, hidden = man && ['long', 'pointed', 'forked'].includes(look.beard ?? 'none');
      const ash = !child && (hidden || u(71) < 0.45), wrap = man ? u(72) < 0.7 : !child;
      look = mourning(look, {torn: !child, under: f, head: wrap, ashes: ash});
      if (man) card.push('the garment torn down from the neckline (keriah: Gen 37:34; 2 Sam 1:11) [A]; on his left, down to the heart (the later written rule for a parent: Babylonian Talmud, Moed Katan 22b) [B]');
      else if (!child) card.push('her outer garment torn at the neckline; the under-tunic shows in the tear, never skin (a woman tears so that her chest is not bared: Moed Katan 22b; a woman tearing her robe: 2 Sam 13:19) [B]');
      else card.push('a child: no torn garment is drawn [C: our choice]');
      if (hidden) card.push('his long beard hides the tear, as it would in life: the ashes are the sign the camera sees [C: our choice]');
      card.push('bare feet (2 Sam 15:30; Ezek 24:17) [A/B]');
      if (wrap) card.push('the mantle drawn over the head (2 Sam 15:30) [A/B]');
      if (ash) card.push('dust or ashes on the head (2 Sam 1:2; Job 2:12) [A/B]');
      card.push('not black: black for mourning is later and Western [B]');
      card.push('no smile is built into the mouth; the grief itself is acted in the scene');
    }
  }

  const sig: (string | number)[] = [look.head ?? 'none', look.hairStyle ?? 'none', look.beard ?? 'none', hueBucket(look.robe), look.modern ? hueBucket(look.modern.pants) : look.himation ? hueBucket(look.himation) : look.headColor ? hueBucket(look.headColor) : 'x',
    look.modern ? (look.modern.hood ? 'hoodie' : 'jumper') : look.short ? 'short' : 'long', face0.eyeShape ?? '', face0.nose ?? '', Math.round((face0.eyeGap ?? 46) / 3), Math.round(headW * 25), Math.round(build * 12), lumBucket(skin), lumBucket(hair),
    look.stripes || look.robePattern || look.hemBand ? 'trim' : 'plain', child ? Math.round(age / 3) : age >= 50 ? 'old' : 'adult'];
  return {spec: {era: spec.era, sex, age, cls, role, people, seed, indoors: !!spec.indoors, ...(P ? {year, ...(spec.order ? {order: spec.order} : {}), ...(spec.church ? {church: spec.church} : {})} : {})},
    look, build, heightK, headW, heightM, card, sig,
    ...(late && P && period ? {fit: late.fit, approx: late.approx, source: {card: P.card, phase: periodPhase(period, year), year, keys: late.keys, cites: late.cites}} : {})};

  /* ----- men and boys ----- */
  function dressMan(): Look {
    const worker = WORK.includes(role);
    // beards by people, era and age
    let beard: Look['beard'] = 'none';
    if (!child) {
      const shaven = people === 'egyptian' || ((people === 'greek' || people === 'roman') && !from(era, 'earlyChurch') && u(20) < (age >= 45 ? 0.6 : 0.9))
        || ((people === 'greek' || people === 'roman') && from(era, 'earlyChurch') && u(20) < 0.35);
      if (!shaven) {
        beard = age < 20 ? (u(21) < 0.5 ? 'none' : 'trimmed') : age < 26 ? pick(['trimmed', 'short', 'short'] as const, u(21))
          : age < 34 ? pick(['short', 'trimmed', 'medium', 'full', 'short'] as const, u(21)) : age < 50 ? pick(['short', 'medium', 'trimmed', 'full', 'medium'] as const, u(21)) : pick(['medium', 'long', 'full', 'forked', 'pointed', 'long'] as const, u(21));
        if (people === 'mesopotamian' && age >= 26) beard = pick(['long', 'full', 'long'] as const, u(21));
        if (people === 'persian' && age >= 26) beard = pick(['full', 'medium', 'full'] as const, u(21));
        if (era === 'patriarchs' && people === 'israelite' && age >= 22 && age < 50) beard = pick(['short', 'trimmed', 'short', 'medium'] as const, u(21));   // Beni Hasan: short pointed beards, no long ones
      }
    }
    // hair
    let hairStyle: Look['hairStyle'] = 'short';
    if (people === 'egyptian') hairStyle = cls === 'poor' || worker ? (u(22) < 0.5 ? 'short' : 'none') : 'bob';
    else if (people === 'persian') hairStyle = u(22) < 0.6 ? 'bob' : 'short';
    else if (people === 'mesopotamian' || era === 'primeval') hairStyle = u(22) < 0.6 ? 'long' : 'short';
    else if (!child && age >= 48 && u(22) < 0.34) hairStyle = 'baldSides';
    else if (people === 'israelite' && !child && u(22) > 0.9) hairStyle = 'long';

    if (people === 'egyptian' && !child && !worker && (cls === 'wealthy' || cls === 'elite' || role === 'official' || role === 'scribe')) {
      card.push('long white linen robe of an official [A: New Kingdom tomb paintings]', 'black wig, broad collar [A]', 'clean-shaven [A]');
      return {...base, hair: '#141010', robe: WHITE_LINEN, robeShade: '#D8D0BC', sleeves: u(24) < 0.5 ? 'bare' : 'normal', sleeveColor: WHITE_LINEN, hairStyle: 'bob', beard: 'none',
        robeCollar: cls === 'common' ? '#4E8A8A' : GOLD, belt: cls === 'elite' ? '#9E2B22' : '#D8C8A0', ...(u(23) < 0.5 ? {head: 'band' as const, headBandFit: 'crown' as const, headBand: cls === 'elite' ? GOLD : '#9E2B22'} : {})};
    }
    if (people === 'egyptian') {
      card.push('white linen kilt [A: tomb paintings]', cls === 'poor' || worker ? 'bare head, cropped hair [A]' : 'black wig [A]', 'clean-shaven [A]');
      return {...base, hair: cls === 'poor' || worker ? base.hair : '#141010', robe: WHITE_LINEN, robeShade: '#D8D0BC', kilt: true, sleeves: 'bare', hairStyle, beard: 'none',
        collar: cls === 'elite' || cls === 'wealthy' ? GOLD : '#B8A070', belt: cls === 'elite' ? '#9E2B22' : belt,
        ...(cls !== 'poor' && !worker && u(23) < 0.4 ? {head: 'band' as const, headBandFit: 'crown' as const, headBand: '#9E2B22'} : {})};
    }

    const short = child || worker || (people === 'roman' && cls !== 'elite' && cls !== 'wealthy' && u(24) < 0.7) || (people === 'greek' && age < 40 && u(24) < 0.45)
      || (era === 'patriarchs' && u(24) < 0.5) || (era === 'primeval' && u(24) < 0.6) || (cls === 'poor' && u(24) < 0.35);
    const robe = era === 'primeval' ? pick(['#8A6E50', '#7A5A40', '#9A7A58', '#6E5238'], u(11)) : people === 'roman' && cls !== 'poor' && u(25) < 0.5 ? pick(['#E2D6BC', WHITE_LINEN, '#D8CCB0'], u(11)) : mainCloth;
    let l: Look = {...base, robe, robeShade: shade(robe), sleeves: 'normal', sleeveColor: robe, hairStyle, beard, beardColor: base.hair, belt, ...(short ? {short: true} : {})};

    if (era === 'primeval') { card.push('plain hide-coloured wrap [C: Gen 3:21 says skins; cut unknown]'); return {...l, sleeves: 'bare'}; }
    if (era === 'patriarchs' && people === 'israelite') {
      const pat = u(26) < 0.65;
      card.push(pat ? 'patterned wool robe, red / blue / white [A: Beni Hasan tomb painting, c. 1890 BC]' : 'plain wool robe [B]', 'no tassels (before Num 15:38)');
      return {...l, sleeves: 'bare', ...(pat ? {robe: '#E2D6BC', robeShade: '#C4B698', sleeveColor: '#E2D6BC', robePattern: {kind: u(27) < 0.6 ? 'zigzag' as const : 'bands' as const, colors: ['#9A3A2E', '#3E5A8A', '#F0E8D4']}} : {}),
        ...(u(28) < 0.3 ? {head: 'band' as const, headBandFit: 'crown' as const, headBand: '#EFE6D2'} : {})};
    }
    if (people === 'mesopotamian') {
      card.push('long fringed robe with a border [A: Babylonian and Assyrian reliefs]', 'long hair and beard [A]', 'headband [B]; the tall cap is not built yet');
      const c = cls === 'poor' ? mainCloth : pick(['#9A4A34', '#3E5A8A', '#D8CCB0', '#B89A50', '#7A5A44'], u(11));
      return {...l, short: undefined, robe: c, robeShade: shade(c), sleeveColor: c, hemBand: cls === 'poor' ? undefined : pick(['#C8A040', '#EFE6D2', '#9A3A2E'], u(29)), head: 'band', headBandFit: 'crown', headBand: pick(['#EFE6D2', '#C8A040', '#9A3A2E'], u(30))};
    }
    if (people === 'persian') {
      card.push('long court robe with wide sleeves [A: Persepolis reliefs]', 'rounded beard, hair bunched at the nape [A]', 'fillet band [B]; the fluted cap is not built yet');
      const c = cls === 'elite' ? PURPLE : pick(['#C8A040', '#3E5A8A', '#A83228', '#D8CCB0', '#4E7A5A'], u(11));
      return {...l, short: undefined, robe: c, robeShade: shade(c), sleeves: 'wide', sleeveColor: c, hemBand: pick(['#C8A040', '#EFE6D2', '#3E5A8A'], u(29)), head: 'band', headBandFit: 'crown', headBand: pick(['#C8A040', '#EFE6D2'], u(30))};
    }
    if (people === 'greek' || people === 'roman' || people === 'african') {
      const romanEra = from(era, 'herodianJudea');
      const wrap = !short && (cls === 'wealthy' || cls === 'elite' || u(31) < 0.45);
      const clavi = romanEra && (cls === 'wealthy' || cls === 'elite' || (from(era, 'earlyChurch') && u(32) < 0.6));
      card.push(people === 'greek' ? 'chiton' + (wrap ? ' + himation, no tassels [A: vase painting, sculpture]' : ' [A]') : 'belted tunic' + (wrap ? ' + pallium / toga [A]' : ' [A]'),
        beard === 'none' ? 'clean-shaven, short hair [A: portraits before Hadrian]' : from(era, 'earlyChurch') ? 'beard (fashionable from Hadrian on) [A]' : 'beard (philosopher / older man) [B]');
      if (clavi) card.push('clavi stripes [A: Roman-period textiles]');
      return {...l, ...(wrap ? {himation: cls === 'elite' ? WHITE_LINEN : second} : {}), ...(clavi ? {stripes: cls === 'elite' ? PURPLE : pick(['#6A3A6E', '#5A3A2A', '#7A2A2A'], u(33))} : {})};
    }
    // Israelite / Judean
    const mantle = !child && !worker && (cls !== 'poor' || u(31) < 0.4) && u(31) < 0.82;
    const tassels = mantle && from(era, 'wilderness');
    const clavi = from(era, 'herodianJudea') && !child && u(32) < 0.45;
    const cloth = !child && (OUTDOOR.includes(role) || (old && u(34) < 0.5) || u(34) < 0.22);
    card.push(short ? 'short belted wool tunic [B]' : 'wool tunic to the ankle [B]');
    if (mantle) card.push(tassels ? 'mantle with tassels at the corners [A: Num 15:38]' : 'mantle (no tassels in this era)');
    if (clavi) card.push('clavi stripes [A: Masada and Cave of Letters textiles]');
    if (cloth) card.push('headcloth [C: a convention for sun and travel]');
    return {...l, ...(mantle ? {himation: pick(['#C9B08A', '#8A7A62', '#5A4A3A', '#A89878', '#6E6252', '#DCCFB2', second], u(35))} : {}), ...(tassels ? {tassels: TZ} : {}),
      ...(clavi ? {stripes: shade(robe, 0.45)} : {}), ...(mantle && era === 'herodianJudea' && u(36) < 0.3 ? {gammadia: shade(robe, 0.5)} : {}),
      ...(cls === 'wealthy' || cls === 'elite' ? {hemBand: cls === 'elite' ? GOLD : shade(robe, 0.4)} : {}),
      ...(cloth ? {head: 'headcloth' as const, headColor: pick(HEADCLOTH, u(37)), headShade: '#BFB294', headBand: pick(['#4A3020', '#2A1E14', '#7A4A2A'], u(38)), headBandFit: 'crown' as const} : {})};
  }

  /* ----- women and girls ----- */
  function dressWoman(): Look {
    const robe = era === 'primeval' ? pick(['#8A6E50', '#7A5A40', '#9A7A58'], u(11)) : mainCloth;
    const l: Look = {...base, robe, robeShade: shade(robe), sleeves: 'normal', sleeveColor: robe, beard: 'none', ...(u(40) < 0.65 ? {belt: pick(['#C9A86A', '#8A6A4A', '#D8C8A0', belt], u(41))} : {})};
    const girl = age < 13;
    if (people === 'egyptian') {
      card.push('white linen sheath dress [A: tomb paintings]', 'black wig, kohl-lined eyes [A]', cls === 'poor' ? 'no collar' : 'broad bead collar [A]');
      return {...l, hair: '#141010', robe: WHITE_LINEN, robeShade: '#D8D0BC', sleeves: 'bare', sleeveColor: WHITE_LINEN, hairStyle: girl ? 'braid' : 'bob', hairLen: 0.7, face: {...face0, lashes: 1},
        ...(cls !== 'poor' ? {robeCollar: cls === 'common' ? '#4E8A8A' : GOLD} : {}), ...(!girl && cls !== 'poor' && u(42) < 0.55 ? {head: 'band' as const, headBandFit: 'crown' as const, headBand: cls === 'common' ? '#EFE6D2' : GOLD} : {})};
    }
    if (era === 'primeval') { card.push('plain hide-coloured wrap [C]', 'long uncovered hair [C]'); return {...l, sleeves: 'bare', hairStyle: 'womanLong', hairLen: 1.1}; }
    if (girl) {
      card.push('ankle tunic [B]', people === 'israelite' ? 'one braid, no mantle yet [B: lore 01 "girls braided"]' : 'one braid [B]');
      return {...l, hairStyle: 'braid', hairLen: age < 7 ? 0.5 : 0.75};
    }
    if (era === 'patriarchs' && people === 'israelite') {
      const pat = u(26) < 0.7, veil = u(43) < 0.35;
      card.push(pat ? 'patterned wool dress [A: Beni Hasan]' : 'plain wool dress [B]', veil ? 'veil (Gen 24:65) [A]' : 'long hair with a fillet band [A: Beni Hasan]');
      return {...l, ...(pat ? {robe: '#E2D6BC', robeShade: '#C4B698', sleeveColor: '#E2D6BC', robePattern: {kind: u(27) < 0.5 ? 'zigzag' as const : 'bands' as const, colors: ['#9A3A2E', '#3E5A8A', '#F0E8D4']}} : {}),
        hairStyle: 'womanLong', ...(veil ? {head: 'mantle' as const, headColor: second, headShade: shade(second, 0.22)} : {head: 'band' as const, headBandFit: 'crown' as const, headBand: pick(['#EFE6D2', '#9A3A2E', '#C8A040'], u(44))})};
    }
    if (people === 'greek' || people === 'roman' || people === 'african') {
      const covered = !spec.indoors && u(43) < (people === 'roman' ? 0.6 : 0.45);
      const bare = people === 'greek' && u(45) < 0.5;
      card.push(people === 'roman' ? 'long tunic + stola [A: statues, wall paintings]' : 'long chiton [A: vase painting, sculpture]', covered ? 'palla / himation drawn over the head [A]' : 'hair parted in the centre and drawn back to a knot [A: Julio-Claudian portraits]');
      if (covered) return {...l, sleeves: bare ? 'bare' : 'normal', hairStyle: 'womanLong', head: 'mantle', headColor: second, headShade: shade(second, 0.22), ...(cls !== 'poor' && cls !== 'common' ? {hemBand: cls === 'elite' ? PURPLE : shade(robe, 0.4)} : {})};
      return {...l, sleeves: bare ? 'bare' : 'normal', hairStyle: 'bun', himation: second, ...(u(46) < 0.5 ? {head: 'band' as const, headBandFit: 'crown' as const, headBand: pick(['#EFE6D2', '#C8A040', '#9A3A2E'], u(47))} : {}),
        ...(cls !== 'poor' && cls !== 'common' ? {hemBand: cls === 'elite' ? PURPLE : shade(robe, 0.4)} : {})};
    }
    if (people === 'mesopotamian' || people === 'persian') {
      card.push('long robe with a border [A: reliefs, seals]', 'veil over the head [B]', cls === 'wealthy' || cls === 'elite' ? 'gold collar [B]' : 'no jewellery');
      const c = cls === 'elite' ? PURPLE : cls === 'poor' ? robe : pick(['#9A4A34', '#3E5A8A', '#C8A040', '#4E7A5A', '#8A3A4A'], u(11));
      return {...l, robe: c, robeShade: shade(c), sleeveColor: c, hairStyle: 'womanLong', head: 'mantle', headColor: second, headShade: shade(second, 0.22), hemBand: cls === 'poor' ? undefined : pick(['#C8A040', '#EFE6D2'], u(29)),
        ...(cls === 'wealthy' || cls === 'elite' ? {robeCollar: GOLD} : {})};
    }
    // Israelite / Judean
    const widow = role === 'widow';
    const covered = !(spec.indoors && u(43) < 0.6);
    const mantle = widow ? pick(['#3A3430', '#4A3A30', '#2E3440'], u(48)) : pick(['#5E6E82', '#3E4A5A', '#7A6A58', '#4A3A30', '#8C7C64', '#6A4A3A', '#A08C70', second], u(48));
    const longShawl = era === 'dividedKingdoms' || era === 'babylonExile';
    card.push('ankle-length tunic [B]', covered ? (longShawl ? 'long head shawl to the hips [A: Lachish reliefs, 701 BC]' : 'mantle over the head in public [B]') : 'at home: hair uncovered [C]');
    if (widow) card.push('dark mantle [C: a convention for mourning]');
    return {...l, ...(widow ? {robe: '#5A4E46', robeShade: '#463C36', sleeveColor: '#5A4E46'} : {}), hairStyle: !covered && u(49) < 0.5 ? 'braid' : 'womanLong',
      ...(covered ? {head: 'mantle' as const, headColor: mantle, headShade: shade(mantle, 0.22), ...(longShawl ? {mantleLen: 2.2} : {})} : {}),
      ...(cls === 'wealthy' || cls === 'elite' ? {hemBand: cls === 'elite' ? GOLD : shade(robe, 0.4)} : {})};
  }
}

function rgb(c: string) { return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); }
function hueBucket(c: string): string {
  const [r, g, b] = rgb(c), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx - mn < 34) return l > 190 ? 'white' : l > 120 ? 'grey' : 'dark';
  const h = mx === r ? ((g - b) / (mx - mn) + 6) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4;
  return (h < 0.6 || h >= 5.5 ? 'red' : h < 1.3 ? (l > 150 ? 'tan' : 'brown') : h < 2.6 ? 'green' : h < 4.4 ? 'blue' : 'purple') + (l > 150 ? 'L' : 'D');
}
function lumBucket(c: string): number { const [r, g, b] = rgb(c); return Math.round((0.3 * r + 0.59 * g + 0.11 * b) / 40); }

/** how many things differ between two people (silhouette items count double) */
export function castDistance(a: CastPerson, b: CastPerson): number {
  let d = 0;
  a.sig.forEach((v, i) => { if (v !== b.sig[i]) d += i < 6 ? 2 : 1; });
  return d;
}

/** MOURNING (top-tier people, 2026-12-24; the evidence is src/lore/01 section 3.7 and, for how the garment is torn, the later
 *  written rule in the Babylonian Talmud, Moed Katan 22b: "Both a man and a woman are required to rend their garments"; for a
 *  parent "until he reveals his heart"; a woman so that her chest is not bared). The signs an Israelite or Judean mourner
 *  shows, put on ANY look, a cast person's or a named one's (`castPerson({role: 'mourner'})` calls it for you):
 *    torn      the garment torn down from the neckline (keriah: Gen 37:34; 2 Sam 1:11) [A]. Drawn on the wearer's left, down
 *              to the heart [B: the later rule; that it was done so in the first century is an inference]. `'right'` = the other side
 *    under     for a WOMAN: `true`, or a colour. The tear then shows her under-tunic, never skin [B: the same later rule]
 *    barefoot  bare feet (2 Sam 15:30; Ezek 24:17) [A/B]
 *    head      the mantle drawn over the head (2 Sam 15:30) [A/B]. A look that already covers the head keeps its own cloth
 *    ashes     dust on the head, with the torn clothes (2 Sam 1:2; Job 2:12) [A/B]. Off unless asked for. Give it to a man
 *              whose long beard hides the tear
 *  It also takes the built-in smile off the mouth (`face.smile: 0`): a mourner never smiles. The grief itself is ACTED in the
 *  scene (a face cue, the story poses `beatBreast`, `tearGarment`); the dress only says who these people are.
 *  NEVER black clothes: black for mourning is later and Western [B]. Not for a holy figure drawn after an icon, and not for
 *  the dead. The person who does NOT mourn keeps a whole neckline and his sandals: that contrast is what the viewer reads. */
export function mourning(look: Look, o: {torn?: boolean | 'right'; under?: boolean | string; barefoot?: boolean; head?: boolean; ashes?: boolean} = {}): Look {
  const covered = look.head === 'mantle' || look.head === 'headcloth';
  const cloth = look.himation ?? look.robe;
  const wrap = o.head !== false && !covered ? {head: 'mantle' as const, headColor: mixHex(cloth, '#2A2622', 0.3), headShade: mixHex(cloth, '#2A2622', 0.5)} : {};
  // the under-tunic in the tear: pale undyed linen; under a robe that is itself pale, a clearly darker undyed cloth (it must
  // read against the robe: at least 40 of 255 steps of brightness either way)
  const [rr, rg, rb] = rgb(look.robe), robeLum = 0.3 * rr + 0.59 * rg + 0.11 * rb;
  const under = o.under === true ? (robeLum >= 175 ? mixHex(look.robe, '#5A4A32', 0.42) : '#E4DAC4') : o.under || undefined;
  return {...look, ...wrap, face: {...look.face, smile: 0}, ...(o.torn === false ? {} : {tornNeck: o.torn ?? true, ...(under ? {tornUnder: under} : {})}),
    ...(o.barefoot === false ? {} : {barefoot: true}), ...(o.ashes ? {ashes: true} : {})};
}

/** What LampRig needs for this person: `<LampRig {...castRig(p)} … />`. Applies real hair and clean facial hair (the Lampstand
 *  look switches) itself, so do NOT wrap the look in lampLook() again. */
export function castRig(p: CastPerson): {look: Look; build: number; age: number; heightK: number; headW: number} {
  const bearded = p.look.beard !== undefined && p.look.beard !== 'none';
  const look: Look = {...p.look, hairReal: true};
  return {look: bearded ? withCleanBeard(look) : look, build: p.build, age: p.spec.age, heightK: p.heightK, headW: p.headW};
}

/** THE LOOK OF 2027 for a cast person (look stage 1, 2026-12-25, opt-in; NEW videos use this in place of `castRig`):
 *  `<LampRig {...castRig2027(p)} ... />`. It is `castRig(p)` plus three things that stop a crowd of men sharing one head,
 *  each drawn from the person's own seed so the same person is the same in every shot:
 *  where the hair starts (`hairLine`: by age, a young man keeps the full fringe more often, a man past 45 recedes more
 *  often; a side parting only in the later periods and today), the beard's outline (`beardCut`: broad, round or thin; a
 *  heavy man more often round, a thin or poor man more often thin), age lines for anyone of 58 or more (`face.age`), a body
 *  that is more clearly thin or heavy, short or tall.
 *  Women get the age lines and the width only. A child is not touched.
 *  `castPerson`, `castCrowd` and `castRig` are unchanged, so finished videos keep their people. */
export function castRig2027(p: CastPerson): ReturnType<typeof castRig> {
  const r0 = castRig(p), l = r0.look, age = p.spec.age;
  if (age < ADULT_AGE) return r0;
  // bodies differ more: as black shapes a crowd of robed people is one outline, so a thin man is thinner, a heavy man heavier,
  // and men's heights spread a little wider (use the returned numbers for the walk plan: `figureFit({heightK})`)
  const r = {...r0, build: round2(1 + (r0.build - 1) * 1.8), heightK: p.spec.sex === 'm' ? round2(1 + (r0.heightK - 1) * 1.5) : r0.heightK};
  const u = (i: number) => h01(p.spec.seed, 140 + i);
  // age lines only on the clearly old (58 and up): on a man of 45 to 55 at full-figure size they read as scratches
  const face: FaceShape = age >= 58 && l.face?.age === undefined ? {...(l.face ?? {}), age} : l.face ?? {};
  if (p.spec.sex === 'f') return {...r, look: {...l, face}};
  const bearded = l.beard !== undefined && l.beard !== 'none', later = isCastPeriod(p.spec.era) || (p.spec.era as string) === 'today';
  const hairLine: Look['hairLine'] = l.hairStyle !== 'short' ? undefined
    // a side parting reads as a modern haircut: only for the later periods and today, never on a man of Bible times
    : age < 26 ? pick(later ? ([undefined, 'part', undefined, 'high'] as const) : ([undefined, 'high', undefined, 'high'] as const), u(1))
      : age < 45 ? pick(later ? (['high', 'part', undefined, 'high', 'receding'] as const) : (['high', undefined, 'high', 'receding', 'high'] as const), u(1))
        : pick(later ? (['receding', 'high', 'receding', 'part'] as const) : (['receding', 'high', 'receding', 'high'] as const), u(1));
  const cuts = p.build >= 1.06 ? (['round', 'square', 'round', undefined] as const) : p.build <= 0.94 ? (['wisp', undefined, 'wisp', 'square'] as const) : ([undefined, 'square', 'round', undefined, 'wisp'] as const);
  const beardCut: Look['beardCut'] = bearded && l.beard !== 'trimmed' && l.beard !== 'forked' ? (age < 24 ? pick(['wisp', undefined] as const, u(2)) : pick(cuts, u(2))) : undefined;
  return {...r, look: {...l, face, ...(hairLine ? {hairLine} : {}), ...(beardCut ? {beardCut} : {})}};
}

export type CrowdMix = {
  era: CastEra;
  /** the later periods only: the year (the card's phase) */
  year?: number;
  /** one people, or several to mix (a later period with none named uses PERIOD_PEOPLE) */
  people?: CastPeople | readonly CastPeople[];
  /** share of women (default 0.45) and of children (default 0.15) */
  women?: number;
  children?: number;
  /** class weights (default poor 0.25, common 0.55, wealthy 0.17, elite 0.03) */
  classes?: Partial<Record<CastClass, number>>;
  roles?: CastRole[];
  indoors?: boolean;
};

/** the everyday roles a crowd of a later period is drawn from (today's card has no dress by trade) */
const LATE_ROLES: Record<CastPeriod, CastRole[]> = {
  byzantium: ['any', 'any', 'farmer', 'craftsman', 'merchant', 'servant', 'shepherd', 'traveller'],
  medieval_west: ['any', 'any', 'farmer', 'craftsman', 'merchant', 'servant', 'shepherd'],
  reformation: ['any', 'any', 'farmer', 'craftsman', 'merchant', 'servant'],
  c18_c19: ['any', 'any', 'farmer', 'craftsman', 'merchant', 'servant'],
  c20: ['any', 'any', 'any', 'craftsman', 'farmer'],
  today: ['any'],
};

/** `n` DIFFERENT people for a scene: sex, age, class and role are drawn from the mix, and anyone too close to a person already
 *  cast is drawn again (up to 14 times). */
export function castCrowd(n: number, mix: CrowdMix, seed: number, o: {minDistance?: number; avoid?: CastPerson[]} = {}): CastPerson[] {
  const out: CastPerson[] = [], minDistance = o.minDistance ?? 6, others = o.avoid ?? [];
  const cw = {poor: 0.25, common: 0.55, wealthy: 0.17, elite: 0.03, ...(mix.classes ?? {})};
  const period = isCastPeriod(mix.era) ? mix.era : null;
  const roles: CastRole[] = mix.roles ?? (period ? LATE_ROLES[period] : ['any', 'any', 'any', 'farmer', 'shepherd', 'craftsman', 'merchant', 'servant', 'traveller']);
  const allMourn = !!mix.roles && mix.roles.length > 0 && mix.roles.every((r) => r === 'mourner');      // a funeral: everyone mourns
  for (let i = 0; i < n; i++) {
    let best: CastPerson | null = null, bestD = -1;
    for (let k = 0; k < 14; k++) {
      const s = seed * 977 + i * 131 + k * 7919 + 11, u = (j: number) => h01(s, 200 + j);
      const isChild = u(1) < (mix.children ?? 0.15);
      const sex: 'm' | 'f' = u(2) < (mix.women ?? 0.45) ? 'f' : 'm';
      const age = isChild ? 4 + Math.floor(u(3) * 11) : u(3) < 0.2 ? 17 + u(4) * 8 : u(3) < 0.68 ? 26 + u(4) * 22 : u(3) < 0.86 ? 50 + u(4) * 14 : 65 + u(4) * 15;
      let x = u(5) * (cw.poor + cw.common + cw.wealthy + cw.elite), cls: CastClass = 'common';
      for (const c of ['poor', 'common', 'wealthy', 'elite'] as CastClass[]) { if (x < cw[c]) { cls = c; break; } x -= cw[c]; }
      const role = allMourn ? 'mourner' : isChild || sex === 'f' ? (sex === 'f' && !isChild && age > 45 && u(6) < 0.2 ? 'widow' : 'any') : pick(roles, u(6));
      const people = Array.isArray(mix.people) ? pick(mix.people as readonly CastPeople[], u(7)) : (mix.people as CastPeople | undefined);
      const p = castPerson({era: mix.era, people, sex, age, cls, role, seed: s, indoors: mix.indoors, ...(mix.year !== undefined ? {year: mix.year} : {})});
      const d = out.length + others.length ? Math.min(...[...others, ...out].map((q) => castDistance(p, q))) : 99;
      if (d > bestD) { best = p; bestD = d; }
      if (d >= minDistance) break;
    }
    out.push(best as CastPerson);
  }
  return out;
}

/** the smallest difference between any two people of a crowd, and which pair it is */
export function crowdReport(people: CastPerson[]): {min: number; pair: [number, number]} {
  let min = 99, pair: [number, number] = [0, 0];
  for (let i = 0; i < people.length; i++) for (let j = i + 1; j < people.length; j++) { const d = castDistance(people[i], people[j]); if (d < min) { min = d; pair = [i, j]; } }
  return {min, pair};
}
