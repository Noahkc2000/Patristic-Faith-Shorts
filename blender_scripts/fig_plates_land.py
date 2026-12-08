"""FIG TREE v2 — the outdoor plates on the Mount of Olives (Bethphage road), all in one real landscape (fig_land.py).

  python3 blender_scripts/fig_plates_land.py --plate road --preview
  python3 blender_scripts/fig_plates_land.py --plate road              (final)

The fig tree always stands at TREE (same seed → the SAME tree in every shot: leafy, withering, dead with its roots bare).
Plates
  road     S3 EWS (+ S6 panel): the road runs ACROSS the frame in front of the tree, Jerusalem across the Kidron behind.
           DEPTH LAYERS road_L0..L3 (near → far) so a 2D camera pan gives true parallax (near grass races by, the city crawls).
  hook     S1: low angle up at the tree (two leaf states hook_a / hook_b = wither 0.3 / 0.62; leaves fall in 2D on top).
  leafy    S5a + S9: the tree in full leaf, Christ looks up into it (MCU).
  crown    S5b: POV up through the crown into the morning light — leaves, no figs.
  macro    S4: a shoot tip with its leaves, 60 mm f/2.8; `macro_figs` = only the little early figs (paggim) for the 2D pop.
  dead     S13: grey overcast morning, the same tree dead from the roots (roots exposed), Jerusalem dim across the valley.
  olives14 S14: 85 mm from our slope across the Kidron to the Temple (golden-smoky light); the dead fig blurred in front.
"""
import json
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import fig_plates as fp  # noqa: E402
import fig_land as fl  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

kit, pt = fk.kit, fk.pt
OUT = fp.OUT
TREE = (6.0, 14.0)
TREE_SEED = 7
SUN_AZ = 100.0   # the road preview had the morning sun IN FRONT (washed out, backlit): 100 puts it behind the camera (east)


def road_pts():
    return [(x, 11.2 + 0.9 * math.sin(x * 0.05) - 0.012 * (x - 6) ** 2 * 0.1) for x in range(-60, 61, 2)]


def on_road(x, y, w=3.4):
    yr = 11.2 + 0.9 * math.sin(x * 0.05) - 0.0012 * (x - 6) ** 2
    return abs(y - yr) < w / 2


def setup(hdr='kloofendal_48d_partly_cloudy_puresky_4k.hdr', sun_az=None, strength=1.0, haze=('#C6CCD0', 4200.0, 0.5), grassy=1.0, groves=True, temple='far'):
    kit.init()
    fp.world(hdr, SUN_AZ if sun_az is None else sun_az, strength)
    fk.HAZE.update(col=haze[0], d0=40, d1=haze[1], amt=haze[2])
    land = fl.build(grassy=grassy, groves=groves, detail_temple=temple)
    # memory (the cloud box has ~14 GB for everything): cap textures at 2K for render — at 1080 × 1920 a 4K ground scan
    # is never seen at full resolution, and it cuts texture memory ~4× (a road preview hit 10.6 GB with 4K maps)
    kit.SC.render.use_simplify = True
    kit.SC.cycles.texture_limit_render = '2048'
    return land


def ground_of(land, x, y):
    return fk.ground_z(land['near'], x, y)


def fig(land, state='leaf', wither=0.0, fall=0.0, roots=0.0, leaf_mult=1.0):
    z = ground_of(land, *TREE)[0]
    mats = fk.tree_mats('dead_fig' if state == 'dead' else 'fig')
    br, lv, tips = fk.tree('fig', (TREE[0], TREE[1], z - 0.05), TREE_SEED, scale=1.15, state=state, wither=wither, fall=fall, roots=roots,
                           mats=mats, name='fig_hero', leaf_mult=leaf_mult)
    return br, lv, tips, z


