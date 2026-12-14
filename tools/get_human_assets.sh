#!/usr/bin/env bash
# Downloads the free MakeHuman human-body DATA (CC0 1.0: base mesh, shape targets, expression units, rigs + skin weights)
# into assets/models/makehuman_cc0/ for the 3D explainer pipeline (blender_engine/human.py).
# Only DATA files are kept (obj / json / target.gz). The MPFB add-on's program code is never installed or run:
# blender_engine/human.py is our own loader.  Licence: assets/models/makehuman_cc0/LICENSE.ASSETS.md (CC0).
# Run once per computer:  bash tools/get_human_assets.sh
set -e
cd "$(dirname "$0")/.."
DEST=assets/models/makehuman_cc0
if [ -f "$DEST/3dobjs/base.obj" ]; then echo "MakeHuman CC0 data already present in $DEST"; exit 0; fi
TMP=$(mktemp -d)
git clone -q --depth 1 https://github.com/makehumancommunity/mpfb2 "$TMP/mpfb2"
mkdir -p "$DEST"
cp -r "$TMP/mpfb2/src/mpfb/data/"{3dobjs,targets,rigs,mesh_metadata,poses,expressions,textures} "$DEST/"
cp "$TMP/mpfb2/LICENSE.ASSETS.md" "$DEST/"
find "$DEST" -name "*.py" -delete
rm -rf "$TMP"
echo "OK: $(du -sh $DEST | cut -f1) of CC0 human data in $DEST"
