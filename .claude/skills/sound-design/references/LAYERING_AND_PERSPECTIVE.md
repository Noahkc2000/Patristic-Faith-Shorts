# Layering and perspective

## The layers (bottom to top)
| Layer | `kind` | What | Level (LU vs the voice) |
|---|---|---|---|
| Floor | `roomtone` | `bed.interior.stone`, runs the whole video | −38 (constant, never ducked) |
| Bed | `bed` | the place + hour (one per place; two for templeCourt) | −19 under speech, +6 dB in pauses ≥ 0.5 s |
| Walla | `walla` | crowd by density (`sparse/medium/busy/tense`) + `walla.group` at each standing group within 12 m | slot −4 dB, duck −6 more under speech |
| Spots | `spot` | feet, hooves, calls, birds, boats, fire, things, story actions | slot level at `refM`, then distance |

Each slot's level is in `src/engine/sound/WorldSounds.ts` `SLOTS[slot].rel`. All prepared files are normalised to −20 LUFS (beds by integrated loudness, spots by their loudest 400 ms), so `rel` is the level the listener hears.

## Murch 2½ (planSound does this per 0.25 s window)
- **Kinds:** `feet` (step.*, hoof.*), `calls` (vox.*, bird.*), `things` (boats, rope, fire, pottery, wood, metal, stone, paper, cloth), `action` (story actions: priority 120, always win).
- **Per kind:** the 2 best streams play at full level, the 3rd at −6 dB, and the rest are dropped (they are already in the bed).
- **"Best"** = priority + nearness to `focus` + nearness to the camera.
- **At most 5 spot streams at once** in total. The report says how many were halved / folded.

## Distance (one model for every spot)
- **Level:** `rel − 20·log10(d / refM)` beyond the slot's reference distance (inverse square, −6 dB per doubling).
- **Air and obstruction:** LPF = clamp(18000 / (1 + d/6), 2800, 18000) Hz. That gives 18 kHz up close, about 9 kHz at 6 m and about 4.5 kHz at 18 m. This follows ISO 9613-1 in direction, exaggerated so a phone can hear it.
- **Reverb send:** `space.wetAt2m + 10·log10(d / 2)`. The further away, the more room you hear (the direct/reverb ratio).
- **Pan:** from the screen x of the source, ±0.5 at most (phones are near-mono; wide pans vanish or distract).
- **The `-far` twin:** a pre-filtered file (LPF 3.5 kHz + a short room), used beyond about 12 m so far sounds are not just quieter copies of near ones.

## Spaces (one per shot; synthetic IR in `sound_premix.py`)
| Space | RT60 | Wet @ 2 m | Use |
|---|---|---|---|
| openField | 0.18 s | −26 dB | hills, fields, wilderness, gardens |
| lakeshore | 0.25 s | −24 dB | beach, shore |
| street | 0.45 s | −20 dB | lanes, market |
| courtyard | 0.6 s | −18 dB | a walled courtyard, a gate passage |
| stoneRoom | 0.8 s | −15 dB | house room, cell |
| caveTomb | 1.3 s | −12 dB | cave, rock-cut tomb, cistern |
| largeHall | 2.2 s | −12 dB | basilica, Temple stoa, palace, synagogue |

The narrator is NEVER sent to a space. A character's own quoted line may take a little of the scene's space (−20 dB send), but only if the owner asks.

## Sync (feet, hooves, actions)
- **People:** `personStepTimes(spec, seed, t0, t1)` = the heel-strike times of `plantedStride` with the SAME `personWalk(rigGait(...))` the Extra2D/rig draws.
- **Animals:** `hoofTimes(t0, t1, {hz, seed})` = the leg-phase wraps of `quadrupedGait`.
- **Frame rule:** cue frame = `Math.ceil(t·fps − 1e-6)`, the first frame on which the picture shows the contact. Never round down; a sound before the picture reads as wrong.
- **Check:** `npx tsx tools/qa_sound_sync.ts` must report 0 frames offset for every footfall.
- **Story actions:** key them to the contact frame of the animation (jar touches the table, the rope tightens), not to the word.

## J/L cuts between places
- **J-cut (default):** the next place's bed starts `jFrames = 10` before its picture. The ear leads the eye; the cut feels motivated.
- **L-cut:** the old bed tails `lFrames = 8` after the cut, so the change isn't a hole.
- **Same place, new angle:** one bed continues (pass the extra cuts in `cuts`).
- **Option `bridge: 'hard'`:** a deliberate shock cut (rare; e.g. into the darkness at noon).

## Variation (no machine-gun)
- **Round robin:** variants per slot, never the same file twice running, with a random skip 30 % of the time.
- **Level:** ±1 dB per hit.
- **Beds:** start at a seeded offset (≤ 3 s), so two scenes with the same bed never line up.
