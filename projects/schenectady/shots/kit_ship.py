"""Shared kit for the Schenectady video: the T2 tanker (1:50), the outfitting pier, night water, far shipyard.

Real ship (T2-SE-A1): 152 m long, 20.7 m beam, ~12.5 m deep, midship bridge house, aft engine house + funnel, low
tanker deck with pipes and a raised catwalk. Wartime grey hull, red-oxide deck, red bottom paint, black boot-top.
Scale 1:50 → L 3.05, beam 0.41, depth 0.25 (light ship after trials: draft ~0.10, freeboard ~0.15).

The hull is built as TWO halves that share one jagged fracture line (x = SPLIT + jag(s)), so whole = halves together,
broken = halves rotated about a hinge on the BOTTOM plates (the bottom held; the middle rose, both ends dipped).
"""
from __future__ import annotations

import math
import sys
from pathlib import Path

import bpy
from mathutils import Vector

from blender_engine import core
from blender_engine import materials as M
from blender_engine import studio_rig
from blender_engine.core import link, mesh_object

L, B, DRAFT, FREE = 3.05, 0.41, 0.10, 0.15
Z0, Z1 = -DRAFT, FREE                  # keel, deck
SPLIT = -0.10                          # fracture station (just aft of the midship house)
NX_HALF = 70                           # stations per half
P_DECK, P_SIDE, P_BILGE, P_BOT = 10, 10, 8, 6


# ------------------------------------------------------------------------------------------------------- materials
def mats():
    g = {}
    def paint(name, col, rough=0.55, coat=0.05):
        return bpy.data.materials.get(name) or M.plastic(name, col, roughness=rough, coat=coat, spec=0.45)
    g["hull"] = paint("t2_hull_grey", "#4E5661", rough=0.5)
    _plate_seams(g["hull"], "#4E5661", "#434A54")
    g["boot"] = paint("t2_boot_black", "#1C1F24")
    g["bottom"] = paint("t2_bottom_red", "#8C2F27")
    g["deck"] = paint("t2_deck_red", "#6A3426", rough=0.7)
    g["house"] = paint("t2_house_buff", "#9C988E")
    g["dark"] = paint("t2_dark_metal", "#2B3036", rough=0.45)
    g["funnel"] = paint("t2_funnel", "#3A3F46")
    g["cap"] = bpy.data.materials.get("cap_cyan") or M.flat_cap("cap_cyan", "cap_cyan", glow=0.25)
    g["window"] = bpy.data.materials.get("t2_window") or M.emissive("t2_window", "#FFC56B", strength=5.0)
    g["lamp"] = bpy.data.materials.get("dock_lamp") or M.emissive("dock_lamp", "#FFB45A", strength=14.0)
    g["crack"] = bpy.data.materials.get("crack_hot") or M.emissive("crack_hot", "#FFD6A0", strength=10.0)
    g["pier"] = paint("pier_concrete", "#5E6064", rough=0.85)
    g["wood"] = paint("pier_wood", "#4A3A2E", rough=0.8)
    g["rope"] = paint("rope", "#B9A684", rough=0.9)
    g["far"] = paint("far_silhouette", "#151A22", rough=0.9)
    g["farwin"] = bpy.data.materials.get("far_window") or M.emissive("far_window", "#FFB86A", strength=3.0)
    return g


def _plate_seams(mat, col, seam, plate_len=0.2, strake=0.05):
    """Faint plate seams on the hull paint (Brick texture in object X/Z): ~10 m plates in ~2.5 m strakes."""
    nt = mat.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    if any(n.type == "TEX_BRICK" for n in nt.nodes):
        return
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (math.pi / 2, 0, 0)       # object (x, z) → texture (u, v)
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.offset = 0.5
    br.inputs["Color1"].default_value = core.hex_lin(col)
    br.inputs["Color2"].default_value = core.hex_lin(col)
    br.inputs["Mortar"].default_value = core.hex_lin(seam)
    br.inputs["Scale"].default_value = 1.0
    br.inputs["Mortar Size"].default_value = 0.001
    br.inputs["Mortar Smooth"].default_value = 0.3
    br.inputs["Brick Width"].default_value = plate_len
    br.inputs["Row Height"].default_value = strake
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], b.inputs["Base Color"])


