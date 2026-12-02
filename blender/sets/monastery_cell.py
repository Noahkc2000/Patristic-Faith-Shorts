"""Monastery cell (INTERIORS_AND_3D.md §7; style target interior_cell_twopoint.png).

2.5 × 3 m, whitewashed walls, a low beamed ceiling (2.3 m), a small DEEP-SET window (wall 0.5 m thick) with a moonlit night,
the icon corner on the EAST wall (+x) with a red lampada, a narrow bed-bench, a desk with books and a candle, a prayer rope on a
hook, plank floor. Night lighting: candle + lampada (warm, flickering) against cool moonlight through the window (a soft light
shaft and a light pool on the floor). Axes: x west→east (east wall at x=2.5), y south→north (window wall at y=3), z up.
"""
import math
import bpy
from lib.geo import coll, box, prism, cyl, area_light, point_light, camera, key_camera, look_at, flicker, wall_with_arches
import bmesh
from lib.toon import toon, glow, srgb, plank_tex
from lib import props as P

PLASTER = '#D6C3A0'
PLASTER_D = '#B9A27E'
BEAM = '#3A2618'
PLANK = '#6E4E34'


def shaft_mat(alpha=0.13):
    """A faint light shaft: strongest at the window, fading to nothing toward the floor (object z: 1.7 → 0)."""
    m = bpy.data.materials.get('shaft') or bpy.data.materials.new('shaft')
    if not m.node_tree or len(m.node_tree.nodes) < 3:
        m.use_nodes = True
        N = m.node_tree.nodes
        N.clear()
        em = N.new('ShaderNodeEmission'); em.inputs[0].default_value = srgb('#D2E2F6'); em.inputs[1].default_value = 1.0
        tr = N.new('ShaderNodeBsdfTransparent')
        tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ')
        mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 0.0; mr.inputs['From Max'].default_value = 1.8
        mr.inputs['To Min'].default_value = 0.0; mr.inputs['To Max'].default_value = alpha
        mx = N.new('ShaderNodeMixShader')
        out = N.new('ShaderNodeOutputMaterial')
        L = m.node_tree.links
        L.new(tc.outputs['Object'], sep.inputs[0]); L.new(sep.outputs['Z'], mr.inputs['Value']); L.new(mr.outputs['Result'], mx.inputs[0])
        L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])
        m.blend_method = 'BLEND'
        m.shadow_method = 'NONE'
    return m


