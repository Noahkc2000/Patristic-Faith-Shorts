#!/usr/bin/env bash
# FULL-SIZE render of any Hard to Fathom (3D channel, formerly Linchpin) video on the owner's PC, start to finish. In a PC Claude session just type:
#   /render-pc <video>        (e.g. /render-pc schenectady)  — or run:  bash tools/x3d_render_pc.sh <video>
# Steps: 1) render every shot in projects/<video>/shots/ at full size on the graphics card (PRESET=preview by default:
#        48 samples + denoiser; tested 2026-12-15 = looks the same as "final", ~30 % faster)
#        2) copy the voice + sounds back from the PRIVATE repo afa-sfx-private/linchpin/<video>/ (never in the public repo; the folder keeps its old name linchpin/)
#        3) build, render, master → projects/<video>/out/<video>_final.mp4 + automatic checks.
# Safe to stop and re-run (drawn frames are skipped). FINISH=cloud pushes JPEG frames for the cloud session to finish instead.
set -euo pipefail
V="${1:?usage: bash tools/x3d_render_pc.sh <video>   e.g. schenectady}"
cd "$(dirname "$0")/.."
[ -d "projects/$V/shots" ] || { echo "No such video: projects/$V"; exit 1; }
PRESET="${PRESET:-preview}"; FINISH="${FINISH:-pc}"; PRIV="../afa-sfx-private"
# Windows Git Bash often has "python" but not "python3": give the helper scripts a python3
if ! command -v python3 >/dev/null 2>&1; then
  mkdir -p .pyshim && printf '#!/usr/bin/env bash\nexec python "$@"\n' > .pyshim/python3 && chmod +x .pyshim/python3
  export PATH="$PWD/.pyshim:$PATH"
fi
# every shot script of the video (kit_*.py are shared building blocks, not shots)
SHOTS=$(cd "projects/$V/shots" && ls *.py | grep -v '^kit_' | sed 's/\.py$//')
for s in $SHOTS; do
  echo "=== render $s ($PRESET) $(date +%T)"
  python blender_engine/render.py projects/$V/shots/$s.py --preset "$PRESET"
done
echo "=== ALL SHOTS RENDERED $(date +%T)"
[ -d "$PRIV/.git" ] || { echo "Private repo not found at $PRIV — clone Noahkc2000/afa-sfx-private next to this repo and re-run."; exit 1; }

if [ "$FINISH" = "cloud" ]; then
  for s in $SHOTS; do
    SRC=projects/$V/renders/$s/$PRESET; DST=$PRIV/renders/$V/$s/$PRESET
    mkdir -p "$DST"; cp "$SRC"/*.json "$DST/" 2>/dev/null || true
    python - "$SRC" "$DST" <<'PY'
import sys, pathlib
from PIL import Image
src, dst = map(pathlib.Path, sys.argv[1:3])
for p in sorted(src.glob("f_*.png")):
    q = dst / (p.stem + ".jpg")
    if not q.exists(): Image.open(p).convert("RGB").save(q, quality=94, subsampling=0)
PY
    (cd "$PRIV" && git add "renders/$V/$s" && git commit -qm "$V $s frames ($PRESET)" || true)
    (cd "$PRIV" && git pull -q --rebase && git push -q) && echo "pushed $s"
  done
  echo "DONE — tell the cloud session: the $V frames are in."; exit 0
fi

echo "=== finishing on this PC $(date +%T)"
mkdir -p projects/$V/audio public/x3d/_kit
cp -r "$PRIV"/linchpin/$V/audio/* projects/$V/audio/
cp "$PRIV"/linchpin/x3d_kit/* public/x3d/_kit/
[ -d node_modules ] || npm install
X3D_PRESET="$PRESET" python3 tools/x3d_sync.py "$V"
npx remotion render "X3d-$V" projects/$V/out/${V}_final_render.mp4
bash tools/x3d_master.sh projects/$V/out/${V}_final_render.mp4 projects/$V/out/${V}_final.mp4 "$V"
python3 tools/qa_motion.py projects/$V/out/${V}_final.mp4 || true
echo "DONE — projects/$V/out/${V}_final.mp4"
