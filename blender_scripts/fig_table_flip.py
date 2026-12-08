"""FIG TREE v2 — S7 "Jesus overturns the Temple tables" (Mark 11:15) as a REAL rigid-body simulation in the court plate.

Plain English: the same Royal Stoa scene and camera as the `court` plate. The whole Temple is there (so the columns cast the right
shadows and hide what they should), but it is drawn as a HOLDOUT — invisible in this render — and the floor is a SHADOW CATCHER,
so this sequence holds ONLY the moving things (two tables, the coins, the dove baskets) with their shadows, ready to lay over
the plate in Remotion. Christ is 2D; his hands are a hidden kinematic "pusher" box that really shoves the table: Bullet works
out the flip, the crash, the bounce and every coin (silver Tyrian shekels and bronze prutot, real sizes and masses).

  python3 blender_scripts/fig_table_flip.py --sim        → just simulate and print where things end up (fast, for tuning)
  python3 blender_scripts/fig_table_flip.py --test       → one frame (64 samples) to public/figtree/plates/test_frame.png
  python3 blender_scripts/fig_table_flip.py              → public/figtree/s7/####.png (RGBA) + s7_track.json (hand points)
"""
import json
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import fig_plates as fp  # noqa: E402
import fig_plates_temple as fpt  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector, Matrix  # noqa: E402

kit, pt = fk.kit, fk.pt
FPS = 30
WORDS = json.loads((kit.ROOT / 'src' / 'data' / 'figtree_words.json').read_text())
OUT = kit.ROOT / 'public' / 'figtree' / 's7'


def word_t(w, after):
    for x in WORDS:
        if x['start'] >= after and x['word'].strip('.,!?;:"\'').lower() == w:
            return x['start']
    raise KeyError(w)


T_JESUS = word_t('jesus', 18.0)
T_OVER = word_t('overturns', 18.0)
T_TABLES = word_t('tables', 19.5)
T_MY = word_t('my', 20.5)
T0 = 17.88                                  # shot start
F = lambda t: int(round((t - T0) * FPS)) + 1
C, TG = (239.6, -86.0, 1.62), (238.2, -40.0, 3.4)   # = the court plate camera


def P(d, s, z=0.0):
    x, y = fpt.at(C, TG, d, s)
    return Vector((x, y, z))


def axes():
    f = (Vector(TG) - Vector(C)).xy.normalized()
    return Vector((f.x, f.y, 0)), Vector((f.y, -f.x, 0))     # forward, right (on the floor)


def metal(name, col, rough):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = pt.hex_lin(col)
    b.inputs['Metallic'].default_value = 1.0
    b.inputs['Roughness'].default_value = rough
    return m


def coin_mesh(name, r, h):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=h)
    o = bpy.context.active_object
    o.name = name
    bev = o.modifiers.new('Bevel', 'BEVEL')
    bev.width, bev.segments = h * 0.3, 2
    return o


def rb(o, typ='ACTIVE', mass=1.0, shape='BOX', fr=0.6, e=0.3, margin=0.002):
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    bpy.ops.rigidbody.object_add(type=typ)
    r = o.rigid_body
    r.collision_shape = shape
    r.mass = mass
    r.friction = fr
    r.restitution = e
    r.collision_margin = margin
    r.linear_damping = 0.05
    r.angular_damping = 0.12
    o.select_set(False)
    return r


def place(proto_name, loc, yaw, scale):
    o = fk.proto(proto_name).copy()
    o.data = o.data.copy()
    kit.COL.objects.link(o)
    o.hide_render = False
    # Bullet uses the ORIGIN as the centre of mass → move the origin to the middle of the object (a real table is top-heavy:
    # the slab is most of its weight, so its centre of mass sits ~0.6 of the height up)
    zs = [v.co.z for v in o.data.vertices]
    zc = min(zs) + (max(zs) - min(zs)) * (0.62 if 'table' in proto_name else 0.5)
    o.data.transform(Matrix.Translation((0, 0, -zc)))
    o.location, o.rotation_euler, o.scale = (loc[0], loc[1], loc[2] + zc * scale[2]), (0, 0, yaw), scale
    return o


def key_path(o, pts):
    """pts = [(frame, location Vector)] → Bezier location keys on a kinematic pusher."""
    for f, loc in pts:
        o.location = loc
        o.keyframe_insert('location', frame=f)


