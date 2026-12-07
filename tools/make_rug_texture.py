#!/usr/bin/env python3
"""Paint an oriental-style rug texture for the Blender sets (our own procedural design, no copyright).

Plain English: makes a picture of a woven rug, sized to the rug in metres: outer brown guard stripe, a wide navy border
with an ivory running vine and red/gold rosettes on every wave, an ivory inner guard with red dots, a madder-red field
with rows of small navy rosettes and ivory diamonds, a lobed navy centre medallion with an ivory outline, quarter
medallions in the corners, then wool realism: hand-dyed streaks (abrash), knot speckle and a soft blur.

  python3 tools/make_rug_texture.py [--w 2.9] [--h 2.0] [--ppm 800] [--palette red|blue|green] [--out assets/textures/rug_oriental/diffuse.png]
"""
import argparse
import pathlib

import numpy as np
from PIL import Image, ImageFilter

ap = argparse.ArgumentParser()
ap.add_argument('--w', type=float, default=2.9)
ap.add_argument('--h', type=float, default=2.0)
ap.add_argument('--ppm', type=int, default=800)
ap.add_argument('--palette', default='red', choices=['red', 'blue', 'green'])
ap.add_argument('--seed', type=int, default=3)
ap.add_argument('--out', default='assets/textures/rug_oriental/diffuse.png')
a = ap.parse_args()

PAL = {
    'red': dict(field='#76291F', border='#1C2640', ivory='#D6C49E', gold='#B38A44', dark='#33201A', accent='#3A5E58'),
    'blue': dict(field='#22345A', border='#8A3026', ivory='#E2D4B4', gold='#C49A4A', dark='#1A1A24', accent='#6E8B5A'),
    'green': dict(field='#3D5A43', border='#7A2C24', ivory='#E3D6B6', gold='#C9A04E', dark='#22281F', accent='#2F3E5C'),
}[a.palette]
C = {k: np.array([int(v[i:i + 2], 16) for i in (1, 3, 5)], float) for k, v in PAL.items()}

W, H = int(a.w * a.ppm), int(a.h * a.ppm)
y, x = np.mgrid[0:H, 0:W].astype(float) / a.ppm                     # metres
img = np.zeros((H, W, 3))
img[:] = C['field']


def paint(mask, col):
    img[mask] = C[col] if isinstance(col, str) else col


ex = np.minimum(x, a.w - x)
ey = np.minimum(y, a.h - y)
e = np.minimum(ex, ey)                                                # distance to the nearest edge
G0, B0, B1, G1 = 0.025, 0.035, 0.235, 0.265                           # outer guard / border band / inner guard
paint(e < G0, 'dark')
paint((e >= G0) & (e < B0), 'ivory')
band = (e >= B0) & (e < B1)
paint(band, 'border')
paint((e >= B1) & (e < G1), 'ivory')
paint((e >= G1) & (e < G1 + 0.008), 'dark')

# border vine: along each side, a sine wave in the band's own (u = along, v = across) coordinates
mid = (B0 + B1) / 2
amp, per = 0.055, 0.24
# along-coordinate that runs continuously around the rug
u = np.where(ey <= ex, x, y)
v = np.where(ey <= ex, ey, ex)
wave = mid + amp * np.sin(2 * np.pi * u / per)
paint(band & (np.abs(v - wave) < 0.007), 'ivory')
# rosettes at the crests and troughs, leaves between
for phase, col in ((0.25, 'field'), (0.75, 'gold')):
    cu = (np.floor(u / per - phase + 0.5) + phase) * per
    cv = mid + amp * np.sin(2 * np.pi * cu / per)
    du, dv = u - cu, v - cv
    r = np.hypot(du, dv)
    th = np.arctan2(dv, du)
    petal = r < 0.03 * (0.75 + 0.25 * np.cos(8 * th))
    paint(band & petal, col)
    paint(band & (r < 0.009), 'ivory' if col == 'field' else 'dark')
    leaf_u = cu + per / 4
    lr = np.hypot((u - leaf_u) / 1.8, v - (mid + amp * np.sin(2 * np.pi * leaf_u / per)))
    paint(band & (lr < 0.012), 'accent')
