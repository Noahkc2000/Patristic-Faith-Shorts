"""STICKMAN VIDEOS — detailed LIVING ROOM set (realistic 3D room for the 2D 'Doodle Folk' characters).

Plain English: builds a real-scale living room (5 × 4.2 m, 2.6 m ceiling) from free CC0 Poly Haven scans (sofa, cushions,
coffee table + tea set, armchair, worn bookshelf filled with books, side table, vase, plants, picture frames, wall clock,
console + vintage radio, ceiling lamp) on textured surfaces (wood floor, painted plaster walls, ceiling, jacquard rug), with a
real window cut into the left wall that looks out onto the park in the HDRI. Lit by the HDRI + a warm sun shaft through the
window + the ceiling lamp. Renders background plates for 2–3 cameras, a foreground layer (coffee table) so characters can
sit/stand behind it, and the anchors JSON (floor points → pixels + pixels per metre, sofa seat points).

Run:   python3 blender_scripts/stickman_living_room.py [--preview] [--samples N] [--only wide|sofa|window] [--anchors-only]
       [--period1859]  = the same room as an 1859 Victorian PARLOUR (no electric lamps, radio or modern clock: candles, a
                         mantel clock and an extra oil painting instead) → public/stickman/parlour_<cam>.png, parlour_cams.json
Needs: python3 tools/get_polyhaven.py model ... / texture ... / hdri autumn_park  (see MODELS / TEX below)
Out:   public/stickman/living_<cam>.png, living_<cam>_fg.png, living_cams.json

Rules (CLAUDE.md Blender rules + BLENDER_PRO_PIPELINE.md): Cycles, OpenImageDenoise, AgX Medium High Contrast, HDRI world
through a Mapping node, imported models (primitives only for walls/floor/trims), smooth shading + small angle bevel,
35/24 mm lenses with depth of field focused on the character's floor point, one light story (late-morning sun from the
left window + warm lamp), contact with surfaces found by ray casts (nothing floats).
"""
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'blender' / 'scripts'))
import bpy  # noqa: E402
import mathutils  # noqa: E402
import pro_tools as pt  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
AS = ROOT / 'assets'
OUT = ROOT / 'public' / 'stickman'
ARGS = pt.script_args()
PREVIEW = '--preview' in ARGS
SAMPLES = int(ARGS[ARGS.index('--samples') + 1]) if '--samples' in ARGS else (16 if PREVIEW else 96)
RES = (1350, 2400)
ONLY = ARGS[ARGS.index('--only') + 1] if '--only' in ARGS else None
P1859 = '--period1859' in ARGS            # Victorian parlour variant (no electricity)
PFX = 'parlour' if P1859 else 'living'

# room (metres): x right, y into the room, z up. Front (y < Y0) is open toward the camera.
X0, X1, Y0, Y1, H = -2.5, 2.5, -2.4, 2.0, 2.6
T = 0.14                                  # wall thickness
WIN = dict(y0=0.15, y1=1.45, z0=0.85, z1=2.25)   # window hole in the left wall

sc = pt.reset_scene()
col = sc.collection


