# 05 camera stage: running state

Kept current after every large step, so a break loses nothing. Newest at the bottom.

## Step 1: read (done)

- Read the brief, CLAUDE.md, the camera code (`src/engine/camera/`, 3,066 lines), the tools (`plan_camera.ts`,
  `qa_camera.ts`, `qa_camera_plan.py`, `qa_shots.py`, `shots_from_probe.ts`, `probe_scene.mjs`, `qa_walk.ts`), the skill
  shot-design, RULES_CURRENT (stages 1 to 4), the walking code (`Locomotion.ts`, `WalkPlace3.ts`), the 3D stage
  (`Stylized3DEnvironment.tsx`), the set kit (`sets/Kit.tsx`).
- Facts found: people are drawn OVER the 3D set (back canvas, people, then a `foreground` canvas). A walker in depth is
  drawn from the front (`locoRig(f, {place: routePlace3(cam, at)})`) or from behind (`back`). A side-on walker needs
  `yaw`, which is still OFF (RULES_CURRENT, T05). `tools/qa_walk.ts` already measures a foot that slides with the camera
  taken out.

## Step 2: two helpers, research and measurement (done)

- Research (Opus high): `05_raw_camera_research.md`, 498 lines, 86 sources opened. Its own limits: most pages read
  through a summarising fetch tool; four books only second-hand; several pages blocked.
- Measurement (Opus high): `05_measure.json` (422 shots of 21 finished videos) and `05_raw_camera_measure.md`.
  Totals: push in 302 of 422 (72 %), still 40 (9 %), 226 of 401 cuts repeat the move, 7 shots follow a walker,
  381 shots have no written reason, 147 camera functions built and 133 never called by a finished video.
  Comparison shots named: Goliath V4 16.13 to 19.10 s (follow), Daniel 6.00 to 8.83 s (pull out), Cana 17.33 to 20.53 s
  (holy figure speaks).

## Step 3: build (in progress)

Plan, in this order:
1. `src/engine/camera/Recipes.ts` + `src/engine/camera/qa_recipes.ts` (new files; `index.ts` NOT touched, so golden is
   not needed for them).
2. `tools/camera_pick.py` + `docs/ideas/camera_when.json` (the when table) with `for`, `check`, `stats`, `--self-test`.
3. `docs/ideas/picture_bank/_view_camera.json` (move, lens, reason for the 68 views).
4. The draft check: `tools/qa_camera_draft.ts` (new) called from `tools/qa_camera_plan.py` only when a video has
   `docs/<video>/camera_moves.json`.
5. Proof comps under `src/sheets/stage5/`, registered in `src/Root.tsx`; clips into `out/characters/stage5/clips/`.
6. Fresh eyes, checklist rows, RULES_CURRENT section, skill text, report.

Nothing is committed. No file of a finished video is touched.

## Step 3, state on 2026-12-25 evening

Done and checked:
- `src/engine/camera/Recipes.ts` (new): followWalker (behind, lead, beside), pullOut (now with `yaw1`: it may turn as it
  pulls back), pushIn, panWith, tiltUp, craneUp, arcSmall, rackBetween, enterByDoor (now with `eyeY`), lockOff,
  checkRecipes. Each returns the camera, a MoveNote and its own check.
  `npx tsx src/engine/camera/qa_recipes.ts` -> "qa_recipes: PASS: 54 checks passed, 0 failed" (run again after the two additions).
- `docs/ideas/camera_when.json` + `tools/camera_pick.py` (new): 22 situations, 17 moves.
  `PYTHONUTF8=1 python tools/camera_pick.py --self-test` -> "PASS: 49 checks passed, 0 failed · 22 situations, 68 views".
- `docs/ideas/picture_bank/_view_camera.json` (new): a camera for each of the 68 views. `tools/picture_pick.py` reads it
  (two small additions; before-copy in the scratchpad). `picture_pick --self-test` PASS 88, `qa_story --self-test` PASS 142.
