#!/usr/bin/env python
"""Build the owner's DECISION SHEETS: one tall picture per waiting switch, from stills of FINISHED shots.

The stills come from the composition PeopleDecisionShots (src/sheets/toptier/people/), which plays one frozen frame of a
finished video per frame: first as published, then with one switch turned on from outside. Render them (render lock!):

    GL=angle node tools/stills.mjs PeopleDecisionShots out/toptier/people/shots "$(python docs/decisions/make_decision_sheets.py --frames)" 1

then build the sheets (no render, no lock):

    python docs/decisions/make_decision_sheets.py              # every sheet -> out/decisions/
    python docs/decisions/make_decision_sheets.py --contact    # review strips of every still -> out/toptier/people/review/
    python docs/decisions/make_decision_sheets.py --only 09    # one sheet
    python docs/decisions/make_decision_sheets.py --self-test  # the layout maths, with made-up pictures (no stills needed)

The list of stills lives in ONE place, src/sheets/toptier/people/decisionShots.ts; this script reads the keys from it.
Pictures under out/ are never committed: this script and the page docs/decisions/PENDING_SWITCHES.md are.
"""
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SHOTS_TS = os.path.join(ROOT, 'src', 'sheets', 'toptier', 'people', 'decisionShots.ts')
STILLS = os.path.join(ROOT, 'out', 'toptier', 'people', 'shots')
PAGES = os.path.join(ROOT, 'out', 'toptier', 'people', 'sheet')
DIAG = os.path.join(ROOT, 'out', 'toptier', 'people', 'diag')
REVIEW = os.path.join(ROOT, 'out', 'toptier', 'people', 'review')
OUT = os.path.join(ROOT, 'out', 'decisions')

PAPER, INK, GREY, GREEN, RED = (239, 227, 200), (27, 22, 17), (92, 84, 74), (31, 90, 50), (142, 42, 34)
W = 1640          # sheet width in pixels
M = 28            # margin
GAP = 18          # gap between panels


def font(size, bold=True):
    for name in (['segoeuib.ttf', 'arialbd.ttf'] if bold else ['segoeui.ttf', 'arial.ttf']):
        p = os.path.join('C:/Windows/Fonts', name)
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def shot_keys():
    """[(key, video, seconds, variant)] in the order of decisionShots.ts (= the composition's frame numbers)."""
    src = open(SHOTS_TS, encoding='utf-8').read()
    return [(k, v, float(t), var) for k, v, t, var in re.findall(r"S\('([A-Za-z0-9_]+)',\s*'(\w+)',\s*([\d.]+),\s*'(\w+)'\)", src)]


def still_path(key):
    keys = [k for k, _, _, _ in shot_keys()]
    return os.path.join(STILLS, 'PeopleDecisionShots-%04d.png' % keys.index(key))


def load(src):
    """src = a still key ('A_before'), 'page:N' (a page of PeopleUpgradeSheet) or 'diag:name.jpg' or a path."""
    if src.startswith('page:'):
        path = os.path.join(PAGES, 'PeopleUpgradeSheet-%04d.png' % (int(src[5:]) * 100))
    elif src.startswith('diag:'):
        path = os.path.join(DIAG, src[5:])
    elif os.path.exists(src):
        path = src
    else:
        path = still_path(src)
    return Image.open(path).convert('RGB')


def wrap(draw, text, fnt, width):
    lines, cur = [], ''
    for word in text.split():
        t = (cur + ' ' + word).strip()
        if draw.textlength(t, font=fnt) <= width or not cur:
            cur = t
        else:
            lines.append(cur)
            cur = word
    return lines + ([cur] if cur else [])


def fit_row(sizes, width, gap=GAP, max_h=None):
    """Scale panels of (w, h) to ONE common height so that together they fill `width`. Returns (height, [widths])."""
    ratios = [w / h for w, h in sizes]
    h = (width - gap * (len(sizes) - 1)) / sum(ratios)
    if max_h and h > max_h:
        h = max_h
    return int(round(h)), [int(round(r * h)) for r in ratios]


