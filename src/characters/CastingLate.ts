/* CASTING AFTER THE YEAR 500 (top-tier task 4, 2026-12-24) — the six later periods of the era cards.

     const p = castPerson({era: 'today', sex: 'f', age: 34, seed: 7});                              // a woman of about 2026
     const m = castPerson({era: 'medieval_west', year: 1230, sex: 'm', age: 40, role: 'monk', order: 'franciscan', seed: 3});
     castCrowd(20, {era: 'today'}, 5)                                                               // twenty different people of today

   WHERE THE RULES COME FROM. Every dress line below is taken from a period card, src/lore/eras/<period>.md (read one with
   `python tools/era_card.py show <period>`), and keeps the card's own letter:
     [A] an object, a picture or a text of the time    [B] scholars agree    [C] our choice: the card is silent
     [P] a phase line of the card (the cards give those no letter)
   Each cited rule also names a WORD OR A FEW WORDS of its card line (`key`), chosen so that no card line of another letter holds
   them. tools/qa_cast.ts looks them up in the card file as it is TODAY and compares the letter, so a rule here cannot outlive
   the line it came from and cannot claim more than that line does (the cards' letters do change: on 2026-12-24 an [A] came
   to need a dated object in hand, 66 lines went to [B], and the round iron helmet below went with them).

   WHAT THE RIG CANNOT DRAW. No coat, jacket, collar, buttons, tie, breeches, hose, coloured stockings, brimmed hat, bonnet,
   mitre or wig; one straight trouser cut; a hem at the ankle or at the knee and nothing between. (Built for this pack, opt-in:
   a nun's white WIMPLE, Look field `wimple`.) So a later person is never handed over as if he were right. Each one carries
     p.fit     'true'      the main garments are drawn as the card says
               'near'      the outline is right; something smaller is missing or stood in for
               'stand-in'  a MAIN garment is not in the rig. Good far from the camera and in a crowd; never a named person,
                           never a close shot
     p.approx  each thing that is only approximated, in plain words (the same lines are on the casting card as "APPROX: ...")
   A video that needs such a person close up builds that garment first; this file says which one.

   Nothing here changes a person of the fifteen older eras: `castPerson` only comes here when `era` is one of CAST_PERIODS. */
import type {Look} from './Person';
import type {CastClass, CastRole} from './Casting';
import {mixHex} from '../engine/world/Ground2D';

export type CastPeriod = 'byzantium' | 'medieval_west' | 'reformation' | 'c18_c19' | 'c20' | 'today';
export type CastFit = 'true' | 'near' | 'stand-in';
/** a Western monk's or friar's order (role 'monk' or 'nun'; medieval West and the Reformation) */
export type CastOrder = 'benedictine' | 'cistercian' | 'franciscan' | 'dominican';
/** which church a 'clergy', 'bishop', 'monk' or 'nun' belongs to, where the dress differs (from 1500 on) */
export type CastChurch = 'east' | 'catholic' | 'protestant';

export type PeriodInfo = {
  /** the period card: src/lore/eras/<card>.md */
  card: string;
  /** how the casting card names a person: "Byzantine woman", "medieval man", "woman of today" */
  name: string;
  from: number; to: number;
  /** the year used when none is given: where the card says most about ordinary people AND the rig is closest */
  year: number;
  /** [first year, the card's own name for the phase] */
  phases: [number, string][];
};
export const CAST_PERIODS: Record<CastPeriod, PeriodInfo> = {
  byzantium: {card: 'byzantium', name: 'Byzantine', from: 500, to: 1453, year: 600, phases: [[500, '500 to 700'], [700, '700 to 900'], [900, '900 to 1204'], [1204, '1204 to 1453']]},
  medieval_west: {card: 'medieval_west', name: 'medieval', from: 500, to: 1500, year: 1350, phases: [[500, '500 to 800'], [800, '800 to 1050'], [1050, '1050 to 1300'], [1300, '1300 to 1500']]},
  reformation: {card: 'reformation', name: 'Reformation-age', from: 1500, to: 1700, year: 1630, phases: [[1500, '1500 to 1560'], [1560, '1560 to 1620'], [1620, '1620 to 1700']]},
  c18_c19: {card: 'c18_c19', name: '18th and 19th century', from: 1700, to: 1900, year: 1816, phases: [[1700, '1700 to 1750'], [1750, '1750 to 1800'], [1800, '1800 to 1850'], [1850, '1850 to 1900']]},
  c20: {card: 'c20', name: '20th-century', from: 1900, to: 2000, year: 1990, phases: [[1900, '1900 to 1909'], [1910, '1910 to 1919'], [1920, '1920 to 1929'], [1930, '1930 to 1939'], [1940, '1940 to 1949'],
    [1950, '1950 to 1959'], [1960, '1960 to 1969'], [1970, '1970 to 1979'], [1980, '1980 to 1989'], [1990, '1990 to 1999']]},
  today: {card: 'today', name: 'of today', from: 2000, to: 2026, year: 2026, phases: [[2000, '2000 to 2006'], [2007, '2007 to 2012'], [2013, '2013 to 2019'], [2020, '2020 to 2021'], [2022, '2022 to 2026']]},
};
export const isCastPeriod = (e: string): e is CastPeriod => Object.prototype.hasOwnProperty.call(CAST_PERIODS, e);
/** the card's phase that a year falls in */
export const periodPhase = (period: CastPeriod, year: number): string => {
  const ph = CAST_PERIODS[period].phases;
  let out = ph[0][1];
  for (const [y0, name] of ph) if (year >= y0) out = name;
  return out;
};

type Letter = 'A' | 'B' | 'C' | 'P';
export type LateCtx = {
  period: CastPeriod; year: number;
  sex: 'm' | 'f'; age: number; cls: CastClass; role: CastRole; indoors: boolean; order?: CastOrder; church?: CastChurch;
  /** the person's own random numbers (0..1) by index */
  u: (i: number) => number;
  /** skin, hair and face, already chosen */
  base: Pick<Look, 'skin' | 'skinShade' | 'hair' | 'face' | 'feet'>;
};
export type LateDress = {look: Look; card: string[]; approx: string[]; fit: CastFit; keys: string[];
  /** every cited rule as `letter:word` ("A:wimple"): the letter this file gives the rule and the word of the period card that backs it.
   *  tools/qa_cast.ts checks the letter against the card as it is TODAY, so a rule here cannot claim more than its card line */
  cites: string[]};

const pick = <T,>(arr: readonly T[], u: number): T => arr[Math.min(arr.length - 1, Math.floor(u * arr.length))];
const shade = (c: string, k = 0.2) => mixHex(c, '#20160E', k);
const WORK: CastRole[] = ['shepherd', 'farmer', 'fisherman', 'servant', 'craftsman'];

/* ---- colours. The cards give colour WORDS, never values, so every value is our choice inside the word. ---- */
const LINEN = '#F2EEE4', BLACK = '#1E1C20', HABIT = ['#2A2622', '#3A2E26', '#241F1C'];
const WOOL = ['#CDBE9E', '#B8A07A', '#8A6E50', '#9A8C76', '#7E7468', '#C4B08A', '#D8CCB0'];      // undyed cream, brown, grey
const OCHRE = ['#B8934A', '#C9A25A', '#A88440'];
const MADDER = ['#9A3A2E', '#A8463A', '#8A3228'], WOAD = ['#3E5A8A', '#4E6A92', '#5E7A9E', '#2F4A7A'], WELD = ['#C9A83E', '#B89A40'];
const GREEN = ['#4E7A4E', '#3E6A4A', '#5A7A3E'], RUSSET = ['#8A5A3C', '#7A4E34', '#96643E'], GREY = ['#8A8478', '#7A766E', '#9A948A'];
const SILK = ['#A83228', '#3E5A8A', '#C8A040', '#4E7A5A', '#8A3A4A'];
const SETTLER = ['#7A5A44', '#9A4A34', '#C9A83E', '#4E6A92', '#9A948A', '#D8D2C4', '#6A4A7A', '#4E7A4E'];   // brown, brick red, yellow, blue, grey, white, violet, green
const COAT = ['#3E4E6E', '#6A5240', '#6E6E72', '#2E4A3A', '#4A3A30'];                                // blue, brown, grey, dark green coats
const GOWN_1816 = ['#D8A0A0', '#8EA6C8', '#C9B8A0', '#A8B89A'];                                     // pink or blue gowns
const TOPS = ['#7A4A3A', '#3E6A5A', '#8A7A5A', '#5A4A7A', '#9A5A3A', '#4A5A6A', '#56687C', '#7A808A', '#E8D8BC', '#B82A30', '#2E4A3A', '#C9A25A', '#6A3A4A', '#D8D2C8'];
const BRIGHT = ['#D8423A', '#E8A020', '#2E8A6A', '#3A6ACA', '#C83A8A', '#7A4AC8'];
const JEANS = ['#2E3E5C', '#3A4A6A', '#44597A', '#2E4A6E', '#2A2A30', '#3A3A44', '#55585E', '#6A6250'];
const SUIT = ['#2A2A30', '#3A3A44', '#4A4238', '#2E3440', '#55585E'];
const TRAINER = '#EEEDE8';

