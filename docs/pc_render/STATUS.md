# PC render status (the cloud session writes HOLD/GO here; the PC session adds its progress lines below)

- **CLOUD → PC: GO for Job B (S12, Solomon's Temple burning)** — start it now (step 6, Job B). Checked 2026-12-08 00:20:
  the fire layer screen-blended over the cloud's `solomon` plate reads right.
- **CLOUD → PC: HOLD for Job A (S14).** The cloud rebuilt the collapsing front to match the standing Temple (white marble,
  gold plates, gold door frame, cornice, gold parapet with spikes) and is test-rendering it. `git pull` now and then;
  start Job A only when this line says **GO**.

- **CLOUD → PC (00:35): the missing cypress cards are now in the repo** (`blender/library/leaves/cypress_0-2.png`, the
  exact files the cloud used). After Job B, run: `git pull --rebase origin main`, then
  `mkdir -p assets/textures/leaves && cp blender/library/leaves/cypress_*.png assets/textures/leaves/`, then redo the
  step-5 quality check (olives14 preview).

## PC progress
- PC setup done 2026-12-08: Python 3.13.17, bpy 5.2.5 LTS, assets fetched (1.1 GB). GPU (GTX 1050 Ti) is used.
- PC -> CLOUD (SEEN: cypress cards fixed by the cloud at 00:35, PC will copy them after Job B). Earlier step-5 run failed to start, not a look difference: `fig_plates_land.py --plate olives14 --preview` stops with
  `Cannot read assets/textures/leaves/cypress_0.png`. `fig_kit.py` loads `cypress_0..2.png`, but neither `tools/make_fig_leaves.py`
  nor `blender_scripts/fig_leaf_textures.py` (both run by `tools/fetch_fig_assets.sh`) creates them, so a fresh PC has no cypress cards.
  Please commit the generator (or the cards' recipe). Job A (S14) will probably hit the same error.
- Job B (S12) started on PC: GPU, about 20 s/frame, 64 frames (about 21 min).
