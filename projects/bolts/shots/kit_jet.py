"""Shared kit for the Bolts video (British Airways Flight 5390, 10 June 1990): the BAC One-Eleven's nose in real
metres, the captain's windscreen with its ring of 90 bolts, the sky at 17,000 ft, cloud layers, the captain.

Real aircraft (BAC One-Eleven 500): fuselage width ≈ 3.15 m (radius ≈ 1.6), a short blunt nose; two flat-ish front
windscreen panels split on the centre line, two side windows each side. The captain sits on the LEFT, so his
windscreen is the left front panel. Livery is a plain 1990-style grey-over-blue with a red stripe — NO airline logo
or wording (we copy no branding).

Frame: the nose points +X, the left side (captain's) is +Y, up is +Z. The fuselage is a surface of revolution about
the line (x, 0, zc(x)) with radius r(x); a point is P(x, θ) with θ = 0 at the top and θ > 0 toward the LEFT side.
"""
from __future__ import annotations

import math
import random

import bpy
from mathutils import Vector, Matrix

from blender_engine import core
from blender_engine import materials as M
from blender_engine import studio_rig
from blender_engine.core import link, mesh_object

R0 = 1.60            # fuselage radius
X_NOSE = 0.0         # nose tip
X_TAPER = -3.1       # where the nose taper begins
X_TAIL = -14.0       # far end of the fuselage we build
DROP = 0.42          # the nose tip sits this far below the fuselage centre line

# the captain's windscreen (left front panel) in (x, θ°) — the hole, the glass and the bolt ring use these
WS = dict(x0=-2.30, x1=-1.62, t0=7.0, t1=37.0)
WS_FO = dict(x0=-2.30, x1=-1.62, t0=-37.0, t1=-7.0)
SIDE1 = dict(x0=-2.98, x1=-2.56, t0=43.0, t1=63.0)
SIDE1_FO = dict(x0=-2.98, x1=-2.56, t0=-63.0, t1=-43.0)
N_BOLTS = 90


def r_of(x):
    if x <= X_TAPER:
        return R0
    u = (x - X_TAPER) / (X_NOSE - X_TAPER)          # 0 → 1 along the nose
    return R0 * max(0.0, 1 - u ** 2.2) ** 0.5


def zc_of(x):
    if x <= X_TAPER:
        return 0.0
    u = (x - X_TAPER) / (X_NOSE - X_TAPER)
    return -DROP * u ** 1.6


def P(x, th_deg, off=0.0):
    th = math.radians(th_deg)
    r = r_of(x) + off
    return Vector((x, r * math.sin(th), zc_of(x) + r * math.cos(th)))


def N(x, th_deg):
    """Outward surface normal (numerical)."""
    e = 0.004
    dx = P(x + e, th_deg) - P(x - e, th_deg)
    dt = P(x, th_deg + 0.25) - P(x, th_deg - 0.25)
    n = dt.cross(dx).normalized()
    if n.dot(P(x, th_deg) - Vector((x, 0, zc_of(x)))) < 0:
        n = -n
    return n


def frame_at(x, th_deg):
    """Orthonormal basis on the skin: (along +x tangent, around +θ tangent, outward normal)."""
    n = N(x, th_deg)
    tx = (P(x + 0.004, th_deg) - P(x - 0.004, th_deg)).normalized()
    tt = n.cross(tx).normalized()
    tx = tt.cross(n).normalized()
    return tx, tt, n


def in_box(x, th, b, pad=0.0):
    return b["x0"] - pad <= x <= b["x1"] + pad and b["t0"] - pad * 40 <= th <= b["t1"] + pad * 40


# ------------------------------------------------------------------------------------------------------- materials
def _paint_mat():
    """Grey upper / dark blue lower with a thin red stripe at the boundary, by object Z (no logos)."""
    if "jet_paint" in bpy.data.materials:
        return bpy.data.materials["jet_paint"]
    m = M.plastic("jet_paint", "#B9C0CA", roughness=0.28, coat=0.35, spec=0.5)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    els = ramp.color_ramp.elements
    els[0].position = 0.0
    els[0].color = core.hex_lin("#1C2846")
    els[1].position = 0.415
    els[1].color = core.hex_lin("#B3252E")
    e2 = els.new(0.44)
    e2.color = core.hex_lin("#B9C0CA")
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -1.7
    mr.inputs["From Max"].default_value = 1.7
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    return m


