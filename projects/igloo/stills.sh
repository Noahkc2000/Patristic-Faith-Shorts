#!/usr/bin/env bash
# one small still of each shot named "shot:frame": bash projects/igloo/stills.sh s01_hook:30 s02_inside:30   (PRESET=draft)
cd "$(dirname "$0")/../.."; export PYTHONUTF8=1
for p in "$@"; do s=${p%%:*}; f=${p##*:}; t=$SECONDS
python blender_engine/render.py projects/igloo/shots/$s.py --preset ${PRESET:-draft} --still $f > projects/igloo/renders/$s.log 2>&1 || true
grep -E "Error|line [0-9]+, in" projects/igloo/renders/$s.log | grep -v HIPEW | tail -5; echo "$s f$f $((SECONDS-t))s"; done