export function dressLate(c: LateCtx): LateDress {
  const {period, year, sex, age, cls, u, base, indoors} = c;
  const f = sex === 'f', child = age < 16, old = age >= 65, rich = cls === 'wealthy' || cls === 'elite';
  const card: string[] = [], approx: string[] = [], keys: string[] = [], cites: string[] = [];
  // a role that cannot be: a child in a grown person's office, a woman monk (= a nun), a woman where the card has only men
  let role: CastRole = c.role;
  if (child && (['monk', 'nun', 'clergy', 'bishop', 'soldier', 'official', 'scribe', 'merchant', 'widow'] as CastRole[]).includes(role)) { card.push(`a child is not a ${role}: dressed as an ordinary child`); role = 'any'; }
  else if (f && role === 'monk') { card.push('asked for as a monk: a woman in a monastery is a nun'); role = 'nun'; }
  else if (!f && role === 'nun') { card.push('asked for as a nun: a man in a monastery is a monk'); role = 'monk'; }
  else if (f && (role === 'clergy' || role === 'bishop' || role === 'soldier')) { card.push(`a woman as ${role}: the period card has none. Dressed as an ordinary woman`); role = 'any'; }
  const poor = cls === 'poor' || role === 'beggar';
  const worker = WORK.includes(role);
  let hard = false;
  /** one line of the casting card, with the card's letter; `key` = a word of the period card that backs it */
  const say = (text: string, letter: Letter, key?: string) => { card.push(`${text} [${letter}${letter === 'C' ? ': our choice' : letter === 'P' ? ': phase line' : ''}]`); if (key) { keys.push(key); cites.push(`${letter}:${key}`); } };
  /** something small is missing or stood in for */
  const near = (text: string) => { if (!approx.includes(text)) approx.push(text); };
  /** a MAIN garment is not in the rig */
  const standIn = (text: string) => { near(text); hard = true; };

  const robe = (col: string, o: Partial<Look> = {}): Look => ({...base, robe: col, robeShade: shade(col), sleeves: 'normal', sleeveColor: col, beard: 'none', hairStyle: 'short', ...o});
  const modern = (top: string, pants: string, o: Partial<Look> & {hood?: boolean; shoes?: string} = {}): Look => {
    const {hood, shoes, ...rest} = o;
    return {...base, robe: top, robeShade: shade(top, 0.16), sleeves: 'normal', sleeveColor: top, beard: 'none', hairStyle: 'short', modern: {pants, shoes: shoes ?? '#2A2A30', hood: !!hood}, ...rest};
  };
  const cap = (col: string, band?: string): Partial<Look> => ({head: 'headcloth', headColor: col, headShade: shade(col, 0.14), ...(band ? {headBand: band, headBandFit: 'crown' as const} : {})});
  const veil = (col: string, o: {len?: number; band?: string} = {}): Partial<Look> => ({head: 'mantle', headColor: col, headShade: shade(col, 0.22), ...(o.len ? {mantleLen: o.len} : {}), ...(o.band ? {headBand: o.band, headBandFit: 'crown' as const} : {})});
  /** a beard with chance `p`; no beard under 19. On this rig 'medium' already reaches the chest, so the big beards are for older men */
  const byAge = (): readonly NonNullable<Look['beard']>[] => (age >= 50 ? ['medium', 'full', 'long'] : age >= 30 ? ['short', 'trimmed', 'medium'] : ['trimmed', 'short']);
  const beardIf = (p: number, kinds: readonly NonNullable<Look['beard']>[] = byAge()): Partial<Look> => (!f && age >= 19 && u(21) < p ? {beard: pick(kinds, u(22)), beardColor: base.hair} : {beard: 'none'});
  const manHair = (): Look['hairStyle'] => (!child && age >= 48 && u(23) < 0.32 ? 'baldSides' : 'short');
  const womanHair = (o: {up?: number} = {}): Partial<Look> => (u(24) < (o.up ?? 0.4) ? {hairStyle: 'bun'} : {hairStyle: 'womanLong', hairLen: 0.75 + 0.3 * u(25)});
  const girlHair = (): Partial<Look> => ({hairStyle: 'braid', hairLen: age < 7 ? 0.5 : 0.75});
  /** the ring of hair. TRIED 2026-12-24 and dropped: joining the side hair across the brow with a band in the hair's colour
   *  (head 'band'). On dark hair it read as a fringe; on fair or grey hair it read as a gold or silver circlet on a friar. */
  const tonsure = (key = 'ring of hair left all round'): Partial<Look> => { say('the top of the head shaved, a ring of hair all round', 'A', key); near('the ring of hair across the brow is not in the rig: a bald crown with hair at the sides'); return {hairStyle: 'baldSides'}; };
  const hoodUp = (col: string): Partial<Look> => { near('a raised hood is drawn with the head-cloth shape'); return cap(col); };
  const noUniform = (what: string) => standIn(`${what} is not in the rig: this person is drawn in everyday dress`);

  const look = period === 'byzantium' ? byzantium() : period === 'medieval_west' ? medieval() : period === 'reformation' ? reformation()
    : period === 'c18_c19' ? c1819() : period === 'c20' ? c20() : today();
  const fit: CastFit = hard ? 'stand-in' : approx.length ? 'near' : 'true';
  return {look, card: [...card, ...approx.map((a) => `APPROX: ${a}`), `FIT: ${fit === 'true' ? 'true to the card' : fit === 'near' ? 'near (the outline is right)' : 'STAND-IN (a main garment is not in the rig: a crowd or a far figure only)'}`], approx, fit, keys, cites};

  /* ============================================================ BYZANTIUM, 500 to 1453 ============================================================ */
  function byzantium(): Look {
    const p1 = year < 700, p3 = year >= 900 && year < 1204, p4 = year >= 1204;
    // --- church people ---
    if (role === 'bishop') {
      const many = year >= 1100 && cls === 'elite';
      say('phelonion, a wide bell-shaped cape to the feet, with the omophorion, a long white band with crosses, over the shoulders', 'B', 'phelonion');
      say('bare head: no mitre or crown on an Eastern bishop before 1453', 'B', 'omophorion');
      say(many ? 'the phelonion covered with crosses: a patriarch or one of the highest bishops, from about 1100' : 'a plain phelonion (the one covered with crosses starts about 1100, for patriarchs)', 'B', 'covered with many crosses');
      say('bearded', 'B', 'many clergy wear beards');
      say('the colour of the plain phelonion: the card gives none', 'C');
      return robe('#F4EFE4', {robeShade: '#DDD5C2', bishop: true, phelonion: many ? '#EFE3C8' : pick(['#7A1F1F', '#8A6A3A', '#3E4E6E', '#5A6A4A'], u(11)), bishopPattern: many ? 'polystavrion' : 'plain',
        hairStyle: age >= 45 && u(23) < 0.5 ? 'baldSides' : 'short', beard: pick(['long', 'medium', 'full', 'pointed'] as const, u(22)), beardColor: base.hair});
    }
    if (role === 'monk' || role === 'nun') {
      const col = pick(HABIT, u(11));
      if (role === 'nun') {
        say('nuns: the card has none. Drawn as the monk\'s dark tunic with the head covered', 'C');
        return robe(col, {belt: '#3A2A1C', hairStyle: 'womanLong', ...veil(col)});
      }
      say('dark brown or black wool tunic, leather belt, dark cloak and hood', 'C', 'scapular');
      say('bearded, the hair left to grow', 'B', 'monks let the hair grow');
      near('the dark cloak is not drawn');
      return robe(col, {belt: '#3A2A1C', hairStyle: 'long', ...(age < 19 ? {} : {beard: pick(age < 30 ? (['short', 'medium'] as const) : (['long', 'full', 'medium', 'long'] as const), u(22)), beardColor: base.hair}), ...(u(26) < 0.55 ? hoodUp(col) : {})});
    }
    if (role === 'clergy') {
      say('a deacon: a straight tunic with no belt, and a long narrow stole from the left shoulder', 'B', 'deacon');
      say('a priest: the card names only the bishop and the deacon. Drawn as the deacon', 'C');
      near('the stole is not drawn');
      return robe(pick(['#EFE9DA', '#E2D6BC', '#D8CCB0'], u(11)), {hairStyle: manHair(), ...beardIf(0.8)});
    }
    if (role === 'soldier' && !f && !child) {
      const helm: Partial<Look> = {helm: 'bronze'};
      near('the helmet is the rig\'s plain domed cap, drawn in bronze (the card: plain, pointed or rounded, no face plate)');
      say('helmet with no face plate', 'B', 'no face plate');
      if (p3) {
        say('klivanion: a sleeveless coat of small metal plates laced in rows (900s to 1100s)', 'B', 'klivanion');
        near('the plate coat is drawn with the rig\'s bronze scale coat');
        return robe(pick(WOOL, u(11)), {short: true, sleeves: 'bare', armor: 'scale', apron: 'none', belt: '#4A3020', ...helm, ...beardIf(0.8)});
      }
      if (p1) say('short body armour with a skirt of strips, the old Roman look (pictures of 629 to 630)', 'A', 'skirt of strips');
      else { say('mail or small scales over a padded coat, for those who could pay', 'B', 'mail'); near('the strap apron of the mail shirt is the old Roman one'); }
      say('soft boots up the calf', 'A', 'soft boots up the calf'); near('boots are not in the rig: low shoes');
      return robe(pick(WOOL, u(11)), {short: true, sleeves: 'bare', armor: 'mail', belt: '#4A3020', ...helm, ...beardIf(p1 ? 0.3 : 0.8)});
    }
    // --- women and girls ---
    if (f) {
      const col = poor ? pick(WOOL, u(11)) : rich ? pick(SILK, u(11)) : pick([...OCHRE, ...WOOL, ...MADDER, ...WOAD], u(11));
      const red = !poor && u(27) < 0.6 ? {feet: '#9E2B22'} : {};
      if (child) { say('a child\'s tunic (finds from Egypt, 600 to 900: dark green with red and tan bands, or tan linen with thin dark lines)', 'A', 'wool tunic from Egypt'); return robe(pick(['#3E5A3E', '#C4B08A', '#D8CCB0'], u(11)), girlHair()); }
      say('ankle-length tunic with a high round neck and tight wrists', 'B', 'ankle-length');
      say('the colours of women\'s dress: the card gives none', 'C');
      if (red.feet) say('red shoes, the most common colour for women', 'B', 'shoes are most often red');
      const wide = rich && p3 ? {sleeves: 'wide' as const} : {};
      if (wide.sleeves) say('wide flared sleeves, very full at the wrist (900s to 1100s)', 'B', 'wide flared sleeves');
      if (!indoors) {
        say('the hair covered out of doors with a mantle or a wrapped head-cloth; the face never veiled', 'B', 'head-cloth');
        const hc = role === 'widow' ? '#3A3430' : pick(['#EFE6D2', '#D8CCB0', '#5E6E82', '#7A6A58', '#8C7C64', '#A08C70'], u(28));
        return robe(col, {...red, ...wide, hairStyle: 'womanLong', ...(u(29) < 0.7 ? veil(hc) : cap(hc)), ...(rich ? {hemBand: cls === 'elite' ? '#C9A227' : shade(col, 0.4)} : {})});
      }
      if (rich) { say('at home: the hair up, rolled and pinned round the head, under a jewelled band', 'B', 'rolled and pinned round the head'); return robe(col, {...red, ...wide, hairStyle: 'bun', head: 'band', headBandFit: 'crown', headBand: '#C9A227', hemBand: cls === 'elite' ? '#C9A227' : shade(col, 0.4)}); }
      say('at home: the hair uncovered (the card speaks only of out of doors)', 'C');
      return robe(col, {...red, ...womanHair()});
    }
    // --- men and boys ---
    const official = role === 'official' && !child;
    const long = !child && !worker && role !== 'traveller' && (official || rich || age >= 55 || role === 'scribe' || role === 'merchant' || u(30) < 0.3);
    const col = poor ? pick(WOOL, u(11)) : rich ? pick(SILK, u(11)) : u(11) < 0.45 ? pick(OCHRE, u(11) / 0.45) : pick(WOOL, (u(11) - 0.45) / 0.55);
    if (child) { say('a child\'s tunic (finds from Egypt, 600 to 900: dark green with red and tan bands, or tan linen with thin dark lines)', 'A', 'wool tunic from Egypt'); return robe(pick(['#3E5A3E', '#C4B08A', '#D8CCB0'], u(11)), {short: true, belt: '#5A3E26'}); }
    say(long ? 'tunic to the ankle: officials and old men' : 'tunic to the knee with a belt: work, riding and war', long ? 'B' : 'A', long ? 'ankle length for officials' : 'tunic to the knee with a belt');
    say(poor ? 'undyed cream, brown or grey wool, no pattern' : rich ? 'a rich plain colour (the patterned silks of the rich are not drawn)' : 'undyed linen or ochre wool', poor ? 'C' : rich ? 'C' : 'A', poor ? 'undyed' : rich ? undefined : 'ochre');
    const bands = p1 && !poor;
    if (bands) say('two woven bands down from the shoulders', 'A', 'two woven bands');
    const border = !p1 && !poor && long;
    if (!p1 && !poor) { say('after about 700 the bands go out: a plainer tunic with a coloured border at neck, cuffs and hem', 'B', 'coloured border at neck'); if (!long) near('the coloured border is not drawn on a knee tunic'); }
    // hair and beard by date
    let face: Partial<Look>;
    if (p1) { face = age < 36 ? beardIf(0.1, ['trimmed']) : age < 50 ? beardIf(0.5, ['short', 'medium']) : beardIf(0.95, ['full', 'medium', 'long']); say(age < 36 ? 'a young man: clean-shaven, short thick hair (early 600s)' : 'an older man: a full beard (early 600s)', 'A', 'clean-shaven'); }
    else { face = beardIf(age >= 22 ? 0.88 : 0.3); say('from the 700s on most grown men wear a beard, trimmed and combed', 'B', 'most grown men wear beards'); }
    say('bare head: the card gives no everyday hat for men', 'C');
    if (official && year <= 1100) {
      say('chlamys: the long cloak with a square panel, the dress of office from the 500s to the 1100s', 'B', 'chlamys');
      near('the panel of the cloak is drawn gold; an official\'s was purple on white');
      return robe(col, {belt: '#5A3E26', chlamys: '#EFE9DA', hairStyle: manHair(), ...face, ...(bands ? {stripes: pick(['#6A3A6E', '#5A3A2A', '#7A2A2A'], u(33))} : {})});
    }
    if (p4 && (official || rich)) {
      say('kabbadion: an ankle-length coat open down the front, with a row of round buttons and a long belt (1200s to 1400s)', 'B', 'kabbadion');
      near('the front opening, the buttons and the tall hat of rank are not drawn');
      return robe(col, {belt: '#3A2A1C', hemBand: shade(col, 0.45), hairStyle: manHair(), ...face});
    }
    const mantle = long && age >= 60 && u(31) < 0.6;
    if (mantle) say('an old man: long tunic and a long wrapped mantle', 'A', 'long wrapped mantle');
    if (!long && !worker) say('shoes: soft closed leather, flat, no heel (townspeople)', 'B', 'thin flat soles');
    else if (worker) say('a labourer: barefoot or in sandals', 'B', 'labourer goes barefoot');
    return robe(col, {belt: pick(['#5A3E26', '#4A3020', '#6A4A2A'], u(10)), ...(long ? {} : {short: true}), hairStyle: manHair(), ...face,
      ...(bands ? {stripes: pick(['#6A3A6E', '#5A3A2A', '#7A2A2A', '#2F4A7A'], u(33))} : {}), ...(border ? {hemBand: pick(['#9A3A2E', '#3E5A8A', '#C8A040'], u(34))} : {}),
      ...(mantle ? {himation: pick(['#C9B08A', '#8A7A62', '#A89878'], u(35))} : {})});
  }

  /* ============================================================ THE MEDIEVAL WEST, 500 to 1500 ============================================================ */
  function medieval(): Look {
    const p1 = year < 800, p2 = year >= 800 && year < 1050, p3 = year >= 1050 && year < 1300, p4 = year >= 1300;
    // --- church people ---
    if (role === 'monk') {
      let order: CastOrder = c.order ?? 'benedictine';
      const founded = {benedictine: 500, cistercian: 1098, franciscan: 1209, dominican: 1216}[order];
      if (year < founded) { say(`the ${order} order begins in ${founded} (a date from general knowledge; the card only puts it in 1050 to 1300): drawn as a Benedictine`, 'C'); order = 'benedictine'; }
      let col = BLACK, belt = '#2A1E14';
      if (order === 'benedictine') { say('Benedictine: tunic and cowl (a hooded robe), a belt', 'A', 'cowl'); say('the habit black by custom', 'B', 'black by custom'); }
      if (order === 'cistercian') { col = pick(['#CFC8B8', '#C4BBA6', '#D6CFC0'], u(11)); say('Cistercian: undyed wool, greyish-white or a little brown, never bright white', 'B', 'Cistercian wool was undyed'); }
      if (order === 'franciscan') { col = pick(['#8A8478', '#7A6A58', '#6E6458'], u(11)); belt = '#D8CCB0'; say('Franciscan: a cheap tunic with a hood and a belt, grey or brown', 'A', 'Franciscan'); }
      if (order === 'dominican') { col = '#EFEBE0'; say('Dominican: white tunic, scapular and hood, with a black cloak over them', 'B', 'Dominican'); near('the black cloak is not drawn'); }
      near('the scapular is not drawn');
      say('no beard: the card gives no rule for monks', 'C');
      const up = u(26) < 0.4;
      const hoodCol = order === 'dominican' ? BLACK : col;
      return robe(col, {robeShade: shade(col, 0.22), sleeves: order === 'franciscan' ? 'normal' : 'wide', belt, ...(up ? {...hoodUp(hoodCol), hairStyle: 'short'} : tonsure())});
    }
    if (role === 'nun') {
      const col = c.order === 'cistercian' ? '#CFC8B8' : c.order === 'franciscan' ? '#7A766E' : c.order === 'dominican' ? '#EFEBE0' : BLACK;
      say('nun: a long plain gown, black, white, grey or brown by order', 'B', 'grey or brown by order');
      say('white wimple round face and neck, a white under-veil, a black veil over it in most orders', 'B', 'white wimple round face and neck');
      return robe(col, {hairStyle: 'womanLong', ...veil(BLACK), wimple: LINEN});
    }
    if (role === 'clergy' || role === 'bishop') {
      if (role === 'bishop') standIn('a Western bishop needs a mitre, a chasuble and a staff: none is in the rig. Drawn as a priest in a long dark robe');
      if (year >= 1215) say('a priest after 1215: closed clothes neither too short nor too long, no red, no green', 'A', '1215');
      else say('a priest before 1215: a long dark robe (the card has the rule of 1215 only)', 'C');
      return robe(pick(['#2A2622', '#3A3430', '#4A4238', '#2E3440'], u(11)), {belt: '#2A1E14', ...tonsure()});
    }
    if (role === 'soldier' && !f && !child) {
      if (p2 || p3) {
        say(p3 ? 'cone helmet with a nose bar, knee-length mail coat (a knight of 1066)' : 'a plain round iron helmet (no horns)', p3 ? 'A' : 'B', p3 ? 'nose bar' : 'it has no horns');
        near('the mail coat is drawn to the hips; it reached the knee'); if (p2) near('the helmet is drawn with a nose bar');
        return robe(pick(WOOL, u(11)), {short: true, sleeves: 'bare', armor: 'mail', apron: 'none', belt: '#4A3424', helm: 'nasal', ...cap('#8E949B'), ...beardIf(0.5)});
      }
      noUniform(p4 ? 'plate armour and the helmets of 1300 to 1500' : 'a warrior\'s kit of 500 to 800');
    }
    // --- women and girls ---
    if (f) {
      if (child) { say('a small child: a loose wool tunic over linen, the same shape for boys and girls', 'B', 'loose wool tunic over linen'); return robe(pick([...WOOL, ...WOAD, ...MADDER], u(11)), girlHair()); }
      if (!p4) say(`women's dress in ${periodPhase('medieval_west', year)}: the card has none. Drawn as the plain gown and linen head-cloth of 1300 to 1500`, 'C');
      const col = poor ? pick([...RUSSET, ...GREY], u(11)) : rich ? pick([...GREEN, ...WOAD, ...MADDER], u(11)) : pick([...WOAD, ...MADDER, ...WELD, ...RUSSET, ...WOAD], u(11));
      say(poor ? 'a long gown of cheap russet or grey cloth' : rich ? 'a long wool gown in green, blue or red (green cloth was costly: two dyes)' : 'a long wool gown in woad blue, madder red or weld yellow', poor ? 'A' : 'B', poor ? 'russet' : rich ? 'green cloth was expensive' : 'madder');
      const married = age >= 20;
      if (married) say('a married woman: the hair covered with white linen', 'B', 'covered the hair with linen'); else say('a young unmarried woman: the hair uncovered (the card gives no rule)', 'C');
      if (rich && p4) { say('trimmed with white fur (a merchant\'s wife, Bruges 1434)', 'A', 'trimmed with white fur'); near('the fur trim is drawn as a pale border'); }
      return robe(col, {...(married ? {hairStyle: 'womanLong' as const, ...(u(29) < 0.6 ? veil(LINEN) : cap(LINEN))} : {hairStyle: 'braid' as const, hairLen: 0.9}), ...(rich && p4 ? {hemBand: '#EFEBE0'} : {}), ...(u(40) < 0.5 ? {belt: '#5A3E26'} : {})});
    }
    // --- men and boys ---
    if (child) { say('a small child: a loose wool tunic over linen', 'B', 'loose wool tunic over linen'); return robe(pick([...WOOL, ...RUSSET], u(11)), {short: true, belt: '#5A3E26'}); }
    const col = poor || worker ? pick([...RUSSET, ...GREY, ...WOOL], u(11)) : rich ? pick(['#2A2622', ...MADDER, ...WOAD, ...GREEN], u(11)) : pick([...WOAD, ...MADDER, ...RUSSET, ...GREY, ...WELD], u(11));
    const face = beardIf(0.5);
    say('beard or shaven chin differs from man to man: the card gives no rule by date', 'C');
    if (p4) {
      if (rich) {
        say('a rich man of 1434: a dark over-garment trimmed with brown fur over a doublet, and a big hat', 'A', 'tabard trimmed with brown fur');
        standIn('the doublet and the hat are not in the rig: a long dark gown with a brown border');
        return robe(col, {hemBand: '#6A4A2A', belt: '#3A2A1C', hairStyle: manHair(), ...face});
      }
      say('a working man keeps the loose wool tunic and a leather belt', 'B', 'working men kept the loose tunic');
      if (worker) { say('at the hay harvest: the tunic tucked up over the belt', 'A', 'tucked'); near('hose are not in the rig: the shins are bare'); }
      else say('long wool tunic, flat leather shoes (a full outfit of the mid 1300s)', 'A', 'Swedish bog');
      const hood = u(26) < 0.5;
      if (hood) say('a hood: a separate garment over head, neck and shoulders', 'A', 'hood was a separate garment');
      return robe(col, {belt: '#5A3E26', ...(worker ? {short: true} : {}), hairStyle: manHair(), ...face, ...(hood ? hoodUp(pick([...RUSSET, ...WOAD, ...GREY], u(28))) : {})});
    }
    if (p2) say('about 800: a linen shirt and breeches, a tunic over them, cloth leg-coverings bound with bands, shoes, a cloak', 'A', 'breeches');
    else if (p1) say('knee-length tunic; a cloak with a big brooch', 'P', 'brooches');
    else say('lay dress of 1050 to 1300: the card has none. Drawn as the knee tunic of the phases before and after', 'C');
    near('bound leg-coverings are not in the rig: the shins are bare'); near('the cloak is not drawn');
    return robe(col, {short: true, belt: '#5A3E26', hairStyle: manHair(), ...face});
  }

  /* ============================================================ THE REFORMATION AND AFTER, 1500 to 1700 ============================================================ */
  function reformation(): Look {
    const p1 = year < 1560, p3 = year >= 1620;
    const church: CastChurch = c.church ?? 'protestant';
    if (role === 'monk') {
      say('a friar\'s habit of plain black hooded wool (Luther in 1521)', 'B', 'black hooded wool habit');
      near('the hood lying in folds round the neck is not drawn');
      return robe(BLACK, {sleeves: 'wide', belt: '#2A1E14', ...tonsure('shaved on top with a ring of hair')});
    }
    if (role === 'nun') {
      say('nun: a habit of coarse cloth, rope or straw sandals (the nuns of Teresa of Avila)', 'B', 'habit of coarse cloth');
      say('its colour, the veil and the white linen round the face: the card gives none. Drawn brown, a black veil, a white wimple', 'C');
      return robe('#6A5240', {hairStyle: 'womanLong', feet: '#B8A07A', ...veil(BLACK), wimple: LINEN});
    }
    if (role === 'clergy' || role === 'bishop' || (role === 'scribe' && !f)) {
      if (role === 'bishop') standIn('a bishop of this period needs vestments that are not in the rig. Drawn in a minister\'s or priest\'s long black robe');
      if (church === 'catholic' && role !== 'scribe') { say('a plain black cassock wrapped across and tied with a cloth belt (the Jesuits)', 'B', 'cassock'); near('the cape is not drawn'); return robe(BLACK, {belt: '#141216', hairStyle: manHair(), ...beardIf(0.4, ['short', 'trimmed'])}); }
      if (church === 'east' && role !== 'scribe') { say('Eastern clergy: the card has none. Drawn as a dark robe with a beard', 'C'); return robe(BLACK, {sleeves: 'wide', hairStyle: 'long', beard: pick(['long', 'full', 'medium'] as const, u(22)), beardColor: base.hair}); }
      if (p1) { say('a scholar or preacher of 1528 to 1543: a wide black gown to the floor, open in front, and a flat soft black cap', 'A', 'wide black gown to the floor'); near('the flat soft cap is not in the rig: bare head'); return robe(BLACK, {sleeves: 'wide', hairStyle: 'bob', ...beardIf(0.25, ['short', 'full'])}); }
      say('a Reformed minister: a full dark gown, a plain white collar, wide and flat, often a black skullcap', 'A', 'skullcap');
      near('the wide flat white collar is not drawn');
      return robe(BLACK, {sleeves: 'wide', hairStyle: 'short', ...(u(26) < 0.6 ? {head: 'zucchetto' as const, headColor: '#141216'} : {}), ...beardIf(0.7, ['short', 'trimmed', 'short'])});
    }
    if (role === 'soldier') noUniform('a soldier\'s helmet, breastplate and buff coat');
    // --- women and girls ---
    if (f) {
      if (age < 7) { say('boys and girls wear long gowns until about six or seven', 'B', 'long gowns until about six or seven'); return robe(pick(SETTLER, u(11)), {...girlHair()}); }
      const col = rich ? BLACK : p3 ? pick(['#6A4A7A', '#4E6A92', '#9A4A34', '#7A5A44', '#9A948A'], u(11)) : pick([...RUSSET, ...WOAD, ...MADDER, ...GREY], u(11));
      if (rich) say('rich dress is black, because black is costly', 'A', 'because black is costly');
      else if (p3) say('a settler woman: a smock, a fitted jacket, wool petticoats, a long apron; violet, blue and red are named in a will of 1633', 'B', 'petticoats');
      else if (p1) say('a German peasant woman of 1514 to 1520: a kerchief, a laced bodice, a skirt', 'A', 'kerchief, a laced bodice');
      else say('a working woman of 1560 to 1620: the card has none. Drawn as the plain gown and cap of the years before', 'C');
      if (!rich && (p1 || !p3)) say('her colours: the card gives none', 'C');
      near('the laced bodice, the jacket and the apron are not drawn: one plain long gown');
      if (rich && !p3) near('the ruff or collar, and the hooped skirt of a rich woman, are not in the rig');
      if (child) { say('a girl dresses like her mother', 'B', 'children dress like their parents'); return robe(col, girlHair()); }
      say('a grown woman covers her hair: only the hair at the forehead shows under the cap', 'A', 'hair at the forehead under the cap');
      near('a cap, coif or kerchief is drawn with the head-cloth shape');
      return robe(col, {hairStyle: 'womanLong', ...cap(LINEN), ...(rich && p1 ? {sleeveColor: '#A83228'} : {})});
    }
    // --- men and boys ---
    if (age < 7) { say('boys and girls wear long gowns until about six or seven', 'B', 'long gowns until about six or seven'); return robe(pick(SETTLER, u(11)), {}); }
    const col = rich ? BLACK : p3 ? pick(['#7A5A44', '#9A4A34', '#C9A83E', '#4E6A92', '#9A948A', '#8A5A3C'], u(11)) : pick([...RUSSET, ...GREY, ...WOOL], u(11));
    if (role === 'beggar') { say('a beggar of about 1623: bareheaded, barefoot, a ragged knee-length cloak', 'A', 'beggar'); near('bare feet are not in the rig: he wears shoes'); return robe('#7A6A54', {short: true, hairStyle: manHair(), ...beardIf(0.7)}); }
    if (rich) say('rich dress is black, because black is costly', 'A', 'because black is costly');
    if (p1) say('a German peasant of 1514 to 1520: a belted knee-length coat, tight hose, ankle shoes', 'A', 'peasant');
    else if (p3) say('a settler of 1620: a doublet joined to knee breeches, knitted stockings, leather shoes; brown, brick red, yellow, blue, grey', 'B', 'doublet joined to knee breeches');
    else say('a working man of 1560 to 1620: the card has none. Drawn as the knee coat of the years before', 'C');
    standIn(p1 && !rich ? 'hose are not in the rig: a belted knee coat with bare shins' : 'the doublet, breeches, stockings, collar and hat are not in the rig: a plain belted knee-length coat with bare shins');
    const face: Partial<Look> = p1 ? beardIf(0.35) : year < 1650 ? beardIf(0.6, ['trimmed', 'short']) : beardIf(0.15, ['trimmed']);
    say(p1 ? 'beards differ from man to man (the card has single portraits only)' : year < 1650 ? 'short hair, a small pointed beard (a portrait of 1625)' : 'clean-shaven or nearly, his own hair worn long (Dutch portraits of 1665 to 1670)', p1 ? 'C' : 'A', p1 ? undefined : year < 1650 ? 'pointed beard' : 'clean-shaven');
    return robe(col, {short: true, belt: '#3A2A1C', hairStyle: year >= 1650 && !child ? 'bob' : manHair(), ...face});
  }

  /* ============================================================ 1700 to 1900 ============================================================ */
  function c1819(): Look {
    const p1 = year < 1750, p2 = year >= 1750 && year < 1800, p3 = year >= 1800 && year < 1850, p4 = year >= 1850;
    const church: CastChurch = c.church ?? 'protestant';
    if (role === 'nun') { say('a nun of 1895 (a Carmelite): a brown scapular front and back, a black veil', 'B', 'scapular'); say('white linen round the face: not on the card', 'C'); near('the scapular is not drawn');
      return robe('#5A4636', {hairStyle: 'womanLong', ...veil(BLACK), wimple: LINEN}); }
    if (role === 'monk') { say('a monk: the card has no habit for this period. Drawn as a plain black robe', 'C'); return robe(BLACK, {sleeves: 'wide', belt: '#2A1E14', hairStyle: church === 'east' ? 'long' : manHair(), ...(church === 'east' ? {beard: 'long' as const, beardColor: base.hair} : {})}); }
    if (role === 'clergy' || role === 'bishop') {
      if (role === 'bishop') standIn('a bishop of this period needs vestments that are not in the rig. Drawn in a minister\'s or priest\'s black');
      if (church === 'catholic') { say('a French priest of the 1840s and 1850s: a long black buttoned cassock, two small black tabs edged with white', 'A', 'cassock'); near('the buttons and the two tabs are not drawn'); return robe(BLACK, {hairStyle: manHair()}); }
      if (church === 'east') { say('Eastern clergy: the card has none. Drawn as a black robe with a beard', 'C'); return robe(BLACK, {sleeves: 'wide', hairStyle: 'long', beard: pick(['long', 'full'] as const, u(22)), beardColor: base.hair}); }
      if (year < 1840) { say('a Protestant minister of the 1700s and early 1800s: two short white strips (bands) at the throat over a black gown', 'A', 'called bands'); near('the two white bands at the throat are not drawn'); return robe(BLACK, {sleeves: 'wide', hairStyle: 'bob'}); }
      say('a minister of 1850: a dark coat and a high white neckcloth, not a ring collar', 'A', 'not a ring collar');
      standIn('the coat and the white neckcloth are not in the rig: a plain dark top and trousers');
      return modern(BLACK, '#2A2A30', {hairStyle: manHair(), ...beardIf(year >= 1870 ? 0.6 : 0, ['full', 'medium', 'short'])});
    }
    if (role === 'soldier') noUniform('a soldier\'s uniform');
    // --- women and girls ---
    if (f) {
      if (age < 6) { say('small boys and girls dress alike in long gowns', 'B', 'dress alike, in gowns'); return robe(pick([LINEN, ...GOWN_1816], u(11)), girlHair()); }
      if (child && p4) { say('a small girl of the 1860s: a short full dress with short sleeves', 'A', 'polka'); return robe(pick(GOWN_1816, u(11)), {short: true, sleeves: 'bare', ...girlHair()}); }
      const white = p2 && year >= 1790 && !poor;
      const col = white ? LINEN : rich ? pick(['#3A3440', '#5A3A4A', '#2E4A3A', '#6A5240'], u(11)) : pick([...GOWN_1816, '#8A7A6A', '#6E7A8A'], u(11));
      if (white) say('the 1790s: a soft white cotton dress falling straight from under the bust', 'B', 'white cotton');
      else if (p3 && !rich) say('a common woman of 1816: an apron, a white cap, a pink or blue gown', 'A', 'aprons');
      else if (p4 && !rich) say('a country woman of about 1871: a white frilled cap, a kerchief crossed over the chest, an apron', 'A', 'kerchief crossed over the chest');
      else if (rich) say('a long gown to the floor in a dark silk', p4 ? 'A' : 'C', p4 ? 'dark striped silk' : undefined);
      else say('a working woman of this phase: the card has almost nothing. Drawn as a plain long gown and a cap', 'C');
      if (!white) near('the apron and the kerchief are not drawn: one plain long gown');
      if (rich && !white) near('the wide skirt of a rich woman (side hoops in the 1740s, the cage from 1856, the bustle from 1870) is not in the rig');
      if (child) return robe(col, girlHair());
      if (!indoors || !rich) { say('out of doors a woman\'s head is covered; a working woman wears a cap', 'A', 'out of doors the head is covered'); near('a cap or bonnet is drawn with the head-cloth shape'); return robe(col, {hairStyle: 'womanLong', ...cap(LINEN)}); }
      say('indoors: the hair parted in the middle, smooth over the ears to a knot behind (1850s and 1860s)', p4 ? 'A' : 'C', p4 ? 'knot behind' : undefined);
      return robe(col, {hairStyle: 'bun'});
    }
    // --- men and boys ---
    if (age < 6) { say('small boys and girls dress alike in long gowns', 'B', 'dress alike, in gowns'); return robe(pick([LINEN, ...GOWN_1816], u(11)), {}); }
    const beard = year >= 1870 ? beardIf(0.6, ['full', 'medium', 'short']) : beardIf(0, ['short']);
    say(year >= 1870 ? 'by the 1870s: side whiskers, moustaches and full beards' : year < 1840 ? 'clean-shaven, as most men are from 1700 to 1840' : 'clean-shaven or a small beard (between the shaven years and the beards of the 1870s)', year >= 1870 || year < 1840 ? 'B' : 'C', year >= 1870 || year < 1840 ? 'clean-shaven' : undefined);
    if (year >= 1870) near('side whiskers and a moustache without a beard are not in the rig: a beard or a bare chin');
    const gentleman = rich || role === 'official' || role === 'merchant';
    if ((p1 || p2) && gentleman) {
      say(p1 ? 'a coat with full skirts and big cuffs, a long waistcoat, knee breeches, buckled shoes; a curled wig, a three-cornered hat' : 'a coat to the knee, open over a waistcoat, with a long row of buttons; white stockings; a three-cornered hat', p1 ? 'B' : 'A', p1 ? 'big turned-back cuffs' : 'white stockings and black shoes');
      standIn('the coat front, buttons, waistcoat, breeches, white stockings, wig and three-cornered hat are not in the rig: a plain knee-length coat with bare shins');
      return robe(pick(['#2E4A3A', '#3E4E6E', '#6A5240', '#4A3A30', '#8A3A32'], u(11)), {short: true, hairStyle: year < 1790 ? 'bob' : manHair(), ...beard});
    }
    if (p1 || p2) {
      say('a working man or a sailor: long loose trousers, before gentlemen took to them in the 1800s', 'B', 'long loose trousers are working');
      say('the rest of a working man\'s dress in this phase: the card has almost nothing. Drawn as a plain shirt', 'C');
      near('the shirt is drawn as a plain round-necked top; no hat');
      return modern(pick([LINEN, '#D8D2C4', '#C9B8A0', '#8A7A6A'], u(11)), pick(['#6A5A48', '#4A4238', '#7A766E', '#3E4E6E'], u(12)), {shoes: '#3A2A1C', hairStyle: manHair(), ...beard});
    }
    if (p3) {
      if (gentleman) { say('the 1840s: a dark tailcoat or frock coat, pale trousers, a high white shirt collar, a dark neckcloth, a top hat', 'A', 'dark tailcoat with brass buttons'); standIn('the coat, the collar, the neckcloth and the top hat are not in the rig: a plain dark top and pale trousers'); return modern(pick(SUIT, u(11)), pick(['#C9BFA8', '#B8AE98', '#9A948A'], u(12)), {shoes: '#1E1C20', hairStyle: manHair(), ...beard}); }
      say('an English market crowd of 1816: blue, brown and grey coats, round hats', 'A', 'round hats');
      standIn('the coat and the round hat are not in the rig: a plain top in the coat\'s colour and trousers');
      return modern(pick(COAT, u(11)), pick(['#6A5A48', '#4A4238', '#7A766E', '#B8AE98'], u(12)), {shoes: '#3A2A1C', hairStyle: manHair(), ...beard});
    }
    if (gentleman) { say('a dark frock coat by day (ministers and men of business)', 'B', 'frock coat is day dress'); standIn('the frock coat, the collar and the hat are not in the rig: a plain dark top and trousers'); return modern(pick(SUIT, u(11)), pick(SUIT, u(12)), {shoes: '#1E1C20', hairStyle: manHair(), ...beard}); }
    say('a working or younger man of the 1850s to 1870s: a loose sack jacket with no waist seam and a soft turned-down collar', 'B', 'sack jacket');
    near('the jacket is drawn as a plain top: no collar, no buttons; the bowler hat is not in the rig');
    return modern(pick(COAT, u(11)), pick(['#4A4238', '#3A3A44', '#6A5A48', '#55585E'], u(12)), {shoes: '#2A2018', hairStyle: manHair(), ...beard});
  }

  /* ============================================================ THE TWENTIETH CENTURY ============================================================ */
  function c20(): Look {
    const dec = Math.min(9, Math.max(0, Math.floor((year - 1900) / 10)));
    if (role === 'nun') {
      if (year < 1963) { say('a nun before the mid-1960s: a floor-length habit, white cloth framing the face', 'A', 'habit'); return robe(BLACK, {hairStyle: 'womanLong', ...veil(BLACK), wimple: LINEN}); }
      say('some sisters from 1963 to 1966: a simpler habit, a soft veil and a forehead band, without the stiff white cap', 'A', 'forehead band');
      if (year > 1966) say('nuns after 1966: the card says only that simple dress comes later. Drawn in the simpler habit', 'C');
      near('the forehead band is not drawn');
      return robe(pick(['#2A2A30', '#3A4A6A', '#6E6E72'], u(11)), {hairStyle: 'womanLong', ...veil(BLACK)});
    }
    if (role === 'clergy' || role === 'bishop' || role === 'monk') {
      say('a pastor\'s, priest\'s or monk\'s daily dress: the card has none', 'C');
      if (role === 'monk') return robe(BLACK, {sleeves: 'wide', belt: '#2A1E14', hairStyle: manHair()});
      standIn('clerical dress (the collar, the suit, the vestments) is not in the rig: a plain black top and black trousers');
      return modern(BLACK, '#1E1C20', {shoes: '#141216', hairStyle: manHair()});
    }
    if (role === 'soldier') noUniform('a soldier\'s uniform and steel helmet');
    const hat = (which: string) => near(`no hat in the rig: bare head (the card: ${which})`);
    // --- women and girls ---
    if (f) {
      if (child) {
        if (dec >= 7) { say(dec === 7 ? 'children of the 1970s: flared trousers, dungarees, printed T-shirts' : dec === 8 ? 'children of the 1980s: bright matching sets' : 'children of the 1990s: the card has none. Drawn as the decade before', dec === 9 ? 'C' : 'A', dec === 7 ? 'dungarees' : dec === 8 ? 'matching sets' : undefined);
          const top = pick(BRIGHT, u(11)); return modern(top, dec === 8 ? top : pick(JEANS, u(12)), {shoes: dec >= 8 ? TRAINER : '#5A3A2A', ...girlHair()}); }
        say(dec === 0 ? 'a girl of the 1900s: a knee-length dress, a pinafore, black stockings, laced boots, a big hair ribbon' : dec === 3 ? 'a girl of the 1930s: a short dress with puffed sleeves, ankle socks, strapped shoes' : dec === 5 ? 'a girl of the 1950s, for best: a full skirt, white ankle socks, black shoes' : 'a girl of this decade: the card has none. Drawn in the knee-length dress of the nearest decade',
          dec === 0 || dec === 3 || dec === 5 ? 'A' : 'C', dec === 0 ? 'pinafore' : dec === 3 ? 'puffed' : dec === 5 ? 'ankle socks' : undefined);
        near('stockings, socks, the pinafore and the ribbon are not drawn: a plain knee-length dress');
        return robe(pick([...GOWN_1816, '#D8D2C8', '#C8D0E0', '#B8C8A8'], u(11)), {short: true, ...girlHair()});
      }
      const dressCol = pick(['#3A4A6A', '#6A3A4A', '#4E6A5A', '#8A7A6A', '#2A2A30', '#7A5A6A', '#C9B8A0', '#5A6A8A'], u(11));
      if (dec === 0) { say('the 1900s: a bell skirt touching the floor, a high neck, long sleeves; the hair long, piled high', 'A', 'bell-shaped and touch the floor'); near('the hair is drawn as a knot behind, not piled high'); hat('small at first, very wide by 1910'); return robe(dressCol, {hairStyle: 'bun'}); }
      if (dec === 1) { say(year < 1915 ? '1910 to 1914: a narrow skirt to the ankle, a high waist' : 'from 1915: a full skirt, clear of the ankle', 'A', 'ankle'); if (year >= 1915) near('a hem above the ankle is not in the rig: drawn to the ankle'); hat('wide hats'); return robe(dressCol, {hairStyle: 'bun'}); }
      if (dec === 2) { say('the 1920s: a straight tube dress with the waist at the hips; the hem rises to near the knee about 1926', 'A', 'tube'); say('bobbed hair', 'A', 'bob'); hat('the cloche, a close felt bell to the eyebrows'); return robe(dressCol, {short: true, hairStyle: 'bob'}); }
      if (dec === 3) { say('the 1930s: a slender dress, a natural waist, a day hem between mid-calf and just above the ankle; short, softly waved hair', 'A', 'mid-calf'); near('a mid-calf hem is not in the rig: drawn to the ankle'); return robe(dressCol, {hairStyle: 'bob'}); }
      if (dec === 4) { say(year < 1947 ? '1940 to 1946: padded shoulders, a nipped waist, a skirt just below the knee' : 'from 1947: round soft shoulders, a tiny waist, a long very full skirt', 'A', year < 1947 ? 'nipped' : 'full skirt');
        if (year >= 1947) near('a mid-calf hem is not in the rig: drawn to the ankle'); say('her hair in this decade: the card has none', 'C'); return robe(dressCol, {...(year < 1947 ? {short: true} : {}), hairStyle: u(24) < 0.5 ? 'bob' : 'bun'}); }
      if (dec === 5) { say('the 1950s: a tight waist and a full skirt about 28 cm off the ground', 'A', 'full skirt'); near('the skirt is drawn to the knee; it was a little longer'); say('her hair in this decade: the card has none', 'C'); return robe(pick([...GOWN_1816, '#C8D0E0', '#B82A30', '#3A4A6A'], u(11)), {short: true, hairStyle: u(24) < 0.5 ? 'bob' : 'bun'}); }
      if (dec === 6) { say(year < 1965 ? 'the early 1960s, for church: a boxy skirt suit below the knee, a small hat or veil, white gloves' : 'from the mid-1960s, a young woman: a skirt well above the knee', 'A', year < 1965 ? 'gloves' : 'above the knee');
        near(year < 1965 ? 'the jacket, the hat and the gloves are not drawn: a plain knee-length dress' : 'the skirt is drawn to the knee; it was shorter'); say('her hair in this decade: the card has none', 'C'); return robe(dressCol, {short: true, hairStyle: u(24) < 0.6 ? 'bob' : 'womanLong', hairLen: 0.8}); }
      if (dec === 7) { const prairie = u(54) < 0.5; say(prairie ? 'the 1970s: a long prairie dress' : 'the 1970s: a wide-legged trouser suit', 'A', prairie ? 'prairie' : 'trouser suit'); say('her hair in this decade: the card has none', 'C');
        if (prairie) return robe(pick(['#8A6A4A', '#6A7A5A', '#9A5A3A', '#C9B8A0', '#7A5A6A'], u(11)), {hairStyle: 'womanLong', hairLen: 1});
        near('the wide trouser leg is not in the rig: one straight cut'); return modern(pick(['#9A5A3A', '#C9A25A', '#6A7A5A', '#D8C8A0'], u(11)), pick(['#6A4A3A', '#8A7A5A', '#3A4A6A'], u(12)), {shoes: '#5A3A2A', hairStyle: 'womanLong', hairLen: 1}); }
      if (dec === 8) { say('the 1980s: big padded shoulders; leggings under oversized jumpers; big hair', 'A', 'leggings'); near('the padded shoulders are not drawn; the leggings are one straight cut'); return modern(pick(BRIGHT.concat(TOPS), u(11)), pick(['#1E1C20', '#2A2A30', '#3A3A44'], u(12)), {shoes: TRAINER, hairStyle: 'womanLong', hairLen: 1.05}); }
      say('the 1990s: leggings with a large sweatshirt early on' + (year >= 1995 ? '; from 1995 the hair shoulder-length in soft layers' : ''), 'A', 'sweatshirts'); near('the leggings are one straight cut');
      return modern(pick(TOPS, u(11)), pick(['#1E1C20', '#2A2A30', ...JEANS], u(12)), {hood: u(53) < 0.2, shoes: u(50) < 0.5 ? TRAINER : '#2A2A30', hairStyle: 'womanLong', hairLen: 0.72});
    }
    // --- men and boys ---
    if (child) {
      if (dec <= 4) { say(dec <= 1 ? 'a boy of the 1900s and 1910s: knee trousers, long stockings; a sailor suit for best' : dec <= 3 ? 'a schoolboy of the 1920s and 1930s: shorts, a cap, often a patterned knitted sweater' : 'a boy of the 1940s: the card has none. Drawn as the schoolboy of the decade before', dec === 4 ? 'C' : 'A', dec <= 1 ? 'knee trousers' : dec <= 3 ? 'sweater' : undefined);
        standIn('short trousers are not in the rig: long trousers; no cap'); return modern(pick(['#6A5240', '#4A5A6A', '#7A766E', '#8A3A32', '#2E4A3A'], u(11)), pick(SUIT, u(12)), {shoes: '#2A2018'}); }
      say(dec === 5 ? 'a boy of the 1950s: jeans and a patterned shirt' : dec === 7 ? 'children of the 1970s: flared trousers, dungarees, printed T-shirts' : dec === 8 ? 'children of the 1980s: bright matching sets, high-top shoes' : 'a boy of this decade: the card has none. Drawn as the nearest decade',
        dec === 5 || dec === 7 || dec === 8 ? 'A' : 'C', dec === 5 ? 'patterned shirt' : dec === 7 ? 'dungarees' : dec === 8 ? 'matching sets' : undefined);
      near('patterns and prints are not drawn: a plain top');
      const top = pick(dec === 8 ? BRIGHT : TOPS, u(11));
      return modern(top, dec === 8 ? top : pick(JEANS, u(12)), {hood: dec >= 8 && u(53) < 0.4, shoes: dec >= 8 ? TRAINER : '#5A3A2A'});
    }
    const suitMan = (line: string, key: string, hatText: string | null) => {
      say(line, 'A', key); standIn('the suit jacket, the collar, the tie and the waistcoat are not in the rig: a plain dark top and matching trousers'); if (hatText) hat(hatText);
      const s = pick(SUIT, u(11)); return modern(s, s, {shoes: '#1E1C20', hairStyle: manHair()});
    };
    say('beards and men\'s hair before 1950: the card gives no rule. Drawn clean-shaven with short hair', 'C');
    if (dec === 0) return suitMan('the 1900s: a three-piece wool suit with a high stiff starched white collar', 'three-piece', 'a straw boater in summer, a soft homburg in winter');
    if (dec === 1) return suitMan('the 1910s: a suit with short, narrow trousers, turn-ups and a sharp crease', 'turn-ups', 'a bowler or a homburg');
    if (dec === 2) return suitMan('the 1920s: soft collars, one- or two-button jackets, the waistcoat often left off', 'soft collars', 'a felt fedora, a trilby or a flat cap');
    if (dec === 3) { if (worker || poor) { say('a dock worker of the 1930s: a flat cap, a large worn overcoat, worn boots', 'A', 'overcoat'); standIn('the overcoat and the flat cap are not in the rig: a plain worn top and trousers'); return modern('#5A5248', '#3A3A3C', {shoes: '#2A2018', hairStyle: manHair()}); }
      return suitMan('the 1930s: a suit with wide padded shoulders and trousers wide at the hem', 'padded shoulders', null); }
    if (dec === 4) return suitMan('the 1940s in Britain: the wartime suit, single-breasted, narrow lapels, few pockets, no turn-ups', 'single-breasted', null);
    if (dec === 5) { if (age < 30) { say('a young man of the 1950s: blue jeans, a white T-shirt, a leather jacket; the front hair greased up into a high wave', 'A', 'leather jacket'); near('the leather jacket and the high wave of hair are not drawn; the T-shirt has long sleeves'); return modern('#EDEAE2', pick(JEANS.slice(0, 4), u(12)), {shoes: '#2A2018'}); }
      return suitMan('an office man of the 1950s: a suit and a thin tie', 'thin tie', null); }
    if (dec === 6) return suitMan(year < 1966 ? 'the early 1960s: a slim dark suit and a narrow tie' : 'the later 1960s: a suit; ties and lapels widen toward 1970', 'narrow tie', null);
    if (dec === 7) { say('the 1970s: very wide lapels, ties and collars; flared trousers; suits in plaid, velvet, denim or pastel; hair over the ears and the collar', 'A', 'flared'); near('lapels, collar and the flare of the trousers are not drawn: a plain top and straight trousers');
      return modern(pick(['#8A5A3A', '#C9A25A', '#6A7A5A', '#5A6A8A', '#B8A890', '#7A4A3A'], u(11)), pick(['#6A4A3A', '#8A7A5A', '#3A4A6A', '#4A4238'], u(12)), {shoes: '#5A3A2A', hairStyle: age < 45 ? 'bob' : manHair(), ...beardIf(0.25, ['short', 'full'])}); }
    if (dec === 8) { if (age < 35) { say('the 1980s, in the street: a tracksuit with white trainers', 'A', 'tracksuit'); const t = pick(BRIGHT.concat(['#2A2A30', '#3A4A6A']), u(11)); return modern(t, t, {hood: true, shoes: TRAINER}); }
      return suitMan('the 1980s: a double-breasted suit with big shoulders, often pinstriped, and a wide tie', 'double-breasted', null); }
    if (age < 35) { say('a young man of the 1990s: loose jeans, an open checked flannel shirt over a T-shirt, a knitted cap', 'A', 'flannel'); near('the check pattern and the knitted cap are not drawn: a plain top'); return modern(pick(TOPS, u(11)), pick(JEANS, u(12)), {shoes: u(50) < 0.5 ? TRAINER : '#2A2A30'}); }
    say('an older man of the 1990s: the card has none. Drawn in a plain jumper and trousers', 'C');
    return modern(pick(TOPS, u(11)), pick([...SUIT, ...JEANS], u(12)), {shoes: '#2A2A30', hairStyle: manHair()});
  }

  /* ============================================================ TODAY, 2000 to 2026 ============================================================ */
  function today(): Look {
    const ph = year < 2007 ? 0 : year < 2013 ? 1 : year < 2020 ? 2 : year < 2022 ? 3 : 4;
    if (role === 'nun') { say('a nun today: the card has none. Drawn as a sister after the 1960s: a plain habit and a soft veil', 'C'); return robe(pick(['#2A2A30', '#3A4A6A', '#6E6E72'], u(11)), {hairStyle: 'womanLong', ...veil(pick(['#1E1C20', '#2A2A30'], u(12)))}); }
    if (role === 'monk') { say('a monk today: the card has none. Drawn as a plain black robe', 'C'); return robe(BLACK, {sleeves: 'wide', belt: '#2A1E14', hairStyle: c.church === 'east' ? 'long' : manHair(), ...(c.church === 'east' ? {beard: 'long' as const, beardColor: base.hair} : {})}); }
    if (role === 'clergy' || role === 'bishop') {
      say('clergy today: the card has no dress for any church', 'C');
      standIn('clerical dress (the collar, the vestments) is not in the rig: a plain black top and black trousers');
      return modern(BLACK, '#1E1C20', {shoes: '#141216', hairStyle: manHair(), ...(c.church === 'east' ? {beard: 'full' as const, beardColor: base.hair} : {})});
    }
    if (role === 'soldier') noUniform('a soldier\'s camouflage uniform and helmet');
    say('the card does not split rich from poor, and gives almost no colours: the colours are our choice', 'C');
    if (ph === 3) near('2020 and 2021: face masks are not in the rig (the card: never leave them off everywhere in the winter of 2020)');
    const white = year >= 2011 && u(50) < 0.6;
    if (white) say('plain white trainers, worn with almost everything from about 2011', 'A', 'plain white leather trainers');
    const shoes = white ? TRAINER : pick(['#2A2A30', '#3A3A44', '#5A3A2A', '#4A4A52'], u(51));
    const cut = () => { if (ph === 0) near('one straight trouser cut in the rig: from 2000 to 2006 jeans were low and wide or flared'); else if (ph <= 3) near('one straight trouser cut in the rig: skinny jeans were the common shape from about 2005 to the late 2010s'); else if (!f) say('straight and wide jeans', 'P', 'straight'); };
    const worn = role === 'beggar' ? {robeShade: '#5A544A'} : {};
    // --- children ---
    if (child) {
      const hood = u(53) < 0.45;
      if (year < 2010) say(f ? 'a girl of the 2000s: a bright matching set' : 'a boy of the 2000s: a zipped hoodie with loose jeans', 'A', f ? 'matching sets' : 'zipped hoodie');
      else say('a child after 2010: the card has one line only (teenage girls in 2019). Drawn in a bright top and jeans', 'C');
      const top = pick(BRIGHT.concat(['#56687C', '#E8D8BC']), u(11));
      return modern(top, f && year < 2010 ? pick(BRIGHT, u(12)) : pick(JEANS, u(12)), {hood: f ? hood && year >= 2010 : hood || year < 2010, shoes: year >= 2011 && u(50) < 0.6 ? TRAINER : pick(['#3A6ACA', '#C83A8A', '#2A2A30', '#5A3A2A'], u(51)), ...(f ? (u(24) < 0.5 ? girlHair() : {hairStyle: 'womanLong' as const, hairLen: 0.6}) : {})});
    }
    // --- women ---
    if (f) {
      if (ph >= 3 && year <= 2022 && u(54) < 0.3) { say('2020 to 2022: a long loose country-style dress', 'B', 'country-style'); say('her hair: the card gives no styles for women. Our choice', 'C'); return robe(pick(['#8A6A4A', '#6A7A5A', '#C9B8A0', '#7A5A6A', '#5A6A8A', '#D8C8B0'], u(11)), {feet: shoes, ...womanHair({up: 0.3})}); }
      say(ph === 0 ? 'the early 2000s: very low-waisted flared jeans with a short tight top' : ph <= 2 ? 'skinny jeans (from about 2005 to the late 2010s); in the 2010s leggings and gym clothes all day, often with a long top' : 'soft indoor clothes worn all day; straight-leg jeans take over from skinny jeans in the early 2020s', ph >= 3 ? 'B' : 'A', ph === 0 ? 'flared' : ph <= 2 ? 'skinny jeans come in about 2005' : 'straight-leg');
      cut(); say('her hair: the card gives no styles for women. Our choice', 'C');
      const hood = u(53) < (age < 40 ? 0.28 : 0.1);
      const hair: Partial<Look> = old ? (u(24) < 0.6 ? {hairStyle: 'bob'} : {hairStyle: 'bun'}) : u(24) < 0.2 ? {hairStyle: 'bob'} : womanHair({up: 0.3});
      return modern(pick(TOPS, u(11)), ph <= 2 && u(55) < 0.35 ? pick(['#1E1C20', '#2A2A30', '#3A3A44'], u(12)) : pick(JEANS, u(12)), {hood, shoes, ...hair, ...worn});
    }
    // --- men ---
    say(ph === 0 ? 'the early 2000s: tracksuits, cargo trousers, rugby and polo shirts; young men in baggy jeans and a loose T-shirt' : ph === 1 ? '2007 to 2012: skinny jeans and a tight T-shirt, or a checked shirt with jeans' : ph === 2 ? 'the late 2010s: gym clothes in the street, soft jogging trousers' : 'hoodies, tracksuits and crew-neck tops are normal outside sport (2020 to 2023)', ph >= 3 ? 'B' : 'A', ph === 0 ? 'men wear tracksuits' : ph === 1 ? 'wear skinny jeans, a tight T-shirt' : ph === 2 ? 'jogging' : 'crew-neck');
    cut();
    const young = age >= 20 && age < 45;
    const beard = year >= 2010 && young ? beardIf(0.45, ['short', 'trimmed', 'full', 'short']) : beardIf(age >= 30 ? 0.12 : 0, ['short', 'trimmed']);
    if (year >= 2010 && young) say('full, tidy beards are common on young men in the 2010s', 'A', 'tidy beards'); else say('beards outside the 2010s and on older men: the card gives no rule. Mostly clean-shaven', 'C');
    const hood = u(53) < (age < 40 ? 0.4 : 0.15);
    return modern(pick(TOPS, u(11)), pick(JEANS, u(12)), {hood, shoes, hairStyle: manHair(), ...beard, ...worn});
  }
}