# ───────────────────────── materials ─────────────────────────
def tex_mat(name, tex, scale=0.5, tint=None, tint_amt=0.0, rough_mul=1.0, nor=1.0, base=None, paint=None, paint_amt=0.0):
    """PBR material from assets/textures/<tex>/ with box projection on object coords (no UVs needed)."""
    d = AS / 'textures' / tex
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1200, 0))
    mp = pt.node(nt, 'ShaderNodeMapping', (-1000, 0))
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])

    def img(fn, cs, y):
        p = d / fn
        if not p.exists():
            return None
        n = pt.node(nt, 'ShaderNodeTexImage', (-750, y))
        n.image = bpy.data.images.load(str(p), check_existing=True)
        n.image.colorspace_settings.name = cs
        n.projection = 'BOX'
        n.projection_blend = 0.25
        nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
        return n

    dif = img('diffuse.jpg', 'sRGB', 300)
    if dif:
        out = dif.outputs['Color']
        if tint:
            mix = pt.node(nt, 'ShaderNodeMix', (-400, 300))
            mix.data_type = 'RGBA'
            mix.blend_type = 'MULTIPLY'
            mix.inputs['Factor'].default_value = tint_amt
            nt.links.new(out, mix.inputs['A'])
            mix.inputs['B'].default_value = pt.hex_lin(tint)
            out = mix.outputs['Result']
        if paint:   # a clean coat of paint over the scan: keeps only a whisper of its variation
            pm = pt.node(nt, 'ShaderNodeMix', (-250, 300))
            pm.data_type = 'RGBA'
            pm.inputs['Factor'].default_value = paint_amt
            nt.links.new(out, pm.inputs['A'])
            pm.inputs['B'].default_value = pt.hex_lin(paint)
            out = pm.outputs['Result']
        nt.links.new(out, bsdf.inputs['Base Color'])
    elif base:
        bsdf.inputs['Base Color'].default_value = pt.hex_lin(base)
    r = img('rough.jpg', 'Non-Color', 0)
    if r:
        mm = pt.node(nt, 'ShaderNodeMath', (-400, 0))
        mm.operation = 'MULTIPLY'
        mm.inputs[1].default_value = rough_mul
        nt.links.new(r.outputs['Color'], mm.inputs[0])
        nt.links.new(mm.outputs['Value'], bsdf.inputs['Roughness'])
    n = img('nor_gl.jpg', 'Non-Color', -300)
    if n:
        nm = pt.node(nt, 'ShaderNodeNormalMap', (-400, -300))
        nm.inputs['Strength'].default_value = nor
        nt.links.new(n.outputs['Color'], nm.inputs['Color'])
        nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def flat(name, color, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = pt.hex_lin(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    return m


M = {
    'floor': tex_mat('Floor', 'wood_floor', scale=0.72, rough_mul=0.8),
    'wall': tex_mat('Wall', 'painted_plaster_wall', scale=0.45, paint='#E6DAC4', paint_amt=0.82, nor=0.25),
    'wall_back': tex_mat('WallBack', 'painted_plaster_wall', scale=0.45, paint='#A3B497', paint_amt=0.84, nor=0.25),
    'ceiling': tex_mat('Ceiling', 'ceiling_interior', scale=0.5, paint='#F2EEE6', paint_amt=0.9, nor=0.2),
    'curtain': tex_mat('Curtain', 'rough_linen', scale=2.2, paint='#E9DFCB', paint_amt=0.55, nor=0.8),
    'shade': tex_mat('LampShade', 'rough_linen', scale=3.0, paint='#F1E6CF', paint_amt=0.6, nor=0.5),
    'lampbase': flat('LampBase', '#3E5C6B', 0.18),
    'trim': flat('Trim', '#F3EEE3', 0.35),
    'frame': flat('WinFrame', '#F6F2EA', 0.3),
    'glass': None,
    'sill': flat('Sill', '#EDE6D8', 0.3),
    'brass': flat('Brass', '#B88A3E', 0.3, 1.0),
    'switch': flat('Switch', '#F7F4EE', 0.25),
}
g = bpy.data.materials.new('Glass')
g.use_nodes = True
gb = g.node_tree.nodes['Principled BSDF']
gb.inputs['Transmission Weight'].default_value = 1.0
gb.inputs['Roughness'].default_value = 0.02
gb.inputs['IOR'].default_value = 1.02
gb.inputs['Base Color'].default_value = pt.hex_lin('#F4FAFC')
M['glass'] = g


def rug_mat():
    """Oriental-style wool rug: the painted pattern from tools/make_rug_texture.py (border vine, rosette field, medallion,
    abrash, knot speckle) mapped across the rug's top face, plus the jacquard scan's weave normal and a fine pile bump."""
    m = bpy.data.materials.new('Rug')
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = 0.95
    bsdf.inputs['Sheen Weight'].default_value = 0.06
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1400, 0))
    im = pt.node(nt, 'ShaderNodeTexImage', (-700, 300))
    im.image = bpy.data.images.load(str(AS / 'textures' / 'rug_oriental' / 'diffuse.png'), check_existing=True)
    im.extension = 'EXTEND'
    nt.links.new(tc.outputs['Generated'], im.inputs['Vector'])
    nt.links.new(im.outputs['Color'], bsdf.inputs['Base Color'])
    d0 = AS / 'textures' / 'quatrefoil_jacquard_fabric'
    mp = pt.node(nt, 'ShaderNodeMapping', (-1000, -200))
    mp.inputs['Scale'].default_value = (3.0, 3.0, 3.0)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nm_img = pt.node(nt, 'ShaderNodeTexImage', (-700, -300))
    nm_img.image = bpy.data.images.load(str(d0 / 'nor_gl.jpg'), check_existing=True)
    nm_img.image.colorspace_settings.name = 'Non-Color'
    nt.links.new(mp.outputs['Vector'], nm_img.inputs['Vector'])
    nm = pt.node(nt, 'ShaderNodeNormalMap', (-400, -300))
    nm.inputs['Strength'].default_value = 1.0
    nt.links.new(nm_img.outputs['Color'], nm.inputs['Color'])
    pile = pt.node(nt, 'ShaderNodeTexNoise', (-700, -600))
    pile.inputs['Scale'].default_value = 900.0
    pile.inputs['Detail'].default_value = 2.0
    nt.links.new(tc.outputs['Object'], pile.inputs['Vector'])
    pb = pt.node(nt, 'ShaderNodeBump', (-250, -450))
    pb.inputs['Strength'].default_value = 0.5
    pb.inputs['Distance'].default_value = 0.002
    nt.links.new(pile.outputs['Fac'], pb.inputs['Height'])
    nt.links.new(nm.outputs['Normal'], pb.inputs['Normal'])
    nt.links.new(pb.outputs['Normal'], bsdf.inputs['Normal'])
    return m


