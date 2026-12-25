#!/usr/bin/env bash
# Trims the real recordings used in "baptism" into public/sfx_lib/baptism/ (git-ignored: never commit sound files).
#   bash tools/prep_sfx_baptism.sh
# Sources: FilmCow (royalty-free), CC0 (OpenGameArt mud pack), Mixkit, the private Sonniss library, and the prepared world files.
set -euo pipefail
cd "$(dirname "$0")/.."
L=public/sfx_lib; F=$L/filmcow; W=$L/world; O=$L/baptism; M=C:/Users/user/SFX_Library
mkdir -p "$O"
cut_() { # name  source  start  length
  ffmpeg -v error -y -ss "$3" -t "$4" -i "$2" -ac 2 -ar 44100 -c:a pcm_s24le "$O/$1.wav"; }
# one-shots (level is set in tools/sfx_baptism.py)
cut_ pour-1    "$F/L/liquid pouring 4.wav"            0.00 1.60   # a small stream, at full level from its first moment
cut_ drips-1   "$F/L/liquid pouring 4.wav"            1.60 1.30   # the same water, dying to drops
cut_ mud-1     "$M/CC0_lavender/25-CC0-mud-sfx/mud_04.ogg"  0.00 0.60
cut_ mud-2     "$M/CC0_lavender/25-CC0-mud-sfx/mud_14.ogg"  0.10 0.40
cut_ runoff-1  "$F/W/water splashing small 28.wav"    0.05 1.70
cut_ cloth-1   "$F/C/clothes ruffle 2.wav"            0.18 1.40
cut_ cloak-1   "$F/C/clothes ruffle 3.wav"            0.08 1.60   # heavy cloth
cut_ wade-1    "$F/W/water moving through 11.wav"     0.07 1.20
cut_ wade-2    "$F/W/water moving through 3.wav"      0.02 1.30
cut_ wade-3    "$F/W/water moving through 9.wav"      0.00 1.20
cut_ wade-4    "$F/W/water moving through 5.wav"      0.00 1.00
cut_ body-1    "$F/B/bath getting into.wav"           0.25 1.60   # a real body lowered into water
cut_ swallow-1 "$F/W/water sinking 2.wav"             0.18 1.00   # a dull swallow of water
cut_ bubble-1  "$F/B/bubbles 7.wav"                   0.05 1.00
cut_ surface-1 "$F/W/water moving through 10.wav"     0.07 1.00
cut_ stream-1  "$F/L/liquid pouring 2.wav"            0.10 2.30
cut_ wing-1    "$W/cloth.move-4.wav"                  0.00 0.35   # stand-in: no recording of a dove's wing beat on this PC
cut_ wing-2    "$W/cloth.move-2.wav"                  0.00 0.35
# places
cut_ bed.ripples-1 "$L/pro/library/water/Epic_Stock_Media_-_Public_Spaces_-_Storm__WATRLap_Summer_Tennessee_Lake_Dock_Water_Ripples_Wake_Wave_Gentle_05_Distant_ESM_CPS.flac" 1 40
cut_ bed.river-1   "$M/Mixkit/ambience/2453_sounds_of_the_river_and_birds.flac" 6 40
cut_ bed.reeds-1   "$W/bed.countryside-1.wav"  2 40
cut_ bed.voices-1  "$W/walla.sparse-1.wav"     0 9
cut_ bed.under-1   "$W/bed.lakeshore-2.wav"    4 10
ls "$O"
