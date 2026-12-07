"""FIG TREE v2 — Herod's Temple (AD 30) and the Jerusalem around it, built to the Holyland Model / Josephus / Mishnah Middot.

Plain English: real proportions in metres (1 cubit ≈ 0.5 m). The sanctuary faces EAST, toward the Mount of Olives.
Temple frame used here: −Y = east (toward the Mount of Olives), +Y = west, +X = south, z 0 = the Court of the Gentiles.
  • Sanctuary (Naos): front 100×100 cubits (50 m wide, 50 m tall) of white marble, a deep porch opening 20×70 cubits with
    golden doors, engaged columns with gilded Corinthian capitals, a gold frieze and gold spikes along the roof
    (Josephus, War 5.5.4–6; Middot 4); the body behind is narrower (70 cubits).
  • The altar of unhewn stone with its ramp (Middot 3), the Court of Priests/Israel and the Court of Women with crenellated
    gate towers, the 15 semicircular steps to the Nicanor Gate, the soreg balustrade.
  • The Court of the Gentiles paved with great flagstones; double colonnades on all sides (Solomon's Porch on the east) and the
    ROYAL STOA on the south (4 rows of 162 Corinthian columns, a taller central nave — Josephus, Antiquities 15.11.5).
  • The platform walls of Herodian ashlar (drafted margins, pilasters on the upper courses), the Antonia fortress (NW) and a
    city of flat-roofed limestone houses.
detail = 'near' (court shots) | 'far' (seen from the Mount of Olives).
"""
import math
import random
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import bpy  # noqa: E402
import bmesh  # noqa: E402
import mathutils  # noqa: E402
from mathutils import Vector  # noqa: E402

kit, pt = fk.kit, fk.pt
M = {}


