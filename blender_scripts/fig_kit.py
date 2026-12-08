"""FIG TREE v2 (Christian channel) — realistic 3D kit for Judean landscapes, trees and Herodian stone.

Plain English: tools to build the Holy Land in Blender the way it really looks (references in src/lore/03 + the Holyland
Model photos): terraced limestone hills, dry-stone walls, olive groves (gnarled trunks, silver-green crowns), Mediterranean
cypresses (tall dark flames), fig trees (smooth grey bark, big lobed leaves), spring grass with red anemones and yellow
daisies, scattered limestone rocks — every tree generated from its own seed so NO two trees are copies.
Distance haze ("atmospheric perspective") is added to every material so far hills turn pale blue-grey like real air.

Rules (CLAUDE.md Blender rules): Cycles + OIDN + AgX, HDRI world through a Mapping node, imported Poly Haven models for
rocks/grass/props, smooth shading + small angle bevels, depth of field on every camera, Bezier keys, test frame first.
"""
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import stickman_set_kit as kit  # noqa: E402  (init, tex_mat, imp, hdri_world, sun, render_setup …)
import bpy  # noqa: E402
import bmesh  # noqa: E402
import mathutils  # noqa: E402
from mathutils import Vector, noise  # noqa: E402

pt = kit.pt
AS = kit.AS
LEAF = AS / 'textures' / 'leaves'
HAZE = {'col': '#B9C6CF', 'd0': 30.0, 'd1': 2600.0, 'amt': 0.82, 'pow': 0.75}


def V(*a):
    return Vector(a)


