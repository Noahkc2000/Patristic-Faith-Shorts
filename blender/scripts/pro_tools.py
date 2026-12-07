"""pro_tools.py — the shared toolbox from BLENDER_PRO_PIPELINE.md Part 10.

Works the same in desktop Blender (`blender -b file.blend -P script.py -- args`) and in the `bpy` Python module
(`python3 script.py args`). Every build / lookdev / render script imports this file:

    import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
    import pro_tools as pt

Plain-English summary of what lives here:
  * scene helpers: reset_scene, script_args, LIB (library folder paths)
  * colour helpers: hex_lin (palette hex -> Blender linear colour), kelvin_rgb (light colour temperature)
  * node helpers used by the material builder: node(), link(), sock()
  * modelling rules: apply_pro_bevel (Part 1.3), segments_for / ensure_curve_resolution (Part 1.4), shade_smooth,
    ground_object (Part 1.8), scatter_instances (Part 1.9)
  * materials: assign_master_material, add_wear_and_grime, uv_checker (Part 3)
  * lights / cameras: setup_light_rig, setup_camera, export_camera_json (Parts 5–6)
  * render_settings('preview' | 'final' | 'premium4k') (Part 7.3), render_still
"""
import json
import math
import os
import pathlib
import random
import sys

import bpy
import mathutils

HERE = pathlib.Path(__file__).resolve().parent
BLENDER_DIR = HERE.parent
LIB = BLENDER_DIR / 'library'
RENDERS = BLENDER_DIR / 'renders'


# ------------------------------------------------------------------ scene / args
def ensure_cycles():
    """In the bpy module Cycles is an add-on that must be switched on once."""
    try:
        import addon_utils
        addon_utils.enable('cycles', default_set=True)
    except Exception:
        pass


def reset_scene():
    """Start from an empty file (no default cube/camera/light)."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ensure_cycles()
    return bpy.context.scene


def script_args():
    """Arguments after '--' (desktop Blender) or after the script name (bpy module)."""
    a = sys.argv
    return a[a.index('--') + 1:] if '--' in a else a[1:]


def save_blend(path):
    path = pathlib.Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(path), compress=True)
    return path


def action_fcurves(obj):
    """All F-curves of an object's action (Blender 4.4+ 'slotted' actions keep them in layers/strips/channelbags)."""
    ad = obj.animation_data
    act = ad.action if ad else None
    if not act:
        return []
    if hasattr(act, 'fcurves') and not hasattr(act, 'layers'):
        return list(act.fcurves)
    out = []
    for layer in act.layers:
        for strip in layer.strips:
            for cb in strip.channelbags:
                out.extend(cb.fcurves)
    return out


def ease_all(obj):
    """Every key Bezier with auto-clamped handles: ease in/out, never linear (Part 6.5)."""
    for fc in action_fcurves(obj):
        for k in fc.keyframe_points:
            k.interpolation = 'BEZIER'
            k.handle_left_type = k.handle_right_type = 'AUTO_CLAMPED'


# ------------------------------------------------------------------ colour
def hex_lin(h, a=1.0):
    """'#RRGGBB' (sRGB, like the palette in CLAUDE.md) -> linear RGBA for Blender colour sockets."""
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c) + (a,)


def kelvin_rgb(k):
    """Colour temperature -> linear RGB (Tanner Helland fit, then sRGB->linear). 1850 K candle, 5500 K day, 7000 K moon."""
    t = k / 100.0
    r = 255 if t <= 66 else 329.698727446 * ((t - 60) ** -0.1332047592)
    g = 99.4708025861 * math.log(t) - 161.1195681661 if t <= 66 else 288.1221695283 * ((t - 60) ** -0.0755148492)
    b = 255 if t >= 66 else (0 if t <= 19 else 138.5177312231 * math.log(t - 10) - 305.0447927307)
    srgb = [min(255, max(0, v)) / 255 for v in (r, g, b)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in srgb)


# ------------------------------------------------------------------ node helpers
def node(nt, kind, loc=(0, 0), **props):
    n = nt.nodes.new(kind)
    n.location = loc
    for k, v in props.items():
        setattr(n, k, v)
    return n


def sock(sockets, name, kind=None):
    """Find a socket by name (and optionally type: 'RGBA', 'VALUE', 'VECTOR', 'SHADER'), skipping hidden duplicates."""
    for s in sockets:
        if (s.name == name or s.identifier == name) and s.enabled and (kind is None or s.type == kind):
            return s
    for s in sockets:
        if s.name == name or s.identifier == name:
            return s
    raise KeyError(f'socket {name!r} not found in {[x.name for x in sockets]}')


