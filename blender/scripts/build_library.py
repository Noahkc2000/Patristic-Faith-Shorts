"""build_library.py — writes the reusable library files (BLENDER_PRO_PIPELINE.md Parts 3, 5, 6):

  blender/library/materials/master_materials.blend   every master group + preset material, marked as assets with tags
  blender/library/lighting/<rig>.blend               one lighting rig per Part 5.2 recipe (collection RIG_<rig> + world)
  blender/library/cameras/camera_rigs.blend          the Part 6.1 lens table as cameras + move rigs (dolly, crane, orbit,
                                                     handheld), all 9:16 with a 36 mm vertical sensor

    python3 blender/scripts/build_library.py            (bpy module)
    blender -b -P blender/scripts/build_library.py      (desktop Blender 5.2)

How to use a rig in another script:   pt.setup_light_rig('cell_night')   (appends RIG_cell_night + its world)
Each rig sits under an empty RIG_<name>_ROOT at the origin: move/rotate/scale the root to fit the set.
"""
import math
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import bpy  # noqa: E402
import pro_tools as pt  # noqa: E402
import master_materials as mm  # noqa: E402

LIB = pt.LIB


# ------------------------------------------------------------------ lighting rigs (Part 5.2)
def _world(name, hex_color, strength, horizon=None):
    w = bpy.data.worlds.new(name)
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background']
    if horizon:
        # simple vertical gradient: zenith colour -> horizon colour
        tc = nt.nodes.new('ShaderNodeTexCoord')
        sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        ramp = nt.nodes.new('ShaderNodeValToRGB')
        nt.links.new(tc.outputs['Generated'], sep.inputs[0])
        nt.links.new(sep.outputs['Z'], ramp.inputs['Fac'])
        ramp.color_ramp.elements[0].position = 0.5
        ramp.color_ramp.elements[0].color = pt.hex_lin(horizon)
        ramp.color_ramp.elements[1].position = 0.75
        ramp.color_ramp.elements[1].color = pt.hex_lin(hex_color)
        nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    else:
        bg.inputs['Color'].default_value = pt.hex_lin(hex_color)
    bg.inputs['Strength'].default_value = strength
    w.use_fake_user = True
    return w


def _rig(name):
    pt.reset_scene()
    coll = bpy.data.collections.new(f'RIG_{name}')
    bpy.context.scene.collection.children.link(coll)
    root = bpy.data.objects.new(f'RIG_{name}_ROOT', None)
    root.empty_display_type = 'ARROWS'
    coll.objects.link(root)
    return coll, root


def _parent(objs, root):
    for o in objs:
        o.parent = root


def _sun(name, elevation_deg, azimuth_deg, energy, kelvin, angle_deg, coll):
    ld = bpy.data.lights.new(name, 'SUN')
    ld.energy = energy
    ld.color = pt.kelvin_rgb(kelvin)
    ld.angle = math.radians(angle_deg)
    o = bpy.data.objects.new(name, ld)
    coll.objects.link(o)
    o.rotation_euler = (math.radians(90 - elevation_deg), 0, math.radians(azimuth_deg))
    return o


def _note(root, text):
    root['recipe'] = text


RIGS = {}


def rig(fn):
    RIGS[fn.__name__] = fn
    return fn


@rig
def church_night():
    """Night liturgy: candle clusters ~1800 K key, very low cool world fill, red/amber lampadas, chandelier points."""
    c, r = _rig('church_night')
    objs = []
    for i, (x, y) in enumerate([(-2.5, 3.0), (2.5, 3.0), (-1.2, 6.0), (1.2, 6.0)]):        # candle stands (manouali)
        objs.append(pt.point_light(f'CandleCluster_{i}', (x, y, 1.15), 25, radius=0.12, kelvin=1800, collection=c))
    for i, x in enumerate((-3.6, -1.2, 1.2, 3.6)):                                            # lampadas before the icons
        objs.append(pt.point_light(f'Lampada_{i}', (x, 8.6, 2.2), 3, radius=0.04, color=pt.hex_lin('#FF6A3A')[:3], collection=c))
    for i in range(12):                                                                        # horos chandelier ring
        a = i / 12 * 2 * math.pi
        objs.append(pt.point_light(f'Horos_{i}', (1.6 * math.cos(a), 4.5 + 1.6 * math.sin(a), 5.2), 4, radius=0.02, kelvin=1900, collection=c))
    _parent(objs, r)
    _world('W_church_night', '#1B2236', 0.04)
    _note(r, 'Key: candle clusters 1800 K. Fill: world #1B2236 at 0.04. Accents: lampadas, horos ring. Add incense haze volume in the set.')