# ───────────────────────── materials ─────────────────────────
def add_haze(m, col=None, d0=None, d1=None, amt=None):
    """Atmospheric perspective: mix the surface toward the sky/haze colour with view distance (cheap, no volumes)."""
    if not m or not m.use_nodes:
        return m
    nt = m.node_tree
    out = next((n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL'), None)
    if not out or not out.inputs['Surface'].is_linked:
        return m
    src = out.inputs['Surface'].links[0].from_socket
    cam = pt.node(nt, 'ShaderNodeCameraData', (out.location.x - 600, out.location.y - 300))
    mr = pt.node(nt, 'ShaderNodeMapRange', (out.location.x - 400, out.location.y - 300))
    mr.inputs['From Min'].default_value = d0 if d0 is not None else HAZE['d0']
    mr.inputs['From Max'].default_value = d1 if d1 is not None else HAZE['d1']
    pw = pt.node(nt, 'ShaderNodeMath', (out.location.x - 250, out.location.y - 300))
    pw.operation = 'POWER'
    pw.inputs[1].default_value = HAZE['pow']
    mul = pt.node(nt, 'ShaderNodeMath', (out.location.x - 120, out.location.y - 300))
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = amt if amt is not None else HAZE['amt']
    em = pt.node(nt, 'ShaderNodeEmission', (out.location.x - 250, out.location.y - 500))
    em.inputs['Color'].default_value = pt.hex_lin(col or HAZE['col'])
    em.inputs['Strength'].default_value = HAZE.get('strength', 1.0)
    mx = pt.node(nt, 'ShaderNodeMixShader', (out.location.x - 60, out.location.y))
    nt.links.new(cam.outputs['View Distance'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], pw.inputs[0])
    nt.links.new(pw.outputs['Value'], mul.inputs[0])
    nt.links.new(mul.outputs['Value'], mx.inputs['Fac'])
    nt.links.new(src, mx.inputs[1])
    nt.links.new(em.outputs['Emission'], mx.inputs[2])
    nt.links.new(mx.outputs['Shader'], out.inputs['Surface'])
    return m


def haze_all():
    for m in bpy.data.materials:
        if m.get('hazed') or m.get('nohaze'):
            continue
        add_haze(m)
        m['hazed'] = 1


def leaf_mat(name, png, translucent=0.35, rough=0.55, sheen_dark=1.0, tint=None):
    """Alpha-cut leaf card with backlight translucency (sunlight glows through fig leaves)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = pt.node(nt, 'ShaderNodeOutputMaterial', (600, 0))
    tex = pt.node(nt, 'ShaderNodeTexImage', (-600, 0))
    tex.image = bpy.data.images.load(str(png), check_existing=True)
    tex.interpolation = 'Cubic'
    col = tex.outputs['Color']
    if tint:
        mx = pt.node(nt, 'ShaderNodeMix', (-350, 150))
        mx.data_type = 'RGBA'
        mx.blend_type = 'MULTIPLY'
        mx.inputs['Factor'].default_value = 1.0
        nt.links.new(col, mx.inputs['A'])
        mx.inputs['B'].default_value = pt.hex_lin(tint)
        col = mx.outputs['Result']
    # random per-object hue/value jitter so a canopy is never one flat colour
    oi = pt.node(nt, 'ShaderNodeObjectInfo', (-600, 300))
    hsv = pt.node(nt, 'ShaderNodeHueSaturation', (-150, 150))
    jit = pt.node(nt, 'ShaderNodeMapRange', (-350, 350))
    jit.inputs['To Min'].default_value = 0.82
    jit.inputs['To Max'].default_value = 1.12
    nt.links.new(oi.outputs['Random'], jit.inputs['Value'])
    nt.links.new(jit.outputs['Result'], hsv.inputs['Value'])
    nt.links.new(col, hsv.inputs['Color'])
    col = hsv.outputs['Color']
    b = pt.node(nt, 'ShaderNodeBsdfPrincipled', (100, 150))
    nt.links.new(col, b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = rough
    tr = pt.node(nt, 'ShaderNodeBsdfTranslucent', (100, -150))
    nt.links.new(col, tr.inputs['Color'])
    ms = pt.node(nt, 'ShaderNodeMixShader', (300, 0))
    ms.inputs['Fac'].default_value = translucent
    nt.links.new(b.outputs['BSDF'], ms.inputs[1])
    nt.links.new(tr.outputs['BSDF'], ms.inputs[2])
    tp = pt.node(nt, 'ShaderNodeBsdfTransparent', (300, -250))
    ma = pt.node(nt, 'ShaderNodeMixShader', (450, 0))
    nt.links.new(tex.outputs['Alpha'], ma.inputs['Fac'])
    nt.links.new(tp.outputs['BSDF'], ma.inputs[1])
    nt.links.new(ms.outputs['Shader'], ma.inputs[2])
    nt.links.new(ma.outputs['Shader'], out.inputs['Surface'])
    m.blend_method = 'HASHED' if hasattr(m, 'blend_method') else None
    return m


def bark_mat(name, tex, tint=None, tint_amt=0.0, scale=1.5, paint=None, paint_amt=0.0):
    return kit.tex_mat(name, tex, scale=scale, tint=tint, tint_amt=tint_amt, paint=paint, paint_amt=paint_amt, nor=1.2)


# ───────────────────────── trees ─────────────────────────
TREES = {
    #            trunk h   splits  depth  len0  rad0   spread  up    droop  leafSize  leavesPerTip  cards
    'fig':     dict(trunk=0.18, stemUp=0.5, stems=(4, 5), depth=4, len0=1.5, rad0=0.15, spread=55, up=0.06, droop=0.04, leaf=0.26, per=2.3, cards='fig', lspread=0.26, lwidth=1.0, attach=True),   # per = leaves per NODE (attached, 2026-12-08)
    'olive':   dict(trunk=0.75, stemUp=0.15, stems=(3, 5), depth=4, len0=1.7, rad0=0.24, spread=62, up=0.14, droop=0.1, leaf=0.1, per=110, cards='olive', lspread=0.2, lwidth=0.42),
    'carob':   dict(trunk=1.5, stems=(3, 4), depth=4, len0=2.0, rad0=0.22, spread=52, up=0.15, droop=0.06, leaf=0.11, per=18, cards='olive'),
}


def _spline(cu, pts, radii):
    sp = cu.splines.new('POLY')
    sp.points.add(len(pts) - 1)
    for p, P, r in zip(sp.points, pts, radii):
        p.co = (P.x, P.y, P.z, 1)
        p.radius = r
    return sp


def tree(kind, loc, seed, scale=1.0, state='leaf', wither=0.0, fall=0.0, roots=0.0, mats=None, name=None, leaf_mult=1.0):
    """A unique tree from its seed. state: 'leaf' | 'wither' (wither 0..1 browns + droops leaves, fall 0..1 drops them) |
    'dead' (bare, cracked grey bark, a few shrivelled leaves). roots 0..1 = dried roots exposed above the ground
    (Mark 11:20 "withered away to its roots"). Returns (branch curve object, leaf mesh object or None, tip points)."""
    P = TREES[kind]
    rng = random.Random(f'{kind}{seed}')
    loc = Vector(loc)
    cu = bpy.data.curves.new(f'{name or kind}_br', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = 1.0
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    tips = []                      # (position, direction, twig radius)

    def grow(p, d, length, rad, depth):
        n = max(4, int(length / 0.18))
        pts, radii = [p.copy()], [rad]
        cur = p.copy()
        dd = d.normalized()
        for i in range(1, n + 1):
            f = i / n
            # sinuous growth: random bend + up-seeking (phototropism) + gravity droop on long thin limbs
            bend = Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 1))) * (0.22 if kind == 'olive' else 0.14)
            dd = (dd + bend + Vector((0, 0, P['up'])) * 0.3 - Vector((0, 0, P['droop'])) * f * depth * 0.4).normalized()
            cur = cur + dd * (length / n)
            pts.append(cur.copy())
            radii.append(rad * (1 - 0.55 * f) + 0.006)
        _spline(cu, pts, radii)
        if depth >= P['depth']:
            tips.append((cur.copy(), dd.copy(), radii[-1]))
            for k in range(2, len(pts) - 1, 2):    # leaves along the last shoots too
                tips.append((pts[k], dd.copy(), radii[k]))
            return
        kids = rng.randint(2, 3) if depth > 0 else rng.randint(*P['stems'])
        for k in range(kids):
            at = rng.uniform(0.55, 0.95) if depth > 0 else 1.0
            idx = max(1, min(len(pts) - 1, int(at * (len(pts) - 1))))
            base = pts[idx]
            # child direction: rotate away from the parent by `spread`, around a random azimuth
            az = rng.uniform(0, 2 * math.pi) + k * 2 * math.pi / kids
            sp = math.radians(P['spread'] * rng.uniform(0.7, 1.25))
            ax = dd.orthogonal().normalized()
            q = mathutils.Quaternion(dd, az) @ mathutils.Quaternion(ax, sp)
            nd = (q @ dd).normalized()
            if depth == 0:
                nd = (nd + Vector((0, 0, P.get('stemUp', 0.6)))).normalized()
            grow(base, nd, length * rng.uniform(0.62, 0.8), radii[idx] * rng.uniform(0.6, 0.75), depth + 1)

    # trunk (olive: short, thick, twisted; fig: multi-stemmed from near the ground)
    tp = [loc.copy()]
    tr = [P['rad0'] * 1.3]
    lean = Vector((rng.uniform(-0.15, 0.15), rng.uniform(-0.15, 0.15), 1)).normalized()
    nseg = 5
    for i in range(1, nseg + 1):
        tw = Vector((rng.gauss(0, 0.06), rng.gauss(0, 0.06), 0))
        tp.append(tp[-1] + (lean + tw) * (P['trunk'] / nseg))
        tr.append(P['rad0'] * (1.3 - 0.3 * i / nseg))
    _spline(cu, tp, tr)
    grow(tp[-1], lean, P['len0'], tr[-1] * 0.85, 0)
    # buttress flare + exposed roots
    nroot = 6 if roots > 0 else 4
    for k in range(nroot):
        az = k * 2 * math.pi / nroot + rng.uniform(-0.3, 0.3)
        d = Vector((math.cos(az), math.sin(az), 0))
        L = (0.35 + 0.9 * roots) * rng.uniform(0.7, 1.2)
        pts = [loc + V(0, 0, 0.25), loc + d * 0.18 + V(0, 0, 0.05 + 0.08 * roots), loc + d * (0.18 + L * 0.5) + V(0, 0, 0.02 + 0.06 * roots), loc + d * (0.18 + L) + V(0, 0, -0.05)]
        _spline(cu, pts, [P['rad0'] * 0.9, P['rad0'] * 0.55, P['rad0'] * 0.32, 0.01])
    # FIG (owner, 2026-12-08: "floating leaves off the tree … looks unrealistic"): real fig leaves grow ALTERNATELY along
    # short green shoots at the twig ends, each on its own 5–10 cm stalk — never in a cloud around the twig. So every twig
    # end gets 2–3 short leafy shoots (drawn as real curves), and leaves() attaches each blade to a NODE on one of them by a
    # petiole. Its own rng: the branches above stay exactly the same tree (same seed, same shape in every shot).
    leaf_at = tips
    if kind == 'fig':
        srng = random.Random(f'{kind}{seed}spurs')
        leaf_at = []
        for (p, d, r) in tips:
            for _s in range(srng.randint(3, 4)):
                az = srng.uniform(0, 2 * math.pi)
                ax = d.orthogonal().normalized()
                q = mathutils.Quaternion(d, az) @ mathutils.Quaternion(ax, math.radians(srng.uniform(18, 55)))
                sd = ((q @ d) + Vector((0, 0, 0.3))).normalized()
                L = srng.uniform(0.2, 0.4)
                npt = 4
                cur = p.copy()
                pts, rr = [cur.copy()], [max(0.006, r * 0.8)]
                for i in range(1, npt + 1):
                    sd = (sd + Vector((srng.gauss(0, 0.12), srng.gauss(0, 0.12), srng.gauss(0, 0.1) + 0.04))).normalized()
                    cur = cur + sd * (L / npt)
                    pts.append(cur.copy())
                    rr.append(max(0.004, rr[0] * (1 - 0.5 * i / npt)))
                    leaf_at.append((cur.copy(), sd.copy(), rr[-1]))
                _spline(cu, pts, rr)
    br = bpy.data.objects.new(f'{name or kind}_branches', cu)
    kit.COL.objects.link(br)
    if mats and 'bark' in mats:
        cu.materials.append(mats['bark'])
    br.scale = (scale, scale, scale)
    br.location = (0, 0, 0)
    # scale about the tree base
    br.data.transform(mathutils.Matrix.Translation(-loc))
    br.location = loc
    lv = None
    if state != 'dead' or leaf_mult > 0:
        lv = leaves(kind, leaf_at, rng, state, wither, fall, mats, name or kind, loc, scale, leaf_mult if state != 'dead' else 0.05 * leaf_mult)
    return br, lv, tips


def leaves(kind, tips, rng, state, wither, fall, mats, name, loc, scale, mult):
    P = TREES[kind]
    me = bpy.data.meshes.new(f'{name}_leaves')
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new()
    nvar = 4 if kind == 'fig' else 6
    for (p, d, r) in tips:
        n = int(P['per'] * mult * rng.uniform(0.6, 1.3))
        for k in range(n):
            if rng.random() < fall:
                continue
            s = P['leaf'] * rng.uniform(0.75, 1.25) * (0.85 if state == 'dead' else 1.0)
            droop = wither * 1.1 + (0.9 if state == 'dead' else 0)
            if P.get('attach'):
                # the blade hangs from a node of its shoot on a petiole: out from the shoot at 45–75°, around it at random
                az = rng.uniform(0, 2 * math.pi)
                ax = d.orthogonal().normalized()
                out = (mathutils.Quaternion(d, az) @ mathutils.Quaternion(ax, math.radians(rng.uniform(45, 75))) @ d).normalized()
                pet = rng.uniform(0.05, 0.09)
                node = p - loc
                c = node + out * pet
                # petiole: a thin green strip from the node into the blade's base (uv on the card's opaque midrib)
                side0 = out.cross(Vector((0, 0, 1)))
                side0 = (side0.normalized() if side0.length > 1e-4 else Vector((1, 0, 0))) * 0.004
                pv = [bm.verts.new(node - side0), bm.verts.new(node + side0), bm.verts.new(c + side0 + out * 0.01), bm.verts.new(c - side0 + out * 0.01)]
                pf = bm.faces.new(pv)
                pf.material_index = rng.randrange(nvar)
                for lp, uv in zip(pf.loops, [(0.49, 0.30), (0.51, 0.30), (0.51, 0.42), (0.49, 0.42)]):
                    lp[uvl].uv = uv
                # blade: faces the sky and a little outward, tip held out from the shoot and sagging slightly
                up = (Vector((0, 0, 1.0)) + out * 0.45 + Vector((rng.gauss(0, 0.22), rng.gauss(0, 0.22), 0))).normalized()
                fwd = (out + Vector((0, 0, -0.25))).normalized()
            else:
                spread = P.get('lspread', 0.25)
                c = p - loc + Vector((rng.gauss(0, spread), rng.gauss(0, spread), rng.gauss(0, spread * 0.7)))
                # orientation: face up/out toward the light, tilted; wither droops the blade down along the stalk
                up = (Vector((rng.gauss(0, 0.5), rng.gauss(0, 0.5), 1.0)) + (c.normalized() * 0.6 if c.length > 0 else Vector())).normalized()
                fwd = (Vector((rng.gauss(0, 1), rng.gauss(0, 1), rng.gauss(0, 0.3))) ).normalized()
            fwd = (fwd - up * fwd.dot(up)).normalized()
            fwd = (fwd * math.cos(droop) - up * math.sin(droop) * 0.9).normalized()
            side = fwd.cross(up).normalized()
            w = s * P.get('lwidth', 0.5)
            if state == 'dead' or wither > 0.5:
                w *= 1 - 0.45 * min(1, wither)      # shrivelled, curled leaves are narrower
            # a real blade is never flat: it CUPS across the midrib and SAGS toward the tip (more when withering) — a 3 × 3 grid
            cup = (0.18 + 0.5 * wither + (0.5 if state == 'dead' else 0)) * rng.uniform(0.6, 1.3)
            sag = (0.12 + 0.35 * wither) * rng.uniform(0.5, 1.4)
            twist = rng.uniform(-0.25, 0.25)
            G = 3 if kind == 'fig' else 1          # big fig blades curve; tiny olive leaves stay one quad (memory: groves)
            grid = []
            for iv in range(G + 1):
                v = iv / G
                row = []
                for iu in range(G + 1):
                    u = iu / G * 2 - 1
                    off = up * (cup * u * u * w * 0.3 - sag * v * v * s * 0.35 + twist * u * v * w * 0.3)
                    row.append(bm.verts.new(c + side * (u * w / 2) + fwd * (v * s) + off))
                grid.append(row)
            dry = state == 'dead' or rng.random() < wither
            mi = (nvar + rng.randrange(3)) if dry else rng.randrange(nvar)
            for iv in range(G):
                for iu in range(G):
                    f = bm.faces.new((grid[iv][iu], grid[iv][iu + 1], grid[iv + 1][iu + 1], grid[iv + 1][iu]))
                    f.material_index = mi
                    f.smooth = True
                    for lp, (du, dv) in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
                        lp[uvl].uv = ((iu + du) / G, (iv + dv) / G)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(f'{name}_leaves', me)
    kit.COL.objects.link(ob)
    for mm in mats['leaves']:
        me.materials.append(mm)
    for mm in mats['dry']:
        me.materials.append(mm)
    ob.location = loc
    ob.scale = (scale, scale, scale)
    ob.visible_shadow = True
    return ob


def tree_mats(kind):
    """bark + leaf-card materials (cached per kind)."""
    key = f'_mats_{kind}'
    if key in TREE_MAT_CACHE:
        return TREE_MAT_CACHE[key]
    if kind == 'fig':
        bark = bark_mat('Bark_Fig', 'bark_platanus', tint='#8C8A82', tint_amt=0.85, scale=1.2)   # smooth grey fig bark
        lv = [leaf_mat(f'FigLeaf{i}', LEAF / f'fig_{i}.png', 0.4) for i in range(4)]
        dry = [leaf_mat(f'FigDry{i}', LEAF / f'fig_{10 + i}.png', 0.2, rough=0.75) for i in range(3)]
    elif kind == 'dead_fig':
        bark = bark_mat('Bark_FigDead', 'bark_platanus', tint='#7A746A', tint_amt=0.9, scale=1.2)
        lv = [leaf_mat(f'FigDryA{i}', LEAF / f'fig_{10 + i % 3}.png', 0.15, rough=0.8) for i in range(4)]
        dry = [leaf_mat(f'FigDryB{i}', LEAF / f'fig_{10 + i}.png', 0.15, rough=0.8, tint='#8A7860') for i in range(3)]
    else:
        bark = bark_mat('Bark_Olive', 'bark_willow', tint='#B8B0A0', tint_amt=0.4, scale=1.0)       # grey, deeply furrowed
        lv = [leaf_mat(f'OliveLeaf{i}', LEAF / f'olive_{i}.png', 0.25, rough=0.45) for i in range(6)]
        dry = [leaf_mat(f'OliveDry{i}', LEAF / f'olive_{i}.png', 0.2, tint='#B89A60') for i in range(3)]
    TREE_MAT_CACHE[key] = {'bark': bark, 'leaves': lv, 'dry': dry}
    return TREE_MAT_CACHE[key]


TREE_MAT_CACHE = {}


def gnarl(obj, strength=0.06, size=0.25):
    """olive trunks: lumpy, twisted wood (displace the converted mesh with noise)."""
    bpy.context.view_layer.objects.active = obj
    tx = bpy.data.textures.new(f'{obj.name}_gn', 'VORONOI')
    tx.noise_scale = size
    m = obj.modifiers.new('Gnarl', 'DISPLACE')
    m.texture = tx
    m.strength = strength
    m.texture_coords = 'OBJECT'


def cypress(loc, seed, height=11.0, width=1.7):
    """Mediterranean cypress: a tall narrow dark flame (widest a third of the way up), foliage sprays on a straight trunk."""
    rng = random.Random(f'cyp{seed}')
    loc = Vector(loc)
    cu = bpy.data.curves.new(f'cyp{seed}', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = 1.0
    cu.bevel_resolution = 2
    _spline(cu, [loc, loc + V(0, 0, height * 0.95)], [0.16, 0.03])
    tr = bpy.data.objects.new(f'cyp{seed}_trunk', cu)
    kit.COL.objects.link(tr)
    cu.materials.append(TREE_MAT_CACHE.setdefault('cyp_bark', bark_mat('Bark_Cypress', 'japanese_cedar_bark', scale=1.5)))
    me = bpy.data.meshes.new(f'cyp{seed}_fol')
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new()
    n = int(900 * height / 11)
    for k in range(n):
        h = rng.random() ** 0.85
        prof = math.sin(math.pi * min(1, h * 1.05) ** 0.75) ** 0.9 * (1 - h) ** 0.25
        R = width / 2 * prof * rng.uniform(0.55, 1.0)
        a = rng.uniform(0, 2 * math.pi)
        c = V(R * math.cos(a), R * math.sin(a), 0.4 + h * (height - 0.4))
        s = rng.uniform(0.45, 0.8)
        out = V(math.cos(a), math.sin(a), 0.35).normalized()
        up = V(0, 0, 1)
        side = up.cross(out).normalized()
        v = [c - side * s / 2 - up * s / 2, c + side * s / 2 - up * s / 2, c + side * s / 2 + up * s / 2, c - side * s / 2 + up * s / 2]
        f = bm.faces.new([bm.verts.new(x) for x in v])
        f.material_index = rng.randrange(3)
        for lp, uv in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
            lp[uvl].uv = uv
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(f'cyp{seed}_fol', me)
    kit.COL.objects.link(ob)
    for i in range(3):
        key = f'cypleaf{i}'
        if key not in TREE_MAT_CACHE:
            TREE_MAT_CACHE[key] = leaf_mat(f'CypLeaf{i}', LEAF / f'cypress_{i}.png', 0.12, rough=0.6)
        me.materials.append(TREE_MAT_CACHE[key])
    ob.location = loc
    return tr, ob


# ───────────────────────── terrain ─────────────────────────
def hills_height(x, y, seed=0.0, amp=18.0, scale=0.012, terrace=1.6, tfrac=0.75):
    """rolling limestone hills + soft agricultural terraces (flat benches, steep stone risers)."""
    p = V(x * scale + seed, y * scale - seed, 0)
    h = noise.fractal(p, 0.55, 2.0, 5) * amp + noise.noise(p * 0.3) * amp * 1.2
    if terrace > 0:
        q = h / terrace
        fl = math.floor(q)
        fr = q - fl
        fr = 0 if fr < tfrac else (fr - tfrac) / (1 - tfrac)
        fr = fr * fr * (3 - 2 * fr)
        h = (fl + fr) * terrace * 0.85 + h * 0.15
    return h


def terrain(name, x0, x1, y0, y1, res, fn, mat):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    nx, ny = res
    grid = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx
            y = y0 + (y1 - y0) * j / ny
            row.append(bm.verts.new((x, y, fn(x, y))))
        grid.append(row)
    for j in range(ny):
        for i in range(nx):
            bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    kit.COL.objects.link(ob)
    me.materials.append(mat)
    return ob


def _tex_set(nt, tex, scale, y, tint=None, tint_amt=0.0):
    """image nodes for one Poly Haven texture (box projection on object coords). Returns (colour, rough, normal-colour)."""
    d = AS / 'textures' / tex
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1400, y))
    mp = pt.node(nt, 'ShaderNodeMapping', (-1200, y))
    mp.inputs['Scale'].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    outs = []
    for fn, cs in (('diffuse.jpg', 'sRGB'), ('rough.jpg', 'Non-Color'), ('nor_gl.jpg', 'Non-Color')):
        n = pt.node(nt, 'ShaderNodeTexImage', (-950, y - len(outs) * 220))
        n.image = bpy.data.images.load(str(d / fn), check_existing=True)
        n.image.colorspace_settings.name = cs
        n.projection = 'BOX'
        n.projection_blend = 0.3
        nt.links.new(mp.outputs['Vector'], n.inputs['Vector'])
        outs.append(n.outputs['Color'])
    if tint:
        mx = pt.node(nt, 'ShaderNodeMix', (-700, y))
        mx.data_type = 'RGBA'
        mx.blend_type = 'MULTIPLY'
        mx.inputs['Factor'].default_value = tint_amt
        nt.links.new(outs[0], mx.inputs['A'])
        mx.inputs['B'].default_value = pt.hex_lin(tint)
        outs[0] = mx.outputs['Result']
    return outs


def blend_mat(name, layers, fac_fn):
    """one Principled material whose colour/roughness/normal blend between texture layers.
    layers = [(tex, scale, tint, tint_amt), ...] (2 or 3); fac_fn(nt) -> list of factor sockets (len(layers) − 1)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    sets = [_tex_set(nt, tx, sc, 900 - 800 * i, ti, ta) for i, (tx, sc, ti, ta) in enumerate(layers)]
    facs = fac_fn(nt)
    cur = sets[0]
    for i, fac in enumerate(facs):
        nxt = sets[i + 1]
        mixed = []
        for k in range(3):
            mx = pt.node(nt, 'ShaderNodeMix', (-450, 600 - 300 * k - 900 * i))
            mx.data_type = 'RGBA'
            nt.links.new(fac, mx.inputs['Factor'])
            nt.links.new(cur[k], mx.inputs['A'])
            nt.links.new(nxt[k], mx.inputs['B'])
            mixed.append(mx.outputs['Result'])
        cur = mixed
    nt.links.new(cur[0], bsdf.inputs['Base Color'])
    nt.links.new(cur[1], bsdf.inputs['Roughness'])
    nm = pt.node(nt, 'ShaderNodeNormalMap', (-150, -400))
    nm.inputs['Strength'].default_value = 1.2
    nt.links.new(cur[2], nm.inputs['Color'])
    nt.links.new(nm.outputs['Normal'], bsdf.inputs['Normal'])
    return m


def slope_fac(nt, lo=0.72, hi=0.9, noise_amt=0.12, invert=False):
    """factor 1 on steep faces (terrace risers, cliffs), 0 on flat benches; broken up by noise."""
    geo = pt.node(nt, 'ShaderNodeNewGeometry', (-1600, -1400))
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-1400, -1400))
    nt.links.new(geo.outputs['Normal'], sep.inputs['Vector'])
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-1600, -1600))
    ns.inputs['Scale'].default_value = 0.8
    add = pt.node(nt, 'ShaderNodeMath', (-1200, -1450))
    add.operation = 'MULTIPLY_ADD'
    add.inputs[1].default_value = noise_amt
    nt.links.new(ns.outputs['Fac'], add.inputs[0])
    nt.links.new(sep.outputs['Z'], add.inputs[2])
    mr = pt.node(nt, 'ShaderNodeMapRange', (-1000, -1450))
    mr.inputs['From Min'].default_value = hi if not invert else lo
    mr.inputs['From Max'].default_value = lo if not invert else hi
    nt.links.new(add.outputs['Value'], mr.inputs['Value'])
    return mr.outputs['Result']


