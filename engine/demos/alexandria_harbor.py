"""Alexandria's Great Harbour in the 300s, late morning (One Letter, 14–16 s): the Pharos on its island (right) with its fire
and a smoke trail leaning downwind, the Heptastadion causeway and the city skyline along the far shore, a Roman merchant ship
(corbita) riding the swell on a spring (sitting IN the water, foam line at the hull), two small fishing boats far off, gulls.
Mediterranean sea in perspective (sum of deep-water waves, glitter under the sun, highlights only on crests).
Sun high on the LEFT. Wind left → right (sail belly, smoke, gulls drift). The caption band (y 430–690) stays clean sky.
Run:  python3 -m engine.demos.alexandria_harbor public/iota/bg/alexandria.mp4 [seconds]"""
import math
import sys

import numpy as np

from engine.common import Canvas, Writer, sky, glow, vignette, grain, hexc, lerp, FPS, INK
from engine.water import WaveField, Sea, Glitter, Floater
from engine.wind import WindField, Smoke
from engine.scenery import gull, galilean_boat, roman_merchant, pharos, city_skyline

T = float(sys.argv[2]) if len(sys.argv) > 2 else 3.0
N = int(T * FPS)
S = 2
HY = 1080
SUN_X = 260

field = WaveField.calm(1.6)
sea = Sea(field, eye=2.4, horizon_y=HY, focal=700, far_col='#a9cfe0', near_col='#164a72', hi_far='#ffffff', hi_near='#cfe7f6', light_x=SUN_X)
glit = Glitter(220)
ship = Floater(k_heave=20, c_heave=6.0, k_pitch=14, c_pitch=5.0)
fishers = [Floater(k_heave=30, c_heave=6.0, k_pitch=22, c_pitch=5.0) for _ in range(2)]
wind = WindField(base=0.35, direction_deg=0).add_gust(1.0, 0.6, 640, 260)
smoke = Smoke(0, 0, rate=6, rise=40, seed=3)
base = sky(S, '#3f86c8', '#9fcbe8', '#eef0e4', HY)
ZS, SX = 44.0, 330.0          # the merchant ship: 44 m away, left of centre (the Pharos stays clear on the right)
FISH = [(60.0, 620.0), (85.0, 110.0)]

def quay(cv, t):
    """The stone quay in the foreground (bottom-left). We look ACROSS its top toward the sea, so only the top surface shows
    (its harbour-side wall faces away from us): dressed limestone blocks, a dark wet rim along the far edge, foam lapping just
    outside it on the water side (rides the swell), two bollards, a coiled rope, three amphorae."""
    E = [(-20, 1490), (420, 1640), (820, 1960)]
    def on_edge(u):
        if u < 0.5:
            k = u / 0.5; return (E[0][0] + (E[1][0] - E[0][0]) * k, E[0][1] + (E[1][1] - E[0][1]) * k)
        k = (u - 0.5) / 0.5; return (E[1][0] + (E[2][0] - E[1][0]) * k, E[1][1] + (E[2][1] - E[1][1]) * k)
    edge = [on_edge(k / 60) for k in range(61)]
    # foam lapping on the water side of the edge (slightly up/right of it)
    foam = [(x + 5, y - 7 + 4 * math.sin(t * 2.4 + x * 0.035)) for x, y in edge]
    cv.line(foam, (236, 244, 248), 3.0)
    cv.poly(edge + [(-20, 1960)], hexc('#d8c6a0'))
    cv.line([(x - 2, y + 5) for x, y in edge], hexc('#7a6648'), 7.0)        # wet dark rim
    cv.line(edge, hexc('#efe0bf'), 2.5)
    # block joints: courses parallel to the edge + cross joints, all inside the quay
    for d in (60, 150, 260):
        cv.line([(x - d * 0.55, y + d) for x, y in edge if x - d * 0.55 > -20 and y + d < 1958], hexc('#c4b18a'), 1.8)
    for k in range(1, 12):
        x, y = on_edge(k / 12)
        cv.line([(x - 4, y + 8), (x - 40, y + 58)], hexc('#bfab84'), 1.8)
    for bx, by in ((150, 1600), (520, 1780)):
        cv.poly([(bx - 16, by), (bx - 14, by - 46), (bx + 14, by - 46), (bx + 16, by)], hexc('#6a6058'), INK, 2.4)
        cv.ellipse(bx, by - 48, 18, 7, fill=hexc('#8a7e74') + (255,), outline=INK, width=2.0)
        cv.ellipse(bx, by + 2, 26, 8, fill=(0, 0, 0, 70))
    for r in (34, 26, 18):
        cv.ellipse(260, 1720, r * 1.4, r * 0.6, outline=hexc('#8a6a40'), width=6)
    for k, (ax, ay) in enumerate(((60, 1720), (95, 1732), (40, 1765))):
        cv.ellipse(ax, ay + 6, 24, 7, fill=(0, 0, 0, 70))
        cv.poly([(ax - 14, ay - 70), (ax - 22, ay - 40), (ax - 16, ay - 8), (ax, ay + 6), (ax + 16, ay - 8), (ax + 22, ay - 40), (ax + 14, ay - 70)], hexc('#b86b45'), INK, 2.4)
        cv.poly([(ax - 7, ay - 70), (ax - 7, ay - 86), (ax + 7, ay - 86), (ax + 7, ay - 70)], hexc('#9a5434'), INK, 2.0)
        cv.line([(ax - 12, ay - 60), (ax - 18, ay - 30)], hexc('#d08a62'), 3.0)


