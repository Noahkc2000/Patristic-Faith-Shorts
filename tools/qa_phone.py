#!/usr/bin/env python3
"""PHONE CHECK: will this Short be SEEN and READ on an iPhone in the YouTube app? Numbers for every draft.

  python tools/qa_phone.py <video.mp4> [--probe out/qa/<Comp>_probe.json] [--name <video>] [--quick] [--no-youtube] [--no-scan]
  python tools/qa_phone.py <picture.png>                           ONE picture: a still of frame 0 or a rough first frame, before the render
  python tools/qa_phone.py <video.mp4> [--probe ...] --from 0 --to 3   only those seconds (times in the rows count from the start of the cut)
  python tools/qa_phone.py <video.mp4> [--probe ...] --prove      plant known faults in a copy and show that each one is caught
  python tools/qa_phone.py --self-test

With the probe file (GL=angle node tools/probe_scene.mjs <Comp> --every 3) the check is exact: every kit text reports its
job, its box and its capital height, and every rig reports its head. Without it the words are read off the picture by a
machine reader three times a second: places are true, sizes are measured on the letters, words the reader cannot read are not checked,
faces are not checked. A word the reader sees under a cover in ONE sample is looked at again 0.1 and 0.2 s either side,
so the verdict does not hang on where the samples fell.

What it checks (every row prints its numbers):
  COVER     words and readable faces under the TRUE cover shapes of the Shorts player, or cut off by the screen edge
  SIZE      capital height in mm and in minutes of arc at the eye, per kind of text
  CONTRAST  the letters against what is really behind them (WCAG ratio, APCA, and what is left outdoors)
  SPEED     words that move further in a frame than the width of their own strokes
  FACE      head sizes; faces that are in the picture but too small to act; faces under a button
  DARK      scenes dimmer than the room light a phone's glass throws back
  YOUTUBE   what is left of words and faces after a re-encode like YouTube's 720 and 608 Shorts streams
  FILE      the labels of the file itself

A row that starts with the word for a failed check stops delivery; a row that starts with WARN is to be looked at.
A check that could not run prints "WARN  NOT RUN", never a pass. Exit code 1 when a check failed.
Written under out/phone/<video>/: qa_phone.json, phone_check.md, qa_phone_evidence.jpg (--name <video> writes the
report to docs/<video>/phone_check.md as well). Engine: tools/phone/checks.py. Skill: .claude/skills/phone-screen/.
"""
import argparse, copy, json, os, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
import numpy as np
from PIL import Image, ImageDraw
from phone import geometry as G, media, checks, ocr

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H = G.FRAME_W, G.FRAME_H
WHITE, INK = (255, 255, 255), (27, 22, 17)


# ------------------------------------------------------------------ drawing test words the way the kit reports them ------------------------------------------------------------------
def _txt(d, x, yb, text, cap, fill, stroke=0, role='label'):
    """Draw words whose CAPITALS are `cap` px tall, baseline at yb. Returns the item a probe file would hold for them."""
    f = media.font(cap / 0.72, True); d.text((x, yb), text, font=f, fill=fill, anchor='ls', stroke_width=stroke, stroke_fill=(0, 0, 0))
    return dict(role=role, text=text, box=[float(x - stroke), float(yb - 1.28 * cap), float(d.textlength(text, font=f) + 2 * stroke), 1.56 * cap], cap=float(cap), op=1, live=1)


def _caption(d, words, x=150, top=1190):
    out = []
    for word, col in words:
        f = media.font(62 / 0.72, True); wd = d.textlength(word, font=f)
        d.text((x, top + 79), word, font=f, fill=col, anchor='ls', stroke_width=8, stroke_fill=(0, 0, 0))
        out.append(dict(role='caption', text=word, box=[float(x - 8), float(top), float(wd + 16), 96.0], cap=62.0, op=1, live=1)); x += wd + 36
    return out


def _head(d, cx, cy, r, rid):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(196, 140, 100), outline=INK, width=8)
    for sx in (-1, 1): d.ellipse([cx + sx * r * 0.36 - r * 0.09, cy - r * 0.2, cx + sx * r * 0.36 + r * 0.09, cy + r * 0.08], fill=INK)
    d.arc([cx - r * 0.3, cy + r * 0.2, cx + r * 0.3, cy + r * 0.55], 20, 160, fill=INK, width=6)
    return dict(rid=rid, part='head', op=1, info={'back': False}, scr=dict(c=[cx, cy], r=[cx + r, cy], t=[cx, cy - r], b=[cx, cy + r]))


def plant_static(d):
    """Six faults that stand still: (items, what each one is)."""
    d.rectangle([96, 548, 610, 652], fill=(118, 120, 132))
    items = [_txt(d, 120, 620, 'LOW CONTRAST', 40, (131, 133, 145)),
             _txt(d, 120, 760, 'a tiny note that is far too small', 13, WHITE, 1, role='note'),
             _txt(d, 740, 1320, 'UNDER BUTTONS', 30, WHITE, 4),
             _txt(d, 8, 900, 'EDGE WORD', 34, WHITE, 4),
             _txt(d, 800, 235, 'TOP CORNER', 34, WHITE, 4),
             _txt(d, 200, 1700, 'UNDER TITLE', 34, WHITE, 4)]
    return items