def dress(land, seed=5, grass=1.0, flowers=1.0, dry=0.0, road=True, keep_clear=None):
    """grass, anemones, field stones, terrace walls, shrubs, a few near olives/carobs, the road."""
    rng = random.Random(seed)
    clear = lambda x, y: (road and on_road(x, y, 3.8)) or (keep_clear and keep_clear(x, y)) or (math.hypot(x - TREE[0], y - TREE[1]) < 0.9)
    stoneM = kit.tex_mat('FieldStone', 'rock_boulder_dry', scale=1.2, tint='#A89C88', tint_amt=0.45)   # v2: '#E4DACA' read as white marshmallows in the sun
    if land['lines']:
        sp = fk.stone_protos(8, seed, stoneM)
        for k, L in enumerate(land['lines'][:7]):
            ch = land['near'][4] if L(0) > 55 else land['near'][3] if L(0) > 22 else land['near'][2]
            fk.dry_wall(ch, sp, -58, 58, lambda x, L=L: L(x) - 0.05, height=0.9, seed=seed * 7 + k)
    gp = [fk.proto('grass_medium_01'), fk.proto('grass_medium_02')]
    gcol = fk.inst_collection('GrassInst', gp)
    fl_ = [fk.anemone(i, c) for i, c in enumerate(['#C8202A', '#D02A2E', '#B81C26', '#E8C030', '#F2D040', '#EDE6D8'])]
    fcol = fk.inst_collection('FlowerInst', fl_)
    dens = [34000, 22000, 15000, 10000, 9000]       # per chunk (near → far): SPRING = a full green sward, not bare soil
    for k, ch in enumerate(land['near']):
        def gw(x, y, z, nz, k=k):
            if nz < 0.8 or clear(x, y):
                return 0.0
            return grass * (0.8 + 0.2 * fk.noise.noise(fk.V(x * 0.15, y * 0.15, seed)))
        fk.particles(ch, gcol, int(dens[k] * grass), gw, f'grass{k}', size=(0.85, 1.0, 1.2, 1.5, 1.8)[k], size_rand=0.5, seed=seed + k)   # v1 2.0+ = waist-high reeds
        if flowers > 0:
            fk.particles(ch, fcol, int(dens[k] * 0.12 * flowers), lambda x, y, z, nz, gw=gw: gw(x, y, z, nz) * max(0.0, fk.noise.noise(fk.V(x * 0.09, y * 0.09, seed + 5)) + 0.2),
                         f'flowers{k}', size=1.25, size_rand=0.4, seed=seed + 20 + k)
    rk = [fk.proto('stone_01'), fk.proto('rock_07'), fk.proto('rock_09')]          # NOT coast_land_rocks_02: 1.3 M faces per copy (blew 10 GB)
    for k, ch in enumerate(land['near'][:4]):
        y0 = land['edges'][k]
        fk.scatter(rk, ch, 40, (-50, 50, y0, land['edges'][k + 1]), seed + 30 + k, scale=(1.0, 4.0) if k < 2 else (2, 6), max_slope=0.3, avoid=clear, sink=0.05, tilt=0.4)
    sh = [fk.proto(a) for a in ('shrub_01', 'shrub_02', 'shrub_03', 'shrub_04', 'weed_plant_02', 'nettle_plant')]
    for k, ch in enumerate(land['near'][1:5]):
        fk.scatter(sh, ch, 24, (-55, 55, land['edges'][k + 1], land['edges'][k + 2]), seed + 40 + k, scale=(0.6, 1.4), max_slope=0.3, avoid=clear, sink=0.02, tilt=0.1)
    # near olives (each grown from its own seed) and a carob, varied sizes — never in front of the hero tree
    om, cm = fk.tree_mats('olive'), fk.tree_mats('olive')
    spots = [(-22, 30, 1.25), (-9, 44, 0.9), (18, 38, 1.1), (34, 26, 1.35), (-38, 18, 1.0), (28, 70, 1.2), (-30, 80, 0.8), (46, 52, 0.95), (-50, 50, 1.3), (8, 95, 1.0),
             (-14, 21, 0.85), (24, 20, 0.95), (-31, 33, 1.15), (40, 36, 0.8), (-4, 58, 1.05), (16, 62, 0.75)]     # + a grove on the slope past the road
    for i, (x, y, s) in enumerate(spots):
        if keep_clear and keep_clear(x, y):
            continue
        z, _ = ground_of(land, x, y)
        if z is None:
            continue
        kind = 'carob' if i in (3, 7) else 'olive'
        fk.tree(kind, (x, y, z - 0.1), 300 + i * 13 + seed, scale=s * rng.uniform(0.85, 1.15), mats=om if kind == 'olive' else cm, name=f'olv{i}')
    for i, (x, y) in enumerate([(-44, 64), (40, 88), (-14, 120)]):
        z, _ = ground_of(land, x, y)
        if z is not None:
            fk.cypress((x, y, z - 0.2), seed * 10 + i, height=rng.uniform(8, 13), width=rng.uniform(1.4, 2.0))
    if road:
        pts = [(x, 11.2 + 0.9 * math.sin(x * 0.05) - 0.0012 * (x - 6) ** 2) for x in range(-58, 59, 1)]
        _road(land, pts)


