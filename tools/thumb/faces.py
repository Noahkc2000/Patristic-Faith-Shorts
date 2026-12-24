"""Find our DRAWN faces in a picture when there is no probe.

Why our own finder: the channel's faces are drawn (a big oval head, two glossy dark oval eyes with a white highlight, no
iris). Detectors trained on photographs or on anime are not built for them. The house eye is very regular, so we look for
the eye PAIR itself:
  1 small dark blobs, taller than wide or round, standing alone (not part of hair, a beard or an outline)
  2 each with a bright highlight inside its box
  3 two of them side by side: like size, nearly level, one to four eye-widths apart
  4 with skin between them and around them (warm, mid saturation, not dark), and the two surrounds alike
The head is then estimated from the eye distance (HEAD_RX_PER_GAP, calibrated on the probes of finished videos by
`python tools/thumb_lab.py --calibrate-faces`).

Honest limits: it needs both eyes (no back views, no profiles, no shut eyes); a far eye narrowed by a turned head lowers
the score; very small faces (eyes under about 5 px at 1080) are not found. It is a fallback. With a probe, use the probe."""
import math

HEAD_RX_PER_GAP = 1.45      # head half-width = this x the distance between the eye centres (median of 3 probes, 2026-12-24)
EYE_Y_IN_HEAD = -0.03       # from the eye line to the head centre, in head half-widths (minus = up). Measured on three videos: the eyes
                            # lie 0.025 half-widths BELOW the centre, so the centre is found by going UP from the eyes


def _skin_like(bgr):
    """is this median colour a plausible skin tone of the house palette (any brightness)?"""
    b, g, r = [float(x) for x in bgr]
    mx, mn = max(r, g, b), min(r, g, b)
    if mx < 38: return False
    if not (r >= g >= b - 6): return False                      # warm: red over green over blue
    sat = (mx - mn) / (mx + 1e-6)
    if not (0.14 <= sat <= 0.72): return False
    hue_rg = (g - b) / (r - b + 1e-6)                           # 0 = pure red, 1 = yellow; skin sits between
    return 0.30 <= hue_rg <= 0.82


def eyes_seen(bgr, person):
    """does the PICTURE show an open eye pair inside this head? True or False; None = the head is too small or off the frame.
    The probe's lid number is not always what is drawn (acted faces), so the eyes are judged here."""
    H, W = bgr.shape[:2]; rx = person['rx']; cx, cy = person['cx'], person['cy']
    if rx < 60 or not (0 < cx < W and 0 < cy < H): return None
    x0, y0, x1, y1 = [int(v) for v in (max(0, cx - 1.4 * rx), max(0, cy - 1.4 * rx), min(W, cx + 1.4 * rx), min(H, cy + 1.4 * rx))]
    if x1 - x0 < 40 or y1 - y0 < 40: return None
    for d in find_faces(bgr[y0:y1, x0:x1], native=True):
        if math.hypot(d['cx'] + x0 - cx, d['cy'] + y0 - cy) < 0.6 * rx and 0.55 * rx < d['rx'] < 1.6 * rx: return True
    return False


