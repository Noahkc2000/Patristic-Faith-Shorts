#!/usr/bin/env python3
"""PHONE GEOMETRY: where a 1080 x 1920 Short really sits on a phone, and what the YouTube app draws over it.

One table, read by tools/phone_view.py, tools/qa_phone.py, tools/qa_ui_zone.py and tools/qa_text_size.py.
Every number has a source and a confidence word in docs/research/TOPTIER_2026-12/01_PHONE_TRUTH_RESEARCH.md and in
.claude/skills/phone-screen/references/GEOMETRY.md. Short version of the evidence (read 2026-12-24):

  SCREENS     Apple's own tech specs (pixels, ppi); logical points = pixels / scale.                       certain
  BARS        iOS safe-area insets (status bar / Dynamic Island, home indicator 34 pt), tab bar 49 pt:
              developer tables, not an Apple page.                                                         strong
  FIT         YouTube's own mobile WEB player draws a 9:16 video with object-fit: cover over the whole
              player area (measured in a browser at 7 phone sizes). YouTube's June 2026 blog pictures and
              its App Store pictures show the video edge to edge from the top of the screen to the tab
              bar. So the model is FILL: the picture is scaled until the area above the tab bar is full,
              and what does not fit is cropped (the SIDES on tall phones, top and bottom on a 16:9 phone).
              For the iOS APP this is not yet proven by a real screenshot.                              our guess
  UI SIZES    in points, from YouTube's June 2026 blog pictures, the App Store picture, the mobile web
              player's own element boxes, and one creator's iOS measurement (Aug 2026).                    weak
  AD ZONE     Google's own vertical ad template: safe x 48-888, y 288-1248 (read from its PNG).           certain

The owner's own screenshots settle FIT and UI SIZES exactly: `python tools/phone_view.py --ruler` makes a test clip,
`--calibrate <screenshot>` reads it and writes tools/phone/calibration.json, which this file then uses.
"""
import json, math, os

FRAME_W, FRAME_H = 1080, 1920
HERE = os.path.dirname(os.path.abspath(__file__))
CALIBRATION = os.path.join(HERE, 'calibration.json')

# ---------------------------------------------------------------- 1. screens ----------------------------------------------------------------
# pt = logical size in points; px = real pixels; top = top safe-area inset (status bar, notch or Dynamic Island);
# home = bottom inset (home indicator); kind: what sits in the top strip. Sizes: Apple tech specs. Insets: developer tables.
DEVICES = {
    'se':    dict(name='4.7 in, 16:9 (iPhone SE 2 and 3, iPhone 8)',                pt=(375, 667), px=(750, 1334),  ppi=326, top=20, home=0,  kind='bar',    era='sold until Feb 2025'),
    'mini':  dict(name='5.4 in (iPhone 12 mini, 13 mini)',                          pt=(375, 812), px=(1080, 2340), ppi=476, top=50, home=34, kind='notch',  era='2020-2022'),
    'n61':   dict(name='6.1 in notch (iPhone 12, 13, 14, 16e)',                     pt=(390, 844), px=(1170, 2532), ppi=460, top=47, home=34, kind='notch',  era='2020-now'),
    'di61':  dict(name='6.1 in Dynamic Island (iPhone 14 Pro, 15, 15 Pro, 16)',     pt=(393, 852), px=(1179, 2556), ppi=460, top=59, home=34, kind='island', era='2022-now'),
    'di63':  dict(name='6.3 in (iPhone 16 Pro, 17, 17 Pro, 18 Pro)',                pt=(402, 874), px=(1206, 2622), ppi=460, top=62, home=34, kind='island', era='2024-now'),
    'air':   dict(name='6.5 in (iPhone Air)',                                       pt=(420, 912), px=(1260, 2736), ppi=460, top=68, home=34, kind='island', era='2025-now'),
    'n67':   dict(name='6.7 in notch (iPhone 12 / 13 Pro Max, 14 Plus)',            pt=(428, 926), px=(1284, 2778), ppi=458, top=47, home=34, kind='notch',  era='2020-2023'),
    'di67':  dict(name='6.7 in Dynamic Island (14 Pro Max, 15 Plus / Pro Max, 16 Plus)', pt=(430, 932), px=(1290, 2796), ppi=460, top=59, home=34, kind='island', era='2022-now'),
    'di69':  dict(name='6.9 in (iPhone 16 Pro Max, 17 Pro Max, 18 Pro Max)',        pt=(440, 956), px=(1320, 2868), ppi=460, top=62, home=34, kind='island', era='2024-now'),
    # one Android class for the short notes: a 20:9 phone (Pixel 8 / 9). dp behave like points. Bars are typical values.
    'a20x9': dict(name='Android 20:9, 6.2-6.7 in (Pixel 8 / 9 class)',              pt=(412, 915), px=(1080, 2400), ppi=428, top=40, home=24, kind='hole',   era='typical 2023-now', android=True),
}
IPHONES = [k for k, d in DEVICES.items() if not d.get('android')]
MODERN = ['n61', 'di61', 'di63', 'air', 'n67', 'di67', 'di69']   # the 19.5:9 phones Apple sells or sold from 2020 on (no mini, no SE)
DEFAULT_DEVICE = 'di61'

