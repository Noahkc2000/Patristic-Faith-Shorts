"""STICKMAN VIDEOS — "Told by Noah" profile picture: a clean 3D chair for the 2D Noah to sit in.

Plain English: loads a free (CC0) Poly Haven chair model from assets/models/, sets it on a soft curved studio backdrop in
one colour, lights it with a studio HDRI (+ one soft key light), and renders from a slight angle:
  <name>_bg.png  the backdrop + whole chair (goes BEHIND Noah)
  <name>_fg.png  only the near armrest, transparent elsewhere (goes IN FRONT of Noah's body, under his arm)
  <name>.json    where Noah's hips, knees, feet and the armrest top land in the picture, and how many pixels = 1 metre
Remotion (src/stickman/BrandV3.tsx) stacks: bg → Noah's body → his legs → fg → his arms + props.

Run:  python3 blender_scripts/stickman_noah_chair.py --chair mid_century_lounge_chair --yaw 30 --color "#F3DFC1" --name lounge_r
Rules followed (CLAUDE.md, Blender rendering rules): Cycles, GPU if present else CPU (said in the log), OpenImageDenoise,
AgX Medium High Contrast, HDRI world through a Mapping node, imported model (never primitives for furniture) with smooth
shading + bevel, 50 mm lens with depth of field focused on Noah's chest.
"""
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'blender' / 'scripts'))
import bpy  # noqa: E402
import mathutils  # noqa: E402
import pro_tools as pt  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'stickman' / 'brand'
A = pt.script_args()


def arg(name, default):
    return A[A.index(name) + 1] if name in A else default


CHAIR = arg('--chair', 'mid_century_lounge_chair')
YAW = float(arg('--yaw', '30'))            # camera angle around the chair (deg); + = camera on the chair's +x side
COLOR = arg('--color', '#F3DFC1')
NAME = arg('--name', 'lounge_r')
SAMPLES = int(arg('--samples', '96'))
RES = int(arg('--res', '1200'))
SIDE = 1 if YAW >= 0 else -1

# per-chair measurements (metres, chair space; found by ray casts): where the sitter's hips go, the inner face of the arms,
# where the backrest starts, the seat's front edge and the armrest top
CH = {
    'mid_century_lounge_chair': dict(hip=(0, 0.0, 0.40), arm_x=0.335, back_y=0.12, front_y=-0.46, seat_front_z=0.50, arm_top=(0.42, -0.15, 0.69)),
    'modern_arm_chair_01': dict(hip=(0, 0.12, 0.55), arm_x=0.325, back_y=0.22, front_y=-0.36, seat_front_z=0.54, arm_top=(0.37, -0.1, 0.72)),
}[CHAIR]

sc = pt.reset_scene()

# ── chair (imported CC0 model) ──
bpy.ops.import_scene.gltf(filepath=str(ROOT / 'assets' / 'models' / CHAIR / f'{CHAIR}_1k.gltf'))
chair = [o for o in sc.objects if o.type == 'MESH']
SMOOTH = float(arg('--smooth', '0.35'))   # normal-map strength: lower = cleaner, less wrinkled leather
for o in chair:
    for m in o.data.materials:
        if m and m.use_nodes:
            for n in m.node_tree.nodes:
                if n.type == 'NORMAL_MAP':
                    n.inputs['Strength'].default_value = SMOOTH
    pt.shade_smooth(o, 35)
    bev = o.modifiers.new('Bevel', 'BEVEL')
    bev.width = 0.002
    bev.segments = 2
    bev.limit_method = 'ANGLE'
    bev.angle_limit = math.radians(35)

# ── studio backdrop (a simple curved sweep — primitives are fine for backdrops) ──
def sweep(color):
    verts, faces = [], []
    W, R = 6.0, 0.9
    prof = [(-4.0, 0.0)]
    prof += [(1.4 + R * math.sin(a), R - R * math.cos(a)) for a in [i * (math.pi / 2) / 12 for i in range(13)]]
    prof += [(1.4 + R, 5.0)]
    for i, (y, z) in enumerate(prof):
        verts += [(-W, y, z), (W, y, z)]
        if i:
            a = 2 * (i - 1)
            faces.append((a, a + 1, a + 3, a + 2))
    me = bpy.data.meshes.new('Sweep')
    me.from_pydata(verts, [], faces)
    ob = bpy.data.objects.new('Sweep', me)
    sc.collection.objects.link(ob)
    for p in me.polygons:
        p.use_smooth = True
    m = bpy.data.materials.new('SweepMat')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = pt.hex_lin(color)
    b.inputs['Roughness'].default_value = 0.92
    ob.data.materials.append(m)
    return ob


