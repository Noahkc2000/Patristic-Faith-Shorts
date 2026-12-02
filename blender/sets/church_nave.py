"""Orthodox church nave — layout exactly as INTERIORS_AND_3D.md §7 and the plan in 05_interiors_3d.png.

Coordinates (metres): x = across (−left / +right as you face the iconostasis), y = west → east (doors at y≈0, iconostasis at
y=16), z = up. Narthex door in the west wall · nave (people stand; benches only along the walls) · dome on a windowed drum over
the centre with Christ Pantocrator · horos chandelier · candle stands · analogion with the feast icon · kliros (choir) at both
sides near the front · solea (raised 0.3 m) with the ambo in the centre · iconostasis: Royal Doors in the centre, Christ to the
RIGHT of them (+x, as you face them), the Theotokos to the LEFT, deacon doors further out, the Mystical Supper above the Royal
Doors, a row of feast icons above that, a three-bar cross on top · sanctuary with the Holy Table · apse in the east with the
Theotokos (Platytera). No halos on any icon figure (CLAUDE.md).
"""
import math
from lib.geo import coll, box, prism, cyl, dome, wall_with_arches, area_light, point_light, camera, key_camera, look_at
from lib.toon import toon, glow, srgb, checker_tex, stone_tex
from lib import props as P

WALL = '#C2A27A'      # warm stone
WALL_D = '#8E7052'
CEIL = '#22406A'   # vaults painted deep blue with gold stars (common in Orthodox churches)
WOOD = '#5A3A22'
GOLD = P.GOLD


def pantocrator(cx, cy, z, r, c):
    """Christ Pantocrator painted in the dome, seen from below (flat shapes facing down, no halo)."""
    def disc(name, x, y, rr, col, dz, n=24):
        prism(name, [(x + rr * math.cos(2 * math.pi * i / n), y + rr * math.sin(2 * math.pi * i / n)) for i in range(n)], 0.01, 'xy', z - dz,
              toon(f'pc_{col}', col), c)
    disc('pc_ground', cx, cy, r * 0.46, '#E0BE4A', 0.0)
    # bust: red chiton, blue himation over the left shoulder; his head toward the WEST (y−) so he is upright when seen from the doors
    prism('pc_robe', [(cx - r * 0.42, cy + r * 0.28), (cx + r * 0.42, cy + r * 0.28), (cx + r * 0.26, cy - r * 0.02), (cx - r * 0.26, cy - r * 0.02)],
          0.01, 'xy', z - 0.02, toon('pc_red', '#7A1F1F'), c)
    prism('pc_mantle', [(cx - r * 0.42, cy + r * 0.28), (cx - r * 0.05, cy + r * 0.28), (cx + r * 0.2, cy + r * 0.02), (cx - r * 0.26, cy - r * 0.02)],
          0.01, 'xy', z - 0.03, toon('pc_blue', '#1F3A5F'), c)
    disc('pc_hair', cx, cy - r * 0.13, r * 0.2, '#3B2416', 0.035)
    disc('pc_face', cx, cy - r * 0.15, r * 0.135, P.SKIN, 0.045)
    prism('pc_beard', [(cx - r * 0.11, cy - r * 0.08), (cx + r * 0.11, cy - r * 0.08), (cx, cy + r * 0.07)], 0.01, 'xy', z - 0.055,
          toon('pc_hairm', '#3B2416'), c)


def star_field(name, rects, z, c, mat, n=60, size=0.09, seed=3):
    """Small gold 4-point stars painted on the underside of flat ceilings (one mesh, facing down)."""
    import random, bpy
    rnd = random.Random(seed)
    verts, faces = [], []
    for (x0, x1, y0, y1) in rects:
        k = int(n * (x1 - x0) * (y1 - y0) / 30) + 4
        for _ in range(k):
            cx, cy, s = rnd.uniform(x0 + 0.2, x1 - 0.2), rnd.uniform(y0 + 0.2, y1 - 0.2), size * rnd.uniform(0.7, 1.3)
            b = len(verts)
            for j in range(8):
                a = math.pi * j / 4
                r = s if j % 2 == 0 else s * 0.32
                verts.append((cx + r * math.cos(a), cy + r * math.sin(a), z))
            faces.append(tuple(range(b + 7, b - 1, -1)))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    c.objects.link(ob)
    return ob


