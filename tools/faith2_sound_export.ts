// npx tsx tools/faith2_sound_export.ts  ->  src/data/faith2_sound.json (the sound plan of src/faith2/faith2Sound.ts, for tools/sfx_faith2.py)
// Stops when a sound would be heard before its action, under the hook sentence or in the hard silence.
import {writeFileSync} from 'fs';
import {DUR, HOOK_END, bedShape, beds, cues, dropped, hush, score} from '../src/faith2/faith2Sound';
let bad = 0;
const no = (s: string) => { bad++; console.log(s); };
for (const d of dropped) console.log('NOT CARRIED OVER: ' + d);
for (const c of cues) {
  if (c.t < c.at - 1e-6) no(`EARLY: ${c.id} is heard at ${c.t} before its action at ${c.at}`);
  if (c.t < HOOK_END) no(`UNDER THE HOOK: ${c.id} at ${c.t}`);
  if (c.t + (c.dur ?? 0) > hush[0] && c.t < hush[1]) no(`IN THE HARD SILENCE: ${c.id} at ${c.t}`);
}
cues.forEach((c, i) => {
  if (cues.some((d, j) => j < i && d.slot === c.slot && d.n === c.n && c.t - d.t < 0.12)) no(`TWICE: ${c.id} is the same sound within 0.12 s`);
  if (cues.filter((d) => d.t >= c.t && d.t < c.t + 1).length > 4) no(`CROWDED: more than four sounds in the second from ${c.t}`);
});
for (const b of beds) { if (b.from < HOOK_END) no(`A BED UNDER THE HOOK: ${b.what}`); if (!(b.to > b.from)) no(`EMPTY BED: ${b.what} ${b.from} to ${b.to}`); if (b.to > hush[0] + 1e-6 && b.from < hush[1] - 1e-6) no(`A BED IN THE HARD SILENCE: ${b.what}`); }
for (const g of score.segs) { if (g.v0 < HOOK_END) no(`MUSIC UNDER THE HOOK: a piece starts at ${g.v0}`); if (g.v1 > hush[0] + 1e-6 && g.v0 < hush[1] - 1e-6) no(`MUSIC IN THE HARD SILENCE: ${g.v0} to ${g.v1}`); if (g.T0 < 0) no(`MUSIC BEFORE THE PIECE STARTS: T0 ${g.T0}`); }
const shapes: [string, [number, number][]][] = [['bedShape', bedShape], ['score', score.shape], ...beds.filter((b) => b.shape).map((b): [string, [number, number][]] => [b.slot, b.shape!])];
for (const [n, l] of shapes) l.forEach(([t], i) => { if (!Number.isFinite(t) || (i && t < l[i - 1][0])) no(`OUT OF ORDER: ${n} point ${i} at ${t}`); });
writeFileSync('src/data/faith2_sound.json', JSON.stringify({dur: DUR, hookEnd: HOOK_END, hush, cues, beds, bedShape, score}, null, 1));
console.log(cues.map((c) => `${c.t.toFixed(3)} ${c.id} ${c.slot}${c.n ?? ''} -${c.db}`).join('\n'));
console.log(`hush ${hush[0].toFixed(2)} to ${hush[1].toFixed(2)}; music ${score.segs.map((g) => `${g.v0.toFixed(1)}-${g.v1.toFixed(1)}@${g.T0.toFixed(1)}${g.mix[0]}`).join(' ')}`);
console.log(bad ? `SOUND PLAN: FAIL (${bad})` : 'SOUND PLAN: PASS (nothing early, nothing under the hook sentence or in the hard silence)');
process.exit(bad ? 1 : 0);