back = sweep(COLOR)
# rotate the backdrop with the camera so it always faces it
back.rotation_euler.z = math.radians(YAW)

# ── world: studio HDRI through a Mapping node (rotation places the key) ──
w = bpy.data.worlds.new('Studio')
sc.world = w
w.use_nodes = True
nt = w.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
tc = nt.nodes.new('ShaderNodeTexCoord')
mp = nt.nodes.new('ShaderNodeMapping')
env = nt.nodes.new('ShaderNodeTexEnvironment')
bg = nt.nodes.new('ShaderNodeBackground')
wo = nt.nodes.new('ShaderNodeOutputWorld')
env.image = bpy.data.images.load(str(ROOT / 'assets' / 'hdris' / 'studio_small_08_2k.hdr'))
mp.inputs['Rotation'].default_value[2] = math.radians(140 * SIDE)
bg.inputs['Strength'].default_value = 1.0
nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
nt.links.new(env.outputs['Color'], bg.inputs['Color'])
nt.links.new(bg.outputs['Background'], wo.inputs['Surface'])

# one soft key from the front, on the far side from the camera (gives the chair shape and a soft floor shadow)
ky = math.radians(YAW - 55 * SIDE)
pt.area_light('Key', (math.sin(ky) * 3.2, -math.cos(ky) * 3.2, 3.0), (0, 0, 0.6), 260, 2.2, kelvin=5200)

# ── camera: slight angle, a little above, 50 mm, shallow depth of field on Noah's chest ──
hip = mathutils.Vector(CH['hip'])
chest = hip + mathutils.Vector((0, 0, 0.55))
aim = hip + mathutils.Vector((0, -0.05, 0.62))
d = 3.0
cam_loc = (math.sin(math.radians(YAW)) * d, -math.cos(math.radians(YAW)) * d, 1.55)
cam = pt.setup_camera('medium', cam_loc, tuple(aim), focus=tuple(chest), lens=50, fstop=2.8, name='CAM', res=(RES, RES))
sc.camera = cam

pt.render_settings('final', samples=SAMPLES, threshold=0.02)
sc.render.resolution_x = sc.render.resolution_y = RES
sc.render.image_settings.color_depth = '8'
print('RENDER DEVICE:', sc.cycles.device, '(no GPU in this machine → CPU)' if sc.cycles.device == 'CPU' else '')

OUT.mkdir(parents=True, exist_ok=True)

# ── 1. background plate: backdrop + whole chair ──
pt.render_still(OUT / f'{NAME}_bg.png', cam)

# ── 2. foreground plate: only the near armrest (holdout planes hide everything behind the armrest's inner face and
#       everything behind Noah's back), transparent film, no backdrop ──
back.hide_render = True
sc.render.film_transparent = True
sc.render.image_settings.color_mode = 'RGBA'


def holdout_plane(name, loc, rot):
    bpy.ops.mesh.primitive_plane_add(size=6, location=loc, rotation=rot)
    ob = bpy.context.active_object
    ob.name = name
    ob.is_holdout = True
    return ob


holdout_plane('HoldSide', (SIDE * CH['arm_x'], 0, 1.5), (0, math.radians(90), 0))
holdout_plane('HoldBack', (0, CH['back_y'], 1.5), (math.radians(90), 0, 0))
pt.render_still(OUT / f'{NAME}_fg.png', cam)

# ── 3. anchors for Remotion (pixels in the RES×RES image) ──
def px(p):
    x, y, _ = pt.world_to_px(cam, p)
    return [round(x, 1), round(y, 1)]


up = px(tuple(hip + mathutils.Vector((0, 0, 0.5))))
h = px(tuple(hip))
px_per_m = math.hypot(up[0] - h[0], up[1] - h[1]) / 0.5
fy, fz = CH['front_y'], CH['seat_front_z']
data = {
    'chair': CHAIR, 'yaw': YAW, 'res': RES, 'color': COLOR, 'px_per_m': round(px_per_m, 2),
    'hip': h,
    'knee': {'l': px((-0.11, fy - 0.04, fz + 0.03)), 'r': px((0.11, fy - 0.04, fz + 0.03))},
    'foot': {'l': px((-0.13, fy - 0.16, 0.0)), 'r': px((0.13, fy - 0.16, 0.0))},
    'armTop': px((SIDE * CH['arm_top'][0], CH['arm_top'][1], CH['arm_top'][2])),
    'farArmTop': px((-SIDE * CH['arm_top'][0], CH['arm_top'][1], CH['arm_top'][2])),
    'lap': px((0, fy + 0.12, fz + 0.12)),
}
(OUT / f'{NAME}.json').write_text(json.dumps(data, indent=1))
print('WROTE', NAME, json.dumps(data))