# ---------------------------------------------------------------------------------------------------------- hull
def half_beam(x, z):
    """Plan width at (x, z): parallel middle body, a raked fine bow, a rounded cruiser stern."""
    rake = 0.35
    xe = x + rake * (z - Z0)                   # bow stem rakes forward toward the deck
    bow0, bow1 = L / 2 - 0.62, L / 2 + rake * (FREE - Z0) * 0.0 - 0.02
    u = (xe - bow0) / (L / 2 - bow0)
    if u > 0:
        return B / 2 * max(0.0, 1 - u ** 1.9) ** 0.62
    st0 = -L / 2 + 0.34
    v = (st0 - x) / 0.34
    if v > 0:
        zr = (z - Z0) / (Z1 - Z0)
        return B / 2 * max(0.0, 1 - v ** 2.2) ** (0.45 + 0.4 * (1 - zr))
    return B / 2


def keel_z(x):
    """The bottom rises at the forefoot and in the stern run."""
    z = Z0
    if x > L / 2 - 0.25:
        z += 0.06 * ((x - (L / 2 - 0.25)) / 0.25) ** 2
    if x < -L / 2 + 0.45:
        z += 0.085 * ((-L / 2 + 0.45 - x) / 0.45) ** 1.6
    return z


def loop_pts(x):
    """Closed section loop: deck centre → starboard deck edge → side → bilge → bottom centre → port … → deck centre."""
    zb = keel_z(x)
    pts = []
    hb_d = half_beam(x, Z1)
    for i in range(P_DECK):
        pts.append((hb_d * i / P_DECK, Z1))
    rb = 0.045
    for i in range(P_SIDE):
        z = Z1 - (Z1 - (zb + rb)) * i / P_SIDE
        pts.append((half_beam(x, z), z))
    hb_b = half_beam(x, zb + rb)
    r = min(rb, hb_b * 0.8)
    for i in range(P_BILGE):
        a = -math.pi / 2 * i / P_BILGE
        pts.append(((hb_b - r) + r * math.cos(a), (zb + r) + r * math.sin(a)))
    for i in range(P_BOT):
        pts.append(((hb_b - r) * (1 - i / P_BOT), zb))
    right = pts
    left = [(-y, z) for (y, z) in reversed(right[1:])]
    return right + [(0.0, zb)] + left


NP = len(loop_pts(0.0))


def jag(s):
    """The fracture line's zig-zag (s = 0..1 around the section)."""
    return 0.018 * (math.sin(37 * s * 2 * math.pi / 7) * 0.6 + 0.5 * math.sin(91 * s + 1.0) + 0.35 * math.sin(173 * s + 2.0))


def _half(name, fore: bool, g):
    xs = [SPLIT + (L / 2 - SPLIT) * k / NX_HALF for k in range(NX_HALF + 1)] if fore else \
         [-L / 2 + (SPLIT + L / 2) * k / NX_HALF for k in range(NX_HALF + 1)]
    verts, faces, mi = [], [], []
    rings = []
    for k, x in enumerate(xs):
        pts = loop_pts(x)
        edge = (k == 0) if fore else (k == NX_HALF)
        near = (k if fore else NX_HALF - k)
        ring = []
        for j, (y, z) in enumerate(pts):
            xx = x
            if near <= 2:                       # the fracture station and a blend into it
                xx = x + jag(j / NP) * (1.0 if near == 0 else (0.45 if near == 1 else 0.15))
            verts.append((xx, y, z))
            ring.append(len(verts) - 1)
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for j in range(NP):
            f = (a[j], a[(j + 1) % NP], b[(j + 1) % NP], b[j])
            faces.append(f)
            zc = sum(verts[i][2] for i in f) / 4
            on_deck = all(abs(verts[i][2] - Z1) < 1e-6 for i in f)
            mi.append(3 if on_deck else (2 if zc < -0.02 else (1 if zc < 0.012 else 0)))
    # end caps: the fracture cap (red cross-section) and the bow/stern closure
    for ring, is_split in ((rings[0], fore), (rings[-1], not fore)):
        c = sum((Vector(verts[i]) for i in ring), Vector()) / len(ring)
        verts.append(tuple(c))
        ci = len(verts) - 1
        for j in range(NP):
            faces.append((ring[j], ring[(j + 1) % NP], ci))
            mi.append(4 if is_split else 0)
    ob = mesh_object(name, verts, faces)
    for m in (g["hull"], g["boot"], g["bottom"], g["deck"], g["cap"]):
        ob.data.materials.append(m)
    for p, m in zip(ob.data.polygons, mi):
        p.material_index = m
        p.use_smooth = m != 3
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(ob.data)
    bm.free()
    core.smooth(ob, 40)
    return ob


def box(name, size, loc, mat, bev=0.004):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = size
    bpy.ops.object.transform_apply(scale=True)
    M.assign(ob, mat)
    if bev:
        core.bevel(ob, width=bev, segments=2)
    return ob


