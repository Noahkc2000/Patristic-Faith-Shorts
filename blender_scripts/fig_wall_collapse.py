"""FIG TREE v2 — S15 payoff: "…not one stone left on another." (Mark 13:2) — REAL rigid-body physics in Blender.

Plain English: the upper courses of the Temple Mount wall, built like the real Herodian wall (limestone ashlars 1 m high,
1–4 m long, each with a flat drafted margin round a slightly raised boss, laid dry without mortar, each course set back a
little). In AD 70 Roman soldiers prised the blocks off the top and threw them down onto the street below — the pile is still
there by Robinson's Arch. Here each top block is levered outward ON its spoken word (a small kinematic tilt = anticipation),
then Blender's Bullet rigid-body solver takes over: it topples, falls under gravity, hits the stones already lying in the
street, bounces a little (limestone, low restitution), slides and settles. The camera is static (2D push-in in Remotion).

  python3 blender_scripts/fig_wall_collapse.py --test           → public/figtree/plates/test_frame.png (64 samples, one frame)
  python3 blender_scripts/fig_wall_collapse.py                  → public/figtree/s15/####.png + s15_track.json
"""
import json
import math
import pathlib
import random
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import fig_plates as fp  # noqa: E402
import bpy  # noqa: E402
import bmesh  # noqa: E402
from mathutils import Vector  # noqa: E402

kit, pt = fk.kit, fk.pt
FPS = 30
WORDS = json.loads((kit.ROOT / 'src' / 'data' / 'figtree_words.json').read_text())
OUT = kit.ROOT / 'public' / 'figtree' / 's15'


def word_t(w, after=45.0):
    for x in WORDS:
        if x['start'] >= after and x['word'].strip('.,!?;:"\'').lower() == w:
            return x['start']
    raise KeyError(w)


T_NOT = word_t('not', 46.0)
T_ONE = word_t('one', T_NOT)
T_STONE = word_t('stone', T_NOT)
T_LEFT = word_t('left', T_NOT)
T_ANOTHER = word_t('another', T_NOT)
T0 = T_NOT - 0.6                      # sim starts 0.6 s before "not" (blocks rest, dust settles from earlier falls)
T1 = T_ANOTHER + 1.0                  # past the cut (cut is 0.45 s after the last word ends)
F = lambda t: int(round((t - T0) * FPS)) + 1


def ashlar_mesh(name, L, H, D, seed, boss=0.045, margin=0.12):
    """a Herodian ashlar: rectangular block, bevelled arrises, a flat drafted margin round the face and a raised,
    slightly rough boss in the middle (on the outward face +Y... we build it facing −Y = toward the street)."""
    rng = random.Random(seed)
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * L, v.co.y * D, v.co.z * H))
    bm.faces.ensure_lookup_table()
    face = min(bm.faces, key=lambda f: f.calc_center_median().y)     # the outer face (−Y)
    r = bmesh.ops.inset_individual(bm, faces=[face], thickness=margin, depth=0)
    bmesh.ops.inset_individual(bm, faces=[face], thickness=0.02, depth=-boss)   # bevelled step up to the boss
    bmesh.ops.subdivide_edges(bm, edges=[e for e in face.edges], cuts=6, use_grid_fill=True)
    off = Vector((rng.random() * 40, rng.random() * 40, 0))
    for v in bm.verts:
        if v.co.y < -D / 2 - boss * 0.5:                                # roughen the boss a little (pick-dressed)
            v.co.y -= fk.noise.noise(v.co * 3.0 + off) * 0.012
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = False
    return me


def chunk_mesh(name, size, seed):
    rng = random.Random(seed)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size * rng.uniform(1.0, 1.8), v.co.y * size * rng.uniform(0.8, 1.3), v.co.z * size * 0.75))
    for _ in range(3):
        n = Vector((rng.uniform(-1, 1), rng.uniform(-1, 1), rng.uniform(-0.2, 1))).normalized()
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=n * size * rng.uniform(0.15, 0.4), plane_no=n, clear_outer=True)
        edges = [e for e in bm.edges if len(e.link_faces) < 2]
        if edges:
            bmesh.ops.holes_fill(bm, edges=edges, sides=0)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=2, use_grid_fill=True)
    off = Vector((seed * 1.3, 2.1, 0.7))
    for v in bm.verts:
        v.co += v.normal * fk.noise.noise(v.co * 4 + off) * size * 0.06
    zmin = min(v.co.z for v in bm.verts)
    for v in bm.verts:
        v.co.z -= zmin
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    return me