def build(frames=1):
    BG = coll('BG')
    NOL = coll('NOLINE')          # tiny things that shouldn't get ink outlines (candles, chains)
    stone = toon('stone', None, tex=stone_tex(WALL, WALL_D, (0.9, 0.42)))
    plain = toon('wall', WALL)
    dark = toon('ceiling', CEIL)
    wood = toon('wood_dark', WOOD)
    gold = toon('gild', GOLD)
    # ---------- floor (checker marble in perspective), solea + ambo ----------
    box('floor', -5.0, 5.0, -1.0, 16.0, -0.1, 0.0, toon('marble', None, tex=checker_tex('#C8B08A', '#9C8462', 1.0)), BG)
    box('solea', -5.0, 5.0, 14.6, 19.0, 0.0, 0.3, toon('solea', '#A88C68'), BG)
    box('solea_step', -5.0, 5.0, 14.35, 14.6, 0.0, 0.15, toon('solea', '#A88C68'), BG)
    ambo = cyl('ambo', 0, 14.6, 1.0, 0.0, 0.3, toon('solea', '#A88C68'), BG, seg=32, smooth=False)
    # ---------- outer walls: west (narthex door), north & south with high arched windows ----------
    wall_with_arches('west', -5.6, 5.6, 0, 10, [(-0.9, 0.9, 2.0)], -0.6, 0.6, stone, BG, 'xz')
    for side in (-1, 1):
        x_in = 5.0 * side
        off = x_in if side > 0 else x_in - 0.6
        box(f'wall{side}_low', off, off + 0.6, -0.6, 19.6, 0, 3.2, stone, BG)
        wins = [(2.0, 3.0, 4.6), (7.4, 8.6, 4.8), (12.4, 13.4, 4.6)]
        wall_with_arches(f'wall{side}', -0.6, 19.6, 3.2, 10, wins, off, 0.6, stone, BG, 'yz')
        for (y0, y1, zs) in wins:   # glazing (cool daylight) set back in the window recess + daylight from outside
            gx = off + (0.45 if side > 0 else 0.15)
            box(f'glass{side}_{y0}', gx, gx + 0.02, y0, y1, 3.2, zs + (y1 - y0) / 2, glow('window', '#CFE0F2', 1.4), BG)
            area_light(f'win{side}_{y0}', (x_in + side * 1.2, (y0 + y1) / 2, 6.0), (0, math.radians(-120 * side), 0), 1.2,
                       srgb('#BFD6F2'), 45, BG)
    # ---------- arcades (nave | side aisles) at x = ±3.2: thick piers and round arches, wider bay under the dome ----------
    for side in (-1, 1):
        x0 = 3.2 * side - (0.0 if side > 0 else 0.6)
        wall_with_arches(f'arcade{side}', -0.6, 14.6, 0, 10, [(0.4, 4.6, 4.0), (5.3, 10.7, 5.2), (11.4, 14.2, 3.9)], x0, 0.6, plain, BG, 'yz')
    # transverse arches across the nave framing the dome bay
    for yb in (4.7, 10.7):
        wall_with_arches(f'trans{yb}', -3.2, 3.2, 0, 10, [(-2.6, 2.6, 6.4)], yb, 0.6, plain, BG, 'xz')
    # ---------- ceiling with the dome opening, drum with windows, dome with Christ Pantocrator ----------
    box('ceil_w', -5.6, 5.6, -0.6, 5.3, 10, 10.4, dark, BG)
    box('ceil_e', -5.6, 5.6, 10.7, 22.8, 10, 10.4, dark, BG)
    box('ceil_l', -5.6, -2.6, 5.3, 10.7, 10, 10.4, dark, BG)
    box('ceil_r', 2.6, 5.6, 5.3, 10.7, 10, 10.4, dark, BG)
    star_field('stars', [(-5.6, 5.6, -0.6, 4.4), (-5.6, 5.6, 11.3, 22.8), (-5.6, -3.2, 5.3, 10.7), (3.2, 5.6, 5.3, 10.7)], 9.995, NOL,
               glow('star_gold', '#E0BE4A', 0.9))
    point_light('vault_L', (0, 13.0, 7.5), srgb('#FFE2B0'), 140, 2.0, BG, shadow=False)   # warm candle glow up onto the east vault
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)):   # pendentives: the corners between the square bay and the round drum
        a0 = math.atan2(sy, sx) - math.pi / 4
        arc = [(2.6 * math.cos(a0 + (math.pi / 2) * i / 8), 8 + 2.6 * math.sin(a0 + (math.pi / 2) * i / 8)) for i in range(9)]
        corner = (2.62 * sx, 8 + 2.72 * sy)
        prism(f'pend{sx}{sy}', arc + [corner], 0.4, 'xy', 10.0, plain, BG)
    n = 16
    for i in range(n):   # drum: wall segments with 8 window gaps (light enters from above)
        a0, a1 = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
        pts = [(2.6 * math.cos(a0), 8 + 2.6 * math.sin(a0)), (2.6 * math.cos(a1), 8 + 2.6 * math.sin(a1)),
               (3.0 * math.cos(a1), 8 + 3.0 * math.sin(a1)), (3.0 * math.cos(a0), 8 + 3.0 * math.sin(a0))]
        prism(f'drum{i}', pts, 2.2, 'xy', 10.0, plain, BG)
        if i % 2:   # a narrow arched window set into every other segment (a thin glowing panel just inside the wall)
            am = (a0 + a1) / 2
            win = [(-0.17, 10.55)] + [(0.17 * math.cos(math.pi - math.pi * k / 8), 11.6 + 0.17 * math.sin(math.pi - math.pi * k / 8)) for k in range(9)] + [(0.17, 10.55)]
            ob = prism(f'drumwin{i}', win, 0.01, 'xz', 0, glow('window_d', '#D8E4F0', 1.0), BG)
            ob.location = (2.585 * math.cos(am), 8 + 2.585 * math.sin(am), 0)
            ob.rotation_euler = (0, 0, am + math.pi / 2)
    dome('dome', 0, 8, 12.2, 2.8, toon('dome_in', '#2F5A8A'), BG)
    pantocrator(0, 8, 14.62, 2.4, BG)
    point_light('dome_L', (0, 8, 12.4), srgb('#DDE8F6'), 220, 2.0, BG, shadow=False)   # daylight from the drum windows
    point_light('drum_L', (0, 8, 9.2), srgb('#FFE2B0'), 120, 2.0, BG, shadow=False)    # horos candles lighting the drum and pendentives
    # ---------- iconostasis (y = 16), standing on the solea ----------
    y = 16.0
    z0 = 0.3
    box('ico_back', -5.0, 5.0, y, y + 0.25, z0, z0 + 4.55, wood, BG)
    box('ico_cornice1', -5.0, 5.0, y - 0.08, y + 0.25, z0 + 2.62, z0 + 2.74, gold, BG)
    box('ico_cornice2', -5.0, 5.0, y - 0.08, y + 0.25, z0 + 3.55, z0 + 3.65, gold, BG)
    box('ico_cornice3', -5.0, 5.0, y - 0.08, y + 0.25, z0 + 4.45, z0 + 4.6, gold, BG)
    for xp in (-4.75, -3.3, -2.15, -0.8, 0.8, 2.15, 3.3, 4.75):   # gilded posts between the icons (frames show thickness)
        box(f'ico_post{xp}', xp - 0.07, xp + 0.07, y - 0.1, y, z0, z0 + 2.62, gold, BG)
    # Royal Doors (centre, ~2.2 m, arched top, gilded) with the Annunciation as two small figures
    prism('royal_doors', [(-0.72, z0)] + [(0.72 * math.cos(math.pi - math.pi * i / 16), z0 + 1.9 + 0.32 * math.sin(math.pi - math.pi * i / 16))
                                          for i in range(17)] + [(0.72, z0)], 0.06, 'xz', y - 0.06, gold, BG)
    box('royal_seam', -0.01, 0.01, y - 0.07, y - 0.06, z0, z0 + 2.22, toon('ico_frame', '#6A4A22'), BG)
    P.icon('ann_angel', -0.6, -0.1, z0 + 0.9, z0 + 1.8, y - 0.07, 'angel', BG, frame=False)
    P.icon('ann_virgin', 0.1, 0.6, z0 + 0.9, z0 + 1.8, y - 0.07, 'theotokos', BG, frame=False)
    # main row: Theotokos LEFT of the Royal Doors, Christ RIGHT (as you face them); deacon doors further out; outer icons
    P.icon('ico_theotokos', -2.05, -0.95, z0 + 0.35, z0 + 2.45, y, 'theotokos', BG)
    P.icon('ico_christ', 0.95, 2.05, z0 + 0.35, z0 + 2.45, y, 'christ', BG)
    for s in (-1, 1):
        x0, x1 = sorted((2.3 * s, 3.15 * s))
        box(f'deacon_door{s}', x0, x1, y - 0.05, y, z0, z0 + 2.2, toon('ico_frame', '#6A4A22'), BG)
        P.icon(f'deacon_angel{s}', x0 + 0.1, x1 - 0.1, z0 + 0.3, z0 + 2.0, y - 0.05, 'angel', BG, frame=False)
    P.icon('ico_baptist', 3.45, 4.55, z0 + 0.35, z0 + 2.45, y, 'baptist', BG)      # St John the Baptist beside Christ
    P.icon('ico_patron', -4.55, -3.45, z0 + 0.35, z0 + 2.45, y, 'saint', BG)       # the church's patron saint
    # the Mystical Supper above the Royal Doors
    box('supper_gold', -1.25, 1.25, y - 0.012, y, z0 + 2.82, z0 + 3.45, toon('icon_gold', P.GOLD_HI, steps=(0.6, 0.78, 0.92, 1.0)), BG)
    box('supper_table', -1.1, 1.1, y - 0.03, y - 0.012, z0 + 2.9, z0 + 3.02, toon('cloth_w', '#E9DFC8'), BG)
    for k in range(13):
        cx = -1.05 + k * (2.1 / 12)
        col = '#7A1F1F' if k == 6 else ('#1F3A5F' if k % 2 else '#5A4A2A')
        prism(f'supper_b{k}', [(cx - 0.07, z0 + 3.02), (cx + 0.07, z0 + 3.02), (cx + 0.05, z0 + 3.22), (cx - 0.05, z0 + 3.22)], 0.005, 'xz', y - 0.03,
              toon(f'robe_{col}', col), BG)
        prism(f'supper_h{k}', P.circle(cx, z0 + 3.28, 0.045, 10), 0.005, 'xz', y - 0.035, toon('skin', P.SKIN), BG)
    # the feast row
    for k in range(12):
        x0 = -4.7 + k * (9.4 / 12) + 0.06
        P.small_icon(f'feast{k}', x0, x0 + 9.4 / 12 - 0.12, z0 + 3.72, z0 + 4.38, y, BG, robe=('#7A1F1F', '#2F5A8A', '#5A4A2A')[k % 3])
    # three-bar cross on top
    cz = z0 + 4.6
    for (x0, x1, za, zb) in ((-0.06, 0.06, 0, 1.25), (-0.22, 0.22, 0.95, 1.03), (-0.42, 0.42, 0.7, 0.8)):
        box(f'cross_{za}', x0, x1, y - 0.03, y + 0.03, cz + za, cz + zb, gold, BG)
    foot = box('cross_foot', -0.26, 0.26, -0.03, 0.03, -0.04, 0.04, gold, BG)   # the slanted footrest
    foot.location = (0, y, cz + 0.32)
    foot.rotation_euler = (0, math.radians(-18), 0)
    # ---------- sanctuary + apse with the Theotokos Platytera ----------
    box('holy_table', -0.55, 0.55, 17.2, 18.1, 0.3, 1.25, toon('altar_cloth', '#7A1F1F'), BG)
    for i in range(16):  # apse wall (half cylinder, east)
        a0, a1 = math.pi * i / 16, math.pi * (i + 1) / 16
        pts = [(3.2 * math.cos(a0), 19 + 3.2 * math.sin(a0)), (3.2 * math.cos(a1), 19 + 3.2 * math.sin(a1)),
               (3.6 * math.cos(a1), 19 + 3.6 * math.sin(a1)), (3.6 * math.cos(a0), 19 + 3.6 * math.sin(a0))]
        prism(f'apse{i}', pts, 10.0, 'xy', 0.0, plain, BG)
    box('apse_wall_l', -5.6, -3.2, 18.9, 19.6, 0, 10, plain, BG)
    box('apse_wall_r', 3.2, 5.6, 18.9, 19.6, 0, 10, plain, BG)
    box('apse_niche', -2.2, 2.2, 18.85, 18.9, 3.6, 8.6, toon('apse_blue', '#2F5A8A'), BG)
    P.icon('platytera', -1.0, 1.0, 5.9, 8.4, 18.84, 'theotokos', BG, frame=False)
    point_light('sanct_L', (0, 17.5, 4.0), srgb('#FFD08A'), 35, 1.0, BG)
    # ---------- nave furniture ----------
    for s in (-1, 1):   # kliros (choir stands) at the front sides
        xa, xb = sorted((3.6 * s, 4.7 * s))
        box(f'kliros{s}', xa, xb, 12.8, 14.2, 0, 1.0, wood, BG)
        lec = prism(f'kliros_lect{s}', [(-0.3, 0), (0.3, 0), (0.3, 0.4), (-0.3, 0.4)], 0.03, 'xy', 0, toon('cloth', '#7A1F1F'), BG)
        lec.location = ((xa + xb) / 2, 13.2, 1.3)
        lec.rotation_euler = (math.radians(30), 0, 0)
        box(f'kliros_post{s}', (xa + xb) / 2 - 0.04, (xa + xb) / 2 + 0.04, 13.3, 13.38, 1.0, 1.3, wood, BG)
        P.bench(f'bench{s}', 4.55 * s - 0.25, 4.55 * s + 0.25, 1.0, 12.0, BG)   # benches only along the walls
    P.analogion('analogion', 0.0, 13.0, BG)
    P.icon('feast_on_analogion', -0.24, 0.24, 1.18, 1.62, 12.82, 'christ', BG, frame=False)
    P.candle_stand('stand_icoL', -1.55, 14.1, BG, frames, seed=1.0, NOLINE=NOL)
    P.candle_stand('stand_icoR', 1.55, 14.1, BG, frames, seed=2.0, NOLINE=NOL)
    P.candle_stand('stand_nave', 2.3, 6.4, BG, frames, seed=3.0, NOLINE=NOL)
    for s, x in ((-1, -1.5), (1, 1.5)):
        P.lampada(f'lampada{s}', x, 15.7, 3.1, BG, frames=frames, seed=4 + s, chain=0.5, NOLINE=NOL)
    P.horos('horos', 0.0, 8.0, 5.2, 1.7, BG, frames, NOLINE=NOL)
    for (x, y_, rx, ry) in ((-1.55, 14.1, 0.32, 0.32), (1.55, 14.1, 0.32, 0.32), (2.3, 6.4, 0.32, 0.32), (0, 13.0, 0.4, 0.3)):
        P.contact_shadow(f'cs_{x}_{y_}', x, y_, rx, ry, BG)
    world_ambient(0.01)
    return dict(anchors={'iconostasis': (0, 16, 1.6), 'royal_doors': (0, 16, 1.4), 'dome': (0, 8, 13.5), 'nave_centre': (0, 8, 0)})