def cyl(name, r, depth, loc, mat, rot=(0, 0, 0), verts=24):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    ob = bpy.context.active_object
    ob.name = name
    M.assign(ob, mat)
    core.smooth(ob, 40)
    return ob


def _house_mats(g):
    if "porthole_lit" not in g:
        g["porthole_lit"] = bpy.data.materials.get("t2_porthole_lit") or M.emissive("t2_porthole_lit", "#FFC56B", strength=3.0)
        g["porthole_dark"] = bpy.data.materials.get("t2_porthole_dark") or M.plastic("t2_porthole_dark", "#151A20", roughness=0.15, coat=0.6, spec=0.6)
        g["wheel_win"] = bpy.data.materials.get("t2_wheel_win") or M.emissive("t2_wheel_win", "#FFCF85", strength=2.2)
        g["house_lip"] = bpy.data.materials.get("t2_house_lip") or M.plastic("t2_house_lip", "#7E7A72", roughness=0.6, coat=0.05, spec=0.4)
        g["boat_cover"] = bpy.data.materials.get("t2_boat_cover") or M.plastic("t2_boat_cover", "#5D6A5E", roughness=0.8, coat=0.0, spec=0.3)
        g["boat"] = bpy.data.materials.get("t2_lifeboat") or M.plastic("t2_lifeboat", "#CFC9BC", roughness=0.5, coat=0.1, spec=0.4)


def _porthole(name, x, y, z, side_axis, mat, r=0.0042):
    """A small round window set into a wall: side_axis 'y' = on a side wall, 'x' = on the front wall."""
    rot = (math.pi / 2, 0, 0) if side_axis == "y" else (0, math.pi / 2, 0)
    return cyl(name, r, 0.003, (x, y, z), mat, rot=rot, verts=14)


