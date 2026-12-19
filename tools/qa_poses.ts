/* STORY POSE SELF-TEST (Ultra T14): every key of every story pose - hands within the rig's reach, hands off the face,
   timing inside the craft ranges, holy rules, no hand jump, no twins, a hand clear of the body.   npx tsx tools/qa_poses.ts */
import {auditPoses, STORY_POSES, keysOf} from '../src/engine/acting/StoryPoses';
import * as fs from 'fs';
import {checkHero, heroBeats, MAGI_HERO, MAGI_PUBLISHED} from '../src/engine/acting/HeroMoment';
// --list <file>: the sheet order with each pose's flags, for the silhouette test (tools/qa_silhouette.py)
const li = process.argv.indexOf('--list');
if (li > 0) {
  const holy = process.argv.includes('--holy');
  const list = STORY_POSES.filter((p) => (holy ? keysOf(p, true)?.pose === p : true)).map((p) => ({id: p.id, title: p.title, symmetric: !!p.symmetric, handsOnBody: !!p.handsOnBody, quiet: !!p.quiet || (holy && typeof p.holy === 'object' && 'quiet' in p.holy && !!p.holy.quiet), partner: !!p.partner, things: !!p.props}));
  fs.writeFileSync(process.argv[li + 1], JSON.stringify([{id: 'atRest', title: 'at rest', symmetric: true, handsOnBody: true, quiet: false, partner: false, things: false}, ...list], null, 1));
  console.log(`wrote ${list.length + 1} entries`); process.exit(0);
}
// --hero: check the worked hero moment's plan against the recipe (HeroMoment.ts checkHero)
if (process.argv.includes('--hero')) {
  const fh = checkHero(MAGI_HERO), b = heroBeats(MAGI_HERO);
  console.log(`hero moment (the wise men kneel): ${b.len} frames = set-up ${b.setup} + action ${b.action} + settle ${b.settle} + held ${b.held}`);
  for (const x of fh) console.log(`${x.lvl.padEnd(5)} ${x.what}`);
  // proof that the check bites: the same shot as published, read from its code
  const fo = checkHero(MAGI_PUBLISHED), nOld = fo.filter((x) => x.lvl === 'FAIL').length;
  console.log(`\nthe same shot as published, judged as a hero moment: ${nOld} FAIL (it was never built as one; this proves the check bites)`);
  for (const x of fo) console.log(`   ${x.lvl.padEnd(5)} ${x.what}`);
  const nf = fh.filter((x) => x.lvl === 'FAIL').length;
  console.log(`\nRESULT: ${nf || !nOld ? 'FAIL' : 'PASS'} - ${nf} fail, ${fh.length - nf} warn`); process.exit(nf || !nOld ? 1 : 0);
}
const f = auditPoses();
const holyOk = STORY_POSES.filter((p) => keysOf(p, true)).length;
for (const x of f) console.log(`${x.lvl.padEnd(5)} ${x.id.padEnd(18)} ${x.what}`);
const fail = f.filter((x) => x.lvl === 'FAIL').length, warn = f.length - fail;
console.log(`\n${STORY_POSES.length} story poses, ${holyOk} have a version for holy figures`);
console.log(`RESULT: ${fail ? 'FAIL' : 'PASS'} - ${fail} fail, ${warn} warn`);
process.exit(fail ? 1 : 0);