@rig
def church_day():
    """Day: dome/window shafts ~5500 K, warm bounce from gold, candles as accents."""
    c, r = _rig('church_day')
    objs = [_sun('DomeSun', 62, 160, 6.0, 5500, 1.5, c),
            pt.area_light('GoldBounce', (0, 8.0, 1.5), (0, 3, 1.5), 120, 4.0, color=pt.hex_lin('#E8B65A')[:3], collection=c),
            pt.point_light('Candles', (0, 3.0, 1.15), 15, radius=0.1, kelvin=1850, collection=c)]
    _parent(objs, r)
    _world('W_church_day', '#9FB4CC', 0.6)
    _note(r, 'Sun through drum windows (5500 K) + warm bounce off the iconostasis gold. God rays need a light volume in the set.')


@rig
def cell_night():
    """Small room at night: lampada + candle 1800–2000 K, almost no fill, cool moonlight window ~7000 K."""
    c, r = _rig('cell_night')
    objs = [pt.point_light('Lampada', (1.1, 1.4, 1.75), 4, radius=0.03, color=pt.hex_lin('#FF5A32')[:3], collection=c),
            pt.point_light('Candle', (-0.3, 0.6, 0.95), 6, radius=0.008, kelvin=1900, collection=c),
            pt.area_light('Moon', (-1.4, 0.2, 1.7), (0.3, 0.6, 0.8), 30, 0.4, kelvin=7000, size_y=0.6, collection=c)]
    _parent(objs, r)
    _world('W_cell_night', '#0E1220', 0.02)
    _note(r, 'Dark corners, slight vignette. Moon area sits in the window recess facing in.')


@rig
def house_day():
    """Ancient house by day: doorway/window sun ~5000 K, warm bounce from earth walls, oil lamp in a niche."""
    c, r = _rig('house_day')
    objs = [_sun('DoorSun', 35, 200, 4.0, 5000, 1.0, c),
            pt.area_light('EarthBounce', (0, -1.0, 0.3), (0, 1, 1.2), 60, 3.0, color=pt.hex_lin('#C98B5A')[:3], collection=c),
            pt.point_light('NicheLamp', (1.5, 2.0, 1.4), 3, radius=0.01, kelvin=1900, collection=c)]
    _parent(objs, r)
    _world('W_house_day', '#A9C2DA', 0.4)
    _note(r, 'Dust motes in the door shaft (light volume in the set).')


@rig
def golden_hour_ext():
    """Exterior golden hour: low sun ~3000–3500 K, sky-blue fill, rim on characters, long shadows."""
    c, r = _rig('golden_hour_ext')
    objs = [_sun('LowSun', 8, 250, 4.5, 3300, 0.8, c)]
    _parent(objs, r)
    _world('W_golden_hour', '#5C86B8', 1.0, horizon='#F6C68E')
    _note(r, 'Golden-hour palette #f2a65a -> #fbe7b8 -> #9a5a34 (ACTING_AND_ENVIRONMENTS 3.3).')


@rig
def overcast():
    """Overcast / somber: one large soft sky, low contrast."""
    c, r = _rig('overcast')
    _world('W_overcast', '#B4BAC2', 1.2)
    _note(r, 'No sun. Desaturate slightly in grading.')


@rig
def storm():
    """Storm: cold soft key + a lightning area light (keyframed flash 2–3 frames)."""
    c, r = _rig('storm')
    key = _sun('ColdKey', 30, 140, 1.2, 8000, 8.0, c)
    bolt = pt.area_light('Lightning', (8, 20, 25), (0, 0, 0), 0, 30, kelvin=9000, collection=c)
    for f, e in ((1, 0), (40, 0), (41, 60000), (42, 15000), (43, 45000), (46, 0)):
        bolt.data.energy = e
        bolt.data.keyframe_insert('energy', frame=f)
    _parent([key, bolt], r)
    _world('W_storm', '#2E3A46', 0.5, horizon='#7D8B93')
    _note(r, 'Storm palette #2e3a46 -> #7d8b93 -> #141b22. Lightning flash frames 41–43.')


