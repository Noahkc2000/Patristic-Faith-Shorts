#!/usr/bin/env bash
# Downloads the studio HDRIs used by blender_engine/studio_rig.py (Poly Haven, CC0 — free for any use, no credit needed)
# into assets/hdris/ (git-ignored). Run once per computer:  bash tools/get_studio_hdris.sh [1k|2k|4k]
set -e
cd "$(dirname "$0")/.."
RES=${1:-2k}
mkdir -p assets/hdris
for N in studio_small_09 studio_small_08 brown_photostudio_02 photo_studio_loft_hall monochrome_studio_02 cyclorama_hard_light blue_photo_studio studio_small_03; do
  F=assets/hdris/${N}_${RES}.exr
  [ -s "$F" ] && { echo "have $F"; continue; }
  URL=$(curl -s "https://api.polyhaven.com/files/$N" | python3 -c "import json,sys; print(json.load(sys.stdin)['hdri']['$RES']['exr']['url'])")
  curl -s -L -o "$F" "$URL" && echo "got $F ($(du -h $F | cut -f1))"
  echo "hdri	$N	$RES	CC0 https://polyhaven.com/a/$N" >> assets/LICENSES_polyhaven.txt
done
sort -u -o assets/LICENSES_polyhaven.txt assets/LICENSES_polyhaven.txt
