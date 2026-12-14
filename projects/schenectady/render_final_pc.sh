#!/usr/bin/env bash
# FULL-QUALITY render of "This Ship Snapped in Half While Parked" — run on the owner's PC (GPU), not the cloud.
# The cloud drafts are 50 % size at 16 samples; this renders every shot at 1080x1920, 128 samples (preset "final").
# Usage (Git Bash in the repo folder):  bash projects/schenectady/render_final_pc.sh
# Then:  X3D_PRESET=final python tools/x3d_sync.py schenectady && npx remotion render X3d-schenectady projects/schenectady/out/schenectady_final_render.mp4 && bash tools/x3d_master.sh projects/schenectady/out/schenectady_final_render.mp4 projects/schenectady/out/schenectady_final.mp4 schenectady
set -euo pipefail
cd "$(dirname "$0")/../.."
SHOTS="s01_hook s02_portland s03_trials s04_bang s05_crack s06_hinge s07_question s08_tipper s09_warm s10_cold
       s11_coldnight s12_welded riveted welded s15_glass s16_loop"
for s in $SHOTS; do
  echo "=== $s $(date +%T)"
  python blender_engine/render.py projects/schenectady/shots/$s.py --preset final
done
echo "ALL FINAL SHOTS DONE"
