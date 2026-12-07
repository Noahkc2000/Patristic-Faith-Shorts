"""STICKMAN VIDEOS — shared kit for the realistic 3D room sets (living room, office, …).

Plain English: every room script needs the same tools — textured materials from Poly Haven scans (with an optional clean
"coat of paint" over them), simple architecture boxes and window holes, importing CC0 models (and fixing the glTF bug that
renders them near-black), dropping props exactly onto surfaces with ray casts, gathered curtains, venetian blinds, a
lathe tool for round objects (lamp bases, ceiling roses), the HDRI sky, and the anchors JSON that tells Remotion where the
floor is in each camera. Import this from a room script:

    import stickman_set_kit as kit
    sc = kit.init()            # empty scene + Cycles
    M = kit.tex_mat('Floor', 'herringbone_parquet', scale=0.8)
    root, meshes = kit.imp('metal_office_desk', (0, 0.6, 0), rot=180)

Rules (CLAUDE.md Blender rules): Cycles + OpenImageDenoise + AgX (pro_tools.render_settings), HDRI world through a Mapping
node, imported models for real objects (primitives only for architecture/simple shapes), smooth shading + small angle
bevel, depth of field on every camera, nothing floats (ray casts).
"""
import os
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'blender' / 'scripts'))
import bpy  # noqa: E402  (bpy first: it makes bmesh/mathutils importable)
import bmesh  # noqa: E402
import mathutils  # noqa: E402
import pro_tools as pt  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
AS = ROOT / 'assets'
OUT = ROOT / 'public' / 'stickman'
SC = None
COL = None


def init():
    global SC, COL
    SC = pt.reset_scene()
    COL = SC.collection
    return SC


def arg(name, default=None, cast=str):
    a = pt.script_args()
    return cast(a[a.index(name) + 1]) if name in a else default


def flag(name):
    return name in pt.script_args()


# ───────────────────────── materials ─────────────────────────
def tex_mat(name, tex, scale=0.5, tint=None, tint_amt=0.0, rough_mul=1.0, nor=1.0, base=None, paint=None, paint_amt=0.0,
            metal=None, rot_z=0.0):
    """PBR material from assets/textures/<tex>/ with box projection on object coords (no UVs needed).
    tint = multiply colour; paint = a clean coat of colour mixed over the scan (keeps only a whisper of its variation)."""
    d = AS / 'textures' / tex
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    if metal is not None:
        bsdf.inputs['Metallic'].default_value = metal
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1200, 0))
    mp = pt.node(nt, 'ShaderNodeMapping', (-1000, 0))
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(rot_z))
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
        if paint:
            pm = pt.node(nt, 'ShaderNodeMix', (-250, 300))
            pm.data_type = 'RGBA'
            pm.inputs['Factor'].default_value = paint_amt
            nt.links.new(out, pm.inputs['A'])
            pm.inputs['B'].default_value = pt.hex_lin(paint)
            out = pm.outputs['Result']
        nt.links.new(out, bsdf.inputs['Base Color'])
    elif base or paint:
        bsdf.inputs['Base Color'].default_value = pt.hex_lin(base or paint)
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


