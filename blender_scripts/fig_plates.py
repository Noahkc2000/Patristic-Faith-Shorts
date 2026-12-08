"""FIG TREE v2 — the realistic background plates (Blender, Cycles). One plate per camera; characters are 2D on top.

  python3 blender_scripts/fig_plates.py --plate test --preview        (fast check, 50 % res)
  python3 blender_scripts/fig_plates.py --plate hook                  (final)

Every plate writes public/figtree/plates/<plate>.png (+ _tree / _fg layers where the shot needs parallax or tree states)
and public/figtree/plates/<plate>.json: where the ground / people anchors land in the 1080×1920 frame (px, px per metre).
"""
import json
import math
import pathlib
import random
import sys
import time

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import fig_kit as fk  # noqa: E402
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

kit, pt = fk.kit, fk.pt
OUT = kit.ROOT / 'public' / 'figtree' / 'plates'
OUT.mkdir(parents=True, exist_ok=True)


def hdri_sun_az(path):
    """azimuth (radians, atan2(y, x) in Blender world) of the brightest spot of an equirect HDRI."""
    import numpy as np
    im = bpy.data.images.load(str(path), check_existing=True)
    w, h = im.size
    px = np.empty(w * h * 4, dtype=np.float32)
    im.pixels.foreach_get(px)
    lum = px.reshape(h, w, 4)[:, :, :3].sum(axis=2)
    j, i = np.unravel_index(np.argmax(lum), lum.shape)
    u, v = (i + 0.5) / w, (j + 0.5) / h
    phi = (u - 0.5) * 2 * math.pi
    d = (-math.cos(phi), math.sin(phi))
    return math.atan2(d[1], d[0]), v


def world(hdr, sun_az_deg, strength=1.0):
    """HDRI world rotated so its sun sits at the wanted azimuth (0° = +X screen-right when looking +Y; 180° = screen-left)."""
    p = kit.AS / 'hdris' / hdr
    az, v = hdri_sun_az(p)
    rot = math.degrees(az) - sun_az_deg
    kit.hdri_world(hdr, rot_deg=rot, strength=strength)
    return rot


def anchors(name, cam, pts):
    """pts: {name: (x, y, z)} → pixel position in the 1080×1920 frame and px per metre (vertical) at that spot."""
    sc = kit.SC
    sc.camera = cam
    bpy.context.view_layer.update()
    f = 1920 / (sc.render.resolution_y * sc.render.resolution_percentage / 100)     # by HEIGHT: wide plates keep 1920-tall px
    out = {}
    for k, P in pts.items():
        a = pt.world_to_px(cam, P)
        b = pt.world_to_px(cam, (P[0], P[1], P[2] + 1.0))
        out[k] = {'x': round(a[0] * f, 1), 'y': round(a[1] * f, 1), 'pxPerM': round((a[1] - b[1]) * f, 2), 'world': list(P)}
    (OUT / f'{name}.json').write_text(json.dumps(out, indent=1))
    return out


def render(name, cam, samples, preview, res=(1080, 1920)):
    kit.render_setup(res, samples, preview)
    kit.SC.cycles.adaptive_threshold = 0.03
    kit.SC.view_settings.view_transform = 'AgX'
    kit.SC.view_settings.look = 'AgX - Medium High Contrast'
    t0 = time.time()
    path = OUT / f'{name}{"_preview" if preview else ""}.png'
    if '--resume' in sys.argv and path.exists():          # a killed run restarted: keep the finished main plate
        print(f'RESUME: kept {path.name}')
        return path
    pt.render_still(path, cam)
    print(f'RENDERED {path.name} in {time.time() - t0:.0f}s')
    return path


# ───────────────────────── the spring land (Mount of Olives slope, Bethany road) ─────────────────────────
def terrace_lines(seed, n=9, y0=17.0, gap=6.5):
    rng = random.Random(seed)
    ph = [rng.uniform(0, 6) for _ in range(n)]
    return [(lambda x, k=k: y0 + k * gap * (1 + 0.04 * k) + 1.2 * math.sin(x * 0.07 + ph[k]) + 0.6 * math.sin(x * 0.19 + ph[k] * 2)) for k in range(n)]


def land_height(seed, lines, rise=1.15):
    def fn(x, y):
        h = 0.35 * fk.noise.noise(fk.V(x * 0.08 + seed, y * 0.08, 0)) + 0.15 * fk.noise.noise(fk.V(x * 0.4, y * 0.4 + seed, 0))
        for k, L in enumerate(lines):
            u = (y - L(x)) / 0.55
            if u > 0:
                h += rise * (1 if u >= 1 else u * u * (3 - 2 * u))
            # benches tilt slightly toward the wall in front
        h += max(0, y - lines[0](x)) * 0.025
        return h
    return fn


