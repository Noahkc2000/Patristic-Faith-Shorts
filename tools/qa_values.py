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

ADDED 2026-12-24 (the squint test above is unchanged; these need cv2, and ffmpeg for a video):
  python tools/qa_values.py frame.png --patch "face:540,800,40" "wall:120,500,40" --ratio face wall
      mean luma (0-255, Rec. 709 weights) of each disc x,y,r in the picture's own pixels, and luma(a) / luma(b)
  python tools/qa_values.py frame.png --tall
  python tools/qa_values.py video.mp4 --tall --every 1.5
      the TALL-FRAME PICTURE MEASURE: FLAT, SECOND, RANGE, GROUPS, DARK MASS, BOTTOM, DETAIL (see TALL below)
  python tools/qa_values.py --self-test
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


# ---------------------------------------------------------------- THE TALL-FRAME PICTURE MEASURE (2026-12-24)
# Every frame is shrunk to 270 x 480 and blurred a little (sigma 1.5 px). The caption band (y 62-72 %) is left out of
# every number except DETAIL's "rest" (it is left out there too), so the captions do not count as picture.
#   FLAT    share of the frame within TONE of its most common colour. Distance = CIE Lab (light + hue), so 8 is a
#           small step the eye reads as "the same wall". SECOND = the same for what is left, as a share of the frame.
#   PLANES  what the FLAT verdict uses: FLAT + SECOND, with two exceptions. A tone darker than luma 45 is NOT counted
#           (a big near-black shape is a grouped dark, not an empty wall). Two neighbouring tones of one wall that
#           slides from light to dark count once, not twice.
#   RANGE   luma at the 5th and 95th percentile and the gap.
#   GROUPS  dark < 45, low-mid 45-100, high-mid 100-165, light > 165; a group counts when it holds 8 % of the frame.
#   DARK    share darker than 45, and "gathered" when its two biggest shapes hold 60 % of it.
#   BOTTOM  y 72-100 % (66-72 % is under the captions): its edges / the edges of y 20-58 %, and its own FLAT.
#   DETAIL  edges in the middle (x 15-85 %, y 20-58 %) / edges in the rest.
#   edge density = share of pixels where the lightness steps by more than EDGE per pixel.
# WARN when                                             HOW THE LIMIT WAS CHOSEN (130 frames of Nicholas v5, Furnace v4,
#                                                       Goliath hook7, Cana v5, one every 1.5 s; and frames judged by eye)
#   FLAT    one tone >= 34 %, or two tones >= 40 %      a wall with a strong fall of light reaches 32 % in the self-test; in
#                                                       the fire frames one tone is 22 % at most; the lamp-lit tan room (Nicholas 9.2 s) is 66 %
#   RANGE   gap < 90                                    the lowest seventh of the 130 frames; the night lane (Nicholas 31.0 s) is 68
#   GROUPS  fewer than 3 groups                         a picture needs a dark, a middle and a light
#   DARK    darks < 8 % AND lights < 15 %               bright fire has no darks but a big light mass, and is not grey: both must miss
#   BOTTOM  one tone >= 50 % AND edges < 0.40           Goliath 10.0 s, judged empty, is 59 % and 0.36: a NARROW miss of the limit
#   DETAIL  < 1.0                                       the middle should hold more detail than the rest
# A WARN is a reason to LOOK at the frame, not a fault by itself. HONEST LIMIT: FLAT does not see an even wall that a
# vignette darkens or that people cover (Nicholas 31.0 s, Cana 16.0 s: 27-28 %). Those two WARN on BOTTOM, not on FLAT.
# FALSE ALARM KNOWN: thin joints and light texture are lost in the blur, so the paved floor of Furnace 9.0 s WARNs.
TALL = dict(size=(270, 480), blur=1.5, tone=8.0, cuts=(45, 100, 165), group=0.08, edge=2.0, caption=(0.62, 0.72),
            flat_warn=0.40, one_warn=0.34, range_warn=90, groups_min=3, dark_warn=0.08, light_ok=0.15,
            bottom_edge_warn=0.40, bottom_flat_warn=0.50, detail_warn=1.0)
TESTS = ('FLAT', 'RANGE', 'GROUPS', 'DARK', 'BOTTOM', 'DETAIL')


