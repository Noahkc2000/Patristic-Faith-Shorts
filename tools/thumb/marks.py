"""Two finders for the thumbnail check: a CROSS drawn in the picture, and a HAND lying where the phone writes the title.

find_crosses(bgr): how it works (no colour is assumed)
  1 the picture is cut into FLAT AREAS: connected pixels with no edge between them. A drawn cross is flat, with an edge all
    round it, whatever its colour and whatever lies behind it
  2 pieces of one colour a few pixels apart are joined (our old corner mark is drawn as a stem and three bars, each with its
    own dark outline, so its gold is seven or eight pieces)
  3 each shape is read as a cross: one upright STEM (the columns that are filled nearly all the way), and ARMS that leave it.
    An arm is a straight bar of even thickness; a left and a right arm of like length on one line make a BAR. Everything in
    the shape must be stem or bar: a window frame, a letter, a fold or a branch has parts left over and is dropped
  4 three bars count as the three-bar cross only in its real order: short, long, short, the upper two level

hands_in(bgr, band, face): skin-coloured blobs in a band, with the face's own skin left out.

find_leaning(bgr): the same search on the picture turned step by step, for a THREE-BAR cross that leans up to 16 degrees.

Honest limits: a one- or two-bar cross leaning 2 degrees or more is missed (it is no fault anyway), and so is any cross that is
shaded in two tones, textured, half covered or blurred; one from a strongly pressed JPEG may be missed or lose a bar (thumbnails are checked as PNG). A plus sign or a star's sparkle (arms as long up as down) is not reported. Skin colour is also the colour of
wood, sand and warm walls: `kind` says what our simple rule makes of each blob, and it is only good enough for a WARN."""
import math

FLAT = 13                # the largest step between neighbouring pixels inside one flat area, 0..255 (video noise is under about 8, ink edges over 40; our guess)
FLAT_DARK = 5            # the same among very dark pixels: a black cross in its near-black ink outline, or on a night ground (our guess)
SAME = 16                # two pieces are one colour when no channel's mean differs by more than this (our guess)
JOINS = (0, 7, 16, 30)   # how far apart (px at 1080 wide) pieces may lie and still be one shape: the outline drawn between them. 0 = one piece alone


def _arms(side, sw, flip):
    """the straight bars leaving the stem in a cut-out that starts at the stem's edge -> [(y at the stem, length, thickness, slope)],
    or None when something is there that is not a straight bar"""
    import cv2, numpy as np
    if flip: side = side[:, ::-1]
    out = []
    if side.shape[1] < 2: return out
    n, lab, st, _ = cv2.connectedComponentsWithStats(side.astype(np.uint8), 8)
    for i in range(1, n):
        x, y, w, h, a = st[i]
        if w < 0.45 * sw or a < 0.2 * sw * sw: continue           # a rough edge of the stem, not an arm
        if x > max(3, 0.35 * sw): return None                     # a piece that does not touch the stem
        m = lab[y:y + h, x:x + w] == i
        th = m.sum(axis=0).astype(float); ys = np.arange(h)[:, None]
        cols = np.arange(w); t = float(np.median(th))
        core = (cols >= 0.06 * w) & (cols < w - min(0.55 * w, 0.42 * t + 1)) & (th > 0)      # not the far end: it is rounded by the outline, or cut square to a slant
        if core.sum() < 2: return None
        mid = (m * ys).sum(axis=0) / np.maximum(th, 1); t = float(np.median(th[core]))
        k, c = np.polyfit(cols[core], mid[core], 1) if core.sum() > 2 else (0.0, float(mid[core].mean()))
        if t > 2.0 * sw or t < 0.3 * sw: return None              # bars and stem are about one thickness
        if np.abs(mid[core] - (k * cols[core] + c)).max() > max(1.6, 0.22 * t): return None                    # not straight
        if np.abs(th[core] - t).max() > max(2.1, 0.30 * t): return None                                       # not even
        if abs(k) > 0.75: return None                             # steeper than about 37 degrees: a branch
        out.append((y + c - k * x, float(x + w), t, float(k)))
    return out


