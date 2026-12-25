// npx tsx tools/baptism_sound_export.ts  ->  src/data/baptism_sound.json (the sound plan of src/baptism/baptismSound.ts, for tools/sfx_baptism.py)
// Stops when a line of the shot files that the plan repeats has changed, or when a sound would be heard before its action.
import {readFileSync, writeFileSync} from 'fs';
import {DUR, HOOK_END, MIRRORS, bedShape, beds, cues, foleyReport, score, steps, wingBeats} from '../src/baptism/baptismSound';
let bad = 0;
for (const [f, s] of MIRRORS) if (!readFileSync(f, 'utf8').includes(s)) { bad++; console.log(`CHANGED in ${f}: "${s}" is no longer there; bring baptismSound.ts into line`); }
for (const c of cues) if (c.t < c.at - 1e-6) { bad++; console.log(`EARLY: ${c.id} is heard at ${c.t} before its action at ${c.at}`); }
for (const c of cues) if (c.t < HOOK_END && c.id !== 'pour') { bad++; console.log(`UNDER THE HOOK: ${c.id} at ${c.t}`); }
for (const [n, l] of [['bedShape', bedShape], ['score', score.shape]] as const) l.forEach(([t], i) => { if (!Number.isFinite(t) || (i && t < l[i - 1][0])) { bad++; console.log(`OUT OF ORDER: ${n} point ${i} at ${t}`); } });
writeFileSync('src/data/baptism_sound.json', JSON.stringify({dur: DUR, hookEnd: HOOK_END, cues, beds, bedShape, score}, null, 1));
console.log('footfalls', JSON.stringify(steps), 'wings', JSON.stringify(wingBeats)); console.log(foleyReport.join('\n'));
console.log(cues.map((c) => `${c.t.toFixed(3)} ${c.id} ${c.slot}${c.n ?? ''} -${c.db}`).join('\n'));
console.log(bad ? `SOUND PLAN: FAIL (${bad})` : 'SOUND PLAN: PASS (nothing early, nothing but the pour under the hook, shot numbers unchanged)');
process.exit(bad ? 1 : 0);
