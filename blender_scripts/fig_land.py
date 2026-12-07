"""FIG TREE v2 — the real geography for every outdoor plate: the western slope of the Mount of Olives (Bethphage road),
the Kidron valley, the Temple Mount and Jerusalem beyond, the Judean hills behind (land frame: camera looks +Y = WEST,
+X = north = screen-right, z 0 = our road). Heights follow the real ones: the road ≈ 760 m, the Kidron bed ≈ 610 m,
the Temple court ≈ 735 m, the Upper City ≈ 770 m (so the Temple sits a little BELOW us across a deep valley).

Spring (Passover week, late March/April): green grass and red anemones on terra rossa, grey limestone outcrops, dry-stone
terraces, groves of silver-green olives (the Mount's name), a few carobs, almonds past flowering, cypresses near houses.
Trees are all different: every one grown from its own seed, scale and shape, plus scanned shrubs from Poly Haven.
"""
import math
import random
import sys
import pathlib

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import fig_temple as ft  # noqa: E402
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector, Matrix  # noqa: E402

kit, pt = fk.kit, fk.pt
TX, TY, TZ = -150.0, 950.0, -25.0          # the Temple court centre (temple frame origin) in land coords


def sstep(a, b, x):
    u = min(1.0, max(0.0, (x - a) / (b - a)))
    return u * u * (3 - 2 * u)


def base(y):
    """the long section from our slope down to the Kidron, up to the Temple, across the city to the western hills."""
    z = -0.12 * min(y, 150)
    z += -130 * sstep(150, 640, y)                 # down to the Kidron bed (≈ −150)
    z += 95 * sstep(640, 820, y)                   # up the Ophel / the foot of the east wall (≈ −55 → wall 30 m tall)
    # v3 (fig review): the Upper City was 18 m BELOW the Temple court, so from the Mount of Olives it hid behind the Temple walls
    # and only bare far hills showed (orange "dunes"). Real profile: the Tyropoeon valley just west of the Mount, then the Upper
    # City (Herod's palace quarter) climbing to ~30 m ABOVE the court, the western hills beyond
    z += -5 * sstep(1000, 1120, y)                 # the Tyropoeon valley
    z += 63 * sstep(1150, 1450, y)                 # the Upper City climbs (≈ +5 = 30 m over the court at TZ −25)
    z += 25 * sstep(1450, 2200, y) + 60 * sstep(2200, 3200, y)
    return z


def mid_fn(seed):
    def fn(x, y):
        z = base(y) + 6 * fk.noise.noise(fk.V(x * 0.01 + seed, y * 0.01, 0)) + 2 * fk.noise.noise(fk.V(x * 0.05, y * 0.05 + seed, 1))
        z += 0.00004 * x * x                       # the valley bends round: higher on both sides far out
        # flat under the Temple Mount platform (hidden by its walls)
        tx, ty = x - TX, y - TY
        if -265 < tx < 230 and -160 < ty < 140:
            z = min(z, TZ - 30)
        return z
    return fn


def near_fn(seed, terr=True):
    rng = random.Random(seed)
    ph = [rng.uniform(0, 6) for _ in range(12)]
    lines = [(lambda x, k=k: 20 + k * 9.0 + 1.6 * math.sin(x * 0.05 + ph[k]) + 0.8 * math.sin(x * 0.17 + ph[k] * 2)) for k in range(12)]

    def fn(x, y):
        z = base(y) + 0.35 * fk.noise.noise(fk.V(x * 0.08 + seed, y * 0.08, 0)) + 0.12 * fk.noise.noise(fk.V(x * 0.4, y * 0.4 + seed, 0))
        if terr:
            for L in lines:                             # terraces step DOWN away from us (their walls face west, below)
                u = (y - L(x)) / 0.6
                if u > 0:
                    z -= 0.55 * (1 if u >= 1 else u * u * (3 - 2 * u))
            z += 0.55 * sum(1 for L in lines if y > L(x)) * 0.0      # (kept for clarity: benches stay level)
        return z
    return fn, (lines if terr else [])


