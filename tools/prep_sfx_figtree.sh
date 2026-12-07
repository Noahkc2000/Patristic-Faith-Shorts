#!/usr/bin/env bash
# Builds the clips the fig tree video ("Why did Jesus kill a fig tree out of season?") uses into public/sfx_lib/figtree/
# (git-ignored: the repo is public, raw third-party sounds are never committed).
# FilmCow (free, commercial use OK; docs/FilmCow_license.pdf) from public/sfx_lib/filmcow (tools/get_sfx_library.sh) and the
# PRIVATE Sonniss picks from public/sfx_lib/pro (tools/get_sfx_pro.sh).   Usage: bash tools/prep_sfx_figtree.sh
set -e
SRC=public/sfx_lib/filmcow; PRO=public/sfx_lib/pro/library; OUT=public/sfx_lib/figtree; mkdir -p "$OUT"
find_src() { find "$SRC" -type f -name "$1" | head -1; }
cv() { f=$(find_src "$1"); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
       ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
pro() { f=$(ls "$PRO"/$1 | head -1); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
        ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
cv "leaves rustle 2.wav" leaves_rustle_2.wav
cv "leaves rustle 4.wav" leaves_rustle_4.wav
cv "paper crunchy 3.wav" paper_crunchy_3.wav
cv "paper crunchy 6.wav" paper_crunchy_6.wav
cv "paper ripping 4.wav" paper_ripping_4.wav
cv "paper handled 2.wav" paper_handled_2.wav
cv "wood bark friction 5.wav" wood_friction_5.wav
cv "wood hitting ground 3.wav" wood_hit_ground_3.wav
cv "wood large landing on grass 2.wav" wood_large_land_2.wav
cv "metal many little hits 1.wav" coins_many_1.wav
cv "metal many little hits 2.wav" coins_many_2.wav
cv "land in leaves 2.wav" land_in_leaves_2.wav
cv "rock 7 low.wav" rock_low_7.wav
cv "rock 12 low.wav" rock_low_12.wav
cv "rock 19 low.wav" rock_low_19.wav
cv "rock 23 low.wav" rock_low_23.wav
cv "crashing through debris 3.wav" debris_3.wav
cv "crashing through debris 9.wav" debris_9.wav
pro "amb_nature/*Meadow_Pipits*" spring_meadow.wav -t 50
pro "wind/InMotionAudio_-_Chimney_Wind*" soft_wind.wav -t 50
pro "crowds/Sonik_Sound_Library_-_Spanish_Wallas__CRWDWalla_Crowd_Walla_Dense*" court_walla.wav -t 30
pro "fire/344_Audio_-_Haunting_Ambiences_Vol._5__FIRECrkl*" fire_crackle.wav -t 30
pro "fire/Ivo_Vicic_-_Campfire_-_Bonfire_FX__24_*" fire_flare.wav -t 8
pro "books_paper/344_Audio_-_Antique_Books__PAPRMisc_Antique_Books_Slow_Page_Turns*" scroll_roll.wav -t 6
pro "cloth/Epic_Stock_Media_-_Fantasy_Game_2*" wing_flap.wav
echo "OK: $(ls "$OUT" | wc -l) clips in $OUT"
