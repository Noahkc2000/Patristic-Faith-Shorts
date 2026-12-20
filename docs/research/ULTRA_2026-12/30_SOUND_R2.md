# Task 30: sound, round two (2026-12-20)

**In one line:** the sound of every visible action is now read from the same data the picture is drawn from, the phone
speaker check is in the final gate and can no longer pass on an empty file, and there is a fair blind test the owner can
run on his own phone. The blind test itself has NOT been done: I cannot listen.

## 1. What was wrong

- The sound planner (task "Mastery", `planSound`) already knew the PLACE (beds, far voices, birds) and could play steps
  and hooves. But steps came from a rhythm ("two a second"), not from the feet, so a step was heard while the foot was
  in the air and a pause in the walk was not a pause in the sound.
- Every other action sound (a jar set down, a door, water) had to be typed in by hand as a time. Typed times go wrong
  the moment a shot is re-timed, and most actions were simply left silent.
- `qa_phone_mix.py` existed but was not part of the final check, so it was never run.
- On its first run in this task it printed PASS with "voice 101 dB over the world". That was a false pass: the world
  files had never been written, so it compared the voice with nothing.

## 2. What the craft says (from books and practice I know; nothing was looked up on the web for this task)

| Source | The idea | What we do with it |
|---|---|---|
| Michel Chion, *Audio-Vision* | **Synchresis**: a sound and a picture event that happen at the same instant are welded into one event by the viewer, even if the sound is "wrong". Timing matters more than realism. | Every action sound starts on the frame of its event (measured: within 1/60 s). |
| Chion | **Added value**: sound tells you what the thing is made of and how heavy it is. | The sound is chosen by MATERIAL (clay, wood, stone, rope, metal, cloth) and its level by how hard it really hit. |
| Chion | **Rendering, not reproducing**: the sound should give the feeling of the event, not a recording of it. | A broken jar is one break plus a few landings, not 34 contacts. |
| Walter Murch | The **two-and-a-half rule**: the ear follows two things clearly; a third turns them into a mass. | Already in the planner; the foley adds a cap of four action sounds a second and an optional budget a minute. |
| Murch | Narration is "encoded" sound, the world is "embodied" sound; they sit in different places in the mind and the world must make room. | The voice is never touched; the world ducks under it; nothing but the voice under the hook sentence. |
| Ben Burtt | Build sounds from real recordings of real things; a signature sound is one a viewer could name. | Real recordings only (FilmCow, public-domain and CC0 files); no synthetic hits. |
| Foley practice | Three passes: **feet**, **moves** (cloth) and **specifics** (hands on things). Cloth is heard on changes of movement, not during even movement. | Three kinds of adapter: steps and hooves, cloth from changes of speed, hands and objects. |
| Broadcast lip-sync practice (ITU-R BT.1359) | People notice sound that is EARLY much sooner than sound that is late (about 45 ms early against 125 ms late). | A sound is never placed before its event. Water is heard when it lands, a quarter second after it leaves the lip. |
| Small-speaker mixing practice | A phone plays almost nothing under about 280 Hz and is near mono. | `qa_phone_mix.py` (already written) is now in the final gate. |

## 3. What was built

### 3.1 Automatic foley: `src/engine/sound/Foley.ts` (opt-in, new file)

Each function reads an engine's own data and returns sounds for `planSound`:

| Function | Reads | Gives |
|---|---|---|
| `stepsFromRoute(route)` | a planned walk (task 13) | the time each foot LANDS on its footprint |
| `surfaceOnRoute(route, t, base)` | the walk's ground | stone on stairs, dirt on rough ground |
| `hoofsFromQuad(quadRoute)` | a planned animal walk (task 17) | every hoof fall, in the animal's real foot order |
| `actionsFromTouch(touch, {t0, thing})` | a planned touch (task 15) | the hand closing on the thing, the weight moving over, work (a rope, a stone), the set-down, the release |
| `actionsFromBake(bake, {t0})` | a baked physics scene (task 16) | every real hit (louder the harder it hit) and the break, on its frame; coins have their own sound |
| `actionsFromPour(flow, {...})` | the pour's flow number | water, from the moment it lands until it stops |
| `actionsFromDoor(open, {...})` | how far a door is open | a creak as it starts, a knock as it stops |
| `clothFromMotion(pos, from, to)` | where a body is | cloth at each start, stop and turn |
| `foleyActions(sources, opts)` | all of the above | the kept list, the dropped list (each with its reason) and a report |

The rules inside `foleyActions`:

1. Nothing before the end of the hook sentence except one planned frame-0 sound (`frame0`).
2. Deep thuds and sub hits are refused (`FOLEY_DENY`). A falling jar is clay and a break, never a boom.
3. The same sound never twice inside 0.12 s.
4. At most four action sounds in any one second; the quietest gives way.
5. Optional `perMin` budget for a calm video.
6. Bread and skin are silent. An embrace is cloth.

`planSound` then does what it already did: distance, left and right, the reverb of the place, ducking under the voice.

### 3.2 Four new sound slots, filled from files already on this PC

`water.pour`, `pottery.break` (FilmCow), `door.wood`, `metal.coin` (CC0). The picks are in `tools/sfx_world_picks.json`;
the prepared files are in `public/sfx_lib/world/` (not in git). 54 of 63 slots now have a recording.

### 3.3 The phone check in the final gate, and no more false pass

- `tools/qa_all.py --final` now runs `qa_phone_mix.py` when the mix stems exist (row "phone mix").
- `qa_phone_mix.py` FAILS when the world stems are silent or missing (`--allow-silent-world` for a voice-only video).
- `sound_mix_master.py` warns when a stem file is missing.
- Both print correctly in a Windows console now (they crashed on an arrow sign).

