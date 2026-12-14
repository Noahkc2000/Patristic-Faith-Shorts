"""Shared lab kit for the Schenectady video: a notched steel test bar in a tensile testing machine.

What Constance Tipper showed (Cambridge, 1940s): the SAME ship steel, notched, behaves in two ways. Warm, it stretches
(the middle "necks" thinner) and a crack at the notch grows a little, slows and stops. Below a transition temperature
it breaks with almost no stretch — a flat, granular, glass-like fracture.

Scale is product-shot scale (the bar is ~0.36 m between grips — stylised big so it reads on a phone).
  bar(...)        → one solid notched bar (warm shot) with a "neck" shape key (0 → 1 = stretched)
  bar_halves(...) → the same bar as two halves meeting on a jagged, matched fracture face (cold shot)
  machine(...)    → base, two columns, top crosshead, moving crosshead, lower + upper grips
"""
from __future__ import annotations

import math
import random

import bpy
from mathutils import Vector

from blender_engine import core
from blender_engine import materials as M
from blender_engine import studio_rig
from blender_engine.camera_and_motion import animate, ease
from blender_engine.core import mesh_object

H = 0.024                 # half the bar's square section (4.8 cm)
ZB, ZT = 0.13, 0.65       # bar ends (inside the grips)
ZN = 0.385                # notch station
ND, NW = 0.011, 0.009     # notch depth, half-width (a V across the whole front face, −Y)
NPTS = 48                 # points around the section
NECK_W, NECK_K, STRETCH = 0.034, 0.17, 0.03


# ------------------------------------------------------------------------------------------------------- materials
def mats(cold=False):
    g = {}
    g["steel"] = bpy.data.materials.get("bar_steel") or M.brushed_metal("bar_steel", "#B9BDC2", roughness=0.24, axis="Z")
    g["frost"] = bpy.data.materials.get("bar_frost") or _frost("bar_frost")
    g["frame"] = bpy.data.materials.get("ttm_paint") or M.plastic("ttm_paint", "#2F5466", roughness=0.42, coat=0.2)
    g["grip"] = bpy.data.materials.get("ttm_grip") or M.plastic("ttm_grip", "#3A3F46", roughness=0.5, coat=0.05, spec=0.4)
    g["jaw"] = bpy.data.materials.get("ttm_jaw") or M.plastic("ttm_jaw", "#24272C", roughness=0.6, coat=0.0, spec=0.3)
    g["chrome"] = bpy.data.materials.get("ttm_chrome") or M.brushed_metal("ttm_chrome", "#D5D9DE", roughness=0.12)
    g["cap"] = bpy.data.materials.get("cap_cyan") or M.flat_cap("cap_cyan", "cap_cyan", glow=0.25)
    g["crack"] = bpy.data.materials.get("crack_hot") or M.emissive("crack_hot", "#FFD6A0", strength=10.0)
    g["plate"] = bpy.data.materials.get("t2_hull_grey") or M.plastic("t2_hull_grey", "#4E5661", roughness=0.5, coat=0.05)
    g["rubber"] = M.get("rubber")
    return g


