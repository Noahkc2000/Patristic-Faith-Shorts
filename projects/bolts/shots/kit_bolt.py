"""Bolts video — the macro kit: a windscreen-edge joint cut in half (glass edge on top, the aircraft's frame flange
under it, the anchor nut under that) with the bolt screwed in from the OUTSIDE (top). Real thread sizes:

  right bolt (A211-7, #10-32): major Ø 4.83 mm, minor Ø ≈ 3.86 mm, pitch 0.79 mm (32 per inch)
  thin bolt  (A211-8, #8-32):  major Ø 4.17 mm, minor Ø ≈ 3.20 mm, same pitch
  #10-32 nut: minor (crest) Ø ≈ 3.97 mm  →  right bolt overlaps the nut's threads by ≈ 0.43 mm per side,
                                             the thin bolt by only ≈ 0.10 mm: it holds on the very TIPS.

Scale: 1 mm = S units. Bolt axis = Z, z = 0 at the glass/frame interface, outside = +Z. Everything is a HALF solid
(θ 0…π, the +Y half) with flat cut faces on the y = 0 plane in bright cap colours, so a camera on the −Y side looks
straight at the cross-section (house cutaway look, no booleans).
"""
from __future__ import annotations

import math
import random

import bpy
from mathutils import Vector

from blender_engine import core
from blender_engine import materials as M
from blender_engine.core import mesh_object

S = 0.06
PITCH = 0.794
RIGHT = dict(D=4.83, d=3.86)
THIN = dict(D=4.17, d=3.20)
NUT_MINOR = 3.97
NUT_MAJOR = 4.95
GLASS_T = 9.0          # windscreen edge thickness above z = 0 (mm)
FRAME_T = 3.2          # frame flange
NUT_H = 4.8            # anchor-nut thread length
NUT_TOP = -FRAME_T     # the nut sits under the flange
Z_TIP = -(FRAME_T + NUT_H + 1.6)
BOLT_Z0 = Z_TIP + 0.3  # the bolt's thread starts here (a ROOT); its crests sit at BOLT_Z0 + (k + ½)·pitch


def _phase_after(zmin, z_ref):
    """First z ≥ zmin with z ≡ z_ref (mod pitch)."""
    return z_ref + math.ceil((zmin - z_ref) / PITCH) * PITCH


def mats():
    g = {}
    def cap(name, col, glow=0.08):
        if name in bpy.data.materials:
            return bpy.data.materials[name]
        m = M.plastic(name, col, roughness=0.42, coat=0.1, spec=0.35)
        b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
        b.inputs["Emission Color"].default_value = core.hex_lin(col)
        b.inputs["Emission Strength"].default_value = glow
        return m
    g["bolt"] = bpy.data.materials.get("macro_bolt") or M.brushed_metal("macro_bolt", "steel", roughness=0.24, axis="Z")
    g["nut"] = bpy.data.materials.get("macro_nut") or M.brushed_metal("macro_nut", "brass", roughness=0.3, axis="Z")
    g["frame"] = bpy.data.materials.get("macro_frame") or M.brushed_metal("macro_frame", "aluminium", roughness=0.3,
                                                                         axis="X")
    g["glass"] = bpy.data.materials.get("macro_glass") or M.glass("macro_glass", tint="#CFE9F7", roughness=0.04)
    g["cap_bolt"] = cap("cap_bolt", "#00E5FF")
    g["cap_bolt_bad"] = cap("cap_bolt_bad", "#FF4D4D", glow=0.12)
    g["cap_nut"] = cap("cap_nut", "#FFB547")
    g["cap_frame"] = cap("cap_frame", "#8E99A8", glow=0.0)
    g["cap_glass"] = cap("cap_glass", "#BFE6F2", glow=0.02)
    g["contact_ok"] = bpy.data.materials.get("contact_ok") or M.emissive("contact_ok", "#FFE600", strength=4.0)
    g["contact_bad"] = bpy.data.materials.get("contact_bad") or M.emissive("contact_bad", "#FFE600", strength=4.5)
    g["arrow"] = bpy.data.materials.get("press_arrow") or M.emissive("press_arrow", "#FF5A4D", strength=2.2,
                                                                     base="#FF5A4D")
    g["arrow_cyan"] = bpy.data.materials.get("press_arrow_c") or M.emissive("press_arrow_c", "#38BDF8", strength=2.2,
                                                                            base="#38BDF8")
    return g


