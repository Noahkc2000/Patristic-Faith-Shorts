# 05 · The rig audit and the golden frames (Ultra T09 detector part + T32 golden part) — 2026-12-18

Plain summary: the computer can now look at what the character rig REALLY drew on every frame of a video, and say where an
arm is bent wrong or something covers a face. A second tool proves that old videos did not change after an engine edit.

How to run both: `.claude/skills/frame-critic/references/RIG_AUDIT.md`.

## 1. Why the old checks missed things
| Old check | What it reads | What it cannot see |
|---|---|---|
| `qa_pose.ts`, `qa_arm_targets.ts`, `code_check.py` | numbers typed in the scene file | mannerisms, blended poses, anything computed at run time, what is in front of what |
| `qa_frames.py`, `qa_shots.py`, `qa_motion.py` | finished pixels | which pixels are an elbow, a face, a spear |

The `staff` pose is a good example. CLAUDE.md has said since 2026-12-09 that it "folds the elbow inward". No check ever
flagged it, because a named pose has no typed numbers to read. The audit finds it on 133 figure-shots in Goliath v3.3.

## 2. What was built
| File | What it is |
|---|---|
| `src/engine/qa/RigProbe.tsx` | when a render starts with `REMOTION_RIG_PROBE=1`, the rig reports its solved joints and what is painted over each face |
| `src/characters/Person.tsx` | name tags on the head, arms, held props and body, and two marker groups. With the probe off nothing is added |
| `tools/probe_scene.mjs` | renders a composition with the probe on and saves the reports (`out/qa/<Comp>_probe.json`) |
| `tools/qa_rig.mjs` | twelve detectors, findings with time ranges, boxed evidence pictures |
| `tools/qa_golden.mjs` + `qa/golden/manifest.json` | 58 stored stills (15 finished videos × 3 frames, 12 rig sheets) and a compare |
| `tools/qa_all.py --comp <Comp>` | runs the probe and the audit inside the one-shot check (FULL and FINAL) |
| `tools/stills_multi.mjs` | `STILLS_ENTRY=<file>` renders from another entry file (used for the old-version test) |

Two things learned about Remotion while building it, both now handled in `RigProbe.tsx`:
- A frame is laid out inside a holder placed at `top: -999999px`. On a browser tab's FIRST frame the holder has no size yet
  when layout effects run. The probe waits (holding the frame with `delayRender`) until the frame is on the page.
- The browser's hit test costs a lot with hundreds of figures. The probe makes layout boxes transparent to it by CSS and
  asks for one element per point instead of the whole stack. A 50-second video with armies takes 4–7 minutes at every 3rd frame.

## 3. Proof
### 3a. Old videos did not change
`GL=angle node tools/qa_golden.mjs` after the `Person.tsx` edit: **PASS — 58 identical, 0 changed, 2 skipped** (the two
skipped frames are FigVideo frames whose plate pictures are not on this PC). Renders are identical run to run, so the
check is trustworthy.

Run again at the end of the task (after the probe rewrite and the `LampRig` elbow fix): 57 identical, 1 changed. The one
changed frame is `LampstandSwitchTest` itself, changed on purpose by the fix in §3d; its stored copy was renewed. Every
finished-video frame is identical.

### 3b. The acceptance test: Goliath v3 before the owner's fixes (commit `0550cef`) against v3.3
The five old scene files were extracted to a temporary folder, probed, and the folder deleted. Nothing was checked out
and `main` did not move. Evidence sheet: `out/ultra/t09/rig_audit_evidence.jpg`.

| The owner's correction on v3 | Caught in the old version? | In v3.3 |
|---|---|---|
| The spear crosses Goliath's face | YES — FAIL FACE-CROSS "a held prop crosses the face", 0:29.6 | gone |
| The crooked free arm (David) | YES — WARN FREE-ARM ×2 at 0:45.8 and 0:47.8, plus elbow 32 units inside the body | gone |
| The gear card words over a face | YES — WARN TEXT-ON-FACE "ALL BRONZE…", 0:36.5 | gone |
| The bearer's hand in front of the shield | NO — see §4 | — |

Totals: old version 14 FAIL / 16 WARN, v3.3 10 FAIL / 14 WARN.

### 3c. v3.3 is NOT quiet — and the findings are real
The task asked for a quiet result on v3.3. It is not quiet, because v3.3 still has arm problems nobody had pointed out
yet. I looked at every FAIL at full size; none is a false alarm.

