#!/usr/bin/env bash
# sack1204 audio: voice (light 2:1 compression, gentle de-ess) + continuous room tone + ~10 soft effects; NO music.
# Mastered to -14 LUFS integrated, true peak <= -1 dBTP, then the automated audio QA runs.
# Usage: tools/master_moral2.sh rendered.mp4 final.mp4
set -e
IN="$1"; OUT="$2"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
python3 tools/sfx_sack1204.py "$DUR"
ffmpeg -loglevel error -y -i public/sack1204/voice.mp3 -af "aresample=44100,acompressor=threshold=-20dB:ratio=2:attack=10:release=150:makeup=1.5,deesser=i=0.3,apad" -t "$DUR" -ac 2 out/sack1204_vo.wav
python3 tools/mix_sack1204.py out/sack1204_vo.wav "$DUR"
M=$(ffmpeg -hide_banner -i out/sack1204_mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
gv() { echo "$M" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -loglevel error -y -i "$IN" -i out/sack1204_mix.wav -map 0:v -map 1:a \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(gv input_i):measured_TP=$(gv input_tp):measured_LRA=$(gv input_lra):measured_thresh=$(gv input_thresh):offset=$(gv target_offset):linear=true,aresample=48000" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
python3 tools/qa_audio.py "$OUT" sack1204
ffprobe -v error -show_entries format=duration:stream=codec_type -of compact "$OUT" | tr '\n' ' '
echo; echo "OK: $OUT is complete"
