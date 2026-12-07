"""FIG TREE v2 — realistic plates inside Herod's Temple (Court of the Gentiles, AD 30). Characters are 2D on top.

  python3 blender_scripts/fig_plates_temple.py --plate court --preview
  python3 blender_scripts/fig_plates_temple.py --plate court            (final: court.png + court_fg.png + court.json)

Plates
  court      S7 / S9-right / S6 panel — inside the Royal Stoa looking north-west: two rows of great columns frame the shot,
             the money-changers' stalls under the roof, the sunlit court, the inner-court walls and towers and the white-and-
             gold sanctuary rising behind (Josephus, Antiquities 15.11.5; War 5.5).
  courtside  S8b — from the court looking south INTO the Royal Stoa: the colonnade, the clerestory, stalls and baskets.
  low        S8a — low angle up at the sanctuary over the inner-court wall (He speaks; doves fly past).
Each plate also writes <plate>_fg.png (only the objects nearer than FG_DIST m, everything else held out) so characters can stand
BETWEEN the background and the foreground columns, and the fg layer gets more parallax than the bg in a 2D camera move.
"""
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import fig_plates as fp  # noqa: E402
import fig_temple as ft  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

kit, pt = fk.kit, fk.pt
OUT = fp.OUT
SUN_AZ = -63.0          # morning sun in the east-south-east (temple frame: −Y = east, +X = south)


def setup():
    kit.init()
    fp.world('kloofendal_48d_partly_cloudy_puresky_4k.hdr', SUN_AZ, 1.0)
    kit.sun(3.2, 5600, (60 * math.cos(math.radians(SUN_AZ)) * 3, 60 * math.sin(math.radians(SUN_AZ)) * 3, 110), (0, 0, 0), angle=1.2)
    fk.HAZE.update(col='#C9CDD0', d0=40, d1=2600.0, amt=0.55)
    ft.herod_temple('near', with_city=True)
    olives_ridge()


def olives_ridge():
    """the Mount of Olives east of the Temple + the hills round Jerusalem, so no view ends in empty sky."""
    FM = fk.blend_mat('Hills', [('aerial_grass_rock', 0.01, '#B8B494', 0.35), ('aerial_rocks_02', 0.016, '#E2D8C0', 0.25)],
                      lambda nt: [fk.patch_fac(nt, 0.004, 0.45, 0.7)])
    f = lambda x, y: -40 + 120 * max(0, (-y - 400) / 700) ** 0.8 + 25 * fk.noise.noise(fk.V(x * 0.004, y * 0.004, 3))
    fk.terrain('olives', -2500, 2500, -2600, -260, (120, 120), f, FM)
    g = lambda x, y: -10 + 60 * max(0, (math.hypot(x, y) - 700) / 1500) + 30 * fk.noise.noise(fk.V(x * 0.003, y * 0.003, 9))
    for nm, (x0, x1, y0, y1) in (('westhill', (-2600, 2600, 620, 2800)), ('southhill', (520, 2600, -260, 620)), ('northhill', (-2600, -260, -260, 620))):
        fk.terrain(nm, x0, x1, y0, y1, (90, 90), g, FM)


STALL_ASSETS = ['wicker_basket_01', 'wicker_basket_02', 'jug_01', 'ceramic_pot', 'wooden_bowl_01', 'planter_pot_clay']


def stalls(spots, seed):
    """traders' stalls: a low table, baskets of doves, jars of oil and wine, bowls, stools (Poly Haven scans)."""
    rng = random.Random(seed)
    tbl = fk.proto('wooden_table_02')
    pro = [fk.proto(a) for a in STALL_ASSETS]
    placed = []
    for (x, y, yaw) in spots:
        t = tbl.copy()
        kit.COL.objects.link(t)
        t.location, t.rotation_euler, t.hide_render = (x, y, 0), (0, 0, math.radians(yaw)), False
        t.scale = (0.85, 0.85, 0.72)
        placed.append(t)
        top = t.dimensions.z if t.dimensions.z > 0 else 0.55
        for k in range(rng.randint(3, 5)):          # goods on the table top
            p = rng.choice(pro).copy()
            kit.COL.objects.link(p)
            p.hide_render = False
            d = Vector((rng.uniform(-0.45, 0.45), rng.uniform(-0.2, 0.2), 0))
            d.rotate(t.rotation_euler)
            p.location = (x + d.x, y + d.y, 0.72 * 0.75)
            p.rotation_euler = (0, 0, rng.uniform(0, 6.28))
            p.scale = [rng.uniform(0.6, 0.9)] * 3
            placed.append(p)
        for k in range(rng.randint(2, 4)):          # baskets and jars on the floor round it
            p = rng.choice(pro).copy()
            kit.COL.objects.link(p)
            p.hide_render = False
            a = rng.uniform(0, 6.28)
            p.location = (x + math.cos(a) * rng.uniform(0.8, 1.4), y + math.sin(a) * rng.uniform(0.8, 1.4), 0)
            p.rotation_euler = (0, 0, rng.uniform(0, 6.28))
            p.scale = [rng.uniform(0.9, 1.4)] * 3
            placed.append(p)

    return placed


def straw_and_dust(region, seed):
    """the court floor is not a showroom: straw, dung-dark patches and dust near the stalls (a market for animals)."""
    pr = [fk.proto('stone_01'), fk.proto('rock_09')]
    fk.scatter(pr, bpy.data.objects['court_pave'], 180, region, seed, scale=(0.5, 1.4), max_slope=0.3, sink=0.01, tilt=0.3)


