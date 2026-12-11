/* Pose check (section H2): every pose this video uses, for every character build; flags a shoulder raised past 60° sideways
   outside a tagged big gesture, any elbow pointing up, and any prop that floats instead of being parented to a hand.
   Usage: npx tsx tools/qa_pose.ts src/moral/MoralV2Scenes.tsx */
import {readFileSync} from 'fs';
import {poseArmsReport, Pose} from '../src/characters/Person';

const file = process.argv[2];
const src = readFileSync(file, 'utf8');
const poses = new Set<string>();
for (const m of src.matchAll(/pose="(\w+)"/g)) poses.add(m[1]);
for (const m of src.matchAll(/\[[^\]]*?, '(\w+)'\]/g)) poses.add(m[1]);
const known = ['idle', 'talking', 'pointing', 'scroll', 'writing', 'praying', 'carry', 'staff', 'reins', 'armsUp', 'baptize', 'book', 'hold', 'spear', 'tambourine', 'blessing', 'orans', 'outstretch', 'reach', 'grief', 'cross', 'chop', 'shrug', 'teach'];
let ok = true;
console.log('H2 pose check (shoulder ≤ 60° outside big gestures, elbows never up):');
for (const p of [...poses].filter((x) => known.includes(x)).sort()) {
  for (const build of [0.84, 0.88, 1]) {
    for (const t of [0, 0.7, 1.4, 2.1]) {
      for (const r of poseArmsReport(p as Pose, build, t, 3)) {
        const bad = !r.big && (r.abduction > 60 || r.elbowUp); // tagged big gestures (arms raised, opened wide) may lift the elbow
        if (bad) { ok = false; console.log(`   FAIL ${p} (build ${build}) ${r.side}: shoulder ${r.abduction}°${r.elbowUp ? ', elbow up' : ''}`); }
      }
    }
  }
  const rep = poseArmsReport(p as Pose, 1, 0, 3);
  console.log(`   ${p.padEnd(10)} shoulders L ${rep[0].abduction}° / R ${rep[1].abduction}°${rep[0].big ? '  (tagged big gesture)' : ''}`);
  if (p === 'idle' && (rep[0].abduction > 15 || rep[1].abduction > 15)) { ok = false; console.log('   FAIL idle: rest pose must keep upper arms within 5–15° of the body'); }
}
// a set's `extra={(cl) => [ … ]}` (extra CHARACTERS for a 3D view) is not the rig's legacy hand-prop `extra`
const floating = (src.match(/extra=\{(?!\s*\(\w+\)\s*=>\s*\[)/g) ?? []).length;
console.log(`   props drawn with the old free-floating 'extra' instead of being held in a hand: ${floating}`);
if (floating) ok = false;
console.log(ok ? 'POSE QA: PASS' : 'POSE QA: FAIL');
process.exit(ok ? 0 : 1);
