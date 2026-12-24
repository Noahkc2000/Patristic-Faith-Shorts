"""WHERE A SHORT'S THUMBNAIL IS SEEN, HOW BIG, AND WHAT IS DRAWN OVER IT.

Source of every "certain" row: docs/research/TOPTIER_2026-12/02_raw_A_surfaces.md, part M and TABLE FOR THE TOOL, measured
2026-12-24 on the WEBSITE, signed out. The phone rows are the mobile website, NOT the YouTube app. When a row is found
wrong on the owner's own phone, change it HERE (the mocks and the checks all read this table) and write the date beside it.

The big fact: almost every tile is a CENTRED crop 2 wide by 3 high. It cuts 7.8 % off the top and 7.8 % off the bottom of a
9:16 picture.

Sizes are in POINTS on the reference phone (an iPhone 390 points wide; 1 point = 0.1657 mm on a 6.1 inch screen) and in CSS
pixels on a computer (1 px = 0.2646 mm at 96 per inch). Reading is judged by VISUAL ANGLE, so each device has a viewing distance.

A surface: id, name, device, tile_w (points or CSS px), ratio (tile width / height), crop ('fill' = centre crop to the tile,
'pillar' = shown whole with bars), shows ('thumbnail' = the picture chosen for the Short, 'frame' = the video itself),
over = what the interface draws on the picture, in shares of the tile [x0, y0, x1, y1]; 'hides': False = it only darkens or
is not always there. cols = tiles side by side in the mock. weight = OUR GUESS of which tiles matter more. A weight is NOT a
share of views: it decides only whether a fault is a FAIL (0.15 or more) or a WARN, and how the lab's own points are split."""
import math

PHONE_PT_W = 390.0
PHONE_MM_PER_PT = 64.6 / 390.0          # iPhone 14/15: 1170 px at 460 per inch = 64.6 mm across 390 points
DESKTOP_MM_PER_PX = 25.4 / 96.0
TV_MM_PER_PX = 1218.0 / 1920.0          # a 55 inch television, 1920 logical pixels across
# Sources: docs/research/TOPTIER_2026-12/02_raw_B_taps.md, TABLE 2.
VIEW_MM = {
    'phone': 330.0,        # measured reading distances, means 29 to 40 cm (strong)
    'desktop': 600.0,      # our guess
    'tv': 3000.0,          # no TV tile is in the table (nothing is known about it); families filmed at home 3.0 to 3.4 m (1985); TV app design guidance assumes 3 m (strong but old)
}

# what must still read, as a visual angle in degrees (sources: 02_raw_B_taps.md, TABLE 2)
READ = {
    'word_fail': 0.27,     # capital height under this cannot be read without stopping (ANSI/HFES 100-2007 minimum with time to read; certain)
    'word_glance': 0.33,   # under this it is readable, but not at a glance (ISO 15008 glance floor, 20 arcmin; strong)
    'word_easy': 0.40,     # from here it is comfortable (FAA and ANSI/HFES prefer 0.4 to 0.5; certain)
    # the two face levels are our guess; sources disagree: about 2 degrees for a whole face image (Cunningham 2004, weak)
    # against 0.33 to 0.5 guessed in 01_raw_C_eye.md
    'face_fail': 0.80,     # head width under this: the eyes are specks (an eye is about 1/8 of the head's width)
    'face_glance': 1.20,   # head width for the eyes and the mouth to be read at a glance
}

# YouTube's own numbers for a Short's thumbnail file: support.google.com/youtube/answer/72431, read 2026-12-24 (certain)
OFFICIAL = {'w': 2160, 'h': 3840, 'ratio': 9 / 16, 'ratio_tol': 0.01, 'min_h': 640, 'max_mb': 50}
# The safe middle: the centred region 2 wide by 3 high (on 1080 x 1920: y 150 to 1770). It is the part almost every tile
# shows (certain: measured, 02_raw_A_surfaces.md) and the region YouTube advises. To change the region, change this one line.
SAFE_RATIO = 2 / 3


def safe_middle(w=1080, h=1920):
    """the safe middle as (x0, y0, x1, y1) in pixels of a w x h picture"""
    rh = min(h, w / SAFE_RATIO); rw = min(w, h * SAFE_RATIO)
    return ((w - rw) / 2, (h - rh) / 2, (w + rw) / 2, (h + rh) / 2)


MEASURED = '02_raw_A_surfaces.md, measured 2026-12-24'
DOTS = {'what': 'menu dots', 'box': [0.86, 0.04, 0.90, 0.12]}          # the part that is seen; the touch box around it hides nothing
VIEWS = {'what': 'views count', 'box': [0.043, 0.907, 0.333, 0.971]}

