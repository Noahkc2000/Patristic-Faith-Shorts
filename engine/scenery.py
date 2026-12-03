"""2D scenery pieces for engine clips, in channel style (flat tones from ONE light, ink outlines on objects; background
pieces use thinner lines than characters). Holy Land flavour: Galilean fishing boat, limestone hills, olive/palm/reeds."""
import math
import random

import numpy as np

from .common import Canvas, INK, hexc, lerp, rot, glow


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


def roman_merchant(cv: Canvas, cx, waterline_y, scale, angle, sail_belly=0.0):
    """A Roman merchant ship (corbita, 2nd–4th c.): deep rounded hull with planking and wales, the stern rising into a
    swan-neck (cheniscus), two steering oars at the stern quarter, a square mainsail with brail lines on a yard, a small
    artemon (foresail) on a forward-raked mast. Shaded with ONE light from the left (lit side lighter). ~25 m long:
    the drawing is 300 units long, scale = px per unit. Waterline at (cx, waterline_y); bow points LEFT."""
    s = scale
    R = lambda pts: rot([(cx + x * s, waterline_y + y * s) for x, y in pts], cx, waterline_y, angle)
    lw = max(1.2, 3.0 * s ** 0.5)
    # steering oar (behind the hull, stern quarter)
    cv.poly(R([(108, -40), (116, -40), (128, 40), (120, 42)]), hexc('#4a2e1a'), INK, lw * 0.6)
    # hull: bow (left) with a low cutwater, stern (right) rising into the swan neck
    hull = [(-150, -38), (-158, -52), (-146, -54), (-120, -44), (110, -46), (140, -70), (150, -96), (162, -112), (172, -108), (166, -96),
            (156, -66), (150, -40), (128, 4), (96, 26), (-96, 26), (-132, 2)]
    cv.poly(R(hull), hexc('#5e3c22'), INK, lw)
    # lit upper strake + darker underside (form shading), wales, plank lines
    cv.poly(R([(-146, -48), (-120, -40), (112, -42), (140, -60), (144, -50), (112, -30), (-120, -28), (-140, -36)]), hexc('#7a5230'))
    cv.poly(R([(-120, 6), (110, 6), (96, 24), (-96, 24)]), hexc('#3e2614'))
    for yy, col, w in ((-30, '#2e1c10', 4.5), (-14, '#2e1c10', 3.5), (0, '#4a2e18', 1.6), (12, '#4a2e18', 1.4)):
        cv.line(R([(-134 + abs(yy) * 0.2, yy), (-60, yy + 2), (0, yy + 3), (60, yy + 2), (124 - abs(yy) * 0.2, yy)]), hexc(col), w * s ** 0.5)
    # deck rail, stern cabin, the swan-neck head
    cv.line(R([(-140, -50), (112, -50)]), hexc('#9a6a40'), 3.5 * s ** 0.5)
    cv.poly(R([(86, -50), (86, -74), (126, -74), (132, -50)]), hexc('#8a5c36'), INK, lw * 0.7)
    cv.ellipse(*R([(168, -114)])[0], 7 * s, 6 * s, fill=hexc('#E0BE4A') + (255,), outline=INK, width=lw * 0.6)
    # mainmast, yard, mainsail with brails (belly bulges with the wind: lit left half, shaded right half)
    cv.line(R([(6, -50), (6, -330)]), hexc('#3a2414'), 7 * s ** 0.5)
    cv.line(R([(-104, -312), (118, -312)]), hexc('#3a2414'), 5 * s ** 0.5)
    b = 14 * sail_belly
    sail_l = [(-100, -308), (6, -308), (6, -92), (-94 - b, -96)]
    sail_r = [(6, -308), (114, -308), (108 + b, -96), (6, -92)]
    cv.poly(R(sail_l), hexc('#f2e8d2'), INK, lw * 0.8)
    cv.poly(R(sail_r), hexc('#d9cdb2'), INK, lw * 0.8)
    for k in range(-3, 4):
        if k == 0:
            continue
        x0 = 6 + k * 30
        cv.line(R([(x0, -306), (x0 + (b if k > 0 else -b) * abs(k) / 3, -98)]), hexc('#b9ab8c'), 1.5 * s ** 0.5)
    for yy in (-250, -190, -140):   # horizontal seams
        cv.line(R([(-98 - b * (yy + 308) / 216, yy), (110 + b * (yy + 308) / 216, yy)]), hexc('#cfc2a4'), 1.0 * s ** 0.5)
    # artemon: small forward-raked mast and sail at the bow
    cv.line(R([(-128, -52), (-176, -170)]), hexc('#3a2414'), 4 * s ** 0.5)
    cv.poly(R([(-150, -150), (-196, -166), (-178, -98), (-142, -92)]), hexc('#eadfc6'), INK, lw * 0.6)
    # rigging
    for a_, b_ in (((6, -330), (-150, -54)), ((6, -330), (150, -96)), ((-104, -312), (-120, -46)), ((118, -312), (128, -48))):
        cv.line(R([a_, b_]), hexc('#2a1c12'), 1.1 * s ** 0.5)
    return R(hull)


