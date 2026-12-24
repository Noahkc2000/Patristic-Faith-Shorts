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
        if math.hypot(d['cx'] + x0 - cx, d['cy'] + y0 - cy) < 0.6 * rx and 0.55 * rx < d['rx'] < 1.6 * rx:
            e = d.get('eyes') or []
            if len(e) == 2:      # where the eye pair sits in the head, in half-widths right of its centre: a head turned to a side shows its eyes on that side
                person['eye_dx'] = ((e[0][0] + e[0][2] / 2 + e[1][0] + e[1][2] / 2) / 2 + x0 - cx) / rx
            return True
    return False


CROWN_BELOW = 1.15         # from a FOUND face's centre up to the top of the bare head, in found half-widths (the probe's heads: 1.22 of theirs)
PROBE_CROWN = 1.22         # the same for a head of the probe, in the probe's half-widths


def face_of(bgr, person):
    """the face the PICTURE shows for this person of the probe (in px of `bgr`), or None. A bowed, leaning or kneeling head
    is not drawn where the probe says it is: what is measured on a head is measured at the found face."""
    H, W = bgr.shape[:2]; rx = person['rx']; cx, cy = person['cx'], person['cy']
    if rx < 60 or not (0 < cx < W and 0 < cy < H): return None
    x0, y0, x1, y1 = [int(v) for v in (max(0, cx - 1.4 * rx), max(0, cy - 1.4 * rx), min(W, cx + 1.4 * rx), min(H, cy + 1.4 * rx))]
    if x1 - x0 < 40 or y1 - y0 < 40: return None
    for d in find_faces(bgr[y0:y1, x0:x1], native=True):
        if math.hypot(d['cx'] + x0 - cx, d['cy'] + y0 - cy) < 0.6 * rx and 0.65 * rx < d['rx'] < 1.5 * rx:
            return dict(d, cx=d['cx'] + x0, cy=d['cy'] + y0, eye_y=d['eye_y'] + y0)
    return None


MOVED = 0.10               # a head drawn more than this (in half-widths) from where the probe has it is bowed, leaning or kneeling


def head_place(bgr, person):
    """where the PICTURE shows the top of this person's bare head -> (cx, crown_y, moved), or None when no face is found
    there (then nothing is measured on this head in this frame). An upright head is where the probe has it, to the pixel,
    and the probe's own numbers are given back. A bowed, leaning or kneeling head is drawn somewhere else (moved): its
    place is then taken from the eyes the picture shows. The SIZE of the head is always the probe's: the finder sizes a
    head from the distance between the eyes, which differs from face to face."""
    d = face_of(bgr, person)
    if d is None: return None
    rx = person['rx']; crown = d['eye_y'] + EYE_Y_IN_HEAD * rx - (person['cy'] - person['top'])
    if abs(crown - person['top']) <= MOVED * rx and abs(d['cx'] - person['cx']) <= 2 * MOVED * rx: return person['cx'], person['top'], False
    return d['cx'], crown, True


def hat_room(bgr, person, avoid=()):
    """how far the top of the hair or hat stands above the bare crown, in the probe's head half-widths, or None when the
    picture does not say. Measured where the picture shows the head (head_place): at the probe's place a bowed head gave
    the wall behind it (Nicholas, the father at the saint's feet: 1.5 to 2.0 half-widths of "hat" on a bare head)."""
    hp = head_place(bgr, person)
    if hp is None: return None
    y = crown_top(bgr, hp[0], hp[1], person['rx'], avoid=avoid)
    return None if y is None else (hp[1] - y) / person['rx']


