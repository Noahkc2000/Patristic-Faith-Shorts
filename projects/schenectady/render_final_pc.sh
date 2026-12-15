#!/usr/bin/env bash
# FULL-QUALITY render of "This Ship Snapped in Half While Parked" — run on the owner's PC (GPU), not the cloud.
# The cloud drafts are 50 % size at 16 samples; this renders every shot at full 1080x1920.
# Default preset "preview" (48 samples + denoiser): tested 2026-12-15 on s01 frame 60 — looks the same as "final" (128) on a
# phone and renders ~30 % faster. Use PRESET=final for the slowest, cleanest version.
# Usage (Git Bash in the repo folder):  bash projects/schenectady/render_final_pc.sh
# Then:  X3D_PRESET=preview python tools/x3d_sync.py schenectady && npx remotion render X3d-schenectady projects/schenectady/out/schenectady_final_render.mp4 && bash tools/x3d_master.sh projects/schenectady/out/schenectady_final_render.mp4 projects/schenectady/out/schenectady_final.mp4 schenectady
set -euo pipefail
PRESET="${PRESET:-preview}"
cd "$(dirname "$0")/../.."
SHOTS="s01_hook s02_portland s03_trials s04_bang s05_crack s06_hinge s07_question s08_tipper s09_warm s10_cold
       s11_coldnight s12_welded riveted welded s15_glass s16_loop"
for s in $SHOTS; do
  echo "=== $s $(date +%T)"
  python blender_engine/render.py projects/schenectady/shots/$s.py --preset "$PRESET"
done
echo "ALL SHOTS DONE ($PRESET) — next: X3D_PRESET=$PRESET python tools/x3d_sync.py schenectady, then the Remotion render + x3d_master.sh above"
