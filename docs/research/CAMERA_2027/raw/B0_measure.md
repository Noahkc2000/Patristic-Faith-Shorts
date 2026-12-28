# B0. The camera: what we have, what the six newest videos really do, why the new tools were not used

Measured 2026-12-28. Nothing was rendered. No video, tool or skill was changed.

## The answer in six lines

1. The camera is still or nearly still for **75 % of the screen time** in the six newest videos (168 shots, 371 s). In faith it is 92 %.
2. The old fault was "it always pushes in" (72 % of shots). **The new fault is the opposite: it hardly moves, and hardly changes height.** The brief's gap 2 describes the older videos.
3. The re-cut of Goliath has the most varied camera of the six. It is also the only one of the six with a camera card and a shot plan with a reason in every row. Sin and faith, made after the WHEN table was built, are the calmest.
4. No video has a `camera_plan.json`. No video imports `Recipes.ts`.
5. The biggest cause: every place that could ask for the camera plan says "opt-in", and the checklist asks only when the file already exists. So a session that never makes the file is never told.
6. The second cause: the table itself pulls toward stillness (15 of 22 first choices are a held frame). Using it more, as it is, would NOT have made faith more alive.

---

# PART 1. The brief's list, checked

Brief: `docs/prompts/CLARITY_AND_CAMERA_UPGRADE_2026-12-28.md`.

## The camera table (brief lines 73 to 83)

| Row | Verdict | Proof and correction |
|---|---|---|
| The director's skill + six references | TRUE | `.claude/skills/shot-design/SKILL.md`; all six files are in `references/` |
| One camera standard | TRUE | `src/engine/camera/CameraStd.ts`: spring :36, shake :68, exact framing :77, lens blur :97, long take :166, reveals :217, :224, :232, speed limits :253 |
| The WHEN table and one call for each move | TRUE that they exist. PARTLY as "in the kit" | `tools/camera_pick.py`, `docs/ideas/camera_when.json`, `Recipes.ts`. `Recipes.ts` is NOT exported from `src/engine/camera/index.ts`, so a builder who opens the kit's front door does not see it |
| Crane, rack, scale; rhythm; continuity; language checker | TRUE | `Rigs.ts` :36 jib, :46 crane reveal, :106 rack, :141 scale; `EditRhythm.ts` :70 `planCuts`, :153 `checkRhythm`; `Continuity.ts`; `CameraLanguage.ts` |
| The checks | TRUE | all exist: `qa_camera_plan.py`, `qa_camera_draft.ts`, `qa_shots.py`, `qa_eyetrace.py`, `qa_continuity.ts`, `qa_firstcut.py`, `shots_from_probe.ts`. The row leaves out `tools/plan_camera.ts` (the planner with the energy graph) |
| The animatic | TRUE | `tools/make_animatic.ts`. Skipped on purpose for faith (`docs/faith/build_brief.md`, section 10, item 6) |
| Staging, hero moment, spectacle | TRUE | skill staging-logic; `src/engine/acting/HeroMoment.ts`; `src/fx/spectacle/` |

## The six gaps (brief lines 85 to 96)

| Gap | Verdict | Proof and correction |
|---|---|---|
| 1. The new tools are not in use | **TRUE** | No `docs/*/camera_plan.json` exists. `Recipes.ts` is imported only by its own tests and by `src/sheets/stage5` to `stage7`. But the OLDER standard is used: `frameExact` from `CameraStd.ts` is called 35 times in sin, 19 in baptism, 38 in nicholas, 25 in furnace. Faith uses only `Lens.ts` (`frameAt`, 6 calls) |
| 2. 72 % push in, 381 with no reason, 7 follows: "one move" | **PARTLY** | The numbers are copied right (`shot-design/SKILL.md:290`; `docs/research/CHARACTERS_2026-12/05_CAMERA_DIAGNOSIS.md`). They describe 21 videos up to baptism. In the six newest, a visible move toward the subject is in 56 of 168 shots (33 %). Today's problem is stillness, not pushing. The 72 % also counts pushes too small to see |
| 3. Nothing plans a sequence | **TRUE, with two seeds** | No sequence file or tool. Seeds: the two-people coverage and "cause before effect" (doer, target, release, hit) in `shot-design/SKILL.md` sections 1 and 1b. `Continuity.ts:156` sees three like shots in a row (MONOTONE); nothing asks for a build-up |
| 4. No menu of what makes a scene with Christ feel alive | **PARTLY** | There is more than the brief says: `HOLY` presets in `ShotPresets.ts` (glory, prayer, a miracle where the witnesses react first), and rows for holy figures in the WHEN table. They are single shots, mostly "hold or tiny push". No menu of energy |
| 5. Nothing ties the camera to understanding | **PARTLY, since today** | `tools/qa_eyetrace.py` measures the jump of the eye at a cut, not whether the eye lands on the named thing. The new `tools/qa_clarity.py` (:641 to :681) compares what a line says with what the plan says is shown, and flags a thing that cannot be seen. It reads what the plan CLAIMS. Nobody measures size and place of the named thing at the moment of the word |
| 6. No single number, no energy plan | **PARTLY** | No single camera number: TRUE. "No energy plan": FALSE. `CameraLanguage.ts` has `intensityAt` :220, `intensityToCamera` :226, `cameraContrast` :399, `intensityGraph` :497, and `tools/plan_camera.ts` prints it. Only Goliath, Daniel and a test have a card (`docs/goliath/camera_card_v3.json`, `docs/daniel80/camera_card.json`, `docs/sixshot/camera_card.json`). **Build on this; do not write a second one** |