EXPECT = [('COVER', ['UNDER BUTTONS', 'the button column'], ['the button column'], 'a label under the button column'),
          ('COVER', ['EDGE WORD', 'the left edge'], ['the left edge'], 'a label cut off by the left edge of the screen'),
          ('COVER', ['TOP CORNER', 'the search and menu icons'], ['the search and menu icons'], 'a label under the two top right icons'),
          ('COVER', ['UNDER TITLE', 'the channel name and title'], ['the channel name and title'], 'a label under the channel name and title'),
          ('SIZE', ['a tiny note'], None, 'a note with capitals 13 px tall'),
          ('CONTRAST', ['LOW CONTRAST'], None, 'grey words on a grey plate (1.2:1)'),
          ('SPEED', ['MOVING WORD'], None, 'a label that moves 20 px in every frame'),
          ('DARK', ['nearly black'], ['nearly black'], 'two and a half seconds of a nearly black picture')]


# ------------------------------------------------------------------ made-up clips for the self-test ------------------------------------------------------------------
def synth(path, kind, flash=None):
    """A short 1080 x 1920 clip and its probe: 'good' (nothing wrong), 'bad' (seven planted faults), 'dark' (a dim scene, then a nearly black one).
    flash = (first frame, frame after the last): a label under the button column in those frames only, NOT in the probe file."""
    n = {'good': 75, 'bad': 72, 'dark': 72}[kind]; rng = np.random.default_rng(3)
    yy = np.linspace(0, 1, H)[:, None, None]; bgf = np.array([70, 110, 190.0]) * (1 - yy) + np.array([205, 175, 125.0]) * yy
    base = Image.fromarray(np.clip(bgf + rng.normal(0, 2.0, (H, W, 1)), 0, 255).astype(np.uint8)); d = ImageDraw.Draw(base)
    d.rounded_rectangle([110, 380, 760, 520], 14, fill=(239, 227, 200), outline=INK, width=4)
    items = [_txt(d, 150, 470, 'ABOUT AD 300', 40, INK)] + _caption(d, [('A', (255, 217, 59)), ('SECOND', WHITE), ('BAG', WHITE)])
    heads = [_head(d, 540, 800, 150, 'r1')]
    if kind == 'bad':
        items += plant_static(d); heads.append(_head(d, 420, 1680, 120, 'r2'))
    texts, frames = {}, {}
    proc = subprocess.Popen([media.FFMPEG, '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', '30', '-i', '-', '-pix_fmt', 'yuvj420p',
                             '-colorspace', 'bt470bg', '-c:v', 'libx264', '-crf', '12', '-preset', 'ultrafast', path], stdin=subprocess.PIPE)
    arr0 = np.asarray(base)
    for fr in range(n):
        its = [dict(i) for i in items]; arr = arr0
        if kind == 'bad' and 30 <= fr < 66:
            im = base.copy(); its.append(_txt(ImageDraw.Draw(im), 60 + 20 * (fr - 30), 340, 'MOVING WORD', 34, WHITE, 4)); arr = np.asarray(im)
        if flash and flash[0] <= fr < flash[1]:
            im = base.copy(); _txt(ImageDraw.Draw(im), 720, 1100, 'SALE NOW', 44, WHITE, 5); arr = np.asarray(im)
        if kind == 'dark': arr = (arr * (0.2 if fr < 36 else 0.07)).astype(np.uint8)
        if fr % 3 == 0: texts[str(fr)] = dict(vw=W, items=its); frames[str(fr)] = heads
        proc.stdin.write(arr.tobytes())
    proc.stdin.close(); proc.wait()
    pp = os.path.splitext(path)[0] + '_probe.json'
    json.dump(dict(fps=30, every=3, viewport=[W, H], texts=texts, frames=frames), open(pp, 'w', encoding='utf-8'))
    return path, pp