SURFACES = [
    {'id': 'feed', 'name': 'Shorts swipe feed (the player)', 'device': 'phone', 'tile_w': 390, 'ratio': 9 / 16, 'crop': 'fill', 'shows': 'frame',
     'over': [], 'weight': 0.0, 'cols': 1,
     'note': 'NO thumbnail here: the video starts playing. What is seen is the first frames of the video (the opening gate).',
     'source': MEASURED, 'confidence': 'strong'},
    {'id': 'shelf', 'name': 'Phone, search and Home shelf, two across', 'device': 'phone', 'tile_w': 0.447 * PHONE_PT_W, 'ratio': 2 / 3, 'crop': 'fill', 'shows': 'thumbnail',
     'over': [{'what': 'dark fade', 'box': [0.0, 0.70, 1.0, 1.0], 'hides': False}, {'what': 'title', 'box': [0.048, 0.722, 0.952, 0.881]}, {'what': 'views count', 'box': [0.048, 0.897, 0.952, 0.968]},
              DOTS, {'what': 'New badge (new uploads only)', 'box': [0.030, 0.020, 0.220, 0.099], 'hides': False}],
     'weight': 0.35, 'cols': 2, 'source': MEASURED, 'confidence': 'certain for search on the phone website; weak for the Home shelf and for the app'},
    {'id': 'grid', 'name': "Phone website, the channel's Shorts tab, two across", 'device': 'phone', 'tile_w': 0.499 * PHONE_PT_W, 'ratio': 2 / 3, 'crop': 'fill', 'shows': 'thumbnail',
     'over': [VIEWS, DOTS], 'weight': 0.15, 'cols': 2, 'source': MEASURED, 'confidence': 'certain'},
    {'id': 'grid3', 'name': "Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC)", 'device': 'phone', 'tile_w': 0.328 * PHONE_PT_W, 'ratio': 2 / 3, 'crop': 'fill', 'shows': 'thumbnail',
     'over': [VIEWS], 'weight': 0.10, 'cols': 3, 'source': 'not measured', 'confidence': 'our guess'},
    {'id': 'home', 'name': "Phone website, a row on a channel's Home tab", 'device': 'phone', 'tile_w': 0.395 * PHONE_PT_W, 'ratio': 9 / 16, 'crop': 'fill', 'shows': 'thumbnail',
     'over': [{'what': 'title', 'box': [0.054, 0.734, 0.946, 0.886]}, {'what': 'views count', 'box': [0.054, 0.901, 0.946, 0.970]}, DOTS], 'weight': 0.05, 'cols': 2, 'source': MEASURED, 'confidence': 'certain'},
    {'id': 'card', 'name': 'Phone website, the big search card, one across', 'device': 'phone', 'tile_w': PHONE_PT_W, 'ratio': 375.2 / 482, 'crop': 'fill', 'shows': 'thumbnail',
     'over': [], 'weight': 0.05, 'cols': 1, 'source': MEASURED, 'confidence': 'certain'},
    {'id': 'desk', 'name': "Computer, the channel's Shorts tab and the search shelf", 'device': 'desktop', 'tile_w': 208, 'ratio': 2 / 3, 'crop': 'fill', 'shows': 'thumbnail',
     'over': [], 'weight': 0.20, 'cols': 5, 'source': MEASURED + ' (window 1440 wide)', 'confidence': 'certain'},
    {'id': 'small', 'name': "Computer, beside a long video and on a channel's Home tab", 'device': 'desktop', 'tile_w': 130, 'ratio': 2 / 3, 'crop': 'fill', 'shows': 'thumbnail',
     'over': [], 'weight': 0.10, 'cols': 6, 'source': MEASURED, 'confidence': 'certain'},
]
# our guess, worked out from the measurements above
KEEP_BAND = ("Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth "
             "and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner "
             "stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.")
NOT_KNOWN = 'NOT KNOWN, so not in the table and never drawn: the television, Subscriptions, notifications, Google Search and Discover.'


def by_id(sid):
    for s in SURFACES:
        if s['id'] == sid: return s
    raise KeyError(sid)


def thumb_surfaces():
    return [s for s in SURFACES if s['shows'] == 'thumbnail']


def mm_per_unit(s):
    return {'phone': PHONE_MM_PER_PT, 'desktop': DESKTOP_MM_PER_PX, 'tv': TV_MM_PER_PX}[s['device']]


def angle_deg(size_mm, device):
    return math.degrees(2 * math.atan(size_mm / (2 * VIEW_MM[device])))


def picture_rect(s, src_ratio=9 / 16):
    """where the 9:16 picture lands inside the tile, in tile shares, and which part of the PICTURE is visible, in picture
    shares: -> (tile_box [x0, y0, x1, y1], visible [x0, y0, x1, y1], picture width in tile widths)"""
    r = s['ratio']
    if s['crop'] == 'pillar' or r > src_ratio * 1.6:
        w = src_ratio / r                                           # the picture's width as a share of the tile's width (height fills)
        return [0.5 - w / 2, 0.0, 0.5 + w / 2, 1.0], [0.0, 0.0, 1.0, 1.0], w
    if r >= src_ratio:                                              # a wider tile (4:5, 1:1): the picture fills the width, top and bottom are cut
        vis = src_ratio / r
        return [0.0, 0.0, 1.0, 1.0], [0.0, 0.5 - vis / 2, 1.0, 0.5 + vis / 2], 1.0
    vis = r / src_ratio                                             # a narrower tile: the sides are cut
    return [0.0, 0.0, 1.0, 1.0], [0.5 - vis / 2, 0.0, 0.5 + vis / 2, 1.0], 1.0 / vis


