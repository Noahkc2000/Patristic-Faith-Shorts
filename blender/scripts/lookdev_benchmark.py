"""lookdev_benchmark.py — the master lookdev benchmark (BLENDER_PRO_PIPELINE.md Part 9), owner's version:

    Gospel book · prosphora · beeswax candle · lampada · grapes and olives · prayer rope
    on an old wooden table by a deep round-arched window at dusk, in a whitewashed monastery cell.

Light story (Part 4.3): "dusk through one west window (cool blue sky + a low warm horizon glow) + the beeswax candle and the
lampada (warm 1800–1900 K)". Warm/cool contrast; corners fall off into darkness.

Run (bpy module or desktop Blender 5.2):
    python3 blender/scripts/lookdev_benchmark.py --shots close,medium,wide --mode premium4k
    python3 blender/scripts/lookdev_benchmark.py --shots medium --mode preview --pct 25 --samples 64      (quick check)
    [--out DIR] [--save-blend] [--save-props] [--no-render] [--border x0,y0,x1,y1 (0..1, for tiled 4K chunks)]
Outputs: renders/lookdev/benchmark/<date>/<shot>.png (16-bit) + camera json; --save-blend writes
library/sets/lookdev_benchmark.blend; --save-props writes each prop to library/props/<category>/<asset>.blend.
"""
import argparse
import datetime
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector  # noqa: E402

import pro_tools as pt  # noqa: E402
import master_materials as mm  # noqa: E402
import props_hero as ph  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument('--shots', default='close,medium,wide')
ap.add_argument('--mode', default='preview', choices=['preview', 'final', 'premium4k'])
ap.add_argument('--pct', type=int, default=0, help='override resolution percentage')
ap.add_argument('--samples', type=int, default=0)
ap.add_argument('--threshold', type=float, default=0.0)
ap.add_argument('--out', default='')
ap.add_argument('--save-blend', action='store_true')
ap.add_argument('--save-props', action='store_true')
ap.add_argument('--no-render', action='store_true')
ap.add_argument('--border', default='')
ap.add_argument('--exposure', type=float, default=None)
ap.add_argument('--crops-json', default='', help='write pixel positions of the QA crop points for every shot (no render)')
a = ap.parse_args(pt.script_args())

TABLE_Z = 0.78
WALL_X = -0.45            # inner face of the window wall
WALL_T = 0.50             # deep wall: the window recess shows its thickness
WIN_W, SILL_Z, SPRING_Z = 0.60, 0.98, 1.58
EXPOSURE = 0.35 if a.exposure is None else a.exposure

pt.reset_scene()
sc = bpy.context.scene
root = ph.new_coll('LOOKDEV_benchmark')
room = ph.new_coll('SET_cell', root)
props = ph.new_coll('PROPS', root)
outside = ph.new_coll('SET_outside', root)


# ------------------------------------------------------------------ room: window wall, side walls, floor, ceiling beams
def window_wall():
    wall = ph.box('wall_window', (WALL_T, 2.6, 2.9), (WALL_X - WALL_T / 2, 0, 1.45), room, bevel=False)
    cut_box = ph.box('cut_box', (WALL_T + 0.4, WIN_W, SPRING_Z - SILL_Z + 0.01), (WALL_X - WALL_T / 2, 0, (SILL_Z + SPRING_Z) / 2), room, bevel=False)
    cut_arch = ph.cylinder('cut_arch', WIN_W / 2, WALL_T + 0.4, (WALL_X + 0.2, 0, SPRING_Z), room, segs=192, bevel=False)
    cut_arch.rotation_euler = (0, math.radians(-90), 0)
    for cutter in (cut_box, cut_arch):
        m = wall.modifiers.new(cutter.name, 'BOOLEAN')
        m.object = cutter
        m.operation = 'DIFFERENCE'
        m.solver = 'EXACT'
        cutter.hide_render = True
        cutter.hide_viewport = True
    bpy.context.view_layer.update()
    w = ph.join([wall], 'wall_window')
    for cutter in (cut_box, cut_arch):
        bpy.data.objects.remove(cutter)
    pt.apply_pro_bevel(w, width=0.012, segments=3, angle_deg=40)          # plaster edges are rounded, never knife-sharp
    w.data.materials.clear()
    w.data.materials.append(mm.material('Plaster_Whitewash', **{'Grime Amount': 0.75, 'Dust Amount': 0.15, 'Pattern Scale': 2.5,
                                                                'Normal Strength': 0.3, 'Color Variation': 0.55}))
    return w


