"""Rock-cut tomb of Christ's time (INTERIORS_AND_3D.md §7 + the CLAUDE.md logic rule: tombs are cut into rock hillsides).

Exterior: a limestone hillside with a LOW entrance (~1.2 m), a large rolling disc stone (~1.6 m) in a SLOPED groove.
Interior: a rough-chiselled chamber, a burial bench (arcosolium: an arched niche with a bench) cut into the side wall, linen
grave cloths. ONE light source: dawn light through the entrance, deep shadows. Axes: x across, y into the hill, z up.
The disc stone can be animated rolled aside with --shot exterior_roll.
"""
import math
import random
import bpy
import bmesh
from lib.geo import coll, box, prism, cyl, wall_with_arches, cut, area_light, sun, point_light, camera, key_camera, look_at
from lib.toon import toon, glow, srgb
from lib import props as P

ROCK = '#C9B48E'
ROCK_D = '#9A8566'


def rough_block(name, x0, x1, y0, y1, z0, z1, mat, c, jitter=0.06, seed=0, sub=6):
    """A chisel-rough block: a subdivided box with jittered vertices (rough rock faces, still flat-shaded)."""
    ob = box(name, x0, x1, y0, y1, z0, z1, mat, c)
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=sub, use_grid_fill=True)
    r = random.Random(seed)
    for v in bm.verts:
        v.co.x += r.uniform(-jitter, jitter)
        v.co.y += r.uniform(-jitter, jitter)
        v.co.z += r.uniform(-jitter, jitter) * 0.6
    bm.to_mesh(ob.data)
    bm.free()
    return ob


def build(frames=1, roll=False):
    BG = coll('BG')
    rock = toon('tomb_rock', ROCK)
    rock_d = toon('tomb_rock_d', ROCK_D)
    # ---------- exterior: hillside face (plane y = 0) with the low arched entrance ----------
    face = rough_block('hill_face', -6.0, 6.0, 0.0, 0.6, -0.2, 5.0, rock, BG, jitter=0.07, seed=1, sub=10)
    cutter = prism('entr_cut', [(-0.55, -0.1), (0.55, -0.1), (0.55, 0.85)] + [(0.55 * math.cos(math.pi * i / 10), 0.85 + 0.35 * math.sin(math.pi * i / 10)) for i in range(11)] + [(-0.55, 0.85)],
                   3.4, 'xz', -0.2, None, BG)
    cut(face, [cutter])
    box('ground', -12, 12, -10, 3.0, -0.3, 0.0, toon('dirt', '#A8916A'), BG)
    box('hill_top', -12, 12, 0.5, 12, 4.8, 6.0, toon('hill_grass', '#7A8A54'), BG)
    # the sloped groove in front of the face, and the disc stone in it
    groove = rough_block('groove', -3.4, 1.4, -0.5, -0.05, -0.3, 0.06, rock_d, BG, 0.03, 9, 4)   # the channel the stone rolls in
    ang = 0.0
    disc = cyl('disc_stone', 0, 0, 0.82, -0.14, 0.14, toon('disc', '#BFA77E'), BG, seg=40, smooth=False)
    disc.rotation_euler = (math.radians(90), 0, 0)
    disc.location = (-1.6 if roll else 0.0, -0.3, 0.82 + (0.25 if roll else 0.0))
    if roll and frames > 1:  # rolled aside along the sloped groove (uphill = harder), turning as it goes
        disc.location = (0.0, -0.3, 0.82)
        disc.keyframe_insert('location', frame=1)
        disc.keyframe_insert('rotation_euler', frame=1)
        disc.location = (-2.3, -0.3, 0.82 + 0.22)
        disc.rotation_euler = (math.radians(90), math.radians(-160), 0)
        disc.keyframe_insert('location', frame=frames)
        disc.keyframe_insert('rotation_euler', frame=frames)
    # dawn: low warm sun from the east (camera-left), cool sky fill
    sun('dawn_sun', (math.radians(70), 0, math.radians(-60)), srgb('#FFD3A0'), 3.2, BG)
    w = bpy.context.scene.world
    w.node_tree.nodes['Background'].inputs['Color'].default_value = srgb('#E9A27A')
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.1
    box('dawn_sky', -60, 60, 40, 40.1, -2, 40, glow('dawn_sky', '#E9B48A', 1.0), BG)
    box('hill_back', -12, 12, 0.6, 12, -0.2, 4.8, rock_d, BG)          # the rock mass of the hill above/around the chamber
    r = random.Random(7)
    for k in range(7):   # boulders and scrub on the hillside (personality, scale)
        x = r.choice([-1, 1]) * r.uniform(1.4, 5.5); y = r.uniform(-4.5, -0.4); s = r.uniform(0.25, 0.6)
        rough_block(f'boulder{k}', x - s, x + s, y - s * 0.8, y + s * 0.8, 0.0, s * 1.1, rock_d if k % 2 else rock, BG, s * 0.18, 20 + k, 3)
    for k in range(5):
        x = r.choice([-1, 1]) * r.uniform(1.0, 5.0); y = r.uniform(-3.0, -0.2)
        cyl(f'scrub{k}', x, y, r.uniform(0.25, 0.45), 0.0, r.uniform(0.35, 0.6), toon('scrub', '#6E7A44'), BG, seg=9, r_top=0.12, smooth=False)
    # ---------- interior chamber behind the entrance (carved out of the hill mass) ----------
    hb = bpy.data.objects['hill_back']
    cut(hb, [box('chamber_void', -1.6, 1.6, 0.55, 3.6, -0.05, 2.0, None, BG)])
    chamber = rough_block('chamber_floor', -1.6, 1.6, 0.6, 3.6, -0.3, 0.0, rock_d, BG, 0.04, 2, 6)
    rough_block('chamber_l', -1.9, -1.6, 0.6, 3.6, 0, 2.2, rock, BG, 0.05, 3, 6)
    rough_block('chamber_back', -1.9, 1.9, 3.6, 3.9, 0, 2.2, rock, BG, 0.05, 4, 6)
    rough_block('chamber_ceiling', -1.9, 1.9, 0.6, 3.9, 2.0, 2.4, rock_d, BG, 0.05, 5, 6)
    # right wall with the arcosolium (arched niche, bench inside) cut into it
    rw = rough_block('chamber_r', 1.6, 2.4, 0.6, 3.6, 0, 2.2, rock, BG, 0.04, 6, 6)
    niche = prism('niche_cut', [(1.0, 0.55)] + [(2.1 + 1.1 * math.cos(math.pi - math.pi * i / 12), 1.35 + 0.55 * math.sin(math.pi - math.pi * i / 12)) for i in range(13)] + [(3.2, 0.55)],
                  0.6, 'yz', 1.55, None, BG)
    cut(rw, [niche])
    box('bench', 1.6, 2.15, 1.0, 3.2, 0.0, 0.55, rock_d, BG)
    # the linen grave cloths lying on the bench, the face cloth folded apart (John 20:5–7)
    box('linen', 1.65, 2.05, 1.3, 2.7, 0.55, 0.62, toon('linen', '#EFE6D2'), BG)
    box('face_cloth', 1.7, 2.0, 2.8, 3.05, 0.55, 0.6, toon('linen', '#EFE6D2'), BG)
    area_light('entrance_light', (0, 0.2, 1.0), (math.radians(80), 0, 0), 1.0, srgb('#FFD3A0'), 60, BG)
    return dict(anchors={'entrance': (0, 0, 0), 'bench': (1.9, 2.0, 0.55)})


