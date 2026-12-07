"""STICKMAN VIDEOS — detailed realistic KITCHEN set (replaces the stylised stickman_kitchen.py look when a story needs a home).

Plain English: a real-scale family kitchen (4.6 × 4.4 m, 2.6 m ceiling) in a warm 1950s style. Checkerboard tile floor,
pale butter-yellow walls, a run of painted base cabinets (panel doors, chrome pulls, toe kick) under a butcher-block
counter with a white subway-tile splash, a white sink with a chrome tap under a window with half-height café curtains, an
enamel electric stove with a kettle and a pot on it, a tall blue painted dresser, an open wall shelf with a jug and bowls,
and in the middle a table with a checked cloth, painted chairs, a bowl of fruit, under a hanging enamel lamp. Real objects
are CC0 Poly Haven scans; cabinets/counter/sink/shelf are built-in joinery modelled here (architecture), bevelled.

Run:   python3 blender_scripts/stickman_kitchen_real.py [--preview] [--samples N] [--only wide|table|counter|stove] [--fg]
Out:   public/stickman/kitchen2_<cam>.png, kitchen2_<cam>_fg.png (table layer), kitchen2_cams.json
"""
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import stickman_set_kit as kit  # noqa: E402  (also puts blender/scripts on the path)
import bpy  # noqa: E402
import pro_tools as pt  # noqa: E402

PREVIEW = kit.flag('--preview')
SAMPLES = kit.arg('--samples', 16 if PREVIEW else 96, int)
ONLY = kit.arg('--only')
RES = (1350, 2400)

X0, X1, Y0, Y1, H = -2.3, 2.3, -2.4, 2.0, 2.6
T = 0.14
CT = 0.91                                        # counter top height
WIN = dict(cx=-1.0, w=1.2, z0=1.2, z1=2.2)        # window over the sink (back wall)

sc = kit.init()
tex, flat, box, imp, top_z = kit.tex_mat, kit.flat, kit.box, kit.imp, kit.top_z
M = {
    'floor': tex('Floor', 'checkered_pavement_tiles', scale=1.0, rough_mul=1.2, nor=0.6),
    'wall': tex('Wall', 'painted_plaster_wall', scale=0.45, paint='#EADFB4', paint_amt=0.85, nor=0.25),
    'ceiling': tex('Ceiling', 'ceiling_interior', scale=0.5, paint='#F3EFE6', paint_amt=0.9, nor=0.2),
    'tile': tex('Splash', 'long_white_tiles', scale=1.6, rough_mul=0.6, nor=1.0),
    'cab': tex('CabPaint', 'painted_plaster_wall', scale=1.5, paint='#9DB8A6', paint_amt=0.9, nor=0.15),
    'block': tex('Butcher', 'oak_veneer_01', scale=1.6, tint='#B07A45', tint_amt=0.35, rough_mul=0.9),
    'shelf': tex('ShelfOak', 'oak_veneer_01', scale=1.4, tint='#7A4E2B', tint_amt=0.5),
    'kick': flat('Kick', '#2E2A25', 0.7),
    'chrome': flat('Chrome', '#D8DADC', 0.12, 1.0),
    'ceramic': flat('Ceramic', '#F4F3EF', 0.08),
    'trim': flat('Trim', '#F4EFE4', 0.35),
    'frame': flat('WinFrame', '#F6F2EA', 0.3),
    'sill': flat('Sill', '#EDE6D8', 0.3),
    'glass': kit.glass(),
    'curtain': tex('Cafe', 'rough_linen', scale=2.4, paint='#F3E9D6', paint_amt=0.5, nor=0.8),
    'check': None,
    'iron': flat('Iron', '#2B2B2B', 0.5, 0.8),
}


