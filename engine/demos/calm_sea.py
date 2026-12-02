"""Calm Sea of Galilee at golden hour: 5-wave sea in perspective, glitter column under the sun, a Galilean fishing boat that
rides the swell through a spring (sitting IN the water, foam line at the hull), a fish that leaps nose-first with a splash at
both ends and expanding ripples, distant hills in haze, gulls. Run:  python3 -m engine.demos.calm_sea engine/out/calm_sea.mp4"""
import math
import sys

import numpy as np

from engine.common import Canvas, Writer, sky, glow, vignette, grain, hexc, lerp, FPS
from engine.water import WaveField, Sea, Glitter, Ripples, Splash, Floater
from engine.scenery import hills, galilean_boat, fish, gull

T = float(sys.argv[2]) if len(sys.argv) > 2 else 6.0
N = int(T * FPS)
S = 2
HY = 860
SUN = (600, HY - 70)

field = WaveField.calm(1.1)
sea = Sea(field, eye=1.6, horizon_y=HY, focal=640, far_col='#e2a07f', near_col='#1f3a60', hi_far='#ffd9b4', hi_near='#a9cbe9', light_x=SUN[0])
glit = Glitter(180)
rip = Ripples()
boat = Floater(k_heave=26, c_heave=6.5, k_pitch=18, c_pitch=5.5)   # a heavy wooden boat: slow, smooth, slight lag
ZB, BX = 22.0, 760.0
# a fish leaps (nose first): ballistic arc, splash out and splash in, rings after each
FX0, FZ, FT0, FVX, FVY = -1.4, 4.2, 2.3, 1.3, 3.3
FT1 = FT0 + 2 * FVY / 9.81
splashes = [Splash(FX0, FZ, FT0, n=14, power=1.6, seed=3), Splash(FX0 + FVX * (FT1 - FT0), FZ, FT1, n=20, power=2.0, seed=4)]
rip.add(FX0, FZ, FT0 + 0.05, rings=3, speed=0.5)
rip.add(FX0 + FVX * (FT1 - FT0), FZ, FT1 + 0.05, rings=4, speed=0.55)
rip.add(1.2, 2.6, 0.4, rings=3, speed=0.45)       # a fish rising far off
base = sky(S, '#3d3b6e', '#ef8f6b', '#ffc98f', HY)

out = sys.argv[1] if len(sys.argv) > 1 else 'engine/out/calm_sea.mp4'
wr = Writer(out)
for fr in range(N):
    t = fr / FPS
    cv = Canvas(S)
    cv.paste_array(base)
    glow(cv, SUN[0], SUN[1], 150, hexc('#ffb779'), 150)
    cv.ellipse(SUN[0], SUN[1], 48, 48, fill=hexc('#fff0c9') + (255,))
    hills(cv, HY, [(HY - 40, 30, '#8f7a8a'), (HY - 14, 22, '#6f5f72'), (HY - 4, 12, '#5a4d60')], '#e7a990', seed=4)
    for k, (gx, gy, gs) in enumerate([(260, 520, 14), (330, 560, 10), (820, 430, 12)]):
        gull(cv, gx + t * 22 * (1 + k * 0.2), gy + 6 * math.sin(t * 0.8 + k), gs, t, k)
    # sea far → boat distance, then the boat, then nearer water (which covers the lower hull: it sits IN the water)
    sea.draw(cv, t, z_min=ZB)
    glit.draw(cv, sea, t, z_min=ZB)
    wy, slope = sea.surface_y(BX, ZB, t)
    by, ba = boat.step(wy, slope * 1.4, 1 / FPS)
    scale = sea.focal * 8.0 / ZB / 300     # an 8 m boat (hull drawing is 300 units long), size from distance only
    galilean_boat(cv, BX, by + 6 * scale, scale, -ba)
    sea.draw(cv, t, z_min=0.0, z_max=ZB)
    glit.draw(cv, sea, t, z_max=ZB)
    # foam/highlight line where the hull meets the water
    xs = np.arange(BX - 120 * scale, BX + 120 * scale, 4)
    pts = [(x, sea.surface_y(x, ZB, t)[0] + 2) for x in xs]
    cv.line(pts, (246, 214, 186), 2.6)
    # the fish
    ft = t - FT0
    if 0 <= ft <= FT1 - FT0:
        X = FX0 + FVX * ft
        h = FVY * ft - 0.5 * 9.81 * ft * ft
        sx, sy = sea.screen(X, FZ, max(0.0, h))
        ang = -math.degrees(math.atan2(FVY - 9.81 * ft, FVX))
        fish(cv, sx, sy - 6, sea.focal * 0.42 / FZ, ang)
    for sp in splashes:
        sp.draw(cv, sea, t)
    rip.draw(cv, sea, t)
    img = grain(vignette(cv.frame(), 0.35), 2.5, fr)
    wr.write(img)
wr.close()
print('done', out)
