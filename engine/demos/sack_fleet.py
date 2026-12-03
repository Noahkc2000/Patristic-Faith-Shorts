"""Fourth Crusade water shots (sack1204). Two modes:
  zara  — the Venetian/crusader fleet off Zara's walls, cold late afternoon, sun low on the left; ships sail bow-first (LEFT).
  const — Constantinople at dusk from the Golden Horn: Hagia Sophia's dome (no minarets) above the hill, the sea walls along
          the shore, transports with flying bridges closing in from the right (bow-first, LEFT), torches on the walls.
Ships ride the swell on springs, sit IN the water with a foam line. Caption band (y 430–690) stays clear sky.
Run:  python3 -m engine.demos.sack_fleet zara public/sack1204/bg/zara.mp4 4.4"""
import math
import sys

import numpy as np
from PIL import Image

from engine.common import Canvas, Writer, sky, glow, vignette, grain, hexc, FPS
from engine.water import WaveField, Sea, Glitter, Floater
from engine.wind import WindField, Smoke
from engine.medieval import round_ship, galley, sea_walls, hagia_sophia, byz_skyline, zara
from engine.scenery import gull

MODE = sys.argv[1]
out = sys.argv[2]
T = float(sys.argv[3]) if len(sys.argv) > 3 else 4.0
N = int(T * FPS)
S = 2
HY = 1000
dt = 1 / FPS


def tint(layer, k):
    a = np.asarray(layer.img).astype(np.float32)
    for i in range(3):
        a[..., i] *= k[i]
    layer.img = Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')
    return layer


if MODE == 'zara':
    LX = 230
    sea = Sea(WaveField.calm(1.7), eye=8.0, horizon_y=HY, focal=700, z_far=1500, far_col='#9fb2bf', near_col='#1d3b52', hi_far='#f4efe2', hi_near='#b9cfe0', light_x=LX)
    base = sky(S, '#5f7590', '#a9b8c4', '#e6ddcc', HY)
    K = (0.92, 0.94, 1.0)
    # (Z distance, start x, speed px/s, kind)
    SHIPS = [(160.0, 760, 6, 'round'), (110.0, 1010, 8, 'round'), (70.0, 640, 11, 'galley'), (38.0, 930, 14, 'round')]
elif MODE == 'burn':
    # the city burning: red-black sky, fires all along the hill and the walls, smoke columns leaning in the wind
    LX = 420
    sea = Sea(WaveField.calm(1.3), eye=8.0, horizon_y=HY, focal=700, z_far=1500, far_col='#7a3a2a', near_col='#1a0e10', hi_far='#ff9a50', hi_near='#b0503a', light_x=LX)
    base = sky(S, '#1a0808', '#5a1a14', '#e0602a', HY)
    K = (0.78, 0.5, 0.42)
    SHIPS = [(140.0, 700, 3, 'round'), (70.0, 980, 4, 'bridge')]
else:
    LX = 170
    sea = Sea(WaveField.calm(1.3), eye=8.0, horizon_y=HY, focal=700, z_far=1500, far_col='#7c6a78', near_col='#121a2c', hi_far='#f2b48a', hi_near='#8a90b0', light_x=LX)
    base = sky(S, '#1c2340', '#53506e', '#d88a5e', HY)
    K = (0.62, 0.6, 0.72)
    SHIPS = [(140.0, 720, 7, 'round'), (80.0, 1090, 9, 'bridge'), (44.0, 910, 13, 'bridge')]
floats = [Floater(k_heave=20, c_heave=6.0, k_pitch=14, c_pitch=5.0) for _ in SHIPS]
wind = WindField(base=0.35, direction_deg=180)
smokes = [Smoke(0, 0, rate=5 if MODE != 'burn' else 9, rise=34 if MODE != 'burn' else 60, seed=11 + i, col=(90, 80, 80) if MODE != 'burn' else (40, 30, 32)) for i in range(3 if MODE != 'burn' else 6)]

wr = Writer(out)
if MODE == 'burn':   # let the smoke columns build up for 3 s before the first recorded frame
    dummy = Canvas(1)
    for k in range(90):
        for i, sm in enumerate(smokes):
            sm.x, sm.y = 40 + i * 140, HY - 90 - (i % 2) * 60
            sm.draw(dummy, wind, k / FPS - 3.0, dt)
