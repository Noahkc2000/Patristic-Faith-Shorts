"""Props at real sizes (INTERIORS_AND_3D.md §3): candle stands (manouali ~1.1 m), thin beeswax candles, lampadas (~0.12 m),
the horos chandelier, an analogion, icons (simplified figures on gold — no halos, per CLAUDE.md), benches, tables, books."""
import math
import bpy
from .geo import box, cyl, prism, point_light, flicker
from .toon import toon, glow, srgb

GOLD = '#C9A227'
GOLD_HI = '#E0BE4A'
WAX = '#EADBB0'
FLAME = '#FFC14D'
SKIN = '#D9A57B'


def circle(cx, cz, r, n=20):
    return [(cx + r * math.cos(2 * math.pi * i / n), cz + r * math.sin(2 * math.pi * i / n)) for i in range(n)]


def flame(name, x, y, z, h, c, frames=0, seed=0.0):
    """A small teardrop flame (self-lit) whose height flickers."""
    ob = cyl(name, x, y, h * 0.22, z, z + h, glow(f'{name}_m', FLAME, 3.0), c, seg=8, r_top=0.0, smooth=False)
    ob.data.materials.clear()
    ob.data.materials.append(glow('flame', FLAME, 3.0))
    if frames:
        ob.scale = (1, 1, 1)
        for f in range(1, frames + 1):
            t = f / 30
            s = 1 + 0.12 * math.sin(t * 2 * math.pi * 8.7 + seed) + 0.06 * math.sin(t * 2 * math.pi * 13.3 + seed * 2)
            ob.scale = (1, 1, s)
            ob.keyframe_insert('scale', index=2, frame=f)
    return ob


def candle(name, x, y, z, h, c, frames=0, seed=0.0, r=0.009):
    cyl(name, x, y, r, z, z + h, toon('wax', WAX), c, seg=8)
    flame(name + '_f', x, y, z + h + 0.004, 0.035, c, frames, seed)


def candle_stand(name, x, y, c, frames=0, n=9, seed=0.0, light=True, energy=6.0, NOLINE=None):
    """Manouali: round base, turned stem, a round tray of sand with thin beeswax candles (~1.1 m)."""
    g = toon('brass', GOLD)
    cyl(name + '_base', x, y, 0.26, 0.0, 0.05, g, c)
    cyl(name + '_foot', x, y, 0.12, 0.05, 0.16, g, c, r_top=0.05)
    cyl(name + '_stem', x, y, 0.03, 0.16, 0.98, g, c)
    cyl(name + '_knop', x, y, 0.06, 0.55, 0.62, g, c)
    cyl(name + '_cup', x, y, 0.06, 0.98, 1.04, g, c, r_top=0.30)
    cyl(name + '_tray', x, y, 0.30, 1.04, 1.07, g, c)
    cyl(name + '_sand', x, y, 0.27, 1.06, 1.075, toon('sand', '#B89A62'), NOLINE or c)
    for i in range(n):
        a = 2 * math.pi * i / n + seed
        rr = 0.17 + 0.05 * ((i * 7) % 3) / 2
        candle(f'{name}_c{i}', x + rr * math.cos(a), y + rr * math.sin(a), 1.075, 0.16 + 0.06 * ((i * 5) % 4) / 3,
               NOLINE or c, frames, seed + i)
    if light:
        L = point_light(name + '_L', (x, y, 1.35), srgb('#FFB45A'), energy, 0.15, c)
        if frames:
            flicker(L.data, 'energy', energy, frames, 0.06, seed)
        return L


def lampada(name, x, y, z, c, color='#B3212A', frames=0, seed=0.0, chain=0.6, light=True, NOLINE=None):
    """A hanging oil lamp with red glass (~0.12 m) and a tiny flame."""
    box(name + '_chain', x - 0.003, x + 0.003, y - 0.003, y + 0.003, z + 0.06, z + 0.06 + chain, toon('brass', GOLD), NOLINE or c)
    cyl(name + '_glass', x, y, 0.035, z - 0.05, z + 0.06, glow(f'lamp_{color}', color, 1.2), c, seg=12, r_top=0.05)
    flame(name + '_f', x, y, z + 0.035, 0.03, NOLINE or c, frames, seed)
    if light:
        L = point_light(name + '_L', (x, y - 0.1, z), srgb('#FF7A4A'), 1.6, 0.05, c, shadow=False)
        if frames:
            flicker(L.data, 'energy', 1.6, frames, 0.07, seed)
        return L