def build(sheet, loader=load):
    """sheet = {file, title, sub?, rows: [{head?, max_h?, panels: [(src, crop or None, label, kind)]}], say: [lines]}"""
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    f_title, f_sub, f_lab, f_head, f_say = font(46), font(27, False), font(26), font(28), font(30, False)
    blocks, y = [], M
    t_lines = wrap(tmp, sheet['title'], f_title, W - 2 * M)
    y += 56 * len(t_lines) + 6
    s_lines = wrap(tmp, sheet.get('sub', ''), f_sub, W - 2 * M) if sheet.get('sub') else []
    y += 36 * len(s_lines) + (10 if s_lines else 0)
    for row in sheet['rows']:
        ims = []
        for src, crop, label, kind in row['panels']:
            im = loader(src)
            if crop:
                im = im.crop(crop)
            ims.append((im, label, kind))
        h, ws = fit_row([im.size for im, _, _ in ims], W - 2 * M, max_h=row.get('max_h'))
        head = row.get('head')
        if head:
            y += 40
        blocks.append((y, head, h, ws, ims))
        y += 40 + h + 22
    say = []
    for line in sheet.get('say', []):
        say += wrap(tmp, line, f_say, W - 2 * M) + ['']
    y += 6 + 40 * len(say) + M
    out = Image.new('RGB', (W, int(y)), PAPER)
    d = ImageDraw.Draw(out)
    yy = M
    for line in t_lines:
        d.text((M, yy), line, font=f_title, fill=INK)
        yy += 56
    yy += 6
    for line in s_lines:
        d.text((M, yy), line, font=f_sub, fill=GREY)
        yy += 36
    for by, head, h, ws, ims in blocks:
        if head:
            d.text((M, by - 40), head, font=f_head, fill=INK)
        total = sum(ws) + GAP * (len(ws) - 1)
        x = M + (W - 2 * M - total) // 2
        for (im, label, kind), w in zip(ims, ws):
            col = GREEN if kind == 'after' else RED if kind == 'bad' else GREY
            d.rectangle([x, by, x + w, by + 38], fill=col)
            size, fl = 26, f_lab
            while size > 15 and d.textlength(label, font=fl) > w - 20:   # a label never runs out of its own panel
                size -= 1
                fl = font(size)
            d.text((x + 10, by + 3 + (26 - size) // 2), label, font=fl, fill=(255, 255, 255))
            out.paste(im.resize((w, h), Image.LANCZOS), (x, by + 40))
            d.rectangle([x, by + 40, x + w - 1, by + 40 + h - 1], outline=INK, width=2)
            x += w + GAP
    yy = blocks[-1][0] + 40 + blocks[-1][2] + 28 if blocks else yy
    for line in say:
        d.text((M, yy), line, font=f_say, fill=INK)
        yy += 40
    return out


# ------------------------------------------------------------------------------------------------ the sheets
# Crops are boxes (left, top, right, bottom) in the 1080 x 1920 still. 'before' = grey label, 'after' = green label.
B, A = 'before', 'after'
TODAY, WITH = 'TODAY (as published)', 'WITH THE SWITCH'

SHEETS = [
    {'file': '00_ten_weakest.jpg', 'title': 'The ten weakest things about our drawn people today (most damaging first)',
     'sub': 'Frames of finished videos, as published. Nothing here is broken; it is what makes a person read as a puppet.',
     'rows': [
         {'panels': [('diag:fur_row.jpg', None, '1  school-photo bodies, twin arms', 'bad'), ('diag:fur_mcu.jpg', None, '2  a box with a ball on top', 'bad'),
                     ('diag:nic_lift.jpg', None, '3  eyes on the lens', 'bad'), ('diag:cana_three.jpg', None, '4  adults as toddlers', 'bad'),
                     ('diag:gol_saul.jpg', None, '5  one line weight', 'bad')]},
         {'panels': [('diag:cana_mary.jpg', None, '6  shading is one stripe', 'bad'), ('diag:cana_servant.jpg', None, '7  feet are dark ovals', 'bad'),
                     ('diag:fur_point.jpg', None, '8  no elbow: tubes and a ball', 'bad'), ('diag:nic_kneel.jpg', None, '9  a kneeling body is a sack', 'bad'),
                     ('diag:nic_back.jpg', None, '10  cloth is a board; no turned bodies', 'bad')]},
     ],
     'say': ['Where each frame comes from, and what answers each item: docs/research/TOPTIER_2026-12/04_PEOPLE_DIAGNOSIS.md, section 3.']},
    {'file': '01_step_T13.jpg', 'title': '1. A real step length, and a robe that opens over the step (T13)',
     'sub': 'Test page (no finished shot has a person walking ACROSS the picture, which is where a step shows).',
     'rows': [{'panels': [('L_step', None, 'TEST PAGE: three step lengths, A = today', B)], 'max_h': 1500}],
     'say': []},
]


def contact():
    """Review strips: every still of one shot side by side, so the variants can be compared at a glance."""
    os.makedirs(REVIEW, exist_ok=True)
    by_shot = {}
    for key, video, t, var in shot_keys():
        by_shot.setdefault(key.split('_')[0], []).append((key, var))
    f = font(30)
    made = []
    for letter, items in by_shot.items():
        items = [(k, v) for k, v in items if os.path.exists(still_path(k))]
        if not items:
            continue
        for part in range(0, len(items), 4):
            chunk = items[part:part + 4]
            pw, ph = 540, 960
            out = Image.new('RGB', (pw * len(chunk) + 8 * (len(chunk) - 1), ph + 44), PAPER)
            d = ImageDraw.Draw(out)
            for i, (key, var) in enumerate(chunk):
                x = i * (pw + 8)
                out.paste(Image.open(still_path(key)).convert('RGB').resize((pw, ph), Image.LANCZOS), (x, 44))
                d.text((x + 8, 4), key, font=f, fill=GREEN if var != 'before' else INK)
            path = os.path.join(REVIEW, 'review_%s_%d.jpg' % (letter, part // 4))
            out.save(path, quality=88)
            made.append(path)
    print('\n'.join(made))


def self_test():
    ok = True

    def check(name, cond):
        nonlocal ok
        ok = ok and bool(cond)
        print(('PASS  ' if cond else 'FAIL  ') + name)

    h, ws = fit_row([(1080, 1920), (1080, 1920)], 1000, gap=20)
    check('two equal panels share the width', ws[0] == ws[1] == 490 and abs(h - 871) <= 1)
    h, ws = fit_row([(400, 400), (800, 400)], 920, gap=20)
    check('panels of different shapes get ONE height', h == 300 and ws == [300, 600])
    h, ws = fit_row([(1080, 1920)], 1000, max_h=500)
    check('a single tall panel is capped by max_h', h == 500 and ws == [281])
    keys = shot_keys()
    check('the shot list is read from decisionShots.ts (%d stills)' % len(keys), len(keys) >= 30 and keys[0][0] == 'A_before')
    check('every key is used once', len({k for k, _, _, _ in keys}) == len(keys))
    used = {p[0] for s in SHEETS for r in s['rows'] for p in r['panels'] if not p[0].startswith(('page:', 'diag:'))}
    check('every sheet panel names a still that exists in the list', used <= {k for k, _, _, _ in keys})
    fake = lambda src: Image.new('RGB', (1080, 1920), (120, 120, 120))
    im = build({'file': 'x.jpg', 'title': 'A test title that is long enough to wrap onto a second line of the sheet when it is drawn',
                'rows': [{'panels': [('a', None, TODAY, B), ('b', (0, 0, 540, 960), WITH, A)]}], 'say': ['One plain sentence.']}, loader=fake)
    check('a sheet is %d wide and taller than its pictures' % W, im.size[0] == W and im.size[1] > 900)
    print('SELF-TEST ' + ('PASS' if ok else 'FAIL'))
    return 0 if ok else 1


def main():
    args = sys.argv[1:]
    if '--self-test' in args:
        sys.exit(self_test())
    if '--frames' in args:
        print(','.join(str(i) for i in range(len(shot_keys()))))
        return
    if '--contact' in args:
        contact()
        return
    only = args[args.index('--only') + 1] if '--only' in args else None
    os.makedirs(OUT, exist_ok=True)
    for sheet in SHEETS:
        if only and not sheet['file'].startswith(only):
            continue
        try:
            im = build(sheet)
        except (FileNotFoundError, ValueError) as e:
            print('MISSING  %s: %s' % (sheet['file'], e))
            continue
        path = os.path.join(OUT, sheet['file'])
        im.save(path, quality=90)
        print('%s  %dx%d' % (path, im.size[0], im.size[1]))


if __name__ == '__main__':
    main()
