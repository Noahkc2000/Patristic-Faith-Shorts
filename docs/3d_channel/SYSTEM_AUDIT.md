# 3D Explainer pipeline — system audit (2026-12-14)

The pipeline was built and tested in the CLOUD container (Claude Code on the web). The owner's PC (Windows 11, GTX 1050 Ti
4 GB, see `setup/machine_report.txt`) is the fast place for final renders. Everything below runs on both.

| Tool | Cloud container | Owner PC | Notes |
|---|---|---|---|
| OS | Linux x86-64, 4 CPU cores, 15 GB RAM, **no GPU** | Windows 11, i7-8750H 6c/12t, 16 GB, GTX 1050 Ti 4 GB | |
| Blender | **5.2.5 LTS** as the Python module `bpy` (`pip install bpy==5.2.5`) | Blender 5.2 LTS portable (`setup/install_blender.ps1`) | ≥ 4.0 required; scripts use 5.x socket names |
| Cycles | works, CPU only. 1080×1920, 64 spp + OIDN, simple scene ≈ **55 s/frame** | GPU via CUDA/OptiX → ~5–10× faster | `scene.cycles.device` auto-falls back to CPU and says so |
| EEVEE | works only after `apt-get install libegl1 libgl1-mesa-dri libegl-mesa0 libgbm1` (software GL) → ≈ 60 s/frame, no faster than Cycles here | fast on the GPU | Cloud = Cycles; PC = EEVEE for animatics, Cycles for finals |
| Node.js | v22 | install LTS | Remotion 4.0.547 in this repo |
| Remotion | `npx remotion …` (repo root) | same | the 3D studio comps live in `remotion_studio/src/` and are registered in `src/Root.tsx` |
| FFmpeg | 6.1.1 | `winget install ffmpeg` | audio mastering, frame-sequence → mp4 |
| Network (cloud) | allowed: Poly Haven API + files, raw GitHub, PyPI, npm, freesound.org (API key needed) · blocked: Wikipedia, NTSB, CSB, PubMed, Sketchfab, itch.io, blender.org | open | research uses web SEARCH (works); primary pages can be opened on the PC |

## Assets (all legal, free for commercial use)
| What | Where | Licence | Re-download |
|---|---|---|---|
| Human body DATA — MakeHuman base mesh, 1,000+ shape targets, 34 facial expression units, game-engine rig (53 bones) + skin weights | `assets/models/makehuman_cc0/` (71 MB, git-ignored) | **CC0 1.0** (`LICENSE.ASSETS.md`) | `bash tools/get_human_assets.sh` |
| Studio HDRIs (8): studio_small_09/08/03, brown_photostudio_02, photo_studio_loft_hall, monochrome_studio_02, cyclorama_hard_light, blue_photo_studio | `assets/hdris/*_2k.exr` (git-ignored) | **CC0** (Poly Haven) | `bash tools/get_studio_hdris.sh 2k` |
| Sound effects — FilmCow Recorded Sounds (3,816 WAVs) | `public/sfx_lib/filmcow/` (git-ignored) | royalty-free, commercial OK | `bash tools/get_sfx_library.sh` |
| Sound effects — Sonniss GDC pro library (owner's PRIVATE repo) | `/home/user/afa-sfx-private` (cloud) or `afa-sfx-private/` | Sonniss licence: use in videos, never share the files | `bash tools/get_sfx_pro.sh` (cloud: attach the repo first) |

## Why our own human loader
The MakeHuman project's Blender add-on (MPFB) is program code; we only use its CC0 DATA. `blender_engine/human.py` reads the
obj/targets/rig/weights files itself and builds the character (body shape, face, eyes, teeth, rig, skin, clothes, hair).

## Speed plan (render budget per Short ≈ 40 s = 1,200 frames)
- Cloud CPU at full 1080×1920 / 64 spp ≈ 18 h per Short → cloud is for LOOK TESTS, stills and half-res animatics.
- `blender_engine/render.py --preset draft` = 540×960, 16 spp + denoise (≈ 1/12 of the cost) for motion checks.
- `--preset final` on the owner's PC (GPU, Cycles 96–128 spp, adaptive 0.02, OIDN) or EEVEE `--preset eevee_final`.
- Share frames between machines/processes: `render.py SHOT.py --preset final --split 2 --part 1` (and `--part 2` elsewhere);
  frames that already exist are skipped, so a stopped render resumes where it left off.
- Static camera shots: a later speed-up is to render the background once and only the moving object (holdout layers) —
  not built yet.