Two things the brief does not list:

- **Our own rules disagree on what to do without a reason.** `CAMERA_DOCTRINE.md`, law 3: "No reason → hold". `shot-design/SKILL.md`, line 5 of WHAT TO DO and section 4: "no reason = slow drift only". The furnace brief (:101) and the nicholas brief (:154): "every shot has at least a camera drift".
- **Height is not planned at all.** The shot lists of sin, baptism, nicholas and faith have no `angle` field with a value.

---

# PART 2. The six newest videos, measured

## Which files

| Video | Finished file | Camera numbers from |
|---|---|---|
| faith | `out/faith/faith_final.mp4` | `out/qa/Faith_probe.json`: 14 of 31 shots have a 3D camera. The other 17 are flat paper or hands: read from the picture and the code |
| sin | `out/sin_final.mp4` | `out/qa/Sin_probe.json`: 42 of 45 |
| baptism | `out/baptism/baptism_v1_final.mp4` | `out/qa/BaptismVideo_probe.json`: 15 of 16 |
| nicholas | `out/nicholas/nicholas_v5_final.mp4` | `out/qa/NicholasVideo_probe.json`: 29 of 29 |
| furnace | `out/furnace/furnace_v4_final.mp4` | `out/qa/FurnaceVideo_probe.json`: 21 of 22 |
| goliath re-cut | `out/goliath/goliath_hook8_final.mp4` | its probe holds NO camera. Camera travel and pitch come from our own earlier measure of the same file (`05_raw_camera_measure.md`, "GoliathVideoV4", 24 of 25) |

## How each number was got, and what it cannot see

| Number | How | Cannot see |
|---|---|---|
| Shots, lengths | cuts found in the finished picture at full frame rate, then corrected by eye (cards popping in and the hit flash are not cuts; one real cut in nicholas at 30.27 s was missed by the tool) | a hidden cut between two like pictures. Faith's plan has a cut at 45.6 s that no viewer can see: counted as one shot |
| **Visible move (V)** | the largest shift of the picture during the shot, as % of the frame width. For 3D shots: a grid at the distance the camera aims at, put through the real camera on every probed frame. For the rest: tracked points in the finished picture | parallax between near and far; a moving person or hand can fool the picture tracking (corrected by eye) |
| Held / drift / real move | **held** = V under 2 % (22 px of 1080). **Drift** = 2 to 6 %. **Real move** = 6 % or more, or an arc (camera travels 0.25 m or more and turns 3 degrees or more). The limits are OURS, not from a study | a held frame can still be alive: people, rain and light move in it |
| Travel, turn, height, tilt, lens | the recorded camera, first frame to last | shake (none was found by eye as a main effect) |
| Sizes, foreground, over-the-shoulder, point of view, reveal | BY EYE, one person, three frames a shot | another eye may sort some medium shots as wide. Treat as plus or minus two shots a video |
| A person crosses the frame | head place from the rig record; 20 % of the width or more; doubled or swapped figures thrown out | side-view drawings that are not the shared rig |
| Written reasons | text files and code | a reason that was only said in the chat |

## The comparison

