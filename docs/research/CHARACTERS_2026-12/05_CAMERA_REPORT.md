# Stage 5: the camera. The report (2026-12-25)

Written for the owner, in plain words. Nothing in a finished video was changed.

*Corrected on the same day by the independent reviewer (`05_verify.md`): the guard on holy figures had holes and was repaired,
three clips were drawn again, two comparison clips were cut again, and the marks in section 6 are now the reviewer's.*

## 1. The honest answer first

**Yes: the camera can now follow someone down a hallway, from behind, from in front and from the side, pull out from a
small thing to the whole place, go in through a doorway, and stay calm and level on Christ. Each of these camera moves is one call,
and each says WHY it moves.** There is also a table that says WHEN to use which camera, and two checks.

**But the camera cannot hide what the people are.** Nine fresh viewers looked at the seven clips. In every clip the
viewer's own sentence carried the point the camera was chosen for (a point that lands is not yet a clip that passes: section 6). And every one of them, in every clip, said the people
look like flat cards standing in a 3D place. A good move does not cure that. A walker seen from the side fails his view
(a front mouth on a side face, a ball shoulder, one arm): there the camera passed and the person did not.

**And nothing here is proven with real viewers.** The table is craft knowledge written down and checked against our own
rules. No video has been made with it. The "viewers" were AI helpers who read every 5th frame, with no time limit and no
sound.

## 2. What the measurement found (the finished videos)

422 shots of 21 finished videos (`05_CAMERA_DIAGNOSIS.md`, raw numbers in `05_measure.json`):

- **72 % of the shots are a push in** (302 of 422). After a cut the same move comes again in 226 of 401 pairs.
- **A walker is followed in 7 shots.** In the real follows the walk and the camera match (Goliath: 1.35 m each).
- **381 moves have no reason written anywhere.**
- **147 camera functions were built, 14 are called.** The kit was there; the habit was the push-in.
- On holy figures, in finished videos (not to be changed): 26 punch-ins, 6 high angles, 4 shakes, 8 loop whips, 11 moves
  over 2.0 m/s.

**What was already good:** the three newest videos already vary (eight kinds of shot each). The main person is whole in
146 of 157 full and wide shots. No whip and no zoom-only shot is a main move. The holy shot in Cana is exactly what the
rule asks: a 0.20 m push at 0.12 m/s, level. `CameraStd.ts` already had the exact framing, the speed limits and the move
note; the shot-design skill already had the beat table and the reverence table. I built on those and changed none.

## 3. What I built (all opt-in, new files beside the old)

| Thing | File | What it does |
|---|---|---|
| The WHEN table | `docs/ideas/camera_when.json` | 22 story situations (walks, enters, speaks, a reveal, the answer line ...). For each a first choice and one alternative: size, angle, lens, move, seconds, the reason, what NOT to do. 4 situations carry what a fresh viewer said (`tested`) |
| The picker | `tools/camera_pick.py` | `for "<the beat>"` prints the two choices; `check` reads a camera plan; `view <id>` gives the camera of a view picture; `stats`, `situations`, `--self-test` |
| The recipes | `src/engine/camera/Recipes.ts` | One call a move, on top of `CameraStd.ts`: `followWalker` (behind, lead, beside), `pullOut`, `pushIn`, `panWith`, `tiltUp`, `craneUp`, `arcSmall`, `rackBetween`, `enterByDoor`, `lockOff`. Each returns the camera AND a note with the why, and checks itself (`r.check()`) |
| The views | `docs/ideas/picture_bank/_view_camera.json` | A move, a lens and a reason for each of the 68 view ideas of the picture bank. The picture picker prints it as a `CAMERA` line |
| The draft check | `tools/qa_camera_draft.ts` | Reads the every-frame probe of a new video and its camera plan. FAILS a move with no reason, a holy shot that is fast, punched, whipped, shaken or looked down on, a person who was whole and gets cut by the edge, a foot that slides under a following camera. WARNS on a person who comes in over the edge, too many stills, one move too often |
| The proof | `src/sheets/stage5/` (three files) | A test passage built from the kits, ten test comps, and their own check. Registered in `src/Root.tsx` beside the other test comps. No video uses them |
| The checklist | `tools/checklist.py`, `docs/BUILD_CHECKLIST.md` | Two new steps: **B3W** (the camera plan) and **E2C** (the camera check on the draft). Both show "not used" for a video without a camera plan: every finished video |
| The rules page | `docs/RULES_CURRENT.md` | The section "Added 2026-12-25 (stage 5)" |

