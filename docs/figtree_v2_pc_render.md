# Fig tree v2: render the heavy shots on the owner's PC

**For the Claude Code session running on the owner's Windows PC** (folder `ApostolicFaith3D`). The cloud session is
rendering the backgrounds ("plates") at the same time; your job is the two slowest **moving** shots, so the video finishes
hours sooner. The owner is a beginner: explain each step in one plain sentence and ask before installing anything.

PC (setup/machine_report.txt): Windows 11, i7-8750H 6 cores / 12 threads, 16 GB RAM, GTX 1050 Ti Max-Q 4 GB, inside OneDrive.

**First open `docs/pc_render/STATUS.md`: if it says HOLD for a job, do the setup steps but wait (git pull now and then) until it says GO.**

## 0. Rules that still apply
- Read `CLAUDE.md` (the ★★ BLENDER RENDERING RULES and "SAVE TO main") and
  `.claude/skills/apostolic-shorts/LESSONS.md` (the "fig v2" rounds) before rendering.
- Use the SAME code and settings as the cloud. Do not edit `blender_scripts/` to make things faster or to change the look;
  if something must change, write it in `docs/pc_render/STATUS.md` instead (the cloud session reads it).
- Never commit renders, sounds or `assets/` to this public repo (they are git-ignored). Renders go back through the owner's
  PRIVATE repo (step 6).
- OneDrive: the renders are several GB. Ask the owner to **pause OneDrive syncing** while rendering (OneDrive icon by the
  clock → Pause syncing → 24 hours).

## 1. Update the folder
```bash
git status
git pull --rebase origin main
```
If the folder is not a git clone or `git pull` fails, tell the owner and stop; do not delete anything.

## 2. Python + Blender as a Python module (same version as the cloud: bpy 5.2.5 LTS, Python 3.13)
The scripts run as `python blender_scripts/<script>.py` with Blender imported as the `bpy` module, not inside the Blender
app. The owner's installed Blender app (5.3) is not used.
```bash
python --version          # needs 3.13.x. If missing or older: ask the owner to install Python 3.13 from python.org
python -m pip install bpy==5.2.5 numpy pillow
python -c "import bpy; print(bpy.app.version_string)"     # must print 5.2.5 LTS
```

## 3. Download the same 3D models, textures and skies (about 1.3 GB, free CC0 from Poly Haven)
Run in Git Bash (comes with Git for Windows):
```bash
PY=python bash tools/fetch_fig_assets.sh
```

## 4. Graphics card check
`blender/scripts/pro_tools.py` picks the GPU automatically (OptiX, then CUDA). Each render log prints `device GPU` or
`device CPU`.
- If a render stops with "out of memory" / "CUDA error", the scene does not fit in the 4 GB card: re-run that command
  with `AFA_DEVICE=CPU` in front (CPU with 12 threads, still about 2–3× the cloud).
- The landscape scenes (S14) are big and will probably need `AFA_DEVICE=CPU`. Try GPU once; if it fails, use CPU.

## 5. Quality check before the real work (about 5–10 min)
Render the cloud's latest test picture and compare it with the cloud's copy:
```bash
python blender_scripts/fig_plates_land.py --plate olives14 --preview > out_pc_test.log 2>&1
python -c "from PIL import Image, ImageChops, ImageStat; a=Image.open('public/figtree/plates/olives14_preview.png').convert('RGB'); b=Image.open('docs/pc_render/ref_olives14_preview.jpg').convert('RGB').resize(a.size); print('mean difference per channel (0-255):', [round(x,1) for x in ImageStat.Stat(ImageChops.difference(a,b)).mean])"
```
Mean difference under ~6 = the same picture (tiny noise differences are normal). Look at both images too. If it is clearly
different (missing trees, different colours), stop and write what you see in `docs/pc_render/STATUS.md`, then commit and
push it (step 7).

## 6. The jobs (in this order)

**Job A — S14, the sanctuary collapsing ("not one stone left on another"):**
```bash
AFA_SEQ=1 python blender_scripts/fig_temple_fall.py --test > s14test.log 2>&1
```
Open `public/figtree/plates/test_frame.png` at full size: the Temple front seen from the olive grove, the upper courses
breaking away and falling, the dead fig at the left edge. Show it to the owner. If it looks right:
```bash
AFA_SEQ=1 python blender_scripts/fig_temple_fall.py --samples 32 --skip-existing > s14.log 2>&1
```
→ `public/figtree/s14/####.png` + `s14_track.json`. `--skip-existing` means you can stop and restart any time.

**Job B — S12, Solomon's Temple burning (Jeremiah):**
```bash
python blender_scripts/fig_solomon.py --fire --frames 64 --samples 24 --skip-existing > s12.log 2>&1
```
→ `public/figtree/s12/`.

Write a line in `docs/pc_render/STATUS.md` when each job starts and finishes (frames done, minutes per frame, GPU or CPU),
commit and push it (step 7), so the cloud session can skip those jobs.

## 7. Saving
- Text files (STATUS.md): commit and push to `main` of this repo as usual (`git pull --rebase origin main` first).
- Rendered frames go to the owner's PRIVATE repo `Noahkc2000/afa-sfx-private`, never to this public one:
```bash
cd ..
git clone https://github.com/Noahkc2000/afa-sfx-private.git      # once (skip if it already exists)
mkdir -p afa-sfx-private/renders/figtree_v2
cp -r ApostolicFaith3D/public/figtree/s14 ApostolicFaith3D/public/figtree/s12 afa-sfx-private/renders/figtree_v2/
cd afa-sfx-private && git add renders/figtree_v2 && git commit -m "fig v2: s14 + s12 frames from the PC" && git push
```
(Files must each be under 100 MB; single PNG frames are ~3 MB, fine.) Then write "pushed s14/s12 to afa-sfx-private" in
STATUS.md and push that.