def gingham(name, a='#C0463C', b='#F4EEE2', n=9.0):
    """Red-and-white check for the café curtains' border band / tea towel."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bs = nt.nodes['Principled BSDF']
    bs.inputs['Roughness'].default_value = 0.85
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-800, 0))
    ck = pt.node(nt, 'ShaderNodeTexChecker', (-500, 0))
    ck.inputs['Scale'].default_value = n
    ck.inputs['Color1'].default_value = pt.hex_lin(a)
    ck.inputs['Color2'].default_value = pt.hex_lin(b)
    nt.links.new(tc.outputs['Object'], ck.inputs['Vector'])
    nt.links.new(ck.outputs['Color'], bs.inputs['Base Color'])
    return m


M['check'] = gingham('Gingham')
kit.translucent(M['curtain'], 0.35)

# ───────────────────────── room shell ─────────────────────────
box('Floor', (X1 - X0 + 2 * T, Y1 - Y0 + T, 0.06), ((X0 + X1) / 2, (Y0 + Y1) / 2, -0.03), M['floor'], bevel=0)
box('Ceiling', (X1 - X0 + 2 * T, Y1 - Y0 + T, 0.06), ((X0 + X1) / 2, (Y0 + Y1) / 2, H + 0.03), M['ceiling'], bevel=0)
back = box('WallBack', (X1 - X0 + 2 * T, T, H), ((X0 + X1) / 2, Y1 + T / 2, H / 2), M['wall'], bevel=0)
box('WallLeft', (T, Y1 - Y0 + T, H), (X0 - T / 2, (Y0 + Y1) / 2, H / 2), M['wall'], bevel=0)
box('WallRight', (T, Y1 - Y0 + T, H), (X1 + T / 2, (Y0 + Y1) / 2, H / 2), M['wall'], bevel=0)
kit.wall_window(back, 'x', WIN['cx'], WIN['w'], WIN['z0'], WIN['z1'], T, M['frame'], M['glass'], M['sill'], inside_sign=-1,
                panes=(2, 2), sill=False)
for nm, size, loc in (('SkLeft', (0.025, Y1 - Y0, 0.11), (X0 + 0.0125, (Y0 + Y1) / 2, 0.055)),
                      ('SkRight', (0.025, Y1 - Y0, 0.11), (X1 - 0.0125, (Y0 + Y1) / 2, 0.055)),
                      ('CornBack', (X1 - X0, 0.06, 0.06), ((X0 + X1) / 2, Y1 - 0.03, H - 0.03)),
                      ('CornLeft', (0.06, Y1 - Y0, 0.06), (X0 + 0.03, (Y0 + Y1) / 2, H - 0.03)),
                      ('CornRight', (0.06, Y1 - Y0, 0.06), (X1 - 0.03, (Y0 + Y1) / 2, H - 0.03))):
    box(nm, size, loc, M['trim'], bevel=0.005)

# ───────────────────────── built-in base cabinets + counter + sink (joinery) ─────────────────────────
RUN = (X0, 0.62)                    # cabinet run along the back wall
D = 0.6                             # cabinet depth
fy = Y1 - D                         # cabinet front plane
box('CabCarcass', (RUN[1] - RUN[0], D - 0.02, CT - 0.04 - 0.1), ((RUN[0] + RUN[1]) / 2, Y1 - D / 2 - 0.01, 0.1 + (CT - 0.14) / 2),
    M['cab'], bevel=0.003)
box('ToeKick', (RUN[1] - RUN[0], D - 0.08, 0.1), ((RUN[0] + RUN[1]) / 2, Y1 - D / 2 + 0.03, 0.05), M['kick'], bevel=0)
n_doors = round((RUN[1] - RUN[0]) / 0.5)
dw = (RUN[1] - RUN[0]) / n_doors
for i in range(n_doors):
    xc = RUN[0] + dw * (i + 0.5)
    # drawer on top, door below; each a slab with a raised centre panel and a chrome bar pull
    box(f'Drawer{i}', (dw - 0.012, 0.02, 0.16), (xc, fy - 0.01, CT - 0.04 - 0.1), M['cab'], bevel=0.006)
    box(f'Door{i}', (dw - 0.012, 0.02, CT - 0.04 - 0.1 - 0.2), (xc, fy - 0.01, 0.1 + (CT - 0.34) / 2), M['cab'], bevel=0.006)
    box(f'DoorPanel{i}', (dw - 0.13, 0.012, CT - 0.46), (xc, fy - 0.025, 0.1 + (CT - 0.34) / 2), M['cab'], bevel=0.01)
    box(f'DrawerPull{i}', (0.12, 0.016, 0.014), (xc, fy - 0.035, CT - 0.14), M['chrome'], bevel=0.004)
    side = -1 if i % 2 == 0 else 1
    box(f'DoorPull{i}', (0.014, 0.016, 0.1), (xc + side * (dw / 2 - 0.06), fy - 0.035, CT - 0.32), M['chrome'], bevel=0.004)
top = box('Counter', (RUN[1] - RUN[0] + 0.02, D + 0.03, 0.04), ((RUN[0] + RUN[1]) / 2, Y1 - (D + 0.03) / 2, CT - 0.02), M['block'],
          bevel=0.006)
kit.cut(top, (0.62, 0.42, 0.2), (WIN['cx'], Y1 - 0.31, CT))
basin = box('Basin', (0.66, 0.46, 0.22), (WIN['cx'], Y1 - 0.31, CT - 0.11), M['ceramic'], bevel=0.02)
kit.cut(basin, (0.6, 0.4, 0.22), (WIN['cx'], Y1 - 0.31, CT - 0.08))
bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.025, depth=0.004, location=(WIN['cx'], Y1 - 0.31, CT - 0.198))
bpy.context.active_object.data.materials.append(M['chrome'])
# tap: a curved chrome spout (bevelled curve) + two cross knobs
cu = bpy.data.curves.new('TapCurve', 'CURVE')
cu.dimensions = '3D'
cu.bevel_depth = 0.012
cu.bevel_resolution = 6
sp = cu.splines.new('BEZIER')
sp.bezier_points.add(2)
for p, co in zip(sp.bezier_points, ((WIN['cx'], Y1 - 0.05, CT), (WIN['cx'], Y1 - 0.08, CT + 0.3), (WIN['cx'], Y1 - 0.3, CT + 0.2))):
    p.co = co
    p.handle_left_type = p.handle_right_type = 'AUTO'
tap = bpy.data.objects.new('Tap', cu)
kit.COL.objects.link(tap)
tap.data.materials.append(M['chrome'])
for dx in (-0.13, 0.13):
    kit.lathe(f'TapKnob{dx}', [(0.0, 0.0), (0.022, 0.0), (0.02, 0.03), (0.03, 0.05), (0.0, 0.06)], (WIN['cx'] + dx, Y1 - 0.06, CT),
              M['chrome'], seg=32)
# subway-tile splash from the counter to the window sill line, with a chrome-edged top trim
SPL = (RUN[0], 1.36)                 # splash runs on behind the stove up to the dresser
box('Splash', (SPL[1] - SPL[0], 0.012, WIN['z0'] - CT - 0.02), ((SPL[0] + SPL[1]) / 2, Y1 - 0.006, CT + (WIN['z0'] - CT) / 2),
    M['tile'], bevel=0)
box('SplashLow', (1.36 - RUN[1], 0.012, CT - 0.86), ((RUN[1] + 1.36) / 2, Y1 - 0.006, 0.86 + (CT - 0.86) / 2), M['tile'], bevel=0)
box('WinSillTile', (WIN['w'] + 0.2, 0.14, 0.03), (WIN['cx'], Y1 - 0.06, WIN['z0'] - 0.015), M['tile'], bevel=0.004)
# café curtains on a thin rod across the lower half of the window
rod_z = (WIN['z0'] + WIN['z1']) / 2 + 0.04
bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.007, depth=WIN['w'] + 0.1, location=(WIN['cx'], Y1 - 0.1, rod_z),
                                    rotation=(0, math.pi / 2, 0))
bpy.context.active_object.data.materials.append(M['chrome'])
for i, xc in enumerate((WIN['cx'] - WIN['w'] * 0.3, WIN['cx'] + WIN['w'] * 0.3)):
    kit.curtain(f'Cafe{i}', M['curtain'], lambda v: Y1 - 0.1 - 0.01 * v, xc, WIN['w'] * 0.42, rod_z - 0.01, WIN['z0'] + 0.04,
                along='x', pleats=9, depth=(0.012, 0.008), flare=0.04)

# open oak wall shelf right of the window, on two iron brackets
SH = dict(x=0.05, z=1.62, w=0.95)
box('Shelf', (SH['w'], 0.24, 0.035), (SH['x'], Y1 - 0.12, SH['z']), M['shelf'], bevel=0.005)
for dx in (-0.36, 0.36):
    box(f'BracketV{dx}', (0.02, 0.012, 0.18), (SH['x'] + dx, Y1 - 0.006, SH['z'] - 0.1), M['iron'], bevel=0.002)
    box(f'BracketH{dx}', (0.02, 0.2, 0.012), (SH['x'] + dx, Y1 - 0.1, SH['z'] - 0.024), M['iron'], bevel=0.002)
st = SH['z'] + 0.0175
imp('jug_01', (SH['x'] - 0.3, Y1 - 0.12, st), rot=200, scale=0.9)
imp('wooden_bowl_02', (SH['x'] - 0.02, Y1 - 0.12, st), scale=1.2)
imp('wooden_bowl_02', (SH['x'] + 0.02, Y1 - 0.13, st + 0.07), scale=1.05)
imp('pot_enamel_01', (SH['x'] + 0.3, Y1 - 0.12, st), rot=20, scale=0.9)

# counter-top life: cutting board with an onion + lemon, wooden spoon, a bowl of apples by the window
cb, _ = imp('wooden_cutting_board', (-1.85, Y1 - 0.3, CT), rot=8)
imp('yellow_onion', (-1.9, Y1 - 0.3, CT + 0.041), rot=40)
imp('lemon', (-1.75, Y1 - 0.27, CT + 0.041), rot=10, zfix=0.052)
imp('wooden_spoon', (-1.6, Y1 - 0.42, CT + 0.016), rot=-70)
imp('brass_pan_01', (-0.1, Y1 - 0.38, CT), rot=150, scale=1.1)
imp('vintage_electric_kettle', (0.33, Y1 - 0.3, CT), rot=-20, scale=0.9)
imp('potted_plant_04', (-2.05, Y1 - 0.12, CT), rot=40, scale=0.9)          # a little succulent in the corner

# stove, dresser, wall clock, hanging lamp
stove, stove_m = imp('electric_stove', (0.95, Y1 - 0.33, 0))
stove_top = top_z(stove_m, 0.95, Y1 - 0.25) or 0.86
imp('pot_enamel_01', (0.85, Y1 - 0.3, stove_top), rot=-30, scale=1.1)
dresser, dresser_m = imp('painted_wooden_cabinet_02', (1.78, Y1 - 0.34, 0), scale=0.78)
imp('wall_clock', (X0 + 0.005, 0.2, 1.85), rot=-90, scale=1.0)
imp('painted_wooden_shelves', (X0 + 0.01, -0.75, 0), rot=90, scale=0.9)

# ───────────────────────── the table ─────────────────────────
TX, TY = -0.25, 0.05
table, table_m = imp('dining_table', (TX, TY, 0), scale=0.86)
tt = top_z(table_m, TX, TY) or 0.75
chairs = []
for nm, (x, y, r) in {'back': (TX, TY + 0.72, 0), 'left': (TX - 1.05, TY + 0.05, 90), 'right': (TX + 1.05, TY - 0.05, -90)}.items():
    c, cm = imp('painted_wooden_chair_02', (x, y, 0), rot=r, scale=0.8, tag='Chair_' + nm)
    chairs.append((nm, x, y, cm))
seat_back = top_z(chairs[0][3], TX, TY + 0.72) or 0.42
bowl, bowl_m = imp('wooden_bowl_01', (TX + 0.15, TY - 0.05, tt), scale=0.95)
fruit = []
for i, (dx, dy) in enumerate(((-0.05, 0.0), (0.05, 0.04), (0.0, -0.06))):
    _, fm = imp('food_apple_01', (TX + 0.15 + dx, TY - 0.05 + dy, tt + 0.035 + 0.02 * (i == 2)), rot=i * 70)
    fruit += fm
_, ban_m = imp('bananas', (TX - 0.35, TY + 0.12, tt), rot=-25, zfix=0.038, scale=0.9)
_, jug_m = imp('jug_01', (TX - 0.55, TY - 0.12, tt), rot=-30, scale=0.85)
lamp, _ = imp('hanging_industrial_lamp', (TX, TY, H + 0.2), scale=0.8)

# ───────────────────────── light: morning sun through the window + orchard HDRI + warm lamp ─────────────────────────
kit.hdri_world('citrus_orchard_road_2k.hdr', kit.arg('--hdri-rot', 160, float), 1.15)
kit.sun(kit.arg('--sun', 4.0, float), 4500, (-2.4, 6.0, 4.8), (-0.4, -0.6, 0.0), angle=1.5)
pt.area_light('WindowSky', (WIN['cx'], Y1 - 0.25, (WIN['z0'] + WIN['z1']) / 2), (WIN['cx'], -1.0, 0.8), 100, 1.2, kelvin=6800,
              size_y=1.0)
pt.area_light('OpenSideFill', (0.4, -3.2, 1.9), (-0.2, 1.0, 0.8), 150, 3.0, kelvin=5400)
pt.point_light('LampBulb', (TX, TY, H + 0.2 - 1.34 * 0.8 + 0.08), 30, radius=0.05, kelvin=2800)

# ───────────────────────── cameras ─────────────────────────
cams = {
    'wide': pt.setup_camera('wide_character', (0.55, -3.2, 1.3), (-0.35, 2.0, 0.85), focus=(-0.25, 0.0, 0.9), lens=24, fstop=5.6,
                            name='CamWide', res=RES),
    'table': pt.setup_camera('medium', (TX + 0.1, -1.45, 1.1), (TX, 2.0, 0.95), focus=(TX, TY + 0.65, 0.95), lens=35, fstop=4.0,
                             name='CamTable', res=RES),
    'counter': pt.setup_camera('medium', (0.9, -0.55, 1.45), (-1.05, 2.0, 1.1), focus=(-1.0, Y1 - 0.4, 1.0), lens=30, fstop=4.0,
                               name='CamCounter', res=RES),
    'stove': pt.setup_camera('closeup', (0.75, 0.55, 1.4), (0.85, 2.0, 0.95), focus=(0.85, Y1 - 0.3, 0.95), lens=45, fstop=3.2,
                             name='CamStove', res=RES),
}
kit.render_setup(RES, SAMPLES, PREVIEW)
sc.view_settings.exposure = kit.arg('--exposure', 0.0, float)
kit.write_anchors('kitchen2', cams,
                  {'front': (0.0, -1.2), 'frontL': (-1.1, -1.0), 'frontR': (1.1, -1.1), 'mid': (-0.25, -0.75),
                   'atSink': (WIN['cx'], Y1 - 0.85), 'atStove': (0.95, Y1 - 0.9), 'behindTable': (TX, TY + 0.72),
                   'byDresser': (1.5, 0.9)},
                  {'seatBack': (TX, TY + 0.68, seat_back), 'seatLeft': (TX - 1.0, TY + 0.05, seat_back),
                   'seatRight': (TX + 1.0, TY - 0.05, seat_back), 'tableTop': (TX, TY, tt), 'counterTop': (-1.6, Y1 - 0.3, CT)},
                  RES)
if kit.flag('--anchors-only'):
    sys.exit(0)
kit.render_all('kitchen2', cams, ONLY, PREVIEW, fg_objs=table_m + bowl_m + fruit + ban_m + jug_m, do_fg=kit.flag('--fg'))