def one_tone(px, tone):
    """(share, mask, centre) of the most common colour in px (n x 3, Lab): the fullest box of a 3-D histogram,
    then a few steps of moving the centre to the mean of what lies within `tone` of it."""
    if len(px) < 10:
        return 0.0, np.zeros(len(px), bool), np.zeros(3)
    lo = np.floor(px.min(0) / 2) * 2 - 10
    idx = ((px - lo) / 2).astype(int)
    shape = idx.max(0) + 6
    H = np.bincount(np.ravel_multi_index(idx.T, shape), minlength=int(np.prod(shape))).reshape(shape).astype(np.float64)
    k = 5  # box of 5 bins = 10 units wide
    for ax in range(3):
        c = np.cumsum(np.insert(H, 0, 0, axis=ax), axis=ax)
        n = H.shape[ax]
        a = np.clip(np.arange(n) - k // 2, 0, n)
        b = np.clip(np.arange(n) + k // 2 + 1, 0, n)
        H = np.take(c, b, axis=ax) - np.take(c, a, axis=ax)
    starts = []
    for top in np.argsort(-H, axis=None)[:3000]:  # up to 8 starting colours, each at least 6 away from the others
        c = np.array(np.unravel_index(top, shape)) * 2 + lo + 1
        if all(((c - q) ** 2).sum() >= 36 for q in starts):
            starts.append(c)
            if len(starts) == 8:
                break
    few = px[::7]  # every 7th pixel is enough to move the centres; the share itself is counted on all of them
    best, centre = -1, starts[0]
    for c in starts:
        for _ in range(5):
            m = ((few - c) ** 2).sum(1) <= tone ** 2
            if not m.any():
                break
            c = few[m].mean(0)
        k = int((((few - c) ** 2).sum(1) <= tone ** 2).sum())
        if k > best:
            best, centre = k, c
    m = ((px - centre) ** 2).sum(1) <= tone ** 2
    return float(m.mean()), m, centre


def tall_measure(rgb):
    """All the numbers for one frame (h x w x 3 array, 0-255)."""
    import cv2
    T = TALL
    w, h = T['size']
    small = cv2.resize(np.asarray(rgb)[..., :3].astype(np.uint8), (w, h), interpolation=cv2.INTER_AREA)
    small = cv2.GaussianBlur(small, (0, 0), T['blur']).astype(np.float32)
    luma = small @ np.array([0.2126, 0.7152, 0.0722], np.float32)
    lab = cv2.cvtColor(small / 255, cv2.COLOR_RGB2LAB)
    yy, xx = np.mgrid[0:h, 0:w]
    yy, xx = (yy + 0.5) / h, (xx + 0.5) / w
    keep = (yy < T['caption'][0]) | (yy >= T['caption'][1])
    px, lum = lab[keep], luma[keep]

    flat, m1, c1 = one_tone(px, T['tone'])
    f2, m2, c2 = one_tone(px[~m1], T['tone'])
    second = f2 * float((~m1).mean())
    y1 = float(lum[m1].mean()) if m1.any() else 0.0
    y2 = float(lum[~m1][m2].mean()) if m2.any() else 0.0
    # one wall sliding from light to dark also gives two neighbouring tones: then the colour half way between them is
    # as common as they are, and the second tone is not a second plane
    between = float((((px - (c1 + c2) / 2) ** 2).sum(1) <= (T['tone'] / 2) ** 2).mean())
    ends = min(float((((px - c) ** 2).sum(1) <= (T['tone'] / 2) ** 2).mean()) for c in (c1, c2))
    slope = between >= 0.6 * ends
    p1, p2 = (v if y >= T['cuts'][0] else 0.0 for v, y in ((flat, y1), (second, y2)))

    lo, hi = np.percentile(lum, 5), np.percentile(lum, 95)
    groups = [float(g) for g in np.bincount(np.digitize(lum, T['cuts']), minlength=4) / lum.size]
    dark = ((luma < T['cuts'][0]) & keep).astype(np.uint8)
    n, _, stats, _ = cv2.connectedComponentsWithStats(dark, connectivity=8)
    areas = np.sort(stats[1:, cv2.CC_STAT_AREA])[::-1]
    gathered = float(areas[:2].sum() / areas.sum()) if len(areas) else 0.0

    gy, gx = np.gradient(lab[..., 0])
    edge = np.hypot(gx, gy) > T['edge']
    edge_in = lambda m: float(edge[m].mean())
    band = (yy >= 0.20) & (yy < 0.58)
    low = (yy >= 0.66) & keep
    mid = band & (xx >= 0.15) & (xx < 0.85)
    r = dict(flat=flat, flat_luma=y1, second=second, second_luma=y2, planes=max(p1, p2) if slope else p1 + p2, one=max(p1, p2),
             slope=bool(slope),
             lo=float(lo), hi=float(hi), gap=float(hi - lo), groups=groups, ngroups=sum(g >= T['group'] for g in groups),
             dark=groups[0], gathered=gathered, bottom_edge=edge_in(low) / max(edge_in(band), 0.002),
             bottom_flat=one_tone(lab[low], T['tone'])[0], detail=edge_in(mid) / max(edge_in(keep & ~mid), 0.002))
    r['warn'] = tall_verdict(r)
    return r


def tall_verdict(r):
    T, out = TALL, {}
    if r['one'] >= T['one_warn'] or r['planes'] >= T['flat_warn']:
        out['FLAT'] = (f"one even tone holds {r['one'] * 100:.0f} % of the frame" if r['one'] >= T['one_warn']
                       else f"two even tones hold {r['planes'] * 100:.0f} % of the frame")
    if r['gap'] < T['range_warn']:
        out['RANGE'] = f"dark to light gap only {r['gap']:.0f}"
    if r['ngroups'] < T['groups_min']:
        out['GROUPS'] = f"only {r['ngroups']} value group(s)"
    if r['dark'] < T['dark_warn'] and r['groups'][3] < T['light_ok']:
        out['DARK'] = f"no dark mass ({r['dark'] * 100:.0f} %) and little light ({r['groups'][3] * 100:.0f} %): all middle values"
    if r['bottom_edge'] < T['bottom_edge_warn'] and r['bottom_flat'] >= T['bottom_flat_warn']:
        out['BOTTOM'] = f"bottom is empty: {r['bottom_flat'] * 100:.0f} % one tone, {r['bottom_edge']:.2f} x the middle's edges"
    if r['detail'] < T['detail_warn']:
        out['DETAIL'] = f"the middle has fewer edges than the rest ({r['detail']:.2f} x)"
    return out


def video_frames(path, every):
    """[(seconds, rgb array)]: the first frame at or after 0, every, 2 x every ... taken with ffmpeg."""
    import subprocess
    import tempfile
    out = []
    with tempfile.TemporaryDirectory() as d:
        # a frame is taken when it is the first one in a new `every`-long step of the clock
        step = f'floor((t+0.0005)/{every})'
        sel = f"isnan(prev_t)+gt({step},{step.replace('(t+', '(prev_t+')})"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-an', '-vf',
                        f"select='{sel}',scale={TALL['size'][0]}:{TALL['size'][1]}:flags=area", '-fps_mode', 'vfr',
                        os.path.join(d, '%05d.png')], check=True, stdin=subprocess.DEVNULL)
        for i, f in enumerate(sorted(os.listdir(d))):
            out.append((i * every, np.asarray(Image.open(os.path.join(d, f)).convert('RGB'))))
    return out