def road_mesh(name, pts, width, ground, mat):
    """a dirt road: a ribbon draped on the ground with UVs (u along, v across) — the material fades its edges into the grass."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    uvl = bm.loops.layers.uv.new()
    rows = []
    acc = 0.0
    for i, p in enumerate(pts):
        a = pts[max(0, i - 1)]
        b = pts[min(len(pts) - 1, i + 1)]
        d = (Vector(b) - Vector(a)).normalized()
        n = Vector((-d.y, d.x))
        if i:
            acc += (Vector(p) - Vector(pts[i - 1])).length
        row = []
        for k in range(7):
            v = k / 6
            q = Vector(p) + n * (v - 0.5) * width
            z, _ = fk.ground_z([ground], q.x, q.y)
            row.append((bm.verts.new((q.x, q.y, (z or 0) + 0.03)), (acc / width, v)))
        rows.append(row)
    for i in range(len(rows) - 1):
        for k in range(6):
            f = bm.faces.new((rows[i][k][0], rows[i][k + 1][0], rows[i + 1][k + 1][0], rows[i + 1][k][0]))
            for lp, uv in zip(f.loops, (rows[i][k][1], rows[i][k + 1][1], rows[i + 1][k + 1][1], rows[i + 1][k][1])):
                lp[uvl].uv = uv
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    kit.COL.objects.link(o)
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    return o


def road_mat():
    """packed dirt + limestone grit, wheel/foot-worn centre, edges dissolving into grass (alpha by v + noise)."""
    # pale limestone dust (a MULTIPLY tint can only darken: the grey scan read as asphalt) → paint it toward packed dust and
    # keep ~45 % of the scan's grit and stones
    m = kit.tex_mat('Road', 'rocky_trail', scale=0.5, paint='#BC9C70', paint_amt=0.6)    # warm packed earth: reads apart from the limestone walls
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    uv = pt.node(nt, 'ShaderNodeUVMap', (-1300, -700))
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-1100, -700))
    nt.links.new(uv.outputs['UV'], sep.inputs['Vector'])
    e = pt.node(nt, 'ShaderNodeMath', (-900, -700))
    e.operation = 'PINGPONG'
    e.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs['Y'], e.inputs[0])            # 0 at the edges → 0.5 in the middle
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-1100, -900))
    ns.inputs['Scale'].default_value = 8.0
    ns.inputs['Detail'].default_value = 6
    ad = pt.node(nt, 'ShaderNodeMath', (-750, -760))
    ad.operation = 'MULTIPLY_ADD'
    ad.inputs[2].default_value = -0.12
    nt.links.new(ns.outputs['Fac'], ad.inputs[0])
    ad.inputs[1].default_value = 0.22
    ad2 = pt.node(nt, 'ShaderNodeMath', (-600, -720))
    ad2.operation = 'ADD'
    nt.links.new(e.outputs['Value'], ad2.inputs[0])
    nt.links.new(ad.outputs['Value'], ad2.inputs[1])
    mr = pt.node(nt, 'ShaderNodeMapRange', (-450, -720))
    mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.04, 0.18     # wider solid track (the Jericho road)
    nt.links.new(ad2.outputs['Value'], mr.inputs['Value'])
    nt.links.new(mr.outputs['Result'], bsdf.inputs['Alpha'])
    return m


def far_mat():
    # spring hillside: light olive-green grass over pale limestone (the v2 tint read as a dark asphalt band at grazing angles)
    return fk.blend_mat('FarGround', [('aerial_grass_rock', 0.012, '#D2D0A4', 0.25), ('aerial_rocks_02', 0.02, '#ECE2CA', 0.2)],
                        lambda nt: [fk.patch_fac(nt, 0.003, 0.45, 0.7)])


def city_mesh(name, region, seed, n, zfn, mats, avoid=None, tall=(4, 9)):
    """Jerusalem's houses as ONE mesh (fast): flat-roofed limestone courtyard houses with parapets, a few tiled roofs,
    random size, height and shade (two plaster mats + ashlar), packed tighter near the Temple."""
    rng = random.Random(seed)
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    x0, x1, y0, y1 = region

    def boxm(a, b, c, d, z0, z1, mi):
        r = bmesh.ops.create_cube(bm, size=1.0)
        for v in r['verts']:
            v.co = Vector(((v.co.x + 0.5) * (b - a) + a, (v.co.y + 0.5) * (d - c) + c, (v.co.z + 0.5) * (z1 - z0) + z0))
        for f in {f for v in r['verts'] for f in v.link_faces}:
            f.material_index = mi
    for k in range(n):
        x, y = rng.uniform(x0, x1), rng.uniform(y0, y1)
        if avoid and avoid(x, y):
            continue
        z = zfn(x, y)
        if z is None:
            continue
        w, d, h = rng.uniform(6, 15), rng.uniform(6, 13), rng.uniform(*tall)
        mi = rng.choice([0, 0, 1, 1, 2])
        boxm(x - w / 2, x + w / 2, y - d / 2, y + d / 2, z - 4, z + h, mi)
        boxm(x - w / 2, x + w / 2, y - d / 2, y + d / 2, z + h, z + h + 0.55, mi)
        if rng.random() < 0.35:     # an upper room on part of the roof
            boxm(x - w / 2, x - w / 2 + w * 0.45, y - d / 2, y - d / 2 + d * 0.5, z + h, z + h + 3.2, mi)
        if rng.random() < 0.08:
            boxm(x - w / 2 - 0.3, x + w / 2 + 0.3, y - d / 2 - 0.3, y + d / 2 + 0.3, z + h + 0.55, z + h + 1.5, 3)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    kit.COL.objects.link(o)
    for m in mats:
        me.materials.append(m)
    return o


def temple(detail='far', fire=0.0):
    """Herod's Temple placed in the land (mirrored so the Royal Stoa is on the SOUTH = screen-left when looking west)."""
    root = ft.herod_temple(detail, with_city=False)
    root.location = (TX, TY, TZ)
    root.scale = (-1, 1, 1)
    return root


