"""Athanasius sails into exile from Alexandria by night (One Letter, 54.1–55.2 s): moonlit harbour, the Pharos fire burning
(its light glitters on the water and lights the smoke), the dark city with a few lit windows, the merchant ship slowly
leaving left → right toward the open sea, its stern lantern lit. The ship rides the swell on a spring. The ship's deck
position per frame is written to <out>.json so Remotion can stand Athanasius at the stern rail, moving with the ship.
Run:  python3 -m engine.demos.athanasius_exile public/iota/bg/exile_night.mp4 [seconds]"""
import json
import math
import sys

import numpy as np

from engine.common import Canvas, Writer, sky, glow, vignette, grain, hexc, lerp, FPS
from engine.water import WaveField, Sea, Glitter, Floater
from engine.wind import WindField, Smoke
from engine.scenery import roman_merchant, pharos, city_skyline

T = float(sys.argv[2]) if len(sys.argv) > 2 else 1.2
N = int(T * FPS)
S = 2
HY = 1060
MOON = (230, 330)
field = WaveField.calm(1.4)
sea = Sea(field, eye=2.2, horizon_y=HY, focal=700, far_col='#3a4a6a', near_col='#0b1626', hi_far='#c9d6ee', hi_near='#7f97c0', light_x=MOON[0])
glit = Glitter(160)
ship = Floater(k_heave=20, c_heave=6.0, k_pitch=14, c_pitch=5.0)
wind = WindField(base=0.35, direction_deg=0)
smoke = Smoke(0, 0, rate=6, rise=40, seed=4, col=(120, 110, 110))
base = sky(S, '#070b1c', '#1a2444', '#3a3f5c', HY)
ZS = 40.0
rng = np.random.default_rng(3)
stars = [(rng.uniform(0, 1080), rng.uniform(0, 900), rng.uniform(0.6, 1.8), rng.uniform(0, 6)) for _ in range(140)]

def night(layer, k=(0.42, 0.48, 0.62)):
    """Moonlight: darken a drawn layer toward cool blue (no rectangles — only the drawn pixels change)."""
    from PIL import Image
    a = np.asarray(layer.img).astype(np.float32)
    a[..., 0] *= k[0]; a[..., 1] *= k[1]; a[..., 2] *= k[2]
    layer.img = Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')
    return layer


out = sys.argv[1] if len(sys.argv) > 1 else 'engine/out/exile_night.mp4'
wr = Writer(out)
track = []
dt = 1 / FPS
for fr in range(N):
    t = fr / FPS + 0.5
    cv = Canvas(S)
    cv.paste_array(base)
    o = cv.overlay()
    for x, y, r, ph in stars:
        o.ellipse(x, y, r, r, fill=(235, 240, 255, int(150 + 90 * math.sin(t * 2 + ph))))
    cv.merge(o)
    glow(cv, MOON[0], MOON[1], 170, hexc('#c9d6ff'), 90)
    cv.ellipse(MOON[0], MOON[1], 44, 44, fill=hexc('#f2f0e4') + (255,))
    cv.ellipse(MOON[0] + 14, MOON[1] - 6, 9, 7, fill=hexc('#dcd8c8') + (255,))
    # dark city on the far left shore with a few lit windows, the Pharos on the right with its fire
    L = Canvas(S, None)
    city_skyline(L, -10, 520, HY - 14, 1.4, seed=7, haze='#2a3150')
    cv.merge(night(L, (0.3, 0.34, 0.48)))
    o = cv.overlay()
    rs = np.random.default_rng(9)
    for k in range(26):
        wx, wy = rs.uniform(10, 500), HY - 14 - rs.uniform(10, 80)
        o.ellipse(wx, wy, 2.5, 3.5, fill=(255, 200, 120, int(170 + 60 * math.sin(t * 3 + k))))
    cv.merge(o)
    L = Canvas(S, None)
    top = pharos(L, 840, HY - 4, 700, t)
    cv.merge(night(L))
    glow(cv, top[0], top[1], 160, hexc('#ffb85a'), 150)
    smoke.x, smoke.y = top[0], top[1] - 20
    smoke.draw(cv, wind, t, dt)
    # sea far, the ship (drifting left → right, slowly), sea near
    sea.light_x = MOON[0]
    sea.draw(cv, t, z_min=ZS)
    glit.draw(cv, sea, t, z_min=ZS)
    SX = 450 - 45 * (fr / max(1, N - 1))      # bow first (bow points left), slowly out of the harbour
    wy, slope = sea.surface_y(SX, ZS, t)
    by, ba = ship.step(wy, slope * 0.5, dt)
    sc = sea.focal * 25.0 / ZS / 300
    L = Canvas(S, None)
    roman_merchant(L, SX, by + 14 * sc, sc, -ba, sail_belly=0.8)
    cv.merge(night(L, (0.45, 0.5, 0.66)))
    lx, ly = SX + 140 * sc, by - 82 * sc
    glow(cv, lx, ly, 46, hexc('#ffc070'), 160)
    cv.ellipse(lx, ly, 5, 7, fill=hexc('#fff0c0') + (255,))
    sea.draw(cv, t, z_min=0.0, z_max=ZS)
    glit.draw(cv, sea, t, z_max=ZS)
    # the Pharos fire's own glitter path on the water (warm), under the tower
    o = cv.overlay()
    for k in range(40):
        yy = HY + 8 + k * 18 + (k * k) * 0.6
        if yy > 1900:
            break
        w = 6 + k * 2.2
        xx = top[0] + 10 * math.sin(t * 3 + k * 1.7)
        o.d.line([((xx - w) * S, yy * S), ((xx + w) * S, yy * S)], fill=(255, 180, 90, int(140 - k * 3)), width=int(3 * S))
    cv.merge(o)
    xs = np.arange(SX - 150 * sc, SX + 150 * sc, 3)
    cv.line([(x, sea.surface_y(x, ZS, t)[0] + 2) for x in xs], (150, 170, 200), 2.0)
    track.append({"x": SX + 100 * sc, 'y': by - 50 * sc + 14 * sc, 'scale': sc, 'angle': -ba})
    wr.write(grain(vignette(cv.frame(), 0.55), 2.0, fr))
wr.close()
json.dump(track, open(out.rsplit('.', 1)[0] + '.json', 'w'))
print('done', out)