def flat(name, color, rough=0.5, metal=0.0, emit=None, emit_strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = pt.hex_lin(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit:
        b.inputs['Emission Color'].default_value = pt.hex_lin(emit)
        b.inputs['Emission Strength'].default_value = emit_strength
    return m


def translucent(m, amount=0.3, color='#FFF6E8'):
    """Thin cloth/paper: mix a Translucent BSDF into a material so light from behind glows through it."""
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    out = next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL')
    tr = pt.node(nt, 'ShaderNodeBsdfTranslucent', (b.location.x, b.location.y - 400))
    tr.inputs['Color'].default_value = pt.hex_lin(color)
    mx = pt.node(nt, 'ShaderNodeMixShader', (out.location.x - 150, out.location.y))
    mx.inputs['Fac'].default_value = amount
    nt.links.new(b.outputs['BSDF'], mx.inputs[1])
    nt.links.new(tr.outputs['BSDF'], mx.inputs[2])
    nt.links.new(mx.outputs['Shader'], out.inputs['Surface'])
    return m


def glass(name='Glass', frosted=0.02, color='#F4FAFC'):
    g = bpy.data.materials.new(name)
    g.use_nodes = True
    gb = g.node_tree.nodes['Principled BSDF']
    gb.inputs['Transmission Weight'].default_value = 1.0
    gb.inputs['Roughness'].default_value = frosted
    gb.inputs['IOR'].default_value = 1.02 if frosted < 0.1 else 1.3
    gb.inputs['Base Color'].default_value = pt.hex_lin(color)
    return g


# ───────────────────────── geometry (architecture / simple shapes only) ─────────────────────────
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


def lathe(name, prof, loc, mat, seg=64, cap_bottom=False, smooth=60):
    """Spin a (radius, height) profile around Z — lamp bases, ceiling roses, vases, bulbs."""
    me = bpy.data.meshes.new(name + 'Mesh')
    bm = bmesh.new()
    rings = [[bm.verts.new((r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), h)) for k in range(seg)]
             for r, h in prof]
    for i in range(len(rings) - 1):
        for k in range(seg):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]))
    if cap_bottom:
        bm.faces.new(list(reversed(rings[0])))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    COL.objects.link(ob)
    ob.location = loc
    ob.data.materials.append(mat)
    pt.shade_smooth(ob, smooth)
    return ob


def wall_window(wall, axis, center, width, z0, z1, thick, frame_mat, glass_mat, sill_mat, inside_sign, panes=(2, 2),
                sill=True):
    """Cut a window into a wall and fill it with casing, sashes (muntins), glass and a sill.
    axis='x' → wall runs along x (back wall), the hole is centred at x=center; axis='y' → side wall, centred at y=center.
    inside_sign = which way the room is from the wall plane (+1/-1 along the wall's normal)."""
    wn = 'y' if axis == 'x' else 'x'
    vs = [wall.matrix_world @ v.co for v in wall.data.vertices]          # box() bakes position into the mesh
    wpos = (sum(v.y for v in vs) / len(vs)) if axis == 'x' else (sum(v.x for v in vs) / len(vs))
    zc, h = (z0 + z1) / 2, z1 - z0

    def P(a, n, z):      # along-wall a, normal offset n, height z → world
        return (a, wpos + n, z) if axis == 'x' else (wpos + n, a, z)

    def S(a, n, z):
        return (a, n, z) if axis == 'x' else (n, a, z)
    hole = S(width, thick * 3, h)
    cut(wall, hole, P(center, 0, zc))
    face = inside_sign * (thick / 2 + 0.02)
    out = []
    for nm, s, p in (('Top', S(width + 0.16, 0.09, 0.08), P(center, face, z1 + 0.04)),
                     ('Bot', S(width + 0.16, 0.09, 0.07), P(center, face, z0 - 0.035)),
                     ('L', S(0.08, 0.09, h), P(center - width / 2 - 0.04, face, zc)),
                     ('R', S(0.08, 0.09, h), P(center + width / 2 + 0.04, face, zc))):
        out.append(box('WinCasing' + nm, s, p, frame_mat, bevel=0.005))
    nx, nz = panes
    for nm, s, p in (('T', S(width, 0.05, 0.04), P(center, 0, z1 - 0.02)), ('B', S(width, 0.05, 0.05), P(center, 0, z0 + 0.025)),
                     ('L', S(0.04, 0.05, h), P(center - width / 2 + 0.02, 0, zc)), ('R', S(0.04, 0.05, h), P(center + width / 2 - 0.02, 0, zc))):
        out.append(box('Sash' + nm, s, p, frame_mat, bevel=0.004))
    for i in range(1, nx):
        out.append(box(f'MuntinV{i}', S(0.035, 0.045, h), P(center - width / 2 + width * i / nx, 0, zc), frame_mat, bevel=0.003))
    for j in range(1, nz):
        out.append(box(f'MuntinH{j}', S(width, 0.045, 0.035), P(center, 0, z0 + h * j / nz), frame_mat, bevel=0.003))
    out.append(box('Glass', S(width, 0.006, h), P(center, -inside_sign * 0.01, zc), glass_mat, bevel=0))
    if sill:
        out.append(box('Sill', S(width + 0.26, 0.22, 0.035), P(center, inside_sign * (thick / 2 + 0.07), z0 - 0.085), sill_mat,
                       bevel=0.006))
    return out


