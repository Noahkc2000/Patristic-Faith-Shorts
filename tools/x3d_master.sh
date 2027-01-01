#!/usr/bin/env bash
# 3D explainer channel — FINISH a render: the Remotion render's own audio is the mix (voice + tension bed + cues), so this
# only levels it: light 2:1 compression, two-pass loudnorm to −14 LUFS integrated, true peak ≤ −1 dBTP, H.264 CRF 18,
# AAC 192k, faststart (uses the shared tools/master_polish.sh, unchanged), then the channel QA.
#   bash tools/x3d_master.sh projects/<video>/out/<video>_v1_render.mp4 projects/<video>/out/<video>_v1.mp4 <video>
set -e
IN="$1"; OUT="$2"; VIDEO="${3:-}"
[ -f "$IN" ] || { echo "usage: bash tools/x3d_master.sh render.mp4 final.mp4 [video]"; exit 2; }
bash "$(dirname "$0")/master_polish.sh" "$IN" "$OUT" x3d
if [ -n "$VIDEO" ]; then
  PY=python3; python3 -c "" >/dev/null 2>&1 || PY=python     # on the owner's PC python3 is a dead stub
  PYTHONUTF8=1 "$PY" "$(dirname "$0")/x3d_qa.py" "$OUT" --video "$VIDEO" || true
fi