def mats():
    g = {}
    g["paint"] = _paint_mat()
    g["radome"] = bpy.data.materials.get("jet_radome") or M.plastic("jet_radome", "#2A2E36", roughness=0.35, coat=0.3)
    g["glass"] = bpy.data.materials.get("jet_glass") or M.plastic("jet_glass", "#0E1622", roughness=0.04, coat=0.9,
                                                                    spec=0.8)
    g["frame"] = bpy.data.materials.get("jet_frame") or M.plastic("jet_frame", "#20242B", roughness=0.4)
    g["inner"] = bpy.data.materials.get("jet_inner") or M.plastic("jet_inner", "#3B4048", roughness=0.75)
    g["bolt"] = bpy.data.materials.get("bolt_steel") or M.brushed_metal("bolt_steel", "steel", roughness=0.25)
    g["bolt_bad"] = bpy.data.materials.get("bolt_bad") or M.emissive("bolt_bad", "#FF3B3B", strength=3.2,
                                                                      base="#FF4D4D")
    g["bolt_ok"] = bpy.data.materials.get("bolt_ok") or M.emissive("bolt_ok", "#3BE37A", strength=2.6, base="#3BE37A")
    g["cloud"] = bpy.data.materials.get("cloud") or M.tactile("cloud", "#F4F7FB", roughness=0.9, sss=0.6, coat=0.0,
                                                              radius=(1.0, 1.0, 1.0))
    g["cabin"] = bpy.data.materials.get("cabin_win") or M.plastic("cabin_win", "#151C27", roughness=0.08, coat=0.8)
    return g


# ------------------------------------------------------------------------------------------------------- fuselage
def _stations():
    xs = set()
    x = X_TAIL
    while x < X_TAPER:
        xs.add(round(x, 4))
        x += 0.25
    n = 70
    for i in range(n + 1):
        xs.add(round(X_TAPER + (X_NOSE - 0.004 - X_TAPER) * i / n, 4))
    for b in (WS, WS_FO, SIDE1, SIDE1_FO):
        xs.add(b["x0"])
        xs.add(b["x1"])
    return sorted(xs)


def _thetas(step=2.0):
    ts = set(round(-180 + step * i, 3) for i in range(int(360 / step)))
    for b in (WS, WS_FO, SIDE1, SIDE1_FO):
        ts.add(b["t0"])
        ts.add(b["t1"])
    return sorted(ts)


def fuselage(g, hole=False):
    """The skin. hole=True leaves the captain's windscreen opening empty (after the blowout)."""
    xs, ts = _stations(), _thetas()
    nt = len(ts)
    verts, faces = [], []
    for x in xs:
        for t in ts:
            verts.append(tuple(P(x, t)))
    tip = len(verts)
    verts.append((X_NOSE, 0.0, zc_of(X_NOSE)))
    for i in range(len(xs) - 1):
        for j in range(nt):
            j2 = (j + 1) % nt
            xm = (xs[i] + xs[i + 1]) / 2
            tm = (ts[j] + (ts[j2] if j2 else ts[j2] + 360)) / 2
            if hole and in_box(xm, tm, WS):
                continue
            a, b = i * nt + j, i * nt + j2
            faces.append((a, b, b + nt, a + nt))
    last = (len(xs) - 1) * nt
    for j in range(nt):
        faces.append((last + j, last + (j + 1) % nt, tip))
    ob = mesh_object("Fuselage", verts, faces)
    core.smooth(ob, 50)
    M.assign(ob, g["paint"])
    # dark radome on the very nose
    rad = _patch("Radome", -0.55, X_NOSE - 0.004, -180, 180, 0.003, g["radome"], nx=10, nt=90)
    return ob


def _patch(name, x0, x1, t0, t1, off, mat, nx=12, nt=24, thick=0.0):
    verts, faces = [], []
    for i in range(nx + 1):
        x = x0 + (x1 - x0) * i / nx
        for j in range(nt + 1):
            t = t0 + (t1 - t0) * j / nt
            verts.append(tuple(P(x, t, off)))
    for i in range(nx):
        for j in range(nt):
            a = i * (nt + 1) + j
            faces.append((a, a + 1, a + nt + 2, a + nt + 1))
    ob = mesh_object(name, verts, faces)
    if thick:
        s = ob.modifiers.new("Solid", "SOLIDIFY")
        s.thickness = thick
        s.offset = 1.0
    M.assign(ob, mat)
    return ob


