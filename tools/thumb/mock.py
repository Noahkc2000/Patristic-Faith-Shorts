"""MOCKS for the thumbnail lab: the reframed crop of a moment, the words drawn on it in the house style, and the same
picture at true size on every surface.

A mock is a PLAN, never a deliverable: it is a blown-up video frame with the caption painted out. The final thumbnail is
drawn sharp from the scene code with ThumbKit (THUMBNAILS.md). The mock answers three questions cheaply, before anything
is built: does this moment make a thumbnail, do these words fit above this head, and does it still read when it is
28 mm wide on a phone.

The framing rule the mocks use (measured on the owner's own pick, docs/nicholas/nicholas_thumbnail.png: head 47 % of
the width, eyes at 57 % of the height, capitals 90 and 155 px, words from 168 to 491 px, the cap starts at 517): the head
is 38 to 52 % of the width, as large as leaves the key word room above it."""
import math, os

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
W, H = 1080, 1920
HEAD_SHARE = (0.38, 0.52)  # the head's width as a share of the picture's width: as large as leaves room for the key word
HEAD_Y = 0.565             # the head's centre as a share of the picture's height (0.565 in the owner's pick)
KEY_CAP_MIN = 140          # px at 1080 wide: the key word's capitals the head must leave room for (the owner's pick has 155)
WORDS_TOP = 150            # px from the top (ThumbText top={150} in the newest thumbnails)
YELLOW = (255, 217, 59); WHITE = (255, 255, 255); BLACK = (0, 0, 0)
HEADWEAR_ROOM = {'none': 0.28, 'santaCap': 1.02, 'mantle': 0.3, 'band': 0.28, 'pilleus': 0.5, 'crown': 0.55, 'phrygian': 0.8, 'turban': 0.5, 'klobuk': 0.8, 'helm': 0.5, 'roman': 0.5, 'romanCrest': 0.9}

_FONTS = {}


def font(size, kind='thumb'):
    from PIL import ImageFont
    key = (kind, int(size))
    if key in _FONTS: return _FONTS[key]
    paths = {'thumb': [os.path.join(ROOT, 'node_modules/@fontsource/montserrat/files/montserrat-latin-800-normal.woff'), 'C:/Windows/Fonts/ariblk.ttf', 'C:/Windows/Fonts/impact.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'],
             'ui': ['C:/Windows/Fonts/segoeui.ttf', 'C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'],
             'uib': ['C:/Windows/Fonts/seguisb.ttf', 'C:/Windows/Fonts/arialbd.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']}[kind]
    f = None
    for p in paths:
        try:
            f = ImageFont.truetype(p, int(size)); break
        except Exception:
            continue
    if f is None: f = ImageFont.load_default()
    _FONTS[key] = f
    return f


def to_pil(bgr):
    from PIL import Image
    import cv2
    return Image.fromarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))


def to_bgr(im):
    import cv2, numpy as np
    return cv2.cvtColor(np.asarray(im.convert('RGB')), cv2.COLOR_RGB2BGR)


# ---- the framing ---------------------------------------------------------------------------------------------------------
def head_top(person):
    """the top of what sits on the head (hair, a cap, a crown), in frame pixels: the probe's head is the bare head only"""
    wear = (person.get('look') or {}).get('head')
    room = HEADWEAR_ROOM.get(str(wear), 0.6) if wear else 0.28          # a helmet the probe does not name is not counted
    return person['top'] - room * person['rx']


