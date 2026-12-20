/* The numbers behind the Forgive king rebuild (Ultra T34): the hero moment, the one spectacle and the planned walk.
   npx tsx tools/qa_king_rebuild.ts */
import {KR, KR_FRAMES, KING_HERO, KING_SPECTACLE, kingRebuildChecks} from '../src/forgive/v11/KingRebuild';
const c = kingRebuildChecks(); let fails = 0;
console.log('cuts (s):', Object.entries(KR).map(([k, v]) => `${k} ${v.toFixed(2)}`).join('  '), ` frames ${KR_FRAMES}`);
console.log('walk:', JSON.stringify(c.walk, (_, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
console.log('hero:', JSON.stringify(KING_HERO, (_, v) => (typeof v === 'number' ? +v.toFixed(2) : v)));
for (const h of c.hero) { if (h.lvl === 'FAIL') fails++; console.log(`  ${h.lvl} ${h.what}`); }
if (!c.hero.length) console.log('  hero moment: PASS, no findings');
console.log('spectacle:', KING_SPECTACLE.kind, 'peak', KING_SPECTACLE.at.toFixed(2), 'turn', (KING_SPECTACLE.turn ?? 0).toFixed(2), 'hold', (KING_SPECTACLE.hold ?? 0).toFixed(2));
for (const s of c.spectacle) { if (s.level === 'FAIL') fails++; console.log(`  ${s.level} ${s.rule}: ${s.what}`); }
if (!c.spectacle.length) console.log('  spectacle: PASS, no findings');
if (c.walk.starts > c.walk.cutToHall) { fails++; console.log('  FAIL the walk starts after the cut into the hall: he would stand still first'); }
if (c.walk.stops < c.walk.cutToFace + 0.3) { fails++; console.log('  FAIL he has stopped before his face is shown: the stop must be SEEN'); }
console.log(fails ? `KING REBUILD: FAIL (${fails})` : 'KING REBUILD: PASS');
process.exit(fails ? 1 : 0);
