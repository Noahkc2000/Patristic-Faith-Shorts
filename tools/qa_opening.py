#!/usr/bin/env python3
"""THE OPENING GATE (owner 2026-12-21: "aim for or exceed the goal of each intro being engaging ... if it isn't very
engaging it's because you haven't made it priority").  Skill: .claude/skills/swipe-stopper/references/OPENING_GATE.md

WHY THIS EXISTS. The Goliath re-cut passed every hook check (score 100, gap gate PASS, device named) and I still had to
tell the owner "better, but not very engaging": the stone was small and grey, it was already beside his head on frame 0,
it moved 90 px in six frames and then NOTHING happened for two seconds. A score can pass a weak opening. So the opening is
now judged the way a viewer meets it, in two parts, and a video is NOT delivered until both say yes:

  1. MEASURED in the finished picture. You say WHERE the moving thing is on frame 0 and where it is one second later
     (two boxes, read off the strip), and the tool checks the claim against the pixels:
       M1 size      the thing is at least 12 % of the frame width on frame 0 (smaller is not seen on a phone)
       M2 travel    its centre goes at least 15 % of the frame width by 1 s, or a face changes because of it
       M3 proof     the picture inside both boxes really changed between frame 0 and 1 s (a thing that only hangs
                    there, or a camera that only pushes in, changes neither)
       M4 in frame  both boxes are whole inside the frame, and where it comes to rest is clear of YouTube's cover zones
     (A first version tried to find the event by itself, with the camera's move taken out. It could not: 2D people over
     a 3D set move apart under any push, and it passed the frozen stone. So the tool checks a claim instead of guessing.)
  2. JUDGED BY EYE on a strip of the first two seconds that this tool makes (out/qa/<name>_opening_strip.jpg), written
     down in docs/<name>/hook_verdict.json. Seven honest answers and ONE verdict word. Only "VERY ENGAGING" passes;
     "GOOD" fails on purpose: good is what we had.

  python tools/qa_opening.py out/x_final.mp4 --name <video>          # measure, make the strip, check the verdict
  python tools/qa_opening.py out/x_final.mp4 --name <video> --template   # write an empty verdict file to fill in
  python tools/qa_opening.py --self-test

The verdict file carries a fingerprint of the frames it was written for. Change the opening and the old verdict is STALE.
Exit 0 only when the measured rows have no FAIL and the verdict is VERY ENGAGING and fresh.
"""
import argparse, json, os, re, sys
import numpy as np

try:
    import cv2
except ImportError:  # pragma: no cover
    cv2 = None

FPS = 30
BANNED = ['stands', 'standing', 'hangs', 'hanging', 'sits', 'sitting', 'zoom', 'zooms', 'pushes in', 'push-in', 'push in',
          'label', 'text appears', 'caption', 'looks at the camera', 'is shown', 'we see', 'glint', 'pan']
VERDICTS = ['VERY ENGAGING', 'GOOD', 'NOT YET']
FIELDS = {
    'happens': 'ONE sentence with a verb: what HAPPENS in the first second (cover the words; a zoom, a label, a thing hanging or a man standing is not an event)',
    'mover': 'what moves, e.g. "the sling stone"',
    'mover_from': 'its box on FRAME 0 in the finished 1080x1920 picture: [left, top, right, bottom]. If the event is a face changing: the face',
    'mover_to': 'its box at 1.0 s: [left, top, right, bottom] (the same box for a face)',
    'alive': 'what still moves between 1 s and 2 s besides the camera (a creep, a count, a second change). "nothing" is a fail',
    'face_change': 'whose face changes because of it and when ("scorn to alarm at 0.4 s"), or "" if none',
    'unfinished': 'what is NOT finished at 1 s: what the viewer waits to see',
    'clear': 'is the moving thing whole in frame, in clear air (nothing between it and what it acts on), outside YouTube\'s cover zones? Say what is behind it',
    'beats_best': 'beside the strip of the best opening so far (Joseph, 70.3 % stayed): would this one stop a thumb at least as well, and why',
    'weakest': 'the weakest thing still in it (there always is one; an empty answer is not honest)',
    'verdict': 'VERY ENGAGING | GOOD | NOT YET',
}