def _frost(name):
    """Cold steel: a pale blue-grey metal with patchy white frost (rough, non-metal) in fine noise."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    metal = nt.nodes.new("ShaderNodeBsdfPrincipled")
    metal.inputs["Base Color"].default_value = core.hex_lin("#8FA4B6")
    metal.inputs["Metallic"].default_value = 1.0
    metal.inputs["Roughness"].default_value = 0.3
    ice = nt.nodes.new("ShaderNodeBsdfPrincipled")
    ice.inputs["Base Color"].default_value = core.hex_lin("#EAF4FA")
    ice.inputs["Roughness"].default_value = 0.75
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 240.0
    nz.inputs["Detail"].default_value = 6.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.5
    ramp.color_ramp.elements[1].position = 0.68
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], mix.inputs["Fac"])
    nt.links.new(metal.outputs["BSDF"], mix.inputs[1])
    nt.links.new(ice.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return m


# ------------------------------------------------------------------------------------------------------------- bar
def notch_depth(z):
    return ND * max(0.0, 1.0 - abs(z - ZN) / NW)


def section(z):
    """Rounded square (superellipse n=10) with the V-notch clamping the front (−Y) side."""
    pts = []
    root = -H + notch_depth(z)
    for i in range(NPTS):
        a = 2 * math.pi * i / NPTS + math.pi / NPTS
        c, s = math.cos(a), math.sin(a)
        x = H * math.copysign(abs(c) ** 0.2, c)
        y = H * math.copysign(abs(s) ** 0.2, s)
        pts.append((x, max(y, root)))
    return pts


def stations(z0, z1):
    zs = set()
    n = int((z1 - z0) / 0.004)
    for i in range(n + 1):
        zs.add(round(z0 + (z1 - z0) * i / n, 6))
    for i in range(-24, 25):                       # dense around the notch so the V is crisp
        z = ZN + i * (NW * 1.4 / 24)
        if z0 <= z <= z1:
            zs.add(round(z, 6))
    return sorted(zs)


def frac_z(x, y):
    """The jagged fracture surface (same function for both halves so they fit like a key)."""
    return 0.0022 * math.sin(x * 260 + 1.3) * math.cos(y * 210) + 0.0014 * math.sin(x * 610 + y * 470)


def _tube(name, zs, cap_lo=None, cap_hi=None, frac_at=None, mat_side=None, mat_cap=None):
    """Loft the sections; cap_lo/cap_hi = 'flat' (plain end) or 'frac' (jagged fracture face at that end)."""
    verts, faces, fmat = [], [], []
    loops = []
    for z in zs:
        idx = []
        for (x, y) in section(z):
            zz = z
            if frac_at is not None and abs(z - frac_at) < 1e-7:
                zz = z + frac_z(x, y)
            idx.append(len(verts))
            verts.append((x, y, zz))
        loops.append(idx)
    for a, b in zip(loops, loops[1:]):
        for i in range(NPTS):
            j = (i + 1) % NPTS
            faces.append((a[i], a[j], b[j], b[i]))
            fmat.append(0)

    def cap(loop, z, kind, flip):
        if kind == "flat":
            faces.append(tuple(reversed(loop)) if flip else tuple(loop))
            fmat.append(0)
            return
        # fracture: concentric rings toward the centre, each displaced by frac_z → a granular, matched face
        prev = loop
        for k in (0.75, 0.5, 0.25):
            ring = []
            for vi in loop:
                x, y, _ = verts[vi]
                xx, yy = x * k, (y + H * 0.15) * k - H * 0.15
                ring.append(len(verts))
                verts.append((xx, yy, z + frac_z(xx, yy)))
            for i in range(NPTS):
                j = (i + 1) % NPTS
                f = (prev[i], prev[j], ring[j], ring[i])
                faces.append(tuple(reversed(f)) if flip else f)
                fmat.append(1)
            prev = ring
        c = len(verts)
        verts.append((0.0, -H * 0.15, z + frac_z(0.0, -H * 0.15)))
        for i in range(NPTS):
            j = (i + 1) % NPTS
            f = (prev[i], prev[j], c)
            faces.append(tuple(reversed(f)) if flip else f)
            fmat.append(1)

    if cap_lo:
        cap(loops[0], zs[0], cap_lo, flip=False)
    if cap_hi:
        cap(loops[-1], zs[-1], cap_hi, flip=True)
    ob = mesh_object(name, verts, faces, smooth_shade=True)
    M.assign(ob, mat_side, mat_cap or mat_side)
    for p, mi in zip(ob.data.polygons, fmat):
        p.material_index = mi
    bpy.context.view_layer.objects.active = ob
    # outward normals whatever the loop direction
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    core.smooth(ob, 40)
    return ob


def bar(mat):
    """The whole notched bar + a 'Neck' shape key (1 = stretched: narrower waist, longer, notch opened)."""
    g = mats()
    ob = _tube("Bar", stations(ZB, ZT), "flat", "flat", mat_side=mat, mat_cap=g["cap"])
    ob.shape_key_add(name="Basis")
    sk = ob.shape_key_add(name="Neck")
    for i, v in enumerate(ob.data.vertices):
        x, y, z = v.co
        gk = math.exp(-((z - ZN) / NECK_W) ** 2)
        s = 1 - NECK_K * gk
        u = max(-1.0, min(1.0, (z - ZN) / (NECK_W * 1.2)))
        dz = STRETCH * 0.5 * (1 + math.sin(u * math.pi / 2))     # 0 below the neck → STRETCH above
        sk.data[i].co = (x * s, y * s, z + dz)
    # an un-keyed shape key rendered at full strength in s08 (the bar looked already stretched): key it to 0
    sk.value = 0.0
    sk.keyframe_insert("value", frame=1)
    return ob


def bar_halves(mat):
    g = mats()
    zs = stations(ZB, ZT)
    lo = _tube("BarLo", [z for z in zs if z <= ZN], "flat", "frac", frac_at=ZN, mat_side=mat, mat_cap=g["cap"])
    hi = _tube("BarHi", [z for z in zs if z >= ZN], "frac", "flat", frac_at=ZN, mat_side=mat, mat_cap=g["cap"])
    return lo, hi


def neck(ob, keys):
    """keys = [(frame, value, ease)] on the bar's Neck shape key."""
    kb = ob.data.shape_keys.key_blocks["Neck"]
    keys = sorted(keys, key=lambda k: k[0])
    for (fa, va, _), (fb, vb, e) in zip(keys, keys[1:]):
        for f in range(int(fa), int(fb) + 1):
            kb.value = va + (vb - va) * ease(e, (f - fa) / max(1e-6, fb - fa))
            kb.keyframe_insert("value", frame=f)


