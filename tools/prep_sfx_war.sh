#!/usr/bin/env bash
# Builds the clips the war video ("Can a Christian go to war?") uses into public/sfx_lib/war/ (git-ignored: the repo is
# public, raw third-party sounds are never committed). FilmCow (tools/get_sfx_library.sh) + PRIVATE Sonniss (tools/get_sfx_pro.sh).
# Usage: bash tools/prep_sfx_war.sh
set -e
SRC=public/sfx_lib/filmcow; PRO=public/sfx_lib/pro/library; OUT=public/sfx_lib/war; mkdir -p "$OUT"
find_src() { find "$SRC" -type f -name "$1" | head -1; }
cv() { f=$(find_src "$1"); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
       ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
pro() { f=$(ls "$PRO"/$1 | head -1); [ -n "$f" ] || { echo "missing: $1"; exit 1; }
        ffmpeg -nostdin -loglevel error -y "${@:3}" -i "$f" -ac 1 -ar 44100 -sample_fmt s16 "$OUT/$2"; }
cv "ambience - swamp.wav" night_insects.wav -ss 1.5 -t 55
cv "dagger sheath 3.wav" sheath.wav
cv "rope tighten 2.wav" rope_tighten.wav
cv "footstep dirt 10.wav" step_dirt_1.wav
cv "footstep dirt 13.wav" step_dirt_2.wav
cv "footstep grass 7.wav" step_grass_1.wav
cv "footstep grass 32.wav" step_grass_2.wav
cv "paper handled 2.wav" paper_handled_2.wav
cv "pouring water down sink 2.wav" water_pour.wav
cv "ding 2.wav" ding_2.wav
cv "leaves rustle 2.wav" leaves_rustle_2.wav
pro "swords_armour/David_Dumais*SWING_SCRAPE*" sword_swing.wav
pro "cloth/InMotionAudio_-_Foley_T-Shirt__FOLYClth_ClothMovement24*" cloth_move_24.wav
pro "cloth/InMotionAudio_-_Foley_T-Shirt__FOLYClth_ClothMovement29*" cloth_move_29.wav
pro "amb_nature/*Forest_Crickets_Birds*" forest_crickets_birds.wav -t 55
pro "wind/InMotionAudio_-_Chimney_Wind*" soft_wind.wav -t 55
pro "fire/344_Audio_-_Haunting_Ambiences_Vol._5__FIRECrkl*" torch_crackle.wav -t 30
pro "books_paper/344_Audio_-_Antique_Books__PAPRMisc_Antique_Books_Slow_Page_Turns*" scroll_roll.wav -t 6
pro "water/Epic_Stock_Media*Ripples*" water_ripple.wav -t 8
echo "OK: $(ls "$OUT" | wc -l) clips in $OUT"