**The reverence guard needs no flag.** A beat that names a holy person gets only the allowed cameras, and that name cannot be
switched off, in whatever field of the row it stands. A beat that says "he", "a man" or a title is held as holy too, and a
row that says nothing about who is there gets no forbidden camera, until somebody writes `"holy": "none"` (`--ordinary`).
**It can still be fooled in two ways:** `"holy": "none"` written about a holy person whose name stands nowhere, and a recipe
used in scene code without ever running its `r.check()`. (As first delivered, 24 of the reviewer's 125 test beats about holy
people slipped through, and so did a name that stood only in the reason.) Tried on the real probes: a plan row whose beat says only "He walks down the passage to the last door"
was marked HOLY without any flag; a plan that asked for "punch in" on the beat "He speaks to them" FAILED, on paper and
on the probe; a follow whose row had an empty reason FAILED.

## 4. How to use it in one minute (a new video, at the plan)

```
python tools/camera_pick.py for "The servant carries the letter down the hallway" --walks --ordinary
python tools/camera_pick.py check --template > docs/<video>/camera_plan.json     (then one row a shot, with YOUR why)
python tools/camera_pick.py check <video>
```

In the scene code, one call (this is the whole follow of the clip `follow_behind`):

```ts
const r = followWalker({mode: 'behind', walker: subject, dir: [0, 0, -1], t0: 0, t1: 7.5, word: arriveSecond,
  why: 'We go with him and do not know what waits behind the door.'});
const cam = r.camAt(t);          // the camera at second t
r.check({walls, blocks});        // read every line it prints
```

On the draft: `npx tsx tools/qa_camera_draft.ts --video <video> --comp <Comp>`. Then look at the clip.

## 5. The clips: watch these first

All in `out/characters/stage5/clips/`. One sheet of all of them: `out/characters/stage5/sheets/angles.png`.

1. **`follow_behind.mp4`** (7.5 s): a servant walks about 5 m down the passage to the last door; we go with him.
2. **`follow_lead.mp4`** (7 s): a woman walks 4.0 m toward us; the camera backs away and keeps her face.
3. **`pull_out.mp4`** (7 s): from one lamp flame back to the old man who keeps it, at night; ends on a held frame.
4. **`four_ways.mp4`** (6 s): the same walk filmed four ways, the table's first choice marked.
5. `holy_speaks.mp4` (6 s): Christ speaks; a slow, level push of 7 %; nothing else moves.
6. `follow_beside.mp4` (7 s): the side follow. Watch it to see the limit, not the strength.
7. `door_enter.mp4` (6.5 s): in through a doorway to a mother and her boy by a lamp.
8. Old on top, new below (the old video untouched): `cmp_follow.mp4` (Goliath V4, 16.1 to 19.1 s), `cmp_pullout.mp4`
   (Daniel, 6.0 to 8.8 s), `cmp_holy.mp4` (Cana, 17.3 to 20.5 s).

The real distances are 4 to 5 m, not a long hallway: a 2027 person's step is short and he walks under 1 m/s.

## 6. The marks, and what the fresh eyes said

**The reviewer's marks.** PASS = a stranger gets the point and nothing is plainly wrong. PART = the point lands and something
is plainly wrong. In all but one clip it is the PERSON who costs the PASS, not the camera.

| Clip | Mark | What is plainly wrong |
|---|---|---|
| follow_behind (drawn again) | PART | round doll shoulders, arms that hardly swing. The lit door no longer stands round his head |
| follow_lead | PASS, a weak one | the robe walk nearly glides; a bread-like lamp at the left edge near the end |
| follow_beside | PART | a front mouth on a side face, one arm, a ball shoulder; a column hides him for a moment |
| pull_out | PART | a crude lamp and a big blank niche at the start; he comes in sliced for half a second |
| holy_speaks (drawn again) | PART | reverent and level; background shows between beard and hair; the shade on the open hand is now soft |
| door_enter | PART | they stand like a school photo; an ear changes sides |
| four_ways (way_behind drawn again) | PART | panel D has the weak side view |

**What the lead's own fresh viewers said** (word for word: `05_fresh_eyes.md`; they saw the clips as they were before the repairs, and
"PASS" here is the lead's word for "the point was understood"):

| Clip | In the viewer's own words | Verdict |
|---|---|---|
| follow_behind | "we are going with this person to that door" | PASS on the point. Flat card; tiny steps; the door's glow behind his head "looks like a halo" |
| follow_lead | "looks at us as if about to speak" | PASS. Flat card; in a long robe the walk reads as "bobbing or gliding" |
| follow_beside (twice) | "keeps him in one place, the passing objects show he is travelling" | The CAMERA passes. The PERSON fails: "a pure side cut-out", front mouth on a side face |
| pull_out | "a small lamp is burning at night ... an old man is standing alone beside it, waiting" | PASS. He comes in over the right edge, sliced, for about half a second |
| holy_speaks (twice) | "respectful: roughly level with him, steady, not sudden, jokey or looking down" | PASS on point and reverence. The push "neither helps much nor distracts" |
| door_enter | "you step in from the sunlight through a doorway and find a boy and his mother quietly waiting" | PASS. They stand like a school photo; an ear changes sides as a head turns |
| four_ways (no marks shown) | behind = "the only one showing the goal ahead of him"; lead = "the face is biggest for longest"; beside = "like a side-scrolling game" | PASS, with a surprise: asked to keep ONE camera the viewer kept the HELD frame from inside the doorway |