window_wall()
sill = ph.box('window_sill', (WALL_T + 0.05, WIN_W + 0.08, 0.05), (WALL_X - WALL_T / 2 + 0.025, 0, SILL_Z - 0.024), room, bevel=0.006)
ph.mat(sill, 'Stone_Limestone', **{'Pattern Scale': 9.0})
for sy in (-1, 1):
    side = ph.box(f'wall_side_{sy}', (3.4, 0.3, 2.9), (0.75, sy * 1.45, 1.45), room, bevel=False)
    ph.mat(side, 'Plaster_Whitewash', **{'Grime Amount': 0.8, 'Pattern Scale': 2.2})
ceil = ph.box('ceiling', (3.4, 3.2, 0.12), (0.75, 0, 2.86), room, bevel=False)
ph.mat(ceil, 'Plaster_Whitewash', **{'Base Color': pt.hex_lin('#CFC6B2'), 'Grime Amount': 0.9})
for i, y in enumerate((-0.9, -0.3, 0.3, 0.9)):
    beam = ph.box(f'ceiling_beam_{i}', (3.4, 0.14, 0.16), (0.75, y, 2.72), room, bevel=0.008)
    ph.mat(beam, 'Wood_Raw_Oak', **{'Base Color': pt.hex_lin('#5A4028'), 'Color 2': pt.hex_lin('#3A2818'), 'Grime Amount': 0.8})
rnd = random.Random(4)
for ix in range(8):                                                      # limestone flagstones, each slightly different
    for iy in range(6):
        w, d = 0.52 + rnd.uniform(-0.04, 0.04), 0.47 + rnd.uniform(-0.04, 0.04)
        f = ph.box(f'flag_{ix}_{iy}', (w - 0.006, d - 0.006, 0.06), (-0.45 + ix * 0.5 + w / 2 - 0.25 + rnd.uniform(-0.01, 0.01),
                   -1.3 + iy * 0.5 + 0.25, -0.03 + rnd.uniform(-0.002, 0.002)), room, bevel=0.01, rot=(0, 0, rnd.uniform(-0.02, 0.02)))
        ph.mat(f, 'Stone_Limestone', **{'Pattern Scale': 5.0 + rnd.random(), 'Base Color': pt.hex_lin('#A89C84'), 'Color 2': pt.hex_lin('#8C7F68')})
grout = ph.box('floor_grout', (4.2, 3.0, 0.05), (1.5, 0, -0.04), room, bevel=False)
ph.mat(grout, 'Soil_Earth', **{'Base Color': pt.hex_lin('#6E6252'), 'Color 2': pt.hex_lin('#5A4E40')})
grout.location.z = -0.034                      # top just below the flagstones: joints read as shallow, not black

# a small wall shelf (personality, Part 4.1 set dressing): two codices and a clay jug
shelf_y, shelf_z = 0.70, 2.00          # above the open right shutter (top at z 1.88) — never through it
shelf = ph.box('wall_shelf', (0.20, 0.48, 0.03), (WALL_X + 0.10, shelf_y, shelf_z), room, bevel=0.003)
ph.mat(shelf, 'Wood_Raw_Oak', **{'Base Color': pt.hex_lin('#5E4228')})
for k, yy in enumerate((shelf_y - 0.06, shelf_y + 0.06)):
    br = ph.box(f'shelf_bracket_{k * 2}', (0.16, 0.025, 0.09), (WALL_X + 0.08, yy + (-0.11 if k == 0 else 0.11), shelf_z - 0.06), room, bevel=0.003)
    ph.mat(br, 'Wood_Raw_Oak', **{'Base Color': pt.hex_lin('#4E3620')})