def reframe(person, fw=W, fh=H, include=(), max_zoom=3.2, share=0.50):
    """the 9:16 crop of the frame that puts this head where a thumbnail wants it. The crop may run past the frame (up to a
    quarter of its width in all, and off the top) when the head is already bigger than a thumbnail wants.
    -> {'x0','y0','cw','ch','k' (scale to 1080 wide),'pad_top','head': {cx, cy, rx, top} in the 1080x1920 picture,'share','zoom'}"""
    rx = max(4.0, person['rx'])
    cw = min(1.25 * fw, max(fw / max_zoom, 2 * rx / share)); ch = cw * H / W
    x0 = person['cx'] - cw / 2
    for px, py in include:                                   # keep a raised hand or a held thing inside the picture
        if abs(px - person['cx']) > 2.0 * rx: continue
        if px < x0 + 0.07 * cw: x0 = px - 0.07 * cw
        if px > x0 + 0.93 * cw: x0 = px - 0.93 * cw
    x0 = min(x0, person['cx'] - rx - 0.03 * cw); x0 = max(x0, person['cx'] + rx + 0.03 * cw - cw)      # the head stays whole
    if cw <= fw: x0 = max(0.0, min(fw - cw, x0))
    else: x0 = max(fw - cw, min(0.0, x0))
    y0 = person['cy'] - HEAD_Y * ch
    if ch <= fh: y0 = min(y0, fh - ch)
    k = W / cw
    return {'x0': x0, 'y0': y0, 'cw': cw, 'ch': ch, 'k': k, 'pad_top': max(0.0, -y0), 'zoom': fw / cw,
            'head': {'cx': (person['cx'] - x0) * k, 'cy': (person['cy'] - y0) * k, 'rx': rx * k, 'top': (head_top(person) - y0) * k, 'bottom': (person['bottom'] - y0) * k},
            'share': 2 * rx * k / W}


def fit_share(person, words, fw=W, fh=H, include=()):
    """the largest head share (0.52 down to 0.38) that still leaves the key word its size above the head or its hat"""
    if not words: return 0.50
    full = word_sizes(words, None)[0]                         # as large as the width alone allows
    n = int(round((HEAD_SHARE[1] - HEAD_SHARE[0]) * 100))
    for i in range(n + 1):
        sh = HEAD_SHARE[1] - i * 0.01
        size, _, fits = word_sizes(words, reframe(person, fw, fh, include, share=sh)['head']['top'])
        if fits and CAP_PER_EM * size >= min(KEY_CAP_MIN, 0.98 * CAP_PER_EM * full): return sh
    return HEAD_SHARE[0]


# ---- taking the baked-in words out -----------------------------------------------------------------------------------------
CARD_ROLES = ('verse', 'ref', 'note')


def _as_text(t):
    return t if isinstance(t, dict) else {'box': tuple(t), 'role': 'found', 'text': ''}


def stroke_mask(frame, t):
    """the STROKES of one line of house lettering (white or yellow letters ringed by black), widened over the outline and the
    soft shadow. -> (x0, y0, mask) or None when the box is not house lettering"""
    import cv2, numpy as np
    from . import letters as LT
    x, y, w, h = t['box']; cap = t.get('cap') or (h if t.get('role') == 'found' else 0.56 * h); line = cap / 0.72
    g = 0.35 * cap; FH, FW = frame.shape[:2]
    gx = 1.1 * cap if t.get('role') == 'found' else g          # a found line's box stops at its letters: a "?" or a quote mark stands outside it
    x0, y0, x1, y1 = int(max(0, x - gx)), int(max(0, y - g)), int(min(FW, x + w + gx)), int(min(FH, y + h + g))
    if x1 - x0 < 4 or y1 - y0 < 4: return x0, y0, np.zeros((max(1, y1 - y0), max(1, x1 - x0)), np.uint8)
    reg = frame[y0:y1, x0:x1]; gray = cv2.cvtColor(reg, cv2.COLOR_BGR2GRAY); dark = (gray < 85).astype(np.uint8)
    r = int(max(2, round(0.07 * cap)))

    def ringed(m):
        n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), 8); out = np.zeros_like(dark)
        for i in range(1, n):
            cx, cy, cw, ch, a = st[i]
            if a < 6 or ch > 1.5 * line: continue
            xa, ya, xb, yb = max(0, cx - r), max(0, cy - r), min(lab.shape[1], cx + cw + r), min(lab.shape[0], cy + ch + r)
            comp = (lab[ya:yb, xa:xb] == i).astype(np.uint8); ring = cv2.dilate(comp, np.ones((2 * r + 1, 2 * r + 1), np.uint8)) - comp
            if ring.sum() and float((dark[ya:yb, xa:xb] * ring).sum()) / ring.sum() >= 0.40: out[ya:yb, xa:xb] |= comp
        return out
    white, yellow = LT._masks(reg); raw = float((white | yellow).mean()); m = ringed(white | yellow)
    if m.mean() < 0.05:                                       # a dimmed or half faded label: the same look, less bright
        b, gg, rr = [reg[:, :, i].astype(np.int16) for i in range(3)]; mx = np.maximum(np.maximum(rr, gg), b); mn = np.minimum(np.minimum(rr, gg), b)
        m = np.maximum(m, ringed(((mn > 110) & (mx - mn < 46)) | ((rr > 140) & (gg > 105) & (b < 120) & (rr - b > 55) & (gg - b > 35))))
    if max(raw, float(m.mean())) > 0.45: return None
    wide = int(max(6, round(0.17 * line)))
    return x0, y0, cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * wide + 1, 2 * wide + 1)))


