#!/usr/bin/env bash
# Builds the FilmCow clips the "forgive" video uses into public/sfx_lib/forgive/ (git-ignored; raw library sounds are never
# committed). Source: the FilmCow Recorded SFX library (tools/get_sfx_library.sh). Licence: docs/FilmCow_license.pdf
set -e
SRC="${1:-public/sfx_lib/filmcow}"; OUT=public/sfx_lib/forgive; mkdir -p "$OUT"
find_src() { find "$SRC" -type f -name "$1" | head -1; }
cv() { f=$(find_src "$1"); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
       ffmpeg -nostdin -loglevel error -y -i "$f" "${@:3}" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
# the spatula smoothing the wax: a short, soft wood scrape, high-passed (no low thump), quick fades
cv "wood scrape 2.wav" wax_wipe.wav -ss 0.2 -t 0.9 -af "highpass=f=400,lowpass=f=7000,afade=t=in:d=0.03,afade=t=out:st=0.7:d=0.2"
# the tomb stone rolling back: a heavy drag pitched down, 1.2 s, fades out
cv "scraping across floor 4.wav" stone_roll.wav -ss 0.3 -t 1.4 -af "asetrate=44100*0.72,aresample=44100,highpass=f=90,lowpass=f=5000,afade=t=in:d=0.02,afade=t=out:st=1.0:d=0.4"
echo "OK forgive sfx → $OUT"
