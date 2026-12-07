#!/usr/bin/env bash
# Master a Stickman video: voice (HPF 70, 2:1 comp, de-ess) + fx (+4 dB, HPF 130, LPF 11k, ducked under the voice),
# then a gain that lands -14 LUFS integrated with a limiter (TP <= -1 dBTP). Prints the measurement.
# Usage: tools/master_stick.sh <render.mp4> <voice.mp3> <fx.wav> <out.mp4>
set -euo pipefail
R=$1; V=$2; FX=$3; OUT=$4
chain() {  # $1 = gain dB
  echo "[1:a]aresample=48000,apad,highpass=f=70,acompressor=threshold=-20dB:ratio=2:attack=8:release=120,deesser,asplit=2[v][vk];\
[2:a]aresample=48000,volume=4dB,highpass=f=130,lowpass=f=11000[f];[f][vk]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=250[fd];\
[v][fd]amix=inputs=2:normalize=0:duration=first,volume=${1}dB,alimiter=limit=0.78:level=false[a]"
}
measure() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "I:|Peak:" | head -2; }
G=12
ffmpeg -v error -y -i "$R" -i "$V" -i "$FX" -filter_complex "$(chain $G)" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest "$OUT"
I=$(measure "$OUT" | grep "I:" | awk '{print $2}')
G=$(python3 -c "print(round($G + (-14 - ($I)), 2))")
ffmpeg -v error -y -i "$R" -i "$V" -i "$FX" -filter_complex "$(chain $G)" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest "$OUT"
echo "gain ${G} dB"; measure "$OUT"
