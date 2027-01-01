"""Core helpers for the 3D explainer pipeline (Blender 5.2 LTS, also 4.2+).

Everything here is deterministic: no random numbers without a seed, so the same script renders the same frames.
Plain-English map:
  reset_scene()   -> an empty scene at 1080x1920, 30 fps
  set_render()    -> render presets: draft / preview / final / eevee_final (GPU when there is one, else CPU — it says so)
  set_color()     -> AgX Medium High Contrast (default) or Khronos PBR Neutral (true colour-coded diagrams)
  hex_lin()       -> '#FF4D4D' -> linear RGBA for shader inputs
  smooth(), bevel()  -> clean soft highlights on every model (never faceted, never razor edges)
"""
from __future__ import annotations

import math
import os
import sys
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
HDRIS = ASSETS / "hdris"
MODELS = ASSETS / "models"
PROJECTS = ROOT / "projects"

W, H, FPS = 1080, 1920, 30


def log(*a):
    print("[engine]", *a, flush=True)


# ----------------------------------------------------------------------------------------------------------------- colour
def srgb_to_lin(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_lin(h: str, a: float = 1.0):
    """'#RRGGBB' -> linear (r, g, b, a) for shader sockets (Blender works in linear light)."""
    h = h.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b), a)


def hex_rgb(h: str):
    return hex_lin(h)[:3]