| | faith | sin | baptism | nicholas | furnace | goliath |
|---|---|---|---|---|---|---|
| Finished on | 12-28 | 12-27 | 12-25 | 12-23 | 12-22 | 12-24 |
| Shots / seconds | 31 / 92.4 | 45 / 100.0 | 16 / 35.0 | 29 / 45.8 | 22 / 47.8 | 25 / 50.1 |
| Mean / middle length, s | 2.98 / 2.80 | 2.22 / 2.23 | 2.19 / 2.10 | 1.58 / 1.40 | 2.17 / 2.22 | 2.00 / 1.87 |
| Longest shot, s (at) | 7.2 (42.4) | 4.0 (80.4) | 3.9 (7.0) | 3.4 (37.4) | 4.3 (43.5) | 4.4 (6.7) |
| **Time held** | 43 % | 68 % | 30 % | 29 % | 15 % | 13 % |
| **Time in a drift** | 49 % | 14 % | 53 % | 30 % | 51 % | 38 % |
| **Held + drift** | **92 %** | **82 %** | **83 %** | **59 %** | **66 %** | **51 %** |
| Shots with a real move | 2 of 31 | 8 of 45 | 2 of 16 | 10 of 29 | 7 of 22 | 12 of 25 |
| Push-in, time | 3 % | 4 % | 0 | 11 % | 14 % | 3 % |
| Pull-out, time | 0 | 0 | 0 | 6 % | 6 % | 9 % |
| Pan or tilt, time | 5 % | 2 % | 0 | 22 % | 9 % | 5 % |
| Track + follow, time | 0 | 0 | 17 % | 3 % | 5 % | 11 % |
| Arc, time | 0 | 10 % | 0 | 0 | 0 | 10 % |
| Crane, time | 0 | 3 % | 0 | 0 | 0 | 12 % |
| Handheld look, whip | 0 | 0 | 0 | 0 | 0 | 0 |
| Longest stretch with no real move | **75.1 s (from 0:00)** | 24.6 s (1:00) | 17.5 s (0:00) | 9.4 s (0:14) | 9.6 s (0:15) | 12.3 s (0:19) |
| Longest run of one move kind | 3 held, 12.5 s | 7 held, 13.8 s | 3 drifts, 8.7 s | 4 held, 5.4 s | 5 drifts, 9.6 s | 2 drifts, 6.7 s |
| Same kind as the shot before | 14 of 30 | 25 of 44 | 5 of 15 | 8 of 28 | 7 of 21 | 4 of 24 |
| Sizes, time: wide / medium / close / insert | 26 / 24 / **0** / **50** | 32 / 22 / 22 / 24 | 16 / 78 / 7 / 0 | 21 / 56 / 22 / 2 | 12 / 60 / 23 / 5 | 21 / 40 / 27 / 13 |
| Longest run of one size | 6 inserts, 23.8 s | 3 wide, 8.1 s | 8 medium, 17.5 s | 7 medium, 9.7 s | 5 medium, 11.3 s | 2 medium, 6.3 s |
| Heights (3D shots): low / eye / high | 0 / 14 / 0 | 0 / 37 / 5 | 1 / 13 / 1 | 0 / 23 / 6 | 3 / 18 / 0 | 1 / 19 / 4 |
| Tilt range, degrees (+ looks down) | -2 to +15 | -5 to +28 | -7 to +21 | -3 to +32 | -15 to +7 | -7 to +37 |
| Lens, field of view: most used (all) | 34, 32 (24 to 54) | 34, 30 (20 to 46) | 36, 34 (27 to 48) | 34 (24 to 68) | 34 (34 to 60) | plan: 20 to 74 |
| Middle camera travel in a 3D shot | 0.15 m | 0.14 m | 0.24 m | 0.34 m | 0.34 m | 12 of 24 under 0.5 m |
| 3D shots that travel over 1 m | 0 | 3 | 2 | 2 | 1 | 6 |
| Foreground layer in front | 7 | 0 (see note) | 6 | 9 | 11 | 4 |
| A person crosses 1/5 of the frame | 0 | 1 | 2 | 2 | 1 | 2 |
| Over-the-shoulder / point of view / reveal | 0 / 2 / 1 | 0 / 1 / 0 | 5 / 0 / 0 | 2 / 0 / 2 | 3 / 1 / 2 | 1 / 2 / 1 |
| Inserts, count | 15 | 12 | 0 | 1 | 1 | 3 |
| 3D set-ups: shots / different set-ups | 14 / 13 | 42 / 35 | 15 / 14 | 29 / 27 | 21 / 20 | not measured |
| Camera reasons written | 32 of 32 rows; 19 say WHY, 13 only describe | none per shot; one line in the brief | 3 of 17 | 6 of 29 | 2 of 22 | 6 of 25 in the code; every row in the plan |

