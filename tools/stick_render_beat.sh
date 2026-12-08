#!/usr/bin/env bash
# Re-render ONE (or a few) beat(s) of a Stickman timeline video and splice it into the previous render — no full re-render.
#   bash tools/stick_render_beat.sh <CompId> <timeline.ts> <beatId[,beatId…]> <prev_video.mp4> <out.mp4>
# The video track of prev is replaced inside the beats' frame range; its audio track is kept as-is. Checks the frame count.
set -euo pipefail
COMP=$1; TL=$2; IDS=$3; PREV=$4; OUT=$5
read A B < <(npx --yes tsx -e "
const {resolveTimeline}=require('./src/stickman/timeline');
import('$(realpath "$TL")').then(m=>{const r=resolveTimeline(m.TIMELINE).filter(b=>'$IDS'.split(',').includes(b.id));
if(!r.length){console.error('no beat');process.exit(1)}
console.log(Math.min(...r.map(b=>b.from)), Math.max(...r.map(b=>b.from+b.dur))-1)})")
echo "beats $IDS → frames $A-$B"
TMP=$(mktemp -d)
npx remotion render "$COMP" "$TMP/seg.mp4" --frames="$A-$B" --concurrency=4 --muted ${REMOTION_BROWSER_EXECUTABLE:+--browser-executable=$REMOTION_BROWSER_EXECUTABLE}
FPS=30
N=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$PREV" | tr -d ",\n ")
ffmpeg -loglevel error -y -i "$PREV" -i "$TMP/seg.mp4" -filter_complex \
 "[0:v]trim=end_frame=$A,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=$((B+1)),setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0[v]" \
 -map "[v]" -map 0:a? -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -c:a copy "$OUT"
M=$(ffprobe -v error -count_frames -select_streams v:0 -show_entries stream=nb_read_frames -of csv=p=0 "$OUT" | tr -d ",\n ")
[ "$N" = "$M" ] && echo "OK $OUT ($M frames, same as before)" || { echo "FRAME COUNT MISMATCH: $N → $M"; exit 1; }
rm -rf "$TMP"