# inner guard dots
gd = (e >= B1) & (e < G1)
paint(gd & (np.hypot(((u + 0.02) % 0.04) - 0.02, v - (B1 + G1) / 2) < 0.006), 'field')

# field: rows of small rosettes on a diagonal grid, ivory diamonds between them
field = e >= G1 + 0.008
s = 0.13
fx, fy = x - a.w / 2, y - a.h / 2
for off in (0.0, 0.5):
    gx = fx / s - off
    gy = fy / s - off
    dx, dy = (gx - np.round(gx)) * s, (gy - np.round(gy)) * s
    r = np.hypot(dx, dy)
    th = np.arctan2(dy, dx)
    if off == 0.0:
        paint(field & (r < 0.036 * (0.72 + 0.28 * np.cos(8 * th))), 'border')
        paint(field & (r < 0.016), 'gold')
        paint(field & (r < 0.006), 'dark')
    else:
        paint(field & (np.abs(dx) + np.abs(dy) < 0.024), 'ivory')
        paint(field & (np.abs(dx) + np.abs(dy) < 0.011), 'field')
# filler: tiny gold dots at the half-steps so the field is busy like a real hand-knotted rug
hx, hy = (fx / s + 0.25), (fy / s + 0.25)
fd = np.hypot((hx - np.round(hx)) * s, (hy - np.round(hy)) * s)
paint(field & (fd < 0.006), 'gold')


def medallion(cx, cy, R, mask_extra=None):
    dx, dy = (x - cx), (y - cy) * 1.25
    r = np.hypot(dx, dy)
    th = np.arctan2(dy, dx)
    edge = R * (1 + 0.1 * np.cos(12 * th))
    m = field if mask_extra is None else field & mask_extra
    paint(m & (r < edge + 0.018), 'ivory')
    paint(m & (r < edge), 'border')
    paint(m & (r < edge * 0.62) & (r > edge * 0.62 - 0.012), 'gold')
    paint(m & (r < 0.13 * (0.75 + 0.25 * np.cos(8 * th)) * R / 0.42), 'field')
    paint(m & (r < 0.05 * R / 0.42), 'gold')
    paint(m & (r < 0.02 * R / 0.42), 'dark')
    # small ivory pendants top and bottom
    for sy in (-1, 1):
        pr = np.hypot(dx, dy - sy * (edge.mean() + 0.06))
        paint(m & (pr < 0.035), 'ivory')
        paint(m & (pr < 0.02), 'accent')


medallion(a.w / 2, a.h / 2, 0.42)
for cx in (G1, a.w - G1):                                             # quarter medallions in the field corners
    for cy in (G1, a.h - G1):
        medallion(cx, cy, 0.3)

# wool realism: abrash streaks across the warp, knot speckle, slight softness
rng = np.random.default_rng(a.seed)
rows = np.cumsum(rng.normal(0, 0.016, H))
rows = (rows - rows.mean()) * 0.6
abrash = np.clip(1 + rows[:, None] + 0.04 * np.sin(x * 3.1 + y * 0.7), 0.82, 1.12)
knot = 3                                                               # ~4 mm knots: blocky colour cells, like real knotting
speck = 1 + np.repeat(np.repeat(rng.normal(0, 0.07, (H // knot + 1, W // knot + 1)), knot, 0), knot, 1)[:H, :W]
speck *= 1 + rng.normal(0, 0.04, (H, W))
img = img[::knot, ::knot].repeat(knot, 0).repeat(knot, 1)[:H, :W]   # stepped motif edges
img = np.clip(img * abrash[..., None] * speck[..., None], 0, 255)
out = pathlib.Path(a.out)
out.parent.mkdir(parents=True, exist_ok=True)
Image.fromarray(img.astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1)).save(out)
print('wrote', out, W, 'x', H)