# ---------------------------------------------------------------- 2. the app's furniture, in points ----------------------------------------------------------------
# All heights are measured UP from the top of the tab bar (= the bottom of the video area). See GEOMETRY.md for where each came from.
UI = dict(
    tab=49,              # the app's bottom bar (Home, Shorts, +, Subscriptions, You); the home indicator inset is added below it
    progress=3,          # the red progress line sits on top of the tab bar
    rail_w=56,           # the button column: icons 32 wide centred 32 pt from the screen edge, labels up to about 44 wide
    rail_gap=10,         # from the bottom of the sound disc to the tab bar
    rail_typ=312,        # top of the heart icon: heart, comments, share, remix, sound disc (June 2026 player, no dislike button)
    rail_worst=376,      # one button more (dislike where it is still shown, a shop or a save button)
    meta_left=12,        # left gutter of the channel row and the title
    meta_right=64,       # the text column stops this far from the right edge (the rail starts there)
    meta_typ=120,        # channel row + a one-line title + the sound / related row
    meta_long=142,       # the same with a two-line title
    meta_worst=178,      # the same plus one more row: a search chip, a product, "Includes paid promotion", an AI label
    top_row=48,          # the search and menu icons live in a row this tall, right under the status bar (the dark gradient behind them follows it)
    top_icons_w=85,      # from the right edge of the screen to the LEFT end of the search glyph
    top_icons_r=13,      # ... and to the RIGHT end of the three-dot glyph
    top_icon_cy=22,      # the middle of both glyphs, below the status strip
    top_icon=24,         # the size of one glyph (the row around it is empty and only takes touches)
    back_w=36,           # the right end of the back arrow's glyph (only when the Short was opened from a page)
    scrim_bottom=1.5,    # the dark gradient behind the text reaches about 1.5 x the text block
    scrim_top=1.3,
)

def load_calibration():
    """Numbers measured from the owner's own screenshots win over the model. See phone_view.py --calibrate."""
    if not os.path.exists(CALIBRATION): return {}
    try:
        with open(CALIBRATION, encoding='utf-8') as f: return json.load(f)
    except Exception: return {}

