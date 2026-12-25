#!/usr/bin/env python3
"""HOW ALIVE ARE THE PEOPLE? (stage 2, 2026-12-25)

PLAIN WORDS: a rig probe says where every drawn person's head, hands, body and eyes are in every frame. This tool follows
each person through each shot, takes the camera out, and counts: how long nothing moves, how often they blink, look away,
turn the head, shift their weight or use a hand, how a move is made, whether two people start on the same frame, and
whether everybody moves alike. It only WARNS. It never fails a video.

  GL=angle node tools/probe_scene.mjs <Comp> --every 1            (makes the probe; every 1 is needed for blinks and moves)
  python tools/qa_life.py out/qa/<Comp>_probe.json [--name Baptism] [--words src/data/baptism_words.json]
                          [--json out.json] [--holy-seeds 61,33] [--top 5]
  python tools/qa_life.py --self-test

Only the Python standard library is used (no numpy). Exit code 0, unless the file cannot be read (2) or the self-test fails (1).
An older probe has no blink, dart, breath or brow in it: such a number is printed as "not recorded", never guessed.
The reference columns come from section E of docs/research/CHARACTERS_2026-12/02_raw_life_research.md.
"""
import argparse
import json
import math
import os
import random
import statistics as st
import sys
from collections import Counter, defaultdict

# ------------------------------------------------ who is counted ------------------------------------------------
STINT_S = 1.0          # s: shorter than this nobody can judge whether a person is alive
MIN_OP = 0.5           # opacity: a fainter person is a ghost of a fade, not a person on screen
MIN_HEAD = 40          # px, top to bottom of the head: smaller than this a person is background
EYE_HEAD = 90          # px of head: smaller than this the pupils cannot be read on a phone
BLINK_HEAD = 60        # px of head: a blink (and a mouth) still reads a little smaller than an eye direction does
SHUT_LID = 0.85        # expression lid: eyes already shut (prayer, sleep) cannot blink or look, so that time is left out
FACE_SEEN = 0.3        # share of the face that must be uncovered before eyes and mouth count
RATE_S = 3.0           # s a person must be seen before a rate of theirs is used for sameness or the busy guard

# ------------------------------------------------ what counts as visible ------------------------------------------------
WIN = 10               # frames: a third of a second, about what the eye takes in as "now"
BODY_PX = 3.0          # px the chest or hips move against the feet in WIN before it can be seen
HEAD_PX = 3.0          # px the head moves against the neck in WIN
HEAD_DEG = 2.0         # degrees of turn, nod or tilt in WIN
HAND_PX = 4.0          # px a hand moves against its own shoulder in WIN (hands are seen a little less than heads)
EYE_D = 0.10           # eye direction (1 = about 30 degrees), so about 3 degrees: the smallest look that reads
BLINK_AT = 0.5         # closure at which an eye reads as shut
LID_D = 0.06           # change of the expression lid that reads
LID_DEG = 3.0          # degrees of change of the lid's slant (the tool's own value: lid number 2 is an angle, not a share)
MOUTH_D = 2.0          # rig units of change of the mouth
BROW_D = 2.0           # rig units of change of a brow
TALK_UNITS = 20.0      # rig units a full talking mouth opens: Person.tsx draws `open0 + mouthOpen * 20`
ANY_PX = 0.15          # "any change at all": just above the rounding of the probe (0.1 px)
ANY_PX_CAM = 0.8       # ... when the camera changes the person's size, whose rounding makes a little false movement
ANY_N = 0.004          # ... for the numbers of the face and the head

# ------------------------------------------------ events ------------------------------------------------
EYE_SHIFT, EYE_REST = 0.12, 3       # a look: this far, then at rest this many frames
HEAD_MOVE, HEAD_REST = 3.0, 4       # degrees; frames of rest that separate two head moves
HAND_MOVE, HAND_REST = 0.25, 4      # shoulder widths; frames of rest
WEIGHT_PX, WEIGHT_REST = 3.0, 8     # px the hips go sideways against the feet, and stay
V_EYE, V_HEAD, V_HAND, V_WEIGHT = 0.02, 0.08, 0.004, 0.12   # speed a frame under which the part is at rest (above idle drift)
POSE_D, POSE_HOLD = 0.30, 8         # shoulder widths between two poses; frames a pose must be held
TURN_SIGN, TURN_GAP = 0.2, 0.15     # head turn that has a side at all; and how far two turns must differ to be two poses
WINDUP, WINDUP_F = 0.04, 12         # share of the move that goes the other way first, within this many frames
OVERSHOOT = 0.03                    # share of the move it goes past its end
BLINK_NEAR = 4                      # frames between a blink and a turn or a look that belong together
TIMER_CV = 0.15                     # spread of the blink gaps (deviation / mean) under which they read as a timer
SENT_GAP = 0.45                     # s of silence that ends a spoken sentence
TWIN_F = 1                          # frames: two starts this close are "the same frame"
ANSWER = (4, 45)                    # frames: a start this much later can be an answer
ALIKE = 0.15                        # two dials this close (share of the larger) are the same dial
CUT_STEP, CUT_RATIO = 0.05, 6       # a jump in figure heights, and against its neighbours, that is a cut and not a move
WALK_M = 0.13          # metres over the floor in WIN (0.4 m a second): from here on it is a walk, not a shift
FIG_H = 660                         # the figure's height in rig units
DEG_TURN, DEG_PITCH = 40.0, 25.0    # degrees for a head turn of 1 and a nod of 1

# ------------------------------------------------ the busy guard ------------------------------------------------
BUSY_EYE, BUSY_HEAD, BUSY_STILL = 10, 8, 0.05    # eye shifts in 10 s; head moves in 10 s; share of time at rest
HOLY_HEAD_V, HOLY_BLINK, HOLY_DART = 2.5, 14, 1  # degrees a frame; blinks a minute; darts in 10 s

# ------------------------------------------------ the summary rows ------------------------------------------------
# key: (weight in the score, value that is DEAD = 0 points, value from which it is OK = full points,
#       last value that is OK before it is BUSY, value where BUSY = 0 points). The first three run downwards (less is better).
SCALE = {
    'still':   (15, 0.60, 0.35, 0.05, 0.00),   # E: visible stillness 10 to 35 %; dead over 60 %; never at rest is a fault too
    'hold':    (15, 90, 45, None, None),       # E: 20 to 45 frames with drift; "about 2 to 4 s" in life, so 3 s is dead
    'face':    (10, 0.90, 0.70, None, None),   # worked out: 17 blinks a minute + 4 looks in 10 s leave a face at rest 65 to 70 %
    'blinks':  (8, 3, 10, 26, 40),             # E: 12 to 20 listening, 16 to 26 speaking; dead 0; over 40 is a fault
    'eyes':    (10, 0.5, 3, 10, 18),           # E: 3 to 5 visible ones; dead 0; over 10 twitchy
    'head':    (8, 0.2, 1, 8, 14),             # E: 1 to 2 listening, 4 to 8 speaking
    'weight':  (6, 0.3, 2, 6, 15),             # E: 2 to 4 a minute; constant rocking is a fault
    'hands':   (8, 0.2, 1, 6, 12),             # hand moves in 10 s (no words given): one readable gesture in 10 s at least
    'gest':    (8, 0.1, 1, 2.5, 5),            # gestures a spoken sentence (words given): E: 1 to 2
    'poses':   (5, 1.1, 2, 7, 12),             # E: 2 to 4; dead 1; over 7 is a fault
    'made':    (5, 0.05, 0.40, None, None),    # share of moves with a wind-up or an overshoot; E: dead is 0 on every move
    'twins':   (5, 0.50, 0.15, None, None),    # share of starts on somebody else's frame; E: dead is the same frame
    'alike':   (5, 0.80, 0.40, None, None),    # share of equal dials; E: tempo should differ by 20 to 50 %
}
LESS_IS_BETTER = {'still', 'hold', 'face', 'twins', 'alike'}
NR = 'not recorded'


# ================================================ small maths ================================================
def med(v):
    return st.median(v) if v else None


def mean(v):
    return sum(v) / len(v) if v else None


def share(flags):
    return sum(1 for x in flags if x) / len(flags) if flags else None


def runs(flags):
    """[(first, last)] of every unbroken run of True"""
    out, s = [], None
    for i, x in enumerate(flags):
        if x and s is None:
            s = i
        if not x and s is not None:
            out.append((s, i - 1))
            s = None
    if s is not None:
        out.append((s, len(flags) - 1))
    return out


def spread_in(series, n, w):
    """for every sample: how far the points of `series` (tuples) spread inside the window of w samples on either side"""
    out = []
    dims = len(series[0]) if series else 0
    cols = [[p[d] for p in series] for d in range(dims)]
    for i in range(n):
        a, b = max(0, i - w), min(n, i + w + 1)
        out.append(math.sqrt(sum((max(c[a:b]) - min(c[a:b])) ** 2 for c in cols)))
    return out


def pct_range(v, lo=0.05, hi=0.95):
    s = sorted(v)
    return s[min(len(s) - 1, int(hi * len(s)))] - s[int(lo * len(s))]


def solve3(m, y):
    a = [r[:] + [b] for r, b in zip(m, y)]
    for i in range(3):
        p = max(range(i, 3), key=lambda r: abs(a[r][i]))
        if abs(a[p][i]) < 1e-12:
            return None
        a[i], a[p] = a[p], a[i]
        for r in range(3):
            if r != i:
                f = a[r][i] / a[i][i]
                a[r] = [u - f * v for u, v in zip(a[r], a[i])]
    return [a[i][3] / a[i][i] for i in range(3)]


def fit_sine(series, pmin, pmax, r2=0.9):
    """(period in s, amplitude) of a wave that really fits all the pieces [(times, values)], or None. A piece must hold 0.7 of a period."""
    series = [(t, x) for t, x in series if len(t) >= 8 and max(x) - min(x) > 1e-6]
    if not series:
        return None

    def cost(P):
        sse = sst = 0.0
        amp, wt = 0.0, 0
        w = 2 * math.pi / P
        for t, x in series:
            if t[-1] - t[0] < 0.7 * P:
                continue
            S, C = [math.sin(w * q) for q in t], [math.cos(w * q) for q in t]
            n = len(t)
            ss, cc, sc = sum(q * q for q in S), sum(q * q for q in C), sum(p * q for p, q in zip(S, C))
            s1, c1 = sum(S), sum(C)
            k = solve3([[ss, sc, s1], [sc, cc, c1], [s1, c1, n]], [sum(p * q for p, q in zip(S, x)), sum(p * q for p, q in zip(C, x)), sum(x)])
            if not k:
                continue
            m = sum(x) / n
            sse += sum((v - k[0] * p - k[1] * q - k[2]) ** 2 for v, p, q in zip(x, S, C))
            sst += sum((v - m) ** 2 for v in x)
            amp += math.hypot(k[0], k[1]) * n
            wt += n
        return (sse / sst, amp / wt) if sst > 0 else None

    grid = [pmin * (pmax / pmin) ** (i / 60) for i in range(61)]
    best = None
    for P in grid:
        c = cost(P)
        if c and (best is None or c[0] < best[1][0]):
            best = (P, c)
    if best is None:
        return None
    step = (pmax / pmin) ** (1 / 60)
    for i in range(-10, 11):
        P = best[0] * step ** (i / 10)
        c = cost(P)
        if c and c[0] < best[1][0]:
            best = (P, c)
    if best[1][0] > 1 - r2 or best[0] <= pmin * 1.02:
        return None
    return best[0], best[1][1]