def patch_fac(nt, scale=0.08, lo=0.45, hi=0.6, y=-1800):
    """large soft patches (e.g. grass vs bare soil)."""
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-1600, y))
    ns.inputs['Scale'].default_value = scale
    ns.inputs['Detail'].default_value = 6
    mr = pt.node(nt, 'ShaderNodeMapRange', (-1200, y))
    mr.inputs['From Min'].default_value = lo
    mr.inputs['From Max'].default_value = hi
    nt.links.new(ns.outputs['Fac'], mr.inputs['Value'])
    return mr.outputs['Result']


def ground_mat(name='JudeaGround', grassy=1.0):
    """spring Judean ground: green grass patches over reddish-brown terra rossa soil, limestone/stone on the risers."""
    grass_amt = grassy
    return blend_mat(name, [('rocky_terrain_02', 0.25, '#C9A684', 0.35), ('sparse_grass', 0.3, '#B8C890', 0.25 * grass_amt), ('stacked_stone_wall', 0.55, '#E6DCC8', 0.3)],
                     lambda nt: [patch_fac(nt, 0.07, 0.52 - 0.2 * grass_amt, 0.62 - 0.2 * grass_amt), slope_fac(nt)])


# ───────────────────────── scattering ─────────────────────────
_BVH = {}