def graphics_in(frame, texts=()):
    """the baked-in GRAPHICS of a frame (a verse card, a page): boxes that cannot be painted out"""
    from . import letters as LT
    out = [tuple(c) for c in LT.find_cards(frame)]
    bx = [_as_text(t)['box'] for t in texts if _as_text(t).get('role') in CARD_ROLES]
    if bx and not out:
        x0, y0 = min(b[0] for b in bx) - 50, min(b[1] for b in bx) - 50
        out.append((x0, y0, max(b[0] + b[2] for b in bx) + 50 - x0, max(b[1] + b[3] for b in bx) + 50 - y0))
    return out


def clean_plate(frame, texts):
    """take the house lettering out of a video frame by its STROKES (never by its box), so the mock shows the picture.
    `texts` = boxes (x, y, w, h) or dicts {'box', 'role', 'cap', 'text'}. -> (picture, graphics): the boxes that are NOT
    lettering (a verse card, a page) are left as they are and returned."""
    import cv2, numpy as np
    texts = [_as_text(t) for t in texts]; graphics = graphics_in(frame, texts)
    if not texts: return frame, graphics
    mask = np.zeros(frame.shape[:2], np.uint8)
    for t in texts:
        if t.get('role') in CARD_ROLES: continue
        x, y, w, h = t['box']
        if any(x + w / 2 > g[0] and x + w / 2 < g[0] + g[2] and y + h / 2 > g[1] and y + h / 2 < g[1] + g[3] for g in graphics): continue
        r = stroke_mask(frame, t)
        if r is None: graphics.append(tuple(t['box'])); continue
        x0, y0, m = r; mask[y0:y0 + m.shape[0], x0:x0 + m.shape[1]] |= m
    if not mask.any(): return frame, graphics
    ys, xs = np.nonzero(mask); xa, ya, xb, yb = max(0, xs.min() - 24), max(0, ys.min() - 24), xs.max() + 25, ys.max() + 25
    out = frame.copy(); out[ya:yb, xa:xb] = cv2.inpaint(frame[ya:yb, xa:xb], mask[ya:yb, xa:xb] * 255, 4, cv2.INPAINT_TELEA)
    return out, graphics


def crop_picture(frame, rf, others=()):
    """the reframed crop, 1080x1920. Where the crop runs past the frame the picture is continued by its own edge: mirrored
    when nothing of the head is near that edge, else stretched and blurred (the builder draws real set there)."""
    import cv2, numpy as np
    fh, fw = frame.shape[:2]
    xa, ya = int(round(rf['x0'])), int(round(rf['y0'])); xb, yb = xa + int(round(rf['cw'])), ya + int(round(rf['ch']))
    t, b, l, r = max(0, -ya), max(0, yb - fh), max(0, -xa), max(0, xb - fw)
    src = frame
    if t or b or l or r:
        top_px = rf['head']['top'] / rf['k'] + rf['y0']                         # the top of the head or hat, in the frame
        mirror = t < 0.9 * top_px and not any(q['rx'] > 12 and -q['rx'] < q['cy'] < t + 1.6 * q['rx'] for q in others)
        src = cv2.copyMakeBorder(frame, t, b, l, r, cv2.BORDER_REPLICATE)
        if t and mirror:
            src[0:t, l:l + fw] = frame[1:t + 1][::-1]
            if l: src[0:t, 0:l] = src[0:t, l:l + 1]
            if r: src[0:t, l + fw:] = src[0:t, l + fw - 1:l + fw]
        soft = cv2.GaussianBlur(src, (0, 0), 16)
        if t and not mirror: src[0:t] = soft[0:t]
        if b: src[t + fh:] = soft[t + fh:]
        if l: src[:, 0:l] = soft[:, 0:l]
        if r: src[:, l + fw:] = soft[:, l + fw:]
    crop = src[ya + t:yb + t, xa + l:xb + l]
    return cv2.resize(crop, (W, H), interpolation=cv2.INTER_CUBIC if rf['k'] > 1 else cv2.INTER_AREA)