for k, (dy, h, th, col) in enumerate([(-0.16, 0.22, 0.05, '#4A2A1A'), (-0.105, 0.19, 0.045, '#5C1E18')]):
    cv = ph.box(f'shelf_codex_{k}', (0.15, th, h), (WALL_X + 0.09, shelf_y + dy, shelf_z + 0.015 + h / 2), room, bevel=0.0025,
                rot=(0.0, 0.0, 0.0) if k == 0 else (math.radians(-6), 0, 0))
    ph.mat(cv, 'Leather_Brown', **{'Base Color': pt.hex_lin(col), 'Pattern Scale': 200.0, 'Wear Amount': 0.7})
jug = ph.lathe('shelf_jug', [(0, 0), (0.035, 0), (0.05, 0.03), (0.055, 0.07), (0.045, 0.11), (0.022, 0.135), (0.02, 0.16),
                             (0.027, 0.17), (0.025, 0.175), (0.016, 0.168), (0, 0.168)], 128, room)
jug.location = (WALL_X + 0.10, shelf_y + 0.10, shelf_z + 0.015)
ph.mat(jug, 'Clay_Terracotta', **{'Pattern Scale': 300.0})
handle = ph.curve_obj('shelf_jug_handle', [(WALL_X + 0.10, shelf_y + 0.152, shelf_z + 0.17), (WALL_X + 0.10, shelf_y + 0.19, shelf_z + 0.15),
                                           (WALL_X + 0.10, shelf_y + 0.185, shelf_z + 0.09), (WALL_X + 0.10, shelf_y + 0.152, shelf_z + 0.07)],
                      0.0065, room, res=12, material=mm.material('Clay_Terracotta', **{'Pattern Scale': 300.0}))

# open wooden shutters folded flat against the inner wall either side of the window, iron hinges
for sy in (-1, 1):
    sh = ph.box(f'shutter_{sy}', (0.035, WIN_W / 2 - 0.01, 0.88), (WALL_X + 0.02, sy * (WIN_W / 2 + WIN_W / 4 + 0.02), SILL_Z + 0.46), room, bevel=0.004)
    ph.mat(sh, 'Wood_Raw_Oak', **{'Base Color': pt.hex_lin('#6A4A2C'), 'Wear Amount': 0.5})
    for k in range(3):                                                   # vertical boards
        pl = ph.box(f'shutter_board_{sy}_{k}', (0.008, (WIN_W / 2 - 0.02) / 3 - 0.004, 0.86),
                    (WALL_X + 0.041, sy * (WIN_W / 2 + 0.03 + (k + 0.5) * (WIN_W / 2 - 0.02) / 3), SILL_Z + 0.46), room, bevel=0.002)
        ph.mat(pl, 'Wood_Raw_Oak', **{'Base Color': pt.hex_lin('#5E4026'), 'Pattern Scale': 1.3 + 0.2 * k})
    for zz in (SILL_Z + 0.16, SILL_Z + 0.76):
        hg = ph.box(f'hinge_{sy}_{zz:.2f}', (0.006, 0.17, 0.028), (WALL_X + 0.047, sy * (WIN_W / 2 + 0.09), zz), room, bevel=0.0015)
        ph.mat(hg, 'Metal_Iron')

# ------------------------------------------------------------------ outside at dusk: sky gradient, three hill layers, cypresses, evening star
sky = bpy.data.materials.new('M_DuskSky')
sky.use_nodes = True
nt = sky.node_tree
nt.nodes.clear()
tc = pt.node(nt, 'ShaderNodeTexCoord', (-800, 0))
sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-600, 0))
pt.link(nt, tc.outputs['Generated'], sep.inputs[0])
ramp = pt.node(nt, 'ShaderNodeValToRGB', (-400, 0))
pt.link(nt, sep.outputs['Z'], ramp.inputs['Fac'])
cr = ramp.color_ramp
cr.elements[0].position, cr.elements[0].color = 0.33, pt.hex_lin('#FFC98F')        # sunset palette: warm horizon
cr.elements[1].position, cr.elements[1].color = 0.92, pt.hex_lin('#33437A')        # deep dusk blue up high (never a black void)
for pos, col in ((0.40, '#F2A07A'), (0.50, '#C9849A'), (0.62, '#8A78A8'), (0.76, '#56649E')):
    e = cr.elements.new(pos)
    e.color = pt.hex_lin(col)
