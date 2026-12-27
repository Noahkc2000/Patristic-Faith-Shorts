#!/usr/bin/env bash
# Trims the real recordings used in "sin" ("Where did sin come from?") into public/sfx_lib/sin/ (git-ignored: never commit sound files).
#   bash tools/prep_sfx_sin.sh
# Sources: FilmCow (royalty-free, no credit), CC0 / public domain (lavender packs, Wikimedia Commons), Mixkit (free licence, no
# credit), the private Sonniss library (GDC licence, no credit). Nothing from Commons_CCBY: no credit line is owed.
set -euo pipefail
cd "$(dirname "$0")/.."
L=public/sfx_lib; F=$L/filmcow; O=$L/sin; M=C:/Users/user/SFX_Library; P=$L/pro/library
B="$M/CC0_lavender/bb - Books, Paper, Writing (Jan 2021)"
MEADOW="$P/amb_nature/Just_Sound_Effects_-_Highlands_of_Norway__AMBSwmp_Meadow_Pipits_calling_many_Insects_humming_Wind_blowing_through_Grass_JSE_HoN_Stereo.flac"
mkdir -p "$O"
cut_() { # name  source  start  length  [filter]
  ffmpeg -v error -y -ss "$3" -t "$4" -i "$2" ${5:+-af "$5"} -ac 2 -ar 44100 -c:a pcm_s24le "$O/$1.wav"; }
insect_() { # name  rate   one insect flying past in the meadow recording: only its own wing tone (312 Hz) and the overtones are kept,
  # so the wind behind it is gone; played slower, the tone comes down to a bee's or a fly's
  local g="[0:a]aresample=44100,asplit=8" i f w m=""
  for i in 1 2 3 4 5 6 7 8; do g+="[a$i]"; done
  for i in 1 2 3 4 5 6 7 8; do f=$((312*i)); w=$((50+24*i)); g+=";[a$i]bandpass=f=$f:width_type=h:w=$w,bandpass=f=$f:width_type=h:w=$w[b$i]"; m+="[b$i]"; done
  ffmpeg -v error -y -ss 8.27 -t 0.80 -i "$MEADOW" -filter_complex "$g;${m}amix=inputs=8:normalize=0,asetrate=44100*$2,aresample=44100[o]" -map "[o]" -ac 2 -c:a pcm_s24le "$O/$1.wav"; }