def _frame_strip(name, b, off, width, mat, n=40):
    """A rubber/painted frame around a window: a band of quads from the window edge to `width` metres outside it."""
    dt = width / max(0.3, r_of((b["x0"] + b["x1"]) / 2)) * 180 / math.pi
    def loop(x0, x1, t0, t1):
        pts = []
        for i in range(n):
            pts.append((x0 + (x1 - x0) * i / n, t0))
        for i in range(n):
            pts.append((x1, t0 + (t1 - t0) * i / n))
        for i in range(n):
            pts.append((x1 - (x1 - x0) * i / n, t1))
        for i in range(n):
            pts.append((x0, t1 - (t1 - t0) * i / n))
        return pts
    inner = loop(b["x0"], b["x1"], b["t0"], b["t1"])
    outer = loop(b["x0"] - width, b["x1"] + width, b["t0"] - dt, b["t1"] + dt)
    verts, faces = [], []
    for (pi, po) in zip(inner, outer):
        verts.append(tuple(P(*pi, off)))
        verts.append(tuple(P(*po, off)))
    m = len(inner)
    for k in range(m):
        a, b2 = 2 * k, 2 * ((k + 1) % m)
        faces.append((a, b2, b2 + 1, a + 1))
    ob = mesh_object(name, verts, faces)
    M.assign(ob, mat)
    return ob


def windows(g, captain_glass=True):
    """Front + side windows (dark glass with a frame). Returns the captain's glass object (or None)."""
    out = {}
    for name, b in (("WS_FO", WS_FO), ("Side1", SIDE1), ("Side1_FO", SIDE1_FO)):
        _patch(name, b["x0"], b["x1"], b["t0"], b["t1"], 0.004, g["glass"])
        _frame_strip(name + "_Frame", b, 0.005, 0.035, g["frame"])
    # passenger windows: small rounded dark patches along both sides
    for side in (1, -1):
        for k in range(22):
            x = -4.2 - k * 0.5
            _patch(f"PaxWin{side}_{k}", x - 0.11, x + 0.11, side * 70 - 6, side * 70 + 6, 0.003, g["cabin"], nx=3, nt=3)
    _frame_strip("WS_Frame", WS, 0.005, 0.035, g["frame"])
    if captain_glass:
        out["glass"] = captain_screen(g)
    return out


def captain_screen(g, name="WS_Glass"):
    """The captain's windscreen as ONE object whose origin sits at the panel centre, so it can blow out (translate +
    tumble) as a rigid piece."""
    b = WS
    cx, ct = (b["x0"] + b["x1"]) / 2, (b["t0"] + b["t1"]) / 2
    c = P(cx, ct, 0.004)
    ob = _patch(name, b["x0"], b["x1"], b["t0"], b["t1"], 0.004, g["glass"], nx=10, nt=14, thick=0.022)
    me = ob.data
    for v in me.vertices:
        v.co -= c
    ob.location = c
    return ob


def bolt_ring(g, n=N_BOLTS, bad=None, parent=None, scale=1.0, name="Bolt"):
    """90 bolt heads (countersunk, flush) around the captain's windscreen edge, in order around the perimeter.
    bad = set of indices drawn red later (keyed by `mark_bad`). Returns the list of bolt objects in perimeter order."""
    b = WS
    inset = 0.028
    x0, x1 = b["x0"] + inset, b["x1"] - inset
    t0 = b["t0"] + inset / R0 * 180 / math.pi * 1.4
    t1 = b["t1"] - inset / R0 * 180 / math.pi * 1.4
    # perimeter in (x, θ) with real arc lengths so spacing is even
    def arclen(a, bb):
        return (P(*a) - P(*bb)).length
    path = []
    steps = 400
    corners = [(x0, t0), (x1, t0), (x1, t1), (x0, t1), (x0, t0)]
    for (pa, pb) in zip(corners, corners[1:]):
        for i in range(steps):
            u = i / steps
            path.append((pa[0] + (pb[0] - pa[0]) * u, pa[1] + (pb[1] - pa[1]) * u))
    path.append(corners[-1])
    cum = [0.0]
    for a, bb in zip(path, path[1:]):
        cum.append(cum[-1] + arclen(a, bb))
    total = cum[-1]
    obs = []
    k = 0
    for i in range(n):
        s = total * i / n
        while cum[k + 1] < s:
            k += 1
        u = (s - cum[k]) / max(1e-9, cum[k + 1] - cum[k])
        x = path[k][0] + (path[k + 1][0] - path[k][0]) * u
        t = path[k][1] + (path[k + 1][1] - path[k][1]) * u
        tx, tt, nn = frame_at(x, t)
        pos = P(x, t, 0.026)
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.0085 * scale, depth=0.004 * scale)
        ob = bpy.context.object
        ob.name = f"{name}{i:02d}"
        ob.matrix_world = Matrix((tx, tt, nn)).transposed().to_4x4()
        ob.location = pos
        # a slot across the head (A211 = countersunk, cross-recess; a simple cross reads at any size)
        core.smooth(ob, 30)
        M.assign(ob, g["bolt"])
        if parent is not None:
            mw = ob.matrix_world.copy()
            ob.parent = parent
            ob.matrix_world = mw
        obs.append(ob)
    return obs