def _road(land, pts):
    import bmesh
    m = fl.road_mat()
    me = bpy.data.meshes.new('road')
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new()
    rows, acc = [], 0.0
    for i, p in enumerate(pts):
        a, b = pts[max(0, i - 1)], pts[min(len(pts) - 1, i + 1)]
        d = (Vector(b) - Vector(a)).normalized()
        n = Vector((-d.y, d.x))
        if i:
            acc += (Vector(p) - Vector(pts[i - 1])).length
        row = []
        for k in range(9):
            v = k / 8
            q = Vector(p) + n * (v - 0.5) * 4.6
            z, _ = ground_of(land, q.x, q.y)
            row.append((bm.verts.new((q.x, q.y, (z or 0) + 0.025)), (acc / 4.6, v)))
        rows.append(row)
    for i in range(len(rows) - 1):
        for k in range(8):
            f = bm.faces.new((rows[i][k][0], rows[i][k + 1][0], rows[i + 1][k + 1][0], rows[i + 1][k][0]))
            for lp, uv in zip(f.loops, (rows[i][k][1], rows[i][k + 1][1], rows[i + 1][k + 1][1], rows[i + 1][k][1])):
                lp[uvl].uv = uv
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('road', me)
    kit.COL.objects.link(o)
    me.materials.append(m)
    for p in me.polygons:
        p.use_smooth = True
    return o


def depth_layers(name, cam, groups):
    """groups: list (near → far) of object lists. Layer k = group k visible, nearer groups hidden, farther groups held out
    (alpha 0); the farthest layer is rendered opaque with everything nearer hidden. → <name>_L0.png … _L{n-1}.png"""
    sc = kit.SC
    allg = [o for g in groups for o in g]
    for k, g in enumerate(groups):
        last = k == len(groups) - 1
        sc.render.film_transparent = not last
        for j, gg in enumerate(groups):
            for o in gg:
                o.hide_render = j < k
                o.is_holdout = (j > k) and not last
        if '--resume' in sys.argv and (OUT / f'{name}_L{k}.png').exists():
            print('RESUME: kept layer', k, flush=True)
            continue
        pt.render_still(OUT / f'{name}_L{k}.png', cam)
        print('LAYER', name, k, flush=True)
    for o in allg:
        o.hide_render, o.is_holdout = False, False
    sc.render.film_transparent = False


def classify(cam, edges):
    """split scene meshes into distance groups by their nearest bounding-box point to the camera."""
    cpos = cam.matrix_world.translation
    groups = [[] for _ in range(len(edges) + 1)]
    for o in kit.SC.objects:
        if o.type not in ('MESH', 'CURVE') or o.hide_render:
            continue
        if o.name.startswith('near'):
            k = int(o.name[4:]) if o.name[4:].isdigit() else None
            if k is not None:
                groups[min(k, len(edges))].append(o)
                continue
        bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
        d = min((p - cpos).length for p in bb)
        k = sum(1 for e in edges if d > e)
        groups[k].append(o)
    return groups


def done(name, cam, pts, samples, preview, res=(1080, 1920)):
    fk.haze_all()
    kit.SC.render.resolution_x, kit.SC.render.resolution_y = res        # anchors are measured at the plate's real size
    kit.SC.render.resolution_percentage = 50 if preview else 100
    fp.anchors(name, cam, pts)
    return fp.render(name, cam, 24 if preview else samples, preview, res)


# ─────────────────────────────── plates ───────────────────────────────
def plate_road(preview):
    land = setup()
    fig(land)
    dress(land, 5, keep_clear=lambda x, y: math.hypot(x + 3.0, y) < 0.7)
    # v2 preview: 5 m up and 19 m back the road was a thin pale line under a field of grass. Now a person's eye height
    # (above the ground UNDER the camera), 11 m from the road: the road is a clear band, the walkers read, the tree right
    zc = ground_of(land, -3.0, 0.0)[0]
    # v3 (owner 2026-12-08: the tree must be IN the shot): aimed 11° further right — the fig tree (6, 14) now stands at about
    # 84% of the frame width instead of just outside it; the walkers start at road x −2 (left third) and walk toward it
    C, T = (-3.0, 0.0, zc + 2.4), (11.0, 40.0, zc - 2.2)
    cam = fk.camera('CAM_road', C, T, lens=30, fstop=8.0, focus=(4, 12, 0.5))
    g = lambda x: (x, 11.2 + 0.9 * math.sin(x * 0.05) - 0.0012 * (x - 6) ** 2 + 0.3, ground_of(land, x, 11.5)[0])
    # 1440 wide (sensor fit is VERTICAL, so the framing is the same, plus 180 px each side): the near layers slide FASTER
    # than the frame when the camera tracks the walkers (parallax), so they need picture beyond the frame edges
    done('road', cam, {'tree': (TREE[0], TREE[1], ground_of(land, *TREE)[0]), 'roadL': g(-14), 'roadM': g(-4), 'roadR': g(4), 'roadC': g(0), 'roadW': g(-2)}, 96, preview, (1440, 1920))
    if not preview:
        # 4 depth slices: near grass (< 6 m), the road + tree band (< 30 m), our slope (< 160 m), valley/Temple/city/hills
        groups = classify(cam, [6.0, 30.0, 160.0])
        depth_layers('road', cam, groups)


