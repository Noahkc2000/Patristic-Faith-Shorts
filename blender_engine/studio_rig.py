"""The signature stage: seamless infinity cyclorama + 3-point softbox / cool rim lighting + studio HDRI reflections.

build_stage(mood='bright')  -> clinical/explainer look: #D8DEE9→#ECEFF4 cyc, warm-neutral 5600 K key, cyan rim
build_stage(mood='dark')    -> dramatic/night look:    #1A1D24→#2E3440 cyc, stronger cyan rim, a soft pool of key light
Everything scales with `scale` (1.0 = a stage sized for a standing person ~1.8 m; 0.3 = a tabletop object).
The camera looks down +Y at the subject; the cyc floor runs toward the camera, its curved wall sits behind the subject.
"""
from __future__ import annotations

import math
from pathlib import Path

import bpy
from mathutils import Vector

from . import materials as M
from .core import HDRIS, hex_rgb, link, log, mesh_object, set_color

STAGE = "Stage"


# ---------------------------------------------------------------------------------------------------------- cyclorama
def cyclorama(width=14.0, depth=10.0, radius=2.4, height=9.0, wall_y=3.0, seg_x=16, seg_curve=40, mood="bright"):
    """A floor that bends into the back wall with a smooth quarter-circle — no corner, no horizon line.
    Profile (side view): floor from y=wall_y-radius-depth … y=wall_y-radius at z=0, arc up to the wall at y=wall_y."""
    prof = []
    y0 = wall_y - radius
    for i in range(9):  # floor (more rows near the curve so shading stays smooth)
        t = i / 8
        prof.append((y0 - depth * (1 - t) ** 1.6, 0.0))
    for i in range(1, seg_curve + 1):
        a = (i / seg_curve) * math.pi / 2
        prof.append((y0 + radius * math.sin(a), radius - radius * math.cos(a)))
    for i in range(1, 9):
        prof.append((wall_y, radius + (height - radius) * (i / 8) ** 1.3))
    verts, faces = [], []
    nx = seg_x + 1
    for j, (py, pz) in enumerate(prof):
        for i in range(nx):
            x = -width / 2 + width * i / seg_x
            verts.append((x, py, pz))
    for j in range(len(prof) - 1):
        for i in range(seg_x):
            a = j * nx + i
            faces.append((a, a + 1, a + nx + 1, a + nx))
    ob = mesh_object("Cyclorama", verts, faces, coll=STAGE)
    M.assign(ob, M.backdrop(f"cyc_{mood}", f"cyc_{mood}_lo", f"cyc_{mood}_hi", z0=0.0, z1=height * 0.55))
    ob.visible_shadow = True
    return ob


# -------------------------------------------------------------------------------------------------------------- lights
def _aim(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def area_light(name, loc, target, size, watts, color=None, temp=None, spread_deg=180.0, size_y=None, shape="RECTANGLE"):
    li = bpy.data.lights.new(name, "AREA")
    li.shape = shape
    li.size = size
    li.size_y = size_y or size
    li.energy = watts
    li.spread = math.radians(spread_deg)
    if temp is not None and hasattr(li, "use_temperature"):
        li.use_temperature = True
        li.temperature = temp
        li.color = (1, 1, 1)
    elif color is not None:
        li.color = hex_rgb(color) if isinstance(color, str) else color
    ob = bpy.data.objects.new(name, li)
    ob.location = loc
    link(ob, STAGE)
    _aim(ob, target)
    return ob


def three_point(center=(0, 0, 0.9), scale=1.0, mood="bright", rim_color="#38BDF8", key_temp=5600, fill_temp=4500,
                key_side=1, rim_scale=1.0):
    """Key: large overhead-front softbox (soft, grounded contact shadows).
    Rim: strong cool cyan from 135° behind-side → a crisp glowing edge that separates subject from backdrop.
    Fill: weak front-side 4500 K so shadows never crush to black."""
    c = Vector(center)
    s = scale
    dark = mood == "dark"
    key = area_light("Key", c + Vector((0.9 * s * key_side, -1.7 * s, 2.3 * s)), c, size=2.6 * s,
                     watts=(170 if dark else 340) * s * s, temp=key_temp, spread_deg=110 if dark else 150)
    # 135° from the camera axis, behind-left of the subject, a little above it
    rim = area_light("Rim", c + Vector((-1.55 * s * key_side, 1.55 * s, 1.45 * s)), c + Vector((0, 0, 0.25 * s)),
                     size=0.9 * s, size_y=1.8 * s, watts=(620 if dark else 480) * s * s * rim_scale, color=rim_color,
                     spread_deg=70)
    # the fill comes from the side OPPOSITE the key, low and in front
    fill = area_light("Fill", c + Vector((-1.9 * s * key_side, -2.2 * s, 0.7 * s)), c, size=2.0 * s,
                      watts=(40 if dark else 60) * s * s, temp=fill_temp)
    out = {"key": key, "rim": rim, "fill": fill}
    out.update(flags(center, scale))
    if dark:  # a soft pool of light on the floor around the subject (keeps the dark stage readable)
        out["pool"] = area_light("Pool", c + Vector((0, -0.2 * s, 3.4 * s)), Vector((c.x, c.y, 0)), size=1.4 * s,
                                 watts=110 * s * s, temp=5200, spread_deg=55, shape="DISK")
    return out


def flags(center=(0, 0, 0.9), scale=1.0, color="#0B0C0F"):
    """Product-photography 'flags': tall black cards left/right/behind-camera that the camera never sees but every
    glossy/metal surface reflects → dark lines that give metal and glass their shape (without them, metal in a white
    studio reads as flat white plastic)."""
    c = Vector(center)
    s = scale
    mat = bpy.data.materials.get("flag_black") or M.plastic("flag_black", color, roughness=0.9, coat=0.0, spec=0.0)
    out = {}
    for name, off, rot in (("FlagL", (-1.25, -0.35, 0.6), 75), ("FlagR", (1.3, -0.15, 0.6), -70),
                           ("FlagBack", (0.0, -2.9, 0.9), 0)):
        w, h = 1.1 * s, 2.6 * s
        verts = [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2)]
        ob = mesh_object(name, verts, [(0, 1, 2, 3)], coll=STAGE, smooth_shade=False)
        ob.location = c + Vector(off) * s
        ob.rotation_euler = (0, 0, math.radians(rot))
        M.assign(ob, mat)
        ob.visible_camera = False     # invisible to the camera …
        ob.visible_shadow = False     # … casts no shadow …
        ob.visible_diffuse = False    # … adds no dark bounce; only REFLECTIONS see it
        out[name] = ob
    return out