def _house(g, name, front, tiers, wings, boats_at):
    """A T2 deckhouse: tiers FLUSH at the front (a real ship's house is a tall flat-fronted block; the decks step back
    only aft), thin roof lips, rows of round portholes (a few lit, most dark — wartime), a wheelhouse with a band of
    square windows across its front, bridge wings out to the ship's sides, and a lifeboat on davits each side."""
    _house_mats(g)
    obs, z = [], Z1
    for t, (lx, ly, h) in enumerate(tiers):
        cx = front - lx / 2
        obs.append(box(f"{name}{t}", (lx, ly, h), (cx, 0, z + h / 2), g["house"], bev=0.002))
        obs.append(box(f"{name}Lip{t}", (lx + 0.008, ly + 0.008, 0.004), (cx, 0, z + h + 0.002), g["house_lip"], bev=0.001))
        top_tier = t == len(tiers) - 1 and wings
        if top_tier:                                      # wheelhouse: a band of windows across the front + sides
            nw = 7
            for k in range(nw):
                wy = -ly / 2 + ly * (k + 0.5) / nw
                obs.append(box(f"{name}WhWin{k}", (0.002, ly / nw * 0.72, h * 0.34), (front + 0.0012, wy, z + h * 0.62),
                               g["wheel_win"], bev=0))
            for side in (-1, 1):
                for k in range(3):
                    obs.append(box(f"{name}WhSide{side}{k}", (0.016, 0.002, h * 0.30),
                                   (front - 0.02 - k * 0.035, side * (ly / 2 + 0.0012), z + h * 0.62), g["wheel_win"], bev=0))
        else:                                             # portholes along both sides and across the front
            zc = z + h * 0.55
            n = int(lx / 0.032)
            for side in (-1, 1):
                for k in range(n):
                    x = front - lx + lx * (k + 0.5) / n
                    lit = (k * 7 + t * 3 + (side > 0)) % 5 in (0, 3)
                    obs.append(_porthole(f"{name}Port{t}{side}{k}", x, side * (ly / 2 + 0.0012), zc, "y",
                                         g["porthole_lit" if lit else "porthole_dark"]))
            m = int(ly / 0.034)
            for k in range(m):
                y = -ly / 2 + ly * (k + 0.5) / m
                lit = (k * 5 + t) % 4 == 1
                obs.append(_porthole(f"{name}PortF{t}{k}", front + 0.0012, y, zc, "x",
                                     g["porthole_lit" if lit else "porthole_dark"]))
        if wings and t == len(tiers) - 2:                 # bridge wings at the wheelhouse floor, out to the ship's sides
            zw = z + h + 0.004
            obs.append(box(f"{name}Wings", (0.045, B - 0.01, 0.005), (front - 0.0225, 0, zw), g["house_lip"], bev=0.001))
            for side in (-1, 1):
                obs.append(box(f"{name}WingRail{side}", (0.045, 0.0015, 0.018), (front - 0.0225, side * (B / 2 - 0.006), zw + 0.011),
                               g["house_lip"], bev=0))
                obs.append(box(f"{name}WingRailF{side}", (0.0015, (B - 0.01) / 2 - tiers[-1][1] / 2, 0.018),
                               (front, side * ((B - 0.01) / 4 + tiers[-1][1] / 4), zw + 0.011), g["house_lip"], bev=0))
        z += h + 0.004
    # signal mast on the top roof
    lx, ly, h = tiers[-1]
    if wings:
        obs.append(cyl(f"{name}Mast", 0.0028, 0.10, (front - lx * 0.4, 0, z + 0.05), g["dark"], verts=10))
        obs.append(cyl(f"{name}Yard", 0.0018, 0.08, (front - lx * 0.4, 0, z + 0.075), g["dark"], rot=(math.pi / 2, 0, 0), verts=8))
    # one lifeboat each side, hung on two davits beside the second tier
    zb = Z1 + tiers[0][2] + 0.004 + 0.022
    for side in (-1, 1):
        y = side * (tiers[1][1] / 2 + 0.03)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(boats_at, y, zb), segments=24, ring_count=12)
        boat = bpy.context.active_object
        boat.name = f"{name}Boat{side}"
        boat.scale = (0.072, 0.022, 0.018)
        bpy.ops.object.transform_apply(scale=True)
        me = boat.data                                  # keep only the bottom half → an open boat hull, not a blimp
        import bmesh
        bm = bmesh.new()
        bm.from_mesh(me)
        zc = sum(v.co.z for v in bm.verts) / len(bm.verts)      # (this bpy bakes the add-location into the mesh)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > zc + 0.0005], context="VERTS")
        bm.to_mesh(me)
        bm.free()
        boat.location.z += 0.006
        boat.data.update()
        M.assign(boat, g["boat"])
        core.smooth(boat, 40)
        obs.append(boat)
        obs.append(box(f"{name}BoatCover{side}", (0.12, 0.034, 0.003), (boats_at, y, zb + 0.0075), g["boat_cover"], bev=0.001))
        for dx in (-0.05, 0.05):
            obs.append(box(f"{name}Davit{side}{dx>0}", (0.003, 0.003, 0.045), (boats_at + dx, y - side * 0.012, zb + 0.004),
                           g["dark"], bev=0))
            obs.append(box(f"{name}DavitArm{side}{dx>0}", (0.003, 0.022, 0.003), (boats_at + dx, y - side * 0.002, zb + 0.026),
                           g["dark"], bev=0))
    return obs



def _deck_kit(g, fore: bool):
    """Pipes, catwalk, hatches, houses, masts that sit on one half (split into fore/aft so nothing crosses the crack)."""
    obs = []
    x0, x1 = (SPLIT + 0.03, L / 2 - 0.2) if fore else (-L / 2 + 0.12, SPLIT - 0.03)
    xm, ln = (x0 + x1) / 2, (x1 - x0)
    for k, y in enumerate((-0.07, -0.035, 0.035, 0.07)):           # cargo pipe runs
        obs.append(cyl(f"Pipe_{'F' if fore else 'A'}{k}", 0.0055, ln, (xm, y, Z1 + 0.008), g["dark"],
                       rot=(0, math.pi / 2, 0), verts=12))
    obs.append(box(f"Catwalk_{'F' if fore else 'A'}", (ln, 0.03, 0.006), (xm, 0, Z1 + 0.045), g["dark"], bev=0.001))
    n = int(ln / 0.16)
    for k in range(n + 1):                                            # catwalk posts + tank hatches
        x = x0 + ln * k / max(1, n)
        obs.append(box(f"Post_{'F' if fore else 'A'}{k}", (0.004, 0.004, 0.042), (x, 0, Z1 + 0.021), g["dark"], bev=0))
        if 0 < k < n:
            for y in (-0.12, 0.12):
                obs.append(cyl(f"Hatch_{'F' if fore else 'A'}{k}{y>0}", 0.014, 0.012, (x + 0.05, y, Z1 + 0.006),
                               g["dark"], verts=16))
    if fore:
        hx = SPLIT + 0.30                                             # midship (bridge) house
        obs += _house(g, "Bridge", front=hx + 0.15, tiers=((0.30, 0.34, 0.050), (0.24, 0.30, 0.048), (0.13, 0.24, 0.042)),
                      wings=True, boats_at=hx - 0.04)
        obs.append(cyl("Foremast", 0.006, 0.42, (L / 2 - 0.45, 0, Z1 + 0.21), g["dark"], verts=12))
        obs.append(cyl("ForeYard", 0.003, 0.16, (L / 2 - 0.45, 0, Z1 + 0.36), g["dark"], rot=(math.pi / 2, 0, 0), verts=8))
    else:
        ax = -L / 2 + 0.30                                            # aft engine house + funnel
        obs += _house(g, "AftHouse", front=ax + 0.23, tiers=((0.46, 0.38, 0.060), (0.30, 0.30, 0.050)),
                      wings=False, boats_at=ax + 0.02)
        f = cyl("Funnel", 0.055, 0.13, (ax - 0.03, 0, Z1 + 0.17), g["funnel"], verts=32)
        f.scale = (1.35, 1.0, 1.0)
        obs.append(f)
        obs.append(cyl("FunnelTop", 0.057, 0.025, (ax - 0.03, 0, Z1 + 0.225), g["boot"], verts=32))
        obs[-1].scale = (1.35, 1.0, 1.0)
        obs.append(cyl("Mainmast", 0.006, 0.36, (ax + 0.30, 0, Z1 + 0.18), g["dark"], verts=12))
    return obs


