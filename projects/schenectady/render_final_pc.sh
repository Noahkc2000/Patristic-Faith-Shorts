#!/usr/bin/env bash
# FULL-SIZE render of "This Ship Snapped in Half While Parked" — runs on the owner's PC (graphics card), not the cloud.
# Usage (Git Bash in the repo folder):   git pull --rebase origin main && bash projects/schenectady/render_final_pc.sh
#   PRESET=final bash projects/schenectady/render_final_pc.sh   # the slower top-quality version (not needed: looks the same)
# Safe to stop and re-run: frames already drawn are skipped, so it carries on where it stopped.
# Default preset "preview" = full 1080x1920, 48 samples + denoiser. Tested 2026-12-15 (s01 frame 60): looks the same as
# "final" (128 samples) and is ~30 % faster. 16 shots, 1,386 frames.
# When all shots are done it packs the frames as high-quality JPEGs (~0.5 GB) and pushes them to the PRIVATE repo
# afa-sfx-private (renders/schenectady/), shot by shot, so the cloud session can finish the video (voice, sound, captions,
# loudness, checks). Raw frames never go into the public repo.
set -euo pipefail
cd "$(dirname "$0")/../.."
PRESET="${PRESET:-preview}"
SHOTS="s01_hook s02_portland s03_trials s04_bang s05_crack s06_hinge s07_question s08_tipper s09_warm s10_cold
       s11_coldnight s12_welded riveted welded s15_glass s16_loop"
for s in $SHOTS; do
  echo "=== render $s ($PRESET) $(date +%T)"
  python blender_engine/render.py projects/schenectady/shots/$s.py --preset "$PRESET"
done
echo "=== ALL SHOTS RENDERED $(date +%T)"

PRIV="../afa-sfx-private"
if [ ! -d "$PRIV/.git" ]; then
  echo "Private repo not found at $PRIV — clone it next to this repo, then run:  bash $0   (rendering will be skipped)"; exit 1
fi
for s in $SHOTS; do
  SRC=projects/schenectady/renders/$s/$PRESET; DST=$PRIV/renders/schenectady/$s/$PRESET
  mkdir -p "$DST"; cp "$SRC/shot.json" "$DST/"; [ -f "$SRC/track.json" ] && cp "$SRC/track.json" "$DST/"
  python - "$SRC" "$DST" <<'PY'
import sys, pathlib
from PIL import Image
src, dst = map(pathlib.Path, sys.argv[1:3])
for p in sorted(src.glob("f_*.png")):
    q = dst / (p.stem + ".jpg")
    if not q.exists():
        Image.open(p).convert("RGB").save(q, quality=94, subsampling=0)
PY
  (cd "$PRIV" && git add "renders/schenectady/$s" && git commit -qm "schenectady $s frames ($PRESET)" || true)
  (cd "$PRIV" && git pull -q --rebase && git push -q) && echo "pushed $s"
done
git pull -q --rebase origin main
echo "- **PC → CLOUD ($(date '+%Y-%m-%d %H:%M')): schenectady full-size frames DONE ($PRESET)** — all 16 shots pushed to afa-sfx-private/renders/schenectady/." >> docs/pc_render/STATUS.md
git add docs/pc_render/STATUS.md && git commit -qm "STATUS: schenectady full-size frames pushed" && git push -q origin HEAD:main
echo "DONE — tell the cloud session: the schenectady frames are in."
