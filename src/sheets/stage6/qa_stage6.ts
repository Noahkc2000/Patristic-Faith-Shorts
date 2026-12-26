/* The numbers of the six stage 6 shots (2026-12-26):  npx tsx src/sheets/stage6/qa_stage6.ts
   It prints each camera recipe's own check (stage 5) and the hand planner's notes for every held kit object.
   Numbers only: whether the picture reads is decided by looking at it (out/characters/stage6/sheets/). */
import {heldKit} from '../../props/kit/PropKit';
import {STAGE6_HELD, STAGE6_SHOTS, stage6Report, type Stage6Shot} from './WorldStage6';

let bad = 0;
for (const r of stage6Report()) {
  const S = STAGE6_SHOTS[r.shot as Stage6Shot];
  console.log(`${r.ok ? 'ok  ' : 'LOOK'} ${r.shot.padEnd(13)} ${S.place.padEnd(8)} ${S.hour.padEnd(7)} rebuilds ${S.was}`);
  for (const l of r.lines) console.log(`       ${l}`);
  if (!r.ok) bad++;
  const H = STAGE6_HELD[r.shot];
  if (H) { const hk = heldKit(H.id, H.o(S.still)); const n = hk ? hk.notes : ['no hand plan']; console.log(`       held: ${H.id} (${hk?.grip ?? 'none'})${n.length ? ': ' + n.join(' | ') : ': the planner has no remark'}`); if (!hk || n.some((x) => /past what this arm reaches|too close to the shoulder/.test(x))) bad++; }
}
console.log(bad === 0 ? `STAGE 6 SHOTS: PASS - 6 shots, every camera check ok, every held thing within reach` : `STAGE 6 SHOTS: LOOK - ${bad} thing(s) to look at`);
process.exit(bad === 0 ? 0 : 1);