def _read_cross(m):
    """m = one shape cut to its box (bool). -> {'bars', 'slant', 'score'} or None"""
    import numpy as np
    h, w = m.shape
    cover = m.sum(axis=0) / float(h)
    full = np.where(cover >= 0.86)[0]
    if len(full) == 0 or full[-1] - full[0] + 1 != len(full): return None
    s0, s1 = int(full[0]), int(full[-1]) + 1; sw = s1 - s0
    if sw > 0.24 * h or sw < 2 or w < 2.2 * sw: return None       # the stem is slim
    if min(s0, w - s1) < 0.6 * max(s0, w - s1): return None       # the stem stands in the middle
    pad = 1 if sw < 12 else 2                                     # step over the stem's own soft edge
    L = _arms(m[:, :max(0, s0 - pad)], sw, True); R = _arms(m[:, s1 + pad:], sw, False)
    if not L or not R or len(L) != len(R) or len(L) > 3: return None
    L.sort(); R.sort(); bars = []
    for a, b in zip(L, R):
        t = (a[2] + b[2]) / 2
        # the bar runs on through the stem: with a slant the two ends meet it at different heights
        k = (b[3] - a[3]) / 2                                     # a's slope is read outward, to the left
        if abs((b[0] - a[0]) - k * sw) > max(3.0, 0.6 * t): return None
        if abs(b[3] + a[3]) > 0.16: return None                   # one straight line, not a roof or a V
        if min(a[1], b[1]) < 0.68 * max(a[1], b[1]) or min(a[2], b[2]) < 0.6 * max(a[2], b[2]): return None
        if a[1] + b[1] < 1.1 * sw: return None
        bars.append({'y': (a[0] + b[0]) / 2, 'len': a[1] + b[1] + sw, 't': t, 'k': k})
    if bars[0]['y'] - bars[0]['t'] / 2 < 0.02 * h or bars[-1]['y'] + bars[-1]['t'] / 2 > 0.97 * h: return None    # the stem shows above and below
    if any(q['y'] - p['y'] < 1.2 * max(p['t'], q['t']) for p, q in zip(bars, bars[1:])): return None
    n = len(bars); slant = n > 1 and abs(bars[-1]['k']) > 0.10
    if any(abs(b['k']) > 0.10 for b in (bars[:-1] if n > 1 else bars)): return None
    if n == 1 and not 1.25 * bars[0]['y'] < h - bars[0]['y']: return None                                       # a plus or a sparkle
    if n == 3:
        a, b, c = bars
        if not (a['len'] < 0.86 * b['len'] and c['len'] < 0.95 * b['len'] and b['y'] < 0.62 * h and c['y'] > 0.5 * h): return None
    if n == 2 and bars[0]['len'] > 1.05 * bars[1]['len'] and not slant: return None
    ts = [b['t'] for b in bars]; even = min(ts + [sw]) / max(ts + [sw]); stem = float(cover[s0:s1].mean())
    return {'bars': n, 'slant': bool(slant), 'score': round(0.4 * stem + 0.3 * even + 0.3 * min(1.0, h / 120.0), 3)}


