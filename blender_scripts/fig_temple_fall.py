"""FIG TREE v2 — S14 "…the Temple fell" (AD 70): the sanctuary's east front collapses, block by block, REAL rigid bodies.

Plain English: the same 85 mm view from our slope as the `olives14` plate. The sanctuary front (50 × 50 m of white stone, the
porch, the gilded frieze and columns) is rebuilt here from ~900 separate blocks (2.5 × 2 × 5.5 m, ~70 t each). On "fell" the
fire-weakened stones over the porch give way first and the collapse spreads outward and downward (each block is released by a
timed wave, nudged outward a few centimetres — then Bullet does the rest: gravity, collisions, tumbling, piling up on the
court). The lower third stays standing as a smoking ruin. Everything else in the scene is a HOLDOUT (invisible, but it hides
what it should), so the frames are RGBA layers to put over `olives14_bg` (the same view with the sanctuary taken out).

  python3 blender_scripts/fig_temple_fall.py --test        → public/figtree/plates/test_frame.png (mid-collapse)
  python3 blender_scripts/fig_temple_fall.py               → public/figtree/s14/####.png + s14_track.json
"""
import json
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import fig_temple as ft  # noqa: E402
import fig_land as fl  # noqa: E402
import fig_plates_land as fpl  # noqa: E402
import fig_wall_collapse as fwc  # noqa: E402
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector, Matrix  # noqa: E402

kit, pt = fk.kit, fk.pt
FPS = 30
WORDS = fwc.WORDS
OUT = kit.ROOT / 'public' / 'figtree' / 's14'
T_FELL = fwc.word_t('fell', 44.0)
T_NOT = fwc.T_NOT
# v2 (owner review of the PC render, 2026-12-08): starting the break ON "fell" left 0.6 s before the cut — a 50 m front
# needs ~3 s to fall, so only the parapet cracked. The break now starts on "the Temple…" (T_FELL − 0.6 = AD 70 on screen)
# and runs ~2× faster, so the whole upper front is pouring down before the cut to S15.
T_COLL = T_FELL - 0.6
T0 = T_COLL - 0.2
F = lambda t: int(round((t - T0) * FPS)) + 1
END = F(T_NOT + 0.15)