def herodian_blocks(m, bw=1.9, bh=0.95, margin=0.09, joint=0.012, relief=0.5, var=0.16, boss=True):
    """Herodian ashlar ON the material (owner: 'no box temples'): courses of big blocks (Western Wall: ~1 m courses, blocks
    1–3 m long) with a fine joint, a chiselled DRAFTED MARGIN round each face and a slightly raised, rougher boss; every block
    a little different in tone. Works on axis-aligned walls (pattern coordinates = (x + y, z))."""
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1600, -700))
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-1400, -700))
    nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
    add = pt.node(nt, 'ShaderNodeMath', (-1250, -700))
    nt.links.new(sep.outputs['X'], add.inputs[0])
    nt.links.new(sep.outputs['Y'], add.inputs[1])
    cmb = pt.node(nt, 'ShaderNodeCombineXYZ', (-1100, -700))
    nt.links.new(add.outputs['Value'], cmb.inputs['X'])
    nt.links.new(sep.outputs['Z'], cmb.inputs['Y'])

    def brick(mortar, y):
        b = pt.node(nt, 'ShaderNodeTexBrick', (-900, y))
        b.offset, b.offset_frequency, b.squash, b.squash_frequency = 0.5, 2, 0.7, 3
        b.inputs['Scale'].default_value = 1.0
        b.inputs['Brick Width'].default_value = bw
        b.inputs['Row Height'].default_value = bh
        b.inputs['Mortar Size'].default_value = mortar
        b.inputs['Mortar Smooth'].default_value = 0.35
        b.inputs['Bias'].default_value = 0.0
        b.inputs['Color1'].default_value = (1, 1, 1, 1)
        b.inputs['Color2'].default_value = (1 - var, 1 - var * 1.05, 1 - var * 1.15, 1)
        b.inputs['Mortar'].default_value = (0, 0, 0, 1)
        nt.links.new(cmb.outputs['Vector'], b.inputs['Vector'])
        return b
    bj = brick(joint, -700)
    bm_ = brick(margin, -1000)
    # colour: per-block tone × (joints darker, margins a touch lighter/smoother)
    base_link = bsdf.inputs['Base Color'].links[0].from_socket if bsdf.inputs['Base Color'].links else None
    tone = pt.node(nt, 'ShaderNodeMix', (-500, -600))
    tone.data_type, tone.blend_type = 'RGBA', 'MULTIPLY'
    tone.inputs['Factor'].default_value = 1.0
    if base_link:
        nt.links.new(base_link, tone.inputs['A'])
    else:
        tone.inputs['A'].default_value = bsdf.inputs['Base Color'].default_value
    nt.links.new(bj.outputs['Color'], tone.inputs['B'])
    jd = pt.node(nt, 'ShaderNodeMix', (-300, -600))
    jd.data_type, jd.blend_type = 'RGBA', 'MULTIPLY'
    nt.links.new(bj.outputs['Fac'], jd.inputs['Factor'])
    nt.links.new(tone.outputs['Result'], jd.inputs['A'])
    jd.inputs['B'].default_value = (0.55, 0.52, 0.48, 1)
    nt.links.new(jd.outputs['Result'], bsdf.inputs['Base Color'])
    # relief: joint groove + margin step (+ the boss's own scan normal stays)
    h = pt.node(nt, 'ShaderNodeMath', (-500, -1000))
    h.operation = 'MULTIPLY_ADD'
    nt.links.new(bm_.outputs['Fac'], h.inputs[0])
    h.inputs[1].default_value = -0.35 if boss else 0.0
    h.inputs[2].default_value = 1.0
    h2 = pt.node(nt, 'ShaderNodeMath', (-350, -1000))
    h2.operation = 'MULTIPLY_ADD'
    nt.links.new(bj.outputs['Fac'], h2.inputs[0])
    h2.inputs[1].default_value = -0.65
    nt.links.new(h.outputs['Value'], h2.inputs[2])
    bump = pt.node(nt, 'ShaderNodeBump', (-150, -900))
    bump.inputs['Strength'].default_value = relief
    bump.inputs['Distance'].default_value = 0.03
    nt.links.new(h2.outputs['Value'], bump.inputs['Height'])
    if bsdf.inputs['Normal'].links:
        nt.links.new(bsdf.inputs['Normal'].links[0].from_socket, bump.inputs['Normal'])
    nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def mats():
    if M:
        return M
    M['ashlar'] = kit.tex_mat('Ashlar', 'marble_01', scale=0.12, tint='#F4EADA', tint_amt=0.3)
    M['ashlar_fine'] = kit.tex_mat('AshlarFine', 'marble_01', scale=0.32, tint='#F8F0E2', tint_amt=0.25)
    M['marble'] = kit.tex_mat('Marble', 'rock_boulder_dry', scale=0.08, paint='#F6F2EA', paint_amt=0.78)
    M['marble_pink'] = kit.tex_mat('MarblePink', 'rock_boulder_dry', scale=0.15, paint='#E6C2B4', paint_amt=0.7)
    M['plaster'] = kit.tex_mat('Plaster', 'white_plaster_rough_01', scale=0.3, tint='#EFE6D4', tint_amt=0.4)
    M['plaster2'] = kit.tex_mat('Plaster2', 'clay_plaster', scale=0.3, tint='#E6D8BE', tint_amt=0.3)
    M['pave'] = kit.tex_mat('Paving', 'marble_01', scale=0.22, tint='#E2D6C0', tint_amt=0.4)
    M['roof_tile'] = kit.tex_mat('RoofTile', 'clay_roof_tiles', scale=0.3)
    M['wood'] = kit.tex_mat('Cedar', 'rough_wood', scale=0.6, tint='#8A5A34', tint_amt=0.6)
    # gold PLATES (War 5.5.6), not a smooth mirror: v2's single metallic colour reflected the sky evenly = flat yellow paint.
    # A grid of hammered sheets ~1.2 × 0.8 m: each plate a slightly different tone and polish, seams in shadow, hammer dents
    g = bpy.data.materials.new('Gold')
    g.use_nodes = True
    nt = g.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    br_ = nt.nodes.new('ShaderNodeTexBrick')
    br_.inputs['Scale'].default_value = 1.0
    br_.inputs['Brick Width'].default_value = 1.2
    br_.inputs['Row Height'].default_value = 0.8
    br_.inputs['Mortar Size'].default_value = 0.012
    br_.inputs['Color1'].default_value = pt.hex_lin('#F2C25E')
    br_.inputs['Color2'].default_value = pt.hex_lin('#D9A445')
    br_.inputs['Mortar'].default_value = pt.hex_lin('#7A5622')
    nt.links.new(tc.outputs['Object'], br_.inputs['Vector'])
    hz = nt.nodes.new('ShaderNodeTexNoise')
    hz.inputs['Scale'].default_value = 9.0
    hz.inputs['Detail'].default_value = 6.0
    nt.links.new(tc.outputs['Object'], hz.inputs['Vector'])
    rr = nt.nodes.new('ShaderNodeMapRange')
    rr.inputs['To Min'].default_value, rr.inputs['To Max'].default_value = 0.14, 0.42
    nt.links.new(hz.outputs['Fac'], rr.inputs['Value'])
    nt.links.new(br_.outputs['Color'], b.inputs['Base Color'])
    nt.links.new(rr.outputs['Result'], b.inputs['Roughness'])
    bm_ = nt.nodes.new('ShaderNodeBump')
    bm_.inputs['Strength'].default_value = 0.35
    mx = nt.nodes.new('ShaderNodeMath')
    mx.operation = 'ADD'
    nt.links.new(br_.outputs['Fac'], mx.inputs[0])
    nt.links.new(hz.outputs['Fac'], mx.inputs[1])
    nt.links.new(mx.outputs['Value'], bm_.inputs['Height'])
    nt.links.new(bm_.outputs['Normal'], b.inputs['Normal'])
    b.inputs['Metallic'].default_value = 1.0
    M['gold'] = g
    d = bpy.data.materials.new('Dark')
    d.use_nodes = True
    d.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = pt.hex_lin('#1A140E')
    M['dark'] = d
    M['unhewn'] = kit.tex_mat('Unhewn', 'rock_boulder_dry', scale=0.4)
    # Jerusalem limestone is warm cream, not paper white; Herodian blocks with drafted margins on every built wall
    herodian_blocks(M['ashlar'], 2.1, 1.0, 0.1, 0.014, 0.6, 0.15)
    herodian_blocks(M['ashlar_fine'], 1.4, 0.7, 0.07, 0.012, 0.45, 0.12)
    herodian_blocks(M['marble'], 3.2, 1.25, 0.0, 0.008, 0.25, 0.07, boss=False)     # the sanctuary: huge white stones, fine joints
    # column shafts: veined white marble (not flat paint), drum joints every ~1.3 m, warm dust + hand-polish grime at the foot
    M['col'] = kit.tex_mat('ColMarble', 'marble_01', scale=0.35, tint='#EFE6D4', tint_amt=0.35)
    herodian_blocks(M['col'], 40.0, 1.3, 0.0, 0.006, 0.2, 0.05, boss=False)
    grime_base(M['col'], 0.0, 2.6, '#9C8A6E', 0.42)
    grime_base(M['ashlar'], 0.0, 3.0, '#9A8868', 0.3)
    M['cedar'] = kit.tex_mat('CedarCeil', 'dark_wood', scale=0.9, tint='#7A4426', tint_amt=0.55)
    M['cedar_panel'] = kit.tex_mat('CedarPanel', 'wood_table_worn', scale=0.7, tint='#8E5530', tint_amt=0.6)
    M['veil'] = veil_mat()
    return M


