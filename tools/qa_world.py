#!/usr/bin/env python3
"""qa_world.py: the background, the objects and each shot of a DRAFT (stage 6, 2026-12-26). For NEW videos.

WHY. On 2026-12-26 every shot of the ten finished videos was looked at by eye: 224 shots, 119 of them WEAK or BAD
(docs/research/CHARACTERS_2026-12/06_WORLD_DIAGNOSIS.md). The faults that came back again and again were an empty
picture, a dark picture, a person the same colour as the wall, a floor that flashes, and an object from the wrong
century. This tool looks for those five in a draft, shot by shot, and says where to LOOK. It is a pointer, not a judge:
run `measure` to see how few of the faults found by eye it catches.

  python tools/qa_world.py check draft.mp4 --video <video> [--probe out/qa/life/<Comp>_probe.json] [--era <id>]
                                           [--json out/qa/world/<video>_world.json] [--sheet out.jpg]
  python tools/qa_world.py frame still.png [more.png ...]        (the picture checks on single stills)
  python tools/qa_world.py era --src src/<video> --era <id>      (the period check on scene code alone)
  python tools/qa_world.py cut video.mp4 --out <folder> [--name v]   (one middle frame a shot + shots.json: for a pass by eye)
  python tools/qa_world.py measure [--no-flicker]                (honest numbers against the 224 rows of the pass)
  python tools/qa_world.py --self-test

THE CHECKS, and what each can and cannot see
  EMPTY     one even, flat area fills 30 % of the picture or more, or 60 % of the picture is flat.            WARN
            Sees: a bare wall, a bare sky, a bare floor. Cannot see: whether that calm area is RIGHT (a night sky, a
            quiet wall behind a face). A close-up on a plain wall is reported too: look, then decide.
  DARK      half of the picture is darker than 20 % grey.                                                    WARN
            Sees: a night or cave shot that a phone in daylight turns to mud. Cannot see: "muddy" colour at
            normal brightness (it missed 7 of the 12 muddy shots of the pass).
  STANDOUT  a person's robe is the colour of what is around him (colour distance under 10; needs --probe).    WARN
            Sees: a brown robe on a brown wall. Cannot see: a dark head on a dark doorway, an object that blends,
            a person with no probe mark (a hand-drawn figure), or a person smaller than 30 px of head.
  ZONE      a head lower than y 1490 (under the caption and the buttons), a head within 50 px of a side (a
            tall phone cuts it), or a hand that HOLDS something under the buttons (needs --probe).            WARN
            Sees: people only. Cannot see: words and objects in those places: tools/qa_phone.py owns those.
  FLICKER   part of the picture flashes for single frames inside a shot (tools/qa_flicker.py, reused).        FAIL / WARN
            Sees: two floors at one height (the furnace paving). Cannot see: a flash of colour at equal brightness.
  ERA       the scene code uses a piece that does not belong to the video's period (needs --era or an
            `ERA: <id>` line in docs/<video>/cards.md).                                                       FAIL / WARN
            Sees: only the pieces in ERA_TRAPS below, by their names in code (a kit card only where the kit is
            called with it). Cannot see: anything drawn by hand in the scene, a card passed through a helper of
            the scene's own, a wrong shape with a right name, or a place that is wrong.

  NOT HERE: a thing that floats or sinks (tools/qa_truemotion.py checks that for things marked with <PhysMark>; an
  unmarked thing is seen by no tool), a prop's outline that meets a hand that does not hold it, a shadow that
  reads as a second figure, a wrong calendar. Those stay with the eye.

FINISHED VIDEOS. A video whose scene code does not say people="2027" is a finished video: every line is printed as
REPORT, nothing is a FAIL, and the exit code is 0. Nothing here asks for a finished video to be changed.

Exit code 1 only on FAIL in a new video.
"""
import argparse, glob, json, os, re, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROWS = os.path.join(ROOT, 'docs', 'research', 'CHARACTERS_2026-12', '06_rows')
SHOTS = os.path.join(ROOT, 'out', 'characters', 'stage6', 'shots')
PROBES = {'baptism': 'BaptismVideo', 'cana': 'CanaVideo', 'daniel80': 'DanielVideo', 'furnace': 'FurnaceVideo',
          'goliath': 'GoliathVideoV4', 'nicholas': 'NicholasVideo'}

EMPTY_BIG, EMPTY_FLAT = 0.30, 0.60     # the largest flat area, all flat areas together (share of the picture)
DARK_MEDIAN = 0.20                     # half the picture darker than this (0 black, 1 white)
STANDOUT_DE = 10.0                     # colour distance (CIE Lab, 8 bit) between the robe and what is around the person
LOW_Y, SIDE_X, BTN_X, BTN_Y = 1490, 50, 870, 640

# the period traps: (what is looked for in scene code, the eras where it is wrong, level, what to say)
BEFORE_ROME = ['before_abraham', 'egypt_middle_kingdom', 'patriarchs', 'egypt_new_kingdom', 'wilderness', 'judges_early_kings',
               'assyria', 'babylon', 'persia']
BEFORE_COINS = ['before_abraham', 'egypt_middle_kingdom', 'patriarchs', 'egypt_new_kingdom', 'wilderness', 'judges_early_kings', 'assyria']
ANCIENT = BEFORE_ROME + ['greek_maccabees', 'roman_judea', 'apostles_world', 'early_church']


def kit(card):
    """a kit card where the kit itself is called with it: heldKit('x'), propChar3('x'), <KitProp id="x">, <KitHeld id="x">, {id: 'x'} in a
    scatter list. A bare word 'x' elsewhere (a far figure's headKind: 'helmet') is NOT a kit card and is left alone."""
    q = r"['\"]" + card + r"['\"]"
    return r"(?:heldKit|propChar3)\(\s*" + q + r"|\bid\s*[:=]\s*\{?\s*" + q


