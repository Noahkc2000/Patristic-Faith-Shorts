#!/usr/bin/env bash
# Makes a copy of a music score stored 20 dB down, for <MusicBed fileDb={-20}> (src/engine/SoundEngine.tsx).
# WHY: Remotion rounds <Audio> volumes to steps of ~1/97, so ducking a full-level file to -38 dB leaves only ~4 volume steps
# (audible jumps). A -20 dB copy is played 20 dB higher: same loudness, ~0.1 dB steps.
# Put the copy in public/sfx/ (git-ignored: never commit music from the private library).
# Usage: bash tools/prep_music_bed.sh public/sfx_lib/pro/music/prayer_score_piano_strings_54s.mp3 public/sfx/music_prayer.mp3
set -euo pipefail
ffmpeg -loglevel error -y -i "$1" -af "volume=-20dB" -codec:a libmp3lame -q:a 2 "$2"
echo "wrote $2 (20 dB down) — use <MusicBed src={staticFile('${2#public/}')} fileDb={-20} …/>"
