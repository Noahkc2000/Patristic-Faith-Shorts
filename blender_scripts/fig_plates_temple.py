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
# INSIDE the Royal Stoa: the solid south wall + roofed aisles keep the ESE morning sun out (correct), so expose for the
# interior like a photographer (+2 stops; tested 1.0/1.6/2.2). fig_table_flip.py uses the SAME value so the table matches
STOA_EV = 2.0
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


STALL_ASSETS = ['wicker_basket_01', 'wicker_basket_02', 'jug_01', 'ceramic_pot', 'wooden_bowl_01', 'planter_pot_clay',
                'brass_pot_01', 'wooden_bowl_02']
# terracotta / wood / wicker only: the Poly Haven 'antique_ceramic_vase_01' is blue-and-white porcelain and ceramic_vase_01/03
# are white glazed — anachronisms in 1st-century Jerusalem
FLOOR_ASSETS = ['planter_pot_clay', 'wooden_bucket_01', 'wicker_basket_01', 'wicker_basket_02', 'ceramic_pot']
AWN = {}


def awning(x, y, yaw, w=3.0, d=2.2, h=2.3, seed=0):
    """a trader's shade: 4 poles + a sagging cloth (hessian or striped linen) — a market in the court, not a showroom."""
    import bmesh
    rng = random.Random(seed)
    if not AWN:
        AWN['cloth'] = [kit.tex_mat('Hessian', 'hessian_230', scale=1.2, tint='#B89870', tint_amt=0.8),
                        kit.tex_mat('Linen', 'fabric_pattern_07', scale=0.8, tint='#C49A6A', tint_amt=0.7)]
        AWN['pole'] = kit.tex_mat('Pole', 'rough_wood', scale=1.5, tint='#6E4A2C', tint_amt=0.6)
    c, s_ = math.cos(math.radians(yaw)), math.sin(math.radians(yaw))
    loc = lambda u, v, z: (x + u * c - v * s_, y + u * s_ + v * c, z)
    for (u, v) in ((-w / 2, -d / 2), (w / 2, -d / 2), (-w / 2, d / 2), (w / 2, d / 2)):
        hh = h if v > 0 else h - 0.35                   # front edge lower: the cloth slopes
        bpy.ops.mesh.primitive_cylinder_add(radius=0.035, depth=hh, location=loc(u, v, hh / 2), vertices=8)
        po = bpy.context.object
        po.data.materials.append(AWN['pole'])
    me = bpy.data.meshes.new('awning')
    bm = bmesh.new()
    N, M_ = 10, 8
    vs = []
    for i in range(N + 1):
        row = []
        for j in range(M_ + 1):
            u, v = -w / 2 + w * i / N, -d / 2 + d * j / M_
            z = (h - 0.35) + 0.35 * (j / M_) - 0.16 * math.sin(math.pi * i / N) * math.sin(math.pi * j / M_) + rng.uniform(-0.01, 0.01)
            row.append(bm.verts.new(loc(u, v, z)))
        vs.append(row)
    uv = bm.loops.layers.uv.new()
    for i in range(N):
        for j in range(M_):
            f = bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
            f.smooth = True
    # a hanging front valance
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('awning', me)
    kit.COL.objects.link(o)
    me.materials.append(AWN['cloth'][seed % 2])
    sol = o.modifiers.new('Solid', 'SOLIDIFY')
    sol.thickness = 0.01
    return o


def stalls(spots, seed):
    """traders' stalls: a low table, baskets of doves, jars of oil and wine, bowls, stools (Poly Haven scans)."""
    rng = random.Random(seed)
    tbl = fk.proto('wooden_table_02')
    pro = [fk.proto(a) for a in STALL_ASSETS]
    flo = [fk.proto(a) for a in FLOOR_ASSETS]
    for a, o in zip(FLOOR_ASSETS, flo):
        o['big'] = 1 if a in ('planter_pot_clay', 'ceramic_pot') else 0      # big storage jars of oil / wine / flour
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
        if rng.random() < 0.7:
            awning(x, y, yaw, w=rng.uniform(2.6, 3.4), d=rng.uniform(2.0, 2.6), h=rng.uniform(2.2, 2.5), seed=seed * 31 + len(placed))
        for k in range(rng.randint(3, 6)):          # storage jars, buckets and dove baskets on the floor round it
            p = rng.choice(flo).copy()
            kit.COL.objects.link(p)
            p.hide_render = False
            a = rng.uniform(0, 6.28)
            p.location = (x + math.cos(a) * rng.uniform(0.8, 1.4), y + math.sin(a) * rng.uniform(0.8, 1.4), 0)
            p.rotation_euler = (0, 0, rng.uniform(0, 6.28))
            p.scale = [rng.uniform(1.4, 2.3) if p.get('big') else rng.uniform(0.9, 1.4)] * 3
            placed.append(p)

    return placed