def self_test():
    t_start = time.time(); ok = []; quiet = lambda *a: None
    def chk(name, cond, detail=''):
        ok.append(bool(cond)); print(('PASS  ' if cond else 'FAIL  ') + name + (f'   [{str(detail)[:300]}]' if (detail != '' and not cond) else ''), flush=True)
    d = media.out_dir('selftest_qa')
    # ---- the numbers by themselves
    f, c, am = checks.cap_floor('note'); chk('floor: a note needs 16 minutes of arc = 21 px close up on a 6.1 inch iPhone, 26 px to be safe', abs(f - 21.0) < 0.6 and abs(c - 25.8) < 0.6 and am == 16, (f, c, am))
    f, c, am = checks.cap_floor('caption'); chk('floor: a caption needs 30 minutes of arc = 39 px close up, 48 px to be safe', abs(f - 39.5) < 0.8 and abs(c - 48.4) < 0.8, (f, c, am))
    z = checks.zone_hits((10, 900, 300, 40)); chk('zones: a word that starts 10 px from the left edge is cut off on every iPhone', z and 'left edge' in z[0][0] and z[0][1] > 1, z)
    z = checks.zone_hits((90, 1190, 780, 96)); chk('zones: the caption band (y 1190 to 1286, x 90 to 870) is clear on every iPhone', z == [], z)
    z = checks.zone_hits((90, 1190, 780, 192), 'worst'); chk('zones: a two-line caption reaches under the title block of the WORST case only', z and 'title' in z[0][0] and checks.zone_hits((90, 1190, 780, 192)) == [], z)
    z = checks.zone_hits((62, 600, 200, 40)); chk('zones: a word 62 px from the edge is whole but inside the 20 px of air (a warning, not a failed row)', z and z[0][1] <= 1, z)
    chk('APCA: black on white reads Lc 106', abs(abs(checks._apca(0.0, 1.0)) - 106) < 4, checks._apca(0.0, 1.0))
    def card(bg, fill, stroke, cap=62, text='SECOND'):
        im = Image.new('RGB', (W, H), bg); it = _txt(ImageDraw.Draw(im), 300, 900, text, cap, fill, stroke); return np.asarray(im), it
    fr, it = card((110, 120, 140), WHITE, 8); c = checks.text_contrast(fr, checks.tight(it['box']), it['cap'])
    chk('contrast: white letters in a wide black outline on a mid-tone picture measure 12:1 or more', c and c.get('found') and c['worst'] >= 12, c)
    fr, it = card((232, 232, 228), WHITE, 0); c = checks.text_contrast(fr, checks.tight(it['box']), it['cap'])
    chk('contrast: white letters with no outline on a pale picture measure under 1.5:1', c and (c['worst'] if c.get('found') else c['spread']) < 1.5, c)
    fr, it = card((232, 232, 228), WHITE, 1); c = checks.text_contrast(fr, checks.tight(it['box']), it['cap'])
    chk('contrast: a hairline outline does not rescue them (under 3:1)', c and (c['worst'] if c.get('found') else c['spread']) < 3, c)
    fr, it = card((239, 227, 200), INK, 0, 36, 'ABOUT AD 300'); c = checks.text_contrast(fr, checks.tight(it['box']), it['cap'])
    chk('contrast: dark ink on parchment measures 7:1 or more (thin strokes lose some of their darkness to the softening)', c and c.get('found') and c['worst'] >= 7, c)
    fr, it = card((20, 22, 30), (158, 43, 34), 0, 44, 'RED WORD'); c = checks.text_contrast(fr, checks.tight(it['box']), it['cap'])
    chk('contrast: dark red words on a night picture fail the 3:1 least and fall under 2:1 outdoors in shade', c and c.get('found') and c['worst'] < 3 and c['shade'] < 2, c)

    # ---- one word, two captions in a row: each is its own appearance (found on Nicholas v5, 2026-12-24)
    def cap_frames(spec):
        tx = {}
        for f0, f1, words in spec:
            for fr in range(f0, f1, 3): tx[fr] = [dict(role='caption', text=t, g='caption:' + t, box=[x0, 1190.0, x1 - x0, 104.0], cap=c, live=1, op=1.0) for t, x0, x1, c in words]
        return tx
    tx = cap_frames([(0, 21, [('FATHER', 110, 491, 62.3), ('HAS', 513, 715, 62.3), ('TO', 737, 870, 62.3)]),
                     (21, 24, [('KNOW', 71, 432, 70.2), ('WHO', 453, 739, 70.2), ('TO', 760, 909, 70.2)]),
                     (24, 39, [('KNOW', 55, 430, 72.8), ('WHO', 452, 748, 72.8), ('TO', 770, 925, 72.8)])])
    ap = checks.appearances(tx, 3, 30, 2.0); tos = [a for a in ap if a['text'] == 'TO']
    chk('probe: the same word in two captions in a row is two appearances', len(tos) == 2 and sorted(round(a['cap']) for a in tos) == [62, 73], [(a['text'], round(a['cap'], 1), len(a['samples'])) for a in ap])
    rp = checks.Report(quiet); checks.cover_eval(ap, rp, 0.1)
    chk('probe: the wider of the two, 31 px under the button column for half a second, is a failed row (it was missed before)',
        rp.has('COVER', '"TO"', 'the button column', level='FAIL') and not rp.has('COVER', '"FATHER"'), [x['level'] + ' ' + x['msg'][:120] for x in rp.fails + rp.warns])
    tx = cap_frames([(0, 21, [('NIGHT', 300, 520, 40.0)]), (21, 45, [('NIGHT', 700, 1000, 54.0)])])
    for v in tx.values():
        for it in v: it['role'] = 'label'; it['g'] = 'label:NIGHT'; it['box'][1] = 1200.0; it['box'][3] = 60.0
    ap = checks.appearances(tx, 3, 30, 2.0); rp = checks.Report(quiet); checks.cover_eval(ap, rp, 0.1)
    chk('probe: a label that comes back bigger in another place is two appearances, and the one under the buttons is a failed row that names every iPhone size',
        len(ap) == 2 and rp.has('COVER', 'NIGHT', 'the button column', 'lost on every iPhone size, 5.4 to 6.9 inch', level='FAIL'), [(a['text'], round(a['cap']), len(a['samples'])) for a in ap] + [x['msg'][:200] for x in rp.fails + rp.warns])
    # WHO loses it: the row names the iPhone sizes, and what only the worst case covers is a warning that says why
    def lab(x, y, w=300, h=60, cap=40.0, text='WORD'):
        t1 = cap_frames([(0, 30, [(text, x, x + w, cap)])])
        for v in t1.values():
            for it in v: it['role'] = 'label'; it['g'] = 'label:' + text; it['box'][1] = float(y); it['box'][3] = float(h)
        r1 = checks.Report(quiet); checks.cover_eval(checks.appearances(t1, 3, 30, 2.0), r1, 0.1); return r1
    r1 = lab(700, 880)
    chk('who: a label beside the buttons at y 880 (covered on a 16:9 iPhone SE only, whose layout nobody has measured) is a warning that says so, not a failed row',
        not r1.fails and r1.has('COVER', 'the button column', 'worst case only', '16:9 iPhone SE', 'worked out and not measured', level='WARN'), [x['level'] + ' ' + x['msg'][:220] for x in r1.fails + r1.warns])
    r1 = lab(700, 1000)
    chk('who: the same label at y 1000 is lost on the 5.4 and 6.1 inch iPhones and clear on the larger ones (its letters end above y 1058, where the 6.3 inch column starts): a failed row that names them',
        r1.has('COVER', 'the button column', 'lost on the 5.4 and 6.1 inch iPhones, clear on the 6.3, 6.5, 6.7 and 6.9 inch', level='FAIL'), [x['level'] + ' ' + x['msg'][:260] for x in r1.fails + r1.warns])
    r1 = lab(120, 1400, 500)
    chk('who: a label at y 1400 (above the text block on every notch iPhone, under it on a 16:9 SE) is a warning that says so',
        not r1.fails and r1.has('COVER', 'the channel name and title', 'worst case only', '16:9 iPhone SE', level='WARN'), [x['level'] + ' ' + x['msg'][:220] for x in r1.fails + r1.warns])
    r1 = lab(120, 1530, 500)
    chk('who: a label at y 1530 is under the text block on the iPhones up to 6.7 inch and only touched on the 6.9 inch (its block starts at y 1570): a failed row that says both',
        r1.has('COVER', 'the channel name and title', 'lost on the 5.4, 6.1, 6.3, 6.5 and 6.7 inch iPhones, less than half a letter on the 6.9 inch', level='FAIL'), [x['level'] + ' ' + x['msg'][:260] for x in r1.fails + r1.warns])
    r1 = lab(95, 185, 300, 50, 34.0)
    chk('who: a label in the top left corner is a warning that names the back arrow and when it is there',
        not r1.fails and r1.has('COVER', 'the back arrow', 'opened from a page', level='WARN'), [x['level'] + ' ' + x['msg'][:220] for x in r1.fails + r1.warns])
    r1 = lab(700, 185, 320, 50, 34.0)
    chk('who: a label in the top right corner is under the search and menu icons on every iPhone size: a failed row',
        r1.has('COVER', 'the search and menu icons', 'lost on every iPhone size', level='FAIL'), [x['level'] + ' ' + x['msg'][:220] for x in r1.fails + r1.warns])
    r1 = lab(100, 262, 880, 56, 40.0, 'A QUESTION ACROSS THE TOP')
    chk('who: a headline that starts at y 260 and runs from x 100 to x 980 is clear of everything, in the worst case too',
        not r1.fails and not r1.warns, [x['level'] + ' ' + x['msg'][:220] for x in r1.fails + r1.warns])
    tx = cap_frames([(0, 3, [('SLAM', 380, 700, 120.0)]), (3, 6, [('SLAM', 400, 680, 100.0)]), (6, 45, [('SLAM', 420, 660, 90.0)])])
    for v in tx.values():
        for it in v: it['role'] = 'key'; it['g'] = 'key:SLAM'; it['box'][1] = 700.0
    ap = checks.appearances(tx, 3, 30, 2.0)
    chk('probe: a word that slams in (bigger for two samples, in place) stays ONE appearance at its size at rest', len(ap) == 1 and abs(ap[0]['cap'] - 90) < 1, [(a['text'], round(a['cap']), len(a['samples'])) for a in ap])

    # ---- the reader's boxes jitter: a still label gets the same verdict whichever frames were read (found on Goliath, 2026-12-24)
    seen = [(756, 44, 346, 40, 31.6), (759, 42, 350, 44, 34.8), (762, 40, 350, 44, 34.8), (765, 40, 350, 44, 34.8), (768, 42, 346, 38, 30.0), (771, 40, 348, 44, 34.8), (774, 40, 350, 44, 34.8)]
    def verdict(pick):
        a = dict(role='label', text='1SAMUEL17:40', g='ocr:1SAMUEL1740', src='ocr', samples=[dict(f=f, t=f / 30, box=[x, 606.0, w, h], cap=c, live=1, op=1.0) for f, x, w, h, c in pick])
        checks._rest(a); rp = checks.Report(quiet); checks.cover_eval([a], rp, 0.3)
        return 'FAIL' if rp.has('COVER', 'the left edge', level='FAIL') else 'WARN' if rp.has('COVER', 'the left edge', level='WARN') else 'none'
    vs = [verdict(seen[0::3]), verdict(seen[1::3]), verdict(seen[2::3]), verdict(seen)]
    chk('reader: a still label read at x 40 to 44 with capitals 30 to 35 px gets ONE verdict whichever frames were read', len(set(vs)) == 1 and vs[0] == 'FAIL', vs)

    # ---- made-up clips
    good, gp = synth(os.path.join(d, 'good.mp4'), 'good'); bad, bp = synth(os.path.join(d, 'bad.mp4'), 'bad'); dark, dp = synth(os.path.join(d, 'dark.mp4'), 'dark')
    r = checks.run(good, gp, say=quiet, out=os.path.join(d, 'good'), yt=False)
    chk('good clip with its probe: nothing to fix', not r.fails, [x['msg'] for x in r.fails])
    chk('good clip: the only warning is about the file labels', all(x['kind'] == 'FILE' for x in r.warns), [x['kind'] + ' ' + x['msg'][:80] for x in r.warns])
    chk('good clip: the probe is used' + (' and matches the picture' if ocr.engine_name() else ''), r.words_from == 'probe' and (not ocr.engine_name() or any('matches the picture' in m for k, m in r.rows)))
    con = {x['role']: x for x in r.data.get('contrast', [])}
    chk('good clip: its outlined caption measures 10:1 or more, its ink label 7:1 or more', con.get('caption', {}).get('weakest', 0) >= 10 and con.get('label', {}).get('weakest', 0) >= 7, con)
    chk('good clip: one head 300 px wide is reported', abs(r.data.get('face', {}).get('median_px', 0) - 300) < 3, r.data.get('face'))
    chk('good clip: the report and the numbers file are written', os.path.exists(r.json) and os.path.exists(os.path.join(d, 'good', 'phone_check.md')))

    r = checks.run(bad, bp, say=quiet, out=os.path.join(d, 'bad'), yt=False)
    for kind, need, _, what in EXPECT[:7]:
        chk(f'bad clip: caught, {what}', r.has(kind, *need, level='FAIL'), [x['msg'][:90] for x in r.fails if x['kind'] == kind])
    chk('bad clip: a readable face under the channel name and title is a warning', r.has('FACE', 'under the channel name and title', level='WARN'), [x['msg'][:90] for x in r.warns])
    chk('bad clip: the good words in it are not blamed', not any(('SECOND' in x['msg'] or 'ABOUT AD' in x['msg']) for x in r.fails), [x['msg'][:90] for x in r.fails])
    chk('bad clip: a picture of the findings is written', bool(r.evidence) and os.path.exists(r.evidence))

    r = checks.run(dark, dp, say=quiet, out=os.path.join(d, 'dark'), yt=False)
    chk('dark clip: 1.2 s of a nearly black picture is a failed row', r.has('DARK', 'nearly black', level='FAIL'), [x['msg'][:90] for x in r.fails + r.warns])
    chk('dark clip: 1.2 s of a dim scene is a warning, not a failed row', r.has('DARK', 'a dark scene', level='WARN') and not r.has('DARK', 'a dark scene', level='FAIL'))
    chk('dark clip: the face that melts into the dark is named', r.has('DARK', 'a face', level='WARN'), [x['msg'][:90] for x in r.warns])

    # ---- the YouTube stand-in
    r = checks.run(good, gp, say=quiet, out=os.path.join(d, 'good_yt'), yt=True)
    s = (r.data.get('youtube') or {}).get('summary', {}).get('words', {})
    chk('YouTube stand-in: fine detail kept in the words is a number for the 720 and the 608 stream, and 608 keeps no more than 720',
        '720' in s and '608' in s and 0.15 < s['608'] <= s['720'] + 0.05 <= 1.1, r.data.get('youtube', {}).get('summary'))

    # ---- no probe: the reader
    if ocr.engine_name():
        r = checks.run(good, None, say=quiet, out=os.path.join(d, 'good_ocr'), yt=False)
        chk('no probe: the words are read off the picture (the caption is found)', r.words_from == 'ocr' and any('SECOND' in ocr.squash(a['text']) for a in r.apps), [a['text'] for a in r.apps])
        chk('no probe: the good clip still has nothing to fix', not r.fails, [x['msg'][:90] for x in r.fails])
        r = checks.run(bad, None, say=quiet, out=os.path.join(d, 'bad_ocr'), yt=False)
        chk('no probe: words under the channel name and title are still a failed row', r.has('COVER', 'the channel name and title', level='FAIL'), [x['msg'][:90] for x in r.fails + r.warns])
        wrong = json.load(open(gp, encoding='utf-8'))
        for k, v in wrong['texts'].items(): v['items'] = [dict(role='label', text=t, box=[120.0, 200.0 + 90 * i, 420.0, 70.0], cap=45.0, op=1, live=1) for i, t in enumerate(('ZEBRA STRIPES', 'WRONG WORDS', 'NOT THIS VIDEO'))]
        wp = os.path.join(d, 'wrong_probe.json'); json.dump(wrong, open(wp, 'w', encoding='utf-8'))
        r = checks.run(good, wp, say=quiet, out=os.path.join(d, 'good_wrong'), yt=False)
        chk('a probe file from another video is refused, and the words are read off the picture instead', r.has('READER', 'does not describe this video', level='WARN') and r.words_from == 'ocr', [x['msg'][:90] for x in r.warns])
        r = checks.ui_zone_scan(bad, say=quiet)
        chk('tools/qa_ui_zone.py engine: the same words under the title are a failed row', r.has('COVER', 'the channel name and title', level='FAIL'))
        # a second look: the verdict must not hang on where the samples fall
        fl6, _ = synth(os.path.join(d, 'flash6.mp4'), 'good', flash=(10, 27)); fl2, _ = synth(os.path.join(d, 'flash2.mp4'), 'good', flash=(16, 22))
        r = checks.run(fl6, None, say=quiet, out=os.path.join(d, 'flash6'), yt=False, sheet=False)
        chk('no probe: a label under the buttons for 0.57 s that ONE regular sample sees is looked at again and becomes a failed row',
            r.has('COVER', 'SALE', 'the button column', level='FAIL'), [x['level'] + ' ' + x['msg'][:110] for x in r.fails + r.warns if x['kind'] == 'COVER'])
        r = checks.run(fl2, None, say=quiet, out=os.path.join(d, 'flash2'), yt=False, sheet=False)
        chk('no probe: the same label on screen for 0.2 s stays a warning that says how long it was there',
            r.has('COVER', 'SALE', 'on screen for about', level='WARN') and not r.has('COVER', 'SALE', level='FAIL'), [x['level'] + ' ' + x['msg'][:110] for x in r.fails + r.warns if x['kind'] == 'COVER'])
        r = checks.ui_zone_scan(fl6, say=quiet)
        chk('tools/qa_ui_zone.py engine: the 0.57 s label is a failed row there too', r.has('COVER', 'SALE', 'the button column', level='FAIL'), [x['level'] + ' ' + x['msg'][:110] for x in r.fails + r.warns])
        r = checks.run(fl6, gp, say=quiet, out=os.path.join(d, 'flash6_probe'), yt=False, sheet=False)
        chk('with a probe: words the kit did not draw, seen in ONE sample of the scan, are looked at again and become a failed row',
            r.has('COVER', 'did not draw', 'SALE', level='FAIL'), [x['level'] + ' ' + x['msg'][:110] for x in r.fails + r.warns if x['kind'] == 'COVER'])
        # ONE picture
        fr0 = media.grab(good, 0.5); p_ok = os.path.join(d, 'still_ok.png'); Image.fromarray(fr0).save(p_ok)
        im = Image.fromarray(fr0); _txt(ImageDraw.Draw(im), 800, 235, 'TOP CORNER', 34, WHITE, 4); p_bad = os.path.join(d, 'still_bad.png'); im.save(p_bad)
        r = checks.run_still(p_ok, say=quiet, out=os.path.join(d, 'still_ok'), sheet=False)
        chk('one picture: a clean still has nothing to fix and no row about the file', not r.fails and not any(x['kind'] == 'FILE' for x in r.warns), [x['kind'] + ' ' + x['msg'][:90] for x in r.fails + r.warns])
        r = checks.run_still(p_bad, say=quiet, out=os.path.join(d, 'still_bad'), sheet=False)
        chk('one picture: a word under the two top right icons is a failed row', r.has('COVER', 'the search and menu icons', level='FAIL'), [x['level'] + ' ' + x['msg'][:110] for x in r.fails + r.warns if x['kind'] == 'COVER'])
        p_43 = os.path.join(d, 'still_4x3.png'); Image.new('RGB', (1200, 900), (90, 90, 90)).save(p_43)
        try: checks.run_still(p_43, say=quiet, out=os.path.join(d, 'still_4x3'), sheet=False); refused = False
        except ValueError: refused = True
        chk('one picture: a picture that is not 9:16 is refused', refused)
    else:
        print('WARN  NOT RUN  eleven self-checks of the machine reader: none is installed. ' + ocr.HOW_TO, flush=True)
    real = ocr.engine_name; ocr.engine_name = lambda: None
    try:
        r = checks.run(good, None, say=quiet, out=os.path.join(d, 'good_noreader'), yt=False)
        chk('no probe and no reader: the row says NOT RUN, and it is a warning, never a quiet pass', r.has('NOT RUN', 'WORDS', level='WARN') and r.words_from is None, [x['msg'][:90] for x in r.warns])
        r = checks.ui_zone_scan(bad, say=quiet)
        chk('tools/qa_ui_zone.py engine with no reader: NOT RUN, a warning', r.has('NOT RUN', level='WARN'))
    finally:
        ocr.engine_name = real
    r = window(good, gp, 0.6, 2.2, say=quiet, out=os.path.join(d, 'good_window'), yt=False, sheet=False)
    chk('--from / --to: a stretch of the clean clip is cut on the right frame, its words are still found where the probe says, and it passes',
        not r.fails and r.window[2] < 2.5 and r.words_from == 'probe' and not r.has('READER', 'does not describe', level='WARN'), ([x['msg'][:80] for x in r.fails + r.warns], r.window))
    r = window(bad, bp, 0.6, 2.2, say=quiet, out=os.path.join(d, 'bad_window'), yt=False, sheet=False)
    chk('--from / --to: the same stretch of the clip with planted faults still fails (a label under the button column is named)', r.has('COVER', 'UNDER BUTTONS', level='FAIL'), [x['msg'][:80] for x in r.fails][:4])
    chk('--from / --to: a finding also gives its time in the whole video (the cut starts at 0.6 s)',
        any(x['t'] is not None for x in r.fails) and all(f'[= {x["t"] + r.window[0]:.1f} s of the whole video]' in x['msg'] for x in r.fails + r.warns if x['t'] is not None), [x['msg'][-60:] for x in r.fails][:2])
    r = checks.run(good, gp, say=quiet, out=os.path.join(d, 'good_whole'), yt=False, sheet=False)
    chk('a run of the whole video adds no second time', not any('of the whole video]' in x['msg'] for x in r.fails + r.warns))
    # ---- how high the capitals are, measured on the letters (the size of words the probe did not report)
    got = []
    for text, px in (('NOBODY WENT', 90), ('1 SAMUEL 17:11', 44), ('GOLIATH', 130), ('Blessed be the God of', 64), ('Israel had the best slingers', 40)):
        for fill, edge, ew in ((WHITE, INK, 6), (INK, INK, 0), ((255, 217, 59), INK, 6)):
            im = Image.fromarray(media.grab(good, 0.5)); it = _txt(ImageDraw.Draw(im), 130, 700, text, px, fill, ew, edge) if ew else _txt(ImageDraw.Draw(im), 130, 700, text, px, fill)
            for grow in (0.0, 0.22):                     # the reader's box is a loose frame: give it exact, then a fifth too high
                x, y, w, h = it['box']; c = checks.letter_cap(np.asarray(im), (x - grow * h, y - grow * h / 2, w + 2 * grow * h, h * (1 + grow)), text); got.append((text[:8], px, c and round(c / it['cap'], 2)))
    chk('letter size: capitals from 28 to 90 px, capitals only or a whole sentence, three colourings, a tight and a loose box: all within 8 % of the true size', all(c and abs(c - 1) <= 0.08 for _, _, c in got), [g for g in got if not g[2] or abs(g[2] - 1) > 0.08][:6])
    chk('letter size: a box with no letters in it gives no size, not a made-up one', checks.letter_cap(np.full((H, W, 3), 120, np.uint8), (200, 700, 300, 60), 'NOTHING') is None)
    print(f'RESULT {sum(ok)} of {len(ok)} checks pass   ({time.time() - t_start:.0f} s)', flush=True)
    return 0 if all(ok) else 1