# --------------------------------------------------------------------------------------------------------------- world
def hdri_world(name="studio_small_09", strength=0.35, rot_deg=0.0, res="2k", visible_to_camera=False):
    """Studio HDRI for reflections/ambient (lights do the modelling). Texture Coordinate → Mapping → Environment →
    Background. If the file is missing (fresh computer), falls back to a soft grey world and says how to fetch it."""
    sc = bpy.context.scene
    w = sc.world or bpy.data.worlds.new("World")
    sc.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = strength
    path = Path(HDRIS) / f"{name}_{res}.exr"
    if not path.exists():
        cands = sorted(Path(HDRIS).glob(f"{name}_*.exr"))
        path = cands[0] if cands else None
    if path:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Rotation"].default_value[2] = math.radians(rot_deg)
        env = nt.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(str(path), check_existing=True)
        nt.links.new(tc.outputs["Generated"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], env.inputs["Vector"])
        nt.links.new(env.outputs["Color"], bg.inputs["Color"])
    else:
        log("HDRI missing → grey world. Run: bash tools/get_studio_hdris.sh")
        bg.inputs["Color"].default_value = (0.5, 0.5, 0.52, 1)
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    try:
        w.visibility.camera = visible_to_camera  # the cyc is the background; the HDRI only shows in reflections
    except Exception:
        pass
    return w


# --------------------------------------------------------------------------------------------------------------- stage
MOODS = {
    "bright": dict(hdri="studio_small_09", strength=0.3, rim="#38BDF8", exposure=-0.35),
    "dark": dict(hdri="studio_small_08", strength=0.08, rim="#38BDF8", exposure=-0.15),
    "warm_dark": dict(hdri="brown_photostudio_02", strength=0.12, rim="#FFB547", exposure=0.0),
}


def build_stage(mood="bright", scale=1.0, center=(0, 0, 0.9), hdri=None, hdri_rot=30.0, rim_color=None,
                color_mode="neutral", key_side=1, subject="object", wide=2.5):
    """One call = the whole studio. Returns dict(cyc, key, rim, fill[, pool], world).
    subject="people": the cyan rim drops to 30 % and the exposure a touch — skin has subsurface scattering, and a
    full-strength coloured back light shines THROUGH ears, fingers and thin arms (tested 2026-12-14: white-cyan glow)."""
    cfg = MOODS[mood]
    base = "dark" if "dark" in mood else "bright"
    s = scale
    # wide widens/deepens the sweep: at 1.0 a side angle (az ±45° or more) or an orbit shows the cyc's END as a grey
    # curved shape (seen 2026-12-14). 2.5 (default) covers every angle we use; it costs nothing at render time.
    cyc = cyclorama(width=14 * s * wide, depth=10 * s * wide, radius=2.4 * s, height=9 * s, wall_y=center[1] + 3.0 * s,
                    mood=base)
    people = subject == "people"
    rim_c = rim_color or cfg["rim"]
    if people and not rim_color:
        rim_c = "#DDEBF5"            # near-white cool rim on people: cyan painted teal patches on cheeks and hair
    lights = three_point(center, s, base, rim_c, key_side=key_side, rim_scale=0.22 if people else 1.0)
    world = hdri_world(hdri or cfg["hdri"], cfg["strength"], hdri_rot)
    set_color(color_mode, exposure=cfg["exposure"] - (0.4 if people else 0.0))
    log("stage", mood, "scale", s)
    return {"cyc": cyc, "world": world, **lights}
