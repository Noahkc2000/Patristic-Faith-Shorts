/* <SoundScene> — plays a planSound() plan inside Remotion (sound-design skill, 2026-12-18). OPT-IN: nothing else changes.

   Two ways to hear a plan:
   1. THIS component (quick, in Studio and in every render): every cue is an <Audio> of its prepared file
      (public/sfx_lib/world/<slot>-<n>[-far].wav, all normalised to −20 LUFS by tools/sfx_prep_world.py) with a per-frame volume
      = the cue's level relative to the voice, fades, ducking under the narration, lift in pauses, the Silence Rule. Remotion has
      no pan, filter or reverb, so distance colour comes from the "-far" files; everything is centred.
   2. THE PREMIX (finals): `npx tsx tools/sound_plan_export.ts <plan> out.json` → `python tools/sound_premix.py out.json mix.wav --voice voice.mp3` (pan, LPF, reverb, dynamic voice pocket)
      renders the same cues WITH pan, distance low-pass and the place's reverb (SPACES), at full precision — then mix it with the
      voice in the master. Use one or the other for a video, never both.

   Usage:
     const plan = planSound({fps: 30, scenes, words, hookEnd: 2.1, silences: [T.pivot * 30]});
     <SoundScene plan={plan} voiceLufs={-16} silences={[T.pivot * 30]} />
   Missing files are skipped (listed once in the console), so a video never fails to render for a missing sound. */
import React from 'react';
import {Audio, Sequence, getStaticFiles, staticFile} from 'remotion';
import {cueDbAt, type SoundPlan, type SoundCue} from './planSound';
import {WORLD_DIR, WORLD_FILE_LUFS} from './WorldSounds';

export const cueFile = (c: SoundCue, far = c.far) => `${WORLD_DIR}/${c.slot}-${c.variant}${far && c.kind === 'spot' ? '-far' : ''}.wav`;

/** how many prepared variants of each slot are in public/ (pass to planSound's `available`) */
export function availableWorldSounds(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const f of getStaticFiles()) {
    const m = f.name.replace(/\\/g, '/').match(/^sfx_lib\/world\/(.+)-(\d+)\.wav$/);
    if (m) out[m[1]] = Math.max(out[m[1]] ?? 0, +m[2]);
  }
  return out;
}

let warned = false;
export const SoundScene: React.FC<{plan: SoundPlan; voiceLufs?: number; silences?: number[]; master?: number; only?: SoundCue['kind'][]}> =
  ({plan, voiceLufs = -16, silences = [], master = 0, only}) => {
  const have = React.useMemo(() => new Set(getStaticFiles().map((f) => f.name.replace(/\\/g, '/'))), []);
  const missing: string[] = [];
  const out = plan.cues.filter((c) => !only || only.includes(c.kind)).map((c) => {
    let file = cueFile(c);
    if (!have.has(file) && c.far) file = cueFile(c, false);
    if (!have.has(file)) { missing.push(file); return null; }
    const base = voiceLufs - WORLD_FILE_LUFS + master;      // the file is −20 LUFS; rel is LU relative to the voice
    return (
      <Sequence key={c.id} from={c.from} durationInFrames={Math.max(1, c.dur)} layout="none">
        <Audio src={staticFile(file)} loop={c.loop} trimBefore={c.trim || undefined}
          volume={(f) => { const db = cueDbAt(c, c.from + f, plan, silences) + base; return db < -90 ? 0 : Math.min(1, 10 ** (db / 20)); }} />
      </Sequence>
    );
  });
  if (missing.length && !warned) { warned = true; console.warn(`SoundScene: ${missing.length} cue file(s) missing — run python tools/sfx_prep_world.py (first: ${missing[0]})`); }
  return <>{out}</>;
};
