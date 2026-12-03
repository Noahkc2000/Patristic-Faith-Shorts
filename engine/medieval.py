"""Medieval pieces for the Fourth Crusade short (sack1204): a crusader round ship (cog/nave with fore- and aftcastles, square
sail with a red cross), a Venetian galley (lateen sail, oars), a flying bridge, Byzantine sea walls with towers, Hagia Sophia
seen from the sea (shallow dome on a ring of windows, semidomes, buttresses — NO minarets, they are after 1453), a Byzantine
skyline with church domes, and Zara (Romanesque walls + campanile). One light from the LEFT. Bows point LEFT."""
import math
import random

from engine.common import Canvas, hexc, lerp, rot, INK


def round_ship(cv: Canvas, cx, wy, s, angle, sail='#efe4cc', cross='#b8231a', belly=0.6, bridge=0.0, shade=1.0):
    """~30 m transport; 300 units long; waterline (cx, wy); bow LEFT. bridge > 0 swings a flying bridge out from the mast
    toward the left (0 = stowed upright, 1 = lowered forward)."""
    R = lambda pts: rot([(cx + x * s, wy + y * s) for x, y in pts], cx, wy, angle)
    lw = max(1.2, 3.0 * s ** 0.5)
    hull = [(-150, -60), (-140, -40), (-120, 6), (-80, 26), (90, 26), (130, 4), (150, -44), (158, -66), (-150, -66)]
    cv.poly(R(hull), hexc('#5a3a22'), INK, lw)
    cv.poly(R([(-128, 4), (124, 4), (90, 24), (-80, 24)]), hexc('#3c2614'))
    for yy in (-44, -24, -8):
        cv.line(R([(-144 + abs(yy) * 0.1, yy), (0, yy + 3), (150 - abs(yy) * 0.1, yy)]), hexc('#2e1c10'), 3.2 * s ** 0.5)
    # castles: aft (right, taller) and fore (left), crenellated, painted shields along the rail
    cv.poly(R([(92, -66), (92, -116), (162, -116), (162, -66)]), hexc('#7a5230'), INK, lw * 0.8)
    cv.poly(R([(-152, -66), (-152, -104), (-96, -104), (-96, -66)]), hexc('#7a5230'), INK, lw * 0.8)
    for x0, x1, top in ((92, 162, -116), (-152, -96, -104)):
        for k in range(int((x1 - x0) / 14)):
            xx = x0 + 3 + k * 14
            cv.poly(R([(xx, top), (xx, top - 10), (xx + 8, top - 10), (xx + 8, top)]), hexc('#7a5230'), INK, lw * 0.4)
    for k in range(6):
        xx = -80 + k * 30
        cv.ellipse(*R([(xx, -56)])[0], 9 * s, 10 * s, fill=hexc(['#e9e1cf', '#b8231a', '#1f3a5f'][k % 3]) + (255,), outline=INK, width=lw * 0.4)
    # mast, yard, square sail (lit left half), red cross
    cv.line(R([(0, -66), (0, -360)]), hexc('#3a2414'), 7 * s ** 0.5)
    cv.line(R([(-110, -340), (110, -340)]), hexc('#3a2414'), 5 * s ** 0.5)
    b = 16 * belly
    sl, sr = hexc(sail), lerp(hexc(sail), (120, 100, 80), 0.18)
    cv.poly(R([(-106, -336), (0, -336), (0, -130), (-100 - b, -134)]), sl, INK, lw * 0.8)
    cv.poly(R([(0, -336), (106, -336), (100 + b, -134), (0, -130)]), sr, INK, lw * 0.8)
    if cross:
        cv.poly(R([(-12, -300), (12, -300), (12, -160), (-12, -160)]), hexc(cross))
        cv.poly(R([(-62, -262), (62, -262), (62, -238), (-62, -238)]), hexc(cross))
    cv.poly(R([(-6, -372), (6, -372), (6, -392), (-6, -392)]), hexc('#7a5230'), INK, lw * 0.5)   # crow's nest
    cv.line(R([(0, -392), (0, -420)]), hexc('#3a2414'), 3 * s ** 0.5)
    cv.poly(R([(0, -420), (34, -412), (0, -404)]), hexc(cross or '#b8231a'))
    for a_, b_ in (((0, -360), (-150, -66)), ((0, -360), (160, -66))):
        cv.line(R([a_, b_]), hexc('#2a1c12'), 1.1 * s ** 0.5)
    if bridge > 0:      # flying bridge hung from the masthead: a long plank walk with side rails, swung out over the bow
        ang = -90 + 62 * bridge
        L = 330
        p0 = (0, -350)
        p1 = (p0[0] + L * math.cos(math.radians(ang + 180)) * -1 * -1, 0)
        ex = p0[0] - L * math.sin(math.radians(62 * bridge))
        ey = p0[1] - L * math.cos(math.radians(62 * bridge)) * 0.25 - 40 * bridge
        cv.poly(R([p0, (ex, ey), (ex, ey + 16), (p0[0], p0[1] + 16)]), hexc('#8a5c36'), INK, lw * 0.6)
        cv.line(R([(p0[0], p0[1] - 22), (ex, ey - 22)]), hexc('#5a3a22'), 2.4 * s ** 0.5)
        for k in range(8):
            u = k / 7
            cv.line(R([(p0[0] + (ex - p0[0]) * u, p0[1] + (ey - p0[1]) * u), (p0[0] + (ex - p0[0]) * u, p0[1] + (ey - p0[1]) * u - 22)]), hexc('#5a3a22'), 1.4 * s ** 0.5)
        cv.line(R([(0, -420), (ex, ey - 22)]), hexc('#2a1c12'), 1.2 * s ** 0.5)
    return R(hull)


