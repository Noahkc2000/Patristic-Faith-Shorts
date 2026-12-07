"""Paint leaf cards (RGBA PNG) for the procedural trees — run with python3 (PIL), not Blender.
fig: palmate, 3–5 deep lobes, pale midrib + vein fan, rich green (Ficus carica). olive: narrow lanceolate, dark grey-green
upper side, silver underside (Olea europaea). Several colour variants each so no two leaves in a canopy match."""
import math, pathlib, random
from PIL import Image, ImageDraw, ImageFilter
OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'textures' / 'leaves'
OUT.mkdir(parents=True, exist_ok=True)
S = 512

def fig_outline(rng, lobes=5):
    """Ficus carica: one long central lobe, two big side lobes, two small basal lobes, deep rounded sinuses, heart base"""
    L = [(0, 0.46, 0.62), (64, 0.40, 0.6), (-64, 0.40, 0.6), (124, 0.27, 0.52), (-124, 0.27, 0.52)]
    L = [(a + rng.uniform(-6, 6), l * rng.uniform(0.92, 1.06), w) for a, l, w in L]
    pts = []
    for i in range(720):
        th = i / 2 - 180                                   # −180..180, 0 = tip
        r = 0.2
        for a, l, w in L:
            d = math.radians(th - a)
            r = max(r, l * math.exp(-(d / w) ** 4 * 0.9))
        if abs(th) > 160: r = min(r, 0.12 * (180 - abs(th)) / 20 + 0.02)   # notch where the stalk joins
        r *= 1 + 0.025 * math.sin(math.radians(th) * 37 + rng.random())  # wavy, toothed margin
        x = 0.5 + r * math.sin(math.radians(th))
        y = 0.6 - r * math.cos(math.radians(th))
        pts.append((x * S, y * S))
    return pts

def fig(i, base, vein):
    rng = random.Random(i)
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon(fig_outline(rng), fill=base + (255,))
    # light patches / colour variation
    ov = Image.new('RGBA', (S, S), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    for _ in range(40):
        x, y, r = rng.uniform(0.15, 0.85) * S, rng.uniform(0.15, 0.85) * S, rng.uniform(10, 50)
        c = tuple(min(255, max(0, v + rng.randint(-22, 22))) for v in base)
        od.ellipse((x - r, y - r, x + r, y + r), fill=c + (90,))
    ov = ov.filter(ImageFilter.GaussianBlur(14))
    im = Image.composite(Image.alpha_composite(im, ov), im, im.split()[3])
    d = ImageDraw.Draw(im)
    cx, cy = 0.5 * S, 0.6 * S                  # veins radiate from the petiole
    for a in (-118, -62, 0, 62, 118):
        ang = math.radians(a)
        L = (0.44 if a == 0 else 0.36 if abs(a) < 90 else 0.24) * S
        x2, y2 = cx + L * math.sin(ang), cy - L * math.cos(ang)
        d.line((cx, cy, x2, y2), fill=vein + (120,), width=4 if a == 0 else 3)
        for j in range(1, 6):                   # secondary veins
            f = j / 6
            px, py = cx + (x2 - cx) * f, cy + (y2 - cy) * f
            for sgn in (-1, 1):
                b = ang + sgn * 0.9
                d.line((px, py, px + 30 * (1 - f) * math.sin(b), py - 30 * (1 - f) * math.cos(b)), fill=vein + (55,), width=2)
    d.line((cx, cy, cx, 0.8 * S), fill=vein + (255,), width=7)  # petiole
    im = im.filter(ImageFilter.SMOOTH)
    im.save(OUT / f'fig_{i}.png')

def olive(i, top, under):
    rng = random.Random(100 + i)
    im = Image.new('RGBA', (S // 2, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    W, H = S // 2, S
    pts = [(W / 2 + (W * 0.36) * math.sin(math.pi * t) ** 0.8 * (1 if s > 0 else -1), H * 0.04 + t * H * 0.92) for s in (1, -1) for t in ([k / 40 for k in range(41)] if s > 0 else [1 - k / 40 for k in range(41)])]
    col = top if i % 3 else under
    d.polygon(pts, fill=col + (255,))
    d.line((W / 2, H * 0.06, W / 2, H * 0.96), fill=tuple(min(255, c + 30) for c in col) + (180,), width=4)
    im.save(OUT / f'olive_{i}.png')

FIG = [((86, 128, 44), (170, 196, 110)), ((74, 116, 38), (150, 182, 96)), ((98, 140, 52), (186, 206, 124)), ((70, 108, 40), (140, 170, 90))]
DRY = [((150, 118, 54), (200, 170, 100)), ((120, 92, 44), (176, 146, 86)), ((96, 82, 46), (150, 130, 80))]   # withered: browning
for i, (b, v) in enumerate(FIG): fig(i, b, v)
for i, (b, v) in enumerate(DRY): fig(10 + i, b, v)
for i, (t, u) in enumerate([((78, 96, 62), (176, 186, 168)), ((70, 88, 58), (160, 172, 156)), ((92, 108, 72), (190, 196, 180))] * 2): olive(i, t, u)
print('leaf cards in', OUT)