Notes:

- **Height words** are the engine's own (`angleFromElev`, `ShotPresets.ts`): low = looks up 7 degrees or more, high = looks down 15 or more.
- **Sin's foreground:** leaves or grass cover the bodies in about 26 shots. That is there for modesty. It is not counted as depth.
- **Faith's set-ups:** the 17 flat shots reuse framings a lot. `qa_shots.py` gives about 38 REPEAT warnings on them (all six videos still PASS it). In sin it gives 12.
- **Reasons for baptism, nicholas, furnace, goliath** are the counts from `05_raw_camera_measure.md` (25 December), not counted again. That file cut baptism into 17 shots.
- **Dates:** goliath, furnace and nicholas were made BEFORE the WHEN table (25 December). Only baptism (same day), sin and faith could have used it.
- **Together:** held 39 % of the time, drift 36 %, push-in 5 %, pan or tilt 6 %, arc 4 %, pull-out 3 %, track 2 %, follow 2 %, crane 2 %.

## Does the shot list tell the truth about the move?

The list's own word against the camera:

| Video | What does not match |
|---|---|
| faith | "a small sideways move that goes with the basket" (shot 16, 45.6 s) and "a slow drift that follows the sheet up" (17, 49.6 s) were never made: the picture stands, only the hands move. Both "push" shots (06, 11) are drifts of 2.5 to 3 % |
| sin | 9 of 11 planned drifts are held to the eye (V under 2 %). The one planned crane down (72.4 s) does not move at all. The four sideways moves are real: 0.7 to 1.3 m |
| baptism | 2 of 4 planned pushes, 2 of 6 drifts and one crane down are held to the eye |
| nicholas | 2 of 8 pushes and 2 drifts are held to the eye |
| furnace | has no shot list in `docs/` |
| goliath | `docs/goliath/shots.json` is the OLD version. `shots_v3.json` is nearer; it was not compared shot by shot |

**29 of the 121 recorded 3D shots move under 10 cm and turn under 1 degree. 95 of 121 travel under half a metre.** Many were planned or described as a move.

## Three plain sentences

- **What the camera does most:** it stands at a person's eye height with a normal lens and is still, or creeps by a few centimetres.
- **What it almost never does:** it almost never goes with a walking person (4 of 168 shots), almost never looks up at anyone (5 of 145 3D shots), and never has a shaken or whipped look.
- **Where it is flat:** faith from 0:00 to 1:15 (no real move, six inserts in a row from 0:28 to 0:52, no close shot of a face in the whole video); sin from 0:35 to 0:49 (seven held shots) and 1:00 to 1:24; baptism from 0:00 to 0:17 (eight medium shots in a row).

**A warning about these numbers.** Still is not bad. A held frame on a strong picture is a tool. The fault is that the stillness is everywhere, so it marks nothing. No number here is tied to viewers.

---

# PART 3. Why the WHEN table and the recipes were not used in faith and sin

In order of weight. "Weight" is my judgement; the proof under each is not.

**1. Nobody is asked for it. The checklist waits for a file that only the tool's user would make.**
- `tools/checklist.py:34`: `CAMERA_PLAN` = `docs/{v}/camera_plan.json`, "asked where the video has one". The steps B3W (:80) and E2C (:159) hang on it. Line :284 answers "the camera plan is not used here".
- Run today on faith: B3 DONE, **B3W not used, D4 not used, E2C not used**. On sin and baptism: B3W and E2C not used, D4 done. A skipped step prints MISSING; this one prints "not used", so it never looks skipped.
- `docs/BUILD_CHECKLIST.md`: B3W (:35) and E2C (:83) say *(where used)*; D4 (:68) says *(if needed)*.
- The required step B3 needs only `shots.json`. Faith passes it with a list that has no camera height in any row.

**2. The words around it call it optional, and put it last.**
- `shot-design/SKILL.md`: the ten lines "WHAT TO DO" (:8 to :18) do not name it. It comes at :289, titled "opt-in, per shot".
- `apostolic-shorts/SKILL.md:588`: "opt-in", at line 588 of 678. `docs/RULES_CURRENT.md`: "Everything here is OPT-IN".
- `CLAUDE.md` does not name `camera_pick` or `Recipes`. Its table of kits sends a builder to `CameraStd.ts`.