def said(key, val):
    """a look value where it is really set: head: 'crown', head="crown", head = 'crown', head: isKing ? 'crown' : 'none'"""
    q = r"['\"]" + val + r"['\"]"
    return r"\b" + key + r"\s*(?::|=(?!=))\s*\{?\s*(?:[\w.!()&| ]{1,60}\?\s*(?:['\"]\w+['\"]\s*:\s*)?)?" + q


def part(names):
    """a drawn part known by its NAME only: <LatinCross ...>, <BookOnPalm ...>. A thing drawn under another name is not seen."""
    return r"<(?:\w+\.)?(?:" + names + r")\b"


ERA_TRAPS = [
    (said('head', 'crown'), ANCIENT, 'WARN',
     "head 'crown' is a ring of points, a crown of the Middle Ages. Babylon: head 'babylonCap'. Persia: head 'persianCrown'. Israel and Judah: 'diadem' or 'band'"),
    (said('helm', 'roman(?:Crest)?'), BEFORE_ROME + ['greek_maccabees'], 'FAIL',
     "a Roman iron helmet, centuries early. Israel and the Philistines about 1000 BC: helm 'bronze' (a domed cap); a Philistine: head 'featherBand'"),
    (said('helm', 'nasal'), ANCIENT, 'FAIL', "helm 'nasal' is a helmet of about AD 1000. Use helm 'bronze' (about 1000 BC) or 'roman' (first century)"),
    (said('armor', 'mail'), BEFORE_ROME, 'WARN', "armor 'mail' is the Roman mail shirt. Before Rome: armor 'scale' (bronze scales, 1 Samuel 17:5)"),
    (kit('gladius'), BEFORE_ROME, 'FAIL', "the kit card 'gladius' is a Roman short sword"),
    (kit('ovalShield'), BEFORE_ROME, 'FAIL', "the kit card 'ovalShield' is a Roman auxiliary's shield. About 1000 BC: the card 'roundShield'"),
    (kit('helmet'), BEFORE_ROME, 'FAIL', "the kit card 'helmet' is a Roman helmet. About 1000 BC: the card 'bronzeCap'"),
    (kit('coins'), BEFORE_COINS, 'FAIL', "the kit card 'coins': there were no coins before about 600 BC. Silver was weighed: the card 'balance'"),
    (kit('ossuary'), BEFORE_ROME + ['greek_maccabees'], 'WARN', "the kit card 'ossuary' (a bone box) belongs to Judea of about 20 BC to AD 135"),
    (kit('waxTablet'), ['before_abraham', 'egypt_middle_kingdom', 'patriarchs', 'egypt_new_kingdom', 'wilderness', 'judges_early_kings'], 'WARN',
     "the kit card 'waxTablet' is a Greek and Roman thing"),
    (part(r"\w*Codex\w*|BookOnPalm|OpenBook|Bible\w*"), BEFORE_ROME + ['greek_maccabees', 'roman_judea'], 'WARN', "a book with pages: they read from SCROLLS then (books with pages spread from about AD 100)"),
    (part(r"Glass(?:Window|Pane)\w*|StainedGlass\w*|\w*WindowGlass"), BEFORE_ROME + ['greek_maccabees'], 'WARN', "a window with glass: windows then were small openings, with a wooden lattice, a shutter or a cloth"),
    (part(r"Latin(?:Cross)\w*|ThreeBarCross|ChurchCross\w*"), BEFORE_ROME + ['greek_maccabees'], 'WARN', "a Christian cross as a sign, before Christ"),
]


def no_comments(txt):
    """the code with its comments blanked out, line numbers kept: a word in a comment is not a thing in the picture"""
    blank = lambda m: re.sub(r'[^\n]', ' ', m.group(0))
    txt = re.sub(r'/\*.*?\*/', blank, txt, flags=re.S)
    return re.sub(r'(?m)(?<![:\w"\'`/])//.*$', blank, txt)


# ------------------------------------------------------------------ the picture
def pic_stats(img):
    """img: BGR, any size. Returns the numbers the picture checks use."""
    import cv2
    small = cv2.resize(img, (270, 480), interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY).astype(np.float32)
    mu = cv2.blur(g, (9, 9)); sd = np.sqrt(np.maximum(0, cv2.blur(g * g, (9, 9)) - mu * mu))
    flat = (sd < 1.6).astype(np.uint8)
    n, _lab, st, _c = cv2.connectedComponentsWithStats(flat, connectivity=4)
    big = max([int(st[i, cv2.CC_STAT_AREA]) for i in range(1, n)] or [0]) / float(flat.size)
    L = cv2.cvtColor(small, cv2.COLOR_BGR2LAB)[:, :, 0].astype(np.float32) / 255.0
    return {'flat': round(float(flat.mean()), 3), 'big': round(float(big), 3), 'median': round(float(np.median(L)), 3)}


def pic_lines(st):
    out = []
    if st['big'] >= EMPTY_BIG or st['flat'] >= EMPTY_FLAT:
        out.append(('WARN', 'EMPTY', 'one flat area is %d %% of the picture, %d %% of the picture is flat: is the place bare, or is that calm area wanted?'
                    % (round(st['big'] * 100), round(st['flat'] * 100))))
    if st['median'] < DARK_MEDIAN:
        out.append(('WARN', 'DARK', 'half the picture is darker than %d %% grey (the middle value is %d %%): on a phone in daylight this goes to mud'
                    % (round(DARK_MEDIAN * 100), round(st['median'] * 100))))
    return out


