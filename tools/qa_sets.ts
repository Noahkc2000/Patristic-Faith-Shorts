/* Self-test for the hero sets (Ultra T18): every set keeps the rules in src/engine/sets/HeroSet.tsx (five saved angles of
   three or more sizes, a reason for each, the main person in frame and at the size the angle claims, nobody off the
   floor, a card of six or more facts, period traps). No rendering.   Run: npx tsx tools/qa_sets.ts [--strict]
   Print a place's accuracy card: npx tsx tools/qa_sets.ts --card <setId>
   What the room shade does in each lamp-lit angle (numbers, no rendering): npx tsx tools/qa_sets.ts --shade */
import {HERO_SETS, checkHeroSet, roomShadeReport} from '../src/engine/sets/index';

const strict = process.argv.includes('--strict');
if (process.argv.includes('--shade')) {
  console.log('THE ROOM SHADE, place by place (switch `roomShade` on <HeroSetShot>; off by default). The set keeps this share of its brightness:\n');
  let any = 0;
  for (const def of Object.values(HERO_SETS)) {
    const rows = roomShadeReport(def); if (!rows.length) continue; any++;
    console.log(`${def.id}`);
    for (const r of rows) {
      console.log(`  ${r.angle.padEnd(10)} ${r.hour.padEnd(6)} ${String(r.flames).padStart(2)} flame${r.flames === 1 ? ' ' : 's'}  ${r.skipped ? 'not used here (the camera stands outside the room)' : `darkest ${Math.round(r.min * 100)} %, average ${Math.round(r.mean * 100)} %, brightest ${Math.round(r.max * 100)} %`}`);
      for (const w of r.warns) console.log(`             note: ${w}`);
    }
  }
  console.log(any ? '\nA dark angle is a choice, not a fault: soften it with roomShade={{amount: 0.7}} or {floor: 0.5}.' : 'no place lists its lamps');
  process.exit(0);
}
const ci = process.argv.indexOf('--card');
if (ci >= 0) {
  const def = (HERO_SETS as Record<string, (typeof HERO_SETS)[keyof typeof HERO_SETS]>)[process.argv[ci + 1]];
  if (!def) { console.log(`no hero set "${process.argv[ci + 1]}" (there are: ${Object.keys(HERO_SETS).join(', ')})`); process.exit(1); }
  console.log(`${def.name}  [${def.id}]\nHours: ${def.hours.join(', ')} (usual: ${def.hour})\n\nScenes that happen here:`);
  for (const s of def.scenes) console.log(`  - ${s}`);
  console.log('\nAngles:');
  def.angles.forEach((a, i) => console.log(`  ${i}. ${a.id}: ${a.name} (${a.size}, ${a.angle}${a.hours ? ', hours ' + a.hours.join('/') : ''})\n       ${a.why}`));
  console.log(`\nSpots: ${Object.keys(def.spots).join(', ')}${def.options ? '\nOptions: ' + JSON.stringify(def.options) : ''}\n\nFacts (A = found or written, B = good evidence, C = our reconstruction):`);
  for (const f of def.facts) console.log(`  [${f.conf}] ${f.what}\n        source: ${f.src}`);
  console.log('\nTraps (never draw these):');
  for (const s of def.traps) console.log(`  - ${s}`);
  console.log('\nChoices this set makes:');
  for (const s of def.choices) console.log(`  - ${s}`);
  process.exit(0);
}
let fail = 0, warn = 0, pass = 0;
for (const def of Object.values(HERO_SETS)) {
  const issues = checkHeroSet(def);
  const f = issues.filter((i) => i.level === 'FAIL'), w = issues.filter((i) => i.level === 'WARN');
  fail += f.length; warn += w.length; if (!f.length) pass++;
  console.log(`${f.length ? 'FAIL' : w.length ? 'WARN' : 'PASS'}  ${def.id.padEnd(16)} ${def.angles.length} angles, ${def.facts.length} facts (${def.facts.filter((x) => x.conf === 'A').length} A / ${def.facts.filter((x) => x.conf === 'B').length} B / ${def.facts.filter((x) => x.conf === 'C').length} C), ${def.traps.length} traps, hours: ${def.hours.join(' ')}`);
  for (const i of issues) console.log(`      ${i.level}  ${i.what}`);
}
console.log(`\nRESULT: ${fail || (strict && warn) ? 'FAIL' : 'PASS'} - ${Object.keys(HERO_SETS).length} sets, ${pass} without a failure, ${fail} failures, ${warn} warnings`);
process.exit(fail || (strict && warn) ? 1 : 0);