# ---- the words -------------------------------------------------------------------------------------------------------------
def split_words(text):
    """ThumbText has a white lead line and a big yellow key line: the first word leads, the rest is the key
    (one word: key only). 'A / B' forces the split."""
    text = ' '.join(text.upper().split())
    if '/' in text:
        a, b = [p.strip() for p in text.split('/', 1)]
        return a, b
    ws = text.split(' ')
    if len(ws) == 1: return '', ws[0]
    if len(ws) == 2: return ws[0], ws[1]
    return ws[0], ' '.join(ws[1:])


CAP_PER_EM = 0.70          # Montserrat ExtraBold: capital height / font size


def word_sizes(text, head_top_y=None, top=WORDS_TOP, key_max=250, bottom_gap=26, iw=W, ih=H):
    """the font sizes that fit the width and stand above the head: -> (key size, lead size, fits)"""
    from PIL import Image, ImageDraw
    lead, key = split_words(text); d = ImageDraw.Draw(Image.new('L', (8, 8))); sc = iw / W
    limit = (head_top_y - bottom_gap * sc) if head_top_y is not None else top * sc + 0.26 * ih
    size = key_max * sc

    def wide(t, s, k):
        b = d.textbbox((0, 0), t, font=font(s, 'thumb'), stroke_width=max(2, int(round(k * s)))); return b[2] - b[0]
    while True:
        ls = min(128 * sc, max(96 * size / key_max, 0.56 * size)) if lead else 0
        while lead and ls > 40 * sc and wide(lead, ls, 0.07) > 0.93 * iw: ls *= 0.94
        bottom = top * sc + (0.98 * ls + 10 * sc if lead else 0) + 0.98 * size
        fits = wide(key, size, 0.058) <= 0.93 * iw and bottom <= limit
        if fits or size < 62 * sc: return size, ls, fits
        size *= 0.97


def draw_words(im, text, head_top_y=None, top=WORDS_TOP, key_max=250, bottom_gap=26):
    """draw the words in the ThumbText style on a PIL picture. -> (picture, lines [{text, box (x, y, w, h), cap, colour}], fits)"""
    from PIL import ImageDraw
    lead, key = split_words(text)
    d = ImageDraw.Draw(im); iw, ih = im.size; sc = iw / W
    size, ls, fits = word_sizes(text, head_top_y, top, key_max, bottom_gap, iw, ih)
    fk = font(size, 'thumb'); sk = max(2, int(round(0.058 * size)))
    fl = font(ls, 'thumb') if lead else None; sl = max(2, int(round(0.07 * ls))) if lead else 0
    lines = []
    y = top * sc
    if lead:
        b = d.textbbox((0, 0), lead, font=fl, stroke_width=sl); x = (iw - (b[2] - b[0])) / 2 - b[0]
        d.text((x, y), lead, font=fl, fill=WHITE, stroke_width=sl, stroke_fill=BLACK)
        cb = d.textbbox((x, y), 'H', font=fl); cap = cb[3] - cb[1]
        tb = d.textbbox((x, y), lead, font=fl)
        lines.append({'text': lead, 'box': (tb[0], tb[1], tb[2] - tb[0], tb[3] - tb[1]), 'cap': cap, 'colour': 'white'})
        y += 0.98 * ls + 10 * sc
    b = d.textbbox((0, 0), key, font=fk, stroke_width=sk); x = (iw - (b[2] - b[0])) / 2 - b[0]
    d.text((x, y), key, font=fk, fill=YELLOW, stroke_width=sk, stroke_fill=BLACK)
    cb = d.textbbox((x, y), 'H', font=fk); cap = cb[3] - cb[1]
    tb = d.textbbox((x, y), key, font=fk)
    lines.append({'text': key, 'box': (tb[0], tb[1], tb[2] - tb[0], tb[3] - tb[1]), 'cap': cap, 'colour': 'yellow'})
    return im, lines, fits