**Repairs, once each, and what happened:**
- follow_beside: roof beams threw a scalloped shadow ("dripping paint"): beams without shadow. Then I added a shaped
  shadow and a darker walker in the columns' shade; the second viewer called the shadow "a lumpy blob ... a second figure"
  and the shade "a colour jump". **Both made it worse and were taken out of the side view again.** The final side clip
  was not shown to a third viewer.
- holy_speaks: a jar and then a bench "stuck out of him" behind His open hand. It took two tries: moving Him was not
  enough; in the end the bench and jar are not drawn in that one shot. The last viewer no longer names them.
- pull_out: not repaired further. Moving the father cannot bring the edge crossing under about 0.4 s, and away from
  the lamp the picture loses its point. Reported as it is; the draft check now warns "ENTERS" for it.
- follow_behind, follow_lead: after their answers the people got a shadow in their own shape and get darker inside a
  column's shadow (the times match the frames both viewers named). The reviewer showed the final four (behind, lead, beside, holy) to one more fresh viewer: PART, PASS but weak, PART, PART.

## 7. What this look cannot do

- **Go round a person.** Turned views are OFF. Round flat people more than about 15 degrees the card shows; the recipe
  `arcSmall` refuses 25 and more.
- **A good side view.** The side walk is the rig's weak view. A beside follow is for a wall that matters, kept short.
- **Straight from above or below.** Never of a holy figure in any case.
- **A long fast walk.** Under 1 m/s: six seconds are 4 to 5 m.
- **A back view that lives.** From behind the arms hardly swing, the shoes point sideways, the hair does not match the front.
- **A doorway in front of a person.** People are drawn over the set, so a door nearer than the person cannot hide him
  (the foreground layer does it for columns only).

## 8. What I am not sure of, and what must be decided

1. **The size words.** CU 1.9 m, MCU 2.3 m (shot-design, line 151) were made for the older big-headed figure. On a 2027
   person 2.3 m shows the whole person. Measured: about 1.35 m = to the belt, 1.65 = to the thighs (the reviewer corrected "knees"), 2.2 = whole, feet at the
   bottom edge, 3.0 to 3.4 = whole inside the safe part. The table and the recipes now say both. **Someone must decide
   which numbers the words CU / MCU / MS mean for new videos.** `ShotPresets.ts` has a third table of its own.
2. **`ShotPresets.ts` still allows a high angle on a holy figure** (`HOLY.crossFar`, `reverenceIssues`); CLAUDE.md C
   forbids it. Finished videos use that file, so I did not touch it. The new tools refuse a high angle.
3. **Hold or move?** The table's first choice is a held frame in 15 of 22 situations; the finished videos push in on
   72 % of shots, and an older rule says "always moving". I kept the calm breath on every hold and withdrew nothing.
   Whether the channel should push less is the owner's call.
4. **The walk that ends at a door.** One viewer kept the held frame from inside over the follow from behind. One viewer,
   one clip. It is written on the table as a hint.
5. **The picker matches words.** `for "Jesus says: fill the jars with water"` lands on "a thing matters" (jar, water);
   `--as speaks` corrects it. The plan check reads the reason for being there, never for being good.
6. **The draft check cannot see a tilted camera** (the probe has no roll), and a cut between two shots that share one
   camera needs `--cuts`.
7. **The test passage is not a researched place.** It is a drawing made for the camera, marked C in its own facts.
8. **The holy clip has no sound.** His mouth moves without a recording; a real video drives it from the words.

## 9. Every check, its last line, as printed