def pharos(cv: Canvas, cx, base_y, height, t, light_side=-1):
    """The Pharos of Alexandria (still standing in the 4th c.): a tall slightly tapering SQUARE lower tier with windows,
    an OCTAGONAL middle tier, a ROUND top tier with the fire, a statue on top; on a stepped base on its island. Two-tone
    facets lit from `light_side` (−1 = light from the left)."""
    H = height
    haze = hexc('#d5e3ec')
    lit, shade, dark = lerp(hexc('#efe4cc'), haze, 0.18), lerp(hexc('#c4b190'), haze, 0.22), lerp(hexc('#a38f72'), haze, 0.2)
    # island rocks + stepped platform
    cv.poly([(cx - H * 0.42, base_y + 6), (cx - H * 0.3, base_y - H * 0.03), (cx + H * 0.32, base_y - H * 0.03), (cx + H * 0.46, base_y + 6)], hexc('#b8a888'), INK, 2.0)
    cv.poly([(cx - H * 0.26, base_y - H * 0.03), (cx - H * 0.26, base_y - H * 0.07), (cx + H * 0.26, base_y - H * 0.07), (cx + H * 0.26, base_y - H * 0.03)], lit, INK, 2.0)
    z0 = base_y - H * 0.07
    # tier 1: square, tapering (front face lit, side face in shade)
    w0, w1, h1 = H * 0.17, H * 0.13, H * 0.55
    front = [(cx - w0, z0), (cx - w1, z0 - h1), (cx + w1 * 0.5, z0 - h1), (cx + w0 * 0.5, z0)]
    side = [(cx + w0 * 0.5, z0), (cx + w1 * 0.5, z0 - h1), (cx + w1 * 1.05, z0 - h1), (cx + w0 * 1.05, z0)]
    cv.poly(front if light_side < 0 else side, lit, INK, 2.0)
    cv.poly(side if light_side < 0 else front, shade, INK, 2.0)
    for k in range(1, 22):          # stone courses: thin lines, closer together toward the top (taper)
        yk = z0 - h1 * k / 22
        wl = w0 + (w1 - w0) * k / 22
        cv.line([(cx - wl, yk), (cx + wl * 1.05, yk)], lerp(dark, shade, 0.4), 1.0)
    for r in range(6):
        for c in range(2):
            wy = z0 - h1 * (0.12 + r * 0.14)
            wx = cx - w0 * 0.6 + c * w0 * 0.5 + (w0 - w1) * (r / 6) * 0.5
            cv.poly([(wx, wy), (wx + H * 0.012, wy), (wx + H * 0.012, wy - H * 0.022), (wx, wy - H * 0.022)], hexc('#5a4a3a'))
    cv.poly([(cx - w1 - H * 0.01, z0 - h1), (cx - w1 - H * 0.01, z0 - h1 - H * 0.015), (cx + w1 * 1.05 + H * 0.01, z0 - h1 - H * 0.015), (cx + w1 * 1.05 + H * 0.01, z0 - h1)], lit, INK, 1.6)
    # tier 2: octagonal (three visible faces)
    z1 = z0 - h1 - H * 0.015
    o0, h2 = H * 0.085, H * 0.24
    cx2 = cx - (w1 - w1 * 1.05) / 2 * 0.5
    faces = [(-1.0, -0.42, lit), (-0.42, 0.42, lit), (0.42, 1.0, shade)]
    for a, b, col in faces:
        cv.poly([(cx2 + a * o0, z1), (cx2 + a * o0 * 0.92, z1 - h2), (cx2 + b * o0 * 0.92, z1 - h2), (cx2 + b * o0, z1)], col, INK, 1.6)
    # tier 3: cylinder with columns + the fire, statue on top
    z2 = z1 - h2
    r3, h3 = H * 0.05, H * 0.1
    cv.poly([(cx2 - r3, z2), (cx2 - r3, z2 - h3), (cx2 + r3, z2 - h3), (cx2 + r3, z2)], shade, INK, 1.4)
    for k in range(-2, 3):
        cv.line([(cx2 + k * r3 * 0.4, z2), (cx2 + k * r3 * 0.4, z2 - h3)], dark, 1.6)
    fl = 1 + 0.12 * math.sin(t * 9) + 0.08 * math.sin(t * 15.3)
    glow(cv, cx2, z2 - h3 * 0.5, H * 0.09 * fl, (255, 196, 110), 120)
    cv.poly([(cx2 - r3 * 0.6, z2 - h3 * 0.15), (cx2, z2 - h3 * (0.95 * fl)), (cx2 + r3 * 0.6, z2 - h3 * 0.15)], (255, 190, 90))
    cv.poly([(cx2 - r3 * 1.1, z2 - h3), (cx2 - r3 * 0.6, z2 - h3 - H * 0.03), (cx2 + r3 * 0.6, z2 - h3 - H * 0.03), (cx2 + r3 * 1.1, z2 - h3)], lit, INK, 1.4)
    st = z2 - h3 - H * 0.03
    cv.poly([(cx2 - H * 0.008, st), (cx2 - H * 0.01, st - H * 0.05), (cx2 + H * 0.01, st - H * 0.05), (cx2 + H * 0.008, st)], hexc('#8a7a5a'), INK, 1.0)
    cv.ellipse(cx2, st - H * 0.058, H * 0.009, H * 0.01, fill=hexc('#8a7a5a') + (255,))
    return (cx2, z2 - h3 * 0.6)