# ------------------------------------------------------------------------------------------------------------------ scene
def reset_scene(fps: int = FPS, res=(W, H), frames: int = 90):
    """Start from an empty scene (no default cube/light/camera)."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    try:
        import addon_utils
        addon_utils.enable("cycles", default_set=True)
    except Exception as e:  # pragma: no cover
        log("could not enable cycles:", e)
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.fps = fps
    sc.frame_start, sc.frame_end = 1, frames
    sc.unit_settings.system = "METRIC"
    if sc.world is None:
        sc.world = bpy.data.worlds.new("World")
    return sc


def collection(name: str):
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    return c


def link(obj, coll: str | None = None):
    (collection(coll) if coll else bpy.context.scene.collection).objects.link(obj)
    return obj


def empty(name: str, loc=(0, 0, 0), coll=None, kind="PLAIN_AXES", size=0.2):
    e = bpy.data.objects.new(name, None)
    e.empty_display_type = kind
    e.empty_display_size = size
    e.location = loc
    return link(e, coll)


def mesh_object(name: str, verts, faces, coll=None, smooth_shade=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    me.validate(clean_customdata=False)
    me.update()
    ob = bpy.data.objects.new(name, me)
    link(ob, coll)
    if smooth_shade:
        for p in me.polygons:
            p.use_smooth = True
    return ob


def lathe(name: str, profile, seg: int = 96, coll=None, cap_ends=True, closed=False):
    """Revolve a side profile [(radius, z), …] (bottom → top) around Z: turned parts — caps, plinths, bottles, rings,
    cans, valves. Clean quads; radius 0 at an end closes it with a pole (no hole). closed=True joins the last
    profile point back to the first: a CLOSED outline (e.g. the cross-section of a hollow cup) becomes a watertight
    solid — needed for clean boolean cutaways."""
    verts, faces, rings = [], [], []
    for (r, z) in profile:
        if r <= 1e-6:
            verts.append((0.0, 0.0, z))
            rings.append([len(verts) - 1])
            continue
        ring = []
        for j in range(seg):
            t = 2 * math.pi * j / seg
            verts.append((r * math.cos(t), r * math.sin(t), z))
            ring.append(len(verts) - 1)
        rings.append(ring)
    pairs = list(zip(rings, rings[1:])) + ([(rings[-1], rings[0])] if closed else [])
    for a, b in pairs:
        if len(a) == 1 and len(b) == 1:
            continue
        if len(a) == 1:
            for j in range(seg):
                faces.append((a[0], b[j], b[(j + 1) % seg]))
        elif len(b) == 1:
            for j in range(seg):
                faces.append((a[j], a[(j + 1) % seg], b[0]))
        else:
            for j in range(seg):
                faces.append((a[j], a[(j + 1) % seg], b[(j + 1) % seg], b[j]))
    if cap_ends and not closed:
        for ring, flip in ((rings[0], True), (rings[-1], False)):
            if len(ring) > 1:
                faces.append(tuple(reversed(ring)) if flip else tuple(ring))
    ob = mesh_object(name, verts, faces, coll=coll)
    import bmesh
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)   # outward normals whatever way the profile was drawn
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def smooth(ob, angle_deg: float = 35.0):
    """Smooth shading + 'smooth by angle' so curved parts are soft and hard corners stay crisp."""
    if ob.type != "MESH":
        return ob
    for p in ob.data.polygons:
        p.use_smooth = True
    try:  # Blender 4.1+: operator adds the built-in 'Smooth by Angle' modifier
        with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob],
                                       selected_editable_objects=[ob]):
            bpy.ops.object.shade_auto_smooth(angle=math.radians(angle_deg))
    except Exception:
        try:
            ob.data.use_auto_smooth = True  # Blender < 4.1
            ob.data.auto_smooth_angle = math.radians(angle_deg)
        except Exception:
            pass
    return ob


def bevel(ob, width: float = 0.004, segments: int = 3, angle_deg: float = 30.0, harden=True):
    """Small rounded edges: real objects are never knife-sharp, and the bevel catches the studio light."""
    m = ob.modifiers.new("Bevel", "BEVEL")
    m.width = width
    m.segments = segments
    m.limit_method = "ANGLE"
    m.angle_limit = math.radians(angle_deg)
    m.harden_normals = harden
    m.use_clamp_overlap = True
    return m


def apply_modifiers(ob):
    with bpy.context.temp_override(object=ob, active_object=ob, selected_objects=[ob]):
        for m in list(ob.modifiers):
            try:
                bpy.ops.object.modifier_apply(modifier=m.name)
            except Exception as e:
                log("modifier_apply failed", m.name, e)


# ----------------------------------------------------------------------------------------------------------------- render
PRESETS = {
    #            res %   samples  adaptive  max_bounces  engine
    "draft":    dict(pct=50, samples=16, thresh=0.06, bounces=4, engine="CYCLES"),
    "preview":  dict(pct=100, samples=48, thresh=0.03, bounces=6, engine="CYCLES"),
    "final":    dict(pct=100, samples=128, thresh=0.02, bounces=8, engine="CYCLES"),
    "still":    dict(pct=100, samples=256, thresh=0.01, bounces=10, engine="CYCLES"),
    # opt-in (2026-12-17, Bolts): full size, fewer samples + denoiser — for clean stylised scenes on the 4 GB GPU
    "fast":     dict(pct=100, samples=28, thresh=0.05, bounces=4, engine="CYCLES"),
    # opt-in (2026-12-31, igloo): "fast" with the denoiser's own clean-up pass set to FAST. That pass ran on the processor
    # and took 13 s of every frame while the graphics card waited. Measured on one family frame: 40.6 s -> about 17 s,
    # no difference seen at full size.
    "quick":    dict(pct=100, samples=20, thresh=0.07, bounces=3, engine="CYCLES", prefilter="FAST"),
    # opt-in: small, rough pictures to check MOVEMENT before hours of drawing (never for judging the look)
    "peek":     dict(pct=30, samples=6, thresh=0.2, bounces=2, engine="CYCLES", prefilter="FAST"),
    "eevee_final": dict(pct=100, samples=64, thresh=0.0, bounces=0, engine="BLENDER_EEVEE"),
}


def _try_gpu(sc) -> str:
    """Use the GPU when there is one (OptiX > CUDA > HIP > oneAPI > Metal); otherwise CPU, and say so."""
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
    except KeyError:
        sc.cycles.device = "CPU"
        return "CPU (cycles prefs missing)"
    for kind in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
        try:
            prefs.compute_device_type = kind
            prefs.get_devices()
            gpus = [d for d in prefs.devices if d.type == kind]
        except Exception:
            continue
        if gpus:
            for d in prefs.devices:
                d.use = d.type == kind
            sc.cycles.device = "GPU"
            return f"GPU {kind}: {', '.join(d.name for d in gpus)}"
    prefs.compute_device_type = "NONE"
    sc.cycles.device = "CPU"
    return f"CPU ({os.cpu_count()} threads) — no GPU found, rendering on the processor"


def set_render(preset: str = "preview", transparent: bool = False, motion_blur: bool = False):
    sc = bpy.context.scene
    p = PRESETS[preset]
    sc.render.resolution_percentage = p["pct"]
    sc.render.film_transparent = transparent
    sc.render.use_motion_blur = motion_blur
    if motion_blur:
        sc.render.motion_blur_shutter = 0.5
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    sc.render.image_settings.compression = 15
    sc.render.engine = p["engine"]
    if p["engine"] == "CYCLES":
        cy = sc.cycles
        dev = _try_gpu(sc)
        cy.samples = p["samples"]
        cy.use_adaptive_sampling = True
        cy.adaptive_threshold = p["thresh"]
        cy.use_denoising = True
        cy.denoiser = "OPENIMAGEDENOISE"
        try:
            cy.denoising_input_passes = "RGB_ALBEDO_NORMAL"
            cy.denoising_prefilter = p.get("prefilter", "ACCURATE")
        except Exception:
            pass
        b = p["bounces"]
        cy.max_bounces = b
        cy.diffuse_bounces = min(3, b)
        cy.glossy_bounces = min(4, b)
        cy.transmission_bounces = max(6, b)   # glass casings need transmission depth
        cy.transparent_max_bounces = 12
        cy.volume_bounces = 0
        cy.caustics_reflective = False
        cy.caustics_refractive = False
        cy.blur_glossy = 1.0                  # 'filter glossy' — kills fireflies cheaply
        sc.render.use_persistent_data = True  # keeps the scene in memory between animation frames
        log("render", preset, sc.render.resolution_x * p["pct"] // 100, "x", sc.render.resolution_y * p["pct"] // 100,
            f"{p['samples']} spp", dev)
    else:
        ee = sc.eevee
        ee.taa_render_samples = p["samples"]
        for attr, val in (("use_raytracing", True), ("use_shadows", True), ("use_fast_gi", True),
                          ("shadow_ray_count", 2), ("shadow_step_count", 8)):
            if hasattr(ee, attr):
                setattr(ee, attr, val)
        log("render", preset, "EEVEE", f"{p['samples']} samples")
    return sc


def set_color(mode: str = "agx", exposure: float = 0.0, gamma: float = 1.0):
    """'agx' = AgX + 'Medium High Contrast' (default, rich blues/skin, soft highlight roll-off);
    'neutral' = Khronos PBR Neutral (base colours come out as picked — colour-coded diagrams)."""
    vs = bpy.context.scene.view_settings
    bpy.context.scene.display_settings.display_device = "sRGB"
    if mode == "neutral":
        try:
            vs.view_transform = "Khronos PBR Neutral"
            vs.look = "None"
        except TypeError:
            mode = "agx"
    if mode == "agx":
        vs.view_transform = "AgX"
        try:
            vs.look = "AgX - Medium High Contrast"
        except TypeError:
            vs.look = "Medium High Contrast"
    vs.exposure = exposure
    vs.gamma = gamma
    return vs


def bloom(threshold: float = 1.0, strength: float = 0.35, size: float = 0.5, saturation: float = 1.0):
    """Soft bloom on the brightest few % only (glowing cores, hot filaments, specular pings) — the compositor Glare
    node in Bloom mode. threshold 1.0 = only pixels brighter than white glow; never wash the whole frame."""
    sc = bpy.context.scene
    ng = bpy.data.node_groups.new("EngineComp", "CompositorNodeTree")
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = ng.nodes.new("CompositorNodeRLayers")
    gl = ng.nodes.new("CompositorNodeGlare")
    out = ng.nodes.new("NodeGroupOutput")
    for k, v in (("Type", "Bloom"), ("Quality", "High")):
        try:
            gl.inputs[k].default_value = v
        except Exception:
            pass
    for k, v in (("Threshold", threshold), ("Strength", strength), ("Size", size), ("Saturation", saturation)):
        try:
            gl.inputs[k].default_value = v
        except Exception:
            pass
    ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
    ng.links.new(gl.outputs[0], out.inputs[0])
    sc.compositing_node_group = ng
    try:
        sc.render.use_compositing = True
    except Exception:
        pass
    log(f"bloom on (threshold {threshold}, strength {strength})")
    return ng


def render_still(path: str | Path):
    sc = bpy.context.scene
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    sc.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
    log("wrote", path)
    return path


def render_frames(out_dir: str | Path, start: int | None = None, end: int | None = None, step: int = 1):
    """Animation to a PNG sequence out_dir/f_0001.png … (Remotion reads the sequence)."""
    sc = bpy.context.scene
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    sc.frame_start = start or sc.frame_start
    sc.frame_end = end or sc.frame_end
    sc.frame_step = step
    sc.render.filepath = str(out_dir / "f_")
    bpy.ops.render.render(animation=True)
    log("wrote frames", sc.frame_start, "-", sc.frame_end, "to", out_dir)


def save_blend(path: str | Path):
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)
    log("saved", path)


def args_after_dashes() -> list[str]:
    """Arguments after '--' (blender -b -P script.py -- --preset draft) or plain python argv."""
    a = sys.argv
    return a[a.index("--") + 1:] if "--" in a else a[1:]