# ------------------------------------------------------------------------------------------------- half solids
def half_lathe(name, profile, mat, capmat, seg=56, loc=(0, 0, 0)):
    """Revolve a CLOSED outline [(r_mm, z_mm), …] through θ 0…π (the +Y half) and close it with two flat cut faces in
    `capmat` on the y = 0 plane. r = 0 points lie on the axis."""
    n = len(profile)
    verts, faces = [], []
    for j in range(seg + 1):
        t = math.pi * j / seg
        c, s = math.cos(t), math.sin(t)
        for (r, z) in profile:
            verts.append((r * c * S, r * s * S, z * S))
    for j in range(seg):
        for i in range(n):
            a = j * n + i
            b = j * n + (i + 1) % n
            faces.append((a, b, b + n, a + n))
    caps = [tuple(range(n)), tuple(reversed(range(seg * n, seg * n + n)))]
    ob = mesh_object(name, verts, faces + caps)
    ob.data.materials.append(mat)
    ob.data.materials.append(capmat)
    for p in ob.data.polygons[len(faces):]:
        p.material_index = 1
    _clean(ob)
    ob.location = loc
    return ob


def _clean(ob):
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    core.smooth(ob, 32)


def thread_line(r_min, r_max, z0, z1, pitch=PITCH, flat=0.12, per=8):
    """The V-thread outline between z0 and z1 (z0 < z1) as (r, z) points, walking UP. 60° form with a small flat
    crest and root (flat = fraction of the pitch)."""
    pts = []
    nturn = int(math.ceil((z1 - z0) / pitch))
    for k in range(nturn):
        zb = z0 + k * pitch
        for (u, r) in ((0.0, r_min), (flat, r_min), (0.5 - flat / 2, r_max), (0.5 + flat / 2, r_max),
                       (1.0 - flat, r_min)):
            z = zb + u * pitch
            if z <= z1:
                pts.append((r, z))
    pts.append((r_min, z1))
    return pts


def bolt(g, spec, name="Bolt", z_tip=None, thread_top=None, bad=False):
    """Countersunk bolt, head flush with the glass top (z = GLASS_T). Threaded from the tip up to `thread_top`."""
    D, d = spec["D"], spec["d"]
    z_tip = Z_TIP if z_tip is None else z_tip
    thread_top = -0.8 if thread_top is None else thread_top
    head_r = 4.9
    cs_h = (head_r - D / 2) / math.tan(math.radians(50))   # 100° countersink
    prof = [(0.0, z_tip), (d / 2 - 0.25, z_tip), (d / 2, z_tip + 0.25)]
    prof += thread_line(d / 2, D / 2, z_tip + 0.3, thread_top)
    prof += [(D / 2, thread_top + 0.2), (D / 2, GLASS_T - cs_h), (head_r, GLASS_T - 0.25), (head_r - 0.2, GLASS_T),
             (1.2, GLASS_T), (1.2, GLASS_T - 1.1), (0.0, GLASS_T - 1.1)]       # a recess in the head
    return half_lathe(name, prof, g["bolt"], g["cap_bolt_bad" if bad else "cap_bolt"])


def nut(g, name="AnchorNut"):
    """Anchor nut (riveted to the inside of the frame): internal #10-32 thread, a body and a wing flange."""
    top, bot = NUT_TOP, NUT_TOP - NUT_H
    rin_min, rin_max = NUT_MINOR / 2, NUT_MAJOR / 2
    z0 = _phase_after(bot + 0.2, BOLT_Z0 + PITCH / 2)    # nut crests face the bolt's roots (no clash)
    inner = thread_line(rin_min, rin_max, z0, top - 0.2)
    # the nut thread is the INVERSE of the bolt's: crests point inward → swap r_min/r_max roles
    inner = [(rin_min + rin_max - r, z) for (r, z) in inner]
    prof = [(rin_max, bot + 0.2)] + inner + [(rin_max + 0.3, top), (7.4, top), (7.4, top - 0.9), (4.6, top - 0.9),
                                                 (4.3, bot), (rin_max + 0.25, bot)]
    prof = list(reversed(prof))
    return half_lathe(name, prof, g["nut"], g["cap_nut"])


