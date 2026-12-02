"""Wind over a Holy Land hillside: gusts TRAVEL left → right and each thing reacts when the gust reaches it. A gnarled olive
(heavy trunk sways slow and small, leaf clumps lag and flutter, leaves flip silver in gusts), a stiff cypress, 420 springy
grass blades with wildflowers, a linen sheet hanging on a line (the wave travels to the free edge and grows there), smoke
from a distant fire and drifting clouds — all blowing the same way. Leaves are torn off in gusts.
Run:  python3 -m engine.demos.wind_hillside engine/out/wind.mp4"""
import math
import sys

import numpy as np

from engine.common import Canvas, Writer, sky, glow, vignette, grain, hexc, lerp, FPS
from engine.wind import WindField, OliveTree, Cypress, GrassField, Cloth, Smoke, Leaves
from engine.scenery import hills, gull

T = float(sys.argv[2]) if len(sys.argv) > 2 else 6.0
N = int(T * FPS)
S = 2
HY = 1060
wind = WindField(base=0.32, direction_deg=0).add_gust(0.5, 0.95, 640, 260).add_gust(2.6, 1.15, 700, 300).add_gust(4.6, 0.9, 620, 240)
olive = OliveTree(250, 1690, 520, seed=2, palette=('#4f6747', '#839b6e', '#c3cfb0'), trunk='#6a5440')
cyp = Cypress(905, 1290, 330, seed=4)
cyp2 = Cypress(960, 1300, 260, seed=5)
grass = GrassField(620, y0=1470, y1=1980, height=(60, 150), seed=11, cols=('#5e7d3a', '#9cbc5c'), flowers=0.08)
sheet = Cloth((700, 1290), length=200, width=200, mode='hanging', col='#ece0c4', n=18, k=7, c=2.6, gain=1.0)
smoke = Smoke(820, 1105, rate=5, rise=50, seed=1)
leaves = Leaves(seed=3, col='#5f7a43')
base = sky(S, '#5aa9e6', '#bfe3f7', '#eaf6fb', HY)
clouds = [(0.15, 0.13, 34), (0.62, 0.22, 42), (1.05, 0.09, 28), (0.4, 0.31, 22)]

out = sys.argv[1] if len(sys.argv) > 1 else 'engine/out/wind.mp4'
wr = Writer(out)
dt = 1 / FPS
for fr in range(N):
    t = fr / FPS
    cv = Canvas(S)
    cv.paste_array(base)
    glow(cv, 860, 300, 120, hexc('#fff6d8'), 120)
    cv.ellipse(860, 300, 40, 40, fill=hexc('#fffbe8') + (255,))
    for cx, cy, s in clouds:   # clouds drift with the wind (slow, far layer)
        x = ((cx + t * 0.018) % 1.4 - 0.2) * 1080
        for ddx, ddy, r in ((0, 0, 1), (0.9, 0.2, 0.8), (-0.9, 0.25, 0.75), (0.4, -0.4, 0.7)):
            cv.ellipse(x + ddx * s * 2, cy * 1920 + ddy * s * 2, r * s * 2, r * s * 2, fill=(255, 255, 255, 255))
    # limestone hills in haze (far = lighter, bluer), then the near hill the scene stands on
    hills(cv, 1500, [(HY - 10, 60, '#a9a58c'), (HY + 70, 70, '#93a06c'), (HY + 160, 60, '#7f9550')], '#cfe2ea', seed=6)
    xs = np.linspace(-20, 1100, 80)
    ys = 1420 - 60 * np.sin(xs / 1080 * math.pi * 0.9 + 0.4)
    cv.poly([(-20, 1960)] + list(zip(xs, ys)) + [(1100, 1960)], hexc('#6f9348'))
    cv.line(list(zip(xs, ys)), hexc('#8fb060'), 2.0)
    for k, (gx, gy) in enumerate([(160, 560), (230, 600)]):
        gull(cv, (gx + t * 40) % 1180, gy + 5 * math.sin(t + k), 11, t, k)
    # a distant village fire: smoke rises and leans downwind
    cv.ellipse(820, 1108, 10, 4, fill=(90, 70, 50, 255))
    smoke.draw(cv, wind, t, dt)
    cyp2.draw(cv, wind, t, dt)
    cyp.draw(cv, wind, t, dt)
    # the drying line: two posts and a rope; the sheet hangs from the rope (attached top edge, free bottom edge)
    for px in (680, 920):
        cv.line([(px, 1560), (px, 1270)], hexc('#5a3c26'), 9)
    cv.line([(680, 1282), (800, 1294), (920, 1282)], hexc('#3a2a1a'), 3)
    sheet.draw(cv, wind, t, dt)
    olive.draw(cv, wind, t, dt)
    leaves.emit(olive.x, olive.gy - olive.h * 0.85, wind, t, rate=0.14, spread=150)
    grass.draw(cv, wind, t, dt)
    leaves.draw(cv, wind, t, dt)
    img = grain(vignette(cv.frame(), 0.3), 2.5, fr)
    wr.write(img)
wr.close()
print('done', out)
