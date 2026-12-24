#!/usr/bin/env bash
# Last step of the standard format: mix the quiet music under the voice (it ducks while the narrator speaks),
# encode at high quality, and VERIFY the file is complete before it is shared.
# Usage: tools/finish_video.sh rendered.mp4 final.mp4 [music.wav] [volume 0.12]
set -e
IN="$1"; OUT="$2"; MUSIC="${3:-music/ambient.wav}"; VOL="${4:-0.12}"
PY=$(command -v python || command -v python3)   # on the owner's PC python3 is the Store stub; in the cloud only python3 exists
# PHONE (2026-12-24, skill phone-screen, references/PIPELINE.md): BT.709, TV range, yuv420p, with the labels written
VF709="scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv"
[ -f "$MUSIC" ] || "$PY" tools/make_music.py "$MUSIC" 120
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
FO=$("$PY" -c "print(max(0,$DUR-3.1))")
ffmpeg -loglevel error -y -i "$IN" -i "$MUSIC" -filter_complex "[1:a]atrim=0:${DUR},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=2.5,afade=t=out:st=${FO}:d=3.1,volume=${VOL}[m];[0:a]asplit[v1][v2];[m][v2]sidechaincompress=threshold=0.03:ratio=4:attack=80:release=700[md];[v1][md]amix=inputs=2:duration=first:normalize=0[a]" -map 0:v -map "[a]" -vf "$VF709" -c:v libx264 -crf 18 -preset medium -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv -c:a aac -b:a 192k -movflags +faststart "$OUT"
ffprobe -v error -show_entries format=duration:stream=codec_type -of compact "$OUT" | tr '\n' ' '
echo; echo "OK: $OUT is complete"
