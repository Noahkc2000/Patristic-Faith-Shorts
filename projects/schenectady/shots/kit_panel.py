"""Riveted vs welded hull plating, side by side (split layout). Each panel is a 9:16 render of which Remotion shows the
CENTRE half-width column, so everything that matters sits within x ±0.12 of the middle.

RIVETED: three strakes, the top and bottom plates OUTSIDE, the middle plate inside (in-and-out plating), lapped 5 cm,
with two staggered rows of dome rivet heads on each lap. A crack running down the top plate reaches the plate's
EDGE and stops there (the next plate is a separate piece — the crack has nowhere to go).
WELDED: the same three plates butted flush, joined by raised weld beads — one continuous skin. The same crack runs
straight through the beads and down to the bottom of the frame.
"""
from __future__ import annotations

import math
import random

import bpy
from mathutils import Vector

from blender_engine import core
from blender_engine import materials as M
from blender_engine import studio_rig
from blender_engine.camera_and_motion import CamRig, animate, ease, pop_in
from blender_engine.core import link, mesh_object

T = 0.012            # plate thickness
W = 0.7              # plate width (wider than the visible column)
TOP, MID, BOT = (0.62, 0.95), (0.30, 0.67), (0.0, 0.35)
WELDS = (0.64, 0.32)
F_START, F_EDGE = 20, 58           # crack starts / reaches the riveted plate edge ("edge" in the VO)


def mats():
    g = {}
    g["plate"] = bpy.data.materials.get("panel_grey") or M.plastic("panel_grey", "#56606B", roughness=0.62, coat=0.0, spec=0.25)
    g["edge"] = bpy.data.materials.get("panel_edge") or M.plastic("panel_edge", "#2E333A", roughness=0.6, coat=0.0)
    g["rivet"] = bpy.data.materials.get("panel_rivet") or M.plastic("panel_rivet", "#59626D", roughness=0.42, coat=0.05, spec=0.35)
    g["weld"] = bpy.data.materials.get("panel_weld") or M.plastic("panel_weld", "#3E444C", roughness=0.55, coat=0.0, spec=0.3)
    g["crack"] = bpy.data.materials.get("crack_hot") or M.emissive("crack_hot", "#FFD6A0", strength=10.0)
    g["stop"] = bpy.data.materials.get("stop_ring") or M.emissive("stop_ring", "#52E8FF", strength=6.0)
    return g


def plate(name, z0, z1, y, g):
    """A plate in the XZ plane, front face at y (−Y faces the camera), dark edge faces."""
    x0, x1 = -W / 2, W / 2
    v = [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1),
         (x0, y + T, z0), (x1, y + T, z0), (x1, y + T, z1), (x0, y + T, z1)]
    f = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]
    ob = mesh_object(name, v, f, smooth_shade=False)
    M.assign(ob, g["plate"], g["edge"])
    for i, p in enumerate(ob.data.polygons):
        p.material_index = 0 if i in (0, 1) else 1
    core.bevel(ob, 0.0015, 2, 30)
    return ob


def rivet_row(z, y, g, stagger=0.0, pitch=0.032, seed=1):
    rnd = random.Random(seed)
    prof = [(0.0, 0.0)] + [(0.0068 * math.cos(a), 0.0042 * math.sin(a)) for a in
                           [math.pi / 2 * (1 - k / 8) for k in range(9)]]
    prof = sorted(set((round(r, 6), round(h, 6)) for r, h in prof), key=lambda p: (p[1], -p[0]))
    prof = [(0.0068, 0.0)] + [(r, h) for r, h in prof if h > 0] + [(0.0, 0.0042)]
    base = core.lathe("RivetProto", prof, seg=20)
    M.assign(base, g["rivet"])
    obs = []
    x = -W / 2 + 0.02 + stagger
    while x < W / 2 - 0.01:
        ob = base.copy()
        link(ob)
        ob.location = (x, y, z + rnd.uniform(-0.0006, 0.0006))
        ob.rotation_euler = (math.pi / 2, 0, 0)        # dome faces −Y (the camera)
        obs.append(ob)
        x += pitch
    bpy.data.objects.remove(base)
    return obs