def mark_bad(bolts, idx, frame, g, frames=1):
    """Switch bolt `idx` to the red 'too thin' material on `frame` (material slot swap, keyed with a scale pop)."""
    ob = bolts[idx]
    ob.data = ob.data.copy()
    ob.data.materials.clear()
    ob.data.materials.append(g["bolt"])
    ob.data.materials.append(g["bolt_bad"])
    for p in ob.data.polygons:
        p.material_index = 1
    # pop: hidden-normal copy swap by scale keys on a red twin is simpler → twin
    return ob


def bad_indices(n_bad=84, n=N_BOLTS, seed=5):
    """Which 84 of the 90 were the thin A211-8C (the other 6 were the too-short A211-7D). The report does not give
    positions, so we spread the six evenly and say nothing about where they were."""
    good = set(int(round(i * n / 6.0 + 7)) % n for i in range(6))
    return [i for i in range(n) if i not in good]


# ------------------------------------------------------------------------------------------------------ sky + clouds
def sky_world(top="#2F7FD8", mid="#7DB8EC", horizon="#DCEBF7", strength=1.0, light=0.55):
    sc = bpy.context.scene
    w = sc.world or bpy.data.worlds.new("World")
    sc.world = w
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].position = 0.0
    e[0].color = core.hex_lin(horizon)
    e[1].position = 0.55
    e[1].color = core.hex_lin(top)
    mm = e.new(0.16)
    mm.color = core.hex_lin(mid)
    nt.links.new(tc.outputs["Window"] if False else tc.outputs["Generated"], sep.inputs["Vector"])
    # Generated on the world = the view direction; Z is up (−1 … 1). Use max(z, 0).
    mx = nt.nodes.new("ShaderNodeMath")
    mx.operation = "MAXIMUM"
    mx.inputs[1].default_value = 0.0
    nt.links.new(sep.outputs["Z"], mx.inputs[0])
    nt.links.new(mx.outputs["Value"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
    # lighting from the sky: a calmer, slightly cooler fill (the camera still sees the full gradient)
    amb = nt.nodes.new("ShaderNodeBackground")
    amb.inputs["Color"].default_value = core.hex_lin("#9CC4EA")
    amb.inputs["Strength"].default_value = light
    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(amb.outputs["Background"], mix.inputs[1])
    nt.links.new(bg.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return w


def sun(energy=3.4, elev=48, az=210, color="#FFF4E2", angle=1.5):
    li = bpy.data.lights.new("Sun", "SUN")
    li.energy = energy
    li.color = core.hex_rgb(color)[:3] if len(core.hex_rgb(color)) >= 3 else (1, 1, 1)
    li.angle = math.radians(angle)
    ob = link(bpy.data.objects.new("Sun", li))
    ob.rotation_euler = (math.radians(90 - elev), 0, math.radians(az))
    return ob


def cyan_rim(target=(-2, 0.4, 1.0), loc=(-7, -6.0, 4.5), watts=700, size=3.0):
    rim = studio_rig.area_light("Rim", loc, target, size=size, watts=watts, color="#38BDF8", spread_deg=60)
    rim.visible_camera = False
    return rim


def _blob_cloud(name, center, size, seed, mat, puffs=9, flat=0.55):
    rnd = random.Random(seed)
    obs = []
    for k in range(puffs):
        r = size * rnd.uniform(0.35, 0.62)
        off = Vector((rnd.uniform(-1, 1) * size * 0.9, rnd.uniform(-1, 1) * size * 0.5, rnd.uniform(-0.2, 0.5) * size * flat))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=r, location=Vector(center) + off)
        ob = bpy.context.object
        ob.scale = (1.0, 1.0, flat + rnd.uniform(0, 0.25))
        core.smooth(ob, 60)
        M.assign(ob, mat)
        ob.name = f"{name}_{k}"
        obs.append(ob)
    # one empty parent per cloud so it can be moved as a whole
    par = core.empty(name, center)
    for ob in obs:
        mw = ob.matrix_world.copy()
        ob.parent = par
        ob.matrix_world = mw
    for ob in obs:
        ob.visible_shadow = False
    return par


def cloud_field(g, n=26, seed=3, x_range=(-60, 40), y_range=(-30, 30), z_range=(-12, -4), size=(2.5, 6.0)):
    rnd = random.Random(seed)
    pars = []
    for k in range(n):
        c = (rnd.uniform(*x_range), rnd.uniform(*y_range), rnd.uniform(*z_range))
        pars.append(_blob_cloud(f"Cloud{k}", c, rnd.uniform(*size), seed * 100 + k, g["cloud"]))
    return pars


def cloud_deck(z=-30.0, size=600.0):
    """The cloud tops far below: a huge plane with soft white/blue-grey noise (cheap; reads as a sea of cloud)."""
    me = bpy.data.meshes.new("CloudDeck")
    s = size / 2
    me.from_pydata([(-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z)], [], [(0, 1, 2, 3)])
    ob = link(bpy.data.objects.new("CloudDeck", me))
    m = bpy.data.materials.new("cloud_deck")
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value = 0.95
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.035
    nz.inputs["Detail"].default_value = 6.0
    nz.inputs["Roughness"].default_value = 0.6
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.42
    ramp.color_ramp.elements[0].color = core.hex_lin("#9FB6CF")
    ramp.color_ramp.elements[1].position = 0.62
    ramp.color_ramp.elements[1].color = core.hex_lin("#F6F8FB")
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.6
    nt.links.new(nz.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    ob.data.materials.append(m)
    ob.visible_shadow = False
    return ob


def fly(objs, f0, f1, dx):
    """Move cloud parents by dx metres along X over f0..f1 at constant speed (the jet flies past them = constant
    rate, so linear is right here)."""
    for ob in objs:
        x0 = ob.location.x
        ob.location.x = x0
        ob.keyframe_insert("location", index=0, frame=f0)
        ob.location.x = x0 + dx
        ob.keyframe_insert("location", index=0, frame=f1)
        ad = ob.animation_data
        if ad and ad.action:
            for fc in getattr(ad.action, "fcurves", []):
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
    return objs


# ------------------------------------------------------------------------------------------------------ the scene
def sky_scene(hole=False, captain_glass=True, clouds=True, deck=True, seed=3, exposure=-0.55, rim=None):
    g = mats()
    core.set_color("neutral", exposure=exposure)
    sky_world()
    sun()
    cyan_rim(**(rim or {}))
    fus = fuselage(g, hole=hole)
    w = windows(g, captain_glass=captain_glass)
    cl = cloud_field(g, seed=seed) if clouds else []
    dk = cloud_deck() if deck else None
    return dict(g=g, fuselage=fus, glass=w.get("glass"), clouds=cl, deck=dk)


# ------------------------------------------------------------------------------------------------------ the captain
def captain(name="Captain", seed=21, shirt="#C8D2DE"):
    from blender_engine.human import Human
    h = Human(name, gender=1.0, age=0.72, muscle=0.5, weight=0.55, height=0.55, seed=seed, skin="skin_light",
              hair="short", hair_color="#4A3A2C",
              outfit=dict(shirt=shirt, top="longsleeve", neck="crew", pants="#1D2433", shoes="#16181C"))
    return h


def place_out_of_window(h, frac=1.0):
    """Lay the captain's body OUT of the windscreen opening: hips in the opening, torso along the top of the nose
    toward the tail, his front facing up and out (the airflow pins him back against the fuselage). frac 0 → 1 = how
    far out (0 = upright in his seat, for the blowout shot's start). Returns the armature's rest matrix."""
    b = WS
    cx, ct = (b["x0"] + b["x1"]) / 2 - 0.05, (b["t0"] + b["t1"]) / 2 + 2
    hole_c = P(cx, ct, -0.16)          # the waist sits at the frame edge; hips and legs are INSIDE
    tx, tt, n = frame_at(cx, ct)
    # body up axis: back along the skin toward the tail, bent up over the top
    up = (-tx * 0.92 + n * 0.25 - tt * 0.12).normalized()
    front = (n - up * n.dot(up)).normalized()
    side = up.cross(front).normalized()          # char +X
    # char axes: X = side, −Y = front, Z = up
    R = Matrix((side, -front, up)).transposed()
    pelvis = Vector(h.joints["joint-pelvis"])
    M_ = R.to_4x4()
    M_.translation = hole_c - R @ pelvis
    return M_


# arms thrown back by the airflow (body-up = toward the tail, so "up" arms stream behind him)
FLAIL_A = {"upperarm_l": (0.62, -0.10, 0.78), "lowerarm_l": (0.55, -0.12, 0.83), "hand_l": (0.5, -0.1, 0.86),
           "upperarm_r": (0.38, 0.18, 0.9), "lowerarm_r": (0.3, 0.25, 0.92), "hand_r": (0.25, 0.2, 0.95),
           "curl": 0.25, "spread": 0.6, "head": [("X", -8), ("Z", 6)], "spine_03": [("X", -6)]}
FLAIL_B = {"upperarm_l": (0.40, 0.15, 0.9), "lowerarm_l": (0.34, 0.22, 0.91), "hand_l": (0.3, 0.2, 0.93),
           "upperarm_r": (0.6, -0.08, 0.8), "lowerarm_r": (0.52, -0.1, 0.85), "hand_r": (0.48, -0.08, 0.87),
           "curl": 0.3, "spread": 0.6, "head": [("X", -6), ("Z", -5)], "spine_03": [("X", -7)]}


# legs stay INSIDE the cockpit: from the hips they go back (char +Y = into the hull) and down, knees bent
LEGS_IN = {"thigh_l": (0.10, -0.93, -0.33), "thigh_r": (0.02, -0.95, -0.28),
           "calf_l": (0.06, -0.86, -0.45), "calf_r": (0.0, -0.84, -0.5),
           "foot_l": (0.0, 0.6, -0.3), "foot_r": (0.0, 0.6, -0.3)}


def with_legs(pose):
    from blender_engine.human import POSES
    d = dict(POSES[pose]) if isinstance(pose, str) else dict(pose)
    d.update(LEGS_IN)
    return d


# ------------------------------------------------------------------------------------------------- more scenes
def night_scene(exposure=-1.0):
    """The hangar at night: dark gradient world, one warm work lamp from the front-left, a cool rim behind.
    The nose sits on its nose gear on a dark floor (we only ever frame the cockpit area)."""
    g = mats()
    core.set_color("neutral", exposure=exposure)
    sky_world(top="#0A1020", mid="#0E1626", horizon="#151C2A", strength=1.0, light=0.08)
    fus = fuselage(g)
    windows(g, captain_glass=False)
    lamp = studio_rig.area_light("WorkLamp", (1.6, 4.2, 2.6), P(-1.9, 22), size=1.0, watts=520, temp=3400,
                                 spread_deg=70)
    work_lamp_prop(Vector((1.75, 4.4, 2.75)), P(-1.9, 22))
    rim = studio_rig.area_light("Rim", (-6, -3, 3.5), P(-2.0, 0), size=3.0, watts=900, color="#38BDF8", spread_deg=60)
    rim.visible_camera = False
    fill = studio_rig.area_light("Fill", (2.5, 6.0, 0.2), P(-2.0, 30), size=3.0, watts=120, temp=6500)
    fill.visible_camera = False
    floor(g, z=-2.9, mat_col="#15181D")
    return dict(g=g, fuselage=fus)


def floor(g, z, mat_col="#2A2E35", size=200.0, name="Floor"):
    me = bpy.data.meshes.new(name)
    s = size / 2
    me.from_pydata([(-s, -s, z), (s, -s, z), (s, s, z), (-s, s, z)], [], [(0, 1, 2, 3)])
    ob = link(bpy.data.objects.new(name, me))
    M.assign(ob, M.plastic(name + "_mat", mat_col, roughness=0.6, coat=0.1))
    return ob


def runway(z=-2.75):
    """Southampton's runway seen low: asphalt with a white centre line and edge lines, grass both sides."""
    obs = []
    asph = M.plastic("asphalt", "#3A3D42", roughness=0.85, coat=0.0, spec=0.3)
    grass = M.plastic("grass", "#5E8A3A", roughness=0.9, coat=0.0, spec=0.2)
    white = M.plastic("paint_white", "#E8EBEE", roughness=0.6, coat=0.0)
    def quad(name, x0, x1, y0, y1, zz, mat):
        me = bpy.data.meshes.new(name)
        me.from_pydata([(x0, y0, zz), (x1, y0, zz), (x1, y1, zz), (x0, y1, zz)], [], [(0, 1, 2, 3)])
        ob = link(bpy.data.objects.new(name, me))
        M.assign(ob, mat)
        obs.append(ob)
        return ob
    quad("Grass", -400, 400, -400, 400, z - 0.02, grass)
    quad("Runway", -400, 400, -11, 11, z, asph)
    for k in range(-40, 40):
        quad(f"CL{k}", k * 9.0, k * 9.0 + 5.0, -0.25, 0.25, z + 0.004, white)
    quad("EdgeL", -400, 400, 10.2, 10.6, z + 0.004, white)
    quad("EdgeR", -400, 400, -10.6, -10.2, z + 0.004, white)
    return obs


def nose_gear(g, x=-2.4, z_ground=-2.75):
    """Nose gear: a strut down from the belly with twin wheels."""
    zb = zc_of(x) - r_of(x) + 0.05
    strut = M.plastic("gear_grey", "#9AA1AA", roughness=0.35, coat=0.2)
    tyre = M.rubber()
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.07, depth=zb - z_ground - 0.3,
                                        location=(x, 0, (zb + z_ground + 0.3) / 2))
    M.assign(bpy.context.object, strut)
    for side in (1, -1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=0.3, depth=0.2, location=(x, side * 0.17, z_ground + 0.3),
                                            rotation=(math.pi / 2, 0, 0))
        w = bpy.context.object
        core.bevel(w, 0.03, 3)
        core.smooth(w, 40)
        M.assign(w, tyre)


def inner_shell(g, hole=True):
    """The cockpit from INSIDE: a dark lining just inside the skin (so the inside never shows the outside paint),
    with the same window openings."""
    xs, ts = _stations(), _thetas()
    nt = len(ts)
    verts, faces = [], []
    for x in xs:
        for t in ts:
            verts.append(tuple(P(x, t, -0.07)))
    for i in range(len(xs) - 1):
        for j in range(nt):
            j2 = (j + 1) % nt
            xm = (xs[i] + xs[i + 1]) / 2
            tm = (ts[j] + (ts[j2] if j2 else ts[j2] + 360)) / 2
            if in_box(xm, tm, WS) and hole:
                continue
            if in_box(xm, tm, WS_FO) or in_box(xm, tm, SIDE1) or in_box(xm, tm, SIDE1_FO):
                continue
            a, b = i * nt + j, i * nt + j2
            faces.append((a, a + nt, b + nt, b))
    ob = mesh_object("Lining", verts, faces)
    M.assign(ob, g["inner"])
    return ob


def cockpit(g):
    """A simple 1990 airliner cockpit: glare shield + instrument panel with lit dials, two control columns with
    yokes, two seats, the floor. Positions in metres inside the nose. Returns dict incl. the captain's yoke."""
    out = {}
    zf = -0.95                      # cockpit floor
    floor(g, zf, "#23272E", size=6.0, name="CockpitFloor").location.x = -2.5
    panel_m = M.plastic("panel", "#2A2F37", roughness=0.55, coat=0.1)
    dial_m = M.emissive("dial", "#9FE7FF", strength=1.2, base="#203040")
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-1.55, 0, -0.05))
    pan = bpy.context.object
    pan.name = "InstrumentPanel"
    pan.scale = (0.12, 1.5, 0.7)
    pan.rotation_euler = (0, math.radians(-12), 0)
    core.bevel(pan, 0.02, 2)
    M.assign(pan, panel_m)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-1.62, 0, 0.33))
    gl = bpy.context.object
    gl.name = "GlareShield"
    gl.scale = (0.35, 1.6, 0.08)
    core.bevel(gl, 0.02, 2)
    M.assign(gl, panel_m)
    rnd = random.Random(4)
    for side in (1, -1):
        for k in range(6):
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.045, depth=0.01,
                                                location=(-1.618, side * (0.25 + (k % 3) * 0.13), 0.08 - (k // 3) * 0.13),
                                                rotation=(0, math.radians(90 - 12), 0))
            M.assign(bpy.context.object, dial_m)
    col_m = M.plastic("column", "#3A3F47", roughness=0.4, coat=0.2)
    yoke_m = M.plastic("yoke", "#1D2026", roughness=0.35, coat=0.3)
    for side, key in ((1, "yoke_cpt"), (-1, "yoke_fo")):
        y = side * 0.45
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.035, depth=0.75, location=(-1.75, y, zf + 0.37),
                                            rotation=(0, math.radians(-10), 0))
        M.assign(bpy.context.object, col_m)
        bpy.context.object.name = key.replace("yoke", "column")
        out[key.replace("yoke", "column")] = bpy.context.object
        bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.022, location=(-1.82, y, zf + 0.76),
                                         rotation=(0, math.radians(90 - 10), 0))
        yk = bpy.context.object
        yk.name = key
        M.assign(yk, yoke_m)
        out[key] = yk
        # seat
        seat_m = M.plastic("seat", "#3A4656", roughness=0.7, coat=0.0)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-2.55, y, zf + 0.45))
        st = bpy.context.object
        st.scale = (0.5, 0.5, 0.12)
        core.bevel(st, 0.04, 3)
        M.assign(st, seat_m)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-2.82, y, zf + 0.85))
        bk = bpy.context.object
        bk.scale = (0.12, 0.5, 0.8)
        bk.rotation_euler = (0, math.radians(-12), 0)
        core.bevel(bk, 0.04, 3)
        M.assign(bk, seat_m)
    return out