@rig
def divine_light():
    """Divine light: strong warm light from above/behind the holy figure, soft warm bounce. NEVER a ring/disc at a head."""
    c, r = _rig('divine_light')
    objs = [pt.area_light('FromAbove', (0, 2.5, 6.0), (0, 0, 1.2), 2500, 3.0, color=pt.hex_lin('#F6C85F')[:3], collection=c),
            pt.area_light('WarmBounce', (0, -3.0, 0.4), (0, 0, 1.3), 120, 4.0, color=pt.hex_lin('#F2C46D')[:3], collection=c)]
    sp = bpy.data.lights.new('Rays', 'SPOT')
    sp.energy = 3000
    sp.spot_size = math.radians(35)
    sp.spot_blend = 0.6
    sp.color = pt.hex_lin('#F6C85F')[:3]
    so = bpy.data.objects.new('Rays', sp)
    c.objects.link(so)
    so.location = (0, 4.0, 8.0)
    pt.aim(so, (0, 0, 0))
    objs.append(so)
    _parent(objs, r)
    _world('W_divine', '#2B1D12', 0.05)
    _note(r, 'Broad rays/bloom from behind the WHOLE figure (volume in the set). No circular glow centred on any head (CLAUDE.md 11).')


@rig
def hero_prop():
    """Hero prop / product close-up: soft key 45° above, warm bounce card, strong rim, dark gradient background."""
    c, r = _rig('hero_prop')
    objs = [pt.area_light('Key45', (-0.6, -0.6, 0.85), (0, 0, 0.05), 60, 0.6, kelvin=4800, collection=c),
            pt.area_light('BounceCard', (0.6, -0.4, 0.1), (0, 0, 0.05), 8, 0.8, color=pt.hex_lin('#F2C46D')[:3], collection=c),
            pt.area_light('Rim', (0.25, 0.7, 0.45), (0, 0, 0.06), 70, 0.25, kelvin=5600, size_y=0.8, collection=c)]
    _parent(objs, r)
    _world('W_hero_prop', '#1E140C', 0.03)
    _note(r, 'Part 5.3: own rim light for small props, value contrast, a specular highlight that describes the form.')


@rig
def dusk_window():
    """Interior by a west window at dusk (lookdev benchmark): cool sky through the window + warm low horizon glow +
    the candle/lampada of the scene (warm 1800–2000 K) = warm/cool contrast. Window is assumed on -X, table at origin."""
    c, r = _rig('dusk_window')
    objs = [pt.area_light('DuskSky', (-0.75, 0.0, 1.55), (0.4, 0.0, 0.8), 120, 0.7, color=pt.hex_lin('#6F8FC8')[:3], size_y=1.0, collection=c),
            pt.area_light('HorizonGlow', (-0.75, 0.0, 1.05), (0.4, 0.0, 0.78), 35, 0.7, color=pt.hex_lin('#F09A5A')[:3], size_y=0.25, collection=c),
            pt.point_light('Candle', (0.05, 0.12, 1.02), 1.8, radius=0.006, kelvin=1850, collection=c)]
    _parent(objs, r)
    _world('W_dusk_interior', '#151A2A', 0.05)
    _note(r, 'Dusk palette #3d3b6e -> #ffc98f -> #1e3558. Candle/lampada lights move with their props.')


def build_lighting():
    out = []
    for name, fn in RIGS.items():
        fn()
        out.append(pt.save_blend(LIB / 'lighting' / f'{name}.blend'))
    return out