def _bvh(ob):
    from mathutils.bvhtree import BVHTree
    if ob.name not in _BVH:
        dg = bpy.context.evaluated_depsgraph_get()
        _BVH[ob.name] = (BVHTree.FromObject(ob, dg), ob.matrix_world.copy())
    return _BVH[ob.name]


def ground_z(objs, x, y, z_from=800.0):
    """height of the ground under (x, y): fast BVH ray cast (no depsgraph per call)."""
    best = (None, None)
    for ob in objs:
        tree, mw = _bvh(ob)
        inv = mw.inverted()
        o = inv @ V(x, y, z_from)
        d = (inv.to_3x3() @ V(0, 0, -1)).normalized()
        loc, nrm, idx, dist = tree.ray_cast(o, d)
        if loc is not None:
            w = mw @ loc
            if best[0] is None or w.z > best[0]:
                best = (w.z, (mw.to_3x3() @ nrm).normalized())
    return best


def scatter(proto_objs, ground, n, region, seed, scale=(0.8, 1.2), max_slope=0.35, avoid=None, density_fn=None, sink=0.0, tilt=0.15):
    """linked duplicates of the prototype objects dropped onto the ground (ray cast), random yaw/scale/tilt."""
    rng = random.Random(seed)
    x0, x1, y0, y1 = region
    placed = []
    tries = 0
    while len(placed) < n and tries < n * 8:
        tries += 1
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        if avoid and avoid(x, y):
            continue
        if density_fn and rng.random() > density_fn(x, y):
            continue
        z, nrm = ground_z([ground], x, y)
        if z is None or (nrm and nrm.z < 1 - max_slope):
            continue
        src = rng.choice(proto_objs)
        o = src.copy()
        kit.COL.objects.link(o)
        o.location = (x, y, z - sink)
        s = rng.uniform(*scale)
        o.scale = (s * src.scale.x, s * src.scale.y, s * src.scale.z)
        o.rotation_euler = (rng.uniform(-tilt, tilt), rng.uniform(-tilt, tilt), rng.uniform(0, 2 * math.pi))
        o.hide_render = False
        placed.append(o)
    return placed