M['rug'] = rug_mat()


# ───────────────────────── geometry helpers (architecture only) ─────────────────────────
def box(name, size, loc, mat, bevel=0.004, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new('Bevel', 'BEVEL')
        b.width = bevel
        b.segments = 3
        b.limit_method = 'ANGLE'
    return o


def cut(target, size, loc):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    c = bpy.context.active_object
    c.scale = size
    bpy.ops.object.transform_apply(scale=True)
    m = target.modifiers.new('Hole', 'BOOLEAN')
    m.object = c
    m.operation = 'DIFFERENCE'
    m.solver = 'EXACT'
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier='Hole')
    bpy.data.objects.remove(c)


# ───────────────────────── model import ─────────────────────────
def imp(aid, loc, rot=0.0, scale=1.0, tag=None):
    """Import a Poly Haven model, parent its roots to an empty at loc (rotation about Z in degrees)."""
    d = AS / 'models' / aid
    before = set(bpy.data.objects)
    gl = sorted(d.glob('*.gltf'))
    if gl:
        bpy.ops.import_scene.gltf(filepath=str(gl[0]))
    else:
        with bpy.data.libraries.load(str(sorted(d.glob('*.blend'))[0])) as (src, dst):
            dst.objects = src.objects
        for o in dst.objects:
            if o and o.name not in col.objects:
                col.objects.link(o)
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        if o.type != 'MESH':
            continue
        for ms in o.material_slots:
            fix_base_color(ms.material)
    root = bpy.data.objects.new(tag or aid, None)
    col.objects.link(root)
    for o in new:
        if o.parent is None:
            o.parent = root
        if o.type == 'MESH':
            if len(o.data.vertices) < 60000:
                pt.shade_smooth(o, 35)
                b = o.modifiers.new('Bevel', 'BEVEL')
                b.width = 0.0015
                b.segments = 2
                b.limit_method = 'ANGLE'
                b.angle_limit = math.radians(35)
    root.location = loc
    root.rotation_euler = (0, 0, math.radians(rot))
    root.scale = (scale, scale, scale)
    bpy.context.view_layer.update()
    return root, [o for o in new if o.type == 'MESH']


def fix_base_color(m):
    """glTF imports may multiply the diffuse texture by a vertex-colour attribute that is black/unset in Cycles → the
    model renders near-black. Link the diffuse image straight into Base Color when such a node sits upstream."""
    if not m or not m.use_nodes:
        return
    nt = m.node_tree
    b = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not b or not b.inputs['Base Color'].is_linked:
        return
    src = b.inputs['Base Color'].links[0].from_node
    if src.type == 'TEX_IMAGE':
        return
    seen, stack, imgs, vc = set(), [src], [], False
    while stack:
        n = stack.pop()
        if n.name in seen:
            continue
        seen.add(n.name)
        if n.type in ('VERTEX_COLOR', 'ATTRIBUTE'):
            vc = True
        if n.type == 'TEX_IMAGE' and n.image and n.image.colorspace_settings.name == 'sRGB':
            imgs.append(n)
        for i in n.inputs:
            for l in i.links:
                stack.append(l.from_node)
    if vc and imgs:
        nt.links.new(imgs[0].outputs['Color'], b.inputs['Base Color'])
        print('fixed vertex-colour base on', m.name)