TALL_HEAD = (' time  FLAT(luma) SECOND(luma)  RANGE lo-hi=gap  GROUPS d/lm/hm/l   DARK      BOTTOM edge,flat  DETAIL  verdict')


def tall_row(t, r):
    g = '/'.join(f'{v * 100:.0f}' for v in r['groups'])
    shape = '-' if r['dark'] < 0.01 else 'gathered' if r['gathered'] >= 0.6 else 'scattered'
    v = 'WARN ' + '; '.join(f'{k}: {m}' for k, m in r['warn'].items()) if r['warn'] else 'PASS'
    return (f"{t:>5}  {r['flat'] * 100:3.0f}% ({r['flat_luma']:3.0f})  {r['second'] * 100:3.0f}% ({r['second_luma']:3.0f})"
            f"   {r['lo']:3.0f}-{r['hi']:3.0f}={r['gap']:3.0f}    {r['ngroups']} ({g:<11})  {r['dark'] * 100:3.0f}% {shape:<9}"
            f"  {r['bottom_edge']:4.2f}, {r['bottom_flat'] * 100:3.0f}%      {r['detail']:4.2f}   {v}")


def worst(rows, n=3):
    """The n worst frames: most WARNs first, then the most even planes."""
    return sorted(rows, key=lambda x: (-len(x[1]['warn']), -x[1]['planes']))[:n]