def proto(aid, keep=None):
    """import a Poly Haven model once as a hidden prototype (joined into one mesh) for scattering."""
    root, meshes = kit.imp(aid, (0, 0, -500), recentre=True, keep=keep)
    bpy.context.view_layer.update()
    for o in meshes:
        mw = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mw
        o.location.z += 500
    for o in meshes:
        o.data = o.data.copy()
        o.data.transform(o.matrix_world)
        o.matrix_world = mathutils.Matrix.Identity(4)
        o.modifiers.clear()
    if len(meshes) > 1:
        with bpy.context.temp_override(active_object=meshes[0], selected_editable_objects=meshes):
            bpy.ops.object.join()
    o = meshes[0]
    vs = [v.co for v in o.data.vertices]
    cx = (min(v.x for v in vs) + max(v.x for v in vs)) / 2
    cy = (min(v.y for v in vs) + max(v.y for v in vs)) / 2
    z0 = min(v.z for v in vs)
    o.data.transform(mathutils.Matrix.Translation((-cx, -cy, -z0)))   # base at z 0, centred (needed for instancing)
    o.location = (0, 0, -1000)
    o.hide_render = True
    bpy.data.objects.remove(root)
    return o


def anemone(seed, col='#C8202A'):
    """a spring flower head (red anemone / poppy, or yellow crown daisy): cup of petals on a thin stem."""
    rng = random.Random(seed)
    me = bpy.data.meshes.new(f'flower{seed}')
    bm = bmesh.new()
    h = rng.uniform(0.18, 0.32)
    # stem
    st = bmesh.ops.create_cone(bm, cap_ends=False, segments=5, radius1=0.004, radius2=0.003, depth=h)
    for v in st['verts']:
        v.co.z += h / 2
    npet = 6
    for k in range(npet):
        a = k * 2 * math.pi / npet
        c = V(0, 0, h)
        d = V(math.cos(a), math.sin(a), 0.55).normalized()
        sd = V(-math.sin(a), math.cos(a), 0)
        L, W = 0.03, 0.02
        vs = [bm.verts.new(c), bm.verts.new(c + d * L * 0.5 + sd * W / 2), bm.verts.new(c + d * L), bm.verts.new(c + d * L * 0.5 - sd * W / 2)]
        f = bm.faces.new(vs)
        f.material_index = 1
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(f'flower{seed}', me)
    kit.COL.objects.link(ob)
    me.materials.append(TREE_MAT_CACHE.setdefault('stem', kit.flat('Stem', '#4E6A2C', rough=0.6)))
    key = f'petal{col}'
    if key not in TREE_MAT_CACHE:
        pm = kit.flat(f'Petal{col}', col, rough=0.45)
        kit.translucent(pm, 0.35, col) if hasattr(kit, 'translucent') else None
        TREE_MAT_CACHE[key] = pm
    me.materials.append(TREE_MAT_CACHE[key])
    ob.location = (0, 0, -1000)
    ob.hide_render = True
    return ob