| # | Where | What |
|---|---|---|
| 1 | 0:01–0:11, 0:25–0:29, 0:36–0:41 (19 s in all, Goliath, the HOOK shot) | his spear arm comes out of the middle of his chest: elbow 51 units inside the body |
| 2 | 0:00–0:11, 0:25, 0:36 (the shield bearer) | one elbow 59 units inside the body, the other arm a chicken wing |
| 3 | 133 figure-shots, 30 s in all (every soldier) | the `staff` pose folds the elbow into the body |
| 4 | 0:16–0:19 (David with his staff) | staff arm, elbow 63 units inside |
| 5 | 0:15 (the Israelite line, MCU) | a spear shaft crosses the face of the man behind |
| 6 | 0:25.9–0:27.3 (over David's shoulder) | David's head hides 76 % of Goliath's face — the subject of the shot |
| 7 | 0:21.9 (David takes the helmet off) | the helmet covers 71 % of his face for half a second (on purpose here — the audit cannot know) |
| 8 | 0:19 (Saul behind David) | David's head covers a third of Saul's face (WARN) |

Also WARN: Goliath's empty hand at belt height reads as a hand on the hip for 24 s; "SANK IN" over his face for 0.3 s.

Finished videos are not changed (standing rule). These are listed for the owner to decide; see PROGRESS.md.

### 3d. First real fix that came from it
On the one-switch test sheet the audit flagged the Galilean woman's chin-touch mannerism: elbow 83 units inside the chest.
`LampRig` now pins the elbows at the sides whenever a mannerism places the hands, not only for explicit hands. After the
fix the FAIL is gone.

## 4. What it cannot see
- **A hand that should be hidden by its own prop** (the bearer's hand in front of the shield). The probe knows the hand and
  the shield overlap, but that is true of every held thing. It would need each prop to say "held from behind". Idea for
  T10 (hands, round two): a `gripSide: 'behind'` flag on hold props, checked by the audit.
- **3D set pieces** (WebGL): a pillar or rock in front of a face. Needs the picture-based fallback (T09 item 3, not built).
- **Props passed through the old `extra` prop**: they count as part of the body.
- **Floating things and things passing through surfaces.** Needs every prop to report its support. Not built.
- **Meaning**: a wrong expression, a confusing picture. Stays with the owner's-eye checklist.

## 5. Still to do in T09 and T32
- T09 item 1, the arm solver: BUILT, see §6. Still open there: an "intent" layer (say what the hand is doing and get
  the target for you), and better named-pose targets for `staff` and `spear` (the solver makes them safe, but the hand
  still sits close to the chest; a staff reads best at about r [172, −308]).
- T09 item 3, the picture-based fallback for 3D sets: not built.
- T32: per-check self-tests (a bad clip and a good clip for every `qa_*` tool), captions-on-faces at full size,
  wiring every check into one pass. The golden frames and the rig audit are the first two parts.

## 6. The natural arm solver (T09 item 1, built 2026-12-18)
**What it is.** A new opt-in Person prop, `armSolve="natural"`. `LampRig` turns it on, so every new video gets it. Old
videos do not pass it and render exactly as before (golden frames: every finished-video frame identical).

**What it does, in plain words.**
1. *Elbows stay at the sides for every pose.* The old "elbows at the sides" rule only worked when a scene typed its own
   hand positions. Named poses (`staff`, `spear`, `book`, `hold`, `scroll`, `thinkChin`, `handOnHeart`, `talking`) went
   around it. Now they do not. Big gestures (orans, arms up, reach, baptize …) are left alone.
2. *The elbow comes forward before it comes inward.* When the hand is too far for the forearm, the elbow first rises
   along the body line (the upper arm looks shorter: it points at the camera), and only then moves a little inside the
   body line (12 units with a full-length upper arm, up to 34 when it is shortened). What is still missing, the hand
   gives up. So a hand at the chin or on the heart has the elbow in front of the ribs, never an arm lying across the chest.
3. *The free hand hangs.* Many named poses park the idle hand 20–45 units above rest, which bent that elbow and read
   as a hand on the hip (the "crooked free arm" in Goliath). A hand within 36 units of rest now goes to rest.
4. *A hand never goes across the face.* If the forearm would enter the inner face, the hand stops at the face edge
   (the cheek or chin). Poses that are meant to cover the face use the explicit `elbows` prop, as before.
5. *No pops.* A hand passing its own shoulder, or crossing from one elbow solution to the other, used to flip the
   elbow in one frame (measured 158 units in a frame). Now it glides.

**Proof.**
- Sheet `ArmSolverTest` (pages 0 and 1): sixteen poses, old solver beside the new one. Rig audit on the new figures:
  **0 FAIL** on both pages (`node tools/qa_rig.mjs … --only-natural`). The old figures on the same sheet: 7 FAIL.
- Motion page (page 2, probed on every frame, `--jumps`): the worst elbow step fell from 158 to about 26 units a
  frame, which is a fast arm, not a pop.
- Golden frames after the Person.tsx edit: every finished-video still identical.

**Where it is still weak (honest list).**
- A hand TARGET swept quickly right through the face makes the hand step back to the face edge fast (up to about 67
  units in one frame in the test). A scene should not put a hand target across a face in the first place.
- `thinkChin`: the wrist stops about 55 units under its target, so the fist sits on the beard below the lip rather
  than on the chin. It reads as "thinking", but a tighter chin touch needs a new target, not the solver.
- The audit rule ELBOW-IN-TORSO changed with this: a SHORTENED upper arm a little inside the body line is now allowed
  (that is an elbow pointing at the camera). A full-length upper arm slanting into the chest still fails, and anything
  more than 38 units inside fails whatever its length.
