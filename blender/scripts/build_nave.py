"""build_nave.py — a present-day Orthodox church nave for "One Letter" (3D): "Every Sunday the Church still confesses it".

Layout per INTERIORS_AND_3D.md §7 / BLENDER_PRO_PIPELINE.md 4.2: iconostasis across the east end with the Royal Doors in the
middle, Christ on the RIGHT of the doors, the Theotokos on the LEFT, St. John the Baptist right of Christ, the church's saint
(St. Nicholas) left of the Theotokos, deacon doors; a three-bar cross above; solea step; beeswax candles on brass stands
(manoualia); red lampadas before the icons; marble floor; few benches only along the walls (no pew-filled nave); round-arched
windows; a dome drum light from above. Light story: "Sunday morning: sun through the south windows + hundreds of candle points".
Icons are image textures rendered from the channel's own 2D rig (src/iota3d/IconTextures.tsx) so they match the style.

Axes: x across (−5 … 5), y toward the east (0 → 12 = iconostasis), z up. Metres.
Run:  python3 blender/scripts/build_nave.py --shots icon,people [--pct 25 --samples 16]
"""
import argparse
import json
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bpy  # noqa: E402
import bmesh  # noqa: E402

import pro_tools as pt  # noqa: E402
import master_materials as mm  # noqa: E402
import props_hero as ph  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--shots', default='icon,people')
ap.add_argument('--pct', type=int, default=100)
ap.add_argument('--samples', type=int, default=64)
ap.add_argument('--threshold', type=float, default=0.04)
ap.add_argument('--save-blend', action='store_true')
ap.add_argument('--out', default='public/sets')
a = ap.parse_args(pt.script_args())
ROOT = pathlib.Path(__file__).resolve().parents[2]
ICONS = pt.LIB / 'textures' / 'icons'
W, L, H, T = 10.0, 14.0, 7.5, 0.7
IY = 11.6                       # iconostasis plane (west face)
rnd = random.Random(7)

pt.reset_scene()
sc = bpy.context.scene
root = ph.new_coll('SET_nave')
arch = ph.new_coll('ARCH', root)
ico = ph.new_coll('ICONOSTASIS', root)
furn = ph.new_coll('FURNITURE', root)
lights = ph.new_coll('LIGHTS', root)
cams = ph.new_coll('CAMERAS', root)

M_PLASTER = mm.material('Plaster_Whitewash', **{'Base Color': pt.hex_lin('#EDE3CF'), 'Color 2': pt.hex_lin('#D9CBAF'), 'Grime Amount': 0.5})
M_MARBLE = mm.material('Stone_Marble_Polished')
M_MARBLE_D = mm.material('Stone_Marble_Polished', **{'Base Color': pt.hex_lin('#8C7A68'), 'Color 2': pt.hex_lin('#6A5A4A')})
M_WOOD = mm.material('Wood_Finished_Walnut')
M_MARBLE_C = mm.material('Stone_Marble_Polished', **{'Base Color': pt.hex_lin('#E4D6BC'), 'Color 2': pt.hex_lin('#CDBB98')})
M_GILT = mm.material('Metal_Gold_Leaf')
M_BRASS = mm.material('Metal_Brass')
M_WAX = mm.material('Wax_Beeswax')
M_SAND = mm.material('Sand_HolyLand')


def cut(obj, cutters):
    for c in cutters:
        m = obj.modifiers.new(c.name, 'BOOLEAN')
        m.object, m.operation, m.solver = c, 'DIFFERENCE', 'EXACT'
        c.hide_render = c.hide_viewport = True
    bpy.context.view_layer.update()
    o = ph.join([obj], obj.name)
    for c in cutters:
        bpy.data.objects.remove(c)
    o.data.materials.clear()          # the boolean leaves empty material slots (→ default white); callers assign the real one
    return o


def arched(name, x, y, z0, w, h, depth, axis='x'):
    b = ph.box(name + '_b', (depth, w, h - w / 2) if axis == 'x' else (w, depth, h - w / 2), (x, y, z0 + (h - w / 2) / 2), arch, bevel=False)
    cy = ph.cylinder(name + '_c', w / 2, depth, (x - depth / 2, y, z0 + h - w / 2) if axis == 'x' else (x, y - depth / 2, z0 + h - w / 2), arch, segs=96, bevel=False)
    cy.rotation_euler = (0, math.radians(90), 0) if axis == 'x' else (math.radians(-90), 0, 0)
    return [b, cy]


