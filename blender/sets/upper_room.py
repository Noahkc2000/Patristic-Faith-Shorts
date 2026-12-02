"""Ancient Near-Eastern upper room (INTERIORS_AND_3D.md §7) — e.g. the Mystical Supper.

Stone walls, small HIGH windows (evening sky), a flat roof on wooden beams, stairs up to the roof along one wall, clay oil
lamps in wall niches and on stands (warm, flickering), clay jars, woven mats, cushions, and a long LOW table (people recline
or sit on cushions). Room 8 × 5.5 m, ceiling 3.0 m. Axes: x along the table (west→east), y toward the back wall, z up.
"""
import math
import bpy
from lib.geo import coll, box, prism, cyl, wall_with_arches, point_light, area_light, camera, key_camera, look_at, flicker
from lib.toon import toon, glow, srgb, stone_tex, plank_tex
from lib import props as P

STONE = '#B89B74'
STONE_D = '#8C7254'


def oil_lamp(name, x, y, z, c, frames, seed, energy=4.0, NOL=None):
    """Clay oil lamp with an open spout and a small flame (~0.12 m), + its warm, flickering light."""
    clay = toon('clay', '#A8653A')
    cyl(name + '_body', x, y, 0.06, z, z + 0.035, clay, c, seg=16, r_top=0.045)
    box(name + '_spout', x + 0.04, x + 0.1, y - 0.015, y + 0.015, z + 0.01, z + 0.03, clay, c)
    P.flame(name + '_f', x + 0.095, y, z + 0.03, 0.04, NOL or c, frames, seed)
    L = point_light(name + '_L', (x + 0.1, y, z + 0.12), srgb('#FFB257'), energy, 0.04, c)
    if frames > 1:
        flicker(L.data, 'energy', energy, frames, 0.07, seed)
    return L


def jar(name, x, y, h, c, col='#A0603A'):
    cyl(name + '_b', x, y, h * 0.22, 0.0, h * 0.55, toon(f'jar{col}', col), c, seg=20, r_top=h * 0.3)
    cyl(name + '_t', x, y, h * 0.3, h * 0.55, h * 0.85, toon(f'jar{col}', col), c, seg=20, r_top=h * 0.12)
    cyl(name + '_n', x, y, h * 0.12, h * 0.85, h, toon(f'jar{col}', col), c, seg=16, r_top=h * 0.13)


