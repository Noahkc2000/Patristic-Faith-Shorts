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
STEP = os.path.join(ROOT, 'out', 'toptier', 'people', 'step')
CLIPF = os.path.join(ROOT, 'out', 'toptier', 'people', 'clipframes')

PAPER, INK, GREY, GREEN, RED = (239, 227, 200), (27, 22, 17), (92, 84, 74), (31, 90, 50), (142, 42, 34)
BLUE = (31, 58, 147)   # the second opinion is printed in blue, so the owner sees two voices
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


def walker(frame, band):
    """One walker cut out of the step test page (LocomotionTest page 9): three bands of 640 px, one walker in each.
    The walker is found by colour (he is the only thing between the label and the ground that is not paper)."""
    im = Image.open(os.path.join(STEP, 'LocomotionTest-%04d.png' % frame)).convert('RGB')
    top = band * 640
    strip = im.crop((0, top + 150, 1080, top + 548))
    px = strip.load()
    bg = px[5, 5]
    cols = [x for x in range(0, 1080, 2) if any(sum(abs(px[x, y][i] - bg[i]) for i in range(3)) > 90 for y in range(0, 398, 4))]
    cx = (min(cols) + max(cols)) // 2 if cols else 540
    x0 = max(0, min(1080 - 440, cx - 220))
    return im.crop((x0, top + 110, x0 + 440, top + 600))


def clip_frame(name, seconds):
    """One frame of a short test clip in out/decisions (cut with ffmpeg and kept beside the stills)."""
    out = os.path.join(CLIPF, '%s_%05d.png' % (os.path.splitext(name)[0], int(round(seconds * 1000))))
    if not os.path.exists(out):
        os.makedirs(CLIPF, exist_ok=True)
        import subprocess
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '%.3f' % seconds, '-i', os.path.join(OUT, name), '-frames:v', '1', '-update', '1', out], check=True)
    return Image.open(out).convert('RGB')


def load(src):
    """src = a still key ('A_before'), 'page:N' (a page of PeopleUpgradeSheet), 'diag:name.jpg', 'step:FRAME:BAND' (a walker of
    the step test page), 'clip:NAME.mp4:SECONDS' (a frame of a test clip in out/decisions) or a path."""
    if src.startswith('step:'):
        _, fr, band = src.split(':')
        return walker(int(fr), int(band))
    if src.startswith('clip:'):
        _, name, sec = src.split(':')
        return clip_frame(name, float(sec))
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
    say = []      # [(text, colour)]
    second = SECOND.get(sheet.get('file', ''))
    for line in sheet.get('say', []) + ([SECOND_HEAD + second] if second else []):
        col = BLUE if line.startswith(SECOND_HEAD) else INK
        say += [(w, col) for w in wrap(tmp, line, f_say, W - 2 * M)] + [('', INK)]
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
    for line, col in say:
        d.text((M, yy), line, font=f_say, fill=col)
        yy += 40
    return out