CRACK_DEPTHS = [0.0, 0.002, 0.004, 0.006, 0.008, 0.010, 0.0125, 0.016, 0.022, 0.03, 0.038, 2 * H]


def crack(name, mat):
    """A thin glowing sheet shaped exactly like the bar's section at the notch (1.004× so it shows as a hairline on
    the side faces), clipped to the part within `depth` of the notch root. Depth is driven by shape keys D1…Dn
    (crack_depth() blends the two neighbours), origin at (0, 0, ZN) so the neck's x/y scale applies to it too."""
    sec = [(x * 1.004, y * 1.004) for (x, y) in section(ZN)]
    root = -H + ND
    t = 0.00045

    def clip(d):
        cut = root + d
        return [(x if y <= cut else x * 0.0, min(y, cut)) for (x, y) in sec]

    base = clip(0.0)
    n = len(base)
    verts = [(x, y, -t) for x, y in base] + [(x, y, t) for x, y in base]
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, n + j, n + i))
    ob = mesh_object(name, verts, faces, smooth_shade=False)
    ob.location = (0, 0, ZN)
    M.assign(ob, mat)
    ob.shape_key_add(name="Basis")
    for k, d in enumerate(CRACK_DEPTHS[1:], 1):
        sk = ob.shape_key_add(name=f"D{k}")
        pts = clip(d)
        for i, (x, y) in enumerate(pts):
            sk.data[i].co = (x, y, -t)
            sk.data[n + i].co = (x, y, t)
    return ob


def crack_depth(ob, f, d):
    """Key the crack at depth d (m) on frame f."""
    kbs = ob.data.shape_keys.key_blocks
    ds = CRACK_DEPTHS
    w = [0.0] * len(ds)
    d = max(0.0, min(ds[-1], d))
    for i in range(len(ds) - 1):
        if ds[i] <= d <= ds[i + 1]:
            u = (d - ds[i]) / (ds[i + 1] - ds[i])
            w[i], w[i + 1] = 1 - u, u
            break
    for i in range(1, len(ds)):
        kbs[f"D{i}"].value = w[i]
        kbs[f"D{i}"].keyframe_insert("value", frame=f)


