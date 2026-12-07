"""FIG TREE v2 — S12 "And Jeremiah's Temple burned." Solomon's Temple on the night Babylon burned it (586 BC; 2 Kings 25:9,
Jeremiah 52:13), built from 1 Kings 6–7 (1 cubit ≈ 0.52 m).

  • The house: 60 cubits long, 20 wide, 30 high (31 × 10.4 × 15.6 m) of dressed limestone, facing EAST; the porch ('ulam)
    20 cubits wide, 10 deep in front; three storeys of side chambers round the sides and back, each wider than the one
    below (5, 6, 7 cubits), narrow recessed windows high up (1 Kings 6:4–10); a flat cedar roof.
  • Jachin and Boaz: two hollow bronze pillars 18 cubits high, 12 in girth, with 5-cubit capitals of lily-work and rows of
    pomegranates under bronze network (1 Kings 7:15–22) — they stood free in front of the porch.
  • The inner court of three courses of hewn stone and a course of cedar beams (1 Kings 6:36); the bronze altar; the bronze
    Sea on twelve oxen (1 Kings 7:23–26) south-east of the house; Jerusalem's walls and houses round it on the hill.
  • NIGHT FIRE: the cedar roof and side chambers burning — fire light glowing out of every window and doorway (emission +
    orange point lights inside), flames licking the roof line (emissive flame cards), smoke lit from below, a red sky.
2D flames, smoke and embers are added on top in Remotion.

  python3 blender_scripts/fig_solomon.py --preview
  python3 blender_scripts/fig_solomon.py              → public/figtree/plates/solomon.png + solomon.json
"""
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import fig_plates as fp  # noqa: E402
import fig_temple as ft  # noqa: E402
import fig_wall_collapse as fwc  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

kit, pt = fk.kit, fk.pt
C_ = 0.52          # metres per cubit


def emit(name, col, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED':
            nt.nodes.remove(n)
    e = pt.node(nt, 'ShaderNodeEmission', (0, 0))
    e.inputs['Color'].default_value = pt.hex_lin(col)
    e.inputs['Strength'].default_value = strength
    nt.links.new(e.outputs['Emission'], nt.nodes['Material Output'].inputs['Surface'])
    return m


def bronze():
    m = bpy.data.materials.new('Bronze')
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = pt.hex_lin('#B07040')
    b.inputs['Metallic'].default_value = 1.0
    b.inputs['Roughness'].default_value = 0.38
    # cast + hand-finished bronze: tarnish mottling and roughness variation (v2: a smooth copper tube)
    nt = m.node_tree
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1100, 200))
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-900, 200))
    ns.inputs['Scale'].default_value = 3.0
    ns.inputs['Detail'].default_value = 9
    nt.links.new(tc.outputs['Object'], ns.inputs['Vector'])
    cr = pt.node(nt, 'ShaderNodeValToRGB', (-700, 200))
    cr.color_ramp.elements[0].position, cr.color_ramp.elements[1].position = 0.3, 0.7
    cr.color_ramp.elements[0].color = pt.hex_lin('#80522E')
    cr.color_ramp.elements[1].color = pt.hex_lin('#C08048')
    nt.links.new(ns.outputs['Fac'], cr.inputs['Fac'])
    nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
    rr = pt.node(nt, 'ShaderNodeMapRange', (-700, -50))
    rr.inputs['To Min'].default_value, rr.inputs['To Max'].default_value = 0.55, 0.28
    nt.links.new(ns.outputs['Fac'], rr.inputs['Value'])
    nt.links.new(rr.outputs['Result'], b.inputs['Roughness'])
    return m


def bronze_net():
    """the capitals' bronze: 'nets of checker work, and wreaths of chain work' (1 Kings 7:17) — a chequer bump + patina in
    the hollows, so the capital is a cast and chased object, not a smooth ball."""
    m = bronze()
    m.name = 'BronzeNet'
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-900, -300))
    ck = pt.node(nt, 'ShaderNodeTexBrick', (-700, -300))
    ck.inputs['Scale'].default_value = 9.0
    ck.inputs['Mortar Size'].default_value = 0.035
    ck.offset = 0.5
    nt.links.new(tc.outputs['Object'], ck.inputs['Vector'])
    bm = pt.node(nt, 'ShaderNodeBump', (-400, -300))
    bm.inputs['Strength'].default_value = 0.6
    nt.links.new(ck.outputs['Fac'], bm.inputs['Height'])
    nt.links.new(bm.outputs['Normal'], b.inputs['Normal'])
    mx = pt.node(nt, 'ShaderNodeMix', (-400, 0))
    mx.data_type = 'RGBA'
    nt.links.new(ck.outputs['Fac'], mx.inputs['Factor'])
    mx.inputs['A'].default_value = pt.hex_lin('#B07040')
    mx.inputs['B'].default_value = pt.hex_lin('#4A3A28')
    nt.links.new(mx.outputs['Result'], b.inputs['Base Color'])
    return m


