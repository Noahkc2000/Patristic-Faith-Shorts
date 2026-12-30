#!/usr/bin/env python3
"""THE PHONE CHECKS: numbers, not opinions. One engine for tools/qa_phone.py (everything), tools/qa_ui_zone.py
(words under the app's buttons) and tools/qa_text_size.py (sizes in millimetres).

What is checked, and against what:
  COVER     every word and every readable face against the TRUE cover shapes of the YouTube Shorts player
            (tools/phone/geometry.py). Half a letter hidden or cut on a notch or Dynamic Island iPhone (5.4 to 6.9 inch,
            the layout measured on a 6.3 inch one) = a failed row that says on which sizes; the worst case only (a 16:9
            iPhone SE, never measured; a tall Android phone; one more line of title, one more button, a cast icon, the
            back arrow) or a close call = a warning.
  SIZE      capital height in millimetres and in minutes of arc at the eye, against the reading floors
            (ANSI/HFES 100-2007: 16 minutes of arc at the least, "should be" 22 to 30; the distance is ASSUMED: 30 cm
            held close, 36 cm held far. Nobody has measured how far viewers hold a phone to watch Shorts).
  CONTRAST  the letters against what is REALLY behind them in the finished picture (WCAG ratio, APCA Lc, and what is
            left of it outdoors in shade and in sun).
  SPEED     how far a word moves in one frame against the width of its own strokes (a 30 fps picture smears a moving
            thing by exactly the distance it moves in a frame).
  FACE      how big the heads are, and whether a face that could be read is under a button or off the glass.
  DARK      scenes dimmer than the room light that a phone's glass throws back.
  YOUTUBE   what is left of the words and the faces after a re-encode like YouTube's 720 and 608 Shorts streams.
  FILE      the labels and the size of the file itself.

Sources for every threshold: docs/research/TOPTIER_2026-12/01_PHONE_TRUTH_RESEARCH.md. Skill: .claude/skills/phone-screen/.
"""
import json, math, os, subprocess
from collections import defaultdict
import numpy as np
import cv2
from . import geometry as G, eye, media, ocr, upload, ytsim

W, H = G.FRAME_W, G.FRAME_H
NEAR, FAR = 30.0, 36.0                                  # cm: the close and the far end of how a phone is held (studies: 29 to 37 cm)
CONTRAST_FAIL, CONTRAST_WARN, SHADE_WARN = 3.0, 4.5, 2.0
THIN_KEPT = 0.60     # fine detail kept in the 608 stream: a 1 px line keeps 37 to 56 %, a 2 px line 69 to 89 % (PIPELINE.md)  # WCAG 2.2: 3:1 large text and non-text, 4.5:1 body text; under 2:1 in ambient light = hardly readable
HEAD_NONE, HEAD_SUBTLE = 55, 110                         # px of head width: under 55 no expression survives the 608 stream; under 110 only joy and surprise do
GLARE_WINDOW = eye.PLACES['window'][0] * eye.REFLECT / math.pi / eye.PLACES['window'][1]    # 0.041: room light off the glass beside a bright window, as a share of white
GLARE_ROOM = eye.PLACES['indoors'][0] * eye.REFLECT / math.pi / eye.PLACES['indoors'][1]    # 0.012: the same in an ordinary lit room
ROLE_ORDER = ['headline', 'key', 'caption', 'verse', 'label', 'ref', 'note']
LINE_ROLES = ('ref', 'note')     # the words kit reports the box of the whole LINE for these two
BUSY = 6.0                       # mean change of a region over two frames, in levels of 255: above this the moment is a cut, a swap or fast movement
SMALL_ONLY = ' (only on the 5.4 inch iPhone mini, where the layout is worked out and not measured: clear on a 6.1 inch iPhone and larger)'
BUSY_VIEW = {'the button column': 'an iPhone that shows one more button', 'the channel name and title': 'an iPhone whose title runs to one more line',
             'the search and menu icons': 'an iPhone that shows a cast icon beside search'}
_K1 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)); _K2 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)); _K5 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11))


def _say(*a): print(*a, flush=True)
def _short(s, n=36):
    s = ' '.join(str(s).split()); return s if len(s) <= n else s[:n - 1] + '…'
def _name(a): return f'{a["role"]} "{_short(a["text"])}"' + (' (read off the picture)' if a['src'] == 'ocr' else '')
def _path(p): return p.replace(os.sep, '/')
def _where(nm): return ('cut off by ' if 'edge of the screen' in nm else 'under ') + nm
def inter(a, b): return max(0.0, min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])) * max(0.0, min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]))
def iou(a, b):
    i = inter(a, b); u = a[2] * a[3] + b[2] * b[3] - i; return i / u if u > 0 else 0.0
def tight(b):
    """The letters themselves: a kit text box is taller than its capitals."""
    x, y, w, h = b; return (x, y + 0.18 * h, w, 0.64 * h)


class Report:
    """Findings print as they are found. A line that starts with FAIL or WARN is a finding; every other line is a number."""
    CAP = 10
    def __init__(self, say=_say, t0=0.0):
        self.t0 = t0                                     # a run of only some seconds: where they start in the whole video
        self.say, self.fails, self.warns, self.rows, self.data, self._n = say, [], [], [], {}, defaultdict(int)
    def _add(self, level, kind, msg, t, box):
        if self.t0 and t is not None: msg += f' [= {float(t) + self.t0:.1f} s of the whole video]'
        rec = dict(level=level, kind=kind, msg=msg, t=None if t is None else float(t), box=None if box is None else [float(v) for v in box])
        (self.fails if level == 'FAIL' else self.warns).append(rec); self._n[(level, kind)] += 1; n = self._n[(level, kind)]
        if n <= self.CAP: self.say(f'{level}  {kind:<9}{msg}')
        elif n == self.CAP + 1: self.say(f'  {kind:<9}... more rows of this kind follow: every one is in the JSON file and the report')
    def fail(self, kind, msg, t=None, box=None): self._add('FAIL', kind, msg, t, box)
    def warn(self, kind, msg, t=None, box=None): self._add('WARN', kind, msg, t, box)
    def info(self, kind, msg): self.rows.append((kind, msg)); self.say(f'  {kind:<9}{msg}')
    def has(self, kind, *needles, level=None):
        """Is there a finding of this kind whose text holds every needle? (used by the self-test and the proof)"""
        pool = self.fails if level == 'FAIL' else self.warns if level == 'WARN' else self.fails + self.warns
        return any(r['kind'] == kind and all(n in r['msg'] for n in needles) for r in pool)


# ------------------------------------------------------------------ floors ------------------------------------------------------------------
def cap_floor(role):
    """(fail below, build to, minutes of arc) in frame pixels of CAPITAL height for a text role.
    fail = under the floor even held close (30 cm) on the commonest phone (6.1 inch);
    build to = at the floor held far (36 cm) on a 6.1 inch AND close on the small iPhone SE.
    Both distances are ASSUMED (eye.py): nobody has measured how far a phone is held to watch Shorts."""
    am = eye.FLOOR_ARCMIN[eye.ROLE_FLOOR.get(role, 'comfortable')]
    return G.px_for_arcmin(am, 'di61', NEAR), max(G.px_for_arcmin(am, 'di61', FAR), G.px_for_arcmin(am, 'se', NEAR)), am


def ink_trim(frame, box):
    """Where inside a text's box the letters really are, as (left, top, right, bottom) fractions of the box. The words kit
    reports the box of a whole LINE for some texts (the reference and the note of a verse card): a short word at the left
    end of a wide line is not under a button because the empty end of its line is. Only trims when the box is mostly one
    flat colour (a plate); over a busy picture it keeps the whole box."""
    x, y, w, h = [int(round(v)) for v in box]; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 - x0 < 8 or y1 - y0 < 6: return (0.0, 0.0, 1.0, 1.0)
    c = frame[y0:y1, x0:x1].astype(np.int16); med = np.median(c.reshape(-1, 3), axis=0)
    m = np.abs(c - med).sum(2) > 90
    cols = np.where(m.mean(0) > 0.06)[0]; rows = np.where(m.mean(1) > 0.03)[0]
    if len(cols) < 4 or len(rows) < 3: return (0.0, 0.0, 1.0, 1.0)
    l, r = cols.min() / m.shape[1], (cols.max() + 1) / m.shape[1]; t, b = rows.min() / m.shape[0], (rows.max() + 1) / m.shape[0]
    if r - l > 0.9 and b - t > 0.9: return (0.0, 0.0, 1.0, 1.0)
    return (float(l), float(t), float(r), float(b))


SURE = 8.0     # px: the cover model is not surer than this (one point in the picture the buttons were measured on is 2.5 px, and phones differ)
def lose_px(cap):
    """How far under a cover a text must reach before it LOSES something: half a letter, and never less than the model's own doubt."""
    return max(SURE, 0.35 * cap)


def zone_hits(box, level='iphones', z=None):
    """[(zone name, px past the zone's BARE edge (0 or less = only inside the air margin), share of the box inside)], deepest first.
    level = one of the table's levels; z = the zone numbers of ONE phone instead (G.device_zones)."""
    x, y, w, h = box; out = []
    for name, (x0, y0, x1, y1) in (G.keepout_of(z) if z is not None else G.keepout(level)):
        ow = min(x + w, x1) - max(x, x0); oh = min(y + h, y1) - max(y, y0)
        if ow <= 0 or oh <= 0: continue
        air = G.SIDE_AIR if 'edge of the screen' in name else G.AIR
        out.append((name, min(ow, oh) - air, ow * oh / max(1.0, w * h)))
    return sorted(out, key=lambda z: -z[1])


# ------------------------------------------------------------------ the probe file ------------------------------------------------------------------
def load_probe(path):
    """Text boxes and heads from tools/probe_scene.mjs, in frame pixels: texts {frame: [item]}, heads {frame: [head]}."""
    d = json.load(open(path, encoding='utf-8')); fps = d.get('fps', 30); every = d.get('every', 1)
    k0 = W / ((d.get('viewport') or [W, H])[0] or W); texts, heads = {}, {}
    for f, rep in (d.get('texts') or {}).items():
        k = W / (rep.get('vw') or W); its = []
        for it in rep.get('items', []):
            b = it.get('box')
            if not b or len(b) < 4 or b[2] <= 0 or b[3] <= 0: continue
            role = it.get('role', 'label'); text = str(it.get('text', ''))
            its.append(dict(role=role, text=text, g=it.get('g') or (role + ':' + text), box=[v * k for v in b[:4]], cap=float(it.get('cap') or 0) * k,
                            live=it.get('live', 1), op=float(it.get('op', 1))))
        if its: texts[int(f)] = its
    for f, recs in (d.get('frames') or {}).items():
        hs = []
        for r in recs:
            if r.get('part') != 'head' or r.get('op', 1) < 0.5 or (r.get('info') or {}).get('back'): continue
            s = r.get('scr') or {}
            if not all(q in s for q in 'crtb'): continue
            c, rr, t, b = s['c'], s['r'], s['t'], s['b']
            rad = math.hypot(rr[0] - c[0], rr[1] - c[1]); top, bot = min(t[1], b[1]), max(t[1], b[1]); hh = bot - top
            if rad <= 0 or hh <= 0: continue
            hs.append(dict(rid=r.get('rid'), w=2 * rad * k0, face=((c[0] - rad * 0.7) * k0, (top + hh * 0.34) * k0, rad * 1.4 * k0, hh * 0.62 * k0),
                           head=((c[0] - rad) * k0, top * k0, 2 * rad * k0, hh * k0)))
        if hs: heads[int(f)] = hs
    return dict(texts=texts, heads=heads, fps=fps, every=every, name=os.path.basename(path))