def slab(g, name, z0, z1, hole_r, mat, capmat, w=6.5, seg=40):
    """Half of a flat plate (glass edge / frame flange) with a round hole, x in [−w, w], y in [0, w] (mm)."""
    ring_in, ring_out = [], []
    for j in range(seg + 1):
        t = math.pi * j / seg
        c, s = math.cos(t), math.sin(t)
        ring_in.append((hole_r * c, hole_r * s))
        k = min(w / max(1e-6, abs(c)), w / max(1e-6, abs(s)))
        ring_out.append((k * c, k * s))
    verts = []
    for (x, y) in ring_in + ring_out:
        verts.append((x * S, y * S, z0 * S))
    for (x, y) in ring_in + ring_out:
        verts.append((x * S, y * S, z1 * S))
    n = seg + 1
    I0, O0, I1, O1 = 0, n, 2 * n, 3 * n
    faces = []
    for j in range(seg):
        faces.append((I0 + j, O0 + j, O0 + j + 1, I0 + j + 1))          # bottom
        faces.append((I1 + j, I1 + j + 1, O1 + j + 1, O1 + j))          # top
        faces.append((I0 + j, I0 + j + 1, I1 + j + 1, I1 + j))          # hole wall
        faces.append((O0 + j, O1 + j, O1 + j + 1, O0 + j + 1))          # outer wall
    nf = len(faces)
    faces.append((I0, I1, O1, O0))                                       # cut face x > 0
    faces.append((I0 + seg, O0 + seg, O1 + seg, I1 + seg))               # cut face x < 0
    ob = mesh_object(name, verts, faces)
    ob.data.materials.append(mat)
    ob.data.materials.append(capmat)
    for p in ob.data.polygons[nf:]:
        p.material_index = 1
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def joint(g, spec=THIN, x=0.0, bad=True, glass=True, name="J"):
    """One complete cut-in-half joint at x (units). Returns dict(bolt, nut, frame, glass, group-empty)."""
    par = core.empty(name, (x, 0, 0))
    out = {"group": par}
    out["frame"] = slab(g, name + "_Frame", -FRAME_T, 0.0, 2.65, g["frame"], g["cap_frame"])
    if glass:
        out["glass"] = slab(g, name + "_Glass", 0.0, GLASS_T, 2.65, g["glass"], g["cap_glass"])
        # countersink seat in the glass is implied by the head; the hole is drilled straight through
    out["nut"] = nut(g, name + "_Nut")
    out["bolt"] = bolt(g, spec, name + "_Bolt", bad=bad)
    for k in ("frame", "glass", "nut", "bolt"):
        if k in out:
            out[k].parent = par
    return out


def contact_marks(g, spec, x=0.0, ok=True, name="Contact"):
    """Glowing strips on the cut face where bolt and nut threads actually overlap (the grip). Their WIDTH is the real
    overlap: ≈ 0.43 mm for the right bolt, ≈ 0.10 mm for the thin one."""
    D = spec["D"]
    r0, r1 = NUT_MINOR / 2, D / 2
    if r1 <= r0:
        return []
    obs = []
    top, bot = NUT_TOP, NUT_TOP - NUT_H
    k = 0
    z = _phase_after(bot + 0.3, BOLT_Z0 + PITCH / 2)
    while z < top - 0.3:
        for side in (1, -1):
            bpy.ops.mesh.primitive_cube_add(size=1)
            ob = bpy.context.object
            ob.name = f"{name}_{k}"
            ob.scale = ((r1 - r0) * S, 0.08 * S, PITCH * 0.36 * S)
            ob.location = (x + side * (r0 + r1) / 2 * S, -0.05 * S, z * S)
            M.assign(ob, g["contact_ok" if ok else "contact_bad"])
            obs.append(ob)
            k += 1
        z += PITCH
    return obs