def tall_report(path, every):
    print(f'\n== {path}\n{TALL_HEAD}')
    if os.path.splitext(path)[1].lower() not in ('.mp4', '.mov', '.webm', '.mkv', '.m4v'):
        r = tall_measure(np.asarray(Image.open(path).convert('RGB')))
        print(tall_row('-', r))
        return [(None, r)]
    rows = []
    for t, f in video_frames(path, every):
        rows.append((t, tall_measure(f)))
        print(tall_row(f'{t:.1f}', rows[-1][1]), flush=True)
    n = len(rows)
    print(f'SUMMARY {n} frames, one every {every:g} s')
    print(f"  mean FLAT {np.mean([r['flat'] for _, r in rows]) * 100:.0f} %, mean RANGE gap {np.mean([r['gap'] for _, r in rows]):.0f}")
    # qa_all.py counts every line that STARTS with WARN: the summary must not, or the row warns on a perfect video too
    share = {k: sum(k in r['warn'] for _, r in rows) / n for k in TESTS}
    print('  share of frames marked: ' + ', '.join(f"{k} {s * 100:.0f} %" for k, s in share.items())
          + f"; any test {sum(bool(r['warn']) for _, r in rows) / n * 100:.0f} %")
    print('  worst: ' + '; '.join(f"{t:.1f} s ({', '.join(r['warn']) or 'no WARN'})" for t, r in worst(rows)))
    often = [f"{k} in {s * 100:.0f} % of frames" for k, s in share.items() if s > 1 / 3]
    if often:
        print('WARN values: ' + ', '.join(often) + ' (more than a third: look at the worst frames above)')
    return rows


def patch_luma(lum, x, y, r):
    h, w = lum.shape
    yy, xx = np.ogrid[:h, :w]
    m = (xx - x) ** 2 + (yy - y) ** 2 <= r ** 2
    if not m.any():
        raise ValueError(f'patch {x:g},{y:g},{r:g} is outside the {w} x {h} picture')
    return float(lum[m].mean())


def patches(path, specs, ratio=None):
    _, _, lum = load(path)
    got = {}
    print(f'\n== {path}')
    for s in specs:
        try:
            name, nums = s.rsplit(':', 1)
            x, y, r = (float(v) for v in nums.split(','))
        except ValueError:
            raise ValueError(f'--patch wants name:x,y,r and got "{s}"')
        got[name] = patch_luma(lum, x, y, r)
        print(f'  {name:16} luma {got[name]:6.1f}   (x {x:g}, y {y:g}, r {r:g})')
    if ratio:
        for n in ratio:
            if n not in got:
                raise ValueError(f'--ratio: no patch is called "{n}"')
        a, b = ratio
        print(f'  {a} / {b} = {got[a] / max(got[b], 0.1):.2f}')
    return got


