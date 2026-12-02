"""lookdev_materials.py — swatch sheet of every master-material preset (Part 9 lookdev for materials).

Each preset on a 'shader ball' (sphere on a rounded block) with a soft key, fill and rim, labelled. Output:
renders/lookdev/materials/<date>/swatches.png  (also used as the library thumbnail sheet)

    python3 blender/scripts/lookdev_materials.py [--samples 64] [--cols 7] [--px 300] [--only Metal_Gold,Wax_Beeswax]
"""
import argparse
import datetime
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bpy  # noqa: E402
import pro_tools as pt  # noqa: E402
import master_materials as mm  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--samples', type=int, default=64)
ap.add_argument('--cols', type=int, default=7)
ap.add_argument('--px', type=int, default=300)
ap.add_argument('--only', default='')
ap.add_argument('--out', default='')
a = ap.parse_args(pt.script_args())

pt.reset_scene()
presets = [p for p in mm.PRESETS if not a.only or p in a.only.split(',')]
cols = min(a.cols, len(presets))
rows = math.ceil(len(presets) / cols)
gap = 0.3
font = bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf') if pathlib.Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf').exists() else None
label_mat = mm.emissive_material('M_Label', '#E9DFC8', 1.0)

for i, preset in enumerate(presets):
    cx, cy = (i % cols) * gap, -(i // cols) * gap
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.09, segments=96, ring_count=48, location=(cx, cy, 0.11))
    s = bpy.context.object
    pt.shade_smooth(s)
    pt.assign_master_material(s, preset)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cx, cy, 0.01))
    b = bpy.context.object
    b.scale = (0.2, 0.2, 0.02)
    bpy.ops.object.transform_apply(scale=True)
    pt.apply_pro_bevel(b, width=0.004)
    pt.assign_master_material(b, preset)
    td = bpy.data.curves.new(f'lbl_{preset}', 'FONT')
    td.body = preset.replace('_', ' ')
    td.size = 0.017
    td.align_x = 'CENTER'
    if font:
        td.font = font
    t = bpy.data.objects.new(td.name, td)
    bpy.context.scene.collection.objects.link(t)
    t.location = (cx, cy - 0.125, 0.0201)
    td.materials.append(label_mat)

# floor + backdrop
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, 0))
pt.assign_master_material(bpy.context.object, 'Plaster_Whitewash', **{'Base Color': pt.hex_lin('#3A3634'), 'Color 2': pt.hex_lin('#302C2A')})

W = (cols - 1) * gap
H = (rows - 1) * gap
centre = (W / 2, -H / 2, 0)
pt.area_light('Key', (W / 2 - 2.0, -H / 2 - 2.5, 3.0), centre, 260, 2.5, kelvin=5200)
pt.area_light('Fill', (W / 2 + 3.0, -H / 2 - 1.0, 1.5), centre, 50, 3.0, kelvin=6500)
pt.area_light('Rim', (W / 2, -H / 2 + 4.0, 2.0), centre, 220, 2.0, kelvin=4500)
w = bpy.data.worlds.new('w')
w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = pt.hex_lin('#9AA4B0')
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.15
bpy.context.scene.world = w

cd = bpy.data.cameras.new('cam')
cd.type = 'ORTHO'
cd.ortho_scale = max(W + gap, (H + gap) * cols / rows) * 1.05
cam = bpy.data.objects.new('cam', cd)
bpy.context.scene.collection.objects.link(cam)
cam.location = (W / 2, -H / 2 - 3.0, 3.0)
pt.aim(cam, (W / 2, -H / 2, 0.05))
cd.ortho_scale = max(W + gap, (H + gap) * 1.42) * 1.0

sc = pt.render_settings('final', samples=a.samples, threshold=0.03)
sc.render.resolution_x = cols * a.px
sc.render.resolution_y = int(rows * a.px * 0.75)
cd.sensor_fit = 'HORIZONTAL'
cd.ortho_scale = (W + gap) * 1.02
sc.render.image_settings.color_depth = '8'
out = a.out or str(pt.RENDERS / 'lookdev' / 'materials' / datetime.date.today().isoformat() / 'swatches.png')
pt.render_still(out, cam)
print('WROTE', out)
