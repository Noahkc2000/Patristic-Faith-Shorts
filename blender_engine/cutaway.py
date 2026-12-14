"""Cutaways, casings, blueprint overlays and screen-space tracking for the HUD.

slice_reveal(ob, axis='Y', f0, f1)  -> a boolean cutter sweeps through the object; every new face it makes takes the bright
                                      cap material (#FF4D4D or #00E5FF) so the cross-section reads instantly.
glass_shell(ob)                     -> turn an outer casing to clear glass so the moving insides stay visible.
blueprint(ob)                       -> glowing cyan wireframe copy floating around the solid hero (dark layout mode).
track_points({...}, out_json)       -> per-frame 2D screen positions (0..1, origin top-left) of 3D anchor points, so
                                      Remotion draws callout lines/labels exactly on the parts as the camera moves.
capsule(...)                        -> the test-scene hero: glass capsule, brushed-metal end caps and bands, glowing core.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

from . import materials as M
from .core import bevel, link, log, smooth


# -------------------------------------------------------------------------------------------------------------- slicing
def slice_reveal(ob, axis="Y", f0=None, f1=None, cap="cap_red", side=-1, size=None, start=None, end=0.0,
                 ease_name="inOutCubic", solver="MANIFOLD"):
    """Cut away one half of `ob` with a moving box. side=-1 removes the half toward −axis (the camera side for 'Y').
    The cut plane travels from `start` (outside the object = nothing cut) to `end` (object centre) between f0..f1.
    solver MANIFOLD (default): fast and gives the cut faces the cap colour — the object must be WATERTIGHT (closed
    lathe profiles, solidified shells). Tested in bpy 5.2.5: EXACT cuts but leaves the cap faces in the object's own
    material, so the slice does not read. Use EXACT only for open meshes and colour the cap another way."""
    from .camera_and_motion import animate
    bb = [ob.matrix_world @ Vector(c) for c in ob.bound_box]
    span = max((max(v[i] for v in bb) - min(v[i] for v in bb)) for i in range(3))
    size = size or span * 4
    ai = "XYZ".index(axis)
    me = bpy.data.meshes.new(ob.name + "_cutter")
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=size)
    bm.to_mesh(me)
    bm.free()
    cutter = link(bpy.data.objects.new(ob.name + "_Cutter", me))
    cutter.data.materials.append(M.get(cap) if isinstance(cap, str) else cap)
    cutter.display_type = "WIRE"
    cutter.hide_render = True
    centre = sum(bb, Vector()) / 8
    loc = Vector(centre)
    if start is None:
        start = span * 0.75
    loc[ai] = centre[ai] + side * (size / 2 + start)
    cutter.location = loc
    mod = ob.modifiers.new("Cutaway", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    mod.solver = solver
    mod.material_mode = "TRANSFER"   # cut faces take the cutter's material = the bright cap
    if cap not in [m.name for m in ob.data.materials if m]:
        ob.data.materials.append(M.get(cap) if isinstance(cap, str) else cap)
    if f0 is not None and f1 is not None:
        to = Vector(loc)
        to[ai] = centre[ai] + side * (size / 2 + end)
        animate(cutter, "location", [(f0, Vector(loc), "linear"), (f1, to, ease_name)])
    return cutter


def glass_shell(ob, thickness=0.004, mat="glass"):
    s = ob.modifiers.new("Shell", "SOLIDIFY")
    s.thickness = thickness
    s.offset = -1
    M.assign(ob, mat)
    return ob


def blueprint(ob, thickness=0.0025, scale=1.02, mat="wire_cyan"):
    """A glowing wireframe twin around the solid object (layout mode 2: dark spotlight + blueprint)."""
    w = ob.copy()
    w.data = ob.data.copy()
    w.name = ob.name + "_Blueprint"
    for m in list(w.modifiers):
        w.modifiers.remove(m)
    link(w)
    w.scale = ob.scale * scale
    wm = w.modifiers.new("Wire", "WIREFRAME")
    wm.thickness = thickness
    wm.use_even_offset = True
    M.assign(w, mat)
    w.visible_shadow = False
    return w


# ------------------------------------------------------------------------------------------------------ HUD tracking
def track_points(points: dict, out_json: str | Path, f_start=None, f_end=None, cam=None):
    """points = {'VALVE': obj_or_(x,y,z), …}. Writes {fps, width, height, frames:{name:[[x,y,visible],…]}}
    with x,y in 0..1 from the TOP-LEFT (Remotion convention). Objects are tracked at their world origin."""
    sc = bpy.context.scene
    cam = cam or sc.camera
    f_start = f_start or sc.frame_start
    f_end = f_end or sc.frame_end
    out = {"fps": sc.render.fps, "width": sc.render.resolution_x, "height": sc.render.resolution_y,
           "start": f_start, "points": {k: [] for k in points}}
    for f in range(f_start, f_end + 1):
        sc.frame_set(f)
        for k, p in points.items():
            world = p.matrix_world.translation if hasattr(p, "matrix_world") else Vector(p)
            v = world_to_camera_view(sc, cam, world)
            vis = 0.0 <= v.x <= 1.0 and 0.0 <= v.y <= 1.0 and v.z > 0
            out["points"][k].append([round(v.x, 5), round(1 - v.y, 5), 1 if vis else 0])
    Path(out_json).parent.mkdir(parents=True, exist_ok=True)
    Path(out_json).write_text(json.dumps(out))
    log("tracked", len(points), "points →", out_json)
    return out


# --------------------------------------------------------------------------------------------------------- test hero
def capsule(core="core_cyan"):
    """Test hero (≈ 41 cm tall, sits on the floor at the origin): dark turned plinth, brushed-steel end caps with
    grooves, a clear glass tube and a glowing ribbed core. All parts are lathe-turned profiles with soft bevels.
    Returns dict of parts; centre of the glass ≈ (0, 0, 0.22)."""
    from .core import lathe
    P = {}
    P["stand"] = lathe("Plinth", [(0, 0), (0.118, 0), (0.125, 0.004), (0.127, 0.012), (0.120, 0.034), (0.114, 0.040),
                                  (0.095, 0.042), (0, 0.042)])
    M.assign(P["stand"], M.plastic("plinth", "#1B1E23", roughness=0.62, coat=0.0, spec=0.3))
    # end caps are HOLLOW turned cups (6 mm walls) so the cut shows real structure: wall, groove, seat, bore
    P["Cap_Bottom"] = lathe("Cap_Bottom", [(0.024, 0.042), (0.088, 0.042), (0.092, 0.046), (0.092, 0.075), (0.087, 0.079),
                                           (0.087, 0.088), (0.091, 0.092), (0.091, 0.100), (0.084, 0.104), (0.078, 0.104),
                                           (0.078, 0.094), (0.074, 0.090), (0.040, 0.090), (0.040, 0.060), (0.032, 0.056),
                                           (0.024, 0.056)], cap_ends=False, closed=True)
    P["Cap_Top"] = lathe("Cap_Top", [(0.024, 0.350), (0.032, 0.350), (0.040, 0.346), (0.040, 0.350), (0.074, 0.350),
                                     (0.078, 0.346), (0.078, 0.336), (0.084, 0.336), (0.091, 0.340), (0.091, 0.348),
                                     (0.087, 0.352), (0.087, 0.361), (0.092, 0.365), (0.092, 0.392), (0.088, 0.398),
                                     (0.030, 0.400), (0.024, 0.396)], cap_ends=False, closed=True)
    for k in ("Cap_Bottom", "Cap_Top"):
        M.assign(P[k], M.brushed_metal("cap_metal", "steel", axis="Z"))
    P["glass"] = lathe("Capsule_Glass", [(0.074, 0.100), (0.074, 0.340)], cap_ends=False)
    glass_shell(P["glass"], 0.003)
    # the core runs through both caps (seated in their bores) so nothing floats
    P["core"] = lathe("Core", [(0, 0.058), (0.0235, 0.058), (0.0235, 0.394), (0, 0.394)], seg=64)
    M.assign(P["core"], M.get(core))
    for k in range(4):
        z = 0.135 + k * 0.058
        P[f"rib{k}"] = lathe(f"CoreRib_{k}", [(0.021, z - 0.006), (0.033, z - 0.006), (0.036, z - 0.003), (0.036, z + 0.003),
                                              (0.033, z + 0.006), (0.021, z + 0.006)], seg=48, cap_ends=False)
        M.assign(P[f"rib{k}"], M.brushed_metal("rib_metal", "aluminium", axis="Z", roughness=0.25))
    for ob in P.values():
        smooth(ob, 40)
    log("capsule built")
    return P
