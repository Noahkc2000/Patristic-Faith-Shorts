"""Seamless texture tiles for the code-drawn scenes (marble, brick, stone, plaster, wood, grass, dirt, gold, roof tiles,
chain mail, cloth, parchment, grime). Every tile wraps at its edges (periodic FFT noise + wrapped drawing), so SVG
<pattern> fills show no seams. Used through src/components/Tex.tsx.
Run:  python3 tools/make_textures.py            (writes public/textures/tile_<name>.png)"""
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = 'public/textures'
os.makedirs(OUT, exist_ok=True)
N = 512


def noise(n=N, beta=2.0, seed=0, m=None, ax=1.0):
    """Periodic 1/f^beta noise in 0..1 (wraps perfectly)."""
    m = m or n
    rng = np.random.default_rng(seed)
    w = rng.standard_normal((m, n))
    fy = np.fft.fftfreq(m)[:, None]
    fx = np.fft.fftfreq(n)[None, :]
    f = np.sqrt((fx * ax) ** 2 + fy * fy)
    f[0, 0] = 1
    a = np.real(np.fft.ifft2(np.fft.fft2(w) / f ** (beta / 2)))
    a -= a.min()
    return a / a.max()


def ramp(v, cols):
    """Map 0..1 to a colour ramp [(pos, (r,g,b)), ...]."""
    out = np.zeros(v.shape + (3,), np.float32)
    pos = [p for p, _ in cols]
    for c in range(3):
        out[..., c] = np.interp(v, pos, [col[c] for _, col in cols])
    return out


def save(name, rgb, alpha=None):
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    if alpha is not None:
        a = np.clip(alpha, 0, 255).astype(np.uint8)
        Image.fromarray(np.dstack([rgb, a]), 'RGBA').save(f'{OUT}/tile_{name}.png', optimize=True)
    else:
        Image.fromarray(rgb, 'RGB').save(f'{OUT}/tile_{name}.png', optimize=True)
    print('tile', name)


