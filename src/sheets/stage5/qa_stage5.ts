/* qa_stage5 (stage 5, the camera): every proof clip's recipe checks itself against the test hallway's walls and columns.
   Run: npx tsx src/sheets/stage5/qa_stage5.ts [--say]      Exit 1 when a recipe FAILS. Numbers only: it never looks at a picture. */
import {stage5Report} from './CameraStage5';

const say = process.argv.includes('--say');
let fails = 0, warns = 0;
for (const r of stage5Report()) {
  const f = r.issues.filter((i) => i.level === 'FAIL'), w = r.issues.filter((i) => i.level === 'WARN');
  fails += f.length; warns += w.length;
  const s = r.stats;
  console.log(`${f.length ? 'FAIL' : w.length ? 'WARN' : 'ok  '}  ${r.clip.padEnd(14)} ${r.note.move.padEnd(14)} top ${s.top.toFixed(2)} m/s, travel ${s.travel.toFixed(1)} m, ${s.elev[0] > s.elev[1] ? 'the body is not measured in this kind of move (by eye)' : `seen from ${s.elev[0].toFixed(0)}..${s.elev[1].toFixed(0)} deg, eyes y ${s.headY[0].toFixed(0)}..${s.headY[1].toFixed(0)}, x ${s.headX[0].toFixed(0)}..${s.headX[1].toFixed(0)}, feet y ${s.feetY[0].toFixed(0)}..${s.feetY[1].toFixed(0)}`}, parallax ${s.parallax ? s.parallax.verdict : "n/a"}`);
  for (const i of [...f, ...w]) console.log(`        ${i.level}  ${i.what}`);
  if (say) { console.log(`        why: ${r.note.why}`); for (const l of r.lines) console.log(`        ${l}`); }
}
console.log(`qa_stage5: ${fails ? 'FAIL' : 'PASS'}: ${stage5Report().length} clips, ${fails} FAIL, ${warns} WARN`);
process.exit(fails ? 1 : 0);