def curtain(name, mat, x_wall_fn, yc, width, top, bottom, along='y', pleats=9, depth=(0.028, 0.02), flare=0.25):
    """Gathered panel hanging from a rod: pleat depth grows toward the hem and the hem flares a little.
    x_wall_fn(v) gives the cloth's distance-from-wall coordinate for the panel's plane."""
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
            a = yc + (u - 0.5) * width * (1.0 + flare * v)
            ph = 2 * math.pi * u * pleats + 0.6 * v
            dd = (depth[0] + depth[1] * v) * (math.sin(ph) + 0.35 * math.sin(2.3 * ph + 1.7) + 0.2 * math.sin(0.45 * ph + 3 * v)) / 1.3
            n = x_wall_fn(v) + dd
            row.append(bm.verts.new((n, a, z) if along == 'y' else (a, n, z)))
        grid.append(row)
    for j in range(nv):
        for i in range(nu):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    COL.objects.link(ob)
    ob.data.materials.append(mat)
    so = ob.modifiers.new('Thick', 'SOLIDIFY')
    so.thickness = 0.005
    pt.shade_smooth(ob, 80)
    return ob


def venetian_blind(name, mat, cord_mat, center, y_face, width, z_top, z_bottom, tilt=35.0, pitch=0.042, slat_w=0.05,
                   rail_mat=None):
    """Horizontal venetian blind in front of a back-wall window (runs along x). Each slat is a thin, slightly curved strip,
    tilted so sunlight leaks through in stripes. Head rail at the top, bottom rail, two ladder cords."""
    objs = []
    n = int((z_top - z_bottom) / pitch)
    me = bpy.data.meshes.new(name + 'Slat')
    bm = bmesh.new()
    seg_x, seg_w = 2, 4
    t = math.radians(tilt)
    for k in range(n):
        z = z_top - 0.05 - k * pitch
        verts = []
        for j in range(seg_w + 1):
            w = (j / seg_w - 0.5) * slat_w
            bow = 0.003 * (1 - (2 * j / seg_w - 1) ** 2)          # slight crown across the slat
            yy, zz = w * math.cos(t), w * math.sin(t) + bow
            verts.append([bm.verts.new((center + (i / seg_x - 0.5) * width, y_face + yy, z + zz)) for i in range(seg_x + 1)])
        for j in range(seg_w):
            for i in range(seg_x):
                bm.faces.new((verts[j][i], verts[j][i + 1], verts[j + 1][i + 1], verts[j + 1][i]))
    bm.to_mesh(me)
    bm.free()
    sl = bpy.data.objects.new(name + 'Slats', me)
    COL.objects.link(sl)
    sl.data.materials.append(mat)
    so = sl.modifiers.new('Thick', 'SOLIDIFY')
    so.thickness = 0.0012
    pt.shade_smooth(sl, 60)
    objs.append(sl)
    objs.append(box(name + 'Head', (width + 0.02, 0.05, 0.045), (center, y_face, z_top), rail_mat or mat, bevel=0.004))
    zb = z_top - 0.05 - (n - 1) * pitch - 0.02
    objs.append(box(name + 'Bottom', (width, 0.04, 0.018), (center, y_face, zb), rail_mat or mat, bevel=0.004))
    for cx in (center - width * 0.32, center + width * 0.32):
        for dy in (-0.022, 0.022):
            bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.0012, depth=z_top - zb,
                                                location=(cx, y_face + dy, (z_top + zb) / 2))
            bpy.context.active_object.data.materials.append(cord_mat)
            objs.append(bpy.context.active_object)
    # pull cord with a tassel on the right
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.0015, depth=0.7, location=(center + width / 2 - 0.04, y_face - 0.03, z_top - 0.36))
    bpy.context.active_object.data.materials.append(cord_mat)
    objs.append(bpy.context.active_object)
    return objs, zb