def hexc(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


yy, xx = np.mgrid[0:N, 0:N] / N


def marble(name, base, vein, dark, k=(3, 1), amp=4.0, seed=1, fleck=None):
    t1, t2 = noise(seed=seed, beta=2.4), noise(seed=seed + 7, beta=2.8)
    ph = 2 * math.pi * (k[0] * xx + k[1] * yy) + amp * (t1 - 0.5) * math.pi * 0.6
    v = np.abs(np.sin(ph))                      # 0 at the veins
    veins = np.clip((np.exp(-v * 9) * 1.1 + np.exp(-np.abs(np.sin(ph * 2.3 + 3 * t2)) * 10) * 0.45) * (0.55 + 0.7 * t2), 0, 1) ** 0.8
    fy_ = np.fft.fftfreq(N)[:, None]; fx_ = np.fft.fftfreq(N)[None, :]
    veins = np.real(np.fft.ifft2(np.fft.fft2(veins) * np.exp(-(fx_ ** 2 + fy_ ** 2) * (2 * math.pi * 1.6) ** 2 / 2)))
    veins = np.clip(veins * 1.25, 0, 1)
    cloud = noise(seed=seed + 3, beta=2.6)
    rgb = ramp(cloud, [(0, hexc(dark)), (0.55, hexc(base)), (1, hexc(base))]) * 1.0
    vc = np.array(hexc(vein), np.float32)
    rgb = rgb * (1 - np.clip(veins, 0, 1)[..., None]) + vc * np.clip(veins, 0, 1)[..., None]
    fine = noise(seed=seed + 9, beta=0.8)
    rgb *= (0.97 + 0.05 * fine)[..., None]
    if fleck:
        f = noise(seed=seed + 11, beta=0.3)
        msk = (f > 0.8)[..., None]
        rgb = np.where(msk, np.array(hexc(fleck), np.float32), rgb)
    save(name, rgb)


marble('marble_white', '#ECE8E0', '#8C8A8C', '#CFCAC0', k=(2, 1), amp=2.2, seed=1)
marble('marble_grey', '#D8D6D0', '#7C8088', '#B8B6B2', k=(4, 1), amp=3, seed=4)      # Proconnesian, streaky
marble('verde', '#2E5A44', '#C8D8C8', '#16302A', k=(2, 2), amp=3, seed=5, fleck='#7EA48C')  # verde antico columns
marble('porphyry', '#7A2630', '#A84A50', '#4E1418', k=(1, 3), amp=2, seed=6, fleck='#C88A8A')
marble('marble_warm', '#E6D6BE', '#A88A6A', '#CDB898', k=(3, 2), amp=2.5, seed=8)


def blocks(name, bw, bh, mortar, cols, mortar_col, seed=2, offset=0.5, rough=0.18, chip=True):
    """Brick / ashlar courses with per-block colour, darker edges and wear. bw, bh divide N."""
    rng = np.random.default_rng(seed)
    img = np.zeros((N, N, 3), np.float32)
    img[:] = hexc(mortar_col)
    grain = noise(seed=seed + 1, beta=1.0)
    big = noise(seed=seed + 2, beta=2.4)
    rows = N // bh
    for r in range(rows):
        off = int((r % 2) * offset * bw)
        for c in range(N // bw + 1):
            x0 = c * bw + off
            col = np.array(cols[rng.integers(len(cols))], np.float32) * (0.86 + 0.24 * rng.random())
            ys, ye = r * bh + mortar // 2, (r + 1) * bh - (mortar - mortar // 2)
            for xa in range(x0 + mortar // 2, x0 + bw - (mortar - mortar // 2)):
                X = xa % N
                d = min(xa - x0 - mortar // 2, x0 + bw - (mortar - mortar // 2) - 1 - xa)
                for ya in (ys, ye - 1):
                    pass
                edge_x = min(d, 6) / 6
                col_strip = col * (0.8 + 0.2 * edge_x)
                img[ys:ye, X] = col_strip
            # darken the block's top/bottom rows a little (bevel)
            for k in range(3):
                xs = [(x % N) for x in range(x0 + mortar // 2, x0 + bw - (mortar - mortar // 2))]
                img[ys + k, xs] *= 1.08 - 0.02 * k
                img[ye - 1 - k, xs] *= 0.82 + 0.05 * k
            if chip and rng.random() < 0.25:
                cx, cy = (x0 + rng.integers(4, bw - 4)) % N, rng.integers(ys, ye)
                rr = rng.integers(3, 8)
                Y, Xg = np.ogrid[:N, :N]
                dx = np.minimum(np.abs(Xg - cx), N - np.abs(Xg - cx))
                img[(dx ** 2 + (Y - cy) ** 2) < rr * rr] *= 0.8
    img *= (1 - rough + rough * 2 * grain)[..., None] * (0.92 + 0.16 * big)[..., None]
    save(name, img)


# Byzantine opus mixtum: thin bricks with THICK pinkish mortar (cocciopesto)
blocks('brick_byz', 64, 16, 7, [hexc('#A4553A'), hexc('#B8643E'), hexc('#8E4630'), hexc('#C2754A')], '#D9C4A8', seed=3)
blocks('stone_ashlar', 128, 64, 5, [hexc('#C8B89A'), hexc('#BCAA8A'), hexc('#D2C4A8'), hexc('#B4A284')], '#8E826E', seed=4)
blocks('stone_grey', 128, 64, 5, [hexc('#9AA0A4'), hexc('#8E9498'), hexc('#A8ACAE'), hexc('#848A8E')], '#5E6266', seed=5)
blocks('flagstone', 256, 128, 6, [hexc('#BDB4A6'), hexc('#ADA496'), hexc('#C8C0B2'), hexc('#A39A8C')], '#6E665A', seed=6, offset=0.37)
blocks('roof', 32, 32, 3, [hexc('#B4583A'), hexc('#A04A30'), hexc('#C2663E'), hexc('#8E4028')], '#5A2A1A', seed=7, rough=0.25, chip=False)

# plaster / stucco
p = noise(seed=21, beta=2.2) * 0.6 + noise(seed=22, beta=0.9) * 0.4
save('plaster', ramp(p, [(0, hexc('#C9B48E')), (0.5, hexc('#E2D2B2')), (1, hexc('#EFE4CC'))]))
save('plaster_cool', ramp(p, [(0, hexc('#B8B2A6')), (0.5, hexc('#D8D2C6')), (1, hexc('#E8E4DA'))]))

# wood (planks running horizontally)
g = noise(seed=31, beta=2.4, ax=6.0)
ring = np.sin(2 * math.pi * (yy * 22 + 2.5 * (g - 0.5)))
wood = 0.5 + 0.22 * ring + 0.3 * (noise(seed=32, beta=1.4, ax=12.0) - 0.5)
w = ramp(np.clip(wood, 0, 1), [(0, hexc('#4A2C18')), (0.5, hexc('#6E4428')), (1, hexc('#8A5A36'))])
for k in range(4):           # plank seams
    w[k * 128:k * 128 + 3] *= 0.45
save('wood', w)

# dirt / packed earth with pebbles
d = noise(seed=41, beta=1.8)
dirt = ramp(d, [(0, hexc('#5E4630')), (0.5, hexc('#7E6244')), (1, hexc('#9A7E5C'))])
im = Image.fromarray(dirt.astype(np.uint8))
dr = ImageDraw.Draw(im)
rng = np.random.default_rng(42)
for _ in range(260):
    x, y, r = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(1.5, 5)
    c = tuple(int(v) for v in rng.choice([[150, 132, 108], [110, 94, 74], [176, 160, 136]]))
    for ox in (-N, 0, N):
        for oy in (-N, 0, N):
            dr.ellipse([x + ox - r, y + oy - r * 0.7, x + ox + r, y + oy + r * 0.7], fill=c)
            dr.arc([x + ox - r, y + oy - r * 0.7, x + ox + r, y + oy + r * 0.7], 20, 160, fill=(60, 46, 32))
save('dirt', np.asarray(im).astype(np.float32))

# grass: dense blades in 3 tones, wrapped, transparent gaps filled with a dark base
def grass(name, base, tones, seed):
    rng = np.random.default_rng(seed)
    im = Image.new('RGB', (N, N), base)
    dr = ImageDraw.Draw(im)
    for _ in range(5200):
        x, y = rng.uniform(0, N), rng.uniform(0, N)
        h = rng.uniform(10, 26)
        lean = rng.uniform(-7, 7)
        c = tones[rng.integers(len(tones))]
        c = tuple(int(v * rng.uniform(0.85, 1.12)) for v in c)
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                dr.line([(x + ox, y + oy), (x + ox + lean * 0.5, y + oy - h * 0.55), (x + ox + lean, y + oy - h)], fill=c, width=2)
    save(name, np.asarray(im).astype(np.float32))


grass('grass', (46, 70, 34), [(86, 122, 52), (110, 146, 62), (66, 98, 42), (140, 162, 78)], 51)
grass('grass_dawn', (52, 62, 36), [(118, 132, 66), (150, 152, 76), (92, 108, 54), (182, 170, 96)], 52)
grass('grass_dry', (96, 82, 50), [(170, 150, 96), (196, 176, 114), (140, 120, 78), (120, 130, 70)], 53)

# gold (leaf / gilded surface): smooth, slightly mottled, a few glints — NOT a mosaic grid
gq = noise(seed=61, beta=2.0) * 0.7 + noise(seed=62, beta=0.6) * 0.3
gold = ramp(gq, [(0, hexc('#8A6420')), (0.45, hexc('#C9A23A')), (0.8, hexc('#E8C85A')), (1, hexc('#F6E29A'))])
save('gold', gold)

# chain mail: staggered rings
im = Image.new('RGB', (N, N), (58, 60, 64))
dr = ImageDraw.Draw(im)
rs = 16
for r in range(N // (rs // 2) + 1):
    for c in range(N // rs + 1):
        cx = c * rs + (r % 2) * rs / 2
        cy = r * rs / 2
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                bb = [cx + ox - 8, cy + oy - 6, cx + ox + 8, cy + oy + 6]
                dr.ellipse(bb, outline=(150, 154, 160), width=3)
                dr.arc(bb, 200, 300, fill=(214, 218, 224), width=2)
save('mail', np.asarray(im).astype(np.float32) * (0.9 + 0.2 * noise(seed=71, beta=2.0))[..., None])

# woven cloth (linen) — subtle
weave = 0.5 + 0.12 * np.sin(2 * math.pi * xx * 128) * np.sin(2 * math.pi * yy * 128) + 0.25 * (noise(seed=81, beta=1.2) - 0.5)
save('cloth', ramp(np.clip(weave, 0, 1), [(0, hexc('#C8BCA4')), (1, hexc('#EEE6D4'))]))
# parchment
pa = noise(seed=91, beta=2.3) * 0.7 + noise(seed=92, beta=1.0) * 0.3
save('parchment', ramp(pa, [(0, hexc('#C9AE80')), (0.5, hexc('#E2CFA6')), (1, hexc('#F0E2C2'))]))

# grime: grey multiply layer (white = no change) for ageing any surface; and a soft cloud alpha for smoke/dust
gr = noise(seed=101, beta=2.0) * 0.6 + noise(seed=102, beta=1.0) * 0.4
v = 255 * (0.62 + 0.38 * gr)
save('grime', np.dstack([v, v, v]))
cl = noise(seed=111, beta=2.4)
save('cloud', np.full((N, N, 3), 255.0), alpha=255 * np.clip((cl - 0.35) * 2.2, 0, 1))
# cracks (alpha only): thin dark random-walk cracks for walls and stones
im = Image.new('L', (N, N), 0)
dr = ImageDraw.Draw(im)
rng = np.random.default_rng(121)
for _ in range(10):
    x, y = rng.uniform(0, N), rng.uniform(0, N)
    a = rng.uniform(0, 2 * math.pi)
    for s in range(rng.integers(20, 50)):
        a += rng.normal(0, 0.5)
        nx, ny = x + 6 * math.cos(a), y + 6 * math.sin(a)
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                dr.line([(x + ox, y + oy), (nx + ox, ny + oy)], fill=200, width=2)
        x, y = nx, ny
save('cracks', np.zeros((N, N, 3)), alpha=np.asarray(im).astype(np.float32))
print('done')