def top_z(objs, x, y, z_from=3.0, ignore=()):
    """Ray-cast straight down at (x, y) and return the first surface height hit on the given objects."""
    dg = bpy.context.evaluated_depsgraph_get()
    origin = mathutils.Vector((x, y, z_from))
    names = {o.name for o in objs}
    for _ in range(20):
        hit, loc, nrm, idx, ob, mat = sc.ray_cast(dg, origin, mathutils.Vector((0, 0, -1)))
        if not hit:
            return None
        if ob.name in names and ob.name not in ignore:
            return loc.z
        origin = loc - mathutils.Vector((0, 0, 0.001))
    return None


def levels(objs, x, y, z_from=2.3):
    """All upward-facing surface heights under (x, y) on these objects (shelf boards)."""
    dg = bpy.context.evaluated_depsgraph_get()
    origin = mathutils.Vector((x, y, z_from))
    names = {o.name for o in objs}
    out = []
    for _ in range(40):
        hit, loc, nrm, idx, ob, mat = sc.ray_cast(dg, origin, mathutils.Vector((0, 0, -1)))
        if not hit:
            break
        if ob.name in names and nrm.z > 0.7:
            out.append(round(loc.z, 3))
        origin = loc - mathutils.Vector((0, 0, 0.004))
    return out


# ───────────────────────── room shell ─────────────────────────
box('Floor', (X1 - X0 + 2 * T, Y1 - Y0 + T, 0.06), ((X0 + X1) / 2, (Y0 + Y1) / 2, -0.03), M['floor'], bevel=0)
box('Ceiling', (X1 - X0 + 2 * T, Y1 - Y0 + T, 0.06), ((X0 + X1) / 2, (Y0 + Y1) / 2, H + 0.03), M['ceiling'], bevel=0)
back = box('WallBack', (X1 - X0 + 2 * T, T, H), ((X0 + X1) / 2, Y1 + T / 2, H / 2), M['wall_back'], bevel=0)
left = box('WallLeft', (T, Y1 - Y0 + T, H), (X0 - T / 2, (Y0 + Y1) / 2, H / 2), M['wall'], bevel=0)
right = box('WallRight', (T, Y1 - Y0 + T, H), (X1 + T / 2, (Y0 + Y1) / 2, H / 2), M['wall'], bevel=0)
wy, wz = (WIN['y0'] + WIN['y1']) / 2, (WIN['z0'] + WIN['z1']) / 2
ww, wh = WIN['y1'] - WIN['y0'], WIN['z1'] - WIN['z0']
cut(left, (T * 3, ww, wh), (X0 - T / 2, wy, wz))

# skirting boards + a picture rail (simple trims are architecture)
for nm, size, loc in (('SkirtBack', (X1 - X0, 0.025, 0.12), ((X0 + X1) / 2, Y1 - 0.0125, 0.06)),
                      ('SkirtLeft', (0.025, Y1 - Y0, 0.12), (X0 + 0.0125, (Y0 + Y1) / 2, 0.06)),
                      ('SkirtRight', (0.025, Y1 - Y0, 0.12), (X1 - 0.0125, (Y0 + Y1) / 2, 0.06)),
                      ('RailBack', (X1 - X0, 0.03, 0.035), ((X0 + X1) / 2, Y1 - 0.015, 2.22)),
                      ('RailLeft', (0.03, Y1 - Y0, 0.035), (X0 + 0.015, (Y0 + Y1) / 2, 2.32)),
                      ('RailRight', (0.03, Y1 - Y0, 0.035), (X1 - 0.015, (Y0 + Y1) / 2, 2.22)),
                      ('CornicesBack', (X1 - X0, 0.06, 0.06), ((X0 + X1) / 2, Y1 - 0.03, H - 0.03)),
                      ('CornicesLeft', (0.06, Y1 - Y0, 0.06), (X0 + 0.03, (Y0 + Y1) / 2, H - 0.03)),
                      ('CornicesRight', (0.06, Y1 - Y0, 0.06), (X1 - 0.03, (Y0 + Y1) / 2, H - 0.03))):
    box(nm, size, loc, M['trim'], bevel=0.006)