def horos(name, x, y, z, R, c, frames=0, NOLINE=None):
    """The great round chandelier (horos/polyeleos) hanging from the dome, with candles on the ring."""
    g = toon('brass', GOLD)
    box(name + '_rod', x - 0.012, x + 0.012, y - 0.012, y + 0.012, z, z + 6.0, g, NOLINE or c)
    n = 48
    for i in range(n):  # the ring as short segments (a torus of boxes reads well with outlines)
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        cx, cy = x + R * math.cos((a0 + a1) / 2), y + R * math.sin((a0 + a1) / 2)
        seg = 2 * math.pi * R / n
        ob = box(f'{name}_r{i}', -seg / 2 - 0.004, seg / 2 + 0.004, -0.03, 0.03, -0.035, 0.035, g, c)
        ob.location = (cx, cy, z)
        ob.rotation_euler = (0, 0, (a0 + a1) / 2 + math.pi / 2)
    for i in range(16):
        a = 2 * math.pi * i / 16
        candle(f'{name}_c{i}', x + R * math.cos(a), y + R * math.sin(a), z + 0.035, 0.12, NOLINE or c, frames, i * 1.3, r=0.012)
    for i in range(4):  # chains from the rod to the ring
        a = 2 * math.pi * i / 4 + 0.4
        px, py = x + R * math.cos(a), y + R * math.sin(a)
        L = math.dist((px, py, z), (x, y, z + 1.6))
        ob = box(f'{name}_ch{i}', -0.006, 0.006, -0.006, 0.006, 0, L, g, NOLINE or c)
        ob.location = (px, py, z)
        ob.rotation_euler = (math.atan2(math.hypot(x - px, y - py), 1.6) * (1 if True else -1), 0, 0)
        ob.rotation_mode = 'XYZ'
        ang = math.atan2(y - py, x - px)
        ob.rotation_euler = (0, math.atan2(math.hypot(x - px, y - py), 1.6), ang)
    Ls = []
    for i in range(4):
        a = 2 * math.pi * i / 4
        L = point_light(f'{name}_L{i}', (x + R * math.cos(a), y + R * math.sin(a), z + 0.3), srgb('#FFC870'), 10.0, 0.3, c)
        if frames:
            flicker(L.data, 'energy', 10.0, frames, 0.04, i * 2.1)
        Ls.append(L)
    return Ls


# ---------------- icons (simplified figures on gold; NO halos) ----------------
FIG = {
    'christ': dict(robe='#7A1F1F', mantle='#1F3A5F', hair='#3B2416', beard=True, veil=None),
    'theotokos': dict(robe='#1F3A5F', mantle='#7A1F1F', hair=None, beard=False, veil='#6A1A1F'),
    'baptist': dict(robe='#5A4A2A', mantle='#7A5A2A', hair='#3B2416', beard=True, veil=None),
    'angel': dict(robe='#E9DFC8', mantle='#2F5A8A', hair='#8A5A2A', beard=False, veil=None),
    'saint': dict(robe='#E9DFC8', mantle='#1F3A5F', hair='#DDD6C8', beard=True, veil=None),
}


