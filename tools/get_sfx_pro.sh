#!/usr/bin/env bash
# Downloads the channel's PRIVATE professional sound library (Sonniss GDC 2026 picks: horses, crowds, bells, fire, thunder,
# wind, rain, sea, storms, birds, farm animals, footsteps, coins, doors, chains, cloth, ambiences) into public/sfx_lib/pro/.
# public/sfx_lib/ is git-ignored: these files must NEVER be committed to this public repo (Sonniss licence forbids
# re-sharing the sounds). Licence + rules: docs/SFX_LIBRARY.md §2 and LICENSES.md.
#   bash tools/get_sfx_pro.sh            (first run clones, later runs update)
# Cloud sessions: the repo Noahkc2000/afa-sfx-private must be attached to the session first (Claude: add_repo).
set -e
cd "$(dirname "$0")/.."
DEST=public/sfx_lib/pro
mkdir -p public/sfx_lib
if [ -d "$DEST/.git" ]; then
  echo "Updating the pro library…"
  git -C "$DEST" pull -q --ff-only
else
  echo "Downloading the private pro library (~1 GB)…"
  if ! git clone -q --depth 1 https://github.com/Noahkc2000/afa-sfx-private "$DEST"; then
    echo "Could not clone Noahkc2000/afa-sfx-private. It is PRIVATE: in a cloud session Claude must attach it first"
    echo "(add_repo owner=Noahkc2000 repo=afa-sfx-private); on a PC, sign in to GitHub as the owner."
    exit 1
  fi
fi
N=$(find "$DEST/library" -type f 2>/dev/null | wc -l)
echo "Done: $N sounds in $DEST/library · list: $DEST/FILES.md · search: grep -i horse $DEST/catalog.csv"