# --------------------------------------------------------------------------------------------------------- machine
def box(name, c, s, mat, bev=0.004):
    x, y, z = c
    a, b, h = s[0] / 2, s[1] / 2, s[2] / 2
    v = [(x - a, y - b, z - h), (x + a, y - b, z - h), (x + a, y + b, z - h), (x - a, y + b, z - h),
         (x - a, y - b, z + h), (x + a, y - b, z + h), (x + a, y + b, z + h), (x - a, y + b, z + h)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = mesh_object(name, v, f, smooth_shade=False)
    M.assign(ob, mat)
    if bev:
        core.bevel(ob, bev, 3, 30)
    return ob


def cyl(name, c, r, h, mat, seg=48):
    ob = core.lathe(name, [(0.0, -h / 2), (r, -h / 2), (r, h / 2), (0.0, h / 2)], seg=seg)
    ob.location = c
    M.assign(ob, mat)
    core.smooth(ob, 40)
    return ob


def grip(name, z, g, up):
    """Wedge-grip housing: a chunky block with a darker jaw slot around the bar end, plus a bolt row."""
    parts = [box(name, (0, 0, z), (0.12, 0.10, 0.10), g["grip"], 0.006)]
    for sx in (-1, 1):
        parts.append(box(f"{name}_Jaw{sx}", (sx * 0.034, -0.051, z), (0.018, 0.004, 0.084), g["jaw"], 0.0015))
        for zz in (-0.03, 0.03):
            b = cyl(f"{name}_Bolt{sx}{zz}", (sx * 0.047, -0.051, z + zz), 0.0065, 0.006, g["chrome"], seg=24)
            b.rotation_euler = (math.pi / 2, 0, 0)
            parts.append(b)
    stem = cyl(f"{name}_Stem", (0, 0, z + (0.075 if up else -0.075)), 0.024, 0.05, g["chrome"])
    parts.append(stem)
    return parts


def machine(g):
    """Returns dict(static=[…], upper=[…]) — 'upper' = everything that moves with the top grip."""
    static = [box("Base", (0, 0.02, 0.03), (0.56, 0.32, 0.06), g["frame"], 0.008),
              box("BasePlinth", (0, 0.02, 0.005), (0.6, 0.36, 0.01), g["rubber"], 0.002)]
    for sx in (-1, 1):
        static.append(cyl(f"Column{sx}", (sx * 0.2, 0.02, 0.47), 0.021, 0.82, g["chrome"]))
    static.append(box("TopHead", (0, 0.02, 0.9), (0.5, 0.12, 0.07), g["frame"], 0.008))
    static += grip("GripLo", ZB + 0.025, g, up=False)
    upper = [box("Crosshead", (0, 0.02, ZT + 0.105), (0.48, 0.1, 0.06), g["frame"], 0.006)]
    upper += grip("GripHi", ZT - 0.025, g, up=True)
    return dict(static=static, upper=upper)


def move_upper(parts, keys):
    """keys = [(frame, dz, ease)] → all upper parts move together (crosshead jump / slow pull)."""
    for ob in parts:
        base = Vector(ob.location)
        animate(ob, "location", [(f, base + Vector((0, 0, dz)), e) for (f, dz, e) in keys])


# ------------------------------------------------------------------------------------------------------------ scene
def lab_scene(cold=False, halves=False, plate=True):
    """Studio stage + machine + bar. Warm = soft 3800 K key and an amber rim; cold = 8000 K key, cyan rim, frost."""
    g = mats(cold)
    stage = studio_rig.build_stage("bright", scale=0.62, center=(0, 0, 0.42), rim_color="#38BDF8" if cold else "#FFB547")
    lo, hi = ("#6F8296", "#A9B8C8") if cold else ("#8C8782", "#B9B2AA")
    M.assign(stage["cyc"], M.backdrop("cyc_lab_cold" if cold else "cyc_lab_warm", lo, hi, z0=0.0, z1=2.2))
    stage["key"].data.temperature = 7600 if cold else 4700
    stage["key"].data.energy *= 0.6
    try:
        stage["key"].data.use_temperature = True
    except Exception:
        pass
    wash = studio_rig.area_light("CycWash", (0.5, -0.3, 1.2), (1.6, 1.4, 0.7), size=1.2, watts=70,
                                 temp=7500 if cold else 4200, spread_deg=50)
    wash.visible_camera = False
    m = machine(g)
    barmat = g["frost"] if cold else g["steel"]
    out = dict(stage=stage, g=g, **m)
    if halves:
        out["lo"], out["hi"] = bar_halves(barmat)
    else:
        out["bar"] = bar(barmat)
    if plate:
        # a slab cut from ship plate leaning on a block behind-left: where the test bars came from
        p = box("ShipPlate", (-0.42, 0.22, 0.2), (0.26, 0.03, 0.38), g["plate"], 0.003)
        p.rotation_euler = (math.radians(-12), 0, math.radians(18))
        out["plate"] = p
        for i in range(4):
            b = box(f"SpareBar{i}", (0.34 + i * 0.055, -0.05, 0.012), (0.045, 0.3, 0.024),
                    g["frost"] if cold else g["steel"], 0.002)
            b.rotation_euler = (0, 0, math.radians(8))
    core.set_color("neutral", exposure=-0.7)
    return out


def shards(g, z, f0, n=9, seed=7):
    """Glass-like chips that fly off at the snap (ballistic, spinning), gone by ~f0+18."""
    rnd = random.Random(seed)
    obs = []
    for i in range(n):
        s = rnd.uniform(0.003, 0.007)
        v = [(0, 0, 0), (s, 0, 0), (0, s * 0.8, 0), (s * 0.3, s * 0.3, s * 0.9)]
        ob = mesh_object(f"Shard{i}", v, [(0, 2, 1), (0, 1, 3), (1, 2, 3), (2, 0, 3)], smooth_shade=False)
        M.assign(ob, g["cap"] if i % 3 else g["frost"])
        a = rnd.uniform(0, 2 * math.pi)
        side = rnd.choice((-1, 1))
        vx, vy, vz = math.cos(a) * 0.6, -abs(math.sin(a)) * 0.7 - 0.2, rnd.uniform(0.2, 0.9) * side
        p0 = Vector((rnd.uniform(-H, H), -H * 0.6, z))
        keys = [(f0 - 1, Vector((0, 0, -5)), "linear"), (f0, p0, "linear")]
        for k in range(1, 22):
            t = k / 30.0
            keys.append((f0 + k, p0 + Vector((vx * t, vy * t, vz * t - 4.9 * t * t)), "linear"))
        animate(ob, "location", keys)
        animate(ob, "rotation_euler", [(f0, (0, 0, 0), "linear"),
                                       (f0 + 21, (rnd.uniform(-9, 9), rnd.uniform(-9, 9), rnd.uniform(-9, 9)), "linear")])
        obs.append(ob)
    return obs