# ---- one-shots (the level of each is set in tools/sfx_sin.py)
cut_ leafturn-1 "$F/L/leaves rustle 5.wav"            0.03 0.55   # FilmCow: a few leaves moved by hand
cut_ drop-1     "$F/S/splash small 9.wav"             0.02 0.28   # FilmCow: a very small wet splash on a hard surface
cut_ grassup-1  "$F/B/bushes 12.wav"                  0.12 0.55   # FilmCow: light undergrowth
cut_ birdcall-1 "$M/Commons_PD/bulbul/Pycnonotus_sinensis_call.flac" 8.74 0.46 "highpass=f=900"   # CC0 (The Nature Box): one bulbul, one call
cut_ spray-1    "$F/B/branch moved 5.wav"             0.04 0.90   # FilmCow: a small leafy branch let go
cut_ handleaf-1 "$F/L/leaves rustle 4.wav"            0.12 0.80   # FilmCow
cut_ handleaf-2 "$F/L/leaves rustle 2.wav"            0.12 0.62   # FilmCow
insect_ bee-1 0.72                                                # Sonniss (Just Sound Effects, Highlands of Norway)
insect_ fly-1 0.66                                                # the same insect, a little lower
cut_ scales-1   "$F/W/wood bark friction 28.wav"      0.03 0.36 "highpass=f=350"   # FilmCow: something dry rubbed on bark
cut_ scales-2   "$F/W/wood bark friction 22.wav"      0.05 0.82 "highpass=f=350"   # FilmCow
cut_ scales-3   "$F/W/wood bark friction 15.wav"      0.02 0.66 "highpass=f=350"   # FilmCow
cut_ snap-1     "$F/F/footstep on branch light.wav"   0.285 0.16  # FilmCow: a thin twig gives
cut_ spring-1   "$F/B/branch moved 3.wav"             0.53 0.75   # FilmCow: a branch springs back
cut_ inhale-1   "$P/human/SoundBits_-_Vox_Hominis_-_Human_Effort_V__HMNBrth_Panting_Male_02_04_SNDBTS_VH.flac" 4.56 0.48 "lowpass=f=5000"   # Sonniss: a man's breath in
cut_ exhale-1   "$P/human/SoundBits_-_Vox_Hominis_-_Human_Effort_V__HMNBrth_Panting_Male_02_04_SNDBTS_VH.flac" 5.40 0.60 "highpass=f=300,lowpass=f=3200"   # Sonniss: a man's breath out
cut_ breathf-1  "$P/human/SoundBits_-_Vox_Hominis_-_Human_Effort_V__VOXCry_Crying_Female_04_05_SNDBTS_VH.flac" 0.03 0.42 "lowpass=f=6000"   # Sonniss: a woman's quick breath (no voice in it)
cut_ breathf-2  "$P/human/SoundBits_-_Vox_Hominis_-_Human_Effort_V__VOXCry_Crying_Female_04_05_SNDBTS_VH.flac" 1.42 0.36 "lowpass=f=6000"   # Sonniss: a woman's short breath in
cut_ bite-1     "$F/C/cat eating.wav"                 13.625 0.20 "highpass=f=450,lowpass=f=6500"   # FilmCow: one real crunch of teeth (stand-in for a man's bite)
cut_ tear-1     "$F/B/bushes 13.wav"                  0.035 0.45  # FilmCow: a leafy stem torn away
cut_ duck-1     "$F/B/bushes 9.wav"                   0.10 0.60   # FilmCow: a body going down into a bush
cut_ penline-1  "$B/Pen Cap Lines 1.wav"              1.23 0.40 "highpass=f=450"   # CC0 (bb): a dry hard point drawn over paper
cut_ penline-2  "$B/Pen Cap Lines 2.wav"              0.74 0.40 "highpass=f=450"   # CC0 (bb)
cut_ penline-3  "$B/Pen Cap Lines 1.wav"              0.27 0.27 "highpass=f=450"   # CC0 (bb)
cut_ penwrite-1 "$B/Pen Writing 3.wav"                0.20 0.85 "highpass=f=450"   # CC0 (bb): a pen writing on paper
cut_ sleeve-1   "$F/C/clothes ruffle 1.wav"           0.28 1.00   # FilmCow
cut_ flutter-1  "$F/M/match 2.wav"                    0.78 0.86 "lowpass=f=5000"   # FilmCow: a small flame burning
cut_ dryleaf-1  "$F/F/footstep grass and leaves small 3.wav" 0.035 0.20 "highpass=f=700"   # FilmCow: one light touch on dry leaves
cut_ crow-1     "$M/Commons_PD/raven/Yellowstone_sound_library_-_Common_Raven_-_001.flac" 7.38 0.46 "highpass=f=400,lowpass=f=3000"   # public domain (US National Park Service): a raven
cut_ wither-1   "$F/F/fiber bundle moved 2.wav"       0.55 1.15 "highpass=f=500"   # FilmCow: a bundle of dry fibres
cut_ wither-2   "$F/F/fiber bundle moved 1.wav"       0.80 1.10 "highpass=f=500"   # FilmCow
cut_ figleaf-1  "$F/F/fronds wiggling around 2.wav"   0.12 0.95   # FilmCow: broad leaves moved
cut_ figleaf-2  "$F/F/fronds wiggling around 3.wav"   0.10 0.95   # FilmCow
cut_ hide-1     "$F/C/clothes ruffle 3.wav"           0.08 1.30 "highpass=f=260"   # FilmCow: heavy cloth settling
# ---- steps in grass
for i in 0 1 2 3 4; do cut_ step.grass-$((i+1)) "$M/CC0_lavender/kenney_impactsounds/Audio/footstep_grass_00$i.ogg" 0 0.50 "highpass=f=200"; done   # CC0 (Kenney)
cut_ step.run-1 "$F/F/footstep grass and leaves 4.wav" 0.06 0.35   # FilmCow
cut_ step.run-2 "$F/F/footstep grass and leaves 5.wav" 0.05 0.35   # FilmCow
# ---- places
cut_ bed.birds-1   "$M/Mixkit/animals/2467_morning_birds_singing.flac"  0.3 45 "highpass=f=900"   # Mixkit
cut_ bed.breeze-1  "$MEADOW" 10 40 "highpass=f=200,treble=g=12:f=1400"  # Sonniss: wind through grass (its top lifted so a phone can play it)
cut_ bed.evening-1 "$MEADOW" 46 40 "highpass=f=200,treble=g=9:f=1400"   # Sonniss: the same meadow, another stretch
cut_ bed.stream-1  "$M/Commons_PD/stream/363120_fractalstudios_water-trickle.flac" 1 30   # CC0 (FractalStudios): a small burn over stones in a wood
cut_ bed.bees-1    "$MEADOW" 26.5 9 "highpass=f=280,lowpass=f=1500,equalizer=f=370:width_type=h:w=60:g=6"   # Sonniss: many insects humming
cut_ bed.wind-1    "$P/wind/344_Audio_-_Extreme_Winds_Vol._1__WINDDsgn_EXT_Eye_Of_The_Storm_344_Audio_Extreme_Winds_Vol_1.flac" 20 40 "highpass=f=250"   # Sonniss: open wind
cut_ bed.flame-1   "$M/Mixkit/ambience/1329_campfire_burning_crackles.flac" 0.5 13 "highpass=f=400,lowpass=f=5000"   # Mixkit: tiny crackles of a small flame
ls "$O" | wc -l
