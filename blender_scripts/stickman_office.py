"""STICKMAN VIDEOS — detailed 1950s OFFICE set (realistic 3D room for the 2D 'Doodle Folk' characters).

Plain English: a real-scale private office (4.4 × 4.5 m, 2.75 m ceiling). A steel desk faces the camera with a leather desk
chair behind it (so a character can sit "behind the desk" — the desk is also rendered as a foreground layer), a visitor's
armchair in front, a big window behind the desk with venetian blinds that throw stripes of sunlight across the room, dark
wood wainscot panelling with cream walls above, herringbone parquet floor, a wooden card-file cabinet with a cork board of
pinned notes, a panelled door with a frosted-glass window, a ceiling fan, a wall clock (set it to the story's time in
Remotion if needed), a painted cabinet, a potted money tree, stacked archive boxes, papers, stapler and an arm lamp on the
desk. Everything real-world is a CC0 Poly Haven scan; only the architecture (walls, panels, door, blinds) is modelled.

Run:   python3 blender_scripts/stickman_office.py [--preview] [--samples N] [--only wide|desk|insert|door] [--anchors-only] [--fg]
Out:   public/stickman/office_<cam>.png, office_<cam>_fg.png (desk layer), office_cams.json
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

X0, X1, Y0, Y1, H = -2.2, 2.2, -2.6, 1.9, 2.75
T = 0.14
WAIN = 0.92                                     # wainscot height
WIN = dict(cx=0.15, w=1.6, z0=1.0, z1=2.32)     # window behind the desk (back wall)

sc = kit.init()
col = sc.collection
tex, flat = kit.tex_mat, kit.flat
M = {
    'floor': tex('Floor', 'herringbone_parquet', scale=0.55, rough_mul=3.6, nor=0.8),
    'wall': tex('Wall', 'painted_plaster_wall', scale=0.45, paint='#DCD1B8', paint_amt=0.84, nor=0.25),
    'ceiling': tex('Ceiling', 'ceiling_interior', scale=0.5, paint='#EFEADF', paint_amt=0.9, nor=0.2),
    'panel': tex('Wainscot', 'dark_paneled_wood', scale=0.9, rough_mul=0.8, nor=0.7),
    'oak': tex('Oak', 'oak_veneer_01', scale=1.2, tint='#5A3520', tint_amt=0.7, rough_mul=0.9),
    'trim': flat('Trim', '#5A3A22', 0.4),
    'frame': flat('WinFrame', '#EDE7DA', 0.3),
    'sill': flat('Sill', '#5A3A22', 0.35),
    'glass': kit.glass(),
    'frosted': kit.glass('Frosted', frosted=0.35, color='#EEF1EE'),
    'blind': flat('Blind', '#E9E1CC', 0.45),
    'cord': flat('Cord', '#D8CFB8', 0.8),
    'brass': flat('Brass', '#B88A3E', 0.3, 1.0),
    'switch': flat('Switch', '#F2EEE6', 0.25),
    'paper': flat('Paper', '#F4F1E8', 0.7),
    'paper_y': flat('PaperY', '#F1E3A0', 0.7),
    'paper_b': flat('PaperB', '#D9E6EE', 0.7),
    'pin': flat('Pin', '#B8342B', 0.3),
    'cork': None,
}


def cork_mat():
    m = bpy.data.materials.new('Cork')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.9
    nz = pt.node(nt, 'ShaderNodeTexNoise', (-600, 200))
    nz.inputs['Scale'].default_value = 180.0
    nz.inputs['Detail'].default_value = 6.0
    cr = pt.node(nt, 'ShaderNodeValToRGB', (-350, 200))
    cr.color_ramp.elements[0].color = pt.hex_lin('#7A4F2C')
    cr.color_ramp.elements[1].color = pt.hex_lin('#C4935C')
    nt.links.new(nz.outputs['Fac'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    bp = pt.node(nt, 'ShaderNodeBump', (-300, -100))
    bp.inputs['Strength'].default_value = 0.35
    nt.links.new(nz.outputs['Fac'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


M['cork'] = cork_mat()
box = kit.box

# ───────────────────────── room shell ─────────────────────────
box('Floor', (X1 - X0 + 2 * T, Y1 - Y0 + T, 0.06), ((X0 + X1) / 2, (Y0 + Y1) / 2, -0.03), M['floor'], bevel=0)
box('Ceiling', (X1 - X0 + 2 * T, Y1 - Y0 + T, 0.06), ((X0 + X1) / 2, (Y0 + Y1) / 2, H + 0.03), M['ceiling'], bevel=0)
back = box('WallBack', (X1 - X0 + 2 * T, T, H), ((X0 + X1) / 2, Y1 + T / 2, H / 2), M['wall'], bevel=0)
left = box('WallLeft', (T, Y1 - Y0 + T, H), (X0 - T / 2, (Y0 + Y1) / 2, H / 2), M['wall'], bevel=0)
right = box('WallRight', (T, Y1 - Y0 + T, H), (X1 + T / 2, (Y0 + Y1) / 2, H / 2), M['wall'], bevel=0)
kit.wall_window(back, 'x', WIN['cx'], WIN['w'], WIN['z0'], WIN['z1'], T, M['frame'], M['glass'], M['sill'], inside_sign=-1,
                panes=(2, 3))

# door in the right wall (frosted-glass upper panel, two raised lower panels, brass knob)
DOOR = dict(y0=-1.35, y1=-0.45, h=2.1)
dy, dw = (DOOR['y0'] + DOOR['y1']) / 2, DOOR['y1'] - DOOR['y0']
kit.cut(right, (T * 3, dw, DOOR['h']), (X1 + T / 2, dy, DOOR['h'] / 2))
door = box('DoorSlab', (0.045, dw - 0.01, DOOR['h'] - 0.01), (X1 + 0.02, dy, DOOR['h'] / 2), M['oak'], bevel=0.004)
kit.cut(door, (0.2, dw - 0.24, 0.8), (X1 + 0.02, dy, 1.55))
box('DoorGlass', (0.008, dw - 0.24, 0.8), (X1 + 0.02, dy, 1.55), M['frosted'], bevel=0)
box('DoorDark', (0.02, dw + 0.2, DOOR['h'] + 0.1), (X1 + 0.35, dy, DOOR['h'] / 2), flat('Hall', '#B7AC97', 0.9), bevel=0)
pt.point_light('HallLight', (X1 + 0.22, dy, 2.2), 40, radius=0.1, kelvin=3200)
for zc in (0.42, 0.88):
    box(f'DoorPanel{zc}', (0.012, dw - 0.26, 0.36), (X1 + 0.02 - 0.026, dy, zc), M['oak'], bevel=0.008)
for nm, s, p in (('DcT', (0.03, dw + 0.16, 0.08), (X1 - 0.012, dy, DOOR['h'] + 0.04)),
                 ('DcL', (0.03, 0.08, DOOR['h']), (X1 - 0.012, DOOR['y0'] - 0.04, DOOR['h'] / 2)),
                 ('DcR', (0.03, 0.08, DOOR['h']), (X1 - 0.012, DOOR['y1'] + 0.04, DOOR['h'] / 2))):
    box(nm, s, p, M['trim'], bevel=0.005)
bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12, radius=0.028, location=(X1 - 0.03, DOOR['y1'] - 0.09, 1.0))
bpy.context.active_object.data.materials.append(M['brass'])
pt.shade_smooth(bpy.context.active_object, 60)
box('KnobRose', (0.012, 0.06, 0.06), (X1 - 0.004, DOOR['y1'] - 0.09, 1.0), M['brass'], bevel=0.005)

# wainscot: dark wood panelling to 0.92 m with a cap rail, skirting, and a picture rail / cornice
def wainscot(name, axis, a0, a1, wall_n, inward):
    """Oak backing board + raised panels (≈0.55 m wide, framed by 9 cm stiles/rails), like real period panelling."""
    L = a1 - a0
    def P(a, n, z):
        return (a, wall_n + inward * n, z) if axis == 'x' else (wall_n + inward * n, a, z)
    def S(a, n, z):
        return (a, n, z) if axis == 'x' else (n, a, z)
    box(name + 'Back', S(L, 0.018, WAIN), P((a0 + a1) / 2, 0.009, WAIN / 2), M['oak'], bevel=0)
    k = max(1, round((L - 0.09) / 0.62))
    pw = (L - 0.09 * (k + 1)) / k
    for i in range(k):
        ac = a0 + 0.09 + pw / 2 + i * (pw + 0.09)
        box(f'{name}Panel{i}', S(pw, 0.016, WAIN - 0.36), P(ac, 0.024, 0.12 + 0.09 + (WAIN - 0.36) / 2 + 0.03), M['oak'],
            bevel=0.012)


wainscot('WainBack', 'x', X0, X1, Y1, -1)
wainscot('WainLeft', 'y', Y0, Y1, X0, 1)
for y0_, y1_ in ((Y0, DOOR['y0'] - 0.08), (DOOR['y1'] + 0.08, Y1)):
    wainscot(f'WainRight{y0_:.1f}', 'y', y0_, y1_, X1, -1)
for nm, size, loc in (('CapBack', (X1 - X0, 0.05, 0.035), ((X0 + X1) / 2, Y1 - 0.025, WAIN)),
                      ('CapLeft', (0.05, Y1 - Y0, 0.035), (X0 + 0.025, (Y0 + Y1) / 2, WAIN)),
                      ('SkBack', (X1 - X0, 0.035, 0.12), ((X0 + X1) / 2, Y1 - 0.02, 0.06)),
                      ('SkLeft', (0.035, Y1 - Y0, 0.12), (X0 + 0.02, (Y0 + Y1) / 2, 0.06)),
                      ('CornBack', (X1 - X0, 0.07, 0.07), ((X0 + X1) / 2, Y1 - 0.035, H - 0.035)),
                      ('CornLeft', (0.07, Y1 - Y0, 0.07), (X0 + 0.035, (Y0 + Y1) / 2, H - 0.035)),
                      ('CornRight', (0.07, Y1 - Y0, 0.07), (X1 - 0.035, (Y0 + Y1) / 2, H - 0.035))):
    box(nm, size, loc, M['trim'], bevel=0.006)
for y0_, y1_ in ((Y0, DOOR['y0'] - 0.08), (DOOR['y1'] + 0.08, Y1)):
    box(f'CapRight{y0_}', (0.05, y1_ - y0_, 0.035), (X1 - 0.025, (y0_ + y1_) / 2, WAIN), M['trim'], bevel=0.006)
    box(f'SkRight{y0_}', (0.035, y1_ - y0_, 0.12), (X1 - 0.02, (y0_ + y1_) / 2, 0.06), M['trim'], bevel=0.006)
box('Switch', (0.012, 0.08, 0.12), (X1 - 0.006, DOOR['y0'] - 0.2, 1.2), M['switch'], bevel=0.003)

# venetian blind behind the desk, lowered about two-thirds so the street still shows below it
blind, blind_bottom = kit.venetian_blind('Blind', M['blind'], M['cord'], WIN['cx'], Y1 - 0.06, WIN['w'] + 0.06, WIN['z1'] + 0.06,
                                         1.32, tilt=14)

# ───────────────────────── furniture + props (CC0 Poly Haven scans) ─────────────────────────
imp, top_z = kit.imp, kit.top_z
DX, DY = 0.15, 0.78
desk, desk_m = imp('metal_office_desk', (DX, DY, 0), rot=180, scale=0.9)
tt = top_z(desk_m, DX, DY) or 0.71
chair, chair_m = imp('dining_chair_02', (DX + 0.05, DY + 0.66, 0), rot=0)
seat_z = top_z(chair_m, DX + 0.05, DY + 0.6) or 0.48
visitor, visitor_m = imp('modern_arm_chair_01', (-0.95, -0.25, 0), rot=158)
v_seat = top_z(visitor_m, -0.95, -0.2) or 0.42
# desk top: lamp (back-left), papers (centre), yellow pad, binder, stapler
BL = 0.006                                    # green leather desk blotter with brown leather corners (contrast for papers)
blot = box('Blotter', (0.95, 0.56, BL), (DX + 0.05, DY - 0.1, tt + BL / 2), flat('BlotterGreen', '#2E4A3B', 0.55), bevel=0.002)
for sx in (-1, 1):
    for sy in (-1, 1):
        box(f'BlotCorner{sx}{sy}', (0.09, 0.09, BL + 0.002), (DX + 0.05 + sx * 0.43, DY - 0.1 + sy * 0.235, tt + BL / 2 + 0.001),
            flat('BlotLeather', '#5A3420', 0.45), bevel=0.002, rot=(0, 0, math.radians(45 * sx * sy)))
blot_m = [o for o in bpy.data.objects if o.name.startswith(('Blotter', 'BlotCorner'))]
lamp, lamp_m = imp('desk_lamp_arm_01', (DX - 0.6, DY + 0.22, tt), rot=-120, zfix=0.088)
papers, papers_m = imp('office_notepads', (DX + 0.02, DY - 0.08, tt + BL), rot=8, keep=['a4_stack', 'a4_a'], recentre=True)
pad, pad_m = imp('office_notepads', (DX + 0.36, DY - 0.14, tt + BL), rot=-14, keep=['yellow_pad'], recentre=True)
binder, binder_m = imp('binder_notebook', (DX + 0.55, DY + 0.18, tt), rot=-80, recentre=True)
stap, stap_m = imp('vintage_stapler', (DX - 0.32, DY - 0.18, tt), rot=24, recentre=True)
# left wall: wooden card-file cabinet, a cork board of pinned notes above it
cab, cab_m = imp('vintage_wooden_drawer_01', (X0 + 0.46, 0.25, 0), rot=90, scale=0.9)
cab_top = top_z(cab_m, X0 + 0.46, 0.25) or 0.98
box('CorkBoard', (0.025, 1.25, 0.78), (X0 + 0.015, 0.25, 1.62), M['cork'], bevel=0.003)
for nm, s, p in (('CbT', (0.035, 1.31, 0.03), (X0 + 0.02, 0.25, 2.025)), ('CbB', (0.035, 1.31, 0.03), (X0 + 0.02, 0.25, 1.215)),
                 ('CbL', (0.035, 0.03, 0.78), (X0 + 0.02, -0.39, 1.62)), ('CbR', (0.035, 0.03, 0.78), (X0 + 0.02, 0.89, 1.62))):
    box(nm, s, p, M['trim'], bevel=0.004)
notes = [(-0.18, 1.78, 0.21, 0.28, 'paper', 4), (0.12, 1.72, 0.15, 0.15, 'paper_y', -6), (0.42, 1.82, 0.21, 0.28, 'paper_b', 3),
         (0.66, 1.62, 0.15, 0.15, 'paper_y', 8), (-0.05, 1.42, 0.24, 0.17, 'paper', -3), (0.3, 1.45, 0.21, 0.28, 'paper', 5),
         (0.7, 1.36, 0.12, 0.12, 'paper_y', -9)]
for i, (y, z, w, h, mat, r) in enumerate(notes):
    box(f'Note{i}', (0.003, w, h), (X0 + 0.03, y, z), M[mat], bevel=0, rot=(math.radians(r), 0, 0))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.008, location=(X0 + 0.04, y, z + h / 2 - 0.02))
    bpy.context.active_object.data.materials.append(M['pin'])
imp('wall_clock', (X0 + 0.005, 0.25, 2.34), rot=-90, scale=0.9)          # clock above the cork board, faces +x
imp('carved_wooden_elephant', (X0 + 0.46, -0.1, cab_top), rot=80)
imp('brass_vase_01', (X0 + 0.42, 0.62, cab_top), scale=0.3)
# back corners: archive boxes (left), money tree (right)
imp('cardboard_box_01', (X0 + 0.32, Y1 - 0.35, 0), rot=6)
b2, b2m = imp('cardboard_box_01', (X0 + 0.75, Y1 - 0.3, 0), rot=-4)
imp('cardboard_box_01', (X0 + 0.34, Y1 - 0.33, 0.332), rot=-12, scale=0.95)
imp('pachira_aquatica_01', (X1 - 0.38, Y1 - 0.38, 0), keep=['_d'], recentre=True, rot=30)
# right wall: painted cabinet with a framed certificate above, suitcase on the floor by the door
pcab, pcab_m = imp('painted_wooden_cabinet', (X1 - 0.3, 0.72, 0), rot=-90)
pc_top = top_z(pcab_m, X1 - 0.3, 0.72) or 1.18
imp('standing_picture_frame_02', (X1 - 0.3, 0.45, pc_top), rot=-110, scale=1.0)
imp('book_encyclopedia_set_01', (X1 - 0.28, 0.95, pc_top), rot=-90, scale=0.7)
imp('fancy_picture_frame_01', (X1 - 0.003, 0.72, 1.82), rot=-90, scale=0.75)
imp('vintage_suitcase', (X1 - 0.18, DOOR['y0'] - 0.55, 0), rot=-90, scale=0.75)
fan, _ = imp('ceiling_fan', (DX, 0.2, H))
imp('fancy_picture_frame_02', (-1.25, Y1 - 0.003, 1.68), scale=0.62)          # a framed print left of the window
imp('fancy_picture_frame_01', (-1.25, Y1 - 0.003, 1.17 + 0.02), scale=0.38)   # a small diploma under it

# ───────────────────────── light: low afternoon sun through the blinds + street HDRI ─────────────────────────
kit.hdri_world('urban_street_01_2k.hdr', kit.arg('--hdri-rot', 200, float), 1.1)
kit.sun(kit.arg('--sun', 3.2, float), 4300, (1.6, 4.6, 5.8), (0.0, -1.2, 0.0), angle=1.2)
pt.area_light('WindowSky', (WIN['cx'], Y1 - 0.15, (WIN['z0'] + WIN['z1']) / 2), (WIN['cx'], -1.0, 0.8), 140, 1.5, kelvin=6800,
              size_y=1.2)
pt.area_light('OpenSideFill', (0.3, -3.4, 1.9), (0.0, 1.0, 0.8), 140, 3.0, kelvin=5200)
pt.point_light('FanBulb', (DX, 0.2, H - 0.42), 22, radius=0.05, kelvin=2900)
pt.point_light('DeskLampBulb', (DX - 0.35, DY + 0.05, tt + 0.42), 6, radius=0.02, kelvin=2700)

# ───────────────────────── cameras ─────────────────────────
cams = {
    'wide': pt.setup_camera('wide_character', (0.05, -3.25, 1.3), (0.05, 1.9, 0.92), focus=(0.15, 0.4, 0.9), lens=24, fstop=5.6,
                            name='CamWide', res=RES),
    'desk': pt.setup_camera('medium', (0.2, -0.95, 1.12), (0.15, 1.9, 0.98), focus=(DX, DY + 0.6, 1.0), lens=35, fstop=4.0,
                            name='CamDesk', res=RES),
    'insert': pt.setup_camera('closeup', (DX - 0.05, DY - 0.95, tt + 0.72), (DX + 0.02, DY - 0.02, tt + 0.02),
                              focus=(DX + 0.02, DY - 0.08, tt), lens=40, fstop=3.2, name='CamInsert', res=RES),
    'door': pt.setup_camera('medium', (-1.35, -1.9, 1.3), (X1, -0.8, 1.05), focus=(1.7, -0.9, 0.9), lens=30, fstop=4.0,
                            name='CamDoor', res=RES),
}
kit.render_setup(RES, SAMPLES, PREVIEW)
sc.view_settings.exposure = kit.arg('--exposure', 0.0, float)
kit.write_anchors('office', cams,
                  {'front': (0.1, -1.1), 'frontL': (-0.9, -1.0), 'frontR': (1.1, -1.1), 'mid': (0.15, -0.2),
                   'behindDesk': (DX + 0.05, DY + 0.62), 'byCabinet': (X0 + 1.1, 0.2), 'byDoor': (X1 - 0.6, -0.9),
                   'inDoor': (X1 + 0.1, dy), 'byWindow': (-0.9, Y1 - 0.5)},
                  {'chairSeat': (DX + 0.05, DY + 0.58, seat_z), 'visitorSeat': (-0.95, -0.2, v_seat),
                   'deskTopFL': (DX - 0.85, DY - 0.42, tt), 'deskTopFR': (DX + 0.85, DY - 0.42, tt), 'deskTopC': (DX, DY, tt)},
                  RES)
if kit.flag('--anchors-only'):
    sys.exit(0)
if kit.flag('--save'):
    pt.save_blend(kit.ROOT / 'blender' / 'library' / 'sets' / 'stickman_office.blend')
kit.render_all('office', cams, ONLY, PREVIEW,
               fg_objs=desk_m + blot_m + lamp_m + papers_m + pad_m + binder_m + stap_m, do_fg=kit.flag('--fg'))