# ================================================ reading the probe ================================================
def merge_people(records):
    """the people of one frame: records of one drawn piece share a `rid`; pieces of one person share seed, robe and place"""
    by = defaultdict(dict)
    for r in records:
        by[r.get('rid')][r.get('part')] = r
    pieces = [p for p in by.values() if 'rig' in p and (p['rig'].get('scr') or {}).get('foot')]
    pieces.sort(key=lambda p: (p['rig'].get('info') or {}).get('layer') != 'arms')      # arms first, so that body pieces find them
    people = []
    for p in pieces:
        i, s = p['rig'].get('info') or {}, p['rig']['scr']
        key, foot = (i.get('seed'), i.get('robe')), s['foot']
        size = max(1e-6, abs(i.get('scale') or 1)) * FIG_H
        arms = i.get('layer') == 'arms'
        for q in people:
            # the arms piece of a kneeling or bending body hangs from another root than its legs: give it more room
            room = 0.35 if arms != q['arms'] or q['split'] else 0.05
            if q['key'] == key and math.dist(q['foot'], foot) < room * size:
                q['split'] = q['split'] or arms != q['arms']
                q['pieces'].append(p)
                break
        else:
            people.append(dict(key=key, foot=foot, arms=arms, split=False, pieces=[p]))
    return [x for x in (person_at(q) for q in people) if x]


def num(v):
    return v if isinstance(v, (int, float)) and not isinstance(v, bool) else None


def person_at(q):
    """one flat record of one person in one frame, or None when the head or the body points are missing"""
    ps = sorted(q['pieces'], key=lambda p: -(p['rig'].get('op') or 0))
    lay = lambda p: (p['rig'].get('info') or {}).get('layer')
    arms = next((p for p in ps if lay(p) == 'arms'), None)
    # the body is the piece the arms hang from (a kneeling figure is drawn as two bodies, the upper and the lower one)
    near = lambda p: round(math.dist(p['rig']['scr']['foot'], arms['rig']['scr']['foot'])) if arms else 0
    body = min((p for p in ps if lay(p) != 'arms' and 'head' in p), key=near, default=None) or next((p for p in ps if 'head' in p), None)
    if not body:
        return None
    arms = arms or body
    feet = next((p['feet'] for p in ps if 'feet' in p and (p['feet'].get('scr') or {}).get('fl') and p['feet']['scr'].get('fr')), None)
    R, H = body['rig'], body['head']
    s, l, i, hs, hi = R['scr'], R.get('local') or {}, R.get('info') or {}, H.get('scr') or {}, H.get('info') or {}
    if not all(k in s and k in l for k in ('hipL', 'hipR', 'neck', 'foot')) or not all(k in hs for k in ('c', 't', 'b')):
        return None
    hipl, neckl = math.dist(l['hipL'], l['hipR']), math.dist(l['neck'], l['foot'])
    if hipl < 1 or neckl < 1:
        return None
    kx, ky = math.dist(s['hipL'], s['hipR']) / hipl, math.dist(s['neck'], s['foot']) / neckl
    k = math.sqrt(kx * ky)                                 # a squash (wider and lower) cancels out here; a zoom does not
    sc = abs(i.get('scale') or 0)
    if sc and abs(k / sc - 1) < 0.004:
        k = sc                                             # the figure is drawn at its own scale: use the exact number
    if k <= 0:
        return None
    Al = arms['rig'].get('local') or {}
    As = arms['rig'].get('scr') or {}
    own = {p['rig'].get('rid') for p in ps}

    def seen(h):
        """share of the face that nobody ELSE covers. A person drawn in two pieces covers their own first piece: that is no cover.
        (Words on the picture are not counted: the probe also reports the page's style sheet as a text over the face.)"""
        c = h.get('cover') or {}
        if not c.get('n'):
            return 1.0
        hid = c.get('other', 0) + c.get('scenery', 0) + c.get('ownProp', 0)
        for b in c.get('by') or []:
            w, _, k = b.rpartition(' x')
            if w.startswith('rig ') and w.split()[1] in own and k.isdigit():
                hid -= int(k)
        return 1 - max(0, hid) / c['n']
    get = lambda name: i.get(name, hi.get(name))
    P = dict(key=q['key'], op=min(R.get('op', 1), H.get('op', 1)), k=k, foot=s['foot'], neck=s['neck'],
             hip=[(s['hipL'][0] + s['hipR'][0]) / 2 + (num(i.get('hipDx')) or 0) * k * (-1 if i.get('flip') else 1), (s['hipL'][1] + s['hipR'][1]) / 2],
             c=hs['c'], size=math.dist(hs['t'], hs['b']), back=all(bool((p['rig'].get('info') or {}).get('back')) for p in ps if 'head' in p and lay(p) != 'arms') if any('head' in p and lay(p) != 'arms' for p in ps) else bool(i.get('back')),
             turn=num(i.get('turn')) or 0.0, pitch=num(i.get('pitch')) or 0.0, tilt=num(i.get('tilt')) or 0.0,
             seen=max(seen(p['head']) for p in ps if 'head' in p),
             walking=bool(i.get('walking')), look=(i.get('skin'), i.get('beard'), i.get('head')), flip=bool(i.get('flip')),
             bk=num(get('bk')), ex=num(get('ex')), ey=num(get('ey')), lx=num(hi.get('lx')), ly=num(hi.get('ly')),
             bth=num(get('bth')), sw=num(get('sw')), bob=num(get('bob')), holy=get('holy'), mo=num(get('mo')), vis=get('vis'),
             m=[num(v) or 0.0 for v in (i.get('m') or [])], lid=[num(v) or 0.0 for v in (i.get('lid') or [])],
             brow=[num(v) or 0.0 for v in list(get('bl') or []) + list(get('br') or [])] if isinstance(get('bl'), list) else None,
             fl=feet['scr']['fl'] if feet else None, fr=feet['scr']['fr'] if feet else None,
             pl=(feet.get('info') or {}).get('pl') if feet else None, pr=(feet.get('info') or {}).get('pr') if feet else None,
             planned=bool((feet.get('info') or {}).get('planned')) if feet else False)
    for side in 'LR':
        a, b, e = Al.get('H' + side), Al.get('S' + side), Al.get('E' + side)
        P['h' + side] = [a[0] - b[0], a[1] - b[1]] if a and b else None      # rig units against its own shoulder: no camera in it
        P['e' + side] = [e[0] - b[0], e[1] - b[1]] if e and b else None
        P['on' + side] = bool(As.get('H' + side)) and 0 <= As['H' + side][0] <= 1080 and 0 <= As['H' + side][1] <= 1920
    P['sw_u'] = math.dist(Al['SL'], Al['SR']) if Al.get('SL') and Al.get('SR') else 205.0
    return P


def cam_cuts(D, keys, every):
    """frames where the recorded 3D camera jumps (the rule of tools/qa_walk.ts: one step far larger than both its neighbours)"""
    cams = D.get('cams') or {}
    if not isinstance(cams, dict):
        return set()
    lst = {f: [r['cam'] for r in (cams.get(str(f)) or []) if r.get('cam')] for f in keys}

    def near(f, ref):
        return min(lst.get(f) or [], key=lambda c: math.dist(c['pos'], ref['pos']) + math.dist(c['target'], ref['target']), default=None)

    def step(a, b):
        return (math.dist(a['pos'], b['pos']), math.dist(a['target'], b['target']), abs((a.get('fov') or 0) - (b.get('fov') or 0))) if a and b else (0, 0, 0)

    out = set()
    for a, b in zip(keys, keys[1:]):
        if not lst[a] and not lst[b]:
            continue
        if bool(lst[a]) != bool(lst[b]):
            continue                                       # a camera that was not recorded in one frame proves nothing
        cut = True
        for ca in lst[a]:
            cb = near(b, ca)
            s = step(ca, cb)
            n1, n2 = step(near(a - every, ca), ca), step(cb, near(b + every, cb))
            if not (s[0] > 6 * max(n1[0], n2[0]) + 0.05 or s[1] > 6 * max(n1[1], n2[1]) + 0.08 or s[2] > 6 * max(n1[2], n2[2]) + 0.5):
                cut = False
        if cut:
            out.add(b)
    return out


def on_floor(cams, foot, size):
    """the name of the set character that stands where this person's feet are, or None for a figure drawn in 2D"""
    best, far = None, 0.25 * size + 30
    for rec in cams or []:
        c = rec.get('cam') or {}
        if not c.get('pos') or not c.get('target') or not c.get('fov'):
            continue
        f = [t - p for t, p in zip(c['target'], c['pos'])]
        L = math.hypot(*f) or 1
        f = [x / L for x in f]
        L = math.hypot(f[0], f[2]) or 1
        r = (-f[2] / L, 0.0, f[0] / L)
        u = (r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0])
        th = math.tan(math.radians(c['fov']) / 2)
        for ch in rec.get('chars') or []:
            d = [a - b for a, b in zip(ch['pos'], c['pos'])]
            z = sum(a * b for a, b in zip(d, f))
            if z <= 0.05:
                continue
            x = (0.5 + sum(a * b for a, b in zip(d, r)) / z / (th * 1080 / 1920) / 2) * 1080
            y = (0.5 - sum(a * b for a, b in zip(d, u)) / z / th / 2) * 1920
            q = math.dist((x, y), foot)
            if q < far:
                best, far = ch.get('id'), q
    return best


