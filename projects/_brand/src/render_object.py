"""Render one Poly Haven glTF model as a transparent studio still.
python3 render_object.py NAME OUT.png [yaw_deg] [elev_deg] [size] [roll_deg]"""
import sys, math, os, bpy, addon_utils
from mathutils import Vector, Euler
name, out = sys.argv[1], sys.argv[2]
yaw = float(sys.argv[3]) if len(sys.argv) > 3 else 35
elev = float(sys.argv[4]) if len(sys.argv) > 4 else 22
size = int(sys.argv[5]) if len(sys.argv) > 5 else 900
roll = float(sys.argv[6]) if len(sys.argv) > 6 else 0
ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../../../'
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('cycles')
bpy.ops.import_scene.gltf(filepath=f'{ROOT}assets/models/polyhaven/{name}/{name}.gltf')
objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
# parent everything to an empty so we can spin it
piv = bpy.data.objects.new('piv', None); bpy.context.scene.collection.objects.link(piv)
for o in bpy.context.scene.objects:
    if o.parent is None and o is not piv: o.parent = piv
piv.rotation_euler = Euler((math.radians(roll), 0, math.radians(yaw)))
bpy.context.view_layer.update()
pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
mn = Vector([min(p[i] for p in pts) for i in range(3)]); mx = Vector([max(p[i] for p in pts) for i in range(3)])
ctr = (mn + mx) / 2; rad = (mx - mn).length / 2
sc = bpy.context.scene
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.lens = 70
dist = rad / math.sin(math.atan(18 / 70)) * 1.04
e = math.radians(elev)
cam.location = ctr + Vector((0, -math.cos(e), math.sin(e))) * dist
cam.rotation_euler = (ctr - cam.location).to_track_quat('-Z', 'Y').to_euler()
# world: studio HDRI, hidden from camera
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree
env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(f'{ROOT}assets/hdris/studio_small_08_2k.exr')
mp = nt.nodes.new('ShaderNodeMapping'); tc = nt.nodes.new('ShaderNodeTexCoord'); mp.inputs['Rotation'].default_value[2] = math.radians(60)
nt.links.new(tc.outputs['Generated'], mp.inputs['Vector']); nt.links.new(mp.outputs['Vector'], env.inputs['Vector'])
nt.links.new(env.outputs['Color'], nt.nodes['Background'].inputs['Color']); nt.nodes['Background'].inputs['Strength'].default_value = 1.0
# key + rim area lights
def area(loc, energy, s):
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); l.data.energy = energy * rad * rad; l.data.size = s * rad
    l.location = ctr + Vector(loc) * rad * 3; l.rotation_euler = (ctr - l.location).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(l)
area((-1.2, -1.0, 1.3), 900, 1.6); area((1.4, 1.2, 0.8), 1100, 1.0); area((1.3, -1.0, 0.2), 200, 2.0)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 56; sc.cycles.use_denoising = True
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = size
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = out
bpy.ops.render.render(write_still=True)
print('DONE', out)