# ---------------------------------------------------------------- 3. where the video sits ----------------------------------------------------------------
def placement(dev, fit='fill'):
    """How the 1080 x 1920 picture is laid on the screen. Returns a dict in POINTS:
    s = points per frame pixel, (x0, y0) = where frame pixel (0, 0) lands, area = the box the player fills."""
    d = DEVICES[dev]; cal = load_calibration().get(dev, {})
    W, H = d['pt']; area_h = cal.get('area_h', H - UI['tab'] - d['home'])
    if cal.get('fit') in ('fill', 'fit'): fit = cal['fit']
    if cal.get('s'):   # measured
        return dict(s=cal['s'], x0=cal['x0'], y0=cal['y0'], area=(0, 0, W, area_h), fit='measured')
    s_w, s_h = W / FRAME_W, area_h / FRAME_H
    s = max(s_w, s_h) if fit == 'fill' else min(s_w, s_h)
    return dict(s=s, x0=(W - FRAME_W * s) / 2, y0=(area_h - FRAME_H * s) / 2, area=(0, 0, W, area_h), fit=fit)

def to_frame(dev, x_pt, y_pt, fit='fill'):
    p = placement(dev, fit); return ((x_pt - p['x0']) / p['s'], (y_pt - p['y0']) / p['s'])

def mm_per_px(dev, fit='fill'):
    """Size of ONE frame pixel on the glass, in millimetres."""
    d = DEVICES[dev]; mm_per_pt = (d['px'][0] / d['ppi'] * 25.4) / d['pt'][0]
    return placement(dev, fit)['s'] * mm_per_pt

def screen_px_per_frame_px(dev, fit='fill'):
    """How many REAL screen pixels one frame pixel gets (under 1 = the phone shows less detail than the file holds)."""
    d = DEVICES[dev]; return placement(dev, fit)['s'] * d['px'][0] / d['pt'][0]

# ---------------------------------------------------------------- 4. what covers the picture ----------------------------------------------------------------
def _clip(r):
    x0, y0, x1, y1 = r; x0, y0, x1, y1 = max(0.0, x0), max(0.0, y0), min(float(FRAME_W), x1), min(float(FRAME_H), y1)
    return (x0, y0, x1, y1) if x1 - x0 > 0.5 and y1 - y0 > 0.5 else None

def covers(dev=DEFAULT_DEVICE, ui='typical', fit='fill'):
    """Everything that hides or dims the picture on one phone, as rectangles in FRAME pixels (x0, y0, x1, y1).
    kind: 'crop' = not on the screen at all; 'solid' = buttons or text drawn over it; 'dim' = a dark gradient over it.
    ui: 'typical' (short title, the June 2026 buttons), 'long' (a two-line title), 'worst' (one more row and one more button)."""
    d = DEVICES[dev]; W, H = d['pt']; p = placement(dev, fit); s, x0, y0 = p['s'], p['x0'], p['y0']
    area_h = p['area'][3]; cal = load_calibration().get(dev, {}); U = {**UI, **cal.get('ui', {})}
    F = lambda xa, ya, xb, yb: _clip(((xa - x0) / s, (ya - y0) / s, (xb - x0) / s, (yb - y0) / s))   # a box in points -> frame pixels
    out = []
    def add(name, kind, r, why):
        if r: out.append(dict(name=name, kind=kind, rect=tuple(round(v, 1) for v in r), why=why))
    # (a) what the screen does not show
    add('crop left',   'crop', F(-1e4, -1e4, 0, 1e4), 'outside the screen: the picture is scaled to fill the height')
    add('crop right',  'crop', F(W, -1e4, 1e4, 1e4), 'outside the screen: the picture is scaled to fill the height')
    add('crop top',    'crop', F(-1e4, -1e4, 1e4, 0), 'above the player area (a 16:9 phone fills the width)')
    add('crop bottom', 'crop', F(-1e4, area_h, 1e4, 1e4), 'below the player area (a 16:9 phone fills the width)')
    # (b) the top strip: clock, Dynamic Island or notch, battery; then the app's own icons
    add('status bar', 'solid', F(0, 0, W, d['top']), 'clock, notch or Dynamic Island, battery')
    iy0, iy1 = d['top'] + U['top_icon_cy'] - U['top_icon'] / 2, d['top'] + U['top_icon_cy'] + U['top_icon'] / 2
    add('search and menu', 'solid', F(W - U['top_icons_w'], iy0, W - U['top_icons_r'], iy1), 'the search glyph and the three-dot glyph themselves')
    if ui == 'worst': add('back arrow', 'solid', F(U['back_w'] - U['top_icon'], iy0, U['back_w'], iy1), 'back arrow when opened from a page')
    # (c) the button column
    rail_top = U['rail_worst'] if ui == 'worst' else U['rail_typ']
    add('buttons', 'solid', F(W - U['rail_w'], area_h - rail_top, W, area_h - U['rail_gap'] + 4), 'heart, comments, share, remix, sound')
    # (d) the text block: channel, subscribe, title, sound row
    meta = dict(typical=U['meta_typ'], long=U['meta_long'], worst=U['meta_worst'])[ui]
    add('channel and title', 'solid', F(0, area_h - meta, W - U['meta_right'], area_h), 'channel name, Subscribe, title, sound row')
    add('progress line', 'solid', F(0, area_h - U['progress'], W, area_h), 'the red progress line')
    # (e) the dark gradients that make the app's white text readable
    add('bottom shade', 'dim', F(0, area_h - meta * U['scrim_bottom'], W, area_h), 'dark gradient behind the title')
    add('top shade', 'dim', F(0, 0, W, (d['top'] + U['top_row']) * U['scrim_top']), 'dark gradient behind the top icons')
    return out