def icon(name, x0, x1, z0, z1, y, kind, c, frame=True):
    """A painted icon panel facing -y (toward the nave): gold ground, a figure in the right colours, a wooden frame."""
    w, h = x1 - x0, z1 - z0
    gold = toon('icon_gold', GOLD_HI, steps=(0.6, 0.78, 0.92, 1.0))
    if frame:
        box(name + '_frame', x0 - 0.04, x1 + 0.04, y, y + 0.05, z0 - 0.04, z1 + 0.04, toon('icon_frame', '#6A4A22'), c)
    box(name + '_gold', x0, x1, y - 0.012, y, z0, z1, gold, c)
    f = FIG.get(kind, FIG['saint'])
    cx = (x0 + x1) / 2
    yy = y - 0.02
    # body / robe (shoulders → hem)
    sh = z0 + h * 0.66
    body = [(cx - w * 0.33, z0 + h * 0.04), (cx + w * 0.33, z0 + h * 0.04), (cx + w * 0.30, sh), (cx + w * 0.14, sh + h * 0.05),
            (cx - w * 0.14, sh + h * 0.05), (cx - w * 0.30, sh)]
    prism(name + '_robe', body, 0.008, 'xz', yy, toon(f'robe_{f["robe"]}', f['robe']), c)
    # mantle draped over the left shoulder and across the body (himation / maphorion)
    mant = [(cx - w * 0.33, z0 + h * 0.04), (cx - w * 0.05, z0 + h * 0.04), (cx + w * 0.22, sh - h * 0.02), (cx + w * 0.12, sh + h * 0.05),
            (cx - w * 0.14, sh + h * 0.05), (cx - w * 0.30, sh)]
    prism(name + '_mantle', mant, 0.008, 'xz', yy - 0.004, toon(f'mant_{f["mantle"]}', f['mantle']), c)
    hz = sh + h * 0.14
    hr = w * 0.13
    if f['veil']:
        # maphorion: ONE cloth over the head that frames the face and falls onto the shoulders (a hood, never a disc/halo)
        hood = [(cx - hr * 1.15, sh + h * 0.02), (cx - hr * 1.32, hz), (cx - hr * 1.0, hz + hr * 1.05), (cx, hz + hr * 1.38),
                (cx + hr * 1.0, hz + hr * 1.05), (cx + hr * 1.32, hz), (cx + hr * 1.15, sh + h * 0.02), (cx + w * 0.3, sh - h * 0.02),
                (cx - w * 0.3, sh - h * 0.02)]
        prism(name + '_veil', hood, 0.008, 'xz', yy - 0.008, toon(f'veil_{f["veil"]}', f['veil']), c)
        for sx, sz in ((cx, hz + hr * 1.35), (cx - hr * 1.2, sh + h * 0.03), (cx + hr * 1.2, sh + h * 0.03)):  # three stars
            prism(name + f'_st{sx:.2f}', circle(sx, sz, hr * 0.12, 6), 0.004, 'xz', yy - 0.013, glow('star', GOLD_HI, 1.0), c)
    elif f['hair']:
        # hair parted in the centre, falling to the shoulders (not a disc behind the head)
        hair = [(cx - hr * 1.05, sh + h * 0.03), (cx - hr * 1.18, hz), (cx - hr * 0.8, hz + hr * 0.95), (cx, hz + hr * 1.12),
                (cx + hr * 0.8, hz + hr * 0.95), (cx + hr * 1.18, hz), (cx + hr * 1.05, sh + h * 0.03)]
        prism(name + '_hair', hair, 0.008, 'xz', yy - 0.008, toon(f'hair_{f["hair"]}', f['hair']), c)
    prism(name + '_face', circle(cx, hz, hr, 22), 0.008, 'xz', yy - 0.012, toon('skin', SKIN), c)
    if f['beard']:
        prism(name + '_beard', [(cx - hr * 0.8, hz - hr * 0.35), (cx + hr * 0.8, hz - hr * 0.35), (cx, hz - hr * 1.5)], 0.006, 'xz', yy - 0.016,
              toon(f'hair_{f["hair"]}', f['hair']), c)
    if kind == 'christ':  # Gospel book in the left arm
        prism(name + '_gospel', [(cx - w * 0.22, sh - h * 0.28), (cx - w * 0.04, sh - h * 0.28), (cx - w * 0.04, sh - h * 0.06), (cx - w * 0.22, sh - h * 0.06)],
              0.006, 'xz', yy - 0.016, toon('gospel', '#9E2B22'), c)