def char_mat(glow_strength=1.6):
    """charred cedar: black, cracked, with embers glowing orange in the cracks (noise-masked emission)."""
    m = bpy.data.materials.new('Char')
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = pt.hex_lin('#141009')
    b.inputs['Roughness'].default_value = 0.9
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-900, -300))
    vo = pt.node(nt, 'ShaderNodeTexVoronoi', (-700, -300))
    vo.feature = 'DISTANCE_TO_EDGE'
    vo.inputs['Scale'].default_value = 22.0
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector'])
    mr0 = pt.node(nt, 'ShaderNodeMapRange', (-500, -300))
    mr0.inputs['From Min'].default_value, mr0.inputs['From Max'].default_value = 0.025, 0.0
    nt.links.new(vo.outputs['Distance'], mr0.inputs['Value'])
    pn = pt.node(nt, 'ShaderNodeTexNoise', (-700, -600))              # embers live in PATCHES (v2: every crack glowed = 'lava tiles')
    pn.inputs['Scale'].default_value = 1.6
    pn.inputs['Detail'].default_value = 4
    nt.links.new(tc.outputs['Object'], pn.inputs['Vector'])
    pm = pt.node(nt, 'ShaderNodeMapRange', (-500, -600))
    pm.inputs['From Min'].default_value, pm.inputs['From Max'].default_value = 0.55, 0.72
    nt.links.new(pn.outputs['Fac'], pm.inputs['Value'])
    mr = pt.node(nt, 'ShaderNodeMath', (-400, -400))
    mr.operation = 'MULTIPLY'
    nt.links.new(mr0.outputs['Result'], mr.inputs[0])
    nt.links.new(pm.outputs['Result'], mr.inputs[1])
    b.inputs['Emission Color'].default_value = pt.hex_lin('#FF4A0C')
    em = pt.node(nt, 'ShaderNodeMath', (-300, -300))
    em.operation = 'MULTIPLY'
    em.inputs[1].default_value = glow_strength
    nt.links.new(mr.outputs['Value'], em.inputs[0])
    nt.links.new(em.outputs['Value'], b.inputs['Emission Strength'])
    bp = pt.node(nt, 'ShaderNodeBump', (-300, -500))
    bp.inputs['Strength'].default_value = 0.5
    nt.links.new(vo.outputs['Distance'], bp.inputs['Height'])
    nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def debris(glow, cedar):
    """the court floor after the roof fell in: charred cedar beams still glowing, scorch marks, ash, broken jars —
    placed where the low camera sees the floor (7–20 m along its view line)."""
    rng = random.Random(25)
    ch = char_mat()
    C0, T0 = Vector((-15.0, -31.0)), Vector((0.5, 4.0))
    f = (T0 - C0).normalized()
    rt = Vector((f.y, -f.x))
    at = lambda d, s_: C0 + f * d + rt * s_
    for k, (d, s_, L, yaw) in enumerate(((9.5, -1.6, 5.5, 25), (12.5, 2.4, 7.0, -40), (16.0, -2.8, 4.2, 70), (18.5, 1.2, 6.0, 10),
                                         (11.0, 0.3, 2.4, 95))):
        p = at(d, s_)
        o = ft.box(f'beam_fallen{k}', -L / 2, L / 2, -0.28, 0.28, 0, 0.5, ch, bevel=0.06)
        o.location = (p.x, p.y, 0.05)
        o.rotation_euler = (math.radians(rng.uniform(-6, 6)), math.radians(rng.uniform(-4, 4)), math.radians(yaw + rng.uniform(-8, 8)))
    for k in range(9):                                     # scorch + ash decals
        p = at(rng.uniform(7, 22), rng.uniform(-4, 4))
        bpy.ops.mesh.primitive_plane_add(size=rng.uniform(2.5, 5.0), location=(p.x, p.y, 0.06 + k * 0.001))
        o = bpy.context.object
        o.rotation_euler.z = rng.uniform(0, 6.28)
        o.data.materials.append(scorch_mat())
    for k, a in enumerate(('ceramic_pot', 'planter_pot_clay', 'ceramic_pot', 'wooden_bucket_01')):
        try:
            pr = fk.proto(a)
        except Exception as e:                              # asset missing: skip, never crash the plate
            print('debris: no', a, e)
            continue
        o = pr.copy()
        kit.COL.objects.link(o)
        o.hide_render = False
        p = at(rng.uniform(8, 17), rng.uniform(-3.5, 3.5))
        o.location = (p.x, p.y, 0.25)
        o.rotation_euler = (math.radians(rng.choice((88, 92, 0))), 0, rng.uniform(0, 6.28))      # knocked over
        o.scale = [rng.uniform(1.3, 1.8)] * 3


_SC = []


def scorch_mat():
    if _SC:
        return _SC[0]
    m = kit.tex_mat('Scorch', 'burned_ground_01', scale=0.5, tint='#3A3028', tint_amt=0.6)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1300, -900))
    gr = pt.node(nt, 'ShaderNodeTexGradient', (-1100, -900))
    gr.gradient_type = 'SPHERICAL'
    nt.links.new(tc.outputs['Object'], gr.inputs['Vector'])
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-1100, -1100))
    ns.inputs['Scale'].default_value = 2.0
    ns.inputs['Detail'].default_value = 8
    mul = pt.node(nt, 'ShaderNodeMath', (-850, -1000))
    mul.operation = 'MULTIPLY'
    nt.links.new(gr.outputs['Fac'], mul.inputs[0])
    nt.links.new(ns.outputs['Fac'], mul.inputs[1])
    mr = pt.node(nt, 'ShaderNodeMapRange', (-650, -1000))
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.1, 0.38
    mr.inputs['To Max'].default_value = 0.9
    nt.links.new(mul.outputs['Value'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], b.inputs['Alpha'])
    _SC.append(m)
    return m


