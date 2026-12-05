#!/usr/bin/env bash
# Builds the clips the canon video ("Who actually chose the books of the Bible?") uses into public/sfx_lib/canon/
# (git-ignored: the repo is public, raw third-party sounds are never committed).
# FilmCow (free, commercial use OK; docs/FilmCow_license.pdf) from public/sfx_lib/filmcow (tools/get_sfx_library.sh) and the
# PRIVATE Sonniss picks from public/sfx_lib/pro (tools/get_sfx_pro.sh).   Usage: bash tools/prep_sfx_canon.sh
set -e
SRC=public/sfx_lib/filmcow; PRO=public/sfx_lib/pro/library; OUT=public/sfx_lib/canon; mkdir -p "$OUT"
find_src() { find "$SRC" -type f -name "$1" | head -1; }
cv() { f=$(find_src "$1"); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
       ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
pro() { f=$(ls "$PRO"/$1 | head -1); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
        ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
cv "book throw 3.wav" scroll_land_book_throw_3.wav
cv "book throw 5.wav" scroll_land_book_throw_5.wav
cv "paper handled 2.wav" paper_handled_2.wav
cv "table hit 1.wav" stamp_table_hit_1.wav
cv "table hit 2.wav" stamp_table_hit_2.wav
cv "book flopping around 2.wav" books_rattle_book_flopping_2.wav
for k in 3 5 8 9 12; do cv "clicky button $k.wav" tick_clicky_button_$k.wav; done
cv "ambience - swamp.wav" night_insects_swamp.wav -ss 1.5 -t 32
pro "books_paper/Cinematic_Sound_Design*Page_Turn*" page_turn_modern.wav
pro "crowds/TheWorkRoom_-_South_African_Walla__SAV004*" hall_murmur_walla.wav -t 30
pro "sea/*Soft_Waves_Cliffs*" sea_soft_waves.wav -t 30
pro "amb_nature/*Meadow_Pipits*" meadow_birds.wav -t 30
echo "OK: $(ls "$OUT" | wc -l) clips in $OUT"
