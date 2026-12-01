#!/usr/bin/env python3
"""Caption collision check (section G): renders frames every 0.5 s with the captions hidden and measures how much of the
caption box (x 50–930, y 430–580; two-line captions reach ~690) is covered by FACES (skin-coloured pixels).
Fail if a frame has more than 2 % skin pixels in the box. Usage: python3 tools/qa_captions.py MoralV2 1880"""
import colorsys, glob, json, subprocess, sys
import numpy as np
from PIL import Image

comp, nframes = sys.argv[1], int(sys.argv[2])
out = 'out/qa_caps'
subprocess.run(['rm', '-rf', out])
frames = list(range(5, nframes, 15))
subprocess.run(['node', 'tools/stills.mjs', comp, out, ','.join(map(str, frames)), '0.25', json.dumps({'hideCaptions': True})], capture_output=True)
bad = []
for f in sorted(glob.glob(f'{out}/*.png')):
    im = np.asarray(Image.open(f).convert('RGB')).astype(float) / 255
    box = im[int(430 / 4):int(600 / 4), int(50 / 4):int(930 / 4)]
    r, g, b = box[..., 0], box[..., 1], box[..., 2]
    mx, mn = box.max(-1), box.min(-1)
    sat = (mx - mn) / (mx + 1e-9)
    hue = np.zeros_like(mx)
    m = mx == r
    hue[m] = (60 * ((g - b) / (mx - mn + 1e-9)))[m] % 360
    skin = (hue > 14) & (hue < 34) & (sat > 0.25) & (sat < 0.52) & (mx > 0.62) & (r > g) & (g > b)
    share = skin.mean()
    if share > 0.02:
        bad.append((int(f[-8:-4]) / 30, round(share * 100, 1)))
print(f'G caption collision (faces under the caption box): {"none" if not bad else ", ".join(f"{t:.1f}s ({p}%)" for t, p in bad)}')
print('CAPTION QA: PASS' if not bad else 'CAPTION QA: FAIL')
sys.exit(0 if not bad else 1)
