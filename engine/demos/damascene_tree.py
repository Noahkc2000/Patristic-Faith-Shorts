"""St. John of Damascus' image (On the Orthodox Faith III.26): "Chop down a tree while the sun shines on it — the tree falls,
but the sunlight is never cut." Holy Land hillside in low morning sun (top-left). Broad sunbeams fall across a gnarled olive;
three axe blows (the tree shudders, a few leaves drop, birds take off at the first), then the tree falls on its HINGE at the
stump (rigid-body: θ'' = k·sin θ, accelerating, a small bounce, leaves burst + dust on impact). The beams are drawn over
everything and never change: they pass straight through the space where the tree stood. Wind left → right, gusts travel.
The woodcutter and St. John are drawn in Remotion on top (woodcutter's feet at y = 1560, RIGHT of the trunk; St. John foreground right).
Run:  python3 -m engine.demos.damascene_tree public/god2/bg/tree.mp4 [seconds]
Times (seconds from the shot start) are set for "Can God Die?" v5: chops 1.76 / 2.62 / 3.48, fall from 3.85."""
import math
import random
import sys

import numpy as np

from engine.common import Canvas, Writer, sky, glow, vignette, grain, hexc, lerp, FPS, INK
from engine.wind import WindField, OliveTree, Cypress, GrassField, Leaves
from engine.scenery import hills, gull

T = float(sys.argv[2]) if len(sys.argv) > 2 else 7.8
N = int(T * FPS)
S = 2
HY = 1080
TX, TY = 520, 1560            # stump (hinge); falls to the LEFT (St. John stands foreground right)
CHOPS = (1.76, 2.62, 3.48)
FALL_T, K, TH0 = 3.85, 34.0, 0.05
wind = WindField(base=0.22, direction_deg=0).add_gust(1.0, 0.6, 620, 260).add_gust(5.2, 0.7, 640, 260)
olive = OliveTree(TX, TY, 470, seed=7, palette=('#4f6747', '#839b6e', '#c3cfb0'), trunk='#6a5440')
cyp = Cypress(140, 1250, 300, seed=4)
cyp2 = Cypress(195, 1262, 230, seed=5)
grass = GrassField(520, y0=1540, y1=1990, height=(55, 140), seed=12, cols=('#6a8a3a', '#a8c460'), flowers=0.07)
leaves = Leaves(seed=3, col='#5f7a43')
base = sky(S, '#7fb6e0', '#f3dcae', '#f8ecd2', HY)
rnd = random.Random(4)
birds = [(TX + rnd.uniform(-140, 140), TY - rnd.uniform(380, 520), rnd.uniform(0, 6)) for _ in range(5)]


def fall_angle(t):
    """Hinged rigid trunk: integrate θ'' = K sin θ from TH0, stop at the ground (≈ 84° on the slope) with a small bounce."""
    if t < FALL_T:
        return 0.0
    th, w, dt = TH0, 0.0, 1 / 240
    tt = FALL_T
    bounced = False
    while tt < t:
        w += K * math.sin(th) * dt
        th += w * dt
        if th >= math.radians(84):
            th = math.radians(84)
            if not bounced:
                w = -w * 0.14
                bounced = True
            elif w > 0:
                w = 0.0
        tt += dt
    return th


def impact_time():
    t = FALL_T
    while fall_angle(t) < math.radians(83.9):
        t += 1 / FPS
    return t


T_IMPACT = impact_time()


def shudder(t):
    s = 0.0
    for c in CHOPS:
        if c <= t < c + 0.5:
            s += math.exp(-(t - c) * 9) * math.sin((t - c) * 60) * 1.6
    return s


def beams(cv: Canvas, t):
    """Broad morning sunbeams from the top-left, over everything, unchanged by the fall (never a disc on anyone)."""
    o = cv.overlay()
    src = (-260, -380)
    for k, (tx, w, a) in enumerate(((300, 70, 34), (500, 110, 44), (700, 80, 30), (900, 60, 22))):
        breathe = 1 + 0.06 * math.sin(t * 0.8 + k)
        ty = TY + 40
        dx, dy = tx - src[0], ty - src[1]
        L = math.hypot(dx, dy)
        nx, ny = -dy / L, dx / L
        p = [(src[0] + nx * w * 0.25, src[1] + ny * w * 0.25), (src[0] - nx * w * 0.25, src[1] - ny * w * 0.25),
             (tx - nx * w, ty - ny * w), (tx + nx * w, ty + ny * w)]
        o.d.polygon([(x * S, y * S) for x, y in p], fill=(255, 240, 196, int(a * 1.35 * breathe)))
    cv.merge(o)
    for tx, w in ((300, 70), (500, 110), (700, 80), (900, 60)):   # warm pools where the beams reach the ground
        cv.ellipse(tx, TY + 40, w * 1.4, w * 0.25, fill=(255, 236, 170, 46))


