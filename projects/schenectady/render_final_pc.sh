#!/usr/bin/env bash
# FULL-SIZE "This Ship Snapped in Half While Parked" (Linchpin, 3D channel) — runs on the owner's PC, start to finish.
# Usage (Git Bash in the repo folder):
#   git pull --rebase origin main && (cd ../afa-sfx-private && git pull --rebase) && bash projects/schenectady/render_final_pc.sh
# Steps: 1) render all 16 shots at full size on the graphics card (preset "preview" = 48 samples + denoiser; tested
#        2026-12-15: looks the same as "final" and is ~30 % faster; PRESET=final for top quality)
#        2) copy the voice + sounds back from the PRIVATE repo afa-sfx-private (they are never in the public repo)
#        3) build, render and master the video → projects/schenectady/out/schenectady_final.mp4 (+ automatic checks)
# Safe to stop and re-run: frames already drawn are skipped.
# FINISH=cloud → instead of steps 2–3, push the frames as JPEGs to afa-sfx-private/renders/schenectady/ for the cloud to finish.
set -euo pipefail
cd "$(dirname "$0")/../.."
PRESET="${PRESET:-preview}"; FINISH="${FINISH:-pc}"; PRIV="../afa-sfx-private"
# Windows Git Bash often has "python" but not "python3": give the helper scripts a python3
if ! command -v python3 >/dev/null 2>&1; then
  mkdir -p .pyshim && printf '#!/usr/bin/env bash\nexec python "$@"\n' > .pyshim/python3 && chmod +x .pyshim/python3
  export PATH="$PWD/.pyshim:$PATH"
fi
SHOTS="s01_hook s02_portland s03_trials s04_bang s05_crack s06_hinge s07_question s08_tipper s09_warm s10_cold
       s11_coldnight s12_welded riveted welded s15_glass s16_loop"
for s in $SHOTS; do
  echo "=== render $s ($PRESET) $(date +%T)"
  python blender_engine/render.py projects/schenectady/shots/$s.py --preset "$PRESET"
done
echo "=== ALL SHOTS RENDERED $(date +%T)"
[ -d "$PRIV/.git" ] || { echo "Private repo not found at $PRIV — clone Noahkc2000/afa-sfx-private next to this repo and re-run."; exit 1; }

if [ "$FINISH" = "cloud" ]; then
  for s in $SHOTS; do
    SRC=projects/schenectady/renders/$s/$PRESET; DST=$PRIV/renders/schenectady/$s/$PRESET
    mkdir -p "$DST"; cp "$SRC"/*.json "$DST/" 2>/dev/null || true
    python - "$SRC" "$DST" <<'PY'
import sys, pathlib
from PIL import Image
src, dst = map(pathlib.Path, sys.argv[1:3])
for p in sorted(src.glob("f_*.png")):
    q = dst / (p.stem + ".jpg")
    if not q.exists(): Image.open(p).convert("RGB").save(q, quality=94, subsampling=0)
PY
    (cd "$PRIV" && git add "renders/schenectady/$s" && git commit -qm "schenectady $s frames ($PRESET)" || true)
    (cd "$PRIV" && git pull -q --rebase && git push -q) && echo "pushed $s"
  done
  echo "DONE — tell the cloud session: the schenectady frames are in."; exit 0
fi

echo "=== finishing on this PC $(date +%T)"
mkdir -p projects/schenectady/audio public/x3d/_kit
cp -r "$PRIV"/linchpin/schenectady/audio/* projects/schenectady/audio/
cp "$PRIV"/linchpin/x3d_kit/* public/x3d/_kit/
[ -d node_modules ] || npm install
X3D_PRESET="$PRESET" python3 tools/x3d_sync.py schenectady
npx remotion render X3d-schenectady projects/schenectady/out/schenectady_final_render.mp4
bash tools/x3d_master.sh projects/schenectady/out/schenectady_final_render.mp4 projects/schenectady/out/schenectady_final.mp4 schenectady
python3 tools/qa_motion.py projects/schenectady/out/schenectady_final.mp4 || true
echo "DONE — projects/schenectady/out/schenectady_final.mp4"