def place_seated(h):
    """Upright in the captain's seat (before the blowout)."""
    pelvis = Vector(h.joints["joint-pelvis"])
    R = Matrix(((0, -1, 0), (1, 0, 0), (0, 0, 1)))      # char −Y (front) → world +X (forward)
    M_ = R.to_4x4()
    M_.translation = Vector((-2.55, 0.45, -0.95 + 0.55)) - R @ pelvis
    return M_


def blend_mats(A, B, t):
    la, ra, _ = A.decompose()
    lb, rb, _ = B.decompose()
    return Matrix.LocRotScale(la.lerp(lb, t), ra.slerp(rb, t), None)


def key_body(h, keys):
    """Animate the whole person's placement: keys = [(frame, matrix, ease)] baked per frame."""
    from blender_engine.camera_and_motion import ease
    ob = h.arm
    ob.rotation_mode = "QUATERNION"
    keys = sorted(keys, key=lambda k: k[0])
    for (fa, ma, _), (fb, mb, e) in zip(keys, keys[1:]):
        for f in range(int(fa), int(fb) + 1):
            m = blend_mats(ma, mb, ease(e, (f - fa) / max(1, fb - fa)))
            l, r, _ = m.decompose()
            ob.location = l
            ob.rotation_quaternion = r
            ob.keyframe_insert("location", frame=f)
            ob.keyframe_insert("rotation_quaternion", frame=f)