def flame_card(name, x, y, z, w, h, rot, mat):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, y, z + h / 2))
    o = bpy.context.active_object
    o.name = name
    o.scale = (w, 1, h)
    o.rotation_euler = (math.radians(90), 0, rot)
    o.data.materials.append(mat)
    o.visible_shadow = False
    return o


def flame_mat():
    """a soft procedural flame: emission whose strength follows a vertical gradient × wavy noise, alpha-faded at the edges."""
    m = bpy.data.materials.new('Flame')
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED':
            nt.nodes.remove(n)
    out = nt.nodes['Material Output']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1200, 0))
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-1000, 100))
    nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    mp = pt.node(nt, 'ShaderNodeMapping', (-1000, -150))
    mp.inputs['Scale'].default_value = (3.0, 1.0, 1.2)
    nt.links.new(tc.outputs['Generated'], mp.inputs['Vector'])
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-800, -150))
    ns.inputs['Scale'].default_value = 3.5
    ns.inputs['Detail'].default_value = 6
    ns.inputs['Distortion'].default_value = 1.4
    nt.links.new(mp.outputs['Vector'], ns.inputs['Vector'])
    # vertical falloff (1 at the base → 0 at the top) and side falloff
    vf = pt.node(nt, 'ShaderNodeMapRange', (-800, 150))
    vf.inputs['From Min'].default_value, vf.inputs['From Max'].default_value = 1.0, 0.0
    nt.links.new(sep.outputs['Y'], vf.inputs['Value'])
    sx = pt.node(nt, 'ShaderNodeMath', (-800, 300))
    sx.operation = 'PINGPONG'
    sx.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs['X'], sx.inputs[0])
    sm = pt.node(nt, 'ShaderNodeMapRange', (-600, 300))
    sm.inputs['From Min'].default_value, sm.inputs['From Max'].default_value = 0.0, 0.35
    nt.links.new(sx.outputs['Value'], sm.inputs['Value'])
    a = pt.node(nt, 'ShaderNodeMath', (-450, 150))
    a.operation = 'MULTIPLY'
    nt.links.new(vf.outputs['Result'], a.inputs[0])
    nt.links.new(sm.outputs['Result'], a.inputs[1])
    b = pt.node(nt, 'ShaderNodeMath', (-300, 100))
    b.operation = 'MULTIPLY'
    nt.links.new(a.outputs['Value'], b.inputs[0])
    nt.links.new(ns.outputs['Fac'], b.inputs[1])
    th = pt.node(nt, 'ShaderNodeMapRange', (-150, 100))
    th.inputs['From Min'].default_value, th.inputs['From Max'].default_value = 0.18, 0.55
    nt.links.new(b.outputs['Value'], th.inputs['Value'])
    ramp = pt.node(nt, 'ShaderNodeValToRGB', (0, 250))
    cr = ramp.color_ramp
    cr.elements[0].color = (0.35, 0.03, 0.0, 1)
    cr.elements[1].color = (1.0, 0.85, 0.45, 1)
    cr.elements.new(0.5).color = (1.0, 0.36, 0.04, 1)
    nt.links.new(th.outputs['Result'], ramp.inputs['Fac'])
    em = pt.node(nt, 'ShaderNodeEmission', (200, 250))
    nt.links.new(ramp.outputs['Color'], em.inputs['Color'])
    st = pt.node(nt, 'ShaderNodeMath', (50, 50))
    st.operation = 'MULTIPLY'
    st.inputs[1].default_value = 28.0
    nt.links.new(th.outputs['Result'], st.inputs[0])
    nt.links.new(st.outputs['Value'], em.inputs['Strength'])
    tr = pt.node(nt, 'ShaderNodeBsdfTransparent', (200, 0))
    mx = pt.node(nt, 'ShaderNodeMixShader', (400, 100))
    nt.links.new(th.outputs['Result'], mx.inputs['Fac'])
    nt.links.new(tr.outputs['BSDF'], mx.inputs[1])
    nt.links.new(em.outputs['Emission'], mx.inputs[2])
    nt.links.new(mx.outputs['Shader'], out.inputs['Surface'])
    return m