def compose(frame, person, words=None, texts=(), include=(), share=None, others=()):
    """a moment -> the mock thumbnail (BGR 1080x1920) and what is where in it. info['plain'] = the same picture with no words;
    info['graphics'] = baked-in graphics (boxes in the frame) that could not be taken out. others = everyone in the frame
    (so nobody is mirrored upside down above it)"""
    fh, fw = frame.shape[:2]
    if share is None: share = fit_share(person, words, fw, fh, include)
    rf = reframe(person, fw, fh, include=include, share=share)
    plate, graphics = clean_plate(frame, texts)
    pic = crop_picture(plate, rf, others)
    info = {'reframe': rf, 'head': rf['head'], 'lines': [], 'fits': True, 'words': words or '', 'plain': pic, 'graphics': graphics}
    if words:
        im, lines, fits = draw_words(to_pil(pic), words, head_top_y=rf['head']['top'])
        info['fits'] = fits
        if fits or lines[-1]['box'][1] + lines[-1]['box'][3] < rf['head']['cy'] - 0.55 * rf['head']['rx']: pic = to_bgr(im); info['lines'] = lines
    return pic, info


# ---- the surfaces ----------------------------------------------------------------------------------------------------------
THEMES = {'dark': {'bg': (15, 15, 15), 'fg': (241, 241, 241), 'dim': (170, 170, 170), 'tile': ((58, 58, 62), (38, 38, 42))},
          'light': {'bg': (255, 255, 255), 'fg': (15, 15, 15), 'dim': (96, 96, 96), 'tile': ((206, 206, 210), (176, 176, 182))}}


