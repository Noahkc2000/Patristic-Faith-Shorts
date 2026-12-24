---
name: sound-design
description: Christian channel — the WORLD SOUND of every place, so viewers feel they are standing in the scene and still hear every word of the narrator (owner 2026-12-18 "perfect the sounds … learn how to professionally add sounds and what to do with them at the appropriate times especially for a christian channel … engaged, entertained, and present"). Place beds by place + hour, walla for crowds, footsteps synced to the drawn feet, animals and birds that call only in narration pauses, boats, fire, distance (level, low-pass, reverb, pan), J/L cuts between places, Murch's 2½ rule, a dynamic voice pocket, the phone-speaker check and the sound library (5,000+ indexed legal files, what is missing and where to get it legally). Load it whenever you plan, build, mix or QA the sound of a scene with a PLACE in it (market, street, shore, lake, village, field, Temple court, garden, tomb, interior), whenever the living-world kit adds extras/animals/boats, whenever you need a sound file ("find a donkey bray"), and whenever the owner says sound, ambience, atmosphere, immersive, present, footsteps, crowd noise, birds, too busy, can't hear the voice, phone. Works WITH viral-polish (whooshes, pops, music bed) and channel-growth (score carving, signature sounds); the Christian rules still win.
---

# Sound design — "put the viewer IN the place" (owner, 2026-12-18)

The aim is a viewer who feels present in the scene, holding a phone, and who still understands every word Marcus says.
`viral-polish` covers the transitions (whoosh, pop, music bed) and `channel-growth` covers the score and the signature sound.
**This skill covers the WORLD:** the place, the people in it, animals, water, fire and distance.

Research and measurements: `docs/research/MASTERY_2026-12/05_SOUND.md`.

## The 9 rules (DOCTRINE_CHRISTIAN.md has the reasons)
1. **The voice is the sermon.**
   - Nothing under the hook sentence but the voice: the world starts at `hookEnd`. The only exception is the inaudible −38 LU room-tone floor.
   - No sub-bass hits or risers on reveals.
   - The narrator is never reverbed and never time-stretched.
2. **Place first.** Every shot gets the bed of its place + hour (`SOUNDSCAPES`, 24 kinds). Effects only for what is seen, or for life that belongs just off-screen.
   - A book on screen (owner, 2026-12-02): A soft page-turn sound on each turn.
3. **Murch 2½.** Per kind (feet / calls / things / actions): 2 streams at full level, the 3rd at −6 dB, the rest fold into the bed. At most 5 spot streams at once.
4. **Distance is true.** −6 dB per doubling, the highs close with distance, reverb grows with distance, pan ±0.5 at most, and ONE space per shot.
5. **Calls only in pauses.** A bray, bleat, bark or bird moves into a narration pause ≥ 0.45 s within ±3 s, or it is dropped.
6. **J/L cuts.** The new place is heard 10 frames before its picture; the old place trails 8 frames.
7. **Never digital silence.** A room-tone floor at −38 LU plays everywhere, including inside the Silence Rule dip.
8. **Levels vs the voice (−16 LUFS):**
   - beds −19 LU under speech, +6 dB in pauses ≥ 0.5 s
   - walla 4 dB lower, ducked a further −6
   - spots by distance
   - master −14 LUFS, TP ≤ −1 dBTP
9. **Phone first.** `qa_phone_mix.py` must PASS; any WARN word is checked by ear.

## Workflow (every video with a place in it)
1. **Plan:** describe each shot as a `SoundSceneInput`:
   - place, hour, density (from `planDensity`)
   - walkers / groups / animals / boats / birds / fires
   - `actions` = the visible story actions
   Then `planSound({fps, scenes, words, hookEnd, silences, available})`. Read `describeSound(plan)`:
   - footfalls vs events per minute (the 8–12/min budget counts EVENTS)
   - dropped calls
   - gaps
2. **Preview:** put `<SoundScene plan={plan} silences={…}/>` in the composition (Remotion plays it; levels match the premix within 0.1 LU). The `SoundPlannerTest` comp shows a cue map.
3. **Final:**
   - `npx tsx tools/sound_plan_export.ts <planModule> out/<v>/plan.json`
   - `python tools/sound_premix.py out/<v>/plan.json out/<v>/world.wav --stems out/<v>/stems --voice <voice.mp3>` (pan, LPF, reverb per space, dynamic voice pocket)
   - `python tools/sound_mix_master.py <voice> world.wav plan.json final.wav --prefix <v>`, or feed `world.wav` to the channel's usual master as the effects stem
