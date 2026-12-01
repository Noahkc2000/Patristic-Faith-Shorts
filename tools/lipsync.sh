#!/usr/bin/env bash
# Mouth shapes (visemes A–H, X) from a voiceover with Rhubarb Lip Sync.
# Usage: tools/lipsync.sh public/<name>/voice.mp3 voiceover/scripts/<name>.txt src/data/<name>_mouth.json
set -e
bash tools/get_rhubarb.sh
ffmpeg -loglevel error -y -i "$1" -ac 1 -ar 16000 out/lipsync_in.wav
tools/bin/rhubarb/rhubarb -q -f json -d "$2" --extendedShapes GHX out/lipsync_in.wav -o "$3"
python3 -c "import json;d=json.load(open('$3'));print(len(d['mouthCues']),'mouth cues ->','$3')"