**3. The automatic helper never names it.**
- `.claude/hooks/skill_router.py` was run (read only) with two messages. "Here is the voice for the faith video, go ahead": 8,118 letters, names `camera_pick` 0 times, `Recipes` 0, `CameraStd` 1, `shot-design` 2, `plan_camera` 1. "The camera angle in this scene is boring, fix it": again 0 and 0.
- The camera words are inside one very long line (:100) among about thirty other tools.

**4. The build briefs, which the builders really read, leave it out.**
- `camera_pick` is named 0 times in all the notes of all six videos.
- Faith's brief names only `qa_camera_plan.py` (section 8) and says "`shots.json` is the plan" (section 10, item 6). It does not say that the camera table was skipped, although it lists three other skipped steps.
- Sin's brief (:270) says "every move says why (`src/engine/camera/Recipes.ts`)". The code imports nothing from that file. So the brief looks as if the recipes were used, and they were not.

**5. The fast path removed the step where a camera is seen early, and says nothing about the camera.**
- `docs/RULES_CURRENT.md:472` and `LESSONS.md:2216`: length, still pictures, one review, clips. No word about camera, moves or a plan for them. It asks for STILLS of every shot. A still cannot show a flat camera.
- It does not order the animatic to be skipped. Faith's session skipped it "for the fast path". `npx tsx tools/make_animatic.ts` is where the whole video's camera would have been seen in motion.

**6. The tool is a lot to read, and it guesses by words.**
- One call prints 27 lines, about 2,500 letters, in a quarter of a second. A video needs one call a shot: 32 calls and 58,545 letters for faith (all 32 were run).
- Asked with faith's shot TITLES: 17 of 32 matched no word and came back as "someone speaks", with no warning that nothing matched. Asked with the full descriptions, almost all match something, but often wrongly: "someone enters" for a fingertip that "comes back", "a death" for "grave and kind", "the answer line" for any row with the word "line".
- A trial line, "a father hears that God asks for his only son and he does not answer", came back as "a holy figure speaks".
- There is no command that takes the whole shot list and gives a plan back. `--help` shows `for / check / view / stats / situations`.

**7. It does not cover what faith is made of.**
- 17 of faith's 31 shots are flat pages and hands. The recipes need the 3D camera. The table's rows are about people and places; for a page the nearest is "a thing matters".

**What would have happened if it HAD been used.** With faith's full descriptions the first choices are 18 holds, 6 rack focus, 3 pull-outs, 3 pan reveals, 2 follows. More variety than was made, but still mostly held. **So making the table compulsory is not enough. The energy plan, the heights and the sequences are the missing part.**

## What did work

Goliath had a card (`camera_card_v3.json`), a plan with a reason in each row (`docs/goliath/camera_plan_v3.md`, section 4), and a rule of height for each person (the giant from low, the boy with the holy guard). It has the least still time of the six, six shots that travel over a metre, and the fewest repeats (4 of 24). One video proves nothing, but it is the only one that used the existing energy tool.

## The owner's own words on camera and framing

Only words in quotation marks are his. The files hold his quotes shortened.

