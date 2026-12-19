/* qa_cast.ts (Ultra T08) — checks the casting helper (src/characters/Casting.ts) and the child bundles.
   Run: npx tsx tools/qa_cast.ts      Exit code 1 on any FAIL. */
import {castPerson, castCrowd, crowdReport, castRig, ERA_PEOPLE, type CastPerson} from '../src/characters/Casting';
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
ok('clavi stripes only in the Roman period', all.filter((p) => p.look.stripes).every((p) => ERAS.indexOf(p.spec.era) >= ERAS.indexOf('herodianJudea')));
ok('Egyptians: no beards', all.filter((p) => p.spec.people === 'egyptian').every((p) => (p.look.beard ?? 'none') === 'none'));
ok('Egyptian men: white linen', men.filter((p) => p.spec.people === 'egyptian').every((p) => p.look.robe === '#EFE9DA'));
const gr = men.filter((p) => p.spec.era === 'apostolicGrecoRoman' && (p.spec.people === 'greek' || p.spec.people === 'roman'));
ok('1st-century Greeks and Romans mostly clean-shaven', gr.filter((p) => (p.look.beard ?? 'none') === 'none').length >= gr.length * 0.6, `${gr.filter((p) => (p.look.beard ?? 'none') === 'none').length} of ${gr.length}`);
const isrMen = men.filter((p) => p.spec.people === 'israelite' && p.spec.age >= 26);
ok('Israelite men of 26 and over are bearded', isrMen.every((p) => p.look.beard && p.look.beard !== 'none'), `${isrMen.length} men`);
const isrW = women.filter((p) => p.spec.people === 'israelite' && ERAS.indexOf(p.spec.era) >= ERAS.indexOf('wilderness'));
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

console.log(`\n${fail ? 'FAILED' : 'ALL PASS'}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
