/* PERIOD EXTRAS WARDROBE — seeded, varied 1st-century Judea/Galilee bystanders (living-world kit, 2026-12-18).

   Every extra is a real person of the place and hour (object-truth CASTING_PROTOCOL: who, what job, what they carry, what they
   wear), never a copy-paste of one template. Built from src/lore/01 (dress by class), 06 (work, water, travel), 09 (casting),
   and the finished looks in src/lore/loreCast.tsx.

   Dress facts used (src/lore/01, 06): men = a belted tunic (knee to ankle) + a mantle, tassels at the mantle corners for Jewish men
   (Num 15:38), a headcloth in sun/travel, most men bearded, short-to-medium hair; women = an ankle-length tunic + a mantle over the
   head; workers (fishermen, porters) = short belted tunic, bare forearms; natural dyes: undyed wool cream/oatmeal/brown/grey, madder
   red-brown, faded woad/indigo blue, weld/ochre yellow (rarer), black/brown goat hair; children dressed like small adults.
   Skin: Levantine olive-to-tan (lore 09). No modern cuts, no bright synthetic colours. Pure functions (h01 hash, no Math.random). */
import type {Look} from '../../characters/Person';
import {FISHERMAN, ROMAN_AUXILIARY, PHARISEE, SCRIBE, LEVITE, TEMPLE_PRIEST} from '../../lore/loreCast';
import type {ExtraRole} from './Density';
import type {GaitName} from '../motion/Gait';
import {h01, mixHex} from './Ground2D';

export type CarryKind = 'none' | 'jarHead' | 'basketHead' | 'bundle' | 'waterskin' | 'staff' | 'sack' | 'net' | 'scroll' | 'basketHip' | 'spear' | 'fishBasket';

export type ExtraSpec = {
  role: ExtraRole;
  look: Look;
  heightM: number;
  carry: CarryKind;
  gait: GaitName;
  /** 0..1 how much the load cuts arm swing (personWalk load) */
  load: number;
  build: number;
  female: boolean;
  child: boolean;
  /** body palette for the far LOD figure (FarPerson) */
  far: {skin: string; tunic: string; mantle: string; head: string | null; headKind: 'mantle' | 'headcloth' | 'helmet' | 'bare' | 'turban'; hair: string; beard: boolean; short: boolean};
};

const SKINS = ['#D8A47A', '#CC9668', '#C58A58', '#DCAC80', '#C99A70', '#BF8A5E', '#D4A076', '#C08A60', '#E0B088'];
const HAIR = ['#1E1610', '#2A1E16', '#3A2A1E', '#4A3222', '#241A12'];
const GREY = ['#8A8278', '#A8A096', '#C8C0B4', '#D8D2C8'];
/** natural-dye tunics (men) */
const TUNIC_M = ['#E2D6BC', '#CDBE9E', '#B8A07A', '#8A6E50', '#9A8C76', '#7E7468', '#A8865A', '#C4B08A', '#9A4A34'];
/** women: madder, indigo, brown, ochre, undyed */
const TUNIC_W = ['#9A4A34', '#5E6E82', '#7A5A44', '#B89A50', '#D8CCB2', '#6E5A6A', '#8A5A3C', '#4E6278'];
const MANTLE_W = ['#5E6E82', '#3E4A5A', '#7A6A58', '#4A3A30', '#8C7C64', '#6A4A3A', '#2E3440', '#A08C70'];
const MANTLE_M = ['#C9B08A', '#8A7A62', '#5A4A3A', '#A89878', '#6E6252', '#DCCFB2', '#4E4A44'];
const BELT = ['#5A3E26', '#4A3020', '#6A4A2A', '#3A2A1C', '#7A5A3A'];
const TZ = '#EDE6D6';

const pick = <T,>(arr: T[], u: number) => arr[Math.min(arr.length - 1, Math.floor(u * arr.length))];
const shade = (c: string, k = 0.18) => mixHex(c, '#20160E', k);

function face(seed: number, o: {old?: boolean; female?: boolean; child?: boolean} = {}): Look['face'] {
  const u = (i: number) => h01(seed, 40 + i);
  return {
    eyeShape: pick(['round', 'almond', 'deep'] as const, u(1)),
    eyeGap: 42 + Math.round(u(2) * 8),
    nose: o.child ? 'button' : pick(['dot', 'long', 'hook', 'button'] as const, u(3)),
    stache: o.female || o.child ? undefined : pick(['full', 'droop', 'thin'] as const, u(4)),
    brow: o.female ? 0.8 + u(5) * 0.1 : 0.92 + u(5) * 0.2,
    lines: !!o.old,
    blush: o.child ? 0.8 : 0.35,
    clean: !o.female && !o.child ? true : undefined,
  };
}