*(As first delivered. After the reviewer's repairs three counts are higher: see `05_verify.md`, section 3.)*

```
npx tsc --noEmit                                          (no output; exit 0)
node tools/qa_rig.mjs --self-test                         SELF-TEST: PASS, 80 of 80 cases
npx tsx tools/qa_cast.ts                                  ALL PASS: 110 passed, 0 failed
npx tsx tools/qa_shotlife.ts                              ALL PASS: 50 passed, 0 failed
npx tsx src/engine/face/qa_face.ts                        ALL PASS
npx tsx src/engine/physics/qa_truemotion.ts               ALL PASS: 77 cases
python tools/qa_life.py --self-test                         SELF-TEST: PASS, 26 of 26
python tools/qa_mouth.py --self-test                      SELF-TEST: PASS, 17 cases
python tools/qa_truemotion.py --self-test                 SELF-TEST: PASS
python tools/picture_pick.py --self-test                  picture_pick --self-test: PASS: 88 checks passed, 0 failed · bank 831 pictures
python tools/qa_story.py --self-test                      qa_story self-test: PASS  142 of 142 checks
python tools/mouth_track.py --self-test                   SELF-TEST: PASS
npx tsx src/engine/camera/qa_recipes.ts                   qa_recipes: PASS: 54 checks passed, 0 failed
python tools/camera_pick.py --self-test                   camera_pick --self-test: PASS: 49 checks passed, 0 failed · 22 situations, 68 views
npx tsx tools/qa_camera_draft.ts --self-test              qa_camera_draft --self-test: PASS: 23 checks passed, 0 failed
npx tsx src/sheets/stage5/qa_stage5.ts                    qa_stage5: PASS: 10 clips, 0 FAIL, 0 WARN
python tools/checklist.py nicholas --comp NicholasVideo   39 done, 9 missing, 10 to look at by eye.
```

(All python lines were run with `PYTHONUTF8=1`.) The checklist of the finished video Nicholas, compared with the copy
from before: the only difference is two new rows, both "not used" (B3W, E2C). The counts did not change.

On the real probes of the clips: `qa_camera_draft` PASS for all six (pull_out with 1 WARN, "ENTERS 0.5 s"); the walk
check PASS for the three follows (worst planted-foot slide 0.10, 0.00 and 0.40 px a frame).

`python tools/apply_skill_fixes.py --check` on the skill file reads its three blocks and prints
`SKILL FIXES: FAIL  3 changes in 3 files ... 3 do not fit`: each "not a file this fix set may touch". That is the
tool's ALLOWED list, as in stages 1 to 4, not the text.

**Golden: not needed, not run.** No existing rig or engine file was edited (`git status src/engine src/characters
src/hooks` shows only the two new files `Recipes.ts` and `qa_recipes.ts`, which no finished video imports).

## 10. Every file

**Changed (existing files):**
- `src/Root.tsx`: one import, one block that registers the ten `Stage5*` test comps.
- `tools/checklist.py`: the rows B3W and E2C, the evidence kind `camplan`.
- `docs/BUILD_CHECKLIST.md`: written again by the tool; two new rows.
- `tools/picture_pick.py`: reads `_view_camera.json` and prints a `CAMERA` line under a view (6 lines).
- `docs/RULES_CURRENT.md`: the new section at the end.

**Created:**
- `src/engine/camera/Recipes.ts`, `src/engine/camera/qa_recipes.ts`
- `tools/camera_pick.py`, `tools/qa_camera_draft.ts`
- `docs/ideas/camera_when.json`, `docs/ideas/picture_bank/_view_camera.json`
- `src/sheets/stage5/Stage5Hall.tsx`, `CameraStage5.tsx`, `qa_stage5.ts`
- `docs/research/CHARACTERS_2026-12/`: `05_CAMERA_RESEARCH.md`, `05_CAMERA_DIAGNOSIS.md`, `05_CAMERA_REPORT.md`,
  `05_CAMERA_STATE.md`, `05_fresh_eyes.md`, `05_measure.json`, `05_raw_camera_research.md`,
  `05_raw_camera_measure.md`, `05_skill_fixes/camera.fix.txt` (prepared, NOT installed)
- `out/characters/stage5/`: `clips/` (14 files), `sheets/angles.png`, `strips/`, `labels/`, `old/`, `try/`; probes
  `out/qa/Stage5*_probe.json`

Not touched: CLAUDE.md, anything under `.claude/`, `package-lock.json`, `assets/LICENSES_polyhaven.txt` (both were
already changed before this stage), `setup/`, `projects/`, `voiceover/`, `public/`, any scene file of a finished video,
`qa/golden/manifest.json`. Nothing was committed. Nothing was downloaded.

## 11. Notes for stage 6

- **The flat card is the one thing every viewer named.** If stage 6 can do one thing for the camera, it is a person who
  reads from the side and from behind: a side mouth, a second arm, feet that point where he walks, back hair that
  matches the front.
- The stepped shade on an open palm reads as "dirty or like a glove" (worst fault of the holy clip). `Lit` has a smooth
  edge (`edge={2}`) that the owner has not seen: a sample sheet for his yes.
- A hand shape changes in one frame (hanging to palm up). A blend, or the change hidden in the fastest frame.
- A head turned slowly through the front view: the ear changes sides, the nose pops (door_enter).
- People lit by a lamp keep the pale oval under the feet ("discs, not shadows").
- The Kit's niche lamp, seen from the side by day, was read as "a severed hand" and "bread". The night flame as "an egg".
- A shaped shadow thrown on a wall right behind a side-on person reads as a second figure: it is off from the court.
- From behind and in front the arms hardly swing and the steps are small: "march on the spot while the floor moves".
- The size numbers (section 8, point 1) should be settled before the next video's plan.