def to_tile(s, box, src_ratio=9 / 16):
    """a box in PICTURE shares [x0, y0, x1, y1] -> the same box in TILE shares (may fall outside 0..1 when cut off)"""
    tb, vis, _ = picture_rect(s, src_ratio)
    sx = (tb[2] - tb[0]) / (vis[2] - vis[0]); sy = (tb[3] - tb[1]) / (vis[3] - vis[1])
    return [tb[0] + (box[0] - vis[0]) * sx, tb[1] + (box[1] - vis[1]) * sy, tb[0] + (box[2] - vis[0]) * sx, tb[1] + (box[3] - vis[1]) * sy]


def from_tile(s, box, src_ratio=9 / 16):
    """the other way: a box in TILE shares -> the same box in PICTURE shares"""
    tb, vis, _ = picture_rect(s, src_ratio)
    sx = (vis[2] - vis[0]) / (tb[2] - tb[0]); sy = (vis[3] - vis[1]) / (tb[3] - tb[1])
    return [vis[0] + (box[0] - tb[0]) * sx, vis[1] + (box[1] - tb[1]) * sy, vis[0] + (box[2] - tb[0]) * sx, vis[1] + (box[3] - tb[1]) * sy]


def overlap_share(a, b):
    """share of box a that lies inside box b"""
    w = min(a[2], b[2]) - max(a[0], b[0]); h = min(a[3], b[3]) - max(a[1], b[1])
    area = max(1e-9, (a[2] - a[0]) * (a[3] - a[1]))
    return max(0.0, w) * max(0.0, h) / area


def inside_share(box):
    """share of a tile-share box that is inside the tile (1 = whole, under 1 = cut by the crop)"""
    return overlap_share(box, [0.0, 0.0, 1.0, 1.0])


def read_on(s, head_w_share=None, cap_shares=(), src_ratio=9 / 16):
    """what still reads on this surface. head_w_share = the head's width as a share of the PICTURE's width;
    cap_shares = each line's capital height as a share of the PICTURE's width (lead first, key last).
    -> {'pic_w': picture width in the surface's unit, 'head_deg', 'caps_deg': [...], 'face': word, 'words': word}"""
    _, _, pw = picture_rect(s, src_ratio)
    unit_mm = mm_per_unit(s); pic_w_units = s['tile_w'] * pw; pic_w_mm = pic_w_units * unit_mm
    out = {'pic_w': pic_w_units, 'pic_mm': pic_w_mm}
    if head_w_share is not None:
        d = angle_deg(head_w_share * pic_w_mm, s['device']); out['head_deg'] = d; out['head_mm'] = head_w_share * pic_w_mm
        out['face'] = 'reads' if d >= READ['face_glance'] else 'small' if d >= READ['face_fail'] else 'lost'
    caps = [angle_deg(c * pic_w_mm, s['device']) for c in cap_shares]
    out['caps_deg'] = caps; out['caps_mm'] = [c * pic_w_mm for c in cap_shares]
    if caps:
        key = max(caps); low = min(caps)
        out['words'] = 'lost' if (low < READ['word_fail'] or key < READ['word_glance']) else 'small' if low < READ['word_glance'] else 'reads'
    return out


def table():
    rows = []
    for s in SURFACES:
        rows.append((s['id'], s['name'], f"{s['tile_w']:.0f} {'pt' if s['device'] == 'phone' else 'px'}", f"{s['tile_w'] * mm_per_unit(s):.0f} mm", ('9:16' if abs(s['ratio'] - 9 / 16) < 0.01 else '2:3' if abs(s['ratio'] - 2 / 3) < 0.01 else '16:9' if abs(s['ratio'] - 16 / 9) < 0.01 else f"{s['ratio']:.2f}"),
                     'the chosen thumbnail' if s['shows'] == 'thumbnail' else 'the video itself', '; '.join(o['what'] + ('' if o.get('hides', True) else ' (hides nothing for sure)') for o in s['over']) or 'nothing', f"{s['weight']:.2f}", s['confidence']))
    return rows


def covers(s, box):
    """what the interface draws over a box given in TILE shares: -> (names that hide it, names that may touch it)"""
    hide, soft = [], []
    for o in s['over']:
        name = o['what'].split(' (')[0]; ov = overlap_share(box, o['box'])
        if name == 'dark fade': continue                                    # it darkens, it does not hide
        if name == 'menu dots':
            if overlap_share(o['box'], box) > 0.5: soft.append(name)        # three small dots: they touch the words, they do not hide them
        elif not o.get('hides', True):
            if ov > 0.05: soft.append(name)
        elif ov > 0.05: hide.append((name, ov))
    return hide, soft