# window: frame (casing), sash bars, sill, glass
fx = X0 + 0.02
for nm, size, loc in (('WinTop', (0.09, ww + 0.16, 0.08), (fx, wy, WIN['z1'] + 0.04)),
                      ('WinBot', (0.09, ww + 0.16, 0.07), (fx, wy, WIN['z0'] - 0.035)),
                      ('WinL', (0.09, 0.08, wh), (fx, WIN['y0'] - 0.04, wz)),
                      ('WinR', (0.09, 0.08, wh), (fx, WIN['y1'] + 0.04, wz)),
                      ('SashV', (0.05, 0.045, wh), (X0 - T / 2, wy, wz)),
                      ('SashH', (0.05, ww, 0.045), (X0 - T / 2, wy, WIN['z0'] + wh * 0.58)),
                      ('SashFrameT', (0.05, ww, 0.04), (X0 - T / 2, wy, WIN['z1'] - 0.02)),
                      ('SashFrameB', (0.05, ww, 0.05), (X0 - T / 2, wy, WIN['z0'] + 0.025)),
                      ('SashFrameL', (0.05, 0.04, wh), (X0 - T / 2, WIN['y0'] + 0.02, wz)),
                      ('SashFrameR', (0.05, 0.04, wh), (X0 - T / 2, WIN['y1'] - 0.02, wz))):
    box(nm, size, loc, M['frame'], bevel=0.005)
box('Sill', (0.22, ww + 0.26, 0.035), (X0 + 0.07, wy, WIN['z0'] - 0.085), M['sill'], bevel=0.006)
box('Glass', (0.006, ww, wh), (X0 - T / 2 - 0.01, wy, wz), M['glass'], bevel=0)
# light switch by the open side of the right wall
box('Switch', (0.012, 0.08, 0.12), (X1 - 0.006, -0.9, 1.2), M['switch'], bevel=0.003)
box('Rug', (2.9, 2.0, 0.012), (-0.5, 0.55, 0.006), M['rug'], bevel=0.004)

# ───────────────────────── furniture + props (CC0 Poly Haven scans) ─────────────────────────
SOFA_X = -0.5
SOFA_Y = Y1 - 0.36 - 0.05
sofa, sofa_m = imp('Sofa_01', (SOFA_X, SOFA_Y, 0))
seat_z = top_z(sofa_m, SOFA_X, SOFA_Y - 0.12) or 0.42
if not P1859:  # the chevron cushions read as modern
    pil, pil_m = imp('throw_pillows_01', (SOFA_X, SOFA_Y + 0.02, seat_z - 0.03), rot=0, scale=0.92)
table, table_m = imp('gothic_coffee_table', (-0.5, 0.5, 0.012), scale=0.7)
tt = top_z(table_m, -0.5, 0.5) or 0.4
tea, tea_m = imp('tea_set_01', (-0.6, 0.5, tt), rot=12, scale=0.62)
book_t, book_m = imp('wooden_bowl_01', (-0.2, 0.6, tt), rot=0, scale=0.9)   # a fruit-bowl style wooden bowl on the table end
arm, arm_m = imp('ArmChair_01', (-1.85, 0.25, 0), rot=62)
imp('wicker_basket_01', (-1.55, -0.55, 0), rot=25)
plant_big, _ = imp('potted_plant_01', (X0 + 0.42, Y1 - 0.42, 0), rot=30)
plant_mid, _ = imp('potted_plant_02', (X0 + 0.45, -1.05, 0), rot=-40, scale=0.95)
side, side_m = imp('side_table_01', (0.72, Y1 - 0.3, 0))
st = top_z(side_m, 0.72, Y1 - 0.3) or 0.55
imp('potted_plant_04', (0.86, Y1 - 0.4, st), rot=20, scale=0.8)
imp('standing_picture_frame_01', (0.58, Y1 - 0.36, st), rot=-20, scale=0.9)