# ------------------------------------------------------------------ the proof on a real video ------------------------------------------------------------------
def plant(video, probe_path, out, t0=3.0):
    """A copy of the first seconds of a finished video with eight faults planted in it (static 3 s, a moving word 1 s, 2.5 s of
    near-black), an untouched copy of the same seconds, and a probe file that reports the planted words as the kit would."""
    P = media.probe(video); fps = P['fps'] or 30.0; T = min(P['dur'], t0 + 8.0)
    t1, t2, t3, t4 = t0 + 3.0, t0 + 3.3, t0 + 4.3, t0 + 5.0; t5 = min(T, t4 + 2.5)
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); items = plant_static(ImageDraw.Draw(ov)); sp = os.path.join(out, 'plant_static.png'); ov.save(sp)
    mv = Image.new('RGBA', (460, 80), (0, 0, 0, 0)); mit = _txt(ImageDraw.Draw(mv), 8, 62, 'MOVING WORD', 34, WHITE, 4); mp = os.path.join(out, 'plant_moving.png'); mv.save(mp)
    dk = os.path.join(out, 'plant_dark.png'); Image.new('RGBA', (W, H), (0, 0, 0, 238)).save(dk)
    clean, planted = os.path.join(out, 'clean.mp4'), os.path.join(out, 'planted.mp4')
    r = subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-t', f'{T:.3f}', '-i', video, '-an', '-c', 'copy', clean], capture_output=True, text=True)
    if r.returncode != 0: raise RuntimeError('could not cut the clean copy: ' + r.stderr[-300:])
    fc = (f"[0:v][3:v]overlay=0:0:enable='between(t,{t4:.4f},{t5:.4f})'[a];[a][1:v]overlay=0:0:enable='between(t,{t0:.4f},{t1 - 0.5 / fps:.4f})'[b];"
          f"[b][2:v]overlay=x='60+{20 * fps:.1f}*(t-{t2:.4f})':y=278:enable='between(t,{t2 - 0.2 / fps:.4f},{t3 - 0.5 / fps:.4f})'[v]")
    cmd = [media.FFMPEG, '-v', 'error', '-y', '-t', f'{T:.3f}', '-i', video]
    for p in (sp, mp, dk): cmd += ['-framerate', f'{fps:.0f}', '-loop', '1', '-t', f'{T:.3f}', '-i', p]
    cmd += ['-filter_complex', fc, '-map', '[v]', '-an', '-t', f'{T:.3f}', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', planted]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(planted): raise RuntimeError('could not make the planted copy: ' + r.stderr[-400:])
    pp = None
    if probe_path and os.path.exists(probe_path):
        d = json.load(open(probe_path, encoding='utf-8')); every = d.get('every', 1); d.setdefault('texts', {})
        def add(f, its):
            rep = d['texts'].setdefault(str(f), dict(vw=W, items=[])); k = (rep.get('vw') or W) / W
            for it in its:
                q = copy.deepcopy(it); q['box'] = [v * k for v in q['box']]; q['cap'] *= k; rep.setdefault('items', []).append(q)
        f0, f1, f2, f3 = (int(round(t * fps)) for t in (t0, t1, t2, t3))
        for f in range(f0 + (-f0) % every, f1, every): add(f, items)
        for f in range(f2 + (-f2) % every, f3, every):
            q = copy.deepcopy(mit); q['box'][0] += 60 + 20 * (f - f2); q['box'][1] += 278; add(f, [q])
        pp = os.path.join(out, 'planted_probe.json'); json.dump(d, open(pp, 'w', encoding='utf-8'))
    return clean, planted, pp, T


def window(video, probe_path, a, b, say=None, out=None, **kw):
    """Check only the seconds a to b of a video: a near lossless cut of those seconds and, when there is a probe file, its
    reports moved to the cut's own frame numbers. A finding gives the time in the cut and, after it, the time in the whole video."""
    P = media.probe(video); fps = P['fps'] or 30.0; base = os.path.splitext(os.path.basename(video))[0]; d = None
    if probe_path and os.path.exists(probe_path): d = json.load(open(probe_path, encoding='utf-8'))
    every = int((d or {}).get('every', 1) or 1); a = max(0.0, a or 0.0); b = min(P['dur'], b if b else P['dur'])
    f0 = int(a * fps + 1e-6) // every * every; a = f0 / fps; n = int(round((b - a) * fps))
    if n < 3: raise ValueError(f'nothing to check between {a:.1f} and {b:.1f} s')
    out = out or media.out_dir(base, f'from_{a:.1f}_to_{b:.1f}'); os.makedirs(out, exist_ok=True); cut = os.path.join(out, 'cut.mp4')
    r = subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-ss', f'{max(0.0, a - 0.25 / fps):.4f}', '-i', video, '-an', '-frames:v', str(n),
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '10', cut], capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(cut): raise RuntimeError('could not cut those seconds: ' + r.stderr[-300:])
    same = float(np.abs(media.grab(cut, 0.0).astype(np.float32) - media.grab(video, max(0.0, a - 0.012)).astype(np.float32)).mean())
    pp = None
    if d is not None:
        q = {k: v for k, v in d.items() if k not in ('frames', 'texts', 'cams')}
        for key in ('frames', 'texts'): q[key] = {str(int(f) - f0): v for f, v in (d.get(key) or {}).items() if 0 <= int(f) - f0 < n}
        q['from'], q['to'] = 0, n - 1; pp = os.path.join(out, 'cut_probe.json'); json.dump(q, open(pp, 'w', encoding='utf-8'))
    (say or print)(f'  WINDOW   only seconds {a:.1f} to {a + n / fps:.1f} of {os.path.basename(video)} are checked (a near lossless cut). Times count from {a:.1f} s; each finding also gives its time in the whole video.'
                   + ('' if same < 2.5 else f'\nWARN  WINDOW   the first frame of the cut differs from the video at {a:.1f} s by {same:.1f} levels of 255: the cut may be a frame off'))
    rep = checks.run(cut, pp, out=out, t0=a, **({'say': say} if say else {}), **kw); rep.window = (a, a + n / fps, same); return rep


