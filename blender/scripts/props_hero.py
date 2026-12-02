"""props_hero.py — hero props for the lookdev benchmark, built to BLENDER_PRO_PIPELINE.md Parts 1–2.

Every prop: real size in metres (small hero props scaled up 10–25 % where Part 1.1 allows), origin at its natural pivot
(base centre), bevels on hard edges, enough segments that no facet is longer than 4 px in the closest shot, master
materials only, and a collection of its own so it can be saved to library/props/<category>/<asset>.blend.

REFERENCE NOTES (Part 0.3 step 1 — what the real objects are like)
* Orthodox Gospel book (Evangelion): ~30 x 23 x 7 cm; boards covered in red velvet; a gilded metal plate (oklad) with a
  raised Orthodox cross (three bars: short titulus on top, main bar, foot-rest slanting UP on the viewer's LEFT), IC XC
  above the main bar and NI KA below; four corner medallions; two clasps on the fore-edge; rounded spine with raised bands;
  gilded page edges.
* Prosphora: two round loaves baked one on top of the other (the two natures of Christ); pale golden crust; the square
  seal pressed into the top: a cross dividing it into four squares with IC | XC over NI | KA. The pressed square sits
  LOWER and the cross, letters and border stand up. Liturgical (Lamb) prosphora ~12–15 cm across.
* Beeswax candle: golden-yellow wax, melt pool at the top, drips down the side, black curled wick with a glowing tip.
  Brass turned candlestick with a drip pan.
* Table lampada: red glass cup on a small brass stand, olive oil inside with a floating wick; the flame sits low in the
  cup and the whole glass glows red.
* Grapes: bunch on a branching stem, berries ~1.6–1.9 cm, dusty bloom; olives ~2 x 1.5 cm, glossy, green and black;
  olive leaves narrow, dark green on top, silvery underneath.
* Prayer rope (komboskini): black wool, 33 woven knots, a knotted cross and a small tassel.
"""
import math
import pathlib
import random

import bpy
import bmesh
import mathutils
from mathutils import Vector, Matrix

import pro_tools as pt
import master_materials as mm

SERIF_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'


