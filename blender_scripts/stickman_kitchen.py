"""STICKMAN VIDEOS — cosy kitchen set (stylised 3D room for 2D 'Doodle Folk' characters).

Plain English: builds a small kitchen (two walls with wainscoting, a real window cut into the back wall with a little street
outside, table + chairs, wall clock, pendant lamp, rug, shelf, frames, plant), lights it like a soft late afternoon, renders
two camera angles as background plates and writes where the floor is in each image so Remotion can stand characters on it.

Run:  python3 blender_scripts/stickman_kitchen.py [--preview] [--samples N]
Out:  public/stickman/kitchen_wide.png, kitchen_table.png, kitchen_cams.json

Style notes (see .claude/skills/stickman-videos/references/SETS.md): stylised shapes with soft bevels, flat-ish colours with
gentle procedural pattern, warm/cool light contrast, no photoreal clutter. The genre uses simple modelled furniture, so here
furniture is modelled from bevelled shapes on purpose (no imported photoreal models; Kenney-style CC0 kits are fine later).
"""
import json
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'blender' / 'scripts'))
import bpy  # noqa: E402
import pro_tools as pt  # noqa: E402

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'stickman'
ARGS = pt.script_args()
PREVIEW = '--preview' in ARGS
SAMPLES = int(ARGS[ARGS.index('--samples') + 1]) if '--samples' in ARGS else (24 if PREVIEW else 64)
RES = (1350, 2400)  # 1.25x of 1080x1920 so Remotion can push in without going soft

sc = pt.reset_scene()
col = sc.collection


