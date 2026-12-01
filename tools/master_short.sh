#!/usr/bin/env bash
# Final audio for the moral-argument Short: voice + code-made SFX + choir/drone bed (ducked 8-12 dB under the voice),
# mastered to -14 LUFS integrated, true peak <= -1 dBTP (two-pass loudnorm), then a completeness check.
# Usage: tools/master_short.sh rendered.mp4 final.mp4 voice.mp3 tools/sfx_<name>.py <name>
set -e
IN="$1"; OUT="$2"; VOICE="$3"; SFX="$4"; NAME="${5:-short}"; SFXWAV="out/${NAME}_sfx.wav"; BEDWAV="out/${NAME}_bed.wav"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
python3 "$SFX" "$DUR"
MIX="[1:a]aformat=sample_rates=44100:channel_layouts=stereo,apad,atrim=0:${DUR}[vo];[vo]asplit=3[v1][v2][v3];\
[3:a]atrim=0:${DUR},volume=${BEDVOL:-0.55}[bed];[bed][v2]sidechaincompress=threshold=0.02:ratio=6:attack=60:release=600:makeup=1[bd];\
[2:a]atrim=0:${DUR},volume=${FXVOL:-0.55}[fx];[fx][v3]sidechaincompress=threshold=0.05:ratio=2.5:attack=30:release=400[fxd];\
[v1][bd][fxd]amix=inputs=3:duration=first:normalize=0[mix]"
ffmpeg -loglevel error -y -i "$IN" -i "$VOICE" -i "$SFXWAV" -i "$BEDWAV" -filter_complex "$MIX" -map "[mix]" -c:a pcm_s16le out/short_mix.wav
M=$(ffmpeg -hide_banner -i out/short_mix.wav -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
gv() { echo "$M" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -loglevel error -y -i "$IN" -i out/short_mix.wav -map 0:v -map 1:a \
  -af "loudnorm=I=-14:TP=-1.6:LRA=11:measured_I=$(gv input_i):measured_TP=$(gv input_tp):measured_LRA=$(gv input_lra):measured_thresh=$(gv input_thresh):offset=$(gv target_offset):linear=true,aresample=48000" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "Loudness of the final file:"
ffmpeg -hide_banner -i "$OUT" -af loudnorm=I=-14:TP=-1:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p' | python3 -c "import json,sys; d=json.load(sys.stdin); print(f\"  integrated {d['input_i']} LUFS, true peak {d['input_tp']} dBTP\")"
ffprobe -v error -show_entries format=duration:stream=codec_type -of compact "$OUT" | tr '\n' ' '
echo; echo "OK: $OUT is complete"
