#!/usr/bin/env bash
# Master a Stickman video: voice (HPF 70, 2:1 comp, de-ess) + fx (+4 dB, HPF 130, LPF 11k, ducked under the voice),
# then a gain that lands -14 LUFS integrated with a limiter (TP <= -1 dBTP). Prints the measurement.
# Usage: tools/master_stick.sh <render.mp4> <voice.mp3> <fx.wav> <out.mp4>
# Optional quiet score (owner 2026-12-07 A/B test): SCORE=<score.mp3> [SCORE_DB=-24] [SCORE_MUTE="31.2-32.6,40-41"]
#   score: HPF 150 / LPF 8k, SCORE_DB under the voice level (default -24 dB raw ≈ 20+ dB under speech after ducking),
#   ducked a further ~4 dB under speech, hard-muted in the SCORE_MUTE windows (the silence drop), 0.3 s fade-in,
#   0.25 s micro-fade at the very end (hidden loop ending).
set -euo pipefail
R=$1; V=$2; FX=$3; OUT=$4
SCORE=${SCORE:-}; SCORE_DB=${SCORE_DB:--24}; SCORE_MUTE=${SCORE_MUTE:-}
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$R")
mute_expr() {
  [ -z "$SCORE_MUTE" ] && return
  local e=""
  IFS=',' read -ra W <<< "$SCORE_MUTE"
  for w in "${W[@]}"; do a=${w%-*}; b=${w#*-}; e="${e},volume=0:enable='between(t,${a},${b})'"; done
  echo "$e"
}
chain() {  # $1 = gain dB
  local base="[1:a]aresample=48000,apad,highpass=f=70,acompressor=threshold=-20dB:ratio=2:attack=8:release=120,deesser,asplit=3[v][vk][vk2];\
[2:a]aresample=48000,volume=4dB,highpass=f=130,lowpass=f=11000[f];[f][vk]sidechaincompress=threshold=0.03:ratio=3:attack=10:release=250[fd]"
  if [ -n "$SCORE" ]; then
    local fo; fo=$(python3 -c "print(max(0.0, $DUR - 0.25))")
    echo "${base};[3:a]aresample=48000,apad,atrim=0:${DUR},highpass=f=150,lowpass=f=8000,volume=${SCORE_DB}dB$(mute_expr),afade=t=in:d=0.3,afade=t=out:st=${fo}:d=0.25[s];\
[s][vk2]sidechaincompress=threshold=0.04:ratio=2.5:attack=20:release=400[sd];\
[v][fd][sd]amix=inputs=3:normalize=0:duration=first,volume=${1}dB,alimiter=limit=0.78:level=false[a]"
  else
    echo "${base};[vk2]anullsink;[v][fd]amix=inputs=2:normalize=0:duration=first,volume=${1}dB,alimiter=limit=0.78:level=false[a]"
  fi
}
inputs() { if [ -n "$SCORE" ]; then echo "-i $R -i $V -i $FX -i $SCORE"; else echo "-i $R -i $V -i $FX"; fi; }
measure() { ffmpeg -hide_banner -nostats -i "$1" -af ebur128=peak=true -f null - 2>&1 | grep -A12 "Summary" | grep -E "I:|Peak:" | head -2; }
G=12
# shellcheck disable=SC2046
ffmpeg -v error -y $(inputs) -filter_complex "$(chain $G)" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest "$OUT"
I=$(measure "$OUT" | grep "I:" | awk '{print $2}')
G=$(python3 -c "print(round($G + (-14 - ($I)), 2))")
# shellcheck disable=SC2046
ffmpeg -v error -y $(inputs) -filter_complex "$(chain $G)" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest "$OUT"
echo "gain ${G} dB${SCORE:+ (with score ${SCORE_DB} dB, muted: ${SCORE_MUTE:-none})}"; measure "$OUT"
