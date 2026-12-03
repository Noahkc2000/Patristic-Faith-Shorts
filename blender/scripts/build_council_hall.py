"""build_council_hall.py — the imperial audience hall at Nicaea, 325 (First Ecumenical Council), for "One Letter" (3D).

Reference (Part 0.3 step 1): Constantine's audience halls — the Aula Palatina at Trier (built under Constantine, c. 310) is the
surviving model: ONE tall nave, two tiers of round-arched windows, an apse with a semi-dome, marble revetment on the lower walls,
a marble (opus sectile) floor, a flat timber ceiling. Eusebius (Life of Constantine III.10): the bishops sat on benches along both
walls; the Gospel book was set in the middle (enthroned); Constantine entered last and sat on a LOW gilded stool, only after the
bishops gestured him to sit — never on a throne above the Gospel.
Light story (Part 4.3): "late-morning sun through the south (x+) windows + bronze polycandela lamps (warm 1800 K)".

Axes: x across (−6 … 6), y along the hall toward the apse (0 → 26), z up. Metres, real scale.
Run:  python3 blender/scripts/build_council_hall.py --shots A,B,C [--pct 25 --samples 32] [--save-blend]
Outputs: public/sets/council_<shot>/bg/0001.png + camera.json (camera3d format for cam.placePerson in Remotion).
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
ap.add_argument('--shots', default='A,B,C')
ap.add_argument('--pct', type=int, default=100)
ap.add_argument('--samples', type=int, default=160)
ap.add_argument('--threshold', type=float, default=0.03)
ap.add_argument('--save-blend', action='store_true')
ap.add_argument('--out', default='public/sets')
a = ap.parse_args(pt.script_args())

ROOT = pathlib.Path(__file__).resolve().parents[2]
W, L, H = 12.0, 26.0, 11.0          # inner width, length to the apse chord, wall height
T = 0.9                             # wall thickness (visible in the window reveals)
APSE_R = 5.0
rnd = random.Random(325)

pt.reset_scene()
sc = bpy.context.scene
root = ph.new_coll('SET_council_hall')
arch = ph.new_coll('ARCH', root)
furn = ph.new_coll('FURNITURE', root)
lamps = ph.new_coll('LAMPS', root)
lights = ph.new_coll('LIGHTS', root)
cams = ph.new_coll('CAMERAS', root)

M_PLASTER = mm.material('Plaster_Whitewash', **{'Grime Amount': 0.55, 'Dust Amount': 0.1, 'Pattern Scale': 1.2, 'Color Variation': 0.5})
M_MARBLE_W = mm.material('Stone_Marble_Polished')
M_MARBLE_G = mm.material('Stone_Marble_Polished', **{'Base Color': pt.hex_lin('#9AA894'), 'Color 2': pt.hex_lin('#6E7E6A')}) if True else None
M_MARBLE_R = mm.material('Stone_Marble_Polished', **{'Base Color': pt.hex_lin('#A4564A'), 'Color 2': pt.hex_lin('#7A3A30')})
M_WOOD = mm.material('Wood_Finished_Walnut')
M_GOLD = mm.material('Metal_Gold_Leaf')
M_BRONZE = mm.material('Metal_Bronze_Aged', **{'Roughness Min': 0.3})
M_RED = mm.material('Fabric_Velvet_Red')
M_LIME = mm.material('Stone_Limestone', **{'Pattern Scale': 0.8})


def cutters_boolean(obj, cutters):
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


def arched_cutter(name, x, y, z0, w, h, depth, axis='x'):
    """A round-arched opening: rectangle + half cylinder on top (true semicircle)."""
    b = ph.box(name + '_b', (depth, w, h - w / 2) if axis == 'x' else (w, depth, h - w / 2), (x, y, z0 + (h - w / 2) / 2), arch, bevel=False)
    cy = ph.cylinder(name + '_c', w / 2, depth, (x - depth / 2, y, z0 + h - w / 2) if axis == 'x' else (x, y - depth / 2, z0 + h - w / 2), arch, segs=96, bevel=False)
    cy.rotation_euler = (0, math.radians(90), 0) if axis == 'x' else (math.radians(-90), 0, 0)
    return [b, cy]


# ------------------------------------------------------------------ side walls with two tiers of round-arched windows
WIN_Y = [3.5 + i * 4.2 for i in range(5)]
for sx in (-1, 1):
    x = sx * (W / 2 + T / 2)
    wall = ph.box(f'wall_side_{sx}', (T, L + 2 * T, H), (x, L / 2, H / 2), arch, bevel=False)
    cuts = []
    for i, y in enumerate(WIN_Y):
        cuts += arched_cutter(f'win_lo_{sx}_{i}', x, y, 4.2, 1.5, 3.0, T + 0.4)
        cuts += arched_cutter(f'win_hi_{sx}_{i}', x, y, 8.0, 1.3, 2.3, T + 0.4)
    wall = cutters_boolean(wall, cuts)
    pt.apply_pro_bevel(wall, width=0.03, segments=3, angle_deg=40)
    wall.data.materials.append(M_PLASTER)
    # marble revetment band on the lower wall (polished panels, slightly proud of the plaster), with a moulding on top
    for k in range(13):
        y0 = 0.3 + k * 2.0
        pnl = ph.box(f'revet_{sx}_{k}', (0.04, 1.9, 3.0), (sx * (W / 2 - 0.02), y0 + 0.95, 1.6), arch, bevel=0.006)
        pnl.data.materials.append(M_MARBLE_R if k % 2 else M_MARBLE_G)
    mould = ph.box(f'moulding_{sx}', (0.12, L, 0.12), (sx * (W / 2 - 0.06), L / 2, 3.16), arch, bevel=0.01)
    mould.data.materials.append(M_MARBLE_W)
    base = ph.box(f'skirting_{sx}', (0.1, L, 0.12), (sx * (W / 2 - 0.05), L / 2, 0.06), arch, bevel=0.008)
    base.data.materials.append(M_MARBLE_W)
    # pilasters between the windows (base, shaft, capital)
    for i in range(len(WIN_Y) + 1):
        y = 1.4 + i * 4.2
        for nm, size, z in (('base', (0.18, 0.8, 0.3), 0.15), ('shaft', (0.12, 0.6, H - 1.2), (H - 1.2) / 2 + 0.3), ('cap', (0.2, 0.84, 0.4), H - 0.7)):
            p = ph.box(f'pil_{nm}_{sx}_{i}', size, (sx * (W / 2 - size[0] / 2), y, z), arch, bevel=0.01)
            p.data.materials.append(M_MARBLE_W if nm != 'shaft' else M_PLASTER)

# entrance wall (y = 0) with a great doorway, and the apse wall (y = L) with the apse opening
end = ph.box('wall_entrance', (W + 2 * T, T, H), (0, -T / 2, H / 2), arch, bevel=False)
end = cutters_boolean(end, arched_cutter('door', 0, -T / 2, 0, 2.6, 4.6, T + 0.4, axis='y'))
pt.apply_pro_bevel(end, width=0.03, segments=3, angle_deg=40)
end.data.materials.append(M_PLASTER)
front = ph.box('wall_apse', (W + 2 * T, T, H), (0, L + T / 2, H / 2), arch, bevel=False)
front = cutters_boolean(front, arched_cutter('apse_open', 0, L + T / 2, 0, 2 * APSE_R, 8.4, T + 0.4, axis='y'))
pt.apply_pro_bevel(front, width=0.03, segments=3, angle_deg=40)
front.data.materials.append(M_PLASTER)
arch_trim = ph.curve_obj('apse_arch_trim', [(APSE_R * math.cos(math.pi * k / 64), L - 0.02, 8.4 - APSE_R + APSE_R * math.sin(math.pi * k / 64)) for k in range(65)],
                         0.09, arch, res=6, material=M_GOLD)

# apse: half-cylinder wall + quarter-sphere semi-dome (gold mosaic) with Constantine's sign, the Chi-Rho
bm = bmesh.new()
segs, rows = 96, 1
for i in range(segs + 1):
    ang = math.pi * i / segs
    for z in (0.0, 8.4 - APSE_R):
        bm.verts.new((APSE_R * math.cos(ang), L + APSE_R * math.sin(ang), z))
bm.verts.ensure_lookup_table()
for i in range(segs):
    v = bm.verts
    bm.faces.new((v[2 * i], v[2 * i + 2], v[2 * i + 3], v[2 * i + 1]))
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
apse_wall = ph.mesh_obj('apse_wall', bm, arch)
sol = apse_wall.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.5; sol.offset = 1
apse_wall.data.materials.append(M_PLASTER)
pt.shade_smooth(apse_wall, 30)
bm = bmesh.new()
n_r, n_a = 32, 96
grid = []
for r in range(n_r + 1):
    el = (math.pi / 2) * r / n_r
    row = []
    for i in range(n_a + 1):
        az = math.pi * i / n_a
        row.append(bm.verts.new((APSE_R * math.cos(el) * math.cos(az), L + APSE_R * math.cos(el) * math.sin(az), 8.4 - APSE_R + APSE_R * math.sin(el))))
    grid.append(row)
for r in range(n_r):
    for i in range(n_a):
        bm.faces.new((grid[r][i], grid[r][i + 1], grid[r + 1][i + 1], grid[r + 1][i]))
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
dome = ph.mesh_obj('apse_semidome', bm, arch)
sol = dome.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.4; sol.offset = 1
dome.data.materials.append(mm.material('Ceramic_Glazed_Blue', **{'Roughness Min': 0.6, 'Roughness Max': 0.85, 'Base Color': pt.hex_lin('#2A4E8A'), 'Color 2': pt.hex_lin('#1F3A6A')}))
pt.shade_smooth(dome, 40)
# gold stars set in the blue (mosaic tesserae catch the light), and a jewelled gold cross in the centre (crux gemmata)
star_mat = mm.emissive_material('M_dome_star_gold', '#F2C46D', 2.2)   # glass-gold tesserae glinting in the blue
for k in range(70):
    el = math.radians(rnd.uniform(8, 80)); az = math.radians(rnd.uniform(8, 172))
    rr = APSE_R - 0.03
    st_ = ph.lathe(f'dome_star_{k}', [(0, 0), (0.055 + 0.03 * rnd.random(), 0.0), (0.0, 0.015)], 16, arch)
    st_.location = (rr * math.cos(el) * math.cos(az), L + rr * math.cos(el) * math.sin(az), 8.4 - APSE_R + rr * math.sin(el))
    st_.rotation_euler = (math.radians(90) - el, 0, az - math.radians(90))
    st_.data.materials.append(star_mat)
cr_y, cr_z = L + 1.7, 5.7      # in front of the curving semi-dome (its top leans forward), never through it
M_CROSS = mm.material('Metal_Gold', **{'Roughness Min': 0.18, 'Roughness Max': 0.3})
for nm, size, z in (('upright', (0.3, 0.16, 3.4), cr_z), ('bar', (2.1, 0.16, 0.3), cr_z + 0.6)):
    cb = ph.box(f'cross_{nm}', size, (0, cr_y, z), arch, bevel=0.02)
    cb.data.materials.append(M_CROSS)
for k, (gx, gz, col) in enumerate(((0, cr_z + 0.6, '#9E2B22'), (-0.8, cr_z + 0.6, '#1F3A93'), (0.8, cr_z + 0.6, '#1F3A93'), (0, cr_z + 1.4, '#1F6A4A'), (0, cr_z - 0.4, '#1F6A4A'), (0, cr_z - 1.3, '#9E2B22'))):
    gem = ph.lathe(f'cross_gem_{k}', [(0, 0), (0.07, 0.0), (0.06, 0.03), (0.0, 0.05)], 32, arch)
    gem.location = (gx, cr_y - 0.08, gz)
    gem.rotation_euler = (math.radians(90), 0, 0)
    gem.data.materials.append(mm.material('Ceramic_Glazed_Blue', **{'Base Color': pt.hex_lin(col), 'Color 2': pt.hex_lin(col), 'Roughness Min': 0.05, 'Roughness Max': 0.12}))
apse_floor = ph.cylinder('apse_step', APSE_R, 0.35, (0, L, 0), arch, segs=128, bevel=0.012)
apse_floor.data.materials.append(M_MARBLE_W)

# ------------------------------------------------------------------ floor: opus sectile marble tiles (1 m), ceiling with timber coffers
M_MARBLE_C = mm.material('Stone_Marble_Polished', **{'Base Color': pt.hex_lin('#E4D6BC'), 'Color 2': pt.hex_lin('#CDBB98')})
for ix in range(int(W / 2)):
    for iy in range(int(L / 2)):
        x, y = -W / 2 + ix * 2 + 1, iy * 2 + 1
        t = ph.box(f'slab_{ix}_{iy}', (1.98, 1.98, 0.06), (x, y, -0.03 + rnd.uniform(-0.0015, 0.0015)), arch, bevel=0.008, rot=(0, 0, rnd.uniform(-0.002, 0.002)))
        t.data.materials.append(M_MARBLE_W if (ix + iy) % 2 == 0 else M_MARBLE_C)
for sx in (-1, 1):
    band = ph.box(f'floor_band_{sx}', (0.5, L - 1.0, 0.065), (sx * (W / 2 - 1.6), L / 2, -0.028), arch, bevel=0.006)
    band.data.materials.append(M_MARBLE_R)
omph = ph.cylinder('omphalion', 1.1, 0.07, (0, 12.0, -0.035), arch, segs=192, bevel=0.008)
omph.data.materials.append(M_MARBLE_R)
ring_ = ph.cylinder('omphalion_ring', 1.3, 0.065, (0, 12.0, -0.036), arch, segs=192, bevel=0.006)
ring_.data.materials.append(M_MARBLE_G)
grout = ph.box('floor_grout', (W + 0.2, L + 0.2, 0.05), (0, L / 2, -0.045), arch, bevel=False)
grout.data.materials.append(M_LIME)
ceil = ph.box('ceiling', (W + 2 * T, L + 2 * T, 0.3), (0, L / 2, H + 0.15), arch, bevel=False)
ceil.data.materials.append(M_WOOD)
for i in range(14):
    bmn = ph.box(f'beam_x_{i}', (W, 0.28, 0.4), (0, 1.0 + i * 1.85, H - 0.2), arch, bevel=0.015)
    bmn.data.materials.append(M_WOOD)
for sx in (-1, 0, 1):
    bmn = ph.box(f'beam_y_{sx}', (0.24, L, 0.3), (sx * 3.0, L / 2, H - 0.42), arch, bevel=0.012)
    bmn.data.materials.append(M_WOOD)

# ------------------------------------------------------------------ furniture
# benches along both walls: two tiers, red cushions, the bishops' seats
for sx in (-1, 1):
    for tier, (dx, z, d) in enumerate(((1.0, 0.45, 0.6), (0.35, 0.85, 0.55))):
        x = sx * (W / 2 - dx)
        seat = ph.box(f'bench_{sx}_{tier}', (d, 18.0, 0.08), (x, 13.0, z), furn, bevel=0.01)
        seat.data.materials.append(M_WOOD)
        front_b = ph.box(f'bench_front_{sx}_{tier}', (0.05, 18.0, z), (x - sx * d / 2, 13.0, z / 2), furn, bevel=0.008)
        front_b.data.materials.append(M_WOOD)
        cush = ph.box(f'cushion_{sx}_{tier}', (d - 0.08, 17.6, 0.06), (x, 13.0, z + 0.07), furn, bevel=0.02)
        cush.data.materials.append(M_RED)
# the Gospel enthroned in the middle, in front of the apse
thr_y = L - 2.2
seat = ph.box('gospel_throne_seat', (0.9, 0.75, 0.5), (0, thr_y, 0.25 + 0.35), furn, bevel=0.015)
seat.data.materials.append(M_GOLD)
back = ph.box('gospel_throne_back', (0.9, 0.12, 1.1), (0, thr_y + 0.33, 0.6 + 0.55), furn, bevel=0.015)
back.data.materials.append(M_GOLD)
for sxx in (-1, 1):
    arm_ = ph.box(f'gospel_throne_arm_{sxx}', (0.1, 0.7, 0.3), (sxx * 0.42, thr_y, 1.0), furn, bevel=0.01)
    arm_.data.materials.append(M_GOLD)
cush = ph.box('gospel_throne_cushion', (0.8, 0.64, 0.1), (0, thr_y - 0.02, 0.9), furn, bevel=0.03)
cush.data.materials.append(M_RED)
dais = ph.box('gospel_dais', (2.2, 1.8, 0.35), (0, thr_y, 0.175), furn, bevel=0.012)
dais.data.materials.append(M_MARBLE_W)
g_coll, gospel = ph.gospel_book(furn, loc=(0, thr_y - 0.04, 0.95), rot_z=math.radians(90))
for o in g_coll.all_objects:
    if o.parent is None:
        o.rotation_euler = (math.radians(-62), 0, o.rotation_euler.z)   # propped up, front cover to the hall
        o.location.z += 0.18
runner = ph.box('runner_carpet', (1.6, thr_y - 1.2 - 3.0, 0.012), (0, (thr_y - 1.2 + 3.0) / 2, 0.006), furn, bevel=0.004)
runner.data.materials.append(mm.material('Fabric_Velvet_Red', **{'Base Color': pt.hex_lin('#8A2A22')}))
for sxx in (-1, 1):
    stand = ph.lathe(f'candelabrum_{sxx}', [(0, 0), (0.28, 0.0), (0.26, 0.05), (0.06, 0.12), (0.035, 0.2), (0.03, 1.6), (0.06, 1.65), (0.16, 1.72), (0.15, 1.76), (0.0, 1.76)], 96, furn)
    stand.location = (sxx * 1.6, thr_y - 0.4, 0.35)
    stand.data.materials.append(M_BRONZE)
    _, cstk, cl = ph.candle_with_stick(furn, loc=(sxx * 1.6, thr_y - 0.4, 0.35 + 1.76), candle_h=0.35, seed=4 + sxx)
    cl.data.energy *= 6
# Constantine's low gilded stool, off to the side and lower than the Gospel (Eusebius)
st = ph.box('constantine_stool', (0.6, 0.5, 0.42), (2.4, thr_y - 3.4, 0.21), furn, bevel=0.012)
st.data.materials.append(M_GOLD)
stc = ph.box('constantine_stool_cushion', (0.56, 0.46, 0.07), (2.4, thr_y - 3.4, 0.455), furn, bevel=0.02)
stc.data.materials.append(M_RED)
# a scribe's table with scrolls (the written confession)
tb = ph.box('scribe_table', (1.4, 0.7, 0.05), (-2.6, thr_y - 3.0, 0.76), furn, bevel=0.008)
tb.data.materials.append(M_WOOD)
for sxx in (-1, 1):
    for syy in (-1, 1):
        lg = ph.box(f'scribe_leg_{sxx}{syy}', (0.06, 0.06, 0.74), (-2.6 + sxx * 0.62, thr_y - 3.0 + syy * 0.28, 0.37), furn, bevel=0.005)
        lg.data.materials.append(M_WOOD)
for k in range(3):
    sc_ = ph.cylinder(f'scroll_{k}', 0.035, 0.32, (-2.9 + k * 0.22, thr_y - 3.0, 0.82), furn, segs=48, bevel=0.003)
    sc_.rotation_euler = (math.radians(90), 0, math.radians(rnd.uniform(-20, 20)))
    sc_.data.materials.append(mm.material('Paper_Parchment'))

# ------------------------------------------------------------------ bronze polycandela on chains, with small oil-glass flames
for k, y in enumerate((7.0, 12.0, 17.0, 21.5)):
    z = 5.6
    ring = ph.curve_obj(f'polycandelon_{k}', [(0.65 * math.cos(2 * math.pi * i / 64), y + 0.65 * math.sin(2 * math.pi * i / 64), z) for i in range(64)],
                        0.025, lamps, res=8, closed=True, material=M_BRONZE)
    for c in range(3):
        a_ = 2 * math.pi * c / 3
        ph.curve_obj(f'polychain_{k}_{c}', [(0.65 * math.cos(a_), y + 0.65 * math.sin(a_), z), (0, y, z + 1.2)], 0.006, lamps, res=4, material=M_BRONZE)
    ph.curve_obj(f'polychain_top_{k}', [(0, y, z + 1.2), (0, y, H - 0.6)], 0.008, lamps, res=4, material=M_BRONZE)
    for c in range(8):
        a_ = 2 * math.pi * c / 8
        cx, cy = 0.65 * math.cos(a_), y + 0.65 * math.sin(a_)
        cup = ph.lathe(f'poly_glass_{k}_{c}', [(0, -0.06), (0.03, -0.055), (0.045, 0.0), (0.04, 0.02), (0.0, 0.02)], 48, lamps)
        cup.location = (cx, cy, z)
        cup.data.materials.append(mm.material('Glass_Clear'))
        fl = ph.lathe(f'poly_flame_{k}_{c}', [(0, 0), (0.008, 0.012), (0.006, 0.03), (0, 0.05)], 24, lamps)
        fl.location = (cx, cy, z + 0.02)
        em = bpy.data.materials.new(f'flame_{k}_{c}')
        em.use_nodes = True
        bsdf = em.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Emission Color'].default_value = pt.kelvin_rgb(1900) + (1,) if len(pt.kelvin_rgb(1900)) == 3 else pt.kelvin_rgb(1900)
        bsdf.inputs['Emission Strength'].default_value = 25.0
        fl.data.materials.append(em)
    pt.point_light(f'poly_light_{k}', (0, y, z + 0.05), 120, radius=0.5, kelvin=1900, collection=lights)

# ------------------------------------------------------------------ light story: late-morning sun through the south windows
sun_d = bpy.data.lights.new('Sun', 'SUN')
sun_d.energy = 4.2
sun_d.angle = math.radians(1.2)
sun_d.color = pt.kelvin_rgb(5400)
sun = bpy.data.objects.new('Sun', sun_d)
lights.objects.link(sun)
sun.rotation_euler = (math.radians(52), 0, math.radians(-70))      # from the south-east (x+), down through the windows
fill = pt.area_light('WarmBounceFill', (0, L / 2, 4.0), (0, L / 2, 0), 420, 10.0, kelvin=4600, size_y=22.0, collection=lights)
fill.rotation_euler = (0, 0, 0)
apse_fill = pt.area_light('ApseGlow', (0, L - 4.0, 2.5), (0, L + 3, 6.5), 1400, 5.0, kelvin=3400, collection=lights)
w = bpy.data.worlds.new('W_day_sky')
w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = pt.hex_lin('#9DB8D8')
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.6
sc.world = w
# the ground and garden outside, seen through the door and lower windows
gnd = ph.box('outside_ground', (80, 80, 0.1), (0, L / 2, -0.12), arch, bevel=False)
gnd.data.materials.append(mm.material('Sand_HolyLand'))

# ------------------------------------------------------------------ cameras (Part 6) — 9:16
CAMS = {
    'A': pt.setup_camera('establishing', (2.2, 1.6, 5.2), (0, 20.5, 1.2), focus=(0, 18.0, 1.2), lens=20, fstop=8.0, name='CAM_A', collection=cams),
    'B': pt.setup_camera('wide_character', (1.5, 14.0, 0.95), (-0.4, 21.0, 2.4), focus=(-0.6, 18.4, 1.5), lens=30, fstop=6.3, name='CAM_B', collection=cams),
    'C': pt.setup_camera('wide_character', (4.3, 11.2, 1.65), (-5.2, 14.6, 1.6), focus=(-4.6, 14.2, 1.4), lens=26, fstop=6.3, name='CAM_C', collection=cams),
}
sc.view_settings.exposure = 0.0
if 'D' in a.shots.split(','):
    # overhead insert on the scribe's table: a parchment sheet (the compromise formula is written on it in Remotion), an inkpot,
    # a reed pen, a lump of red sealing wax, two rolled scrolls and an oil lamp — the camera looks straight down
    TX, TY, TZ = -2.6, thr_y - 3.0, 0.785
    for k in range(3):                         # the hall's loose scrolls would lie across the sheet: take them off this table
        o = bpy.data.objects.get(f'scroll_{k}')
        if o:
            bpy.data.objects.remove(o)
    bm = bmesh.new()
    nx, ny = 24, 32
    for j in range(ny + 1):
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            bm.verts.new((TX - 0.11 + 0.22 * u, TY - 0.15 + 0.30 * v, TZ + 0.0015 + 0.004 * (u - 0.5) ** 2 + 0.006 * max(0, v - 0.85) ** 1.5 * 8))
    bm.verts.ensure_lookup_table()
    uvl = bm.loops.layers.uv.new('UVMap')
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new([bm.verts[j * (nx + 1) + i], bm.verts[j * (nx + 1) + i + 1], bm.verts[(j + 1) * (nx + 1) + i + 1], bm.verts[(j + 1) * (nx + 1) + i]])
    sheet = ph.mesh_obj('parchment_sheet', bm, furn)
    sheet.data.materials.append(mm.material('Paper_Parchment'))
    pt.shade_smooth(sheet, 60)
    ink = ph.lathe('inkpot', [(0, 0), (0.028, 0), (0.03, 0.01), (0.026, 0.04), (0.012, 0.05), (0.013, 0.058), (0.0, 0.058)], 96, furn)
    ink.location = (TX + 0.085, TY + 0.215, TZ)
    ink.data.materials.append(mm.material('Ceramic_Glazed_Blue', **{'Base Color': pt.hex_lin('#2A2A30'), 'Color 2': pt.hex_lin('#1A1A20')}))
    pen = ph.cylinder('reed_pen', 0.0035, 0.19, (TX + 0.13, TY + 0.06, TZ + 0.004), furn, segs=24, bevel=False)
    pen.rotation_euler = (math.radians(90), 0, math.radians(18))
    pen.data.materials.append(mm.material('Wood_Raw_Oak', **{'Base Color': pt.hex_lin('#B89A62')}))
    wax = ph.lathe('sealing_wax', [(0, 0), (0.018, 0), (0.016, 0.008), (0, 0.01)], 48, furn)
    wax.location = (TX + 0.06, TY - 0.125, TZ + 0.0015)
    wax.data.materials.append(mm.material('Fabric_Velvet_Red', **{'Roughness Min': 0.3, 'Roughness Max': 0.45}))
    for k, (dx, dy, rz) in enumerate(((-0.02, -0.215, 84), (0.0, -0.245, 92))):
        sc_ = ph.cylinder(f'table_scroll_{k}', 0.014, 0.2, (TX + dx - 0.1, TY + dy, TZ + 0.014), furn, segs=64, bevel=0.002)
        sc_.rotation_euler = (math.radians(90), 0, math.radians(rz))
        sc_.data.materials.append(mm.material('Paper_Parchment'))
    lamp = ph.lathe('table_oil_lamp', [(0, 0), (0.03, 0), (0.042, 0.012), (0.036, 0.022), (0.012, 0.026), (0, 0.026)], 96, furn)
    lamp.location = (TX - 0.095, TY + 0.215, TZ)
    lamp.data.materials.append(mm.material('Clay_Terracotta'))
    pt.point_light('table_lamp_light', (TX - 0.055, TY + 0.215, TZ + 0.05), 3, radius=0.01, kelvin=1900, collection=lights)
    fl = ph.lathe('table_lamp_flame', [(0, 0), (0.005, 0.008), (0.004, 0.02), (0, 0.032)], 20, furn)
    fl.location = (TX - 0.055, TY + 0.215, TZ + 0.024)
    fl.data.materials.append(mm.emissive_material('M_table_flame', '#FFB45A', 30.0))
    pt.area_light('InsertKey', (TX - 0.9, TY + 0.4, TZ + 1.4), (TX, TY, TZ), 22, 0.8, kelvin=5200, collection=lights)
    CAMS['D'] = pt.setup_camera('insert', (TX, TY - 0.01, TZ + 0.78), (TX, TY - 0.01, TZ), focus=(TX, TY, TZ), lens=50, fstop=8.0, name='CAM_D', collection=cams)
    CAMS['D'].rotation_euler = (0, 0, 0)


def export_c3d(cam, path, res=(1080, 1920)):
    """camera.json in the camera3d.ts format (width, height, fps, frames[{matrix_world, focal_px, shift_x, shift_y}])."""
    cd = cam.data
    bpy.context.view_layer.update()
    data = {'width': res[0], 'height': res[1], 'fps': 30, 'frames': [{
        'frame': 1, 'matrix_world': [list(r) for r in cam.matrix_world], 'lens_mm': cd.lens,
        'focal_px': cd.lens / cd.sensor_height * res[1], 'shift_x': cd.shift_x, 'shift_y': cd.shift_y}]}
    pathlib.Path(path).parent.mkdir(parents=True, exist_ok=True)
    pathlib.Path(path).write_text(json.dumps(data))


if a.save_blend:
    pt.save_blend(pt.LIB / 'sets' / 'council_hall_nicaea.blend')
for name in [s for s in a.shots.split(',') if s]:
    cam = CAMS[name]
    out = ROOT / a.out / f'council_{name}'
    export_c3d(cam, out / 'camera.json')
    pt.render_settings('final', samples=a.samples, threshold=a.threshold)
    sc.render.resolution_percentage = a.pct
    sc.render.image_settings.color_depth = '8'
    pt.render_still(out / 'bg' / '0001.png', cam)
    print('RENDERED', name, out)
