#!/usr/bin/env bash
# Convert Blender plates (16-bit PNG) in public/stickman/ to light 8-bit files for Remotion + git:
#   <set>_<cam>.png      -> <set>_<cam>.jpg  (background, quality 92)
#   <set>_<cam>_fg.png   -> stays PNG, re-saved as 8-bit RGBA (transparent foreground layer)
# Usage: bash tools/stick_plates.sh [folder]   (default public/stickman)
set -euo pipefail
DIR="${1:-public/stickman}"
python3 - "$DIR" <<'PY'
import sys, pathlib
from PIL import Image
d = pathlib.Path(sys.argv[1])
for p in sorted(d.glob('*.png')):
    im = Image.open(p)
    if p.stem.endswith('_fg'):
        im.convert('RGBA').save(p, optimize=True)
        print('fg  ', p.name, p.stat().st_size // 1024, 'KB')
    elif im.mode in ('I;16', 'I', 'RGB', 'RGBA') and not p.stem.startswith('sample'):
        out = p.with_suffix('.jpg')
        im.convert('RGB').save(out, quality=92, subsampling=0)
        p.unlink()
        print('bg  ', out.name, out.stat().st_size // 1024, 'KB')
PY
