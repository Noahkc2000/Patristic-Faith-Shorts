#!/usr/bin/env bash
# Render a Blender set shot in parallel chunks (headless, virtual display).
# Usage: blender/render.sh <set> <shot> <frames> <out_dir> [jobs=2] [extra args, e.g. --fg --preview]
set -e
SET=$1; SHOT=$2; FRAMES=$3; OUT=$4; JOBS=${5:-2}; shift 5 || shift $#
mkdir -p "$OUT"
per=$(( (FRAMES + JOBS - 1) / JOBS ))
for ((j=0; j<JOBS; j++)); do
  s=$(( j*per + 1 )); e=$(( (j+1)*per )); (( e > FRAMES )) && e=$FRAMES
  xvfb-run -a -s "-screen 0 1280x1024x24" blender --background --python blender/build_scene.py -- \
    --set "$SET" --shot "$SHOT" --frames "$FRAMES" --out "$OUT" --start $s --end $e "$@" > "$OUT/log_$j.txt" 2>&1 &
done
wait
grep -h "RENDER DONE" "$OUT"/log_*.txt
ls "$OUT/bg" | wc -l
