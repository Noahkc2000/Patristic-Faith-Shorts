"""The Jordan at golden hour: the far bank (limestone hills in haze, date palms, reeds swaying in a light wind) mirrored in
the water — darker and bluer, each row wobbling, more toward the camera; the current flows left → right, faster mid-channel
and near the camera; ripple rings drift with it; a leaf and petals float downstream, bobbing on small waves (spring).
Run:  python3 -m engine.demos.river engine/out/river.mp4"""
import math
import random
import sys

import numpy as np

from engine.common import Canvas, Writer, sky, glow, vignette, grain, hexc, lerp, FPS
from engine.water import River, Floater
from engine.wind import WindField, Spring
from engine.scenery import hills, palm, reeds

T = float(sys.argv[2]) if len(sys.argv) > 2 else 6.0
N = int(T * FPS)
S = 2
HY = 980
wind = WindField(base=0.18, direction_deg=0, var=0.06).add_gust(1.2, 0.35, 500, 300).add_gust(4.0, 0.3, 500, 300)
river = River(HY, flow_dir=1, speed=0.9)
r = random.Random(4)
reed_list = [(r.uniform(0, 1080), r.uniform(50, 110), Spring(r.uniform(10, 18), r.uniform(3, 5))) for _ in range(26)]
palm_sp = [Spring(5, 2), Spring(5.5, 2.1), Spring(6, 2.2)]
floaters = [dict(x=120.0, y=1420.0, f=Floater(60, 9, 50, 8), kind='leaf'), dict(x=-200.0, y=1650.0, f=Floater(80, 10, 60, 9), kind='petal'),
            dict(x=420.0, y=1240.0, f=Floater(80, 10, 60, 9), kind='petal')]
rings = [(0.4, 520, 1300), (2.9, 300, 1520), (4.6, 700, 1180)]
base = sky(S, '#f2a65a', '#f7d488', '#fbe7b8', HY)

out = sys.argv[1] if len(sys.argv) > 1 else 'engine/out/river.mp4'
wr = Writer(out)
dt = 1 / FPS
for fr in range(N):
    t = fr / FPS
    cv = Canvas(S)
    cv.paste_array(base)
    glow(cv, 650, HY - 260, 110, hexc('#ffcf7a'), 170)
    cv.ellipse(650, HY - 260, 42, 42, fill=hexc('#fff1c9') + (255,))
    hills(cv, HY, [(HY - 150, 60, '#c9a27a'), (HY - 80, 46, '#9a9058'), (HY - 30, 26, '#66703c')], '#f6d6a0', seed=3)
    for k, (px, ph) in enumerate(((150, 300), (900, 250), (1010, 190))):
        sw = palm_sp[k].step(wind.at(px, t), dt)
        palm(cv, px, HY + 4, ph, sway=sw)
    for x, h, sp in reed_list:   # reeds on the far bank bend as the (light) gusts pass
        b = sp.step(wind.at(x, t) * 0.45, dt)
        reeds(cv, x, HY + 2, h, b)
    # the water: a wobbling, darker + bluer mirror of everything above the waterline
    above = np.asarray(cv.img.convert('RGB')).astype(np.float32)
    water = river.reflection(above, S, t)
    cv.paste_array(water, HY)
    river.draw_flow(cv, t)
    river.sun_column(cv, t, 650)
    river.ripple_rings(cv, t, rings)
    for f in floaters:   # floating things drift with the current and bob on small waves (a quick spring: they are light)
        depth, sp = river.depth_speed(f['y'])
        f['x'] = f['x'] + sp * dt * 0.8
        x = f['x'] % 1240 - 80
        wave = math.sin(t * 3 + x * 0.01) * 3
        slope = math.cos(t * 3 + x * 0.01) * 12
        y, a = f['f'].step(f['y'] + wave, slope, dt)
        s_ = 0.6 + depth
        if f['kind'] == 'leaf':
            pts = [(x + 22 * s_, y), (x, y - 7 * s_), (x - 20 * s_, y), (x, y + 6 * s_)]
            c, sn = math.cos(math.radians(a)), math.sin(math.radians(a))
            pts = [(x + (px - x) * c - (py - y) * sn, y + (px - x) * sn + (py - y) * c) for px, py in pts]
            cv.poly(pts, hexc('#6b8f2e'), (27, 22, 17), 1.4)
            cv.line([(x - 18 * s_, y), (x + 18 * s_, y)], hexc('#4f6a22'), 1.2)
        else:
            cv.ellipse(x, y, 7 * s_, 3.5 * s_, fill=hexc('#f0b9b0') + (255,), outline=(27, 22, 17), width=1.0)
        cv.ellipse(x, y + 5 * s_, 26 * s_, 4 * s_, outline=(255, 240, 215, 120), width=1.2)   # a faint ring where it touches the water
    cv.line([(0, HY), (1080, HY)], hexc('#e6c48c'), 1.6)
    img = grain(vignette(cv.frame(), 0.3), 2.5, fr)
    wr.write(img)
wr.close()
print('done', out)