def galley(cv: Canvas, cx, wy, s, angle, t, sail='#e9dcc0', stripe='#9e2b22'):
    """Venetian war galley: long low hull, beak at the bow (LEFT), a lateen sail on a raked yard, a bank of oars that sweep."""
    R = lambda pts: rot([(cx + x * s, wy + y * s) for x, y in pts], cx, wy, angle)
    lw = max(1.2, 2.6 * s ** 0.5)
    for k in range(14):   # oars (behind the hull, sweeping)
        ox = -110 + k * 16
        ph = math.sin(t * 2.6 - k * 0.15)
        cv.line(R([(ox, -26), (ox - 30 * ph - 10, 30)]), hexc('#3a2414'), 2.2 * s ** 0.5)
    hull = [(-190, -30), (-150, -26), (-130, 2), (130, 6), (160, -18), (172, -40), (150, -34), (-150, -34)]
    cv.poly(R(hull), hexc('#4a2e1a'), INK, lw)
    cv.line(R([(-150, -22), (150, -22)]), hexc(stripe), 5 * s ** 0.5)
    cv.poly(R([(110, -34), (110, -60), (160, -60), (160, -34)]), hexc('#7a5230'), INK, lw * 0.6)   # stern cabin
    cv.line(R([(-30, -34), (-36, -230)]), hexc('#3a2414'), 5 * s ** 0.5)
    cv.line(R([(-150, -120), (110, -300)]), hexc('#3a2414'), 4 * s ** 0.5)   # raked lateen yard
    cv.poly(R([(-140, -124), (104, -294), (60, -40), (-120, -40)]), hexc(sail), INK, lw * 0.6)
    cv.poly(R([(-20, -205), (0, -215), (12, -60), (-8, -60)]), hexc(stripe))
    return R(hull)


def sea_walls(cv: Canvas, x0, x1, base_y, s, lit='#d8c3a0', shade='#a88e6c', seed=2, gate=None):
    """Theodosian-style sea wall along the shore: brick-banded stone curtain with merlons, square towers at intervals."""
    r = random.Random(seed)
    lit, shade = hexc(lit), hexc(shade)
    h = 70 * s
    cv.poly([(x0, base_y), (x0, base_y - h), (x1, base_y - h), (x1, base_y)], lit)
    for k in range(3):   # brick bands
        yy = base_y - h * (0.25 + 0.25 * k)
        cv.line([(x0, yy), (x1, yy)], lerp(lit, (150, 70, 50), 0.45), 3 * s)
    x = x0
    while x < x1:
        cv.poly([(x, base_y - h), (x, base_y - h - 10 * s), (x + 9 * s, base_y - h - 10 * s), (x + 9 * s, base_y - h)], lit)
        x += 16 * s
    x = x0 + r.uniform(10, 40) * s
    while x < x1:
        tw, th = r.uniform(42, 56) * s, h + r.uniform(40, 70) * s
        cv.poly([(x, base_y), (x, base_y - th), (x + tw * 0.72, base_y - th), (x + tw * 0.72, base_y)], lit)
        cv.poly([(x + tw * 0.72, base_y), (x + tw * 0.72, base_y - th), (x + tw, base_y - th + 4 * s), (x + tw, base_y)], shade)
        for k in range(4):
            cv.poly([(x + k * tw / 4, base_y - th), (x + k * tw / 4, base_y - th - 9 * s), (x + k * tw / 4 + tw / 7, base_y - th - 9 * s), (x + k * tw / 4 + tw / 7, base_y - th)], lit)
        for k in range(2):
            yy = base_y - th * (0.35 + 0.3 * k)
            cv.line([(x, yy), (x + tw, yy)], lerp(lit, (150, 70, 50), 0.45), 3 * s)
        cv.line([(x + tw * 0.36, base_y - th * 0.7), (x + tw * 0.36, base_y - th * 0.58)], (40, 30, 26), 4 * s)
        x += tw + r.uniform(120, 190) * s