def table_lamp(x, y, z):
    """Ceramic ginger-jar lamp with a linen drum shade (lathe shapes) and a warm bulb inside."""
    prof = [(0.0, 0.0), (0.06, 0.0), (0.085, 0.03), (0.095, 0.09), (0.085, 0.16), (0.05, 0.2), (0.022, 0.215), (0.022, 0.26)]
    me = bpy.data.meshes.new('LampBaseMesh')
    import bmesh
    bm = bmesh.new()
    seg = 48
    rings = []
    for (r, h) in prof:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), h)) for k in range(seg)])
    for i in range(len(rings) - 1):
        for k in range(seg):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]))
    bm.faces.new(list(reversed(rings[0])))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new('LampBase', me)
    col.objects.link(ob)
    ob.location = (x, y, z)
    ob.data.materials.append(M['lampbase'])
    pt.shade_smooth(ob, 60)
    # drum shade: open truncated cone, thin wall
    bpy.ops.mesh.primitive_cone_add(vertices=64, radius1=0.17, radius2=0.13, depth=0.21, end_fill_type='NOTHING',
                                    location=(x, y, z + 0.26 + 0.12))
    sh = bpy.context.active_object
    sh.name = 'LampShade'
    sh.data.materials.append(M['shade'])
    so = sh.modifiers.new('Thick', 'SOLIDIFY')
    so.thickness = 0.004
    pt.shade_smooth(sh, 60)
    pt.point_light('TableLampBulb', (x, y, z + 0.35), 18, radius=0.03, kelvin=2700)
    return z + 0.47


if P1859:
    imp('brass_candleholders', (0.8, Y1 - 0.24, st), rot=10, scale=0.3)
else:
    lamp_top = table_lamp(0.78, Y1 - 0.22, st)
