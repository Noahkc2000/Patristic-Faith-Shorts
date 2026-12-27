// npx tsx tools/sin_sound_export.ts  ->  src/data/sin_sound.json (the sound plan of src/sin/sinSound.ts, for tools/sfx_sin.py)
// Stops when a line of a finished shot file that the plan repeats has changed (a warning only for shots 13 to 25 and 29 to 33, which
// were still being changed), when a sound would be heard before its action, under the hook sentence or in the hard silence.
import {readFileSync, writeFileSync} from 'fs';
import {DUR, HOOK_END, MIRRORS, bedShape, beds, cues, foleyReport, hush, score, steps} from '../src/sin/sinSound';
let bad = 0, warn = 0;
const no = (s: string) => { bad++; console.log(s); };
for (const {file, line, soft} of MIRRORS) if (!readFileSync(file, 'utf8').includes(line)) {
  if (soft) { warn++; console.log(`WARN, CHANGED in ${file}: "${line}" is no longer there; check the cues marked confirm`); } else no(`CHANGED in ${file}: "${line}" is no longer there; bring sinSound.ts into line`);
}
for (const c of cues) {
  if (c.t < c.at - 1e-6) no(`EARLY: ${c.id} is heard at ${c.t} before its action at ${c.at}`);
  if (c.t < HOOK_END) no(`UNDER THE HOOK: ${c.id} at ${c.t}`);
  if (c.t + (c.dur ?? 0) > hush[0] && c.t < hush[1]) no(`IN THE HARD SILENCE: ${c.id} at ${c.t}`);
}
cues.forEach((c, i) => {
  if (cues.some((d, j) => j < i && d.slot === c.slot && d.n === c.n && c.t - d.t < 0.12)) no(`TWICE: ${c.id} is the same sound within 0.12 s`);
  if (cues.filter((d) => d.t >= c.t && d.t < c.t + 1).length > 4) no(`CROWDED: more than four sounds in the second from ${c.t}`);
});
const shapes: [string, [number, number][]][] = [['bedShape', bedShape], ['score', score.shape], ...beds.filter((b) => b.shape).map((b): [string, [number, number][]] => [b.slot, b.shape!])];
for (const [n, l] of shapes) l.forEach(([t], i) => { if (!Number.isFinite(t) || (i && t < l[i - 1][0])) no(`OUT OF ORDER: ${n} point ${i} at ${t}`); });
writeFileSync('src/data/sin_sound.json', JSON.stringify({dur: DUR, hookEnd: HOOK_END, hush, cues, beds, bedShape, score}, null, 1));
console.log('footfalls', JSON.stringify(steps)); console.log(foleyReport.join('\n'));
console.log(cues.map((c) => `${c.t.toFixed(3)} ${c.id} ${c.slot}${c.n ?? ''} -${c.db}${c.confirm ? ' CONFIRM' : ''}`).join('\n'));
console.log(bad ? `SOUND PLAN: FAIL (${bad})` : `SOUND PLAN: PASS (nothing early, nothing under the hook or in the hard silence${warn ? `; ${warn} WARN` : ', shot numbers unchanged'})`);
process.exit(bad ? 1 : 0);