def camera(name, loc, target, lens=50, fstop=4.0, focus=None, res=(1080, 1920), clip_end=8000):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_fit = 'VERTICAL'
    cd.sensor_width = 36
    cd.sensor_height = 36
    cd.clip_start = 0.05
    cd.clip_end = clip_end
    cd.dof.use_dof = True
    cd.dof.aperture_fstop = fstop
    cd.dof.aperture_blades = 7
    o = bpy.data.objects.new(name, cd)
    kit.COL.objects.link(o)
    o.location = loc
    pt.aim(o, target)
    f = Vector(focus) if focus is not None else Vector(target)
    cd.dof.focus_distance = (f - Vector(loc)).length
    kit.SC.render.resolution_x, kit.SC.render.resolution_y = res
    return o


def shadow_catcher(ob):
    ob.is_shadow_catcher = True
    return ob


# ───────────────────────── dense instancing with particle systems (grass, flowers, pebbles) ─────────────────────────
def inst_collection(name, objs):
    """copies of prototypes in an unlinked collection, re-oriented so a hair particle stands them UPRIGHT
    (Blender aligns an instance's X axis with the particle direction → the mesh's up (Z) is turned onto +X)."""
    col = bpy.data.collections.new(name)
    R = mathutils.Matrix.Rotation(math.radians(90), 4, 'Y')
    for o in objs:
        c = o.copy()
        c.data = o.data.copy()
        c.data.transform(R)
        c.location = (0, 0, 0)
        c.rotation_euler = (0, 0, 0)
        c.hide_render = False
        col.objects.link(c)
    return col


