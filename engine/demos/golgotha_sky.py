"""Golgotha at the darkened noon (Mark 15:33): low storm clouds drifting with ONE wind direction (left → right), a gap low
behind the centre where warm light breaks through as broad rays (never a disc or ring — it sits behind the Cross, not a head),
the walls of Jerusalem far left, layered limestone hills with haze, light rain at the wind angle, optional lightning.
The hill and the Cross are drawn in Remotion on top. Used by "Can God Die?" v5 (S2, S8, S9).
Run:  python3 -m engine.demos.golgotha_sky engine/out/golgotha_sky.mp4 [seconds] [lightning_t or -1] [light 0..1]"""
import math
import random
import sys

from engine.common import Canvas, Writer, sky, vignette, grain, hexc, lerp, glow, FPS
from engine.water import Rain, Lightning
from engine.scenery import hills

T = float(sys.argv[2]) if len(sys.argv) > 2 else 12.0
LT = float(sys.argv[3]) if len(sys.argv) > 3 else -1.0
LIGHT = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
N = int(T * FPS)
S = 2
HY = 1180                      # horizon (the hill in front sits below it)
rain = Rain(110, angle_deg=14)
bolt = Lightning(LT if LT >= 0 else 1e9, x=860, bottom=HY - 40)
r = random.Random(11)
clouds = [(r.uniform(-0.2, 1.2), r.uniform(0.02, 0.5), r.uniform(80, 190), r.uniform(0.6, 1.4)) for _ in range(34)]
base = sky(S, '#1f2830', '#4a5660', '#7a7466', HY)


def city(cv: Canvas, x0, x1, y, col):
    """Jerusalem far away: wall with towers and a few flat roofs + the Temple block (simple, hazy)."""
    rr = random.Random(3)
    pts = [(x0, y)]
    x = x0
    while x < x1:
        w = rr.uniform(30, 70)
        h = rr.uniform(34, 60) if rr.random() < 0.7 else rr.uniform(70, 110)
        pts += [(x, y - h), (x + w, y - h)]
        x += w
    pts += [(x1, y)]
    cv.poly(pts, col)
    cv.poly([(x0 + 130, y - 50), (x0 + 130, y - 140), (x0 + 260, y - 140), (x0 + 260, y - 50)], col)   # the Temple


def puffs(cv: Canvas, x, y, size, col, lit, seed):
    """A cumulus-like storm cloud: a flat dark base + a row of overlapping round puffs, lit on top (from the gap)."""
    rr = random.Random(seed * 7 + 1)
    n = rr.randint(4, 7)
    w = size * 2.2
    pts = [(x - w / 2 + w * (k + 0.5) / n + rr.uniform(-8, 8), size * rr.uniform(0.55, 0.9) * (1 - 0.8 * abs(k - (n - 1) / 2) / n)) for k in range(n)]
    dark = lerp(col, (16, 20, 26), 0.4)
    top = lerp(col, (250, 214, 140) if lit > 0.15 else (120, 128, 134), 0.18 + 0.35 * lit)
    cv.ellipse(x, y + size * 0.1, w * 0.56, size * 0.2, fill=dark + (245,))
    for px, pr in pts:
        cv.ellipse(px, y - pr * 0.35, pr, pr * 0.85, fill=dark + (245,))
    for px, pr in pts:
        cv.ellipse(px - pr * 0.08, y - pr * 0.45, pr * 0.9, pr * 0.75, fill=col + (245,))
    for px, pr in pts:
        cv.ellipse(px - pr * 0.18, y - pr * 0.62, pr * 0.55, pr * 0.42, fill=top + (235,))


out = sys.argv[1] if len(sys.argv) > 1 else 'engine/out/golgotha_sky.mp4'
wr = Writer(out)
for fr in range(N):
    t = fr / FPS
    cv = Canvas(S)
    cv.paste_array(base)
    flash = bolt.flash(t)
    # warm break in the clouds low behind the centre (the light that never goes out) — broad soft bloom + rays
    breathe = 0.92 + 0.08 * math.sin(t * 0.9)
    glow(cv, 540, 900, 620, (246, 200, 95), int(120 * LIGHT * breathe), 26)
    o = cv.overlay()
    for k in range(13):
        a = math.radians(-90 + (k - 6) * 11 + math.sin(t * 0.3 + k) * 1.5)
        w = math.radians(2.0 + (k % 3) * 1.2)
        L = 1300
        p0 = (540 * S, 900 * S)
        p1 = ((540 + L * math.cos(a - w)) * S, (900 + L * math.sin(a - w)) * S)
        p2 = ((540 + L * math.cos(a + w)) * S, (900 + L * math.sin(a + w)) * S)
        o.d.polygon([p0, p1, p2], fill=(255, 226, 150, int(16 * LIGHT * breathe)))
    cv.merge(o)
    co = cv.overlay()                                # all clouds on ONE layer, merged once (fast)
    for i, (cx, cy, rr_, sp) in enumerate(clouds):   # storm clouds drifting with the wind; nearer = darker, bigger, faster
        x = ((cx + t * 0.022 * sp) % 1.4 - 0.2) * 1080
        y = cy * 1500
        near_gap = max(0.0, 1 - math.hypot(x - 540, y - 900) / 560)
        col = lerp(lerp(hexc('#252e36'), hexc('#3f4a53'), sp - 0.6), (214, 170, 102), near_gap * 0.55 * LIGHT)
        col = lerp(col, (220, 226, 240), flash * 0.4)
        puffs(co, x, y, rr_, col, near_gap, i)
    cv.merge(co)
    bolt.draw_bolt(cv, t)
    cv.poly([(0, HY - 40), (1080, HY - 40), (1080, 1920), (0, 1920)], hexc('#2a2824'))   # dark ground (the hill is drawn on top)
    city(cv, 30, 520, HY - 34, hexc('#4a4f54'))
    hills(cv, HY, [(HY - 60, 26, '#55524a'), (HY - 20, 18, '#3f3d37'), (HY + 10, 12, '#2f2d29')], '#7a7466', seed=4)
    rain.draw(cv, t)
    if flash > 0:
        o = cv.overlay()
        o.d.rectangle([0, 0, 1080 * S, 1920 * S], fill=(230, 236, 255, int(80 * flash)))
        cv.merge(o)
    wr.write(grain(vignette(cv.frame(), 0.4), 2.5, fr))
wr.close()
print('done', out)