def grime_base(m, z0, z1, col, amt):
    """darken a material toward `col` near the floor (world z0 → none by z1): dust, splashes, hands — real stone is never clean
    at its foot."""
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    src = b.inputs['Base Color'].links[0].from_socket if b.inputs['Base Color'].links else None
    geo = pt.node(nt, 'ShaderNodeNewGeometry', (-900, -1400))
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-700, -1400))
    nt.links.new(geo.outputs['Position'], sep.inputs['Vector'])
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-700, -1600))
    ns.inputs['Scale'].default_value = 3.0
    ns.inputs['Detail'].default_value = 6
    add = pt.node(nt, 'ShaderNodeMath', (-500, -1450))
    add.operation = 'MULTIPLY_ADD'
    nt.links.new(ns.outputs['Fac'], add.inputs[0])
    add.inputs[1].default_value = (z1 - z0) * 0.5
    nt.links.new(sep.outputs['Z'], add.inputs[2])
    mr = pt.node(nt, 'ShaderNodeMapRange', (-350, -1450))
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = z1, z0
    mr.inputs['To Max'].default_value = amt
    nt.links.new(add.outputs['Value'], mr.inputs['Value'])
    mx = pt.node(nt, 'ShaderNodeMix', (-150, -1300))
    mx.data_type, mx.blend_type = 'RGBA', 'MULTIPLY'
    nt.links.new(mr.outputs['Result'], mx.inputs['Factor'])
    if src:
        nt.links.new(src, mx.inputs['A'])
    else:
        mx.inputs['A'].default_value = b.inputs['Base Color'].default_value
    mx.inputs['B'].default_value = pt.hex_lin(col)
    nt.links.new(mx.outputs['Result'], b.inputs['Base Color'])


def coffers(name, x0, x1, y0, y1, z, cell=2.3):
    """a carved cedar coffered ceiling hung under a roof at height z (Royal Stoa: 'roofs adorned with deep sculptures in
    wood, representing many sorts of figures' — Josephus, Antiquities 15.11.5): a beam grid, sunk cedar panels and a gilded
    rosette in every coffer. Built as three meshes (beams / panels / rosettes) so thousands of coffers stay cheap."""
    m = mats()
    nx, ny = max(1, round((x1 - x0) / cell)), max(1, round((y1 - y0) / cell))
    cx, cy = (x1 - x0) / nx, (y1 - y0) / ny
    bw, bd = 0.34, 0.5

    def add_box(bm, a0, a1, b0, b1, c0, c1):
        r = bmesh.ops.create_cube(bm, size=1.0)
        for v in r['verts']:
            v.co = Vector(((v.co.x + 0.5) * (a1 - a0) + a0, (v.co.y + 0.5) * (b1 - b0) + b0, (v.co.z + 0.5) * (c1 - c0) + c0))
    bm = bmesh.new()
    for i in range(nx + 1):
        x = x0 + i * cx
        add_box(bm, x - bw / 2, x + bw / 2, y0, y1, z - bd, z)
    for j in range(ny + 1):
        y = y0 + j * cy
        add_box(bm, x0, x1, y - bw / 2, y + bw / 2, z - bd * 0.8, z - 0.02)
    # a stepped moulding inside each coffer (the 'deep' carving): a smaller frame one step up
    for i in range(nx):
        for j in range(ny):
            ax, ay = x0 + i * cx + bw / 2, y0 + j * cy + bw / 2
            bx, by = ax + cx - bw, ay + cy - bw
            t = 0.12
            add_box(bm, ax, bx, ay, ay + t, z - bd * 0.45, z - 0.02)
            add_box(bm, ax, bx, by - t, by, z - bd * 0.45, z - 0.02)
            add_box(bm, ax, ax + t, ay, by, z - bd * 0.45, z - 0.02)
            add_box(bm, bx - t, bx, ay, by, z - bd * 0.45, z - 0.02)
    me = bpy.data.meshes.new(name + '_beams')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name + '_beams', me)
    kit.COL.objects.link(o)
    me.materials.append(m['cedar'])
    box(name + '_panels', x0, x1, y0, y1, z - 0.03, z, m['cedar_panel'], bevel=0)
    bm = bmesh.new()
    for i in range(nx):
        for j in range(ny):
            px, py = x0 + (i + 0.5) * cx, y0 + (j + 0.5) * cy
            r1 = bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=min(cx, cy) * 0.2, radius2=min(cx, cy) * 0.07, depth=0.14)
            for v in r1['verts']:
                v.co = Vector((v.co.x + px, v.co.y + py, -v.co.z + z - 0.1))
    me = bpy.data.meshes.new(name + '_ros')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name + '_ros', me)
    kit.COL.objects.link(o)
    me.materials.append(m['gold'])