shelf, shelf_m = imp('wooden_bookshelf_worn', (1.72, Y1 - 0.29 - 0.03, 0))
lv = sorted(set(levels(shelf_m, 1.72, Y1 - 0.32)))
print('shelf levels', lv)
# fill the shelves like a lived-in home: rows of books, plus one small object per shelf (clock, elephant, bowl, vase)
lv = [z for z in lv if 0.05 < z < 1.95]
small = [('mantel_clock_01', 0.8), ('carved_wooden_elephant', 1.3), ('wooden_bowl_01', 0.7), ('brass_vase_01', 0.32), ('chess_set', 0.0)]
for i, z in enumerate(lv):
    if i % 2 == 0:
        imp('book_encyclopedia_set_01', (1.42, Y1 - 0.3, z), rot=0)
        aid, sc_ = small[(i // 2) % len(small)]
        if sc_:
            imp(aid, (2.08, Y1 - 0.3, z), rot=-15, scale=sc_)
    else:
        imp('book_encyclopedia_set_01', (1.88, Y1 - 0.3, z), rot=0, scale=0.95)
        aid, sc_ = small[(i // 2 + 2) % len(small)]
        if sc_:
            imp(aid, (1.36, Y1 - 0.3, z), rot=15, scale=sc_)
cons, cons_m = imp('ClassicConsole_01', (X1 - 0.34, 0.35, 0), rot=-90)
ct = top_z(cons_m, X1 - 0.3, 0.35) or 0.95
if P1859:
    imp('mantel_clock_01', (X1 - 0.3, 0.6, ct), rot=-90, scale=0.9)
else:
    imp('vintage_radio_transceiver', (X1 - 0.3, 0.55, ct), rot=-90, scale=0.85)
imp('brass_candleholders', (X1 - 0.3, -0.05, ct), rot=-90, scale=0.32)
# art: a big gilt frame over the sofa (right of the pendant's line of sight), a small one left of it, one on the right wall
imp('fancy_picture_frame_02', (SOFA_X + 0.32, Y1 - 0.003, 1.48), scale=0.85)
imp('fancy_picture_frame_01', (SOFA_X - 0.62, Y1 - 0.003, 1.42), scale=0.7)
imp('fancy_picture_frame_01', (X1 - 0.003, 0.35, 1.62), rot=-90, scale=0.9)
if P1859:
    imp('fancy_picture_frame_01', (0.74, Y1 - 0.003, 1.62), scale=0.62)
else:
    imp('wall_clock', (0.72, Y1 - 0.005, 1.86), scale=1.1)
    lamp, _ = imp('modern_ceiling_lamp_01', (-0.5, 0.5, H - 1.17 + 0.25))
# plaster ceiling rose (lathe profile): rings of mouldings around the pendant's cord
prof = [(0.0, 0.0), (0.26, 0.0), (0.26, -0.008), (0.24, -0.018), (0.2, -0.022), (0.185, -0.035), (0.15, -0.04), (0.12, -0.034),
        (0.1, -0.045), (0.06, -0.05), (0.04, -0.062), (0.0, -0.064)]
import bmesh as _bm  # noqa: E402
me = bpy.data.meshes.new('RoseMesh')
bm = _bm.new()
rings = [[bm.verts.new((r * math.cos(2 * math.pi * k / 64), r * math.sin(2 * math.pi * k / 64), h)) for k in range(64)] for r, h in prof]
for i in range(len(rings) - 1):
    for k in range(64):
        bm.faces.new((rings[i][k], rings[i][(k + 1) % 64], rings[i + 1][(k + 1) % 64], rings[i + 1][k]))
bm.to_mesh(me)
bm.free()
rose = bpy.data.objects.new('CeilingRose', me)
col.objects.link(rose)
rose.location = (-0.5, 0.5, H - 0.001)  # (1859: a plain plaster rose, as in gaslit-era parlours)
rose.data.materials.append(M['trim'])
pt.shade_smooth(rose, 40)

# curtains: a brass rod over the window and two gathered linen panels (pleats = a sine wave across the cloth)
import bmesh  # noqa: E402
rod_z = WIN['z1'] + 0.16
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.011, depth=ww + 0.75, location=(X0 + 0.1, wy, rod_z), rotation=(math.pi / 2, 0, 0))
bpy.context.active_object.data.materials.append(M['brass'])
for yy in (WIN['y0'] - 0.37, WIN['y1'] + 0.37):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=0.025, location=(X0 + 0.1, yy, rod_z))
    bpy.context.active_object.data.materials.append(M['brass'])
    pt.shade_smooth(bpy.context.active_object, 60)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.006, depth=0.1, location=(X0 + 0.05, yy + (0.05 if yy < wy else -0.05), rod_z), rotation=(0, math.pi / 2, 0))
    bpy.context.active_object.data.materials.append(M['brass'])


def curtain(name, yc, width, top, bottom, side):
    """Gathered panel hanging from the rod: pleat depth grows toward the hem and the hem kicks out a little."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    nu, nv = 90, 40
    grid = []
    for j in range(nv + 1):
        v = j / nv
        z = top + (bottom - top) * v
        row = []
        for i in range(nu + 1):
            u = i / nu
            y = yc + (u - 0.5) * width * (1.0 + 0.25 * v)          # hem flares a little wider
            depth = (0.028 + 0.02 * v) * math.sin(2 * math.pi * u * 9 + 0.6 * v)
            x = X0 + 0.1 + depth + 0.03 * v * v
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    col.objects.link(ob)
    ob.data.materials.append(M['curtain'])
    so = ob.modifiers.new('Thick', 'SOLIDIFY')
    so.thickness = 0.005
    pt.shade_smooth(ob, 80)
    return ob


curtain('CurtainNear', WIN['y0'] - 0.17, 0.4, rod_z - 0.02, 0.015, -1)
curtain('CurtainFar', WIN['y1'] + 0.17, 0.4, rod_z - 0.02, 0.015, 1)

# ───────────────────────── light: HDRI park daylight + warm sun shaft through the window + lamp ─────────────────────────
w = bpy.data.worlds.new('HDRI')
sc.world = w
w.use_nodes = True
nt = w.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
tc = pt.node(nt, 'ShaderNodeTexCoord', (-900, 0))
mp = pt.node(nt, 'ShaderNodeMapping', (-700, 0))
mp.inputs['Rotation'].default_value = (0, 0, math.radians(float(ARGS[ARGS.index('--hdri-rot') + 1]) if '--hdri-rot' in ARGS else 110))
env = pt.node(nt, 'ShaderNodeTexEnvironment', (-450, 0))
env.image = bpy.data.images.load(str(AS / 'hdris' / 'autumn_park_2k.hdr'))
bg = pt.node(nt, 'ShaderNodeBackground', (-150, 0))
bg.inputs['Strength'].default_value = 1.2
out = pt.node(nt, 'ShaderNodeOutputWorld', (100, 0))
nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
nt.links.new(env.outputs['Color'], bg.inputs['Color'])
nt.links.new(bg.outputs['Background'], out.inputs['Surface'])

sun_d = bpy.data.lights.new('Sun', 'SUN')
sun_d.energy = 4.0
sun_d.angle = math.radians(2.5)
sun_d.color = pt.kelvin_rgb(4700)
sun = bpy.data.objects.new('Sun', sun_d)
col.objects.link(sun)
sun.location = (-6.5, 1.6, 4.6)
pt.aim(sun, (0.2, 0.2, 0.0))
# soft daylight entering through the window opening (a portal-like area light just inside it)
pt.area_light('WindowSky', (X0 + 0.05, wy, wz), (1.5, wy, 0.6), 120, 1.2, kelvin=7000, size_y=1.3)
# soft bounce from the open (camera) side so faces of furniture aren't black
pt.area_light('OpenSideFill', (0.6, -3.2, 1.9), (-0.4, 1.0, 0.8), 160, 3.0, kelvin=5600)
if not P1859:
    pt.point_light('LampBulb', (-0.5, 0.5, H - 0.92), 35, radius=0.06, kelvin=2700)

# ───────────────────────── cameras ─────────────────────────
cams = {
    'wide': pt.setup_camera('wide_character', (0.3, -3.3, 1.25), (-0.85, 1.6, 0.72), focus=(-0.4, -0.6, 0.9), lens=24, fstop=5.6, name='CamWide', res=RES),
    'sofa': pt.setup_camera('medium', (0.25, -1.35, 1.12), (-0.55, 1.6, 0.85), focus=(SOFA_X, SOFA_Y - 0.1, 0.8), lens=35, fstop=4.0, name='CamSofa', res=RES),
    'window': pt.setup_camera('medium', (1.4, -1.2, 1.4), (-2.4, 0.9, 1.25), focus=(-1.6, 0.6, 1.0), lens=30, fstop=4.0, name='CamWindow', res=RES),
}
pt.render_settings('final', samples=SAMPLES)
sc.render.resolution_x, sc.render.resolution_y = RES
sc.render.resolution_percentage = 50 if PREVIEW else 100
sc.cycles.adaptive_threshold = 0.02
sc.view_settings.exposure = float(ARGS[ARGS.index('--exposure') + 1]) if '--exposure' in ARGS else 0.0
print('device', sc.cycles.device, '(no GPU in the cloud workspace: CPU render)' if sc.cycles.device == 'CPU' else '')

# anchors for Remotion
anchors = {}
f = 1080 / (RES[0] * sc.render.resolution_percentage / 100)
for k, cam in cams.items():
    sc.camera = cam
    bpy.context.view_layer.update()
    pts = {}
    for nm, p in (('front', (0.1, -0.9)), ('frontL', (-1.0, -0.8)), ('frontR', (1.1, -0.9)), ('mid', (-0.2, -0.2)),
                  ('byShelf', (1.3, 0.9)), ('byWindow', (-1.9, 1.0)), ('byConsole', (1.6, 0.1))):
        a, b = pt.world_to_px(cam, (p[0], p[1], 0.0)), pt.world_to_px(cam, (p[0], p[1], 1.0))
        pts[nm] = {'x': a[0] * f, 'y': a[1] * f, 'pxPerM': (a[1] - b[1]) * f, 'world': p}
    for nm, P in (('seatL', (SOFA_X - 0.38, SOFA_Y - 0.12, seat_z)), ('seatC', (SOFA_X, SOFA_Y - 0.12, seat_z)), ('seatR', (SOFA_X + 0.38, SOFA_Y - 0.12, seat_z)),
                  ('tableTop', (-0.5, 0.5, tt)), ('consoleTop', (X1 - 0.3, 0.35, ct))):
        a, b = pt.world_to_px(cam, P), pt.world_to_px(cam, (P[0], P[1], P[2] + 1.0))
        pts[nm] = {'x': a[0] * f, 'y': a[1] * f, 'pxPerM': (a[1] - b[1]) * f, 'world': P}
    anchors[k] = pts
OUT.mkdir(parents=True, exist_ok=True)
(OUT / f'{PFX}_cams.json').write_text(json.dumps(anchors, indent=1))
if '--anchors-only' in ARGS:
    sys.exit(0)
if '--save' in ARGS:
    pt.save_blend(ROOT / 'blender' / 'library' / 'sets' / 'stickman_living_room.blend')

sfx = '_preview' if PREVIEW else ''
for k, cam in cams.items():
    if ONLY and k not in ONLY.split(','):
        continue
    pt.render_still(OUT / f'{PFX}_{k}{sfx}.png', cam)
    print('rendered', k)
# foreground layer: the coffee table + tea set only (everything else held out) so characters can stand/sit behind it
if '--fg' in ARGS:
    FG = {o.name for o in table_m + tea_m + book_m}
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = 'RGBA'
    for o in sc.objects:
        if o.type == 'MESH' and o.name not in FG:
            o.is_holdout = True
    for k, cam in cams.items():
        if ONLY and k not in ONLY.split(','):
            continue
        pt.render_still(OUT / f'{PFX}_{k}_fg{sfx}.png', cam)
        print('rendered fg', k)
