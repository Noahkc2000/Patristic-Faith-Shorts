/* qa_cast.ts (Ultra T08; the later periods added 2026-12-24) — checks the casting helper (src/characters/Casting.ts,
   src/characters/CastingLate.ts) and the child bundles.
   Run: npx tsx tools/qa_cast.ts      Exit code 1 on any FAIL.     --say = also print how honestly each later period can be drawn */
import {createHash} from 'crypto';
import {readFileSync} from 'fs';
import {castPerson, castCrowd, crowdReport, castRig, mourning, ERA_PEOPLE, CAST_PERIODS, PERIOD_PEOPLE, type CastPerson, type CastPeriod, type CastRole} from '../src/characters/Casting';
import {childProportion, measure, PROPORTIONS, personProportion} from '../src/characters/Proportions';
import {ERA_PRESETS, missingAssets, type EraKey} from '../src/lore/eraPresets';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail = '') => { if (cond) pass++; else fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); };
const ERAS = Object.keys(ERA_PRESETS) as EraKey[];
const all: CastPerson[] = [];
for (const era of ERAS) for (let i = 0; i < 60; i++) all.push(castPerson({era, sex: i % 2 ? 'f' : 'm', age: [3, 8, 13, 18, 25, 33, 41, 52, 63, 77][i % 10], seed: 1000 + i * 13 + ERAS.indexOf(era) * 997, cls: (['poor', 'common', 'wealthy', 'elite'] as const)[i % 4]}));

