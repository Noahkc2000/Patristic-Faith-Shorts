"""Toon look for the channel (INTERIORS_AND_3D.md §1 Path A, §4–§6).

Flat cel shading: Diffuse → Shader-to-RGB → 4 hard value steps (deep shadow / shadow / mid / light) × the base colour, tinted a
little by the light's colour (warm candle vs cool window), output as Emission so the palette colours come out exactly
(view transform Standard). Ink outlines with Freestyle. Glowing things (flames, windows, lampadas) are pure emission + bloom.
"""
import bpy

INK = (0.105, 0.086, 0.067)  # #1B1611


def srgb(h):
    """'#RRGGBB' -> linear RGBA (Blender colour inputs are linear)."""
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, 1.0)


def setup_scene(res=(1080, 1920), fps=30, frames=1, preview=False):
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 50 if preview else 100
    sc.render.fps = fps
    sc.frame_start, sc.frame_end = 1, frames
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    ee = sc.eevee
    ee.taa_render_samples = 8 if preview else 16
    ee.use_gtao = True                       # ambient occlusion: darker corners, under tables, inside arches
    ee.gtao_distance = 1.2
    ee.use_bloom = True                      # soft glow around flames, windows, lampadas
    ee.bloom_threshold = 0.95
    ee.bloom_intensity = 0.06
    ee.use_soft_shadows = True
    ee.shadow_cube_size = '1024'
    ee.shadow_cascade_size = '2048'
    world = bpy.data.worlds.new('world') if not sc.world else sc.world
    sc.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.0
    return sc


def _patch_freestyle_border_bug():
    """Blender 4.0 Freestyle crashes on a BORDER edge that is an FEdgeSmooth (no .normal_left) — skip the flip for those."""
    try:
        import parameter_editor as pe
    except Exception:
        try:
            from freestyle.modules import parameter_editor as pe   # noqa
        except Exception:
            return
    orig = pe.ThicknessModifierMixIn.set_thickness
    if getattr(orig, '_patched', False):
        return
    def safe(self, sv, outer, inner):
        try:
            return orig(self, sv, outer, inner)
        except AttributeError:
            sv.attribute.thickness = (outer, inner)
    safe._patched = True
    pe.ThicknessModifierMixIn.set_thickness = safe


def outlines(thickness=3.0, crease=140):
    _patch_freestyle_border_bug()
    """Freestyle ink lines (background objects use thinner lines than the ~8 px character outlines)."""
    sc = bpy.context.scene
    sc.render.use_freestyle = True
    sc.render.line_thickness_mode = 'ABSOLUTE'
    for vl in sc.view_layers:
        vl.use_freestyle = True
        fs = vl.freestyle_settings
        fs.crease_angle = crease * 3.14159 / 180
        fs.use_culling = True          # skip edges outside the frame (big speed-up for wide sets)
        ls = fs.linesets[0] if fs.linesets else fs.linesets.new('ink')
        ls.select_by_visibility = True
        ls.select_by_edge_types = True
        ls.select_silhouette = ls.select_border = ls.select_crease = True
        ls.select_by_collection = True
        if 'NOLINE' in bpy.data.collections:
            ls.collection = bpy.data.collections['NOLINE']
            ls.collection_negation = 'EXCLUSIVE'
        if ls.linestyle is None:
            ls.linestyle = bpy.data.linestyles.new('ink')
        ls.linestyle.thickness = thickness
        ls.linestyle.color = INK


_cache = {}