def build():
    fpt.setup()
    sc = kit.SC
    fk.haze_all()
    # everything already in the scene (the Temple) → holdout; the court floor → shadow catcher
    for o in list(sc.objects):
        if o.type == 'MESH':
            if o.name.startswith('court_pave'):
                o.is_shadow_catcher = True
            else:
                # v2 review: holdouts return NO indirect light — the table lost all bounce from the sunlit paving, columns and
                # roof and rendered near-black (rgb ~15/255 vs ~90 for the plate's stools). Hide the set from the CAMERA only:
                # it still casts shadows and bounces light, and camera rays pass through to the transparent film
                o.visible_camera = False
                o['afa_set'] = True
    fwd, right = axes()
    yaw = math.atan2(right.y, right.x)               # table long axis along the camera's right vector (seen side-on)
    bpy.ops.rigidbody.world_add()
    rw = sc.rigidbody_world
    rw.substeps_per_frame = 40
    rw.solver_iterations = 40
    end = F(T_MY) + 2
    rw.point_cache.frame_start, rw.point_cache.frame_end = 1, end
    sc.frame_start, sc.frame_end = 1, end
    # the floor as a passive collider (a thin box under the paving top at z 0)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(239, -70, -0.25))
    fl = bpy.context.active_object
    fl.scale = (40, 60, 0.5)
    fl.hide_render = True
    rb(fl, "PASSIVE", shape="BOX", fr=0.9, e=0.25)
    # TABLE A — the money-changer's table (a real scanned wooden table, scaled to 1.6 × 0.78 × 0.76 m), side-on to camera
    A0 = P(5.6, 0.05)           # centre of frame: Christ stands BEHIND it facing us and heaves it over TOWARD the camera
    ta = place('wooden_table_02', A0, yaw, (1.4, 1.1, 0.95))
    rb(ta, mass=28, shape="CONVEX_HULL", fr=0.85, e=0.3)
    ta.rigid_body.use_deactivation = False
    topz = 0.8 * 0.95
    # coins on its top: silver shekels (r 1.1 cm, 14 g) and bronze prutot (r 0.75 cm, 2 g), in little stacks and loose
    sil, brz, dull = metal('Silver', '#D8D8D4', 0.32), metal('Bronze', '#B07A44', 0.42), metal('SilverOld', '#A8A8A0', 0.45)
    rng = random.Random(15)
    coins = []
    for k in range(64):
        big = k % 3 != 0
        c = coin_mesh(f'coin{k}', 0.011 if big else 0.0075, 0.0026 if big else 0.0018)
        c.data.materials.append(rng.choice([sil, dull]) if big else brz)
        stack = k < 30
        if stack:
            sx, sy = [(-0.45, 0.12), (-0.15, -0.14), (0.25, 0.1)][k % 3]
            lvl = k // 3
            loc = A0 + right * sx + fwd * sy + Vector((rng.uniform(-0.002, 0.002), rng.uniform(-0.002, 0.002), topz + 0.002 + lvl * 0.0028))
        else:
            loc = A0 + right * rng.uniform(-0.6, 0.6) + fwd * rng.uniform(-0.26, 0.26) + Vector((0, 0, topz + 0.003))
        c.location = loc
        c.rotation_euler = (0, 0, rng.uniform(0, 6.28))
        r = rb(c, mass=0.014 if big else 0.002, shape='CYLINDER', fr=0.45, e=0.35, margin=0.0005)
        coins.append(c)
    # Christ stands BEHIND the table (far side, facing the camera) and grips its FAR long edge with both hands a shoulder-width
    # apart. The table is driven (kinematic) round the pivot line through its NEAR feet (camera side) — slow start, accelerating
    # heave (the anticipation is in His body) — then let go: Bullet keeps the angular velocity, the table goes over the balance
    # point, crashes upside-down TOWARD us (coins spraying at the lens), bounces a little (wood, e ≈ 0.3) and settles.
    W = ta.dimensions.y
    f_grip, f_heave, f_go = F(T_JESUS + 0.2), F(T_OVER - 0.04), F(T_OVER + 0.2)
    pivot = A0 - fwd * (W / 2 - 0.04)
    pivot_heave(ta, pivot, right, [(1, 0.0), (f_heave, 0.0), (f_heave + 2, 4.0), (f_heave + 4, 15.0), (f_go, 52.0)], f_go)
    f_top = f_go
    # TABLE B — the dove-sellers' bench on the right, baskets (cages) of doves on it; table A crashes into it
    B0 = P(7.2, 1.25)           # the dove-sellers' bench behind on the right, IN frame (doves burst out of its baskets on the crash)
    tb = place('small_wooden_table_01', B0, yaw + 0.12, (1.25, 1.25, 1.25))
    rb(tb, mass=14, shape='CONVEX_HULL', fr=0.55, e=0.3)
    tb.rigid_body.use_deactivation = False
    bz = 0.53 * 1.25
    baskets = []
    for k, (dx, nm) in enumerate(((-0.35, 'wicker_basket_02'), (0.05, 'wicker_basket_01'), (0.4, 'wicker_basket_02'))):
        b = place(nm, B0 + right * dx + Vector((0, 0, bz + 0.002)), yaw + rng.uniform(-0.3, 0.3), (1.0, 1.0, 1.0))
        rb(b, mass=1.2, shape='CONVEX_HULL', fr=0.6, e=0.2)
        baskets.append(b)
    f_s0, f_s1 = F(T_TABLES - 0.1), F(T_TABLES + 0.12)
    hp, push = None, None
    cam = fk.camera('CAM_s7', C, TG, lens=32, fstop=4.0, focus=(*fpt.at(C, TG, 5.6, 0), 0.8))
    return cam, ta, tb, coins, baskets, hp, push, (f_grip, f_heave, f_top, f_go, f_s0, f_s1)