def _rest(a):
    """The size at REST: a word that slams in is bigger for a few frames."""
    caps = sorted(s['cap'] for s in a['samples'] if s.get('sized')) or sorted(s['cap'] for s in a['samples']); c0 = caps[len(caps) // 2]
    a['cap'] = c0
    if a.get('src') == 'ocr':
        # The reader's box and size are ESTIMATES that move from frame to frame (measured on one still label: x 42 to 46,
        # capitals 30 to 35 px). So every sighting counts, and a text that stands still is judged on its MIDDLE box: its
        # verdict then does not hang on one frame's jitter (the same label was a failed row in the run of the whole video
        # and a warning in a run of some of its seconds, 2026-12-24).
        S = a['samples']; a['rest'] = S; raw = [s.get('raw', s['box']) for s in S]
        med = [sorted(b[i] for b in raw)[len(raw) // 2] for i in (0, 1)] + [sorted(b[0] + b[2] for b in raw)[len(raw) // 2], sorted(b[1] + b[3] for b in raw)[len(raw) // 2]]
        if len(S) > 1 and all(abs(b[0] - med[0]) <= 6 and abs(b[1] - med[1]) <= 6 and abs(b[0] + b[2] - med[2]) <= 8 and abs(b[1] + b[3] - med[3]) <= 8 for b in raw):
            for s, b in zip(S, raw): s['raw'] = b; s['box'] = [med[0], med[1], med[2] - med[0], med[3] - med[1]]
        return
    a['rest'] = [s for s in a['samples'] if abs(s['cap'] - c0) <= 0.03 * c0 + 0.5] or a['samples']


def _plateaus(a):
    """A text that is drawn at one size and then, somewhere else, at another is TWO appearances (a label that comes back
    bigger after a cut; the same word in two captions in a row): split where the size settles on a new value AND the text
    jumps to a new place. Unsplit, the size "at rest" was the commoner of the two and the other stretch was thrown away as
    if it were a slam-in: a caption word 31 px under the button column for half a second was missed that way (Nicholas,
    "KNOW WHO TO" straight after "FATHER HAS TO"). A pop or a slam stays with the stretch it leads into."""
    S = a['samples']
    if len(S) < 6: return [a]
    runs, i = [], 0
    while i < len(S):
        j = i + 1
        while j < len(S) and abs(S[j]['cap'] - S[i]['cap']) <= 0.03 * S[i]['cap'] + 0.5: j += 1
        runs.append((i, j)); i = j
    long_ = [r for r in runs if r[1] - r[0] >= 3]
    cuts = []
    for (i0, j0), (i1, j1) in zip(long_, long_[1:]):
        p, q = S[j0 - 1]['box'], S[i1]['box']; far = 0.25 * max(8.0, S[j0 - 1]['cap'])
        if abs((p[0] + p[2] / 2) - (q[0] + q[2] / 2)) > far or abs((p[1] + p[3] / 2) - (q[1] + q[3] / 2)) > far: cuts.append(j0)
    if not cuts: return [a]
    out, s0 = [], 0
    for c in cuts + [len(S)]:
        out.append(dict(a, samples=S[s0:c])); s0 = c
    return out


def appearances(texts, every, fps, dur):
    """One record for every time a text is on screen: [dict(role, text, g, src, samples=[dict(f, t, box, cap, live, op)])].
    A caption word belongs to its CAPTION: the same word in the next caption is another appearance."""
    apps, open_ = [], {}
    for f in sorted(texts):
        if f / fps > dur + 0.05: break
        seen = defaultdict(int); chunk = ' '.join(it['text'] for it in texts[f] if it['role'] == 'caption')
        for it in texts[f]:
            k0 = (it['role'], it['g'], it['text']) + ((chunk,) if it['role'] == 'caption' else ()); key = k0 + (seen[k0],); seen[k0] += 1
            a = open_.get(key)
            if a is None or f - a['samples'][-1]['f'] > every * 2 + 0.5:
                a = dict(role=it['role'], text=it['text'], g=it['g'], src='probe', samples=[]); open_[key] = a; apps.append(a)
            a['samples'].append(dict(f=f, t=f / fps, box=it['box'], cap=it['cap'], live=it['live'], op=it['op']))
    apps = [b for a in apps for b in _plateaus(a)]
    for a in apps: _rest(a)
    return apps


# ------------------------------------------------------------------ words read off the picture ------------------------------------------------------------------
LOW = set('acemnorsuvwxz'); TALL = set('bdfhkl')      # letters as high as an x; letters as high as (or a hair over) a capital

def letter_cap(frame, box, text):
    """The height of the CAPITALS of a line the reader found, measured on the letters themselves; None when no letters can
    be told apart. The reader's own box is a loose frame round the line, so a size worked out from its height was up to a
    quarter wrong either way. Here the colours in the box are sorted into families, and the family that breaks up into the
    most letter-like pieces of ONE height is the fill of the letters: that height is the size. In a line with small letters
    the pieces clearly higher than an x are the capitals and the b, d, f, h, k, l (these stand about a twentieth over a
    capital, which is taken off). Measured against the sizes the words kit reports (2026-12-24, Furnace v4 and Nicholas
    v5): see docs/research/TOPTIER_2026-12/01_ROUND3.md."""
    x, y, w, h = box; X0, Y0 = max(0, int(x) - 30), max(0, int(y) - 30); X1, Y1 = min(W, int(x + w) + 30), min(H, int(y + h) + 30)
    if h < 8 or X1 - X0 < 12 or Y1 - Y0 < 12: return None
    lab = cv2.cvtColor(cv2.GaussianBlur(np.ascontiguousarray(frame[Y0:Y1, X0:X1]), (0, 0), 0.6).astype(np.float32) / 255.0, cv2.COLOR_RGB2LAB)
    P = lab.reshape(-1, 3); sub = P if len(P) <= 9000 else P[np.random.default_rng(7).choice(len(P), 9000, replace=False)]
    if len(sub) < 60: return None
    cv2.setRNGSeed(7)
    _, _, cen = cv2.kmeans(np.ascontiguousarray(sub), 5, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 14, 0.3), 2, cv2.KMEANS_PP_CENTERS)
    grp = list(range(len(cen)))
    for i in range(len(cen)):
        for j in range(i):
            if float(np.linalg.norm(cen[i] - cen[j])) < 8.0: grp[i] = grp[j]; break
    lbl = np.array(grp)[((P[:, None, :] - cen[None, :, :]) ** 2).sum(2).argmin(1)].reshape(lab.shape[:2])
    L = [ch for ch in text if ch.isalnum()]; mixed = sum(ch in LOW for ch in L) >= 0.25 * max(1, len(L))
    if mixed and sum(ch.isupper() or ch.isdigit() or ch in TALL for ch in L) < 2: return None      # nothing in it is as high as a capital
    y0, best = y - Y0, None
    for g in set(grp):
        n, _, st, _ = cv2.connectedComponentsWithStats((lbl == g).astype(np.uint8), connectivity=4); hs = []
        for cx, cy, cw, ch, area in st[1:]:
            mid = cy + ch / 2.0
            if cx <= 0 or cy <= 0 or cx + cw >= lbl.shape[1] or cy + ch >= lbl.shape[0] or not (y0 - 0.15 * h <= mid <= y0 + 1.15 * h): continue
            if ch < 0.35 * h or ch > 1.15 * h or cw > 1.6 * ch or area < 0.12 * cw * ch or (area > 0.9 * cw * ch and cw > 0.45 * ch): continue
            hs.append((float(ch), float(cw), float(cy + ch)))
        if len(hs) < 2: continue
        if mixed:
            base = float(np.median([q[2] for q in hs])); hs = [q for q in hs if abs(q[2] - base) <= 0.12 * h]      # letters that stand on the line: no g, p, q, y
            if len(hs) < 4: continue
            xh = float(np.percentile([q[0] for q in hs], 15)); hi = [q[0] for q in hs if q[0] >= 1.22 * xh]
            if len(hi) < 2: continue
            cap, score = 0.95 * float(np.median(hi)), sum(q[1] for q in hs)
        else:
            med = float(np.median([q[0] for q in hs])); one = [q for q in hs if abs(q[0] - med) <= max(2.0, 0.09 * med)]
            if len(one) < max(2, 0.5 * len(hs)): continue
            cap, score = float(np.median([q[0] for q in one])), sum(q[1] for q in one)
        if best is None or score > best[0]: best = (score, cap)
    return None if best is None else best[1]


def ocr_items(frame, scale=0.5, min_conf=0.6):
    """Every line of words the machine reader finds in a frame, as kit-like items. The size is measured on the letters
    (letter_cap); where they cannot be told apart it is an estimate from the reader's box (sized=False). None = no reader."""
    res = ocr.read(cv2.resize(frame, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA), min_conf)
    if res is None: return None
    out = []
    for text, conf, (x, y, w, h) in res:
        letters = [ch for ch in text if ch.isalpha()]
        if len(ocr.squash(text)) < 3 or len(letters) < 2: continue
        x, y, w, h = x / scale, y / scale, w / scale, h / scale
        upper = sum(ch.isupper() for ch in letters) >= 0.8 * len(letters)
        got = letter_cap(frame, (x, y, w, h), text); cap = got if got else h * (0.79 if upper else 0.6); cy = y + h / 2
        role = 'caption' if (1130 <= cy <= 1430 and cap >= 44) else 'key' if cap >= 90 else 'label'
        out.append(dict(role=role, text=text, g='ocr:' + ocr.squash(text), box=[x, y, w, h], cap=cap, live=1, op=1.0, conf=conf, sized=bool(got)))
    return out


def group_ocr(by_f, step_f, fps):
    """Join what the reader found in frame after frame into appearances."""
    apps, open_ = [], []
    for f in sorted(by_f):
        nxt = []
        for it in by_f[f]:
            best = None
            for a in open_:
                s = a['samples'][-1]
                if s['f'] < f and f - s['f'] <= step_f * 1.5 and iou(s['box'], it['box']) > 0.3 and ocr.same_words(a['text'], it['text']) > 0.6: best = a; break
            if best is None: best = dict(role=it['role'], text=it['text'], g=it['g'], src='ocr', samples=[]); apps.append(best)
            best['samples'].append(dict(f=f, t=f / fps, box=it['box'], cap=it['cap'], live=1, op=1.0, con=it.get('con'), tried=True, sized=it.get('sized'))); nxt.append(best)
        open_ = nxt + [a for a in open_ if all(a is not b for b in nxt) and f - a['samples'][-1]['f'] <= step_f * 1.5]
    for a in apps: _rest(a)
    return apps


# ------------------------------------------------------------------ a second look ------------------------------------------------------------------
LOOK_STEP, LOOK_MAX = 0.1, 16      # seconds between the frames of a second look; second looks in one run (each reads four frames)

def _held(ts):
    """Words read off the picture: is this list of sighting times a stay of 0.3 s or more? Two sightings 0.29 s or more
    apart, or three or more inside one second look (0.1 s apart: the probe path's own rule of three reports in a row)."""
    ts = sorted(ts); return len(ts) >= 2 and (ts[-1] - ts[0] >= 0.29 or (len(ts) >= 3 and ts[-1] - ts[0] >= 0.19))

def _regular(a):
    """How many of a text's samples come from the regular pass (a second look adds extra ones)."""
    return sum(1 for s in a['samples'] if not s.get('extra'))

def _sightings(video, size, fps, dur, t, find, memo):
    """Read the frames 0.1 and 0.2 s before and after t. find(items) -> the item that is the same text, or None.
    Returns [(time, frame number, item)] for the frames in which it is there."""
    out = []
    for k in (-2, -1, 1, 2):
        tt = t + k * LOOK_STEP
        if tt < 0 or tt > dur - 1.5 / fps: continue
        f = int(round(tt * fps))
        if f not in memo:
            try: memo[f] = ocr_items(media.grab(video, max(0.0, f / fps - 0.012), size), 0.5, 0.6) or []
            except Exception: memo[f] = []
        it = find(memo[f])
        if it is not None: out.append((f / fps, f, it))
    return out

def _same(text, box):
    return lambda items: next((it for it in items if iou(it['box'], box) > 0.3 and ocr.same_words(text, it['text']) > 0.6), None)

def second_looks(apps, video, size, fps, dur, memo=None, budget=None):
    """A text the reader saw under a cover in ONE sample is looked at again, 0.1 and 0.2 s either side, so that its
    verdict does not hang on where the samples happened to fall (found 2026-12-24: the same label was a failed row in a
    run that started at 8.8 s and only a warning in the run of the whole video). Three sightings in a row = on screen
    for 0.3 s. Marks the text: a['looked'] = sightings found, or -1 when the limit of second looks was reached."""
    memo = {} if memo is None else memo; budget = [LOOK_MAX] if budget is None else budget
    for a in apps:
        if a['src'] != 'ocr' or a.get('looked') is not None: continue
        lose = lose_px(a['cap']); deep = [s for s in a['samples'] if any(d >= lose for _, d, _ in zone_hits(s['box'], 'iphones'))]
        if len(deep) != 1: continue
        if budget[0] <= 0: a['looked'] = -1; continue
        budget[0] -= 1; s0 = deep[0]; have = {s['f'] for s in a['samples']}
        got = _sightings(video, size, fps, dur, s0['t'], _same(a['text'], s0['box']), memo)
        for t, f, it in got:
            if f not in have: a['samples'].append(dict(f=f, t=t, box=it['box'], cap=it['cap'], live=1, op=1.0, extra=True, sized=it.get('sized')))
        a['samples'].sort(key=lambda s: s['f']); a['looked'] = len(got); _rest(a)
    return memo


def zone_words(frame, kit, scale=0.5):
    """Words in the picture that the words kit did NOT draw (a hook headline from an older component, a sign, writing
    on a prop). The WHOLE frame is read with the settings of the no-probe path: reading only strips near the app's
    furniture cut a headline line at the strip's edge, and the reader then missed it two times out of three (Furnace's
    opening question, 2026-12-24). A line that the kit's own boxes cover by a third or more is the kit's and is left out."""
    out = []
    for it in (ocr_items(frame, scale, 0.6) or []):
        b = it['box']
        if sum(ch.isalpha() for ch in it['text']) < 3: continue
        if sum(inter(b, k['box']) for k in (kit or [])) > 0.3 * b[2] * b[3]: continue
        out.append(dict(text=it['text'], box=b, conf=it.get('conf', 0.0), cap=it['cap']))
    return out


def align_check(video, pr, fps, dur, size=None, n=6):
    """Does the probe file describe THIS video? Read a few of its texts off the picture where it says they are. (found, asked) or None."""
    if not ocr.engine_name(): return None
    cand = [(f, it) for f in sorted(pr['texts']) if f / fps < dur - 0.2 for it in pr['texts'][f]
            if it['op'] >= 0.95 and it['live'] and it['cap'] >= 40 and len(ocr.squash(it['text'])) >= 4]
    if len(cand) < 3: return None
    pick = [cand[int(round(i * (len(cand) - 1) / (n - 1)))] for i in range(n)]; ok = 0
    for f, it in pick:
        fr = media.grab(video, max(0.0, (f - 0.4) / fps), size); x, y, w, h = it['box']; p = int(0.5 * it['cap'])
        c = fr[max(0, int(y) - p):int(y + h) + p, max(0, int(x) - p):int(x + w) + p]
        got = ' '.join(r[0] for r in (ocr.read(np.ascontiguousarray(c), 0.3) or [])) if c.size else ''
        ok += ocr.same_words(it['text'], got) >= 0.7
    return ok, len(pick)


# ------------------------------------------------------------------ contrast ------------------------------------------------------------------
_APCA_SCALE = None
def _apca(yt, yb):
    """APCA Lc of a text luminance on a background luminance (both linear 0-1), as two greys."""
    global _APCA_SCALE
    if _APCA_SCALE is None:
        try: _APCA_SCALE = 255 if abs(abs(eye.apca((0, 0, 0), (255, 255, 255))) - 106) < 4 else 1
        except Exception: _APCA_SCALE = 0
    if not _APCA_SCALE: return float('nan')
    g = lambda v: (12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055) * _APCA_SCALE
    try: return float(eye.apca((g(yt),) * 3, (g(yb),) * 3))
    except Exception: return float('nan')


def text_contrast(frame, box, cap):
    """How strongly the letters in `box` stand out from what is REALLY behind them in this frame. Two numbers:

    mod   = the strongest contrast there is anywhere inside the box (its brightest twentieth against its darkest twentieth,
            after softening by what a phone and a stream soften, about 1.2 px). No letter can stand out by more than this,
            so mod under 3:1 is a text nobody can read, whatever it is drawn on. This number has no way to be wrong upward.
    worst = the estimate for the letters themselves: the colours in and around the box are sorted into families; every
            family shaped like the strokes of letters this size is compared with the light of what lies 3 to 5 px outside
            it (so an outline of 4 px or more counts, a hairline does not), cell by cell along the words. In every cell the
            STRONGEST letter-shaped edge is kept (an outlined word is carried by its outline, whatever colour its fill
            shares with the picture), and the estimate is the weakest tenth of the cells: the part of the word that
            stands out least. It is kind on purpose: it gives warnings to look at, never a failed row.
    Returns dict(found, mod, worst, wcag, yt, yb, outline, shade, sun, lc, ...); found=False when no family looks like
    letters (a busy picture, tiny letters, or letters the colour of their background: then only mod is known)."""
    x, y, w, h = box; pad = int(max(10, 0.4 * cap))
    X0, Y0 = max(0, int(x) - pad), max(0, int(y) - pad); X1, Y1 = min(W, int(math.ceil(x + w)) + pad), min(H, int(math.ceil(y + h)) + pad)
    if X1 - X0 < 12 or Y1 - Y0 < 12: return None
    crop = cv2.GaussianBlur(np.ascontiguousarray(frame[Y0:Y1, X0:X1]), (0, 0), 1.2); hh, ww = crop.shape[:2]
    Y = media.lin_lum(crop)
    bx0, bx1, by0, by1 = max(0, int(x) - X0), min(ww, int(math.ceil(x + w)) - X0), max(0, int(y) - Y0), min(hh, int(math.ceil(y + h)) - Y0)
    if bx1 - bx0 < 6 or by1 - by0 < 6: return None
    lo, hi, lo1, hi1 = np.percentile(Y[by0:by1, bx0:bx1], [5, 95, 1, 99]); mod = float(eye.wcag(float(hi), float(lo)))
    modw = float(eye.wcag(float(hi1), float(lo1)))      # the same with the outermost hundredths: letters that cover very little of their box still show here
    out = dict(found=False, mod=mod, spread=mod, modw=modw)
    lab = cv2.cvtColor(crop.astype(np.float32) / 255.0, cv2.COLOR_RGB2LAB).reshape(-1, 3); n = lab.shape[0]
    sub = lab if n <= 9000 else lab[np.random.default_rng(7).choice(n, 9000, replace=False)]
    if len(sub) < 60: return out
    cv2.setRNGSeed(7)
    _, _, cen = cv2.kmeans(np.ascontiguousarray(sub), 5, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 14, 0.3), 2, cv2.KMEANS_PP_CENTERS)
    grp = list(range(len(cen)))                       # families closer than 6 units of colour difference are one (a flat colour plus the encoder's noise)
    for i in range(len(cen)):
        for j in range(i):
            if float(np.linalg.norm(cen[i] - cen[j])) < 6.0: grp[i] = grp[j]; break
    lbl = np.array(grp)[((lab[:, None, :] - cen[None, :, :]) ** 2).sum(2).argmin(1)].reshape(hh, ww)
    inbox = np.zeros((hh, ww), bool); inbox[by0:by1, bx0:bx1] = True
    padz = ~inbox; npad = max(1, int(padz.sum())); nin = max(1, int(inbox.sum())); fams = []
    for c in sorted(set(grp)):
        m = lbl == c; ain = int((m & inbox).sum())
        if ain < 12: continue
        m8 = m.astype(np.uint8); per = int((m8 - cv2.erode(m8, _K1)).sum()); cols = (m & inbox).any(0)[bx0:bx1]
        fams.append(dict(m=m, m8=m8, din=ain / nin, dpad=float((m & padz).sum()) / npad, stroke=2.0 * float(m.sum()) / max(1, per), span=float(cols.mean()) if cols.size else 0.0))
    lo_s, hi_s = max(1.6, cap / 16.0), max(4.0, cap / 2.2)
    like = [f for f in fams if lo_s <= f['stroke'] <= hi_s and f['span'] >= 0.45 and 0.02 <= f['din'] <= 0.72]
    if not like: return out
    zone = np.zeros((hh, ww), bool); zone[max(0, by0 - 8):by1 + 8, max(0, bx0 - 8):bx1 + 8] = True
    bw_, bh_ = bx1 - bx0, by1 - by0; cellbest, whole, fam_best = {}, None, None
    nx, ny = max(1, int(round(bw_ / max(24.0, 1.5 * cap)))), max(1, int(round(bh_ / max(24.0, 1.7 * cap))))    # equal cells INSIDE the box: every one holds letters
    xs = [bx0 + int(round(i * bw_ / nx)) for i in range(nx + 1)]; ys = [by0 + int(round(j * bh_ / ny)) for j in range(ny + 1)]
    for f in like:
        ring = (cv2.dilate(f['m8'], _K5) > 0) & ~(cv2.dilate(f['m8'], _K2) > 0) & zone; fmask = f['m'] & zone; mine = []     # ring: 3 to 5 px outside, past the soft edge
        for j in range(ny):
            for i in range(nx):
                cy0, cy1, cx0, cx1 = max(0, ys[j] - 8), ys[j + 1] + 8, max(0, xs[i] - 8), xs[i + 1] + 8          # the cell and the 8 px an outline may reach past it
                fm = fmask[cy0:cy1, cx0:cx1]; rg = ring[cy0:cy1, cx0:cx1]
                if fm.sum() < max(20, 0.03 * fm.size) or rg.sum() < 20: continue
                yc = Y[cy0:cy1, cx0:cx1]; a, b = float(np.median(yc[fm])), float(np.median(yc[rg])); v = float(eye.wcag(a, b)); mine.append(v)
                if (j, i) not in cellbest or v > cellbest[(j, i)][0]: cellbest[(j, i)] = (v, a, b)
        if not mine:
            if fmask.sum() < 12 or ring.sum() < 12: continue
            a, b = float(np.median(Y[fmask])), float(np.median(Y[ring])); v = float(eye.wcag(a, b)); mine = [v]
            if whole is None or v > whole[0]: whole = (v, a, b)
        m_ = float(np.median(mine))
        if fam_best is None or m_ > fam_best[0]: fam_best = (m_, fmask, ring)
    if fam_best is None or not (cellbest or whole): return out
    cells = sorted(cellbest.values()) if cellbest else [whole]
    med = float(np.median([q[0] for q in cells])); _, fmask, ring = fam_best; wi = int(0.1 * (len(cells) - 1)) if len(cells) >= 5 else 0
    res = dict(found=True, mod=mod, spread=mod, modw=modw, wcag=med, worst=float(cells[wi][0]), yt=cells[wi][1], yb=cells[wi][2],
               rgb_t=[float(v) for v in crop[fmask].mean(0)], rgb_b=[float(v) for v in crop[ring].mean(0)])
    res['shade'] = float(eye.place_contrast(res['yt'], res['yb'], 'shade')); res['sun'] = float(eye.place_contrast(res['yt'], res['yb'], 'sun'))
    res['lc'] = _apca(res['yt'], res['yb'])
    return res


# ------------------------------------------------------------------ the parts of the verdict ------------------------------------------------------------------
def _small_only(b, nm):
    """True when this box is clear of that cover on the iPhones from 6.1 inch up: only the 5.4 inch mini class touches it."""
    return not any(n2 == nm and d2 > 1 for n2, d2, _ in zone_hits(b, 'modern'))


def _depth(b, nm, z):
    """px of this box past the bare edge of the cover `nm` on ONE phone (0 when it does not reach it)."""
    return max([d2 for n2, d2, _ in zone_hits(b, z=z) if n2 == nm] or [0.0])


def lost_on(b, nm, lose):
    """The iPhone classes (5.4 to 6.9 inch) on which half a letter of this box is under that cover. A level's shape is the
    widest of all its phones, so a box can be deep in the level and deep on no single phone: then this is empty."""
    return [dev for dev in G.FAMILY if _depth(b, nm, G.device_zones(dev)) >= lose]


def _sizes(devs): return sorted({G.INCH[d] for d in devs}, key=float)
def _and(xs): return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' and ' + xs[-1]


def who_text(lost, b=None, nm=None, lose=None):
    """'; lost on ...' for a failed row: which iPhone sizes lose half a letter or more, and what the other sizes lose.
    With the box given, the other sizes are split into those where LESS than half a letter is covered and those that are clear."""
    sz, every = _sizes(lost), _sizes(G.FAMILY)
    if sz == every: return f'; lost on every iPhone size, {every[0]} to {every[-1]} inch'
    rest = [q for q in every if q not in sz]
    if b is not None:
        part = _sizes([dev for dev in G.FAMILY if G.INCH[dev] in rest and _depth(b, nm, G.device_zones(dev)) > 1]); clear = [q for q in rest if q not in part]
        tail = (f', less than half a letter on the {_and(part)} inch' if part else '') + (f', clear on the {_and(clear)} inch' if clear else '')
    else: tail = f', less than half a letter or nothing on the {_and(rest)} inch'
    if sz == ['5.4']: return '; lost only on the 5.4 inch iPhone mini, where the layout is worked out and not measured' + tail
    return f'; lost on the {_and(sz)} inch iPhone{"s" if len(sz) > 1 else ""}' + tail


def worst_why(b, nm, lose):
    """Which of the worst cases puts half a letter of this box under that cover, in plain words."""
    if nm == 'the back arrow': return 'the arrow is there whenever the Short was opened from a page: Home, search or a channel'
    why = []
    if _depth(b, nm, G.device_zones('se')) >= lose: why.append('a 16:9 iPhone SE, whose layout is worked out and not measured')
    if nm in BUSY_VIEW and any(_depth(b, nm, G.device_zones(dev, 'worst')) >= lose for dev in G.FAMILY): why.append(BUSY_VIEW[nm])
    if any(_depth(b, nm, G.device_zones(dev)) >= lose for dev in G.DEVICES if G.DEVICES[dev].get('android')): why.append('a tall Android phone')
    return ', or '.join(why) or 'a 16:9 iPhone SE or a tall Android phone in a busier view'


def cover_eval(apps, rep, step_t, frame_at=None):
    """Words against the cover shapes. A text is LOST (a failed row) when half a letter or more of it is under a button or off
    the screen on a notch or Dynamic Island iPhone of some size (5.4 to 6.9 inch: the layout measured on a 6.3 inch one, on
    each screen); the row says on which sizes. Less than that, or only inside the air margin, is a warning. So is a loss
    that only the worst case has: a 16:9 iPhone SE (never measured), a tall Android phone, or a busier view.
    Returns how many caption lines reach under the worst case's title block."""
    n_cap_worst = 0; near_g, worst_g = defaultdict(list), defaultdict(list)
    for a in apps:
        rest = [s for s in (a.get('rest') or []) if s['op'] >= 0.5]
        if not rest: continue
        plain = a['role'] == 'caption' or a['src'] == 'ocr'; lose = lose_px(a['cap'])
        deep, touch, near, wdeep = defaultdict(list), defaultdict(list), defaultdict(list), defaultdict(list)
        trim = (0.0, 0.0, 1.0, 1.0)
        if frame_at and not plain:                      # a kit text near a cover: find where in its box the letters really are
            mid = rest[len(rest) // 2]
            if zone_hits(tight(mid['box']), 'worst'):
                try: trim = ink_trim(frame_at(mid['t']), tight(mid['box']))
                except Exception: trim = (0.0, 0.0, 1.0, 1.0)
        def inked(bx):
            x, y, w, h = tight(bx); l, t, r, bb = trim; return (x + l * w, y + t * h, (r - l) * w, (bb - t) * h)
        for s in rest:
            b = s['box'] if plain else inked(s['box'])
            for nm, d, _ in zone_hits(b, 'iphones'): (deep if d >= lose else touch if d > 1 else near)[nm].append((s, d, b))
            for nm, d, _ in zone_hits(b, 'worst'):
                if d >= lose: wdeep[nm].append((s, d, b))
        need = 2 if a['src'] == 'ocr' else max(1, int(math.ceil(0.3 / step_t - 1e-6)))
        if a['src'] == 'ocr': long_enough = lambda lst: _held([q[0]['t'] for q in lst])
        else: long_enough = lambda lst: len(lst) >= need or len(lst) == len(rest)
        hit = False
        for nm, lst in deep.items():
            s, d, b = max(lst, key=lambda q: q[1]); secs = len(lst) * step_t; lost = lost_on(b, nm, lose); so = who_text(lost, b, nm, lose) if lost else ''
            if a['src'] == 'ocr':
                ts = sorted(q[0]['t'] for q in lst); gaps = [v - u for u, v in zip(ts, ts[1:])]; secs = ts[-1] - ts[0] + (min(gaps) if gaps else 0.0)
            if long_enough(lst) and not lost:
                rep.warn('COVER', f'{_name(a)} at {lst[0][0]["t"]:.1f} s touches {nm} for {secs:.1f} s: on each single iPhone size less than half a letter ({lose:.0f} px) of it is {_where(nm)}', t=s['t'], box=b); hit = True
            elif long_enough(lst):
                rep.fail('COVER', f'{_name(a)} at {lst[0][0]["t"]:.1f} s is {_where(nm)} for {secs:.1f} s ({d:.0f} px of it; half a letter is {lose:.0f} px){so}', t=s['t'], box=b); hit = True
            elif a['src'] == 'ocr':
                lk = a.get('looked')
                how = ('seen once' if lk is None else 'seen once, and not looked at again: the limit of second looks was reached' if lk < 0
                       else f'on screen for about {LOOK_STEP * len(lst):.1f} s: seen in {len(lst)} of 5 looks {LOOK_STEP} s apart')
                rep.warn('COVER', f'{_name(a)} at {lst[0][0]["t"]:.1f} s is {_where(nm)} ({how}; {d:.0f} px of it){so}', t=s['t'], box=b); hit = True
        if hit: continue
        for nm, lst in touch.items():
            if not long_enough(lst): continue
            s, d, b = max(lst, key=lambda q: q[1]); so = SMALL_ONLY if _small_only(b, nm) else ''
            rep.warn('COVER', f'{_name(a)} at {lst[0][0]["t"]:.1f} s touches {nm}: {d:.0f} px of it is {_where(nm)} (less than half a letter, {lose:.0f} px){so}', t=s['t'], box=b); hit = True
        if hit: continue
        for nm, lst in near.items():
            if len(lst) < need: continue
            s, d, b = max(lst, key=lambda q: q[1]); near_g[(a['role'], nm)].append((max(0.0, -d), a, lst[0][0]['t'], s, b)); hit = True
        if hit: continue
        for nm, lst in wdeep.items():
            if len(lst) < need: continue
            if a['role'] == 'caption': n_cap_worst += 1; break
            s, d, b = max(lst, key=lambda q: q[1]); worst_g[(a['role'], nm)].append((d, a, lst[0][0]['t'], s, b))
    for (role, nm), L in near_g.items():                 # one row for a list of labels or a card of words, not one a word
        air = G.SIDE_AIR if 'edge of the screen' in nm else G.AIR
        if len(L) <= 2:
            for gap, a, t0, s, b in L: rep.warn('COVER', f'{_name(a)} at {t0:.1f} s is only {gap:.0f} px from {nm} (keep {air} px clear)', t=s['t'], box=b)
        else:
            gap, a, t0, s, b = min(L, key=lambda q: q[0])
            rep.warn('COVER', f'{len(L)} {role} texts come within {air} px of {nm} (the closest: "{_short(a["text"], 26)}" at {t0:.1f} s, {gap:.0f} px away; keep {air} px clear)', t=s['t'], box=b)
    for (role, nm), L in worst_g.items():
        if len(L) <= 2:
            for d, a, t0, s, b in L: rep.warn('COVER', f'{_name(a)} at {t0:.1f} s is {_where(nm)} in the worst case only ({worst_why(b, nm, lose_px(a["cap"]))}), {d:.0f} px of it', t=s['t'], box=b)
        else:
            d, a, t0, s, b = max(L, key=lambda q: q[0])
            rep.warn('COVER', f'{len(L)} {role} texts are {_where(nm)} in the worst case only ({worst_why(b, nm, lose_px(a["cap"]))}); the deepest: "{_short(a["text"], 26)}" at {t0:.1f} s, {d:.0f} px of it', t=s['t'], box=b)
    return n_cap_worst


def size_eval(apps, rep):
    by = defaultdict(list); table = []
    for a in apps:
        if a['src'] == 'ocr' and _regular(a) < 2: continue                # read off the picture once: not sized
        by[a['role']].append(a)
    for role in ROLE_ORDER + sorted(set(by) - set(ROLE_ORDER)):
        lst = by.get(role)
        if not lst: continue
        fail_px, ok_px, am = cap_floor(role); sm = min(lst, key=lambda a: a['cap']); c = sm['cap']; approx = 'about ' if sm['src'] == 'ocr' else ''
        rep.info('SIZE', f'{role:<8} {len(lst):>3} texts; smallest capital {approx}{c:.0f} px = {c * G.mm_per_px("di61"):.1f} mm on a 6.1 inch iPhone '
                         f'({G.arcmin(c, "di61", NEAR):.0f} arcmin at 30 cm, {G.arcmin(c, "di61", FAR):.0f} at 36 cm) and {c * G.mm_per_px("se"):.1f} mm on an iPhone SE; '
                         f'floor {am:.0f} arcmin = {fail_px:.0f} px, build to {ok_px:.0f} px or more')
        table.append(dict(role=role, n=len(lst), smallest_px=c, floor_px=fail_px, comfortable_px=ok_px, arcmin=am))
        bad = [a for a in lst if a['cap'] < fail_px - 0.5]; soso = [a for a in lst if fail_px - 0.5 <= a['cap'] < ok_px - 0.5]
        for a in bad:
            s = a['rest'][len(a['rest']) // 2]
            msg = (f'{_name(a)} at {a["samples"][0]["t"]:.1f} s: capitals {a["cap"]:.0f} px = {a["cap"] * G.mm_per_px("di61"):.1f} mm on a 6.1 inch iPhone, '
                   f'{G.arcmin(a["cap"], "di61", NEAR):.0f} arcmin at 30 cm; the least for a {role} is {am:.0f} arcmin = {fail_px:.0f} px')
            (rep.fail if a['src'] == 'probe' else rep.warn)('SIZE', msg, t=s['t'], box=s['box'])
        if soso:
            a = min(soso, key=lambda q: q['cap']); s = a['rest'][len(a['rest']) // 2]
            rep.warn('SIZE', f'{len(soso)} {role} text(s) have capitals between {fail_px:.0f} and {ok_px:.0f} px (smallest: "{_short(a["text"])}" at {a["samples"][0]["t"]:.1f} s, '
                             f'{a["cap"]:.1f} px; build to {ok_px:.1f} or more): readable held close on a 6.1 inch iPhone, under the floor at 36 cm or on an iPhone SE', t=s['t'], box=s['box'])
    return table


def contrast_eval(apps, rep):
    """A failed row only when NOTHING in the text's box reaches 3:1 (that cannot be a false alarm); the estimate for the
    letters themselves gives warnings, each with a crop to look at."""
    by = defaultdict(list); n_unknown = 0; table = []
    for a in apps:
        tried = [s for s in a['samples'] if s.get('tried') and s.get('con')]
        if not tried: continue
        if a['src'] == 'ocr' and _regular(a) < 2: continue            # read off the picture once: a word caught while it fades in, or a misreading
        mods = sorted(s['con']['mod'] for s in tried); mod = mods[(len(mods) - 1) // 2]
        mws = sorted(s['con'].get('modw', s['con']['mod']) for s in tried); modw = mws[(len(mws) - 1) // 2]
        good = sorted([s for s in tried if s['con'].get('found')], key=lambda s: s['con']['worst'])
        if a['src'] == 'ocr':                           # the reader cannot tell a word that is fading in or out: the middle reading, and the clearer of two
            mods = sorted(s['con']['mod'] for s in tried); mod = mods[len(mods) // 2]
            mws = sorted(s['con'].get('modw', s['con']['mod']) for s in tried); modw = mws[len(mws) // 2]
        if good:
            s = good[len(good) // 2] if a['src'] == 'ocr' else (good[1] if len(good) >= 3 else good[0])
            a['con'] = dict(s['con'], t=s['t'], box=s.get('cbox', s['box']), mod=mod, modw=modw)
        else:
            s = tried[len(tried) // 2]; a['con'] = dict(found=False, mod=mod, modw=modw, t=s['t'], box=s.get('cbox', s['box']))
            if mod >= CONTRAST_WARN: n_unknown += 1
        a['con']['v'] = min(a['con']['worst'], mod * 1.15) if a['con'].get('found') else mod
        by[a['role']].append(a)
    for role in ROLE_ORDER + sorted(set(by) - set(ROLE_ORDER)):
        lst = by.get(role)
        if not lst: continue
        vals = [a['con']['v'] for a in lst]; wa = min(lst, key=lambda a: a['con']['v']); c = wa['con']
        out = f'; outdoors {c["shade"]:.1f}:1 in shade, {c["sun"]:.1f}:1 in sun; APCA Lc {abs(c["lc"]):.0f}' if c.get('found') else ''
        rep.info('CONTRAST', f'{role:<8} {len(lst):>3} texts measured against the picture behind them: typical {float(np.median(vals)):.1f}:1, weakest {c["v"]:.1f}:1 '
                             f'("{_short(wa["text"], 28)}" at {c["t"]:.1f} s{out})')
        table.append(dict(role=role, n=len(lst), typical=float(np.median(vals)), weakest=float(c['v']), weakest_text=wa['text'], t=c['t']))
        band = []
        for a in sorted(lst, key=lambda q: q['con']['v']):
            c = a['con']; where = f'{_name(a)} at {c["t"]:.1f} s'; found = c.get('found'); m = c['mod']
            if m < CONTRAST_FAIL:
                sure = a['src'] == 'probe' and c.get('modw', m) < CONTRAST_FAIL      # a failed row only when even the outermost hundredths of the box are under 3:1
                (rep.fail if sure else rep.warn)('CONTRAST', f'{where}: nothing in its box stands out by more than {m:.1f}:1, so the letters cannot be told from what is behind them '
                                                                            f'(the least is {CONTRAST_FAIL:.0f}:1, body text needs {CONTRAST_WARN}:1)', t=c['t'], box=c['box'])
            elif found and c['worst'] < CONTRAST_FAIL:
                why = (f'its strokes are thin for {a["cap"]:.0f} px capitals, and thin strokes go grey as soon as the picture is softened: make it bolder or bigger' if a['cap'] < 40
                       else 'a picture of the same brightness behind that part, or an outline thinner than 4 px')
                rep.warn('CONTRAST', f'{where}: in its weakest part the letters stand out only {c["worst"]:.1f}:1 from what touches them once the picture is softened as a small stream softens it, '
                                     f'though the strongest contrast in the box is {m:.1f}:1 ({why}): look at the crop', t=c['t'], box=c['box'])
            elif (found and c['worst'] < CONTRAST_WARN) or (not found and m < CONTRAST_WARN): band.append(a)
            elif found and c['shade'] < SHADE_WARN:
                rep.warn('CONTRAST', f'{where}: {c["worst"]:.1f}:1 indoors but only {c["shade"]:.1f}:1 outdoors in open shade: both colours are dark, so daylight on the glass swallows them', t=c['t'], box=c['box'])
        if len(band) > 2:                               # a card of quiet words is one finding, not one a word
            a = band[0]; c = a['con']; sh = f'; {c["shade"]:.1f}:1 outdoors in shade' if c.get('found') else ''
            rep.warn('CONTRAST', f'{len(band)} {role} texts stand out between {CONTRAST_FAIL:.0f}:1 and {CONTRAST_WARN}:1 from what touches them (the weakest: "{_short(a["text"], 26)}" at {c["t"]:.1f} s, '
                                 f'{c["v"]:.1f}:1{sh}): they pass the least, not the {CONTRAST_WARN}:1 asked of body text', t=c['t'], box=c['box'])
        else:
            for a in band:
                c = a['con']; where = f'{_name(a)} at {c["t"]:.1f} s'
                if c.get('found'):
                    rep.warn('CONTRAST', f'{where}: {c["worst"]:.1f}:1 against what touches the letters (passes the {CONTRAST_FAIL:.0f}:1 least, under the {CONTRAST_WARN}:1 asked of body text); '
                                         f'{c["shade"]:.1f}:1 outdoors in shade', t=c['t'], box=c['box'])
                else:
                    rep.warn('CONTRAST', f'{where}: the strongest contrast in its box is {c["mod"]:.1f}:1 (passes the {CONTRAST_FAIL:.0f}:1 least, under the {CONTRAST_WARN}:1 asked of body text)', t=c['t'], box=c['box'])
    if n_unknown: rep.info('CONTRAST', f'for {n_unknown} text(s) the letters were not found as a colour of their own (a busy picture behind them, or tiny letters): only the strongest contrast in their box is known, and it is {CONTRAST_WARN}:1 or more')
    return table


def speed_eval(apps, rep, fps, every):
    worst = None
    for a in apps:
        if a['src'] != 'probe' or len(a['rest']) < 4: continue
        t0 = a['samples'][0]['t']; pts = [(s['f'], s['box'][0] + s['box'][2] / 2, s['box'][1] + s['box'][3] / 2, s) for s in a['rest'] if s['t'] - t0 >= 0.2 - 1e-6]
        sp = [(math.hypot(q[1] - p[1], q[2] - p[2]) / max(1, q[0] - p[0]), q[3]) for p, q in zip(pts, pts[1:]) if q[0] - p[0] <= every * 2]
        k = max(2, int(round(0.3 * fps / every)))
        if len(sp) < k: continue
        sus, at = max(((min(v for v, _ in sp[i:i + k]), sp[i + k // 2][1]) for i in range(len(sp) - k + 1)), key=lambda q: q[0])
        stroke = a['cap'] / 7.0; deg = math.degrees(math.atan(sus * fps * G.mm_per_px('di61') / (NEAR * 10)))
        if worst is None or sus / stroke > worst[0]: worst = (sus / stroke, a, sus, deg)
        msg = (f'{_name(a)} at {at["t"]:.1f} s moves {sus:.0f} px a frame for 0.3 s or more ({deg:.1f} degrees a second on a 6.1 inch iPhone): '
               f'every frame smears it by {sus:.0f} px, and its strokes are about {stroke:.0f} px wide')
        if sus > 2 * stroke: rep.fail('SPEED', msg, t=at['t'], box=at['box'])
        elif sus > stroke: rep.warn('SPEED', msg, t=at['t'], box=at['box'])
    if worst: rep.info('SPEED', f'fastest word while it is being read: "{_short(worst[1]["text"], 28)}", {worst[2]:.1f} px a frame = {worst[0]:.1f} x the width of its own strokes (over 1 x blurs it, over 2 x breaks it up)')
    else: rep.info('SPEED', 'no kit text moves while it is on screen')


def face_eval(pr, faces, rep, fps, dur, every, step_f):
    heads = {f: hs for f, hs in pr['heads'].items() if f / fps <= dur + 0.05}
    if not heads: rep.info('FACE', 'the probe file holds no heads'); return {}
    big = {f: max(hs, key=lambda h: h['w']) for f, hs in heads.items()}; ws = [h['w'] for h in big.values()]; dt = every / fps
    t_none = sum(1 for w in ws if w < HEAD_NONE) * dt; t_broad = sum(1 for w in ws if HEAD_NONE <= w < HEAD_SUBTLE) * dt; med = float(np.median(ws))
    rep.info('FACE', f'a head is in the picture for {len(ws) * dt:.1f} of {dur:.1f} s; the widest one is typically {med:.0f} px = {med * G.mm_per_px("di61"):.0f} mm on a 6.1 inch iPhone. '
                     f'Widest head under {HEAD_NONE} px (no expression survives): {t_none:.1f} s; {HEAD_NONE} to {HEAD_SUBTLE} px (only joy or surprise can be told): {t_broad:.1f} s')
    keys = list(range(0, int(dur * fps) + 1, every)); flags = [(k in big and big[k]['w'] < HEAD_SUBTLE) for k in keys]
    for a, b, n in _runs(flags, [k / fps for k in keys], dt):
        if b - a < 4.0: continue
        ks = [k for k in keys if a - 1e-6 <= k / fps < b - 1e-6 and k in big]; km = ks[len(ks) // 2]; w = max(big[k]['w'] for k in ks)
        rep.warn('FACE', f'{a:.1f} to {b:.1f} s ({b - a:.1f} s): people are in the picture but no head is wider than {HEAD_SUBTLE} px (the widest is {w:.0f} px): '
                         f'at that size a sad, afraid or angry face cannot be told apart', t=km / fps, box=big[km]['head'])
    tracks = defaultdict(lambda: defaultdict(list))
    for f in sorted(heads):
        for hd in heads[f]:
            if hd['w'] < HEAD_SUBTLE: continue
            fx, fy, fw, fh = hd['face']
            if inter(hd['face'], (0, 0, W, H)) < 0.85 * fw * fh: continue      # a figure our own frame already cuts (an edge figure, an over-the-shoulder): not the phone's doing
            for nm, d, sh in zone_hits(hd['face'], 'iphones'):
                if d > 1 and sh >= 0.25: tracks[hd['rid']][nm].append((f, hd, sh))
    cand = []
    for rid, zs in tracks.items():
        for nm, lst in zs.items():
            secs = len(lst) * dt
            if secs < 0.5: continue
            f0, hd0, _ = lst[len(lst) // 2]; cand.append((secs, nm, lst[0][0] / fps, lst[-1][0] / fps, hd0, max(q[2] for q in lst), f0))
    kept = []
    for q in sorted(cand, key=lambda z: -z[0]):          # one person drawn by two rigs (body and arms) is one face
        if any(k[1] == q[1] and k[2] <= q[3] + 0.5 and q[2] <= k[3] + 0.5 and iou(k[4]['face'], q[4]['face']) > 0.4 for k in kept): continue
        kept.append(q)
    for secs, nm, t0, t1, hd0, sh, f0 in sorted(kept, key=lambda z: z[2]):
        so = SMALL_ONLY if _small_only(hd0['face'], nm) else ''
        rep.warn('FACE', f'a face (head {hd0["w"]:.0f} px wide) is {_where(nm)} for {secs:.1f} s from {t0:.1f} s (up to {sh * 100:.0f} % of the face){so}', t=f0 / fps, box=hd0['face'])
    for rid, lst in faces.items():
        dim = [q for q in lst if q['w'] >= HEAD_SUBTLE and eye.place_contrast(q['hi'], q['lo'], 'window') < 1.5]
        secs = len(dim) * step_f / fps
        if secs < 1.0: continue
        q = dim[len(dim) // 2]
        rep.warn('DARK', f'a face (head {q["w"]:.0f} px wide) from {dim[0]["t"]:.1f} s for {secs:.1f} s: the ink of its eyes and mouth stands out from the skin only '
                         f'{eye.place_contrast(q["hi"], q["lo"], "window"):.1f}:1 beside a bright window ({eye.place_contrast(q["hi"], q["lo"], "indoors"):.1f}:1 in a lit room, '
                         f'{eye.place_contrast(q["hi"], q["lo"], "dark room"):.1f}:1 in a dark room): the expression is lost in a bright place', t=q['t'], box=q['face'])
    return dict(median_px=med, none_s=t_none, broad_s=t_broad, seen_s=len(ws) * dt)


def _runs(flags, ts, step):
    """[(start, end, count)] for every run of True."""
    out, i, n = [], 0, len(flags)
    while i < n:
        if flags[i]:
            j = i
            while j + 1 < n and flags[j + 1]: j += 1
            out.append((ts[i], ts[j] + step, j - i + 1)); i = j + 1
        else: i += 1
    return out


def dark_eval(lum, rep, step_t, dur):
    if not lum: return {}
    ts = [q[0] for q in lum]; p50 = np.array([q[2] for q in lum]); p95 = np.array([q[3] for q in lum])
    dark = p95 < GLARE_WINDOW; black = p95 < GLARE_ROOM
    rep.info('DARK', f'the bright parts of the picture are typically {float(np.median(p95)):.2f} of full white. Room light thrown back by the glass is {GLARE_ROOM:.3f} in a lit room and '
                     f'{GLARE_WINDOW:.3f} beside a bright window: even the bright parts are under the window level for {float(dark.sum()) * step_t:.1f} s and under the room level for '
                     f'{float(black.sum()) * step_t:.1f} s; half the picture is under the window level for {float((p50 < GLARE_WINDOW).mean()) * 100:.0f} % of the video')
    for a, b, n in _runs(list(black), ts, step_t):
        if b - a >= 1.0: rep.fail('DARK', f'{a:.1f} to {b:.1f} s ({b - a:.1f} s): the picture is nearly black (its brightest parts are {float(p95[ts.index(a):ts.index(a) + n].max()):.3f} of white); '
                                          f'in an ordinary lit room the glass itself is brighter than that ({GLARE_ROOM:.3f})', t=(a + b) / 2, box=(0, 0, W, H))
    for a, b, n in _runs(list(dark & ~black), ts, step_t):
        if b - a >= 1.0: rep.warn('DARK', f'{a:.1f} to {b:.1f} s ({b - a:.1f} s): a dark scene (brightest parts {float(p95[ts.index(a):ts.index(a) + n].max()):.3f} of white): fine in a dim room, '
                                          f'washed out beside a bright window or outdoors, where the glass throws back {GLARE_WINDOW:.3f} or more', t=(a + b) / 2, box=(0, 0, W, H))
    return dict(typical_p95=float(np.median(p95)), dark_s=float(dark.sum()) * step_t, black_s=float(black.sum()) * step_t)


def _reads(img, box, cap, text):
    """Share of the text's letters the machine reader finds in the box (0-1), or None with no reader or under 3 letters."""
    if not ocr.engine_name() or len(ocr.squash(text)) < 3: return None
    x, y, w, h = box; p = int(max(8, 0.45 * cap)); c = img[max(0, int(y) - p):int(y + h) + p, max(0, int(x) - p):int(x + w) + p]
    if c.size == 0: return None
    c = np.ascontiguousarray(c)
    if cap < 40: c = cv2.resize(c, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
    return float(ocr.same_words(text, ' '.join(r[0] for r in (ocr.read(c, 0.3) or []))))


def _yt_picks(apps, faces, lum, dur, quick):
    picks = []
    def mid(a):
        ok = [s for s in a['rest'] if s['op'] >= 0.9] or a['rest']; return ok[len(ok) // 2]['t']
    small = sorted([a for a in apps if a['role'] != 'caption' and a.get('rest')], key=lambda a: a['cap'])
    for a in small[:2]: picks.append((mid(a), f'the smallest words ({a["role"]}, {a["cap"]:.0f} px)'))
    caps = [a for a in apps if a['role'] == 'caption' and a.get('rest')]
    if caps: picks.append((mid(caps[len(caps) // 2]), 'a caption'))
    allf = [q for lst in faces.values() for q in lst]
    if allf:
        big = max(allf, key=lambda q: q['w']); picks.append((big['t'], f'the biggest face (head {big["w"]:.0f} px)'))
        sm = [q for q in allf if HEAD_SUBTLE <= q['w'] <= 220]
        if sm: s0 = min(sm, key=lambda q: q['w']); picks.append((s0['t'], f'a small face (head {s0["w"]:.0f} px)'))
    dk = [q for q in lum if q[3] > GLARE_ROOM]
    if dk: picks.append((min(dk, key=lambda q: q[2])[0], 'the darkest scene'))
    if not picks: picks = [(dur * 0.3, 'a frame at one third'), (dur * 0.7, 'a frame at two thirds')]
    out = []
    for t, why in picks:
        t = min(max(0.2, t), max(0.2, dur - 0.6))
        if all(abs(t - u) > 0.5 for u, _ in out): out.append((t, why))
    return out[:1] if quick else out[:6]


def youtube_eval(video, rep, apps, pr, faces, lum, fps, dur, every, size, quick, ocr_by_f=None):
    presets = ['608'] if quick else ['720', '608']
    if not all(ytsim.have(ytsim.PRESETS[p]['codec']) for p in presets):
        rep.warn('NOT RUN', 'the YouTube re-encode was not run: this ffmpeg has no VP9 encoder'); return {}
    picks = _yt_picks(apps, faces, lum, dur, quick); keptT, keptF, rows = defaultdict(list), defaultdict(list), []
    by_f = defaultdict(list)
    for a in apps:
        for s in a['samples']: by_f[s['f']].append((a, s))
    for t, why in picks:
        f = int(round(t * fps)); f = int(round(f / every)) * every; t = f / fps
        src = media.grab(video, max(0.0, t - 0.4 / fps), size); encs = {}
        try:
            for ps in presets:
                path, ti = ytsim.window(video, t, ps); encs[ps] = ytsim.same_size(src, media.grab(path, max(0.0, ti - 0.4 / fps)))
        except Exception as e:
            rep.warn('NOT RUN', f'the YouTube re-encode failed at {t:.1f} s: {str(e)[:160]}'); continue
        whole = {ps: ytsim.compare(src, encs[ps]) for ps in presets}
        cur = media.luma(src).astype(np.float32); prev = media.luma(media.grab(video, max(0.0, t - 2.4 / fps), size)).astype(np.float32)
        def moved(bx):                                   # how much the picture inside a box changed over the last two frames, in levels of 255
            x, y, w, h = [int(v) for v in bx]; q = np.abs(cur[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] - prev[max(0, y):max(0, y + h), max(0, x):max(0, x + w)])
            return float(q.mean()) if q.size else 0.0
        rep.info('YOUTUBE', f'{t:.1f} s, {why}: whole picture alike ' + ' / '.join(f'{whole[ps]["ssim"]:.3f}' for ps in presets) + f' ({" / ".join(presets)} stream; 1 = the same)')
        fk = min(by_f, key=lambda q: abs(q - f)) if by_f else None
        if fk is not None and abs(fk - f) <= max(every, fps / 2):
            for a, s in by_f[fk]:
                if s['op'] < 0.9: continue
                b = s['box'] if (a['role'] == 'caption' or a['src'] == 'ocr') else tight(s['box'])
                kept = {}; read = {'src': _reads(src, b, s['cap'], a['text'])}
                for ps in presets:
                    m = ytsim.compare(src, encs[ps], b); kept[ps] = m['kept'] if m else None; read[ps] = _reads(encs[ps], b, s['cap'], a['text'])
                    if kept[ps] is not None: keptT[ps].append(kept[ps])
                ks = ' / '.join('flat' if kept[ps] is None else f'{kept[ps] * 100:.0f} %' for ps in presets)
                rd = ''
                if read['src'] is not None:
                    rd = '; machine reader: ' + ('not read even in our file' if read['src'] < 0.75 else 'read in our file, ' + ', '.join(f'{"read" if (read[ps] or 0) >= 0.75 else "NOT read"} at {ps}' for ps in presets))
                rep.info('YOUTUBE', f'    {a["role"]} "{_short(a["text"], 26)}" ({s["cap"]:.0f} px): fine detail kept {ks}{rd}')
                rows.append(dict(t=t, kind='text', role=a['role'], text=a['text'], cap=s['cap'], kept=kept, read=read))
                low = presets[-1]
                if kept.get(low) is not None and kept[low] < THIN_KEPT:
                    age = t - a['samples'][0]['t']; mv = moved(b); stroke = s['cap'] / 7.0; own = None
                    if stroke >= 4.0:                    # big letters are carried by their strokes, not by the finest detail: measure at the strokes' own scale
                        m2 = ytsim.compare(src, encs[low], b, sigma=min(16.0, stroke / 2.0)); own = m2['kept'] if m2 else None
                    if age < 0.2 or mv > BUSY:
                        rep.info('YOUTUBE', f'    that is a frame right after a change (the picture under the word changed by {mv:.0f} of 255 in two frames): the first frames after a cut or a swap '
                                            f'are the softest in a small stream, and the word sharpens again within a few frames')
                    elif stroke < 4.0:
                        rep.warn('YOUTUBE', f'{_name(a)} at {t:.1f} s ({s["cap"]:.0f} px, strokes about {stroke:.0f} px): only {kept[low] * 100:.0f} % of its fine detail is left in the {low} stream, '
                                            f'the level of a 1 px line (a 2 px line keeps 69 to 89 %): make the text bigger or its strokes 4 px or more', t=t, box=b)
                    elif own is None or own >= THIN_KEPT:
                        rep.info('YOUTUBE', f'    its strokes are about {stroke:.0f} px: only the sharpness of their edges is lost' + ('' if own is None else f' ({own * 100:.0f} % is kept of the detail at the strokes\' own scale)'))
                    else:
                        rep.warn('YOUTUBE', f'{_name(a)} at {t:.1f} s ({s["cap"]:.0f} px): only {own * 100:.0f} % is left in the {low} stream even at the scale of its own strokes (about {stroke:.0f} px), '
                                            f'though the picture is calm: look at it (python tools/phone_view.py <video> --youtube --at {t:.1f})', t=t, box=b)
        if pr:
            for hd in pr['heads'].get(f, []):
                if hd['w'] < HEAD_NONE: continue
                kept = {}
                for ps in presets:
                    m = ytsim.compare(src, encs[ps], hd['face']); kept[ps] = m['kept'] if m else None
                    if kept[ps] is not None: keptF[ps].append(kept[ps])
                rep.info('YOUTUBE', f'    face (head {hd["w"]:.0f} px): fine detail kept ' + ' / '.join('flat' if kept[ps] is None else f'{kept[ps] * 100:.0f} %' for ps in presets))
                low = presets[-1]
                if kept.get(low) is not None and kept[low] < THIN_KEPT:
                    mv = moved(hd['face']); own = None; own_s = min(16.0, 2.0 * hd['w'] / HEAD_SUBTLE)
                    if own_s > 2.2:                      # a big face is carried by detail about a twentieth of the head, not by the finest edges
                        m2 = ytsim.compare(src, encs[low], hd['face'], sigma=own_s); own = m2['kept'] if m2 else None
                    if mv > BUSY:
                        rep.info('YOUTUBE', f'    that is a fast frame (the face changed by {mv:.0f} of 255 in two frames): movement is what a small stream softens first')
                    elif own_s > 2.2 and (own is None or own >= THIN_KEPT):
                        rep.info('YOUTUBE', f'    the head is {hd["w"]:.0f} px wide: only the finest edges are soft' + ('' if own is None else f' ({own * 100:.0f} % is kept of the detail that carries a face that size, about a twentieth of the head)'))
                    elif own_s > 2.2:
                        rep.warn('YOUTUBE', f'a face at {t:.1f} s (head {hd["w"]:.0f} px): only {own * 100:.0f} % of the detail that carries it (about a twentieth of the head) is left in the {low} stream '
                                            f'on a calm frame: look at it (python tools/phone_view.py <video> --youtube --at {t:.1f})', t=t, box=hd['face'])
                    else:
                        rep.warn('YOUTUBE', f'a face at {t:.1f} s (head {hd["w"]:.0f} px): only {kept[low] * 100:.0f} % of its fine detail is left in the {low} stream on a calm frame: '
                                            f'its lines are too thin for the small stream (ink 4 px or more)', t=t, box=hd['face'])
                rows.append(dict(t=t, kind='face', w=hd['w'], kept=kept))
    summ = {}
    for nm, d in (('words', keptT), ('faces', keptF)):
        if any(d.values()):
            summ[nm] = {ps: float(np.median(d[ps])) for ps in presets if d[ps]}
            rep.info('YOUTUBE', f'fine detail kept in the {nm} (lines and edges finer than about 5 px), middle value: ' + ', '.join(f'{v * 100:.0f} % in the {ps} stream' for ps, v in summ[nm].items()))
    if picks:
        try:
            best = None
            for tq, _ in picks:                          # cards and captions carry no grain: take the moment where the still parts show the most
                g = ytsim.grain_level(video, max(0.0, tq - 0.1))
                if g and g.get('levels') is not None and (best is None or g['levels'] > best[1]['levels']): best = (tq, g)
            if best:
                t0, g0 = best; parts = []
                for ps in presets:
                    path, ti = ytsim.window(video, t0, ps); g = ytsim.grain_level(path, max(0.0, ti - 0.1))
                    parts.append(f'{g["levels"]:.2f} after the {ps} stream' if g and g.get('levels') is not None else f'not measured at {ps}')
                rep.info('YOUTUBE', f'moving grain where the picture is still, the strongest of {len(picks)} moments ({t0:.1f} s): {g0["levels"]:.2f} levels of 255 in our file '
                                    f'({g0["percent"]:.2f} % of the range), ' + ', '.join(parts) + ' (a stream adds flicker of its own)'); summ['grain'] = g0['levels']
            else: rep.info('YOUTUBE', 'moving grain: no still part of the picture at the measured moments')
        except Exception as e:
            rep.info('YOUTUBE', f'grain not measured: {str(e)[:120]}')
    return dict(rows=rows, summary=summ, picks=[dict(t=t, why=w) for t, w in picks])


def file_eval(P, rep, size, video=None):
    if size: rep.warn('FILE', f'the picture is {P["w"]} x {P["h"]}, not 1080 x 1920: every number below is for the picture scaled to 1080 x 1920')
    tags = (P['range'], P['matrix'], P['transfer'], P['primaries'])
    if tags != ('tv', 'bt709', 'bt709', 'bt709'):
        up = None
        if video and any(os.path.exists(q) for q in upload.names_for(video)):
            try: up = upload.state(video)
            except Exception: up = None
        lab = f'colour labels are {", ".join(str(t) for t in tags)}, not what YouTube asks for (tv, bt709, bt709, bt709)'
        if up and up['state'] == 'ready': rep.info('FILE', f'{lab}; its upload file is ready and is the same video: upload {os.path.basename(up["file"])}, never this file')
        elif up: rep.warn('FILE', f'{lab}, and {os.path.basename(up["file"])} beside it must NOT be uploaded: {up["why"]}. Make it again: python tools/phone_view.py {_path(video)} --upload')
        else: rep.warn('FILE', f'{lab}: when this is the final, make the file to upload: python tools/phone_view.py {_path(video) if video else "<final.mp4>"} --upload')
    else: rep.info('FILE', 'colour labels: limited range BT.709, all four present')
    if abs(P['fps'] - 30) > 0.5 and abs(P['fps'] - 60) > 0.5: rep.warn('FILE', f'{P["fps"]:.2f} frames a second: our standard is 30')
    rep.info('FILE', f'{P["codec"]} {P["profile"] or ""}, {P["kbps"] / 1000:.1f} Mbit/s, {P["pix_fmt"]} (YouTube suggests 8 Mbit/s for 1080p at 30 frames a second; ours is set by quality, not by rate)')


def evidence(video, rep, out, size=None, n=12):
    """One picture of the findings: each frame with the true cover shapes and a yellow box on the thing found."""
    from PIL import Image, ImageDraw
    from . import mock
    seen, pick = set(), []
    for r in rep.fails + rep.warns:
        if r['t'] is None or r['box'] is None: continue
        k = (r['level'], r['kind'], round(r['t']))
        if k in seen: continue
        seen.add(k); pick.append(r)
        if len(pick) >= n: break
    if not pick: return None
    tw = 300; th = int(tw * 16 / 9); note = 96; f1, f2 = media.font(15, True), media.font(13); tiles = []
    for r in pick:
        fr = media.grab(video, max(0.0, r['t'] - 0.012), (tw, th)); im = mock.mark(Image.fromarray(fr)); d = ImageDraw.Draw(im); k = tw / W
        x, y, w, h = r['box']; d.rectangle([x * k - 3, y * k - 3, (x + w) * k + 3, (y + h) * k + 3], outline=(255, 235, 0), width=3)
        tile = Image.new('RGB', (tw, th + note), (24, 24, 26)); tile.paste(im, (0, 0)); d = ImageDraw.Draw(tile)
        d.text((6, th + 4), f'{r["level"]} {r["kind"].strip()}  {r["t"]:.1f} s', font=f1, fill=(255, 120, 110) if r['level'] == 'FAIL' else (255, 195, 90))
        line, yy = '', th + 24
        for wd in r['msg'].split():
            if d.textlength(line + ' ' + wd, font=f2) > tw - 12:
                d.text((6, yy), line, font=f2, fill=(225, 225, 225)); yy += 16; line = wd
                if yy > th + note - 18: line = ''; break
            else: line = (line + ' ' + wd).strip()
        if line: d.text((6, yy), line, font=f2, fill=(225, 225, 225))
        tiles.append(tile)
    cols = min(4, len(tiles)); rows = math.ceil(len(tiles) / cols); gap = 8
    sheet = Image.new('RGB', (cols * (tw + gap) + gap, rows * (th + note + gap) + gap), (12, 12, 14))
    for i, t in enumerate(tiles): sheet.paste(t, (gap + (i % cols) * (tw + gap), gap + (i // cols) * (th + note + gap)))
    p = os.path.join(out, 'qa_phone_evidence.jpg'); sheet.save(p, quality=90); return p


def crops(video, rep, out, size=None, n=30):
    """Full-size crops of what was found (a finding is only real once it has been LOOKED at): one strip per finding."""
    from PIL import Image, ImageDraw
    pick, seen = [], set(); byk = defaultdict(list)
    for r in rep.warns: byk[r['kind']].append(r)
    order = list(rep.fails); i = 0
    while any(len(v) > i for v in byk.values()):         # every failed row first, then the warnings kind by kind, so no kind is left off the sheet
        order += [v[i] for v in byk.values() if len(v) > i]; i += 1
    for r in order:
        if r['t'] is None or r['box'] is None: continue
        x, y, w, h = r['box']
        if w * h > 0.4 * W * H: continue
        k = (r['kind'], int(r['t'] * 2), int(x // 40), int(y // 40))
        if k in seen: continue
        seen.add(k); pick.append(r)
        if len(pick) >= n: break
    if not pick: return None
    tiles = []; f1 = media.font(17, True); TW = 1080; p = 70
    for r in pick:
        fr = media.grab(video, max(0.0, r['t'] - 0.012), size); x, y, w, h = r['box']
        x0, y0, x1, y1 = int(max(0, x - p)), int(max(0, y - p)), int(min(W, x + w + p)), int(min(H, y + h + p))
        if y1 - y0 > 520: cy = int(y + h / 2); y0, y1 = max(0, cy - 260), min(H, cy + 260)
        im = Image.fromarray(np.ascontiguousarray(fr[y0:y1, x0:x1])); d = ImageDraw.Draw(im)
        d.rectangle([x - x0 - 2, y - y0 - 2, x + w - x0 + 2, y + h - y0 + 2], outline=(255, 0, 255), width=2)
        for nm, (zx0, zy0, zx1, zy1) in G.keepout('iphones'):        # the bare cover shapes that cross this crop, in red
            air = G.SIDE_AIR if 'edge of the screen' in nm else G.AIR
            bx0, by0, bx1, by1 = zx0 + (air if zx0 > 0 else 0), zy0 + (air if zy0 > 0 else 0), zx1 - (air if zx1 < W else 0), zy1 - (air if zy1 < H else 0)
            if bx1 > x0 and bx0 < x1 and by1 > y0 and by0 < y1: d.rectangle([bx0 - x0, by0 - y0, bx1 - x0, by1 - y0], outline=(255, 60, 50), width=3)
        tile = Image.new('RGB', (TW, im.height + 30), (24, 24, 26)); tile.paste(im, (0, 30))
        ImageDraw.Draw(tile).text((6, 5), f'{r["level"]} {r["kind"].strip()} {r["t"]:.1f} s  ' + r['msg'][:112], font=f1, fill=(255, 120, 110) if r['level'] == 'FAIL' else (255, 195, 90))
        tiles.append(tile)
    sheet = Image.new('RGB', (TW, sum(t.height + 6 for t in tiles)), (12, 12, 14)); yy = 0
    for t in tiles: sheet.paste(t, (0, yy)); yy += t.height + 6
    path = os.path.join(out, 'qa_phone_crops.jpg'); sheet.save(path, quality=92); return path


def write_md(path, video, rep):
    L = [f'# Phone check: {os.path.basename(video)}', '', 'Made by `python tools/qa_phone.py`. The cover shapes are a model of the YouTube app on an iPhone (tools/phone/geometry.py).', '',
         '## Result', '', f'{"NOT PASSED" if rep.fails else "PASSED"}: {len(rep.fails)} to fix, {len(rep.warns)} to look at.', '']
    if rep.fails: L += ['## To fix', ''] + [f'- **{r["kind"].strip()}**: {r["msg"]}' for r in rep.fails] + ['']
    if rep.warns: L += ['## To look at', ''] + [f'- **{r["kind"].strip()}**: {r["msg"]}' for r in rep.warns] + ['']
    L += ['## The numbers', '', '```'] + [f'{k:<9}{m}' for k, m in rep.rows] + ['```', '']
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    open(path, 'w', encoding='utf-8', newline='\n').write('\n'.join(L) + '\n')


# ------------------------------------------------------------------ the whole check ------------------------------------------------------------------
def still_clip(picture, out):
    """ONE picture (a still of frame 0, a rough first frame) as a 1.5 s clip the checks can read. Refuses a picture that is not 9:16."""
    from PIL import Image
    with Image.open(picture) as im: w, h = im.size
    if abs(w / h - W / H) > 0.012: raise ValueError(f'the picture is {w} x {h}: the phone check needs a 9:16 picture, such as 1080 x 1920')
    os.makedirs(out, exist_ok=True); clip = os.path.join(out, 'still.mp4')
    subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-loop', '1', '-t', '1.5', '-i', picture, '-vf', f'scale={W}:{H}:flags=lanczos', '-r', '30', '-pix_fmt', 'yuvj420p',
                    '-colorspace', 'bt470bg', '-c:v', 'libx264', '-crf', '10', '-preset', 'veryfast', clip], check=True)
    return clip


def run_still(picture, say=_say, out=None, scan=True, sheet=True, probe_path=None, md=None):
    """The phone check on ONE picture: the covers, the sizes, the contrast and how dark it is. Nothing about the file,
    about movement or about what YouTube's streams keep."""
    base = os.path.splitext(os.path.basename(picture))[0]; out = out or media.out_dir(base + '_still')
    return run(still_clip(picture, out), probe_path, yt=False, scan=scan, say=say, sheet=sheet, out=out, md=md, still=picture)


def run(video, probe_path=None, quick=False, yt=True, scan=True, say=_say, sheet=True, out=None, md=None, still=None, t0=0.0):
    """Run every phone check on a finished video. Returns the Report (rep.fails, rep.warns, rep.rows, rep.data).
    still = the path of the ONE picture this clip was made from (see run_still): no file rows, no YouTube stand-in."""
    P = media.probe(video); fps = P['fps'] or 30.0; dur = P['dur']; rep = Report(say, t0)
    base = os.path.splitext(os.path.basename(video))[0]; out = out or media.out_dir(base); os.makedirs(out, exist_ok=True)
    size = None if (P['w'], P['h']) == (W, H) else (W, H)
    if still: say(f'PHONE CHECK of ONE PICTURE  {os.path.basename(still)}  (covers, sizes, contrast and darkness; nothing about movement, the file or YouTube\'s streams)'); yt = False
    else:
        say(f'PHONE CHECK  {os.path.basename(video)}  ({dur:.1f} s, {P["w"]} x {P["h"]}, {fps:.0f} frames a second)')
        file_eval(P, rep, size, video)

    # ---- where do the words come from?
    pr, src_kind, reader = None, None, ocr.engine_name()
    if probe_path:
        if os.path.exists(probe_path): pr = load_probe(probe_path)
        else: rep.warn('NOT RUN', f'the probe file {probe_path} does not exist: the words are read off the picture instead, and faces are not checked')
    heads_ok = bool(pr and pr['heads'])
    if pr and pr['texts']:
        al = align_check(video, pr, fps, dur, size)
        # 2026-12-29 (faith2 draft 19): six samples are few. Two of six were found on a draft whose probe WAS its own (three of the six
        # sat on words still popping in), and the whole check fell back to reading the picture. Before a probe is refused, ask 18 more.
        if al is not None and al[0] / al[1] < 0.5:
            al2 = align_check(video, pr, fps, dur, size, n=18)
            if al2 is not None and al2[0] / al2[1] >= 0.5: al = al2
        if al is not None and al[0] / al[1] < 0.5:
            rep.warn('READER', f'the probe file does not describe this video: only {al[0]} of {al[1]} of its texts were found in the picture where it says. '
                               f'The words are read off the picture instead, and faces are not checked')
            pr, heads_ok = None, False
        else:
            src_kind = 'probe'
            rep.info('READER', f'words from the probe file {pr["name"]} ({sum(len(v) for v in pr["texts"].values())} text reports in {len(pr["texts"])} frames)'
                               + (f'; it matches the picture: {al[0]} of {al[1]} sampled texts were read where it says' if al else '; not compared with the picture'))
    if src_kind is None:
        if reader:
            src_kind = 'ocr'
            rep.info('READER', f'words read off the picture by {reader}, {"once" if quick else "three times"} a second' + (' (the probe file holds no text reports)' if pr else '')
                               + ': sizes are measured on the letters where they can be told apart, and words the reader cannot read are not checked at all')
        else:
            rep.warn('NOT RUN', 'the WORDS in this video were not checked: no probe file with text reports was given and no reader is installed. ' + ocr.HOW_TO)
    every = pr['every'] if pr else 3
    if src_kind == 'probe': step_f = every * (2 if quick else 1)
    else: step_f = max(every, int(round(fps / (1.0 if quick else 3.0) / every)) * every)     # 0.3 s: a text on screen for a third of a second is always seen at least once
    sfps = fps / step_f; step_t = step_f / fps

    apps, sched = [], defaultdict(list)
    if src_kind == 'probe':
        apps = appearances(pr['texts'], every, fps, dur)
        for a in apps:
            ok = [s for s in a['rest'] if s['op'] >= 0.9 and s['live'] and s['f'] % step_f == 0]
            ok = ok[1:-1] if len(ok) >= 4 else ok[len(ok) // 2:len(ok) // 2 + 1]    # never the first or last frame of a text's life: on a hard swap that frame may show the next picture
            if not ok: continue
            k = 3 if a['role'] == 'caption' else 6
            for i in sorted(set(int(round(j * (len(ok) - 1) / max(1, k - 1))) for j in range(min(k, len(ok))))): sched[ok[i]['f']].append((a, ok[i]))

    # ---- one pass over the picture
    lum, faces, ocr_by_f, scan_hits = [], defaultdict(list), {}, {}
    scan_every = max(1, int(round((2.0 if quick else 1.0) / step_t))); scan_hook = max(1, int(round(0.5 / step_t)))
    for i, (t, fr) in enumerate(media.stream(video, fps=sfps, size=size)):
        f = i * step_f; t = f / fps
        y8 = media.lin_lum(fr[::8, ::8]); lum.append((t, float(np.percentile(y8, 10)), float(np.percentile(y8, 50)), float(np.percentile(y8, 95))))
        if src_kind == 'probe':
            for a, s in sched.get(f, []):
                bx = s['box'] if a['role'] == 'caption' else tight(s['box'])
                if a['role'] in LINE_ROLES:              # the box is the whole line: measure where the ink is
                    l_, t_, r_, b_ = ink_trim(fr, bx); bx = (bx[0] + l_ * bx[2], bx[1] + t_ * bx[3], (r_ - l_) * bx[2], (b_ - t_) * bx[3])
                s['tried'] = True; s['cbox'] = bx; s['con'] = text_contrast(fr, bx, s['cap'])
            if scan and reader and (i % scan_every == 0 or (t < 3.0 and i % scan_hook == 0)):      # the hook's words are the ones an older component draws: twice a second there
                kit = pr['texts'].get(f) or pr['texts'].get(f - every) or []
                wds = zone_words(fr, kit)
                if wds: scan_hits[f] = wds
        elif src_kind == 'ocr':
            its = ocr_items(fr) or []
            for it in its: it['con'] = text_contrast(fr, it['box'], it['cap'])
            ocr_by_f[f] = its
        if heads_ok:
            for hd in pr['heads'].get(f, []):
                if hd['w'] < HEAD_NONE: continue
                hx, hy, hw, hh_ = hd['head']; x, y, w, h = int(hx + 0.225 * hw), int(hy + 0.30 * hh_), int(0.55 * hw), int(0.50 * hh_)   # the middle of the face: eyes, brows, mouth on skin
                reg = fr[max(0, y):max(0, y + h), max(0, x):max(0, x + w)]
                if reg.size < 600: continue
                yy = media.lin_lum(reg[::2, ::2])   # lo = the ink of the features (darkest 3 %), hi = the skin
                faces[hd['rid']].append(dict(f=f, t=t, w=hd['w'], face=hd['face'], lo=float(np.percentile(yy, 3)), p50=float(np.percentile(yy, 50)), hi=float(np.percentile(yy, 80))))
    look_memo, look_left = {}, [LOOK_MAX]
    if src_kind == 'ocr':
        apps = group_ocr(ocr_by_f, step_f, fps); second_looks(apps, video, size, fps, dur, look_memo, look_left)

    # ---- the verdicts
    if apps:
        ko = dict(G.keepout('iphones')); side = ko['the left edge of the screen'][2]
        n_cap = cover_eval(apps, rep, (every if src_kind == 'probe' else step_f) / fps, frame_at=lambda t: media.grab(video, max(0.0, t - 0.012), size))
        rep.info('COVER', f'{len(apps)} texts checked. On the iPhones from 5.4 to 6.9 inch words must keep clear of: the sides by {side:.0f} px, the clock strip above y {ko["the clock and the Dynamic Island"][3]:.0f}, '
                          f'the top right icons (x over {ko["the search and menu icons"][0]:.0f} and y under {ko["the search and menu icons"][3]:.0f}), '
                          f'the buttons (x over {ko["the button column"][0]:.0f} from y {ko["the button column"][1]:.0f}) and the title block (from y {ko["the channel name and title"][1]:.0f})')
        if n_cap: rep.info('COVER', f'{n_cap} caption line(s) reach under the title block of the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured, with one more line of title): the caption band stays where it is, keep titles to one line')
    if scan_hits:
        tracks = []
        for f in sorted(scan_hits):
            for wd in scan_hits[f]:
                zh = [q for q in zone_hits(wd['box'], 'iphones') if q[1] >= lose_px(wd.get('cap', 30))]
                if not zh: continue
                for tr in tracks:
                    lf, lb = tr['hits'][-1][0], tr['hits'][-1][1]
                    if lf < f and f - lf <= scan_every * step_f * 1.5 and iou(lb, wd['box']) > 0.3:
                        tr['hits'].append((f, wd['box'], zh[0][0], zh[0][1])); tr['conf'] = max(tr['conf'], wd.get('conf', 0.0)); tr['cap'] = max(tr['cap'], wd.get('cap', 30)); break
                else: tracks.append(dict(text=wd['text'], conf=wd.get('conf', 0.0), cap=wd.get('cap', 30), hits=[(f, wd['box'], zh[0][0], zh[0][1])]))
        # 2026-12-29 (faith2): an old printed page or manuscript that the video shows as PROOF, with plain English beside
        # it, is a picture and not words for the viewer to read. A video may name such pictures in
        # docs/<video>/phone_prints.json: [{"from": s, "to": s, "box": [x0, y0, x1, y1], "why": "..."}]. Words read inside
        # one are still reported, as a row to look at. No file: nothing changes.
        prints = []
        try:
            if md and os.path.exists(os.path.join(os.path.dirname(md), 'phone_prints.json')):
                prints = json.load(open(os.path.join(os.path.dirname(md), 'phone_prints.json'), encoding='utf-8'))
        except Exception: prints = []
        def _in_print(tsec, b):
            cx, cy = b[0] + b[2] / 2.0, b[1] + b[3] / 2.0
            for pz in prints:
                x0, y0, x1, y1 = pz['box']
                if pz['from'] - 0.05 <= tsec + t0 <= pz['to'] + 0.05 and x0 <= cx <= x1 and y0 <= cy <= y1: return pz
            return None
        for tr in tracks:
            n = len(tr['hits']); f0 = tr['hits'][0][0]; _, b0, nm, d = max(tr['hits'], key=lambda q: q[3])
            pz = _in_print(f0 / fps, b0)
            if pz:
                rep.warn('COVER', f'words inside a picture of an old print, "{_short(tr["text"])}", are {_where(nm)} at {f0 / fps:.1f} s ({d:.0f} px of them): '
                                  f'the print is shown as proof and is not for reading ({pz.get("why", "see phone_prints.json")})', t=f0 / fps, box=b0)
                continue
            tail = (tr['hits'][-1][0] - tr['hits'][-2][0]) / fps if n >= 2 else 0.0
            lost = lost_on(b0, nm, lose_px(tr['cap']))
            msg = (f'words in the picture that the words kit did not draw, "{_short(tr["text"])}", are {_where(nm)} at {f0 / fps:.1f} s '
                   f'({d:.0f} px of them; half a letter is {lose_px(tr["cap"]):.0f} px{who_text(lost, b0, nm, lose_px(tr["cap"])) if lost else "; on each single iPhone size it is less than half a letter"})')
            held, stay, once = n >= 2, (tr['hits'][-1][0] - f0) / fps + tail, ' (seen in one sample)'
            if n == 1 and look_left[0] > 0:                 # seen in ONE sample of the scan: look again 0.1 and 0.2 s either side
                look_left[0] -= 1; got = _sightings(video, size, fps, dur, f0 / fps, _same(tr['text'], b0), look_memo)
                ts = sorted([f0 / fps] + [g[0] for g in got]); tr['conf'] = max([tr['conf']] + [g[2].get('conf', 0.0) for g in got])
                held = _held(ts); stay = ts[-1] - ts[0] + LOOK_STEP; once = f' (on screen for about {LOOK_STEP * len(ts):.1f} s: seen in {len(ts)} of 5 looks {LOOK_STEP} s apart)'
            more = '' if n >= 2 else ' or more'
            if held and tr['conf'] >= 0.7 and lost: rep.fail('COVER', msg + f' and stay for {stay:.1f} s{more}', t=f0 / fps, box=b0)
            elif held: rep.warn('COVER', msg + f' and stay for {stay:.1f} s{more} (the reader was not sure of the words: look at the crop)', t=f0 / fps, box=b0)
            else: rep.warn('COVER', msg + once, t=f0 / fps, box=b0)
    if apps:
        rep.data['size'] = size_eval(apps, rep)
        rep.data['contrast'] = contrast_eval(apps, rep)
        if src_kind == 'probe': speed_eval(apps, rep, fps, every)
    if heads_ok: rep.data['face'] = face_eval(pr, faces, rep, fps, dur, every, step_f)
    elif not pr: rep.info('FACE', 'faces were not checked: that needs the probe file of the composition (GL=angle node tools/probe_scene.mjs <Comp> --every 3)')
    rep.data['dark'] = dark_eval(lum, rep, step_t, dur)
    if yt: rep.data['youtube'] = youtube_eval(video, rep, apps, pr if heads_ok else None, faces, lum, fps, dur, every, size, quick, ocr_by_f)

    ev = evidence(video, rep, out, size) if sheet else None
    cr = crops(video, rep, out, size) if sheet else None
    res = 'FAIL' if rep.fails else 'PASS'
    js = os.path.join(out, 'qa_phone.json')
    json.dump(dict(video=os.path.abspath(video), probe=probe_path, result=res, words_from=src_kind, fails=rep.fails, warns=rep.warns, rows=rep.rows, data=rep.data, evidence=ev, crops=cr),
              open(js, 'w', encoding='utf-8'), indent=1, default=float)
    write_md(md or os.path.join(out, 'phone_check.md'), video, rep)
    rep.result, rep.json, rep.evidence, rep.crops, rep.words_from, rep.apps = res, js, ev, cr, src_kind, apps
    say(f'RESULT  PHONE CHECK{" of one picture" if still else ""}: {res}  ({len(rep.fails)} to fix, {len(rep.warns)} to look at' + ('; the words were NOT checked' if src_kind is None else '') + ')'
        + (f'   pictures: {ev}' if ev else '') + (f'   crops: {cr}' if cr else '') + f'   numbers: {js}')
    return rep


def ui_zone_scan(video, every=0.3, min_conf=0.6, say=_say, prints=None):
    """The UI-zone check alone (tools/qa_ui_zone.py): read the words in the picture and name those under the app's furniture."""
    P = media.probe(video); fps = P['fps'] or 30.0; rep = Report(say)
    size = None if (P['w'], P['h']) == (W, H) else (W, H)
    say(f'UI-ZONE CHECK  {os.path.basename(video)}  (the true cover shapes of the YouTube Shorts player on an iPhone: tools/phone/geometry.py)')
    if not ocr.engine_name():
        rep.warn('NOT RUN', 'no word in this video was checked against the YouTube buttons and title: no reader is installed. ' + ocr.HOW_TO)
        say('RESULT  UI-ZONE CHECK: NOT RUN'); return rep
    step_f = max(1, int(round(fps * every))); by_f = {}
    for i, (t, fr) in enumerate(media.stream(video, fps=fps / step_f, size=size)): by_f[i * step_f] = ocr_items(fr, 0.5, min_conf) or []
    apps = group_ocr(by_f, step_f, fps); memo = second_looks(apps, video, size, fps, P['dur'])
    # 2026-12-29 (faith2): an old printed page shown as PROOF is a picture, not words to read (see run(): docs/<video>/phone_prints.json).
    # Words read inside a named print are reported as ONE row to look at and are not judged against the buttons. No list: nothing changes.
    if prints:
        def _pr(a):
            s = (a.get('samples') or [None])[0]
            if not s: return None
            cx, cy = s['box'][0] + s['box'][2] / 2.0, s['box'][1] + s['box'][3] / 2.0
            for pz in prints:
                x0, y0, x1, y1 = pz['box']
                if pz['from'] - 0.05 <= s['t'] <= pz['to'] + 0.05 and x0 <= cx <= x1 and y0 <= cy <= y1: return pz
            return None
        inside = [a for a in apps if _pr(a)]
        if inside:
            apps = [a for a in apps if all(a is not b for b in inside)]
            rep.warn('COVER', f'{len(inside)} line(s) of words read inside a picture of an old print (from {min(a["samples"][0]["t"] for a in inside):.1f} s) are not judged against the buttons: '
                              f'the print is shown as proof and is not for reading ({_pr(inside[0]).get("why", "see phone_prints.json")})')
    n_cap = cover_eval(apps, rep, step_f / fps)
    rep.info('COVER', f'{len(apps)} lines of words read by {ocr.engine_name()} in {len(by_f)} samples, one every {every} s'
                      + (f'; {len(memo)} more frames read for a second look at words seen once under a cover' if memo else ''))
    if n_cap: rep.info('COVER', f'{n_cap} caption line(s) reach under the title block of the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured, with one more line of title)')
    rep.result = 'FAIL' if rep.fails else 'PASS'; rep.apps = apps
    say(f'RESULT  UI-ZONE CHECK: {rep.result}  ({len(rep.fails)} to fix, {len(rep.warns)} to look at)')
    return rep