def read_frames(path, n=61):
    cap = cv2.VideoCapture(path)
    out = []
    while len(out) < n:
        ok, f = cap.read()
        if not ok:
            break
        out.append(f)
    return out


def ahash(bgr):
    g = cv2.resize(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY), (8, 8), interpolation=cv2.INTER_AREA).astype(np.float32)
    bits = (g > g.mean()).flatten()
    return ''.join('%x' % int(''.join('1' if b else '0' for b in bits[i:i + 4]), 2) for i in range(0, 64, 4))


def fingerprint(frames):
    return [ahash(frames[min(i, len(frames) - 1)]) for i in (0, 12, 30, 59)]


def same_print(a, b, tol=7):
    if not a or not b or len(a) != len(b):
        return False
    for x, y in zip(a, b):
        if bin(int(x, 16) ^ int(y, 16)).count('1') > tol:
            return False
    return True


def box_of(v, key):
    b = (v or {}).get(key)
    if not isinstance(b, (list, tuple)) or len(b) != 4:
        return None
    x0, y0, x1, y1 = [float(q) for q in b]
    return (min(x0, x1), min(y0, y1), max(x0, x1), max(y0, y1))


def box_change(f0, f1, b):
    """mean change (0-255) inside a box between two frames, at full size"""
    hh, ww = f0.shape[:2]
    sx, sy = ww / 1080.0, hh / 1920.0
    x0, y0, x1, y1 = int(max(0, b[0] * sx)), int(max(0, b[1] * sy)), int(min(ww, b[2] * sx)), int(min(hh, b[3] * sy))
    if x1 - x0 < 4 or y1 - y0 < 4:
        return 0.0
    a = cv2.GaussianBlur(cv2.cvtColor(f0[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.float32)
    c = cv2.GaussianBlur(cv2.cvtColor(f1[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.float32)
    return float(np.abs(a - c).mean())


def box_look(f, b, hue=False):
    """what a box LOOKS like, whatever way the thing in it is turned: a histogram of its greys and of how coloured it is.
    `hue` (opt-in, the verdict's "mover_look": "colour", 2026-12-26): also WHICH colour. For a mover that differs from what
    is behind it by colour and not by brightness (a tan hand in front of pale green trees): greys and colourfulness alone
    cannot tell the two apart, so a true move was failed as "not proven"."""
    hh, ww = f.shape[:2]
    sx, sy = ww / 1080.0, hh / 1920.0
    x0, y0, x1, y1 = int(max(0, b[0] * sx)), int(max(0, b[1] * sy)), int(min(ww, b[2] * sx)), int(min(hh, b[3] * sy))
    if x1 - x0 < 4 or y1 - y0 < 4:
        return None
    hsv = cv2.cvtColor(f[y0:y1, x0:x1], cv2.COLOR_BGR2HSV)
    parts = [np.histogram(hsv[..., 2], bins=12, range=(0, 256))[0], np.histogram(hsv[..., 1], bins=8, range=(0, 256))[0]]
    if hue:
        col = hsv[..., 1] > 40   # only pixels that HAVE a colour
        parts = [np.histogram(hsv[..., 0][col], bins=18, range=(0, 180))[0] * 2, parts[0], parts[1]]
    h = np.concatenate(parts).astype(np.float32)
    return h / max(1.0, h.sum())


def alike(a, b):
    return 0.0 if a is None or b is None else float(np.minimum(a, b).sum())


OLD_ZONES = [(0, 0, 1080, 154, 'the top 8 %'), (0, 1498, 1080, 1920, 'the bottom 22 %'), (918, 960, 1080, 1498, "YouTube's buttons on the right")]


def phone_zones():
    """The true cover shapes of the Shorts player on iPhones (skill phone-screen, 2026-12-24): the six boxes of
    tools/phone/cover_zones.json, which `python tools/phone_view.py --zones` writes from the phone table. They add the
    side cuts of tall phones and the search and menu icons, and the button column is wider (from x 894; it starts at y 985).
    The old three boxes are used when that file is missing or cannot be read."""
    try:
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'phone', 'cover_zones.json'), encoding='utf-8') as f:
            Z = json.load(f)
        W, H = Z.get('frame', [1080, 1920])
        out = [(round(q['x0'] * W), round(q['y0'] * H), round(q['x1'] * W), round(q['y1'] * H), ('the part ' if q['name'][:3] == 'cut' else 'the ') + q['name']) for q in Z['zones']]
        return out if len(out) >= 4 else OLD_ZONES
    except Exception:
        return OLD_ZONES


ZONES = phone_zones()


def measure(frames, v):
    """checks the verdict's two boxes against the picture. Returns rows [(id, status, text, fix)]."""
    A, B = box_of(v, 'mover_from'), box_of(v, 'mover_to')
    if A is None or B is None:
        return [('M0', 'FAIL', 'no boxes: the verdict must say where the moving thing is on frame 0 and at 1 s (mover_from, mover_to)',
                 'read the two boxes off the strip (the strip is 216 px a frame: multiply by 5)')], None
    f0, f1 = frames[0], frames[min(FPS, len(frames) - 1)]
    share = (A[2] - A[0]) / 1080.0
    ca, cb = ((A[0] + A[2]) / 2, (A[1] + A[3]) / 2), ((B[0] + B[2]) / 2, (B[1] + B[3]) / 2)
    travel = float(np.hypot(cb[0] - ca[0], cb[1] - ca[1])) / 1080.0
    face = bool(((v or {}).get('face_change') or '').strip())
    da, db = box_change(f0, f1, A), box_change(f0, f1, B)
    rows = []
    rows.append(('M1', 'PASS' if share >= 0.12 else 'FAIL', f'size: the moving thing is {share * 100:.0f} % of the frame width on frame 0 (floor 12 %)',
                 'make it bigger or bring it nearer the lens: a stone the size of a thumb-nail is not seen on a phone'))
    rows.append(('M2', 'PASS' if travel >= 0.15 or face else 'FAIL', f'travel: its centre goes {travel * 100:.0f} % of the frame width by 1 s' + (' (and a face changes)' if face else '') + ' (floor 15 %, or a face that changes because of it)',
                 'let it cross a third of the frame, or come from the lens; a thing that is already where it ends is a still picture'))
    if travel >= 0.15:
        # THE SAME THING is in the first box on frame 0 and in the second box at 1 s, and in neither box at the other moment
        hue = str((v or {}).get('mover_look') or '').strip().lower() in ('colour', 'color')
        a0, a1, b0, b1 = box_look(f0, A, hue), box_look(f1, A, hue), box_look(f0, B, hue), box_look(f1, B, hue)
        moved_to, stayed_a, stayed_b = alike(a0, b1), alike(a0, a1), alike(b0, b1)
        ok = min(da, db) >= 14 and moved_to >= stayed_a + 0.04 and moved_to >= stayed_b + 0.04
        rows.append(('M3', 'PASS' if ok else 'FAIL', f'proof{" (by colour too)" if hue else ""}: what is in the first box on frame 0 is in the second box at 1 s (alike {moved_to:.2f}); the first box emptied (alike to itself {stayed_a:.2f}) and the second filled (alike to itself {stayed_b:.2f}); change {da:.0f} and {db:.0f} of 255',
                     'the picture does not show what the verdict says: the thing is not where the boxes say, or it does not really move from one to the other'))
    else:
        ok = max(da, db) >= 4
        rows.append(('M3', 'PASS' if ok else 'FAIL', f'proof: the face box changed by {max(da, db):.0f} of 255 between frame 0 and 1 s (needs 4)',
                     'the face does not change in the picture: make the change bigger, or it is not an event'))
    bad = []
    for nm, b in (('frame 0', A), ('1 s', B)):
        if b[0] < 0 or b[1] < 0 or b[2] > 1080 or b[3] > 1920:
            bad.append(f'at {nm} it is cut by the frame edge')
    for zx0, zy0, zx1, zy1, zn in ZONES:
        ov = max(0, min(B[2], zx1) - max(B[0], zx0)) * max(0, min(B[3], zy1) - max(B[1], zy0))
        if ov > 0.08 * (B[2] - B[0]) * (B[3] - B[1]):
            bad.append(f'where it rests is under {zn}')
    rows.append(('M4', 'FAIL' if bad else 'PASS', 'in frame: ' + ('; '.join(bad) if bad else 'whole inside the frame at both moments; its resting place is clear of YouTube\'s cover zones'),
                 'the main thing and what it acts on are whole in frame and clear of the cover zones (owner 2026-12-21)'))
    return rows, {'share': share, 'travel': travel, 'A': A, 'B': B}


def boxes_picture(frames, info, out):
    """frame 0 with the first box and the 1 s frame with the second, so the boxes can be checked by eye"""
    if not info:
        return
    cells = []
    for f, b, col in ((frames[0], info['A'], (0, 220, 255)), (frames[min(FPS, len(frames) - 1)], info['B'], (255, 220, 0))):
        g = f.copy(); hh, ww = g.shape[:2]; sx, sy = ww / 1080.0, hh / 1920.0
        cv2.rectangle(g, (int(b[0] * sx), int(b[1] * sy)), (int(b[2] * sx), int(b[3] * sy)), col, max(3, ww // 180))
        for zx0, zy0, zx1, zy1, _n in ZONES:
            ov = g.copy(); cv2.rectangle(ov, (int(zx0 * sx), int(zy0 * sy)), (int(zx1 * sx), int(zy1 * sy)), (40, 40, 255), -1)
            g = cv2.addWeighted(ov, 0.22, g, 0.78, 0)
        cells.append(cv2.resize(g, (432, 768), interpolation=cv2.INTER_AREA))
    cv2.imwrite(out, np.hstack(cells), [cv2.IMWRITE_JPEG_QUALITY, 88])


def strip(frames, out):
    os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
    idx1 = list(range(0, 24, 2)); idx2 = list(range(24, 60, 3))
    def row(idx):
        cells = []
        for i in idx:
            f = cv2.resize(frames[min(i, len(frames) - 1)], (216, 384), interpolation=cv2.INTER_AREA)
            cv2.putText(f, f'{i / FPS:.2f}s', (6, 376), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 0, 0), 4)
            cv2.putText(f, f'{i / FPS:.2f}s', (6, 376), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)
            cells.append(f)
        return np.hstack(cells)
    cv2.imwrite(out, np.vstack([row(idx1), row(idx2)]), [cv2.IMWRITE_JPEG_QUALITY, 88])


def judge(v, fp):
    """the by-eye verdict against its own answers. Returns [(id, status, text)]."""
    out = []
    def row(i, ok, text, fail='FAIL'):
        out.append((i, 'PASS' if ok else fail, text))
    if v is None:
        return [('V0', 'FAIL', 'no docs/<video>/hook_verdict.json: look at the strip and write it (--template makes the empty file)')]
    row('V0', same_print(v.get('frames'), fp), 'the verdict was written for THESE frames' if same_print(v.get('frames'), fp)
        else 'STALE: the opening changed after the verdict was written. Look at the new strip and judge it again')
    hap = (v.get('happens') or '').strip()
    bad = [b for b in BANNED if re.search(r'\b' + re.escape(b) + r'\b', hap.lower())]
    row('V1', len(hap.split()) >= 5 and not bad, f'what happens: "{hap}"' + (f'  (not an event: {", ".join(bad)})' if bad else ''))
    row('V3', len((v.get('alive') or '').split()) >= 3 and (v.get('alive') or '').strip().lower() not in ('nothing', 'none', 'only the camera'),
        f'still alive between 1 s and 2 s: "{(v.get("alive") or "").strip()}"')
    row('V4', len((v.get('unfinished') or '').split()) >= 4, f'unfinished at 1 s: "{(v.get("unfinished") or "").strip()}"')
    row('V5', len((v.get('clear') or '').split()) >= 4, f'clear air and in frame: "{(v.get("clear") or "").strip()}"')
    row('V6', len((v.get('beats_best') or '').split()) >= 5, f'beside the best opening: "{(v.get("beats_best") or "").strip()}"')
    row('V7', len((v.get('weakest') or '').split()) >= 4, f'weakest thing left: "{(v.get("weakest") or "").strip()}"')
    ver = (v.get('verdict') or '').strip().upper()
    if ver == 'VERY ENGAGING':
        row('V8', True, 'verdict: VERY ENGAGING')
    elif ver == 'GOOD':
        row('V8', False, 'verdict: GOOD. Good is not the bar. Redo the first second: three new versions of the EVENT, strips side by side, pick by eye')
    else:
        row('V8', False, f'verdict: {ver or "missing"}. The opening is rebuilt before anything else is built or delivered')
    return out


def self_test():
    ok = 0
    def check(name, cond):
        nonlocal ok
        print(f'  {"ok  " if cond else "FAIL"} {name}')
        ok += bool(cond)
        return cond
    rng = np.random.RandomState(4)
    bg = cv2.GaussianBlur((rng.rand(1920 // 4, 1080 // 4) * 255).astype(np.uint8), (0, 0), 6)
    bg = cv2.cvtColor(cv2.resize(bg, (1080, 1920)), cv2.COLOR_GRAY2BGR)
    def clip(kind):
        fr = []
        for i in range(61):
            f = bg.copy()
            if kind == 'push':
                s = 1 + 0.002 * i
                M = np.float32([[s, 0, 540 * (1 - s)], [0, s, 960 * (1 - s)]])
                f = cv2.warpAffine(f, M, (1080, 1920), borderMode=cv2.BORDER_REPLICATE)
            if kind == 'fly':
                k = min(1, i / 12); x = int(300 + 480 * k); y = int(1300 - 500 * k)
                cv2.circle(f, (x, y), int(170 - 80 * k), (245, 245, 245), -1); cv2.circle(f, (x, y), int(170 - 80 * k), (0, 0, 0), 14)
                x2 = int(780 - 60 * max(0, (i - 12) / 48));
                if i > 12: cv2.circle(f, (x2, 800), 6, (0, 0, 0), -1)
            if kind == 'frozen':
                cv2.circle(f, (300, 700), 60, (160, 160, 160), -1)
            fr.append(f)
        return fr
    all_ok = True
    FLY = {'mover_from': [130, 1130, 470, 1470], 'mover_to': [690, 710, 870, 890], 'face_change': ''}
    st = lambda kind, v: {r[0]: r[1] for r in measure(clip(kind), v)[0]}
    r = st('fly', FLY); all_ok &= check('a big thing in flight passes every measured row', set(r.values()) == {'PASS'})
    r = st('frozen', {**FLY, 'mover_from': [240, 640, 360, 760], 'mover_to': [600, 640, 720, 760]}); all_ok &= check('a thing that hangs still: the picture does not prove the travel (M3)', r['M3'] == 'FAIL')
    r = st('push', FLY); all_ok &= check('a camera push alone proves nothing (M3)', r['M3'] == 'FAIL')
    r = st('still', FLY); all_ok &= check('a still picture proves nothing (M3)', r['M3'] == 'FAIL')
    r = st('fly', {**FLY, 'mover_from': [250, 1250, 350, 1350]}); all_ok &= check('a thing 9 % of the width is too small (M1)', r['M1'] == 'FAIL')
    r = st('fly', {**FLY, 'mover_to': [690, 1500, 870, 1680]}); all_ok &= check('resting under the bottom zone fails (M4)', r['M4'] == 'FAIL')
    r = st('fly', {**FLY, 'mover_to': [930, 1000, 1110, 1180]}); all_ok &= check('cut by the frame edge fails (M4)', r['M4'] == 'FAIL')
    r = st('frozen', {'mover_from': [240, 640, 360, 760], 'mover_to': [240, 640, 360, 760], 'face_change': ''}); all_ok &= check('no travel and no face change fails (M2)', r['M2'] == 'FAIL')
    r = st('fly', {'mover_from': [130, 1130, 470, 1470], 'mover_to': [130, 1130, 470, 1470], 'face_change': 'scorn to alarm at 0.4 s'}); all_ok &= check('a face that changes needs no travel (M2, M3)', r['M2'] == 'PASS' and r['M3'] == 'PASS')
    all_ok &= check('no boxes fails', measure(clip('fly'), {})[0][0][1] == 'FAIL')
    fp = fingerprint(clip('fly'))
    good = {'frames': fp, **FLY, 'happens': 'A stone flies at his head and stops a hand from his brow', 'mover': 'the stone',
            'face_change': 'scorn to alarm at 0.4 s', 'alive': 'the stone keeps creeping at his brow', 'unfinished': 'it has not hit him yet', 'clear': 'whole, in clear sky right of his face',
            'beats_best': 'yes: a bigger faster event than eyes opening', 'weakest': 'the grey stone against a pale hill', 'verdict': 'VERY ENGAGING'}
    sj = lambda v, f=fp: [r[1] for r in judge(v, f)]
    all_ok &= check('a full honest verdict passes', 'FAIL' not in sj(good))
    all_ok &= check('no verdict file fails', 'FAIL' in sj(None))
    all_ok &= check('GOOD is not the bar', 'FAIL' in sj({**good, 'verdict': 'GOOD'}))
    all_ok &= check('"a stone hangs beside his face" is not an event', 'FAIL' in sj({**good, 'happens': 'A stone hangs in the air beside his face'}))
    all_ok &= check('"the camera pushes in on the giant" is not an event', 'FAIL' in sj({**good, 'happens': 'The camera pushes in on the giant slowly'}))
    all_ok &= check('"nothing" still moving after 1 s fails', 'FAIL' in sj({**good, 'alive': 'nothing'}))
    all_ok &= check('an empty "weakest" is not honest', 'FAIL' in sj({**good, 'weakest': ''}))
    all_ok &= check('a verdict for other frames is stale', 'FAIL' in sj(good, fingerprint(clip('push'))))
    all_ok &= check('the same frames re-encoded are still fresh', same_print(fp, fingerprint([cv2.GaussianBlur(f, (3, 3), 0) for f in clip('fly')])))
    print(f'\n  {ok} checks passed' if all_ok else '\n  SELF-TEST FAILED')
    sys.exit(0 if all_ok else 1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video', nargs='?')
    ap.add_argument('--name', help='the video name: docs/<name>/hook_verdict.json')
    ap.add_argument('--template', action='store_true', help='write an empty verdict file for these frames')
    ap.add_argument('--strip', help='where to write the strip (default out/qa/<name>_opening_strip.jpg)')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if cv2 is None:
        sys.exit('needs opencv-python')
    if a.self_test:
        return self_test()
    if not a.video:
        ap.error('give a video')
    name = a.name or re.sub(r'(_final|_v\d+.*|_draft.*)$', '', os.path.splitext(os.path.basename(a.video))[0])
    frames = read_frames(a.video)
    if len(frames) < 31:
        sys.exit('the video is shorter than one second')
    fp = fingerprint(frames)
    out = a.strip or f'out/qa/{name}_opening_strip.jpg'
    strip(frames, out)
    vpath = f'docs/{name}/hook_verdict.json'
    if a.template:
        os.makedirs(os.path.dirname(vpath), exist_ok=True)
        tpl = {'_how': 'Look at ' + out + ' (top row 0 to 0.73 s, every 2nd frame; bottom row 0.8 to 1.9 s; each frame is 216 px wide: multiply by 5 for picture pixels). Answer as a stranger with a thumb on the screen. Only VERY ENGAGING passes.',
               'frames': fp, **{k: ([0, 0, 0, 0] if k in ('mover_from', 'mover_to') else '') for k in FIELDS}, '_fields': FIELDS}
        json.dump(tpl, open(vpath, 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
        print(f'wrote {vpath}\nstrip: {out}')
        return
    v = json.load(open(vpath, encoding='utf-8')) if os.path.exists(vpath) else None
    print(f'\nTHE OPENING GATE — {a.video}\n  strip to look at: {out}\n')
    fails = warns = 0
    rows, info = measure(frames, v)
    boxes_picture(frames, info, out.replace('_strip.jpg', '_boxes.jpg'))
    for i, st, text, fix in rows:
        fails += st == 'FAIL'; warns += st == 'WARN'
        print(f'  {i:<4} {st:<4} {text}' + ('' if st == 'PASS' else f'\n            → {fix}'))
    print()
    for i, st, text in judge(v, fp):
        fails += st == 'FAIL'; warns += st == 'WARN'
        print(f'  {i:<4} {st:<4} {text}')
    print(f'\n  frames: {" ".join(fp)}')
    print(f'\n  OPENING GATE: {"FAIL" if fails else "PASS"} ({fails} fail, {warns} warn)' +
          ('' if not fails else '\n  The video is not delivered. Fix the first second FIRST, before any other work on this video.'))
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
