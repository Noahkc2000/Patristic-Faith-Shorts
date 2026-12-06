#!/usr/bin/env bash
# Builds the clips the prayer video ("Why doesn't God answer some prayers?") uses into public/sfx_lib/prayer/
# (git-ignored: the repo is public, raw third-party sounds are never committed).
# FilmCow (free, commercial use OK; docs/FilmCow_license.pdf) from public/sfx_lib/filmcow (tools/get_sfx_library.sh) and the
# PRIVATE Sonniss picks from public/sfx_lib/pro (tools/get_sfx_pro.sh).   Usage: bash tools/prep_sfx_prayer.sh
set -e
SRC=public/sfx_lib/filmcow; PRO=public/sfx_lib/pro/library; OUT=public/sfx_lib/prayer; mkdir -p "$OUT"
find_src() { find "$SRC" -type f -name "$1" | head -1; }
cv() { f=$(find_src "$1"); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
       ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
pro() { f=$(ls "$PRO"/$1 | head -1); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
        ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
cv "ambience - swamp.wav" night_insects_swamp.wav -ss 1.5 -t 40
cv "leaves rustle 2.wav" leaves_rustle_2.wav
cv "leaves rustle 4.wav" leaves_rustle_4.wav
cv "land in leaves 2.wav" land_in_leaves_2.wav
cv "ding 2.wav" ding_2.wav
for k in 5 8 9; do cv "clicky button $k.wav" tick_clicky_button_$k.wav; done
cv "rock 19 low.wav" rock_19_low.wav
cv "rock 23 low.wav" rock_23_low.wav
cv "rocks handle 17 low.wav" rocks_handle_17_low.wav
cv "body fall 3.wav" body_fall_3.wav
pro "cloth/InMotionAudio_-_Foley_T-Shirt__FOLYClth_ClothMovement24*" cloth_move_24.wav
pro "cloth/InMotionAudio_-_Foley_T-Shirt__FOLYClth_ClothMovement29*" cloth_move_29.wav
pro "amb_nature/*Forest_Crickets_Birds*" forest_crickets_birds.wav -t 40
pro "wind/InMotionAudio_-_Chimney_Wind*" soft_wind.wav -t 40
pro "fire/344_Audio_-_Haunting_Ambiences_Vol._5__FIRECrkl*" torch_crackle.wav -t 20
pro "storms/InMotionAudio_-_Back_Garden_Storm__STORM_StormAmbience11*" storm_rain.wav -t 20
pro "thunder/Jake_Fielding*" thunder_rumble.wav -t 12
echo "OK: $(ls "$OUT" | wc -l) clips in $OUT"
