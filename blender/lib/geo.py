"""Geometry helpers in real metres (X = left→right, Y = into the scene / west→east, Z = up). INTERIORS_AND_3D.md §1–§4."""
import math
import bmesh
import bpy
from mathutils import Vector


def coll(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    c = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(c)
    return c


def _obj(name, bm, mat, c, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    (c or bpy.context.scene.collection).objects.link(ob)
    if mat is not None:
        me.materials.append(mat)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return ob


def box(name, x0, x1, y0, y1, z0, z1, mat=None, c=None):
    bm = bmesh.new()
    v = [bm.verts.new((x, y, z)) for z in (z0, z1) for y in (y0, y1) for x in (x0, x1)]
    for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)):
        bm.faces.new([v[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(name, bm, mat, c)


def prism(name, poly, depth, plane='xz', offset=0.0, mat=None, c=None):
    """Extrude a 2D outline (list of (u, v)) by `depth`. plane 'xz': u=x, v=z, extruded along +y from y=offset;
    plane 'yz': u=y, v=z, extruded along +x from x=offset; plane 'xy': u=x, v=y, extruded along +z from z=offset."""
    def P(u, v, d):
        if plane == 'xz':
            return (u, offset + d, v)
        if plane == 'yz':
            return (offset + d, u, v)
        return (u, v, offset + d)
    bm = bmesh.new()
    a = [bm.verts.new(P(u, v, 0)) for u, v in poly]
    b = [bm.verts.new(P(u, v, depth)) for u, v in poly]
    bm.faces.new(a)
    bm.faces.new(list(reversed(b)))
    n = len(poly)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([a[i], a[j], b[j], b[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return _obj(name, bm, mat, c)


def cyl(name, x, y, r, z0, z1, mat=None, c=None, seg=24, r_top=None, smooth=True):
    r_top = r if r_top is None else r_top
    bm = bmesh.new()
    lo = [bm.verts.new((x + r * math.cos(a), y + r * math.sin(a), z0)) for a in (2 * math.pi * i / seg for i in range(seg))]
    hi = [bm.verts.new((x + r_top * math.cos(a), y + r_top * math.sin(a), z1)) for a in (2 * math.pi * i / seg for i in range(seg))]
    bm.faces.new(lo)
    bm.faces.new(list(reversed(hi)))
    for i in range(seg):
        j = (i + 1) % seg
        bm.faces.new([lo[i], lo[j], hi[j], hi[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    ob = _obj(name, bm, mat, c)
    if smooth:
        for p in ob.data.polygons:
            if abs(p.normal.z) < 0.9:
                p.use_smooth = True
    return ob


def dome(name, x, y, z, r, mat=None, c=None, seg=32, rings=12, inside=True, onion=0.0):
    """Hemisphere (or onion when onion>0) open at the bottom. inside=True flips normals to be seen from below."""
    bm = bmesh.new()
    rows = []
    for k in range(rings + 1):
        phi = (math.pi / 2) * k / rings
        rr = r * math.cos(phi) * (1 + onion * math.sin(phi * 2) * 0.35)
        zz = z + r * math.sin(phi) * (1 + onion * 0.6)
        if k == rings:
            rows.append([bm.verts.new((x, y, zz))])
        else:
            rows.append([bm.verts.new((x + rr * math.cos(a), y + rr * math.sin(a), zz)) for a in (2 * math.pi * i / seg for i in range(seg))])
    for k in range(rings):
        A, B = rows[k], rows[k + 1]
        for i in range(seg):
            j = (i + 1) % seg
            if len(B) == 1:
                bm.faces.new([A[i], A[j], B[0]])
            else:
                bm.faces.new([A[i], A[j], B[j], B[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if inside:
        bmesh.ops.reverse_faces(bm, faces=bm.faces)
    return _obj(name, bm, mat, c, smooth=True)


def arch_poly(x0, x1, z_spring, seg=16, z_bottom=0.0):
    """Outline of an arched opening (u = x, v = z): straight jambs up to z_spring, semicircular top."""
    r = (x1 - x0) / 2
    cx = (x0 + x1) / 2
    pts = [(x0, z_bottom)]
    for i in range(seg + 1):
        a = math.pi - math.pi * i / seg
        pts.append((cx + r * math.cos(a), z_spring + r * math.sin(a)))
    pts.append((x1, z_bottom))
    return pts


def cut(ob, cutters):
    """Boolean-subtract cutter objects from `ob` (applied), then delete the cutters. One clean solid = no seam lines."""
    for k, cu in enumerate(cutters):
        md = ob.modifiers.new(f'cut{k}', 'BOOLEAN')
        md.operation = 'DIFFERENCE'
        md.solver = 'EXACT'
        md.object = cu
    bpy.context.view_layer.objects.active = ob
    for md in list(ob.modifiers):
        with bpy.context.temp_override(object=ob, active_object=ob):
            bpy.ops.object.modifier_apply(modifier=md.name)
    for cu in cutters:
        bpy.data.objects.remove(cu, do_unlink=True)
    return ob


def wall_with_arches(name, x0, x1, z0, z1, openings, y, depth, mat, c, plane='xz', rect=False):
    """ONE solid wall slab with arched (or rectangular, rect=True) openings cut through it, so it shows its THICKNESS (§4)
    and has no seam lines. openings = [(u0, u1, z_spring)] (for rect: z_spring = top of the opening); an opening starts at z0
    unless given as (u0, u1, z_spring, z_sill)."""
    slab = prism(name, [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], depth, plane, y, mat, c)
    cutters = []
    for k, op in enumerate(openings):
        a0, a1, zs = op[:3]
        zb = op[3] if len(op) > 3 else z0 - 0.05
        poly = [(a0, zb), (a1, zb), (a1, zs), (a0, zs)] if rect else arch_poly(a0, a1, zs, 20, zb)
        cutters.append(prism(f'{name}_cut{k}', poly, depth + 0.4, plane, y - 0.2, None, c))
    if cutters:
        cut(slab, cutters)
    return [slab]


def plane_v(name, x0, x1, z0, z1, y, mat, c, face='-y'):
    """A thin vertical panel (icons, windows): 1 cm thick, facing -y (toward the camera at the west) by default."""
    return box(name, x0, x1, y - 0.01, y, z0, z1, mat, c) if face == '-y' else box(name, x0, x1, y, y + 0.01, z0, z1, mat, c)


def point_light(name, loc, color, energy, radius=0.05, c=None, shadow=True):
    ld = bpy.data.lights.new(name, 'POINT')
    ld.color = color[:3]
    ld.energy = energy
    ld.shadow_soft_size = radius
    ld.use_shadow = shadow
    ob = bpy.data.objects.new(name, ld)
    ob.location = loc
    (c or bpy.context.scene.collection).objects.link(ob)
    return ob


def area_light(name, loc, rot, size, color, energy, c=None):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.color = color[:3]
    ld.energy = energy
    ld.size = size
    ob = bpy.data.objects.new(name, ld)
    ob.location = loc
    ob.rotation_euler = rot
    (c or bpy.context.scene.collection).objects.link(ob)
    return ob


def sun(name, rot, color, energy, c=None):
    ld = bpy.data.lights.new(name, 'SUN')
    ld.color = color[:3]
    ld.energy = energy
    ld.angle = 0.05
    ob = bpy.data.objects.new(name, ld)
    ob.rotation_euler = rot
    (c or bpy.context.scene.collection).objects.link(ob)
    return ob


def camera(name='Cam', lens=20.0):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_fit = 'VERTICAL'
    cd.sensor_height = 36.0   # long side = 36 mm, so "20 mm" = a wide full-frame lens held upright
    cd.clip_start = 0.05
    cd.clip_end = 200
    ob = bpy.data.objects.new(name, cd)
    bpy.context.scene.collection.objects.link(ob)
    bpy.context.scene.camera = ob
    return ob


def look_at(ob, target, roll=0.0):
    d = Vector(target) - ob.location
    q = d.to_track_quat('-Z', 'Y')
    ob.rotation_mode = 'XYZ'
    ob.rotation_euler = q.to_euler()
    ob.rotation_euler.rotate_axis('Z', roll)


def key_camera(ob, keys, lens_keys=None):
    """keys = [(frame, location, target)] → keyframed location + rotation with Bezier ease in/out (never linear)."""
    for f, loc, tgt in keys:
        ob.location = loc
        look_at(ob, tgt)
        ob.keyframe_insert('location', frame=f)
        ob.keyframe_insert('rotation_euler', frame=f)
    for f, lens in (lens_keys or []):
        ob.data.lens = lens
        ob.data.keyframe_insert('lens', frame=f)
    if ob.animation_data and ob.animation_data.action:
        for fc in ob.animation_data.action.fcurves:
            for kp in fc.keyframe_points:
                kp.interpolation = 'BEZIER'
                kp.handle_left_type = kp.handle_right_type = 'AUTO_CLAMPED'


def flicker(light_or_obj, data_path, base, frames, amp=0.06, seed=0.0, index=-1):
    """Candle flicker: 3–8 % brightness wobble at an irregular 6–12 Hz (§5). Keyframes every frame (deterministic)."""
    fps = bpy.context.scene.render.fps
    for f in range(1, frames + 1):
        t = f / fps
        n = (math.sin(t * 2 * math.pi * 7.3 + seed) * 0.5 + math.sin(t * 2 * math.pi * 11.1 + seed * 1.7) * 0.3
             + math.sin(t * 2 * math.pi * 2.3 + seed * 0.4) * 0.2)
        val = base * (1 + amp * n)
        if index >= 0:
            getattr(light_or_obj, data_path)[index] = val
            light_or_obj.keyframe_insert(data_path, index=index, frame=f)
        else:
            setattr(light_or_obj, data_path, val)
            light_or_obj.keyframe_insert(data_path, frame=f)
