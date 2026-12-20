#!/usr/bin/env bash
# Render the five saved angles of a hero set and join them into one row (Ultra T18).
#   bash tools/render_set_sheet.sh <setId> [outDir] [frame] [extra props JSON body, e.g. '"hour":"night"'] [angles, e.g. "1 2"] [name tag]
# With a list of angles only those are rendered again; the row is always rebuilt from the five pictures on disk.
# With a name tag (e.g. "noon") the pictures are saved as <setId>_<tag>_<n>.png, so a second hour does not overwrite the first.
set -e
S="$1"; D="${2:-out/ultra/t18/work}"; F="${3:-60}"; X="${4:-}"; A="${5:-0 1 2 3 4}"; T="${6:+_$6}"
mkdir -p "$D"
for i in $A; do
  npx remotion still HeroSetSheet "$D/${S}${T}_$i.png" --frame=$F --props="{\"set\":\"$S\",\"angle\":$i${X:+,$X}}" --gl=angle --log=error 2>&1 | tail -2
done
if [ -f "$D/${S}${T}_0.png" ] && [ -f "$D/${S}${T}_4.png" ]; then
  ffmpeg -y -loglevel error -i "$D/${S}${T}_0.png" -i "$D/${S}${T}_1.png" -i "$D/${S}${T}_2.png" -i "$D/${S}${T}_3.png" -i "$D/${S}${T}_4.png" \
    -filter_complex "[0]scale=432:-1[a];[1]scale=432:-1[b];[2]scale=432:-1[c];[3]scale=432:-1[d];[4]scale=432:-1[e];[a][b][c][d][e]hstack=5" "$D/${S}${T}_row.png"
  echo "row: $D/${S}${T}_row.png"
fi