def _crosses_of(img, flat, min_h):
    """the crosses among the flat areas `flat` of a 1080 wide picture; boxes in its pixels"""
    import cv2, numpy as np
    n, lab, st, _ = cv2.connectedComponentsWithStats(flat.astype(np.uint8), 4)
    keep = [i for i in range(1, n) if st[i][4] >= 10 and st[i][3] <= 700 and st[i][2] <= 600 and max(st[i][2], st[i][3]) >= 5]
    if not keep: return []
    keep.sort(key=lambda i: -st[i][4]); keep = keep[:6000]        # a very busy picture: the biggest pieces are enough
    B = st[keep][:, :4].astype(np.int32); cnt = np.bincount(lab.ravel(), minlength=n).astype(np.float64)
    mean = np.stack([np.bincount(lab.ravel(), weights=img[:, :, c].ravel().astype(np.float64), minlength=n) / np.maximum(cnt, 1) for c in range(3)], 1)[keep]
    x0, y0, x1, y1 = B[:, 0], B[:, 1], B[:, 0] + B[:, 2], B[:, 1] + B[:, 3]
    hits = []; ids = np.array(keep)
    for gap in JOINS:
        if gap == 0: groups = [[i] for i in range(len(keep))]
        else:
            seen = np.zeros(len(keep), bool); groups = []
            for s in range(len(keep)):
                if seen[s]: continue
                seen[s] = True; todo = [s]; g = []
                while todo:
                    i = todo.pop(); g.append(i)
                    near = (~seen) & (x0 < x1[i] + gap) & (x1 > x0[i] - gap) & (y0 < y1[i] + gap) & (y1 > y0[i] - gap)
                    near &= np.abs(mean - mean[s]).max(axis=1) <= SAME
                    nb = np.where(near)[0]; seen[nb] = True; todo.extend(nb.tolist())
                if 2 <= len(g) <= 40: groups.append(g)
        for g in groups:
            gx0, gy0, gx1, gy1 = int(x0[g].min()), int(y0[g].min()), int(x1[g].max()), int(y1[g].max()); w, h = gx1 - gx0, gy1 - gy0
            if not (max(8, min_h - 4) <= h <= 710 and 0.2 * h <= w <= 1.05 * h): continue
            m = np.isin(lab[gy0:gy1, gx0:gx1], ids[g]).astype(np.uint8)
            if not 0.04 < m.mean() < 0.7: continue
            if gap:
                p = gap + 2; m = cv2.copyMakeBorder(m, p, p, p, p, cv2.BORDER_CONSTANT)
                m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((gap + 1, 1), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((1, gap // 2 + 1), np.uint8))
                m = m[p:-p, p:-p]
            r = _read_cross(m > 0)
            if r: hits.append(dict(r, box=(gx0, gy0, w, h)))
    return hits


def find_crosses(bgr, min_h=40):
    """-> list of {'box': (x, y, w, h), 'bars': 1 | 2 | 3, 'slant': bool, 'score': 0..1} in pixels of `bgr`, best first"""
    import cv2, numpy as np
    H0, W0 = bgr.shape[:2]; scale = 1080.0 / W0
    img = bgr if W0 == 1080 else cv2.resize(bgr, (1080, int(round(H0 * scale))), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR)
    k2 = np.ones((2, 2), np.uint8); hits = []
    soft = cv2.bilateralFilter(img, 5, 40, 3)                     # irons out the ringing a JPEG leaves beside sharp edges
    for pic, most, darkest in ((img, FLAT, 255), (img, FLAT_DARK, 48), (soft, FLAT, 255)):
        step = (cv2.dilate(pic, k2) - cv2.erode(pic, k2)).max(axis=2)
        hits += [dict(q, box=tuple(v / scale for v in q['box'])) for q in _crosses_of(pic, (step <= most) & (pic.max(axis=2) <= darkest), min_h * scale)]
    hits.sort(key=lambda q: (-q['bars'], -q['score'])); out = []
    for q in hits:                                                # one cross is often read twice (alone and joined): keep the reading with most bars
        x, y, w, h = q['box']
        if not any(abs(x + w / 2 - o['box'][0] - o['box'][2] / 2) < 0.5 * o['box'][2] and abs(y + h / 2 - o['box'][1] - o['box'][3] / 2) < 0.6 * o['box'][3] for o in out): out.append(q)
    return sorted(out, key=lambda q: -q['score'])


LEAN = (-3, 3, -6, 6, -9, 9, -12, 12, -15, 15)      # degrees: the finder forgives about 1.5 either way


def find_leaning(bgr, min_h=40):
    """three-bar crosses that LEAN: the picture is turned by each angle of LEAN and read again (one fast pass each, about half a
    second). Only the three-bar order is believed here: a turned picture makes chance shapes that read as one bar."""
    import cv2, numpy as np
    H0, W0 = bgr.shape[:2]; scale = 1080.0 / W0
    img = bgr if W0 == 1080 else cv2.resize(bgr, (1080, int(round(H0 * scale))), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR)
    h, w = img.shape[:2]; k2 = np.ones((2, 2), np.uint8); out = []
    for a in LEAN:
        M = cv2.getRotationMatrix2D((w / 2, h / 2), a, 1.0); pic = cv2.warpAffine(img, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); back = cv2.invertAffineTransform(M)
        step = (cv2.dilate(pic, k2) - cv2.erode(pic, k2)).max(axis=2)
        for q in _crosses_of(pic, step <= FLAT, min_h * scale):
            if q['bars'] != 3: continue
            x, y, bw, bh = q['box']; cx, cy = back @ np.array([x + bw / 2, y + bh / 2, 1.0]); box = ((cx - bw / 2) / scale, (cy - bh / 2) / scale, bw / scale, bh / scale)
            if not any(abs(o['box'][0] - box[0]) < 0.5 * box[2] and abs(o['box'][1] - box[1]) < 0.5 * box[3] for o in out): out.append(dict(q, box=box, lean=-a))
    return sorted(out, key=lambda q: -q['score'])


def draw_cross(bgr, x, y, h, bars=3, colour=(39, 162, 201), outline=True):
    """for tests: a copy of the picture with a cross in the house look, top left at (x, y), h px tall, the lowest of three bars slanted"""
    import cv2, numpy as np
    img = bgr.copy(); t = max(3.0, 0.085 * h); o = max(2.0, 0.03 * h); w = 0.6 * h; cx = x + w / 2
    # (height of the bar's middle, half length, drop from its left end to its right end), in shares of h; proportions of the old corner mark
    B = {1: [(0.33, 0.30, 0)], 2: [(0.16, 0.18, 0), (0.36, 0.30, 0)], 3: [(0.13, 0.17, 0), (0.35, 0.30, 0), (0.74, 0.20, -0.12)]}[bars]
    quads = [[(cx - t / 2, y), (cx + t / 2, y), (cx + t / 2, y + h), (cx - t / 2, y + h)]]
    for yy, half, drop in B:
        a = np.array([cx - half * h, y + (yy - drop / 2) * h]); b = np.array([cx + half * h, y + (yy + drop / 2) * h])
        d = (b - a) / np.linalg.norm(b - a); nrm = np.array([-d[1], d[0]]) * t / 2
        quads.append([a - nrm, b - nrm, b + nrm, a + nrm])
    P = [np.round(np.array(q) * 16).astype(np.int32) for q in quads]
    if outline:
        for q in P: cv2.polylines(img, [q], True, (17, 22, 27), int(round(2 * o)), cv2.LINE_AA, 4)
    for q in P: cv2.fillPoly(img, [q], colour, cv2.LINE_AA, 4)
    return img


def skin_mask(bgr):
    """1 where the pixel is a plausible skin tone of the house palette: faces._skin_like for a whole picture, same limits"""
    import numpy as np
    b, g, r = [bgr[:, :, i].astype(np.float64) for i in range(3)]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / (mx + 1e-6); d = r - b + 1e-6; hue = (g - b) / np.where(np.abs(d) < 1e-6, 1e-6, d)
    return ((mx >= 38) & (r >= g) & (g >= b - 6) & (sat >= 0.14) & (sat <= 0.72) & (hue >= 0.30) & (hue <= 0.82)).astype(np.uint8)


def hands_in(bgr, band, face=None, min_share=0.004):
    """-> list of {'box': (x, y, w, h), 'area': px, 'in_band': 0..1, 'kind': 'hand' | 'skin', 'ink', 'solid'}, biggest first: skin-coloured
    blobs with at least 35 % of themselves inside band = (x0, y0, x1, y1), the face's own skin left out.
    The rule: a drawn hand is a compact blob, ringed by ink, and smaller than the face. `ink` = share of the blob's edge that has a
    dark line beside it, `solid` = its area over the area of its convex hull. Bigger than the face, or hardly any ink: ground, wood
    or a wall, dropped. 'hand' = ink all round, compact, the face's own colour, and neither
    hanging under the chin (a neck or a chest) nor standing at the side of the head (an ear); the rest is 'skin'."""
    import cv2, numpy as np
    H0, W0 = bgr.shape[:2]; scale = 1080.0 / W0
    img = bgr if W0 == 1080 else cv2.resize(bgr, (1080, int(round(H0 * scale))), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR)
    H, W = img.shape[:2]; bx0, by0, bx1, by1 = [int(round(v * scale)) for v in band]; k3 = np.ones((3, 3), np.uint8)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    m = cv2.morphologyEx(cv2.morphologyEx(skin_mask(img), cv2.MORPH_OPEN, k3), cv2.MORPH_CLOSE, k3)
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 4)
    lo, hi = min_share * W * H, 0.06 * W * H                      # no face known: a hand is under 6 % of the picture (our guess)
    if face:
        fx, fy, rx, ry = [face[k] * scale for k in ('cx', 'cy', 'rx', 'ry')]; fa = math.pi * rx * ry
        # our figures have big heads: Santa's fist with its raised finger is 4 % of his face's area, so the floor follows the face, not the picture
        lo, hi = min(lo, max(400.0, 0.02 * fa)), 0.9 * fa
        yy, xx = np.mgrid[0:H, 0:W]; oval = ((xx - fx) / rx) ** 2 + ((yy - fy) / ry) ** 2 <= 1.1; upper = oval & (yy < fy + 0.42 * ry)
        own = {int(v) for v in np.unique(lab[max(0, int(fy - 0.15 * ry)):max(1, int(fy + 0.15 * ry)), max(0, int(fx - 0.12 * rx)):max(1, int(fx + 0.12 * rx))])} - {0}
        mid = upper & (yy > fy - 0.5 * ry) & (np.abs(xx - fx) < 0.5 * rx) & (m > 0); own_bgr = np.median(img[mid], axis=0) if mid.sum() > 50 else None
    else: own_bgr = None
    out = []
    for i in range(1, n):
        x, y, w, h, a = [int(v) for v in st[i]]
        if not lo <= a <= hi or (face and i in own): continue
        x0, y0, x1, y1 = max(0, x - 9), max(0, y - 9), min(W, x + w + 9), min(H, y + h + 9)
        b = lab[y0:y1, x0:x1] == i; inside = b[max(0, by0 - y0):max(0, by1 - y0), max(0, bx0 - x0):max(0, bx1 - x0)].sum() / float(a)
        if inside < 0.35 or (face and (b & upper[y0:y1, x0:x1]).sum() > 0.5 * a): continue
        g = gray[y0:y1, x0:x1]; dark = (g < min(80.0, 0.6 * float(np.median(g[b])))).astype(np.uint8)
        cs, _ = cv2.findContours(b.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); c = max(cs, key=len)
        near = cv2.dilate(dark, np.ones((13, 13), np.uint8)); ink = float(np.mean([near[p[0][1], p[0][0]] > 0 for p in c]))
        solid = a / max(1.0, float(cv2.contourArea(cv2.convexHull(c)))); (rw, rh) = cv2.minAreaRect(c)[1]; long = max(rw, rh) / max(1.0, min(rw, rh))
        if ink < 0.40: continue
        chin = bool(face) and abs(x + w / 2 - fx) < 0.45 * rx and fy + 0.75 * ry < y < fy + 1.6 * ry
        ear = bool(face) and a < 0.08 * fa and h > 1.15 * w and abs(abs(x + w / 2 - fx) - rx) < 0.3 * rx and abs(y + h / 2 - fy) < 0.45 * ry
        hand = ink >= 0.70 and solid >= 0.62 and long <= (3.5 if face else 2.3) and not chin and not ear             # no face to compare with: be stricter (a shin, a strip of ground)
        cb, cg, cr = np.median(img[y0:y1, x0:x1][b], axis=0)
        hand = hand and cb / cr <= 0.70 and not (long >= 1.9 and solid >= 0.93)                                      # measured: our skins 0.52 to 0.63, cream cloth 0.8; a long plain bar is a shin
        if own_bgr is not None:                                   # a hand has its owner's skin: the same mix of red, green and blue, in light or in shade
            fb, fg, fr = own_bgr
            hand = hand and abs(cg / cr - fg / fr) <= 0.035 and abs(cb / cr - fb / fr) <= 0.06 and cg >= 0.4 * fg       # measured: hands within 0.02; bear, sack, beard, armour 0.1 or more off
        out.append({'box': (x / scale, y / scale, w / scale, h / scale), 'area': int(round(a / scale ** 2)), 'in_band': round(float(inside), 2),
                    'kind': 'hand' if hand else 'skin', 'ink': round(ink, 2), 'solid': round(min(1.0, solid), 2)})
    return sorted(out, key=lambda q: -q['area'])
