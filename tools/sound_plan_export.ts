/* Export a scene sound plan to JSON for the premix (sound-design skill, 2026-12-18).
     npx tsx tools/sound_plan_export.ts livingWorld out/mastery/sound/plan.json
   The JSON holds every cue (slot, variant, frames, level rel. to the voice, pan, low-pass, reverb send, space) plus the
   per-frame dB curve of each cue (ducking, fades, Silence Rule already applied), so tools/sound_premix.py renders exactly
   what <SoundScene> plays — with pan, distance low-pass and reverb added. Add new plans to PLANS below. */
import fs from 'fs';
import path from 'path';
import {livingWorldPlan} from '../src/engine/sound/livingWorldSound';
import {foleyDemoPlan, FOLEY_FRAMES} from '../src/engine/sound/foleySound';
import {cueDbAt, describeSound, type SoundPlan} from '../src/engine/sound/planSound';
import {SPACES} from '../src/engine/sound/WorldSounds';

const ROOT = path.resolve(__dirname, '..');
const avail = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/sfx_lib/world/available.json'), 'utf8'));
const words = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/goliath_words.json'), 'utf8'));
const PLANS: Record<string, () => {plan: SoundPlan; silences: number[]; frames: number}> = {
  livingWorld: () => ({plan: livingWorldPlan(words, avail), silences: [Math.round(16.21 * 30)], frames: 720}),
  // Ultra T30: the same 20 s heard two ways (old = rhythm steps, no actions; foley = every sound from the picture's data)
  foleyDemo: () => ({plan: foleyDemoPlan('foley', words, avail).plan, silences: [], frames: FOLEY_FRAMES}),
  foleyOld: () => ({plan: foleyDemoPlan('old', words, avail).plan, silences: [], frames: FOLEY_FRAMES}),
};
const [name = 'livingWorld', out = 'out/mastery/sound/plan.json'] = process.argv.slice(2);
const {plan, silences, frames} = PLANS[name]();
const cues = plan.cues.map((c) => ({...c, db: Array.from({length: c.dur}, (_, i) => +cueDbAt(c, c.from + i, plan, silences).toFixed(2))}));
fs.mkdirSync(path.dirname(path.resolve(out)), {recursive: true});
fs.writeFileSync(out, JSON.stringify({fps: plan.fps, frames, spaces: SPACES, speech: plan.speech, silences, report: plan.report, cues}));
console.log(describeSound(plan).join('\n'));
console.log(`wrote ${out}: ${cues.length} cues`);