def hagia_sophia(cv: Canvas, cx, base_y, s, lit='#d9a98a', shade='#b07e64', dome='#8e98a0', dome_hi='#b9c2c8'):
    """Hagia Sophia from the south-west, 1204: rectangular body, buttress piers, two great semidomes stepping down to east and
    west, the shallow central dome on its ring of 40 windows, smaller exedra half-domes. NO minarets."""
    L, Sh, D, Dh = hexc(lit), hexc(shade), hexc(dome), hexc(dome_hi)
    P = lambda pts: [(cx + x * s, base_y + y * s) for x, y in pts]
    cv.poly(P([(-260, 0), (-260, -150), (260, -150), (260, 0)]), L)                    # main body
    cv.poly(P([(140, 0), (140, -150), (260, -150), (260, 0)]), Sh)
    for xx in (-200, -120, 90, 170):                                                    # buttress piers
        cv.poly(P([(xx, 0), (xx, -240), (xx + 34, -240), (xx + 40, 0)]), L if xx < 0 else Sh)
        cv.poly(P([(xx + 26, 0), (xx + 26, -240), (xx + 34, -240), (xx + 40, 0)]), Sh)
    for k in range(9):                                                                   # rows of windows
        cv.poly(P([(-230 + k * 52, -110), (-230 + k * 52, -70), (-214 + k * 52, -70), (-214 + k * 52, -110)]), (70, 50, 40))
    cv.poly(P([(-150, -150), (-150, -230), (150, -230), (150, -150)]), L)               # upper block
    cv.poly(P([(80, -150), (80, -230), (150, -230), (150, -150)]), Sh)
    for side in (-1, 1):                                                                 # semidomes
        pts = [(side * 210 + side * 0 * math.cos(math.radians(a)), 0) for a in range(1)]
        arc = [(side * (90 + 130 * math.sin(math.radians(a))), -230 - 70 * math.cos(math.radians(a))) for a in range(0, 91, 6)]
        cv.poly(P([(side * 90, -230)] + arc + [(side * 220, -230)]), D if side < 0 else lerp(D, (60, 60, 70), 0.25))
        small = [(side * (200 + 50 * math.sin(math.radians(a))), -150 - 34 * math.cos(math.radians(a))) for a in range(0, 91, 10)]
        cv.poly(P([(side * 200, -150)] + small + [(side * 252, -150)]), D)
    cv.poly(P([(-130, -230), (-130, -280), (130, -280), (130, -230)]), L)               # drum with its ring of windows
    cv.poly(P([(60, -230), (60, -280), (130, -280), (130, -230)]), Sh)
    for k in range(17):
        xx = -122 + k * 15
        cv.poly(P([(xx, -270), (xx, -244), (xx + 7, -244), (xx + 7, -270)]), (60, 46, 40))
        cv.poly(P([(xx - 4, -280), (xx - 4, -236), (xx, -236), (xx, -280)]), L if xx < 60 else Sh)   # little buttresses
    dome_pts = [(-138 + 276 * (a / 40), -280 - 92 * math.sin(math.pi * a / 40)) for a in range(41)]
    cv.poly(P(dome_pts), D)
    hi = [(-138 + 276 * (a / 40), -280 - 92 * math.sin(math.pi * a / 40)) for a in range(0, 19)]
    cv.poly(P(hi + [(-40, -286)]), Dh)
    for k in range(1, 12):    # dome ribs
        a = k / 12
        x = -138 + 276 * a
        cv.line(P([(x * 0.55, -372 + 8 * abs(a - 0.5) * 8), (x, -280 - 92 * math.sin(math.pi * a) * 0.3)]), lerp(D, (40, 40, 50), 0.3), 1.6 * s)
    cv.line(P([(0, -372), (0, -398)]), hexc('#c9a227'), 3 * s)                          # small gold cross
    cv.line(P([(-9, -390), (9, -390)]), hexc('#c9a227'), 3 * s)
    return (cx, base_y - 372 * s)