# ------------------------------------------------------------------ the people (from the probe)
def people_at(probe, frame):
    """the people the probe saw nearest to that frame: [{rid, head: (cx, cy, r), scr: {...}, held: [(x, y)]}]"""
    fr = probe.get('frames', {})
    if isinstance(fr, list): marks = fr[min(max(0, frame), len(fr) - 1)] if fr else []
    else:
        ev = int(probe.get('every', 1) or 1); key = str(frame - frame % ev)
        marks = fr.get(key) or fr.get(str(frame)) or []
    if isinstance(marks, dict): marks = marks.get('marks', [])
    rigs = {m['rid']: m for m in marks if m.get('part') == 'rig'}
    out = []
    for m in marks:
        if m.get('part') != 'head' or m.get('op', 1) < 0.5: continue
        s = m['scr']; r = abs(s['r'][0] - s['c'][0]) or abs(s['b'][1] - s['c'][1])
        held = []
        for h in marks:
            if h.get('rid') == m['rid'] and h.get('part') in ('handl', 'handr') and h.get('info', {}).get('held'):
                held.append(tuple(h['scr']['w']))
        out.append({'rid': m['rid'], 'head': (s['c'][0], s['c'][1], r), 'top': s['t'][1], 'scr': rigs.get(m['rid'], {}).get('scr'), 'held': held})
    return out


def standout(img, person):
    """colour distance between the robe (the box between shoulders and hips) and a band around the person. None = cannot tell."""
    import cv2
    s = person.get('scr'); cx, cy, r = person['head']
    if not s or r < 30 or not all(k in s for k in ('SL', 'SR', 'hipL', 'hipR')): return None
    H, W = img.shape[:2]; lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB).astype(np.float32)
    x0 = min(s['SL'][0], s['SR'][0], cx - r); x1 = max(s['SL'][0], s['SR'][0], cx + r); y0 = person['top']
    y1 = s['foot'][1] if 'foot' in s else s['hipL'][1]; bw = max(1.0, x1 - x0)
    tor = np.zeros((H, W), np.uint8); cv2.fillPoly(tor, [np.array([s['SL'], s['SR'], s['hipR'], s['hipL']], np.int32)], 1)
    body = np.zeros((H, W), np.uint8); cv2.rectangle(body, (int(x0 - 0.1 * bw), int(y0 - 0.05 * bw)), (int(x1 + 0.1 * bw), int(y1)), 1, -1)
    ring = np.zeros((H, W), np.uint8); cv2.rectangle(ring, (int(x0 - 0.5 * bw), int(y0 - 0.3 * bw)), (int(x1 + 0.5 * bw), int(min(y1, s['hipL'][1]))), 1, -1)
    ring[body > 0] = 0
    if int(tor.sum()) < 400 or int(ring.sum()) < 400: return None
    return float(np.linalg.norm(lab[tor > 0].mean(0) - lab[ring > 0].mean(0)))


def people_lines(img, people):
    out = []
    for p in people:
        cx, cy, r = p['head']
        if r < 30: continue
        de = standout(img, p) if img is not None else None
        if de is not None and de < STANDOUT_DE:
            out.append(('WARN', 'STANDOUT', 'the robe of %s is nearly the colour of what is around it (colour distance %.0f, under %d): a darker or lighter ground, or a rim of light'
                        % (p['rid'], de, STANDOUT_DE)))
        if cy > LOW_Y: out.append(('WARN', 'ZONE', 'the head of %s is at y %d, lower than %d: under the caption and the buttons' % (p['rid'], cy, LOW_Y)))
        elif cx < SIDE_X or cx > 1080 - SIDE_X:
            if 0 <= cx <= 1080: out.append(('WARN', 'ZONE', 'the head of %s is at x %d, within %d px of the side: a tall phone cuts it' % (p['rid'], cx, SIDE_X)))
        for hx, hy in p['held']:
            if 0 <= hx <= 1080 and ((hy > LOW_Y and hy < 1920) or (hx > BTN_X and hy > BTN_Y)):
                out.append(('WARN', 'ZONE', 'a hand of %s HOLDS something at x %d y %d: under the buttons' % (p['rid'], hx, hy)))
    return out


# ------------------------------------------------------------------ the period
def era_of(video):
    p = os.path.join(ROOT, 'docs', video, 'cards.md')
    if os.path.exists(p):
        m = re.search(r'(?m)^\s*ERA:\s*([a-z0-9_]+)', open(p, encoding='utf-8').read())
        if m: return m.group(1)
    return None


def era_scan(src, era):
    """[(level, 'ERA', text)] for every trap of that era found in the scene code under `src`"""
    out = []
    files = sorted(glob.glob(os.path.join(src, '**', '*.tsx'), recursive=True) + glob.glob(os.path.join(src, '**', '*.ts'), recursive=True))
    for pat, eras, lev, say in ERA_TRAPS:
        if era not in eras: continue
        for f in files:
            txt = no_comments(open(f, encoding='utf-8', errors='replace').read())
            for m in re.finditer(pat, txt):
                line = txt.count('\n', 0, m.start()) + 1
                out.append((lev, 'ERA', '%s:%d  %s (the video says ERA: %s)' % (os.path.relpath(f, ROOT).replace('\\', '/'), line, say, era)))
                break
    return out


def is_new(video):
    """a NEW video says people="2027" in its scene code; every other video is a finished one (report only)"""
    for f in glob.glob(os.path.join(ROOT, 'src', video, '**', '*.tsx'), recursive=True):
        if 'people="2027"' in open(f, encoding='utf-8', errors='replace').read(): return True
    return False


# ------------------------------------------------------------------ shots
def cuts_from(small):
    """small: (n, h, w, 3) int16. Returns [(first frame, last frame)] of every shot (hard cuts)."""
    n = len(small)
    if n < 2: return [(0, max(0, n - 1))]
    d = np.abs(small[1:] - small[:-1]).mean(axis=(1, 2, 3)); cuts = []
    for i in range(len(d)):
        nb = np.concatenate([d[max(0, i - 6):i], d[i + 1:min(len(d), i + 7)]])
        med = float(np.median(nb)) if len(nb) else 0.0
        if d[i] > 14 and d[i] > 4.0 * (med + 0.6): cuts.append(i + 1)
    merged = []
    for c in cuts:
        if merged and c - merged[-1] < 8: continue
        merged.append(c)
    b = [0] + merged + [n]
    return [(b[k], b[k + 1] - 1) for k in range(len(b) - 1)]


