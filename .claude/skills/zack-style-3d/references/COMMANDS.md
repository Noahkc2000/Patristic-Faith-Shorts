# COMMANDS — from a locked idea to an uploaded Short

Run everything from the repo root. Cloud = Claude Code on the web (CPU only). PC = the owner's Windows machine (GPU).

## 0. One-time setup (each machine)
```bash
pip install --break-system-packages bpy==5.2.5 numpy pillow scipy   # cloud (Blender as a Python module)
bash tools/get_human_assets.sh          # CC0 human data → assets/models/makehuman_cc0/
bash tools/get_studio_hdris.sh 2k       # 8 CC0 studio HDRIs → assets/hdris/
bash tools/get_sfx_library.sh           # FilmCow sounds → public/sfx_lib/filmcow/
python3 tools/x3d_sfx_kit.py            # the house sound kit → public/x3d/_kit/
python3 blender_engine/test_scene.py    # lookdev benchmark → projects/test_preview.png (check it looks right)
```
PC: Blender 5.2 LTS (`setup/install_blender.ps1`) runs the same scripts as
`blender -b -P blender_engine/render.py -- projects/<v>/shots/s01_hook.py --preset final`.

## 1. Idea → script
```
/viral-idea-hunter                                  # 3 researched ideas; lock one; it prints the production prompt
mkdir -p projects/<v>/shots projects/<v>/audio
# write projects/<v>/script.txt (+ the shot table in projects/<v>/shots.md)
python3 tools/x3d_script_check.py projects/<v>/script.txt
```

## 2. Voice
Record in ElevenLabs (the channel voice the owner chose) → `projects/<v>/audio/voice_raw.mp3`, then:
```bash
python3 -c "import sys; sys.path.insert(0,'tools'); from pathlib import Path; import x3d_sync; x3d_sync.transcribe(Path('projects/<v>/audio/voice_raw.mp3'), Path('projects/<v>/words_raw.json'))"
python3 tools/tighten_vo.py projects/<v>/audio/voice_raw.mp3 projects/<v>/words_raw.json projects/<v>/audio/voice.mp3 projects/<v>/words.json --max 0.30 --lead 0.05
```

## 3. Shots (one file each: projects/<v>/shots/sNN_name.py with SHOT = dict(frames=…) and build(ctx))
```bash
python3 blender_engine/render.py projects/<v>/shots/s01_hook.py --still 1     # frame 0 check, full size
python3 blender_engine/render.py projects/<v>/shots/s01_hook.py --still 30
python3 blender_engine/render.py projects/<v>/shots/s01_hook.py               # draft: all frames (cloud)
python3 blender_engine/render.py projects/<v>/shots/s01_hook.py --preset final # PC GPU (or --split 2 --part 1/2)
```
Output: `projects/<v>/renders/<shot>/<preset>/f_0001.png …` + `shot.json` (+ `track.json` for HUD points).
Set `"preset": "final"` per shot in spec.json once the finals exist.

## 4. Assemble
```bash
python3 tools/x3d_sync.py <v> --check        # plan table + warnings, copies nothing
python3 tools/x3d_sync.py <v>                # frames → JPEG, voice levelled, build.json
npm run studio                               # preview: X3D-Explainer / X3d-<v>
npx remotion still X3d-<v> /tmp/f.png --frame=120          # a single frame
npx remotion render X3d-<v> projects/<v>/out/<v>_v1_render.mp4
bash tools/x3d_master.sh projects/<v>/out/<v>_v1_render.mp4 projects/<v>/out/<v>_v1.mp4 <v>
python3 tools/qa_motion.py projects/<v>/out/<v>_v1.mp4
```

## 5. Upload pack (write it to projects/<v>/youtube.md)
Title ≤ 60 characters · description 1–2 sentences + one sources line + `#Shorts` + 2 topic tags · pinned comment with
every source (from the idea ledger) and one honest question · "Altered or synthetic content" ticked if the voice is AI.

## Folders
```
blender_engine/          the 3D engine (core, materials, studio_rig, camera_and_motion, cutaway, human, render.py)
remotion_studio/src/     the Remotion composition (registered in src/Root.tsx)
projects/<v>/            spec.json, script.txt, shots/, audio/, words.json (tracked) · renders/, out/ (local only)
public/x3d/              synced frames + kit (local only, rebuilt by x3d_sync / x3d_sfx_kit)
assets/models|hdris|sfx  downloaded CC0/royalty-free assets (local only)
tools/x3d_*.py|sh        sync, sound kit, script check, QA, master
tools/idea_hunter/       idea log + helpers (viral-idea-hunter)
```

## PC full-size render + private media (2026-12-15)
Raw audio never goes in the public repo. After the voice is final, copy `projects/<v>/audio/` to
`afa-sfx-private/linchpin/<v>/audio/` (and any new kit sounds to `afa-sfx-private/linchpin/x3d_kit/`; the private folder keeps
the old name `linchpin/` after the 2026-12-17 rename to Hard to Fathom, so old paths still work) and push it, so a
Claude session on the owner's PC can pull everything. On the PC the owner just types `/render-pc <v>` (.claude/commands/render-pc.md → `tools/x3d_render_pc.sh <v>`, works for
every video, no per-video script needed): render every shot (preset `preview`) → restore the audio from the private repo →
x3d_sync (`X3D_PRESET=preview`) → Remotion → x3d_master → qa_motion. `FINISH=cloud` pushes JPEG frames for the cloud instead.