def bone_world(h, bone, frame, end="head"):
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()
    pb = h.arm.pose.bones[bone]
    return h.arm.matrix_world @ (pb.head if end == "head" else pb.tail)


def fog_puff(center, f0, frames=24, r1=1.4, name="Fog"):
    """Decompression fog: the cabin air's moisture condenses for a moment as the pressure drops — a white puff that
    blooms out of the opening and thins away."""
    m = bpy.data.materials.new(name + "_mat")
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    vol = nt.nodes.new("ShaderNodeVolumePrincipled")
    vol.inputs["Color"].default_value = (1, 1, 1, 1)
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])
    dens = vol.inputs["Density"]
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=center)
    ob = bpy.context.object
    ob.name = name
    ob.data.materials.append(m)
    from blender_engine.camera_and_motion import ease
    for f in range(f0 - 1, f0 + frames + 1):
        t = max(0.0, (f - f0) / frames)
        s = 0.001 if f < f0 else 0.2 + r1 * ease("outCubic", t)
        ob.scale = (s * 1.6, s, s)
        ob.keyframe_insert("scale", frame=f)
        dens.default_value = 0.0 if f < f0 else 2.2 * (1 - ease("inCubic", t))
        dens.keyframe_insert("default_value", frame=f)
        ob.location = Vector(center) + Vector((-3.0 * t, 0, 0.3 * t))
        ob.keyframe_insert("location", frame=f)
    return ob