def read_small(path):
    import cv2
    cap = cv2.VideoCapture(path); fps = cap.get(cv2.CAP_PROP_FPS) or 30.0; small = []
    while True:
        ok, f = cap.read()
        if not ok: break
        small.append(cv2.resize(f, (54, 96), interpolation=cv2.INTER_AREA).astype(np.int16))
    cap.release()
    return (np.stack(small) if small else np.zeros((0, 96, 54, 3), np.int16)), fps


def grab(path, frames):
    import cv2
    want = set(frames); out = {}; cap = cv2.VideoCapture(path); i = 0
    while want:
        ok, f = cap.read()
        if not ok: break
        if i in want: out[i] = f; want.discard(i)
        i += 1
    cap.release()
    return out


def flicker_rows(path):
    """[(verdict, t0, t1, n flashes, share)] from tools/qa_flicker.py (reused, not copied)"""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import qa_flicker
    bl, fps, _keep = qa_flicker.read_blocks(path)
    rows, _worst = qa_flicker.judge(bl, fps)
    return [(v, a / fps, b / fps, n, float(share)) for v, a, b, n, share, _heat, _fr in rows]


# ------------------------------------------------------------------ commands
def cmd_cut(a):
    import cv2
    name = a.name or os.path.splitext(os.path.basename(a.video))[0]
    os.makedirs(a.out, exist_ok=True)
    small, fps = read_small(a.video); shots = cuts_from(small); mids = [f0 + (f1 - f0 + 1) // 2 for f0, f1 in shots]
    got = grab(a.video, mids); rows = []
    for k, ((f0, f1), mid) in enumerate(zip(shots, mids)):
        fn = '%s_s%02d_f%04d.jpg' % (name, k + 1, mid)
        if mid in got: cv2.imwrite(os.path.join(a.out, fn), got[mid], [cv2.IMWRITE_JPEG_QUALITY, 95])
        rows.append({'n': k + 1, 'f0': f0, 'f1': f1, 't0': round(f0 / fps, 2), 't1': round((f1 + 1) / fps, 2), 'frame': fn})
    json.dump({'video': name, 'fps': fps, 'frames': int(len(small)), 'shots': rows}, open(os.path.join(a.out, 'shots.json'), 'w', encoding='utf-8'), indent=1)
    print('CUT: %d shots, %d frames, one picture a shot in %s' % (len(rows), len(small), a.out))
    return 0


def cmd_frame(a):
    import cv2
    bad = 0
    for p in a.pictures:
        img = cv2.imread(p)
        if img is None: print('NOT READ  %s' % p); bad += 1; continue
        lines = pic_lines(pic_stats(img))
        for lev, code, txt in lines: print('%-5s %-9s %s: %s' % (lev, code, os.path.basename(p), txt))
        if not lines: print('ok    %s: not empty, not dark (people, period and flicker need `check`)' % os.path.basename(p))
    return 1 if bad else 0


def cmd_era(a):
    if not os.path.isdir(a.src): print('ERA: NOT RUN - there is no folder %s' % a.src); return 2
    if a.era not in known_eras(): print('ERA: NOT RUN - no era is called "%s" (python tools/era_card.py find "<story>")' % a.era); return 2
    lines = era_scan(a.src, a.era)
    for lev, code, txt in lines: print('%-5s %-9s %s' % (lev, code, txt))
    print('ERA: %s - %d trap(s) of the era %s found in %s (only the %d traps this tool knows by name)' % (
        'FAIL' if any(l[0] == 'FAIL' for l in lines) else 'WARN' if lines else 'PASS', len(lines), a.era, a.src, len(ERA_TRAPS)))
    return 1 if any(l[0] == 'FAIL' for l in lines) else 0


class NotRun(Exception):
    """the check could not look at the film at all: never a PASS"""


def read_probe(probe):
    """(the probe or None, what is wrong with it or None)"""
    if not probe: return None, None
    if not os.path.exists(probe): return None, 'the probe file is not there: %s' % probe
    try: pr = json.load(open(probe, encoding='utf-8'))
    except (ValueError, OSError) as e: return None, 'the probe file cannot be read (%s): %s' % (type(e).__name__, probe)
    if not isinstance(pr, dict) or not pr.get('frames'): return None, 'the probe file holds no frames: %s' % probe
    return pr, None


def known_eras():
    return set(ANCIENT + ['constantine_fathers', 'byzantium', 'medieval_west', 'reformation', 'c18_c19', 'c20', 'today'])


def check_video(path, video=None, probe=None, era=None, src=None, flicker=True):
    """the whole check. Returns {shots: [...], lines: [(level, code, where, text)], new: bool}"""
    if not os.path.isfile(path): raise NotRun('there is no such film: %s' % path)
    if video and not os.path.isdir(os.path.join(ROOT, 'src', video)) and not src: raise NotRun('there is no folder src/%s: is the name after --video right?' % video)
    small, fps = read_small(path)
    if not len(small): raise NotRun('the film holds no picture that can be read: %s' % path)
    shots = cuts_from(small); mids = [f0 + (f1 - f0 + 1) // 2 for f0, f1 in shots]
    got = grab(path, mids); lines = []; rows = []
    pr, bad_probe = read_probe(probe)
    if bad_probe: lines.append(('WARN', 'INPUT', 'probe', bad_probe + ' (STANDOUT and ZONE were NOT looked at)'))
    for k, ((f0, f1), mid) in enumerate(zip(shots, mids)):
        where = 'shot %2d  %5.2f-%5.2f s' % (k + 1, f0 / fps, (f1 + 1) / fps); img = got.get(mid)
        if img is None: continue
        st = pic_stats(img); mine = pic_lines(st)
        if pr: mine += people_lines(img, people_at(pr, mid))
        rows.append({'n': k + 1, 't0': round(f0 / fps, 2), 't1': round((f1 + 1) / fps, 2), 'frame': mid, **st, 'codes': sorted({c for _l, c, _t in mine})})
        lines += [(lev, code, where, txt) for lev, code, txt in mine]
    if flicker and len(small) > 2:
        for v, t0, t1, n, share in flicker_rows(path):
            lines.append((v, 'FLICKER', 'shot     %5.2f-%5.2f s' % (t0, t1), '%d single-frame flash(es), up to %d %% of the picture: two surfaces at one height? (tools/qa_flicker.py --sheet shows where)' % (n, round(share * 100))))
    era = era or (era_of(video) if video else None); src = src or (os.path.join(ROOT, 'src', video) if video else None)
    if era and era not in known_eras(): lines.append(('WARN', 'INPUT', 'era', 'no era is called "%s" (python tools/era_card.py find "<story>" gives the name): the period was NOT looked at' % era)); era = None
    if era and src and os.path.isdir(src):
        lines += [(lev, code, 'code', txt) for lev, code, txt in era_scan(src, era)]
    return {'shots': rows, 'lines': lines, 'new': bool(video) and is_new(video), 'era': era, 'probe': bool(pr), 'fps': fps}


def cmd_check(a):
    try: res = check_video(a.video, a.name, a.probe, a.era, a.src, not a.no_flicker)
    except NotRun as e:
        print('RESULT: NOT RUN - %s. Nothing was looked at: this is not a pass' % e); return 2
    new = res['new'] or a.new
    for lev, code, where, txt in res['lines']:
        print('%-6s %-9s %s: %s' % (lev if new else 'REPORT', code, where, txt))
    n_fail = sum(1 for l in res['lines'] if l[0] == 'FAIL'); n_warn = sum(1 for l in res['lines'] if l[0] == 'WARN')
    miss = []
    if not a.name and not a.new: miss.append('no --video name given: a NEW video needs it, or nothing here counts')
    if not res['probe']: miss.append('no probe: STANDOUT and ZONE not looked at')
    if not res['era']: miss.append('no ERA: the period not looked at')
    if a.no_flicker: miss.append('FLICKER not looked at')
    if not new: result = 'REPORT ONLY'
    else: result = 'FAIL' if n_fail else 'WARN' if n_warn else 'PASS'
    tail = ('; ' + '; '.join(miss)) if miss else ''
    if not new:
        print('RESULT: REPORT ONLY - a finished video (its scene code does not say people="2027"): %d shot(s), %d line(s), nothing here is a FAIL and nothing asks for a change%s' % (len(res['shots']), len(res['lines']), tail))
    else:
        print('RESULT: %s - %d shot(s), %d FAIL, %d WARN%s. Every line is a place to LOOK: this tool misses most faults an eye finds (see `measure`)' % (result, len(res['shots']), n_fail, n_warn, tail))
    if a.json:
        os.makedirs(os.path.dirname(os.path.abspath(a.json)), exist_ok=True)
        json.dump({'video': a.name, 'file': a.video, 'result': result, 'new': new, 'era': res['era'], 'probe': res['probe'], 'shots': res['shots'],
                   'lines': [{'level': l, 'code': c, 'where': w, 'text': t} for l, c, w, t in res['lines']]}, open(a.json, 'w', encoding='utf-8'), indent=1)
    if a.sheet: sheet(a.video, res, a.sheet)
    return 1 if (new and n_fail) else 0


def sheet(path, res, out):
    """one small picture a shot, a coloured edge on every shot with a line (orange WARN, red FAIL)"""
    import cv2
    got = grab(path, [r['frame'] for r in res['shots']]); tiles = []
    bad = {}
    for lev, _code, where, _txt in res['lines']:
        m = re.match(r'shot\s+(\d+)\s', where)
        if m: bad[int(m.group(1))] = 'FAIL' if lev == 'FAIL' or bad.get(int(m.group(1))) == 'FAIL' else 'WARN'
    for r in res['shots']:
        im = got.get(r['frame'])
        if im is None: continue
        t = cv2.resize(im, (180, 320), interpolation=cv2.INTER_AREA)
        if r['n'] in bad: cv2.rectangle(t, (0, 0), (179, 319), (0, 0, 230) if bad[r['n']] == 'FAIL' else (0, 150, 255), 8)
        tiles.append(t)
    if not tiles: return
    cols = 8; rows_n = (len(tiles) + cols - 1) // cols
    big = np.full((rows_n * 326, cols * 186, 3), 24, np.uint8)
    for i, t in enumerate(tiles): big[(i // cols) * 326:(i // cols) * 326 + 320, (i % cols) * 186:(i % cols) * 186 + 180] = t
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True); cv2.imwrite(out, big, [cv2.IMWRITE_JPEG_QUALITY, 88])


# ------------------------------------------------------------------ honest numbers against the pass
def cmd_measure(a):
    import cv2
    files = sorted(glob.glob(os.path.join(ROWS, '*.json')))
    if not files: print('MEASURE: the rows of the pass are not here (%s)' % ROWS); return 1
    shots = []; flick = {}
    for f in files:
        d = json.load(open(f, encoding='utf-8')); v = d['video']
        pr = None
        pp = os.path.join(ROOT, 'out', 'qa', '%s_probe.json' % PROBES.get(v, '-'))
        if os.path.exists(pp): pr = json.load(open(pp, encoding='utf-8'))
        if not a.no_flicker and os.path.exists(os.path.join(ROOT, d['mp4'])):
            flick[v] = flicker_rows(os.path.join(ROOT, d['mp4']))
        for r in d['shots']:
            p = os.path.join(SHOTS, v, r['frame']); img = cv2.imread(p)
            if img is None: continue
            codes = {c for _l, c, _t in pic_lines(pic_stats(img))}
            fn = int(re.search(r'_f(\d+)', r['frame']).group(1))
            if pr: codes |= {c for _l, c, _t in people_lines(img, people_at(pr, fn))}
            if v in flick and any(t0 < r['t1'] - 0.1 and t1 > r['t0'] + 0.1 for _v, t0, t1, _n, _s in flick[v]): codes.add('FLICKER')
            shots.append({'v': v, 'n': r['n'], 'mark': r['mark'], 'kinds': {x['kind'] for x in r['faults']}, 'codes': codes, 'probe': bool(pr)})
    print('MEASURE: %d shots of %d finished videos, marked by eye on 2026-12-26 (GOOD %d, FINE %d, WEAK %d, BAD %d)' % (
        len(shots), len(files), *(sum(1 for s in shots if s['mark'] == m) for m in ('GOOD', 'FINE', 'WEAK', 'BAD'))))
    print('  "catches" = shots where the eye named that kind of fault and the check has a line. "false alarms" = shots the eye marked')
    print('  GOOD or FINE with no fault of that kind, where the check has a line anyway.')
    table = [('EMPTY', 'empty', False), ('DARK', 'muddy', False), ('STANDOUT', 'figure_ground', True), ('ZONE', 'forbidden_zone', True), ('FLICKER', 'flicker', False)]
    res = {}
    for code, kind, need in table:
        if code == 'FLICKER' and a.no_flicker: print('  %-9s not measured (--no-flicker)' % code); continue
        pool = [s for s in shots if (s['probe'] or not need) and (code != 'FLICKER' or s['v'] in flick)]
        E = [s for s in pool if kind in s['kinds']]; N = [s for s in pool if kind not in s['kinds'] and s['mark'] in ('GOOD', 'FINE')]
        c = sum(1 for s in E if code in s['codes']); fa = sum(1 for s in N if code in s['codes'])
        res[code] = (c, len(E), fa, len(N))
        print('  %-9s catches %2d of %2d shots with the fault "%s"; false alarms on %2d of %3d clean GOOD or FINE shots%s' % (
            code, c, len(E), kind, fa, len(N), ' (only the %d shots of the six videos that have a probe)' % len(pool) if need else ''))
    eras = 0; hits = []
    for f in files:
        d = json.load(open(f, encoding='utf-8')); v = d['video']; era = d.get('era'); src = os.path.join(ROOT, 'src', v)
        ids = [e for e in re.findall(r'[a-z0-9_]+', str(era or '')) if e in ANCIENT + ['constantine_fathers', 'byzantium', 'medieval_west', 'reformation', 'c18_c19', 'c20', 'today']]
        if not ids or not os.path.isdir(src): continue
        eras += 1
        found = era_scan(src, ids[0])
        if found: hits.append('%s (%s): %d' % (v, ids[0], len(found)))
    print('  ERA       scene code of %d finished videos read with the era the pass wrote down: traps found in %d (%s)' % (eras, len(hits), '; '.join(hits) or 'none'))
    tot = sum(1 for s in shots if s['mark'] in ('WEAK', 'BAD')); any_line = sum(1 for s in shots if s['mark'] in ('WEAK', 'BAD') and s['codes'])
    clean = [s for s in shots if s['mark'] in ('GOOD', 'FINE')]; clean_line = sum(1 for s in clean if s['codes'])
    print('  ALL       of the %d shots marked WEAK or BAD, %d have at least one line; so do %d of the %d shots marked GOOD or FINE' % (tot, any_line, clean_line, len(clean)))
    print('MEASURE: done. Read it plainly: these checks point at a small part of what an eye finds, and they also point at good shots. A line means LOOK.')
    return 0


# ------------------------------------------------------------------ self-test
def self_test():
    import cv2, tempfile
    ok = True; n = 0

    def t(name, cond):
        nonlocal ok, n
        n += 1
        if not cond: ok = False
        print('%s  %s' % ('ok  ' if cond else 'FAIL', name))

    rng = np.random.RandomState(7)
    bare = np.full((1920, 1080, 3), (150, 190, 215), np.uint8); cv2.circle(bare, (540, 900), 120, (40, 60, 90), -1)
    busy = (rng.rand(96, 54, 3) * 255).astype(np.uint8); busy = cv2.resize(busy, (1080, 1920), interpolation=cv2.INTER_CUBIC)
    half = busy.copy(); half[:, :] = (half * 0.6 + 60).astype(np.uint8); half[0:500, :] = (200, 170, 120)
    dark = (busy.astype(np.float32) * 0.12).astype(np.uint8)
    codes = lambda im: {c for _l, c, _t in pic_lines(pic_stats(im))}
    t('a bare wall with one small thing is EMPTY', 'EMPTY' in codes(bare))
    t('a picture full of detail is not EMPTY', 'EMPTY' not in codes(busy))
    t('a quarter of plain sky over a full picture is not EMPTY', 'EMPTY' not in codes(half))
    t('a picture at 12 % brightness is DARK', 'DARK' in codes(dark))
    t('a picture at normal brightness is not DARK', 'DARK' not in codes(busy) and 'DARK' not in codes(bare))

    def person(cx=540, cy=700, r=110, held=None):
        marks = [{'rid': 'r1', 'part': 'head', 'op': 1, 'scr': {'c': [cx, cy], 'r': [cx + r, cy], 't': [cx, cy - r], 'b': [cx, cy + r]}},
                 {'rid': 'r1', 'part': 'rig', 'op': 1, 'scr': {'SL': [cx - 100, cy + 130], 'SR': [cx + 100, cy + 130], 'hipL': [cx - 95, cy + 420], 'hipR': [cx + 95, cy + 420], 'foot': [cx, cy + 720]}}]
        if held: marks.append({'rid': 'r1', 'part': 'handr', 'op': 1, 'info': {'held': True}, 'scr': {'w': list(held)}})
        return {'every': 3, 'frames': {'0': marks}}

    wall = np.full((1920, 1080, 3), (96, 132, 168), np.uint8)
    same = wall.copy(); cv2.rectangle(same, (440, 830), (640, 1120), (100, 136, 170), -1)
    other = wall.copy(); cv2.rectangle(other, (440, 830), (640, 1120), (120, 40, 110), -1)
    pc = lambda im, pr, f=0: {c for _l, c, _t in people_lines(im, people_at(pr, f))}
    t('a robe the colour of the wall is STANDOUT', 'STANDOUT' in pc(same, person()))
    t('a purple robe on a tan wall is not STANDOUT', 'STANDOUT' not in pc(other, person()))
    t('the probe frame nearest below is used (frame 2 reads frame 0)', 'STANDOUT' in pc(same, person(), 2))
    t('a head of 20 px is left alone (too small to judge)', pc(same, person(r=20)) == set())
    t('a head at y 1600 is ZONE', 'ZONE' in pc(other, person(cy=1600)))
    t('a head 30 px from the side is ZONE', 'ZONE' in pc(other, person(cx=30)))
    t('a head in the middle is not ZONE', 'ZONE' not in pc(other, person()))
    t('a holding hand under the buttons is ZONE', 'ZONE' in pc(other, person(held=(950, 1200))))
    t('a holding hand at the chest is not ZONE', 'ZONE' not in pc(other, person(held=(600, 900))))
    t('a person with no rig mark gives no line and no crash', people_lines(same, [{'rid': 'x', 'head': (540, 700, 110), 'top': 590, 'scr': None, 'held': []}]) == [])

    with tempfile.TemporaryDirectory() as td:
        open(os.path.join(td, 'Cast.tsx'), 'w', encoding='utf-8').write("const KING = {robe: '#532', head: 'crown'};\nconst G = {helm: 'roman'};\nconst p = heldKit('coins', {t});\n")
        e = lambda era: [(l, x) for l, _c, x in era_scan(td, era)]
        t('a crown in Babylon is found (WARN)', any(l == 'WARN' and "'crown'" in x for l, x in e('babylon')))
        t('a Roman helmet about 1000 BC is found (FAIL)', any(l == 'FAIL' and 'Roman iron helmet' in x for l, x in e('judges_early_kings')))
        t('coins about 1000 BC are found (FAIL)', any(l == 'FAIL' and 'no coins' in x for l, x in e('judges_early_kings')))
        t('coins in Babylon are not called a trap (silver was weighed, but coins existed elsewhere: left to the eye)', not any('no coins' in x for _l, x in e('babylon')))
        t('the same code in Roman Judea: only the crown', [l for l, _x in e('roman_judea')] == ['WARN'])
        open(os.path.join(td, 'Far.tsx'), 'w', encoding='utf-8').write("const far = {headKind: 'helmet', carry: 'coins'};\nconst a = <KitProp id=\"gladius\" x={1} />;\nconst list = [{id: 'ovalShield', x: 1}];\n")
        got = [x for _l, x in e('judges_early_kings')]
        t("a bare word is no kit card (headKind: 'helmet' is left alone)", not any('Far.tsx:1' in x for x in got))
        t('a kit card is found in <KitProp id=...> and in a scatter list', any('Far.tsx:2' in x for x in got) and any('Far.tsx:3' in x for x in got))
        os.remove(os.path.join(td, 'Far.tsx'))
        t('the same code in the Middle Ages: nothing', e('medieval_west') == [])
        t('the line names the file and the line number', any(re.search(r'Cast\.tsx:2 ', x) for _l, x in e('judges_early_kings')))
        open(os.path.join(td, 'Other.tsx'), 'w', encoding='utf-8').write("// a helmet of bronze\nconst a = {helm: 'bronze', head: 'persianCrown'};\n")
        os.remove(os.path.join(td, 'Cast.tsx'))
        t("the period pieces of stage 6 are no trap (helm 'bronze', head 'persianCrown')", era_scan(td, 'persia') == [] and era_scan(td, 'judges_early_kings') == [])

    with tempfile.TemporaryDirectory() as td:   # the checker's own cases (2026-12-26)
        w1 = lambda s: open(os.path.join(td, 'A.tsx'), 'w', encoding='utf-8').write(s)
        hit = lambda era: len(era_scan(td, era))
        w1("// never helm: 'roman' here\n/* head: 'crown'\n is wrong */\nconst a = 1;\n"); t('a trap named only in a comment is no trap', hit('judges_early_kings') == 0)
        w1("const u = 'https://x.y/z'; const k = {helm: 'roman'};\n"); t('a web address in a line does not hide the trap after it', hit('judges_early_kings') == 1)
        w1("const k = {head: isKing ? 'crown' : 'none'};\n"); t("a crown behind a question mark is found", hit('persia') == 1)
        w1("const k = {head: isKing ? 'none' : 'crown'};\nif (look.head === 'crown') x();\n"); t('a crown after the colon is found once, a comparison is not a crown', hit('persia') == 1)
        w1("const b = <Person helm=\"roman\" />;\n"); t('a Roman helmet given as a JSX value is found', hit('judges_early_kings') == 1)
        w1("const b = <><BookOnPalm /><LatinCross s={1} /><StainedGlass /></>;\n"); t('a book with pages, glass and a church cross in Persia: three traps', hit('persia') == 3)
        t('the same three in the early church: none', hit('early_church') == 0)
        bp = os.path.join(td, 'p.json'); open(bp, 'w').write('{broken')
        t('a broken probe is named, no crash', read_probe(bp)[0] is None and 'cannot be read' in read_probe(bp)[1] and 'not there' in read_probe(bp + 'x')[1] and read_probe(None) == (None, None))
        for nm, kw in (('a film that is not there', {}), ('a wrong video name', {'video': 'no_such_video_xyz'})):
            try: check_video(os.path.join(td, 'none.mp4') if not kw else bp, **kw); r = False
            except NotRun: r = True
            t('%s is NOT RUN, never a PASS' % nm, r)

    a = np.zeros((40, 96, 54, 3), np.int16); a[10:25] += 120; a[25:] += 30; a[12:14, :10] += 9
    sh = cuts_from(a)
    t('two hard cuts give three shots', sh == [(0, 9), (10, 24), (25, 39)])
    t('a still picture is one shot', cuts_from(np.zeros((30, 96, 54, 3), np.int16)) == [(0, 29)])
    t('no frames: one empty shot and no crash', cuts_from(np.zeros((0, 96, 54, 3), np.int16)) == [(0, 0)])

    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import qa_flicker
    steady = [np.full((qa_flicker.BH, qa_flicker.BW), 100, np.float32) for _ in range(40)]
    flash = [b.copy() for b in steady]
    for i in (8, 15, 22, 30): flash[i][20:, :] += 14
    t('a floor that flashes four times is FLICKER FAIL (through qa_flicker)', qa_flicker.judge(flash, 30.0)[1] == 'FAIL')
    t('a steady picture is no FLICKER', qa_flicker.judge(steady, 30.0)[1] == 'PASS')

    with tempfile.TemporaryDirectory() as td:
        vp = os.path.join(td, 'v.mp4'); w = cv2.VideoWriter(vp, cv2.VideoWriter_fourcc(*'mp4v'), 30.0, (270, 480))
        fa = cv2.resize(bare, (270, 480)); fb = cv2.resize(busy, (270, 480))
        for i in range(40): w.write(fa if i < 20 else fb)
        w.release()
        if os.path.exists(vp) and os.path.getsize(vp) > 0:
            res = check_video(vp, None, None, None, None, True)
            t('a little film of a bare shot and a full shot: two shots, EMPTY on the first only',
              len(res['shots']) == 2 and 'EMPTY' in res['shots'][0]['codes'] and 'EMPTY' not in res['shots'][1]['codes'])
            t('with no video name it is not called new, and nothing is a FAIL', res['new'] is False)
            import io, contextlib
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                code = cmd_check(argparse.Namespace(video=vp, name=None, probe=None, era=None, src=None, no_flicker=False, new=False, json=os.path.join(td, 'o', 'w.json'), sheet=os.path.join(td, 'o', 's.jpg')))
            outp = buf.getvalue()
            t('a finished video prints REPORT lines, a REPORT ONLY result and exit code 0', code == 0 and 'REPORT ONLY' in outp and 'REPORT EMPTY' in outp and 'FAIL' not in outp.replace('nothing here is a FAIL', ''))
            t('the json and the sheet are written', os.path.exists(os.path.join(td, 'o', 'w.json')) and os.path.exists(os.path.join(td, 'o', 's.jpg')))
            buf = io.StringIO()
            with contextlib.redirect_stdout(buf):
                code = cmd_check(argparse.Namespace(video=vp, name=None, probe=None, era=None, src=None, no_flicker=True, new=True, json=None, sheet=None))
            outp = buf.getvalue()
            t('the same film as a NEW video: WARN lines, RESULT: WARN, and it says what was not looked at',
              code == 0 and 'WARN   EMPTY' in outp and 'RESULT: WARN' in outp and 'no probe' in outp and 'no ERA' in outp and 'FLICKER not looked at' in outp)
        else:
            t('a test film could be written on this PC', False)
    t('a finished video is not called new (nicholas)', is_new('nicholas') is False)
    t('every trap names eras that exist', all(e in ANCIENT + ['constantine_fathers', 'byzantium', 'medieval_west'] for _p, eras, _l, _s in ERA_TRAPS for e in eras))
    print('QA WORLD SELF-TEST: %s - %d checks' % ('PASS' if ok else 'FAIL', n))
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser(description='the background, the objects and each shot of a draft (stage 6)')
    ap.add_argument('--self-test', action='store_true')
    sub = ap.add_subparsers(dest='cmd')
    c = sub.add_parser('check'); c.add_argument('video'); c.add_argument('--video', dest='name', help='the video folder name (src/<name>, docs/<name>)')
    c.add_argument('--probe'); c.add_argument('--era'); c.add_argument('--src'); c.add_argument('--json'); c.add_argument('--sheet')
    c.add_argument('--no-flicker', action='store_true'); c.add_argument('--new', action='store_true', help='treat as a new video (FAIL counts) also without people="2027"')
    f = sub.add_parser('frame'); f.add_argument('pictures', nargs='+')
    e = sub.add_parser('era'); e.add_argument('--src', required=True); e.add_argument('--era', required=True)
    k = sub.add_parser('cut'); k.add_argument('video'); k.add_argument('--out', required=True); k.add_argument('--name')
    m = sub.add_parser('measure'); m.add_argument('--no-flicker', action='store_true')
    a = ap.parse_args()
    if a.self_test: return self_test()
    if a.cmd == 'check': return cmd_check(a)
    if a.cmd == 'frame': return cmd_frame(a)
    if a.cmd == 'era': return cmd_era(a)
    if a.cmd == 'cut': return cmd_cut(a)
    if a.cmd == 'measure': return cmd_measure(a)
    ap.print_help(); return 0


if __name__ == '__main__':
    sys.exit(main())
