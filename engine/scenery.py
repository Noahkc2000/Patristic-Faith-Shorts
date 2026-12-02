"""2D scenery pieces for engine clips, in channel style (flat tones from ONE light, ink outlines on objects; background
pieces use thinner lines than characters). Holy Land flavour: Galilean fishing boat, limestone hills, olive/palm/reeds."""
import math
import random

import numpy as np

from .common import Canvas, INK, hexc, lerp, rot


def hills(cv: Canvas, horizon_y, layers, haze, light_side=1, seed=0, w=1080):
    """Atmospheric perspective: layers = [(base_y, amplitude, colour)] far → near. Each layer's colour is pulled toward the
    haze colour by its distance (far = lighter, lower contrast). A thin rim catches the light on the light side."""
    r = random.Random(seed)
    n = len(layers)
    for i, (by, amp, col) in enumerate(layers):
        z = (i + 1) / n
        c = lerp(hexc(haze), hexc(col), z ** 0.8)
        xs = np.linspace(-20, w + 20, 90)
        ph = r.uniform(0, 6.3)
        ys = by - amp * (0.55 * np.sin(xs / w * math.pi * (1.3 + i * 0.6) + ph) + 0.3 * np.sin(xs / w * math.pi * (3.1 + i) + ph * 2) + 0.4)
        pts = [(-20, horizon_y + 2)] + list(zip(xs, ys)) + [(w + 20, horizon_y + 2)]
        cv.poly(pts, c)
        rim = lerp(c, (255, 236, 200), 0.25)
        cv.line(list(zip(xs, ys)), rim, 1.5)


def galilean_boat(cv: Canvas, cx, waterline_y, scale, angle, sail=True, crew=0):
    """A 1st-century Galilean fishing boat (~8 m): rounded wooden hull, raised bow and stern, plank lines, a mast with a
    square sail. Drawn with its waterline at (cx, waterline_y); rotate by `angle` (deg) around the waterline centre."""
    s = scale
    hull = [(-130, -22), (-150, -58), (-138, -60), (-110, -30), (110, -30), (140, -62), (156, -58), (130, -22), (95, 18), (-95, 18)]
    pts = rot([(cx + x * s, waterline_y + y * s) for x, y in hull], cx, waterline_y, angle)
    cv.poly(pts, hexc('#6b4428'), INK, 3.2 * s ** 0.5)
    for k, yy in enumerate((-18, -6, 6)):   # plank lines
        line = rot([(cx + x * s, waterline_y + (yy + abs(x) * 0.0) * s) for x in (-118, -60, 0, 60, 118)], cx, waterline_y, angle)
        cv.line(line, hexc('#4a2c18'), 1.6 * s ** 0.5)
    rail = rot([(cx - 112 * s, waterline_y - 30 * s), (cx + 112 * s, waterline_y - 30 * s)], cx, waterline_y, angle)
    cv.line(rail, hexc('#8a5a34'), 4 * s ** 0.5)
    if sail:
        mast = rot([(cx + 8 * s, waterline_y - 30 * s), (cx + 8 * s, waterline_y - 230 * s)], cx, waterline_y, angle)
        cv.line(mast, hexc('#3a2414'), 6 * s ** 0.5)
        yard = rot([(cx - 70 * s, waterline_y - 220 * s), (cx + 86 * s, waterline_y - 220 * s)], cx, waterline_y, angle)
        cv.line(yard, hexc('#3a2414'), 4 * s ** 0.5)
        sl = rot([(cx - 66 * s, waterline_y - 216 * s), (cx + 82 * s, waterline_y - 216 * s), (cx + 74 * s, waterline_y - 72 * s), (cx - 58 * s, waterline_y - 76 * s)],
                 cx, waterline_y, angle)
        cv.poly(sl, hexc('#ece0c4'), INK, 2.6 * s ** 0.5)
        for k in range(1, 4):  # brail lines on the sail
            ln = rot([(cx + (-66 + 37 * k) * s, waterline_y - 214 * s), (cx + (-58 + 33 * k) * s, waterline_y - 78 * s)], cx, waterline_y, angle)
            cv.line(ln, hexc('#cbbd9e'), 1.4 * s ** 0.5)
    return pts


def fish(cv: Canvas, x, y, length, angle_deg, col='#b9c6cc'):
    """A small fish pointed along its direction of travel (nose first)."""
    L = length
    body = [(x + L * 0.5, y), (x + L * 0.2, y - L * 0.16), (x - L * 0.25, y - L * 0.12), (x - L * 0.38, y), (x - L * 0.25, y + L * 0.12), (x + L * 0.2, y + L * 0.15)]
    tail = [(x - L * 0.36, y), (x - L * 0.6, y - L * 0.18), (x - L * 0.55, y), (x - L * 0.6, y + L * 0.18)]
    cv.poly(rot(tail, x, y, angle_deg), hexc('#8fa2ab'), INK, 1.5)
    cv.poly(rot(body, x, y, angle_deg), hexc(col), INK, 1.5)
    e = rot([(x + L * 0.32, y - L * 0.03)], x, y, angle_deg)[0]
    cv.ellipse(e[0], e[1], L * 0.03, L * 0.03, fill=INK + (255,))


def gull(cv: Canvas, x, y, size, t, ph=0.0):
    """A distant gull gliding with slow wing beats."""
    f = math.sin(t * 5 + ph) * 0.35
    cv.line([(x - size, y - size * (0.25 + f)), (x - size * 0.35, y - size * 0.1), (x, y), (x + size * 0.35, y - size * 0.1), (x + size, y - size * (0.25 + f))],
            hexc('#2a2a32'), max(1.5, size * 0.12))


def palm(cv: Canvas, x, base_y, height, sway=0.0, outline=3.0):
    """Date palm: curved trunk, a crown of fronds that sway with the wind."""
    top = (x - height * 0.08 + sway * height * 0.05, base_y - height)
    trunk = [(x - 7, base_y), (x + 7, base_y), (top[0] + 5, top[1]), (top[0] - 5, top[1])]
    cv.poly(trunk, hexc('#6a4a2a'), INK, outline)
    for k, a in enumerate(range(-170, 0, 24)):
        aa = math.radians(a + sway * 10 * (1 if a < -90 else 1.4))
        L = height * 0.42
        mid = (top[0] + math.cos(aa) * L * 0.5, top[1] + math.sin(aa) * L * 0.3 - 8)
        end = (top[0] + math.cos(aa) * L, top[1] + math.sin(aa) * L * 0.55 + L * 0.25)
        cv.line([top, mid, end], hexc('#4f6a2d'), 7)
        cv.line([top, mid, end], hexc('#6f8a3d'), 3)


def reeds(cv: Canvas, x, base_y, h, bend, col='#4e5a28'):
    tip = (x + math.sin(bend) * h, base_y - math.cos(bend) * h)
    mid = (x + math.sin(bend * 0.4) * h * 0.5, base_y - h * 0.55)
    cv.line([(x, base_y), mid, tip], hexc(col), 3)
    cv.ellipse(tip[0], tip[1] + 6, 3.2, 10, fill=hexc('#6a4a2a') + (255,))