def plate_hook(preview):
    land = setup()
    for tag, w, fa in (('hook_a', 0.3, 0.05), ('hook_b', 0.62, 0.22)) if not preview else (('hook', 0.45, 0.12),):
        for o in [o for o in kit.SC.objects if o.name.startswith('fig_hero')]:
            bpy.data.objects.remove(o)
        br, lv, tips, z = fig(land, 'wither', wither=w, fall=fa)
        # heights are ABOVE THE GROUND UNDER EACH POINT (the slope rises toward the road): v2's absolute 0.55 put the 'low'
        # camera 2.4 m up; the tree's ground alone put it UNDER the hillside. Keep grass off the lens.
        cx, cy = TREE[0] + 2.2, TREE[1] - 5.2
        zc = ground_of(land, cx, cy)[0]
        if tag in ('hook_a', 'hook'):
            dress(land, 6, keep_clear=lambda x, y: math.hypot(x - cx, y - cy) < 0.7)
        C, T = (cx, cy, zc + 0.95), (TREE[0] - 0.4, TREE[1] + 0.6, z + 2.6)
        cam = fk.camera('CAM_hook', C, T, lens=24, fstop=5.6, focus=(TREE[0], TREE[1], z + 1.8))
        # Christ 3 m in front of the lens, 0.85 m right of the view line (v2's spot was at the frame edge)
        done(tag, cam, {'tree': (TREE[0], TREE[1], z), 'christ': (TREE[0] + 1.75, TREE[1] - 2.1, ground_of(land, TREE[0] + 1.75, TREE[1] - 2.1)[0])}, 96, preview)


def plate_leafy(preview):
    land = setup()
    br, lv, tips, z = fig(land, 'leaf')
    cx, cy = TREE[0] + 3.0, TREE[1] - 4.6
    zc = ground_of(land, cx, cy)[0]
    dress(land, 7, keep_clear=lambda x, y: math.hypot(x - cx, y - cy) < 0.7)
    C, T = (cx, cy, zc + 1.55), (TREE[0] - 0.5, TREE[1] + 0.4, z + 2.8)      # heights above the ground under each point
    cam = fk.camera('CAM_leafy', C, T, lens=35, fstop=4.0, focus=(TREE[0], TREE[1], z + 2.0))
    done('leafy', cam, {'tree': (TREE[0], TREE[1], z), 'christ': (TREE[0] + 1.5, TREE[1] - 2.3, ground_of(land, TREE[0] + 1.5, TREE[1] - 2.3)[0])}, 96, preview)


def plate_crown(preview):
    land = setup(groves=False)
    br, lv, tips, z = fig(land, 'leaf', leaf_mult=0.85)       # sky gaps between the leaves (1.15 was a black ceiling)
    kit.SC.view_settings.exposure = 1.4                          # looking up into shade: expose for the backlit leaves
    C, T = (TREE[0] + 0.9, TREE[1] - 1.6, z + 1.2), (TREE[0] - 0.2, TREE[1] - 0.2, z + 8.0)
    cam = fk.camera('CAM_crown', C, T, lens=20, fstop=5.6, focus=(TREE[0], TREE[1] - 0.6, z + 3.5))
    done('crown', cam, {}, 96, preview)