out = sys.argv[1] if len(sys.argv) > 1 else 'engine/out/damascene_tree.mp4'
wr = Writer(out)
dt = 1 / FPS
for fr in range(N):
    t = fr / FPS
    cv = Canvas(S)
    cv.paste_array(base)
    glow(cv, 120, 260, 260, hexc('#fff1c8'), 150)                    # the low morning sun, top-left
    cv.ellipse(120, 260, 52, 52, fill=hexc('#fff8e2') + (255,))
    for cx, cy, s in ((0.55, 0.14, 30), (0.9, 0.25, 38), (0.25, 0.33, 22)):
        x = ((cx + t * 0.015) % 1.4 - 0.2) * 1080
        for ddx, ddy, r in ((0, 0, 1), (0.9, 0.2, 0.8), (-0.9, 0.25, 0.75), (0.4, -0.4, 0.7)):
            cv.ellipse(x + ddx * s * 2, cy * 1920 + ddy * s * 2, r * s * 2, r * s * 2, fill=(255, 250, 240, 255))
    hills(cv, 1500, [(HY - 10, 60, '#b9a98a'), (HY + 70, 70, '#a3a06c'), (HY + 150, 60, '#8a9550')], '#f0e2c4', seed=9, light_side=-1)
    xs = np.linspace(-20, 1100, 80)
    ys = 1500 - 50 * np.sin(xs / 1080 * math.pi * 0.9 + 0.5)
    cv.poly([(-20, 1960)] + list(zip(xs, ys)) + [(1100, 1960)], hexc('#7c9a48'))
    cv.line(list(zip(xs, ys)), hexc('#a3bf68'), 2.0)
    cyp2.draw(cv, wind, t, dt)
    cyp.draw(cv, wind, t, dt)
    # birds: perched in the canopy, take off at the first blow and fly away left → right with the wind
    for k, (bx, by, ph) in enumerate(birds):
        if t < CHOPS[0]:
            continue    # hidden in the leaves until they fly
        f = t - CHOPS[0] - k * 0.07
        if f > 0:
            gull(cv, bx + f * 260 + 30 * math.sin(f * 2 + ph), by - f * 210 - 40 * f * f, 10, t, ph)
    # the olive on its own layer, rotated about the stump hinge
    th = fall_angle(t)
    def fallxf(x, y, th=th, sh=shudder(t)):
        """3D fall about the stump: away from the camera and a little to the left; farther = higher on screen + smaller."""
        dx, h = x - TX, TY - y
        back = h * math.sin(th)                       # distance behind the stump along the ground
        sc = 1 / (1 + back / 1400)
        lean = math.radians(sh) * h
        return (TX + (dx - back * 0.42 - lean) * sc, TY - h * math.cos(th) * sc - back * 0.22 * sc, sc)
    if th < 0.3:
        cv.ellipse(TX, TY + 2, 170 * (1 - th * 2), 20, fill=(0, 0, 0, 60))
    olive.draw(cv, wind, t, dt, shadow=False, xf=fallxf)
    # the stump stays (drawn over the trunk base), chips fly at each blow
    cv.poly([(TX - 34, TY + 6), (TX - 30, TY - 30), (TX + 4, TY - 42), (TX + 30, TY - 26), (TX + 34, TY + 6)], hexc('#6a5440'), INK, 4)
    if th > 0.02:
        cv.ellipse(TX + 2, TY - 34, 26, 8, fill=hexc('#d8b88a') + (255,), outline=INK, width=2.5)
    for c in CHOPS:
        f = t - c
        if 0 <= f < 0.6:
            for j in range(6):
                rr = random.Random(int(c * 100) + j)
                vx, vy = rr.uniform(60, 260), rr.uniform(-380, -160)
                x, y = TX + 30 + vx * f, TY - 60 + vy * f + 900 * f * f
                cv.poly([(x, y), (x + 9, y + 3), (x + 4, y + 9)], hexc('#d8b88a'))
            leaves.emit(TX, TY - 380, wind, t, rate=0.9, spread=160)
    if T_IMPACT <= t < T_IMPACT + 0.12:                # leaves burst + dust where the crown hits the ground
        for _ in range(8):
            leaves.emit(TX - 160, TY - 110, wind, t, rate=1.0, spread=260)
    f = t - T_IMPACT
    if 0 <= f < 1.6:
        o = cv.overlay()
        for j in range(12):
            rr = random.Random(j)
            dx = rr.uniform(-320, 320) * (0.3 + f)
            r = (40 + rr.uniform(0, 60)) * (0.5 + f)
            o.ellipse(TX - 170 + dx, TY - 80 - f * 60 * rr.uniform(0.5, 1.2), r, r * 0.55, fill=(214, 196, 160, int(120 * (1 - f / 1.6))))
        cv.merge(o)
    grass.draw(cv, wind, t, dt)
    leaves.draw(cv, wind, t, dt)
    beams(cv, t)
    wr.write(grain(vignette(cv.frame(), 0.28), 2.5, fr))
wr.close()
print('done', out, 'impact at', round(T_IMPACT, 2))