def neutral_tile(w, h, seed, theme):
    """a neighbour that competes with nothing: a quiet grey picture with a soft shape, so our tile is judged at its
    true size in a row, not against a rival thumbnail we made up"""
    from PIL import Image, ImageDraw, ImageFilter
    a, b = THEMES[theme]['tile']
    im = Image.new('RGB', (w, h), a); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / max(1, h - 1); d.line([(0, y), (w, y)], fill=tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3)))
    r = 0.22 + 0.06 * ((seed * 37) % 5) / 4.0; cx = w * (0.35 + 0.3 * ((seed * 53) % 7) / 6.0); cy = h * (0.45 + 0.15 * ((seed * 29) % 3) / 2.0)
    tone = tuple(int(0.5 * (a[i] + b[i]) + (14 if theme == 'dark' else -14)) for i in range(3))
    d.ellipse([cx - r * w, cy - r * w, cx + r * w, cy + r * w], fill=tone)
    d.rounded_rectangle([cx - 1.3 * r * w, cy + 0.8 * r * w, cx + 1.3 * r * w, h + 10], radius=int(0.5 * r * w), fill=tone)
    return im.filter(ImageFilter.GaussianBlur(max(1, w // 40)))


def _wrap(d, text, f, maxw, lines=2):
    words, out, cur = text.split(), [], ''
    for wd in words:
        t = (cur + ' ' + wd).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else:
            out.append(cur); cur = wd
            if len(out) == lines: break
    if len(out) < lines and cur: out.append(cur)
    elif len(out) == lines and cur and out[-1] != cur:
        last = out[-1]
        while last and d.textlength(last + '…', font=f) > maxw: last = last[:-1]
        out[-1] = last.rstrip() + '…'
    return out[:lines]


def tile(picture_bgr, surface, px_per_unit=2.0, title='', theme='dark', ours=True, seed=0):
    """one tile of a surface at `px_per_unit` pixels per point (or per CSS px): the picture fitted as that surface fits
    it, with what the interface draws over it. Returns a PIL RGBA picture (the tile only; a title that sits UNDER the
    tile is added by row())."""
    from PIL import Image, ImageDraw, ImageFilter
    from . import surfaces as S
    import cv2
    tw = int(round(surface['tile_w'] * px_per_unit)); th = int(round(tw / surface['ratio']))
    if ours:
        tb, vis, _ = S.picture_rect(surface)
        ph, pw = picture_bgr.shape[:2]
        crop = picture_bgr[int(vis[1] * ph):int(math.ceil(vis[3] * ph)), int(vis[0] * pw):int(math.ceil(vis[2] * pw))]
        bw, bh = int(round((tb[2] - tb[0]) * tw)), int(round((tb[3] - tb[1]) * th))
        fitted = to_pil(cv2.resize(crop, (max(1, bw), max(1, bh)), interpolation=cv2.INTER_AREA))
        if surface['crop'] == 'pillar':
            back = to_pil(cv2.resize(picture_bgr, (tw, th), interpolation=cv2.INTER_AREA)).filter(ImageFilter.GaussianBlur(tw // 14))
            base = Image.blend(back, Image.new('RGB', (tw, th), (0, 0, 0)), 0.45)
        else:
            base = Image.new('RGB', (tw, th), (0, 0, 0))
        base.paste(fitted, (int(round(tb[0] * tw)), int(round(tb[1] * th))))
    else:
        base = neutral_tile(tw, th, seed, theme)
    im = base.convert('RGBA')
    ov = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    u = px_per_unit
    names = [o['what'] for o in surface['over']]
    if 'title' in names or 'views count' in names:           # the dark fade under the words
        g0 = int((0.70 if 'title' in names else 0.84) * th); top_a = 190 if 'title' in names else 150
        for y in range(g0, th):
            d.line([(0, y), (tw, y)], fill=(0, 0, 0, int(top_a * ((y - g0) / max(1, th - g0)) ** 1.1)))
    for o in surface['over']:
        x0, y0, x1, y1 = o['box']; what = o['what']; bh = (y1 - y0) * th
        if what == 'title':
            ft = font(0.40 * bh, 'uib')
            for n, ln in enumerate(_wrap(d, title or 'The title of the video goes here', ft, (x1 - x0) * tw, 2)):
                d.text((x0 * tw, y0 * th + n * 0.5 * bh), ln, font=ft, fill=(255, 255, 255, 255))
        elif what == 'views count': d.text((x0 * tw, y0 * th), '12K views' if 'title' in names else '12K', font=font(0.68 * bh, 'uib'), fill=(255, 255, 255, 240))
        elif what == 'menu dots':
            cx = (x0 + x1) / 2 * tw; r = max(1.0, 1.6 * u)
            for n in range(3): d.ellipse([cx - r, y0 * th + r + n * (bh - 2 * r) / 2 - r, cx + r, y0 * th + r + n * (bh - 2 * r) / 2 + r], fill=(255, 255, 255, 235))
    im = Image.alpha_composite(im, ov)
    rad = int(round((12 if surface['device'] == 'phone' else 10) * u))
    mask = Image.new('L', (tw, th), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, tw - 1, th - 1], radius=rad, fill=255)
    im.putalpha(mask)
    return im


def row(picture_bgr, surface, px_per_unit=2.0, title='', theme='dark', width_units=None, slot=None):
    """a row of that surface as the device shows it: our tile among quiet neighbours. -> PIL RGB picture"""
    from PIL import Image, ImageDraw
    th_ = THEMES[theme]; u = px_per_unit
    cols = surface['cols']; gap = (8 if surface['device'] == 'phone' else 12) * u if cols > 1 else 0
    wu = width_units or (390 if surface['device'] == 'phone' else cols * surface['tile_w'] + (cols - 1) * 12 + 24)
    side = (12 if surface['device'] != 'phone' or cols < 3 else 2) * u
    tw = surface['tile_w'] * u; tih = tw / surface['ratio']
    below = surface['device'] != 'phone' or surface['id'] == 'card'
    cap_h = (44 * u) if below else 0
    im = Image.new('RGB', (int(wu * u), int(tih + cap_h + 16 * u)), th_['bg']); d = ImageDraw.Draw(im)
    slot = (1 if cols > 2 else 0) if slot is None else slot
    x = side
    if cols == 1: x = (wu * u - tw) / 2
    for i in range(cols + 1):
        if x >= wu * u: break
        t = tile(picture_bgr, surface, u, title, theme, ours=(i == slot), seed=i + 3)
        im.paste(t, (int(x), int(8 * u)), t)
        if below:
            ft = font(13.5 * u, 'uib'); fv = font(11.5 * u, 'ui')
            if i == slot:
                yy = 8 * u + tih + 6 * u
                for ln in _wrap(d, title or 'The title of the video goes here', ft, tw - 4 * u, 2):
                    d.text((x + 2 * u, yy), ln, font=ft, fill=th_['fg']); yy += 17 * u
                d.text((x + 2 * u, yy), '12K views', font=fv, fill=th_['dim'])
            else:
                d.rounded_rectangle([x + 2 * u, 8 * u + tih + 9 * u, x + tw * 0.8, 8 * u + tih + 19 * u], radius=int(3 * u), fill=th_['tile'][0])
                d.rounded_rectangle([x + 2 * u, 8 * u + tih + 26 * u, x + tw * 0.5, 8 * u + tih + 34 * u], radius=int(3 * u), fill=th_['tile'][1])
        x += tw + gap
        if cols == 1: break
    return im


def surface_sheet(picture_bgr, title='', px_per_unit=2.0, header=''):
    """the picture on every surface that shows a thumbnail, dark theme beside light. -> PIL RGB picture"""
    from PIL import Image, ImageDraw
    from . import surfaces as S
    panels = []
    for s in S.thumb_surfaces():
        u = px_per_unit if s['device'] == 'phone' else (1.0 if s['device'] == 'desktop' else 0.9)
        pair = [row(picture_bgr, s, u, title, th) for th in ('dark', 'light')]
        panels.append((s, pair))
    pw = max(p[0].width + p[1].width + 24 for _, p in panels); lab = 34
    total_h = sum(p[0].height + lab + 14 for _, p in panels) + (40 if header else 0) + 10
    sheet = Image.new('RGB', (pw + 20, total_h), (40, 40, 44)); d = ImageDraw.Draw(sheet)
    y = 8
    if header:
        d.text((12, y), header, font=font(22, 'uib'), fill=(255, 255, 255)); y += 36
    for s, pair in panels:
        d.text((12, y), s['name'] + '  ·  tile ' + f"{s['tile_w'] * S.mm_per_unit(s):.0f} mm wide" + ('  ·  true size at 2 px per point' if s['device'] == 'phone' else ''), font=font(19, 'ui'), fill=(235, 235, 235)); y += lab
        x = 10
        for im in pair:
            sheet.paste(im, (x, y)); x += im.width + 24
        y += pair[0].height + 14
    return sheet


def glance(picture_bgr, surface):
    """the picture as the eye gets it on that surface: 1 pixel per point (about 31 pixels per degree on the phone), the
    part the surface shows. -> small BGR picture"""
    import cv2
    from . import surfaces as S
    tb, vis, pw = S.picture_rect(surface)
    ph, pwid = picture_bgr.shape[:2]
    crop = picture_bgr[int(vis[1] * ph):int(math.ceil(vis[3] * ph)), int(vis[0] * pwid):int(math.ceil(vis[2] * pwid))]
    w = max(8, int(round(surface['tile_w'] * (tb[2] - tb[0])))); h = max(8, int(round(w * crop.shape[0] / crop.shape[1])))
    return cv2.resize(crop, (w, h), interpolation=cv2.INTER_AREA)
