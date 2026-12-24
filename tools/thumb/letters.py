"""Find HOUSE-STYLE lettering in a picture: flat white or yellow capitals with a thick black outline (ThumbText, the
captions, the hook headline). No text-reading program is needed: the letters are separate flat blobs ringed by black,
standing in level rows of one height. It counts letters and words and measures the capital height; it does not READ
them (give the words with --words, or the page reads them from the upload pack, and the counts are compared).

  find_lines(bgr) -> [{'box': (x, y, w, h), 'cap': capital height px, 'letters': n, 'words': n, 'colour': 'white' |
                       'yellow', 'gaps': [...], 'chars': [(x, y, w, h), ...]}]   top line first

Honest limits: lettering in another colour, with no outline, or in a script face is not found; a single letter alone is
not a line; two words set very tight can be counted as one (the word gap is judged from the letter spacing)."""


def _masks(img):
    import numpy as np
    b = img[:, :, 0].astype(np.int16); g = img[:, :, 1].astype(np.int16); r = img[:, :, 2].astype(np.int16)
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    white = (mn > 208) & (mx - mn < 26)
    yellow = (r > 205) & (g > 165) & (b < 135) & (r - b > 95) & (g - b > 55)
    return white, yellow


def find_lines(bgr, min_cap=12):
    import cv2, numpy as np
    H0, W0 = bgr.shape[:2]
    scale = 1080.0 / W0
    img = bgr if abs(scale - 1) < 1e-6 else cv2.resize(bgr, (1080, int(round(H0 * scale))), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
    H, W = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blackish = (gray < 62).astype(np.uint8)
    chars = []
    for colour, mask in zip(('white', 'yellow'), _masks(img)):
        m8 = mask.astype(np.uint8)
        n, lab, stats, cent = cv2.connectedComponentsWithStats(m8, 8)
        for i in range(1, n):
            x, y, w, h, a = stats[i]
            if h < min_cap * 0.4 or w < 3 or h > 0.30 * H or w > 0.5 * W: continue
            if a < 0.16 * w * h: continue
            # the outline: just outside the blob most pixels are black
            t = int(max(2, round(0.07 * h)))
            x0, y0, x1, y1 = max(0, x - t), max(0, y - t), min(W, x + w + t), min(H, y + h + t)
            comp = (lab[y0:y1, x0:x1] == i).astype(np.uint8)
            ring = cv2.dilate(comp, np.ones((2 * t + 1, 2 * t + 1), np.uint8)) - comp
            rs = ring.sum()
            if rs < 8: continue
            dark = float((blackish[y0:y1, x0:x1] * ring).sum()) / rs
            if dark < 0.52: continue
            chars.append({'x': int(x), 'y': int(y), 'w': int(w), 'h': int(h), 'a': int(a), 'colour': colour, 'dark': dark})
    # rows: letters of one height whose tops and bottoms line up (a row may mix white and yellow words: the captions do)
    marks = [c for c in chars]                                   # every outlined blob, small ones too (apostrophes, dots)
    chars.sort(key=lambda c: -c['h'])
    used = [False] * len(chars); lines = []
    for i, c in enumerate(chars):
        if used[i] or c['h'] < min_cap: continue
        row = [i]
        for j, d in enumerate(chars):
            if j == i or used[j]: continue
            if abs((d['y'] + d['h']) - (c['y'] + c['h'])) <= 0.14 * c['h'] and 0.80 * c['h'] <= d['h'] <= 1.16 * c['h']:
                row.append(j)
        if len(row) < 2: continue
        row.sort(key=lambda k: chars[k]['x'])
        # split the row where the gap is far too wide to be one line of text
        cap = float(np.median([chars[k]['h'] for k in row]))
        runs = [[row[0]]]
        for k in row[1:]:
            prev = chars[runs[-1][-1]]
            if chars[k]['x'] - (prev['x'] + prev['w']) > 1.6 * cap: runs.append([k])
            else: runs[-1].append(k)
        for run in runs:
            if len(run) < 2: continue
            for k in run: used[k] = True
            cs = [chars[k] for k in run]
            cap = float(np.median([q['h'] for q in cs]))
            gaps = [cs[t + 1]['x'] - (cs[t]['x'] + cs[t]['w']) for t in range(len(cs) - 1)]
            x0 = min(q['x'] for q in cs); y0 = min(q['y'] for q in cs); x1 = max(q['x'] + q['w'] for q in cs); y1 = max(q['y'] + q['h'] for q in cs)
            # the word gap: clearly wider than the usual gap between letters. In Montserrat ExtraBold a space is about 0.37 of
            # the capital height and letters sit 0.05 to 0.2 apart, so a word gap is about 0.45 or more.
            base = float(np.median(gaps)) if gaps else 0.0
            thr = max(0.33 * cap, min(base, 0.2 * cap) + 0.2 * cap)
            words = 1
            for t, gp in enumerate(gaps):
                if gp <= thr: continue
                gx0, gx1 = cs[t]['x'] + cs[t]['w'], cs[t + 1]['x']
                apostrophe = any(m['h'] < 0.5 * cap and gx0 - 2 <= m['x'] and m['x'] + m['w'] <= gx1 + 2 and y0 - 0.2 * cap <= m['y'] and m['y'] + m['h'] <= y0 + 0.6 * cap for m in marks)
                if not apostrophe: words += 1
            nw = sum(1 for q in cs if q['colour'] == 'white')
            lines.append({'box': (x0 / scale, y0 / scale, (x1 - x0) / scale, (y1 - y0) / scale), 'cap': cap / scale, 'letters': len(cs), 'words': words,
                          'colour': 'white' if nw > len(cs) / 2 else 'yellow', 'gaps': [round(gp / scale, 1) for gp in gaps], 'chars': [(q['x'] / scale, q['y'] / scale, q['w'] / scale, q['h'] / scale) for q in cs]})
    # small marks (a full stop, the dot of a question mark) are not letters, but a "?" or "." widens its line's box a little: ignore
    lines.sort(key=lambda L: (L['box'][1], L['box'][0]))
    # two rows that are really one line broken by colour (a white lead and a yellow key on one baseline) stay separate: that is right
    return lines


def find_cards(bgr):
    """a parchment page or card in the picture (a verse card, a ledger): a large, bright, cream, box-shaped area.
    -> [(x, y, w, h)] in pixels of `bgr`. It is not lettering that can be painted out: whatever is behind it is gone."""
    import cv2, numpy as np
    H0, W0 = bgr.shape[:2]; k = W0 / 270.0
    s = cv2.resize(bgr, (270, max(8, int(round(H0 / k)))), interpolation=cv2.INTER_AREA).astype(np.int16)
    b, g, r = s[:, :, 0], s[:, :, 1], s[:, :, 2]
    m = ((r > 215) & (g > 200) & (b > 165) & (r - b > 10) & (r - b < 70) & (r >= g) & (g >= b)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    return [tuple(float(v * k) for v in st[i][:4]) for i in range(1, n) if st[i][4] > 0.04 * m.size and st[i][4] > 0.8 * st[i][2] * st[i][3]]


def summary(lines):
    return {'lines': len(lines), 'words': sum(L['words'] for L in lines), 'letters': sum(L['letters'] for L in lines),
            'cap_min': min((L['cap'] for L in lines), default=0.0), 'cap_max': max((L['cap'] for L in lines), default=0.0)}


def union_box(lines):
    if not lines: return None
    x0 = min(L['box'][0] for L in lines); y0 = min(L['box'][1] for L in lines)
    x1 = max(L['box'][0] + L['box'][2] for L in lines); y1 = max(L['box'][1] + L['box'][3] for L in lines)
    return (x0, y0, x1 - x0, y1 - y0)