def city_skyline(cv: Canvas, x0, x1, base_y, scale, seed=5, haze='#cfdfe8'):
    """Late-Roman Alexandria seen across the harbour: flat-roofed houses, colonnades, a temple front, a domed church,
    obelisks (Cleopatra's Needles) — two tones lit from the left, pulled toward the haze colour (far)."""
    r = random.Random(seed)
    lit, shade = lerp(hexc('#efe3c8'), hexc(haze), 0.35), lerp(hexc('#c7b490'), hexc(haze), 0.35)
    x = x0
    while x < x1:
        w = r.uniform(26, 60) * scale
        h = r.uniform(24, 70) * scale
        kind = r.random()
        cv.poly([(x, base_y), (x, base_y - h), (x + w * 0.75, base_y - h), (x + w * 0.75, base_y)], lit)
        cv.poly([(x + w * 0.75, base_y), (x + w * 0.75, base_y - h), (x + w, base_y - h + 3 * scale), (x + w, base_y)], shade)
        if kind < 0.18:      # temple front with pediment and columns
            cv.poly([(x - 4 * scale, base_y - h), (x + w * 0.5, base_y - h - 18 * scale), (x + w + 4 * scale, base_y - h)], lit)
            for k in range(5):
                cv.line([(x + w * (0.1 + k * 0.2), base_y), (x + w * (0.1 + k * 0.2), base_y - h * 0.9)], shade, 1.6 * scale)
        elif kind < 0.28:    # dome
            cv.ellipse(x + w * 0.45, base_y - h, w * 0.35, w * 0.3, fill=lit + (255,))
        for k in range(int(w / (9 * scale))):   # windows/doorways in shade
            if r.random() < 0.5:
                wx = x + 4 * scale + k * 9 * scale
                cv.line([(wx, base_y - h * 0.35), (wx, base_y - h * 0.5)], lerp(shade, (60, 50, 40), 0.4), 2.2 * scale)
        x += w + r.uniform(0, 8) * scale
