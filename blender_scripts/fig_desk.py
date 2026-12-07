"""FIG TREE v2 — the lamp-lit desk for the Scripture inserts (S2 Mark 11:13; S10–S11 Jeremiah 7:11, 8:13).

An open parchment scroll (two wooden rollers with turned handles, the sheet slightly cupped and wrinkled, darker worn edges)
on an old worn table, a Herodian clay oil lamp burning beside it (the ONLY light: 1900 K, soft shadows), an inkpot and reed
pen, a second rolled scroll, a wooden bowl. The text is NOT in the render: Remotion writes it on the sheet (desk.json gives
the sheet's corners in the frame) so the key line can light up word by word.

  python3 blender_scripts/fig_desk.py --preview
  python3 blender_scripts/fig_desk.py               → public/figtree/plates/desk.png, desk2.png (+ .json)
"""
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import fig_plates as fp  # noqa: E402
import fig_temple as ft  # noqa: E402
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector  # noqa: E402

kit, pt = fk.kit, fk.pt


def parchment_mat():
    m = bpy.data.materials.new('Parchment')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1200, 0))
    n1 = pt.node(nt, 'ShaderNodeTexNoise', (-900, 200))
    n1.inputs['Scale'].default_value = 6
    n1.inputs['Detail'].default_value = 8
    nt.links.new(tc.outputs['Object'], n1.inputs['Vector'])
    ramp = pt.node(nt, 'ShaderNodeValToRGB', (-650, 200))
    ramp.color_ramp.elements[0].color = pt.hex_lin('#A88454')       # aged, uneven skin (v2 preview: plastic-clean)
    ramp.color_ramp.elements[1].color = pt.hex_lin('#E4CFA2')
    nt.links.new(n1.outputs['Fac'], ramp.inputs['Fac'])
    # darker, worn edges: UV distance from the sheet centre
    uv = pt.node(nt, 'ShaderNodeUVMap', (-1200, -300))
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-1000, -300))
    nt.links.new(uv.outputs['UV'], sep.inputs['Vector'])
    px = pt.node(nt, 'ShaderNodeMath', (-800, -250))
    px.operation = 'PINGPONG'
    px.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs['X'], px.inputs[0])
    py = pt.node(nt, 'ShaderNodeMath', (-800, -400))
    py.operation = 'PINGPONG'
    py.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs['Y'], py.inputs[0])
    mn = pt.node(nt, 'ShaderNodeMath', (-600, -300))
    mn.operation = 'MINIMUM'
    nt.links.new(px.outputs['Value'], mn.inputs[0])
    nt.links.new(py.outputs['Value'], mn.inputs[1])
    mr = pt.node(nt, 'ShaderNodeMapRange', (-450, -300))
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.0, 0.08
    mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = 0.55, 1.0
    nt.links.new(mn.outputs['Value'], mr.inputs['Value'])
    mul = pt.node(nt, 'ShaderNodeMix', (-300, 100))
    mul.data_type = 'RGBA'
    mul.blend_type = 'MULTIPLY'
    mul.inputs['Factor'].default_value = 1.0
    nt.links.new(ramp.outputs['Color'], mul.inputs['A'])
    cc = pt.node(nt, 'ShaderNodeCombineColor', (-300, -150))
    for k in ('Red', 'Green', 'Blue'):
        nt.links.new(mr.outputs['Result'], cc.inputs[k])
    nt.links.new(cc.outputs['Color'], mul.inputs['B'])
    # fibres (stretched noise) + water/oil stains (voronoi blotches) multiplied in
    mpf = pt.node(nt, 'ShaderNodeMapping', (-1000, 500))
    mpf.inputs['Scale'].default_value = (90, 6, 90)
    nt.links.new(tc.outputs['Object'], mpf.inputs['Vector'])
    fib = pt.node(nt, 'ShaderNodeTexNoise', (-800, 500))
    fib.inputs['Detail'].default_value = 6
    nt.links.new(mpf.outputs['Vector'], fib.inputs['Vector'])
    fr = pt.node(nt, 'ShaderNodeMapRange', (-600, 500))
    fr.inputs['To Min'].default_value, fr.inputs['To Max'].default_value = 0.9, 1.05
    nt.links.new(fib.outputs['Fac'], fr.inputs['Value'])
    st = pt.node(nt, 'ShaderNodeTexNoise', (-800, 700))
    st.inputs['Scale'].default_value = 3.5
    st.inputs['Detail'].default_value = 3
    nt.links.new(tc.outputs['Object'], st.inputs['Vector'])
    sr = pt.node(nt, 'ShaderNodeMapRange', (-600, 700))
    sr.inputs['From Min'].default_value, sr.inputs['From Max'].default_value = 0.58, 0.66
    sr.inputs['To Min'].default_value, sr.inputs['To Max'].default_value = 1.0, 0.8
    nt.links.new(st.outputs['Fac'], sr.inputs['Value'])
    m2 = pt.node(nt, 'ShaderNodeMath', (-400, 600))
    m2.operation = 'MULTIPLY'
    nt.links.new(fr.outputs['Result'], m2.inputs[0])
    nt.links.new(sr.outputs['Result'], m2.inputs[1])
    mul2 = pt.node(nt, 'ShaderNodeMix', (-150, 200))
    mul2.data_type, mul2.blend_type = 'RGBA', 'MULTIPLY'
    mul2.inputs['Factor'].default_value = 1.0
    nt.links.new(mul.outputs['Result'], mul2.inputs['A'])
    cc2 = pt.node(nt, 'ShaderNodeCombineColor', (-250, 450))
    for k in ('Red', 'Green', 'Blue'):
        nt.links.new(m2.outputs['Value'], cc2.inputs[k])
    nt.links.new(cc2.outputs['Color'], mul2.inputs['B'])
    nt.links.new(mul2.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.8
    b.inputs['Subsurface Weight'].default_value = 0.15
    bump = pt.node(nt, 'ShaderNodeBump', (-300, -450))
    bump.inputs['Strength'].default_value = 0.45
    n2 = pt.node(nt, 'ShaderNodeTexNoise', (-600, -550))
    n2.inputs['Scale'].default_value = 22
    n2.inputs['Detail'].default_value = 10
    nt.links.new(tc.outputs['Object'], n2.inputs['Vector'])
    nt.links.new(n2.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def sheet(name, w, h, mat, curl=0.012):
    """the open sheet: a gently cupped, wrinkled plane with UVs (w across, h down the page)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new()
    nx, ny = 40, 60
    vs = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            u, v = i / nx, j / ny
            z = curl * (1 - math.cos((u - 0.5) * math.pi * 2)) * 0.5 + 0.0015 * fk.noise.noise(fk.V(u * 9, v * 9, 3))
            row.append((bm.verts.new(((u - 0.5) * w, (0.5 - v) * h, z)), (u, 1 - v)))
        vs.append(row)
    for j in range(ny):
        for i in range(nx):
            f = bm.faces.new((vs[j][i][0], vs[j + 1][i][0], vs[j + 1][i + 1][0], vs[j][i + 1][0]))
            for lp, uv in zip(f.loops, (vs[j][i][1], vs[j + 1][i][1], vs[j + 1][i + 1][1], vs[j][i + 1][1])):
                lp[uvl].uv = uv
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    kit.COL.objects.link(o)
    me.materials.append(mat)
    return o


def roller(name, x, y, length, r, wood, parch, axis='Y'):
    """a rolled-up end: parchment roll + a wooden rod with turned handles sticking out both ends."""
    rot = (math.radians(90), 0, 0) if axis == 'Y' else (0, math.radians(90), 0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=length, location=(x, y, r), rotation=rot)
    roll = bpy.context.active_object
    roll.name = name
    roll.data.materials.append(parch)
    bpy.ops.object.shade_smooth()
    for s in (-1, 1):
        prof = [(0.0, 0.0), (0.007, 0.0), (0.007, 0.03), (0.013, 0.04), (0.016, 0.055), (0.011, 0.075), (0.004, 0.085), (0.0, 0.086)]
        me = ft.lathe_mesh(f'{name}_h{s}', prof, 24)
        if not me.materials:
            me.materials.append(wood)
        h = bpy.data.objects.new(f'{name}_h{s}', me)
        kit.COL.objects.link(h)
        if axis == 'Y':
            h.location = (x, y + s * length / 2, r)
            h.rotation_euler = (math.radians(-90 * s), 0, 0)
        else:
            h.location = (x + s * length / 2, y, r)
            h.rotation_euler = (0, math.radians(90 * s), 0)
    return roll


def clay_lamp(x, y, rot, clay):
    """a Herodian ('knife-pared') oil lamp: round wheel-made body, filling hole, a splayed knife-trimmed spout; flame at the tip."""
    prof = [(0.0, 0.0), (0.028, 0.0), (0.04, 0.006), (0.045, 0.016), (0.04, 0.026), (0.022, 0.03), (0.014, 0.028), (0.012, 0.022), (0.0, 0.022)]
    me = ft.lathe_mesh('lamp_body', prof, 40)
    me.materials.append(clay)
    body = bpy.data.objects.new('lamp_body', me)
    kit.COL.objects.link(body)
    body.location = (x, y, 0)
    d = Vector((math.cos(rot), math.sin(rot), 0))
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.011, depth=0.06, location=(x + d.x * 0.06, y + d.y * 0.06, 0.015), rotation=(0, math.radians(90), rot))
    sp = bpy.context.active_object
    sp.data.materials.append(clay)
    sp.scale = (1, 1.3, 1)
    bpy.ops.object.shade_smooth()
    tip = Vector((x + d.x * 0.092, y + d.y * 0.092, 0.024))
    # the flame: a small emissive teardrop + the scene's only light
    me2 = ft.lathe_mesh('flame', [(0.0, 0.0), (0.004, 0.002), (0.006, 0.008), (0.005, 0.016), (0.0026, 0.026), (0.0, 0.034)], 16)
    fm = bpy.data.materials.new('LampFlame')
    fm.use_nodes = True
    nt = fm.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED':
            nt.nodes.remove(n)
    e = pt.node(nt, 'ShaderNodeEmission', (0, 0))
    e.inputs['Color'].default_value = pt.hex_lin('#FFC060')
    e.inputs['Strength'].default_value = 22
    nt.links.new(e.outputs['Emission'], nt.nodes['Material Output'].inputs['Surface'])
    me2.materials.append(fm)
    fl = bpy.data.objects.new('flame', me2)
    kit.COL.objects.link(fl)
    fl.location = tip
    fl.visible_shadow = False
    ld = bpy.data.lights.new('lamp', 'POINT')
    ld.energy = 10.0
    ld.color = pt.kelvin_rgb(1900)
    ld.shadow_soft_size = 0.03
    lo = bpy.data.objects.new('lamp', ld)
    kit.COL.objects.link(lo)
    lo.location = tip + Vector((0, 0, 0.03))
    return tip


def build(preview):
    kit.init()
    kit.SC.world = bpy.data.worlds.new('dark')
    kit.SC.world.use_nodes = True
    kit.SC.world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.004, 0.003, 0.002, 1)
    wood = kit.tex_mat('Desk', 'wood_table_worn', scale=1.2, tint='#B08060', tint_amt=0.35)
    handle = kit.tex_mat('Handle', 'dark_wood', scale=4.0)
    clay = kit.tex_mat('Clay', 'clay_plaster', scale=6.0, tint='#B0704A', tint_amt=0.7)
    parch = parchment_mat()
    # the rolled ends show the OUTSIDE of the skin: darker and handled — not a clean white tube (ring bands read as a rolling pin)
    proll = parchment_mat()
    proll.name = 'ParchRoll'
    rr = [n for n in proll.node_tree.nodes if n.type == 'VALTORGB'][0]
    rr.color_ramp.elements[0].color = pt.hex_lin('#7A5A34')
    rr.color_ramp.elements[1].color = pt.hex_lin('#BFA070')
    bpy.ops.mesh.primitive_plane_add(size=3, location=(0, 0, -0.002))
    top = bpy.context.active_object
    top.data.materials.append(wood)
    # the open scroll: sheet 0.46 × 0.62 m between two rollers (left + right), slightly askew
    S = sheet('sheet', 0.46, 0.62, parch)
    S.rotation_euler = (0, 0, math.radians(-3))
    for sx in (-1, 1):
        r = roller(f'roll{sx}', sx * 0.255, 0.0, 0.66, 0.032 if sx < 0 else 0.026, handle, proll)
        r.rotation_euler.z += math.radians(-3)
    # the lamp ABOVE the sheet's top edge, past the roller ends: v2 preview put it beside the left roller and LOWER than the
    # roller's top, so the roller shadowed the whole sheet (a black frame)
    tip = clay_lamp(-0.1, 0.47, math.radians(-75), clay)
    # faint warm bounce from the room (lamp light off plaster walls) so the shadows are deep brown, not void black
    ad = bpy.data.lights.new('bounce', 'AREA')
    ad.energy, ad.size, ad.color = 1.6, 1.2, pt.kelvin_rgb(2600)
    ao = bpy.data.objects.new('bounce', ad)
    kit.COL.objects.link(ao)
    ao.location = (0.3, -0.9, 1.2)
    pt.aim(ao, (0, 0, 0))
    # inkpot (a small clay pot) + reed pen, a second rolled scroll, a wooden bowl (scanned)
    me = ft.lathe_mesh('inkpot', [(0.0, 0.0), (0.03, 0.0), (0.034, 0.03), (0.026, 0.05), (0.014, 0.056), (0.012, 0.062), (0.0, 0.062)], 32)
    me.materials.append(clay)
    ink = bpy.data.objects.new('inkpot', me)
    kit.COL.objects.link(ink)
    ink.location = (0.38, -0.2, 0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.003, depth=0.22, location=(0.36, -0.06, 0.004), rotation=(0, math.radians(90), math.radians(68)))
    bpy.context.active_object.data.materials.append(kit.tex_mat('Reed', 'rough_wood', scale=8, tint='#C8A060', tint_amt=0.6))
    roller('scroll2', 0.40, 0.28, 0.4, 0.035, handle, proll, axis='X')
    bw = fk.proto('wooden_bowl_01').copy()
    kit.COL.objects.link(bw)
    bw.hide_render = False
    bw.location = (-0.44, -0.12, 0)
    return S, tip


def shoot(name, S, cam, preview):
    corners = {'tl': S.matrix_world @ Vector((-0.23, 0.31, 0.004)), 'tr': S.matrix_world @ Vector((0.23, 0.31, 0.004)),
               'bl': S.matrix_world @ Vector((-0.23, -0.31, 0.004)), 'br': S.matrix_world @ Vector((0.23, -0.31, 0.004))}
    fp.anchors(name, cam, {k: tuple(v) for k, v in corners.items()})
    fp.render(name, cam, 24 if preview else 128, preview)


if __name__ == '__main__':
    pv = kit.flag('--preview')
    S, tip = build(pv)
    cam = fk.camera('CAM_desk', (0.04, -0.36, 0.95), (0.0, 0.02, 0.0), lens=38, fstop=4.0, focus=(0, 0, 0))
    shoot('desk', S, cam, pv)
    cam2 = fk.camera('CAM_desk2', (-0.22, -0.18, 0.72), (0.06, 0.05, 0.0), lens=42, fstop=3.2, focus=(0.02, 0.02, 0))
    shoot('desk2', S, cam2, pv)