def icon_panel(name, png, w, h, loc, coll, frame=0.06):
    """A painted icon on a wooden board: the image on the front face (correct aspect), gilded frame, board edge."""
    img = bpy.data.images.load(str(png))
    m = bpy.data.materials.new(f'M_icon_{name}')
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    tex = nt.nodes.new('ShaderNodeTexImage')
    tex.image = img
    tex.interpolation = 'Cubic'
    nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.42               # varnished egg tempera
    bm = bmesh.new()
    vs = [bm.verts.new(v) for v in ((-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, 0, h / 2), (-w / 2, 0, h / 2))]
    f = bm.faces.new(vs)
    uv = bm.loops.layers.uv.new('UVMap')
    for lp, co in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
        lp[uv].uv = co
    o = ph.mesh_obj(f'icon_{name}', bm, coll)
    o.location = loc
    o.data.materials.append(m)
    o.rotation_euler = (0, 0, math.pi)          # face west (toward the people)
    fr = ph.box(f'icon_frame_{name}', (w + 2 * frame, 0.05, h + 2 * frame), (loc[0], loc[1] + 0.03, loc[2]), coll, bevel=0.008)
    fr.data.materials.append(M_GILT)
    return o


# ------------------------------------------------------------------ walls, floor, ceiling vault, dome drum
for sx in (-1, 1):
    x = sx * (W / 2 + T / 2)
    wall = ph.box(f'wall_{sx}', (T, L + 2 * T, H), (x, L / 2, H / 2), arch, bevel=False)
    cs = []
    for i, y in enumerate((2.5, 6.0, 9.5)):
        cs += arched(f'win_{sx}_{i}', x, y, 3.0, 1.1, 2.6, T + 0.4)
    wall = cut(wall, cs)
    pt.apply_pro_bevel(wall, width=0.025, segments=3, angle_deg=40)
    wall.data.materials.append(M_PLASTER)
    dado = ph.box(f'dado_{sx}', (0.04, L, 1.1), (sx * (W / 2 - 0.02), L / 2, 0.55), arch, bevel=0.006)
    dado.data.materials.append(M_MARBLE_D)
west = ph.box('wall_west', (W + 2 * T, T, H), (0, -T / 2, H / 2), arch, bevel=False)
west = cut(west, arched('west_door', 0, -T / 2, 0, 1.8, 3.2, T + 0.4, axis='y'))
pt.apply_pro_bevel(west, width=0.025, segments=3, angle_deg=40)
west.data.materials.append(M_PLASTER)
icon_panel('west_big', ICONS / 'icon_christ.png', 1.5, 2.0, (0, 0.05, 4.6), arch, frame=0.09)
ob = bpy.data.objects['icon_west_big']; ob.rotation_euler = (0, 0, 0)
fr = bpy.data.objects['icon_frame_west_big']; fr.location = (0, 0.02, 4.6)
east = ph.box('wall_east', (W + 2 * T, T, H), (0, L + T / 2, H / 2), arch, bevel=False)
east.data.materials.append(M_PLASTER)
for ix in range(int(W)):
    for iy in range(int(L)):
        t = ph.box(f'tile_{ix}_{iy}', (0.985, 0.985, 0.05), (-W / 2 + ix + 0.5, iy + 0.5, -0.025), arch, bevel=0.005, rot=(0, 0, rnd.uniform(-0.003, 0.003)))
        t.data.materials.append(M_MARBLE if (ix + iy) % 2 == 0 else M_MARBLE_C)
grout = ph.box('grout', (W, L, 0.04), (0, L / 2, -0.04), arch, bevel=False)
grout.data.materials.append(mm.material('Stone_Limestone'))
# barrel vault ceiling painted deep blue with gold stars (common in Orthodox churches)
bm = bmesh.new()
n = 48
rows = []
for i in range(n + 1):
    ang = math.pi * i / n
    rows.append([bm.verts.new(((W / 2) * math.cos(ang), y, H + (W / 2) * 0.55 * math.sin(ang))) for y in (0.0, L)])