def world_ambient(v):
    import bpy
    w = bpy.context.scene.world
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.55, 0.5, 0.45, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = v


def foreground(frames, x=-1.15, y=8.4):
    """Objects in the FG collection render on their own layer, so a 2D character can stand BEHIND them."""
    FG = coll('FG')
    P.candle_stand('stand_fg', x, y, FG, frames, n=11, seed=7.0, energy=8.0)   # near the lens: its candles keep their outlines
    P.contact_shadow('cs_fg', x, y, 0.32, 0.32, FG)


# ---------------- camera setups (§7) ----------------
def shot(name, frames):
    cam = camera('Cam', 20.0)
    if name == 'doors_onepoint':        # from the doors, one-point toward the iconostasis (establishing)
        cam.location = (0, 0.6, 1.6); look_at(cam, (0, 16, 1.6)); cam.data.shift_y = 0.08
    elif name == 'nave_dolly':          # 6 s dolly down the nave toward the iconostasis (camera at eye height, verticals vertical)
        cam.data.shift_y = 0.08
        key_camera(cam, [(1, (0.0, 1.0, 1.6), (0.0, 17.0, 1.6)), (frames, (0.0, 5.4, 1.6), (0.0, 21.4, 1.6))])
    elif name == 'corner_twopoint':     # corner, two-point (people and candle stands)
        cam.location = (4.2, 2.0, 1.6); look_at(cam, (-1.5, 12.0, 1.6)); cam.data.lens = 24
    elif name == 'low_dome':            # low angle up into the dome (awe) — three-point on purpose
        cam.location = (0, 6.2, 0.5); look_at(cam, (0, 8.0, 14.0)); cam.data.lens = 18
    elif name == 'crane_down':          # hook: start looking up at Christ Pantocrator in the dome, crane down + tilt to the nave
        cam.data.lens = 18
        key_camera(cam, [(1, (0.0, 5.6, 1.9), (0.0, 7.6, 14.5)), (int(frames * 0.25), (0.0, 5.3, 2.2), (0.0, 8.6, 12.0)),
                         (frames, (0.0, 2.2, 2.4), (0.0, 16.0, 1.2))],
                   lens_keys=[(1, 34.0), (int(frames * 0.3), 22.0), (frames, 18.0)])
    elif name == 'pascha_side':         # the ending: low, from the solea looking back west at the people's faces (new angle on the people of S1)
        cam.location = (0.9, 13.4, 1.25); look_at(cam, (-0.4, 4.0, 2.2)); cam.data.lens = 20
    elif name == 'side_iconostasis':    # side view along the iconostasis (pan)
        key_camera(cam, [(1, (-4.2, 12.6, 1.6), (0.5, 16.0, 1.8)), (frames, (-1.0, 12.6, 1.6), (3.5, 16.0, 1.8))])
        cam.data.lens = 28
    return cam