// 1. the same seed gives the same person
const a = castPerson({era: 'herodianJudea', sex: 'm', age: 40, seed: 77}), b = castPerson({era: 'herodianJudea', sex: 'm', age: 40, seed: 77});
ok('same seed, same person', JSON.stringify(a) === JSON.stringify(b));
// 2. twenty people per era are all different
for (const era of ['herodianJudea', 'egyptNewKingdom', 'apostolicGrecoRoman', 'persian', 'patriarchs', 'dividedKingdoms'] as EraKey[]) {
  const c = castCrowd(20, {era}, 5), r = crowdReport(c);
  ok(`20 different people: ${era}`, r.min >= 4, `closest pair differs in ${r.min} points`);
}
const faces = new Set(all.map((p) => JSON.stringify([p.look.face?.eyeShape, p.look.face?.eyeGap, p.look.face?.eyeScale, p.look.face?.brow, p.look.face?.nose, p.look.face?.long, p.headW])));
ok('no two faces share a template', faces.size >= all.length * 0.98, `${faces.size} different faces in ${all.length} people`);
// 3. era rules
const men = all.filter((p) => p.spec.sex === 'm' && p.spec.age >= 16), women = all.filter((p) => p.spec.sex === 'f' && p.spec.age >= 16), kids = all.filter((p) => p.spec.age < 16);
ok('no tassels before the wilderness (Num 15:38)', all.filter((p) => ['primeval', 'patriarchs', 'egyptNewKingdom'].includes(p.spec.era)).every((p) => !p.look.tassels));
ok('tassels only on Israelite men with a mantle', all.filter((p) => p.look.tassels).every((p) => p.spec.people === 'israelite' && p.spec.sex === 'm' && !!p.look.himation));
ok('some Israelite men do wear tassels', men.some((p) => p.look.tassels));
ok('clavi stripes only in the Roman period', all.filter((p) => p.look.stripes).every((p) => ERAS.indexOf(p.spec.era as EraKey) >= ERAS.indexOf('herodianJudea')));
ok('Egyptians: no beards', all.filter((p) => p.spec.people === 'egyptian').every((p) => (p.look.beard ?? 'none') === 'none'));
ok('Egyptian men: white linen', men.filter((p) => p.spec.people === 'egyptian').every((p) => p.look.robe === '#EFE9DA'));
const gr = men.filter((p) => p.spec.era === 'apostolicGrecoRoman' && (p.spec.people === 'greek' || p.spec.people === 'roman'));
ok('1st-century Greeks and Romans mostly clean-shaven', gr.filter((p) => (p.look.beard ?? 'none') === 'none').length >= gr.length * 0.6, `${gr.filter((p) => (p.look.beard ?? 'none') === 'none').length} of ${gr.length}`);
const isrMen = men.filter((p) => p.spec.people === 'israelite' && p.spec.age >= 26);
ok('Israelite men of 26 and over are bearded', isrMen.every((p) => p.look.beard && p.look.beard !== 'none'), `${isrMen.length} men`);
const isrW = women.filter((p) => p.spec.people === 'israelite' && ERAS.indexOf(p.spec.era as EraKey) >= ERAS.indexOf('wilderness'));
ok('Israelite women are covered in public from the wilderness on', isrW.every((p) => p.look.head === 'mantle'), `${isrW.length} women`);
ok('long shawl in the Lachish era', castPerson({era: 'dividedKingdoms', sex: 'f', age: 30, seed: 3}).look.mantleLen === 2.2);
ok('purple only on the elite', all.filter((p) => p.look.robe === '#6A3A6E').every((p) => p.spec.cls === 'elite'));
ok('the poor wear undyed cloth', all.filter((p) => p.spec.cls === 'poor' && p.spec.people === 'israelite').every((p) => { const [r, g, bl] = [1, 3, 5].map((i) => parseInt(p.look.robe.slice(i, i + 2), 16)); return Math.max(r, g, bl) - Math.min(r, g, bl) < 90; }));
// 4. children and women
ok('children: no beard, no moustache, no age lines', kids.every((p) => (p.look.beard ?? 'none') === 'none' && !p.look.face?.stache && !p.look.face?.lines));
ok('children: no mantle with tassels', kids.every((p) => !p.look.tassels));
ok('girls under 13 wear a braid', all.filter((p) => p.spec.sex === 'f' && p.spec.age < 13 && p.spec.era !== 'primeval').every((p) => p.look.hairStyle === 'braid'));
ok('women never get facial hair', all.filter((p) => p.spec.sex === 'f').every((p) => (p.look.beard ?? 'none') === 'none' && !p.look.face?.stache));
ok('elders (65+) are grey or white and lined', all.filter((p) => p.spec.age >= 65 && !(p.spec.people === 'egyptian' && p.look.hairStyle === 'bob')).every((p) => { const h = p.look.hair ?? '#000000', v = parseInt(h.slice(1, 3), 16); return v > 120 && p.look.face?.lines === true; }));
// 5. child bundles
const m = (age: number) => measure(childProportion(age));
const adultH = measure(PROPORTIONS.storybook).height, adultHeads = measure(PROPORTIONS.storybook).heads;
ok('a child of 4 is about 60 % of adult height', Math.abs(m(4).height / adultH - 0.6) < 0.01, (m(4).height / adultH).toFixed(3));
ok('a child of 12 is about 88 % of adult height', Math.abs(m(12).height / adultH - 0.88) < 0.01, (m(12).height / adultH).toFixed(3));
ok('younger children have bigger heads for their bodies', m(2).heads < m(4).heads && m(4).heads < m(8).heads && m(8).heads < m(12).heads && m(12).heads < adultHeads, [2, 4, 8, 12].map((x) => m(x).heads.toFixed(2)).join(' < ') + ' < ' + adultHeads.toFixed(2));
ok('a child\'s head is smaller than an adult\'s', m(4).headH < measure(PROPORTIONS.storybook).headH && m(4).headH > 0.6 * measure(PROPORTIONS.storybook).headH, `${Math.round(m(4).headH)} against ${Math.round(measure(PROPORTIONS.storybook).headH)}`);
ok('child bundles also work on the grown bundle', measure(childProportion(6, PROPORTIONS.grown)).heads < measure(PROPORTIONS.grown).heads);
ok('an adult with nothing asked keeps the bundle in use (old figures unchanged)', personProportion(undefined, {age: 30}) === undefined && personProportion(PROPORTIONS.grown, {}) === PROPORTIONS.grown);
// 6. castRig and the build backlog
const r = castRig(castPerson({era: 'herodianJudea', sex: 'm', age: 40, seed: 9}));
ok('castRig turns on real hair and clean facial hair', r.look.hairReal === true && r.look.face?.clean === true);
const miss = missingAssets().map((x) => x.asset.toLowerCase());
ok('missingAssets() no longer lists the child rig', !miss.some((x) => x.includes('child rig')));
ok('missingAssets() no longer lists the women\'s pack', !miss.some((x) => x.includes('women')));
ok('every era has a default people', ERAS.every((e) => !!ERA_PEOPLE[e]));