def move_yoke(ck, at, zf=-0.95):
    """Put the captain's yoke at `at` (e.g. his knees) with its column standing from the floor to it."""
    yk, col = ck["yoke_cpt"], ck["column_cpt"]
    yk.location = at
    base = Vector((at.x + 0.12, at.y, zf))
    d = Vector(at) - base
    col.location = base + d / 2
    col.scale = (1, 1, d.length / 0.75)
    col.rotation_euler = d.to_track_quat("Z", "Y").to_euler()


def interior_light(power=180):
    li = studio_rig.area_light("CabinFill", (-3.4, -0.3, 0.4), (-1.8, 0.4, 0.0), size=1.2, watts=power, temp=5200,
                               spread_deg=120)
    li.visible_camera = False
    return li


def work_lamp_prop(head, aim, floor_z=-2.9):
    """A hangar work light on a tripod stand (so the light has a visible source)."""
    stand = M.plastic("stand", "#2B2F36", roughness=0.4, coat=0.2)
    hot = M.emissive("lamp_face", "#FFD9A0", strength=6.0)
    h = Vector(head)
    d = (Vector(aim) - h).normalized()
    bpy.ops.mesh.primitive_cube_add(size=1, location=h)
    box = bpy.context.object
    box.scale = (0.32, 0.22, 0.22)
    box.rotation_euler = d.to_track_quat("X", "Z").to_euler()
    core.bevel(box, 0.02, 2)
    M.assign(box, stand)
    bpy.ops.mesh.primitive_plane_add(size=1, location=h + d * 0.165)
    face = bpy.context.object
    face.scale = (0.2, 0.2, 1)
    face.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    M.assign(face, hot)
    top = h - Vector((0, 0, 0.12))
    bot = Vector((h.x, h.y, floor_z))
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.025, depth=(top - bot).length, location=(top + bot) / 2)
    M.assign(bpy.context.object, stand)
    for k in range(3):
        a = k * 2 * math.pi / 3
        foot = bot + Vector((math.cos(a) * 0.5, math.sin(a) * 0.5, 0))
        mid = bot + Vector((0, 0, 0.6))
        v = foot - mid
        bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.02, depth=v.length, location=(foot + mid) / 2)
        leg = bpy.context.object
        leg.rotation_euler = v.to_track_quat("Z", "Y").to_euler()
        M.assign(leg, stand)