def veil_mat():
    """the Babylonian curtain before the golden doors: 'embroidered with blue, fine linen, scarlet and purple' (War 5.5.4)."""
    v = bpy.data.materials.new('Veil')
    v.use_nodes = True
    nt = v.node_tree
    b = nt.nodes['Principled BSDF']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1000, 0))
    w = pt.node(nt, 'ShaderNodeTexWave', (-800, 0))
    w.wave_type, w.bands_direction = 'BANDS', 'Z'
    w.inputs['Scale'].default_value = 0.35
    w.inputs['Distortion'].default_value = 1.5
    w.inputs['Detail'].default_value = 3.0
    nt.links.new(tc.outputs['Object'], w.inputs['Vector'])
    ramp = pt.node(nt, 'ShaderNodeValToRGB', (-550, 0))
    cr = ramp.color_ramp
    cr.elements[0].color = pt.hex_lin('#1F3A6E')
    cr.elements[1].color = pt.hex_lin('#8A1E22')
    e = cr.elements.new(0.5)
    e.color = pt.hex_lin('#4E2A5E')
    e2 = cr.elements.new(0.72)
    e2.color = pt.hex_lin('#E6DCC6')
    nt.links.new(w.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    b.inputs['Sheen Weight'].default_value = 0.4
    return v


# ───────────────────────── primitives (architecture: plain boxes are fine; real objects come from models) ─────────────────────────
def box(name, x0, x1, y0, y1, z0, z1, mat, bevel=0.03, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector(((v.co.x + 0.5) * (x1 - x0) + x0, (v.co.y + 0.5) * (y1 - y0) + y0, (v.co.z + 0.5) * (z1 - z0) + z0))
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    kit.COL.objects.link(o)
    me.materials.append(mat)
    if bevel:
        b = o.modifiers.new('Bevel', 'BEVEL')
        b.width = bevel
        b.segments = 2
        b.limit_method = 'ANGLE'
    if parent:
        o.parent = parent
    return o


_LATHE = {}


def lathe_mesh(key, prof, seg=24):
    """a round body from a profile [(r, z), ...] (column shafts, bases, capitals). Cached so duplicates share data."""
    if key in _LATHE:
        return _LATHE[key]
    me = bpy.data.meshes.new(key)
    bm = bmesh.new()
    rings = []
    for r, z in prof:
        rings.append([bm.verts.new((r * math.cos(2 * math.pi * k / seg), r * math.sin(2 * math.pi * k / seg), z)) for k in range(seg)])
    for a, b in zip(rings, rings[1:]):
        for k in range(seg):
            bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    _LATHE[key] = me
    return me


def column_parts(h, r, detail):
    """Corinthian-style column (Attic base, plain shaft with entasis, bell capital + abacus) as three shared meshes."""
    seg = 28 if detail == 'near' else 10
    base = lathe_mesh(f'cbase{h:.1f}_{seg}', [(r * 1.45, 0), (r * 1.45, r * 0.25), (r * 1.3, r * 0.35), (r * 1.25, r * 0.5), (r * 1.12, r * 0.62), (r * 1.08, r * 0.75), (r, r * 0.8)], seg)
    sh = [(r * (1 - 0.15 * (k / 8) ** 1.5), r * 0.8 + (h - r * 3.2) * k / 8) for k in range(9)]
    shaft = lathe_mesh(f'cshaft{h:.1f}_{seg}', sh, seg)
    top = r * 0.8 + (h - r * 3.2)
    cap = lathe_mesh(f'ccap{h:.1f}_{seg}', [(r * 0.85, top), (r * 0.95, top + r * 0.15), (r * 0.9, top + r * 0.3), (r * 1.05, top + r * 1.0), (r * 1.35, top + r * 1.8), (r * 1.4, top + r * 1.9), (r * 1.55, top + r * 1.95), (r * 1.55, top + r * 2.4)], seg)
    return base, shaft, cap


def column(x, y, z, h, r, detail, mat_shaft, mat_cap, mat_base=None, acanthus=True):
    parts = column_parts(h, r, detail)
    objs = []
    for me, m in zip(parts, (mat_base or mat_shaft, mat_shaft, mat_cap)):
        o = bpy.data.objects.new('col', me)
        kit.COL.objects.link(o)
        if not me.materials:
            me.materials.append(m)
        o.location = (x, y, z)
        objs.append(o)
    return objs


def colonnade(x0, y0, x1, y1, z, h, r, spacing, detail, mat, cap_mat):
    L = math.hypot(x1 - x0, y1 - y0)
    n = max(2, int(L / spacing) + 1)
    for k in range(n):
        f = k / (n - 1)
        column(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, z, h, r, detail, mat, cap_mat)


def merlons(x0, y0, x1, y1, z, size=1.0, gap=0.8, depth=0.9, mat=None, h=1.1):
    """crenellations along a wall top."""
    L = math.hypot(x1 - x0, y1 - y0)
    n = int(L / (size + gap))
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    for k in range(n):
        cx, cy = x0 + ux * (k + 0.5) * (size + gap), y0 + uy * (k + 0.5) * (size + gap)
        hx = abs(ux) * size / 2 + abs(uy) * depth / 2
        hy = abs(uy) * size / 2 + abs(ux) * depth / 2
        box('merlon', cx - hx, cx + hx, cy - hy, cy + hy, z, z + h, mat, bevel=0.04)


def spikes(x0, y0, x1, y1, z, h=1.6, gap=1.2, mat=None):
    """the golden spikes on the sanctuary roof that kept birds off (Josephus, War 5.5.6)."""
    L = math.hypot(x1 - x0, y1 - y0)
    n = int(L / gap)
    me = _LATHE.get('spike') or lathe_mesh('spike', [(0.16, 0), (0.2, 0.15), (0.06, h * 0.7), (0.0, h)], 8)
    if not me.materials:
        me.materials.append(mat)
    for k in range(n + 1):
        o = bpy.data.objects.new('spike', me)
        kit.COL.objects.link(o)
        o.location = (x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, z)


def tower(cx, cy, w, d, z0, h, mat, detail):
    box('tower', cx - w / 2, cx + w / 2, cy - d / 2, cy + d / 2, z0, z0 + h, mat)
    box('tower_cap', cx - w / 2 - 0.4, cx + w / 2 + 0.4, cy - d / 2 - 0.4, cy + d / 2 + 0.4, z0 + h - 0.6, z0 + h, mat)
    if detail == 'near':
        for (a, b, c, e) in ((cx - w / 2, cy - d / 2, cx + w / 2, cy - d / 2), (cx + w / 2, cy - d / 2, cx + w / 2, cy + d / 2), (cx + w / 2, cy + d / 2, cx - w / 2, cy + d / 2), (cx - w / 2, cy + d / 2, cx - w / 2, cy - d / 2)):
            merlons(a, b, c, e, z0 + h, size=1.1, gap=0.9, mat=mat)
        # small windows high up (dark recesses)
        for sx in (-1, 1):
            box('win', cx + sx * w * 0.2 - 0.5, cx + sx * w * 0.2 + 0.5, cy - d / 2 - 0.05, cy - d / 2 + 0.3, z0 + h - 5, z0 + h - 3.4, M['dark'], bevel=0)


def wall_run(x0, y0, x1, y1, z0, h, thick, mat, detail, crenel=True):
    xa, xb = sorted((x0, x1))
    ya, yb = sorted((y0, y1))
    if xa == xb:
        xa, xb = xa - thick / 2, xb + thick / 2
    if ya == yb:
        ya, yb = ya - thick / 2, yb + thick / 2
    box('wall', xa, xb, ya, yb, z0, z0 + h, mat)
    # Herodian walls (Hebron enclosure, the Temple Mount's upper courses): a projecting cornice and PILASTERS standing on a
    # plain lower zone — the wall reads as built architecture, not a slab
    along_x = (xb - xa) >= (yb - ya)
    L = (xb - xa) if along_x else (yb - ya)
    box('cornice', xa - 0.35, xb + 0.35, ya - 0.35, yb + 0.35, z0 + h - 0.7, z0 + h - 0.15, mat, bevel=0.06)
    box('string', xa - 0.18, xb + 0.18, ya - 0.18, yb + 0.18, z0 + h * 0.42, z0 + h * 0.42 + 0.35, mat, bevel=0.04)
    if detail == 'near' and L > 8:
        n = int(L / 4.2)
        for k in range(n):
            f = (k + 0.5) / n
            if along_x:
                x = xa + f * (xb - xa)
                box('pilaster', x - 0.55, x + 0.55, ya - 0.3, yb + 0.3, z0 + h * 0.42 + 0.35, z0 + h - 0.7, mat, bevel=0.04)
            else:
                y = ya + f * (yb - ya)
                box('pilaster', xa - 0.3, xb + 0.3, y - 0.55, y + 0.55, z0 + h * 0.42 + 0.35, z0 + h - 0.7, mat, bevel=0.04)
    if crenel and detail == 'near':
        merlons(x0, y0, x1, y1, z0 + h, size=1.0, gap=0.8, mat=mat, depth=thick * 0.6)


# ───────────────────────── the sanctuary ─────────────────────────
SANCT_MODE = 'solid'      # 'solid' | 'none' (the fall sequence builds its own block-by-block sanctuary)


def sanctuary(z0, detail):
    if SANCT_MODE == 'none':
        return
    before = set(bpy.data.objects)
    _sanctuary(z0, detail)
    for o in set(bpy.data.objects) - before:
        o['sanct'] = 1


def _sanctuary(z0, detail):
    m = mats()
    W, H, D = 50.0, 50.0, 50.0
    porch_d = 11.0
    # the wide front (porch "shoulders") and the narrower body behind
    box('naos_front', -W / 2, W / 2, 0, porch_d, z0, z0 + H, m['marble'], bevel=0.08)
    box('naos_body', -17.5, 17.5, porch_d, D, z0, z0 + H * 0.82, m['marble'], bevel=0.08)
    # the deep porch opening (20 × 70 cubits) with a stepped frame, golden doors at the back
    ow, oh = 10.0, 35.0
    box('porch_void', -ow / 2, ow / 2, -0.2, porch_d - 2.0, z0, z0 + oh, m['dark'], bevel=0)
    for k, (dw, dh) in enumerate(((1.6, 1.4), (0.8, 0.7))):
        fm = m['gold'] if k == 1 else m['marble']
        box(f'porch_frame{k}', -ow / 2 - dw, -ow / 2, -0.4 - 0.2 * k, 0.6, z0, z0 + oh + dh, fm, bevel=0.05)
        box(f'porch_frame{k}b', ow / 2, ow / 2 + dw, -0.4 - 0.2 * k, 0.6, z0, z0 + oh + dh, fm, bevel=0.05)
        box(f'porch_lintel{k}', -ow / 2 - dw, ow / 2 + dw, -0.4 - 0.2 * k, 0.6, z0 + oh, z0 + oh + dh, fm, bevel=0.05)
    # the porch's inner walls are gold-plated (War 5.5.4) and the curtain hangs before the golden doors
    for sx in (-1, 1):
        box('porch_gold_side', sx * ow / 2 - 0.25 * sx - 0.12, sx * ow / 2 - 0.25 * sx + 0.12, -0.1, porch_d - 2.2, z0, z0 + oh, m['gold'], bevel=0.01)
    box('veil', -4.4, 4.4, porch_d - 2.6, porch_d - 2.45, z0 + 0.2, z0 + 16.5, m['veil'], bevel=0)
    # golden doors + the golden vine above them (Josephus, War 5.5.4)
    box('doors', -3.2, 3.2, porch_d - 2.2, porch_d - 1.9, z0, z0 + 14, m['gold'], bevel=0.02)
    box('door_seam', -0.06, 0.06, porch_d - 2.3, porch_d - 2.15, z0, z0 + 14, m['dark'], bevel=0)
    rng = random.Random(7)
    for k in range(70):
        x = rng.uniform(-4.6, 4.6)
        zz = z0 + 15 + rng.uniform(0, 3.5)
        me = _LATHE.get('grape') or lathe_mesh('grape', [(0.0, -0.5), (0.35, -0.35), (0.42, 0), (0.3, 0.3), (0.0, 0.4)], 8)
        if not me.materials:
            me.materials.append(m['gold'])
        o = bpy.data.objects.new('vine', me)
        kit.COL.objects.link(o)
        o.location = (x, porch_d - 2.3, zz)
        o.scale = [rng.uniform(0.5, 1.0)] * 3
    # engaged columns (2 pink-marble beside the opening, 2 at the corners) with gilded capitals
    for x in (-W / 2 + 1.6, -ow / 2 - 4.2, ow / 2 + 4.2, W / 2 - 1.6):
        column(x, -0.9, z0, H * 0.78, 1.4, detail, m['marble_pink'] if abs(x) < 15 else m['marble'], m['gold'], m['marble'])
    # gold frieze band, cornice, parapet + golden spikes
    zf = z0 + H * 0.8
    box('frieze', -W / 2 - 0.3, W / 2 + 0.3, -1.6, porch_d + 0.3, zf, zf + 3.0, m['gold'], bevel=0.04)
    box('cornice', -W / 2 - 1.0, W / 2 + 1.0, -2.3, porch_d + 1.0, zf + 3.0, zf + 4.2, m['marble'], bevel=0.1)
    box('attic', -W / 2, W / 2, -1.2, porch_d, zf + 4.2, z0 + H, m['marble'], bevel=0.06)
    box('parapet_gold', -W / 2 - 0.4, W / 2 + 0.4, -1.6, porch_d + 0.4, z0 + H, z0 + H + 0.8, m['gold'], bevel=0.03)
    for (a, b, c, d) in ((-W / 2, -1.4, W / 2, -1.4), (-W / 2, -1.4, -W / 2, porch_d), (W / 2, -1.4, W / 2, porch_d)):
        spikes(a, b, c, d, z0 + H + 0.8, h=1.8, gap=1.3, mat=m['gold'])
    spikes(-17.5, D, 17.5, D, z0 + H * 0.82, h=1.6, gap=1.4, mat=m['gold'])
    spikes(-17.5, porch_d, -17.5, D, z0 + H * 0.82, h=1.6, gap=1.4, mat=m['gold'])
    spikes(17.5, porch_d, 17.5, D, z0 + H * 0.82, h=1.6, gap=1.4, mat=m['gold'])
    box('body_gold', -17.8, 17.8, porch_d, D + 0.3, z0 + H * 0.82 - 2.2, z0 + H * 0.82, m['gold'], bevel=0.03)
    # the body: pilasters and a row of small high windows along both sides (the upper storey over the side chambers)
    for sx in (-1, 1):
        for k in range(8):
            y = porch_d + 3 + k * (D - porch_d - 4) / 7
            box('naos_pil', sx * 17.5 - 0.35, sx * 17.5 + 0.35, y - 0.7, y + 0.7, z0 + 4, z0 + H * 0.82 - 2.2, m['marble'], bevel=0.05)
            if k < 7:
                yw = y + (D - porch_d - 4) / 14
                box('naos_win', sx * 17.5 - 0.3, sx * 17.5 + 0.3, yw - 0.6, yw + 0.6, z0 + H * 0.62, z0 + H * 0.62 + 2.4, m['dark'], bevel=0)
        box('naos_base', sx * 17.5 - 0.6, sx * 17.5 + 0.6, porch_d, D, z0, z0 + 4, m['marble'], bevel=0.08)
    # facade: gold plates in the upper zone between the columns (War 5.5.6 'covered all over with plates of gold')
    for x0_, x1_ in ((-W / 2 + 3.4, -ow / 2 - 5.9), (ow / 2 + 5.9, W / 2 - 3.4), (-ow / 2 - 2.5, -ow / 2 - 1.8), (ow / 2 + 1.8, ow / 2 + 2.5)):
        box('face_gold', x0_, x1_, -0.32, -0.2, z0 + H * 0.5, z0 + H * 0.78, m['gold'], bevel=0.02)
    # the 12 steps up to the porch
    for k in range(12):
        box(f'step{k}', -16, 16, -2.4 - 12 * 0.55 + k * 0.55, -2.4, z0 - 6 + k * 0.5, z0 - 6 + (k + 1) * 0.5, m['marble'], bevel=0.02)


def altar(cx, cy, z0):
    m = mats()
    # the great altar of UNHEWN stones (Exodus 20:25; Middot 3): 32 cubits square at the base, stepped, horns at the corners
    for k, (s, h) in enumerate(((16, 1.0), (14, 2.5), (12.5, 2.5))):
        zb = z0 + sum(hh for _, hh in ((16, 1.0), (14, 2.5), (12.5, 2.5))[:k])
        box(f'altar{k}', cx - s / 2, cx + s / 2, cy - s / 2, cy + s / 2, zb, zb + h, m['unhewn'], bevel=0.12)
    top = z0 + 6.0
    for sx in (-1, 1):
        for sy in (-1, 1):
            box('horn', cx + sx * 5.6 - 0.5, cx + sx * 5.6 + 0.5, cy + sy * 5.6 - 0.5, cy + sy * 5.6 + 0.5, top, top + 1.0, m['unhewn'], bevel=0.2)
    # the ramp on the south side
    me = bpy.data.meshes.new('ramp')
    bm = bmesh.new()
    x0, x1 = cx + 6.25, cx + 6.25 + 16
    vs = [bm.verts.new(v) for v in ((x0, cy - 4, top), (x0, cy + 4, top), (x1, cy + 4, z0), (x1, cy - 4, z0), (x0, cy - 4, z0), (x0, cy + 4, z0))]
    bm.faces.new((vs[0], vs[1], vs[2], vs[3]))
    bm.faces.new((vs[0], vs[3], vs[4]))
    bm.faces.new((vs[1], vs[5], vs[2]))
    bm.faces.new((vs[4], vs[3], vs[2], vs[5]))
    bm.faces.new((vs[0], vs[4], vs[5], vs[1]))
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('ramp', me)
    kit.COL.objects.link(o)
    me.materials.append(m['unhewn'])


def inner_courts(detail):
    """Court of Priests/Israel around the sanctuary + the Court of Women to the east, walls, gate towers, Nicanor steps."""
    m = mats()
    zi, zw = 5.5, 3.0
    # raised platforms
    box('court_israel', -46, 46, -60, 72, 0, zi, m['ashlar_fine'], bevel=0.05)
    box('court_women', -34, 34, -128, -60, 0, zw, m['ashlar_fine'], bevel=0.05)
    box('pave_israel', -45, 45, -59, 71, zi, zi + 0.05, m['pave'], bevel=0)
    box('pave_women', -33, 33, -127, -61, zw, zw + 0.05, m['pave'], bevel=0)
    H = 18.0
    for (a, b, c, d) in ((-46, -60, -46, 72), (46, -60, 46, 72), (-46, 72, 46, 72)):
        wall_run(a, b, c, d, zi, H, 2.5, m['ashlar'], detail)
    wall_run(-46, -60, -8, -60, zi, H, 2.5, m['ashlar'], detail)
    wall_run(8, -60, 46, -60, zi, H, 2.5, m['ashlar'], detail)
    for (a, b, c, d) in ((-34, -128, -34, -60), (34, -128, 34, -60)):
        wall_run(a, b, c, d, zw, 14, 2.2, m['ashlar'], detail)
    wall_run(-34, -128, -6, -128, zw, 14, 2.2, m['ashlar'], detail)
    wall_run(6, -128, 34, -128, zw, 14, 2.2, m['ashlar'], detail)
    # gate towers (square, crenellated) on the inner court
    for (cx, cy) in ((-46, -60), (46, -60), (-46, 72), (46, 72), (-46, -10), (46, -10), (-46, 30), (46, 30), (-34, -128), (34, -128)):
        tower(cx, cy, 11, 11, zi if cy > -61 else zw, 24 if cy > -61 else 19, m['ashlar'], detail)
    # the Nicanor gate (bronze doors) with its 15 semicircular steps
    box('nicanor', -10, 10, -63, -57, zw, zw + 20, m['ashlar_fine'])
    box('nicanor_door', -4, 4, -63.15, -62.8, zw + 3, zw + 15, m['gold'], bevel=0.02)
    for k in range(15):
        r = 10 - k * 0.45
        me = lathe_mesh(f'nstep{k}', [(0, 0), (r, 0), (r, 0.17), (0, 0.17)], 40)
        if not me.materials:
            me.materials.append(m['marble'])
        o = bpy.data.objects.new('nstep', me)
        kit.COL.objects.link(o)
        o.location = (0, -66, zw + k * 0.17)
        o.scale = (1, 0.6, 1)
    # the Beautiful Gate (east, Acts 3:2) — Corinthian bronze doors
    box('beautiful', -8, 8, -131, -125, 0, 18, m['ashlar_fine'])
    box('beautiful_door', -3.5, 3.5, -131.2, -130.9, 1.5, 13, m['gold'], bevel=0.02)
    # inner colonnades along the Court of Women
    if detail == 'near':
        for x in (-30, 30):
            colonnade(x, -124, x, -64, zw, 7, 0.45, 3.6, detail, m['marble'], m['marble'])
    # the soreg: a low lattice balustrade warning Gentiles not to go further
    for (a, b, c, d) in ((-58, -140, -58, 84), (58, -140, 58, 84), (-58, -140, 58, -140), (-58, 84, 58, 84)):
        xa, xb = sorted((a, c))
        ya, yb = sorted((b, d))
        box('soreg', xa - 0.25, xb + 0.25, ya - 0.25, yb + 0.25, 0, 1.4, m['marble'], bevel=0.08)
    sanctuary(zi + 3.0, detail)
    altar(0, -25, zi)


def porticoes(detail, x0=-220, x1=260, y0=-150, y1=130):
    """double colonnades round the Court of the Gentiles; the Royal Stoa (4 rows, taller nave) along the south side."""
    m = mats()
    sp = 4.6 if detail == 'near' else 9.0
    H, D = 12.0, 15.0
    # east (Solomon's Porch), west, north: two rows + back wall + flat roof
    for (ax, ay, bx, by, nx, ny) in ((x0, y0, x1 - 32, y0, 0, 1), (x0, y1, x1 - 32, y1, 0, -1), (x0, y0, x0, y1, 1, 0)):
        wall_run(ax, ay, bx, by, 0, H + 1.5, 2.0, m['ashlar'], detail, crenel=False)
        for k in (1, 2):
            o = k * D / 2.2
            colonnade(ax + nx * o, ay + ny * o, bx + nx * o, by + ny * o, 0, H, 0.55, sp, detail, m['marble'], m['marble'])
        xa, xb = sorted((ax, bx + nx * D))
        ya, yb = sorted((ay, by + ny * D))
        box('roof', xa - 0.5, xb + 0.5, ya - 0.5, yb + 0.5, H, H + 1.2, m['plaster'], bevel=0.05)
        box('beams', xa, xb, ya, yb, H - 0.6, H, m['wood'], bevel=0)
    # the Royal Stoa (south): 4 rows, outer aisles 15 m tall, central nave rising to ~30 m with clerestory
    sx = x1 - 32
    wall_run(x1, y0, x1, y1, 0, 22, 2.5, m['ashlar'], detail, crenel=False)
    for k, (o, h) in enumerate(((7, 15), (16, 22), (25, 22), (32, 15))):
        colonnade(x1 - o, y0, x1 - o, y1, 0, h, 0.8 if h > 15 else 0.65, sp * 1.1, detail, m['col'], m['marble'])
        box('stoa_architrave', x1 - o - 0.9, x1 - o + 0.9, y0, y1, h, h + 1.0, m['ashlar_fine'], bevel=0.04)
    # two lower aisles (roof at 15 m) either side of the tall nave; the nave's clerestory walls stand on the 22 m rows
    box('stoa_roof_side1', x1 - 32.9, x1 - 25, y0, y1, 15.9, 17.0, m['plaster'])
    box('stoa_roof_side2', x1 - 16, x1 + 0.5, y0, y1, 15.9, 17.0, m['plaster'])
    for o in (25, 16):      # the nave wall rises from the aisle ceilings (the 22 m columns become half-engaged above 15.9 m)
        box('stoa_clerestory', x1 - o - 0.5, x1 - o + 0.5, y0, y1, 15.9, 27, m['ashlar_fine'])
    box('stoa_roof_nave', x1 - 26.5, x1 - 14.5, y0, y1, 27, 28.5, m['roof_tile'])
    if detail == 'near':
        coffers('stoa_ceil1', x1 - 32, x1 - 25, y0, y1, 15.9, 2.33)
        coffers('stoa_ceil2', x1 - 16, x1, y0, y1, 15.9, 2.3)
        coffers('stoa_ceil_nave', x1 - 25, x1 - 16, y0, y1, 27, 2.25)
    # paving of the court
    box('court_pave', x0, x1, y0, y1, -0.3, 0.0, m['pave'], bevel=0)


def platform_walls(x0=-220, x1=260, y0=-150, y1=130, depth=34.0):
    """the Temple Mount retaining walls of Herodian ashlar, with pilasters on the upper courses (as at Hebron)."""
    m = mats()
    t = 4.0
    for (a, b, c, d) in ((x0, y0, x1, y0), (x0, y1, x1, y1), (x0, y0, x0, y1), (x1, y0, x1, y1)):
        xa, xb = sorted((a, c))
        ya, yb = sorted((b, d))
        box('mount_wall', xa - t, xb + t, ya - t, yb + t, -depth, 0.0, m['ashlar'], bevel=0.1)
    # pilasters along the east face (seen from the Mount of Olives)
    for k in range(int((x1 - x0) / 7)):
        x = x0 + 3.5 + k * 7
        box('pilaster', x - 0.9, x + 0.9, y0 - t - 0.6, y0 - t, -10, -0.5, m['ashlar'], bevel=0.05)
    # Shushan / Golden gate block in the east wall
    box('east_gate', -14, 14, y0 - t - 1.5, y0 + 2, -4, 10, m['ashlar'])


def antonia(x=-220, y=130):
    m = mats()
    box('antonia', x - 10, x + 45, y - 60, y + 8, -10, 22, m['ashlar'])
    for (dx, dy, h) in ((-10, -60, 34), (45, -60, 48), (-10, 8, 34), (45, 8, 34)):
        tower(x + dx, y + dy, 12, 12, -10, h, m['ashlar'], 'far')


def city(region, seed, z_fn, n=700, avoid=None):
    """flat-roofed limestone houses (courtyard houses, parapets, a few red-tiled Hellenistic roofs), streets between."""
    m = mats()
    rng = random.Random(seed)
    x0, x1, y0, y1 = region
    for k in range(n):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        if avoid and avoid(x, y):
            continue
        w, d, h = rng.uniform(6, 16), rng.uniform(6, 14), rng.uniform(4, 9)
        z = z_fn(x, y)
        mt = m['plaster'] if rng.random() < 0.55 else m['ashlar_fine'] if rng.random() < 0.6 else m['plaster2']
        box('house', x - w / 2, x + w / 2, y - d / 2, y + d / 2, z - 3, z + h, mt, bevel=0.05)
        box('parapet', x - w / 2, x + w / 2, y - d / 2, y + d / 2, z + h, z + h + 0.5, mt, bevel=0.03)
        if rng.random() < 0.12:     # a Hellenistic-style house with a tiled roof
            box('tiles', x - w / 2 - 0.3, x + w / 2 + 0.3, y - d / 2 - 0.3, y + d / 2 + 0.3, z + h + 0.5, z + h + 1.6, m['roof_tile'], bevel=0.3)


def herod_temple(detail='near', with_city=True, ground_z=None):
    mats()
    root = bpy.data.objects.new('TempleRoot', None)
    kit.COL.objects.link(root)
    before = set(bpy.data.objects)
    platform_walls()
    porticoes(detail)
    inner_courts(detail)
    antonia()
    if with_city:
        zf = ground_z or (lambda x, y: -12 + 0.02 * (y - 130))
        city((-260, 420, 160, 620), 11, zf, n=900 if detail == 'far' else 500)
        city((300, 520, -150, 320), 12, lambda x, y: -18 + 0.03 * (x - 300), n=350)
    for o in set(bpy.data.objects) - before:
        if o.parent is None:
            o.parent = root
    return root