for i in range(n):
    bm.faces.new((rows[i][0], rows[i + 1][0], rows[i + 1][1], rows[i][1]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
vault = ph.mesh_obj('vault', bm, arch)
sol = vault.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.3
vault.data.materials.append(mm.material('Ceramic_Glazed_Blue', **{'Base Color': pt.hex_lin('#1B3354'), 'Color 2': pt.hex_lin('#142844'), 'Roughness Min': 0.7, 'Roughness Max': 0.9}))
pt.shade_smooth(vault, 30)
star = mm.emissive_material('M_vault_star', '#F2C46D', 1.6)
for k in range(140):
    ang = math.radians(rnd.uniform(10, 170)); y = rnd.uniform(0.3, L - 0.3)
    st_ = ph.lathe(f'vstar_{k}', [(0, 0), (0.05, 0.0), (0.0, 0.012)], 12, arch)
    st_.location = ((W / 2 - 0.02) * math.cos(ang), y, H + (W / 2 - 0.02) * 0.55 * math.sin(ang) - 0.01)
    st_.rotation_euler = (math.pi, 0, 0)
    st_.data.materials.append(star)
solea = ph.box('solea', (W, 1.6, 0.25), (0, IY - 0.8 + 0.02, 0.125), arch, bevel=0.012)
solea.data.materials.append(M_MARBLE)

# ------------------------------------------------------------------ iconostasis (west face at y = IY)
base_z = 0.25
ico_wall = ph.box('ico_wood', (W, 0.25, 4.6), (0, IY + 0.12, base_z + 2.3), ico, bevel=0.01)
ico_wall = cut(ico_wall, arched('royal_opening', 0, IY + 0.12, base_z, 1.5, 2.6, 0.6, axis='y') + arched('deacon_l', -2.9, IY + 0.12, base_z, 0.8, 2.1, 0.6, axis='y')
               + arched('deacon_r', 2.9, IY + 0.12, base_z, 0.8, 2.1, 0.6, axis='y'))
pt.apply_pro_bevel(ico_wall, width=0.01, segments=2, angle_deg=40)
ico_wall.data.materials.append(mm.material('Wood_Finished_Walnut', **{'Base Color': pt.hex_lin('#5A3A22')}))
for nm, x, png in (('theotokos', -1.6, 'icon_theotokos.png'), ('christ', 1.6, 'icon_christ.png'), ('nicholas', -4.1, 'icon_nicholas.png'), ('baptist', 4.1, 'icon_baptist.png')):
    icon_panel(nm, ICONS / png, 0.95, 1.27, (x, IY - 0.02, base_z + 1.45), ico)
# Royal Doors (gilded, half open) and deacon doors
for sxx in (-1, 1):
    d = ph.box(f'royal_door_{sxx}', (0.72, 0.05, 1.9), (sxx * 0.62, IY - 0.12, base_z + 0.95), ico, bevel=0.008, rot=(0, 0, math.radians(sxx * 18)))
    d.data.materials.append(M_GILT)
    dd = ph.box(f'deacon_door_{sxx}', (0.76, 0.05, 1.9), (sxx * 2.9, IY - 0.02, base_z + 0.95), ico, bevel=0.008)
    dd.data.materials.append(mm.material('Wood_Finished_Walnut', **{'Base Color': pt.hex_lin('#7A5A30')}))
# festal row (small gilded panels) and the cornice; the three-bar cross on top
for k in range(9):
    fp = ph.box(f'feast_{k}', (0.62, 0.04, 0.5), (-3.2 + k * 0.8, IY - 0.02, base_z + 3.75), ico, bevel=0.006)
    fp.data.materials.append(M_GILT)
corn = ph.box('ico_cornice', (W, 0.35, 0.14), (0, IY + 0.05, base_z + 4.62), ico, bevel=0.012)
corn.data.materials.append(M_GILT)
cz = base_z + 5.5
for nm, size, z in (('upright', (0.1, 0.08, 1.5), cz), ('top', (0.36, 0.08, 0.08), cz + 0.55), ('main', (0.8, 0.08, 0.1), cz + 0.3), ('foot', (0.42, 0.08, 0.08), cz - 0.4)):
    c = ph.box(f'cross_{nm}', size, (0, IY + 0.05, z), ico, bevel=0.008, rot=(0, math.radians(-22) if nm == 'foot' else 0, 0))
    c.data.materials.append(M_GILT)
# hanging red lampadas before Christ and the Theotokos
for k, x in enumerate((-1.6, 1.6)):
    lz, ly = 2.6, IY - 0.6
    cup = ph.lathe(f'hang_lampada_glass_{k}', [(0, -0.09), (0.03, -0.088), (0.06, -0.06), (0.068, -0.02), (0.065, 0.02), (0.06, 0.03), (0.0, 0.03)], 96, ico)
    cup.location = (x, ly, lz)
    cup.data.materials.append(mm.material('Glass_Lampada_Red'))
    rim = ph.curve_obj(f'hang_lampada_rim_{k}', [(x + 0.064 * math.cos(2 * math.pi * i / 48), ly + 0.064 * math.sin(2 * math.pi * i / 48), lz + 0.03) for i in range(48)],
                       0.006, ico, res=6, closed=True, material=M_BRASS)
    for c3 in range(3):
        a_ = 2 * math.pi * c3 / 3
        ph.curve_obj(f'hang_lampada_chain_{k}_{c3}', [(x + 0.064 * math.cos(a_), ly + 0.064 * math.sin(a_), lz + 0.03), (x, ly, lz + 0.35)], 0.0025, ico, res=4, material=M_BRASS)
    ph.curve_obj(f'hang_lampada_line_{k}', [(x, ly, lz + 0.35), (x, ly, H + 1.0)], 0.003, ico, res=4, material=M_BRASS)
    fl = ph.lathe(f'hang_lampada_flame_{k}', [(0, 0), (0.007, 0.01), (0.005, 0.025), (0, 0.04)], 20, ico)
    fl.location = (x, ly, lz + 0.005)
    fl.data.materials.append(mm.emissive_material('M_lampada_flame', '#FFB45A', 30.0))
    pt.point_light(f'hang_lampada_light_{k}', (x, ly, lz), 6, radius=0.05, kelvin=1900, color=pt.hex_lin('#FF6A50')[:3], collection=lights)

# ------------------------------------------------------------------ candle stands (manoualia) with beeswax candles, benches along the walls
for k, (x, y) in enumerate(((-2.6, IY - 1.4), (2.6, IY - 1.4), (-3.6, 6.0))):
    stand = ph.lathe(f'manouali_{k}', [(0, 0), (0.22, 0.0), (0.2, 0.04), (0.05, 0.1), (0.035, 0.95), (0.06, 1.0), (0.33, 1.02), (0.34, 1.06), (0.0, 1.06)], 96, furn)
    stand.location = (x, y, 0)
    stand.data.materials.append(M_BRASS)
    sand = ph.cylinder(f'manouali_sand_{k}', 0.31, 0.03, (x, y, 1.06), furn, segs=96, bevel=0.004)
    sand.data.materials.append(M_SAND)
    for c in range(9 + k * 2):
        r_ = rnd.uniform(0.0, 0.26); a_ = rnd.uniform(0, 2 * math.pi)
        hgt = rnd.uniform(0.12, 0.3)
        cdl = ph.cylinder(f'taper_{k}_{c}', 0.006, hgt, (x + r_ * math.cos(a_), y + r_ * math.sin(a_), 1.07), furn, segs=24, bevel=False)
        cdl.rotation_euler = (math.radians(rnd.uniform(-4, 4)), math.radians(rnd.uniform(-4, 4)), 0)
        cdl.data.materials.append(M_WAX)
        fl = ph.lathe(f'taper_flame_{k}_{c}', [(0, 0), (0.005, 0.008), (0.004, 0.02), (0, 0.032)], 20, furn)
        fl.location = (x + r_ * math.cos(a_), y + r_ * math.sin(a_), 1.07 + hgt + 0.002)
        fl.data.materials.append(mm.emissive_material('M_taper_flame', '#FFB45A', 30.0))
    pt.point_light(f'manouali_light_{k}', (x, y, 1.3), 60, radius=0.25, kelvin=1900, collection=lights)
for sx in (-1, 1):
    b = ph.box(f'bench_{sx}', (0.45, 6.0, 0.06), (sx * (W / 2 - 0.3), 5.0, 0.45), furn, bevel=0.01)
    b.data.materials.append(M_WOOD)
    for yy in (2.3, 5.0, 7.7):
        lg = ph.box(f'bench_leg_{sx}_{yy}', (0.4, 0.06, 0.45), (sx * (W / 2 - 0.3), yy, 0.225), furn, bevel=0.006)
        lg.data.materials.append(M_WOOD)
    # wall icons in kiots
    icon_panel(f'wall_{sx}', ICONS / ('icon_christ.png' if sx > 0 else 'icon_theotokos.png'), 0.6, 0.8, (sx * (W / 2 - 0.06), 4.2, 1.9), furn)
    o = bpy.data.objects[f'icon_wall_{sx}']
    o.rotation_euler = (0, 0, math.radians(-90 if sx > 0 else 90))
    fr = bpy.data.objects[f'icon_frame_wall_{sx}']
    fr.rotation_euler = (0, 0, math.radians(90))
    fr.location = (sx * (W / 2 - 0.03), 4.2, 1.9)

# ------------------------------------------------------------------ light story: Sunday morning
sun_d = bpy.data.lights.new('Sun', 'SUN'); sun_d.energy = 3.8; sun_d.angle = math.radians(1.0); sun_d.color = pt.kelvin_rgb(5600)
sun = bpy.data.objects.new('Sun', sun_d); lights.objects.link(sun)
sun.rotation_euler = (math.radians(55), 0, math.radians(-65))
pt.area_light('DomeLight', (0, 6.0, H + 2.0), (0, 6.0, 0), 900, 3.5, kelvin=5800, collection=lights)
pt.area_light('WarmFill', (0, 3.0, 3.5), (0, 9.0, 1.5), 300, 6.0, kelvin=3400, size_y=3.0, collection=lights)
pt.area_light('IconLight', (0, IY - 3.5, 3.4), (0, IY, 1.8), 260, 4.0, kelvin=3000, size_y=1.5, collection=lights)
w = bpy.data.worlds.new('W_day'); w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = pt.hex_lin('#A9C2DE')
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.5
sc.world = w
gnd = ph.box('outside', (60, 60, 0.1), (0, L / 2, -0.1), arch, bevel=False)
gnd.data.materials.append(M_SAND)

CAMS = {
    # establishing from the north-west, low: the iconostasis, candles and a few people facing east
    'icon': pt.setup_camera('wide_character', (-3.9, 3.6, 1.25), (1.0, IY, 2.2), focus=(0.6, IY - 0.2, 1.8), lens=24, fstop=8.0, name='CAM_icon', collection=cams),
    # reverse: from the solea, the people's faces as they confess the Creed (west wall + door behind them)
    'people': pt.setup_camera('wide_character', (1.2, IY - 1.0, 1.35), (-0.6, 3.0, 1.6), focus=(-0.2, 7.0, 1.5), lens=28, fstop=5.6, name='CAM_people', collection=cams),
}


def export_c3d(cam, path, res=(1080, 1920)):
    cd = cam.data
    bpy.context.view_layer.update()
    data = {'width': res[0], 'height': res[1], 'fps': 30, 'frames': [{
        'frame': 1, 'matrix_world': [list(r) for r in cam.matrix_world], 'lens_mm': cd.lens,
        'focal_px': cd.lens / cd.sensor_height * res[1], 'shift_x': cd.shift_x, 'shift_y': cd.shift_y}]}
    pathlib.Path(path).parent.mkdir(parents=True, exist_ok=True)
    pathlib.Path(path).write_text(json.dumps(data))


if a.save_blend:
    pt.save_blend(pt.LIB / 'sets' / 'nave_present_day.blend')
for name in [s for s in a.shots.split(',') if s]:
    cam = CAMS[name]
    out = ROOT / a.out / f'nave_{name}'
    export_c3d(cam, out / 'camera.json')
    pt.render_settings('final', samples=a.samples, threshold=a.threshold)
    sc.render.resolution_percentage = a.pct
    sc.render.image_settings.color_depth = '8'
    pt.render_still(out / 'bg' / '0001.png', cam)
    print('RENDERED', name, out)
