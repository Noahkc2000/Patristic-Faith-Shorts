#!/usr/bin/env bash
# Builds the FilmCow clips the manger video uses into public/sfx_lib/manger/ (git-ignored: the repo is public, so the
# raw third-party sounds are never committed). Needs the original FilmCow "Recorded" WAVs in a folder:
#   bash tools/prep_sfx_manger.sh "<folder with the FilmCow Recorded SFX wavs>"
# (get them free from https://filmcow.itch.io/filmcow-sfx, or with tools/get_sfx_library.sh). Licence: docs/FilmCow_license.pdf
set -e
SRC="${1:-public/sfx_lib/filmcow}"; OUT=public/sfx_lib/manger; mkdir -p "$OUT"
find_src() { find "$SRC" -type f -name "$1" | head -1; }
cv() { f=$(find_src "$1"); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
       ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
cv "ambience - swamp.wav" night_insects_swamp.wav -ss 1.5 -t 32          # night insects (steadiest stretch)
cv "ambience - dripping water 2.wav" cave_dripping_water.wav -ss 17.5 -t 32
cv "fiber bundle moved 1.wav" hay_fiber_bundle_moved_1.wav
cv "fiber bundle moved 2.wav" hay_fiber_bundle_moved_2.wav
cv "clothes ruffle 3.wav" cloth_clothes_ruffle_3.wav
cv "clothing movement 10.wav" cloth_clothing_movement_10.wav
cv "clothing movement 14.wav" cloth_clothing_movement_14.wav
cv "paper handled 4.wav" paper_handled_4.wav
cv "ding 2.wav" glint_ding_2.wav
cv "glass ding 6.wav" glint_glass_ding_6.wav
for k in 3 5 8 9 12; do cv "clicky button $k.wav" tick_clicky_button_$k.wav; done
echo "OK: $(ls "$OUT" | wc -l) clips in $OUT"
