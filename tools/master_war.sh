#!/usr/bin/env bash
# war video audio: voice (light 2:1 compression, gentle de-ess) + continuous room tone + 10 soft effects + the STORY SCORE
# (owner standard 2026-12-05; open ending, 0.25 s micro-fade: HIDDEN ENDING). Mastered to -14 LUFS, TP <= -1 dBTP, then QA.
# Usage: tools/master_war.sh rendered.mp4 final.mp4 [score.mp3]
# Score: ElevenLabs Music needs the API key permission "music_generation" (missing on 2026-12-07) — until then the prayer
# score (afa-sfx-private/music/prayer_score_piano_strings_54s.mp3, same quiet garden mood, 54 s) is the stand-in.
set -e
IN="$1"; OUT="$2"; SCORE="${3:-public/sfx_lib/pro/music/prayer_score_piano_strings_54s.mp3}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
python3 tools/sfx_war.py "$DUR"
ffmpeg -loglevel error -y -i public/war/voice.mp3 -af "aresample=44100,acompressor=threshold=-20dB:ratio=2:attack=10:release=150:makeup=1.5,deesser=i=0.3,apad" -t "$DUR" -ac 2 out/war_vo.wav
PREFIX=war END_FADE=0.25 python3 tools/mix_moral2.py out/war_vo.wav "$DUR"
python3 tools/add_score.py out/war_mix.wav public/war/voice.mp3 "$SCORE" out/war_mix_score.wav --prefix war
M=$(ffmpeg -hide_banner -i out/war_mix_score.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
gv() { echo "$M" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -loglevel error -y -i "$IN" -i out/war_mix_score.wav -map 0:v -map 1:a \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(gv input_i):measured_TP=$(gv input_tp):measured_LRA=$(gv input_lra):measured_thresh=$(gv input_thresh):offset=$(gv target_offset):linear=true,aresample=48000" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
SCORE=1 python3 tools/qa_audio.py "$OUT" war
ffprobe -v error -show_entries format=duration:stream=codec_type -of compact "$OUT" | tr '\n' ' '
echo; echo "OK: $OUT is complete"