def ship(g=None):
    """Returns dict(fore, aft, hinge_f, hinge_a, root). Animate the fold with fold(...)."""
    g = g or mats()
    root = core.empty("ShipRoot", (0, 0, 0))
    hinge = Vector((SPLIT, 0, keel_z(SPLIT)))
    hf = core.empty("HingeFore", hinge)
    ha = core.empty("HingeAft", hinge)
    hf.parent = root
    ha.parent = root
    fore = _half("HullFore", True, g)
    aft = _half("HullAft", False, g)
    for ob, h in ((fore, hf), (aft, ha)):
        ob.parent = h
        ob.matrix_parent_inverse = h.matrix_world.inverted()
    for ob in _deck_kit(g, True):
        ob.parent = hf
        ob.matrix_parent_inverse = hf.matrix_world.inverted()
    for ob in _deck_kit(g, False):
        ob.parent = ha
        ob.matrix_parent_inverse = ha.matrix_world.inverted()
    return dict(fore=fore, aft=aft, hinge_f=hf, hinge_a=ha, root=root, g=g)


def fold(sh, keys):
    """keys = [(frame, angle_deg, lift_m, ease)] — the halves rotate about the bottom hinge (ends dip), the hinge lifts."""
    from blender_engine.camera_and_motion import ease as E
    keys = sorted(keys, key=lambda k: k[0])
    for (fa, aa, la, _), (fb, ab, lb, e) in zip(keys, keys[1:]):
        for f in range(int(fa), int(fb) + 1):
            t = E(e, (f - fa) / max(1e-6, fb - fa))
            a, l = aa + (ab - aa) * t, la + (lb - la) * t
            sh["hinge_f"].rotation_euler = (0, math.radians(a), 0)
            sh["hinge_a"].rotation_euler = (0, math.radians(-a), 0)
            sh["root"].location = (0, 0, l)
            for ob in (sh["hinge_f"], sh["hinge_a"]):
                ob.keyframe_insert("rotation_euler", frame=f)
            sh["root"].keyframe_insert("location", frame=f)