def block(name, cx, cy, cz, sx, sy, sz, mat, front=None, spikes=0):
    """one stone. sx/sy/sz are HALF sizes. front = a second material for the face toward us (temple −y → world −Y: the
    gold plates are sheets ON the stone face, so only that face is gold). spikes = golden spikes along the top front edge
    (the parapet), built into the same mesh so they fall with their stone."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2.0)          # sx/sy/sz are HALF sizes (v2 test: size=1 built every block at half size → a wall of floating tiles)
    for v in bm.verts:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    if front is not None:
        for fc in bm.faces:
            fc.material_index = 1 if fc.normal.y < -0.9 else 0
    for k in range(spikes):
        x = -sx + (k + 0.5) * 2 * sx / spikes
        r = bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=0.12, radius2=0.0, depth=1.8)
        for v in r['verts']:
            v.co += Vector((x, -sy + 0.35, sz + 0.9))
        for fc in {f for v in r['verts'] for f in v.link_faces}:
            fc.material_index = 0
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    kit.COL.objects.link(o)
    me.materials.append(mat)
    if front is not None:
        me.materials.append(front)
    o.location = (cx, cy, cz)
    b = o.modifiers.new('Bevel', 'BEVEL')
    b.width, b.segments, b.limit_method = 0.06, 1, 'ANGLE'
    return o


def cut_row(lo, hi, grid0, step, forced):
    """x intervals for one course: the running-bond grid, plus FORCED cuts at the facade's feature edges (door opening,
    gold jambs, gold-plate edges) so every feature has a straight edge like the standing Temple; grid cuts closer than
    0.6 m to a forced cut are dropped (no slivers)."""
    cuts = {lo, hi} | {c for c in forced if lo < c < hi}
    g = grid0
    while g < hi:
        if g > lo and all(abs(g - c) > 0.6 for c in forced):
            cuts.add(g)
        g += step
    cs = sorted(cuts)
    return [(a, b) for a, b in zip(cs, cs[1:]) if b - a > 0.25]


def build(preview=False):
    ft.SANCT_MODE = 'none'
    land = fpl.setup('industrial_sunset_02_puresky_4k.hdr', 200.0, 0.8, haze=('#B88A64', 2600.0, 0.6), grassy=0.9, temple='near')
    sc = kit.SC
    zt = fl.TZ
    C, T, (fx, fy), corridor = fpl.olives14_view(land)
    cam = fpl.olives14_camera(C, zt)      # v3: the same 1.75× crop as the plate
    # EXACTLY what stands in front in the olives14 plate (the dead fig at the left edge, the grass, stones, olives) so the
    # falling blocks are hidden behind them (holdouts) — same seed and placement as fig_plates_land.plate_olives14
    fk.tree('fig', (fx, fy, fpl.ground_of(land, fx, fy)[0]), fpl.TREE_SEED, scale=1.15, state='dead', roots=0.7,
            mats=fk.tree_mats('dead_fig'), name='fig_dead14')
    fpl.dress(land, 9, grass=0.9, flowers=0.5, road=False, keep_clear=corridor)
    fk.haze_all()
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'CURVE'):
            if o.name.startswith(('pave_', 'court_pave')):
                # the court floors are hidden from this camera behind the court walls anyway, but they must still BOUNCE
                # the warm morning light up onto the facade: as holdouts they bounced nothing and the white marble came out
                # 16 % short in red (cold blue-grey) next to the olives14 plate (LESSONS: holdouts kill bounce light)
                o.visible_camera = False
            else:
                o.is_holdout = True
    # the sanctuary front, in WORLD coords (temple frame is mirrored in x: world = (TX − x, TY + y, TZ + z))
    W = lambda x, y, z: (fl.TX - x, fl.TY + y, fl.TZ + z)
    # the SAME white marble as the standing sanctuary in olives14 (fig_temple.mats()['marble']: rock_boulder_dry, scale 0.08,
    # paint #F6F2EA × 0.78) — the v3 test used the cream wall limestone and read cold blue-grey next to the plate. The real
    # gaps between blocks are the joints (no painted joint texture); only a faint soot at the very top (smoke over the
    # parapet) — heavier soot read as a different building at the cut from olives14
    stone = fwc.limestone('SanctStone', zt + 8.5 + 52, paint='#F6F2EA', paint_amt=0.78, scale=0.08)
    gold = ft.mats()['gold']
    z0 = 5.5 + 3.0
    bpy.ops.rigidbody.world_add()
    rw = sc.rigidbody_world
    rw.substeps_per_frame = 10
    rw.solver_iterations = 20
    rw.point_cache.frame_start, rw.point_cache.frame_end = 1, END + 2
    sc.frame_start, sc.frame_end = 1, END
    # the court floor + inner-court walls as passive colliders (invisible: they are already in the holdout scene)
    bpy.ops.mesh.primitive_cube_add(size=1, location=W(0, -20, 5.5 - 0.5))
    fl_ = bpy.context.active_object
    fl_.scale = (92, 130, 1)
    fl_.hide_render = True
    bpy.context.view_layer.objects.active = fl_
    bpy.ops.rigidbody.object_add(type='PASSIVE')
    fl_.rigid_body.friction, fl_.rigid_body.restitution = 0.8, 0.05
    blocks = []
    rng = random.Random(70)
    bw, bh, bd = 2.5, 2.0, 5.5
    # the standing facade's layout (fig_temple._sanctuary, W = H = 50 m): porch opening 10 × 35 m with a gold inner frame
    # (0.8 m) and gold-plated inner walls; gold plates between the columns 25–39 m; gold frieze 40–43 m; a cornice that
    # projects 2.3 m; a gold parapet with golden spikes on top
    porch_w, porch_h, jamb = 10.0, 34.0, 0.8
    gold_x = ((-21.6, -10.9), (10.9, 21.6), (-7.5, -6.8), (6.8, 7.5))
    for j in range(25):                       # 25 courses × 2 m = 50 m
        zc = z0 + j * bh + bh / 2
        zr = zc - z0
        forced = []
        if zr < porch_h + bh:
            forced += [-porch_w / 2 - jamb, -porch_w / 2, porch_w / 2, porch_w / 2 + jamb]
        if 25.0 < zr < 39.0:
            forced += [c for ab in gold_x for c in ab]
        for i, (x0, x1) in enumerate(cut_row(-25.0, 25.0, -25 + (j % 2) * bw / 2, bw, forced)):
            xc = (x0 + x1) / 2
            in_open = abs(xc) < porch_w / 2
            in_jamb = porch_w / 2 < abs(xc) < porch_w / 2 + jamb
            for k in range(2):                # two blocks deep (front 0–5.5, back 5.5–11)
                yc = k * bd + bd / 2
                if in_open and zr < porch_h:
                    continue                  # the porch opening
                front = None
                if 40.0 < zr < 43.0:
                    mat = gold                # the gilded frieze course
                elif (in_jamb and zr < porch_h) or (zr < porch_h + bh and abs(xc) < porch_w / 2 + jamb):
                    mat = gold                # the gold door frame + gold-plated porch walls + the gold lintel course
                else:
                    mat = stone
                    if k == 0 and 25.0 < zr < 39.0 and any(a_ <= xc <= b_ for a_, b_ in gold_x):
                        front = gold          # gold sheets on the face only
                o = block(f'sb{j}_{i}_{k}', *W(xc, yc, zc), (x1 - x0) / 2 - 0.01, bd / 2 - 0.01, bh / 2 - 0.01, mat, front)
                blocks.append((o, xc, zr, k))
    # the cornice: a projecting course of slabs at 43–44.2 m in front of the wall face (y −2.3…0) — first to go
    for i, (x0, x1) in enumerate(cut_row(-26.0, 26.0, -26.0, bw, [])):
        xc = (x0 + x1) / 2
        o = block(f'cor{i}', *W(xc, -1.15, z0 + 43.6), (x1 - x0) / 2 - 0.01, 1.14, 0.59, stone)
        blocks.append((o, xc, 43.6, 0))
    # the gold parapet (50–50.8 m) with its golden spikes, one slab per 2.5 m
    for i, (x0, x1) in enumerate(cut_row(-25.4, 25.4, -25.4, bw, [])):
        xc = (x0 + x1) / 2
        o = block(f'par{i}', *W(xc, 2.35, z0 + 50.4), (x1 - x0) / 2 - 0.01, 3.94, 0.39, gold, spikes=2)
        blocks.append((o, xc, 50.4, 2))
    # the engaged columns as drums beside the porch and at the corners (white marble, gilded capital drum); centred 1.45 m
    # out so the 1.4 m drums just clear the wall face (overlapping rigid bodies explode apart on release)
    for xcol in (-25 + 1.6, -porch_w / 2 - 4.2, porch_w / 2 + 4.2, 25 - 1.6):
        for d in range(13):
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1.4, depth=2.98, location=W(xcol, -1.45, z0 + 1.5 + d * 3.0))
            o = bpy.context.active_object
            o.data.materials.append(stone if d < 12 else gold)
            blocks.append((o, xcol, 1.5 + d * 3.0, -1))
    # inside the porch: the deep, unlit porch reads as one dark opening in the olives14 plate (fig_temple 'porch_void',
    # m['dark']). Same here, recessed 0.6 m behind the gold jambs, so nothing changes at the cut from olives14 — and a
    # PASSIVE collider (zrel < 15): stones that fall into the opening pile up at its mouth
    porch = block('porch_void', *W(0, 5.75, z0 + porch_h / 2), porch_w / 2 - 0.02, 5.15, porch_h / 2 - 0.02, ft.mats()['dark'])
    blocks.append((porch, 0.0, 7.0, 3))
    # every block: Bullet body, kinematic until its release frame (the collapse wave), then dynamic with a small outward nudge
    f_fell = F(T_COLL)
    # ONE operator for all ~1,000 blocks: a per-object bpy.ops.rigidbody.object_add re-evaluates the whole land scene (tens
    # of thousands of grass/olive objects) every call — the v2 test sat in this loop for 90+ minutes
    for ob_ in sc.objects:
        if ob_.select_get():
            ob_.select_set(False)
    for o, xc, zrel, k in blocks:
        o.select_set(True)
    bpy.context.view_layer.objects.active = blocks[0][0]
    bpy.ops.rigidbody.objects_add(type='ACTIVE')
    for o, xc, zrel, k in blocks:
        o.select_set(False)
    for o, xc, zrel, k in blocks:
        r = o.rigid_body
        r.collision_shape = 'CONVEX_HULL' if k == 2 else ('BOX' if k >= 0 else 'CYLINDER')
        r.mass = 2500 * o.dimensions.x * o.dimensions.y * o.dimensions.z
        r.friction, r.restitution = 0.7, 0.08
        r.collision_margin = 0.02
        # wave: starts above the porch (x≈0, z≈38 m), spreads sideways 9 m/s and down 7 m/s; the lower 30 % never goes
        dist = math.hypot(xc / 9.0, max(0.0, 38 - zrel) / 7.0)
        if zrel < 15 or (zrel < 22 and abs(xc) > 14):
            r.type = 'PASSIVE'                # the ruin that stays
            continue
        rel = f_fell + int(dist * FPS * 0.26) + rng.randint(0, 2)
        r.kinematic = True
        loc0, rot0 = o.location.copy(), o.rotation_euler.copy()
        o.keyframe_insert('location', frame=1)
        o.keyframe_insert('location', frame=rel - 3)
        o.keyframe_insert('rotation_euler', frame=rel - 3)
        # outward (toward us = −Y) and down over 3 frames ≈ 4–6 m/s: the burnt core behind the front has given way, so the
        # courses topple OUTWARD and tumble instead of dropping straight down in place
        o.location = loc0 + Vector((rng.uniform(-0.04, 0.04), -0.40 - 0.20 * rng.random(), -0.10))
        o.rotation_euler = (rot0.x - rng.uniform(0.06, 0.14), rot0.y + rng.uniform(-0.06, 0.06), rot0.z + rng.uniform(-0.04, 0.04))
        o.keyframe_insert('location', frame=rel)
        o.keyframe_insert('rotation_euler', frame=rel)
        r.keyframe_insert('kinematic', frame=rel - 1)
        r.kinematic = False
        r.keyframe_insert('kinematic', frame=rel)
        o.location, o.rotation_euler = loc0, rot0
        for fc in fwc._fcurves(o.animation_data.action):
            for kp in fc.keyframe_points:
                kp.interpolation = 'CONSTANT' if fc.data_path == 'rigid_body.kinematic' else 'BEZIER'
    # the body behind the front: a burnt shell (static, sooty)
    body = block('naos_body_burnt', *W(0, 11 + 19.5, z0 + 20.5), 17.5, 19.5, 20.5, fwc.limestone('BodySoot', zt + 8.5 + 10))
    # the warm morning air (aerial perspective) is added per MATERIAL by fk.haze_all(), which ran above, before these stone
    # materials existed: the v3/v4 tests' marble had no haze and read cold blue-grey next to the plate while the (older,
    # already hazed) gold matched. Haze the new materials too (haze_all skips the ones done already)
    fk.haze_all()
    return cam, blocks, land


if __name__ == '__main__':
    test = kit.flag('--test')
    cam, blocks, land = build()
    sc = kit.SC
    kit.render_setup((1080, 1920), 64 if test else int(kit.arg('--samples', 32)), False)
    sc.cycles.adaptive_threshold = 0.04
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.film_transparent = True
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.5
    OUT.mkdir(parents=True, exist_ok=True)
    tf = F(T_FELL + 0.3)
    track = {'T0': T0, 'fps': FPS, 'fell': F(T_FELL), 'coll': F(T_COLL), 'end': END, 'impacts': {}}
    zprev, vprev = {}, {}
    for f in range(1, END + 1):
        sc.frame_set(f)
        # impacts for the sound: a block that was falling fast and suddenly slows has hit something (energy ∝ v²)
        e = 0.0
        for o in blocks:
            ob = o[0] if isinstance(o, (tuple, list)) else o
            z = ob.matrix_world.translation.z
            v = z - zprev.get(ob.name, z)
            if vprev.get(ob.name, 0.0) < -0.12 and v > vprev[ob.name] * 0.4:
                e += vprev[ob.name] ** 2
            zprev[ob.name], vprev[ob.name] = z, v
        if e > 0:
            track['impacts'][f] = round(e, 3)
        if test:
            if f == tf:
                pt.render_still(kit.ROOT / 'public' / 'figtree' / 'plates' / 'test_frame.png', cam)
                print('TEST FRAME', f)
                break
            continue
        if f > 1 and f < F(T_COLL) - 3:
            continue                       # nothing moves before the break: frame 1 stands for all of them
        if '--skip-existing' in sys.argv and (OUT / f'{f:04d}.png').exists():
            continue
        pt.render_still(OUT / f'{f:04d}.png', cam)
        print('frame', f, '/', END, flush=True)
    if not test:                          # a --test run stops early: never overwrite the full track with a partial one
        (OUT / 's14_track.json').write_text(json.dumps(track))