- `src/sheets/stage5/Stage5Hall.tsx` (the test passage, a HeroSetDef that is NOT registered), `CameraStage5.tsx` (ten
  comps: six clips and the four ways), `qa_stage5.ts` (each clip's recipe checks itself against the walls).
  `src/Root.tsx`: one import and one block of ten comps beside the stage 4 comp (before-copy in the scratchpad).
  `npx tsx src/sheets/stage5/qa_stage5.ts` -> "qa_stage5: PASS: 10 clips, 0 FAIL, 0 WARN".

Found while building (kept for the report):
- The first hall was 3 m wide and lit from behind the wall: grey and flat, and the walker hid the door. Now 2.3 m clear,
  the low sun comes in between the columns, the walker stands left of the middle and the lens a little above his head.
- A side follow from 7.6 m with a long lens FAILED its own parallax check (columns and wall moved together). Now 46
  degrees from about 5 m.
- The 2027 step is 0.43 m, so a brisk walker covers under 1 m a second: a "long hallway" is about 6 m in a 6 s clip.
- A back view shows no arm swing (the swing is toward the lens and away). The shoulders read as attached sleeves.

Still to do: render the clips under the lock, strips and fresh eyes, `four_ways`, the three "old on top" comparisons,
the contact sheet, the draft check `tools/qa_camera_draft.ts`, the checklist rows, RULES_CURRENT, the research and
diagnosis pages, the skill text, the report, all checks.

## State at about 22:20 (2026-12-25)

Done since the last note:
- `05_CAMERA_RESEARCH.md` and `05_CAMERA_DIAGNOSIS.md` are written (from the two raw files).
- `tools/qa_camera_draft.ts` runs: `--self-test` -> "PASS: 21 checks passed, 0 failed". On the real probes of the three
  follow clips with a small plan it prints PASS; with an empty reason it FAILS (REASON); "He walks" with no holy field is
  taken as holy. It now also writes `--out <file>` for the checklist.
- `tools/checklist.py`: rows B3W (the camera plan) and E2C (the camera check), asked only where
  `docs/<video>/camera_plan.json` exists. `docs/BUILD_CHECKLIST.md` regenerated (68 steps). Nicholas before / after: only
  the two new rows differ, both "not used"; still "39 done, 9 missing, 10 to look at by eye."
- All ten clips rendered once. `qa_walk` on five probes: PASS, worst planted-foot slide 0.00 to 0.40 px a frame.
- Two "old on top, new below" clips built with ffmpeg (`cmp_follow`, `cmp_holy`); the old videos were only read.

Found by looking and by the probe, and repaired before fresh eyes (re-renders are queued under the lock):
- A walker's hands were set to another pose the moment he stopped: a one-frame jump (wrist 13 to 17 px, the hand turned).
  The switch is removed: the walk's own resting hands stay.
- The side walker is now drawn with the stage 2 side walk (profile), placed and sized by the camera.
- At night the basket in the passage was a black shape in the pull-out's last frame: taken in for the night.
- **The size words were wrong for the new figure.** The house numbers (close 1.9 m of picture height, 2.3, 3.0, 3.8) were
  made for the old big-headed figure. On a 2027 figure 2.3 m shows the whole person down to the ankles. The table now
  says so, and the holy clip is re-framed to the whole person (3.3 to 3.05 m), like the Cana shot.
- The recipe check caught my first re-frame ("the lens goes under 20 cm above the floor").
- The real walked distance in the clips is 4 to 5 m (the route is longer, the clip shows its end). Labels corrected.

Still to do: `four_ways`, `cmp_pullout`, the contact sheet, strips of the final clips, fresh eyes, RULES_CURRENT, the
skill text, the report, all checks.

## State at about 22:50 (2026-12-25)

DONE since the last note:
- The draft check (`tools/qa_camera_draft.ts`) tells an ENTRANCE over the edge (a WARN, "ENTERS") from a person who was
  whole and is CUT by the move, or a shot that ends on a cut head (a FAIL, "CUT"). A slow push of under 10 % is named a
  push, not an arc. It prints the lens angle to the eyes. Self-test: PASS, 23 checks.
- Fresh eyes so far, word for word in `05_fresh_eyes.md`: pull_out, follow_beside (first version), follow_behind,
  follow_lead. All four carried the point in the viewer's own sentence. Every one named the flat-card look.
- After those answers the clips got three changes and ALL TEN are being rendered again (batch btedwdgg8, under the lock):
  people in the sun throw a shadow in their own shape (`shapeShadows`, the opt-in of light/ShapedShadow.ts, set in
  `CameraStage5.tsx` only); a walker gets a fifth darker inside a column's shadow (`columnShade`, brightness only; its
  times match the frames the viewers named); the basket and the stone jar stand where no clip ENDS with them cut by the
  edge, and the leaning amphora is gone (it sat under Christ's open hand).
- pull_out keeps the father where he stands: moving him cannot bring the edge crossing under about 0.4 s, and at
  2 m from the lamp the link to it is lost. Reported as it is.

NEXT, in this order: strips of the final clips and my own look (head to feet) · `four_ways.sh`, `cmp.sh` three times,
`sheet.py` · fresh eyes for holy_speaks, door_enter, four_ways and the changed follow_beside · the draft check on the six
new probes · the section in `docs/RULES_CURRENT.md` · `05_skill_fixes/camera.fix.txt` · `05_CAMERA_REPORT.md` · every
check of the brief · the hand-back.

Golden: still NOT needed (no existing rig or engine file was edited; `Recipes.ts` and `qa_recipes.ts` are new and nobody
imports them; `tools/checklist.py`, `tools/picture_pick.py` and `src/Root.tsx` are not rig or engine files).

## State at about 23:20 (2026-12-25): FINISHED, handed back to the caller

Everything the brief asks for is done. Read `05_CAMERA_REPORT.md` first.

- The ten clips are final and match the code as it stands (`out/characters/stage5/clips/`; the sheet
  `out/characters/stage5/sheets/angles.png`; three "old on top, new below" clips `cmp_*.mp4`; `four_ways.mp4`).
- Fresh eyes: nine viewers, seven clips, word for word in `05_fresh_eyes.md`. All seven carried the point; every viewer
  said flat card; the side walker fails his view. Not shown again after their last change: follow_behind, follow_lead
  (shaped shadow and column shade added afterwards), follow_beside (both taken out again).
- The table carries four tested notes (`tested` in `docs/ideas/camera_when.json`), printed by `camera_pick.py for`.
- Wired in: checklist steps B3W and E2C; the section "Added 2026-12-25 (stage 5)" in `docs/RULES_CURRENT.md`.
- Skill text PREPARED, not installed: `05_skill_fixes/camera.fix.txt` (three append blocks; the apply tool's ALLOWED
  list refuses the three paths, as in stages 1 to 4).
- Every check of the brief passes; the last lines are in the report, section 9. Golden was not needed and not run.
- The render lock `out/.render_lock` is free. Nothing was committed.

FOR THE CALLER TO DECIDE (report, section 8): which metres the words CU / MCU / MS mean for a 2027 person;
`ShotPresets.ts` still allowing a high angle on a holy figure; whether the channel should push in less.

## After the independent review (2026-12-25)

The reviewer repaired the guard (`camera_pick.py`, `Recipes.ts`, `qa_camera_draft.ts`), 11 table and view entries, drew three clips
again (follow_behind, way_behind, holy_speaks), cut two comparisons again (cmp_follow, cmp_holy) and put four_ways together again. The numbers
above are the ones from before. The state now: `05_verify.md`.