/* ---------- MOURNERS (2026-12-24): the role 'mourner' and `mourning(look)`; the evidence is src/lore/01 section 3.7 ---------- */
{
  const J = 'herodianJudea' as const, seeds = Array.from({length: 60}, (_, i) => 700 + i * 13);
  const lum3 = (c: string) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return 0.3 * r + 0.59 * g + 0.11 * b; };
  const mMen = seeds.map((s) => castPerson({era: J, sex: 'm', age: 22 + (s % 50), seed: s, role: 'mourner'}));
  const mWomen = seeds.map((s) => castPerson({era: J, sex: 'f', age: 20 + (s % 50), seed: s, role: 'mourner'}));
  const mKids = seeds.slice(0, 20).map((s) => castPerson({era: J, sex: s % 2 ? 'm' : 'f', age: 5 + (s % 8), seed: s, role: 'mourner'}));
  ok('nobody mourns unless asked to (no torn neckline, bare feet or ashes on any other person)', all.every((p) => !p.look.tornNeck && !p.look.barefoot && !p.look.ashes), `${all.length} people`);
  ok('a mourning man: the garment torn at the neck, bare feet', mMen.every((p) => p.look.tornNeck === true && p.look.barefoot === true), `${mMen.length} men`);
  const cov = mMen.filter((p) => p.look.head === 'mantle' || p.look.head === 'headcloth').length, ash = mMen.filter((p) => p.look.ashes).length;
  ok('mourning men: most cover the head, some do not; some have ashes, not all', cov >= mMen.length * 0.5 && cov < mMen.length && ash >= mMen.length * 0.2 && ash < mMen.length, `${cov} of ${mMen.length} covered, ${ash} with ashes`);
  const hid = mMen.filter((p) => ['long', 'pointed', 'forked'].includes(p.look.beard ?? 'none'));
  ok('a mourning man whose long beard hides the tear always has ashes, and his card says why', hid.length > 0 && hid.every((p) => p.look.ashes === true && p.card.some((l) => l.includes('hides the tear'))), `${hid.length} such men`);
  ok('a mourning woman: head covered, bare feet, the tear shows her under-tunic and never skin', mWomen.every((p) => p.look.head === 'mantle' && p.look.barefoot === true && p.look.tornNeck === true && !!p.look.tornUnder && p.look.tornUnder !== p.look.skinShade && p.look.tornUnder !== p.look.skin), `${mWomen.length} women`);
  ok('the under-tunic in a woman\'s tear reads against her robe', mWomen.every((p) => Math.abs(lum3(p.look.tornUnder!) - lum3(p.look.robe)) >= 28), `smallest step ${Math.min(...mWomen.map((p) => Math.abs(lum3(p.look.tornUnder!) - lum3(p.look.robe)))).toFixed(0)} of 255`);
  ok('a man\'s tear shows skin (no under-tunic is set)', mMen.every((p) => !p.look.tornUnder));
  ok('no mourner has a smile built into the mouth', [...mMen, ...mWomen, ...mKids].every((p) => p.look.face?.smile === 0));
  const wAsh = mWomen.filter((p) => p.look.ashes).length;
  ok('mourning women: ashes on some, not on all', wAsh >= mWomen.length * 0.2 && wAsh <= mWomen.length * 0.7, `${wAsh} of ${mWomen.length}`);
  ok('a mourning child: bare feet, no torn neckline, no ashes', mKids.every((p) => p.look.barefoot === true && !p.look.tornNeck && !p.look.ashes), `${mKids.length} children`);
  const lum = (c?: string) => (c ? Math.max(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))) : 255);
  const dark = [...mMen, ...mWomen].filter((p) => lum(p.look.headColor) < 0x40 || lum(p.look.robe) < 0x40);
  ok('mourners are never dressed in black', dark.length === 0, dark.length ? `${dark.length} too dark, e.g. ${dark[0].look.headColor} / ${dark[0].look.robe}` : 'darkest cloth is still a colour');
  const strip = (p: CastPerson) => { const {tornNeck, tornUnder, barefoot, ashes, head, headColor, headShade, face, ...rest} = p.look; void tornNeck; void tornUnder; void barefoot; void ashes; void head; void headColor; void headShade;
    const {smile, ...faceRest} = face ?? {}; void smile; return JSON.stringify([rest, faceRest, p.build, p.heightK, p.headW]); };
  const same = seeds.filter((s, i) => strip(mMen[i]) === strip(castPerson({era: J, sex: 'm', age: 22 + (s % 50), seed: s})) && strip(mWomen[i]) === strip(castPerson({era: J, sex: 'f', age: 20 + (s % 50), seed: s})));
  ok('a mourner is the same person as without the role: only the mourning signs, the head cloth and the built-in smile differ', same.length === seeds.length, `${same.length} of ${seeds.length} pairs`);
  ok('the casting card of a mourner names its verses and says "not black"', mMen.every((p) => p.card.some((l) => l.includes('Gen 37:34')) && p.card.some((l) => l.includes('2 Sam 15:30')) && p.card.some((l) => l.includes('not black'))));
  const base = castPerson({era: J, sex: 'm', age: 40, seed: 9}).look, veiled = castPerson({era: J, sex: 'f', age: 40, seed: 9}).look;
  const m1 = mourning(base), m2 = mourning(base, {torn: false, barefoot: false, head: false}), m3 = mourning(veiled, {torn: 'right', ashes: true}), m4 = mourning(veiled, {under: true}), m5 = mourning(veiled, {under: '#123456'});
  ok('mourning(look): torn neckline, bare feet and a covered head by default; ashes only when asked', m1.tornNeck === true && m1.barefoot === true && m1.head === 'mantle' && !m1.ashes && m1.robe === base.robe && !m1.tornUnder && m1.face?.smile === 0);
  ok('mourning(look, {under}): a woman\'s tear shows an under-tunic (a colour of ours, or the one given)', !!m4.tornUnder && m5.tornUnder === '#123456' && !mourning(veiled, {torn: false, under: true}).tornUnder);
  ok('mourning(look, {...: false}) leaves that sign off', !m2.tornNeck && !m2.barefoot && m2.head === base.head);
  ok('mourning(look) keeps a head cloth the look already has', m3.head === veiled.head && m3.headColor === veiled.headColor && m3.tornNeck === 'right' && m3.ashes === true);
  const lateM = castPerson({era: 'medieval_west', sex: 'm', age: 40, seed: 9, role: 'mourner'}), greekM = castPerson({era: 'apostolicGrecoRoman', people: 'greek', sex: 'm', age: 40, seed: 9, role: 'mourner'});
  ok('a mourner outside Israel and Judea, or after the year 500, is dressed as an ordinary person and the card says so',
    !lateM.look.tornNeck && !lateM.look.barefoot && lateM.card.some((l) => l.includes("no dress rule after the year 500")) && !greekM.look.tornNeck && greekM.card.some((l) => l.includes('not researched')));
  const funeral = castCrowd(14, {era: J, roles: ['mourner'], children: 0.1}, 5);
  ok('a crowd asked for as mourners: everyone mourns (men, women and children)', funeral.every((p) => p.spec.role === 'mourner' && p.look.barefoot === true) && funeral.filter((p) => p.spec.sex === 'm' && p.spec.age >= 16).every((p) => p.look.tornNeck === true),
    `${funeral.length} people, ${funeral.filter((p) => p.look.tornNeck).length} torn necklines`);
  ok('a crowd of mourners is still 14 different people', crowdReport(funeral).min >= 4, `closest pair differs in ${crowdReport(funeral).min} points`);
}

