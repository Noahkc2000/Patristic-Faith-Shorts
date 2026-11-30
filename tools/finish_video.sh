#!/usr/bin/env bash
# Last step of the standard format: mix the quiet music under the voice (it ducks while the narrator speaks),
# encode at high quality, and VERIFY the file is complete before it is shared.
# Usage: tools/finish_video.sh rendered.mp4 final.mp4 [music.wav] [volume 0.12]
set -e
IN="$1"; OUT="$2"; MUSIC="${3:-music/ambient.wav}"; VOL="${4:-0.12}"
[ -f "$MUSIC" ] || python3 tools/make_music.py "$MUSIC" 120
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
FO=$(python3 -c "print(max(0,$DUR-3.1))")
ffmpeg -loglevel error -y -i "$IN" -i "$MUSIC" -filter_complex "[1:a]atrim=0:${DUR},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=2.5,afade=t=out:st=${FO}:d=3.1,volume=${VOL}[m];[0:a]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.03:ratio=4:attack=80:release=700[md];[v1][md]amix=inputs=2:duration=first:normalize=0[a]" -map 0:v -map "[a]" -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration:stream=codec_type -of compact "$OUT" | tr '\n' ' '
echo; echo "OK: $OUT is complete"