def shot(name, frames):
    cam = camera('Cam', 24.0)
    if name in ('exterior', 'exterior_roll'):   # the hillside, low entrance, disc stone in its groove
        key_camera(cam, [(1, (2.6, -7.5, 1.5), (-0.4, 0.5, 1.2)), (frames, (2.3, -7.0, 1.5), (-0.4, 0.5, 1.2))])
    elif name == 'interior_out':               # inside, looking out through the low entrance into the dawn
        key_camera(cam, [(1, (-0.6, 3.2, 1.2), (0.2, -2.0, 0.9)), (frames, (-0.55, 3.1, 1.2), (0.2, -2.0, 0.9))])
        cam.data.lens = 20
    elif name == 'exterior_high':               # high and far: one small grave in a rocky hillside (smallness)
        cam.location = (7.5, -17.0, 7.5); look_at(cam, (-0.6, 0.5, 1.2)); cam.data.lens = 32
    elif name == 'bench_glow':                  # wide on the burial bench; a gentle gold light rests on it (Can God Die? v5)
        cam.location = (-1.45, 0.8, 1.45); look_at(cam, (1.9, 2.25, 0.55)); cam.data.lens = 17
        from lib.geo import point_light
        from lib.toon import srgb
        point_light('divine_L', (1.2, 2.0, 1.4), srgb('#FFD98A'), 60, 0.6, None)
    elif name == 'bench':                       # the empty bench with the grave cloths
        key_camera(cam, [(1, (-0.8, 1.2, 1.4), (1.9, 2.1, 0.6)), (frames, (-0.7, 1.3, 1.38), (1.9, 2.1, 0.6))])
    return cam