/* ------------------------------------------------------------------------------------------------------------------
   7. THE FIFTEEN OLDER ERAS ARE UNTOUCHED. A finished video (Cana) casts its guests with this helper, so a changed
   person there is a changed published picture. These three fingerprints were taken before the later periods were added.
   If you change an older era ON PURPOSE: look at the golden frames first (GL=angle node tools/qa_golden.mjs), then
   update the three values. */
{
  const set: CastPerson[] = [...all];
  const roles12 = ['any', 'shepherd', 'farmer', 'fisherman', 'servant', 'craftsman', 'merchant', 'traveller', 'official', 'scribe', 'widow', 'beggar'] as const;
  for (const era of ERAS) for (let i = 0; i < 24; i++) set.push(castPerson({era, sex: i % 2 ? 'f' : 'm', age: 20 + i * 2.5, seed: 5000 + i * 7, role: roles12[i % 12], indoors: i % 3 === 0, people: i % 5 === 0 ? 'african' : undefined}));
  const crowds = ERAS.map((era) => castCrowd(20, {era}, 5)).concat([castCrowd(30, {era: 'herodianJudea', women: 0.5, children: 0.2}, 11), castCrowd(12, {era: 'persian', people: 'israelite'}, 3)]);
  const h = (x: unknown) => createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
  const got = [h(set), h(crowds), h(set.slice(0, 200).map((p) => castRig(p)))].join(' ');
  ok('the fifteen older eras cast exactly the same people as before the later periods were added', got === 'db31310b70fc5fe1 8f2f9fa66d15196e 31fbbd7549ec2e45', got);
}

