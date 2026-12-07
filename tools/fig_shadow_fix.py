"""Keep only the EXTRA shadow in a shadow-catcher RGBA sequence (fig tree v2, S7 table flip).

Plain English: Blender's shadow-catcher floor also records shadows the background plate ALREADY has (the roof and the
columns of the Royal Stoa). Laid over the plate, those would darken the floor twice. `ref.png` is the same camera with every
moving object hidden, so its alpha = the shadow that is already in the plate. For each floor pixel (pure black in the layer),
the extra shadow is   a' = 1 − (1 − a) / (1 − a_ref)   (light left with the table ÷ light left without it). Object pixels
(the table, coins, baskets — anything with colour) are kept as they are.

  python3 tools/fig_shadow_fix.py public/figtree/s7          (rewrites ####.png in place once; marks them with a .fixed list)
"""
import pathlib
import sys

import numpy as np
from PIL import Image

d = pathlib.Path(sys.argv[1])
ref = np.asarray(Image.open(d / 'ref.png').convert('RGBA'), np.float32) / 255
ra = ref[..., 3]
done_f = d / '.fixed'
done = set(done_f.read_text().split()) if done_f.exists() else set()
n = 0
for p in sorted(d.glob('[0-9][0-9][0-9][0-9].png')):
    if p.name in done:
        continue
    im = np.asarray(Image.open(p).convert('RGBA'), np.float32) / 255
    rgb, a = im[..., :3], im[..., 3]
    floor = rgb.max(axis=2) < 0.012                 # shadow-catcher pixels are black; objects have colour
    extra = 1 - (1 - a) / np.maximum(1 - ra, 0.04)
    extra = np.clip(extra, 0, 1)
    extra[ra > 0.96] = 0                            # already fully in shadow in the plate: nothing to add
    a2 = np.where(floor, extra, a)
    out = np.dstack([rgb, a2])
    Image.fromarray((out * 255 + 0.5).astype(np.uint8), 'RGBA').save(p)
    done.add(p.name)
    n += 1
done_f.write_text('\n'.join(sorted(done)))
print('shadow-fixed', n, 'frames in', d)