def pivot_heave(o, pivot, axis, keys, release):
    """drive object o round the pivot line (point, horizontal axis) by angle keys [(frame, degrees)], one key per frame
    (smooth interpolation between the given keys), kinematic until `release` → then dynamic, keeping its spin."""
    M0 = o.matrix_world.copy()
    fs = [k[0] for k in keys]
    o.rotation_mode = 'XYZ'
    prev = None
    for f in range(1, release + 1):
        if f < fs[0]:
            continue
        i = max(j for j in range(len(fs)) if fs[j] <= f)
        if i == len(fs) - 1:
            th = keys[-1][1]
        else:
            (fa, a), (fb, b) = keys[i], keys[i + 1]
            u = (f - fa) / max(1, fb - fa)
            th = a + (b - a) * (u * u * (3 - 2 * u) if b - a < 6 else u * u)    # big moves accelerate (a heave)
        R = Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(th), 4, axis) @ Matrix.Translation(-pivot)
        o.matrix_world = R @ M0
        if prev is not None:
            o.rotation_euler = o.matrix_world.to_euler('XYZ', prev)
        prev = o.rotation_euler.copy()
        o.keyframe_insert('location', frame=f)
        o.keyframe_insert('rotation_euler', frame=f)
    r = o.rigid_body
    r.kinematic = True
    r.keyframe_insert('kinematic', frame=release - 1)
    r.kinematic = False
    r.keyframe_insert('kinematic', frame=release)
    o.matrix_world = M0
    for fc in fp_fcurves(o.animation_data.action):
        for kp in fc.keyframe_points:
            kp.interpolation = 'CONSTANT' if fc.data_path == 'rigid_body.kinematic' else 'BEZIER'


def fp_fcurves(action):
    if hasattr(action, 'fcurves') and action.fcurves:
        return list(action.fcurves)
    out = []
    for layer in getattr(action, 'layers', []):
        for strip in layer.strips:
            for cb in strip.channelbags:
                out.extend(cb.fcurves)
    return out


def px(cam, p):
    a = pt.world_to_px(cam, p)
    return [round(a[0], 1), round(a[1], 1)]