def self_test():
    import subprocess
    import tempfile
    from PIL import ImageDraw
    rng = np.random.default_rng(7)
    W, H = 1080, 1920

    def figure(im, x=540, y=1000, k=1.0):
        d = ImageDraw.Draw(im)
        d.rectangle([x - 90 * k, y, x + 90 * k, y + 420 * k], fill=(120, 30, 30), outline=(20, 16, 12), width=10)
        d.ellipse([x - 110 * k, y - 200 * k, x + 110 * k, y + 20 * k], fill=(214, 160, 120), outline=(20, 16, 12), width=10)
        return im

    flat = figure(Image.new('RGB', (W, H), (150, 130, 100)), k=0.6)
    # a wall that falls from light to dark, a cast shadow on it, a stone floor with joints
    fall = np.linspace(1.35, 0.25, W)[None, :, None] * np.ones((H, 1, 1))
    lit = np.array([150, 130, 100]) * fall
    yy, xx = np.mgrid[0:H, 0:W]
    lit[(yy > 300) & (yy < 1250) & (abs(xx - 300 - yy * 0.2) < 110)] *= 0.35
    lit[(yy > 1300) & ((yy % 110 < 12) | ((xx + yy // 110 * 130) % 260 < 12))] *= 0.3
    lit = figure(Image.fromarray(np.clip(lit, 0, 255).astype(np.uint8)))
    # the same picture with an empty flat band under it
    empty = np.asarray(lit).copy()
    empty[int(H * .70):] = (140, 120, 90)
    F, L, E = (tall_measure(np.asarray(i)) for i in (flat, lit, empty))
    # a big near-black shape is a grouped dark, not an empty wall
    black = np.asarray(lit).copy()
    black[:1100, 200:880] = (14, 8, 8)
    B = tall_measure(figure(Image.fromarray(black)))
    # words in the caption band must not change the numbers
    cap = lit.copy()
    ImageDraw.Draw(cap).rectangle([200, int(H * .63) + 12, 880, int(H * .71) - 12], fill=(255, 214, 58))
    C = tall_measure(np.asarray(cap))
    res = [('one flat tone + a small figure WARNs on FLAT', 'FLAT' in F['warn']),
           ('... and its FLAT number is over 80 %', F['flat'] > 0.8),
           ('a wall from light to dark + a cast shadow does not WARN on FLAT', 'FLAT' not in L['warn']),
           ('... nor on BOTTOM (its floor has joints)', 'BOTTOM' not in L['warn']),
           ('an empty flat bottom band WARNs on BOTTOM', 'BOTTOM' in E['warn']),
           ('a big near-black shape does not WARN on FLAT', B['flat'] > 0.3 and 'FLAT' not in B['warn']),
           ('a caption leaves FLAT, RANGE and GROUPS alone', abs(C['flat'] - L['flat']) < 0.02 and abs(C['gap'] - L['gap']) < 4
            and C['ngroups'] == L['ngroups'])]
    with tempfile.TemporaryDirectory() as d:
        p = os.path.join(d, 'p.png')
        a = np.full((400, 300, 3), 40, np.uint8)
        a[100:200, 100:200] = 160
        a[300:350, 100:150] = (255, 0, 0)
        Image.fromarray(a).save(p)
        import contextlib
        import io
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            g = patches(p, ['light:150,150,30', 'dark:40,40,20', 'red:125,325,15'], ['light', 'dark'])
        res += [('--patch returns the planted luma', abs(g['light'] - 160) < 0.1 and abs(g['dark'] - 40) < 0.1),
                ('--patch uses the Rec. 709 weights', abs(g['red'] - 0.2126 * 255) < 0.1),
                ('--ratio light / dark = 4.00', 'light / dark = 4.00' in buf.getvalue())]
        old = check(p, None, None)
        res.append(('the old squint test still gives its six rows', [n for n, _, _ in old] == [
            'value masses', 'muddiness', 'shadow share', 'focal contrast', 'quiet darks', 'colour hierarchy']))
        v = os.path.join(d, 'v.mp4')  # frame n of this film has grey level 16 + 2n: sampled frames must be the right ones
        try:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=black:s=270x480:r=30:d=2', '-vf',
                            "format=yuv420p,geq=lum='16+2*N':cb=128:cr=128", v], check=True, stdin=subprocess.DEVNULL)
            fr = video_frames(v, 0.5)
            ok = [t for t, _ in fr] == [0, 0.5, 1.0, 1.5] and all(
                abs(float(f.mean()) - 2 * 30 * t * 255 / 219) < 4 for t, f in fr)
        except (OSError, subprocess.CalledProcessError) as e:
            ok = False
            print('  ffmpeg:', e)
        res.append(('frames of a film are taken at the times printed', ok))
    for n, ok in res:
        print(f"  [{'PASS' if ok else 'FAIL'}] {n}")
    good = sum(ok for _, ok in res)
    print(f'{good} of {len(res)} PASS')
    return 0 if good == len(res) else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('images', nargs='*')
    ap.add_argument('--focus', help='x,y,w,h in image pixels')
    ap.add_argument('--save', help='folder for squint + 3-value maps')
    ap.add_argument('--patch', nargs='+', metavar='name:x,y,r', help='mean luma of discs in one image')
    ap.add_argument('--ratio', nargs=2, metavar=('A', 'B'), help='with --patch: luma(A) / luma(B)')
    ap.add_argument('--tall', action='store_true', help='the tall-frame picture measure (a frame or a video)')
    ap.add_argument('--every', type=float, default=1.5, help='with --tall on a video: seconds between frames')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        sys.exit(self_test())
    if not a.images:
        ap.error('the following arguments are required: images')
    if a.ratio and not a.patch:
        ap.error('--ratio needs --patch')
    if a.patch:
        if len(a.images) != 1:
            ap.error('--patch works on one image')
        try:
            patches(a.images[0], a.patch, a.ratio)
        except ValueError as e:
            ap.error(str(e))
        return
    if a.tall:
        if a.every <= 0:
            ap.error('--every must be more than 0')
        for p in a.images:
            tall_report(p, a.every)
        return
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