/* ------------------------------------------------------------------------------------------------------------------
   8. AFTER THE YEAR 500: the six later period cards (src/characters/CastingLate.ts, src/lore/eras/). */
const PERIODS = Object.keys(CAST_PERIODS) as CastPeriod[];
const ALL_ROLES: CastRole[] = ['any', 'shepherd', 'farmer', 'fisherman', 'servant', 'craftsman', 'merchant', 'traveller', 'official', 'scribe', 'widow', 'beggar', 'monk', 'nun', 'clergy', 'bishop', 'soldier'];
const CHURCH_ROLES: CastRole[] = ['monk', 'nun', 'clergy', 'bishop', 'soldier'];
const late: CastPerson[] = [];
let ln = 0, threw = '';
for (const period of PERIODS) {
  const P = CAST_PERIODS[period];
  const years = P.phases.flatMap(([y0], i) => { const y1 = i + 1 < P.phases.length ? P.phases[i + 1][0] - 1 : P.to; return [y0, Math.round((y0 + y1) / 2), y1]; });
  for (const year of years) for (const sex of ['m', 'f'] as const) for (const age of [4, 9, 14, 22, 38, 56, 72]) for (const cls of ['poor', 'common', 'wealthy', 'elite'] as const) for (const role of ALL_ROLES) for (const indoors of [false, true]) {
    try { late.push(castPerson({era: period, year, sex, age, cls, role, indoors, seed: 7000 + (ln++) * 13})); } catch (e) { threw = threw || `${period} ${year} ${sex} ${age} ${cls} ${role}: ${String(e)}`; }
  }
}
for (const order of ['benedictine', 'cistercian', 'franciscan', 'dominican'] as const) for (const year of [900, 1150, 1215, 1300, 1450]) for (const role of ['monk', 'nun'] as const)
  late.push(castPerson({era: 'medieval_west', year, sex: role === 'nun' ? 'f' : 'm', age: 40, role, order, seed: 9000 + (ln++)}));
for (const period of ['reformation', 'c18_c19', 'c20', 'today'] as const) for (const church of ['east', 'catholic', 'protestant'] as const) for (const role of ['clergy', 'bishop', 'monk'] as const)
  late.push(castPerson({era: period, sex: 'm', age: 50, role, church, seed: 9500 + (ln++)}));
