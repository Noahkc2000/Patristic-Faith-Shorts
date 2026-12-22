# Rig audit — let the computer look at the SOLVED rig (2026-12-18)

The older checks read numbers typed in the scene file (`qa_pose`, `qa_arm_targets`, `code_check`) or finished pixels
(`qa_frames`, `qa_shots`). Neither sees where an elbow really ended up after poses, mannerisms and the arm solver, or what
is really drawn on top of a face. The rig audit does. Christian channel (anything drawn with `Person` / `CharacterRig`).

## Run it
```bash
GL=angle node tools/probe_scene.mjs <CompId> --every 3        # numbers only, pictures thrown away
node tools/qa_rig.mjs out/qa/<CompId>_probe.json --evidence 8   # findings + boxed pictures in out/qa/<CompId>_rig/
# or inside the one-shot check:
python3 tools/qa_all.py final.mp4 --final --comp <CompId> --scenes <scenes.tsx>
```
One segment only: add `--from 300 --to 420`. A test sheet with props: `--props '{"page":1}'`.
Elbow or hand POPS: probe every frame (`--every 1`) and add `--jumps` (it lists steps where an elbow or hand moved much more
than its target did). `--only-natural` audits only figures drawn with the natural arm solver (for old-beside-new sheets).

## What it flags
| Level | Name | Meaning | Usual fix |
|---|---|---|---|
| FAIL | ELBOW-IN-TORSO | a full-length upper arm slanting into the chest (> 16 units inside, > 12° inward), or any elbow > 38 units inside. A SHORTENED upper arm a little inside is allowed: that elbow points at the camera | `armSolve="natural"` (LampRig does it), or move the hand target out |
| FAIL | CHICKEN-WING | upper arm out near shoulder height, forearm hanging | lower the elbow: bring the hand target in and down |
| FAIL | FOREARM-CROSS | forearms cross in an X, or the hands swapped sides | separate the hand targets; hands meet, they never cross |
| FAIL / WARN | FACE-CROSS | a prop, another person or a scene piece is painted over a face (≥ 25 % / ≥ 14 %) | move the prop or the person; step through the WHOLE move |
| WARN | TEXT-ON-FACE | a caption or label over a face | move the label, or frame the face higher (eyes at y 30–38 %) |
| WARN | OWN-ARM-ON-FACE | the figure's own arm covers its face (grief / thinking poses are skipped) | re-stage; use explicit `elbows` for hands-over-face |
| WARN | FREE-ARM | an empty hand at belt height with a bent elbow: reads as a hand on the hip | let it hang (rest ≈ [±104, −218]) or give it a job |
| WARN | TWIN-ARMS | both arms raised as a mirror image | offset one hand in height and timing |
| WARN | OVER-REACH | the hand could not reach its target; the rig clamped it | bring the target inside reach (~186 units from the shoulder) |
| WARN | ELBOW-UP | elbow above the shoulder with the hand below it | re-pose |
| WARN | ROW | three or more people evenly spaced in a row, all facing the lens | stage in depth, turn some 3/4, vary the spacing |
| WARN | TWIN-POSE | two people hold the same arm pose | give each their own action |

Each finding has a time range, the frame to look at, and which figure (left / centre / right, robe colour). The evidence
picture boxes the place: red = FAIL, yellow = WARN. **Look at the picture before fixing**: a WARN can be right for the story.

**A face covered while its owner is MOVING is a pass (2026-12-21, the furnace).** A FACE-CROSS by scenery or another person
is a WARN, with the speed printed, when the covered head travels 1.2 shoulder widths a second or more (a man falling into
flames, someone leaving the frame), and the same when the PERSON IN FRONT is the one moving that fast (a man falling
past a face that stands still). A face that is covered while its owner stands still stays a FAIL: that is how the two
soldiers hidden behind the men they push were found.

## What it cannot see (use the owner's-eye checklist for these)
- Anything drawn in the 3D set (WebGL): a pillar or a rock in front of a face is not seen. People, props held with
  `hold={{…}}`, 2D scene pieces and captions are seen.
- Props passed through the old `extra` prop count as part of the body, so they are not reported over the holder's own face.
- Meaning: a wrong expression, a prop that reads as something else, an empty background.
- Figures smaller than 14 px across the shoulders are skipped (`--min-px`).

## How it works (for whoever extends it)
`src/engine/qa/RigProbe.tsx`. When a render is started with `REMOTION_RIG_PROBE=1`, `Person` adds empty marker groups at
its joints and a name tag on each part. After layout the markers report their true screen positions, and each face is hit
tested at 21 points with the browser's own `elementsFromPoint` (full-frame washes, glows and nearly transparent shapes are
ignored). The reports go to the browser log; `probe_scene.mjs` collects them. With the setting off nothing is added, so
normal renders are pixel-identical (proved with `tools/qa_golden.mjs`, 58 of 58 frames).

To report something new from the rig, add it to the `info` object or the `pts` list next to `RigProbeMarks` in
`Person.tsx`, then read it in `tools/qa_rig.mjs`.

## Golden frames — proof that old videos did not change
```bash
GL=angle node tools/qa_golden.mjs            # re-render 58 stills from 15 finished videos + 12 rig sheets and compare (≈ 5 min)
GL=angle node tools/qa_golden.mjs --quick    # the sheets + one frame per video
GL=angle node tools/qa_golden.mjs --make --only NewVideo   # add a finished video (also add its id to VIDEOS in the tool)
```
Run it after ANY edit to `Person.tsx`, `CharacterRig.tsx`, `FacialActingController.tsx`, `src/fx`, `src/props` or another
shared file. `RESULT: PASS — N identical, 0 changed` is the only acceptable answer; a changed frame gets a difference
picture in `out/qa/golden_new/`. Hashes are in `qa/golden/manifest.json` (committed); the pictures are in `out/qa/golden/`.
