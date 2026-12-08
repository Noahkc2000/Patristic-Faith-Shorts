#!/usr/bin/env bash
# Trinity video: trims the few library sounds it uses into public/sfx_lib/trinity/ (git-ignored; never commit raw sounds).
# Needs the FilmCow library (tools/get_sfx_library.sh) + the private pro library (tools/get_sfx_pro.sh) + earlier videos' clips.
set -euo pipefail
D=public/sfx_lib/trinity; mkdir -p "$D"
L=public/sfx_lib
ff() { ffmpeg -loglevel error -y "$@"; }
# Christ rising out of the river: a big splash, the attack softened, low end cut
ff -i "$L/filmcow/S/splash big 1.wav" -af "highpass=f=120,lowpass=f=9000,afade=t=in:d=0.02,afade=t=out:st=1.6:d=0.6" -t 2.2 -ar 48000 -ac 2 "$D/rise_splash.wav"
# water streaming back down off the body
ff -i "$L/war/water_pour.wav" -af "highpass=f=150,lowpass=f=8000,afade=t=in:d=0.15,afade=t=out:st=1.6:d=0.6" -t 2.2 -ar 48000 -ac 2 "$D/stream_off.wav"
# the dove's wings
ff -i "$L/figtree/wing_flap.wav" -af "highpass=f=200,afade=t=out:st=0.5:d=0.18" -ar 48000 -ac 2 "$D/wing_flap.wav"
# the river bed (looping lap + ripples), stored 20 dB down (Remotion volume rounding, LESSONS.md)
ff -i "$L/pro/library/water/Epic_Stock_Media_-_Public_Spaces_-_Storm__WATRLap_Summer_Tennessee_Lake_Dock_Water_Ripples_Wake_Wave_Gentle_05_Distant_ESM_CPS.flac" \
   -af "highpass=f=150,lowpass=f=7000,volume=-20dB" -ar 48000 -ac 2 -t 60 "$D/river_bed.wav"
ls -la "$D"