const yearOf = (p: CastPerson) => p.spec.year as number, grown = (p: CastPerson) => p.spec.age >= 16;
/** dressed as an everyday person: no church role or soldier, or one the helper could not give (a child, a woman where the card has only men) */
const isLay = (p: CastPerson) => !CHURCH_ROLES.includes(p.spec.role) || p.spec.age < 16 || (p.spec.sex === 'f' && p.spec.role !== 'nun' && p.spec.role !== 'monk');
const isNun = (p: CastPerson) => p.spec.age >= 16 && p.spec.sex === 'f' && (p.spec.role === 'nun' || p.spec.role === 'monk');
const per = (period: CastPeriod) => late.filter((p) => p.spec.era === period);
const none = (name: string, bad: CastPerson[]) => ok(name, bad.length === 0, bad.length ? `${bad.length} people, first: ${bad[0].card[0]}` : `${late.length} people`);
ok('every later person can be cast (all periods, phases, ages, classes and roles)', threw === '', threw || `${late.length} people`);
none('every later person says how honestly the rig can draw them', late.filter((p) => !p.fit || !p.approx || !p.source || p.card.length < 4 || !p.card[p.card.length - 1].startsWith('FIT:')));
none('"true to the card" only when nothing is approximated', late.filter((p) => (p.fit === 'true') !== (p.approx!.length === 0)));
none('every approximation is written on the casting card', late.filter((p) => !p.approx!.every((a) => p.card.includes(`APPROX: ${a}`))));
for (const period of PERIODS) {
  const text = readFileSync(`src/lore/eras/${CAST_PERIODS[period].card}.md`, 'utf8').toLowerCase();
  const keys = [...new Set(per(period).flatMap((p) => p.source!.keys))], miss = keys.filter((k) => !text.includes(k.toLowerCase()));
  ok(`every cited rule is still in the period card: ${period}`, keys.length >= 8 && miss.length === 0, miss.length ? `not found: ${miss.join(' | ')}` : `${keys.length} words found in src/lore/eras/${CAST_PERIODS[period].card}.md`);
  // THE LETTER TOO (2026-12-24): a rule that says [A] or [B] must find its words in the card, and EVERY lettered card line that
  // holds those words must carry that same letter TODAY. So each rule's words are chosen to sit in one card line (or in lines
  // of one letter), and a rule cannot hide behind a common word. The cards' letters do change (that day 66 lines went from A
  // to B: an A came to need a dated object in hand), and a casting card must never claim more than its period card does.
  const lettered = text.split('\n').map((l) => /^\s*[-|]?\s*\[([abc])\]/.exec(l) ? {letter: /\[([abc])\]/.exec(l)![1].toUpperCase(), l} : null).filter(Boolean) as {letter: string; l: string}[];
  const cites = [...new Set(per(period).flatMap((p) => p.source!.cites))].filter((c) => c[0] === 'A' || c[0] === 'B');
  const wrong = cites.filter((c) => { const [L, k] = [c[0], c.slice(2).toLowerCase()], on = lettered.filter((x) => x.l.includes(k)); return !(on.length > 0 && on.every((x) => x.letter === L)); })
    .map((c) => { const k = c.slice(2).toLowerCase(), on = [...new Set(lettered.filter((x) => x.l.includes(k)).map((x) => x.letter))]; return `${c} (the card: ${on.length ? on.map((x) => `[${x}]`).join(' ') : 'no lettered line has this word'})`; });
  ok(`every cited rule keeps the letter its card line has today: ${period}`, wrong.length === 0, wrong.length ? wrong.join(' | ') : `${cites.length} rules marked [A] or [B], each on words that only lines of that letter hold`);
}
none('nothing of the older eras on a later person (tassels, tefillin, a kilt, priestly kit, patterned Bronze Age cloth)', late.filter((p) => p.look.tassels || p.look.tefillin || p.look.gammadia || p.look.priest || p.look.tzitz || p.look.kilt || p.look.collar || p.look.robeCollar || p.look.robePattern || p.look.melote));
none('woven shoulder bands only in Byzantium before 700', late.filter((p) => p.look.stripes && !(p.spec.era === 'byzantium' && yearOf(p) < 700)));
none('no trousers before 1700', late.filter((p) => p.look.modern && yearOf(p) < 1700));
none('1700 to 1799: trousers only on working men, never on a gentleman', late.filter((p) => p.look.modern && grown(p) && yearOf(p) >= 1700 && yearOf(p) < 1800 && isLay(p) && (p.spec.cls === 'wealthy' || p.spec.cls === 'elite' || p.spec.role === 'official' || p.spec.role === 'merchant')));
none('women in trousers only from 1970', late.filter((p) => p.spec.sex === 'f' && grown(p) && p.look.modern && yearOf(p) < 1970));
const AFTER_1500 = ['reformation', 'c18_c19', 'c20', 'today'];
none('from 1500 on no everyday man is in a long robe (a small boy and a scholar may be)', late.filter((p) => AFTER_1500.includes(p.spec.era) && p.spec.sex === 'm' && p.spec.age >= 7 && isLay(p) && p.spec.role !== 'scribe' && !p.look.modern && !p.look.short));
// today
const now = castCrowd(40, {era: 'today'}, 21);
ok('today with no year is 2026, and every such person is true to the card', now.every((p) => p.spec.year === 2026 && p.fit === 'true'), `${now.filter((p) => p.fit === 'true').length} of ${now.length}`);
none('today: everyday people wear a top and trousers (or the long loose dress of 2020 to 2022)', per('today').filter((p) => isLay(p) && !p.look.modern && !(p.spec.sex === 'f' && grown(p) && yearOf(p) >= 2020 && yearOf(p) <= 2022)));
none('today: white trainers only from 2011', per('today').filter((p) => p.look.modern?.shoes === '#EEEDE8' && yearOf(p) < 2011));
none('today: nobody everyday wears a head covering', per('today').filter((p) => isLay(p) && p.look.head && p.look.head !== 'none'));
{ const m = Array.from({length: 400}, (_, i) => castPerson({era: 'today', year: 2015, sex: 'm', age: 20 + (i % 25), seed: 12000 + i * 17})), b = m.filter((p) => (p.look.beard ?? 'none') !== 'none').length;
  ok('today, 2015: beards are common on young men, not on all of them', b >= m.length * 0.25 && b <= m.length * 0.65, `${b} of ${m.length}`); }