def particles(ground, col, count, weight_fn, name, size=1.0, size_rand=0.5, seed=1):
    """scatter `count` instances of a collection over the ground, density painted by weight_fn(x, y, z, nz) 0..1."""
    vg = ground.vertex_groups.new(name=f'w_{name}')
    me = ground.data
    mw = ground.matrix_world
    me.calc_loop_triangles() if hasattr(me, 'calc_loop_triangles') else None
    nrm = [v.normal for v in me.vertices]
    for v in me.vertices:
        w = mw @ v.co
        vg.add([v.index], max(0.0, min(1.0, weight_fn(w.x, w.y, w.z, nrm[v.index].z))), 'REPLACE')
    mod = ground.modifiers.new(name, 'PARTICLE_SYSTEM')
    ps = mod.particle_system
    ps.seed = seed
    ps.vertex_group_density = vg.name
    s = ps.settings
    s.type = 'HAIR'
    s.count = count
    s.hair_length = 1.0
    s.emit_from = 'FACE'
    s.distribution = 'RAND'
    s.use_even_distribution = True
    s.render_type = 'COLLECTION'
    s.instance_collection = col
    s.use_collection_pick_random = True
    s.particle_size = size
    s.size_random = size_rand
    s.use_rotations = True
    s.rotation_mode = 'GLOB_Z'
    s.phase_factor_random = 2.0
    s.rotation_factor_random = 0.04
    return mod