# ───────────────────────── model import ─────────────────────────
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
            for lk in i.links:
                stack.append(lk.from_node)
    if vc and imgs:
        nt.links.new(imgs[0].outputs['Color'], b.inputs['Base Color'])


def imp(aid, loc, rot=0.0, scale=1.0, tag=None, keep=None, recentre=False, zfix=0.0, tilt=(0.0, 0.0)):
    """Import a Poly Haven model, parent its roots to an empty at loc (rotation about Z in degrees).
    keep = list of substrings: only objects whose name contains one of them stay (for multi-item packs).
    recentre = move the kept objects so their footprint is centred on the empty and their base sits at z 0."""
    d = AS / 'models' / aid
    before = set(bpy.data.objects)
    gl = sorted(d.glob('*.gltf'))
    if gl:
        bpy.ops.import_scene.gltf(filepath=str(gl[0]))
    else:
        with bpy.data.libraries.load(str(sorted(d.glob('*.blend'))[0])) as (src, dst):
            dst.objects = src.objects
        for o in dst.objects:
            if o and o.name not in COL.objects:
                COL.objects.link(o)
    new = [o for o in bpy.data.objects if o not in before]
    if keep:
        for o in list(new):
            if o.type == 'MESH' and not any(k in o.name for k in keep):
                new.remove(o)
                bpy.data.objects.remove(o)
        new = [o for o in new if o.type == 'MESH' or any(c in new for c in o.children)]
    for o in new:
        if o.type == 'MESH':
            for ms in o.material_slots:
                fix_base_color(ms.material)
    root = bpy.data.objects.new(tag or aid, None)
    COL.objects.link(root)
    bpy.context.view_layer.update()
    off = mathutils.Vector((0, 0, zfix))
    if recentre:
        ws = [o.matrix_world @ mathutils.Vector(c) for o in new if o.type == 'MESH' for c in o.bound_box]
        off = mathutils.Vector((-(min(w.x for w in ws) + max(w.x for w in ws)) / 2, -(min(w.y for w in ws) + max(w.y for w in ws)) / 2,
                                -min(w.z for w in ws) + zfix))
    for o in new:
        if o.parent is None:
            o.parent = root
            o.location = o.location + off
        if o.type == 'MESH' and len(o.data.vertices) < 60000:
            pt.shade_smooth(o, 35)
            b = o.modifiers.new('Bevel', 'BEVEL')
            b.width = 0.0015
            b.segments = 2
            b.limit_method = 'ANGLE'
            b.angle_limit = math.radians(35)
    root.location = loc
    root.rotation_euler = (math.radians(tilt[0]), math.radians(tilt[1]), math.radians(rot))
    root.scale = (scale, scale, scale)
    bpy.context.view_layer.update()
    return root, [o for o in new if o.type == 'MESH']


def top_z(objs, x, y, z_from=3.0):
    """Ray-cast straight down at (x, y) and return the first surface height hit on the given objects."""
    dg = bpy.context.evaluated_depsgraph_get()
    origin = mathutils.Vector((x, y, z_from))
    names = {o.name for o in objs}
    for _ in range(30):
        hit, loc, nrm, idx, ob, mat = SC.ray_cast(dg, origin, mathutils.Vector((0, 0, -1)))
        if not hit:
            return None
        if ob.name in names:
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
        hit, loc, nrm, idx, ob, mat = SC.ray_cast(dg, origin, mathutils.Vector((0, 0, -1)))
        if not hit:
            break
        if ob.name in names and nrm.z > 0.7:
            out.append(round(loc.z, 3))
        origin = loc - mathutils.Vector((0, 0, 0.004))
    return out