def build(frames=1):
    BG = coll('BG')
    NOL = coll('NOLINE')
    wall = toon('plaster', PLASTER)
    wall_d = toon('plaster_d', PLASTER_D)
    beam = toon('beam', BEAM)
    # floor + ceiling (planks follow the room's lines, so they converge to the vanishing points)
    box('floor', -0.5, 3.0, -0.5, 3.5, -0.1, 0.0, toon('planks', None, tex=plank_tex(PLANK, '#3E2A1A', 0.2, 'y')), BG)
    box('ceiling', -0.5, 3.0, -0.5, 3.5, 2.3, 2.42, toon('ceil_planks', None, tex=plank_tex('#4A3222', '#24160E', 0.18, 'x')), BG)
    for i in range(5):
        y = 0.2 + i * 0.68
        box(f'beam{i}', -0.5, 3.0, y - 0.07, y + 0.07, 2.12, 2.3, beam, BG)
    # walls with thickness; the north wall (y=3) has a small deep-set window
    box('wall_e', 2.5, 3.0, -0.5, 3.5, 0, 2.3, wall, BG)            # east (icon corner)
    box('wall_w', -0.5, 0.0, -0.5, 3.5, 0, 2.3, wall, BG)
    box('wall_s', -0.5, 3.0, -0.5, 0.0, 0, 2.3, wall, BG)
    wx0, wx1, wz0, wz1 = 0.65, 1.35, 1.05, 1.75
    wall_with_arches('wall_n', -0.5, 3.0, 0, 2.3, [(wx0, wx1, wz1, wz0)], 3.0, 0.5, wall, BG, 'xz', rect=True)
    box('sill', wx0, wx1, 3.0, 3.5, wz0 - 0.03, wz0, wall_d, BG)
    # window frame + mullion, the night outside with the moon
    fr = toon('win_frame', '#4A3020')
    for (x0, x1, z0, z1) in ((wx0, wx0 + 0.05, wz0, wz1), (wx1 - 0.05, wx1, wz0, wz1), (wx0, wx1, wz0, wz0 + 0.05), (wx0, wx1, wz1 - 0.05, wz1),
                             ((wx0 + wx1) / 2 - 0.02, (wx0 + wx1) / 2 + 0.02, wz0, wz1)):
        box(f'wframe{x0:.2f}{z0:.2f}', x0, x1, 3.32, 3.38, z0, z1, fr, BG)
    box('night', -1.5, 4.0, 4.5, 4.52, -1.0, 4.0, glow('night', '#24356A', 1.0), BG)
    prism('moon', P.circle(1.12, 1.56, 0.09, 24), 0.01, 'xz', 4.48, glow('moon', '#F2F0E0', 1.6), NOL)
    # moonlight: a cool area light outside the window, aimed down into the room; a soft visible shaft + pool on the floor
    area_light('moon_L', (1.0, 3.9, 2.4), (math.radians(-55), 0, 0), 0.7, srgb('#B8CCF0'), 70, BG)
    # the visible shaft: a soft wedge from the window opening down into the room, landing as a pool on the floor/bed
    bm = bmesh.new()
    top = [(wx0 + 0.04, 3.05, wz1 - 0.04), (wx1 - 0.04, 3.05, wz1 - 0.04), (wx1 - 0.04, 3.05, wz0 + 0.04), (wx0 + 0.04, 3.05, wz0 + 0.04)]
    bot = [(wx0 - 0.05, 1.95, 0.42), (wx1 + 0.05, 1.95, 0.42), (wx1 + 0.08, 1.15, 0.0), (wx0 - 0.08, 1.15, 0.0)]
    vt = [bm.verts.new(v) for v in top]; vb = [bm.verts.new(v) for v in bot]
    for i in range(4):
        bm.faces.new([vt[i], vt[(i + 1) % 4], vb[(i + 1) % 4], vb[i]])
    me = bpy.data.meshes.new('shaft'); bm.to_mesh(me); bm.free()
    sh = bpy.data.objects.new('shaft', me); NOL.objects.link(sh); me.materials.append(shaft_mat(0.11))
    # icon corner on the EAST wall: an icon of Christ, a small shelf, a red lampada in front
    P.icon('cell_icon', 2.0, 2.4, 1.45, 1.95, 2.49, 'christ', BG)
    _place_on_east([o for o in bpy.data.objects if o.name.startswith('cell_icon')])
    box('icon_shelf', 2.32, 2.5, 2.05, 2.55, 1.32, 1.36, toon('shelf', '#5A3A22'), BG)
    P.lampada('cell_lampada', 2.38, 2.3, 1.22, BG, frames=frames, seed=1.1, chain=0.0, light=False, NOLINE=NOL)
    lamp_L = point_light('lampada_L', (2.3, 2.3, 1.3), srgb('#FF6A3A'), 2.0, 0.05, BG)
    if frames > 1:
        flicker(lamp_L.data, 'energy', 2.0, frames, 0.07, 2.0)
    # desk with books and a candle along the east wall, a stool
    wood = toon('desk', '#5E3C24')
    box('desk_top', 1.75, 2.5, 0.55, 1.75, 0.72, 0.76, wood, BG)
    for (x, y) in ((1.8, 0.6), (1.8, 1.7), (2.45, 0.6), (2.45, 1.7)):
        box(f'desk_leg{x}{y}', x - 0.03, x + 0.03, y - 0.03, y + 0.03, 0, 0.72, wood, BG)
    box('book1', 2.05, 2.35, 0.62, 0.84, 0.76, 0.81, toon('book_red', '#7A1F1F'), BG)
    box('book2', 2.08, 2.33, 0.64, 0.82, 0.81, 0.85, toon('book_brown', '#5A3A1A'), BG)
    box('open_book', 1.82, 2.17, 1.05, 1.3, 0.76, 0.775, toon('pages', '#EADCB8'), BG)
    cyl('candle_holder', 2.3, 1.58, 0.05, 0.76, 0.78, toon('brass', P.GOLD), BG)
    P.candle('desk_candle', 2.3, 1.58, 0.78, 0.13, NOL, frames, 3.3, r=0.014)
    cand_L = point_light('candle_L', (2.25, 1.55, 1.0), srgb('#FFB257'), 6.5, 0.03, BG)
    if frames > 1:
        flicker(cand_L.data, 'energy', 6.5, frames, 0.07, 3.0)
    box('stool', 1.35, 1.65, 1.2, 1.5, 0.0, 0.45, wood, BG)
    # narrow bed-bench under the window with a folded blanket
    box('bed', 0.05, 1.65, 2.4, 2.95, 0.0, 0.42, toon('bed', '#4E3420'), BG)
    box('blanket', 0.1, 0.7, 2.45, 2.9, 0.42, 0.5, toon('blanket', '#3A3F52'), BG)
    # prayer rope hanging on a hook by the door (west wall)
    box('hook', 0.0, 0.06, 0.8, 0.82, 1.62, 1.64, toon('iron', '#2A2A2A'), BG)
    for i in range(22):
        a = 2 * math.pi * i / 22
        cyl(f'rope_bead{i}', 0.03, 0.81 + 0.07 * math.sin(a), 0.012, 1.48 + 0.13 * math.cos(a), 1.5 + 0.13 * math.cos(a),
            toon('bead', '#2A1D16'), NOL, seg=6)
    box('rope_tassel', 0.02, 0.04, 0.8, 0.82, 1.22, 1.35, toon('tassel', '#7A1F1F'), NOL)
    for (x, y, rx, ry) in ((2.12, 1.15, 0.45, 0.65), (1.5, 1.35, 0.22, 0.22), (0.85, 2.67, 0.85, 0.32)):
        P.contact_shadow(f'cs_{x}', x, y, rx, ry, BG, 0.45)
    w = bpy.context.scene.world
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.5, 0.5, 0.6, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.012
    return dict(anchors={'icon_corner': (2.5, 2.3, 1.6), 'desk': (2.1, 1.1, 0.76), 'window': (1.0, 3.0, 1.4)})