def toon(name, color, *, steps=(0.30, 0.52, 0.78, 1.0), cuts=(0.035, 0.13, 0.4), tint=0.35, tex=None, interp='EASE'):
    """A cel-shaded material. color = '#hex' (or None if tex given). tex = callable(nodes, links) -> colour socket
    (e.g. a checker floor or stone courses). steps = value of each band, cuts = lighting thresholds between bands."""
    key = (name, color, steps, cuts, tint, interp)
    if key in _cache:
        return _cache[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    dif = N.new('ShaderNodeBsdfDiffuse')
    dif.inputs['Color'].default_value = (1, 1, 1, 1)
    s2r = N.new('ShaderNodeShaderToRGB')
    L.new(dif.outputs[0], s2r.inputs[0])
    bw = N.new('ShaderNodeRGBToBW')
    L.new(s2r.outputs['Color'], bw.inputs[0])
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = interp   # EASE: flat faces stay flat, but light pools fade softly (no hard rings)
    el = ramp.color_ramp.elements
    el[0].position, el[0].color = 0.0, (steps[0],) * 3 + (1,)
    el[1].position, el[1].color = cuts[0], (steps[1],) * 3 + (1,)
    for c, v in zip(cuts[1:], steps[2:]):
        e = el.new(c)
        e.color = (v,) * 3 + (1,)
    L.new(bw.outputs[0], ramp.inputs[0])
    # light colour (chroma = lit colour / its brightness), mixed in gently: warm candle pools, cool window light
    div = N.new('ShaderNodeVectorMath'); div.operation = 'DIVIDE'
    mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = 0.002
    L.new(bw.outputs[0], mx.inputs[0])
    L.new(s2r.outputs['Color'], div.inputs[0])
    L.new(mx.outputs[0], div.inputs[1])
    clampc = N.new('ShaderNodeMix'); clampc.data_type = 'RGBA'; clampc.inputs['Factor'].default_value = tint
    clampc.inputs[6].default_value = (1, 1, 1, 1)
    L.new(div.outputs[0], clampc.inputs[7])
    base = N.new('ShaderNodeRGB')
    if tex is None:
        base.outputs[0].default_value = srgb(color)
        base_sock = base.outputs[0]
    else:
        base_sock = tex(N, L)
    m1 = N.new('ShaderNodeMix'); m1.data_type = 'RGBA'; m1.blend_type = 'MULTIPLY'; m1.inputs['Factor'].default_value = 1
    L.new(base_sock, m1.inputs[6]); L.new(ramp.outputs[0], m1.inputs[7])
    m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs['Factor'].default_value = 1
    L.new(m1.outputs[2], m2.inputs[6]); L.new(clampc.outputs[2], m2.inputs[7])
    em = N.new('ShaderNodeEmission')
    L.new(m2.outputs[2], em.inputs[0])
    L.new(em.outputs[0], out.inputs[0])
    _cache[key] = m
    return m


def glow(name, color, strength=1.0):
    """Self-lit material (flames, lit windows, lampada glass, gold glints): unaffected by the scene light."""
    key = ('glow', name, color, strength)
    if key in _cache:
        return _cache[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    N = m.node_tree.nodes
    N.clear()
    em = N.new('ShaderNodeEmission')
    em.inputs[0].default_value = srgb(color)
    em.inputs[1].default_value = strength
    out = N.new('ShaderNodeOutputMaterial')
    m.node_tree.links.new(em.outputs[0], out.inputs[0])
    _cache[key] = m
    return m


def checker_tex(c1, c2, scale_m=1.0):
    """Marble floor tiles in perspective (object coords: tile = scale_m metres)."""
    def f(N, L):
        tc = N.new('ShaderNodeTexCoord')
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / scale_m, 1 / scale_m, 1 / scale_m)
        ck = N.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 1.0
        ck.inputs['Color1'].default_value = srgb(c1); ck.inputs['Color2'].default_value = srgb(c2)
        L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], ck.inputs[0])
        return ck.outputs['Color']
    return f


def stone_tex(base, mortar, block=(0.6, 0.3), floor=False):
    """Stone courses: a base colour with sparse darker mortar lines (§6). Walls use (x + y, z) so the courses run
    horizontally on any wall orientation; floors (floor=True) use (x, y)."""
    def f(N, L):
        tc = N.new('ShaderNodeTexCoord')
        if not floor:
            sep = N.new('ShaderNodeSeparateXYZ'); add = N.new('ShaderNodeMath'); add.operation = 'ADD'
            comb = N.new('ShaderNodeCombineXYZ')
            L.new(tc.outputs['Object'], sep.inputs[0]); L.new(sep.outputs['X'], add.inputs[0]); L.new(sep.outputs['Y'], add.inputs[1])
            L.new(add.outputs[0], comb.inputs['X']); L.new(sep.outputs['Z'], comb.inputs['Y'])
        br = N.new('ShaderNodeTexBrick')
        br.inputs['Color1'].default_value = srgb(base)
        br.inputs['Color2'].default_value = srgb(base)
        br.inputs['Mortar'].default_value = srgb(mortar)
        br.inputs['Scale'].default_value = 1.0
        br.inputs['Mortar Size'].default_value = 0.012
        br.inputs['Brick Width'].default_value = block[0]
        br.inputs['Row Height'].default_value = block[1]
        L.new(tc.outputs['Object'] if floor else comb.outputs[0], br.inputs[0])
        return br.outputs['Color']
    return f


def plank_tex(base, gap, width=0.22, axis='x'):
    """Wooden planks: base colour with darker gaps between planks (§6)."""
    def f(N, L):
        tc = N.new('ShaderNodeTexCoord')
        br = N.new('ShaderNodeTexBrick')
        br.inputs['Color1'].default_value = srgb(base)
        br.inputs['Color2'].default_value = srgb(base)
        br.inputs['Mortar'].default_value = srgb(gap)
        br.inputs['Mortar Size'].default_value = 0.008
        br.inputs['Brick Width'].default_value = 2.4
        br.inputs['Row Height'].default_value = width
        br.offset = 0.37
        sep = N.new('ShaderNodeSeparateXYZ'); comb = N.new('ShaderNodeCombineXYZ')
        L.new(tc.outputs['Object'], sep.inputs[0])
        if axis == 'x':
            L.new(sep.outputs['Y'], comb.inputs['X']); L.new(sep.outputs['X'], comb.inputs['Y'])
        else:
            L.new(sep.outputs['X'], comb.inputs['X']); L.new(sep.outputs['Y'], comb.inputs['Y'])
        L.new(sep.outputs['Z'], comb.inputs['Z'])
        L.new(comb.outputs[0], br.inputs[0])
        return br.outputs['Color']
    return f