def fg_layer(name, cam, dist):
    """render only what is nearer than `dist` (everything else = holdout) → <name>_fg.png with alpha."""
    cpos = cam.matrix_world.translation
    sc = kit.SC
    sc.render.film_transparent = True
    hidden = []
    for o in sc.objects:
        if o.type != 'MESH' or o.hide_render:
            continue
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        near = min((p - cpos).length for p in bb) < dist
        if not near:
            o.is_holdout = True
            hidden.append(o)
    pt.render_still(OUT / f'{name}_fg.png', cam)
    for o in hidden:
        o.is_holdout = False
    sc.render.film_transparent = False


def at(cam, tgt, d, s):
    """a floor point d metres in front of the camera and s metres to the right of its view line."""
    f = (Vector(tgt) - Vector(cam)).xy.normalized()
    r = Vector((f.y, -f.x))
    p = Vector(cam).xy + f * d + r * s
    return (round(p.x, 2), round(p.y, 2))


def plate_court(preview):
    """S7: looking WEST down the nave of the Royal Stoa — columns receding on both sides, the bright court through the
    north colonnade on the left, stalls lining the aisle, the table in front (S7 table/coins are a separate sim)."""
    setup()
    C, T = (239.6, -86.0, 1.62), (238.2, -40.0, 3.4)
    sp = [(*at(C, T, 10.5, -2.6), 88), (*at(C, T, 15, 2.8), 92), (*at(C, T, 21, -3.0), 85), (*at(C, T, 27, 3.0), 95),
          (*at(C, T, 34, -2.4), 90), (*at(C, T, 42, 2.6), 88), (*at(C, T, 52, -2.8), 92), (*at(C, T, 64, 3.0), 90)]
    stalls(sp, 4)
    straw_and_dust((230, 248, -84, -20), 9)
    fk.haze_all()
    cam = fk.camera('CAM_court', C, T, lens=32, fstop=4.0, focus=(*at(C, T, 5.2, 0), 1.2))
    a = lambda d, s: (*at(C, T, d, s), 0.0)
    fp.anchors('court', cam, {'christ': a(4.8, 0.6), 'table': a(5.6, -0.5), 'changer': a(7.0, -1.7), 'cage': a(4.3, 2.0),
                              'crowd1': a(13, 0.5), 'crowd2': a(18, -1.2), 'crowd3': a(24, 1.5), 'crowd4': a(30, -0.6)})
    fp.render('court', cam, 24 if preview else 96, preview)
    if not preview:
        fg_layer('court', cam, 6.5)


def plate_courtwide(preview):
    """S9 right half / S6 Temple panel: from the court near the stalls, the whole inner court + sanctuary in view."""
    setup()
    C, T = (196.0, -52.0, 1.62), (150.0, -32.0, 9.0)
    sp = [(*at(C, T, 8, -3.5), 20), (*at(C, T, 11, 3.2), -15), (*at(C, T, 15, -1.0), 40), (*at(C, T, 19, 5.0), 10),
          (*at(C, T, 24, -5.5), 70), (*at(C, T, 30, 2.0), 0)]
    stalls(sp, 5)
    straw_and_dust((160, 200, -70, -30), 11)
    fk.haze_all()
    cam = fk.camera('CAM_courtwide', C, T, lens=30, fstop=5.6, focus=(*at(C, T, 9, 0), 1.0))
    a = lambda d, s: (*at(C, T, d, s), 0.0)
    fp.anchors('courtwide', cam, {'changer': a(8.6, -2.6), 'table': a(8, -3.5), 'buyer': a(9.5, -1.2), 'seller': a(11.5, 2.4),
                                  'p1': a(14, 0.5), 'p2': a(17, -2.0), 'p3': a(20, 3.0), 'p4': a(25, -0.5), 'p5': a(31, 4.0)})
    fp.render('courtwide', cam, 24 if preview else 96, preview)


def plate_courtside(preview):
    setup()
    stalls([(233.0, -12, 90), (232.5, -2, 85), (233.5, 9, 95), (240, -6, 88), (240.5, 6, 92)], 7)
    straw_and_dust((205, 245, -25, 20), 10)
    fk.haze_all()
    cam = fk.camera('CAM_courtside', (212.0, -4.0, 1.55), (240.0, -1.0, 5.2), lens=32, fstop=4.0, focus=(222, -3, 1.0))
    fp.anchors('courtside', cam, {'christ': (219.0, -7.5, 0), 'changer': (225.0, -1.0, 0), 'seller': (226.5, 2.4, 0),
                                  'table': (221.0, -4.0, 0), 'coins': (219.5, -3.0, 0)})
    fp.render('courtside', cam, 24 if preview else 96, preview)


def plate_low(preview):
    setup()
    fk.haze_all()
    cam = fk.camera('CAM_low', (7.0, -218.0, 0.6), (0.0, -60.0, 38.0), lens=30, fstop=5.6, focus=(6.2, -215.3, 1.4))
    fp.anchors('low', cam, {'christ': (6.2, -215.3, 0)})
    fp.render('low', cam, 24 if preview else 96, preview)


PLATES = {'court': plate_court, 'courtwide': plate_courtwide, 'courtside': plate_courtside, 'low': plate_low}

if __name__ == '__main__':
    PLATES[kit.arg('--plate', 'court')](kit.flag('--preview'))