def prove(video, probe_path=None):
    base = os.path.splitext(os.path.basename(video))[0]; out = media.out_dir(base, 'proof'); quiet = lambda *a: None
    has_texts = bool(probe_path and os.path.exists(probe_path) and json.load(open(probe_path, encoding='utf-8')).get('texts'))
    clean, planted, pp, T = plant(video, probe_path if has_texts else None, out)
    how = f'the probe file {os.path.basename(probe_path)}' if has_texts else f'the machine reader ({ocr.engine_name() or "none installed"}), because ' + ('the probe file holds no text reports' if probe_path else 'no probe file was given')
    print(f'PROOF  {os.path.basename(video)}: eight faults planted in a copy of its first {T:.1f} s. Words from {how}.', flush=True)
    r0 = checks.run(clean, probe_path if has_texts else None, say=quiet, out=os.path.join(out, 'clean'), yt=False)
    r1 = checks.run(planted, pp, say=quiet, out=os.path.join(out, 'planted'), yt=False)
    def count(r, kind, need): return sum(1 for x in r.fails + r.warns if x['kind'] == kind and all(n in x['msg'] for n in need))
    caught, asked = 0, 0
    for kind, need, loose, what in EXPECT:
        if has_texts: nd = need
        elif loose is None:
            print(f'  NOT ASKED  {what}: without a probe file the tool cannot know a word is there unless the reader reads it', flush=True); continue
        else: nd = loose
        asked += 1; a, b = count(r0, kind, nd), count(r1, kind, nd); hit = b > a
        caught += hit; row = next((x for x in r1.fails + r1.warns if x['kind'] == kind and all(n in x['msg'] for n in nd)), None)
        print(f'  {"CAUGHT" if hit else "MISSED"}  {what}: {b} matching row(s) in the planted copy, {a} in the untouched copy' + (f'\n           {row["level"].lower()}ed row: {row["msg"][:150]}' if row and hit else ''), flush=True)
    print(f'  untouched copy of the same seconds: {len(r0.fails)} to fix, {len(r0.warns)} to look at; planted copy: {len(r1.fails)} to fix, {len(r1.warns)} to look at', flush=True)
    print(f'  pictures: {r1.evidence}', flush=True)
    print(f'RESULT  PROOF: {caught} of {asked} planted faults caught' + ('' if caught == asked else '   (a planted fault was MISSED)'), flush=True)
    return 0 if caught == asked else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video', nargs='?'); ap.add_argument('--probe'); ap.add_argument('--name')
    ap.add_argument('--quick', action='store_true', help='half the frames, one YouTube sample: for a draft in progress')
    ap.add_argument('--no-youtube', action='store_true'); ap.add_argument('--no-scan', action='store_true', help='do not look for words the kit did not draw')
    ap.add_argument('--no-sheet', action='store_true'); ap.add_argument('--self-test', action='store_true'); ap.add_argument('--prove', action='store_true')
    ap.add_argument('--from', dest='t_from', type=float, help='check only from this second'); ap.add_argument('--to', dest='t_to', type=float, help='check only up to this second')
    a = ap.parse_args()
    if a.self_test: sys.exit(self_test())
    if not a.video: ap.print_help(); sys.exit(2)
    if not os.path.exists(a.video): print(f'FAIL  the video {a.video} does not exist'); sys.exit(1)
    md = os.path.join(ROOT, 'docs', a.name, 'phone_check.md') if a.name else None
    if media.is_image(a.video):
        try: rep = checks.run_still(a.video, scan=not a.no_scan, sheet=not a.no_sheet, probe_path=a.probe, md=md)
        except ValueError as e: print(f'FAIL  {e}'); sys.exit(1)
        if G.stale_line(): print(G.stale_line())
        sys.exit(1 if rep.fails else 0)
    if a.prove: sys.exit(prove(a.video, a.probe))
    if a.t_from is not None or a.t_to is not None: rep = window(a.video, a.probe, a.t_from, a.t_to, quick=a.quick, yt=not a.no_youtube, scan=not a.no_scan, sheet=not a.no_sheet)
    else: rep = checks.run(a.video, a.probe, quick=a.quick, yt=not a.no_youtube, scan=not a.no_scan, sheet=not a.no_sheet, md=md)
    if G.stale_line(): print(G.stale_line())
    sys.exit(1 if rep.fails else 0)


if __name__ == '__main__':
    main()
