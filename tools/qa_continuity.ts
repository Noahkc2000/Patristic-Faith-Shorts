/* qa_continuity.ts — check a PLANNED shot list for film-grammar continuity + the coverage budget, and/or plan the edit
   rhythm from a voice-over's word timings. T4 camera upgrade 2026-12-18 (code: src/engine/camera/; doc:
   docs/research/2026-12-18_UPGRADE/04_CAMERA.md).

   USAGE
     npx tsx tools/qa_continuity.ts plan.json                 shot list → LINE / EYELINE / JUMPCUT / DIRECTION / CAPFACE /
                                                              LEADROOM / FRONTAL / ROW / REVERENCE / LONG / BUDGET findings
     npx tsx tools/qa_continuity.ts --demo [bad|good]         run the built-in John 21 sample (bad = 2 planted mistakes)
     npx tsx tools/qa_continuity.ts plan.json --map           + a top-down ASCII blocking map per shot
     npx tsx tools/qa_continuity.ts --rhythm src/data/joseph_words.json [--profile steady|accelerate|breath-burst|pulse-hold]
                                                              [--first 2.3]   → a cut plan (times, words, size, angle, move)
     npx tsx tools/qa_continuity.ts --cuts 2.17,4.3,6.8 --dur 42   check an existing cut list against the rhythm contracts
     npx tsx tools/qa_continuity.ts --write-demo out.json     write the sample plan as JSON (a template for new plans)

   plan.json = an array of ShotEntry (src/engine/camera/Continuity.ts): {id, t0, t1, scene, cam: {pos, target, fov, roll?},
   camEnd?, actors: [{id, head: [x,y,z], gazeAt?: id|'camera'|[x,y,z], vel?, holy?, offscreen?}], subject?, tags?, move?}.
   Exit code 1 if any FAIL. */
import * as fs from 'fs';
import {ShotEntry, blockingAscii, checkContinuity} from '../src/engine/camera/Continuity';
import {RhythmProfile, Word, checkRhythm, planCuts} from '../src/engine/camera/EditRhythm';
import {DEMO_BAD, DEMO_GOOD} from '../src/engine/camera/SamplePlan';

const argv = process.argv.slice(2);
const opt = (k: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : undefined; };
const flag = (k: string) => argv.includes(k);

let exit = 0;
if (opt('--write-demo')) {
  fs.writeFileSync(opt('--write-demo')!, JSON.stringify(DEMO_GOOD, null, 1));
  console.log('wrote', opt('--write-demo'));
}
const planPath = argv.find((a) => a.endsWith('.json') && a !== opt('--rhythm') && a !== opt('--write-demo'));
let plan: ShotEntry[] | null = null;
if (flag('--demo')) plan = opt('--demo') === 'good' ? DEMO_GOOD : DEMO_BAD;
else if (planPath) plan = JSON.parse(fs.readFileSync(planPath, 'utf8'));

if (plan) {
  const {findings, analysis, budget} = checkContinuity(plan);
  console.log('SHOT LIST');
  for (const a of analysis) {
    const f = a.faces.map((x) => `${x.id}@(${(x.x * 100).toFixed(0)}%,${(x.y * 100).toFixed(0)}%)${x.inFrame ? '' : '✗'}`).join(' ');
    console.log(`  ${a.shot.padEnd(10)} ${a.len.toFixed(1).padStart(4)} s  ${a.size.padEnd(6)} ${a.angle.padEnd(8)} elev ${a.elev.toFixed(0).padStart(4)}°  yaw ${a.yaw.toFixed(0).padStart(4)}°  H ${a.H.toFixed(2)} m  ${f}`);
  }
  if (flag('--map')) for (const s of plan) console.log('\n' + blockingAscii(s));
  console.log(`\nBUDGET  shots ${budget.shots} · ASL ${budget.asl} s · CV ${budget.cv} · longest ${budget.longest} s · sizes ${budget.sizes.join('/')} · angles ${budget.angles.join('/')} · inserts ${budget.inserts} · low ${budget.low} · high ${budget.high} · POV/OTS ${budget.povOrOts} · establishing ${budget.establishing}`);
  console.log('\nRESULT');
  for (const f of findings) console.log(`  ${f.level.padEnd(4)} ${f.code.padEnd(10)} ${f.shot.padEnd(10)} ${f.msg}\n${' '.repeat(29)}→ ${f.fix}`);
  const fails = findings.filter((f) => f.level === 'FAIL').length, warns = findings.filter((f) => f.level === 'WARN').length;
  console.log(`  ${fails ? 'FAIL' : 'PASS'} — ${fails} FAIL, ${warns} WARN, ${findings.length - fails - warns} INFO`);
  if (fails) exit = 1;
}

if (opt('--rhythm')) {
  const words: Word[] = JSON.parse(fs.readFileSync(opt('--rhythm')!, 'utf8'));
  const profile = (opt('--profile') ?? 'steady') as RhythmProfile;
  const r = planCuts(words, {profile, firstCut: opt('--first') ? +opt('--first')! : undefined});
  console.log(`\nCUT PLAN (${profile}) — ${opt('--rhythm')}`);
  console.log('  sections: ' + r.sections.map((s) => `${s.type} ${s.from.toFixed(1)}–${s.to.toFixed(1)}`).join(' · '));
  for (const c of r.cuts) console.log(`  ${c.t.toFixed(2).padStart(6)} s  [${c.section.padEnd(7)}] "${c.word}"  ${c.size}/${c.angle} — ${c.move}${c.forced ? '  (FORCED: no natural break — motivate with an action)' : ''}\n${' '.repeat(12)}why: ${c.reason}`);
  for (const ic of r.inner) console.log(`  + ${ic.t.toFixed(2).padStart(5)} s  ${ic.what}`);
  console.log(`  stats: ${JSON.stringify(r.stats)}`);
}
if (opt('--cuts')) {
  const cuts = opt('--cuts')!.split(',').map(Number);
  const r = checkRhythm(cuts, +(opt('--dur') ?? cuts[cuts.length - 1] + 3));
  console.log('\nRHYTHM CHECK', JSON.stringify(r.stats));
  for (const i of r.issues) console.log('  WARN', i);
  if (!r.issues.length) console.log('  PASS');
}
if (!plan && !opt('--rhythm') && !opt('--cuts') && !opt('--write-demo')) console.log('usage: see the header of tools/qa_continuity.ts');
process.exit(exit);