def jerusalem(mid, seed=3, n=2600):
    m = ft.mats()
    mats = [m['plaster'], m['plaster2'], m['ashlar_fine'], m['roof_tile']]
    zf = lambda x, y: fk.ground_z([mid], x, y)[0]

    def avoid(x, y):
        tx, ty = x - TX, y - TY
        return (-275 < tx < 240 and -170 < ty < 150) or y < 830
    city_mesh('city_west', (TX - 700, TX + 700, TY + 160, TY + 1300), seed, n, zf, mats, avoid)
    city_mesh('city_south', (TX - 900, TX - 260, TY - 120, TY + 400), seed + 1, n // 3, zf, mats, avoid)   # City of David / Ophel (left)
    city_mesh('city_north', (TX + 260, TX + 700, TY - 100, TY + 500), seed + 2, n // 4, zf, mats, avoid, tall=(4, 7))


def olive_protos(n=5, seed=11):
    """n distinct olive trees (different seeds and sizes) far below the scene, to be copied (linked data) over the slopes."""
    om = fk.tree_mats('olive')
    out = []
    for k in range(n):
        br, lv, _ = fk.tree('olive', (k * 30, 0, -900), seed * 50 + k, scale=1.0, mats=om, name=f'oproto{k}')
        if br.type == 'CURVE':
            # a CURVE is re-tessellated for EVERY copy (500 grove trees → ~10 GB); as a MESH all copies share one geometry
            dg = bpy.context.evaluated_depsgraph_get()
            me = bpy.data.meshes.new_from_object(br.evaluated_get(dg))
            mo = bpy.data.objects.new(br.name + '_mesh', me)
            kit.COL.objects.link(mo)
            mo.matrix_world = br.matrix_world.copy()
            bpy.data.objects.remove(br)
            br = mo
        br.hide_render = True
        if lv:
            lv.hide_render = True
        out.append((br, lv))
    return out


def scatter_trees(protos, ground, n, region, seed, density=None, scale=(0.7, 1.3), avoid=None):
    rng = random.Random(seed)
    placed = 0
    tries = 0
    while placed < n and tries < n * 12:
        tries += 1
        x, y = rng.uniform(region[0], region[1]), rng.uniform(region[2], region[3])
        if avoid and avoid(x, y):
            continue
        if density and rng.random() > density(x, y):
            continue
        z, nr = fk.ground_z([ground], x, y)
        if z is None or nr.z < 0.8:
            continue
        br, lv = rng.choice(protos)
        s = rng.uniform(*scale)
        yaw = rng.uniform(0, 6.283)
        for src in (br, lv):
            if src is None:
                continue
            o = src.copy()
            kit.COL.objects.link(o)
            o.hide_render = False
            off = Vector(src.location) - Vector(protos[0][0].location) if False else Vector((0, 0, 0))
            o.matrix_world = Matrix.Translation((x, y, z - 0.1)) @ Matrix.Rotation(yaw, 4, 'Z') @ Matrix.Scale(s, 4) @ \
                Matrix.Translation(-Vector((src.location.x, src.location.y, src.location.z))) @ src.matrix_world
        placed += 1
    return placed


def build(seed=1, grassy=1.0, near=(-60, 60, -14, 150), detail_temple='far', groves=True, hdr=None):
    """the whole land: near slope (fine, with grass particles later), mid valley + city + Temple, far hills."""
    G = fk.ground_mat('Ground', grassy)
    nf, lines = near_fn(seed)
    edges = [near[2], 3.0, 9.0, 22.0, 55.0, near[3]]
    chunks = []
    for k in range(len(edges) - 1):
        y0, y1 = edges[k], edges[k + 1]
        ny = max(8, int((y1 - y0) / (0.3 if y1 < 25 else 0.6)))
        nx = int((near[1] - near[0]) / (0.3 if y1 < 25 else 0.6))
        chunks.append(fk.terrain(f'near{k}', near[0], near[1], y0, y1 + 0.02, (nx, ny), nf, G))
    near_t = chunks
    FM = far_mat()
    # the flanks start EXACTLY at the near slope's height along their join (terrace drops included, 0.6 m under it so the sheets
    # overlap) and only then rise and roll — v2's flanks ignored the ~6 m of terraces: a raised edge the lens looked UNDER
    def flank(x, y, edge, dist, seed_):
        yy = min(y, near[3])
        return nf(edge, yy) - 0.6 + 0.04 * dist + 3 * fk.noise.noise(fk.V(x * 0.03, y * 0.03, seed_)) * min(1.0, dist / 30.0)
    flank_l = lambda x, y: flank(x, y, near[0], near[0] - x, 2)
    flank_r = lambda x, y: flank(x, y, near[1], x - near[1], 4)
    # v2 (fig review): the 12 terraces step the near slope DOWN ~6.6 m, but 'mid' started at base() + noise — a 6–12 m LEDGE
    # with a gap under it: wide lenses looked UNDER the far sheet (its dark underside = an "asphalt band"; it also shadowed the
    # flanks). Now mid starts exactly at the height of whatever ends at the seam and blends into its own shape over 150 m
    def seam(x):
        if near[0] <= x <= near[1]:
            return nf(x, near[3])
        return flank_l(x, near[3]) if x < near[0] else flank_r(x, near[3])
    mfn0 = mid_fn(seed)
    def mfn(x, y):
        s0 = seam(x) - 3.0         # 3 m BELOW its neighbours: the flank/near grids sample the bumps differently (19 vs 16 m
                                   # cells), so −0.3 still left gaps to look under; a drop facing away from the camera is never seen
        return s0 + (mfn0(x, y) - s0) * sstep(near[3], near[3] + 150, y)
    mid = fk.terrain('mid', -1600, 1600, near[3] - 2, 3300, (200, 230), mfn, FM)
    farf0 = lambda x, y: base(3300) + 40 + 160 * fk.noise.noise(fk.V(x * 0.0009 + seed, y * 0.0009, 0)) + 60 * fk.noise.noise(fk.V(x * 0.003, y * 0.003, seed))
    # v4 olives14 (ray-cast: viewdot < 0 at 3.7–4.5 km): 'far' began up to 200 m ABOVE mid's back edge — a cliff with a gap
    # under it; an 85 mm lens looked UP at its underside (the bare orange 'dune'; its groves sat on top, unseen). Now it starts
    # 3 m under mid's edge and rises into its own hills over 1.6 km, so the slope we see is the top surface, groves and all
    def farf(x, y):
        s0 = mfn0(x, 3250.0) - 3.0
        return s0 + (farf0(x, y) - s0) * sstep(3250.0, 4850.0, y)
    fk.terrain('far', -9000, 9000, 3250, 12000, (150, 90), farf, FM)
    # the Mount of Olives' own flanks left and right of the near ground (so a wide lens never sees an edge)
    fk.terrain('flankL', -1600, near[0] + 0.5, near[2] - 400, near[3] + 0.5, (80, 90), flank_l, FM)
    fk.terrain('flankR', near[1] - 0.5, 1600, near[2] - 400, near[3] + 0.5, (80, 90), flank_r, FM)
    fk.terrain('behind', -1600, 1600, near[2] - 900, near[2] - 399, (40, 30), lambda x, y: 0.03 * (near[2] - y), FM)
    temple(detail_temple)
    jerusalem(mid)
    if groves:
        protos = olive_protos(5, seed)
        # olive groves on our slope and down into the Kidron (the Mount of Olives); thinner across the valley
        # a real grove is dense (~1 tree / 100–150 m²): thick on the visible band just past our near ground, thinner beyond
        # v2 road preview: the valley floor 150–330 m out read as a bare grey band → the Kidron groves (Gethsemane) thick there
        # …and on the slope down into the Kidron (200–420 m out), which the camera sees beyond the brow
        nk = scatter_trees(protos, mid, 1400, (-400, 400, 200, 420), seed + 19,
                           density=lambda x, y: 0.55 + 0.45 * max(0, fk.noise.noise(fk.V(x * 0.012, y * 0.012, 5)) + 0.4), scale=(0.8, 1.4))
        print('kidron slope olives', nk, flush=True)
        # v3: the valley floor and the far slope below the Temple (330–760 m) read as a bare beige plain from our hill — olive
        # terraces filled the Kidron in the 1st century; big enough (1.1–1.7) to read as texture at 400–900 m
        nv = scatter_trees(protos, mid, 1600, (-900, 900, 330, 760), seed + 23,
                           density=lambda x, y: 0.45 + 0.55 * max(0, fk.noise.noise(fk.V(x * 0.008, y * 0.008, 7)) + 0.3), scale=(1.1, 1.7),
                           avoid=lambda x, y: abs(x - TX) < 300 and y > 700)
        print('valley floor olives', nv, flush=True)
        # …and the hills west of the city (2.25–3.3 km): from the Mount of Olives at 85 mm v2 showed them as bare orange "dunes";
        # gardens and olive yards covered them. Big scale so they read at 2–3 km through the haze
        nw = scatter_trees(protos, mid, 1800, (-1500, 1500, TY + 1300, 3250), seed + 29,
                           density=lambda x, y: 0.4 + 0.6 * max(0, fk.noise.noise(fk.V(x * 0.004, y * 0.004, 9)) + 0.25), scale=(1.4, 2.2))
        print('western hills olives', nw, flush=True)
        # v4 olives14 preview: the ridge seen behind the Temple at 85 mm is the FAR terrain (3.7–4.5 km, ray-cast), past the
        # western-hills grove → still a bare orange 'dune'. Groves and gardens out there too, big enough to read at 4 km
        nfar = scatter_trees(protos, bpy.data.objects['far'], 2400, (-1800, 1800, 3250, 5600), seed + 31,
                             density=lambda x, y: 0.35 + 0.65 * max(0, fk.noise.noise(fk.V(x * 0.003, y * 0.003, 11)) + 0.25), scale=(2.2, 3.4))
        print('far ridge olives', nfar, flush=True)
        scatter_trees(protos, mid, 2000, (-500, 500, near[3], 330), seed + 9,
                      density=lambda x, y: 0.6 + 0.4 * max(0, fk.noise.noise(fk.V(x * 0.01, y * 0.01, 3)) + 0.4), scale=(0.7, 1.35))
        scatter_trees(protos, mid, 260, (-900, 900, near[3], 700), seed + 5,
                      density=lambda x, y: 0.25 + 0.75 * max(0, fk.noise.noise(fk.V(x * 0.006, y * 0.006, 7)) + 0.3), scale=(0.7, 1.35))
        scatter_trees(protos, bpy.data.objects['flankL'], 120, (-700, -62, near[2] - 200, near[3]), seed + 6, scale=(0.7, 1.3))
        scatter_trees(protos, bpy.data.objects['flankR'], 120, (62, 700, near[2] - 200, near[3]), seed + 7, scale=(0.7, 1.3))
    return {'near': near_t, 'mid': mid, 'lines': lines, 'fn': nf, 'edges': edges}
