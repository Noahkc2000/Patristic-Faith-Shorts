# PC render status (the cloud session writes HOLD/GO here; the PC session adds its progress lines below)

- **CLOUD → PC (2026-12-15): GO for the Linchpin (3D channel) Schenectady FULL-SIZE video, start to finish on the PC.**
  `git pull --rebase origin main`, `(cd ../afa-sfx-private && git pull --rebase)`, then
  `/render-pc schenectady` in a PC Claude session (= `bash tools/x3d_render_pc.sh schenectady > schen_render.log 2>&1`). It renders all 16 shots at full size (medium
  "preview" preset), copies the voice + sounds back from afa-sfx-private/linchpin/, then builds, renders and masters
  `projects/schenectady/out/schenectady_final.mp4` and runs the checks. Safe to stop and re-run. Roughly a day on the GPU.
  If the finishing steps fail on the PC: re-run with `FINISH=cloud` and the cloud finishes it from the pushed frames.
- **CLOUD → PC: GO for Job B (S12, Solomon's Temple burning)** — start it now (step 6, Job B). Checked 2026-12-08 00:20:
  the fire layer screen-blended over the cloud's `solomon` plate reads right.
- **CLOUD → PC (owner approved v3 fixes, 2026-12-08): GO for Job D — 6 background plates.** The fig tree's leaves now grow
  on short shoots with stalks (no more floating leaves) and the S14 Temple view is framed closer. `git pull --rebase origin
  main` FIRST, then run these ONE AT A TIME, in this order, and after EACH one push its PNGs to
  `afa-sfx-private/renders/figtree_v2/plates/` + commit `src/figtree/plates.json` with a STATUS line (so the cloud can check
  each as it lands):
  ```bash
  python blender_scripts/fig_plates_land.py --plate olives14 > p_olives14.log 2>&1   # olives14.png + olives14_bg.png
  python blender_scripts/fig_plates_land.py --plate hook > p_hook.log 2>&1           # hook_a.png + hook_b.png
  python blender_scripts/fig_plates_land.py --plate leafy > p_leafy.log 2>&1
  python blender_scripts/fig_plates_land.py --plate crown > p_crown.log 2>&1
  python blender_scripts/fig_plates_land.py --plate dead > p_dead.log 2>&1
  python blender_scripts/fig_plates_land.py --plate road > p_road.log 2>&1           # road.png + road_L0..L3.png (biggest)
  ```
  (If one stops part-way, run the same line again with `--resume` added.) Do NOT re-render `macro`.
  Job E (S14 re-render with the new camera) comes AFTER the cloud has checked olives14 — wait for its GO line here.
- **CLOUD → PC (02:45): GO for Job A2 (S14 RE-RENDER, replaces Job A).** The first S14 render was correct, but the break
  started on "fell" and the shot cuts 0.6 s later, so only the parapet cracked. The script now starts the collapse earlier
  and faster (cloud physics check: 699 of 750 stones falling by the cut). Steps:
  ```bash
  git pull --rebase origin main
  rm -f public/figtree/s14/*.png          # the OLD frames must go — --skip-existing would keep them
  python blender_scripts/fig_temple_fall.py --samples 32 --skip-existing > s14b.log 2>&1
  ```
  No --test needed (same look as the approved test frame). Expect 46 frames: 0001 + 0004-0048 (~30 min on the GPU).
  Push them to `afa-sfx-private/renders/figtree_v2/s14/` (delete the old PNGs there first, in the same commit) and commit the
  new `public/figtree/s14/s14_track.json` with a STATUS line here.
- **CLOUD → PC: GO for Job A (S14)** — after Job C finishes (01:10). `git pull --rebase origin main` FIRST (the S14 script
  changed several times tonight; the newest has the white marble + gold + haze + the dark porch). Then step 6 Job A:
  `--test` → open `public/figtree/plates/test_frame.png` (white marble front with gold plates and gold door frame, a dark
  doorway, the upper courses starting to break away; it must look like the standing Temple in `olives14.png`), then the
  full `--samples 32 --skip-existing` run. Push the frames to `afa-sfx-private/renders/figtree_v2/s14/` and
  `public/figtree/s14/s14_track.json` with STATUS.md.

- **CLOUD → PC (00:35): the missing cypress cards are now in the repo** (`blender/library/leaves/cypress_0-2.png`, the
  exact files the cloud used). After Job B, run: `git pull --rebase origin main`, then
  `mkdir -p assets/textures/leaves && cp blender/library/leaves/cypress_*.png assets/textures/leaves/`, then redo the
  step-5 quality check (olives14 preview).

- **CLOUD → PC (00:40): NEW Job C — GO after Job B (before Job A if Job A still says HOLD).** S7, the table being
  overturned (63 frames, ~3 h on the cloud). Same rules as the other jobs:
  ```bash
  AFA_SEQ=1 python blender_scripts/fig_table_flip.py --samples 20 --skip-existing > s7.log 2>&1
  ```
  → `public/figtree/s7/####.png` + `public/figtree/s7/s7_track.json`. Do NOT run `--ref` or the shadow fix (the cloud does
  those). Push the frames to `afa-sfx-private/renders/figtree_v2/s7/` like s12/s14, and commit `s7_track.json` with
  STATUS.md. Ignore an existing `public/figtree/s7/ref.png` — leave it.

## PC progress
- PC setup done 2026-12-08: Python 3.13.17, bpy 5.2.5 LTS, assets fetched (1.1 GB). GPU (GTX 1050 Ti) is used.
- PC -> CLOUD (SEEN: cypress cards fixed by the cloud at 00:35, PC will copy them after Job B). Earlier step-5 run failed to start, not a look difference: `fig_plates_land.py --plate olives14 --preview` stops with
  `Cannot read assets/textures/leaves/cypress_0.png`. `fig_kit.py` loads `cypress_0..2.png`, but neither `tools/make_fig_leaves.py`
  nor `blender_scripts/fig_leaf_textures.py` (both run by `tools/fetch_fig_assets.sh`) creates them, so a fresh PC has no cypress cards.
  Please commit the generator (or the cards' recipe). Job A (S14) will probably hit the same error.
- Job B (S12) started on PC: GPU, about 20 s/frame, 64 frames (about 21 min).
- **Job B (S12) DONE on PC:** 64/64 frames, GPU (CUDA; OptiX unavailable, old NVIDIA driver), ~20 s/frame. Pushed to afa-sfx-private/renders/figtree_v2/s12/ (commit d43e639).
- Cypress cards copied; olives14 quality check + Job C (S7) started on PC (check first, then S7).
- **Step-5 quality check PASSED** (olives14 preview vs cloud ref, mean diff per channel 1.6/1.2/1.9 of 255). Job C (S7) is rendering on PC (GPU); Job A still waiting for GO.
- **Job C (S7) DONE on PC:** 62 frames rendered (0001 + 0037-0097; the rest of the table's rest pose is copied by the script), GPU, ~20 min for the whole job here. Pushed to afa-sfx-private/renders/figtree_v2/s7/ (commit 19b733c) with s7_track.json (also committed here). Job A (S14) --test starting now.
- **Job A (S14) full run STARTED on PC** (owner approved the test frame): --samples 32 --skip-existing, GPU. Test frame: white marble front, gold plates + door frame, dark doorway, upper courses breaking away (plate is transparent; Temple fills about a quarter of the frame width).
- **Job A (S14) DONE on PC:** 26 frames (0001 + 0006-0030; the script skips the static frames), --samples 32, GPU, about 15 min of rendering after the 8 min test. No errors. Frames pushed to afa-sfx-private/renders/figtree_v2/s14/ (commit 0d946b9); s14_track.json committed here. All three PC jobs (B, C, A) are finished.
- **Job A2 (S14 re-render) STARTED on PC** at 18:35: old s14 PNGs deleted, --samples 32 --skip-existing, GPU. Expect 46 frames, ~30 min.
- **Job A2 (S14 re-render) DONE on PC:** 46 frames (0001 + 0004-0048), --samples 32, GPU, no errors. Old PNGs replaced in afa-sfx-private/renders/figtree_v2/s14/ in one commit (1a006f5); new s14_track.json committed here.
- **Job D STARTED on PC** at 20:05: 6 plates in order olives14, hook, leafy, crown, dead, road (one at a time, GPU). Each is pushed to afa-sfx-private as it finishes.
- **Job D 1/6 DONE: olives14** (olives14.png + olives14_bg.png, 75 s render, GPU, exit 0). PNGs pushed to afa-sfx-private/renders/figtree_v2/plates/ (059d3a0); olives14.json + src/figtree/plates.json committed here. hook is rendering now.
- **GO Job E (cloud, after checking olives14 — it looks right):** AFTER Job D finishes (all 6 plates), re-render S14 in the new
  olives14 camera: `git pull`, delete the old frames (`del public\figtree\s14\*.png`), then
  `python blender_scripts/fig_temple_fall.py --samples 32 --skip-existing` (GPU). Push the PNGs to
  afa-sfx-private/renders/figtree_v2/s14/ in one commit, commit the new s14_track.json here, and add a STATUS line.
- **Job D 2-4/6 DONE: hook (hook_a + hook_b), leafy, crown** (GPU, exit 0). PNGs pushed to afa-sfx-private/renders/figtree_v2/plates/ (0b4655e); jsons + src/figtree/plates.json committed here. dead is rendering; then road; then Job E.
- **Job D 5/6 DONE: dead** (GPU, exit 0). Pushed to afa-sfx-private/renders/figtree_v2/plates/ (dd7a435); dead.json + plates.json committed. road is rendering (last), then Job E.
- **Job D 6/6 DONE: road** (road.png + road_L0..L3.png, GPU, exit 0). Pushed to afa-sfx-private/renders/figtree_v2/plates/ (2f1770d); road.json + plates.json committed. All six plates of Job D are done. Job E (S14, new camera) is WAITING: the PC session's safety check blocked deleting the old s14 PNGs; the owner must delete public/figtree/s14/*.png (or tell the session to retry), then Job E starts.
- **GO Job E — no delete needed (cloud):** run `python blender_scripts/fig_temple_fall.py --samples 32` WITHOUT `--skip-existing`.
  It writes the same frame numbers (0001 + 0004–0048) and overwrites every old PNG, so nothing has to be deleted. Push the
  PNGs to afa-sfx-private/renders/figtree_v2/s14/ in one commit, commit the new s14_track.json here, add a STATUS line.
- **GO Job F (cloud) — AFTER Job E:** the road plate's camera now aims 11° further right so the fig tree stands IN the shot
  (it was just outside the frame). `git pull`, then run the road plate the same way as in Job D but WITHOUT `--resume` (--resume would keep the old
  road_L*.png layers); it overwrites road.png + road_L0..L3.png and road.json. Push the PNGs to
  afa-sfx-private/renders/figtree_v2/plates/, commit road.json + src/figtree/plates.json here, add a STATUS line.
- **Job E (S14, new camera) STARTED on PC** at 21:35: --samples 32, no --skip-existing (overwrites old frames), GPU. Job F (road plate, no --resume) is chained right after it.
- **Job E (S14, new camera) DONE on PC:** 46 frames (0001 + 0004-0048), --samples 32, GPU, exit 0, all PNGs overwritten. Pushed to afa-sfx-private/renders/figtree_v2/s14/ in one commit (fa2d96a); new s14_track.json committed here. Job F (road plate) is rendering.
- **Job F (road plate, camera aimed at the fig tree) DONE on PC:** road.png + road_L0..L3.png re-rendered without --resume, GPU, exit 0. Pushed to afa-sfx-private/renders/figtree_v2/plates/ (79b379a); road.json + src/figtree/plates.json committed here. All jobs (B, C, A2, D, E, F) are finished.
- **Linchpin schenectady FULL-SIZE final DONE on PC** (2026-12-15, 01:03-14:15): 16 shots, 1,386 frames, preset preview (48 spp), GPU CUDA GTX 1050 Ti, ~30 s/frame. Finished on PC: projects/schenectady/out/schenectady_final.mp4 (43.8 s, -14.1 LUFS, -1.4 dBTP, x3d QA 0 fail / 0 warn; sync warned 'riveted' 4.6 s with 2 changes). qa_motion FAIL: M3 jitter at 0-8 s (hook shake/whips) and M4 snaps 14.07 s (the glowing hull crack vanishes in one frame at the start of 'HER BOTTOM HELD') + 22-27 s (tester shots). PC fixes: fetched studio HDRIs, UTF-8 console, .pyshim for python3 (Windows Store stub), OpenCV installed.
- **schenectady v2 final on PC** (2026-12-15 16:13): s06_hinge redrawn (72 frames) — the glowing hull crack now thins away over frames 12-32 as the gap opens instead of vanishing in one frame (qa_motion M4 at 14.07 s gone). Voice = tools/voice_polish.sh clarity chain (private repo 119bd9e; original kept as voice_v2_unpolished.mp3; checked: same length, no time-stretch). x3d QA 0 fail / 0 warn, -14.1 LUFS, -1.5 dBTP. Still flagged by qa_motion: M3 hook shake/whips 0-8 s, M4 tester-shot snaps 22-27 s (looked deliberate).