out = sys.argv[1] if len(sys.argv) > 1 else 'engine/out/alexandria.mp4'
wr = Writer(out)
dt = 1 / FPS
for fr in range(N):
    t = fr / FPS + 0.6
    cv = Canvas(S)
    cv.paste_array(base)
    glow(cv, SUN_X - 120, 250, 260, hexc('#fff6d8'), 110)
    for cx_, cy_, s_ in ((0.18, 0.11, 26), (0.62, 0.17, 34), (0.95, 0.08, 22)):      # small high clouds drifting with the wind
        x = ((cx_ + t * 0.01) % 1.3 - 0.15) * 1080
        for ddx, ddy, rr in ((0, 0, 1), (0.9, 0.2, 0.8), (-0.9, 0.25, 0.75), (0.4, -0.4, 0.7)):
            cv.ellipse(x + ddx * s_ * 2, cy_ * 1920 + ddy * s_ * 2, rr * s_ * 2, rr * s_ * 1.6, fill=(255, 255, 255, 235))
    # far shore: the city (left), the Heptastadion causeway to Pharos island, the Pharos (right)
    cv.poly([(-20, HY + 2), (-20, HY - 26), (600, HY - 18), (600, HY + 2)], lerp(hexc('#c9b48a'), hexc('#cfdfe8'), 0.45))
    city_skyline(cv, -10, 560, HY - 18, 1.5, seed=7)
    cv.poly([(560, HY + 1), (580, HY - 8), (780, HY - 8), (800, HY + 1)], lerp(hexc('#b8a888'), hexc('#cfdfe8'), 0.4))
    top = pharos(cv, 790, HY - 4, 820, t)
    smoke.x, smoke.y = top[0], top[1]
    smoke.draw(cv, wind, t, dt)
    for k, (gx, gy, gs) in enumerate([(210, 760, 13), (300, 800, 9), (690, 720, 11), (760, 760, 8)]):
        gull(cv, gx + t * 30 * (1 + k * 0.15), gy + 6 * math.sin(t * 0.9 + k), gs, t, k)
    # far fishing boats, then the sea up to the ship, the ship, then the nearer sea over its lower hull
    sea.draw(cv, t, z_min=ZS)
    glit.draw(cv, sea, t, z_min=ZS)
    for (z, x), fl in zip(FISH, fishers):
        wy, sl = sea.surface_y(x, z, t)
        by, ba = fl.step(wy, sl * 1.2, dt)
        sc = sea.focal * 7.0 / z / 300
        galilean_boat(cv, x, by + 6 * sc, sc, -ba)
    wy, slope = sea.surface_y(SX, ZS, t)
    by, ba = ship.step(wy, slope * 0.5, dt)
    scale = sea.focal * 25.0 / ZS / 300
    roman_merchant(cv, SX, by + 14 * scale, scale, -ba, sail_belly=0.6 + 0.3 * math.sin(t * 0.7))
    sea.draw(cv, t, z_min=0.0, z_max=ZS)
    glit.draw(cv, sea, t, z_max=ZS)
    xs = np.arange(SX - 150 * scale, SX + 150 * scale, 3)
    cv.line([(x, sea.surface_y(x, ZS, t)[0] + 2) for x in xs], (238, 246, 250), 2.4)
    quay(cv, t)
    wr.write(grain(vignette(cv.frame(), 0.25), 2.0, fr))
wr.close()
print('done', out)