# ------------------------------------------------------------------ camera rigs (Part 6)
def build_cameras():
    pt.reset_scene()
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = 2160, 3840
    sc.render.fps = 30
    static = bpy.data.collections.new('CAMS_lens_table')
    sc.collection.children.link(static)
    x = 0.0
    for shot, (lens, fstop) in pt.SHOTS.items():
        tgt = bpy.data.objects.new(f'TGT_{shot}', None)
        tgt.empty_display_size = 0.1
        static.objects.link(tgt)
        tgt.location = (x, 0, 1.2)
        dist = {'establishing': 6, 'wide_character': 4, 'medium': 2.2, 'closeup': 1.4, 'insert': 0.7, 'ecu': 0.45}[shot]
        cam = pt.setup_camera(shot, (x, -dist, 1.6 if shot in ('establishing', 'wide_character', 'medium') else 1.3), (x, 0, 1.2),
                              focus=tgt, name=f'CAM_{shot}', collection=static)
        tc = cam.constraints.new('TRACK_TO')
        tc.target = tgt
        tc.track_axis = 'TRACK_NEGATIVE_Z'
        tc.up_axis = 'UP_Y'
        cam['use'] = {'establishing': 'rooms, landscapes, scale', 'wide_character': 'character in environment',
                      'medium': 'conversation, gestures', 'closeup': 'emotion (faces)', 'insert': 'books, bread, hands, candles',
                      'ecu': 'eyes, seals, engravings'}[shot]
        x += 2.0

    moves = bpy.data.collections.new('CAMS_moves')
    sc.collection.children.link(moves)

    def keyed(obj, path, keys):
        for f, v in keys:
            setattr(obj, path, v)
            obj.keyframe_insert(path, frame=f)

    # DOLLY / PUSH-IN: camera slides along Y toward the subject, ease in/out (Bezier)
    dt = bpy.data.objects.new('TGT_dolly', None)
    moves.objects.link(dt)
    dt.location = (0, 6, 1.4)
    dolly = pt.setup_camera('wide_character', (0, -2, 1.6), (0, 6, 1.4), focus=dt, name='CAM_dolly_push', collection=moves)
    keyed(dolly, 'location', [(1, (0, -2, 1.6)), (150, (0, 2.5, 1.6))])
    # CRANE UP: pivot empty with an arm; rotate the pivot to rise and tilt (awe, transcendence)
    piv = bpy.data.objects.new('CRANE_pivot', None)
    moves.objects.link(piv)
    piv.location = (4, 0, 0.5)
    crane = pt.setup_camera('wide_character', (4, -3.5, 0.5), (4, 0, 2.0), name='CAM_crane_up', collection=moves)
    crane.parent = piv
    crane.location = (0, -3.5, 0.0)
    keyed(piv, 'rotation_euler', [(1, (0, 0, 0)), (150, (math.radians(-28), 0, 0))])
    # ORBIT + PUSH (hero prop): slow 8° orbit while pushing in 15 %
    ot = bpy.data.objects.new('TGT_orbit', None)
    moves.objects.link(ot)
    ot.location = (8, 0, 0.8)
    orb = bpy.data.objects.new('ORBIT_pivot', None)
    moves.objects.link(orb)
    orb.location = (8, 0, 0.8)
    oc = pt.setup_camera('insert', (8, -0.8, 1.05), (8, 0, 0.8), focus=ot, name='CAM_orbit_push', collection=moves)
    oc.parent = orb
    oc.location = (0, -0.8, 0.25)
    tc = oc.constraints.new('TRACK_TO')
    tc.target = ot
    tc.track_axis = 'TRACK_NEGATIVE_Z'
    tc.up_axis = 'UP_Y'
    keyed(orb, 'rotation_euler', [(1, (0, 0, math.radians(-4))), (150, (0, 0, math.radians(4)))])
    keyed(oc, 'location', [(1, (0, -0.8, 0.25)), (150, (0, -0.68, 0.21))])
    # HANDHELD (very subtle): noise modifiers on rotation
    hh = pt.setup_camera('medium', (12, -2.2, 1.55), (12, 0, 1.4), name='CAM_handheld_subtle', collection=moves)
    hh.keyframe_insert('rotation_euler', frame=1)
    for fc in pt.action_fcurves(hh):
        n = fc.modifiers.new('NOISE')
        n.scale = 40
        n.strength = 0.004
        n.phase = fc.array_index * 13.0
    # easing: every key Bezier with auto-clamped handles (ease in/out, never linear)
    for ob in bpy.data.objects:
        pt.ease_all(ob)
    sc.frame_start, sc.frame_end = 1, 150
    return pt.save_blend(LIB / 'cameras' / 'camera_rigs.blend')


if __name__ == '__main__':
    which = set(pt.script_args()) or {'materials', 'lighting', 'cameras'}
    if 'materials' in which:
        made = mm.build_library(LIB / 'materials' / 'master_materials.blend')
        print('materials:', len(made))
    if 'lighting' in which:
        print('lighting:', [p.name for p in build_lighting()])
    if 'cameras' in which:
        print('cameras:', build_cameras())
