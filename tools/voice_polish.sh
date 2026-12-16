#!/usr/bin/env bash
# Narrator polish chain for an ElevenLabs voice-over (opt-in; existing pipelines are unchanged).
# Usage: bash tools/voice_polish.sh in.mp3 out.wav [LUFS, default -16]
# Chain (light touch, research pass 5): high-pass 75 Hz (rumble) -> -2 dB at 250 Hz (boxiness/mud)
# -> +2 dB at 3.3 kHz (presence/clarity) -> +1.5 dB shelf above 9.5 kHz (air) -> 2:1 compression
# (a few dB of gain reduction) -> de-esser AFTER compression -> loudness. Master the full mix to -14 LUFS later as usual.
# 2026-12-16 (Christmas v1 audio review): loudness is now TWO-PASS + linear=true. The old one-pass loudnorm ran in
# DYNAMIC mode, which rides the gain up in pauses and down on loud words -> breaths swell, word tails pump ("glitchy").
set -euo pipefail
IN="$1"; OUT="$2"; L="${3:--16}"
CH="highpass=f=75,equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3300:t=q:w=1.4:g=2,highshelf=f=9500:g=1.5,acompressor=threshold=-20dB:ratio=2:attack=8:release=120:makeup=2,deesser=i=0.35"
M=$(ffmpeg -hide_banner -i "$IN" -af "$CH,loudnorm=I=${L}:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
gv() { echo "$M" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -v error -i "$IN" -af "$CH,loudnorm=I=${L}:TP=-1.5:LRA=11:measured_I=$(gv input_i):measured_TP=$(gv input_tp):measured_LRA=$(gv input_lra):measured_thresh=$(gv input_thresh):offset=$(gv target_offset):linear=true" -ar 48000 "$OUT"
echo "polished -> $OUT"