/** A seeded period extra for a role. `region` 'galilee' tans the skin a little and prefers basalt-country work clothes. */
export function extraFor(role: ExtraRole, seed: number, o: {region?: 'judea' | 'galilee'; hour?: string} = {}): ExtraSpec {
  const u = (i: number) => h01(seed, i);
  const female = role === 'woman' || role === 'waterCarrier' || (role === 'buyer' && u(1) < 0.55) || (role === 'mourner' && u(1) < 0.7) ||
    (role === 'vendor' && u(1) < 0.3) || (role === 'child' && u(1) < 0.5) || (role === 'pilgrim' && u(1) < 0.4) || (role === 'beggar' && u(1) < 0.15);
  const child = role === 'child';
  const old = role === 'elder' || (role === 'beggar' && u(2) < 0.6) || (!child && u(2) < 0.12);
  let skin = pick(SKINS, u(3));
  if (o.region === 'galilee' && (role === 'fisherman' || role === 'farmer' || role === 'shepherd')) skin = mixHex(skin, '#A86E40', 0.25);
  const hair = old ? pick(GREY, u(4)) : pick(HAIR, u(4));
  const heightM = child ? 1.05 + u(5) * 0.3 : female ? 1.5 + u(5) * 0.12 : 1.58 + u(5) * 0.17;   // 1st-c. adults were shorter (≈ 1.55–1.70 m)
  const build = child ? 0.85 : 0.9 + u(6) * 0.22;
  let gait: GaitName = old ? 'elder' : child ? 'brisk' : u(7) < 0.2 ? 'stroll' : u(7) > 0.85 ? 'brisk' : 'normal';
  let carry: CarryKind = 'none', load = 0;

  let look: Look;
  let headKind: ExtraSpec['far']['headKind'] = 'bare';
  if (female) {
    const tunic = pick(TUNIC_W, u(8)), mantle = pick(MANTLE_W, u(9));
    look = {skin, skinShade: shade(skin), robe: tunic, robeShade: shade(tunic), sleeves: 'normal', sleeveColor: tunic, belt: pick(BELT, u(10)),
      head: 'mantle', headColor: mantle, headShade: shade(mantle, 0.22), hair, beard: 'none', face: face(seed, {female: true, child, old})};
    headKind = 'mantle';
  } else if (role === 'fisherman' || role === 'porter' || role === 'farmer') {
    const tunic = pick(['#B8A07A', '#CDBE9E', '#9A8C76', '#A8865A', '#D8CCB0'], u(8));
    look = {...FISHERMAN, skin, skinShade: shade(skin), robe: tunic, robeShade: shade(tunic), hair, beardColor: hair,
      beard: old ? 'medium' : pick(['short', 'trimmed', 'medium'] as const, u(11)), hairStyle: 'short', face: face(seed, {old}), belt: pick(BELT, u(10))};
    if (u(12) < 0.35) { look = {...look, head: 'headcloth', headColor: pick(['#EFE6D2', '#D8CCB0', '#C9B08A'], u(13)), headShade: '#BFB294', headBand: '#4A3020', headBandFit: 'crown'}; headKind = 'headcloth'; }
  } else if (role === 'soldier') {
    look = {...ROMAN_AUXILIARY, skin, skinShade: shade(skin), face: {...ROMAN_AUXILIARY.face, eyeGap: 44 + Math.round(u(14) * 6)}};
    headKind = 'helmet';
  } else if (role === 'pharisee') {
    look = {...PHARISEE, skin, skinShade: shade(skin), face: {...(PHARISEE.face ?? {}), eyeGap: 43 + Math.round(u(14) * 6), clean: true}};
    headKind = PHARISEE.head === 'headcloth' ? 'headcloth' : 'mantle';
  } else if (role === 'scribe') {
    look = {...SCRIBE, skin, skinShade: shade(skin)};
    headKind = 'headcloth';
  } else if (role === 'priest') {
    look = {...TEMPLE_PRIEST, skin, skinShade: shade(skin)};
    headKind = 'turban';
  } else if (role === 'levite') {
    look = {...LEVITE, skin, skinShade: shade(skin)};
    headKind = LEVITE.head ? 'headcloth' : 'bare';
  } else {
    // ordinary Jewish man / elder / traveller / shepherd / vendor / buyer / pilgrim / beggar / watchman / mourner (male) / child (boy)
    const tunic = pick(TUNIC_M, u(8)), mantle = pick(MANTLE_M, u(9));
    const sunny = role === 'traveller' || role === 'shepherd' || role === 'pilgrim' || role === 'watchman' || old || u(12) < 0.3;
    look = {skin, skinShade: shade(skin), robe: tunic, robeShade: shade(tunic), sleeves: 'normal', sleeveColor: tunic, belt: pick(BELT, u(10)),
      himation: child ? undefined : mantle, tassels: child ? undefined : TZ, stripes: u(15) < 0.35 ? shade(tunic, 0.4) : undefined,
      hair, hairStyle: 'short', beard: child ? 'none' : old ? pick(['long', 'medium', 'full'] as const, u(11)) : pick(['short', 'medium', 'trimmed', 'full'] as const, u(11)),
      beardColor: hair, face: face(seed, {old, child}), feet: '#5A3A22'};
    if (sunny && !child) { look = {...look, head: 'headcloth', headColor: pick(['#EFE6D2', '#D8CCB0', '#C9B08A', '#A89878'], u(13)), headShade: '#BFB294', headBand: pick(['#4A3020', '#2A1E14', '#7A4A2A'], u(16)), headBandFit: 'crown'}; headKind = 'headcloth'; }
    if (role === 'beggar') look = {...look, robe: '#8A7A64', robeShade: '#6A5C4A', himation: undefined, tassels: undefined};
  }
  if (old) look = {...look, face: {...(look.face ?? {}), lines: true}};

  // what they carry (src/lore/06: water in jars on the head/shoulder, women; goatskins; bundles; staffs for travellers/shepherds)
  switch (role) {
    case 'waterCarrier': carry = 'jarHead'; load = 0.2; break;
    case 'porter': carry = 'sack'; load = 0.8; gait = 'burdened'; break;
    case 'shepherd': carry = 'staff'; load = 0.3; break;
    case 'traveller': case 'pilgrim': carry = u(17) < 0.6 ? 'staff' : 'bundle'; load = 0.35; break;
    case 'fisherman': carry = u(17) < 0.35 ? 'net' : u(17) < 0.6 ? 'fishBasket' : 'none'; load = carry === 'none' ? 0 : 0.4; break;
    case 'woman': carry = u(17) < 0.25 ? 'basketHead' : u(17) < 0.4 ? 'jarHead' : u(17) < 0.55 ? 'basketHip' : 'none'; load = carry === 'none' ? 0 : 0.25; break;
    case 'buyer': carry = u(17) < 0.4 ? 'basketHip' : 'none'; load = carry === 'none' ? 0 : 0.3; break;
    case 'scribe': carry = 'scroll'; load = 0.2; break;
    case 'soldier': carry = 'spear'; load = 0.5; gait = 'normal'; break;
    case 'elder': carry = u(17) < 0.5 ? 'staff' : 'none'; load = 0.3; break;
    case 'man': carry = u(17) < 0.2 ? 'bundle' : u(17) < 0.3 ? 'waterskin' : 'none'; load = carry === 'none' ? 0 : 0.3; break;
    case 'farmer': carry = u(17) < 0.5 ? 'sack' : 'none'; load = carry === 'none' ? 0 : 0.6; break;
    default: break;
  }
  if (role === 'mourner' || role === 'beggar') gait = role === 'mourner' ? 'grief' : 'weary';

  const far = {
    skin, tunic: look.robe, mantle: look.himation ?? (female ? look.headColor ?? look.robe : look.robe),
    head: headKind === 'bare' ? null : headKind === 'helmet' ? '#7A7A80' : look.headColor ?? '#D8CCB0', headKind, hair,
    beard: !female && !child && look.beard !== 'none', short: !!look.short,
  };
  return {role, look, heightM, carry, gait, load, build, female, child, far};
}

/** A whole cast for a plan: n extras with roles drawn from the plan's weights; no two share a seed. */
export function castExtras(n: number, roles: [ExtraRole, number][], seed: number, o: {region?: 'judea' | 'galilee'} = {}): ExtraSpec[] {
  const out: ExtraSpec[] = [];
  for (let i = 0; i < n; i++) {
    const u = h01(seed * 7 + 3, i);
    const tot = roles.reduce((a, [, w]) => a + w, 0);
    let x = u * tot, role: ExtraRole = roles[0]?.[0] ?? 'man';
    for (const [r, w] of roles) { if (x < w) { role = r; break; } x -= w; }
    out.push(extraFor(role, seed * 1000 + i * 17 + 5, o));
  }
  return out;
}