def _place_on_east(objs):
    """The icon parts were built facing −y with their centre at (2.2, 2.49); turn them onto the east wall, facing −x."""
    from mathutils import Matrix
    M = Matrix.Translation((2.49, 2.3, 0)) @ Matrix.Rotation(math.radians(-90), 4, 'Z') @ Matrix.Translation((-2.2, -2.49, 0))
    for ob in objs:
        ob.matrix_world = M @ ob.matrix_world


def shot(name, frames):
    cam = camera('Cam', 18.0)
    if name == 'corner_twopoint':   # standing in the SW corner looking at the NE corner (icon corner + window): two-point, slow push
        key_camera(cam, [(1, (0.32, 0.30, 1.45), (2.1, 3.0, 1.3)), (frames, (0.42, 0.44, 1.45), (2.15, 3.05, 1.3))])
    elif name == 'desk_close':      # close on the desk and candle, seated eye height
        key_camera(cam, [(1, (1.25, 0.5, 1.15), (2.2, 1.0, 0.85)), (frames, (1.32, 0.56, 1.13), (2.2, 1.0, 0.85))])
        cam.data.lens = 32
    elif name == 'icon_corner':     # toward the icon corner and the lampada
        key_camera(cam, [(1, (0.9, 1.0, 1.5), (2.5, 2.3, 1.5)), (frames, (1.0, 1.08, 1.5), (2.5, 2.3, 1.5))])
        cam.data.lens = 28
    return cam
