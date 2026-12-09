#!/usr/bin/env python3
"""qa_values.py — the painter's SQUINT TEST, automated (painted-light skill §6, 2026-12-09).

Looks at a still (or several) the way a painter squints: greyscale + heavy blur, then checks
  1. VALUE MASSES   — the picture should read as 3–4 big value groups (dark / mid / light), not mush.
  2. MUDDINESS      — too much of the frame in the narrow mid-grey band (everything the same value).
  3. SHADOW SHARE   — dark areas cover a sensible part of the frame (5–55 %; Klaus/Arcane sets ~20–40 %).
  4. FOCAL CONTRAST — inside the focus box (the character / focal prop) light-vs-dark spread ≥ 35 (0–255 scale),
                      and the focus box stands out from the frame around it.
  5. QUIET DARKS    — fine detail (high-frequency noise) lives in the light, not in the shadows or far away.
  6. COLOUR HIERARCHY — focus box more saturated than the background (viral-polish: muted bg, vivid focus).

Usage:
  python3 tools/qa_values.py out/stills/frame.png [more.png ...] [--focus x,y,w,h] [--save out/qa_values]
  --focus is in pixels of the image (default: the character band x 25–75 %, y 25–60 %).
  --save writes the squint image + a 3-value posterised map next to each still so you can SEE the masses.
Exit code 1 if any FAIL. Pure numpy + Pillow.
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image, ImageFilter


def load(path):
    im = Image.open(path).convert('RGB')
    rgb = np.asarray(im).astype(np.float32)
    lum = 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
    return im, rgb, lum


def sat(rgb):
    mx = rgb.max(-1)
    mn = rgb.min(-1)
    return np.where(mx > 1, (mx - mn) / np.maximum(mx, 1), 0)


def check(path, focus, save):
    im, rgb, lum = load(path)
    h, w = lum.shape
    blur_r = max(4, int(w / 90))
    squint = np.asarray(Image.fromarray(lum.astype(np.uint8)).filter(ImageFilter.GaussianBlur(blur_r))).astype(np.float32)
    x, y, fw, fh = focus or (int(w * .25), int(h * .25), int(w * .5), int(h * .35))
    res = []

    def add(name, status, msg):
        res.append((name, status, msg))

    # 1. value masses: count well-populated clusters in a 16-bin histogram of the squinted image
    hist, _ = np.histogram(squint, bins=16, range=(0, 256))
    frac = hist / hist.sum()
    peaks = 0
    for i in range(16):
        if frac[i] >= 0.04 and frac[i] >= frac[max(0, i - 1)] and frac[i] >= frac[min(15, i + 1)]:
            peaks += 1
    lo, hi = np.percentile(squint, 5), np.percentile(squint, 95)
    spread = hi - lo
    if spread < 70:
        add('value masses', 'FAIL', f'whole-frame value range only {spread:.0f}/255 (5–95 %) — flat, no dark or light mass')
    elif peaks > 5:
        add('value masses', 'WARN', f'{peaks} value groups — busy; simplify into 3–4 masses')
    else:
        add('value masses', 'PASS', f'range {spread:.0f}/255, {max(peaks, 1)} main value group(s)')

    # 2. muddiness: share of pixels inside ±12 of the median
    med = np.median(squint)
    mud = float(np.mean(np.abs(squint - med) < 12))
    add('muddiness', 'FAIL' if mud > 0.7 else 'WARN' if mud > 0.5 else 'PASS',
        f'{mud * 100:.0f} % of the frame within ±12 of the middle grey (aim < 50 %)')

    # 3. shadow share: darker than the midpoint between the dark and light masses
    thr = (lo + hi) / 2 - spread * 0.15
    shadow = float(np.mean(squint < thr))
    add('shadow share', 'PASS' if 0.05 <= shadow <= 0.55 else 'WARN',
        f'{shadow * 100:.0f} % of the frame reads as shadow (aim 5–55 %)')

    # 4. focal contrast
    fb = squint[y:y + fh, x:x + fw]
    f_lo, f_hi = np.percentile(fb, 5), np.percentile(fb, 95)
    fc = f_hi - f_lo
    ring = np.ones_like(squint, bool)
    ring[y:y + fh, x:x + fw] = False
    sep = abs(float(np.mean(lum[y:y + fh, x:x + fw])) - float(np.mean(lum[ring])))
    add('focal contrast', 'PASS' if fc >= 35 else 'FAIL',
        f'focus box value spread {fc:.0f}/255 (need ≥ 35); differs from surroundings by {sep:.0f}')

    # 5. quiet darks: high-frequency energy in shadows vs lights (and in the top third = usually far/sky)
    hf = np.abs(lum - np.asarray(Image.fromarray(lum.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32))
    # the focus box is left out: character ink lines are meant to be crisp wherever the character stands
    dark = (squint < thr) & ring
    light = (squint > (lo + hi) / 2 + spread * 0.15) & ring
    if dark.mean() > 0.02 and light.mean() > 0.02:
        r = float(hf[dark].mean() / max(hf[light].mean(), 1e-3))
        add('quiet darks', 'PASS' if r <= 1.15 else 'WARN',
            f'detail in shadows is {r:.2f}× the detail in light (aim ≤ 1.15: texture lives in the light)')
    else:
        add('quiet darks', 'WARN', 'not enough dark or light area to compare')

    # 6. colour hierarchy
    S = sat(rgb)
    s_f = float(np.mean(S[y:y + fh, x:x + fw]))
    s_b = float(np.mean(S[ring]))
    add('colour hierarchy', 'PASS' if s_f >= s_b * 1.1 else 'WARN',
        f'focus saturation {s_f * 100:.0f} % vs background {s_b * 100:.0f} % (focus should be ≥ 1.1× the background)')

    if save:
        os.makedirs(save, exist_ok=True)
        base = os.path.splitext(os.path.basename(path))[0]
        Image.fromarray(squint.astype(np.uint8)).save(os.path.join(save, f'{base}_squint.png'))
        post = np.where(squint < thr, 40, np.where(squint > (lo + hi) / 2 + spread * 0.15, 225, 130)).astype(np.uint8)
        pim = Image.fromarray(post).convert('RGB')
        from PIL import ImageDraw
        ImageDraw.Draw(pim).rectangle([x, y, x + fw, y + fh], outline=(255, 60, 60), width=max(2, w // 300))
        pim.save(os.path.join(save, f'{base}_3values.png'))
    return res


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('images', nargs='+')
    ap.add_argument('--focus', help='x,y,w,h in image pixels')
    ap.add_argument('--save', help='folder for squint + 3-value maps')
    a = ap.parse_args()
    focus = tuple(int(v) for v in a.focus.split(',')) if a.focus else None
    bad = False
    for p in a.images:
        print(f'\n== {p}')
        for name, st, msg in check(p, focus, a.save):
            print(f'  [{st:4}] {name:16} {msg}')
            bad |= st == 'FAIL'
    print('\nRESULT:', 'FAIL' if bad else 'PASS (read the WARNs)')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