def weld_bead(z, g, seed=2):
    """A raised bead along the seam: a squashed tube with ripples (the stacked 'coins' of a real weld)."""
    rnd = random.Random(seed)
    n = 160
    cu = bpy.data.curves.new(f"Weld{z}", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = 0.0055
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(n - 1)
    for i in range(n):
        x = -W / 2 + W * i / (n - 1)
        sp.points[i].co = (x, -0.001, z + 0.0008 * math.sin(i * 1.3 + rnd.random()), 1)
        sp.points[i].radius = 1.0 + 0.12 * math.sin(i * 2.2)
    ob = link(bpy.data.objects.new(f"Weld{z}", cu))
    ob.scale = (1, 0.55, 1)
    ob.data.materials.append(g["weld"])
    return ob


def crack_path(z_top, z_bot, x0=0.0, seed=5, step=0.006):
    rnd = random.Random(seed)
    pts, z, x = [], z_top, x0
    while z > z_bot:
        pts.append((x, z))
        z -= step
        x += rnd.uniform(-0.0045, 0.0045) - x * 0.12
    pts.append((x, z_bot))
    return pts


def crack_curve(name, pts, y, g, f0, f1, e="linear", width=0.0024):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = width
    cu.bevel_resolution = 2
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for i, (x, z) in enumerate(pts):
        sp.points[i].co = (x, y - 0.0012, z, 1)
    ob = link(bpy.data.objects.new(name, cu))
    ob.data.materials.append(g["crack"])
    cu.bevel_factor_mapping_end = "SPLINE"
    for f in range(int(f0) - 1, int(f1) + 1):
        cu.bevel_factor_end = max(0.0, min(1.0, ease(e, (f - f0) / max(1, f1 - f0)))) if f >= f0 else 0.0
        cu.keyframe_insert("bevel_factor_end", frame=f)
    return ob


def stage(frames):
    st = studio_rig.build_stage("dark", scale=0.6, center=(0, 0, 0.48))
    M.assign(st["cyc"], M.backdrop("cyc_panel", "#14181F", "#252B35", z0=0.0, z1=2.0))
    rake = studio_rig.area_light("Rake", (-0.75, -0.55, 1.05), (0.0, 0.0, 0.5), size=0.35, watts=14, temp=5600,
                                 spread_deg=60)
    rake.visible_camera = False
    st["key"].data.energy *= 0.12        # a big softbox straight ahead turns flat plates into a white mirror
    if "pool" in st:
        st["pool"].data.energy *= 0.2
    core.set_color("neutral", exposure=-0.6)
    rig = CamRig(target=(0.0, 0.0, 0.52), dist=1.32, az=6, el=3, lens=50, fstop=5.6)
    rig.move(1, frames, "inOutSine", target=(0.0, 0.0, 0.44), dist=1.24, az=3)
    rig.bake(1, frames)
    return st


def riveted(frames):
    g = mats()
    stage(frames)
    plate("PlateTop", *TOP, -T, g)
    plate("PlateMid", *MID, 0.0, g)
    plate("PlateBot", *BOT, -T, g)
    rv = []
    for (zlap, y, sd) in ((TOP[0] + 0.0125, -T, 1), (TOP[0] + 0.0375, -T, 2), (BOT[1] - 0.0125, -T, 3),
                          (BOT[1] - 0.0375, -T, 4)):
        rv += rivet_row(zlap, y, g, stagger=0.016 * (sd % 2), seed=sd)
    pts = crack_path(TOP[1] - 0.001, TOP[0] + 0.0005)
    crack_curve("Crack", pts, -T, g, F_START, F_EDGE, e="inOutSine")
    # "stopped": a cyan ring pops at the crack tip, right on the plate edge
    tip = pts[-1]
    bpy.ops.mesh.primitive_torus_add(major_radius=0.022, minor_radius=0.0022, location=(tip[0], -T - 0.004, TOP[0]),
                                     rotation=(math.pi / 2, 0, 0))
    ring = bpy.context.active_object
    M.assign(ring, g["stop"])
    animate(ring, "scale", [(1, (0.0001,) * 3, "linear"), (F_EDGE, (0.0001,) * 3, "linear"),
                            (F_EDGE + 7, (1.0, 1.0, 1.0), "backOut"), (F_EDGE + 30, (1.1, 1.1, 1.1), "inOutSine")])
    return dict(tip=(tip[0], -T, TOP[0]))


def welded(frames):
    g = mats()
    stage(frames)
    plate("PlateTop", WELDS[0], TOP[1], 0.0, g)
    plate("PlateMid", WELDS[1], WELDS[0], 0.0, g)
    plate("PlateBot", BOT[0], WELDS[1], 0.0, g)
    for k, z in enumerate(WELDS):
        weld_bead(z, g, seed=k)
    pts = crack_path(TOP[1] - 0.001, BOT[0] + 0.03)
    # same speed as the riveted crack (it reaches z 0.62 at F_EDGE), then keeps going to the bottom
    speed = (TOP[1] - TOP[0]) / (F_EDGE - F_START)
    f_end = F_START + int((TOP[1] - BOT[0] - 0.03) / speed)
    crack_curve("Crack", pts, 0.0, g, F_START, f_end, e="linear")
    return dict(f_end=f_end)