def straw_and_dust(region, seed):
    """the court floor is not a showroom: straw, dung-dark patches and dust near the stalls (a market for animals)."""
    pr = [fk.proto('stone_01'), fk.proto('rock_09')]
    fk.scatter(pr, bpy.data.objects['court_pave'], 180, region, seed, scale=(0.5, 1.4), max_slope=0.3, sink=0.01, tilt=0.3)
    # trodden straw and dirt: soft-edged decals lying on the paving (texture + noise alpha)
    rng = random.Random(seed + 77)
    mats_ = []
    for k, (tex, tint) in enumerate((('withered_grass', '#C8B080'), ('dry_ground_01', '#8A7458'), ('burned_ground_01', '#6E5E4A'))):
        m = kit.tex_mat(f'Decal{k}', tex, scale=0.6, tint=tint, tint_amt=0.5)
        nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        tc = pt.node(nt, 'ShaderNodeTexCoord', (-1300, -900))
        gr = pt.node(nt, 'ShaderNodeTexGradient', (-1100, -900))
        gr.gradient_type = 'SPHERICAL'
        nt.links.new(tc.outputs['Object'], gr.inputs['Vector'])
        ns = pt.node(nt, 'ShaderNodeTexNoise', (-1100, -1100))
        ns.inputs['Scale'].default_value = 1.5
        ns.inputs['Detail'].default_value = 8
        mul = pt.node(nt, 'ShaderNodeMath', (-850, -1000))
        mul.operation = 'MULTIPLY'
        nt.links.new(gr.outputs['Fac'], mul.inputs[0])
        nt.links.new(ns.outputs['Fac'], mul.inputs[1])
        mr = pt.node(nt, 'ShaderNodeMapRange', (-650, -1000))
        mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.12, 0.4
        mr.inputs['To Max'].default_value = 0.85 if k else 0.95
        nt.links.new(mul.outputs['Value'], mr.inputs['Value'])
        nt.links.new(mr.outputs['Result'], b.inputs['Alpha'])
        mats_.append(m)
    for k in range(int((region[1] - region[0]) * (region[3] - region[2]) / 45)):
        r = rng.uniform(1.2, 3.2)
        bpy.ops.mesh.primitive_plane_add(size=2 * r, location=(rng.uniform(region[0], region[1]), rng.uniform(region[2], region[3]), 0.006 + k * 0.0004))
        o = bpy.context.object
        o.rotation_euler.z = rng.uniform(0, 6.28)
        o.scale.y = rng.uniform(0.5, 1.0)
        o.data.materials.append(mats_[rng.choice((0, 0, 1, 2))])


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
    kit.SC.view_settings.exposure = STOA_EV
    fp.render('court', cam, 24 if preview else 96, preview)
    if not preview:
        fg_layer('court', cam, 6.5)


def plate_courtwide(preview):
    """S9 right half / S6 Temple panel: from the court near the stalls, the whole inner court + sanctuary in view."""
    setup()
    C, T = (196.0, -52.0, 1.62), (150.0, -32.0, 9.0)
    sp = [(*at(C, T, 4.6, -3.1), 15), (*at(C, T, 8, -3.5), 20), (*at(C, T, 11, 3.2), -15), (*at(C, T, 15, -1.0), 40), (*at(C, T, 19, 5.0), 10),
          (*at(C, T, 24, -5.5), 70), (*at(C, T, 30, 2.0), 0), (*at(C, T, 36, -8.0), 30), (*at(C, T, 41, 7.5), -20),
          (*at(C, T, 47, -2.5), 60), (*at(C, T, 55, 4.5), 15), (*at(C, T, 64, -6.0), 45)]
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
    # stalls near the lens too (v2 preview: the near floor was an empty plaza) — kept off the actors' anchors
    # (in the lens's view: at x≈224 the frame spans y≈−6.3…0.6)
    stalls([(223.6, -6.2, 80), (224.6, 1.0, 100), (229.6, -7.6, 85), (229.8, 3.6, 90),
            (233.0, -12, 90), (233.5, 8, 95), (240, -6, 88), (240.5, 6, 92)], 7)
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