# ───────────────────────── dry-stone terrace walls (Judean hill terraces) ─────────────────────────
def stone_protos(n=6, seed=3, mat=None):
    """irregular limestone field stones (bevelled, displaced cubes) for walls."""
    out = []
    for k in range(n):
        rng = random.Random(seed * 31 + k)
        me = bpy.data.meshes.new(f'fstone{k}')
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)
        sx, sy, sz = rng.uniform(0.17, 0.3), rng.uniform(0.14, 0.22), rng.uniform(0.1, 0.17)   # field stones 30–60 cm
        off = V(rng.random() * 50, rng.random() * 50, rng.random() * 50)
        for v in bm.verts:
            c = v.co.copy()
            c = c.normalized() * (0.5 * (c.length ** 0.75))                   # soften the box (0.35 = pebble-round 'marshmallows')
            d = noise.noise(c * 2.2 + off) * 0.11 + noise.noise(c * 6 + off) * 0.035
            c = c + c.normalized() * d
            v.co = V(c.x * sx * 2, c.y * sy * 2, c.z * sz * 2)
        bm.to_mesh(me)
        bm.free()
        for p in me.polygons:
            p.use_smooth = True
        o = bpy.data.objects.new(f'fstone{k}', me)
        kit.COL.objects.link(o)
        if mat:
            me.materials.append(mat)
        o.location = (0, 0, -1000)
        o.hide_render = True
        out.append(o)
    return out


def dry_wall(ground, protos, x0, x1, y_fn, height=0.9, seed=1, name='wall'):
    """a dry-stone wall along y = y_fn(x): courses of field stones, largest at the bottom, with gaps and a few fallen stones."""
    rng = random.Random(seed)
    placed = []
    x = x0
    while x < x1:
        y = y_fn(x)
        z, _ = ground_z([ground], x, y + 0.3)
        if z is None:
            x += 0.5
            continue
        zc = z - 0.12
        course = 0
        while zc < z + height - 0.1 and course < 6:
            src = rng.choice(protos)
            o = src.copy()
            kit.COL.objects.link(o)
            s = rng.uniform(0.75, 1.15) * (1.15 - course * 0.08)
            o.scale = (s, s * rng.uniform(0.8, 1.1), s * rng.uniform(0.8, 1.05))
            o.location = (x + rng.uniform(-0.06, 0.06), y + rng.uniform(-0.05, 0.05), zc + 0.13 * s)
            o.rotation_euler = (rng.uniform(-0.12, 0.12), rng.uniform(-0.12, 0.12), rng.uniform(-0.25, 0.25))
            o.hide_render = False
            placed.append(o)
            zc += 0.26 * s * rng.uniform(0.85, 1.05)
            course += 1
        x += rng.uniform(0.36, 0.5)
    return placed