def fire_volume_mat(name, seed, strength=22.0, scale=(1.0, 1.0, 1.0)):
    """REAL-looking fire as a volume (not a card): 4D noise rising through the box, a vertical falloff, temperature →
    blackbody colour (dark red at the tips, yellow-white in the core), emission ∝ flame², a little dark density (soot).
    The noise W and the upward scroll are set per frame (`animate_fire`) so the flames lick and rise."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED':
            nt.nodes.remove(n)
    out = nt.nodes['Material Output']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1600, 0))
    mp = pt.node(nt, 'ShaderNodeMapping', (-1400, 0))
    mp.name = 'FireMap'
    # noise in WORLD metres (v1 used box-relative coords → 2–3 milky blobs per 30 m box): tongues ~2.5 m wide, ~9 m tall
    geo = pt.node(nt, 'ShaderNodeNewGeometry', (-1600, 200))
    mp.inputs['Scale'].default_value = (0.4, 0.4, 0.11)
    nt.links.new(geo.outputs['Position'], mp.inputs['Vector'])
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-1200, 0))
    ns.name = 'FireNoise'
    ns.noise_dimensions = '4D'
    ns.inputs['Scale'].default_value = 1.0
    ns.inputs['Detail'].default_value = 10.0
    ns.inputs['Roughness'].default_value = 0.6
    ns.inputs['Distortion'].default_value = 1.4
    ns.inputs['W'].default_value = seed * 3.1
    nt.links.new(mp.outputs['Vector'], ns.inputs['Vector'])
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-1400, -300))
    nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    zf = pt.node(nt, 'ShaderNodeMapRange', (-1200, -300))           # 1 at the base → 0 at the top
    zf.inputs['From Min'].default_value, zf.inputs['From Max'].default_value = 0.0, 1.0
    zf.inputs['To Min'].default_value, zf.inputs['To Max'].default_value = 1.0, 0.0
    nt.links.new(sep.outputs['Z'], zf.inputs['Value'])
    zp = pt.node(nt, 'ShaderNodeMath', (-1000, -300))
    zp.operation = 'POWER'
    zp.inputs[1].default_value = 1.0
    nt.links.new(zf.outputs['Result'], zp.inputs[0])
    edge = []
    for k, ax in enumerate(('X', 'Y')):                               # fade at the sides of the box
        pp = pt.node(nt, 'ShaderNodeMath', (-1200, -500 - 150 * k))
        pp.operation = 'PINGPONG'
        pp.inputs[1].default_value = 0.5
        nt.links.new(sep.outputs[ax], pp.inputs[0])
        mr = pt.node(nt, 'ShaderNodeMapRange', (-1000, -500 - 150 * k))
        mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.0, 0.18
        nt.links.new(pp.outputs['Value'], mr.inputs['Value'])
        edge.append(mr)
    e2 = pt.node(nt, 'ShaderNodeMath', (-800, -550))
    e2.operation = 'MULTIPLY'
    nt.links.new(edge[0].outputs['Result'], e2.inputs[0])
    nt.links.new(edge[1].outputs['Result'], e2.inputs[1])
    a = pt.node(nt, 'ShaderNodeMath', (-800, -150))                  # noise + base heat
    a.operation = 'MULTIPLY_ADD'
    nt.links.new(zp.outputs['Value'], a.inputs[0])
    a.inputs[1].default_value = 0.9
    nc = pt.node(nt, 'ShaderNodeMath', (-1000, -100))                 # noise contrast → separate tongues, not a fog
    nc.operation = 'MULTIPLY_ADD'
    nt.links.new(ns.outputs['Fac'], nc.inputs[0])
    nc.inputs[1].default_value, nc.inputs[2].default_value = 1.5, -0.25
    nt.links.new(nc.outputs['Value'], a.inputs[2])
    b = pt.node(nt, 'ShaderNodeMath', (-650, -200))
    b.operation = 'MULTIPLY'
    nt.links.new(a.outputs['Value'], b.inputs[0])
    nt.links.new(e2.outputs['Value'], b.inputs[1])
    fl = pt.node(nt, 'ShaderNodeMapRange', (-500, -200))
    fl.inputs['From Min'].default_value, fl.inputs['From Max'].default_value = 0.78, 1.3
    nt.links.new(b.outputs['Value'], fl.inputs['Value'])
    temp = pt.node(nt, 'ShaderNodeMapRange', (-300, 100))
    temp.inputs['To Min'].default_value, temp.inputs['To Max'].default_value = 800.0, 1650.0      # deep red tips → orange-yellow core
    nt.links.new(fl.outputs['Result'], temp.inputs['Value'])
    bb = pt.node(nt, 'ShaderNodeBlackbody', (-100, 100))
    nt.links.new(temp.outputs['Result'], bb.inputs['Temperature'])
    sq = pt.node(nt, 'ShaderNodeMath', (-300, -150))
    sq.operation = 'POWER'
    sq.inputs[1].default_value = 2.0
    nt.links.new(fl.outputs['Result'], sq.inputs[0])
    es = pt.node(nt, 'ShaderNodeMath', (-100, -150))
    es.operation = 'MULTIPLY'
    es.inputs[1].default_value = strength
    nt.links.new(sq.outputs['Value'], es.inputs[0])
    dn = pt.node(nt, 'ShaderNodeMath', (-100, -350))
    dn.operation = 'MULTIPLY'
    dn.inputs[1].default_value = 0.08
    sm = pt.node(nt, 'ShaderNodeMapRange', (-300, -450))             # soot: a dark rim round every tongue (contrast)
    sm.inputs['From Min'].default_value, sm.inputs['From Max'].default_value = 0.55, 0.85
    nt.links.new(b.outputs['Value'], sm.inputs['Value'])
    nt.links.new(sm.outputs['Result'], dn.inputs[0])
    pv = pt.node(nt, 'ShaderNodeVolumePrincipled', (150, 0))
    pv.inputs['Color'].default_value = (0.04, 0.03, 0.025, 1)
    nt.links.new(dn.outputs['Value'], pv.inputs['Density'])
    nt.links.new(es.outputs['Value'], pv.inputs['Emission Strength'])
    nt.links.new(bb.outputs['Color'], pv.inputs['Emission Color'])
    nt.links.new(pv.outputs['Volume'], out.inputs['Volume'])
    return m


def smoke_volume_mat(name, density=0.09):
    """the smoke column over the burning house: billowing noise, dense low and thinning upward, lit from below by the fire."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type == 'BSDF_PRINCIPLED':
            nt.nodes.remove(n)
    out = nt.nodes['Material Output']
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1200, 0))
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-1000, 0))
    ns.inputs['Scale'].default_value = 2.2
    ns.inputs['Detail'].default_value = 6.0
    ns.inputs['Roughness'].default_value = 0.55
    ns.inputs['Distortion'].default_value = 0.5
    nt.links.new(tc.outputs['Generated'], ns.inputs['Vector'])
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-1000, -250))
    nt.links.new(tc.outputs['Generated'], sep.inputs['Vector'])
    zf = pt.node(nt, 'ShaderNodeMapRange', (-800, -250))
    zf.inputs['To Min'].default_value, zf.inputs['To Max'].default_value = 1.0, 0.25
    nt.links.new(sep.outputs['Z'], zf.inputs['Value'])
    pp = pt.node(nt, 'ShaderNodeMath', (-1000, -450))
    pp.operation = 'PINGPONG'
    pp.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs['X'], pp.inputs[0])
    ed = pt.node(nt, 'ShaderNodeMapRange', (-800, -450))
    ed.inputs['From Min'].default_value, ed.inputs['From Max'].default_value = 0.0, 0.3
    nt.links.new(pp.outputs['Value'], ed.inputs['Value'])
    th = pt.node(nt, 'ShaderNodeMapRange', (-800, 0))
    th.inputs['From Min'].default_value, th.inputs['From Max'].default_value = 0.42, 0.68
    nt.links.new(ns.outputs['Fac'], th.inputs['Value'])
    m1 = pt.node(nt, 'ShaderNodeMath', (-600, -100))
    m1.operation = 'MULTIPLY'
    nt.links.new(th.outputs['Result'], m1.inputs[0])
    nt.links.new(zf.outputs['Result'], m1.inputs[1])
    m2 = pt.node(nt, 'ShaderNodeMath', (-450, -150))
    m2.operation = 'MULTIPLY'
    nt.links.new(m1.outputs['Value'], m2.inputs[0])
    nt.links.new(ed.outputs['Result'], m2.inputs[1])
    m3 = pt.node(nt, 'ShaderNodeMath', (-300, -150))
    m3.operation = 'MULTIPLY'
    m3.inputs[1].default_value = density
    nt.links.new(m2.outputs['Value'], m3.inputs[0])
    pv = pt.node(nt, 'ShaderNodeVolumePrincipled', (0, 0))
    pv.inputs['Color'].default_value = pt.hex_lin('#5A4C44')
    pv.inputs['Anisotropy'].default_value = 0.25
    nt.links.new(m3.outputs['Value'], pv.inputs['Density'])
    nt.links.new(pv.outputs['Volume'], out.inputs['Volume'])
    return m