def link(nt, a, b):
    nt.links.new(a, b)


def mix_rgb(nt, loc, fac, a, b, blend='MIX'):
    m = node(nt, 'ShaderNodeMix', loc, data_type='RGBA', blend_type=blend)
    for src, dst in ((fac, sock(m.inputs, 'Factor', 'VALUE')), (a, sock(m.inputs, 'A', 'RGBA')), (b, sock(m.inputs, 'B', 'RGBA'))):
        if isinstance(src, (int, float)):
            dst.default_value = src
        elif isinstance(src, tuple):
            dst.default_value = src
        else:
            link(nt, src, dst)
    return sock(m.outputs, 'Result', 'RGBA')


def math_node(nt, loc, op, a, b=None, clamp=False):
    m = node(nt, 'ShaderNodeMath', loc, operation=op, use_clamp=clamp)
    for i, src in enumerate((a, b)):
        if src is None:
            continue
        if isinstance(src, (int, float)):
            m.inputs[i].default_value = src
        else:
            link(nt, src, m.inputs[i])
    return m.outputs[0]


# ------------------------------------------------------------------ modelling rules
def shade_smooth(obj, angle_deg=30):
    """Smooth curved faces, keep hard edges sharp (Blender 4.1+ 'smooth by angle')."""
    me = obj.data
    if hasattr(me, 'shade_smooth'):
        me.shade_smooth()
    else:
        for p in me.polygons:
            p.use_smooth = True
    try:
        me.set_sharp_from_angle(angle=math.radians(angle_deg))
    except Exception:
        pass


def apply_pro_bevel(obj, width=None, segments=3, angle_deg=30, weighted=True):
    """Part 1.3: every hard edge gets a bevel ≈ 0.5–2 % of the smallest dimension, harden normals + Weighted Normal."""
    if width is None:
        dims = [d for d in obj.dimensions if d > 1e-5]
        width = max(0.0005, 0.012 * min(dims)) if dims else 0.002
    b = obj.modifiers.new('ProBevel', 'BEVEL')
    b.width = width
    b.segments = segments
    b.limit_method = 'ANGLE'
    b.angle_limit = math.radians(angle_deg)
    b.harden_normals = True
    b.miter_outer = 'MITER_ARC'
    b.use_clamp_overlap = True
    if weighted:
        w = obj.modifiers.new('ProWeightedNormal', 'WEIGHTED_NORMAL')
        w.keep_sharp = True
        w.mode = 'FACE_AREA_WITH_ANGLE'
    return b


def segments_for(radius, distance, lens_mm=50, res_y=3840, sensor_mm=36, max_facet_px=4, minimum=24, maximum=512):
    """Part 1.4: how many segments a circle of `radius` needs so no facet is longer than `max_facet_px` on screen.

    For a vertical 9:16 frame the 36 mm sensor fits the HEIGHT (sensor_fit VERTICAL), so px-per-metre at the subject
    = res_y * lens / (sensor * distance).
    """
    px_per_m = res_y * lens_mm / (sensor_mm * max(distance, 1e-3))
    circumference_px = 2 * math.pi * radius * px_per_m
    n = int(math.ceil(circumference_px / max_facet_px))
    n = max(minimum, min(maximum, n))
    return n + (n % 2)


