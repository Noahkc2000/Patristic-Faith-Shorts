"""Realistic fig-leaf cards (Ficus carica) for the Blender trees — replaces the v1 cartoon cards (white vein lines, flat fill).

Research (botanical descriptions + photos of Ficus carica): leaves 10–25 cm, PALMATE, usually 3–5 deep lobes; the lobes are
obovate (wider toward the rounded tip), the margins wavy/crenate, the base heart-shaped (cordate) around the stalk; the upper
surface dark, slightly dull green and rough; the veins radiate from the stalk (5 main veins, one into each lobe), pale
yellow-green and LOW contrast, with a fine net between them. Withered leaves turn yellow-brown from the edges in, with dark
dry rims.

  python3 tools/make_fig_leaves.py        → assets/textures/leaves/fig_{0..3}.png (green) + fig_{10..12}.png (withering)
"""
import math
import pathlib
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'textures' / 'leaves'
S = 1024          # work size; saved at 512


def noise(shape, scale, seed, octaves=5):
    """value noise fBm in [0,1]."""
    rng = np.random.default_rng(seed)
    h, w = shape
    acc = np.zeros(shape, np.float32)
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        n = max(2, int(scale * 2 ** o))
        g = rng.random((n + 1, n + 1)).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        acc += np.asarray(im, np.float32) / 255 * amp
        tot += amp
        amp *= 0.5
    return acc / tot


def silhouette(rng, lobes):
    """fig outline as a polygon (union of obovate lobes + palm), base (stalk) at the bottom centre."""
    base = (S * 0.5, S * 0.78)
    m = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(m)
    tips = []
    # lobe angles from straight up (degrees), lengths, widths
    if lobes == 5:
        spec = [(0, 0.62, 0.30), (-56, 0.54, 0.27), (56, 0.54, 0.27), (-118, 0.32, 0.19), (118, 0.32, 0.19)]
    else:
        spec = [(0, 0.64, 0.40), (-60, 0.54, 0.36), (60, 0.54, 0.36)]
    for ang, L, W in spec:
        ang += rng.uniform(-6, 6)
        L *= rng.uniform(0.92, 1.06) * 0.86
        W *= rng.uniform(0.9, 1.1) * 0.86
        a = math.radians(ang)
        ux, uy = math.sin(a), -math.cos(a)
        vx, vy = -uy, ux
        # spatulate lobe = a rounded tip disc + a tapering neck back to the palm (fig lobes are ROUND at the tip)
        # v2 crown review: round discs read as CLOVER. A fig lobe is an elongated obovate blade (≈1.45× longer than wide)
        # with a wavy, bluntly toothed (crenate) margin; the big middle lobe often carries two small side lobules.
        cx, cy = base[0] + ux * L * S * 0.66, base[1] + uy * L * S * 0.66
        R = W * S * 0.5
        el = 1.45
        ph1, ph2 = rng.uniform(0, 6), rng.uniform(0, 6)
        pts = []
        for i in range(181):
            t = i / 180 * 2 * math.pi
            wob = 1 + 0.035 * math.sin(t * 9 + ph1) + 0.03 * max(0, math.sin(t * 23 + ph2)) ** 2
            lx, ly = math.cos(t) * R * wob, math.sin(t) * R * wob * el      # ly along the lobe axis
            pts.append((cx + vx * lx + ux * ly, cy + vy * lx + uy * ly))
        d.polygon(pts, fill=255)
        if abs(ang) < 15 and lobes == 5:                      # side lobules on the middle lobe
            for sg in (-1, 1):
                a2 = math.radians(ang + sg * 38)
                u2x, u2y = math.sin(a2), -math.cos(a2)
                qx, qy = cx + u2x * R * 0.9, cy + u2y * R * 0.9
                r2 = R * 0.42
                d.ellipse([qx - r2, qy - r2, qx + r2, qy + r2], fill=255)
        nb = R * 0.5
        pts = [(base[0] - vx * nb, base[1] - vy * nb), (base[0] + vx * nb, base[1] + vy * nb),
               (cx + vx * R * 0.92, cy + vy * R * 0.92), (cx - vx * R * 0.92, cy - vy * R * 0.92)]
        d.polygon(pts, fill=255)
        tips.append((base[0] + ux * (L * S * 0.66 + W * S * 0.5 * 1.38), base[1] + uy * (L * S * 0.66 + W * S * 0.5 * 1.38), ang))
    # palm + cordate base (two shoulders either side of the stalk)
    d.ellipse([base[0] - S * 0.19, base[1] - S * 0.36, base[0] + S * 0.19, base[1] - S * 0.02], fill=255)
    for sx in (-1, 1):
        d.ellipse([base[0] + sx * S * 0.08 - S * 0.11, base[1] - S * 0.17, base[0] + sx * S * 0.08 + S * 0.11, base[1] + S * 0.02], fill=255)
    d.polygon([(base[0] - S * 0.018, base[1] + 4), (base[0] + S * 0.018, base[1] + 4), (base[0], base[1] - S * 0.035)], fill=0)   # sinus at the stalk
    m = m.filter(ImageFilter.GaussianBlur(2.2)).point(lambda v: 255 if v > 128 else 0)
    return m, base, tips