def union(devs=None, ui='typical', fit='fill'):
    """The worst case over several phones: for each named cover, the biggest box any of them needs."""
    devs = devs or MODERN; acc = {}
    for dev in devs:
        for c in covers(dev, ui, fit):
            a = acc.get(c['name'])
            if not a: acc[c['name']] = dict(c, from_=[dev]); continue
            x0, y0, x1, y1 = a['rect']; r = c['rect']
            a['rect'] = (min(x0, r[0]), min(y0, r[1]), max(x1, r[2]), max(y1, r[3])); a['from_'].append(dev)
    return list(acc.values())

# ---------------------------------------------------------------- 5. the zones we build to ----------------------------------------------------------------
def zones():
    """THE NUMBERS TO BUILD TO, worked out from the table (never typed by hand). Three levels:
      modern  = every 19.5:9 iPhone since 2020, a normal one-line title   -> what most viewers see (drawn red)
      iphones = EVERY iPhone class incl. the 16:9 SE and the mini, a one-line title -> a word here is LOST for some
                iPhone viewers: the FAIL level of the checks
      worst   = every phone in the table incl. the tall Android, the busiest UI (two-line title + a label row, one more
                button, the back arrow) -> the WARN level
    Each gives: side (px lost at each edge), top (status strip), corner (the top right icons), rail_x / rail_y, meta_y."""
    def pack(devs, ui):
        u = {c['name']: c['rect'] for c in union(devs, ui)}
        g = lambda n, i, default: u[n][i] if n in u else default
        return dict(side=max(g('crop left', 2, 0), FRAME_W - g('crop right', 0, FRAME_W)),
                    crop_top=g('crop top', 3, 0), crop_bottom=g('crop bottom', 1, FRAME_H),
                    top=g('status bar', 3, 0), corner_x=g('search and menu', 0, FRAME_W), corner_y=g('search and menu', 3, 0),
                    back_x=g('back arrow', 2, 0),
                    rail_x=g('buttons', 0, FRAME_W), rail_y=g('buttons', 1, FRAME_H), meta_y=g('channel and title', 1, FRAME_H),
                    meta_x=g('channel and title', 2, FRAME_W))
    return dict(modern=pack(MODERN, 'typical'), long=pack(MODERN, 'long'), iphones=pack(IPHONES, 'typical'), worst=pack(list(DEVICES), 'worst'))

# Google's own template for vertical ADS (in-stream, in-feed and Shorts placements): the safe box. Read from its PNG, 2026-12-24.
AD_SAFE = (48, 288, 888, 1248)
# What the project used until now (CLAUDE.md, viral-polish, WordsStd.ts): top 8 %, bottom 22 %, right 15 % below 45 % of the height.
OLD_RULE = dict(top=0.08 * FRAME_H, bottom=0.78 * FRAME_H, right=0.85 * FRAME_W, right_from=0.45 * FRAME_H, side=44)