def follow(D):
    """(stints, shots, facts): stints = one person's unbroken time in one shot; shots = [(first, last frame)]"""
    every, fps = int(D.get('every') or 1), D.get('fps') or 30
    keys = sorted(int(k) for k in D['frames'])
    cams = D.get('cams') if isinstance(D.get('cams'), dict) else {}
    tracks, live = [], []                                  # track = [(f, record)]
    for f in keys:
        ppl = merge_people(D['frames'][str(f)])
        for p in ppl:
            p['floor'] = on_floor(cams.get(str(f)), p['foot'], FIG_H * p['k'])
        prev, live2 = [t for t in live if f - t[-1][0] == every], []
        for key in {p['key'] for p in ppl}:
            a, b = [t for t in prev if t[-1][1]['key'] == key], [p for p in ppl if p['key'] == key]
            pairs = sorted(((math.dist(t[-1][1]['foot'], p['foot']), i, j) for i, t in enumerate(a) for j, p in enumerate(b)))
            ut, up = set(), set()
            for _, i, j in pairs:                          # nearest first, when two people share seed and robe
                if i in ut or j in up:
                    continue
                ut.add(i)
                up.add(j)
                a[i].append((f, b[j]))
                live2.append(a[i])
            for j, p in enumerate(b):
                if j not in up:
                    tracks.append([(f, p)])
                    live2.append(tracks[-1])
        live = live2
    # ---- a jump of one person: place or size changes in one step far more than in the steps beside it ----
    base = CUT_STEP * math.sqrt(every)
    jumps = defaultdict(set)                               # frame -> tracks that jump INTO it
    for n, t in enumerate(tracks):
        d = [(math.dist(a['foot'], b['foot']) / (FIG_H * max(a['k'], b['k'])), abs(math.log(b['k'] / a['k'])), math.dist(a['c'], b['c']) / (FIG_H * max(a['k'], b['k']))) for (_, a), (_, b) in zip(t, t[1:])]
        for i, s in enumerate(d):
            nb = [d[j] for j in (i - 1, i + 1) if 0 <= j < len(d)]
            if any(s[q] > base + CUT_RATIO * max([x[q] for x in nb], default=0) for q in range(3)):
                jumps[t[i + 1][0]].add(n)
    # ---- a cut of the picture: the camera jumps, or nobody who was there runs on ----
    at = {f: set() for f in keys}
    for n, t in enumerate(tracks):
        for f, _ in t:
            at[f].add(n)
    cuts = cam_cuts(D, keys, every)
    for a, b in zip(keys, keys[1:]):
        if b - a > every or (at[a] or at[b]) and not {n for n in at[a] & at[b] if n not in jumps[b]}:
            cuts.add(b)
    edges = [keys[0]] + sorted(cuts) if keys else []
    shots = [(e, max(k for k in keys if k < nxt)) for e, nxt in zip(edges, edges[1:] + [keys[-1] + 1])] if keys else []
    # ---- stints ----
    stints = []
    for n, t in enumerate(tracks):
        cur = []
        for f, p in t + [(None, None)]:
            ok = p is not None and p['op'] >= MIN_OP and p['size'] >= MIN_HEAD and 0 <= p['c'][0] <= 1080 and 0 <= p['c'][1] <= 1920
            if cur and (not ok or f in cuts or n in jumps.get(f, ())):
                if (cur[-1][0] - cur[0][0] + every) / fps >= STINT_S - 1e-9:
                    stints.append(cur)
                cur = []
            if ok:
                cur.append((f, p))
    return stints, shots, dict(every=every, fps=fps, cams=cams, frames=len(keys), missing=sum((b - a) // every - 1 for a, b in zip(keys, keys[1:])), first=keys[0] if keys else 0, last=keys[-1] if keys else 0)


# ================================================ events ================================================
def find_moves(sig, vmin, minsize, rest, every):
    """separate moves of a signal (tuples, one a sample): [{a, b (samples), size, net, kind}]"""
    n = len(sig)
    v = [0.0] + [math.dist(sig[i], sig[i - 1]) / every for i in range(1, n)]
    hot = runs([x >= vmin for x in v])
    gap = max(1, math.ceil(rest / every))
    segs = []
    for s, e in hot:
        if segs and s - segs[-1][1] - 1 < gap:
            segs[-1][1] = e
        else:
            segs.append([s, e])
    out = []
    for j, (s, e) in enumerate(segs):
        pk = max(v[s:e + 1])
        lo, hi = (segs[j - 1][1] + 1 if j else 1), (segs[j + 1][0] - 1 if j + 1 < len(segs) else n - 1)
        soft = max(0.04 * pk, 0.1 * vmin)
        while s > lo and v[s - 1] > soft and v[s - 1] <= v[s] * 1.5 + soft:      # the soft start and the soft end belong to the move
            s -= 1
        while e < hi and v[e + 1] > soft:
            e += 1
        a, b = max(0, s - 1), e
        net = math.dist(sig[a], sig[b])
        exc = max(math.dist(sig[i], sig[a]) for i in range(a, b + 1))
        if max(net, exc) < minsize:
            continue
        out.append(dict(a=a, b=b, size=max(net, exc), net=net, kind='go' if net >= minsize and net >= 0.5 * exc else 'back',
                        peak=pk, whole=a > 0 and b < n - 1))
    return out


def anatomy(sig, mv):
    """how one A-to-B move is made: wind-up, overshoot, settle, ease, length (in samples = frames when every is 1)"""
    a, b = mv['a'], mv['b']
    A, B = sig[a], sig[b]
    L2 = sum((q - p) ** 2 for p, q in zip(A, B))
    q = [sum((x - p) * (z - p) for x, p, z in zip(sig[i], A, B)) / L2 for i in range(a, b + 1)]
    half = next(i for i, x in enumerate(q) if x >= 0.5)

    def cross(level):                                      # where the main travel passes this level, between two samples
        for i in range(half, 0, -1) if level < 0.5 else range(half, len(q)):
            i = max(1, i)
            if q[i - 1] <= level <= q[i] and q[i] > q[i - 1]:
                return i - 1 + (level - q[i - 1]) / (q[i] - q[i - 1])
        return 0.0 if level < 0.5 else len(q) - 1.0
    # the main travel runs from the bottom of the wind-up to the top of the overshoot: ease is judged over that stretch
    low, high = min(0.0, min(q[:half + 1])), max(1.0, max(q[half:]))
    reach = high - low
    t0, t1 = cross(low + 0.02 * reach), cross(high - 0.02 * reach)
    dur = max(1e-6, t1 - t0)
    i0, i1 = int(t0), min(len(q) - 1, math.ceil(t1))
    peak = max(q[i] - q[i - 1] for i in range(i0 + 1, i1 + 1)) if i1 > i0 else 1.0
    first = next(i for i, x in enumerate(q) if x >= 1 - OVERSHOOT)
    late = [i for i, x in enumerate(q) if i >= first and abs(x - 1) > 0.01]
    return dict(windup=min(q[max(0, half - WINDUP_F - int(dur)):half + 1]) <= -WINDUP, over=max(q[half:]) >= 1 + OVERSHOOT,
                over_by=max(0.0, max(q[half:]) - 1), settle=(late[-1] + 1 - first) if late else 0,
                ease=peak / (0.96 * reach / dur) if dur >= 2 else None, length=cross(0.99) - cross(0.01) if dur >= 1 else 1.0)


def analyse_stint(S, C, holy_seeds):
    """every number of one stint"""
    every, fps = C['every'], C['fps']
    F, P = [f for f, _ in S], [p for _, p in S]
    n, w = len(P), max(1, round(WIN / 2 / every))
    old = lambda k: any(p[k] is None for p in P)
    has = dict(bk=not old('bk'), eyes=not (old('ex') or old('ey')), look=not (old('lx') or old('ly')), bth=not old('bth'),
               sw=not old('sw'), bob=not old('bob'), brow=all(p['brow'] for p in P), mo=not old('mo'))
    ks = [p['k'] for p in P]
    zoom = max(ks) / min(ks) > 1.0005
    if zoom:                                               # a camera moves smoothly: average its size over 7 pictures to lose the rounding
        ks = [mean(ks[i - r:i + r + 1]) for i in range(n) for r in (min(3, i, n - 1 - i),)]
        P = [dict(p, k=k) for p, k in zip(P, ks)]
    # ---- the feet: the drawn feet when they are recorded all through, else the root; the breath's rise is given back ----
    anchor = []
    feet = all(p['fl'] and p['fr'] for p in P)
    ride = True
    if feet:
        dy = [((p['fl'][1] + p['fr'][1]) / 2 - p['foot'][1]) / p['k'] for p in P]
        ride = pct_range(dy, 0, 1) < 1.0                   # the feet go up and down with the root, so they carry the bob too
    for p in P:
        x, y = ((p['fl'][0] + p['fr'][0]) / 2, (p['fl'][1] + p['fr'][1]) / 2) if feet else p['foot']
        anchor.append((x, y - (p['bob'] * p['k'] if has['bob'] and ride else 0)))
    rel = lambda name: [((p[name][0] - o[0]) / p['k'], (p[name][1] - o[1]) / p['k']) for p, o in zip(P, anchor)]
    neck, hip = rel('neck'), rel('hip')
    head = [((p['c'][0] - p['neck'][0]) / p['k'], (p['c'][1] - p['neck'][1]) / p['k']) for p in P]
    deg = [(p['turn'] * DEG_TURN, p['pitch'] * DEG_PITCH, p['tilt']) for p in P]
    step = [(0.0,)] * n
    if feet:                                               # a step: one foot against the other
        step = [((p['fr'][0] - p['fl'][0]) / p['k'], (p['fr'][1] - p['fl'][1]) / p['k']) for p in P]
    stepping = [x * k > BODY_PX for x, k in zip(spread_in(step, n, w), ks)]
    # travel over the floor of a 3D set: the root itself is carried along (the feet may be under water or out of the picture)
    travel, fast = [False] * n, [False] * n
    who = Counter(p['floor'] for p in P if p['floor']).most_common(1)
    spots = [next((ch['pos'] for rec in C['cams'].get(str(f)) or [] for ch in rec.get('chars') or [] if ch.get('id') == who[0][0]), None) for f in F] if who and who[0][1] > n / 2 else [None]
    if all(spots):
        m = spread_in([tuple(x) for x in spots], n, w)
        travel = [x * 400 * k >= BODY_PX for x, k in zip(m, ks)]
        fast = [x >= WALK_M for x in m]
    stepping = [a or b for a, b in zip(stepping, travel)]
    walk = [p['walking'] or (p['planned'] and s) or q for p, s, q in zip(P, stepping, fast)]
    hands = {s: [p['h' + s] for p in P] if not old('h' + s) else None for s in 'LR'}
    sw_u = med([p['sw_u'] for p in P]) or 205.0
    # ---- what can be seen of the face ----
    front = [not p['back'] and p['seen'] >= FACE_SEEN for p in P]
    eye_ok = [o and p['size'] >= EYE_HEAD and (p['lid'][0] if p['lid'] else 0) < SHUT_LID for o, p in zip(front, P)]
    blink_ok = [o and p['size'] >= BLINK_HEAD and (p['lid'][0] if p['lid'] else 0) < SHUT_LID for o, p in zip(front, P)]
    face_ok = [o and p['size'] >= BLINK_HEAD for o, p in zip(front, P)]
    judge = [o and p['size'] >= EYE_HEAD for o, p in zip(front, P)]           # frames in which the whole face can be judged
    eye = [(p['ex'], p['ey']) for p in P] if has['eyes'] else None
    look = [(p['lx'], p['ly']) for p in P] if has['look'] else None
    bk = [p['bk'] for p in P] if has['bk'] else None
    mlen = min((len(p['m']) for p in P), default=0)
    mouth = [tuple(p['m'][:mlen]) + (((p['mo'] or 0) * TALK_UNITS,) if has['mo'] else ()) for p in P]
    lids = [((p['lid'] + [0, 0, 0])[0], (p['lid'] + [0, 0, 0])[2]) for p in P]
    lang = [((p['lid'] + [0, 0, 0])[1],) for p in P]
    brow = [tuple(p['brow']) for p in P] if has['brow'] and len({len(p['brow']) for p in P}) == 1 else None

    def rng(series, k=None):
        r = spread_in(series, n, w) if series and series[0] else [0.0] * n
        return [x * q for x, q in zip(r, k)] if k else r

    def one(series, lim):                                  # one single number of the set changes by `lim`
        if not series or not series[0]:
            return [False] * n
        cols = [rng([(p[d],) for p in series]) for d in range(len(series[0]))]
        return [any(c[i] >= lim for c in cols) for i in range(n)]

    rn, rh, rc = rng(neck, ks), rng(hip, ks), rng(head, ks)
    rd, rl = [one([(d[j],) for d in deg], HEAD_DEG) for j in range(3)], {s: rng(hands[s], ks) if hands[s] else [0.0] * n for s in 'LR'}
    shut = [bool(bk) and max(bk[max(0, i - w):i + w + 1]) >= BLINK_AT for i in range(n)]
    on = {s: [p['on' + s] for p in P] for s in 'LR'}
    re = rng(eye) if eye else (rng(look) if look else [0.0] * n)
    vis = [len({p['vis'] for p in P[max(0, i - w):i + w + 1]}) > 1 for i in range(n)]
    fm = [a or b or c or d for a, b, c, d in zip(one(lids, LID_D), one(lang, LID_DEG), one(mouth, MOUTH_D), one(brow, BROW_D) if brow else [False] * n)]
    ch = dict(BODY=[a >= BODY_PX or b >= BODY_PX or c or d for a, b, c, d in zip(rn, rh, stepping, walk)],
              HEAD=[a >= HEAD_PX or x or y or z for a, x, y, z in zip(rc, *rd)],
              HANDS=[any(rl[s][i] >= HAND_PX and on[s][i] for s in 'LR') for i in range(n)],
              EYES=[o and x >= EYE_D for o, x in zip(eye_ok, re)],
              BLINK=[o and x for o, x in zip(blink_ok, shut)],
              FACE=[o and (x or y) for o, x, y in zip(face_ok, fm, vis)])
    eps = ANY_PX_CAM if zoom else ANY_PX
    anyn = one(deg, ANY_N * 25)
    for series in (eye or look, [(x,) for x in bk] if bk else None, lids, mouth, brow, lang,
                   *([(p[k],) for p in P] if has[k] else None for k in ('bth', 'sw', 'bob'))):
        if series:
            anyn = [a or b for a, b in zip(anyn, one(series, ANY_N))]
    any_move = [a or max(b, c, d, rl['L'][i], rl['R'][i]) > eps or s for i, (a, b, c, d, s) in enumerate(zip(anyn, rn, rh, rc, stepping))]
    body = [a or b or c for a, b, c in zip(ch['BODY'], ch['HEAD'], ch['HANDS'])]
    face = [a or b or c for a, b, c in zip(ch['EYES'], ch['BLINK'], ch['FACE'])]
    still = [not a and not b for a, b in zip(body, face)]

    def longest(flags):
        """the longest run, as real frames: the window reaches WIN / 2 frames past both ends of a run of still frames"""
        best = max(runs(flags), key=lambda r: r[1] - r[0], default=None)
        if best is None:
            return dict(frames=0, a=None, b=None)
        a, b = max(0, best[0] - w), min(n - 1, best[1] + w)
        return dict(frames=F[b] - F[a] + every, a=F[a], b=F[b])

    holds = []
    for r in runs(still):
        a, b = max(0, r[0] - w), min(n - 1, r[1] + w)
        holds.append(dict(frames=F[b] - F[a] + every, a=F[a], b=F[b]))
    # ---- events ----
    ev = lambda m: dict(f=F[m['a']], end=F[m['b']], size=round(m['size'], 3), kind=m['kind'], cut=m['a'] == 0)
    heads = find_moves(deg, V_HEAD, HEAD_MOVE, HEAD_REST, every)
    for m in heads:
        m['v'] = m['peak']
    handm = {}
    for s in 'LR':
        sg = [(h[0] / sw_u, h[1] / sw_u) for h in hands[s]] if hands[s] else None
        handm[s] = [m for m in find_moves(sg, V_HAND, HAND_MOVE, HAND_REST, every) if not any(walk[m['a']:m['b'] + 1])] if sg else []
    # the two hands that go together are one gesture
    gest = []
    for s, m in sorted([(s, m) for s in 'LR' for m in handm[s]], key=lambda q: q[1]['a']):
        if gest and gest[-1][0] != s and abs(m['a'] - gest[-1][1]['a']) * every <= 6 and not gest[-1][2]:
            gest[-1][2] = True
        else:
            gest.append([s, m, False])
    eyes = []
    if eye:
        for m in find_moves(eye, V_EYE, EYE_SHIFT, EYE_REST, every):
            if any(eye_ok[m['a']:m['b'] + 1]):
                m['look'] = bool(look) and max(math.dist(look[i], look[m['a']]) for i in range(m['a'], m['b'] + 1)) >= EYE_SHIFT / 2
                eyes.append(m)
    looks = [m for m in find_moves(look, V_EYE, EYE_SHIFT, EYE_REST, every) if any(eye_ok[m['a']:m['b'] + 1])] if look else []
    hx = [h[0] * k for h, k in zip(hip, ks)]
    if every == 1:
        hx = [mean(hx[max(0, i - 2):i + 3]) for i in range(n)]                # the probe rounds to 0.1 px: smooth over 5 frames
    weight = [m for m in find_moves([(x,) for x in hx], V_WEIGHT, WEIGHT_PX, WEIGHT_REST, every) if m['kind'] == 'go' and not any(walk[m['a']:m['b'] + 1])]
    stance = [F[i] for i in range(1, n) if feet and not walk[i] and not walk[i - 1] and None not in (P[i]['pl'], P[i - 1]['pl'])
              and (P[i]['pl'], P[i]['pr']) != (P[i - 1]['pl'], P[i - 1]['pr']) and (P[i]['pl'] and P[i]['pr'])]
    blinks = []
    if bk:
        for a, b in runs([x >= BLINK_AT for x in bk]):
            if a == 0 or b == n - 1 or (b - a + 1) * every > fps or not blink_ok[a]:
                continue                                   # cut off by the shot, or eyes held shut: not a blink that can be counted
            s, e = a, b
            while s > 0 and bk[s - 1] > 0.02:
                s -= 1
            while e < n - 1 and bk[e + 1] > 0.02:
                e += 1
            t0 = [F[m['a']] for m in heads + eyes]
            blinks.append(dict(f=F[a], length=(e - s + 1) * every, tied=any(F[s] - BLINK_NEAR <= q <= F[e] + BLINK_NEAR for q in t0)))
    # ---- how a move is made ----
    made = []
    if every == 1:
        for kind, sig, ms in [('head', deg, heads)] + [('hand', [(h[0] / sw_u, h[1] / sw_u) for h in hands[s]], handm[s]) for s in 'LR' if hands[s]]:
            for m in ms:
                if m['kind'] == 'go' and m['whole']:
                    q = anatomy(sig, m)
                    q.update(kind=kind, f=F[m['a']], end=F[m['b']], size=round(m['size'], 3), offset=None)
                    made.append(q)
        for s in 'LR':
            if not hands[s] or old('e' + s):
                continue
            el = find_moves([(p['e' + s][0] / sw_u, p['e' + s][1] / sw_u) for p in P], V_HAND / 2, 0.06, HAND_REST, every)
            for m in handm[s]:
                near = min(el, key=lambda q: abs(q['a'] - m['a']), default=None)
                rec = next((q for q in made if q['kind'] == 'hand' and q['f'] == F[m['a']] and q['end'] == F[m['b']]), None)
                if rec and near and abs(near['a'] - m['a']) <= 12:
                    rec['offset'] = m['a'] - near['a']
    hh = []
    if every == 1:
        for _, g, _ in gest:
            q = min(heads, key=lambda m: abs(m['a'] - g['a']), default=None)
            if q and abs(q['a'] - g['a']) <= 20 and q['a'] and g['a']:
                hh.append(g['a'] - q['a'])
    # ---- poses ----
    pos, cl = [], []
    if hands['L'] and hands['R']:
        for i in range(n):
            v = ([hands['L'][i][0] / sw_u, hands['L'][i][1] / sw_u], [hands['R'][i][0] / sw_u, hands['R'][i][1] / sw_u], P[i]['turn'])
            sg = 1 if v[2] > TURN_SIGN else -1 if v[2] < -TURN_SIGN else 0
            for j, c in enumerate(cl):
                if max(math.dist(v[0], c[0]), math.dist(v[1], c[1])) < POSE_D and (sg == c[3] or abs(v[2] - c[2]) < TURN_GAP):
                    pos.append(j)
                    break
            else:
                cl.append((*v, sg))
                pos.append(len(cl) - 1)
    held = {j for j in range(len(cl)) for a, b in runs([x == j for x in pos]) if (b - a + 1) * every >= POSE_HOLD}
    # ---- small things for the dials ----
    t = [f / fps for f in F]
    calm = [not a for a in walk]
    drift = []
    for s in 'LR':
        if hands[s]:
            busy = {i for m in handm[s] for i in range(m['a'], m['b'] + 1)}
            for a, b in runs([i not in busy and calm[i] for i in range(n)]):
                L = int(2 * fps / every)
                for c in range(a, b + 2 - L, L):
                    drift.append(math.hypot(pct_range([h[0] for h in hands[s][c:c + L]]), pct_range([h[1] for h in hands[s][c:c + L]])))
    axis = [math.degrees(math.atan2(p['neck'][0] - p['foot'][0], p['foot'][1] - p['neck'][1])) for p in P]
    L = int(3 * fps / every)
    lean = [pct_range(axis[c:c + L], 0, 1) for c in range(0, n + 1 - L, max(1, L // 3))] if n >= L and all(calm) else []
    twin = [max(abs(l[0] + r[0]), abs(l[1] - r[1])) / sw_u for l, r in zip(hands['L'], hands['R'])] if hands['L'] and hands['R'] else []
    dsec = lambda flags: sum(flags) * every / fps
    holy = any(bool(p['holy']) for p in P) if any(p['holy'] is not None for p in P) else (S[0][1]['key'][0] in holy_seeds if holy_seeds else None)
    still_eye = 0
    if eye:
        re2 = [o and x < 0.02 for o, x in zip(eye_ok, re)]
        still_eye = longest(re2)['frames']
    starts = sorted([(F[m['a']], k) for k, ms in (('head', heads), ('hand', [g[1] for g in gest]), ('look', looks), ('weight', weight)) for m in ms if m['a'] >= 2])
    return dict(key=P[0]['key'], look=P[0]['look'], f0=F[0], f1=F[-1], frames=F, sec=n * every / fps, size=med([p['size'] for p in P]),
                has=has, holy=holy, zoom=round(max(ks) / min(ks), 3), feet=feet, channels=ch, body=body, face=face, still=still, any=any_move, judge=judge,
                hold=longest(still), holds=holds, hold_any=longest([not x for x in any_move]),
                face_hold=longest([j and not x for j, x in zip(judge, face)]), body_hold=longest([not x for x in body]),
                eye_s=dsec(eye_ok), blink_s=dsec(blink_ok), walk_s=dsec(walk), blinks=blinks, eye_moves=[dict(ev(m), look=m['look']) for m in eyes],
                eye_still=still_eye, looks=[ev(m) for m in looks], heads=[dict(ev(m), v=round(m['v'], 2), length=F[m['b']] - F[m['a']]) for m in heads],
                gestures=[dict(ev(g[1]), hand='both' if g[2] else g[0], length=F[g[1]['b']] - F[g[1]['a']]) for g in gest],
                weight=[ev(m) for m in weight], stance=stance, poses=len(held) or 1, made=made, headhand=hh, starts=starts,
                pitch=mean([p['pitch'] for p in P]) * DEG_PITCH, tilt=mean([p['tilt'] for p in P]), lean=lean, drift=drift, twin=mean(twin),
                bth=(t, [p['bth'] for p in P]) if has['bth'] else (t, [math.dist(p['c'], p['neck']) / p['k'] for p in P]) if min(ks) > 0.5 and not heads else None,
                swv=(t, [p['sw'] for p in P]) if has['sw'] and all(calm) else None)


# ================================================ sums over stints ================================================
def total(SS, C, sentences=None):
    """the numbers of a group of stints (a person, a shot or the whole video), each person counted for the time they are there"""
    if not SS:
        return None
    sec = sum(s['sec'] for s in SS)
    cat = lambda k: [x for s in SS for x in s[k]]
    seen = [(s, i) for s in SS for i, j in enumerate(s['judge']) if j]
    known_face = all(s['has']['bk'] and s['has']['eyes'] for s in SS if any(s['judge'])) if seen else True
    es, bs = sum(s['eye_s'] for s in SS if s['has']['eyes']), sum(s['blink_s'] for s in SS if s['has']['bk'])
    ls = sum(s['eye_s'] for s in SS if s['has']['look'])
    stand = sec - sum(s['walk_s'] for s in SS)
    per = lambda n, t, u: n / t * u if t and t >= 1 else None
    gaps = [(b['f'] - a['f']) / C['fps'] for s in SS for a, b in zip(s['blinks'], s['blinks'][1:])]
    cv = st.pstdev(gaps) / mean(gaps) if len(gaps) >= 3 else None
    worst = max(SS, key=lambda s: s['hold']['frames'])
    made = cat('made')
    ease = [m['ease'] for m in made if m['ease']]
    big = lambda k: max(s[k]['frames'] for s in SS)
    T = dict(sec=sec, known_face=known_face, still=share(cat('still')), any_still=share([not x for x in cat('any')]), any_hold=big('hold_any'),
             hold=worst['hold']['frames'], hold_at=[worst['hold']['a'], worst['hold']['b']], hold_who=worst['key'],
             face_still=share([not s['face'][i] for s, i in seen]) if seen and known_face else None, face_hold=big('face_hold') if seen and known_face else None,
             body_still=share([not x for x in cat('body')]), body_hold=big('body_hold'), face_sec=len(seen) * C['every'] / C['fps'],
             alive_face=share([s['face'][i] and not s['body'][i] for s, i in seen]) if seen and known_face else None,
             channels={k: share([x for s in SS for x in s['channels'][k]]) for k in ('BODY', 'HEAD', 'HANDS', 'EYES', 'BLINK', 'FACE')},
             blinks=per(sum(len(s['blinks']) for s in SS if s['has']['bk']), bs, 60), blink_n=len(cat('blinks')), blink_sec=bs,
             blink_len=med([b['length'] for b in cat('blinks')]), blink_gap=dict(mean=mean(gaps), low=min(gaps), high=max(gaps), cv=cv) if gaps else None,
             timer=cv is not None and cv < TIMER_CV, blink_tied=share([b['tied'] for b in cat('blinks')]),
             eyes=per(len(cat('eye_moves')), es, 10), eye_looks=per(sum(m['look'] for m in cat('eye_moves')), es, 10), eye_darts=per(sum(not m['look'] for m in cat('eye_moves')), es, 10),
             scene_looks=per(len(cat('looks')), ls, 10), eye_sec=es, eye_still=max(s['eye_still'] for s in SS) if es else None,
             head=per(len(cat('heads')), sec, 10), head_size=med([m['size'] for m in cat('heads')]), head_len=med([m['length'] for m in cat('heads')]), head_v=max([m['v'] for m in cat('heads')], default=0),
             weight=per(len(cat('weight')) + len(cat('stance')), stand, 60), hands=per(len(cat('gestures')), stand, 10), hand_len=med([m['length'] for m in cat('gestures')]),
             weight_who=[(sum(len(s['weight']) + len(s['stance']) for s in q), sum(s['sec'] - s['walk_s'] for s in q)) for q in ([s for s in SS if str(s['key']) == k] for k in sorted({str(s['key']) for s in SS}))],
             poses=1 + sum(s['poses'] - 1 for s in SS) / sec * 10, poses_most=max(s['poses'] for s in SS), made_n=len(made) if C['every'] == 1 else None,
             windup=share([m['windup'] for m in made]), over=share([m['over'] for m in made]), made=share([m['windup'] or m['over'] for m in made]),
             settle=med([m['settle'] for m in made]), ease=med(ease), linear=share([e < 1.15 for e in ease]),
             offset=med([m['offset'] for m in made if m['offset'] is not None]), headhand=med([abs(x) for x in cat('headhand')]), gest=None)
    if sentences:
        n = g = 0
        for s in SS:
            for a, b, nxt in sentences:
                a, b, nxt = a * C['fps'], b * C['fps'], nxt * C['fps']
                if min(b, s['f1']) - max(a, s['f0']) >= 0.5 * (b - a):
                    n += 1
                    g += sum(a <= m['f'] < nxt for m in s['gestures'])
        T.update(gest=g / n if n else None, sentences=n)
    return T


def together(SS, C):
    """people who share the screen for a second or more"""
    every, starts, same, answered, lags = C['every'], 0, 0, 0, []
    ov = lambda a, b: min(a['f1'], b['f1']) - max(a['f0'], b['f0']) + every
    for s in SS:
        mates = [o for o in SS if o is not s and ov(s, o) >= STINT_S * C['fps']]
        for f, _ in s['starts']:
            th = [o for o in mates if o['f0'] <= f <= o['f1']]
            if not th:
                continue
            starts += 1
            d = [g - f for o in th for g, _ in o['starts']]
            same += any(abs(x) <= TWIN_F for x in d)
            a = [x for x in d if ANSWER[0] <= x <= ANSWER[1]]
            if a:
                answered += 1
                lags.append(min(a))
    at = defaultdict(list)
    for s in SS:
        for f, x in zip(s['frames'], s['still']):
            at[f].append(x)
    fr = sorted(f for f in at if len(at[f]) >= 2)
    run = best = 0
    where = prev = a = None
    for f in fr:
        if all(at[f]):
            a, run = (f, every) if not run or f - prev != every else (a, run + every)
            if run > best:
                best, where = run, (a, f)
        else:
            run = 0
        prev = f
    return dict(starts=starts, same=same / starts if starts else None, answered=answered / starts if starts else None, lag=med(lags),
                all_still=share([all(at[f]) for f in fr]), all_still_run=best, all_still_at=where, all_move=share([not any(at[f]) for f in fr]), sec=len(fr) * every / C['fps'])


DIALS = ('breath, seconds', 'lean in 3 s, degrees', 'sway, seconds', 'gap between blinks', 'looks in 10 s', 'head moves in 10 s', 'head move, frames',
         'hand move, frames', 'hand drift at rest', 'head up or down', 'head tilt', 'left arm unlike right')
FLOOR = {'head up or down': 1.0, 'head tilt': 0.7, 'lean in 3 s, degrees': 0.05, 'left arm unlike right': 0.02, 'hand drift at rest': 0.3, 'looks in 10 s': 0.1, 'head moves in 10 s': 0.1}


def dials(SS, T, C):
    long = T['sec'] >= RATE_S
    b = fit_sine([s['bth'] for s in SS if s['bth']], 1.6, 8) if long else None
    w = fit_sine([s['swv'] for s in SS if s['swv']], 3, 30) if long else None
    v = (b[0] if b else None, med([x for s in SS for x in s['lean']]), w[0] if w else None, T['blink_gap']['mean'] if T['blink_gap'] else None,
         T['eyes'] if T['eye_sec'] >= RATE_S else None, T['head'] if long else None, T['head_len'], T['hand_len'], med([x for s in SS for x in s['drift']]),
         sum(s['pitch'] * s['sec'] for s in SS) / T['sec'], sum(s['tilt'] * s['sec'] for s in SS) / T['sec'],
         mean([s['twin'] for s in SS if s['twin'] is not None]))
    return dict(zip(DIALS, v))


def equal(name, a, b):
    return abs(a - b) <= max(ALIKE * max(abs(a), abs(b)), FLOOR.get(name, 0))


def sameness(people):
    pairs, who = [], [p for p in people if p['T']['sec'] >= RATE_S]
    for i, a in enumerate(who):
        for b in who[i + 1:]:
            both = [d for d in DIALS if a['dials'][d] is not None and b['dials'][d] is not None]
            if len(both) >= 3:
                pairs.append(dict(a=a['name'], b=b['name'], dials=len(both), same=sum(equal(d, a['dials'][d], b['dials'][d]) for d in both) / len(both)))
    flat = []
    for d in DIALS:
        v = [p['dials'][d] for p in who if p['dials'][d] is not None]
        if len(v) >= 2 and equal(d, min(v), max(v)):
            flat.append((d, len(v)))
    return dict(mean=mean([p['same'] for p in pairs]), pairs=pairs, flat=flat, people=len(who))


def busy(p, C):
    T, out, n = p['T'], [], p['name']
    if T['sec'] < RATE_S:
        return out
    if T['eyes'] is not None and T['eye_sec'] >= RATE_S and T['eyes'] > BUSY_EYE:
        out.append(f"{n}: the eyes jump {T['eyes']:.0f} times in 10 s (more than {BUSY_EYE} is twitchy)")
    if T['head'] > BUSY_HEAD:
        out.append(f"{n}: {T['head']:.0f} head moves in 10 s (more than {BUSY_HEAD} is nervous)")
    if T['still'] < BUSY_STILL and not p['holy'] and sum(s['walk_s'] for s in p['stints']) < 0.5 * T['sec']:
        out.append(f"{n}: at rest only {T['still'] * 100:.0f} % of the time (under {BUSY_STILL * 100:.0f} % never lets the eye rest)")
    if p['holy']:
        if T['head_v'] > HOLY_HEAD_V:
            out.append(f"{n} is holy: the head goes {T['head_v']:.1f} degrees in one frame (more than {HOLY_HEAD_V} is a jerk)")
        if T['blinks'] is not None and T['blinks'] > HOLY_BLINK and T['blink_sec'] >= 8:
            out.append(f"{n} is holy: {T['blinks']:.0f} blinks a minute (more than {HOLY_BLINK} looks nervous)")
        if T['eye_darts'] is not None and T['eye_sec'] >= RATE_S and T['eye_darts'] > HOLY_DART:
            out.append(f"{n} is holy: {T['eye_darts']:.1f} eye darts in 10 s (more than {HOLY_DART} looks restless)")
    return out


# ================================================ the verdict ================================================
def points(key, v):
    """(0 to 1, the plain word) of one number"""
    _, dead, ok, top, bad = SCALE[key]
    if key in LESS_IS_BETTER:
        if key == 'still' and v < top:
            return v / top, 'BUSY'
        p = max(0.0, min(1.0, (dead - v) / (dead - ok)))
    else:
        if top is not None and v > top:
            return max(0.0, (bad - v) / (bad - top)), 'BUSY'
        p = max(0.0, min(1.0, (v - dead) / (ok - dead)))
    return p, 'OK' if p >= 1 else 'DEAD' if p <= 0 else 'LOW'


def short_weight(who):
    """a clip under 20 s is judged by the COUNT of weight shifts, not by the rate (one shift in 7 s is "8.6 a minute", and quite normal).
    who = [(shifts, seconds standing)] of each person. Under 10 s: 0 to 2 fine, 3 or more busy. From 10 s: one more for every 6 s."""
    if not who or max(t for _, t in who) >= 20:
        return None
    most = lambda t: 2 if t < 10 else 2 + int((t - 10) / 6)
    pts = [max(0.0, 1 - (n - most(t)) / 3) if n > most(t) else 1.0 for n, t in who]
    return sum(pts) / len(pts), 'BUSY' if min(pts) < 1 else 'OK'


def sentences_of(path):
    W = json.load(open(path, encoding='utf-8'))
    if isinstance(W, dict):
        W = W.get('words') or next((v for v in W.values() if isinstance(v, list)), [])
    out, cur = [], []
    for i, x in enumerate(W):
        cur.append(x)
        txt = str(x.get('word', x.get('text', ''))).strip().rstrip('"\'\u201d\u2019)')
        nxt = W[i + 1] if i + 1 < len(W) else None
        if nxt is None or txt[-1:] in '.?!\u2026' and txt or nxt['start'] - x['end'] >= SENT_GAP:
            out.append((cur[0]['start'], x['end'], nxt['start'] if nxt else x['end'] + 0.5))
            cur = []
    return out


def analyse(D, holy_seeds=(), words=None):
    raw, shots, C = follow(D)
    SS = [analyse_stint(s, C, holy_seeds) for s in raw]
    sents = sentences_of(words) if words else None
    # ---- persons: seed + robe; a robe of another shade on the same seed, skin, beard and head cover is the same person ----
    groups = []
    for s in SS:
        for g in groups:
            o = g[0]
            if o['key'] == s['key'] or (o['key'][0] == s['key'][0] and o['look'] == s['look'] and not any(x['f0'] <= s['f1'] and s['f0'] <= x['f1'] for x in g)):
                g.append(s)
                break
        else:
            groups.append([s])
    people, used = [], Counter(g[0]['key'][0] for g in groups)
    for g in groups:
        seed = g[0]['key'][0]
        name = f"person {seed}" + (f" ({g[0]['key'][1]})" if used[seed] > 1 else '')
        p = dict(name=name, seed=seed, robes=sorted({str(s['key'][1]) for s in g}), holy=any(s['holy'] for s in g), stints=g, T=total(g, C, sents))
        p['dials'] = dials(g, p['T'], C)
        for s in g:
            s['name'] = name
        people.append(p)
    V = total(SS, C, sents)
    shot_rows = []
    for a, b in shots:
        inn = [s for s in SS if a <= s['f0'] <= b]
        shot_rows.append(dict(a=a, b=b, stints=inn, T=total(inn, C, sents), G=together(inn, C) if len(inn) > 1 else None))
    G = dict(together(SS, C)) if SS else None
    # the main person of each shot: the one with the largest head for the time they are there
    main = []
    for s in shot_rows:
        if s['stints']:
            main.append(max(s['stints'], key=lambda q: q['size'] * q['sec']))
    R = dict(C=C, stints=SS, people=people, shots=shot_rows, V=V, G=G, same=sameness(people), main=total(main, C, sents) if main else None,
             busy=[x for p in people for x in busy(p, C)], sentences=len(sents) if sents else None)
    R['rows'] = summary(R)
    known = [r for r in R['rows'] if r['pts'] is not None]
    wsum = sum(SCALE[r['key']][0] for r in known)
    R['score_partial'] = round(100 * sum(SCALE[r['key']][0] * r['pts'] for r in known) / wsum) if wsum else None
    R['score_rows'] = len(known)
    # no score without the two rows that weigh most: an old probe with half the lines would read far too well
    R['score'] = R['score_partial'] if V and V['known_face'] and len(known) >= 8 else None
    return R


def fmt(v, d=0, unit=''):
    return NR if v is None else f'{v:.{d}f}{unit}'


def summary(R):
    """the twelve lines"""
    V, G, S, C = R['V'], R['G'], R['same'], R['C']
    if not V:
        return []
    sec, rows = lambda f: f'{f / C["fps"]:.1f} s', []

    def row(key, name, val, text, real, good, note=''):
        p, w = points(key, val) if val is not None else (None, '-')
        rows.append(dict(key=key, name=name, value=val, text=text, real=real, good=good, pts=p, word=w, note=note))
    full = V['known_face']
    pc = lambda x: fmt(None if x is None else x * 100, 0, ' %')
    row('still', 'Nothing at all moves (share of time)', V['still'], pc(V['still']), '0 %', '10 to 35 %')
    row('hold', 'Longest dead hold', V['hold'], f"{V['hold']} f = {sec(V['hold'])}", 'about 2 to 4 s', '20 to 45 f')
    if not full:
        for r in rows:                                     # the blinks and the eyes may have moved: this is an upper limit
            r['text'] = 'at most ' + r['text']
            if r['word'] != 'OK':
                r.update(pts=None, word='?')
    row('face', 'Face still / body still', V['face_still'], (pc(V['face_still']) if full else NR) + ' / ' + pc(V['body_still']), 'not in the table', '70 % or less*')
    coarse = ' (coarse)' if C['every'] > 1 else ''
    row('blinks', 'Blinks a minute', V['blinks'], (f"{V['blinks']:.0f}" + (' EVEN, a timer' if V['timer'] else '') + coarse) if V['blinks'] is not None else NR if V['blink_n'] == 0 and not full else 'no face big enough', '17 to 26', '12 to 26, holy 8 to 12')
    row('eyes', 'Eye shifts in 10 s', V['eyes'], f"{V['eyes']:.1f}" if V['eyes'] is not None else (NR if not full else 'no face big enough'), 'about 30, most tiny', '3 to 5')
    row('head', 'Head moves in 10 s', V['head'], fmt(V['head'], 1), 'near always, talking', '1 to 2, talking 4 to 8')
    row('weight', 'Weight shifts a minute', V['weight'], fmt(V['weight'], 1) if V['weight'] is not None else 'only walking', '3 to 4', '2 to 4, holy 0 to 1')
    sw = short_weight([q for q in V['weight_who'] if q[1] >= 1])
    if sw and V['weight'] is not None:
        most = max(n for n, _ in V['weight_who'])
        rows[-1].update(pts=sw[0], word=sw[1], text=rows[-1]['text'] + f" ({most} at most, short clip)")
    if V['gest'] is not None:
        row('gest', 'Gestures in a spoken sentence', V['gest'], fmt(V['gest'], 2), '1 to 2', '1 to 2, holy 0 to 1')
    else:
        row('hands', 'Hand moves in 10 s', V['hands'], fmt(V['hands'], 1) if V['hands'] is not None else 'only walking', 'about 4, talking', '1 to 2 a sentence')
    row('poses', 'Different poses in 10 s', V['poses'], fmt(V['poses'], 1), 'under 1 body shift', '2 to 4')
    enough = V['made_n'] is not None and V['made_n'] >= 3
    row('made', 'Moves with a wind-up / overshoot', V['made'] if enough else None,
        f"{pc(V['windup'])} / {pc(V['over'])}" if enough else 'needs every 1' if V['made_n'] is None else 'too few moves', 'always a small one', 'most moves')
    okg = G['starts'] >= 4 and G['same'] is not None
    row('twins', 'Starts on the same frame as another', G['same'] if okg else None, f"{pc(G['same'])} of {G['starts']}" if okg else 'too few starts', 'rare, 12 to 21 f apart', '4 to 45 f apart')
    row('alike', 'People who move alike', S['mean'], pc(S['mean']) if S['mean'] is not None else 'too few people', 'very different', '20 to 50 % apart')
    return rows


def shot_worst(s, C):
    """the number of a shot that is furthest from good, in plain words"""
    T, c = s['T'], []
    full = T['known_face']
    for key, v, say in (('still', T['still'], f"nothing moves {T['still'] * 100:.0f} % of the time"),
                        ('hold', T['hold'], f"a dead hold of {T['hold']} frames"),
                        ('face', T['face_still'], f"the faces are still {(T['face_still'] or 0) * 100:.0f} %"),
                        ('eyes', T['eyes'] if T['eye_sec'] >= RATE_S else None, f"{T['eyes'] or 0:.1f} eye shifts in 10 s"),
                        ('head', T['head'] if T['sec'] >= RATE_S else None, f"{T['head'] or 0:.1f} head moves in 10 s"),
                        ('twins', s['G']['same'] if s['G'] and s['G']['starts'] >= 4 else None, f"{(s['G'] or {}).get('same') or 0:.0%} of the starts fall on the same frame")):
        if v is not None:
            p, w = points(key, v)
            if key == 'still' and w == 'BUSY' and (T['sec'] < RATE_S or sum(q['walk_s'] for q in s['stints']) > 0.3 * T['sec']):
                continue                                   # a short shot in which somebody acts or walks is not a restless one
            if not full and key in ('still', 'hold') and w != 'OK':
                w, say = w + '?', say + ' in body and mouth (blinks and eyes not recorded)'
            c.append((p, -SCALE[key][0], w, say))
    p, _, w, say = min(c, default=(1, 0, '', ''))
    return (w, say) if p < 1 else ('OK', 'nothing stands out')


def block(R, name, top=5):
    C, V, G, S = R['C'], R['V'], R['G'], R['same']
    fps, out = C['fps'], []
    say = out.append
    say(f'HOW ALIVE ARE THE PEOPLE: {name}')
    if not V:
        say('  Nobody is on screen big enough and long enough to be judged.')
        return '\n'.join(out)
    say(f"  {C['frames']} pictures read, frames {C['first']} to {C['last']}. {len(R['people'])} people, {V['sec']:.0f} person-seconds, {len(R['shots'])} shots.")
    if C['missing']:
        say(f"  {C['missing']} pictures in that stretch hold no person at all, or were not probed.")
    if C['every'] > 1:
        say(f"  This file holds every {C['every']}rd picture only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease." if C['every'] == 3
            else f"  This file holds one picture in {C['every']} only. COARSE: blinks, starts, lengths and 'same frame'. NOT KNOWN: wind-up, overshoot, settle, ease.")
    if not V['known_face']:
        say('  This is an OLD file: blinks and eye darts are not in it. So a person who "does not move" here may still have blinked.')
    say('')
    say(f"  {'':<3}{'':<38}{'this video':<24}{'a real person':<23}{'good animation':<24}in a word")
    for i, r in enumerate(R['rows'], 1):
        say(f"  {i:>2} {r['name']:<38}{r['text']:<24}{r['real']:<23}{r['good']:<24}{r['word']}")
    say('     * worked out by us from the blink and eye rows; the research table has no figure for it')
    say('')
    n = R['score_rows']
    if R['score'] is None:
        say(f"  LIFE SCORE: not given. This file answers only {n} of the 12 lines, and stillness is not one it can settle.")
    else:
        say(f"  LIFE SCORE: {R['score']} of 100" + ('.' if n == 12 else f", from {n} of the 12 lines."))
        say('  (Each line gives full points in the good range and none at the dead or frantic end. Stillness and the longest hold weigh most.)')
    say('')
    M = R['main']
    say(f"  The main person of each shot alone: nothing moves {M['still'] * 100:.0f} % of the time, longest dead hold {M['hold']} frames.")
    say(f"  Counting even moves too small to see: nothing moves {V['any_still'] * 100:.0f} % of the time.")
    if V['alive_face'] is not None:
        say(f"  A living face on a still body: {V['alive_face'] * 100:.0f} % of the time a face can be read.")
    if V['blink_gap']:
        g = V['blink_gap']
        say(f"  Blinks: {V['blink_n']} seen, about {V['blink_len']:.0f} frames long, {g['mean']:.1f} s apart (from {g['low']:.1f} to {g['high']:.1f})."
            + (f" {V['blink_tied'] * 100:.0f} % fall on a turn or a look." if V['blink_tied'] is not None else ''))
    if V['eyes'] is not None:
        say(f"  Eyes: {V['eye_looks']:.1f} real looks and {V['eye_darts']:.1f} small darts in 10 s. Longest time without any eye movement: {V['eye_still']} frames.")
    elif V['scene_looks'] is not None:
        say(f"  Eyes: only the looks the scene asks for are in this file: {V['scene_looks']:.1f} in 10 s.")
    if V['head_size']:
        say(f"  Head moves: about {V['head_size']:.0f} degrees in {V['head_len']:.0f} frames.")
    if V['made_n']:
        off = f" The hand starts {abs(V['offset']):.0f} frames {'after' if V['offset'] > 0 else 'before'} the elbow." if V['offset'] else ' The hand and the elbow start together.' if V['offset'] == 0 else ''
        if V['ease']:
            say(f"  How moves are made ({V['made_n']}): top speed is {V['ease']:.1f} times the mean (1.0 is mechanical, 1.5 to 2 is soft), settle {V['settle']:.0f} frames.{off}")
    if G['sec'] >= 1:
        lag = f", {G['lag']:.0f} frames later as a rule" if G['lag'] is not None else ''
        if G['starts']:
            say(f"  People together: {G['answered'] * 100:.0f} % of the moves are answered by someone else{lag}.")
        say(f"  Everybody is still at once {G['all_still'] * 100:.0f} % of the time they share the screen (longest {G['all_still_run']} frames). Everybody moves at once {G['all_move'] * 100:.0f} %.")
    if S['flat']:
        say(f"  The same for the whole cast: {', '.join(f'{d} ({n} people)' for d, n in S['flat'])}.")
    if R['busy']:
        say('')
        say('  TOO BUSY:')
        for x in R['busy']:
            say(f'   - {x}')
    say('')
    say('  SHOT BY SHOT (the worst number of each)')
    for i, s in enumerate(R['shots'], 1):
        t = f"   {i:>2}. frames {s['a']:>4} to {s['b']:<4} ({s['a'] / fps:4.1f} to {(s['b'] + C['every']) / fps:4.1f} s)  "
        if not s['T']:
            say(t + 'nobody big enough or long enough')
            continue
        who = sorted({q['name'].replace('person ', '') for q in s['stints']})
        w, x = shot_worst(s, C)
        say(t + f"{len(who)} {'person' if len(who) == 1 else 'people'} ({', '.join(who[:4])}{' ...' if len(who) > 4 else ''}): {w}, {x}")
    holds = sorted((dict(h, who=s['name']) for s in R['stints'] for h in s['holds']), key=lambda h: -h['frames'])[:top]
    if holds:
        say('')
        say(f"  THE {len(holds)} WORST DEAD HOLDS (look at these frames)")
        for h in holds:
            say(f"   - frames {h['a']} to {h['b']}: {h['who']}, {h['frames']} frames = {h['frames'] / fps:.1f} s" + ('' if V['known_face'] else ' (body and mouth; blinks not recorded)'))
    say('')
    say('  This is a warning, not a fail. A still person can be right for the story.')
    return '\n'.join(out)


def as_json(R, name):
    def clean(o):
        if isinstance(o, dict):
            return {str(k): clean(v) for k, v in o.items() if k not in ('frames', 'channels', 'body', 'face', 'still', 'any', 'judge', 'bth', 'swv', 'stints') or not isinstance(v, (list, tuple))
                    and not (isinstance(v, dict) and any(isinstance(z, list) for z in v.values()))}
        if isinstance(o, (list, tuple)):
            return [clean(v) for v in o]
        return round(o, 4) if isinstance(o, float) else o
    return clean(dict(name=name, score=R['score'], score_rows=R['score_rows'], score_partial=R['score_partial'], file={k: v for k, v in R['C'].items() if k != 'cams'}, rows=R['rows'], video=R['V'], together=R['G'], main=R['main'], sameness=R['same'], busy=R['busy'],
                      people=[{k: v for k, v in p.items() if k != 'stints'} for p in R['people']],
                      shots=[dict(a=s['a'], b=s['b'], numbers=s['T'], together=s['G'], people=[q['name'] for q in s['stints']]) for s in R['shots']], per_stint=R['stints']))


# ================================================ the self-test ================================================
def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def fake(n, people, every=1, old=False, cam=None, step=1):
    """a small probe in memory. people: [{seed, x, at(f) -> values that differ from rest}]; cam(f) -> (zoom, dx, dy)"""
    r1 = lambda v: round(v, 1)
    frames = {}
    for f in range(0, n, every):
        z, dx, dy = cam(f) if cam else (1, 0, 0)
        rec = []
        for j, p in enumerate(people):
            a = dict(turn=0.0, pitch=0.0, tilt=0.0, hl=(-120.0, -220.0), hr=(110.0, -235.0), bk=0.0, ex=0.0, ey=0.0, lx=0.0, ly=0.0, bth=0.0, sw=0.0, bob=0.0, rise=0.0, hipx=0.0)
            a.update(p['at'](f) if p.get('at') else {})
            k, x0, y0 = 0.8, p.get('x', 540), 1500
            T = lambda u, v: [r1((x0 + k * u - 540) * z + 540 + dx), r1((y0 + k * v - 960) * z + 960 + dy)]
            up = a['bob'] + a['rise']
            loc = dict(SL=[-102.5, -405], SR=[102.5, -405], EL=[-130, -312], ER=[130, -312], HL=[r1(a['hl'][0]), r1(a['hl'][1])], HR=[r1(a['hr'][0]), r1(a['hr'][1])],
                       foot=[0, 0], hipL=[-109, -300], hipR=[109, -300], neck=[0, -430])
            if 'el' in a:
                loc['EL'] = [r1(v) for v in a['el']]
            scr = {q: T(v[0] + (a['hipx'] if q != 'foot' else 0), v[1] + (up if q != 'foot' else a['bob'])) for q, v in loc.items()}
            info = dict(seed=p['seed'], robe=p.get('robe', '#884422'), scale=k, x=x0, y=y0, flip=False, back=False, turn=a['turn'], pitch=a['pitch'], tilt=a['tilt'],
                        layer='all', walking=False, m=[18, 0, 0, 0], lid=[0.3, 0, 0], skin='s', beard=str(p['seed']), head='none')
            hinfo = dict(back=False, lx=a['lx'], ly=a['ly'])
            if not old:
                info.update(bl=[0, 0], br=[0, 0], mo=0, vis=None, bth=a['bth'], sw=a['sw'], bob=a['bob'], holy=p.get('holy', False))
                hinfo.update(bk=a['bk'], ex=a['ex'], ey=a['ey'], dt=[0, 0])
            rid = f'r{j}'
            hx = a['hipx']
            rec += [dict(f=f, rid=rid, part='rig', op=1, info=info, scr=scr, local=loc),
                    dict(f=f, rid=rid, part='head', op=1, info=hinfo, scr=dict(c=T(hx, -545 + up), r=T(125 + hx, -545 + up), t=T(hx, -670 + up), b=T(hx, -420 + up)), local={})]
        frames[str(f)] = rec
    return dict(comp='test', fps=30, every=every, frames=frames, cams={}, texts={})


def self_test():
    res = []

    def case(name, ok, got=''):
        res.append(bool(ok))
        print(f"  {'ok  ' if ok else 'BAD '} {name:<74} {got}")

    def blink_at(times):
        shape = [0.35, 0.8, 1.0, 0.6, 0.25]
        return lambda f: next((shape[f - t] for t in times if 0 <= f - t < 5), 0.0)

    go = lambda f, a, L: smooth((f - a) / L)
    R = analyse(fake(120, [dict(seed=1)]))
    V = R['V']
    case('a frozen person: still 100 %, the dead hold is the whole length', V['still'] == 1 and V['hold'] == 120 and V['any_still'] == 1, f"still {V['still']:.0%}, hold {V['hold']}")
    case('... and the word is DEAD for both', [r['word'] for r in R['rows'][:2]] == ['DEAD', 'DEAD'])
    V = analyse(fake(210, [dict(seed=1, at=lambda f: dict(rise=1.25 * math.sin(f * 2 * math.pi / 105)))]))['V']
    case('only a breath of 1 px: still by eye, moving by the "any change" rule', V['still'] == 1 and V['any_still'] < 0.4, f"still {V['still']:.0%}, any-change still {V['any_still']:.0%}")
    rnd, t, bl = random.Random(4), 40, []
    while t < 3560:
        bl.append(t)
        t += int(30 * 60 / 17 * rnd.uniform(0.55, 1.45))
    b = blink_at(bl)
    V = analyse(fake(3600, [dict(seed=1, at=lambda f: dict(bk=b(f)))]))['V']
    case('uneven blinks at about 17 a minute: the rate is right, not a timer', abs(V['blinks'] - len(bl) / 2) <= 1 and not V['timer'], f"{V['blinks']:.1f} a minute, planted {len(bl) / 2:.1f}, spread {V['blink_gap']['cv']:.2f}")
    case('... each 5 frames long', V['blink_len'] == 5, f"{V['blink_len']}")
    b2 = blink_at(range(40, 1800, 106))
    V = analyse(fake(1800, [dict(seed=1, at=lambda f: dict(bk=b2(f)))]))['V']
    case('even blinks: flagged as a timer', V['timer'], f"spread {V['blink_gap']['cv']:.2f}")
    eye = lambda f: 0.3 * go(f, 40, 3) - 0.5 * go(f, 100, 3) + 0.4 * go(f, 180, 3)
    V = analyse(fake(300, [dict(seed=1, at=lambda f: dict(ex=eye(f) + 0.15 * go(f, 230, 3), lx=eye(f)))]))['V']
    case('three looks and one dart in 10 s are counted, and told apart', (V['eyes'], V['eye_looks'], V['eye_darts']) == (4, 3, 1), f"{V['eyes']:.0f} = {V['eye_looks']:.0f} looks + {V['eye_darts']:.0f} dart")
    R = analyse(fake(150, [dict(seed=1, at=lambda f: dict(turn=0.5 * go(f, 50, 18)))]))
    h = R['stints'][0]['heads']
    case('a head turn of 20 degrees in 18 frames is ONE move with its length', len(h) == 1 and abs(h[0]['size'] - 20) < 0.5 and 15 <= h[0]['length'] <= 19, f"{len(h)} move, {h[0]['size']:.0f} degrees, {h[0]['length']} frames")
    lin = lambda f: max(0.0, min(1.0, (f - 60) / 16))
    q = analyse(fake(150, [dict(seed=1, at=lambda f: dict(hr=(110 + 60 * lin(f), -235 - 90 * lin(f))))]))['stints'][0]['made']
    case('a linear hand move: ease about 1.0, no wind-up, no overshoot', len(q) == 1 and abs(q[0]['ease'] - 1) < 0.08 and not q[0]['windup'] and not q[0]['over'], f"ease {q[0]['ease']:.2f}, settle {q[0]['settle']}")

    def rich(f):
        return -0.09 * go(f, 54, 6) + 1.17 * go(f, 60, 16) - 0.08 * go(f, 76, 9)
    D = fake(150, [dict(seed=1, at=lambda f: dict(hr=(110 + 60 * rich(f), -235 - 90 * rich(f)), hl=(-120, -220)))])
    q = analyse(D)['stints'][0]['made']
    case('an eased hand move with a wind-up, an overshoot and a settle', len(q) == 1 and q[0]['ease'] > 1.3 and q[0]['windup'] and q[0]['over'] and 5 <= q[0]['settle'] <= 12, f"ease {q[0]['ease']:.2f}, settle {q[0]['settle']}, over by {q[0]['over_by']:.0%}")
    q = analyse(fake(150, [dict(seed=1, at=lambda f: dict(el=(-130 - 40 * go(f, 57, 14), -312 - 40 * go(f, 57, 14)), hl=(-120 - 60 * go(f, 60, 14), -220 - 90 * go(f, 60, 14))))]))['stints'][0]['made']
    case('the hand starts 3 frames after its elbow', len(q) == 1 and q[0]['offset'] is not None and 2 <= q[0]['offset'] <= 4, f"offset {q[0]['offset'] if q else None}")
    turn = lambda d: lambda f: dict(turn=0.4 * go(f, 50 + d, 12) - 0.4 * go(f, 130 + d, 12))
    G = analyse(fake(240, [dict(seed=1, x=300, at=turn(0)), dict(seed=2, x=780, at=turn(0))]))['G']
    case('two people who start on the same frame: twins 100 %', G['same'] == 1 and G['starts'] == 4, f"same frame {G['same']:.0%}")
    G = analyse(fake(240, [dict(seed=1, x=300, at=turn(0)), dict(seed=2, x=780, at=turn(12))]))['G']
    case('the second one 12 frames later: no twins, answered, lag 12', G['same'] == 0 and G['answered'] == 0.5 and G['lag'] == 12, f"same frame {G['same']:.0%}, answered {G['answered']:.0%}, lag {G['lag']:.0f}")
    case('everybody still at once is seen', G['all_still'] > 0.5 and G['all_still_run'] > 50, f"{G['all_still']:.0%}, longest {G['all_still_run']}")

    def life(per, bgap, size, L, pitch, off=0):
        bb = blink_at([int(20 + off + i * bgap + (7 if i % 2 else 0)) for i in range(40)])
        return lambda f: dict(bth=math.sin((f + off) * 2 * math.pi / 30 / per), bob=2.5 * math.sin((f + off) * 2 * math.pi / 30 / per), bk=bb(f), pitch=pitch,
                              turn=size * sum((-1) ** i * go(f, 60 + off + i * 110, L) for i in range(5)), ex=0.3 * (int((f + off) / 75) % 2))
    S = analyse(fake(600, [dict(seed=1, x=300, at=life(3.5, 105, 0.3, 14, 0.1)), dict(seed=2, x=780, at=life(3.5, 105, 0.3, 14, 0.1, off=20))]))
    case('two people with the same dials, out of step: sameness 100 %', S['same']['mean'] == 1, f"{S['same']['mean']:.0%} of {S['same']['pairs'][0]['dials']} dials")
    case('... the breath of 3.5 s is measured', abs(S['people'][0]['dials']['breath, seconds'] - 3.5) < 0.1, f"{S['people'][0]['dials']['breath, seconds']:.2f} s")
    S = analyse(fake(600, [dict(seed=1, x=300, at=life(3.5, 105, 0.3, 14, 0.1)), dict(seed=2, x=780, at=lambda f: dict(life(5.0, 60, 0.5, 26, 0.5, off=20)(f), tilt=4, hl=(-60, -300)))]))
    case('two people with different dials: sameness is low', S['same']['mean'] < 0.6, f"{S['same']['mean']:.0%}")
    push = lambda f: (1 + 0.25 * smooth(f / 150), 30 * smooth(f / 150), -20 * smooth(f / 150))
    R = analyse(fake(150, [dict(seed=1)], cam=push))
    case('a camera push-in on a frozen person: still stays 100 %', R['V']['still'] == 1 and R['V']['any_still'] > 0.95 and len(R['stints']) == 1, f"still {R['V']['still']:.0%}, any-change still {R['V']['any_still']:.0%}")
    R = analyse(fake(150, [dict(seed=1, at=lambda f: dict(hipx=6 * go(f, 60, 14)))]))
    case('a weight shift of 5 px that stays is counted once', len(R['stints'][0]['weight']) == 1, f"{len(R['stints'][0]['weight'])}")
    wr = lambda R: next(r for r in R['rows'] if r['key'] == 'weight')
    one = wr(analyse(fake(210, [dict(seed=1, at=lambda f: dict(hipx=6 * go(f, 60, 14)))])))
    case('one weight shift in a clip of 7 s is OK, not BUSY', one['word'] == 'OK' and one['pts'] == 1, f"{one['text']} {one['word']}")
    none, two, many = short_weight([(0, 7)]), short_weight([(2, 12)]), short_weight([(1, 7), (3, 7)])
    case('short clips go by the count: 0 in 7 s and 2 in 12 s OK, 3 in 7 s BUSY, 30 s by the rate', none[1] == 'OK' and two[1] == 'OK' and many[1] == 'BUSY' and short_weight([(3, 30)]) is None, f"{none[1]}, {two[1]}, {many[1]}")
    R = analyse(fake(240, [dict(seed=1)], cam=lambda f: (1, 0, 0) if f < 120 else (1.5, 100, 200)))
    case('a cut splits the time of one person into two', len(R['stints']) == 2 and len(R['shots']) == 2, f"{len(R['stints'])} stints, {len(R['shots'])} shots")
    R = analyse(fake(150, [dict(seed=1)], old=True))
    txt = block(R, 'old')
    case('an old probe: blinks "not recorded", stillness only "at most"', R['V']['blinks'] is None and R['rows'][3]['text'] == NR and R['rows'][0]['text'].startswith('at most') and 'OLD file' in txt, R['rows'][3]['text'])
    R = analyse(fake(600, [dict(seed=1, at=lambda f: dict(bk=b(f)))], every=3))
    case('every 3: the coarse warning is printed, the making of moves is not known', 'COARSE' in block(R, 'e3') and R['V']['made_n'] is None)
    R = analyse(fake(300, [dict(seed=1, holy=True, at=lambda f: dict(turn=0.5 * go(f, 50, 5), ex=0.15 * (int(f / 20) % 2), bk=blink_at(range(20, 300, 60))(f)))]))
    case('a holy person who jerks, darts and blinks fast is named three times', len(R['busy']) >= 3 and all('holy' in x for x in R['busy'][-3:]), f"{len(R['busy'])} warnings")
    R = analyse(fake(300, [dict(seed=1, at=lambda f: dict(hr=(110 + 90 * go(f % 100, 40, 10) - 90 * go(f % 100, 70, 10), -235)))]))
    case('hand moves are counted, and a new held pose with them', len(R['stints'][0]['gestures']) == 6 and R['stints'][0]['poses'] == 2, f"{len(R['stints'][0]['gestures'])} moves, {R['stints'][0]['poses']} poses")
    good = sum(res)
    print(f"\n  SELF-TEST: {'PASS' if good == len(res) else 'FAIL'}, {good} of {len(res)}")
    return 0 if good == len(res) else 1


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except AttributeError:
        pass
    ap = argparse.ArgumentParser(description='How alive are the people in a video? Reads a rig probe. Warnings only.')
    ap.add_argument('probe', nargs='?', help='out/qa/<Comp>_probe.json')
    ap.add_argument('--name', help='the name to print')
    ap.add_argument('--words', help='word timings, to count gestures for each spoken sentence')
    ap.add_argument('--json', help='write every number to this file')
    ap.add_argument('--holy-seeds', default='', help='for old probes: the seeds of the holy people, 61,33')
    ap.add_argument('--top', type=int, default=5, help='how many dead holds to list')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.probe:
        ap.error('give out/qa/<Comp>_probe.json, or --self-test')
    try:
        with open(a.probe, encoding='utf-8') as fh:
            D = json.load(fh)
        D['frames'].keys()
    except (OSError, ValueError, KeyError, TypeError, AttributeError) as e:
        print(f'CANNOT READ {a.probe}: {e}')
        return 2
    seeds = {int(x) for x in a.holy_seeds.split(',') if x.strip()}
    name = a.name or D.get('comp') or os.path.basename(a.probe)
    R = analyse(D, seeds, a.words)
    print(block(R, name, a.top))
    if a.json:
        with open(a.json, 'w', encoding='utf-8') as fh:
            json.dump(as_json(R, name), fh, ensure_ascii=False, indent=1)
        print(f'\n  All numbers: {a.json}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
