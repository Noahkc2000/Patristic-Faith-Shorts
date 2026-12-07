#!/usr/bin/env bash
# fig tree audio: voice (light 2:1 compression, gentle de-ess) + continuous room tone + 10 soft effects + the STORY SCORE
# (owner standard 2026-12-05; open ending, 0.25 s micro-fade: HIDDEN ENDING). Mastered to -14 LUFS, TP <= -1 dBTP, then QA.
# Usage: tools/master_figtree.sh rendered.mp4 final.mp4 [score.mp3]
# Score: ElevenLabs Music needs the API key permission "music_generation" (missing on 2026-12-07) — until then the canon
# score (afa-sfx-private/music/canon_score_piano_strings_52s.mp3, builds to ~45 s = the Temple falling) is the stand-in.
set -e
IN="$1"; OUT="$2"; SCORE="${3:-public/sfx_lib/pro/music/canon_score_piano_strings_52s.mp3}"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
python3 tools/sfx_figtree.py "$DUR"
ffmpeg -loglevel error -y -i public/figtree/voice.mp3 -af "aresample=44100,acompressor=threshold=-20dB:ratio=2:attack=10:release=150:makeup=1.5,deesser=i=0.3,apad" -t "$DUR" -ac 2 out/figtree_vo.wav
PREFIX=figtree END_FADE=0.25 python3 tools/mix_moral2.py out/figtree_vo.wav "$DUR"
python3 tools/add_score.py out/figtree_mix.wav public/figtree/voice.mp3 "$SCORE" out/figtree_mix_score.wav --prefix figtree
M=$(ffmpeg -hide_banner -i out/figtree_mix_score.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
gv() { echo "$M" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -loglevel error -y -i "$IN" -i out/figtree_mix_score.wav -map 0:v -map 1:a \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(gv input_i):measured_TP=$(gv input_tp):measured_LRA=$(gv input_lra):measured_thresh=$(gv input_thresh):offset=$(gv target_offset):linear=true,aresample=48000" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart -shortest "$OUT"
SCORE=1 python3 tools/qa_audio.py "$OUT" figtree
ffprobe -v error -show_entries format=duration:stream=codec_type -of compact "$OUT" | tr '\n' ' '
echo; echo "OK: $OUT is complete"