def crack(g, f0, f1, sides=(1, -1), width=0.0032):
    """The fracture glowing as it runs: from the deck centre across the deck, then down both sides to the bilge.
    Returns the curve objects (parented to nothing — hide them once the halves open)."""
    pts = loop_pts(SPLIT)
    n_run = P_DECK + P_SIDE + 2                       # deck + side, stops at the bilge (the bottom held)
    out = []
    for side in sides:
        cu = bpy.data.curves.new(f"Crack{side}", "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = width
        cu.bevel_resolution = 2
        cu.use_fill_caps = True
        sp = cu.splines.new("POLY")
        sp.points.add(n_run - 1)
        for i in range(n_run):
            j = i if side > 0 else (NP - i) % NP
            y, z = pts[j]
            out_n = Vector((0, y, z - (Z1 + Z0) / 2)).normalized() * 0.004
            p = Vector((SPLIT + jag(j / NP), y, z)) + Vector((0, out_n.y, out_n.z)) + Vector((0, 0, 0.0015 if i < P_DECK else 0))
            sp.points[i].co = (p.x, p.y, p.z, 1)
        ob = link(bpy.data.objects.new(f"Crack{side}", cu))
        ob.data.materials.append(g["crack"])
        cu.bevel_factor_mapping_end = "SPLINE"
        from blender_engine.camera_and_motion import ease as E
        for f in range(int(f0) - 1, int(f1) + 1):
            t = E("outCubic", (f - f0) / max(1, f1 - f0)) if f >= f0 else 0.0
            cu.bevel_factor_end = max(0.0, min(1.0, t))
            cu.keyframe_insert("bevel_factor_end", frame=f)
        out.append(ob)
    return out


# ------------------------------------------------------------------------------------------------- pier, water, world
def pier(g, y=0.62):
    """Outfitting pier alongside the ship's port (+Y, far) side: deck, fender piles, bollards, lamp posts."""
    obs = [box("Pier", (4.6, 0.55, 0.06), (0, y + 0.27, 0.17), g["pier"], bev=0.006)]
    for k in range(24):
        x = -2.2 + k * 0.19
        obs.append(cyl(f"Pile{k}", 0.018, 0.5, (x, y - 0.02, -0.06), g["wood"], verts=10))
    lamps = []
    for k, x in enumerate((-1.5, -0.45, 0.6, 1.65)):
        obs.append(cyl(f"LampPost{k}", 0.006, 0.42, (x, y + 0.12, 0.41), g["dark"], verts=10))
        obs.append(box(f"LampArm{k}", (0.006, 0.07, 0.006), (x, y + 0.09, 0.62), g["dark"], bev=0))
        head = cyl(f"LampHead{k}", 0.014, 0.012, (x, y + 0.06, 0.612), g["lamp"], verts=16)
        obs.append(head)
        li = bpy.data.lights.new(f"Sodium{k}", "POINT")
        li.energy = 2.2
        li.shadow_soft_size = 0.02
        li.color = (1.0, 0.62, 0.30)
        lo = link(bpy.data.objects.new(f"Sodium{k}", li))
        lo.location = (x, y + 0.06, 0.59)
        lamps.append(lo)
    for k, x in enumerate((-1.2, -0.2, 0.9, 1.3)):
        obs.append(cyl(f"Bollard{k}", 0.016, 0.03, (x, y + 0.05, 0.215), g["dark"], verts=16))
    return obs, lamps


def mooring(g, sh, pairs):
    """Lines from pier bollards to the deck edge; the ship end is HOOKED to its hull half so it follows the fold."""
    out = []
    for k, (p_pier, p_ship, fore) in enumerate(pairs):
        cu = bpy.data.curves.new(f"Line{k}", "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = 0.0028
        sp = cu.splines.new("NURBS")
        sp.points.add(2)
        a, b = Vector(p_pier), Vector(p_ship)
        mid = (a + b) / 2 + Vector((0, 0, -0.04))
        for i, p in enumerate((a, mid, b)):
            sp.points[i].co = (p.x, p.y, p.z, 1)
        sp.use_endpoint_u = True
        sp.order_u = 3
        ob = link(bpy.data.objects.new(f"Line{k}", cu))
        ob.data.materials.append(g["rope"])
        e = core.empty(f"LineHook{k}", b)
        h = sh["hinge_f"] if fore else sh["hinge_a"]
        e.parent = h
        e.matrix_parent_inverse = h.matrix_world.inverted()
        m = ob.modifiers.new("Hook", "HOOK")
        m.object = e
        m.vertex_indices_set([2])
        m.center = b
        m.matrix_inverse = e.matrix_world.inverted()
        out.append(ob)
    return out


def water(size=60.0):
    me = bpy.data.meshes.new("Water")
    s = size / 2
    me.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    ob = link(bpy.data.objects.new("Water", me))
    m = bpy.data.materials.new("night_water")
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = core.hex_lin("#060B13")
    b.inputs["Roughness"].default_value = 0.06
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (1.0, 2.6, 1.0)        # ripples stretched across the river current
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.noise_dimensions = "4D"
    nz.inputs["Scale"].default_value = 9.0
    nz.inputs["Detail"].default_value = 4.0
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.22
    bump.inputs["Distance"].default_value = 0.02
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    w = nz.inputs["W"]
    w.default_value = 0.0
    w.keyframe_insert("default_value", frame=1)
    w.default_value = 3.0
    w.keyframe_insert("default_value", frame=300)
    for fc in (m.node_tree.animation_data.action.fcurves if m.node_tree.animation_data and
               hasattr(m.node_tree.animation_data.action, "fcurves") else []):
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
    ob.data.materials.append(m)
    return ob


def night_world(top="#0B1426", bottom="#03050A", strength=1.0):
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
    ramp.color_ramp.elements[0].position = 0.45
    ramp.color_ramp.elements[0].color = core.hex_lin(bottom)
    ramp.color_ramp.elements[1].position = 0.75
    ramp.color_ramp.elements[1].color = core.hex_lin(top)
    mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -1.0
    mr.inputs["From Max"].default_value = 1.0
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    nt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
    # the sky is SEEN by the camera but barely LIGHTS the set (a bright dome turned every roof cyan, 2026-12-14)
    amb = nt.nodes.new("ShaderNodeBackground")
    amb.inputs["Color"].default_value = core.hex_lin("#0B1426")
    amb.inputs["Strength"].default_value = 0.25
    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mix.inputs["Fac"])
    nt.links.new(amb.outputs["Background"], mix.inputs[1])
    nt.links.new(bg.outputs["Background"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return w


def far_shipyard(g, y=7.0):
    """Swan Island across the water: crane and shed silhouettes with a few warm windows and a string of shore lights
    — out of focus at f/2.8 they become soft bokeh, which gives the night depth."""
    import random
    rnd = random.Random(7)
    for k in range(9):
        x = -6 + k * 1.5 + rnd.uniform(-0.3, 0.3)
        h = rnd.uniform(0.5, 1.2)
        box(f"Shed{k}", (rnd.uniform(0.6, 1.2), 0.5, h), (x, y + rnd.uniform(0, 1.5), h / 2), g["far"], bev=0)
        for j in range(rnd.randint(2, 5)):
            box(f"ShedWin{k}_{j}", (0.05, 0.01, 0.03), (x + rnd.uniform(-0.3, 0.3), y - 0.26, rnd.uniform(0.1, h - 0.1)),
                g["farwin"], bev=0)
    for k in range(5):                                   # hammerhead / whirley cranes
        x = -5 + k * 2.4
        box(f"CraneTower{k}", (0.08, 0.08, 1.8), (x, y - 0.6, 0.9), g["far"], bev=0)
        box(f"CraneJib{k}", (1.2, 0.05, 0.05), (x + 0.35, y - 0.6, 1.75), g["far"], bev=0)
        cyl(f"CraneLight{k}", 0.025, 0.02, (x, y - 0.65, 1.82), g["farwin"], verts=8)
    for k in range(220):                                 # Portland's lights on the far shore/hills, all round behind
        a = rnd.uniform(math.radians(-20), math.radians(200))
        r = rnd.uniform(11, 17)
        cyl(f"City{k}", 0.035, 0.02, (r * math.cos(a), r * math.sin(a) + 1.0, rnd.uniform(0.1, 1.0) ** 1.5 * 1.3),
            g["farwin"], rot=(math.pi / 2, 0, a + math.pi / 2), verts=8)
    for k in range(40):                                  # shore lights
        cyl(f"Shore{k}", 0.018, 0.02, (-9 + k * 0.45 + rnd.uniform(-0.1, 0.1), y - 1.0, 0.06), g["farwin"],
            rot=(math.pi / 2, 0, 0), verts=8)


def night_lights(rim_color="#38BDF8", moon=0.6):
    """Moonlight from behind-left (cool), a soft cyan rim across the water (house rim), a weak cool fill."""
    sun = bpy.data.lights.new("Moon", "SUN")
    sun.energy = moon * 0.45
    sun.color = (0.62, 0.74, 1.0)
    sun.angle = math.radians(3)
    so = link(bpy.data.objects.new("Moon", sun))
    so.rotation_euler = (math.radians(55), 0, math.radians(200))
    rim = studio_rig.area_light("Rim", (1.2, 3.2, 0.32), (0, 0, 0.12), size=2.4, watts=160, color=rim_color, spread_deg=70)
    rim.visible_camera = False
    rim.visible_glossy = False           # its reflection in the water was a giant cyan smear (2026-12-14)
    fill = studio_rig.area_light("Fill", (-1.2, -3.2, 0.55), (0, 0, 0.12), size=2.5, watts=30, temp=7500, spread_deg=90)
    fill.visible_camera = False
    fill.visible_glossy = False
    return so, rim, fill


def dock_scene(crack_frames=None, fold_keys=None, lines=True, far=True):
    """Everything for a dock shot. Returns the ship dict + extras."""
    g = mats()
    core.set_color("neutral", exposure=0.35)
    night_world()
    water()
    sh = ship(g)
    pier_obs, lamps = pier(g)
    if lines:
        mooring(g, sh, [((-1.2, 0.67, 0.23), (-0.95, 0.2, Z1 + 0.005), False),
                        ((1.3, 0.67, 0.23), (1.05, 0.2, Z1 + 0.005), True),
                        ((-0.2, 0.67, 0.23), (-0.45, 0.205, Z1 + 0.005), False),
                        ((0.9, 0.67, 0.23), (0.55, 0.205, Z1 + 0.005), True)])
    if far:
        far_shipyard(g)
    night_lights()
    cr = crack(g, *crack_frames) if crack_frames else []
    if fold_keys:
        fold(sh, fold_keys)
    return dict(ship=sh, lamps=lamps, crack=cr, g=g)


# --------------------------------------------------------------------------------------------- material overlays
def overlay(mat, kind, keys, noise_scale=60.0, sharp=7.0):
    """Blend a second surface over an existing material, keyed 0→1: kind='frost' spreads in noisy patches (frost
    forming), kind='glass' fades the whole surface to ice-blue glass. keys = [(frame, amount, ease)]."""
    from blender_engine.camera_and_motion import ease as E
    nt = mat.node_tree
    out = next(n for n in nt.nodes if n.type == "OUTPUT_MATERIAL")
    lk = out.inputs["Surface"].links[0]
    src = lk.from_socket
    nt.links.remove(lk)
    b2 = nt.nodes.new("ShaderNodeBsdfPrincipled")
    if kind == "frost":
        b2.inputs["Base Color"].default_value = core.hex_lin("#DCE9F2")
        b2.inputs["Roughness"].default_value = 0.72
    else:
        b2.inputs["Base Color"].default_value = core.hex_lin("#CFEFFF")
        b2.inputs["Roughness"].default_value = 0.04
        b2.inputs["Transmission Weight"].default_value = 1.0
        b2.inputs["IOR"].default_value = 1.5
        b2.inputs["Emission Color"].default_value = core.hex_lin("#7FD8FF")
        b2.inputs["Emission Strength"].default_value = 0.35
    mix = nt.nodes.new("ShaderNodeMixShader")
    val = nt.nodes.new("ShaderNodeValue")
    fac = val.outputs[0]
    if kind == "frost":
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = noise_scale
        nz.inputs["Detail"].default_value = 8.0
        nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
        add = nt.nodes.new("ShaderNodeMath")
        add.operation = "ADD"
        nt.links.new(nz.outputs["Fac"], add.inputs[0])
        nt.links.new(val.outputs[0], add.inputs[1])
        ma = nt.nodes.new("ShaderNodeMath")
        ma.operation = "MULTIPLY_ADD"
        ma.use_clamp = True
        nt.links.new(add.outputs[0], ma.inputs[0])
        ma.inputs[1].default_value = sharp
        ma.inputs[2].default_value = -sharp
        fac = ma.outputs[0]
    nt.links.new(fac, mix.inputs["Fac"])
    nt.links.new(src, mix.inputs[1])
    nt.links.new(b2.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    keys = sorted(keys, key=lambda k: k[0])
    for (fa, va, _), (fb, vb, e) in zip(keys, keys[1:]):
        for f in range(int(fa), int(fb) + 1):
            val.outputs[0].default_value = va + (vb - va) * E(e, (f - fa) / max(1e-6, fb - fa))
            val.outputs[0].keyframe_insert("default_value", frame=f)
    return val


def hull_side_pt(x, z, side=-1, off=0.0025):
    return Vector((x, side * (half_beam(x, z) + off), z))


def seam_lines(mat, side=-1, xs=None, zs=(0.05, 0.10), x0=-1.05, x1=1.05):
    """Weld seams on the hull side: strake lines along x at heights zs, butt lines at xs. Returns (strakes, butts)."""
    xs = xs if xs is not None else [x0 + 0.3 * k for k in range(int((x1 - x0) / 0.3) + 1)]

    def curve(name, pts, width=0.0032):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = width
        cu.bevel_resolution = 2
        cu.use_fill_caps = True
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for i, p in enumerate(pts):
            sp.points[i].co = (p.x, p.y, p.z, 1)
        cu.bevel_factor_mapping_end = "SPLINE"
        ob = link(bpy.data.objects.new(name, cu))
        ob.data.materials.append(mat)
        return ob

    strakes = [curve(f"SeamZ{z}", [hull_side_pt(x0 + (x1 - x0) * i / 80, z, side) for i in range(81)]) for z in zs]
    butts = [curve(f"SeamX{x:.2f}", [hull_side_pt(x, 0.012 + (Z1 - 0.022) * i / 12, side) for i in range(13)])
             for x in xs]
    return strakes, butts