def typical_room(rooms, near=0.08):
    """one hat, one height: the value most of a person's frames agree on, or None when no two agree. A single frame can be
    wrong either way: a headline over the hat hides its top (too low); a wall, a tree or another head of the hat's colour
    behind it is followed upward (too high). So neither the highest nor the middle value is used, but the biggest group
    of measures that lie within `near` of each other; of two groups of one size the LOWER wins (words on a hat are seen
    on the mock and the check warns for them; a head drawn too small is seen by nobody)."""
    rooms = sorted(r for r in rooms if r is not None); best = []
    for v in rooms:
        grp = [w for w in rooms if abs(w - v) <= near]
        if len(grp) > len(best): best = grp
    return None if len(best) < 2 else best[len(best) // 2]


def crown_top(bgr, cx, crown_y, rx, finial=True, avoid=()):
    """the top of what sits on a head (hair, a cap, a helmet, a crown), MEASURED in the picture. The colour found at the
    crown of the bare head (just inside it, and just above it) is followed upward as one patch of that colour, its
    shadow tone and highlight included; the patch's highest row, less the ink line round it, is the answer.
    cx, crown_y = the top point of the bare head; rx = the head's half-width; all in px of `bgr`.
    -> y, or None when the picture does not say: the patch runs out of the search box or out of the picture (hair on a
    ground of its own colour, a head at the frame's edge, a wall that leaked into the hair through a thin outline), it
    also lies beside the head lower down (a wall or sky, long hair, a mantle), it does not lie on the head itself, or
    nothing rises above the bare head. A hat made of bands of several colours is measured to the end of one colour only: use this
    to RAISE an estimate, never to lower one.
    A FINIAL is followed too: a small closed shape of the hat's own colour that stands on its top inside its own ink line
    (the spike of a helmet, a knob). The patch above ends at the hat's outline, so the spike of Goliath's helmet, 0.27
    half-widths tall, stood in the room the plan had left for the words. `avoid` = boxes (x, y, w, h) of lettering in the
    picture: a letter or a digit that stands on a hat is not part of it (a white "3" on a white turban was)."""
    import cv2, numpy as np
    H, W = bgr.shape[:2]
    if rx < 24: return None
    x0, x1 = int(max(0, cx - 1.8 * rx)), int(min(W, cx + 1.8 * rx)); y0, y1 = int(max(0, crown_y - 2.0 * rx)), int(min(H, crown_y + 0.5 * rx))
    if x1 - x0 < 30 or y1 - y0 < 30: return None
    lab = cv2.cvtColor(cv2.GaussianBlur(bgr[y0:y1, x0:x1], (0, 0), 1.1), cv2.COLOR_BGR2LAB)
    h, w = lab.shape[:2]; best = None; hat = None; ink = max(2.0, 0.03 * rx); line = int(crown_y - 0.1 * rx) - y0
    xs = np.abs(np.arange(w) + x0 - cx)[None, :]; ys = (np.arange(h) + y0)[:, None]
    beside = (xs > 1.3 * rx) & (ys > crown_y + 0.25 * rx)                       # beside the head, below its crown: a hat is not there
    # the patch must sit ON the head: some of it lies inside the head's own outline, under the crown. A point just above a
    # bare crown is the wall behind the head, and a block of wall inside its own ink lines passed every other guard: on
    # the father of the Nicholas video (flat grey hair, a grey-blue wall) it gave a "hat" that reached the top of the frame
    ry = 1.2 * rx; down = np.clip((ys - crown_y) / ry, 0.0, 1.0)
    at_head = (xs <= 0.85 * rx * np.sqrt(1.0 - (1.0 - down) ** 2)) & (ys >= crown_y + 0.05 * rx) & (ys <= crown_y + 0.7 * rx)
    for dy in (0.10, -0.08):
        for dx in (0.0, -0.3, 0.3, -0.55, 0.55):
            sx = int(round(cx + dx * rx)) - x0; sy = int(round(crown_y + (dy + 1.22 * (1 - math.sqrt(1 - dx * dx))) * rx)) - y0
            if not (2 <= sx < w - 2 and 2 <= sy < h - 2): continue
            L = int(lab[sy, sx, 0])
            if L < 30: continue                                                  # an ink line: it would follow every outline in the picture
            lo = (max(6, min(64, L - 26)), 14, 14)                               # a dark patch must not take the ink in
            mask = np.zeros((h + 2, w + 2), np.uint8)
            cv2.floodFill(lab, mask, (sx, sy), 0, lo, (64, 14, 14), 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8))
            m = mask[1:-1, 1:-1] > 0
            rows = np.where(m.sum(1) >= max(3, 0.04 * rx))[0]
            if not len(rows): continue
            top = int(rows[0])
            if top >= line or (m & at_head).sum() < max(12, 0.002 * rx * rx): continue      # nothing rises above the bare head here, or it is not on the head
            up = m[:max(1, line)]
            if up[:, 0].any() or up[:, -1].any(): continue                       # it runs out sideways: a ground of the same colour
            if top == 0: continue                                                # it runs out of the top of the box, or of the picture: a hat cut by the frame cannot be told from a wall
            if up.sum(1).max() > 3.0 * rx: continue                              # as wide as a wall
            if (m & beside).sum() > 0.02 * m.sum(): continue                     # it is beside the head too: the ground, long hair, a mantle
            y = y0 + top - ink
            if best is None or y < best: best = y; hat = (m, top, lab[sy, sx].astype(int))
    if hat is None or not finial: return best
    m, top, col = hat
    for _ in range(2):                                                           # a finial, and at most one thing on top of that
        found = None
        near = np.where(m[top:top + int(max(3, 0.25 * rx))].any(0))[0]           # the columns where the hat is at its highest
        for x in range(max(2, int(near.min())), min(w - 2, int(near.max()) + 1), 3):
            if abs(x + x0 - cx) > 1.0 * rx: continue
            col_rows = np.where(m[:, x])[0]
            if not len(col_rows): continue
            for off in (ink + 2, ink + 0.04 * rx, ink + 0.09 * rx):
                sy = int(col_rows[0] - off)
                if sy < 2 or m[sy, x]: continue
                c = lab[sy, x].astype(int)
                if c[0] < 30 or abs(c[0] - col[0]) > 45 or abs(c[1] - col[1]) > 12 or abs(c[2] - col[2]) > 12: continue      # not the hat's colour: the ground
                f = np.zeros((h + 2, w + 2), np.uint8)
                cv2.floodFill(lab, f, (x, sy), 0, (max(6, min(64, int(c[0]) - 26)), 14, 14), (64, 14, 14), 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8))
                f = f[1:-1, 1:-1] > 0
                ry, rxs = np.where(f.any(1))[0], np.where(f.any(0))[0]
                if f.sum() < 8 or ry[0] == 0 or ry[-1] >= h - 1 or rxs[0] == 0 or rxs[-1] >= w - 1: continue                # a speck, or it runs out of the box: the ground
                if ry[-1] - ry[0] > 0.9 * rx or rxs[-1] - rxs[0] > 0.9 * rx: continue                                      # too big for a finial
                if ry[-1] < col_rows[0] - 3 * ink - 4 or (f & m).any(): continue                                           # it does not stand on the hat
                if any(rxs[0] + x0 < bx + bw and rxs[-1] + x0 > bx and ry[0] + y0 < by + bh and ry[-1] + y0 > by for bx, by, bw, bh in avoid): continue   # lettering
                if found is None or ry[0] < found[1]: found = (f, int(ry[0]))
        if found is None or found[1] >= top: break
        m, top = found; best = min(best, y0 + top - ink)
    return best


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
