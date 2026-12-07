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
T0 = T_FELL - 0.2
F = lambda t: int(round((t - T0) * FPS)) + 1
END = F(T_NOT + 0.15)


def block(name, cx, cy, cz, sx, sy, sz, mat):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2.0)          # sx/sy/sz are HALF sizes (v2 test: size=1 built every block at half size → a wall of floating tiles)
    for v in bm.verts:
        v.co = Vector((v.co.x * sx, v.co.y * sy, v.co.z * sz))
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    kit.COL.objects.link(o)
    me.materials.append(mat)
    o.location = (cx, cy, cz)
    b = o.modifiers.new('Bevel', 'BEVEL')
    b.width, b.segments, b.limit_method = 0.06, 1, 'ANGLE'
    return o


def build(preview=False):
    ft.SANCT_MODE = 'none'
    land = fpl.setup('industrial_sunset_02_puresky_4k.hdr', 200.0, 0.8, haze=('#B88A64', 2600.0, 0.6), grassy=0.9, temple='near')
    sc = kit.SC
    zt = fl.TZ
    C, T, (fx, fy), corridor = fpl.olives14_view(land)
    cam = fk.camera('CAM_olives14', C, T, lens=85, fstop=4.0, focus=T)
    # EXACTLY what stands in front in the olives14 plate (the dead fig at the left edge, the grass, stones, olives) so the
    # falling blocks are hidden behind them (holdouts) — same seed and placement as fig_plates_land.plate_olives14
    fk.tree('fig', (fx, fy, fpl.ground_of(land, fx, fy)[0]), fpl.TREE_SEED, scale=1.15, state='dead', roots=0.7,
            mats=fk.tree_mats('dead_fig'), name='fig_dead14')
    fpl.dress(land, 9, grass=0.9, flowers=0.5, road=False, keep_clear=corridor)
    fk.haze_all()
    for o in list(bpy.data.objects):
        if o.type in ('MESH', 'CURVE'):
            o.is_holdout = True
    # the sanctuary front, in WORLD coords (temple frame is mirrored in x: world = (TX − x, TY + y, TZ + z))
    W = lambda x, y, z: (fl.TX - x, fl.TY + y, fl.TZ + z)
    stone = fwc.limestone('SanctStone', zt + 8.5 + 46)          # white stone, soot rolling down from the top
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
    porch_w, porch_h = 10.0, 35.0
    for j in range(25):                       # 25 courses × 2 m = 50 m
        zc = z0 + j * bh + bh / 2
        off = (j % 2) * bw / 2
        nx = int(50 / bw) + 1
        for i in range(nx):
            x0 = -25 + i * bw - off
            x1 = min(25, x0 + bw)
            x0 = max(-25, x0)
            if x1 - x0 < 0.4:
                continue
            xc = (x0 + x1) / 2
            for k in range(2):                # two blocks deep (front 0–5.5, back 5.5–11)
                yc = k * bd + bd / 2
                if abs(xc) < porch_w / 2 and zc < z0 + porch_h:
                    continue                  # the porch opening
                mat = gold if 40.0 < (zc - z0) < 43.0 else stone            # the gilded frieze course
                o = block(f'sb{j}_{i}_{k}', *W(xc, yc, zc), (x1 - x0) / 2 - 0.01, bd / 2 - 0.01, bh / 2 - 0.01, mat)
                blocks.append((o, xc, zc - z0, k))
    # the engaged columns as drums beside the porch and at the corners
    for xcol in (-25 + 1.6, -porch_w / 2 - 4.2, porch_w / 2 + 4.2, 25 - 1.6):
        for d in range(13):
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1.4, depth=2.98, location=W(xcol, -0.9, z0 + 1.5 + d * 3.0))
            o = bpy.context.active_object
            o.data.materials.append(stone if d < 12 else gold)
            blocks.append((o, xcol, 1.5 + d * 3.0, -1))
    # every block: Bullet body, kinematic until its release frame (the collapse wave), then dynamic with a small outward nudge
    f_fell = F(T_FELL)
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
        r.collision_shape = 'BOX' if k >= 0 else 'CYLINDER'
        r.mass = 2500 * o.dimensions.x * o.dimensions.y * o.dimensions.z
        r.friction, r.restitution = 0.7, 0.08
        r.collision_margin = 0.02
        # wave: starts above the porch (x≈0, z≈38 m), spreads sideways 9 m/s and down 7 m/s; the lower 30 % never goes
        dist = math.hypot(xc / 9.0, max(0.0, 38 - zrel) / 7.0)
        if zrel < 15 or (zrel < 22 and abs(xc) > 14):
            r.type = 'PASSIVE'                # the ruin that stays
            continue
        rel = f_fell + int(dist * FPS * 0.55) + rng.randint(0, 3)
        r.kinematic = True
        loc0, rot0 = o.location.copy(), o.rotation_euler.copy()
        o.keyframe_insert('location', frame=1)
        o.keyframe_insert('location', frame=rel - 3)
        o.keyframe_insert('rotation_euler', frame=rel - 3)
        o.location = loc0 + Vector((0, -0.12 - 0.05 * rng.random(), -0.06))       # outward (toward us = −Y) and down
        o.rotation_euler = (rot0.x - rng.uniform(0.02, 0.06), rot0.y + rng.uniform(-0.03, 0.03), rot0.z)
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
    tf = F(T_FELL + 0.6)
    track = {'T0': T0, 'fps': FPS, 'fell': F(T_FELL), 'end': END, 'impacts': {}}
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
        if f > 1 and f < F(T_FELL) - 1:
            continue                       # nothing moves before "fell": frame 1 stands for all of them
        if '--skip-existing' in sys.argv and (OUT / f'{f:04d}.png').exists():
            continue
        pt.render_still(OUT / f'{f:04d}.png', cam)
        print('frame', f, '/', END, flush=True)
    if not test:                          # a --test run stops early: never overwrite the full track with a partial one
        (OUT / 's14_track.json').write_text(json.dumps(track))
