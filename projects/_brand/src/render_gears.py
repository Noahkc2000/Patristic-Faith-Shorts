"""Three meshing machined gears (steel + brass), transparent studio still. python3 render_gears.py OUT.png"""
import sys, math, os, bpy, bmesh, addon_utils
from mathutils import Vector
out = sys.argv[1]; ROOT = os.path.dirname(os.path.abspath(__file__)) + '/../../../'
bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('cycles')
sc = bpy.context.scene
def metal(name, col, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = rough
    # fine brushed noise on roughness
    n = m.node_tree.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 180; n.inputs['Detail'].default_value = 8
    mr = m.node_tree.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = rough * .7; mr.inputs['To Max'].default_value = rough * 1.4
    m.node_tree.links.new(n.outputs['Fac'], mr.inputs['Value']); m.node_tree.links.new(mr.outputs['Result'], b.inputs['Roughness'])
    return m
STEEL = metal('steel', (.62, .64, .67), .28); BRASS = metal('brass', (.80, .58, .26), .3); DARK = metal('dark', (.18, .18, .2), .35)
def gear(teeth, module, thick, x, y, rot, mat, spokes=5):
    R = teeth * module / 2; ro = R + module; rr = R - 1.25 * module
    bm = bmesh.new(); verts = []
    N = teeth * 8
    for i in range(N):
        a = 2 * math.pi * i / N + rot; ph = (i % 8) / 8
        r = rr if ph < .25 else (ro if .4 < ph < .85 else (rr + (ro - rr) * ((ph - .25) / .15) if ph <= .4 else ro - (ro - rr) * ((ph - .85) / .15)))
        verts.append(bm.verts.new((x + r * math.cos(a), y + r * math.sin(a), 0)))
    f = bm.faces.new(verts)
    # hub hole + spoke windows as separate cut via boolean later; extrude
    ext = bmesh.ops.extrude_face_region(bm, geom=[f]); bmesh.ops.translate(bm, verts=[v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)], vec=(0, 0, thick))
    me = bpy.data.meshes.new('g'); bm.to_mesh(me); o = bpy.data.objects.new('g', me); sc.collection.objects.link(o)
    o.data.materials.append(mat)
    # cutters: centre bore + spoke windows
    cut = []
    def cyl(cx, cy, r, d=0):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=thick * 3, location=(cx, cy, thick / 2), vertices=64); c = bpy.context.active_object; cut.append(c); return c
    cyl(x, y, R * .14)
    win_r = (rr * .62); wr = rr * .26
    for k in range(spokes):
        a = 2 * math.pi * k / spokes + rot; cyl(x + win_r * math.cos(a), y + win_r * math.sin(a), wr)
    for c in cut:
        md = o.modifiers.new('b', 'BOOLEAN'); md.object = c; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'
    bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    for c in cut: bpy.data.objects.remove(c)
    bv = o.modifiers.new('bev', 'BEVEL'); bv.width = module * .08; bv.segments = 3; bv.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth(); o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else None
    # hub boss
    bpy.ops.mesh.primitive_cylinder_add(radius=R * .26, depth=thick * 1.5, location=(x, y, thick * .75), vertices=64)
    h = bpy.context.active_object; h.data.materials.append(DARK)
    hb = h.modifiers.new('bev', 'BEVEL'); hb.width = module * .1; hb.segments = 3
    bpy.ops.mesh.primitive_cylinder_add(radius=R * .12, depth=thick * 1.6, location=(x, y, thick * .78), vertices=48)
    bpy.context.active_object.data.materials.append(bpy.data.materials.new('hole'))
    bpy.context.active_object.active_material.diffuse_color = (0, 0, 0, 1)
    return R
m = .1
R1 = gear(24, m, .28, 0, 0, 0, STEEL, 6)
R2 = gear(14, m, .28, (24 + 14) * m / 2 + .035, 0, math.pi / 14, BRASS, 5)
a = math.radians(118); d = (24 + 18) * m / 2 + .035
gear(18, m, .28, d * math.cos(a), d * math.sin(a), math.pi / 18 * .5, BRASS, 5)
# camera + light
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.lens = 70
ctr = Vector((0.3, 0.35, .1)); cam.location = ctr + Vector((0.9, -4.2, 6.2)) * 1.35
cam.rotation_euler = (ctr - cam.location).to_track_quat('-Z', 'Y').to_euler()
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree
env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(f'{ROOT}assets/hdris/studio_small_08_2k.exr')
nt.links.new(env.outputs['Color'], nt.nodes['Background'].inputs['Color'])
for loc, e, s in [((-3, -3, 5), 900, 3), ((4, 3, 3), 700, 2)]:
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); l.data.energy = e; l.data.size = s; l.location = loc
    l.rotation_euler = (ctr - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(l)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 64; sc.cycles.use_denoising = True
sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 900
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = out
bpy.ops.render.render(write_still=True); print('DONE')
