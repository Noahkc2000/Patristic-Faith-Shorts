#!/usr/bin/env python
"""Build the owner's DECISION PICTURES for the looks of the worlds task (second pass, 2026-12-24).

One tall picture per look, in the same paper look as docs/decisions/ (the people session's sheets): the frame as it is
today, the same frame with the switch on, the changed part enlarged, and three short texts (what it does, my advice,
the risk). The stills come from three QA compositions of mine (render them under the render lock):

    GL=angle node tools/stills.mjs WorldsDecisionShots out/toptier/worlds/shots 0,1,2,3 1
    GL=angle node tools/stills.mjs WorldsUpgradeSheet  out/toptier/worlds/sheet 0,1,2,3,4,5,6,7,8,9,10,11,12,13 1
    GL=angle node tools/stills.mjs WorldsLampSheet     out/toptier/worlds/lamp  0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17 1

then (no render, no lock):

    python docs/research/TOPTIER_2026-12/05_make_decision_pics.py                      # every picture -> out/decisions/
    python docs/research/TOPTIER_2026-12/05_make_decision_pics.py --only W1            # one picture
    python docs/research/TOPTIER_2026-12/05_make_decision_pics.py --shots DIR --sheet DIR --lamp DIR   # other still folders
    python docs/research/TOPTIER_2026-12/05_make_decision_pics.py --self-test          # the layout, with made-up pictures

Pictures under out/ are never committed: this script and the page 05_DECISIONS_WORLDS.md are.

W3 AND W4 ARE NOT "NOTHING BUT THE SWITCH" (the independent check of 2026-12-24): in their right-hand pictures the people
are dimmed more as well, and each sheet says so. The main still of W3 is lamp page 1 with the people dimmed three quarters
of the way. This script READS the far man's face in that still, so the words on the sheet always fit the still that is on
disk: the first still (people dimmed all the way, the far face muddy) gets words that say so and ask for it to be made
again; a still that is neither is refused.
"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
DIRS = {'shots': os.path.join(ROOT, 'out', 'toptier', 'worlds', 'shots'),
        'sheet': os.path.join(ROOT, 'out', 'toptier', 'worlds', 'sheet'),
        'lamp': os.path.join(ROOT, 'out', 'toptier', 'worlds', 'lamp')}
NAMES = {'shots': 'WorldsDecisionShots', 'sheet': 'WorldsUpgradeSheet', 'lamp': 'WorldsLampSheet'}
OUT = os.path.join(ROOT, 'out', 'decisions')

PAPER, INK, GREY, GREEN = (239, 227, 200), (27, 22, 17), (92, 84, 74), (31, 90, 50)
W, M, GAP, BAR = 1640, 28, 18, 40


def font(size, bold=True):
    for name in (['segoeuib.ttf', 'arialbd.ttf'] if bold else ['segoeui.ttf', 'arial.ttf']):
        p = os.path.join('C:/Windows/Fonts', name)
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def wrap(draw, text, f, width):
    lines, cur = [], ''
    for word in text.split():
        t = (cur + ' ' + word).strip()
        if draw.textlength(t, font=f) <= width or not cur:
            cur = t
        else:
            lines.append(cur); cur = word
    if cur: lines.append(cur)
    return lines


def still(ref, loader=None):
    kind, n = ref
    if loader: return loader(kind, n)
    return Image.open(os.path.join(DIRS[kind], '%s-%04d.png' % (NAMES[kind], n))).convert('RGB')


def panel(im, label, width, colour, crop=None):
    """a picture (or a part of it) under a coloured label bar, scaled to `width`"""
    if crop: im = im.crop(crop)
    h = round(im.height * width / im.width)
    im = im.resize((width, h), Image.LANCZOS)
    out = Image.new('RGB', (width, h + BAR), colour)
    d = ImageDraw.Draw(out)
    f = font(25)
    while d.textlength(label, font=f) > width - 16 and f.size > 14: f = font(f.size - 1)
    d.text((8, (BAR - f.size) // 2 - 3), label, font=f, fill=(255, 255, 255))
    out.paste(im, (0, BAR))
    ImageDraw.Draw(out).rectangle([0, BAR, width - 1, h + BAR - 1], outline=INK, width=2)
    return out


def row(panels):
    h = max(p.height for p in panels)
    w = sum(p.width for p in panels) + GAP * (len(panels) - 1)
    out = Image.new('RGB', (w, h), PAPER)
    x = 0
    for p in panels:
        out.paste(p, (x, 0)); x += p.width + GAP
    return out


def title_font(draw, text):
    """the biggest title size (46 down to 26) at which the whole title fits the sheet: a title is never cut off"""
    f = font(46)
    while draw.textlength(text, font=f) > W - 2 * M and f.size > 26: f = font(f.size - 1)
    return f


# W3: which still of lamp page 1 is on disk? The far man's face (11 x 11 pixels round this point of the 1080 x 1920 still) is
# 59 % bright today (page 0), 47 % with the people dimmed three quarters of the way and 37 % with them dimmed all the way.
W3_FACE, W3_WANT, W3_ALL_THE_WAY, W3_TOL = (903, 763), 47.1, 37.3, 3.0


def face_bright(im, at=W3_FACE):
    """brightness of a skin patch, 0 to 100 (the brightest of its three mean colour values)"""
    x, y = at
    px = [im.getpixel((i, j)) for i in range(x - 5, x + 6) for j in range(y - 5, y + 6)]
    return max(sum(q[k] for q in px) / len(px) for k in range(3)) / 255 * 100


def w3_people(im):
    """'three quarters' (the still the page asks for), 'all' (the first still: the far face is muddy) or None (a still this script does not know)"""
    v = face_bright(im)
    return 'three quarters' if abs(v - W3_WANT) <= W3_TOL else 'all' if abs(v - W3_ALL_THE_WAY) <= W3_TOL else None


def build(spec, loader=None):
    """spec: {title, sub, rows: [{head?, items: [(ref, label, 'today' | 'with', crop?)], width?}], what, advice, risk}"""
    parts = []
    scratch = ImageDraw.Draw(Image.new('RGB', (W, 10)))
    ft, fs, fh, fb = title_font(scratch, spec['title']), font(26, False), font(28), font(29, False)
    for r in spec['rows']:
        n = len(r['items'])
        width = r.get('width') or (W - 2 * M - GAP * (n - 1)) // n
        parts.append(('head', r.get('head')))
        parts.append(('img', row([panel(still(ref, loader), label, width, GREY if kind == 'today' else GREEN, crop) for ref, label, kind, *rest in r['items'] for crop in [rest[0] if rest else None]])))
    texts = [('WHAT IT DOES: ' + spec['what']), ('MY ADVICE: ' + spec['advice']), ('THE RISK: ' + spec['risk'])]
    sub = wrap(scratch, spec['sub'], fs, W - 2 * M)
    height = M + ft.size + 14 + len(sub) * (fs.size + 8) + 10
    for kind, v in parts:
        height += (fh.size + 16 if v else 0) if kind == 'head' else v.height + GAP
    wrapped = [wrap(scratch, t, fb, W - 2 * M) for t in texts]
    height += sum(len(w) * (fb.size + 10) + 22 for w in wrapped) + M
    out = Image.new('RGB', (W, height), PAPER)
    d = ImageDraw.Draw(out)
    y = M
    d.text((M, y), spec['title'], font=ft, fill=INK); y += ft.size + 14
    for line in sub:
        d.text((M, y), line, font=fs, fill=GREY); y += fs.size + 8
    y += 10
    for kind, v in parts:
        if kind == 'head':
            if v: d.text((M, y), v, font=fh, fill=INK); y += fh.size + 16
        else:
            out.paste(v, ((W - v.width) // 2, y)); y += v.height + GAP
    for lines in wrapped:
        for line in lines:
            d.text((M, y), line, font=fb, fill=INK); y += fb.size + 10
        y += 22
    return out


# ----------------------------------------------------------------------------------------------- the pictures
# crops are (left, top, right, bottom) in the 1080 x 1920 still
SHEETS = {
    'W1': dict(file='W1_shadows.jpg', title='W1. NEW: a shadow in the shape of the person',
               sub='Nicholas, 17.0 s: the lane at night, as published and with the switch. Nothing but the switch is changed.',
               rows=[dict(items=[(('shots', 0), 'TODAY (as published): a soft oval under him', 'today'), (('shots', 1), 'WITH THE SWITCH: the moon throws his own shape', 'with')], width=560),
                     dict(head='The same two frames, enlarged', items=[(('shots', 0), 'TODAY', 'today', (330, 1150, 1080, 1650)), (('shots', 1), 'WITH', 'with', (330, 1150, 1080, 1650))]),
                     dict(head='Nicholas, 18.5 s: the father at his door by day. His shadow now climbs the house wall',
                          items=[(('shots', 2), 'TODAY (as published)', 'today', (0, 440, 1080, 1440)), (('shots', 3), 'WITH', 'with', (0, 440, 1080, 1440))]),
                     dict(head='Test page: a man standing, kneeling, sitting and lying each throw their own shape',
                          items=[(('sheet', 12), 'standing, kneeling', 'with', (0, 520, 1080, 1500)), (('sheet', 13), 'sitting, lying', 'with', (0, 520, 1080, 1500))])],
               what='Today every person on a 3D set has the same soft oval under the feet. With the switch each person throws a shadow with a head, '
                    'shoulders and a body, across the floor and up a wall, the way the buildings round them already do. A person who kneels, sits or '
                    'lies throws that shape.',
               advice='YES. It is the clearest sign that a person really stands in the place, and it costs nothing when a shot is planned.',
               risk='It works near the middle of a set (about 14 metres each way). On a very big set people far from the middle keep the oval. '
                    'A long shadow can fall across a face or a caption if the sun is low, so low-sun shots need a look. Only new videos use it.'),
    'W2': dict(file='W2_air.jpg', title='W2. NEW: deeper air (far people sit in the haze of their street)',
               sub='A test page, because the fog of a finished shot cannot be changed from outside. A street in Jerusalem, golden hour. Nothing but the switch is changed.',
               rows=[dict(items=[(('sheet', 8), 'TODAY: far people as crisp and dark as near ones', 'today'), (('sheet', 9), 'WITH THE SWITCH: each takes the haze of the wall beside them', 'with')], width=560),
                     dict(head='The far end of the street, enlarged', items=[(('sheet', 8), 'TODAY', 'today', (240, 1080, 840, 1520)), (('sheet', 9), 'WITH', 'with', (240, 1080, 840, 1520))]),
                     dict(head='A short lane at dusk: here the air itself is moved, so the far wall steps back too',
                          items=[(('sheet', 6), 'TODAY', 'today', (0, 380, 1080, 1380)), (('sheet', 7), 'WITH', 'with', (0, 380, 1080, 1380))])],
               what='Far walls already fade into the haze. Far PEOPLE did not: someone thirty metres away was drawn as dark and sharp as someone '
                    'beside the camera, so the eye could not tell who was near. With the switch a person behind the main person takes the same '
                    'share of haze as the wall they stand at. The main person and everyone nearer are not touched.',
               advice='YES. It is a small change that makes a street read as deep, and it never touches the person the shot is about.',
               risk='Small. A far person the story is about would fade too, so the shot marks that person to keep full colour. The fade stops at 35 %.'),
    'W3': dict(file='W3_lamp.jpg', title='W3. NEW: a lamp that lights the room (rooms with plain walls)',
               sub='A test page: a plain room at night with one oil lamp. On the right the switch is on, and the people are dimmed more as well '
                   '(45 % of the way today, 75 % in the lamp room).',
               rows=[dict(items=[(('lamp', 0), 'TODAY: the whole room is evenly lit', 'today'), (('lamp', 1), 'WITH THE SWITCH: the light comes from the flame', 'with')], width=560),
                     dict(head='With the shadow switch as well: the shadows fall on the floor only, and run together into one band',
                          items=[(('lamp', 1), 'the lamp alone', 'with', (0, 300, 1080, 1400)), (('lamp', 7), 'the lamp and shaped shadows', 'with', (0, 300, 1080, 1400))]),
                     dict(head='NOT for our nine ready-made places: their painted walls show a real flame in flat steps (they get look W4)',
                          items=[(('lamp', 4), 'a painted room today', 'today', (0, 300, 1080, 1400)), (('lamp', 5), 'the same with a real flame: rings', 'with', (0, 300, 1080, 1400))])],
               what='Today a room at night is lit evenly, and only the people know where the lamp is. With the switch the wall and the floor are '
                    'bright beside the flame and fall away into the corners, and the people are lit by the same flame. The people are dimmed '
                    'three quarters of the way, so faces are darker than today: the far man goes from 59 to 47 % brightness. His skin keeps its colour.',
               advice='YES for rooms built from plain walls (as in Nicholas and the furnace). The nine ready-made places have painted walls: '
                      'for them see W4.',
               risk='A dark room is harder to read on a phone, so the corners keep a low glow and the people are not dimmed all the way (at the '
                    'full amount the far face fell to 37 % and looked muddy). People who stand close together throw one joined shadow, and a '
                    'person right beside the flame a very big one. On painted walls a real flame draws rings, so it is not used there.'),
    'W4': dict(file='W4_room_shade.jpg', title='W4. NEW: a lamp-lit room goes dark away from its lamps (the ready-made places)',
               sub='The Upper Room at lamp hour, one of our nine ready-made places. On the right the switch is on, and the people are dimmed more '
                   'as well: by the same amount as the room (here all the way; today 45 % of the way).',
               rows=[dict(items=[(('lamp', 10), 'TODAY: every wall evenly bright', 'today'), (('lamp', 11), 'WITH THE SWITCH: bright by the lamps, dark away from them', 'with')], width=560),
                     dict(head='The room at Nazareth with its one lamp', items=[(('lamp', 12), 'TODAY', 'today', (0, 300, 1080, 1560)), (('lamp', 13), 'WITH', 'with', (0, 300, 1080, 1560))]),
                     dict(head='The door on the night: the room goes dark, the night outside is left as it is',
                          items=[(('lamp', 16), 'TODAY', 'today', (0, 330, 1080, 1590)), (('lamp', 17), 'WITH', 'with', (0, 330, 1080, 1590))]),
                     dict(head='The cave at Bethlehem has one small lamp, so the change is kept gentle there',
                          items=[(('lamp', 14), 'TODAY', 'today', (0, 520, 1080, 1560)), (('lamp', 15), 'WITH', 'with', (0, 520, 1080, 1560))])],
               what='Today a ready-made room at night is drawn evenly bright with a small warm pool painted near each lamp, and the people '
                    'are dimmed by hand. With the switch the walls and the floor are bright beside each lamp and fall away into a warm '
                    'darkness, by the very rule that already dims the people. A wall and the person in front of it always agree: the people '
                    'take the room\'s own amount by themselves (all the way in the Upper Room, 60 % at Nazareth, 50 % in the cave).',
               advice='YES for the Upper Room and the room at Nazareth: they read as night at once. In the cave it is gentle on purpose.',
               risk='A dark room is harder to read on a phone, so each place keeps a floor of brightness and a shot can ask for less. Faces '
                    'get darker with the room (the man in the Upper Room goes from 65 to 50 % brightness); the skin keeps its colour. It is '
                    'a darkness laid over the picture, not real light: a table takes the shade of the wall behind it and nothing throws a '
                    'shadow. Only lamp-lit rooms. Only new videos.'),
}

# the words for W3 when the still on disk is the FIRST one (people dimmed all the way): true of that still, and they ask for the new one
W3_FIRST_STILL = dict(
    sub='A test page: a plain room at night with one oil lamp. On the right the switch is on, and the people are dimmed more as well '
        '(45 % of the way today, ALL the way here). THIS PICTURE IS TO BE MADE AGAIN with the people at 75 %.',
    what='Today a room at night is lit evenly, and only the people know where the lamp is. With the switch the wall and the floor are '
         'bright beside the flame and fall away into the corners, and the people are lit by the same flame. In THIS picture the people '
         'are dimmed all the way, which is too much: the far man goes from 59 to 37 % brightness and looks muddy. At three quarters '
         '(the right picture of the second row) he is at 47 %.')


def sheet_spec(key, loader=None):
    """the words of one sheet, fitted to the stills that are on disk; (None, why) when a still cannot be told"""
    spec = SHEETS[key]
    if key != 'W3': return spec, None
    state = w3_people(still(('lamp', 1), loader))
    if state == 'three quarters': return spec, None
    if state == 'all': return {**spec, **W3_FIRST_STILL}, 'the still of lamp page 1 is the FIRST one (people dimmed all the way): the sheet says so. Render lamp page 1 again, then run this once more'
    return None, 'the far face in lamp page 1 is %.0f %% bright: neither the first still (37 %%) nor the wanted one (47 %%). Look at the still, then correct W3_WANT or the words' % face_bright(still(('lamp', 1), loader))


def self_test():
    ok = []
    def check(name, cond):
        ok.append(bool(cond)); print(('PASS ' if cond else 'FAIL ') + name)
    fake = lambda kind, n: Image.new('RGB', (1080, 1920), (40 + 20 * n, 90, 120))
    for key, spec in SHEETS.items():
        im = build(spec, fake)
        check(f'{key}: the sheet is {W} wide and taller than one frame', im.width == W and im.height > 1400)
        check(f'{key}: every panel fits inside the sheet', all((r.get('width') or 0) * len(r['items']) <= W - 2 * M for r in spec['rows']))
        check(f'{key}: every crop lies inside the frame', all(0 <= c[0] < c[2] <= 1080 and 0 <= c[1] < c[3] <= 1920 for r in spec['rows'] for it in r['items'] if len(it) > 3 for c in [it[3]]))
        check(f'{key}: the three texts are there and short', all(20 < len(spec[k]) < 520 for k in ('what', 'advice', 'risk')))
        dd = ImageDraw.Draw(Image.new('RGB', (10, 10)))
        check(f'{key}: the whole title fits the sheet', dd.textlength(spec['title'], font=title_font(dd, spec['title'])) <= W - 2 * M)
        check(f'{key}: every row head fits the sheet', all(dd.textlength(r['head'], font=font(28)) <= W - 2 * M for r in spec['rows'] if r.get('head')))
    first = {**SHEETS['W3'], **W3_FIRST_STILL}
    check('W3, first still: the sheet builds and its texts are short', build(first, fake).width == W and all(20 < len(first[k]) < 520 for k in ('what', 'advice', 'risk')))
    flat = lambda v: Image.new('RGB', (1080, 1920), (round(v * 2.55), 90, 60))
    check('W3 reader: a far face at 47 % is the wanted still', w3_people(flat(47.1)) == 'three quarters')
    check('W3 reader: a far face at 37 % is the first still', w3_people(flat(37.3)) == 'all')
    check('W3 reader: a far face at 59 % (the page as it is today) is neither', w3_people(flat(59.2)) is None)
    check('W3 words follow the still: wanted still, the words of SHEETS', sheet_spec('W3', lambda k, n: flat(47.1))[0] is SHEETS['W3'])
    got, why = sheet_spec('W3', lambda k, n: flat(37.3))
    check('W3 words follow the still: first still, the sheet says the picture is to be made again', 'MADE AGAIN' in got['sub'] and 'FIRST' in why)
    got, why = sheet_spec('W3', lambda k, n: flat(59.2))
    check('W3 words follow the still: an unknown still is refused, with the reason', got is None and 'neither' in why)
    check('no sheet says "nothing but the switch" where the people are dimmed more as well', all('Nothing but the switch' not in SHEETS[k]['sub'] for k in ('W3', 'W4')) and all('dimmed more' in SHEETS[k]['sub'] for k in ('W3', 'W4')))
    check('W1 and W2 still say that nothing but the switch is changed', all('Nothing but the switch is changed' in SHEETS[k]['sub'] for k in ('W1', 'W2')))
    d = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    check('a long line is wrapped to the width', all(d.textlength(l, font=font(29, False)) <= 600 for l in wrap(d, 'word ' * 60, font(29, False), 600)))
    p = panel(Image.new('RGB', (1080, 1920), (9, 9, 9)), 'x', 500, GREY, (0, 0, 540, 960))
    check('a cropped panel keeps its shape', p.width == 500 and abs((p.height - BAR) - round(960 * 500 / 540)) <= 1)
    print(f'\n{sum(ok)} of {len(ok)} checks passed')
    return 0 if all(ok) else 1


def main():
    try: sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    except Exception: pass
    a = sys.argv[1:]
    if '--self-test' in a: return self_test()
    for k in ('shots', 'sheet', 'lamp'):
        if '--' + k in a: DIRS[k] = os.path.abspath(a[a.index('--' + k) + 1])
    only = a[a.index('--only') + 1] if '--only' in a else None
    os.makedirs(OUT, exist_ok=True)
    made = 0
    for key, spec in SHEETS.items():
        if only and key != only: continue
        try:
            spec, note = sheet_spec(key)
            if note: print(f'{key}: NOTE: {note}')
            if spec is None: continue
            im = build(spec)
        except FileNotFoundError as e:
            print(f'{key}: a still is missing ({os.path.relpath(e.filename, ROOT)}): render it first'); continue
        p = os.path.join(OUT, spec['file'])
        im.save(p, quality=90)
        print(f'{key}: {os.path.relpath(p, ROOT)}  {im.width} x {im.height}'); made += 1
    return 0 if made else 1


if __name__ == '__main__':
    sys.exit(main())