SIDE_AIR, AIR = 20, 12     # craft margins: a word needs a little air from the glass edge and from a button
def keepout(level='iphones'):
    """The rectangles a WORD or a FACE must stay out of, in frame pixels, for a level ('modern' | 'iphones' | 'worst').
    A margin is added to the bare cover so nothing touches a button: 20 px at the sides, 12 px elsewhere."""
    z = zones()[level]; m = AIR
    r = [('the left edge of the screen', (0, 0, z['side'] + SIDE_AIR, FRAME_H)),
         ('the right edge of the screen', (FRAME_W - z['side'] - SIDE_AIR, 0, FRAME_W, FRAME_H)),
         ('the clock and the Dynamic Island', (0, 0, FRAME_W, z['top'] + m)),
         ('the search and menu icons', (z['corner_x'] - m, 0, FRAME_W, z['corner_y'] + m)),
         ('the button column', (z['rail_x'] - m, z['rail_y'] - m, FRAME_W, FRAME_H)),
         ('the channel name and title', (0, z['meta_y'] - m, FRAME_W, FRAME_H))]
    if z['back_x'] > 0: r.append(('the back arrow', (0, 0, z['back_x'] + m, z['corner_y'] + m)))
    return r

def hit(box, level='iphones'):
    """box = (x, y, w, h) in frame pixels. Returns [(zone name, share of the box inside it)], biggest first."""
    x, y, w, h = box; a = max(1.0, w * h); out = []
    for name, (x0, y0, x1, y1) in keepout(level):
        ov = max(0.0, min(x + w, x1) - max(x, x0)) * max(0.0, min(y + h, y1) - max(y, y0))
        if ov > 0: out.append((name, ov / a))
    return sorted(out, key=lambda t: -t[1])

# ---------------------------------------------------------------- 6. the eye ----------------------------------------------------------------
VIEW_CM = 30.0     # a phone held to watch video; measured means run 29 to 36 cm (see EYE.md)
def arcmin(px, dev=DEFAULT_DEVICE, view_cm=VIEW_CM, fit='fill'):
    """The angle a height of `px` frame pixels fills at the eye, in minutes of arc (60 = one degree)."""
    return math.degrees(math.atan(px * mm_per_px(dev, fit) / (view_cm * 10))) * 60
def px_for_arcmin(am, dev=DEFAULT_DEVICE, view_cm=VIEW_CM, fit='fill'):
    return math.tan(math.radians(am / 60)) * view_cm * 10 / mm_per_px(dev, fit)

def table():
    """Every phone: scale, crop and the cover boxes in frame pixels (typical UI)."""
    rows = []
    for dev, d in DEVICES.items():
        p = placement(dev); c = {x['name']: x['rect'] for x in covers(dev, 'typical')}; w = {x['name']: x['rect'] for x in covers(dev, 'worst')}
        rows.append(dict(dev=dev, name=d['name'], pt=d['pt'], mm_wide=round(d['px'][0] / d['ppi'] * 25.4, 1), mm_per_px=round(mm_per_px(dev), 4),
                         screen_px=round(screen_px_per_frame_px(dev), 2),
                         crop_side=round(c.get('crop left', (0, 0, 0, 0))[2], 1), crop_tb=round(c.get('crop top', (0, 0, 0, 0))[3], 1),
                         status_y=c['status bar'][3], corner=(c['search and menu'][0], c['search and menu'][3]),
                         rail=(c['buttons'][0], c['buttons'][1]), rail_worst_y=w['buttons'][1],
                         meta_y=c['channel and title'][1], meta_worst_y=w['channel and title'][1]))
    return rows

if __name__ == '__main__':
    for r in table(): print(r)
    print(json.dumps(zones(), indent=1))