### 3.4 A fair blind test: `tools/ab_sound.py`

`python tools/ab_sound.py OLD NEW --out out/ab/<video>` writes `X.m4a` and `Y.m4a` at exactly the same loudness, in an
order taken from the files' own bytes, with the answer in `key.txt` and plain steps in `HOW_TO.txt`.

### 3.5 Self-test: `npx tsx tools/qa_foley.ts` (41 checks, `--say` prints the lists)

It compares each sound with the picture event that causes it, on real engine data.

## 4. Results

- Self-test: **PASS, 41 checks.** Steps: one sound for every landing, worst error under 1/60 s; the pause in the walk is
  a pause in the steps; a standing person and a standing animal are silent. The jar: heard breaking on the exact frame
  the bake says it broke; 34 contacts became a handful of sounds. The flipped table: its coins are heard as coins.
- Worked example (`src/engine/sound/foleySound.ts`, 20 seconds in a market street, the Goliath narration on top):
  a walker with a pause, a led donkey, a jar handed over, a jar dropped and broken, a pour, a door.
  - old way: 42 steps and hooves from a rhythm, 0 action sounds;
  - new way: 29 steps and hooves from the feet, 15 action sounds.
- Both mixes, mastered: −14.0 LUFS, true peak −1.3 dBTP.
- Phone check, new mix: voice over the world 20.4 dB (needs 15), every word readable (worst 12.3 dB, needs 12), mono
  safe: **PASS**. Old mix: 21.5 dB, worst word 12.5 dB: PASS. So the 15 extra sounds cost the voice about 1 dB.
- Audio check: new mix PASS. The old mix FAILS one row ("sustained tone" near 760 Hz from the town bed across three
  windows); the new mix has the same bed and passes only because its levels differ slightly. That row is borderline on
  both and is about the town recording, not the foley.
- The blind test files are ready: `out/ultra/t30/ab/X.m4a`, `Y.m4a`, `HOW_TO.txt`, `key.txt`.

## 5. Rules learned

1. A sound check that finds no world sound must FAIL, not pass. Silence is the best possible score on every row.
2. The mix tool needs the stems written first (`sound_premix.py --stems <folder of world.wav>/stems`). Two mixes need
   two folders or they share stems.
3. Read the unit of the data before setting a threshold: the bake's hit speed is in metres a second (0 to 6), not rig
   units. My first threshold of 90 let nothing through.
4. A jar's 34 contacts are one event to the ear. Group contacts on the same pair inside 0.14 s.
5. The sound is the SMALLER thing's material. A jar on the ground sounds like clay, a coin on a table like a coin.
6. A demo is denser than a video. Six actions in 15 seconds is 45 a minute; a real calm video uses the `perMin` budget.

## 6. Honest limits

1. **"Done when" is not met.** The task asks for a FINISHED video's sound rebuilt with the planner and a blind win on a
   phone. What exists is a 20-second worked example and the test files. Rebuilding a whole finished video needs its
   scenes described to the planner (who walks where, which touch, which bake), which older videos do not have. The first
   video built on the new engines (task 34) gets it for free.
2. I cannot hear. Every result above is a number. Whether the break sounds like a clay jar, whether the door creak
   suits a first-century door, whether the pour is too "glassy" (two of the four recordings are water into a glass):
   only the owner's ears can say.
3. Nine slots still have no recording on this PC: `bed.battle.camp`, `hoof.horse`, `vox.goat`, `bird.swift`, `bird.lark`,
   `bird.raven`, `bird.kite`, `bird.wings`, `human.gasp`. Nine more have fewer versions than wanted (sheep, pigeon, gull,
   sparrow and others have one or two), so they will repeat. Filling them means downloading, which I did not do.
4. The door and coin sounds come from small game-sound packs (CC0). They are short and clean but may sound less real
   than the FilmCow recordings.
5. Touch sounds know only what the caller says the thing is made of (`thing: 'clay'`). The touch plan does not carry
   its material.
6. Cloth is one generic rustle. It does not know wool from linen, or a wet robe.
7. Steps do not change with the walker's weight, age or load, only with the ground.
8. The score with a pocket for the voice (`tools/music_carve.py`) and the signature sound (`tools/make_sting.py`,
   `SoundKit`) were built in an earlier task and were NOT changed or re-tested here.
9. The check `tools/qa_sound_sync.ts` (sound against the picture of a finished video) was not extended to the new action
   sounds; the self-test checks sync against the engine data, not against rendered frames.

## 7. How to use it (copy this)

```ts
import {stepsFromRoute, hoofsFromQuad, actionsFromTouch, actionsFromBake, foleyActions} from '../engine/sound/Foley';
const f = foleyActions([
  actionsFromTouch(giveJar, {t0: T.hands, thing: 'clay', at: [0.6, 3.2]}),
  actionsFromBake(jarDropBake, {t0: T.falls, at: [-0.4, 3]}),
], {hookEnd: T.hookEnd, perMin: 12, dur: 48});
const scene: SoundSceneInput = {...place, people: [{id: 'joseph', at, steps: stepsFromRoute(route), focus: true}],
  animals: [{id: 'donkey', kind: 'donkey', at: donkeyAt, steps: hoofsFromQuad(quadRoute)}], actions: f.actions};
// read f.report: it lists what was dropped and why
```

Then, as before: `sound_plan_export.ts` → `sound_premix.py ... --stems <folder>/stems` → `sound_mix_master.py` →
`qa_all.py --final` (now with the phone row). For a re-mix of an old video: `tools/ab_sound.py old new --out out/ab/<video>`.