em = pt.node(nt, 'ShaderNodeEmission', (-100, 0))
pt.link(nt, ramp.outputs['Color'], em.inputs['Color'])
em.inputs['Strength'].default_value = 2.2
out = pt.node(nt, 'ShaderNodeOutputMaterial', (150, 0))
pt.link(nt, em.outputs[0], out.inputs['Surface'])
skyp = ph.box('sky_plane', (0.1, 80, 30), (-45, 0, 7.0), outside, bevel=False)
skyp.data.materials.append(sky)
skyp.visible_shadow = False


def haze_material(name, top_hex, bottom_hex, emit, mottle=0.15):
    """Hill layer colour: lighter and hazier along the ridge, darker toward the foot, with soft mottling (never one flat fill)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    tc = pt.node(t, 'ShaderNodeTexCoord', (-900, 0))
    sp = pt.node(t, 'ShaderNodeSeparateXYZ', (-700, 0))
    pt.link(t, tc.outputs['Object'], sp.inputs[0])
    mr = pt.node(t, 'ShaderNodeMapRange', (-500, 0))
    pt.link(t, sp.outputs['Z'], mr.inputs['Value'])
    mr.inputs['From Min'].default_value = -1.0
    mr.inputs['From Max'].default_value = 3.0
    nz = pt.node(t, 'ShaderNodeTexNoise', (-700, -250))
    pt.link(t, tc.outputs['Object'], nz.inputs['Vector'])
    nz.inputs['Scale'].default_value = 0.6
    nz.inputs['Detail'].default_value = 6.0
    f = pt.math_node(t, (-300, 0), 'ADD', mr.outputs['Result'], pt.math_node(t, (-450, -250), 'MULTIPLY', nz.outputs['Fac'], mottle))
    col = pt.mix_rgb(t, (-100, 0), f, pt.hex_lin(bottom_hex), pt.hex_lin(top_hex))
    em = pt.node(t, 'ShaderNodeEmission', (100, 0))
    pt.link(t, col, em.inputs['Color'])
    em.inputs['Strength'].default_value = emit
    o = pt.node(t, 'ShaderNodeOutputMaterial', (300, 0))
    pt.link(t, em.outputs[0], o.inputs['Surface'])
    return m


def ridge(y, height, rough, phase):
    return height * (0.7 + 0.18 * math.sin(y * 0.21 + phase[0]) + 0.1 * math.sin(y * 0.55 + phase[1]) + rough * math.sin(y * 1.7 + phase[2]))


def hills(name, x, top_hex, bottom_hex, height, rough, seed, emit):
    rnd = random.Random(seed)
    bm = bmesh.new()
    n = 240
    top, bot = [], []
    phase = [rnd.uniform(0, 6) for _ in range(4)]
    for i in range(n + 1):
        y = -30 + 60 * i / n
        top.append(bm.verts.new((x, y, ridge(y, height, rough, phase))))
        bot.append(bm.verts.new((x, y, -6)))
    for i in range(n):
        bm.faces.new((bot[i], bot[i + 1], top[i + 1], top[i]))
    o = ph.mesh_obj(name, bm, outside)
    o.data.materials.append(haze_material(f'M_{name}', top_hex, bottom_hex, emit))
    o.visible_shadow = False
    return o, phase


_, ph_far = hills('hills_far', -30, '#C4A0B0', '#9C7E98', 3.4, 0.05, 1, 0.75)       # far = lightest, closest to the sky (haze)
_, ph_mid = hills('hills_mid', -16, '#8E7AA0', '#5E5078', 1.7, 0.06, 2, 0.7)
_, ph_near = hills('hills_near', -8, '#5E5278', '#2E2A42', 1.0, 0.04, 3, 0.65)
# mist band between the far and mid hills
mist = ph.box('mist_band', (0.05, 60, 0.9), (-20, 0, 1.25), outside, bevel=False)
mist_m = bpy.data.materials.new('M_mist')
mist_m.use_nodes = True
mt = mist_m.node_tree
mt.nodes.clear()
tcm = pt.node(mt, 'ShaderNodeTexCoord', (-600, 0))
sxm = pt.node(mt, 'ShaderNodeSeparateXYZ', (-450, 0))
pt.link(mt, tcm.outputs['Generated'], sxm.inputs[0])
fade = pt.math_node(mt, (-300, 0), 'SINE', pt.math_node(mt, (-380, 0), 'MULTIPLY', sxm.outputs['Z'], math.pi))
emm = pt.node(mt, 'ShaderNodeEmission', (-150, 100))
emm.inputs['Color'].default_value = pt.hex_lin('#D8A8B0')
emm.inputs['Strength'].default_value = 0.8
trm = pt.node(mt, 'ShaderNodeBsdfTransparent', (-150, -100))
mxm = pt.node(mt, 'ShaderNodeMixShader', (50, 0))
pt.link(mt, pt.math_node(mt, (-150, -250), 'MULTIPLY', fade, 0.35), mxm.inputs['Fac'])
pt.link(mt, trm.outputs[0], mxm.inputs[1])
pt.link(mt, emm.outputs[0], mxm.inputs[2])
om = pt.node(mt, 'ShaderNodeOutputMaterial', (250, 0))
pt.link(mt, mxm.outputs[0], om.inputs['Surface'])
mist.data.materials.append(mist_m)
mist.visible_shadow = False
# olive-tree silhouettes along the near ridge, cypresses, and a few lit windows of a far village (personality)
tree_m = mm.emissive_material('M_tree_sil', '#2A2638', 0.45)
cyp = mm.emissive_material('M_cypress', '#24222E', 0.4)
rt = random.Random(9)
for i in range(22):                                                     # olive trees: a trunk + 3-5 irregular clumps each
    y = rt.uniform(-7, 7)
    zr = ridge(y, 1.0, 0.04, ph_near)
    s_ = rt.uniform(0.45, 0.8)
    tr = ph.box(f'olive_trunk_sil_{i}', (0.05, 0.07 * s_, 0.45 * s_), (-7.6, y, zr - 0.15 + 0.2 * s_), outside, bevel=False, rot=(rt.uniform(-0.2, 0.2), 0, 0))
    tr.data.materials.append(tree_m)
    tr.visible_shadow = False
    for k in range(rt.randint(3, 5)):
        bmc = bmesh.new()
        bmesh.ops.create_icosphere(bmc, subdivisions=2, radius=1.0)
        for v in bmc.verts:
            v.co *= 1 + rt.uniform(-0.18, 0.18)
        cl = ph.mesh_obj(f'olive_clump_sil_{i}_{k}', bmc, outside)
        r = s_ * rt.uniform(0.18, 0.3)
        cl.scale = (r * 0.7, r * rt.uniform(1.0, 1.5), r * 0.75)
        cl.location = (-7.62, y + rt.uniform(-0.3, 0.3) * s_, zr - 0.15 + s_ * rt.uniform(0.5, 0.8))
        cl.data.materials.append(tree_m)
        cl.visible_shadow = False
for i, (y, h) in enumerate([(-1.6, 1.9), (-1.15, 1.45), (2.2, 1.7)]):
    prof = [(0, 0)] + [(0.30 * math.sin(math.pi * (k / 16) ** 0.8) * (1 - 0.55 * k / 16), h * k / 16) for k in range(1, 16)] + [(0, h)]
    c = ph.lathe(f'cypress_{i}', prof, 48, outside)
    c.location = (-7.2, y, 0.55)
    c.data.materials.append(cyp)
    c.visible_shadow = False
lit = mm.emissive_material('M_village_window', '#FFB860', 25.0)
for i in range(9):
    y = rt.uniform(-3.5, 2.5)
    zr = ridge(y, 1.7, 0.06, ph_mid)
    win = ph.box(f'village_window_{i}', (0.05, 0.05, 0.06), (-15.9, y, zr - rt.uniform(0.25, 0.7)), outside, bevel=False)
    win.data.materials.append(lit)
    win.visible_shadow = False
star = ph.lathe('evening_star', [(0, -0.03), (0.03, 0), (0, 0.03)], 16, outside)
star.location = (-40, 3.2, 10.5)
star.data.materials.append(mm.emissive_material('M_star', '#FFF4D8', 40.0))
ground = ph.box('ground_out', (60, 80, 0.1), (-35, 0, 0.4), outside, bevel=False)
ground.data.materials.append(mm.emissive_material('M_ground_dusk', '#2E2840', 0.45))
ground.visible_shadow = False

# ------------------------------------------------------------------ table + props (Part 1.8: everything grounded, small natural turns)
ph.table(props, height=TABLE_Z)
seal_png = pt.LIB / 'props' / 'food' / 'prosphora_seal_height.png'
seal_png.parent.mkdir(parents=True, exist_ok=True)
if not seal_png.exists():
    ph.make_seal_heightmap(str(seal_png))
_, book = ph.gospel_book(props, loc=(-0.120, 0.005, TABLE_Z), rot_z=math.radians(90 - 7))
_, candle, candle_light = ph.candle_with_stick(props, loc=(-0.245, -0.150, TABLE_Z))
_, lamp = ph.lampada(props, loc=(-0.285, 0.170, TABLE_Z))
_, pros = ph.prosphora(props, loc=(0.105, -0.095, TABLE_Z), rot_z=math.radians(90 + 4), seal_png=seal_png)
_, grape = ph.grapes(props, loc=(0.045, 0.165, TABLE_Z), rot_z=math.radians(205))
# sprig lies ALONG the front edge (pointing +Y), fully on the table — it used to point at the camera and hang off the edge
_, olive = ph.olives_bowl(props, loc=(0.235, 0.125, TABLE_Z), sprig_loc=(0.095, -0.135, 0), sprig_rot=math.radians(80))
_, rope = ph.prayer_rope(props, loc=(0.235, -0.105, TABLE_Z), rot_z=math.radians(-20))

# ------------------------------------------------------------------ lights (dusk_window rig, fitted to this window)
lights = ph.new_coll('LIGHTS', root)
# window light = a big soft 'sky' panel well outside (soft falloff, so the sill is bright but never clipped) plus a low warm
# horizon strip; both seen by the room only through the opening
pt.area_light('DuskSky', (-2.6, 0.0, 2.3), (0.0, 0.0, 0.85), 520, 2.6, color=pt.hex_lin('#7E98D0')[:3], size_y=2.6, collection=lights)
pt.area_light('HorizonGlow', (-3.2, 0.0, 1.15), (0.0, 0.0, 0.85), 140, 3.2, color=pt.hex_lin('#F0A060')[:3], size_y=0.6, collection=lights)
# the candle-lit wall behind the camera: a big, dim warm panel. It fills the front of the props (Part 5.3) and gives the gilt
# and brass something warm to reflect (Part 2.4: metal needs an environment)
bounce = pt.area_light('CandleBounce', (2.4, -0.15, 1.25), (0, 0, TABLE_Z), 7.0, 2.6, kelvin=3000, size_y=1.8, collection=lights)
bounce.data.spread = math.radians(28)          # aimed at the table only: the walls keep their dark corners
w = bpy.data.worlds.new('W_dusk_interior')
w.use_nodes = True
w.node_tree.nodes['Background'].inputs['Color'].default_value = pt.hex_lin('#151A2A')
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.03
sc.world = w

# ------------------------------------------------------------------ cameras (Part 6.1) — 9:16 vertical
cams = ph.new_coll('CAMERAS', root)
seal_pt = (0.105, -0.095, TABLE_Z + 0.062)
cross_pt = (-0.120, 0.005, TABLE_Z + 0.075)
CAMS = {
    # insert: prosphora seal in front, the Gospel book behind, candle flame at the top of the frame
    # steep enough (~40° down) that the seal letters read; the gilt page edge + cover corner of the Gospel sit behind
    'close':  pt.setup_camera('insert', (0.60, -0.20, 1.25), (0.03, -0.07, 0.83), focus=seal_pt, lens=85, fstop=5.6, name='CAM_close', collection=cams),
    'medium': pt.setup_camera('medium', (1.10, 0.03, 1.40), (-0.08, 0.02, 0.85), focus=cross_pt, lens=45, fstop=5.6, name='CAM_medium', collection=cams),
    'wide':   pt.setup_camera('wide_character', (2.15, 0.22, 1.40), (-0.45, -0.02, 1.12), focus=cross_pt, lens=24, fstop=8.0, name='CAM_wide', collection=cams),
}

sc.view_settings.exposure = EXPOSURE

def qa_points():
    """World positions of the details Part 7.4 asks for 100 % crops of."""
    bpy.context.view_layer.update()
    bm = book.matrix_world
    top = candle['flame_top']
    return {
        'prosphora_seal': seal_pt,
        'book_edge_corner': tuple(bm @ Vector((0.112, -0.150, 0.040))),        # fore-edge/tail corner: boards, gilt page lines, clasp
        'book_cross': tuple(bm @ Vector((0.006, 0.01, 0.075))),
        'book_tail_edge': tuple(bm @ Vector((0.03, -0.152, 0.040))),          # gilt page edge + both board edges
        'candle_flame': tuple(candle.matrix_world @ Vector((0.0004, 0, top - 0.016))),
        'lampada_flame': tuple(lamp.matrix_world @ Vector((0, 0, 0.115))),
        'prayer_rope_cross': tuple(rope.matrix_world @ Vector((0.075 * 1.02 + 0.028, 0, 0.004))),
        'grapes': tuple(grape.matrix_world @ Vector((0, 0, 0.03))),
    }


if a.crops_json:
    import json
    res = {}
    for shot, cam in CAMS.items():
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 2160, 3840, 100
        res[shot] = {k: pt.world_to_px(cam, v)[:2] for k, v in qa_points().items()}
        res[shot] = {k: [v[0] / 2160, v[1] / 3840] for k, v in res[shot].items()}         # normalised 0..1 (any resolution)
    pathlib.Path(a.crops_json).write_text(json.dumps(res, indent=1))
    print('CROPS', a.crops_json)

if a.save_props:
    cats = {'PROP_gospel_book': 'books', 'PROP_prosphora': 'food', 'PROP_beeswax_candle': 'light', 'PROP_lampada': 'light',
            'PROP_grapes_plate': 'food', 'PROP_olives_bowl': 'food', 'PROP_prayer_rope': 'fabric', 'PROP_table': 'furniture'}
    for c in props.children:
        cat = cats.get(c.name, 'misc')
        path = pt.LIB / 'props' / cat / (c.name.replace('PROP_', '') + '.blend')
        path.parent.mkdir(parents=True, exist_ok=True)
        c.asset_mark()
        c.asset_data.tags.new(cat, skip_if_exists=True)
        c.asset_data.tags.new('lookdev_benchmark', skip_if_exists=True)
        bpy.data.libraries.write(str(path), {c}, fake_user=True, compress=True)
        print('PROP', path)

if a.save_blend:
    for img in bpy.data.images:
        if img.filepath and not img.packed_file:
            img.pack()
    pt.save_blend(pt.LIB / 'sets' / 'lookdev_benchmark.blend')

if not a.no_render:
    day = datetime.date.today().isoformat()
    outdir = pathlib.Path(a.out) if a.out else pt.RENDERS / 'lookdev' / 'benchmark' / day
    for shot in a.shots.split(','):
        cam = CAMS[shot]
        pt.render_settings(a.mode, samples=a.samples or None, threshold=a.threshold or None)
        sc.view_settings.exposure = EXPOSURE
        if a.pct:
            sc.render.resolution_x, sc.render.resolution_y = 2160, 3840
            sc.render.resolution_percentage = a.pct
        if a.border:
            x0, y0, x1, y1 = map(float, a.border.split(','))
            sc.render.use_border = True
            sc.render.use_crop_to_border = False
            sc.render.border_min_x, sc.render.border_min_y, sc.render.border_max_x, sc.render.border_max_y = x0, y0, x1, y1
        name = shot + (f'_tile_{a.border.replace(",", "_")}' if a.border else '')
        pt.render_still(outdir / f'{name}.png', cam)
        pt.export_camera_json(cam, (1, 1), outdir / f'{shot}_camera.json')
        print('RENDERED', outdir / f'{name}.png')