def byz_skyline(cv: Canvas, x0, x1, base_y, s, seed=4, lit='#c9b08e', shade='#9a8064'):
    """Houses climbing the hill with small church domes and cypresses (behind the sea walls)."""
    r = random.Random(seed)
    L, Sh = hexc(lit), hexc(shade)
    x = x0
    while x < x1:
        w, h = r.uniform(24, 54) * s, r.uniform(22, 64) * s
        cv.poly([(x, base_y), (x, base_y - h), (x + w * 0.7, base_y - h), (x + w * 0.7, base_y)], L)
        cv.poly([(x + w * 0.7, base_y), (x + w * 0.7, base_y - h), (x + w, base_y - h + 2 * s), (x + w, base_y)], Sh)
        cv.poly([(x - 2 * s, base_y - h), (x + w * 0.5, base_y - h - 9 * s), (x + w + 2 * s, base_y - h)], lerp(L, (150, 70, 50), 0.5))
        k = r.random()
        if k < 0.2:
            cv.poly([(x + w * 0.2, base_y - h), (x + w * 0.2, base_y - h - 12 * s), (x + w * 0.8, base_y - h - 12 * s), (x + w * 0.8, base_y - h)], L)
            cv.ellipse(x + w * 0.5, base_y - h - 12 * s, w * 0.3, w * 0.26, fill=(120, 128, 136, 255))
        elif k < 0.32:
            cv.ellipse(x + w * 0.5, base_y - h - 18 * s, 5 * s, 22 * s, fill=(40, 60, 40, 255))
        x += w + r.uniform(-4, 6) * s


def zara(cv: Canvas, x0, x1, base_y, s, seed=6, lit='#e3d2b0', shade='#b39c78'):
    """Zara (Zadar) on its peninsula: low Romanesque walls with round towers, red roofs, the tall cathedral campanile."""
    r = random.Random(seed)
    L, Sh = hexc(lit), hexc(shade)
    byz_skyline(cv, x0, x1, base_y - 40 * s, s * 0.9, seed=seed, lit='#e6d6b8', shade='#b8a080')
    cx = x0 + (x1 - x0) * 0.55
    cv.poly([(cx, base_y - 40 * s), (cx, base_y - 210 * s), (cx + 30 * s, base_y - 210 * s), (cx + 30 * s, base_y - 40 * s)], L)
    cv.poly([(cx + 22 * s, base_y - 40 * s), (cx + 22 * s, base_y - 210 * s), (cx + 30 * s, base_y - 210 * s), (cx + 30 * s, base_y - 40 * s)], Sh)
    for k in range(4):
        cv.ellipse(cx + 15 * s, base_y - (80 + k * 34) * s, 5 * s, 9 * s, fill=(60, 46, 40, 255))
    cv.poly([(cx - 3 * s, base_y - 210 * s), (cx + 15 * s, base_y - 246 * s), (cx + 33 * s, base_y - 210 * s)], lerp(L, (150, 70, 50), 0.55))
    cv.poly([(x0, base_y), (x0, base_y - 46 * s), (x1, base_y - 46 * s), (x1, base_y)], L)
    x = x0
    while x < x1:
        cv.poly([(x, base_y - 46 * s), (x, base_y - 54 * s), (x + 8 * s, base_y - 54 * s), (x + 8 * s, base_y - 46 * s)], L)
        x += 15 * s
    x = x0 + 30 * s
    while x < x1:
        cv.poly([(x, base_y), (x, base_y - 76 * s), (x + 34 * s, base_y - 76 * s), (x + 34 * s, base_y)], L)
        cv.poly([(x + 24 * s, base_y), (x + 24 * s, base_y - 76 * s), (x + 34 * s, base_y - 76 * s), (x + 34 * s, base_y)], Sh)
        cv.poly([(x - 3 * s, base_y - 76 * s), (x + 17 * s, base_y - 96 * s), (x + 37 * s, base_y - 76 * s)], lerp(L, (150, 70, 50), 0.55))
        x += r.uniform(110, 170) * s