def arrow(g, name, base, direction, length, mat, r=0.035):
    """A 3D arrow (shaft + head) from `base` along `direction` (units)."""
    d = Vector(direction).normalized()
    q = d.to_track_quat("Z", "Y")
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=length * 0.7)
    sh = bpy.context.object
    sh.name = name + "_Shaft"
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r * 2.3, radius2=0, depth=length * 0.3)
    hd = bpy.context.object
    hd.name = name + "_Head"
    par = core.empty(name, base)
    par.rotation_mode = "QUATERNION"
    par.rotation_quaternion = q
    sh.location = (0, 0, length * 0.35)
    hd.location = (0, 0, length * 0.85)
    for ob in (sh, hd):
        ob.parent = par
        M.assign(ob, mat)
        core.smooth(ob, 40)
    return par


def grow(ob, f0, frames=8, final=1.0):
    from blender_engine.camera_and_motion import animate
    ob.scale = (0.001, 0.001, 0.001)
    animate(ob, "scale", [(f0, (0.001, 0.001, 0.001), "linear"),
                          (f0 + frames, (final, final, final), "backOut")])
    return ob


def debris(g, center, f0, n=14, seed=3, spread=0.35, up=0.5, mat=None, size=0.012):
    """Thread slivers flying out when the tips strip: small bright metal bits on a gravity arc (no randomness at
    render time — seeded)."""
    rnd = random.Random(seed)
    obs = []
    for k in range(n):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=size * rnd.uniform(0.6, 1.3))
        ob = bpy.context.object
        ob.name = f"Sliver{k}"
        ob.scale = (1.0, 0.35, 0.5)
        M.assign(ob, mat or g["bolt"])
        v = Vector((rnd.uniform(-1, 1) * spread, -abs(rnd.uniform(0.1, 0.6)) * spread, rnd.uniform(0.3, 1.0) * up))
        c = Vector(center)
        for f in range(f0 - 1, f0 + 40):
            t = max(0, f - f0) / 30.0
            p = c + v * t + Vector((0, 0, -4.9 * t * t * 0.25))
            ob.location = p
            ob.keyframe_insert("location", frame=f)
            ob.rotation_euler = (t * 9 + k, t * 7, t * 5)
            ob.keyframe_insert("rotation_euler", frame=f)
            s = 0.0 if f < f0 else 1.0
            ob.scale = (s, s * 0.35, s * 0.5)
            ob.keyframe_insert("scale", frame=f)
        obs.append(ob)
    return obs


def bolt_profile(spec, z_tip=None, thread_top=None):
    D, d = spec["D"], spec["d"]
    z_tip = Z_TIP if z_tip is None else z_tip
    thread_top = -0.8 if thread_top is None else thread_top
    head_r = 4.9
    cs_h = (head_r - D / 2) / math.tan(math.radians(50))
    prof = [(0.0, z_tip), (d / 2 - 0.25, z_tip), (d / 2, z_tip + 0.25)]
    prof += thread_line(d / 2, D / 2, z_tip + 0.3, thread_top)
    prof += [(D / 2, thread_top + 0.2), (D / 2, GLASS_T - cs_h), (head_r, GLASS_T - 0.25), (head_r - 0.2, GLASS_T),
             (1.2, GLASS_T), (1.2, GLASS_T - 1.1), (0.0, GLASS_T - 1.1)]
    return prof


def bolt_whole(g, spec, name="BoltWhole", mat=None, scale=1.0):
    """A complete bolt (full turn) for the side-by-side comparison; origin at the tip, axis Z."""
    prof = [(r * S * scale, (z - Z_TIP) * S * scale) for (r, z) in bolt_profile(spec)]
    ob = core.lathe(name, prof, seg=72)
    core.smooth(ob, 32)
    M.assign(ob, mat or g["bolt"])
    return ob