def veins(base, tips, rng):
    """vein strength map: 5 primaries to the lobe tips, secondaries, a fine net."""
    v = Image.new('L', (S, S), 0)
    d = ImageDraw.Draw(v)
    for (tx, ty, ang) in tips:
        # gently curved primary
        mx, my = (base[0] + tx) / 2 + rng.uniform(-14, 14), (base[1] + ty) / 2 + rng.uniform(-14, 14)
        prev = base
        for i in range(1, 41):
            t = i / 40
            x = (1 - t) ** 2 * base[0] + 2 * (1 - t) * t * mx + t * t * tx
            y = (1 - t) ** 2 * base[1] + 2 * (1 - t) * t * my + t * t * ty
            d.line([prev, (x, y)], fill=230, width=max(2, int(11 * (1 - t) + 2)))
            if i % 6 == 3 and t < 0.85:                       # secondaries off both sides, toward the margin
                dx, dy = x - prev[0], y - prev[1]
                L = math.hypot(dx, dy) or 1
                dx, dy = dx / L, dy / L
                for sgn in (-1, 1):
                    a = math.radians(48 * sgn + rng.uniform(-8, 8))
                    ex = dx * math.cos(a) - dy * math.sin(a)
                    ey = dx * math.sin(a) + dy * math.cos(a)
                    ln = S * rng.uniform(0.09, 0.16) * (1 - t * 0.5)
                    p0 = (x, y)
                    for j in range(1, 9):
                        p1 = (x + ex * ln * j / 8 + rng.uniform(-2, 2), y + ey * ln * j / 8 + rng.uniform(-2, 2))
                        d.line([p0, p1], fill=150, width=max(1, int(4 * (1 - j / 9)) + 1))
                        p0 = p1
            prev = (x, y)
    v = v.filter(ImageFilter.GaussianBlur(1.6))
    return np.asarray(v, np.float32) / 255


def make(idx, seed, dry=0.0, lobes=5):
    rng = random.Random(seed)
    mask, base, tips = silhouette(rng, lobes)
    m = np.asarray(mask, np.float32) / 255
    vn = veins(base, tips, rng)
    # fine areole net: ridges of a noise field
    n1 = noise((S, S), 22, seed + 1, 3)
    net = np.clip(1 - np.abs(n1 - 0.5) * 18, 0, 1) * 0.35
    mott = noise((S, S), 4, seed + 2, 6)                 # mottling (light/dark patches like a real blade)
    grain = noise((S, S), 90, seed + 3, 2)
    # distance-to-edge (for darker margins / dry rims)
    edge = np.asarray(mask.filter(ImageFilter.GaussianBlur(26)), np.float32) / 255
    green_dark = np.array([46, 74, 30], np.float32)       # dull dark fig green (sRGB)
    green_light = np.array([86, 116, 46], np.float32)
    vein_col = np.array([150, 166, 98], np.float32)
    col = green_dark + (green_light - green_dark) * (mott[..., None] * 0.8 + grain[..., None] * 0.2)
    col *= (0.88 + 0.12 * edge[..., None])
    if dry > 0:
        # yellow-brown from the margins inward, dark crisp rim, some brown blotches
        yel = np.array([150, 128, 52], np.float32)
        brn = np.array([108, 74, 38], np.float32)
        spread = np.clip((1 - edge) * 1.6 * dry + (mott - 0.5) * 0.6 * dry + dry * 0.35, 0, 1)
        col = col * (1 - spread[..., None]) + (yel * (1 - spread[..., None] * 0.5) + brn * spread[..., None] * 0.5) * spread[..., None]
        rim = np.clip((0.55 - edge) * 3.0, 0, 1) * dry
        col = col * (1 - rim[..., None] * 0.55)
        vein_col = vein_col * 0.9 + np.array([30, 10, -10], np.float32) * dry
    a = np.clip(vn * 0.42 + net * (0.6 - 0.3 * dry), 0, 1)[..., None]   # LOW-contrast veins
    col = col * (1 - a) + vein_col * a
    # stalk
    st = Image.new('L', (S, S), 0)
    ImageDraw.Draw(st).line([(base[0], base[1] - S * 0.05), (base[0] + 6, S * 0.99)], fill=255, width=12)
    stm = np.asarray(st.filter(ImageFilter.GaussianBlur(1.5)), np.float32) / 255
    col = col * (1 - stm[..., None]) + (vein_col * 0.85)[None, None, :] * stm[..., None]
    alpha = np.clip(np.maximum(m, stm), 0, 1)
    rgba = np.dstack([np.clip(col, 0, 255), alpha * 255]).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').resize((512, 512), Image.LANCZOS).save(OUT / f'fig_{idx}.png')


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for i, (sd, lb) in enumerate([(11, 5), (23, 5), (37, 5), (41, 3)]):
        make(i, sd, 0.0, lb)
    for i, (sd, lb, dr) in enumerate([(51, 5, 0.55), (63, 3, 0.8), (77, 5, 1.0)]):
        make(10 + i, sd, dr, lb)
    print('fig leaves →', OUT)
