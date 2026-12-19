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
- T09 item 1, the arm solver ("what the hand is doing" → a natural shoulder, elbow and palm): not built. The audit now
  gives it a pass/fail test. First customers: the `staff` and `spear` poses, the chin-touch reach (the hand stops 43
  units short of the chin).
- T09 item 3, the picture-based fallback for 3D sets: not built.
- T32: per-check self-tests (a bad clip and a good clip for every `qa_*` tool), captions-on-faces at full size,
  wiring every check into one pass. The golden frames and the rig audit are the first two parts.