# ───────────────────────── materials ─────────────────────────
def mat(name, color, rough=0.6, spec=0.3, emission=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = pt.hex_lin(color)
    b.inputs['Roughness'].default_value = rough
    try:
        b.inputs['Specular IOR Level'].default_value = spec
    except KeyError:
        pass
    if emission:
        b.inputs['Emission Color'].default_value = pt.hex_lin(emission)
        b.inputs['Emission Strength'].default_value = strength
    return m


def mat_pattern(name, a, b_col, kind, scale=5.0, rough=0.65, extra=None):
    """Two-colour procedural pattern: kind = 'planks' | 'checker' | 'wallpaper' | 'boards' | 'rings' | 'noise'."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1200, 0))
    mp = pt.node(nt, 'ShaderNodeMapping', (-1000, 0))
    pt.link(nt, tc.outputs['Object'], mp.inputs['Vector'])
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    ca, cb = pt.hex_lin(a), pt.hex_lin(b_col)
    if kind == 'planks':
        br = pt.node(nt, 'ShaderNodeTexBrick', (-760, 0))
        pt.link(nt, mp.outputs['Vector'], br.inputs['Vector'])
        br.inputs['Color1'].default_value = ca
        br.inputs['Color2'].default_value = cb
        br.inputs['Mortar'].default_value = pt.hex_lin(extra or '#5A3A22')
        br.inputs['Scale'].default_value = 1.0
        br.inputs['Mortar Size'].default_value = 0.008
        br.inputs['Brick Width'].default_value = 1.6
        br.inputs['Row Height'].default_value = 0.16
        br.offset = 0.37
        noise = pt.node(nt, 'ShaderNodeTexNoise', (-760, -300))
        pt.link(nt, mp.outputs['Vector'], noise.inputs['Vector'])
        noise.inputs['Scale'].default_value = 3.0
        noise.inputs['Detail'].default_value = 6.0
        grain = pt.mix_rgb(nt, (-400, -100), 0.12, br.outputs['Color'], noise.outputs['Color'], 'OVERLAY')
        pt.link(nt, grain, bsdf.inputs['Base Color'])
    elif kind == 'checker':
        ch = pt.node(nt, 'ShaderNodeTexChecker', (-760, 0))
        pt.link(nt, mp.outputs['Vector'], ch.inputs['Vector'])
        ch.inputs['Color1'].default_value = ca
        ch.inputs['Color2'].default_value = cb
        ch.inputs['Scale'].default_value = 1.0
        pt.link(nt, ch.outputs['Color'], bsdf.inputs['Base Color'])
    elif kind == 'wallpaper':
        vo = pt.node(nt, 'ShaderNodeTexVoronoi', (-760, 0))
        pt.link(nt, mp.outputs['Vector'], vo.inputs['Vector'])
        vo.inputs['Scale'].default_value = 1.0
        vo.inputs['Randomness'].default_value = 0.0
        vo.feature = 'F1'
        dots = pt.math_node(nt, (-540, 0), 'LESS_THAN', vo.outputs['Distance'], 0.085)
        col_out = pt.mix_rgb(nt, (-300, 0), dots, ca, cb)
        pt.link(nt, col_out, bsdf.inputs['Base Color'])
    elif kind == 'boards':
        wv = pt.node(nt, 'ShaderNodeTexWave', (-760, 0))
        pt.link(nt, mp.outputs['Vector'], wv.inputs['Vector'])
        wv.wave_type = 'BANDS'
        wv.bands_direction = 'X'
        wv.wave_profile = 'SAW'
        wv.inputs['Scale'].default_value = 1.0
        ramp = pt.node(nt, 'ShaderNodeValToRGB', (-540, 0))
        pt.link(nt, wv.outputs['Fac'], ramp.inputs['Fac'])
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = cb
        ramp.color_ramp.elements[1].position = 0.06
        ramp.color_ramp.elements[1].color = ca
        pt.link(nt, ramp.outputs['Color'], bsdf.inputs['Base Color'])
    elif kind == 'rings':
        gr = pt.node(nt, 'ShaderNodeTexGradient', (-760, 0))
        gr.gradient_type = 'SPHERICAL'
        pt.link(nt, tc.outputs['Object'], gr.inputs['Vector'])
        m2 = pt.math_node(nt, (-560, 0), 'MULTIPLY', gr.outputs['Fac'], 16.0)
        fr = pt.math_node(nt, (-400, 0), 'FRACT', m2)
        st = pt.math_node(nt, (-260, 0), 'GREATER_THAN', fr, 0.5)
        c3 = pt.hex_lin(extra or a)
        mix1 = pt.mix_rgb(nt, (-100, 0), st, ca, cb)
        mix2 = pt.mix_rgb(nt, (60, 0), pt.math_node(nt, (-100, -200), 'GREATER_THAN', pt.math_node(nt, (-260, -200), 'FRACT', pt.math_node(nt, (-400, -200), 'MULTIPLY', gr.outputs['Fac'], 3.0)), 0.66), mix1, c3)
        pt.link(nt, mix2, bsdf.inputs['Base Color'])
    else:
        noise = pt.node(nt, 'ShaderNodeTexNoise', (-760, 0))
        pt.link(nt, mp.outputs['Vector'], noise.inputs['Vector'])
        noise.inputs['Scale'].default_value = 1.0
        out = pt.mix_rgb(nt, (-300, 0), noise.outputs['Fac'], ca, cb)
        pt.link(nt, out, bsdf.inputs['Base Color'])
    return m


M = {
    'floor': mat_pattern('Floor', '#B9784A', '#A4663D', 'planks', scale=1.25, rough=0.45, extra='#6B4228'),
    'wallpaper': mat_pattern('Wallpaper', '#EBDCC9', '#D6BCA8', 'wallpaper', scale=5.0, rough=0.85),
    'wainscot': mat_pattern('Wainscot', '#8FB39C', '#6F937D', 'boards', scale=6.5, rough=0.6),
    'trim': mat('Trim', '#F4EDE1', 0.45),
    'wood': mat_pattern('Wood', '#9C5E34', '#83492A', 'noise', scale=6.0, rough=0.5),
    'woodlight': mat_pattern('WoodLight', '#D49B5E', '#C0854C', 'noise', scale=6.0, rough=0.5),
    'chair': mat('ChairPaint', '#3F6E8C', 0.5),
    'curtain': mat_pattern('Curtain', '#C9473F', '#F2E7D8', 'checker', scale=14.0, rough=0.8),
    'clockface': mat('ClockFace', '#FBF7EE', 0.4),
    'ink': mat('Ink', '#2A1F2E', 0.5),
    'brass': mat('Brass', '#C99A3B', 0.3, 0.6),
    'lampshade': mat('Shade', '#D2553D', 0.55),
    'bulb': mat('Bulb', '#FFE6B0', 0.3, emission='#FFD48A', strength=6.0),
    'rug': mat_pattern('Rug', '#C9844F', '#5C7FA0', 'rings', rough=0.95, extra='#E8D6B5'),
    'pot': mat('Pot', '#C76A3E', 0.6),
    'leaf': mat('Leaf', '#4E9A57', 0.55),
    'jar1': mat('Jar1', '#E6B84A', 0.35), 'jar2': mat('Jar2', '#6FA6C9', 0.35), 'jar3': mat('Jar3', '#D86A6A', 0.35),
    'frameA': mat('ArtA', '#5C86B8', 0.7), 'frameB': mat('ArtB', '#E3A14E', 0.7),
    'mug': mat('Mug', '#F2EFE8', 0.35),
    'house1': mat('House1', '#C98B6B', 0.8), 'house2': mat('House2', '#9FB2C4', 0.8), 'roof': mat('Roof', '#7E4F4A', 0.8),
    'grass': mat('Grass', '#7FA866', 0.9), 'treeleaf': mat('Tree', '#5E8E55', 0.85), 'trunk': mat('Trunk', '#6B4A33', 0.8),
    'counter': mat('Counter', '#E9E4DA', 0.35), 'cabinet': mat('Cabinet', '#E7C46A', 0.5),
}


# ───────────────────────── geometry helpers ─────────────────────────
def box(name, size, loc, material, bevel=0.012, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(material)
    if bevel:
        b = o.modifiers.new('Bevel', 'BEVEL')
        b.width = bevel
        b.segments = 3
        b.limit_method = 'ANGLE'
        b.harden_normals = True
    pt.shade_smooth(o)
    return o


def cyl(name, r, h, loc, material, rot=(0, 0, 0), verts=48, bevel=0.006, r2=None):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=verts)
    else:
        bpy.ops.mesh.primitive_cone_add(radius1=r, radius2=r2, depth=h, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(material)
    if bevel:
        b = o.modifiers.new('Bevel', 'BEVEL')
        b.width = bevel
        b.segments = 3
        b.limit_method = 'ANGLE'
    pt.shade_smooth(o, 40)
    return o


def sphere(name, r, loc, material, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=32, ring_count=16)
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    o.data.materials.append(material)
    pt.shade_smooth(o, 80)
    return o


# ───────────────────────── room (metres; x right, y into the room, z up) ─────────────────────────
W0, W1, DEPTH, H = -2.6, 2.4, 3.6, 3.0
floor = box('Floor', (W1 - W0 + 0.4, DEPTH + 3, 0.1), ((W0 + W1) / 2, DEPTH / 2 - 1, -0.05), M['floor'], bevel=0)

# back wall with a real window hole
WIN_X, WIN_W, WIN_Z0, WIN_Z1 = 0.35, 1.35, 1.05, 2.2
back = box('BackWall', (W1 - W0, 0.16, H), ((W0 + W1) / 2, DEPTH + 0.08, H / 2), M['wallpaper'], bevel=0)
hole = box('Hole', (WIN_W, 0.6, WIN_Z1 - WIN_Z0), (WIN_X, DEPTH + 0.08, (WIN_Z0 + WIN_Z1) / 2), M['trim'], bevel=0)
bo = back.modifiers.new('Window', 'BOOLEAN')
bo.object = hole
bo.operation = 'DIFFERENCE'
bpy.context.view_layer.objects.active = back
bpy.ops.object.modifier_apply(modifier='Window')
bpy.data.objects.remove(hole)
left = box('LeftWall', (0.16, DEPTH + 2, H), (W0 - 0.08, DEPTH / 2 - 0.9, H / 2), M['wallpaper'], bevel=0)
box('Ceiling', (W1 - W0 + 0.4, DEPTH + 3, 0.1), ((W0 + W1) / 2, DEPTH / 2 - 1, H + 0.05), M['trim'], bevel=0)
box('RightWall', (0.16, DEPTH + 2, H), (W1 + 0.6, DEPTH / 2 - 0.9, H / 2), M['wallpaper'], bevel=0)
# door on the left wall (frame + panel + knob)
DY = 1.6
box('DoorPanel', (0.04, 0.86, 2.05), (W0 + 0.02, DY, 1.025), M['wood'], bevel=0.01)
for nm, size, loc in (('DoorL', (0.07, 0.07, 2.12), (W0 + 0.04, DY - 0.465, 1.06)), ('DoorR', (0.07, 0.07, 2.12), (W0 + 0.04, DY + 0.465, 1.06)), ('DoorT', (0.07, 1.0, 0.07), (W0 + 0.04, DY, 2.1))):
    box(nm, size, loc, M['trim'])
for k, (zc, hh) in enumerate(((1.45, 0.6), (0.55, 0.7))):
    box(f'DoorInset{k}', (0.02, 0.62, hh), (W0 + 0.045, DY, zc), M['woodlight'], bevel=0.008)
sphere('Knob', 0.03, (W0 + 0.07, DY + 0.33, 1.0), M['brass'])

# wainscoting + chair rail + skirting on both walls
WS = 0.92
box('WainBack', (W1 - W0, 0.03, WS), ((W0 + W1) / 2, DEPTH - 0.015, WS / 2), M['wainscot'], bevel=0.004)
box('RailBack', (W1 - W0, 0.06, 0.05), ((W0 + W1) / 2, DEPTH - 0.03, WS + 0.02), M['trim'])
box('SkirtBack', (W1 - W0, 0.04, 0.1), ((W0 + W1) / 2, DEPTH - 0.04, 0.05), M['trim'])
box('WainLeft', (0.03, DEPTH + 2, WS), (W0 + 0.015, DEPTH / 2 - 0.9, WS / 2), M['wainscot'], bevel=0.004)
box('RailLeft', (0.06, DEPTH + 2, 0.05), (W0 + 0.03, DEPTH / 2 - 0.9, WS + 0.02), M['trim'])
box('SkirtLeft', (0.04, DEPTH + 2, 0.1), (W0 + 0.04, DEPTH / 2 - 0.9, 0.05), M['trim'])
box('Cornice', (W1 - W0, 0.07, 0.07), ((W0 + W1) / 2, DEPTH - 0.035, H - 0.035), M['trim'])

# window: frame, mullions, sill, curtain valance
FT = 0.07
for nm, size, loc in (
    ('WinTop', (WIN_W + 2 * FT, 0.12, FT), (WIN_X, DEPTH - 0.02, WIN_Z1 + FT / 2)),
    ('WinBot', (WIN_W + 2 * FT, 0.12, FT), (WIN_X, DEPTH - 0.02, WIN_Z0 - FT / 2)),
    ('WinL', (FT, 0.12, WIN_Z1 - WIN_Z0), (WIN_X - WIN_W / 2 - FT / 2, DEPTH - 0.02, (WIN_Z0 + WIN_Z1) / 2)),
    ('WinR', (FT, 0.12, WIN_Z1 - WIN_Z0), (WIN_X + WIN_W / 2 + FT / 2, DEPTH - 0.02, (WIN_Z0 + WIN_Z1) / 2)),
    ('MullV', (0.04, 0.06, WIN_Z1 - WIN_Z0), (WIN_X, DEPTH + 0.05, (WIN_Z0 + WIN_Z1) / 2)),
    ('MullH', (WIN_W, 0.06, 0.04), (WIN_X, DEPTH + 0.05, (WIN_Z0 + WIN_Z1) / 2 + 0.12)),
    ('Sill', (WIN_W + 0.3, 0.24, 0.05), (WIN_X, DEPTH - 0.08, WIN_Z0 - FT - 0.02)),
):
    box(nm, size, loc, M['trim'])
box('Valance', (WIN_W + 0.5, 0.1, 0.3), (WIN_X, DEPTH - 0.12, WIN_Z1 + 0.2), M['curtain'], bevel=0.03)
# plant on the sill
cyl('Pot', 0.08, 0.14, (WIN_X + 0.45, DEPTH - 0.1, WIN_Z0 - 0.02 + 0.07), M['pot'], r2=0.1)
for i, (dx, dz, s) in enumerate(((0, 0.2, 0.09), (-0.06, 0.16, 0.07), (0.06, 0.15, 0.07), (0.02, 0.26, 0.06))):
    sphere(f'Leaf{i}', s, (WIN_X + 0.45 + dx, DEPTH - 0.1, WIN_Z0 + dz), M['leaf'], (1, 0.8, 1.2))

# outside: grass, houses, a tree, sky (seen through the window)
box('Grass', (30, 30, 0.1), (0, DEPTH + 16, -0.6), M['grass'], bevel=0)
for i, (x, y, w, h, m) in enumerate(((-1.6, 9, 2.6, 2.4, 'house1'), (2.2, 11, 3.0, 2.8, 'house2'), (6.0, 10, 2.4, 2.2, 'house1'))):
    box(f'House{i}', (w, 2.5, h), (x, DEPTH + y, h / 2 - 0.55), M[m], bevel=0.02)
    bpy.ops.mesh.primitive_cone_add(radius1=w * 0.78, depth=1.2, vertices=4, location=(x, DEPTH + y, h - 0.55 + 0.6), rotation=(0, 0, math.radians(45)))
    r = bpy.context.active_object
    r.scale = (1, 0.75, 1)
    r.data.materials.append(M['roof'])
    for k in range(2):
        box(f'Win{i}{k}', (0.42, 0.05, 0.5), (x - 0.55 + k * 1.1, DEPTH + y - 1.27, h * 0.55 - 0.55), mat(f'HW{i}{k}', '#FFE3A1', 0.4, emission='#FFD27A', strength=1.5), bevel=0.01)
cyl('Trunk', 0.12, 2.2, (-0.6, DEPTH + 5.5, 0.5), M['trunk'], bevel=0)
for i, (dx, dz, s) in enumerate(((0, 1.9, 0.9), (-0.5, 1.5, 0.7), (0.5, 1.6, 0.75), (0.1, 2.4, 0.6))):
    sphere(f'Crown{i}', s, (-0.6 + dx, DEPTH + 5.5, dz), M['treeleaf'])

# furniture: table, chairs, rug, counter
TX, TY = -0.55, 2.35
box('TableTop', (1.25, 0.8, 0.06), (TX, TY, 0.76), M['woodlight'], bevel=0.015)
for sx in (-1, 1):
    for sy in (-1, 1):
        cyl(f'TableLeg{sx}{sy}', 0.035, 0.73, (TX + sx * 0.55, TY + sy * 0.32, 0.365), M['woodlight'], r2=0.025)


def chair(name, x, y, face_deg):
    import mathutils
    parts = []
    parts.append(box(name + 'Seat', (0.46, 0.44, 0.05), (0, 0, 0.47), M['chair'], bevel=0.012))
    for sx in (-1, 1):
        for sy in (-1, 1):
            parts.append(cyl(name + f'Leg{sx}{sy}', 0.022, 0.46, (sx * 0.19, sy * 0.18, 0.23), M['chair']))
    for k, dx in enumerate((-0.12, 0, 0.12)):
        parts.append(cyl(name + f'Spindle{k}', 0.014, 0.42, (dx, 0.19, 0.71), M['chair']))
    for sx in (-1, 1):
        parts.append(cyl(name + f'Post{sx}', 0.024, 0.58, (sx * 0.2, 0.19, 0.76), M['chair']))
    parts.append(box(name + 'TopRail', (0.46, 0.05, 0.08), (0, 0.19, 1.0), M['chair'], bevel=0.015))
    rot = mathutils.Matrix.Rotation(math.radians(face_deg), 4, 'Z')
    for p in parts:
        p.location = rot @ p.location + mathutils.Vector((x, y, 0))
        p.rotation_euler.z += math.radians(face_deg)


chair('ChairL', TX - 0.78, TY, -90)   # back to the left wall, faces the table
chair('ChairB', TX + 0.05, TY + 0.62, 0)
FG_NAMES = ['TableTop'] + [f'TableLeg{a}{b}' for a in (-1, 1) for b in (-1, 1)]
rug = cyl('Rug', 1.05, 0.012, (0.45, 1.05, 0.006), M['rug'], verts=96, bevel=0)
rug.scale = (1.15, 0.8, 1)
# counter + cabinet on the left wall
box('Counter', (0.62, 1.5, 0.9), (W0 + 0.31, 0.6, 0.45), M['cabinet'], bevel=0.02)
box('CounterTop', (0.68, 1.56, 0.05), (W0 + 0.34, 0.6, 0.925), M['counter'], bevel=0.01)
cyl('Mug', 0.05, 0.1, (W0 + 0.35, 0.3, 1.0), M['mug'])
cyl('Kettle', 0.11, 0.2, (W0 + 0.35, 0.85, 1.05), M['brass'], r2=0.07)

# wall clock, frames, shelf with jars
CLK = (-1.35, DEPTH - 0.03, 2.05)
cyl('ClockRim', 0.25, 0.06, CLK, M['wood'], rot=(math.radians(90), 0, 0), verts=96)
cyl('ClockFace', 0.215, 0.07, (CLK[0], CLK[1] - 0.005, CLK[2]), M['clockface'], rot=(math.radians(90), 0, 0), verts=96, bevel=0)
for k in range(12):
    a = k * math.pi / 6
    big = k % 3 == 0
    box(f'Tick{k}', (0.012, 0.01, 0.045 if big else 0.025), (CLK[0] + math.sin(a) * 0.17, CLK[1] - 0.045, CLK[2] + math.cos(a) * 0.17), M['ink'], bevel=0, rot=(0, -a, 0))
box('HourHand', (0.018, 0.01, 0.11), (CLK[0] + 0.02, CLK[1] - 0.05, CLK[2] - 0.05), M['ink'], bevel=0, rot=(0, math.radians(-150), 0))
box('MinHand', (0.012, 0.01, 0.16), (CLK[0], CLK[1] - 0.055, CLK[2] + 0.08), M['ink'], bevel=0, rot=(0, 0, 0))
sphere('ClockPin', 0.015, (CLK[0], CLK[1] - 0.06, CLK[2]), M['brass'])
for i, (x, z, w, h, m) in enumerate(((1.55, 1.95, 0.42, 0.52, 'frameA'), (1.55, 1.3, 0.34, 0.3, 'frameB'))):
    box(f'Frame{i}', (w, 0.03, h), (x, DEPTH - 0.02, z), M['wood'], bevel=0.008)
    box(f'Art{i}', (w - 0.07, 0.02, h - 0.07), (x, DEPTH - 0.035, z), M[m], bevel=0)
box('Shelf', (0.9, 0.2, 0.04), (W0 + 0.11, 2.3, 1.75), M['wood'], rot=(0, 0, math.radians(90)))
for i, (dy, h, m) in enumerate(((-0.3, 0.2, 'jar1'), (-0.05, 0.26, 'jar2'), (0.2, 0.16, 'jar3'))):
    cyl(f'Jar{i}', 0.06, h, (W0 + 0.11, 2.3 + dy, 1.77 + h / 2), M[m])

# radiator under the window, calendar, little framed photo
for k in range(9):
    box(f'RadFin{k}', (0.07, 0.08, 0.5), (WIN_X - 0.4 + k * 0.1, DEPTH - 0.07, 0.42), M['trim'], bevel=0.02)
box('Calendar', (0.36, 0.02, 0.46), (-0.55, DEPTH - 0.015, 1.72), mat('Cal', '#FBF6EA', 0.7), bevel=0.004)
box('CalTop', (0.36, 0.025, 0.12), (-0.55, DEPTH - 0.02, 1.9), mat('CalRed', '#C9473F', 0.6), bevel=0.004)
for r_ in range(4):
    for c_ in range(5):
        box(f'CalDay{r_}{c_}', (0.045, 0.01, 0.04), (-0.68 + c_ * 0.065, DEPTH - 0.03, 1.77 - r_ * 0.075), M['ink'] if (r_ * 5 + c_) % 7 else M['jar3'], bevel=0)

# pendant lamp over the table
cyl('Cord', 0.006, 0.9, (TX, TY, H - 0.45), M['ink'], bevel=0)
cyl('Shade', 0.24, 0.2, (TX, TY, H - 1.0), M['lampshade'], r2=0.07, bevel=0.004)
sphere('Bulb', 0.055, (TX, TY, H - 1.09), M['bulb'])

# ───────────────────────── light: soft late afternoon, warm sun through the window, cool sky fill ─────────────────────────
w = bpy.data.worlds.new('Sky')
sc.world = w
w.use_nodes = True
bg = w.node_tree.nodes['Background']
bg.inputs['Color'].default_value = pt.hex_lin('#BFD4EA')
bg.inputs['Strength'].default_value = 0.55
sun_d = bpy.data.lights.new('Sun', 'SUN')
sun_d.energy = 3.2
sun_d.angle = math.radians(4)
sun_d.color = pt.kelvin_rgb(4300)
sun = bpy.data.objects.new('Sun', sun_d)
col.objects.link(sun)
sun.rotation_euler = (math.radians(58), 0, math.radians(200))
pt.area_light('KeyFill', (1.8, -1.6, 2.4), (-0.4, 2.2, 0.8), 260, 2.4, kelvin=5200)
pt.area_light('WindowGlow', (WIN_X, DEPTH - 0.3, (WIN_Z0 + WIN_Z1) / 2), (WIN_X, 0.5, 0.6), 90, 1.3, kelvin=6800, size_y=1.1)
pt.point_light('Pendant', (TX, TY, H - 1.12), 45, radius=0.05, kelvin=2700)
pt.area_light('Bounce', (0.4, 1.0, 0.05), (0.4, 1.0, 2.0), 25, 2.0, kelvin=3600)

# ───────────────────────── cameras ─────────────────────────
cams = {
    'wide': pt.setup_camera('wide_character', (0.95, -1.75, 1.32), (-0.25, 2.6, 1.02), focus=(0.4, 1.0, 0.8), lens=22, fstop=5.6, name='CamWide', res=RES),
    'table': pt.setup_camera('medium', (0.55, -0.35, 1.18), (-0.5, 2.55, 1.12), focus=(-0.5, 2.97, 0.9), lens=30, fstop=4.0, name='CamTable', res=RES),
}
pt.render_settings('final', samples=SAMPLES)
sc.render.resolution_x, sc.render.resolution_y = RES
sc.render.resolution_percentage = 50 if PREVIEW else 100
sc.cycles.adaptive_threshold = 0.03
sc.cycles.device = 'CPU'
sc.render.threads_mode = 'AUTO'
sc.view_settings.exposure = 0.25

# floor anchors for Remotion: image px of floor points + px per metre at each, per camera (at 1080x1920 output scale)
anchors = {}
for k, cam in cams.items():
    sc.camera = cam
    bpy.context.view_layer.update()
    pts = {}
    for nm, p in (('front', (0.35, 0.75)), ('mid', (0.4, 1.05)), ('back', (0.0, 2.0)), ('byTable', (0.35, 2.3)), ('chairB', (TX + 0.05, TY + 0.6)), ('chairL', (TX - 0.78, TY)), ('counter', (W0 + 0.9, 0.7))):
        a = pt.world_to_px(cam, (p[0], p[1], 0.0))
        b = pt.world_to_px(cam, (p[0], p[1], 1.0))
        f = 1080 / (RES[0] * sc.render.resolution_percentage / 100)
        pts[nm] = {'x': a[0] * f, 'y': a[1] * f, 'pxPerM': (a[1] - b[1]) * f, 'world': p}
    for nm, P in (('tableTop', (TX, TY, 0.79)), ('tableFrontL', (TX - 0.6, TY - 0.4, 0.79)), ('tableFrontR', (TX + 0.6, TY - 0.4, 0.79)),
                  ('tableBackL', (TX - 0.6, TY + 0.4, 0.79)), ('tableBackR', (TX + 0.6, TY + 0.4, 0.79)), ('seatB', (TX + 0.05, TY + 0.62, 0.5))):
        a = pt.world_to_px(cam, P)
        f = 1080 / (RES[0] * sc.render.resolution_percentage / 100)
        pts[nm] = {'x': a[0] * f, 'y': a[1] * f, 'world': P}
    anchors[k] = pts
OUT.mkdir(parents=True, exist_ok=True)
(OUT / 'kitchen_cams.json').write_text(json.dumps(anchors, indent=1))
print(json.dumps(anchors, indent=1))
if '--anchors-only' in ARGS:
    sys.exit(0)

for k, cam in cams.items():
    if '--only' in ARGS and ARGS[ARGS.index('--only') + 1] != k:
        continue
    pt.render_still(OUT / f'kitchen_{k}.png', cam)
    print('rendered', k)
# foreground layer: the table alone (everything else held out) so characters can sit BEHIND it
if '--no-fg' not in ARGS:
    sc.render.film_transparent = True
    sc.render.image_settings.color_mode = 'RGBA'
    for o in sc.objects:
        if o.type == 'MESH' and o.name not in FG_NAMES:
            o.is_holdout = True
    for k, cam in cams.items():
        if '--only' in ARGS and ARGS[ARGS.index('--only') + 1] != k:
            continue
        pt.render_still(OUT / f'kitchen_{k}_fg.png', cam)
        print('rendered fg', k)