ok('today: a mixed crowd by default (like `crowdLook`, the present-day crowd of the finished videos)', new Set(now.map((p) => p.spec.people)).size >= 3 && PERIOD_PEOPLE.today.length >= 3, [...new Set(now.map((p) => p.spec.people))].join(', '));
// Byzantium
none('Byzantium: a woman out of doors has her hair covered', per('byzantium').filter((p) => p.spec.sex === 'f' && grown(p) && !p.spec.indoors && isLay(p) && p.look.head !== 'mantle' && p.look.head !== 'headcloth'));
const bish = per('byzantium').filter((p) => p.spec.role === 'bishop' && p.spec.sex === 'm' && grown(p));
none('Byzantium: a bishop wears the phelonion and the white band, bare-headed, bearded', bish.filter((p) => !p.look.bishop || (p.look.head && p.look.head !== 'none') || (p.look.beard ?? 'none') === 'none'));
none('Byzantium: the phelonion covered with crosses only from 1100 and only on the highest bishops', bish.filter((p) => p.look.bishopPattern === 'polystavrion' && !(yearOf(p) >= 1100 && p.spec.cls === 'elite')));
// the medieval West
const monks = per('medieval_west').filter((p) => grown(p) && p.spec.sex === 'm' && (p.spec.role === 'monk' || p.spec.role === 'nun'));
none('a Western nun before the 1960s wears white linen round the face under a dark veil', late.filter((p) => isNun(p) && (p.spec.era === 'medieval_west' || (p.spec.era === 'c20' && yearOf(p) < 1963)) && !(p.look.wimple && p.look.head === 'mantle')));
none('the wimple is only ever on a nun', late.filter((p) => p.look.wimple && !isNun(p)));
none('a Western monk or friar with his hood down has the shaved crown, and nothing that could be taken for a circlet', monks.filter((p) => p.look.head !== 'headcloth' && !(p.look.hairStyle === 'baldSides' && (p.look.head ?? 'none') === 'none')));
const lum = (c: string) => (parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11);
none('a Benedictine is in black, a Cistercian and a Dominican in pale wool, a Franciscan in grey or brown', monks.filter((p) => { const o = p.spec.order ?? 'benedictine', founded = {benedictine: 500, cistercian: 1098, franciscan: 1209, dominican: 1216}[o], real = yearOf(p) < founded ? 'benedictine' : o, l = lum(p.look.robe);
  return real === 'benedictine' ? l > 60 : real === 'franciscan' ? l < 80 || l > 150 : l < 180; }));