def build(frames=1):
    BG = coll('BG')
    NOL = coll('NOLINE')
    stone = toon('ur_stone', None, tex=stone_tex(STONE, STONE_D, (0.7, 0.35)))
    beam = toon('ur_beam', '#4A3020')
    box('floor', -0.5, 8.5, -1.0, 6.0, -0.1, 0.0, toon('ur_floor', None, tex=stone_tex('#9C8262', '#6E5A44', (0.9, 0.6), floor=True)), BG)
    box('roof', -0.5, 8.5, -1.0, 6.0, 3.0, 3.2, toon('ur_roof', None, tex=plank_tex('#5A3E28', '#2A1C12', 0.16, 'x')), BG)
    for i in range(9):
        box(f'roofbeam{i}', 0.3 + i * 0.95 - 0.09, 0.3 + i * 0.95 + 0.09, -1.0, 6.0, 2.78, 3.0, beam, BG)
    # back wall (y = 5.5) with two small high windows; side walls; niches with lamps
    wall_with_arches('wall_back', -0.5, 8.5, 0, 3.0, [(2.0, 2.7, 2.6, 2.0), (5.3, 6.0, 2.6, 2.0)], 5.5, 0.6, stone, BG, 'xz', rect=True)
    wall_with_arches('wall_w', -1.0, 6.0, 0, 3.0, [(1.2, 2.0, 1.75, 1.15)], -0.6, 0.6, stone, BG, 'yz', rect=True)   # a lamp niche
    wall_with_arches('wall_e', -1.0, 6.0, 0, 3.0, [(3.4, 4.2, 1.75, 1.15)], 8.0, 0.6, stone, BG, 'yz', rect=True)
    box('sky_out', -2.0, 10.0, 7.0, 7.02, -1.0, 5.0, glow('evening', '#E8946A', 1.0), BG)       # evening sky through the windows
    area_light('evening_L', (4.0, 6.6, 2.6), (math.radians(-70), 0, 0), 2.0, srgb('#FFB48A'), 40, BG)
    # stairs up to the roof along the east wall
    for k in range(12):
        box(f'stair{k}', 7.0, 8.0, 0.6 + k * 0.28, 0.88 + k * 0.28, 0.0, 0.2 + k * 0.23, toon('ur_step', '#9C8262'), BG)
    box('roof_hatch', 7.0, 8.0, 3.6, 4.2, 2.95, 3.25, glow('hatch', '#C9874E', 0.6), BG)
    # the long low table with a cloth, bread, cups; cushions and woven mats around it
    wood = toon('ur_table', '#5E3C24')
    box('table', 1.4, 6.6, 2.0, 3.0, 0.32, 0.4, wood, BG)
    box('table_cloth', 1.35, 6.65, 1.95, 3.05, 0.4, 0.415, toon('ur_cloth', '#E9DFC8'), BG)
    for x in (1.6, 6.4):
        for y in (2.15, 2.85):
            box(f'tleg{x}{y}', x - 0.05, x + 0.05, y - 0.05, y + 0.05, 0, 0.32, wood, BG)
    for k in range(5):
        cyl(f'bread{k}', 2.0 + k * 1.1, 2.5, 0.12, 0.415, 0.46, toon('bread', '#C89050'), BG, seg=16, r_top=0.09)
        cyl(f'cup{k}', 2.5 + k * 1.0, 2.25, 0.04, 0.415, 0.5, toon('ur_cup', '#8A5A34'), BG, seg=12, r_top=0.05)
    for k in range(13):
        side = 1 if k % 2 else -1
        x = 1.6 + (k // 2) * 0.82
        y = 2.5 + side * 1.05
        box(f'cushion{k}', x - 0.32, x + 0.32, y - 0.28, y + 0.28, 0.0, 0.16, toon(f'cush{k % 3}', ('#7A1F1F', '#5A4A2A', '#1F3A5F')[k % 3]), BG)
    box('mat1', 1.0, 7.0, 0.95, 1.85, 0.0, 0.01, toon('mat', '#B48A52'), BG)
    box('mat2', 1.0, 7.0, 3.15, 4.05, 0.0, 0.01, toon('mat', '#B48A52'), BG)
    # clay jars, lamps on a stand and in the niches + on the table
    for k, (x, y) in enumerate(((0.3, 5.0), (0.7, 5.1), (0.25, 4.5))):
        jar(f'jar{k}', x, y, 0.55 + 0.1 * (k % 2), BG)
    box('lampstand', 0.4, 0.5, 3.4, 3.5, 0.0, 1.2, wood, BG)
    oil_lamp('lamp_stand', 0.45, 3.45, 1.2, BG, frames, 1.0, 5.0, NOL)
    oil_lamp('lamp_nicheW', -0.35, 1.6, 1.15, BG, frames, 2.0, 3.0, NOL)
    oil_lamp('lamp_nicheE', 8.1, 3.8, 1.15, BG, frames, 3.0, 3.0, NOL)
    for k, x in enumerate((2.6, 4.0, 5.4)):
        oil_lamp(f'lamp_table{k}', x, 2.75, 0.415, BG, frames, 4.0 + k, 4.5, NOL)
    for (x, y, rx, ry) in ((4.0, 2.5, 2.8, 0.7),):
        P.contact_shadow('cs_table', x, y, rx, ry, BG, 0.4)
    w = bpy.context.scene.world
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.5, 0.45, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.015
    return dict(anchors={'table_centre': (4.0, 2.5, 0.4), 'head_of_table': (4.0, 3.55, 0.0)})


def shot(name, frames):
    cam = camera('Cam', 22.0)
    if name == 'table_onepoint':       # one-point straight down the long table toward the east wall (calm, iconic)
        key_camera(cam, [(1, (0.05, 2.5, 1.35), (9.0, 2.5, 1.05)), (frames, (0.35, 2.5, 1.33), (9.0, 2.5, 1.05))])
    elif name == 'corner_twopoint':
        key_camera(cam, [(1, (0.2, -0.5, 1.5), (5.5, 4.5, 1.0)), (frames, (0.35, -0.35, 1.5), (5.5, 4.5, 1.0))])
    return cam
