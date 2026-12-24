"""LAYOUT for the thumbnail lab: how big the head is and where the words go, worked out TOGETHER, and judged by the very
rules `--check` uses. The mock, the builder's brief and the check all read this file, so they cannot disagree.

Why (found by the second reader, 2026-12-24): the first brief asked for a head 48 to 52 % wide AND words from y 240 with
the head moved down. Both cannot be had: the phone's search tile writes the video's title over the lower part of the
picture, and a big head pushed down by lower words ends up under that title. The finished Nicholas thumbnail, moved down
60 px, fails the check.

THUMBTEXT IN NUMBERS (src/components/ThumbKit.tsx, measured on docs/nicholas/nicholas_thumbnail.png: `top` 150, sizes 128
and 222 gave capitals from y 168 and y 318, 90 and 155 px high):
  a line's box starts at `top`; its capitals start 0.138 font sizes lower and are 0.70 font sizes high;
  the key line's box starts at top + leadSize + 10; the black outline reaches 8.5 px (lead) and 12 px (key) past the
  letters; the key line has letter-spacing -4 px.

THE ORDER OF WISHES (plan()). Nothing here is proven to get a thumbnail tapped; it is the house standard made exact.
  1 no FAIL row of the check
  2 every hand that carries the story stays above the search tile's title
  3 the words start clear of every tile's top cut, and every line reads at a glance on every measured tile
  4 then the biggest head that leaves the key word its size (50 % of the width at most)"""
import math
from . import surfaces as SF

W, H = 1080, 1920
CAP = 0.70                 # capital height / font size (Montserrat ExtraBold)
CAP_TOP = 0.138            # from a line's `top` to the top of its capitals, in font sizes (measured: 18/128 and 30/222)
STROKE = {'lead': 8.5, 'key': 12.0}     # the outline past the letters (WebkitTextStroke 17 px and 24 px, half of it outside)
KEY_GAP = 10               # ThumbText: the key line's box starts at top + leadSize + 10
KEY_SPACING = -4           # ThumbText: letterSpacing on the key line
MAX_LINE = 0.93 * W        # a line wider than this crowds the tile's edges (ThumbText has 24 px each side)
KEY_MAX = 250              # the key line's largest font size (the first thumbnails used 230 to 250)
HEAD_MAX = 0.50            # the head's width as a share of the picture, at most (0.56 with no words)
HEAD_MIN = 0.37            # under this the face is not read at a glance on the smallest measured tile (1.2 degrees)
HEAD_FLOOR = 0.34
GAP = 26                   # px between the words' outline and the top of the hair or hat that the planner leaves
TOUCH = 12                 # px: under this the words sit on the hair or hat (measured in the finished picture: faces.crown_top)
HAND = 0.6                 # a hand's size in head half-widths (this rig: a hand is about a quarter of the head's width; our guess)
DOTS_END = 350             # px: the menu dots and the New badge of a tile end above this line of the 1080 x 1920 picture
SMALL_MID = set('is it a an the of in to at got was are do did we he i you for on my his her be as so'.split())
SMALL_MID_NOTE = 'a small middle word goes up to the lead line: WHO IS / FOURTH?'


def title_top():
    """where the phone search tile's title starts, in px of the 1080 x 1920 picture (surfaces.py is the one source)"""
    s = SF.by_id('shelf')
    return SF.from_tile(s, next(o for o in s['over'] if o['what'] == 'title')['box'])[1] * H