| Where | His words | About | Side |
|---|---|---|---|
| memory `keep-liked-camera-angles.md:11` | "keep the angle of the scene of the 3 daughters sleeping the same ... because i like the angle you had like the camera angle" | Nicholas, the look down over the sleeping daughters, 0:09.5 to 0:12 (a pan from the father, camera 32 degrees above) | **LIKED** |
| `CORRECTIONS_LOG.md:67` | "that is perfect" | Sack of 1204, version 4, the first frame: a face straight at us, the shield, the burning church, a punch-in within a second | **LIKED** |
| `LESSONS.md:1737` | the fall "doesnt look as good ... compared to when he was running" | Nicholas version 1, the running shot (about 0:30) against the fall. It is about the background | liked, weak |
| `CORRECTIONS_LOG.md:112` | "what's lacking compared to top notch videos ... angles, the way the camera pans ... depth" | Moment version 3.1, the whole video | **DISLIKED** |
| `CORRECTIONS_LOG.md:181`, `LESSONS.md:1189` | "it just feels it goes straight to that" | Goliath as first published, the hit at 0:40: no lead-up | **DISLIKED** |
| memory, same line :11 | asked for the old angle back | Nicholas, the new high cut-in that had replaced the pan, about 0:11 (a draft) | **DISLIKED** |
| `LESSONS.md:1737` | "whats in front of father at 0:26? ... very unclear" | Nicholas version 1, 0:26: a foreground thing nobody could read | **DISLIKED** |
| `docs/faith/asks_v4.md:15` (S4) | "When the hungry man knocks and the other man closes it on him you can still see the man." | Faith draft 2, 0:57. The cause was the camera's side of the door (:96) | **DISLIKED** |
| `LESSONS.md:450` | "totally cut off" | Fig tree version 3, the tilted page that ran out of the frame (no time given) | **DISLIKED** |
| `docs/goliath/v3_notes.md:204` | "unblur and make it alot more clear the grass and sky" | Goliath re-cut, the brook, 0:22 to 0:26: lens blur | **DISLIKED** |
| `CORRECTIONS_LOG.md:180` | "completely in frame and can be seen easily" | Goliath's opening. He said it as a rule for the future, not as a complaint about one shot | a rule |
| `CORRECTIONS_LOG.md:94` | "physics of the camera moving past objects" | Fig tree version 2: near things must slide past | a rule |
| `CORRECTIONS_LOG.md:127` | "the bass boost thing ... as the camera zooms ... not fitting" | Forgive version 6: the SOUND on the zoom, not the zoom | not camera |

**Count: 2 clearly liked (1 more weak), 7 clearly disliked** (six single shots or moments, one whole video).

What this means for a score:

- **He has never used "boring", "flat" or "dynamic" about our camera in any quote on file.** "School photo" is OUR phrase (`shot-design/SKILL.md`; `LESSONS.md:1285` even corrects it: a quarter of the shots or fewer). "Flat paper figures" is what he was told, not what he said (`CORRECTIONS_LOG.md:206`).
- Of the seven dislikes, four are about SEEING or UNDERSTANDING the thing (0:26, 0:57, the page, the brook), one is a missing lead-up, one is a changed angle he liked, one is the whole look. **None says "the camera is too still".** A score that only rewards movement would miss most of them.
- Both clear likes have a strong picture first. The daughters' shot is a real pan from high up: the kind of shot the newest videos almost never have.
- **Test files on this PC:** faith draft 2 (`out/faith/faith_v2.mp4`), Goliath as published (`out/goliath/goliath_v3_final.mp4` and `goliath_v3_2_final.mp4`), the brook before the fix (`out/goliath/goliath_hook5_final.mp4`, by its number: not opened), the liked daughters' shot (`out/nicholas/nicholas_v5_final.mp4`). `out/nicholas_v2_final.mp4` is there too, but by its notes it already has the old angle back. **I did not find** nicholas version 1 or the draft with the new cut-in, moment 3.1, fig tree 3 or sack 1204 under `out/`. So about four of the nine clear verdicts can be tested today.

---

# WHAT I COULD NOT MEASURE

- **Whether any of this holds viewers.** No curve was used. A calm camera may be right for faith.
- **Goliath's camera frame by frame.** Its probe has none. Its travel and pitch come from the 25 December measure; its set-ups were not compared; the lens numbers are from the plan, not the final.
- **Faith's 17 flat shots in metres or degrees.** There is no 3D camera there. Only the shift of the picture and the code were read.
- **Real depth.** V is measured at the distance the camera aims at. A sideways move with near things in front feels bigger than its number; four of sin's shots are listed as arcs for that reason.
- **Sizes, foreground, over-the-shoulder and reveals are one pair of eyes on three frames a shot.** Nobody counted them a second time.
- **People drawn outside the shared rig** (Nicholas's side-view bow and run, hand-drawn arms in sin) are not in the rig record. "A person crosses the frame" may be one or two too low.
- **The 2 % and 6 % limits.** They are a sensible guess at what an eye notices on a phone. Nobody was tested. The shift from "always pushes" to "hardly moves" is partly a stricter ruler: the December count called any inward movement a push. The still time in faith and sin does not depend on that: 6 of faith's 14 and 15 of sin's 42 recorded cameras do not move at all.
- **Why a session skipped a step, in its own mind.** I read files, not chats. The causes in Part 3 are what the files make likely.
- **His full messages.** The logs keep short quotes. He may have said more about the camera in the chat.