def plate_macro(preview):
    """S4 "little early figs": a REAL macro — one fig shoot (its own twig, big lobed leaves on petioles, the paggim in the
    leaf axils) in the open air, the sunlit valley, Temple and sky melting into soft bokeh behind it at f/2.8.
    v2/v3 previews put the lens inside or beside the hero crown: 25 layers of shaded leaves behind the figs = a black frame."""
    land = setup()
    dress(land, 4, keep_clear=lambda x, y: math.hypot(x - TREE[0], y - TREE[1]) < 3.0)
    zg = ground_of(land, TREE[0], TREE[1])[0]
    Cm = Vector((TREE[0], TREE[1] - 1.0, zg + 1.75))
    fwd = Vector((fl.TX - Cm.x, fl.TY - Cm.y, 0)).normalized()       # looking across the valley toward the Temple
    right = Vector((fwd.y, -fwd.x, 0))
    up = Vector((0, 0, 1))
    ctr = Cm + fwd * 1.0 + up * 0.02          # at 60 mm the frame is ~0.34 × 0.6 m one metre out: the figs' 0.4 m of twig fills it
    import bmesh
    mats = fk.tree_mats('fig')
    # the twig: rises from lower-left (an off-frame branch) to the growing tip upper-right, gently curved, tapering
    base, tip = ctr - right * 0.34 - up * 0.42 + fwd * 0.04, ctr + right * 0.10 + up * 0.26 - fwd * 0.02
    bend = right * -0.05 + up * 0.03
    path = [base.lerp(tip, k / 12) + bend * math.sin(math.pi * k / 12) for k in range(13)]
    cu = bpy.data.curves.new('shoot', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth, cu.bevel_resolution = 0.011, 3
    sp = cu.splines.new('BEZIER')
    sp.bezier_points.add(len(path) - 1)
    for k, (bp, q) in enumerate(zip(sp.bezier_points, path)):
        bp.co = q
        bp.handle_left_type = bp.handle_right_type = 'AUTO'
        bp.radius = 1.15 - 0.55 * k / 12                       # thick at the base, thin at the green tip
    sh = bpy.data.objects.new('shoot', cu)
    kit.COL.objects.link(sh)
    # a YOUNG fig shoot is smooth and grey-green (v3 preview: the old-trunk bark scan read as a dark stick)
    sm = bpy.data.materials.new('YoungShoot')
    sm.use_nodes = True
    nt = sm.node_tree
    bs = nt.nodes['Principled BSDF']
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 60.0
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = pt.hex_lin('#5E6A4C')   # v6: v5's pale sage read as plastic tubing
    ramp.color_ramp.elements[1].color = pt.hex_lin('#858C70')
    nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bs.inputs['Base Color'])
    bs.inputs['Roughness'].default_value = 0.55
    cu.materials.append(sm)
    cu.bevel_depth = 0.0105                      # a fig shoot is a finger-thick stem, not a vine (v4); v5 at 0.014 read as a pipe
    D = (tip - base).normalized()
    # leaves FACE THE LENS (the big lobed fig blade is what says "fig"; v3's tree-style cards were edge-on), each on a petiole
    # from a node on the twig, alternating sides, the youngest small at the tip
    rng = random.Random(21)
    toC = (Cm - ctr).normalized()
    lme = bpy.data.meshes.new('shoot_leaves')
    lbm = bmesh.new()
    uvl = lbm.loops.layers.uv.new()
    pet = []
    spec = [(2, -1, 0.42, 0.09), (5, 1, 0.40, 0.085), (8, -1, 0.34, 0.075), (10, 1, 0.24, 0.06), (12, -1, 0.13, 0.04)]   # node, side, size, petiole (v5: blades ~12× a fig, short thick petioles)
    for (kk, side, size, plen) in spec:
        n0 = path[kk]
        outv = (right * side * 0.8 + up * 0.6 - D * 0.25).normalized()
        lb = n0 + outv * plen * 0.5                       # leaf base at the end of the petiole
        ax = (outv + up * 0.3).normalized()               # blade points outward and a little up
        nrm = (toC + Vector((rng.uniform(-0.35, 0.35), rng.uniform(-0.35, 0.35), rng.uniform(-0.2, 0.3)))).normalized()
        ax = (ax - nrm * ax.dot(nrm)).normalized()
        sd = ax.cross(nrm).normalized()
        w = size
        cup, sag = rng.uniform(0.12, 0.22), rng.uniform(0.08, 0.16)
        G = 4
        grid = []
        for iv in range(G + 1):
            v = iv / G
            row = []
            for iu in range(G + 1):
                u = iu / G * 2 - 1
                off = nrm * (-cup * u * u * w * 0.3 - sag * v * v * size * 0.35)
                row.append(lbm.verts.new(lb + sd * (u * w / 2) + ax * (v * size) + off))
            grid.append(row)
        mi = rng.randrange(len(mats['leaves']))
        for iv in range(G):
            for iu in range(G):
                f = lbm.faces.new((grid[iv][iu], grid[iv][iu + 1], grid[iv + 1][iu + 1], grid[iv + 1][iu]))
                f.material_index = mi
                f.smooth = True
                for lp, (du, dv) in zip(f.loops, [(0, 0), (1, 0), (1, 1), (0, 1)]):
                    lp[uvl].uv = ((iu + du) / G, (iv + dv) / G)
        pet.append((n0, lb + ax * size * 0.13))            # v6: run the petiole into the blade's sinus (the card's alpha margin left stubs)
    lbm.to_mesh(lme)
    lbm.free()
    lv = bpy.data.objects.new('shoot_leaves', lme)
    kit.COL.objects.link(lv)
    for mm in mats['leaves']:
        lme.materials.append(mm)
    pm = bpy.data.materials.new('Petiole')                 # v6: petioles are leaf-green, not the twig's grey (v5 white stubs)
    pm.use_nodes = True
    pm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = pt.hex_lin('#5C7434')
    pm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.5
    for k, (p0, p1) in enumerate(pet):                     # petioles: thin green stalks, slightly arched
        pc = bpy.data.curves.new(f'petiole{k}', 'CURVE')
        pc.dimensions = '3D'
        pc.bevel_depth, pc.bevel_resolution = 0.0055, 2
        ps = pc.splines.new('BEZIER')
        ps.bezier_points.add(2)
        for bp, q in zip(ps.bezier_points, (p0, p0.lerp(p1, 0.5) + up * 0.004, p1)):
            bp.co = q
            bp.handle_left_type = bp.handle_right_type = 'AUTO'
        po = bpy.data.objects.new(f'petiole{k}', pc)
        kit.COL.objects.link(po)
        pc.materials.append(pm)
    # the paggim: small green pear-shaped figs in the leaf axils along the last part of the twig
    fm = bpy.data.materials.new('Paggim')
    fm.use_nodes = True
    b_ = fm.node_tree.nodes['Principled BSDF']
    # paggim skin: matt green with the fig's pale freckles (lenticels), a touch yellower toward the eye
    fnt = fm.node_tree
    vz = fnt.nodes.new('ShaderNodeTexVoronoi')
    vz.inputs['Scale'].default_value = 900.0
    fr_ = fnt.nodes.new('ShaderNodeMapRange')
    fr_.inputs['From Min'].default_value, fr_.inputs['From Max'].default_value = 0.0, 0.12
    fr_.inputs['To Min'].default_value, fr_.inputs['To Max'].default_value = 1.0, 0.0
    fnt.links.new(vz.outputs['Distance'], fr_.inputs['Value'])
    mixc = fnt.nodes.new('ShaderNodeMix')
    mixc.data_type = 'RGBA'
    mixc.inputs['A'].default_value = pt.hex_lin('#6F8E32')
    mixc.inputs['B'].default_value = pt.hex_lin('#C9D69A')
    fnt.links.new(fr_.outputs['Result'], mixc.inputs['Factor'])
    fnt.links.new(mixc.outputs['Result'], b_.inputs['Base Color'])
    b_.inputs['Roughness'].default_value = 0.62
    b_.inputs['Subsurface Weight'].default_value = 0.08
    figs = []
    for k, kk in enumerate((5, 6, 7, 8, 9, 10, 11)):
        side = (1 if k % 2 else -1)
        q = path[kk] + (right * side * 0.012) - fwd * 0.006            # in the leaf axil, just off the twig surface
        bm = bmesh.new()
        prof = [(0.0, 0.0), (0.009, 0.004), (0.016, 0.014), (0.018, 0.026), (0.014, 0.036), (0.006, 0.043), (0.0, 0.046)]
        rings = []
        for (r, h) in prof:
            rings.append([bm.verts.new((r * math.cos(j / 16 * 6.283), r * math.sin(j / 16 * 6.283), -h)) for j in range(16)])
        for i in range(len(rings) - 1):
            for j in range(16):
                bm.faces.new((rings[i][j], rings[i][(j + 1) % 16], rings[i + 1][(j + 1) % 16], rings[i + 1][j]))
        m2 = bpy.data.meshes.new(f'paggim{k}')
        bm.to_mesh(m2)
        bm.free()
        for pp in m2.polygons:
            pp.use_smooth = True
        o = bpy.data.objects.new(f'paggim{k}', m2)
        kit.COL.objects.link(o)
        m2.materials.append(fm)
        o.location = q
        # the narrow (stalk) end at the twig, the round eye end pointing out and a little down
        outd = (right * side * 0.8 - fwd * 0.3 - up * 0.35 + Vector((rng.uniform(-0.2, 0.2), rng.uniform(-0.2, 0.2), 0))).normalized()
        o.rotation_euler = Vector((0, 0, 1)).rotation_difference(outd).to_euler()
        s_ = rng.uniform(0.9, 1.15) * (0.6 - 0.025 * k)         # paggim ~1.5–2.2 cm (v4 read as peas next to small leaves, v5 as beads), smaller toward the tip
        o.location = q + outd * (0.046 * s_ + 0.002)          # the mesh's tapered neck (z −0.046) sits on the twig
        o.scale = (s_, s_, s_)
        figs.append(o)
    tgt = sum((o.location for o in figs), Vector()) / len(figs)
    C = Cm
    cam = fk.camera('CAM_macro', C, tgt, lens=60, fstop=2.8, focus=tgt)
    if lv is not None:
        # keep the figs readable: pull aside any of the shoot's own leaves that cover them (rays from the lens, middle 75 %)
        import bmesh as _bm
        sc = kit.SC
        sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
        bpy.context.view_layer.update()          # the new camera's matrix_world is identity until the view layer updates
        fr = [cam.matrix_world @ v for v in cam.data.view_frame(scene=sc)]   # tr, br, bl, tl
        dsub = (tgt - C).length
        cards, names = set(), set()
        dg = bpy.context.evaluated_depsgraph_get()
        for j in range(60):
            for i in range(34):
                u, v = 0.2 + 0.6 * i / 33, 0.2 + 0.6 * j / 59
                top, bot = fr[3].lerp(fr[0], u), fr[2].lerp(fr[1], u)
                d = (top.lerp(bot, v) - C).normalized()
                o = C.copy()
                for _ in range(60):
                    hit, wl, nor, idx, ob, _m = sc.ray_cast(dg, o, d)
                    if not hit or (wl - C).length > dsub - 0.03:
                        break
                    if ob.original.name == lv.name:
                        cards.add(idx // 9)
                    names.add(ob.original.name)
                    o = wl + d * 0.002
        bmL = _bm.new()
        bmL.from_mesh(lv.data)
        bmL.faces.ensure_lookup_table()
        kill = [f for f in bmL.faces if f.index // 9 in cards]
        _bm.ops.delete(bmL, geom=kill, context='FACES')
        bmL.to_mesh(lv.data)
        bmL.free()
        print('macro: pulled aside', len(cards), 'leaves from the line of sight; hit', sorted(names), flush=True)
    pts = {f'fig{k}': tuple(o.location) for k, o in enumerate(figs)}
    for o in figs:
        o.hide_render = not preview          # the preview shows the figs (for checking); the final plate is the background only
    done('macro', cam, pts, 128, preview)
    if not preview:
        # only the figs, everything else held out (alpha) → popped one by one in Remotion on "little early figs"
        for o in kit.SC.objects:
            if o.type in ('MESH', 'CURVE') and not o.name.startswith('paggim'):
                o.is_holdout = True
        for o in figs:
            o.hide_render = False
        kit.SC.render.film_transparent = True
        pt.render_still(OUT / 'macro_figs.png', cam)


def plate_dead(preview):
    # "in the morning, as they passed by" (Mark 11:20): a low warm morning sun through thin haze, not a flat grey sky
    # (v2 preview: overcast HDRI = dull grey; the tree small at the right edge and two disciples OUTSIDE the frame)
    land = setup('qwantani_morning_puresky_4k.hdr', SUN_AZ, 0.9, haze=('#C9B9A2', 2400.0, 0.7), grassy=0.75)
    br, lv, tips, z = fig(land, 'dead', roots=1.0, leaf_mult=0.75)
    cx, cy = TREE[0] - 2.0, TREE[1] - 13.0
    zc = ground_of(land, cx, cy)[0]
    dress(land, 8, grass=0.8, flowers=0.35, keep_clear=lambda x, y: math.hypot(x - cx, y - cy) < 0.7)
    C, T = (cx, cy, zc + 1.65), (TREE[0] + 0.6, TREE[1] + 10.0, z + 0.7)   # eye level (ground-relative); tree on the right third
    cam = fk.camera('CAM_dead', C, T, lens=30, fstop=5.6, focus=(TREE[0], TREE[1], z + 1.2))
    g = lambda x, y: (x, y, ground_of(land, x, y)[0])
    # the group stands on the near side of the tree, all inside the frame (≈ x 1.7…8.3 m at this distance); v3: Andrew was cut
    # by the left edge → he stands a step BEHIND, between Christ and Peter
    done('dead', cam, {'tree': (TREE[0], TREE[1], z), 'christ': g(TREE[0] - 3.0, 11.6), 'peter': g(TREE[0] - 1.5, 11.0),
                       'andrew': g(TREE[0] - 2.3, 12.6), 'john': g(TREE[0] + 1.7, 11.2)}, 96, preview)


def olives14_view(land):
    """The S14 camera + the dead fig that frames it — shared with fig_temple_fall.py so the collapse layer matches exactly."""
    T = (fl.TX, fl.TY + 20, fl.TZ + 18)
    # v2 preview: at y 134 the camera stood in a hollow — the slope in front rose above the eye line and hid the whole Temple.
    # Walk back UP the Mount of Olives until a ray from eye height is no longer stopped by the ground before the Temple
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    C = None
    for yy in range(134, -40, -6):
        gz = ground_of(land, -30.0, yy)[0]
        if gz is None:
            continue
        c = Vector((-30.0, yy, gz + 1.8))
        dv = Vector(T) - c
        hit, loc, nor, idx, ob, _m = kit.SC.ray_cast(dg, c, dv.normalized(), distance=dv.length)
        terrain = hit and (ob.name in ('mid', 'far') or ob in land['near'] or ob.name.startswith(('mid', 'far', 'ground')))
        if not terrain:          # the line now reaches the Temple complex (its east portico at worst)
            C = tuple(c)
            break
    if C is None:
        C = (-30.0, 0.0, ground_of(land, -30, 0)[0] + 1.8)
    print('olives14: clear view of the Temple from', tuple(round(v, 1) for v in C), flush=True)
    # the dead fig FRAMES the view from the left: at 85 mm the frame is only ±1.4 m wide 12 m out, so the trunk stands just
    # outside the left edge and only its bare branches reach in (v2 preview: 6 m out, 0.55 m aside = a tree across the Temple)
    d = (Vector(T) - Vector(C)).xy.normalized()
    fx, fy = C[0] + d.x * 12.0 - d.y * 2.3, C[1] + d.y * 12.0 + d.x * 2.3
    def corridor(x, y):          # nothing planted on the line of sight to the Temple (keeps near olives out of the view)
        rx, ry = x - C[0], y - C[1]
        along = rx * d.x + ry * d.y
        return 4.0 < along < 400.0 and abs(-rx * d.y + ry * d.x) < 3.0 + along * 0.06
    return C, T, (fx, fy), corridor


def olives14_camera(C, zt):
    """S14 camera, shared with fig_temple_fall.py. v3 (owner review 2026-12-08: the falling Temple was only a quarter of the
    frame wide): the SAME spot and 85 mm lens, aimed at the middle of the sanctuary front, with a 1.75× sensor CROP — the
    picture is a centre crop of the 85 mm view (same perspective, nothing faked), so the Temple fills ~45 % of the width and
    sits between the captions (y ≈ 480–660) and the year counter (y ≈ 1400)."""
    aim = (fl.TX, fl.TY + 8, zt + 31)
    cam = fk.camera('CAM_olives14', C, aim, lens=85, fstop=4.0, focus=aim)
    cam.data.sensor_width = cam.data.sensor_height = 36 / 1.75
    return cam


def plate_olives14(preview):
    # 85 mm makes the sanctuary ~1/3 of the frame wide: the detailed Temple, not the far stand-in (flat yellow panels)
    land = setup('industrial_sunset_02_puresky_4k.hdr', 200.0, 0.8, haze=('#B88A64', 2600.0, 0.6), grassy=0.9, temple='near')
    zt = fl.TZ
    C, T, (fx, fy), corridor = olives14_view(land)
    fk.tree('fig', (fx, fy, ground_of(land, fx, fy)[0]), TREE_SEED, scale=1.15, state='dead', roots=0.7, mats=fk.tree_mats('dead_fig'), name='fig_dead14')
    dress(land, 9, grass=0.9, flowers=0.5, road=False, keep_clear=corridor)
    cam = olives14_camera(C, zt)
    done('olives14', cam, {'temple': (fl.TX, fl.TY + 10, zt), 'sanctuary_top': (fl.TX, fl.TY + 8, zt + 58), 'porch': (fl.TX, fl.TY, zt + 30)}, 96, preview)
    if not preview:
        # the same view WITHOUT the sanctuary: the collapse sequence (fig_temple_fall.py) is laid over it
        for o in kit.SC.objects:
            if o.get('sanct'):
                o.hide_render = True
        pt.render_still(OUT / 'olives14_bg.png', cam)


PLATES = {'road': plate_road, 'hook': plate_hook, 'leafy': plate_leafy, 'crown': plate_crown, 'macro': plate_macro,
          'dead': plate_dead, 'olives14': plate_olives14}

if __name__ == '__main__':
    PLATES[kit.arg('--plate', 'road')](kit.flag('--preview'))