def vol_box(name, x0, x1, y0, y1, z0, z1, mat):
    o = ft.box(name, x0, x1, y0, y1, z0, z1, mat, bevel=0)
    o.visible_shadow = True
    return o


def animate_fire(objs, f):
    """advance the fire noise for frame f: W evolves (the flame shapes change) and the field scrolls UP (heat rises)."""
    for o in objs:
        nt = o.material_slots[0].material.node_tree
        nt.nodes['FireNoise'].inputs['W'].default_value = o['seed'] * 3.1 + f * 0.07
        nt.nodes['FireMap'].inputs['Location'].default_value = (0, 0, -f * 0.03)


def build(preview):
    kit.init()
    fp.world('qwantani_night_puresky_4k.hdr', 30.0, 0.35)
    fk.HAZE.update(col='#3A1A10', d0=30, d1=900.0, amt=0.6)
    stone = fwc.limestone('SolStone', 13.0)                  # soot streaks high on the walls
    ft.herodian_blocks(stone, 1.7, 0.85, 0.06, 0.012, 0.5, 0.12)   # dressed, costly hewn stones (1 Kings 5:17; 7:9)
    m = ft.mats()
    cedar = m['wood']
    br = bronze()
    glow = emit('FireGlow', '#FF5A12', 1.8)          # fire light must stay ORANGE (6 still clipped to white in AgX)
    fire_win = emit('FireWindow', '#FF7424', 2.6)
    box = ft.box
    L, Wd, H = 60 * C_, 20 * C_, 30 * C_           # the house (front at y = 0, facing −Y = east = camera side)
    # platform (the Temple hill, dressed stone) and the inner court paving
    box('sol_platform', -60, 60, -70, 70, -4, 0.0, stone, bevel=0.05)
    box('sol_pave', -40, 40, -40, 50, 0.0, 0.05, m['pave'], bevel=0)
    # the house + porch
    box('sol_house', -Wd / 2, Wd / 2, 0, L, 0, H, stone, bevel=0.06)
    # the porch is a real room you can see INTO (v2 preview: a flat glowing panel): front wall with the doorway, side walls,
    # roof; at its back the house's own doorway with the fire inside the Holy Place
    P0, t_ = -10 * C_, 1.0
    box('sol_porch_l', -Wd / 2, -2.6, P0, P0 + t_, 0, H, stone, bevel=0.0)
    box('sol_porch_r', 2.6, Wd / 2, P0, P0 + t_, 0, H, stone, bevel=0.0)
    box('sol_porch_top', -2.6, 2.6, P0, P0 + t_, 10.5, H, stone, bevel=0.0)
    box('sol_porch_sl', -Wd / 2, -Wd / 2 + t_, P0 + t_, 0, 0, H - 1.2, stone, bevel=0.06)
    box('sol_porch_sr', Wd / 2 - t_, Wd / 2, P0 + t_, 0, 0, H - 1.2, stone, bevel=0.06)
    box('sol_porch_roof', -Wd / 2, Wd / 2, P0 + t_, 0, H - 1.2, H, stone, bevel=0.06)
    box('sol_porch_floor', -Wd / 2, Wd / 2, P0, 0, 0, 1.6, stone, bevel=0.03)
    box('sol_inner_door', -2.2, 2.2, -0.06, 0.0, 1.6, 9.0, emit('InnerFire', '#E2480C', 1.4), bevel=0)    # fire seen through the inner door
    for k, d in enumerate((0.7, 0.35)):
        box(f'sol_ijamb{k}a', -2.2 - d, -2.2, -0.2 - 0.1 * k, 0.0, 1.6, 9.0 + d, stone, bevel=0.03)
        box(f'sol_ijamb{k}b', 2.2, 2.2 + d, -0.2 - 0.1 * k, 0.0, 1.6, 9.0 + d, stone, bevel=0.03)
        box(f'sol_ilintel{k}', -2.2 - d, 2.2 + d, -0.2 - 0.1 * k, 0.0, 9.0, 9.0 + d, stone, bevel=0.03)
    for j, (x, y, z, e) in enumerate(((0, -1.5, 4.0, 9000), (-2.5, -3.0, 2.5, 3000), (2.8, -2.6, 6.0, 3000))):
        ld = bpy.data.lights.new(f'porchfire{j}', 'POINT')          # the porch lit from inside by the burning house
        ld.energy, ld.color, ld.shadow_soft_size = e, pt.kelvin_rgb(1600), 1.2
        lo = bpy.data.objects.new(f'porchfire{j}', ld)
        kit.COL.objects.link(lo)
        lo.location = (x, y, z)
    # the doorway frame (stepped jambs + lintel), a plinth round the base, a cornice at the top, 10 steps up to the porch
    for k, d in enumerate((0.9, 0.45)):
        box(f'sol_jamb{k}a', -2.6 - d, -2.6, -10 * C_ - 0.25 - 0.15 * k, -10 * C_ + 0.1, 0.6, 10.5 + d, stone, bevel=0.04)
        box(f'sol_jamb{k}b', 2.6, 2.6 + d, -10 * C_ - 0.25 - 0.15 * k, -10 * C_ + 0.1, 0.6, 10.5 + d, stone, bevel=0.04)
        box(f'sol_lintel{k}', -2.6 - d, 2.6 + d, -10 * C_ - 0.25 - 0.15 * k, -10 * C_ + 0.1, 10.5, 10.5 + d, stone, bevel=0.04)
    # the doors of cypress carved with cherubim and palm trees, overlaid with gold (1 Kings 6:32–35) — thrown open, fire behind
    for sx in (-1, 1):
        dr = box(f'sol_door{sx}', 0, 2.5, -0.12, 0.0, 1.65, 10.3, m['gold'], bevel=0.02)
        dr.location = (sx * 2.6, -10 * C_ - 0.3, 0)
        dr.rotation_euler.z = math.radians(-115 if sx < 0 else -65)      # both leaves forced OPEN outward, catching the firelight
    box('sol_plinth', -Wd / 2 - 0.45, Wd / 2 + 0.45, -10 * C_ - 0.45, L + 0.45, 0, 1.1, stone, bevel=0.08)
    box('sol_cornice', -Wd / 2 - 0.6, Wd / 2 + 0.6, -10 * C_ - 0.6, L + 0.6, H - 0.9, H - 0.2, stone, bevel=0.08)
    for k in range(10):
        box(f'sol_step{k}', -6.5, 6.5, -10 * C_ - 0.5 - (10 - k) * 0.42, -10 * C_ - 0.5, -0.2 + k * 0.18, -0.2 + (k + 1) * 0.18, stone, bevel=0.02)
    # side chambers: three storeys, each wider than the one below (rebated walls), windows glowing with fire
    for k, w in enumerate((5, 6, 7)):
        z0 = 0.4 + k * 5 * C_ + 0.1
        z1 = z0 + 5 * C_
        for sx in (-1, 1):
            xa, xb = sorted((sx * Wd / 2, sx * (Wd / 2 + w * C_ + 1.0)))
            box(f'sol_side{k}{sx}', xa, xb, 0.5, L - 0.5, z0, z1, stone, bevel=0.04)
            box(f'sol_ledge{k}{sx}', xa - 0.25, xb + 0.25, 0.25, L - 0.25, z1 - 0.35, z1, stone, bevel=0.04)     # rebate ledge (6:6)
            for j in range(9):
                yy = 2.2 + j * (L - 4.4) / 8
                xw = sx * (Wd / 2 + w * C_ + 1.0) + sx * 0.02
                box(f'sol_win{k}{sx}{j}', xw - 0.05, xw + 0.05, yy - 0.35, yy + 0.35, z0 + 0.8, z0 + 1.8, fire_win, bevel=0)
    # clerestory windows of the house ("windows of narrow lights", 1 Kings 6:4)
    for sx in (-1, 1):
        for j in range(10):
            yy = 2 + j * (L - 4) / 9
            box(f'sol_clere{sx}{j}', sx * Wd / 2 - 0.05, sx * Wd / 2 + 0.05, yy - 0.3, yy + 0.3, H - 3.2, H - 1.4, fire_win, bevel=0)
    # the cedar roof beams burning through: dark beams + glowing gaps
    for j in range(16):
        yy = 0.5 + j * L / 16
        box(f'sol_beam{j}', -Wd / 2 - 0.3, Wd / 2 + 0.3, yy, yy + 0.9, H, H + 0.6, cedar if j % 3 else glow, bevel=0.03)
    # Jachin (south, left as we face west... here x<0 = south) and Boaz: 18 cubits shaft, 12 cubits round, 5-cubit capitals
    r = 12 * C_ / (2 * math.pi)
    hs, hc = 18 * C_, 5 * C_
    shaft_prof = [(0, 0), (r * 1.25, 0), (r * 1.25, 0.25), (r * 1.12, 0.4), (r * 1.04, 0.52), (r, 0.7), (r * 0.985, hs * 0.6),
                  (r, hs - 0.25), (r * 1.08, hs - 0.15), (r * 1.08, hs), (0, hs)]
    cap_prof = [(0, 0), (r * 1.02, 0), (r * 1.1, 0.12), (r * 1.18, 0.35), (r * 1.33, 0.7), (r * 1.38, 1.0), (r * 1.33, 1.3),
                (r * 1.18, 1.5), (r * 1.1, 1.62), (r * 1.16, 1.72), (r * 1.32, 1.9), (r * 1.44, 2.08), (r * 1.4, hc), (0, hc)]
    net = bronze_net()
    for name, xc in (('Jachin', -3.6), ('Boaz', 3.6)):
        yc = -10 * C_ - 2.2
        for part, prof, z0, mat in (('shaft', shaft_prof, 0.0, br), ('cap', cap_prof, hs, net)):
            o = bpy.data.objects.new(f'{name}_{part}', ft.lathe_mesh(f'sol_{part}', prof, 48))
            kit.COL.objects.link(o)
            o.location = (xc, yc, z0)
            if not o.data.materials:
                o.data.materials.append(mat)
        for row, zz in enumerate((hs + 0.62, hs + 1.36)):          # two rows of pomegranates round the bowl (7:20, 42)
            for i in range(44):
                a = (i + 0.5 * row) / 44 * 6.283
                rr = r * (1.37 if row == 0 else 1.36) + 0.06
                bpy.ops.mesh.primitive_uv_sphere_add(radius=0.105, segments=12, ring_count=8,
                                                     location=(xc + math.cos(a) * rr, yc + math.sin(a) * rr, zz))
                pg = bpy.context.active_object
                pg.scale.z = 0.88
                pg.data.materials.append(br)
                bpy.ops.mesh.primitive_cone_add(vertices=6, radius1=0.04, radius2=0.055, depth=0.06,
                                                location=(xc + math.cos(a) * (rr + 0.02), yc + math.sin(a) * (rr + 0.02), zz - 0.1))
                bpy.context.active_object.data.materials.append(br)        # the crown (calyx) of each pomegranate
    # the bronze altar (20 × 20 × 10 cubits, 2 Chron 4:1) and the bronze Sea on twelve oxen (here: a great basin on a plinth)
    box('sol_altar', -5.2 - 0, 5.2, -40, -29.6, 0, 10 * C_, br, bevel=0.05)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=5 * C_, depth=5 * C_, location=(16, -22, 1.5 + 2.6 / 2))
    sea = bpy.context.active_object
    sea.data.materials.append(br)
    box('sol_sea_base', 13, 19, -25, -19, 0, 1.5, br, bevel=0.03)
    # the court wall: three courses of hewn stone and a course of cedar (1 Kings 6:36)
    for (a, b, c, d) in ((-40, -40, 40, -39), (-40, 49, 40, 50), (-40, -40, -39, 50), (39, -40, 40, 50)):
        box('court_wall', min(a, c), max(a, c), min(b, d), max(b, d), 0, 2.6, stone, bevel=0.03)
        box('court_cedar', min(a, c), max(a, c), min(b, d), max(b, d), 2.6, 3.1, cedar, bevel=0.02)
    # FIRE: volumes along the burning cedar roof and the side-chamber roofs (rendered as their own animated layer,
    # `--fire`); SMOKE: one big billowing column lit from below (in the plate)
    fires = []
    for k, (x0, x1, y0, y1, z0, z1, st) in enumerate(((-Wd / 2 - 1, Wd / 2 + 1, -10 * C_, L + 1, H + 0.4, H + 17, 2.8),       # base ON the roof (v1 started inside it)
                                                       (-Wd / 2 - 7.5, -Wd / 2 - 1.0, 2, L - 2, 3 * 5 * C_ + 0.6, 3 * 5 * C_ + 9, 3.0),
                                                       (Wd / 2 + 1.0, Wd / 2 + 7.5, 2, L - 2, 3 * 5 * C_ + 0.6, 3 * 5 * C_ + 9, 3.0))):
        fo = vol_box(f'fire_vol{k}', x0, x1, y0, y1, z0, z1, fire_volume_mat(f'FireVol{k}', k + 1, st, (1.0, (y1 - y0) / (x1 - x0) * 0.6, 1.0)))
        fo['seed'] = k + 1
        fires.append(fo)
    smoke = vol_box('smoke_vol', -110, 110, -18, 260, H + 4, H + 120, smoke_volume_mat('SmokeVol', 0.4))   # the sky is SMOKE (2 Kings 25:9)
    debris(glow, cedar)
    sc = kit.SC
    sc.cycles.volume_step_rate = 1.5
    sc.cycles.volume_max_steps = 256
    # fire light: warm point lights inside + above the roof
    for j, (x, y, z, e) in enumerate(((0, 8, 6, 40000), (0, 22, 10, 50000), (-9, 15, 6, 15000), (9, 15, 6, 15000), (0, 15, H + 6, 90000), (0, -8, 4, 12000))):
        ld = bpy.data.lights.new(f'fire{j}', 'POINT')
        ld.energy = e
        ld.color = pt.kelvin_rgb(1700)
        ld.shadow_soft_size = 2.5
        lo = bpy.data.objects.new(f'fire{j}', ld)
        kit.COL.objects.link(lo)
        lo.location = (x, y, z)
    # Jerusalem around on the hill: houses (dark, some burning windows)
    rng2 = random.Random(9)
    for k in range(260):
        x, y = rng2.uniform(-260, 260), rng2.uniform(-60, 420)
        if -70 < x < 70 and -75 < y < 75:
            continue
        w, d, h = rng2.uniform(6, 14), rng2.uniform(6, 12), rng2.uniform(4, 8)
        zg = -6 - 0.02 * abs(x) + (0.04 * (y - 70) if y > 70 else -0.12 * (-y + 70) * 0.3)
        box('house', x - w / 2, x + w / 2, y - d / 2, y + d / 2, zg - 4, zg + h, m['plaster'], bevel=0)
        if rng2.random() < 0.25:
            box('hwin', x - 0.5, x + 0.5, y - d / 2 - 0.05, y - d / 2, zg + h * 0.4, zg + h * 0.4 + 1.1, fire_win, bevel=0)
    # the city wall in front (broken by the siege)
    for k in range(18):
        x0 = -120 + k * 14
        if 4 <= k <= 6:
            continue
        box('citywall', x0, x0 + 13.6, -150, -146, -14, 4 + (k % 3) * 1.2, stone, bevel=0.1)
    fk.haze_all()
    # inside the court, low 3/4 view: the house fills the frame (v1 stood outside behind the court wall — a box in a void)
    cam = fk.camera('CAM_solomon', (-15.0, -31.0, 1.7), (0.5, 4.0, 14.0), lens=30, fstop=5.6, focus=(0, -7, 8))
    fp.anchors('solomon', cam, {'porch': (0, -10 * C_, 0), 'roof': (0, 15, H), 'jachin': (-3.6, -7.4, 9.4), 'boaz': (3.6, -7.4, 9.4)})
    if kit.flag('--fire'):
        # the animated flame layer: everything else held out (or hidden: smoke), RGBA at half size, a 2 s loopable run
        for o in sc.objects:
            if o.type == 'MESH' and o not in fires:
                if o is smoke:
                    o.hide_render = True
                else:
                    o.is_holdout = True
        kit.render_setup((1080, 1920), int(kit.arg('--samples', 16)), False)
        sc.render.resolution_percentage = 50
        # fire = LIGHT over BLACK (screen-blended in Remotion). A transparent PNG un-premultiplies thin glowing volume
        # (alpha ≈ 0.05) and blows it to white — v2 test 2 looked like pink steam because of that.
        sc.render.film_transparent = False
        for n in sc.world.node_tree.nodes:
            if n.type == 'BACKGROUND':
                n.inputs['Strength'].default_value = 0.0
        sc.view_settings.view_transform = 'AgX'
        sc.view_settings.look = 'AgX - Medium High Contrast'
        out = kit.ROOT / 'public' / 'figtree' / 's12'
        out.mkdir(parents=True, exist_ok=True)
        for f in range(1, int(kit.arg('--frames', 60)) + 1):
            if '--skip-existing' in sys.argv and (out / f'{f:04d}.png').exists():
                continue
            animate_fire(fires, f)
            pt.render_still(out / f'{f:04d}.png', cam)
            print('fire frame', f, flush=True)
        return
    for o in fires:
        o.hide_render = True                       # the plate has the glow + smoke; the flames are the animated layer
    fp.render('solomon', cam, 24 if preview else 64, preview)


if __name__ == '__main__':
    build(kit.flag('--preview'))