def bevel(o, w=0.03):
    m = o.modifiers.new('Bevel', 'BEVEL')
    m.width, m.segments, m.limit_method, m.angle_limit = w, 2, 'ANGLE', math.radians(40)


def limestone(name='Herodian', soot_top=6.5, paint='#E4D9C4', paint_amt=0.55, scale=1.1):
    """pale Jerusalem limestone (meleke): cream, fine-grained, a little weathered. Each block gets its own slight shade
    (Object Info random), and fire soot streaks DOWN from the top courses (world Z mask × vertical-stretched noise)."""
    # paint/paint_amt/scale: optional (defaults = the v2 wall look); fig_temple_fall passes the sanctuary's white marble values
    m = kit.tex_mat(name, 'rock_boulder_dry', scale=scale, paint=paint, paint_amt=paint_amt, nor=1.1, rough_mul=1.05)
    nt = m.node_tree
    bsdf = nt.nodes['Principled BSDF']
    base = bsdf.inputs['Base Color'].links[0].from_socket
    oi = pt.node(nt, 'ShaderNodeObjectInfo', (-700, 700))
    mr = pt.node(nt, 'ShaderNodeMapRange', (-500, 700))
    mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = 0.84, 1.06
    nt.links.new(oi.outputs['Random'], mr.inputs['Value'])
    shade = pt.node(nt, 'ShaderNodeMix', (-300, 600))
    shade.data_type = 'RGBA'
    shade.blend_type = 'MULTIPLY'
    shade.inputs['Factor'].default_value = 1.0
    nt.links.new(base, shade.inputs['A'])
    cmb = pt.node(nt, 'ShaderNodeCombineColor', (-450, 560))
    for k in ('Red', 'Green', 'Blue'):
        nt.links.new(mr.outputs['Result'], cmb.inputs[k])
    nt.links.new(cmb.outputs['Color'], shade.inputs['B'])
    # soot: stronger high up (smoke rolled over the top of the wall), in vertical streaks, patchy
    tc = pt.node(nt, 'ShaderNodeTexCoord', (-1300, 900))
    sep = pt.node(nt, 'ShaderNodeSeparateXYZ', (-1100, 1000))
    nt.links.new(tc.outputs['Generated'] if False else tc.outputs['Object'], sep.inputs['Vector'])
    gz = pt.node(nt, 'ShaderNodeVectorTransform', (-1100, 1150))
    gpos = pt.node(nt, 'ShaderNodeNewGeometry', (-1300, 1150))
    gs = pt.node(nt, 'ShaderNodeSeparateXYZ', (-950, 1150))
    nt.links.new(gpos.outputs['Position'], gs.inputs['Vector'])
    zr = pt.node(nt, 'ShaderNodeMapRange', (-750, 1150))
    zr.inputs['From Min'].default_value, zr.inputs['From Max'].default_value = soot_top - 4.0, soot_top + 2.0
    nt.links.new(gs.outputs['Z'], zr.inputs['Value'])
    mp = pt.node(nt, 'ShaderNodeMapping', (-950, 900))
    mp.inputs['Scale'].default_value = (2.2, 2.2, 0.35)          # tall streaks
    nt.links.new(gpos.outputs['Position'], mp.inputs['Vector'])
    ns = pt.node(nt, 'ShaderNodeTexNoise', (-750, 900))
    ns.inputs['Scale'].default_value = 1.6
    ns.inputs['Detail'].default_value = 8
    ns.inputs['Roughness'].default_value = 0.62
    nt.links.new(mp.outputs['Vector'], ns.inputs['Vector'])
    nr = pt.node(nt, 'ShaderNodeMapRange', (-550, 900))
    nr.inputs['From Min'].default_value, nr.inputs['From Max'].default_value = 0.42, 0.66
    nt.links.new(ns.outputs['Fac'], nr.inputs['Value'])
    mul = pt.node(nt, 'ShaderNodeMath', (-350, 950))
    mul.operation = 'MULTIPLY'
    nt.links.new(nr.outputs['Result'], mul.inputs[0])
    nt.links.new(zr.outputs['Result'], mul.inputs[1])
    cl = pt.node(nt, 'ShaderNodeMath', (-220, 950))
    cl.operation = 'MULTIPLY'
    cl.inputs[1].default_value = 0.85
    cl.use_clamp = True
    nt.links.new(mul.outputs['Value'], cl.inputs[0])
    soot = pt.node(nt, 'ShaderNodeMix', (-120, 600))
    soot.data_type = 'RGBA'
    nt.links.new(cl.outputs['Value'], soot.inputs['Factor'])
    nt.links.new(shade.outputs['Result'], soot.inputs['A'])
    soot.inputs['B'].default_value = pt.hex_lin('#2A241F')
    nt.links.new(soot.outputs['Result'], bsdf.inputs['Base Color'])
    return m