none('an order asked for before it existed is drawn as a Benedictine, and the card says so', monks.filter((p) => p.spec.order === 'franciscan' && yearOf(p) < 1209 && !p.card.some((l) => l.includes('begins in 1209'))));
none('the medieval West: a married woman covers her hair with linen', per('medieval_west').filter((p) => p.spec.sex === 'f' && p.spec.age >= 20 && isLay(p) && p.look.head !== 'mantle' && p.look.head !== 'headcloth'));
none('a Western bishop is a stand-in (no mitre in the rig), never passed off as true', late.filter((p) => p.spec.role === 'bishop' && p.spec.sex === 'm' && grown(p) && p.spec.era !== 'byzantium' && p.fit !== 'stand-in'));
// the Reformation to 1900
none('1500 to 1900: a grown woman out of doors has her head covered', late.filter((p) => (p.spec.era === 'reformation' || p.spec.era === 'c18_c19') && p.spec.sex === 'f' && grown(p) && isLay(p) && !p.spec.indoors && p.look.head !== 'headcloth' && p.look.head !== 'mantle'));
none('a man in a doublet, a coat or a suit is never passed off as true (the rig has no coat)', late.filter((p) => AFTER_1500.includes(p.spec.era) && p.spec.sex === 'm' && grown(p) && isLay(p) && yearOf(p) < 1950 && p.spec.role !== 'scribe' && p.fit === 'true'));
// the twentieth century
none('the 1920s: a woman has bobbed hair and a knee-length dress', per('c20').filter((p) => p.spec.sex === 'f' && grown(p) && isLay(p) && yearOf(p) >= 1920 && yearOf(p) < 1930 && !(p.look.hairStyle === 'bob' && p.look.short)));
// everyone
none('later children: no beard, no moustache, no age lines', late.filter((p) => p.spec.age < 16 && ((p.look.beard ?? 'none') !== 'none' || p.look.face?.stache || p.look.face?.lines)));
none('later women never get facial hair', late.filter((p) => p.spec.sex === 'f' && ((p.look.beard ?? 'none') !== 'none' || p.look.face?.stache)));
// (the 1870s and the 2010s are left out of the second half: those cards ask for full beards on young men)
none('no later man under 19 has a beard; before 1700 no everyday man under 30 has a big one', late.filter((p) => p.spec.sex === 'm' && ((p.spec.age < 19 && (p.look.beard ?? 'none') !== 'none') || (p.spec.age < 30 && yearOf(p) < 1700 && isLay(p) && p.spec.role !== 'scribe' && ['medium', 'full', 'long', 'forked', 'pointed'].includes(p.look.beard ?? 'none')))));
none('later elders (65+) are grey or white and lined', late.filter((p) => p.spec.age >= 65 && !(parseInt((p.look.hair ?? '#000000').slice(1, 3), 16) > 120 && p.look.face?.lines === true)));
none('later girls keep their hair (a braid or loose), boys are not given a woman\'s hair', late.filter((p) => p.spec.age < 16 && (p.spec.sex === 'f' ? !['braid', 'womanLong'].includes(p.look.hairStyle ?? '') : ['braid', 'womanLong', 'bun'].includes(p.look.hairStyle ?? ''))));
for (const [era, year] of [['today', 2026], ['byzantium', 600], ['medieval_west', 1350], ['c18_c19', 1816]] as const) {
  const r = crowdReport(castCrowd(20, {era, year}, 5));
  ok(`20 different people: ${era} ${year}`, r.min >= 4, `closest pair differs in ${r.min} points`);
}
{ const a1 = castPerson({era: 'today', sex: 'f', age: 34, seed: 7}), b1 = castPerson({era: 'today', sex: 'f', age: 34, seed: 7});
  ok('same seed, same person (later periods)', JSON.stringify(a1) === JSON.stringify(b1));
  const out = castPerson({era: 'medieval_west', year: 1600, sex: 'm', age: 30, seed: 3});
  ok('a year outside the card is drawn at the card\'s edge, and the casting card says so', out.spec.year === 1500 && out.card.some((l) => l.includes('outside this card')));
  const old1 = castPerson({era: 'herodianJudea', sex: 'm', age: 40, seed: 77, role: 'monk'});
  ok('a later-period role in an older era is dressed as an ordinary person, and the card says so', !old1.fit && old1.card.some((l) => l.includes('no dress rule before the year 500'))); }
// how honest is each period? (printed with --say; the share of stand-ins is the list of garments still to build)
const share = (xs: CastPerson[], f: string) => Math.round(100 * xs.filter((p) => p.fit === f).length / Math.max(1, xs.length));
const layOf = (period: CastPeriod) => per(period).filter((p) => isLay(p));
ok('Byzantium and today (2022 on) need no stand-in for everyday people', share(layOf('byzantium'), 'stand-in') === 0 && share(layOf('today'), 'stand-in') === 0);
if (process.argv.includes('--say')) {
  console.log('\nHOW HONESTLY EACH LATER PERIOD CAN BE DRAWN (everyday people, every phase, age and class)');
  for (const period of PERIODS) { const l = layOf(period); console.log(`  ${period.padEnd(14)} true ${String(share(l, 'true')).padStart(3)} %   near ${String(share(l, 'near')).padStart(3)} %   stand-in ${String(share(l, 'stand-in')).padStart(3)} %`); }
  const count = new Map<string, number>(); for (const p of late) for (const a of p.approx ?? []) count.set(a, (count.get(a) ?? 0) + 1);
  console.log('\nWHAT THE RIG LACKS MOST OFTEN (each line = one thing to build before such a person comes close to the camera)');
  for (const [a, n] of [...count.entries()].sort((x, y) => y[1] - x[1]).slice(0, 14)) console.log(`  ${String(n).padStart(6)}  ${a}`);
}

console.log(`\n${fail ? 'FAILED' : 'ALL PASS'}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
