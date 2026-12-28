// npx tsx tools/faith_sound_export.ts  ->  src/data/faith_sound.json (the sound plan of src/faith/faithSound.ts, for tools/sfx_faith.py)
// Stops when a sound would be heard before its action, under the first sentence or in the hard silence; warns when a line of a shot file
// that the plan repeats has changed.
import {readFileSync, writeFileSync} from 'fs';
import {DUR, HOOK_END, MIRRORS, bedShape, beds, cues, hush, score} from '../src/faith/faithSound';
let bad = 0, warn = 0;
const no = (s: string) => { bad++; console.log(s); };
for (const {file, line} of MIRRORS) if (!readFileSync(file, 'utf8').includes(line)) { warn++; console.log(`WARN, CHANGED in ${file}: "${line}" is no longer there; look at its cue again`); }
for (const c of cues) {
  if (c.t < c.at - 1e-6) no(`EARLY: ${c.id} is heard at ${c.t} before its action at ${c.at}`);
  if (c.t < HOOK_END) no(`UNDER THE HOOK: ${c.id} at ${c.t}`);
  if (c.t + (c.dur ?? 0) > hush[0] && c.t < hush[1]) no(`IN THE HARD SILENCE: ${c.id} at ${c.t}`);
}
cues.forEach((c, i) => {
  if (cues.some((d, j) => j < i && d.slot === c.slot && d.n === c.n && c.t - d.t < 0.12)) no(`TWICE: ${c.id} is the same sound within 0.12 s`);
  if (cues.filter((d) => d.t >= c.t && d.t < c.t + 1).length > 4) no(`CROWDED: more than four sounds in the second from ${c.t}`);
});
for (const g of score.segs) { if (g.v0 < HOOK_END) no(`MUSIC UNDER THE HOOK: a piece starts at ${g.v0}`); if (g.v1 > hush[0] + 1e-6 && g.v0 < hush[1] - 1e-6) no(`MUSIC IN THE HARD SILENCE: ${g.v0} to ${g.v1}`); }
const shapes: [string, [number, number][]][] = [['bedShape', bedShape], ['score', score.shape], ...beds.filter((b) => b.shape).map((b): [string, [number, number][]] => [b.slot, b.shape!])];
for (const [n, l] of shapes) l.forEach(([t], i) => { if (!Number.isFinite(t) || (i && t < l[i - 1][0])) no(`OUT OF ORDER: ${n} point ${i} at ${t}`); });
writeFileSync('src/data/faith_sound.json', JSON.stringify({dur: DUR, hookEnd: HOOK_END, hush, cues, beds, bedShape, score}, null, 1));
console.log(cues.map((c) => `${c.t.toFixed(3)} ${c.id} ${c.slot}${c.n ?? ''} -${c.db}`).join('\n'));
console.log(bad ? `SOUND PLAN: FAIL (${bad})` : `SOUND PLAN: PASS (nothing early, nothing under the first sentence or in the hard silence; ${warn} WARN)`);
process.exit(bad ? 1 : 0);
