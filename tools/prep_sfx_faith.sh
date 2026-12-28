#!/usr/bin/env bash
# Trims the real recordings used in "faith" ("Why Isn't Faith Alone Enough?") into public/sfx_lib/faith/ (git-ignored: never commit sound files).
#   bash tools/prep_sfx_faith.sh
# Sources: FilmCow (royalty-free, no credit), CC0 (bb paper pack, Kenney), Mixkit (free licence, no credit), the private Sonniss library
# (GDC licence, no credit). Nothing from Commons_CCBY: no credit line is owed.
set -euo pipefail
cd "$(dirname "$0")/.."
L=public/sfx_lib; F=$L/filmcow; O=$L/faith; M=C:/Users/user/SFX_Library; P=$L/pro/library
B="$M/CC0_lavender/bb - Books, Paper, Writing (Jan 2021)"; K="$M/CC0_lavender/kenney_rpgaudio/Audio"
mkdir -p "$O"
cut_() { # name  source  start  length  [filter]
  ffmpeg -v error -y -ss "$3" -t "$4" -i "$2" ${5:+-af "$5"} -ac 2 -ar 44100 -c:a pcm_s24le "$O/$1.wav"; }
# ---- one-shots (the level of each is set in tools/sfx_faith.py)
cut_ page-1     "$B/Page Turn 1.wav"             1.02 0.85 "highpass=f=250"   # CC0 (bb): one leaf of a book turns over
cut_ pagesoft-1 "$P/books_paper/Cinematic_Sound_Design_-_Paper_Foley__Encyclopedia_Glossy_Page_Turn_Muted.flac" 0.12 0.35 "highpass=f=250"   # Sonniss: a page settles
cut_ skin-1     "$B/Page Turn 2.wav"             0.15 1.25 "highpass=f=450"   # CC0 (bb): soft rustle; a fingertip along paper
cut_ tap-1      "$B/Softcover Tap 2.wav"         0.00 0.20 "highpass=f=180"   # CC0 (bb): a finger pad on paper
cut_ sheet-1    "$F/P/paper handled 1.wav"       0.05 0.60 "highpass=f=250"   # FilmCow: a sheet slides in and lies
cut_ sheet-2    "$F/P/paper handled 1.wav"       0.55 0.60 "highpass=f=250"   # FilmCow
cut_ lift-1     "$F/P/paper picked up 1.wav"     0.25 0.55 "highpass=f=250"   # FilmCow: a sheet lifted off a table
cut_ scratch-1  "$B/Pen Cap Lines 1.wav"         0.27 0.27 "highpass=f=450"   # CC0 (bb): a dry hard point drawn over paper, stroke by stroke
cut_ scratch-2  "$B/Pen Cap Lines 1.wav"         1.23 0.30 "highpass=f=450"   # CC0 (bb)
cut_ scratch-3  "$B/Pen Cap Lines 2.wav"         0.74 0.30 "highpass=f=450"   # CC0 (bb)
cut_ write-1    "$B/Pen Writing 1.wav"           0.40 5.00 "highpass=f=450"   # CC0 (bb): a pen writing on paper
cut_ cloth-1    "$F/C/clothes ruffle 1.wav"      0.28 1.00 "highpass=f=200"   # FilmCow
cut_ cloth-2    "$F/C/clothes ruffle 2.wav"      0.20 1.20 "highpass=f=200"   # FilmCow
cut_ pat-1      "$K/cloth2.ogg"                  0.08 0.16 "highpass=f=180"   # CC0 (Kenney): a palm on wet cloth
cut_ pat-2      "$K/cloth1.ogg"                  0.08 0.14 "highpass=f=180"   # CC0 (Kenney)
cut_ basket-1   "$P/baskets/InMotionAudio_-_Washing_Basket_Foley__FOLYMisc_WashingBasket_PatsMovement12_InMotionAudio_WashingBasketFoley.flac" 0.30 0.70 "highpass=f=300"   # Sonniss: a basket moved
cut_ grip-1     "$K/creak3.ogg"                  0.00 0.33                    # CC0 (Kenney): wood takes weight
cut_ creak-1    "$K/creak2.ogg"                  0.00 0.80 "highpass=f=200"   # CC0 (Kenney): a wooden door on its hinge
cut_ knock-1    "$F/D/door knock 1.wav"          0.112 0.18 "highpass=f=150"  # FilmCow: knuckles on a wooden door, one knock each
cut_ knock-2    "$F/D/door knock 1.wav"          0.292 0.20 "highpass=f=150"
cut_ knock-3    "$F/D/door knock 1.wav"          0.512 0.15 "highpass=f=150"
cut_ shut-1     "$F/D/door close 2.wav"          0.385 0.37 "highpass=f=180"  # FilmCow: a door meets its frame (its low thud taken away)
cut_ inhale-1   "$P/human/SoundBits_-_Vox_Hominis_-_Human_Effort_V__HMNBrth_Panting_Male_02_04_SNDBTS_VH.flac" 4.56 0.48 "atempo=0.65,atempo=0.6,highpass=f=300,lowpass=f=4500"   # Sonniss: a man's breath in, made slow
# ---- places
cut_ bed.street-1  "$M/Mixkit/ambience/375_street_ambience_with_walking_people.flac" 4 30 "highpass=f=220,treble=g=5:f=1800"   # Mixkit: a street with people walking
cut_ bed.chimney-1 "$P/wind/InMotionAudio_-_Chimney_Wind__WINDInt_ChimneyWind05_InMotionAudio_ChimneyWind.flac" 9 30 "highpass=f=220,treble=g=6:f=900"   # Sonniss: wind at the window of an old room
cut_ bed.flame-1   "$M/Mixkit/ambience/1329_campfire_burning_crackles.flac" 0.5 13 "highpass=f=400,lowpass=f=5000"   # Mixkit: tiny crackles of a small flame
cut_ bed.rain-1    "$M/Mixkit/ambience/2394_rain_long_loop.flac" 1 40 "highpass=f=200,lowpass=f=8000"   # Mixkit: steady rain
cut_ bed.rainin-1  "$P/rain/The_Noisery_-_City_Rain__RAINInt_Rain_Light_Interior_Hail_Storm_The_Noisery_City_Rain.flac" 4 30 "highpass=f=200"   # Sonniss: rain heard from indoors
cut_ bed.church-1  "$M/Mixkit/ambience/350_people_coming_into_church.flac" 13 12 "highpass=f=200,lowpass=f=2600"   # Mixkit: people standing in a large church
cut_ bed.wind-1    "$P/wind/344_Audio_-_Extreme_Winds_Vol._1__WINDDsgn_EXT_Eye_Of_The_Storm_344_Audio_Extreme_Winds_Vol_1.flac" 20 40 "highpass=f=250"   # Sonniss: open wind
ls "$O" | wc -l