def find_faces(bgr, max_faces=8, debug=None, native=False):
    """-> list of {'cx','cy','rx','ry','eyes': [(x,y,w,h),(x,y,w,h)], 'score'} in pixels of `bgr`, best first"""
    import cv2, numpy as np
    H0, W0 = bgr.shape[:2]
    scale = 1.0 if (native or W0 == 1080) else 1080.0 / W0      # native: a cut-out of a 1080 wide frame, already at the right size
    img = cv2.resize(bgr, (1080, int(round(H0 * scale))), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_LINEAR) if scale != 1.0 else bgr
    H, W = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    local = cv2.blur(gray, (61, 61))
    dark = ((gray < 92) & (gray.astype(np.int16) < local.astype(np.int16) - 28)).astype(np.uint8)
    dark = cv2.morphologyEx(dark, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    n, lab, stats, cent = cv2.connectedComponentsWithStats(dark, 8)
    blobs = []
    for i in range(1, n):
        x, y, w, h, a = stats[i]
        if w < 5 or h < 6 or w > 150 or h > 190: continue
        asp = h / w
        if not (0.72 <= asp <= 2.3): continue
        ext = a / float(w * h)
        if ext < 0.50: continue
        box = gray[y:y + h, x:x + w]
        # the highlight: something bright inside the eye's own box (the gloss), or at very small sizes a clear lift
        hi = float(np.percentile(box, 97)); lo = float(np.percentile(box, 15))
        if hi - lo < 55: continue
        if w >= 14:                                             # big enough to see it: the gloss must lie INSIDE the eye, not be the skin in the box's corners
            yy, xx = np.ogrid[:h, :w]; core = ((xx + 0.5 - w / 2) / (0.4 * w)) ** 2 + ((yy + 0.5 - h / 2) / (0.4 * h)) ** 2 <= 1
            if float(np.percentile(box[core], 98)) - lo < 55: continue
        # the surround: a ring around the blob, dark pixels left out
        m = int(max(3, 0.55 * max(w, h))); x0, y0, x1, y1 = max(0, x - m), max(0, y - m), min(W, x + w + m), min(H, y + h + m)
        ring = img[y0:y1, x0:x1].reshape(-1, 3); rg = gray[y0:y1, x0:x1].reshape(-1)
        keep = rg > 70
        if keep.sum() < 0.25 * rg.size: continue
        med = np.median(ring[keep], axis=0)
        if not _skin_like(med): continue
        blobs.append({'x': x, 'y': y, 'w': w, 'h': h, 'a': a, 'cx': x + w / 2, 'cy': y + h / 2, 'med': med, 'ext': ext, 'glow': hi - lo})
    if debug is not None: debug['blobs'] = blobs
    pairs = []
    for i in range(len(blobs)):
        for j in range(i + 1, len(blobs)):
            a, b = blobs[i], blobs[j]
            if a['cx'] > b['cx']: a, b = b, a
            mw = (a['w'] + b['w']) / 2; mh = (a['h'] + b['h']) / 2
            if not (0.62 <= a['h'] / b['h'] <= 1.6): continue
            if not (0.40 <= a['w'] / b['w'] <= 2.5): continue
            gap = b['cx'] - a['cx']
            if not (1.25 * mw <= gap <= 4.4 * mw): continue
            if abs(a['cy'] - b['cy']) > 0.55 * mh: continue
            if float(np.abs(a['med'] - b['med']).max()) > 46: continue
            # skin between the eyes (the bridge of the nose): little darkness, a skin colour
            bx0, bx1 = int(a['x'] + a['w'] + 1), int(b['x'] - 1); by0, by1 = int(min(a['y'], b['y']) + 0.15 * mh), int(max(a['y'] + a['h'], b['y'] + b['h']) - 0.15 * mh)
            if bx1 - bx0 < 2 or by1 - by0 < 2: continue
            br = img[by0:by1, bx0:bx1].reshape(-1, 3); bg = gray[by0:by1, bx0:bx1].reshape(-1)
            darkshare = float((bg < 80).mean())
            if darkshare > 0.30: continue
            if not _skin_like(np.median(br, axis=0)): continue
            sym = 1 - abs(a['a'] - b['a']) / max(a['a'], b['a'])
            level = 1 - abs(a['cy'] - b['cy']) / (0.55 * mh)
            score = 0.45 * sym + 0.2 * level + 0.2 * (1 - darkshare / 0.30) + 0.15 * min(1.0, (a['glow'] + b['glow']) / 260.0)
            pairs.append((score, a, b, gap))
    pairs.sort(key=lambda t: -t[0])
    faces = []; used = set()
    for score, a, b, gap in pairs:
        ka, kb = (a['x'], a['y']), (b['x'], b['y'])
        if ka in used or kb in used: continue
        cx = (a['cx'] + b['cx']) / 2; ey = (a['cy'] + b['cy']) / 2
        rx = HEAD_RX_PER_GAP * gap; ry = rx
        cy = ey + EYE_Y_IN_HEAD * ry
        if any(abs(cx - f['cx']) < 0.8 * max(rx, f['rx']) and abs(cy - f['cy']) < 0.8 * max(ry, f['ry']) for f in faces): continue
        used.add(ka); used.add(kb)
        faces.append({'cx': cx / scale, 'cy': cy / scale, 'rx': rx / scale, 'ry': ry / scale, 'eye_y': ey / scale, 'gap': gap / scale,
                      'eyes': [tuple(v / scale for v in (a['x'], a['y'], a['w'], a['h'])), tuple(v / scale for v in (b['x'], b['y'], b['w'], b['h']))],
                      'sym': 1 - abs(a['a'] - b['a']) / max(a['a'], b['a']), 'score': round(score, 3)})
        if len(faces) >= max_faces: break
    faces.sort(key=lambda f: -(f['rx'] * (0.5 + f['score'])))
    return faces