# ------------------------------------------------------------------ mesh helpers
def new_coll(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c


def mesh_obj(name, bm, coll):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    coll.objects.link(o)
    return o


def lathe(name, profile, segs, coll, smooth=True, uv_planar=None):
    """Spin a (radius, z) profile around Z. r == 0 points become poles. Returns a closed, outward-facing mesh."""
    bm = bmesh.new()
    rings = []
    for r, z in profile:
        if r <= 1e-7:
            rings.append([bm.verts.new((0, 0, z))])
        else:
            rings.append([bm.verts.new((r * math.cos(2 * math.pi * i / segs), r * math.sin(2 * math.pi * i / segs), z)) for i in range(segs)])
    for a, b in zip(rings, rings[1:]):
        if len(a) == 1 and len(b) == 1:
            continue
        if len(a) == 1:
            for i in range(segs):
                bm.faces.new((a[0], b[i], b[(i + 1) % segs]))
        elif len(b) == 1:
            for i in range(segs):
                bm.faces.new((a[i], b[0], a[(i + 1) % segs]))
        else:
            for i in range(segs):
                bm.faces.new((a[i], b[i], b[(i + 1) % segs], a[(i + 1) % segs]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if uv_planar:
        uv = bm.loops.layers.uv.new('UVMap')
        for f in bm.faces:
            for l in f.loops:
                l[uv].uv = (l.vert.co.x / uv_planar + 0.5, l.vert.co.y / uv_planar + 0.5)
    o = mesh_obj(name, bm, coll)
    if smooth:
        pt.shade_smooth(o, 40)
    return o


def box(name, size, loc, coll, bevel=None, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    o = mesh_obj(name, bm, coll)
    o.location = loc
    o.rotation_euler = rot
    if bevel is not False:
        pt.apply_pro_bevel(o, width=bevel)
    return o


def cylinder(name, r, h, loc, coll, segs=64, bevel=None, r_top=None):
    prof = [(0, 0), (r, 0), (r_top if r_top is not None else r, h), (0, h)]
    o = lathe(name, prof, segs, coll, smooth=False)
    pt.shade_smooth(o, 30)
    o.location = loc
    if bevel is not False:
        pt.apply_pro_bevel(o, width=bevel)
    return o


def subsurf(o, levels=2, render=2):
    m = o.modifiers.new('Subsurf', 'SUBSURF')
    m.levels, m.render_levels = levels, render
    return m


def mat(o, preset, **kw):
    return pt.assign_master_material(o, preset, **kw)


def text_obj(name, body, size, loc, coll, extrude=0.0008, bevel=0.0002, rot=(0, 0, 0), material=None, font=SERIF_BOLD):
    td = bpy.data.curves.new(name, 'FONT')
    td.body = body
    td.size = size
    td.align_x = 'CENTER'
    td.align_y = 'CENTER'
    td.extrude = extrude
    td.bevel_depth = bevel
    td.bevel_resolution = 3
    td.resolution_u = 24
    td.render_resolution_u = 48
    if pathlib.Path(font).exists():
        td.font = bpy.data.fonts.load(font, check_existing=True)
    o = bpy.data.objects.new(name, td)
    coll.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    if material:
        td.materials.append(material)
    return o


def curve_obj(name, points, radius, coll, res=12, closed=False, material=None):
    cd = bpy.data.curves.new(name, 'CURVE')
    cd.dimensions = '3D'
    cd.bevel_depth = radius
    cd.bevel_resolution = 4
    cd.resolution_u = res
    cd.render_resolution_u = res * 2
    cd.use_fill_caps = True
    sp = cd.splines.new('BEZIER')
    sp.bezier_points.add(len(points) - 1)
    for bp, p in zip(sp.bezier_points, points):
        bp.co = p
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
    sp.use_cyclic_u = closed
    o = bpy.data.objects.new(name, cd)
    coll.objects.link(o)
    if material:
        cd.materials.append(material)
    return o


def join(objs, name):
    """Join meshes (modifiers applied) into one object."""
    deps = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    mats = []
    for o in objs:
        ev = o.evaluated_get(deps)
        me = bpy.data.meshes.new_from_object(ev, depsgraph=deps) if o.type != 'MESH' or o.modifiers else o.data.copy()
        me.transform(o.matrix_world)
        offset = len(mats)
        for m in me.materials:
            mats.append(m)
        tmp = bmesh.new()
        tmp.from_mesh(me)
        for f in tmp.faces:
            f.material_index += offset
        m2 = bpy.data.meshes.new('tmp')
        tmp.to_mesh(m2)
        tmp.free()
        bm.from_mesh(m2)
        bpy.data.meshes.remove(m2)
        bpy.data.meshes.remove(me)
    coll = objs[0].users_collection[0]
    o = mesh_obj(name, bm, coll)
    for m in mats:
        o.data.materials.append(m)
    for x in objs:
        bpy.data.objects.remove(x)
    return o


# ------------------------------------------------------------------ Gospel book
def gospel_book(coll_parent, loc=(0, 0, 0), rot_z=0.0):
    """Closed Orthodox Gospel: X = width 0.23 (spine at -X), Y = height 0.30, Z = thickness 0.072. Origin = base centre."""
    c = new_coll('PROP_gospel_book', coll_parent)
    W, H, T = 0.232, 0.305, 0.072
    board = 0.0065
    inset = 0.004
    # oxblood leather with a visible grain and worn, lighter edges (velvet read as flat plastic at close range)
    velvet = mm.material('Leather_Oxblood', **{'Pattern Scale': 260.0, 'Normal Strength': 0.35, 'Wear Amount': 0.75,
                                              'Color Variation': 0.55, 'Roughness Min': 0.38, 'Roughness Max': 0.62})
    gold = mm.material('Metal_Gold')
    parts = []
    # page block with a slightly concave fore-edge (real books), gilt edges with fine page lines
    pb = box('book_pages', (W - inset - 0.006, H - 2 * inset, T - 2 * board), (inset / 2 + 0.003, 0, T / 2), c, bevel=0.0012)
    pb.modifiers.remove(pb.modifiers['ProWeightedNormal'])
    me = pb.data
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.subdivide_edges(bm, edges=[e for e in bm.edges if abs(e.verts[0].co.y - e.verts[1].co.y) > 0.2], cuts=30, use_grid_fill=True)
    for v in bm.verts:
        if v.co.x > 0:
            v.co.x -= 0.0028 * (1 - (2 * v.co.y / (H - 2 * inset)) ** 2)            # concave fore-edge
    bm.to_mesh(me)
    bm.free()
    mm.PRESETS.setdefault('Metal_GiltPageEdge', ('Metal', dict(base='#EBC660', c2='#B48A36', var=0.45, rough=(0.28, 0.48),
                                                        pattern='pages', scale=800.0, bump=0.45, grime_c='#6A4E1A', grime=0.35)))
    mat(pb, 'Metal_GiltPageEdge')
    parts.append(pb)
    # boards (front + back), velvet covered
    for nm, z in (('book_board_back', board / 2), ('book_board_front', T - board / 2)):
        b = box(nm, (W, H, board), (0, 0, z), c, bevel=0.0018)
        b.data.materials.append(velvet)
        parts.append(b)
    # rounded spine with 4 raised bands
    sp_r = T / 2
    spine = lathe('book_spine', [(0, -H / 2), (sp_r, -H / 2), (sp_r, H / 2), (0, H / 2)], 96, c, smooth=False)
    spine.rotation_euler = (math.radians(-90), 0, 0)
    spine.scale = (0.32, 1, 1)
    spine.location = (-W / 2 + 0.002, 0, T / 2)
    pt.shade_smooth(spine, 50)
    spine.data.materials.append(velvet)
    parts.append(spine)
    for i, yy in enumerate((-0.09, -0.03, 0.03, 0.09)):
        band = lathe(f'book_band_{i}', [(0, -0.003), (sp_r + 0.0018, -0.003), (sp_r + 0.0024, 0), (sp_r + 0.0018, 0.003), (0, 0.003)], 96, c)
        band.rotation_euler = (math.radians(-90), 0, 0)
        band.scale = (0.33, 1, 1)
        band.location = (-W / 2 + 0.002, yy, T / 2)
        band.data.materials.append(velvet)
        parts.append(band)
    # front oklad: gilt plate with a raised frame, three-bar cross, IC XC / NI KA, four corner medallions
    zt = T
    # (no solid gilt plate behind the cross: the gold cross + frame read far better on the leather — and the plate was
    #  never parented, so it fell to the floor under the table. Every part below is parented to the book root.)
    frame_parts = []
    for nm, s, l in (('oklad_frame_t', (0.142, 0.009, 0.0016), (0.006, 0.0935, zt + 0.003)),
                     ('oklad_frame_b', (0.142, 0.009, 0.0016), (0.006, -0.0935, zt + 0.003)),
                     ('oklad_frame_l', (0.009, 0.178, 0.0016), (-0.0625, 0, zt + 0.003)),
                     ('oklad_frame_r', (0.009, 0.178, 0.0016), (0.0745, 0, zt + 0.003))):
        f = box(nm, s, l, c, bevel=0.0006)
        f.data.materials.append(gold)
        frame_parts.append(f)
    cx, cz = 0.006, zt + 0.0022
    # the upright stands 0.4 mm proud of the bars: equal heights gave coincident top faces = black squares at the crossings
    cross = [('cross_v', (0.0105, 0.150, 0.0030), (cx, -0.004, cz + 0.0015), 0),
             ('cross_main', (0.090, 0.0105, 0.0026), (cx, 0.033, cz + 0.0013), 0),
             ('cross_title', (0.044, 0.0085, 0.0026), (cx, 0.058, cz + 0.0013), 0),
             # foot-rest: slants UP on the viewer's left (the Good Thief's side)
             ('cross_foot', (0.050, 0.0085, 0.0026), (cx, -0.046, cz + 0.0013), math.radians(-22))]
    for nm, s, l, rz in cross:
        o = box(nm, s, l, c, bevel=0.0007, rot=(0, 0, rz))
        o.data.materials.append(gold)
        frame_parts.append(o)
    for body, x, y in (('IC', cx - 0.027, 0.047), ('XC', cx + 0.029, 0.047), ('NI', cx - 0.027, 0.013), ('KA', cx + 0.029, 0.013)):
        t = text_obj(f'oklad_{body}', body, 0.0145, (x, y, cz + 0.0002), c, extrude=0.0007, bevel=0.00018, material=gold)
        frame_parts.append(t)
    for x in (cx - 0.027, cx + 0.029):                                   # titlos (abbreviation bar) over IC and XC
        o = box('titlo', (0.012, 0.0012, 0.0008), (x, 0.0565, cz + 0.0006), c, bevel=0.0003)
        o.data.materials.append(gold)
        frame_parts.append(o)
    for i, (x, y) in enumerate([(-W / 2 + 0.03, H / 2 - 0.03), (W / 2 - 0.024, H / 2 - 0.03), (-W / 2 + 0.03, -H / 2 + 0.03), (W / 2 - 0.024, -H / 2 + 0.03)]):
        med = lathe(f'medallion_{i}', [(0, 0), (0.0175, 0), (0.0178, 0.0012), (0.0165, 0.0026), (0.0135, 0.0030), (0.012, 0.0024),
                                       (0.006, 0.0036), (0, 0.0040)], 128, c)
        med.location = (x, y, zt)
        med.data.materials.append(gold)
        frame_parts.append(med)
    # clasps on the fore-edge (+X): catch plate on the front board + strap over the page edge
    for i, y in enumerate((-0.075, 0.075)):
        catch = box(f'clasp_catch_{i}', (0.022, 0.026, 0.0022), (W / 2 - 0.011, y, zt + 0.0011), c, bevel=0.0006)
        strap = box(f'clasp_strap_{i}', (0.0035, 0.020, T + 0.004), (W / 2 + 0.0012, y, T / 2), c, bevel=0.0008)
        for o in (catch, strap):
            o.data.materials.append(mm.material('Metal_Brass'))
            frame_parts.append(o)
    allp = parts + frame_parts
    root = bpy.data.objects.new('gospel_book', None)
    c.objects.link(root)
    for o in allp:
        o.parent = root
    root.location = loc
    root.rotation_euler.z = rot_z
    root['grip'] = 'base centre'
    return c, root


# ------------------------------------------------------------------ prosphora with the seal
def make_seal_heightmap(path, px=4096, span=0.12, seal=0.058):
    """16-bit height image covering span x span metres (centred). 1 = loaf surface; the pressed square = 0;
    the cross, the four letters and the square's border stand up at 0.92."""
    from PIL import Image, ImageDraw, ImageFont, ImageFilter
    img = Image.new('L', (px, px), 255)
    d = ImageDraw.Draw(img)
    s = int(px * seal / span)
    c0 = px // 2
    x0, y0, x1, y1 = c0 - s // 2, c0 - s // 2, c0 + s // 2, c0 + s // 2
    d.rectangle((x0, y0, x1, y1), fill=0)
    border = int(s * 0.045)
    d.rectangle((x0, y0, x1, y1), outline=235, width=border)
    arm = int(s * 0.13)
    d.rectangle((c0 - arm // 2, y0, c0 + arm // 2, y1), fill=235)
    d.rectangle((x0, c0 - arm // 2, x1, c0 + arm // 2), fill=235)
    font = ImageFont.truetype(SERIF_BOLD, int(s * 0.25))
    q = s // 4 + arm // 4
    for txt, dx, dy in (('IC', -q, -q), ('XC', q, -q), ('NI', -q, q), ('KA', q, q)):
        bb = d.textbbox((0, 0), txt, font=font)
        w, h = bb[2] - bb[0], bb[3] - bb[1]
        d.text((c0 + dx - w / 2 - bb[0], c0 + dy - h / 2 - bb[1]), txt, font=font, fill=235)
    for dx in (-q, q):                                                   # titlos over IC and XC
        d.rectangle((c0 + dx - int(s * 0.07), c0 - q - int(s * 0.135), c0 + dx + int(s * 0.07), c0 - q - int(s * 0.115)), fill=235)
    img = img.filter(ImageFilter.GaussianBlur(px / 4096 * 9))         # soft baked edges (~0.25 mm)
    import numpy as np
    a = np.asarray(img).astype('float32') / 255.0
    # drawn the normal way up: in Blender's UV space the image top is +V = local +Y, so the seal reads from above
    out = Image.fromarray((a * 65535).astype('uint16'))
    out.save(path)
    return path


def prosphora(coll_parent, loc=(0, 0, 0), rot_z=0.0, seal_png=None):
    """Two stacked loaves, 12.5 cm across (Lamb prosphora; +readability), seal 5.8 cm."""
    c = new_coll('PROP_prosphora', coll_parent)
    R1, H1 = 0.0625, 0.034
    R2, H2 = 0.052, 0.030
    # crust: pores ~1-2 mm (Pattern Scale 600), golden-brown blotches, flour on the top
    crust = mm.material('Bread_Crust', **{'Base Color': pt.hex_lin('#D8A869'), 'Color 2': pt.hex_lin('#9A6430'), 'Color Variation': 0.8,
                                          'Dust Amount': 0.4, 'Dust Color': pt.hex_lin('#F3ECDD'), 'Grime Amount': 0.12,
                                          'Normal Strength': 0.6, 'Pattern Scale': 600.0})
    side = mm.material('Bread_Crust', **{'Base Color': pt.hex_lin('#E6C690'), 'Color 2': pt.hex_lin('#B98A50'), 'Color Variation': 0.75,
                                         'Grime Amount': 0.15, 'Normal Strength': 0.6, 'Pattern Scale': 600.0, 'Dust Amount': 0.15,
                                         'Dust Color': pt.hex_lin('#F3ECDD')})

    def loaf(name, R, H, z0, n_top=170, flat_top=0.8, belly=0.10):
        """Profile = flat bottom -> round bulging side -> soft shoulder -> almost flat domed top (one continuous curve)."""
        prof = [(0, z0)]
        for i in range(1, 14):                                            # flat bottom, the rim lifts a little
            t = i / 13
            prof.append((R * 0.86 * t, z0 + 0.0012 * t ** 6))
        for i in range(1, 41):                                            # side + shoulder: a quarter-ellipse that bulges out
            u = i / 40
            ang = -math.pi / 2 + math.pi * 0.95 * u
            rr = R * (0.86 + 0.14 * math.cos(ang)) + R * belly * math.sin(math.pi * u) * 0.25
            zz = z0 + 0.0012 + (H * 0.62) * (1 + math.sin(ang)) / 2
            prof.append((rr, zz))
        r_sh, z_sh = prof[-1]
        for i in range(1, n_top + 1):                                     # top: nearly flat in the middle, rolling into the shoulder
            t = i / n_top
            r = r_sh * (1 - t)
            dome = (H - (z_sh - z0)) * (1 - (r / r_sh) ** (2 + 6 * flat_top)) ** 0.6
            prof.append((max(r, 0.0), z_sh + dome))
        o = lathe(name, prof, 512, c, smooth=False, uv_planar=0.12)
        pt.shade_smooth(o, 80)
        return o

    lower = loaf('prosphora_lower', R1, H1, 0.0, n_top=60, flat_top=0.4)
    lower.data.materials.append(side)
    upper = loaf('prosphora_upper', R2, H2, H1 - 0.006, n_top=200, flat_top=0.95)
    upper.data.materials.append(crust)
    if seal_png:
        img = bpy.data.images.load(str(seal_png), check_existing=True)
        img.colorspace_settings.name = 'Non-Color'
        tex = bpy.data.textures.new('seal_height', 'IMAGE')
        tex.image = img
        tex.extension = 'EXTEND'
        tex.use_interpolation = True
        d = upper.modifiers.new('Seal', 'DISPLACE')
        d.texture = tex
        d.texture_coords = 'UV'
        d.direction = 'Z'
        d.mid_level = 1.0
        d.strength = 0.0024                                              # pressed 2.4 mm deep
        upper.modifiers.move(len(upper.modifiers) - 1, 0)
    # hand-made bread is never a perfect lathe shape: gentle lumps, the top loaf a little off-centre and tilted
    lump = bpy.data.textures.new('bread_lumps', 'CLOUDS')
    lump.noise_scale = 0.025
    lump.noise_depth = 2
    for o, st in ((lower, 0.0016), (upper, 0.0011)):
        d = o.modifiers.new('Lumps', 'DISPLACE')
        d.texture = lump
        d.texture_coords = 'GLOBAL'
        d.direction = 'NORMAL'
        d.mid_level = 0.5
        d.strength = st
    upper.location = (0.0018, -0.0012, 0)
    upper.rotation_euler = (math.radians(1.2), math.radians(-0.8), 0)
    root = bpy.data.objects.new('prosphora', None)
    c.objects.link(root)
    for o in (lower, upper):
        o.parent = root
    root.location = loc
    root.rotation_euler.z = rot_z
    return c, root


# ------------------------------------------------------------------ beeswax candle in a brass candlestick
def candle_with_stick(coll_parent, loc=(0, 0, 0), candle_h=0.15, seed=3):
    c = new_coll('PROP_beeswax_candle', coll_parent)
    rnd = random.Random(seed)
    brass = mm.material('Metal_Brass')
    stick_prof = [(0, 0), (0.044, 0), (0.0455, 0.003), (0.044, 0.008), (0.036, 0.012), (0.020, 0.016), (0.0105, 0.022),
                  (0.0085, 0.032), (0.013, 0.040), (0.0135, 0.044), (0.0085, 0.050), (0.0072, 0.075), (0.0115, 0.084),
                  (0.0075, 0.090), (0.0085, 0.094), (0.030, 0.097), (0.0315, 0.100), (0.030, 0.1025), (0.016, 0.103),
                  (0.0145, 0.106), (0.0150, 0.121), (0.0135, 0.122), (0.0122, 0.110), (0, 0.110)]
    stick = lathe('candlestick', stick_prof, 160, c, smooth=False)
    pt.shade_smooth(stick, 35)
    subsurf(stick, 1, 2)
    stick.data.materials.append(brass)
    z0 = 0.110
    r = 0.0115
    wax = mm.material('Wax_Beeswax', **{'Grime Amount': 0.04})        # wax has no dirty crevices: drips must read as wax, not cracks
    # candle body with a melted, uneven top and a melt pool
    prof = [(0, z0), (r, z0)]
    for i in range(1, 9):
        prof.append((r * (1 + 0.004 * math.sin(i)), z0 + candle_h * i / 9))
    top = z0 + candle_h
    prof += [(r * 1.01, top + 0.0012), (r * 0.93, top + 0.0022), (r * 0.80, top + 0.0012), (r * 0.55, top - 0.0016), (r * 0.25, top - 0.0022), (0, top - 0.0023)]
    body = lathe('candle_body', prof, 192, c, smooth=False)
    pt.shade_smooth(body, 60)
    me = body.data
    for v in me.vertices:                                                 # irregular rim
        if v.co.z > top - 0.0005 and math.hypot(v.co.x, v.co.y) > r * 0.85:
            a = math.atan2(v.co.y, v.co.x)
            v.co.z += 0.0014 * math.sin(3 * a + 0.7) + 0.0008 * math.sin(7 * a)
    body.data.materials.append(wax)
    subsurf(body, 1, 2)
    # drips overlap the candle body: subsurface scattering inside two intersecting volumes goes dark (they read as brown
    # cracks), so the thin drips use the same wax WITHOUT SSS
    drip_wax = mm.material('Wax_Beeswax', **{'Grime Amount': 0.04, 'SSS Amount': 0.0, 'Roughness Min': 0.3, 'Roughness Max': 0.42})
    drips = []
    for i in range(4):                                                    # wax drips running down the side
        a = rnd.uniform(0, 2 * math.pi)
        L = rnd.uniform(0.012, 0.045)
        zt = top + 0.0008
        pts = []
        for k in range(7):
            t = k / 6
            rr = r + 0.0009 * (1 - t * 0.3)                                # half-sunk into the candle
            aa = a + 0.05 * math.sin(t * 4 + i)
            pts.append((rr * math.cos(aa), rr * math.sin(aa), zt - L * t))
        d = curve_obj(f'drip_{i}', pts, 0.0021, c, res=10, material=drip_wax)
        d.data.bevel_depth = 0.0021
        d.data.taper_radius_mode = 'MULTIPLY'
        drips.append(d)
        bm = bmesh.new()                                                  # rounded drop at the end
        bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=0.0026)
        dr = mesh_obj(f'drip_end_{i}', bm, c)
        dr.location = pts[-1]
        dr.scale = (1, 1, 1.35)
        pt.shade_smooth(dr, 80)
        dr.data.materials.append(drip_wax)
    # wick: curled, black, glowing tip
    wick_pts = [(0, 0, top - 0.002), (0.0002, 0, top + 0.004), (0.0009, 0.0002, top + 0.008), (0.0018, 0.0004, top + 0.0105)]
    wick = curve_obj('wick', wick_pts, 0.00055, c, res=12)
    wick.data.materials.append(mm.material('Metal_Iron', **{'Base Color': pt.hex_lin('#151210'), 'Color 2': pt.hex_lin('#2A1E16'), 'Metallic': 0.0}))
    ember = bpy.data.objects.new('wick_ember', bpy.data.meshes.new('wick_ember'))
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=0.0007)
    bm.to_mesh(ember.data)
    bm.free()
    c.objects.link(ember)
    ember.location = wick_pts[-1]
    ember.data.materials.append(mm.emissive_material('M_Ember', '#FF6A1A', 6.0))
    # flame: teardrop with a hot core, a little taller than the wick, leaning very slightly
    fprof = [(0, 0), (0.0025, 0.0012), (0.0044, 0.0045), (0.0056, 0.009), (0.0054, 0.0135), (0.0046, 0.018), (0.0033, 0.0225),
             (0.0019, 0.0265), (0.0007, 0.0295), (0, 0.031)]
    flame = lathe('candle_flame', fprof, 64, c)
    flame.location = (0.0004, 0, top + 0.0045)
    flame.data.materials.append(mm.flame_material())
    flame.visible_shadow = False
    blue = lathe('candle_flame_base', [(0, 0), (0.003, 0.0008), (0.0042, 0.0028), (0.0035, 0.0048), (0, 0.0052)], 48, c)
    blue.location = (0.0004, 0, top + 0.0040)
    blue.data.materials.append(mm.emissive_material('M_FlameBlue', '#3A5BFF', 0.6))
    blue.visible_shadow = False
    light = pt.point_light('candle_light', (0.0005, 0, top + 0.016), 0.9, radius=0.0045, kelvin=1950, collection=c)
    root = bpy.data.objects.new('beeswax_candle', None)
    c.objects.link(root)
    for o in c.objects:
        if o is not root:
            o.parent = root
    root.location = loc
    root['flame_top'] = top + 0.0045 + 0.031
    return c, root, light


# ------------------------------------------------------------------ lampada (table, red glass)
def lampada(coll_parent, loc=(0, 0, 0)):
    c = new_coll('PROP_lampada', coll_parent)
    brass = mm.material('Metal_Brass')
    stand_prof = [(0, 0), (0.036, 0), (0.037, 0.003), (0.034, 0.007), (0.020, 0.011), (0.008, 0.016), (0.006, 0.030), (0.0095, 0.035),
                  (0.0065, 0.040), (0.006, 0.052), (0.010, 0.056), (0.026, 0.060), (0.0275, 0.064), (0.0255, 0.0655), (0.012, 0.062), (0, 0.062)]
    stand = lathe('lampada_stand', stand_prof, 160, c, smooth=False)
    pt.shade_smooth(stand, 35)
    subsurf(stand, 1, 2)
    stand.data.materials.append(brass)
    for i in range(3):                                                   # three prongs holding the glass
        a = i * 2 * math.pi / 3
        pts = [(0.024 * math.cos(a), 0.024 * math.sin(a), 0.063), (0.031 * math.cos(a), 0.031 * math.sin(a), 0.075),
               (0.0335 * math.cos(a), 0.0335 * math.sin(a), 0.090)]
        p = curve_obj(f'lampada_prong_{i}', pts, 0.0016, c, res=10, material=brass)
    z0 = 0.064
    glass_prof = [(0, z0 + 0.0015), (0.012, z0 + 0.0015), (0.022, z0 + 0.004), (0.029, z0 + 0.012), (0.0325, z0 + 0.026),
                  (0.0335, z0 + 0.045), (0.0345, z0 + 0.062), (0.0360, z0 + 0.070), (0.0348, z0 + 0.0715),     # rounded lip
                  (0.0328, z0 + 0.068), (0.0318, z0 + 0.060), (0.0308, z0 + 0.045), (0.0297, z0 + 0.027), (0.0262, z0 + 0.014),
                  (0.019, z0 + 0.0068), (0.010, z0 + 0.0045), (0, z0 + 0.0042)]
    glass = lathe('lampada_glass', glass_prof, 192, c)
    glass.data.materials.append(mm.material('Glass_Lampada_Red'))
    glass.visible_shadow = False                                         # light passes (no caustics on CPU); tint comes from the light colour
    oil_h = 0.040
    oil_prof = [(0, z0 + 0.0046), (0.0098, z0 + 0.0048), (0.0188, z0 + 0.0071), (0.0260, z0 + 0.0143), (0.0295, z0 + 0.027),
                (0.0303, z0 + oil_h), (0.0302, z0 + oil_h + 0.0012), (0, z0 + oil_h + 0.0005)]          # meniscus at the glass
    oil = lathe('lampada_oil', oil_prof, 192, c)
    oil.data.materials.append(mm.material('Oil_Olive'))
    oil.visible_shadow = False
    # floating wick holder (cork disc + tin cross) + small flame
    zf = z0 + oil_h + 0.0005
    cork = cylinder('lampada_float', 0.008, 0.003, (0, 0, zf - 0.0015), c, segs=64, bevel=0.0006)
    cork.data.materials.append(mm.material('Wood_Raw_Oak', **{'Base Color': pt.hex_lin('#B08A5A')}))
    wick = cylinder('lampada_wick', 0.0008, 0.005, (0, 0, zf + 0.0015), c, segs=24, bevel=False)
    wick.data.materials.append(mm.emissive_material('M_Ember', '#FF6A1A', 6.0))
    fprof = [(0, 0), (0.0018, 0.0010), (0.0031, 0.0035), (0.0036, 0.0065), (0.0031, 0.0098), (0.0020, 0.0130), (0.0008, 0.0155), (0, 0.0165)]
    flame = lathe('lampada_flame', fprof, 48, c)
    flame.location = (0, 0, zf + 0.0055)
    flame.data.materials.append(mm.flame_material())
    flame.visible_shadow = False
    l_in = pt.point_light('lampada_glow', (0, 0, zf + 0.010), 0.4, radius=0.006, color=pt.hex_lin('#FF3A22')[:3], collection=c)
    l_up = pt.point_light('lampada_up', (0, 0, z0 + 0.075), 0.25, radius=0.004, kelvin=1900, collection=c)
    root = bpy.data.objects.new('lampada', None)
    c.objects.link(root)
    for o in c.objects:
        if o is not root:
            o.parent = root
    root.location = loc
    return c, root


# ------------------------------------------------------------------ grapes on a glazed plate
def plate(name, coll, R=0.11, preset='Ceramic_Glazed_Cream'):
    prof = [(0, 0.004), (R * 0.42, 0.004), (R * 0.44, 0.0), (R * 0.47, 0.0), (R * 0.49, 0.006), (R * 0.70, 0.009), (R * 0.93, 0.019),
            (R, 0.022), (R * 0.995, 0.0245), (R * 0.97, 0.0235), (R * 0.90, 0.0205), (R * 0.68, 0.0118), (R * 0.48, 0.0095), (0, 0.0095)]
    o = lathe(name, prof, 256, coll)
    o.data.materials.append(mm.material(preset))
    return o


def grapes(coll_parent, loc=(0, 0, 0), rot_z=0.0, seed=7):
    """A bunch lying on its side on a plate: berries packed in a tapered cone + a branching stem."""
    c = new_coll('PROP_grapes_plate', coll_parent)
    rnd = random.Random(seed)
    pl = plate('grape_plate', c, R=0.102)
    plate_top = 0.0095
    dark = mm.material('Fruit_Grape_Dark')
    dark2 = mm.material('Fruit_Grape_Dark', **{'Base Color': pt.hex_lin('#4A1A3A'), 'Color 2': pt.hex_lin('#6A2A50')})
    br = 0.0088                                                           # berry radius (1.76 cm)
    L = 0.125                                                             # bunch length along +X (stem end at -X)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=24, radius=br)
    berry_me = bpy.data.meshes.new('berry')
    bm.to_mesh(berry_me)
    bm.free()
    for p in berry_me.polygons:
        p.use_smooth = True
    pts = []
    tries = 0
    while len(pts) < 46 and tries < 40000:
        tries += 1
        t = rnd.random()
        x = -L / 2 + 0.012 + t * (L - 0.02)
        rad = 0.040 * (1 - 0.78 * t) ** 0.8                                # wide at the stem, tapering to the tip
        a = rnd.uniform(0, 2 * math.pi)
        rr = rad * math.sqrt(rnd.random())
        y, z = rr * math.cos(a), rr * math.sin(a) * 0.62                    # bunch flattened by its own weight
        z = plate_top + br + (z + rad * 0.62) * 0.95
        s = rnd.uniform(0.9, 1.08)
        if z < plate_top + br * s * 0.98:
            continue
        if all((x - q[0]) ** 2 + (y - q[1]) ** 2 + (z - q[2]) ** 2 >= (br * (s + q[3]) * 0.97) ** 2 for q in pts):
            pts.append((x, y, z, s))
    berries = []
    for i, (x, y, z, s) in enumerate(pts):
        o = bpy.data.objects.new(f'berry_{i:02d}', berry_me if i % 2 else berry_me)
        c.objects.link(o)
        o.location = (x, y, z)
        o.scale = (s * 1.06, s, s)
        o.rotation_euler = (rnd.uniform(0, 3), rnd.uniform(0, 3), rnd.uniform(0, 3))
        berries.append(o)
    berry_me.materials.append(dark)
    # every other berry gets the second dark tone (per-object material link)
    for i, o in enumerate(berries):
        o.material_slots[0].link = 'OBJECT'
        o.material_slots[0].material = dark2 if i % 3 == 0 else dark
    stem_mat = mm.material('Foliage_Vine_Stem')
    # main rachis inside the bunch + woody stub sticking out at the stem end, pedicels to the nearest berries
    zc = plate_top + 0.026
    rach = [(-L / 2 - 0.028, 0.004, zc + 0.012), (-L / 2 - 0.012, 0.002, zc + 0.006), (-L / 2 + 0.01, 0, zc), (0, 0, zc - 0.004), (L / 2 - 0.02, 0, plate_top + 0.012)]
    curve_obj('grape_rachis', rach, 0.0018, c, res=12, material=stem_mat)
    curve_obj('grape_stub', [(-L / 2 - 0.028, 0.004, zc + 0.012), (-L / 2 - 0.040, 0.010, zc + 0.016), (-L / 2 - 0.047, 0.006, zc + 0.022)], 0.0024, c, res=8, material=stem_mat)
    for i, o in enumerate(berries):
        if o.location.z > zc + 0.008 or i % 2:
            continue
        p0 = Vector(o.location)
        q = Vector((max(-L / 2 + 0.01, min(L / 2 - 0.02, p0.x)), 0, zc - 0.002))
        d = (q - p0).normalized()
        curve_obj(f'pedicel_{i}', [tuple(p0 + d * br * 0.9), tuple((p0 + q) / 2), tuple(q)], 0.0006, c, res=6, material=stem_mat)
    root = bpy.data.objects.new('grapes_plate', None)
    c.objects.link(root)
    for o in c.objects:
        if o is not root:
            o.parent = root
    root.location = loc
    root.rotation_euler.z = rot_z
    return c, root


# ------------------------------------------------------------------ olives in a bowl + an olive sprig
def olive_leaf_mesh(L=0.055, W=0.0105, n=14):
    bm = bmesh.new()
    left, right = [], []
    for i in range(n + 1):
        t = i / n
        w = W / 2 * math.sin(math.pi * t) ** 0.8
        z = 0.004 * math.sin(math.pi * t)                                  # gentle arch
        left.append(bm.verts.new((t * L, w, z - 0.0006 * (w / (W / 2 + 1e-9)))))
        right.append(bm.verts.new((t * L, -w, z - 0.0006 * (w / (W / 2 + 1e-9)))))
    mid = [bm.verts.new((i / n * L, 0, 0.004 * math.sin(math.pi * i / n) + 0.0003)) for i in range(n + 1)]
    for i in range(n):
        bm.faces.new((mid[i], mid[i + 1], left[i + 1], left[i]))
        bm.faces.new((mid[i], right[i], right[i + 1], mid[i + 1]))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    me = bpy.data.meshes.new('olive_leaf')
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    return me


def olives_bowl(coll_parent, loc=(0, 0, 0), seed=11, sprig_loc=(0.09, -0.02, 0), sprig_rot=0.4):
    c = new_coll('PROP_olives_bowl', coll_parent)
    rnd = random.Random(seed)
    R = 0.058
    prof = [(0, 0.0045), (0.024, 0.0045), (0.025, 0.0), (0.028, 0.0), (0.030, 0.006), (0.044, 0.016), (0.054, 0.031), (R, 0.042),
            (R - 0.0012, 0.0445), (R - 0.0035, 0.0425), (0.050, 0.031), (0.040, 0.019), (0.026, 0.0115), (0, 0.0105)]
    bowl = lathe('olive_bowl', prof, 256, c)
    bowl.data.materials.append(mm.material('Clay_Terracotta', **{'Pattern Scale': 300.0}))   # light enough that dark olives read
    def inner_z(r):                                                      # bowl inner surface height at radius r
        pts = [(0, 0.0105), (0.026, 0.0115), (0.040, 0.019), (0.050, 0.031), (R - 0.0035, 0.0425)]
        for (r0, z0), (r1, z1) in zip(pts, pts[1:]):
            if r <= r1:
                return z0 + (z1 - z0) * (r - r0) / (r1 - r0)
        return pts[-1][1]
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=1.0)
    olive_me = bpy.data.meshes.new('olive')
    bm.to_mesh(olive_me)
    bm.free()
    for p in olive_me.polygons:
        p.use_smooth = True
    green, black = mm.material('Fruit_Olive_Green'), mm.material('Fruit_Olive_Black')
    placed = []
    a_r, b_r = 0.0112, 0.0082                                            # olive half-length / half-width
    layer_specs = [(0.0, 1), (0.014, 6), (0.028, 9), (0.007, 5), (0.022, 6)]
    for layer, (rad, count) in enumerate(layer_specs):
        for k in range(count):
            a = 2 * math.pi * k / count + layer * 0.5 + rnd.uniform(-0.2, 0.2)
            x, y = rad * math.cos(a), rad * math.sin(a)
            base = inner_z(min(rad, 0.045))
            z = base + b_r + (0.0 if layer < 3 else 0.0125) + (rad * 0.12 if layer < 3 else 0.0)
            ok = all((x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2 > (2 * b_r * 0.95) ** 2 for p in placed)
            if not ok:
                continue
            placed.append((x, y, z))
            o = bpy.data.objects.new(f'olive_{len(placed):02d}', olive_me)
            c.objects.link(o)
            o.location = (x, y, z)
            o.scale = (a_r * rnd.uniform(0.95, 1.05), b_r, b_r * 0.97)
            o.rotation_euler = (rnd.uniform(-0.3, 0.3), rnd.uniform(-0.25, 0.25), a + math.pi / 2 + rnd.uniform(-0.6, 0.6))
            o.material_slots and None
            o.data.materials.clear() if False else None
            if not olive_me.materials:
                olive_me.materials.append(green)
            o.material_slots[0].link = 'OBJECT'
            o.material_slots[0].material = black if rnd.random() < 0.45 else green
    # olive sprig: a twig with silvery narrow leaves lying on the table
    sp = new_coll('PROP_olive_sprig', c)
    leaf_me = olive_leaf_mesh()
    leaf_mat = mm.material('Foliage_Olive_Leaf', **{'Base Color': pt.hex_lin('#55623A'), 'Color 2': pt.hex_lin('#8C9870'), 'SSS Amount': 0.25})
    leaf_me.materials.append(leaf_mat)
    twig_pts = [(0, 0, 0.0018), (0.04, 0.006, 0.0022), (0.085, 0.004, 0.0026), (0.125, -0.006, 0.003)]
    curve_obj('olive_twig', twig_pts, 0.0017, sp, res=10, material=mm.material('Bark_Olive', **{'Pattern Scale': 40.0}))
    for i, (t, side) in enumerate([(0.15, 1), (0.28, -1), (0.42, 1), (0.55, -1), (0.68, 1), (0.8, -1), (0.92, 1), (1.0, 0)]):
        x = 0.125 * t
        lf = bpy.data.objects.new(f'olive_leaf_{i}', leaf_me)
        sp.objects.link(lf)
        lf.location = (x, 0.004 * math.sin(t * 3), 0.0022 + (0.0016 if i % 2 else 0.0))
        lf.rotation_euler = (math.radians(rnd.uniform(-8, 8) + (180 if i in (2, 5) else 0)), math.radians(rnd.uniform(-6, 2)),
                             math.radians(side * 48 + rnd.uniform(-10, 10)) if side else math.radians(-6))
        lf.scale = (rnd.uniform(0.8, 1.05),) * 3
        sol = lf.modifiers.new('thick', 'SOLIDIFY')
        sol.thickness = 0.0004
    # two olives still on the sprig's table side, for identifiability
    for j, (x, y) in enumerate([(0.06, -0.016), (0.075, -0.024)]):
        o = bpy.data.objects.new(f'olive_loose_{j}', olive_me)
        sp.objects.link(o)
        o.location = (x, y, b_r * 0.96)
        o.scale = (a_r, b_r, b_r * 0.96)
        o.rotation_euler = (0, 0, 0.3 + j)
        o.material_slots[0].link = 'OBJECT'
        o.material_slots[0].material = black if j else green
    sroot = bpy.data.objects.new('olive_sprig', None)
    sp.objects.link(sroot)
    for o in sp.objects:
        if o is not sroot:
            o.parent = sroot
    sroot.location = sprig_loc
    sroot.rotation_euler.z = sprig_rot
    root = bpy.data.objects.new('olives_bowl', None)
    c.objects.link(root)
    for o in c.objects:
        if o is not root:
            o.parent = root
    sroot.parent = root
    root.location = loc
    return c, root


# ------------------------------------------------------------------ prayer rope (komboskini)
def knot_mesh(r=0.0046):
    """One woven komboskini knot: a squashed core + three interlaced bands (reads as woven at close range)."""
    parts = bmesh.new()
    bmesh.ops.create_uvsphere(parts, u_segments=40, v_segments=20, radius=r * 0.82)
    bmesh.ops.scale(parts, vec=(1, 1, 0.86), verts=parts.verts)
    for k in range(3):
        tor = bmesh.new()
        R0, r0 = r * 0.72, r * 0.32
        nu, nv = 48, 12
        vs = []
        for i in range(nu):
            u = 2 * math.pi * i / nu
            row = []
            for j in range(nv):
                v = 2 * math.pi * j / nv
                row.append(tor.verts.new(((R0 + r0 * math.cos(v)) * math.cos(u), (R0 + r0 * math.cos(v)) * math.sin(u), r0 * math.sin(v) * 0.9)))
            vs.append(row)
        for i in range(nu):
            for j in range(nv):
                tor.faces.new((vs[i][j], vs[(i + 1) % nu][j], vs[(i + 1) % nu][(j + 1) % nv], vs[i][(j + 1) % nv]))
        m = Matrix.Rotation(math.radians(60 * k), 4, 'Z') @ Matrix.Rotation(math.radians(70), 4, 'X')
        bmesh.ops.transform(tor, matrix=m, verts=tor.verts)
        bmesh.ops.scale(tor, vec=(1, 1, 0.86), verts=tor.verts)
        me = bpy.data.meshes.new('tmp')
        tor.to_mesh(me)
        tor.free()
        parts.from_mesh(me)
        bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new('komboskini_knot')
    parts.to_mesh(me)
    parts.free()
    for p in me.polygons:
        p.use_smooth = True
    return me


def prayer_rope(coll_parent, loc=(0, 0, 0), rot_z=0.0, n=33, a=0.075, b=0.043, seed=5):
    c = new_coll('PROP_prayer_rope', coll_parent)
    rnd = random.Random(seed)
    wool = mm.material('Rope_Wool_Black')
    r = 0.0046
    km = knot_mesh(r)
    km.materials.append(wool)
    # the loop: a slightly irregular oval lying on the table, the joint (where the cross hangs) at angle 0
    pts = []
    for i in range(n + 1):
        t = (i + 0.5) / (n + 1)
        ang = 2 * math.pi * t
        wob = 1 + 0.06 * math.sin(3 * ang + 0.4) + 0.03 * math.sin(5 * ang)
        pts.append((a * wob * math.cos(ang), b * wob * math.sin(ang)))
    for i in range(n):
        x, y = pts[i]
        nx, ny = pts[i + 1]
        o = bpy.data.objects.new(f'knot_{i:02d}', km)
        c.objects.link(o)
        o.location = (x, y, r * 0.86)
        o.rotation_euler = (0, math.radians(90), math.atan2(ny - y, nx - x) + rnd.uniform(-0.3, 0.3))
        o.rotation_mode = 'ZYX'
        s = rnd.uniform(0.95, 1.05)
        o.scale = (s, s, s)
    cord_pts = [(x, y, 0.0013) for x, y in pts[:-1]]
    curve_obj('rope_cord', cord_pts, 0.0011, c, res=6, closed=True, material=wool)
    # joint + knotted cross + tassel, pointing out along +X from the loop
    jx = a * 1.02
    curve_obj('rope_joint', [(jx - 0.006, 0, 0.0013), (jx + 0.006, 0.001, 0.0013), (jx + 0.016, 0.0, 0.0013)], 0.0013, c, res=6, material=wool)
    rc = 0.0036
    kc = knot_mesh(rc)
    kc.materials.append(wool)
    cx0 = jx + 0.022
    for i, (dx, dy) in enumerate([(0, 0), (-0.0072, 0), (0.0072, 0), (0.0144, 0), (0, -0.0072), (0, 0.0072)]):
        o = bpy.data.objects.new(f'cross_knot_{i}', kc)
        c.objects.link(o)
        o.location = (cx0 + dx, dy, rc * 0.86)
        o.rotation_euler = (0, math.radians(90), 0)
    tx = cx0 + 0.0144 + 0.004
    for k in range(28):                                                   # tassel strands, splayed on the table
        ang = math.radians(rnd.uniform(-16, 16))
        Ls = rnd.uniform(0.022, 0.03)
        p1 = (tx, rnd.uniform(-0.0012, 0.0012), 0.0016)
        p2 = (tx + Ls * 0.5 * math.cos(ang), Ls * 0.5 * math.sin(ang), 0.0007)
        p3 = (tx + Ls * math.cos(ang), Ls * math.sin(ang), 0.0004)
        curve_obj(f'tassel_{k:02d}', [p1, p2, p3], 0.00034, c, res=6, material=wool)
    wrap = cylinder('tassel_wrap', 0.0022, 0.004, (tx + 0.001, 0, 0.0021), c, segs=48, bevel=False)
    wrap.rotation_euler = (0, math.radians(90), 0)
    wrap.data.materials.append(wool)
    root = bpy.data.objects.new('prayer_rope', None)
    c.objects.link(root)
    for o in c.objects:
        if o is not root:
            o.parent = root
    root.location = loc
    root.rotation_euler.z = rot_z
    return c, root


# ------------------------------------------------------------------ table
def table(coll_parent, length=1.30, depth=0.80, height=0.78, seed=2):
    """Old wooden table: 4 planks (grain along each plank), aprons and square legs. Top surface at z = height."""
    c = new_coll('PROP_table', coll_parent)
    rnd = random.Random(seed)
    wood = mm.material('Wood_Table_Old')
    n = 4
    pw = depth / n
    t = 0.042
    for i in range(n):
        x = -depth / 2 + pw * (i + 0.5)
        o = box(f'table_plank_{i}', (length, pw - 0.003, t), (x, 0, height - t / 2 + rnd.uniform(-0.0006, 0.0006)), c, bevel=0.004,
                rot=(rnd.uniform(-0.002, 0.002), 0, math.radians(90)))
        o.data.materials.append(wood)
        mat_inst = mm.material('Wood_Table_Old', **{'Pattern Scale': 1.0 + 0.07 * i})
        o.data.materials[0] = mat_inst
    for sx in (-1, 1):
        o = box(f'table_apron_x{sx}', (0.03, length - 0.16, 0.10), (sx * (depth / 2 - 0.08), 0, height - t - 0.05), c, bevel=0.003)
        o.data.materials.append(wood)
        for sy in (-1, 1):
            leg = box(f'table_leg_{sx}{sy}', (0.07, 0.07, height - t), (sx * (depth / 2 - 0.08), sy * (length / 2 - 0.08), (height - t) / 2), c, bevel=0.004)
            leg.data.materials.append(wood)
    for sy in (-1, 1):
        o = box(f'table_apron_y{sy}', (depth - 0.16, 0.03, 0.10), (0, sy * (length / 2 - 0.08), height - t - 0.05), c, bevel=0.003)
        o.data.materials.append(wood)
    return c