def small_icon(name, x0, x1, z0, z1, y, c, robe='#7A1F1F'):
    """Feast-row icon: gold panel with two tiny figures (reads as an icon at distance)."""
    gold = toon('icon_gold', GOLD_HI, steps=(0.6, 0.78, 0.92, 1.0))
    box(name + '_frame', x0 - 0.02, x1 + 0.02, y, y + 0.03, z0 - 0.02, z1 + 0.02, toon('icon_frame', '#6A4A22'), c)
    box(name + '_gold', x0, x1, y - 0.01, y, z0, z1, gold, c)
    w, h = x1 - x0, z1 - z0
    for k, col in enumerate((robe, '#1F3A5F')):
        cx = x0 + w * (0.32 + 0.36 * k)
        prism(f'{name}_b{k}', [(cx - w * 0.13, z0 + h * 0.08), (cx + w * 0.13, z0 + h * 0.08), (cx + w * 0.09, z0 + h * 0.6), (cx - w * 0.09, z0 + h * 0.6)],
              0.005, 'xz', y - 0.016, toon(f'robe_{col}', col), c)
        prism(f'{name}_h{k}', circle(cx, z0 + h * 0.7, w * 0.08, 12), 0.005, 'xz', y - 0.018, toon('skin', SKIN), c)


def analogion(name, x, y, c, kind='christ'):
    """Icon stand with a slanted top draped in cloth; the feast icon rests on it (~1.2 m)."""
    wood = toon('wood', '#6A4428')
    box(name + '_legs', x - 0.22, x + 0.22, y - 0.18, y + 0.18, 0.0, 1.0, wood, c)
    top = prism(name + '_top', [(-0.32, 0), (0.32, 0), (0.32, 0.5), (-0.32, 0.5)], 0.03, 'xy', 0, toon('cloth', '#7A1F1F'), c)
    top.location = (x, y - 0.22, 1.02)
    top.rotation_euler = (math.radians(35), 0, 0)
    ic = bpy.data.objects.new(name + '_iconpivot', None)
    bpy.context.scene.collection.objects.link(ic)


def bench(name, x0, x1, y0, y1, c, h=0.45, mat=None):
    mat = mat or toon('wood', '#6A4428')
    box(name + '_seat', x0, x1, y0, y1, h - 0.05, h, mat, c)
    box(name + '_side0', x0, x0 + 0.05, y0, y1, 0, h - 0.05, mat, c)
    box(name + '_side1', x1 - 0.05, x1, y0, y1, 0, h - 0.05, mat, c)


def contact_shadow(name, x, y, rx, ry, c, alpha=0.35):
    """A soft dark ellipse on the floor where an object stands (§4: most important)."""
    m = bpy.data.materials.get('contact') or bpy.data.materials.new('contact')
    if not m.node_tree:
        m.use_nodes = True
        N = m.node_tree.nodes
        N.clear()
        em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = (0, 0, 0, 1)
        tr = N.new('ShaderNodeBsdfTransparent')
        tc = N.new('ShaderNodeTexCoord'); gr = N.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
        mx = N.new('ShaderNodeMixShader'); mp = N.new('ShaderNodeMath'); mp.operation = 'MULTIPLY'; mp.inputs[1].default_value = alpha
        out = N.new('ShaderNodeOutputMaterial')
        L = m.node_tree.links
        L.new(tc.outputs['Generated'], gr.inputs[0])
        sub = N.new('ShaderNodeMapping'); sub.inputs['Location'].default_value = (-0.5, -0.5, 0); sub.inputs['Scale'].default_value = (2, 2, 1)
        L.new(tc.outputs['Generated'], sub.inputs[0]); L.new(sub.outputs[0], gr.inputs[0])
        L.new(gr.outputs['Fac'], mp.inputs[0])
        L.new(mp.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2])
        L.new(mx.outputs[0], out.inputs[0])
        m.blend_method = 'BLEND'
        m.shadow_method = 'NONE'
    box(name, x - rx, x + rx, y - ry, y + ry, 0.002, 0.004, m, c)