if __name__ == '__main__':
    cam, ta, tb, coins, baskets, hp, push, fr = build()
    sc = kit.SC
    end = sc.frame_end
    track = {'T0': T0, 'fps': FPS, 'events': dict(zip(['grip', 'heave', 'top', 'go', 'shove0', 'shove1'], fr)), 'frames': {}}
    kit.render_setup((1080, 1920), 64 if kit.flag('--test') else int(kit.arg('--samples', 48)), False)
    sc.cycles.adaptive_threshold = 0.05
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.view_settings.exposure = fpt.STOA_EV          # same interior exposure as the court plate
    sc.render.film_transparent = True
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.5
    OUT.mkdir(parents=True, exist_ok=True)
    # only the lower 2/3 of the frame can contain the table, its shadow and the coins: render that band (2x faster; the
    # rest stays transparent). Keep the band identical for the reference frame.
    sc.render.use_border = True
    sc.render.use_crop_to_border = False
    sc.render.border_min_x, sc.render.border_max_x = 0.0, 1.0
    sc.render.border_min_y, sc.render.border_max_y = 0.0, 1 - 650 / 1920
    if kit.flag('--ref'):
        # the shadow catcher also catches the ROOF and COLUMN shadows that the court plate already has; render the catcher
        # with every moving object hidden → tools/fig_shadow_fix.py keeps only the EXTRA shadow (table, coins, baskets)
        sc.frame_set(1)
        for o in sc.objects:
            if o.type in ('MESH', 'CURVE') and not o.is_holdout and not o.get('afa_set') and not getattr(o, 'is_shadow_catcher', False):
                o.hide_render = True
        pt.render_still(OUT / 'ref.png', cam)
        print('REF done')
        sys.exit(0)
    test_f = fr[2] + 6
    for f in range(1, end + 1):
        sc.frame_set(f)
        mw = ta.matrix_world
        Lh = 1.13 / 2 - 0.05
        # His two hands on the FAR long edge (local +Y = away from the camera), ±0.30 local units along the length
        track['frames'][f] = {'gripNear': px(cam, mw @ Vector((-0.30, 0.33, 0.79 * 0.38))), 'gripFar': px(cam, mw @ Vector((0.30, 0.33, 0.79 * 0.38))),
                              'farEdgeZ': round((mw @ Vector((0, 0.33, 0.79 * 0.38))).z, 3),
                              'shove': px(cam, tb.matrix_world @ Vector((-0.92 / 2, 0, 0.53 * 0.38))),
                              'tableA': px(cam, mw.translation), 'tableA_rot': [round(math.degrees(v), 1) for v in mw.to_euler()],
                              'tableB': px(cam, tb.matrix_world.translation)}
        if kit.flag('--sim'):
            continue
        if kit.flag('--test'):
            if f == test_f:
                pt.render_still(kit.ROOT / 'public' / 'figtree' / 'plates' / 'test_frame.png', cam)
                print('TEST FRAME', f)
                break
            continue
        if '--skip-existing' in sys.argv and (OUT / f'{f:04d}.png').exists():
            continue
        if 1 < f < fr[1] - 1:
            continue                     # nothing moves before the heave: frame 1 stands for those
        if f > fr[5] + 16 and (OUT / f'{f - 1:04d}.png').exists():
            import shutil                # the table and coins have come to rest: the last frame stands (saves ~7 min a frame)
            shutil.copy(OUT / f'{f - 1:04d}.png', OUT / f'{f:04d}.png')
            print('frame', f, '/', end, '(rest: copied)', flush=True)
            continue
        pt.render_still(OUT / f'{f:04d}.png', cam)
        print('frame', f, '/', end, flush=True)
    if kit.flag('--sim'):
        for f in (fr[1], fr[2], fr[3], fr[3] + 10, end):
            sc.frame_set(f)
        last = track['frames'][end]
        print('SIM events', track['events'], 'end', end)
        for f in (fr[1], fr[2], fr[3], fr[3] + 10, end):
            print('SIM f', f, 'tableA rot', track['frames'][f]['tableA_rot'], 'world', [round(v, 2) for v in ta.matrix_world.translation],
                  'px', track['frames'][f]['tableA'], 'res', sc.render.resolution_x, sc.render.resolution_percentage)
        sc.frame_set(end)
        print('SIM end tableA z', round(ta.matrix_world.translation.z, 3), 'rot', [round(math.degrees(v)) for v in ta.matrix_world.to_euler()],
              'tableB rot', [round(math.degrees(v)) for v in tb.matrix_world.to_euler()],
              'coins on floor', sum(1 for c in coins if c.matrix_world.translation.z < 0.05), '/', len(coins))
    if not kit.flag('--test'):            # a --test run stops early: never overwrite the full track with a partial one
        (OUT / 's7_track.json').write_text(json.dumps(track))