def build(test=False):
    kit.init()
    sc = kit.SC
    fp.world('industrial_sunset_02_puresky_4k.hdr', 200, 0.55)      # smoke-dimmed low sun behind the burning city
    fk.HAZE.update(col='#9A7A64', d0=25, d1=500.0, amt=0.3)
    stone = limestone('Herodian', 7.5)
    soot = limestone('HerodianFallen', 0.6)          # blocks already thrown down: soot all over (they lay in the burning)
    street = fk.blend_mat('Street', [('marble_01', 0.28, '#C9BCA4', 0.5), ('dry_ground_rocks', 0.35, '#A8987E', 0.6)],
                          lambda nt: [fk.patch_fac(nt, 0.22, 0.3, 0.5)])   # Herodian flagstones half-buried in dust + grit
    ground = fk.box_obj if hasattr(fk, 'box_obj') else None
    # street (Herodian paving) and the ground beyond
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, -14, 0))
    st = bpy.context.active_object
    st.data.materials.append(street)
    st.name = 'Street'
    bpy.ops.rigidbody.world_add()
    rw = sc.rigidbody_world
    rw.substeps_per_frame = 20
    rw.solver_iterations = 30
    rw.point_cache.frame_start = 1
    rw.point_cache.frame_end = F(T1) + 2
    sc.frame_start, sc.frame_end = 1, F(T1)
    bpy.context.view_layer.objects.active = st
    bpy.ops.rigidbody.object_add(type='PASSIVE')
    st.rigid_body.friction = 0.8
    st.rigid_body.restitution = 0.1
    rng = random.Random(70)
    # the wall: 9 courses, each set back 3 cm (Herodian batter), random lengths; the face at y = 0
    blocks, falling = [], []
    z = 0.0
    courses = [1.15, 1.1, 1.05, 1.05, 1.0, 1.0, 1.0, 0.95, 0.95]
    xw = (-9.0, 9.0)
    for c, H in enumerate(courses):
        x = xw[0] - rng.uniform(0, 1.5)
        setback = 0.03 * c
        while x < xw[1]:
            L = rng.uniform(1.4, 3.6) if c < 7 else rng.uniform(1.2, 2.4)
            me = ashlar_mesh(f'ash{c}_{len(blocks)}', L - 0.012, H - 0.01, 1.2, c * 100 + len(blocks))
            o = bpy.data.objects.new(me.name, me)
            kit.COL.objects.link(o)
            me.materials.append(stone)
            bevel(o)
            o.location = (x + L / 2, 0.6 + setback, z + H / 2)
            o.rotation_euler = (0, 0, rng.uniform(-0.004, 0.004))
            blocks.append((o, c, L, H))
            x += L
        z += H
    top = [b for b in blocks if b[1] == len(courses) - 1]
    nxt = [b for b in blocks if b[1] == len(courses) - 2]
    # rubble ALREADY in the street (thrown down earlier): big blocks lying at angles, broken, half-buried in debris
    for k in range(16):
        L = rng.uniform(1.0, 3.2)
        me = ashlar_mesh(f'rub{k}', L, rng.uniform(0.8, 1.1), 1.1, 900 + k)
        o = bpy.data.objects.new(me.name, me)
        kit.COL.objects.link(o)
        me.materials.append(soot)
        bevel(o, 0.05)
        lie = rng.choice([0, 0, math.pi / 2])            # lying on a face or on its side, a little tilted on debris
        o.rotation_euler = (lie + rng.uniform(-0.12, 0.12), rng.uniform(-0.12, 0.12), rng.uniform(0, math.pi))
        o.location = (rng.uniform(-7.5, 7.5), rng.uniform(-7.0, -1.6), 0.45 if lie == 0 else 0.55)
        blocks.append((o, -2, L, 1.0))
    chipsM = limestone('Chips', 2.0)
    pr = [fk.proto('stone_01'), fk.proto('rock_07'), fk.proto('rock_09')]     # real scanned stones, 7–30 cm
    for q in pr:
        q.data.materials.clear()
        q.data.materials.append(chipsM)
    near_foot = lambda x, y: 0.3 + 0.7 * math.exp(-((y + 1.4) / 2.4) ** 2)        # debris thickest at the wall foot
    fk.scatter(pr, st, 260, (-10, 10, -9, -0.6), 71, scale=(0.6, 2.6), max_slope=0.5, sink=0.02, tilt=0.7, density_fn=near_foot)
    # broken limestone chunks (blocks that split on impact): a cube cut by 3 random planes, edges roughened
    for k in range(34):
        me = chunk_mesh(f'chunk{k}', rng.uniform(0.25, 0.75), 3000 + k)
        o = bpy.data.objects.new(me.name, me)
        kit.COL.objects.link(o)
        me.materials.append(soot if k % 3 else chipsM)
        x, y = rng.uniform(-9, 9), rng.uniform(-7.5, -0.9)
        if rng.random() > near_foot(x, y):
            y = rng.uniform(-2.6, -0.9)
        o.location = (x, y, -0.03)
        o.rotation_euler = (rng.uniform(-0.3, 0.3), rng.uniform(-0.3, 0.3), rng.uniform(0, 6.28))
    # Bullet bodies: limestone ~2500 kg/m³, low bounce, high friction
    for o, c, L, H in blocks:
        bpy.context.view_layer.objects.active = o
        o.select_set(True)
        bpy.ops.rigidbody.object_add(type='ACTIVE' if c >= len(courses) - 2 else 'PASSIVE')
        rb = o.rigid_body
        rb.collision_shape = 'BOX'
        rb.mass = 2500 * L * H * 1.2
        rb.friction = 0.75
        rb.restitution = 0.12
        rb.linear_damping = 0.04
        rb.angular_damping = 0.1
        if rb.type == 'ACTIVE':
            rb.use_deactivation = True
            rb.use_start_deactivated = True               # the top courses stay put until levered or hit
        rb.collision_margin = 0.005
        o.select_set(False)
    # let the old rubble settle BEFORE the shot: run it as passive at its rest pose (drop it from tiny height so it sits)
    # the levered blocks: one per word, from the visible middle of the top course outward
    order = sorted(top, key=lambda b: abs(b[0].location.x - 0.3))[:5]
    times = [T_NOT, T_ONE, T_STONE, T_LEFT, T_ANOTHER]
    extra = sorted(nxt, key=lambda b: abs(b[0].location.x - 0.8))[:2]
    plan = list(zip(order, times)) + list(zip(extra, [T_STONE + 0.25, T_ANOTHER + 0.15]))
    for (o, c, L, H), t in plan:
        rb = o.rigid_body
        rb.use_start_deactivated = False
        rb.kinematic = True
        f0 = F(t) - 5                                   # 5-frame lever: the block tips outward on its front-bottom edge
        f1 = F(t)
        loc0 = o.location.copy()
        rot0 = o.rotation_euler.copy()
        for f in (1, f0):
            o.keyframe_insert('location', frame=f)
            o.keyframe_insert('rotation_euler', frame=f)
        tilt = math.radians(rng.uniform(16, 22))
        o.rotation_euler = (rot0.x - tilt, rot0.y + rng.uniform(-0.05, 0.05), rot0.z + rng.uniform(-0.06, 0.06))
        o.location = loc0 + Vector((rng.uniform(-0.05, 0.05), -0.42, 0.18))
        o.keyframe_insert('location', frame=f1)
        o.keyframe_insert('rotation_euler', frame=f1)
        rb.keyframe_insert('kinematic', frame=f1 - 1)
        rb.kinematic = False
        rb.keyframe_insert('kinematic', frame=f1)
        o.location, o.rotation_euler = loc0, rot0
        if o.animation_data and o.animation_data.action:
            for fc in fk.fcurves_of(o) if hasattr(fk, 'fcurves_of') else []:
                pass
    # Bezier interpolation on every key (CLAUDE.md camera/animation rule); 'kinematic' is boolean → constant by nature
    for o, *_ in blocks:
        ad = o.animation_data
        if ad and ad.action:
            for fc in _fcurves(ad.action):
                for kp in fc.keyframe_points:
                    kp.interpolation = 'BEZIER' if fc.data_path != 'rigid_body.kinematic' else 'CONSTANT'
    # light: the burning city behind/left — a warm, low key + orange fill from the street fires
    kit.sun(2.4, 4300, (-40, -25, 22), (0, 0, 2), angle=6)   # smoke-veiled sun, front-left
    f = bpy.data.lights.new('FireGlow', 'AREA')
    f.energy = 2600
    f.size = 12
    f.color = pt.kelvin_rgb(2300)
    fo = bpy.data.objects.new('FireGlow', f)
    kit.COL.objects.link(fo)
    fo.location = (6, -16, 3)
    pt.aim(fo, (0, 0, 4))
    fk.haze_all()
    cam = fk.camera('CAM_s15', (1.6, -16.5, 1.1), (0.3, 0, 6.0), lens=28, fstop=4.0, focus=(0.3, -1.0, 6.0))
    for kf in (1, F(T1)):
        cam.keyframe_insert('location', frame=kf)
    return cam, blocks, plan