# ------------------------------------------------------------------------------------------------ the sheets
# Crops are boxes (left, top, right, bottom) in the 1080 x 1920 still. 'before' = grey label, 'after' = green label.
B, A = 'before', 'after'
TODAY, WITH = 'TODAY (as published)', 'WITH THE SWITCH'
# A SECOND OPINION under every look. The maker of a look is not a fair judge of it, so another Claude session looked at the
# twelve pictures without the maker's notes (docs/research/TOPTIER_2026-12/merge/04_verify.md, section (d)). Its view is
# printed in blue under the maker's advice; where a fault it found was repaired afterwards, the line says so.
SECOND_HEAD = 'A SECOND OPINION: '
SECOND = {
    '01_step_T13.jpg': 'also B. It adds that the man seen from the side on the test page looks weak, with his head pushed forward. That is the side view of our figure, not the step.',
    '02_prolook_T21.jpg': 'no. In the middle picture it still saw a fuzzy dark band and a pale plate.',
    '03_turned_T05.jpg': 'NOT YET. In the first picture it saw the far arm and hand sliced by a straight line, beards that ended in sharp corners and a veil lying over a far eye. It called that the "puppet" fault. Those three are repaired in the picture above. It has not seen this new picture.',
    '04_stance_T06.jpg': 'yes, as a held stance only. The same as mine.',
    '05_age_T11.jpg': 'the same: yes to the lines, not yet to teeth.',
    '06_cast_T08.jpg': 'yes, but WITHOUT the lashes: in the first picture they make the bride look cross. I agree they are heavy there, so the right-hand pictures now show the same faces without them. It has not seen those.',
    '07_proportion_T07.jpg': 'the same: "grown", on one video first. It is your pick.',
    '08_cloth_T12.jpg': 'wait until you have watched the clip. The same as mine.',
    '09_gaze_P1.jpg': 'yes, with the head turned too. With the head held still the two sisters look a little startled.',
    '10_rest_P2.jpg': 'yes, and it would turn this one on FIRST: the clearest gain of the four new looks. It also warns that a hand at the chest can be read as a gesture.',
    '11_shoes_P3.jpg': 'optional. Under a long robe it sees two flat blocks, no clearer than the two ovals.',
    '12_limbs_P4.jpg': 'optional. It read the crease on the raised arm as a stray tick. That crease was two lines. It is one short soft line now, and this picture is the new one.',
}
STEP_WIDE, STEP_PASS = 104, 112    # frames of the step test page: the widest moment of the stride, and the legs passing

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
    # ---------------------------------------------------------------- the eight switches that were already waiting
    {'file': '01_step_T13.jpg', 'title': '1. A longer step, and a robe that opens over it',
     'sub': 'A test page, not a finished shot: no finished shot has a person walking ACROSS the picture, which is where a step shows. '
            'The same man, the same moment of the stride. Watch it move: out/decisions/01_step_T13_clip.mp4',
     'rows': [{'head': 'At the widest moment of the stride', 'max_h': 760,
               'panels': [('step:%d:0' % STEP_WIDE, None, 'A. TODAY: step 150', B), ('step:%d:1' % STEP_WIDE, None, 'B. LONGER: step 172', A),
                          ('step:%d:2' % STEP_WIDE, None, 'C. A FULL REAL STEP: 186', A)]},
              {'head': 'Half a step later (the legs pass each other)', 'max_h': 560,
               'panels': [('step:%d:0' % STEP_PASS, None, 'A. TODAY', B), ('step:%d:1' % STEP_PASS, None, 'B. LONGER', A),
                          ('step:%d:2' % STEP_PASS, None, 'C. FULL', A)]}],
     'say': ['WHAT IT DOES: people take a longer step, nearer to a real one, and the robe opens a little over the leading leg. The steps come at the same beat, so a longer step is also a faster walk.',
             'MY ADVICE: PICK B. It is clearly a walk and not a shuffle, and the robe still hangs like a robe. C is how far real people step, but on our short-legged figure the hem swings wide and a dark sliver shows at the back of it.',
             'THE RISK: a walk planned for today\'s step covers more ground with B, so a walker arrives sooner. It only changes NEW walks.']},

    {'file': '02_prolook_T21.jpg', 'title': '2. Pro Look: its own shading, and a heavier outer line',
     'sub': 'The furnace, 19.0 s and 10.5 s. Left as published. Middle: all of Pro Look. Right: only its outer line, rebuilt as a clean line.',
     'rows': [{'head': 'A close face', 'panels': [('B_before', (120, 260, 1040, 1180), TODAY, B), ('B_pro', (120, 260, 1040, 1180), 'ALL OF PRO LOOK', A),
                                                  ('B_proI4', (120, 260, 1040, 1180), 'ONLY THE OUTER LINE', A)]},
              {'head': 'The edge of the head, enlarged', 'max_h': 560,
               'panels': [('B_before', (640, 300, 1000, 760), TODAY, B), ('B_pro', (640, 300, 1000, 760), 'a soft band, and a second shadow', 'bad'),
                          ('B_proI4', (640, 300, 1000, 760), 'a clean, heavier outer line', A)]},
              {'head': 'A sleeve and a hand, enlarged', 'max_h': 520,
               'panels': [('B_before', (120, 1300, 560, 1760), TODAY, B), ('B_pro', (120, 1300, 560, 1760), 'a second shadow band on the sleeve', 'bad'),
                          ('B_proI4', (120, 1300, 560, 1760), 'the cloth as published', A)]},
              {'head': 'Whole figures', 'panels': [('A_before', (0, 600, 1080, 1640), TODAY, B), ('A_pro', (0, 600, 1080, 1640), 'ALL OF PRO LOOK', A),
                                                   ('A_proI4', (0, 600, 1080, 1640), 'ONLY THE OUTER LINE', A)]}],
     'say': ['WHAT IT DOES: two things. It adds its own shading to skin and cloth. And it makes the line round the outside of each figure heavier.',
             'WHAT I FOUND: since your yes to the light plan, every figure already takes its light side and its shadow side from the place it stands in. Pro Look then shades it a second time. Measured on these two frames, it darkens about a third of the picture by about 8 %, and close faces get soft patches. So I do not offer the shading any more.',
             'WHAT IS LEFT: the outer line alone (right). I rebuilt it as a clean line. It changes about 1 % of the picture.',
             'MY ADVICE: NO, leave it off. On a phone you can hardly see it, and it adds a filter to every figure, so renders get slower. Say yes only if you like the right-hand pictures better.',
             'FIXED ON THE WAY: the pale plate that Pro Look drew under each figure is gone.']},

    {'file': '03_turned_T05.jpg', 'title': '3. Turned bodies: people who face each other',
     'sub': 'The furnace, 28.5 s (the king and two officials) and Nicholas, 19.45 s (a father and his daughters). The people at the sides are turned 32 degrees toward the middle. Repaired on 24 December: this is the second picture.',
     'rows': [{'panels': [('C_before', (0, 540, 1080, 1560), TODAY, B), ('C_yawC', (0, 540, 1080, 1560), WITH, A)]},
              {'panels': [('F_before', (0, 480, 1080, 1480), TODAY, B), ('F_yawC', (0, 480, 1080, 1480), WITH, A)]},
              {'head': 'What was repaired, enlarged: the first picture, then the new one', 'max_h': 560,
               'panels': [('C_yawA', (640, 700, 1080, 1300), 'FIRST PICTURE: a sliced arm, a cut beard', 'bad'), ('C_yawC', (640, 700, 1080, 1300), 'NOW', A),
                          ('F_yawA', (560, 560, 1080, 1240), 'FIRST PICTURE: a veil over the far eye', 'bad'), ('F_yawC', (560, 560, 1080, 1240), 'NOW', A)]}],
     'say': ['WHAT IT DOES: a person can stand turned toward the one they talk to, instead of always facing the camera.',
             'MY ADVICE: YES, ON ONE NEW VIDEO FIRST, and only up to about 30 degrees. Of everything on this page it does the most to make a group read as people who are WITH each other, not a school photo. It is also the look with the most left to go wrong, so it is no longer one of my first three.',
             'WHAT WAS WRONG, AND IS REPAIRED: in the first picture the far arm, cuff and hand were sliced by a straight line, a turned beard ended in a straight cut, and the far edge of a veil lay over the far eye.',
             'THE RISK: long loose hair (Christ, a woman with her hair down) still draws badly past about 20 degrees. Past about 40 degrees everyone gets weaker. A turned person cannot walk yet when turned nearly side-on. It has only been watched on a test page. Watch it move: out/decisions/03_turned_T05_clip.mp4']},

    {'file': '04_stance_T06.jpg', 'title': '4. Bodies that bend: the weight on one leg',
     'sub': 'The furnace, 10.5 s and 28.5 s. In this preview everyone leans the same way; in a real shot left and right are mixed.',
     'rows': [{'panels': [('A_before', (0, 600, 1080, 1640), TODAY, B), ('A_stance', (0, 600, 1080, 1640), WITH, A)]},
              {'panels': [('C_before', (0, 540, 1080, 1560), TODAY, B), ('C_stance', (0, 540, 1080, 1560), WITH, A)]}],
     'say': ['WHAT IT DOES: a standing person puts the weight on one leg, so the hips and shoulders tilt a little. Four standing people in five stand this way.',
             'MY ADVICE: YES, as a stance that is HELD (real people keep one for about half a minute), never as a constant sway.',
             'THE RISK: it is a small gain. Under a long robe the legs are hidden, so it reads as a slight lean. It is heavy to draw, so it is for the main people, not for crowds. Holy figures get a smaller tilt.']},

    {'file': '05_age_T11.jpg', 'title': '5. Age lines (and teeth)',
     'sub': 'Cana, 28.0 s (the steward) and the furnace, 42.6 s (the old official).',
     'rows': [{'panels': [('G_before', (0, 380, 1080, 1200), TODAY, B), ('G_age', (0, 380, 1080, 1200), WITH, A)]},
              {'panels': [('H_before', (0, 512, 760, 1262), TODAY, B), ('H_age', (0, 512, 760, 1262), WITH, A)]}],
     'say': ['WHAT IT DOES: older people get quiet lines under the eyes, beside the nose and on the forehead. The same switch can show teeth in an open mouth.',
             'MY ADVICE: YES to the age lines, for people of about fifty and older. NOT YET to teeth: no finished shot showed any, so I could not judge them.',
             'THE RISK: on a small far face the lines can read as dirt. They are for close and medium shots.']},

    {'file': '06_cast_T08.jpg', 'title': '6. A full cast: women\'s hair, lashes, children drawn as children',
     'sub': 'Nicholas, 19.45 s. With the switch the three daughters have lashes and the youngest is drawn as a girl of thirteen. The right-hand pictures leave the lashes off.',
     'rows': [{'panels': [('F_before', (0, 480, 1080, 1480), TODAY, B), ('F_cast', (0, 480, 1080, 1480), WITH, A)]},
              {'head': 'The bride, enlarged: as published, with lashes, and with the lashes left off', 'max_h': 520,
               'panels': [('F_before', (350, 590, 670, 910), TODAY, B), ('F_cast', (350, 590, 670, 910), WITH + ': lashes', A), ('F_castNoLash', (350, 590, 670, 910), WITH + ', NO LASHES', A)]},
              {'head': 'The two sisters, enlarged, the same three ways', 'max_h': 700,
               'panels': [('F_before', (560, 560, 1080, 1340), TODAY, B), ('F_cast', (560, 560, 1080, 1340), WITH + ': lashes', A), ('F_castNoLash', (560, 560, 1080, 1340), WITH + ', NO LASHES', A)]}],
     'say': ['WHAT IT DOES: women get their own hair and lashes, and a child is drawn as a child (a smaller body, a rounder face) instead of a small adult.',
             'MY ADVICE: YES. The cast helper behind it already chose the wedding guests in Cana. (These women wear head cloths, so the new hair is not in this picture; it is on the test sheet CastSheet.)',
             'THE RISK: lashes are fine lines, so they are left off far faces. Close up they can make a calm face look stern. You can have the full cast without them: say "yes to 6, no lashes".']},

    {'file': '07_proportion_T07.jpg', 'title': '7. Proportions: how many heads tall',
     'sub': 'The furnace, 10.5 s. Everyone keeps the same standing height; the head gets smaller and the body longer. The face also gets smaller eyes and a longer shape.',
     'rows': [{'panels': [('A_before', (0, 600, 1080, 1640), 'TODAY: 2.4 heads', B), ('A_grown', (0, 600, 1080, 1640), '"GROWN": 2.8 heads', A)]},
              {'panels': [('A_adult', (0, 600, 1080, 1640), '"ADULT": 3.2 heads', A), ('A_tall', (0, 600, 1080, 1640), '"TALL": 3.7 heads', A)]}],
     'say': ['WHAT IT DOES: adults read as adults. Today the figure is 2.4 heads tall, which is where people start to read a body as a small child.',
             'MY ADVICE: PICK "GROWN", on ONE new video first. It is the smallest step that makes the men read as men, and the picture is still clearly your channel. "Adult" and "tall" are a different style.',
             'THE RISK: it changes the look of the channel a little, so old and new videos will differ. Every hand position that was typed for the big head must be checked again.']},

    {'file': '08_cloth_T12.jpg', 'title': '8. Cloth that behaves',
     'sub': 'A test page, not a finished shot: cloth only shows when a person MOVES, and a still of a finished shot shows no difference (bottom row). '
            'Even enlarged, a still shows little. Watch it move: out/decisions/08_cloth_T12_clip.mp4 (top row today, bottom row with cloth).',
     'rows': [{'head': 'One walker, enlarged. Walking to the right, the skirt and tassels trail behind him. Just after the stop they swing on, then settle', 'max_h': 640,
               'panels': [('clip:08_cloth_T12_clip.mp4:0.967', (230, 440, 480, 900), '1.0 s, walking: TODAY', B),
                          ('clip:08_cloth_T12_clip.mp4:0.967', (230, 1300, 480, 1760), '1.0 s: WITH CLOTH', A),
                          ('clip:08_cloth_T12_clip.mp4:3.233', (560, 440, 810, 900), '3.2 s, stopped: TODAY', B),
                          ('clip:08_cloth_T12_clip.mp4:3.233', (560, 1300, 810, 1760), '3.2 s: WITH CLOTH', A)]},
              {'head': 'A finished shot where nobody moves (the furnace, 10.5 s): no difference', 'max_h': 520,
               'panels': [('A_before', (0, 600, 1080, 1640), TODAY, B), ('A_cloth', (0, 600, 1080, 1640), WITH, A)]}],
     'say': ['WHAT IT DOES: robes, beards, veils and hair arrive a moment late when a person starts, swing past when they stop, and then settle.',
             'MY ADVICE: WATCH THE CLIP FIRST. My lean is yes, for people who walk, turn or kneel.',
             'THE RISK: every move must be written as a movement over time, and it is heavier to render. In a shot where nobody moves it changes nothing.']},

    # ---------------------------------------------------------------- the four new looks of 2026-12-24
    {'file': '09_gaze_P1.jpg', 'title': '9. NEW: eyes that show where they look',
     'sub': 'Nicholas, 19.45 s and 38.5 s. The shot ALREADY tells the father and the sisters to look at the bride; today you cannot see it. Nothing but the switch is changed.',
     'rows': [{'max_h': 560, 'panels': [('F_before', (60, 560, 1060, 1060), TODAY + ': everyone seems to look at you', B)]},
              {'max_h': 560, 'panels': [('F_gaze', (60, 560, 1060, 1060), WITH + ': the father and the sisters look at the bride', A)]},
              {'head': 'Their eyes, enlarged',
               'panels': [('F_before', (170, 590, 400, 730), 'THE FATHER, today', B), ('F_gaze', (170, 590, 400, 730), 'WITH', A),
                          ('F_before', (690, 660, 1010, 860), 'THE SISTERS, today', B), ('F_gaze', (690, 660, 1010, 860), 'WITH', A)]},
              {'head': 'A grieving face with heavy lids is left almost exactly as it is (a lid line moves by one pixel)', 'max_h': 420,
               'panels': [('M_before', (380, 640, 920, 1100), TODAY, B), ('M_all4', (380, 640, 920, 1100), 'WITH: nothing to see, on purpose', A)]},
              {'head': 'Test page: looking straight ahead nothing changes; a look to the left or the right shows a little white', 'max_h': 620,
               'panels': [('page:0', (0, 130, 1080, 790), 'TEST PAGE', A)]}],
     'say': ['WHAT IT DOES: when a person clearly looks to the side or up, the dark of the eye slides that way and a little white shows, so you can see WHO they are looking at. Looking straight ahead, nothing changes.',
             'MY ADVICE: YES. Our shots already say whom each person looks at, and today nobody can see it: every person in a group seems to look at the viewer.',
             'THE RISK: it changes the eye you chose, but only while a person looks aside. With the head held still it can read as a sly side-eye, so the head should turn too. A small glance still shows nothing, and an eye that grief or a broad smile has half shut is left as it is.']},

    {'file': '10_rest_P2.jpg', 'title': '10. NEW: arms that rest like a person\'s',
     'sub': 'The furnace, 28.5 s. In this picture the arms that the shot parked at the sides were handed to the new rest. '
            'That is what the switch does in a NEW video; in a finished shot most arms are placed by the shot itself.',
     'rows': [{'panels': [('C_before', (0, 560, 1080, 1560), TODAY + ': both arms hang as mirror images', B), ('C_rest', (0, 560, 1080, 1560), WITH + ': one hand rests at the belt', A)]},
              {'head': 'The three ways an arm can rest (test page): hang, a hand at the belt, a hand in the fold of the mantle', 'max_h': 760,
               'panels': [('page:1', (0, 1450, 1080, 1905), 'TEST PAGE', A)]}],
     'say': ['WHAT IT DOES: arms with nothing to do stop hanging as two mirror images. One hand rests at the belt or in the fold of the mantle, the other hangs. Each person finds their own way and keeps it for 12 to 20 seconds. Holy figures only let their arms hang.',
             'MY ADVICE: YES, for new videos. Measured today: in the furnace video a person\'s two arms are mirror images for 73 % of the time.',
             'THE RISK: a hand resting at the chest can be taken for a gesture. And it never replaces giving a hand a real job.']},

    {'file': '11_shoes_P3.jpg', 'title': '11. NEW: a shoe with a sole',
     'sub': 'The furnace, 22.6 s (a soldier from behind) and Cana, 41.0 s (robed figures). Enlarged.',
     'rows': [{'max_h': 620, 'panels': [('E_before', (760, 1380, 1040, 1660), TODAY + ': dark ovals', B), ('E_shoes', (760, 1380, 1040, 1660), WITH + ': a sole and a heel (seen from behind)', A)]},
              {'panels': [('N_before', (120, 1200, 1000, 1580), TODAY + ': dark ovals under the hem', B), ('N_shoes', (120, 1200, 1000, 1580), WITH + ': flat toes', A)]}],
     'say': ['WHAT IT DOES: a foot becomes a small shoe with a flat sole and a heel instead of a dark oval. One family of shoe for everyone; each person keeps their own colour.',
             'MY ADVICE: YES, but it is the smallest look on this page.',
             'THE RISK: on a phone you will hardly see it. It only stops feet from looking like blobs in the shots that show them. The servants in sandals in Cana do not change at all (that video keeps its older legs), so the earlier picture of them is taken out.']},

    {'file': '12_limbs_P4.jpg', 'title': '12. NEW: an arm with an elbow',
     'sub': 'The furnace, 17.3 s (a man points up) and Cana, 13.4 s (a servant, one hand on a jar). Enlarged.',
     'rows': [{'panels': [('D_before', (430, 620, 1080, 1320), TODAY + ': two tubes and a round joint', B), ('D_limbs', (430, 620, 1080, 1320), WITH + ': one shape, a soft elbow', A)]},
              {'panels': [('K_before', (280, 1040, 1000, 1620), TODAY, B), ('K_limbs', (280, 1040, 1000, 1620), WITH, A)]}],
     'say': ['WHAT IT DOES: a bent arm is one smooth shape with a soft elbow and one small crease, instead of two tubes with a ball between them. Hands and held things stay exactly where they were.',
             'MY ADVICE: YES, but it is small.',
             'THE RISK: it is a very small change, seen only in close shots. Legs are not changed (you asked for simple legs).']},

    {'file': '13_all_four_new.jpg', 'title': '13. The four new looks together (9 to 12): nothing breaks',
     'sub': 'The furnace, 10.5 s; Nicholas, 19.45 s; Cana, 41.0 s (the reverence check: a holy figure with all four on).',
     'rows': [{'panels': [('A_before', (0, 600, 1080, 1640), TODAY, B), ('A_all4', (0, 600, 1080, 1640), 'WITH ALL FOUR', A)]},
              {'panels': [('F_before', (0, 480, 1080, 1480), TODAY, B), ('F_all4', (0, 480, 1080, 1480), 'WITH ALL FOUR', A)]},
              {'panels': [('N_before', (0, 440, 1080, 1600), TODAY, B), ('N_all4', (0, 440, 1080, 1600), 'WITH ALL FOUR', A)]}],
     'say': ['WHAT YOU SEE: the same three finished shots with the four new looks switched on together. They are meant to be small: nothing about a person should look new, only less like a puppet.',
             'On the holy figures (first and third shot) the arms only hang, the calm eyes are unchanged, and there is no squash or stretch.']},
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
    used = {p[0] for s in SHEETS for r in s['rows'] for p in r['panels'] if not p[0].startswith(('page:', 'diag:', 'step:', 'clip:'))}
    check('every sheet panel names a still that exists in the list', used <= {k for k, _, _, _ in keys})
    fake = lambda src: Image.new('RGB', (1080, 1920), (120, 120, 120))
    im = build({'file': 'x.jpg', 'title': 'A test title that is long enough to wrap onto a second line of the sheet when it is drawn',
                'rows': [{'panels': [('a', None, TODAY, B), ('b', (0, 0, 540, 960), WITH, A)]}], 'say': ['One plain sentence.']}, loader=fake)
    check('a sheet is %d wide and taller than its pictures' % W, im.size[0] == W and im.size[1] > 900)
    check('every second opinion belongs to a sheet (%d of them)' % len(SECOND), set(SECOND) <= {s['file'] for s in SHEETS} and len(SECOND) == 12)
    one = {'title': 'T', 'rows': [{'panels': [('a', None, TODAY, B)]}], 'say': ['One plain sentence.']}
    plain, with2 = build({**one, 'file': 'x.jpg'}, loader=fake), build({**one, 'file': '10_rest_P2.jpg'}, loader=fake)
    blue = sum(1 for px in with2.getdata() if px == BLUE)
    check('a sheet with a second opinion is taller and prints it in blue', with2.size[1] >= plain.size[1] + 80 and blue > 200 and not any(px == BLUE for px in plain.getdata()))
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