def ensure_curve_resolution(obj, camera, max_facet_px=4, res_y=3840):
    """Raise Subdivision Surface render levels / curve resolution until silhouettes are smooth in this camera."""
    d = (obj.matrix_world.translation - camera.matrix_world.translation).length
    size = max(obj.dimensions) / 2 or 0.01
    need = segments_for(size, d, camera.data.lens, res_y, camera.data.sensor_width, max_facet_px)
    if obj.type == 'CURVE':
        obj.data.render_resolution_u = max(obj.data.render_resolution_u, min(64, need // 8))
        obj.data.resolution_u = max(obj.data.resolution_u, 12)
        return need
    sub = next((m for m in obj.modifiers if m.type == 'SUBSURF'), None)
    if sub:
        base = max(8, int(math.sqrt(len(obj.data.vertices))))
        lvl = 1
        while base * (2 ** lvl) < need and lvl < 4:
            lvl += 1
        sub.render_levels = max(sub.render_levels, lvl)
    return need


def ground_object(obj, surface_z=0.0, rot_jitter_deg=4.0, seed=None):
    """Part 1.8: drop the object so its lowest point touches the surface, with a small natural random turn."""
    rnd = random.Random(seed)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(deps)
    zs = [(obj.matrix_world @ mathutils.Vector(c)).z for c in ev.bound_box]
    obj.location.z += surface_z - min(zs)
    obj.rotation_euler.z += math.radians(rnd.uniform(-rot_jitter_deg, rot_jitter_deg))
    return obj


def scatter_instances(source_objs, area_min, area_max, count, min_dist, z=0.0, scale_var=0.06, seed=1, collection=None):
    """Part 1.9: Poisson-disc scattering (dart throwing) with random rotation/scale; returns the new linked duplicates."""
    rnd = random.Random(seed)
    pts, tries = [], 0
    while len(pts) < count and tries < count * 200:
        tries += 1
        p = (rnd.uniform(area_min[0], area_max[0]), rnd.uniform(area_min[1], area_max[1]))
        if all((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 >= min_dist ** 2 for q in pts):
            pts.append(p)
    out = []
    coll = collection or bpy.context.scene.collection
    for i, (x, y) in enumerate(pts):
        src = source_objs[i % len(source_objs)]
        o = src.copy()
        coll.objects.link(o)
        o.location = (x, y, z)
        o.rotation_euler.z = rnd.uniform(0, 2 * math.pi)
        s = 1 + rnd.uniform(-scale_var, scale_var)
        o.scale = (s, s, s)
        o['tint'] = rnd.random()          # read by materials through an Attribute node (per-instance tint)
        out.append(o)
    return out


# ------------------------------------------------------------------ materials
def assign_master_material(obj, preset, **overrides):
    """Give obj a material from the master library (built in memory from the same code that writes
    library/materials/master_materials.blend, so it is always identical). overrides = group input values,
    e.g. assign_master_material(book, 'Leather_Brown', **{'Wear Amount': 0.6})."""
    import master_materials as mm
    mat = mm.material(preset, **overrides)
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    return mat


def add_wear_and_grime(material, ao_amount=None, edge_amount=None, dust_amount=None):
    """Set the wear/grime/dust masks on a master-material instance (Part 3.3)."""
    g = next((n for n in material.node_tree.nodes if n.type == 'GROUP'), None)
    if not g:
        return material
    for name, v in (('Grime Amount', ao_amount), ('Wear Amount', edge_amount), ('Dust Amount', dust_amount)):
        if v is not None and name in g.inputs:
            g.inputs[name].default_value = v
    return material


def uv_checker(obj, squares_per_m=40):
    """Part 1.6 test: swap in a checker material to reveal UV stretching. Returns the original materials to restore."""
    keep = [m for m in obj.data.materials]
    mat = bpy.data.materials.get('QA_UVChecker') or bpy.data.materials.new('QA_UVChecker')
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    uv = node(nt, 'ShaderNodeTexCoord', (-600, 0))
    ck = node(nt, 'ShaderNodeTexChecker', (-400, 0))
    ck.inputs['Scale'].default_value = squares_per_m
    em = node(nt, 'ShaderNodeEmission', (-150, 0))
    out = node(nt, 'ShaderNodeOutputMaterial', (100, 0))
    link(nt, uv.outputs['UV'], ck.inputs['Vector'])
    link(nt, ck.outputs['Color'], em.inputs['Color'])
    link(nt, em.outputs[0], out.inputs['Surface'])
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return keep


def check_texture_resolution(obj, camera, res_y=3840):
    """Part 1.6: report image textures with fewer pixels than the screen pixels they cover (procedural = always OK)."""
    d = (obj.matrix_world.translation - camera.matrix_world.translation).length
    px_per_m = res_y * camera.data.lens / (camera.data.sensor_width * max(d, 1e-3))
    screen_px = max(obj.dimensions) * px_per_m
    report = []
    for m in obj.data.materials:
        if not m or not m.use_nodes:
            continue
        for n in m.node_tree.nodes:
            if n.type == 'TEX_IMAGE' and n.image:
                w = max(n.image.size)
                report.append((m.name, n.image.name, w, int(screen_px), 'OK' if w >= screen_px else 'TOO SMALL'))
    return report or [(obj.name, 'procedural', '-', int(screen_px), 'OK')]


# ------------------------------------------------------------------ lights
def setup_light_rig(name, collection_name=None):
    """Append a lighting rig collection from library/lighting/<name>.blend into the current scene."""
    path = LIB / 'lighting' / f'{name}.blend'
    cname = collection_name or f'RIG_{name}'
    with bpy.data.libraries.load(str(path), link=False) as (src, dst):
        dst.collections = [c for c in src.collections if c == cname]
        dst.worlds = list(src.worlds)
    for c in dst.collections:
        bpy.context.scene.collection.children.link(c)
    if dst.worlds:
        bpy.context.scene.world = dst.worlds[0]
    return dst.collections[0] if dst.collections else None


def area_light(name, loc, target, energy, size, kelvin=5500, color=None, shape='RECTANGLE', size_y=None, collection=None):
    ld = bpy.data.lights.new(name, 'AREA')
    ld.energy = energy
    ld.shape = shape
    ld.size = size
    if size_y:
        ld.size_y = size_y
    ld.color = color or kelvin_rgb(kelvin)
    o = bpy.data.objects.new(name, ld)
    (collection or bpy.context.scene.collection).objects.link(o)
    o.location = loc
    o.visible_camera = False             # the light lights the scene; it is never seen as a panel in frame
    aim(o, target)
    return o


def point_light(name, loc, energy, radius=0.01, kelvin=1850, color=None, collection=None):
    ld = bpy.data.lights.new(name, 'POINT')
    ld.energy = energy
    ld.shadow_soft_size = radius
    ld.color = color or kelvin_rgb(kelvin)
    o = bpy.data.objects.new(name, ld)
    (collection or bpy.context.scene.collection).objects.link(o)
    o.location = loc
    o.visible_camera = False
    return o


def aim(obj, target):
    d = mathutils.Vector(target) - mathutils.Vector(obj.location)
    obj.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


# ------------------------------------------------------------------ cameras (Part 6.1 lens table)
SHOTS = {
    #  name               lens  f-stop  use
    'establishing':     (20,   8.0),   # rooms, landscapes, scale (16–24 mm, f/8–11)
    'wide_character':   (28,   5.6),   # character in environment (24–35 mm)
    'medium':           (50,   4.5),   # conversation, gestures (35–50 mm)
    'closeup':          (70,   3.2),   # faces (50–85 mm)
    'insert':           (100,  4.0),   # hero props, hands, books (85–135 mm)
    'ecu':              (135,  5.6),   # seals, engravings, eyes (100–150 mm)
}


def setup_camera(shot_type, location, target, focus=None, lens=None, fstop=None, name=None, res=(2160, 3840), collection=None):
    """A 9:16 camera from the lens table, aimed at `target`, focused exactly on `focus` (an object or a point)."""
    lens0, f0 = SHOTS[shot_type]
    cd = bpy.data.cameras.new(name or f'CAM_{shot_type}')
    cd.lens = lens or lens0
    cd.sensor_fit = 'VERTICAL'          # 36 mm across the frame HEIGHT for vertical Shorts
    cd.sensor_width = 36
    cd.sensor_height = 36
    cd.clip_start = 0.01
    cd.clip_end = 200
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = fstop or f0
    cd.dof.aperture_blades = 7
    cam = bpy.data.objects.new(name or f'CAM_{shot_type}', cd)
    (collection or bpy.context.scene.collection).objects.link(cam)
    cam.location = location
    aim(cam, target)
    if focus is not None:
        if isinstance(focus, bpy.types.Object):
            cd.dof.focus_object = focus
        else:
            cd.dof.focus_distance = (mathutils.Vector(focus) - mathutils.Vector(location)).length
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    return cam


def export_camera_json(camera, frame_range, path, res=(1080, 1920)):
    """Per-frame camera matrix + focal length in px, for placing 2D characters with the same projection
    (same format as blender/build_scene.py: Remotion cam.placePerson reads it)."""
    sc = bpy.context.scene
    frames = []
    for f in range(frame_range[0], frame_range[1] + 1):
        sc.frame_set(f)
        cd = camera.data
        focal_px = cd.lens / cd.sensor_height * res[1] if cd.sensor_fit == 'VERTICAL' else cd.lens / cd.sensor_width * res[0]
        frames.append({'frame': f, 'matrix_world': [list(r) for r in camera.matrix_world],
                       'focal_px': focal_px, 'shift': [cd.shift_x, cd.shift_y], 'res': list(res)})
    pathlib.Path(path).parent.mkdir(parents=True, exist_ok=True)
    pathlib.Path(path).write_text(json.dumps({'camera': camera.name, 'frames': frames}, indent=1))
    return path


# ------------------------------------------------------------------ render settings (Part 7.3)
def render_settings(mode='preview', res=(2160, 3840), samples=None, threshold=None, device=None):
    """'preview' = 50 % res, threshold 0.05 · 'final' = 1080x1920, threshold 0.01 · 'premium4k' = 2160x3840, 0.01.

    Colour: AgX so highlights roll off (no clipped white blobs). Denoise with OpenImageDenoise + albedo + normal.
    Pixel filter 1.5 (Blackman-Harris). Light clamp only on indirect light (kills fireflies, keeps direct highlights).
    Texture limits OFF. 16-bit PNG.
    """
    ensure_cycles()
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    cy = sc.cycles
    dev = device or os.environ.get('AFA_DEVICE', 'AUTO')
    cy.device = 'CPU'
    if dev != 'CPU':
        try:
            prefs = bpy.context.preferences.addons['cycles'].preferences
            for kind in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI', 'METAL'):
                try:
                    prefs.compute_device_type = kind
                except TypeError:
                    continue
                prefs.refresh_devices()
                gpus = [d for d in prefs.devices if d.type == kind]
                if gpus:
                    for d in prefs.devices:
                        d.use = d.type == kind
                    cy.device = 'GPU'
                    break
        except Exception:
            pass
    if mode == 'preview':
        res_final, th, spp = res, 0.05, 128
        sc.render.resolution_percentage = 50
    elif mode == 'final':
        res_final, th, spp = (1080, 1920), 0.01, 1024
        sc.render.resolution_percentage = 100
    else:
        res_final, th, spp = (2160, 3840), 0.01, 1024
        sc.render.resolution_percentage = 100
    sc.render.resolution_x, sc.render.resolution_y = res_final if mode != 'preview' else res
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = threshold or th
    cy.samples = samples or spp
    cy.adaptive_min_samples = 0
    cy.use_denoising = True
    for attr, val in (('denoiser', 'OPENIMAGEDENOISE'), ('denoising_input_passes', 'RGB_ALBEDO_NORMAL'),
                      ('denoising_prefilter', 'ACCURATE'), ('denoising_quality', 'HIGH')):
        try:
            setattr(cy, attr, val)
        except Exception:
            pass
    for target in (cy, sc.render):
        for attr in ('filter_width', 'filter_size'):
            if hasattr(target, attr):
                try:
                    setattr(target, attr, 1.5)
                except Exception:
                    pass
    cy.sample_clamp_direct = 0.0
    cy.sample_clamp_indirect = 10.0
    cy.max_bounces = 12
    cy.diffuse_bounces = 4
    cy.glossy_bounces = 6
    cy.transmission_bounces = 12
    cy.transparent_max_bounces = 16
    cy.caustics_reflective = False
    cy.caustics_refractive = False
    cy.blur_glossy = 0.5
    sc.render.use_simplify = False                       # texture limits off for finals
    sc.render.use_motion_blur = False
    try:
        sc.view_settings.view_transform = 'AgX'
        sc.view_settings.look = 'AgX - Medium High Contrast'
    except Exception:
        try:
            sc.view_settings.look = 'None'
        except Exception:
            pass
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_depth = '16'
    sc.render.image_settings.color_mode = 'RGB'
    sc.render.film_transparent = False
    return sc


def render_still(path, camera=None):
    sc = bpy.context.scene
    if camera:
        sc.camera = camera
    pathlib.Path(path).parent.mkdir(parents=True, exist_ok=True)
    sc.render.filepath = str(path)
    # transparent film must be SAVED with alpha (fig tree v2: RGB PNGs lost the holdout transparency)
    sc.render.image_settings.color_mode = 'RGBA' if sc.render.film_transparent else 'RGB'
    bpy.ops.render.render(write_still=True)
    return path


def world_to_px(camera, point):
    """Where a 3D point lands in the rendered image (pixels, origin top-left)."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    co = world_to_camera_view(sc, camera, mathutils.Vector(point))
    w = sc.render.resolution_x * sc.render.resolution_percentage / 100
    h = sc.render.resolution_y * sc.render.resolution_percentage / 100
    return (co.x * w, (1 - co.y) * h, co.z)