def top_cuts():
    """(y where the common 2:3 tile starts to show the picture, y where the big search card does), px of 1080 x 1920"""
    ys = sorted(SF.picture_rect(s)[1][1] * H for s in SF.thumb_surfaces())
    return ys[len(ys) // 2], ys[-1]


def cap_need(level='word_glance', heavy=False):
    """the capital height, in px of a 1080-wide picture, that reaches a reading level on every tile (or every heavy one)"""
    need = 0.0
    for s in SF.thumb_surfaces():
        if heavy and s['weight'] < 0.15: continue
        _, _, pw = SF.picture_rect(s); pic_mm = s['tile_w'] * pw * SF.mm_per_unit(s)
        mm = 2 * SF.VIEW_MM[s['device']] * math.tan(math.radians(SF.READ[level]) / 2)
        need = max(need, mm / pic_mm * W)
    return need


def split_words(text):
    """ThumbText has a white lead line and a big yellow key line. -> (lead, key). 'A / B' forces the split; a full stop or
    question mark inside splits there; of three words a small middle word goes up with the lead (WHO IS / FOURTH?)."""
    text = ' '.join((text or '').upper().split())
    if not text: return '', ''
    if '/' in text:
        a, b = [p.strip() for p in text.split('/', 1)]
        return a, b
    ws = text.split(' ')
    if len(ws) == 1: return '', ws[0]
    for i, w in enumerate(ws[:-1]):
        if w[-1] in '.?!': return ' '.join(ws[:i + 1]), ' '.join(ws[i + 1:])
    if len(ws) == 2: return ws[0], ws[1]
    if len(ws) == 3 and ws[1].lower().strip("'’") in SMALL_MID: return ' '.join(ws[:2]), ws[2]
    return ws[0], ' '.join(ws[1:])


_FONT = {}


def text_width(text, size, key=False):
    """the width of a line of ThumbText in px (no outline)"""
    from PIL import Image, ImageDraw
    from . import mock as MK
    d = _FONT.get('d') or ImageDraw.Draw(Image.new('L', (8, 8))); _FONT['d'] = d
    return d.textlength(text, font=MK.font(size, 'thumb')) + (KEY_SPACING * len(text) if key else 0)


def widest(text, key=False, limit=MAX_LINE, start=KEY_MAX):
    """the largest font size at which the line still fits the width"""
    if not text: return 0.0
    size = float(start)
    while size > 40 and text_width(text, size, key) > limit: size -= 2
    return size


def word_lines(words, top, lead_size, key_size):
    """the lines of ThumbText as the check will find them: [{'text', 'role', 'box' (x, y, w, h) = the capitals, 'cap', 'size'}]
    and the lowest px of the outline"""
    lead, key = split_words(words); out = []; kt = top + (lead_size if lead else 0) + KEY_GAP
    if lead:
        w = text_width(lead, lead_size)
        out.append({'text': lead, 'role': 'lead', 'colour': 'white', 'box': ((W - w) / 2, top + CAP_TOP * lead_size, w, CAP * lead_size), 'cap': CAP * lead_size, 'size': lead_size})
    if key:
        w = text_width(key, key_size, True)
        out.append({'text': key, 'role': 'key', 'colour': 'yellow', 'box': ((W - w) / 2, kt + CAP_TOP * key_size, w, CAP * key_size), 'cap': CAP * key_size, 'size': key_size})
    bottom = max((L['box'][1] + L['box'][3] + STROKE[L['role']] for L in out), default=top)
    return out, bottom


def thumbtext(words, P):
    """the line of scene code for these words in this layout"""
    lead, key = split_words(words)
    if not key: return '(no words)'
    q = lambda s: s.replace('"', '\\"')
    return f'<ThumbText lead="{q(lead)}" keyWord="{q(key)}" leadSize={{{int(round(P["lead_size"])) if lead else 0}}} keySize={{{int(round(P["key_size"]))}}} top={{{int(round(P["top"]))}}} />'


def fit_words(words, clear, bottom, key_floor_cap, lead_floor_cap):
    """the largest ThumbText that starts its outline at `clear` and ends above `bottom`. -> (top, lead size, key size) or
    None when the key line cannot keep `key_floor_cap` (or the lead `lead_floor_cap`) there"""
    lead, key = split_words(words)
    kmax = widest(key, True); lmax = widest(lead, False, start=200) if lead else 0.0
    ks = kmax
    while ks >= 60:
        ls = min(lmax, max(min(156.0, 0.95 * ks), 0.72 * ks)) if lead else 0.0        # 156 = capitals 109 px: a glance on every tile
        top = clear + (STROKE['lead'] - CAP_TOP * ls if lead else STROKE['key'] - KEY_GAP - CAP_TOP * ks)
        _, low = word_lines(words, top, ls, ks)
        if low <= bottom:
            ok_key = CAP * ks >= min(key_floor_cap, CAP * kmax) - 0.5
            ok_lead = (not lead) or CAP * ls >= min(lead_floor_cap, CAP * lmax, 0.95 * CAP * ks) - 0.5
            return (top, ls, ks) if (ok_key and ok_lead) else None
        ks -= 2
    return None


# ------------------------------------------------------------------------------------------------------- the shared judge
def judge(face, lines, hands=(), keep=()):
    """THE RULES OF PLACE AND SIZE, the same for a finished picture (--check measures it) and for a plan (the planner
    proposes it). face = {'cx','cy','rx','ry'} or None, with 'hat_top' = the y of the top of its hair or hat when that is
    known (planned, or measured in the picture); lines = [{'box': (x, y, w, h), 'cap'}]; hands = [{'box', 'what'}]
    found or planned; keep = [{'box', 'what'}] the things the builder named as carrying the story. All in px of 1080 x 1920.
    -> (rows [(level, code, message)], reads {surface id: what reads there})"""
    rows = []; add = lambda lvl, code, msg: rows.append((lvl, code, msg))
    head_share = 2 * face['rx'] / W if face else None
    if face is not None and lines:                                       # K5 the words and the face
        hb = (face['cx'] - face['rx'], face['cy'] - face['ry'], face['cx'] + face['rx'], face['cy'] + face['ry']); worst = 0.0
        for L in lines:
            x, y, w, h = L['box']; iw = min(hb[2], x + w) - max(hb[0], x); ih = min(hb[3], y + h) - max(hb[1], y)
            if iw > 0 and ih > 0: worst = max(worst, iw * ih / (w * h))
        gap = None                                                          # the words and the top of the hair or hat
        above = [L for L in lines if L['box'][1] + L['box'][3] < face['cy'] - 0.5 * face['rx']]
        if face.get('hat_top') is not None and above:
            low = max(L['box'][1] + L['box'][3] + STROKE.get(L.get('role'), 0.08 * L['cap']) for L in above); gap = face['hat_top'] - low
        if worst > 0.10: add('FAIL', 'K5', f'the words lie over the face ({worst * 100:.0f} % of a line)')
        elif worst > 0.0: add('WARN', 'K5', 'the words touch the head: move them up or the head down')
        elif gap is not None and gap < TOUCH:
            add('WARN', 'K5', f"the words sit on the top of the hair or hat (it starts at y {face['hat_top']:.0f}, the words' outline ends at y {low:.0f}; the plan leaves {GAP} px between them): lower the head or lift the words by {GAP - gap:.0f} px")
        else: add('PASS', 'K5', 'the words are clear of the face' + (f', and {gap:.0f} px above its hair or hat' if gap is not None else ''))
    elif lines:
        mid = [L for L in lines if 0.36 * H < L['box'][1] + L['box'][3] / 2 < 0.76 * H]
        if mid: add('FAIL', 'K5', 'words stand in the middle of the picture, where the face belongs, and no open eyes were found there: they lie over the face (the standard puts the words in the top third)')
    sm = SF.safe_middle(W, H); out_of = []                               # K6a YouTube's safe middle
    if face is not None and SF.overlap_share([face['cx'] - face['rx'], face['cy'] - face['ry'], face['cx'] + face['rx'], face['cy'] + face['ry']], sm) < 0.98: out_of.append('the face')
    if any(SF.overlap_share([L['box'][0], L['box'][1], L['box'][0] + L['box'][2], L['box'][1] + L['box'][3]], sm) < 0.98 for L in lines): out_of.append('words')
    where = f"(on 1080 x 1920: x {sm[0]:.0f} to {sm[2]:.0f}, y {sm[1]:.0f} to {sm[3]:.0f})"
    if out_of: add('WARN', 'K6a', f"{' and '.join(out_of)} reach outside YouTube's safe middle {where}")
    else: add('PASS', 'K6a', f"face and words are inside YouTube's safe middle {where}")
    caps = [L['cap'] / W for L in lines]; reads = {}; low_hands = {}     # K6 to K8, surface by surface
    worst_face = worst_words = 'reads'; order = {'reads': 0, 'small': 1, 'lost': 2}
    share = lambda b: [b[0] / W, b[1] / H, b[2] / W, b[3] / H]
    for s in SF.thumb_surfaces():
        r = SF.read_on(s, head_share, caps); heavy = s['weight'] >= 0.15; trouble = []; soft = []
        if face is not None:
            hb = SF.to_tile(s, share([face['cx'] - face['rx'], face['cy'] - face['ry'], face['cx'] + face['rx'], face['cy'] + face['ry']]))
            if SF.inside_share(hb) < 0.95: trouble.append('the head is cut by the crop')
            for what, ov in SF.covers(s, hb)[0]:
                if ov > 0.15: trouble.append('the head is under the ' + what)
        for L in lines:
            x, y, w, h = L['box']; lb = SF.to_tile(s, share([x, y, x + w, y + h]))
            if SF.inside_share(lb) < 0.97: trouble.append('words are cut by the crop')
            hide, may = SF.covers(s, lb)
            for what, ov in hide: trouble.append('words are under the ' + what)
            for what in may: soft.append(('the ' if what == 'menu dots' else 'on a new upload the ') + what + (' sit' if what == 'menu dots' else ' sits') + ' on the words')
        for x in dict.fromkeys(soft): add('WARN', 'K6', f"{s['name']}: {x}")
        trouble = list(dict.fromkeys(trouble)); r['trouble'] = '; '.join(trouble)
        if trouble: add('FAIL' if heavy else 'WARN', 'K6', f"{s['name']}: " + '; '.join(trouble))
        for k in keep:                                                   # what the builder named: it must be seen
            kb = SF.to_tile(s, share(k['box'])); gone = []
            if SF.inside_share(kb) < 0.90: gone.append('cut by the crop')
            gone += ['under the ' + what for what, ov in SF.covers(s, kb)[0] if ov > 0.25]
            if gone: add('FAIL' if heavy else 'WARN', 'K6k', f"{s['name']}: {k.get('what') or 'the named thing'} is " + ' and '.join(dict.fromkeys(gone)))
        for n, hnd in enumerate(hands):                                  # a hand found by its colour: a warning, never a FAIL; one row a hand, after the surfaces
            under = [what for what, ov in SF.covers(s, SF.to_tile(s, share(hnd['box'])))[0] if ov > 0.35]
            if under: low_hands.setdefault(n, []).append(f"the {under[0]} on \"{s['name'].split(':')[0].split(' (')[0]}\"")
        if r.get('face') == 'lost': add('FAIL' if heavy else 'WARN', 'K7', f"{s['name']}: the face is {r['head_deg']:.2f}° wide at the eye ({r['head_mm']:.1f} mm): the eyes are lost (0.8° is the floor)")
        elif r.get('face') == 'small': add('WARN', 'K7', f"{s['name']}: the face is {r['head_deg']:.2f}° wide ({r['head_mm']:.1f} mm): seen, not read at a glance (1.2°)")
        if lines:
            cd, cm = r['caps_deg'], r['caps_mm']; big = max(range(len(cd)), key=lambda n: cd[n]); low = min(range(len(cd)), key=lambda n: cd[n]); RD = SF.READ
            nm = lambda n: f"line {n + 1} of {len(cd)}" + (' (the biggest)' if n == big and len(cd) > 1 else ' (the smallest)' if len(cd) > 1 else '')
            deg = lambda v: f'{v:.2f}' if min(abs(v - RD['word_fail']), abs(v - RD['word_glance'])) > 0.005 else f'{v:.3f}'      # near a limit: one more digit
            if cd[low] < RD['word_fail']: add('FAIL' if heavy else 'WARN', 'K8', f"{s['name']}: {nm(low)} has capitals {deg(cd[low])} degrees high ({cm[low]:.1f} mm): under {RD['word_fail']} it cannot be read without stopping")
            elif cd[big] < RD['word_glance']: add('FAIL' if heavy else 'WARN', 'K8', f"{s['name']}: {nm(big)} has capitals {deg(cd[big])} degrees high ({cm[big]:.1f} mm): under {RD['word_glance']} no line is read at a glance")
            elif cd[low] < RD['word_glance']: add('WARN', 'K8', f"{s['name']}: {nm(low)} has capitals {deg(cd[low])} degrees high ({cm[low]:.1f} mm): readable, but not at a glance ({RD['word_glance']})")
        if r.get('face') and order[r['face']] > order[worst_face]: worst_face = r['face']
        if r.get('words') and order[r['words']] > order[worst_words]: worst_words = r['words']
        reads[s['id']] = r
    for n, where in low_hands.items():
        b = hands[n]['box']
        add('WARN', 'K6h', f"{hands[n].get('what') or 'a hand'} (x {b[0]:.0f} to {b[2]:.0f}, y {b[1]:.0f} to {b[3]:.0f}) lies under {'; '.join(dict.fromkeys(where))}: if it carries the story, lift it or make the head smaller")
    if not any(c == 'K6' for _, c, _ in rows): add('PASS', 'K6', 'nothing is cut or covered on any surface')
    if face is not None and worst_face == 'reads': add('PASS', 'K7', 'the face reads at a glance on every surface')
    if lines and worst_words == 'reads': add('PASS', 'K8', 'the words read at a glance on every surface')
    return rows, reads


# ------------------------------------------------------------------------------------------------------------ the planner
TIERS = [  # (words start clear of, key capitals at least, lead capitals at least, plain words for the page)
    ('card', 140, 109, 'the words start below every tile\'s top cut; both lines read at a glance on every measured tile'),
    ('card', 132, 109, 'the same, with the key word a little smaller'),
    ('card', 109, 97, 'the key word is at its glance floor on the smallest tile; the lead line is under it there'),
    ('tile', 132, 109, 'the words start inside the common tile, but the big search card cuts their top'),
    ('tile', 71, 58, 'the words only reach reading size on the main tiles'),
]


def soft_cover(rows):
    """does the phone's own furniture (the menu dots, the New badge) sit on the words?"""
    return any(lv == 'WARN' and code == 'K6' and ' on the words' in msg for lv, code, msg in rows)


def plan(up, words='', points=(), wide=(-1.0, 1.0), head_max=None, soft=(), from_tile=False):
    """the layout for one head and its words, in px of the 1080 x 1920 thumbnail.
    up     = how far the top of the hair or hat is above the head's centre, in head half-widths (a bare head about 1.5)
    points = [(dx, dy)] what must stay above the search tile's title, in half-widths from the head's centre (a finger at the lips)
    soft   = [(dx, dy)] the same, kept only when it costs little (a hand at the chest): else it is listed in 'dropped'
    wide   = (leftmost, rightmost) of what must stay inside the picture, in half-widths from the head's centre
    from_tile = let the words start inside the common tile (y 215) and not below the big search card's top cut (y 269):
             a bigger head under a tall hat, and the phone website's big search card then cuts the first line (a WARN)
    -> {'share','rx','hx','hy','top','lead_size','key_size','lines','words','asked','fits','tier','why','rows','reads',
        'fails','warns','hat_top','words_bottom','title_y','dropped','up','points','wide'}"""
    if soft:
        A = plan(up, words, tuple(points) + tuple(soft), wide, head_max, (), from_tile); B = plan(up, words, points, wide, head_max, (), from_tile)
        if A['fits'] == B['fits'] and A['tier'] <= B['tier'] and A['share'] >= B['share'] - 0.04: return A
        B['dropped'] = list(soft); return B
    tile_y, card_y = top_cuts(); ty = title_top()
    clear = {'card': card_y + 3, 'tile': tile_y + 0.04 * (H - 2 * tile_y)}          # 'tile': a 4 % margin inside the common tile's top edge
    smax = head_max or (HEAD_MAX if words else 0.56)

    def lowest(rx):                         # the head may sit this low: its box 10 % under the title at most (the check fails at 15 %;
        return min([ty - 0.80 * rx] + [ty - (dy + HAND / 2 - 0.25 * HAND) * rx for _, dy in points])      # the finder may see the head 8 % wider); a hand a quarter under it at most

    def room(rx): return (wide[1] - wide[0]) * rx <= W - 80          # the head and what belongs to it fit side by side

    def finish(s, hy, top, ls, ks, tier, why, fits=True):
        rx = s * W / 2; lines, low = word_lines(words, top, ls, ks) if (words and fits) else ([], 0)
        hx = W / 2                           # centred, unless something beside the head must stay in the picture
        if wide[0] * rx + hx < 40: hx = 40 - wide[0] * rx
        if wide[1] * rx + hx > W - 40: hx = W - 40 - wide[1] * rx
        hx = max(rx + 30, min(W - rx - 30, hx))
        face = {'cx': hx, 'cy': hy, 'rx': rx, 'ry': rx, 'hat_top': hy - up * rx}
        hands = [{'box': (hx + (dx - HAND / 2) * rx, hy + (dy - HAND / 2) * rx, hx + (dx + HAND / 2) * rx, hy + (dy + HAND / 2) * rx), 'what': 'the hand'} for dx, dy in points]
        rows, reads = judge(face, lines, hands)
        return {'share': s, 'rx': rx, 'hx': hx, 'hy': hy, 'top': top, 'lead_size': ls, 'key_size': ks, 'lines': lines, 'words': words if fits else '', 'asked': words, 'fits': fits,
                'tier': tier, 'why': why, 'rows': rows, 'reads': reads, 'fails': sum(r[0] == 'FAIL' for r in rows), 'warns': sum(r[0] == 'WARN' for r in rows),
                'hat_top': hy - up * rx, 'words_bottom': low, 'title_y': ty, 'dropped': [], 'up': up, 'points': list(points), 'wide': tuple(wide)}

    shares = [round(smax - 0.01 * i, 2) for i in range(int(round((smax - HEAD_FLOOR) * 100)) + 1)]
    if not words:
        for s in shares:
            rx = s * W / 2; hi = lowest(rx); lo = clear['card'] + up * rx
            if lo <= hi and room(rx): return finish(s, (lo + hi) / 2 if hi - lo < 240 else lo + 120, 0, 0, 0, 0, 'no words: the head as big as the tile and the title allow')
        rx = HEAD_FLOOR * W / 2
        return finish(HEAD_FLOOR, lowest(rx), 0, 0, 0, 9, 'this head with its hat does not fit between the tile\'s top and the title, even small')

    def attempt(c, kcap, lcap, n, why):
        for s in shares:
            if s < HEAD_MIN and n < len(TIERS): break
            rx = s * W / 2; hi = lowest(rx)
            if not room(rx): continue
            got = fit_words(words, c, hi - up * rx - GAP, kcap, lcap)
            if got:
                top, ls, ks = got; _, low = word_lines(words, top, ls, ks)
                hy = min(hi, max(low + 40 + up * rx, c + up * rx))                  # tight under the words when there is room to spare
                return finish(s, hy, top, ls, ks, n, why)
        return None

    for n, (where, kcap, lcap, why) in enumerate(TIERS, 1):
        if from_tile and where != 'tile': continue
        A = attempt(clear[where], kcap, lcap, n, why)
        if A is None: continue
        if soft_cover(A['rows']):           # the menu dots or the New badge sit on a wide line: start below them when that costs little
            B = attempt(max(clear[where], DOTS_END), kcap, lcap, n, why + '; they start below the menu dots')
            if B is not None and not soft_cover(B['rows']) and B['share'] >= A['share'] - 0.04: return B
        return A
    out = plan(up, '', points, wide, head_max); out.update({'asked': words, 'fits': False, 'tier': 9, 'why': 'these words do not fit above this head at a size that reads: fewer letters, or no words'})
    return out


def frame_crop(person, P, fw=W, fh=H, hat_top=None, others=()):
    """the 9:16 crop of the video frame that puts this head where the plan wants it (it may run past the frame: the mock
    fills that in, the builder draws real set there). hat_top = the top of the hair or hat in frame px; others = everyone
    in the frame, so the crop is slid sideways until no other head is cut in half by its edge.
    -> {'x0','y0','cw','ch','k','zoom','share','fill' (share of the part the tiles show that lies outside the frame),
        'half' (other heads still cut by the edge), 'head': {cx, cy, rx, top, bottom} in the 1080 x 1920 picture}"""
    rx = max(4.0, person['rx']); k = P['rx'] / rx; cw = W / k; ch = H / k
    x0 = person['cx'] - P['hx'] / k; y0 = person['cy'] - P['hy'] / k
    safe = SF.safe_middle(W, H)

    def whole(x):                            # the main head stays whole, 30 px inside the picture
        hx = (person['cx'] - x) * k
        return rx * k + 30 <= hx <= W - rx * k - 30

    def halves(x):
        n = 0
        for q in others:
            if q is person or q.get('back') or q['rx'] < 0.3 * rx: continue
            if (q['cy'] + q['rx'] - y0) * k < safe[1] or (q['cy'] - q['rx'] - y0) * k > safe[3]: continue      # the tiles do not show it
            a, b = (q['cx'] - q['rx'] - x) * k, (q['cx'] + q['rx'] - x) * k
            if 0.08 < (min(W, b) - max(0.0, a)) / max(1e-6, b - a) < 0.92: n += 1
        return n

    if cw <= fw:                             # slide sideways into the frame when the head may stay near the middle
        x1 = max(0.0, min(fw - cw, x0))
        if abs((person['cx'] - x1) * k - W / 2) <= 0.14 * W and whole(x1): x0 = x1
    tries = [x0 + d / k for d in (0, 60, -60, 120, -120, 180, -180) if whole(x0 + d / k)] or [x0]
    x0 = min(tries, key=lambda x: (halves(x), abs(x - x0)))
    hx = (person['cx'] - x0) * k; hy = (person['cy'] - y0) * k
    sy0, sy1 = y0 + safe[1] / k, y0 + safe[3] / k                                 # the part the tiles show, in the frame
    shown = max(0.0, min(fw, x0 + cw) - max(0.0, x0)) * max(0.0, min(fh, sy1) - max(0.0, sy0))
    top = hat_top if hat_top is not None else person['top']
    return {'x0': x0, 'y0': y0, 'cw': cw, 'ch': ch, 'k': k, 'zoom': fw / cw, 'share': P['share'], 'pad_top': max(0.0, -y0),
            'fill': 1 - shown / max(1e-6, cw * (sy1 - sy0)), 'half': halves(x0),
            'head': {'cx': hx, 'cy': hy, 'rx': rx * k, 'top': (top - y0) * k, 'bottom': (person['bottom'] - y0) * k}}
