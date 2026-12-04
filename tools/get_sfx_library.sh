#!/usr/bin/env bash
# Downloads the channel's sound-effects library into public/sfx_lib/ (NOT committed to git: the repo is public and the
# library's licence allows use in our videos but doesn't clearly allow re-sharing the raw files).
# Run once per session/computer:  bash tools/get_sfx_library.sh      (≈2 GB, a few minutes)
set -e
cd "$(dirname "$0")/.."
mkdir -p public/sfx_lib
if [ ! -d public/sfx_lib/filmcow/.git ]; then
  echo "Downloading FilmCow Recorded Sounds (3,816 WAVs, ~2 GB)…"
  GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/mcdoolz/filmcow-recorded-sounds public/sfx_lib/filmcow
else
  echo "FilmCow library already present."
fi
echo "Done. Catalog: docs/SFX_LIBRARY.md · file list: docs/sfx_catalog_filmcow.txt"