4. **QA:**
   - `python tools/qa_audio.py final.wav <v>`
   - `python tools/qa_phone_mix.py final.wav <v> --words src/data/<v>_words.json --png phone.png`, then LOOK at the plot
   - `npx tsx tools/qa_sound_sync.ts` (footfalls on the planted frame)
   - a spectrogram (`ffmpeg … showspectrumpic`): nothing big below 90 Hz, a visible 1–3 kHz pocket under speech
5. **Missing sound:** `python tools/sfx_find.py "<words>" --lic cc0 mixkit filmcow` (add `--oneshot` / `--ambience`, `--max-dur`). Add the pick to `tools/sfx_world_picks.json`, then run `python tools/sfx_prep_world.py --only <slot>`.

## Code example (one scene)
```tsx
import {planSound, hoofTimes, describeSound} from '../engine/sound/planSound';
import {SoundScene, availableWorldSounds} from '../engine/sound/SoundScene';
const plan = planSound({
  fps: 30, words: WORDS, hookEnd: T.hookEnd, silences: [Math.round(T.pivot * 30)], available: availableWorldSounds(),
  scenes: [{
    id: 'well', from: 0, to: 240, place: 'well', hour: 'morning', density: WELL_DENSITY, surface: 'stone',
    walkers: WELL_WALKERS,                                   // the SAME planCrossers() objects the picture draws
    groups: [{id: 'women', centre: [1.2, 7.5], n: 3}],
    animals: [{id: 'donkey', kind: 'donkey', at: (t) => [-3 + 0.9 * t, 9], steps: hoofTimes(0, 8, {hz: 1.05, seed: 3}), calls: 1}],
    actions: [{t: T.drawsWater, slot: 'rope.creak', at: [0.4, 6]}],   // the visible story action
    focus: [0.4, 6],
  }],
});
// console.log(describeSound(plan)) — read the report; then, in the composition, beside the narrator's <Audio>:
<SoundScene plan={plan} silences={[Math.round(T.pivot * 30)]} />
```

## Automatic foley (Ultra T30, 2026-12-20): no action sound is typed in as a time

A sound welded to its picture event reads as ONE event (Chion: synchresis). So the time comes from the picture's own data:

| The picture is drawn from | The sound comes from (`src/engine/sound/Foley.ts`) |
|---|---|
| a planned walk (`planRoute`) | `stepsFromRoute(route)` → `people[].steps` (+ `surfaceOnRoute` for stairs) |
| a planned animal walk (`planQuad`) | `hoofsFromQuad(quadRoute)` → `animals[].steps` |
| a planned touch (`giveJar`, `openDoor`, `pullRope`…) | `actionsFromTouch(touch, {t0, thing})` |
| a baked physics scene | `actionsFromBake(bake, {t0})` |
| a pour, a door, a moving body | `actionsFromPour`, `actionsFromDoor`, `clothFromMotion` |

Merge them with `foleyActions(sources, {hookEnd, perMin: 12, dur})`, pass `.actions` into the scene, read `.report`.
It refuses deep thuds, keeps the hook sentence clear, never repeats a sound inside 0.12 s and caps four a second.
A sound is never early (people notice early sound about three times sooner than late sound).

Before delivery: write the stems (`sound_premix.py ... --stems <folder of world.wav>/stems`), mix, then
`qa_all.py --final` runs the phone check by itself. A phone check with silent stems FAILS (it used to pass at "101 dB").
A re-mix of an old video is judged blind and at equal loudness: `python tools/ab_sound.py OLD NEW --out out/ab/<video>`.
Self-test `npx tsx tools/qa_foley.ts`. Guide and limits: docs/research/ULTRA_2026-12/30_SOUND_R2.md.

## References
- `references/DOCTRINE_CHRISTIAN.md` — why each rule, sacred scenes (Gethsemane, Golgotha, the tomb, Pentecost), what never to do.
- `references/LAYERING_AND_PERSPECTIVE.md` — the layers, Murch 2½, distance maths, spaces, J/L cuts, foley sync.
- `references/PLACE_SOUNDSCAPES.md` — all 24 places: beds, hour changes, spots, space, walla, notes.
- `references/MIX_AND_PHONE.md` — level map, ducking, voice pocket, phone model, the checks and how to fix each failure.
- `references/LIBRARY.md` — what is on disk, licences, slots and their files, gaps and where to get them legally.

## Never
- Sounds under the hook sentence (other than the inaudible floor).
- Crowd walla louder than −19 LU, or walla left up under a soft last word.
- A call (bray, bark, bird) on top of a spoken word.
- Reverb on Marcus.
- Two places' beds overlapping for more than the J/L frames.
- A sound for something that isn't there.
- Sub-bass booms.
- Any non-commercial (BBC RemArc), ripped or unclear-licence file.
- Sonniss files shared, published or fed to AI.
- Raw audio committed to git.