for fr in range(N):
    t = fr / FPS + 0.4
    cv = Canvas(S)
    cv.paste_array(base)
    if MODE == 'zara':
        glow(cv, LX, HY - 220, 260, hexc('#fff0d0'), 70)
        o = cv.overlay()          # soft cloud banks below the caption band
        for k, (cx, cy, rx, ry) in enumerate(((180, 820, 260, 40), (720, 760, 300, 46), (980, 900, 220, 30), (420, 960, 340, 28))):
            o.ellipse(cx + 6 * t * (1 + k * 0.2), cy, rx, ry, fill=(236, 232, 224, 120))
        cv.merge(o)
        L = Canvas(S, None)
        zara(L, 30, 600, HY - 2, 0.9)
        cv.merge(tint(L, (0.86, 0.88, 0.95)))
    else:
        burn = MODE == 'burn'
        glow(cv, LX, HY - 40, 300 if not burn else 520, hexc('#ffb070' if not burn else '#ff6a20'), 110 if not burn else 170)
        o = cv.overlay()
        rs = np.random.default_rng(5)
        for k in range(50):
            o.ellipse(rs.uniform(0, 1080), rs.uniform(0, 380), 1.4, 1.4, fill=(240, 236, 255, int(110 + 60 * math.sin(t * 2 + k))))
        cv.merge(o)
        L = Canvas(S, None)
        L.poly([(-20, HY), (-20, HY - 120), (140, HY - 150), (330, HY - 170), (520, HY - 150), (700, HY - 110), (800, HY - 60), (820, HY)], hexc('#8a7360'))
        byz_skyline(L, -20, 780, HY - 60, 0.8, seed=4)
        top = hagia_sophia(L, 340, HY - 150, 0.62)
        byz_skyline(L, -20, 800, HY - 30, 0.7, seed=8)
        sea_walls(L, -20, 830, HY - 2, 0.8)
        cv.merge(tint(L, K))
        o = cv.overlay()
        rs = np.random.default_rng(9)
        for k in range(30):     # lit windows + torches on the walls
            wx, wy = rs.uniform(0, 740), HY - 80 - rs.uniform(0, 100)
            o.ellipse(wx, wy, 2.4, 3.2, fill=(255, 196, 110, int(150 + 70 * math.sin(t * 3 + k))))
        cv.merge(o)
        for k, wx in enumerate((120, 360, 600)):
            glow(cv, wx, HY - 84, 26, hexc('#ffa050'), int(130 + 40 * math.sin(t * 9 + k)))
        if burn:   # fires: big glows + flickering flame tongues all along the city, roofs collapsing into embers
            rs = np.random.default_rng(21)
            fires = [(rs.uniform(-10, 800), HY - 30 - rs.uniform(0, 130), rs.uniform(0.6, 1.5)) for _ in range(22)]
            for k, (fx, fy, fs) in enumerate(fires):
                glow(cv, fx, fy, 70 * fs, hexc('#ff7a28'), int(120 + 50 * math.sin(t * 7 + k)))
            o = cv.overlay()
            for k, (fx, fy, fs) in enumerate(fires):
                for j in range(3):
                    h = (26 + 16 * math.sin(t * 11 + k * 1.7 + j * 2.1)) * fs
                    w = (9 - j * 2) * fs
                    xo = (j - 1) * 7 * fs
                    o.poly([(fx + xo - w, fy), (fx + xo + w * 0.2 + 3 * math.sin(t * 13 + k), fy - h), (fx + xo + w, fy)],
                           fill=((255, 210, 120, 230) if j == 1 else (255, 120, 40, 210)))
            for k in range(60):   # embers rising
                u = (t * 0.25 + k / 60) % 1
                o.ellipse(rs.uniform(0, 820) - 60 * u, HY - 60 - u * 700, 1.8, 1.8, fill=(255, 170, 80, int(220 * (1 - u))))
            cv.merge(o)
        for i, sm in enumerate(smokes):   # smoke from fires already burning in the city (wind blows left)
            sm.x, sm.y = (180 + i * 210, HY - 140) if not burn else (40 + i * 140, HY - 90 - (i % 2) * 60)
            sm.draw(cv, wind, t, dt)
    far = [(z, x0, v, kd, fl) for (z, x0, v, kd), fl in zip(SHIPS, floats)]
    zs_sorted = sorted(far, key=lambda e: -e[0])
    sea.draw(cv, t, z_min=zs_sorted[0][0])
    for idx, (z, x0, v, kd, fl) in enumerate(zs_sorted):
        nxt = zs_sorted[idx + 1][0] if idx + 1 < len(zs_sorted) else 0.0
        sx = x0 - v * t
        wy, slope = sea.surface_y(sx, z, t)
        by, ba = fl.step(wy, slope * 0.5, dt)
        sc = sea.focal * 25.0 / z / 300
        L = Canvas(S, None)
        if kd == 'galley':
            galley(L, sx, by + 10 * sc, sc * 1.1, -ba, t)
        else:
            round_ship(L, sx, by + 16 * sc, sc, -ba, bridge=(0.35 + 0.08 * math.sin(t)) if kd == 'bridge' else 0.0,
                       sail='#efe4cc' if MODE == 'zara' else '#e2cdb4')
        cv.merge(tint(L, K))
        xs = np.arange(sx - 160 * sc, sx + 160 * sc, 3)
        cv.line([(x, sea.surface_y(x, z, t)[0] + 2) for x in xs], (210, 220, 228) if MODE == 'zara' else (160, 150, 170), max(1.2, 3 * sc))
        sea.draw(cv, t, z_min=nxt, z_max=z)
    Glitter(200 if MODE != 'burn' else 320).draw(cv, sea, t, col=(255, 240, 210) if MODE == 'zara' else (255, 190, 130) if MODE == 'const' else (255, 140, 60))
    if MODE == 'zara':
        for k in range(3):
            gull(cv, 820 - 30 * t + k * 60, 900 + 20 * k, 9, t, k)
    wr.write(grain(vignette(cv.frame(), 0.45 if MODE == 'zara' else 0.6), 2.0, fr))
wr.close()
print('done', out)