def spring_land(seed=1, grassy=1.0, region=(-45, 45, -8, 85), far=True, terraces=True):
    G = fk.ground_mat('Ground', grassy)
    lines = terrace_lines(seed) if terraces else []
    fn = land_height(seed, lines)
    near = fk.terrain('near', region[0], region[1], region[2], region[3], (220, 260), fn, G)
    objs = {'near': near, 'lines': lines, 'fn': fn}
    top = fn(0, region[3] - 1)
    if far:
        FM = fk.blend_mat('FarGround', [('aerial_grass_rock', 0.012, '#B8B494', 0.35), ('aerial_rocks_02', 0.02, '#E2D8C0', 0.25)], lambda nt: [fk.patch_fac(nt, 0.003, 0.45, 0.7)])
        # the ridge behind (rounded limestone hills, gentle), then the far Judean hills; haze turns them blue-grey
        f1 = lambda x, y: top - 2 + (y - region[3]) * 0.05 + 22 * fk.noise.noise(fk.V(x * 0.004 + seed, y * 0.004, 0)) + 8 * fk.noise.noise(fk.V(x * 0.015, y * 0.015 + seed, 0))
        objs['far'] = fk.terrain('far', -900, 900, region[3] - 2, 900, (180, 140), f1, FM)
        f2 = lambda x, y: top + 40 + 90 * fk.noise.noise(fk.V(x * 0.0012 + seed * 3, y * 0.0012, 0)) + 30 * fk.noise.noise(fk.V(x * 0.004, y * 0.004, seed))
        objs['far2'] = fk.terrain('far2', -6000, 6000, 880, 6000, (160, 80), f2, FM)
    return objs


def life(land, region, seed, grass=36000, flowers=4000, rocks=60, olives=6, cyps=2, avoid=None, olive_region=None, walls=True, grassy=1.0):
    g = land['near']
    rng = random.Random(seed)
    stoneM = kit.tex_mat('FieldStone', 'rock_surface', scale=0.9, tint='#E8DCC6', tint_amt=0.55)
    if walls and land['lines']:
        sp = fk.stone_protos(8, seed, stoneM)
        for k, L in enumerate(land['lines']):
            fk.dry_wall(g, sp, region[0] + 1, region[1] - 1, lambda x, L=L: L(x) - 0.05, height=1.05, seed=seed * 7 + k)
    gp = [fk.proto('grass_medium_01'), fk.proto('grass_medium_02')]
    gcol = fk.inst_collection('GrassInst', gp)
    cx = 0.0
    def gw(x, y, z, nz):
        if nz < 0.82 or (avoid and avoid(x, y)):
            return 0.0
        d = max(0.0, y)
        return grassy * (0.55 + 0.45 * fk.noise.noise(fk.V(x * 0.15, y * 0.15, seed))) * (1.0 if d < 30 else max(0.15, 1 - (d - 30) / 60))
    fk.particles(g, gcol, grass, gw, 'grass', size=2.2, size_rand=0.6, seed=seed)
    fl = [fk.anemone(i, c) for i, c in enumerate(['#C8202A', '#D02A2E', '#B81C26', '#E8C030', '#F2D040', '#EDE6D8'])]
    fcol = fk.inst_collection('FlowerInst', fl)
    fk.particles(g, fcol, flowers, lambda x, y, z, nz: gw(x, y, z, nz) * max(0.0, fk.noise.noise(fk.V(x * 0.09, y * 0.09, seed + 5)) + 0.25), 'flowers', size=1.3, size_rand=0.4, seed=seed + 1)
    rk = [fk.proto('stone_01'), fk.proto('rock_07'), fk.proto('rock_09')]
    fk.scatter(rk, g, rocks, (region[0], region[1], max(region[2], 1), min(region[3], 40)), seed + 3, scale=(0.2, 0.7), max_slope=0.25, avoid=avoid, sink=0.06, tilt=0.4)
    om = fk.tree_mats('olive')
    orr = olive_region or (region[0] + 4, region[1] - 4, 18, region[3] - 5)
    k = 0
    for _ in range(olives * 30):
        if k >= olives:
            break
        x, y = rng.uniform(orr[0], orr[1]), rng.uniform(orr[2], orr[3])
        if avoid and avoid(x, y):
            continue
        if any(abs(y - L(x)) < 1.6 for L in land['lines']):
            continue
        z, n = fk.ground_z([g], x, y)
        if z is None or n.z < 0.9:
            continue
        fk.tree('olive', (x, y, z - 0.1), seed * 100 + k, scale=rng.uniform(0.8, 1.2), mats=om, name=f'olive{k}')
        k += 1
    for c in range(cyps):
        x, y = rng.uniform(orr[0], orr[1]), rng.uniform(orr[2] + 10, orr[3])
        z, n = fk.ground_z([g], x, y)
        if z is not None:
            fk.cypress((x, y, z - 0.2), seed * 10 + c, height=rng.uniform(9, 13), width=rng.uniform(1.5, 2.0))


def plate_test(preview):
    kit.init()
    world('qwantani_morning_puresky_4k.hdr', 160, 1.0)
    fk.HAZE.update(col='#C4CCD0', d1=1400.0, amt=0.85)
    land = spring_land()
    g = land['near']
    fm = fk.tree_mats('fig')
    tz = fk.ground_z([g], -1.8, 9)[0]
    fk.tree('fig', (-1.8, 9, tz), 7, scale=1.0, mats=fm, name='fig_hero')
    life(land, (-45, 45, -8, 85), 5, avoid=lambda x, y: abs(x + 1.8) < 1.2 and abs(y - 9) < 1.2)
    fk.haze_all()
    cam = fk.camera('CAM_test', (0.6, -2.0, 1.35), (-0.6, 12, 2.2), lens=32, fstop=5.6, focus=(-1.8, 9, 1.5))
    anchors('test', cam, {'tree': (-1.8, 9, tz), 'person': (1.2, 4.5, fk.ground_z([g], 1.2, 4.5)[0])})
    render('test', cam, 32, preview)


PLATES = {'test': plate_test}

if __name__ == '__main__':
    name = kit.arg('--plate', 'test')
    PLATES[name](kit.flag('--preview'))