def _fcurves(action):
    if hasattr(action, 'fcurves') and action.fcurves:
        return list(action.fcurves)
    out = []
    for layer in getattr(action, 'layers', []):
        for strip in layer.strips:
            for cb in strip.channelbags:
                out.extend(cb.fcurves)
    return out


if __name__ == '__main__':
    test = kit.flag('--test')
    cam, blocks, plan = build(test)
    sc = kit.SC
    kit.render_setup((1080, 1920), 64 if test else int(kit.arg('--samples', 40)), False)
    sc.cycles.adaptive_threshold = 0.04
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.film_transparent = True              # the burning sky + smoke are composited behind in Remotion
    sc.render.use_motion_blur = True
    sc.render.motion_blur_shutter = 0.5
    if test:
        mid = F(T_LEFT) + 3
        for f in range(1, mid + 1):
            sc.frame_set(f)                              # step the sim in order up to the test frame
        pt.render_still(kit.ROOT / 'public' / 'figtree' / 'plates' / 'test_frame.png', cam)
        print('TEST FRAME', mid)
    else:
        OUT.mkdir(parents=True, exist_ok=True)
        track = {'T0': T0, 'fps': FPS, 'frames': {}}
        for f in range(1, F(T1) + 1):
            sc.frame_set(f)
            pts = {}
            for (o, c, L, H), t in plan:
                a = pt.world_to_px(cam, o.matrix_world.translation)
                pts[o.name] = [round(a[0], 1), round(a[1], 1), round(o.matrix_world.translation.z, 3)]
            track['frames'][f] = pts
            if '--skip-existing' in sys.argv and (OUT / f'{f:04d}.png').exists():
                continue
            if f < F(T_NOT) - 2 or f > F(T_ANOTHER + 0.75):       # pre-roll / past the cut: simulate, don't render
                continue
            pt.render_still(OUT / f'{f:04d}.png', cam)
            print('frame', f, '/', F(T1), flush=True)
        (OUT / 's15_track.json').write_text(json.dumps(track))