# ───────────────────────── world / render / anchors ─────────────────────────
def hdri_world(hdr, rot_deg=0.0, strength=1.2):
    w = bpy.data.worlds.new('HDRI')
    SC.world = w
    w.use_nodes = True
    nt = w.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-900, 0))
    mp = pt.node(nt, 'ShaderNodeMapping', (-700, 0))
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(rot_deg))
    env = pt.node(nt, 'ShaderNodeTexEnvironment', (-450, 0))
    env.image = bpy.data.images.load(str(AS / 'hdris' / hdr))
    bg = pt.node(nt, 'ShaderNodeBackground', (-150, 0))
    bg.inputs['Strength'].default_value = strength
    out = pt.node(nt, 'ShaderNodeOutputWorld', (100, 0))
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
    nt.links.new(env.outputs['Color'], bg.inputs['Color'])
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
    return w


def sun(energy, kelvin, frm, to, angle=2.5):
    d = bpy.data.lights.new('Sun', 'SUN')
    d.energy = energy
    d.angle = math.radians(angle)
    d.color = pt.kelvin_rgb(kelvin)
    o = bpy.data.objects.new('Sun', d)
    COL.objects.link(o)
    o.location = frm
    pt.aim(o, to)
    return o


def render_setup(res, samples, preview):
    pt.render_settings('final', samples=samples)
    SC.render.resolution_x, SC.render.resolution_y = res
    SC.render.resolution_percentage = 50 if preview else 100
    SC.cycles.adaptive_threshold = 0.02
    SC.render.use_persistent_data = True          # sequences: keep the scene in memory between frames (no re-sync)
    if os.environ.get('AFA_SEQ'):                 # animated sequences: fewer bounces (≈ invisible in motion, ~30 % faster)
        cy = SC.cycles
        cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 6, 2, 2
        cy.transmission_bounces, cy.transparent_max_bounces = 4, 8
    print('device', SC.cycles.device, '(no GPU in the cloud workspace: CPU render)' if SC.cycles.device == 'CPU' else '')


def write_anchors(set_name, cams, floor_pts, extra_pts, res):
    """floor_pts: {name: (x, y)} on the floor; extra_pts: {name: (x, y, z)} seats/table tops. Pixel coords are for a
    1080-wide video frame (the plate is drawn at 1080 wide in Remotion)."""
    anchors = {}
    f = 1080 / (res[0] * SC.render.resolution_percentage / 100)
    for k, cam in cams.items():
        SC.camera = cam
        bpy.context.view_layer.update()
        pts = {}
        for nm, p in floor_pts.items():
            a, b = pt.world_to_px(cam, (p[0], p[1], 0.0)), pt.world_to_px(cam, (p[0], p[1], 1.0))
            pts[nm] = {'x': a[0] * f, 'y': a[1] * f, 'pxPerM': (a[1] - b[1]) * f, 'world': list(p)}
        for nm, P in extra_pts.items():
            a, b = pt.world_to_px(cam, P), pt.world_to_px(cam, (P[0], P[1], P[2] + 1.0))
            pts[nm] = {'x': a[0] * f, 'y': a[1] * f, 'pxPerM': (a[1] - b[1]) * f, 'world': list(P)}
        anchors[k] = pts
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / f'{set_name}_cams.json').write_text(json.dumps(anchors, indent=1))
    return anchors


def render_all(set_name, cams, only, preview, fg_objs=None, do_fg=False):
    sfx = '_preview' if preview else ''
    keep = '--skip-existing' in sys.argv   # resume after an interrupted run: don't redo finished plates
    pick = lambda k: not only or k in only.split(',')
    for k, cam in cams.items():
        if not pick(k) or (keep and (OUT / f'{set_name}_{k}{sfx}.png').exists()):
            continue
        pt.render_still(OUT / f'{set_name}_{k}{sfx}.png', cam)
        print('rendered', k)
    if do_fg and fg_objs:
        FG = {o.name for o in fg_objs}
        SC.render.film_transparent = True
        SC.render.image_settings.color_mode = 'RGBA'
        for o in SC.objects:
            if o.type == 'MESH' and o.name not in FG:
                o.is_holdout = True
        for k, cam in cams.items():
            if not pick(k) or (keep and (OUT / f'{set_name}_{k}_fg{sfx}.png').exists()):
                continue
            pt.render_still(OUT / f'{set_name}_{k}_fg{sfx}.png', cam)
            print('rendered fg', k)
