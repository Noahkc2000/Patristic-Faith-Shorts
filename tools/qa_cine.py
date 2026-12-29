#!/usr/bin/env python3
"""qa_cine.py: THE CAMERA SCORE, out of 100 (camera upgrade, 2026-12-28).

  python tools/qa_cine.py plan  <video> [--plan <file>] [--json] [--say] [--log] [--no-save]
  python tools/qa_cine.py draft <video> --mp4 <file> [--probe out/qa/<Comp>_probe.json] [--plan <file>] [--from s] [--to s] [--shots] [--json] [--say] [--no-save]

  The result is kept: docs/<video>/camera_score.json (plan), out/qa/camera/<video>_cine.json (a whole draft). `--say` prints the one
  CAMERA: line for the delivery message.
  python tools/qa_cine.py --self-test

PLAIN WORDS
  `plan` reads docs/<video>/camera_plan.json (made by `python tools/camera_pick.py plan <video>`) and scores what a plan can show.
  `draft` MEASURES a finished picture: where it cuts, how far the picture moves in every shot, and (with the probe file of
  the same draft) the height, the lens and the size of every 3D shot. With the plan beside it, it also says which planned
  moves were never made. A finished video with no plan is scored on what can be seen, and the score says so.

THE SEVEN CRITERIA (100)
  1 Purpose 20            every shot has a reason in the story's words; a borrowed reason earns half; a planned move is really made
  2 A clear frame 20      the camera rests when a key word is said; short shots are held; compared things are framed alike;
                          a face often enough; an insert is set up
  3 Variety 15            sizes, heights and moves change; nothing three times running
  4 Depth and staging 15  near and far in one frame, people who cross or come toward the lens, over a shoulder, through a doorway
  5 Energy fits story 15  the camera is strong where the story is strong; one peak; a quiet shot beside it; the answer is held
  6 Rhythm 10             shot lengths differ; the shortest are at the peak; no row of equal lengths
  7 A designed sequence 5 one named pattern or more (docs/ideas/camera_sequences.json), and its own check passes

MOVEMENT ALONE EARNS NOTHING. A move scores through its reason (1), its fit to the story (5) and the change it brings (3).
A held frame on the key word is RIGHT and scores as right.

HARD GATES (any one = FAIL, whatever the number)
  - a forbidden camera on a holy figure (punch-in, whip, shake, tilt, a high angle looking down, a move under 1.2 s)
  - phone truth: the phone check of this video has something to fix (read from docs/<video>/phone_check.md when it exists)
  - a crossed line or a lens through a wall (read from out/qa/camera/<video>_camera.json when that check was run)
  - the plan fails `python tools/camera_pick.py check`

PASS = 80 or more and no gate. Under 80 with no gate = WEAK. The number is OURS: see HONEST LIMITS.

HONEST LIMITS (after the check on 26 finished videos, docs/research/CAMERA_2027/02_SCORE_CHECK.md)
  - No number here is tied to viewers staying (seven videos with numbers: no relation). The weights are our judgement.
  - `plan` reads what the plan SAYS. It cannot see a picture.
  - `draft` WITHOUT a camera plan gives no verdict and no score out of 100: only what was measured. The first version did give one,
    and it put our flattest old videos on top and could not tell a shot the owner disliked from its mended version. What a
    measurement cannot see: whether the thing is in view, sharp, led up to, or understood. That is most of what he objects to.
    The clarity score (tools/qa_clarity.py) and the eye are for that.
  - `draft` WITHOUT a probe file measures cuts and the shift of the whole picture only. Who is in the frame is then not known.
  - With a probe: a move is read from the 3D camera itself; people are the rigs really drawn, and a shot size comes from the height
    of the largest head. Held = the picture changes by under 2 % of the frame, a real move = 6 % or more: these limits are ours.
  - A flat shot (a page, a hand, people drawn with no 3D camera) has no camera: motion in it is never counted as a camera move.
  - Cuts come from three readers (the picture, ffmpeg's scene change, a jump of the 3D camera). A cut between two like pictures
    can still be missed, and one missed cut changes the rhythm and variety numbers: read the shot list.
  - A holy figure is known only from the plan. Without a plan a high angle on a person is printed as a place to LOOK.
"""
import json
import math
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
import cine_lib as cl          # noqa: E402

WEIGHTS = {1: 20, 2: 20, 3: 15, 4: 15, 5: 15, 6: 10, 7: 5}
NAMES = {1: 'Purpose', 2: 'A clear frame', 3: 'Variety', 4: 'Depth and staging', 5: 'Energy fits the story', 6: 'Rhythm', 7: 'A designed sequence'}
REAL = ('EWS', 'WS', 'FS', 'MS', 'MCU', 'CU', 'ECU')
DEPTH_MOVES = ('follow behind', 'follow lead', 'follow beside', 'enter by a doorway', 'pan with', 'rack focus', 'crane up', 'tilt up', 'pull out')
DEPTH_WORDS = re.compile(r'\b(toward|towards|behind|through|doorway|foreground|over (the|his|her) shoulder|past|between|far off|near|beyond|in front of|comes at|walks? (up|in|out|away)|steps? (forward|back|nearer)|crosses|across)\b', re.I)
STOPW = set('the a an and or but so of to in on at by for from with is are was were be it its this that he she they we you his her their as not no one two'.split())


def content(s):
    return {w for w in cl.W(s) if w not in STOPW and len(w) > 2}


def spearman(a, b):
    n = len(a)
    if n < 4:
        return None
    def rank(x):
        o = sorted(range(n), key=lambda i: x[i]); r = [0.0] * n
        i = 0
        while i < n:
            j = i
            while j + 1 < n and x[o[j + 1]] == x[o[i]]:
                j += 1
            for k in range(i, j + 1):
                r[o[k]] = (i + j) / 2.0
            i = j + 1
        return r
    ra, rb = rank(a), rank(b)
    ma, mb = sum(ra) / n, sum(rb) / n
    va = sum((x - ma) ** 2 for x in ra); vb = sum((x - mb) ** 2 for x in rb)
    if va == 0 or vb == 0:
        return 0.0
    return sum((ra[i] - ma) * (rb[i] - mb) for i in range(n)) / math.sqrt(va * vb)


class Res:
    def __init__(self):
        self.crit = {}; self.gates = []; self.flags = []; self.notes = []

    def set(self, k, got, of=None, why=None, skip=None):
        self.crit[k] = {'got': None if skip else max(0.0, min(float(WEIGHTS[k]), got)), 'of': WEIGHTS[k], 'why': why or [], 'skip': skip}

    def score(self):
        seen = [c for c in self.crit.values() if not c['skip']]
        of = sum(c['of'] for c in seen)
        return (100.0 * sum(c['got'] for c in seen) / of if of else 0.0), of


# ------------------------------------------------------------------------------------------------ the plan
def seq_rules(rows, lib):
    """-> (number of sequences, list of failed rules)"""
    by = {}
    for r in rows:
        if r.get('seq'):
            by.setdefault((r['seq'], str(r['id'])[:-1]), []).append(r)
    fails = []
    libq = {q['id']: q for q in lib['sequences']}
    for (sid, base), rs in by.items():
        q = libq.get(sid)
        if not q:
            fails.append(f'{sid}: not in the sequence library'); continue
        rs = sorted(rs, key=lambda r: r.get('seq_shot', 0))
        n = {r.get('seq_shot'): r for r in rs}
        for rule in q.get('rules') or []:
            if rule[0] == 'same_as':
                a, b = n.get(rule[1]), n.get(rule[2])
                if a and b and (a['size'], a['angle'], a.get('lens')) != (b['size'], b['angle'], b.get('lens')):
                    fails.append(f"{q['name']}: shots {rule[2]} and {rule[1]} must share size, height and lens ({b['size']} {b['angle']} {b.get('lens')} against {a['size']} {a['angle']} {a.get('lens')})")
            elif rule[0] == 'before':
                k = next((i for i, r in enumerate(rs) if r.get('tag') == rule[1]), None)
                if k is None or k < rule[2]:
                    fails.append(f"{q['name']}: {rule[2]} shot(s) must come before the {rule[1]}")
            elif rule[0] == 'locked':
                for r in rs:
                    if r.get('tag') == rule[1] and r['move'] not in ('hold',):
                        fails.append(f"{q['name']}: the {rule[1]} shot must be locked, it has \"{r['move']}\"")
            elif rule[0] == 'not_first':
                if rs and rs[0].get('tag') == rule[1]:
                    fails.append(f"{q['name']}: the {rule[1]} must not come first")
            elif rule[0] == 'first_tag':
                if rs and rs[0].get('tag') != rule[1]:
                    fails.append(f"{q['name']}: the first shot must be the {rule[1]}")
            elif rule[0] == 'tighter':
                rk = [cl.SIZE_RANK.get(r['size'], 3) for r in rs if r['size'] != 'INSERT']      # an insert of a hand is not a step back, nor is the face after it
                if any(rk[i + 1] < rk[i] for i in range(len(rk) - 1)):
                    fails.append(f"{q['name']}: each shot must be as tight as the last or tighter ({' '.join(r['size'] for r in rs)})")
            elif rule[0] == 'last_longest':
                if rs and rs[-1]['seconds'] + 0.05 < max(r['seconds'] for r in rs):
                    fails.append(f"{q['name']}: the last shot must be the longest")
            elif rule[0] == 'has_tag':
                if not any(r.get('tag') == rule[1] for r in rs):
                    fails.append(f"{q['name']}: no {rule[1]} shot")
        if len(rs) < len(q['shots']) - 1:
            fails.append(f"{q['name']}: {len(rs)} of its {len(q['shots'])} shots are in the plan")
    return len(by), fails


def variety(R, rows, real):
    why = []; got = 0.0
    sizes = [r['size'] for r in rows]
    kinds = len(set(sizes))
    got += {0: 0, 1: 0, 2: 1, 3: 2.5}.get(kinds, 4)
    if kinds < 4: why.append(f'only {kinds} shot sizes are used')
    runs = sum(1 for i in range(2, len(sizes)) if sizes[i] == sizes[i - 1] == sizes[i - 2])
    got += max(0.0, 3 - runs)
    if runs: why.append(f'{runs} time(s) the same size three shots running')
    ang = [r['angle'] for r in real]
    ak = len(set(ang))
    got += 3 if ak >= 3 else 1.5 if ak == 2 else 0
    if real and ak < 3: why.append(f'{ak} camera height(s) only: ' + ', '.join(sorted(set(ang))))
    eye = sum(1 for a in ang if a == 'eye') / float(len(ang)) if ang else 1
    got += 1 if eye <= 0.75 else 0
    if eye > 0.75: why.append(f'{int(round(eye * 100))} % of the shots stand at eye height')
    tot = sum(r['seconds'] for r in rows) or 1
    still = sum(r['seconds'] for r in rows if r['move'] in cl.STILL) / tot
    got += 2 if still <= 0.55 else 1 if still <= 0.7 else 0
    if still > 0.55: why.append(f'the camera stands still for {int(round(still * 100))} % of the time')
    twice = sum(1 for i in range(1, len(rows)) if rows[i]['move'] == rows[i - 1]['move'] and rows[i]['move'] != 'hold')
    got += max(0.0, 2 - 0.5 * twice)
    if twice: why.append(f'{twice} time(s) the same move twice running')
    R.set(3, got, why=why)


def rhythm(R, rows, peak_i):
    L = [r['seconds'] for r in rows]
    why = []; got = 0.0
    if len(L) < 4:
        R.set(6, 5, why=['too few shots to judge a rhythm']); return
    m = sum(L) / len(L)
    cv = math.sqrt(sum((x - m) ** 2 for x in L) / len(L)) / m if m else 0
    got += 4 * min(1.0, cv / 0.35)
    if cv < 0.35: why.append(f'the shot lengths are much alike (they vary by {int(round(cv * 100))} % of the mean; 35 % or more reads as rhythm)')
    if peak_i is not None:
        zone = L[max(0, peak_i - 2): peak_i + 2]
        if zone and sum(zone) / len(zone) <= m:
            got += 2
        else:
            why.append('the shots at the peak are not shorter than the rest')
    else:
        got += 1
    got += 2 if L[-1] >= 1.5 or len(L) < 2 else 0
    if L[-1] < 1.5: why.append(f'the last shot is {L[-1]:.1f} s: the answer has no time to be read (the loop tail may be shorter: then ignore this)')
    runs = sum(1 for i in range(3, len(L)) if max(L[i - 3:i + 1]) <= 1.15 * min(L[i - 3:i + 1]))
    got += max(0.0, 2 - runs)
    if runs: why.append(f'{runs} run(s) of four shots of almost the same length')
    R.set(6, got, why=why)


def score_plan(plan, video=None):
    import camera_pick as cp
    R = Res()
    rows = [r for r in plan.get('shots') or [] if isinstance(r, dict)]
    if not rows:
        R.gates.append('the plan has no shots'); return R
    for r in rows:
        r.setdefault('seconds', 2.0); r.setdefault('story', 4.0)
        r.setdefault('cam', cl.MOVE_ENERGY.get(r.get('move'), 3.0))
        r.setdefault('at', 0.0)
    real = [r for r in rows if r.get('size') in REAL]
    lib = cl.load_sequences()
    # gates
    chk = cp.check_plan(plan)
    for f in chk.get('fails') or []:
        R.gates.append('camera_pick check: ' + f[:150])
    gate_files(R, video or plan.get('video'))
    # 1 purpose
    cred, why = [], []
    seen = {}
    for r in rows:
        w = str(r.get('why') or '').strip()
        seen[w] = seen.get(w, 0) + 1
    borrowed = thin = 0
    for r in rows:
        w = str(r.get('why') or '').strip()
        if len(w) < 12:
            cred.append(0.0); continue
        own = not r.get('why_from')
        ties = bool(content(w) & (content(r.get('line', '')) | content(r.get('beat', '')))) or bool(re.search(r'\b[A-Z][a-z]{2,}\b', w[1:]))
        c = 1.0 if own and ties else 0.75 if own else 0.5
        if seen[w] > 2: c = min(c, 0.5)
        if not own: borrowed += 1
        elif not ties: thin += 1
        cred.append(c)
    R.set(1, 20 * sum(cred) / len(cred),
          why=([f'{borrowed} of {len(rows)} reasons are borrowed (table, planner or sequence): half credit each'] if borrowed else []) +
              ([f'{thin} reason(s) name nothing from their own beat'] if thin else []) +
              ([f'{sum(1 for c in cred if c == 0)} shot(s) have no reason'] if any(c == 0 for c in cred) else []))
    # 2 a clear frame
    got, why = 0.0, []
    keyr = [r for r in rows if r.get('key')]
    if keyr:
        ok = sum(1 for r in keyr if r['move'] in ('hold', 'slow push in'))
        got += 8.0 * ok / len(keyr)
        if ok < len(keyr): why.append(f'{len(keyr) - ok} key shot(s) where the camera does not rest on the word')
    else:
        why.append('no shot names the thing the viewer must SEE (`key`): the plan cannot be checked for understanding')
    short = [r for r in rows if r['seconds'] < 1.5]
    got += 3.0 * (sum(1 for r in short if r['move'] == 'hold') / float(len(short)) if short else 1)
    if any(r['move'] != 'hold' for r in short): why.append('a shot under 1.5 s moves: the eye has no time to find the subject')
    tw = [r for r in rows if r.get('same_as')]
    byid = {str(r['id']): r for r in rows}
    bad = [r for r in tw if str(r['same_as']) in byid and (r['size'], r['angle'], r.get('lens')) != (byid[str(r['same_as'])]['size'], byid[str(r['same_as'])]['angle'], byid[str(r['same_as'])].get('lens'))]
    got += 3.0 * (1 - len(bad) / float(len(tw)) if tw else 1)
    if bad: why.append(f'{len(bad)} compared shot(s) are not framed like their twin')
    dur = sum(r['seconds'] for r in rows)
    faces = [r for r in rows if r['size'] in ('MCU', 'CU')]
    need = max(1, int(dur // 20))
    ins_run = max([0] + [sum(1 for _ in g) for g in _runs([r['size'] == 'INSERT' for r in rows])])
    f = min(1.0, len(faces) / float(need)) * (1.0 if ins_run <= 3 else 0.5)
    got += 3.0 * f
    if len(faces) < need: why.append(f'{len(faces)} close shot(s) of a face in {dur:.0f} s (one every 20 s or more often lets the viewer feel with someone)')
    if ins_run > 3: why.append(f'{ins_run} inserts in a row: no person to look at')
    cold = sum(1 for i, r in enumerate(rows) if r['size'] == 'INSERT' and i > 0 and all(x['size'] == 'INSERT' for x in rows[max(0, i - 3):i]) and i >= 3)
    first_cold = 1 if rows[0]['size'] == 'INSERT' and len(rows) > 1 and rows[1]['size'] == 'INSERT' else 0
    got += max(0.0, 3.0 - cold - 0.5 * first_cold)
    R.set(2, got, why=why)
    # 3 variety
    variety(R, rows, real)
    # 4 depth and staging
    dep = [r for r in real if r['angle'] in ('ots', 'pov') or r['move'] in DEPTH_MOVES or r.get('fg') or r.get('stage') or DEPTH_WORDS.search(str(r.get('beat', '')) + ' ' + str(r.get('why', '')))]
    share = len(dep) / float(len(real)) if real else 0
    R.set(4, 15 * min(1.0, share / 0.4), why=[] if share >= 0.4 else [f'{len(dep)} of {len(real)} shots with a real camera have depth in them (a near thing, a person who comes or goes, a shoulder, a doorway); 4 in 10 or more is full marks'])
    # 5 energy
    got, why = 0.0, []
    free = [r for r in rows if not r.get('key') and r.get('tag') not in ('answer', 'proof', 'twin', 'count', 'still')]
    rho = spearman([r['story'] for r in free], [r['cam'] + (1.5 if r['seconds'] < 1.5 else 0) for r in free])      # a short shot is energy too
    if rho is None:
        got += 3; why.append('too few free shots to compare the story and the camera')
    else:
        got += 6 * max(0.0, min(1.0, rho / 0.6))
        if rho < 0.3: why.append(f'the camera does not rise and fall with the story (agreement {rho:.2f}; 0.6 is full marks)')
    top = max(range(len(rows)), key=lambda i: rows[i]['cam'])
    pk = next((i for i, r in enumerate(rows) if r.get('tag') == 'peak'), max(range(len(rows)), key=lambda i: rows[i]['story']))
    if abs(top - pk) <= 1 and rows[top]['cam'] >= 4:
        got += 3
    else:
        why.append(f"the strongest camera ({rows[top]['move']}, shot {rows[top]['id']}) is not at the story's peak (shot {rows[pk]['id']})")
    nb = [rows[i]['cam'] for i in (pk - 1, pk + 1) if 0 <= i < len(rows)]
    if nb and min(nb) <= 2.0:
        got += 3
    else:
        why.append('no quiet shot beside the peak: a peak needs stillness next to it')
    if rows[-1]['cam'] <= 1.0 or (len(rows) > 1 and rows[-2]['cam'] <= 1.0):
        got += 2
    else:
        why.append('the answer is not held: the camera moves on the last line')
    gaps = [r for r in free if abs(r['story'] * 0.75 - r['cam']) >= 4 and not r.get('note')]
    got += max(0.0, 1 - 0.5 * len(gaps))
    if gaps: why.append(f"{len(gaps)} shot(s) where story and camera are 4 or more apart with no note: " + ', '.join(str(r['id']) for r in gaps[:5]))
    R.set(5, got, why=why)
    R.peak_i = pk
    # 6 rhythm
    rhythm(R, rows, pk)
    # 7 sequences
    n, fails = seq_rules(rows, lib)
    if n == 0:
        R.set(7, 0, why=['no designed sequence: a named pattern of 3 to 5 shots (python tools/camera_pick.py plan proposes one)'])
    else:
        R.set(7, 5 if not fails else 2, why=fails[:4])
    R.rows = rows
    return R


def _runs(flags):
    out, cur = [], []
    for f in flags:
        if f:
            cur.append(1)
        elif cur:
            out.append(cur); cur = []
    if cur:
        out.append(cur)
    return out


def gate_files(R, video):
    if not video:
        return
    p = os.path.join(ROOT, 'docs', video, 'phone_check.md')
    if os.path.exists(p):
        t = open(p, encoding='utf-8', errors='replace').read()
        m = re.search(r'(\d+) to fix', t)
        if m and int(m.group(1)) > 0:
            R.gates.append(f'phone truth: the phone check has {m.group(1)} thing(s) to fix (docs/{video}/phone_check.md)')
    else:
        R.notes.append('phone truth not read: no docs/%s/phone_check.md (python tools/qa_phone.py)' % video)
    p = os.path.join(ROOT, 'out', 'qa', 'camera', f'{video}_camera.json')
    if os.path.exists(p):
        try:
            j = json.load(open(p, encoding='utf-8'))
            for f in (j.get('fails') or j.get('findings') or []):
                s = f if isinstance(f, str) else json.dumps(f)
                if re.search(r'WALL|LINE|180|HOLY', s):
                    R.gates.append('camera draft check: ' + s[:140])
        except Exception:
            R.notes.append('out/qa/camera/%s_camera.json could not be read' % video)
    else:
        R.notes.append('a crossed line and a lens through a wall are not read here: run npx tsx tools/qa_camera_draft.ts (checklist E2C)')


# ------------------------------------------------------------------------------------------------ the draft (measured)
def ffmpeg_cuts(mp4):
    """hard cuts by picture change, as tools/review_pack.py finds them (one pass over the file)"""
    import subprocess
    try:
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', mp4, '-vf', "select='gt(scene,0.30)',showinfo", '-an', '-f', 'null', '-'],
                           capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=600)
        return [float(m) for m in re.findall(r'pts_time:([0-9.]+)', r.stderr)]
    except Exception:
        return []


def probe_cuts(d):
    """a cut is also where the 3D camera jumps between two probe frames, or appears or disappears"""
    cams = d.get('cams') or {}
    pf = float(d.get('fps') or 30)
    keys = sorted({int(k) for k in (d.get('frames') or {})} | {int(k) for k in cams})
    out, prev, pk = [], None, None
    for k in keys:
        e = cams.get(str(k))
        e = e[0] if isinstance(e, list) and e else e
        c = e.get('cam') if isinstance(e, dict) else None
        if pk is not None and (c is None) != (prev is None):
            out.append(k / pf)
        elif c and prev:
            jump = math.sqrt(sum((c['pos'][i] - prev['pos'][i]) ** 2 for i in range(3)))
            if jump >= 0.9 or abs((c.get('fov') or 35) - (prev.get('fov') or 35)) >= 5:
                out.append(k / pf)
        prev, pk = c, k
    return out


def measure(mp4, t_from=None, t_to=None, more_cuts=()):
    """-> (fps, shots): a shot = {t0, t1, v (largest shift of the whole picture, % of width), kind, ...}"""
    import cv2
    import numpy as np
    cap = cv2.VideoCapture(mp4)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    f0 = int(round((t_from or 0) * fps))
    f1 = int(round(t_to * fps)) if t_to else int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    forced = sorted({int(round(t * fps)) for t in more_cuts if (t_from or 0) + 0.3 < t < (f1 / fps) - 0.3})
    if f0:
        cap.set(cv2.CAP_PROP_POS_FRAMES, f0)
    prev = None; prev_h = None
    shots = []; cur = None
    i = f0
    lk = dict(winSize=(21, 21), maxLevel=3, criteria=(cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 20, 0.03))
    while i < f1:
        ok, fr = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(fr, (270, 480), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        h = cv2.calcHist([g], [0], None, [32], [0, 256]).flatten(); h = h / (h.sum() or 1)
        cut = False
        if prev is not None:
            dh = float(np.abs(h - prev_h).sum())
            dp = float(np.mean(np.abs(g.astype(np.int16) - prev.astype(np.int16))))
            cut = (dh > 0.45 and dp > 12) or dp > 38
            if not cut and any(abs(i - c) <= 3 for c in forced) and dp > 4:      # a cut another reader found, and the picture does change here
                cut = True
        t = i / fps
        if cur is None or (cut and t - cur['t0'] >= 0.4):
            if cur is not None:
                cur['t1'] = t; shots.append(cur)
            cur = {'t0': t, 'x': 0.0, 'y': 0.0, 's': 1.0, 'vmax': 0.0, 'smax': 0.0, 'n': 0}
        elif (i - f0) % 2 == 0:
            ref = cur.get('ref', prev)
            pts = cv2.goodFeaturesToTrack(ref, 120, 0.01, 12)
            if pts is not None and len(pts) >= 12:
                nxt, st, _ = cv2.calcOpticalFlowPyrLK(ref, g, pts, None, **lk)
                a = pts[st.flatten() == 1]; b = nxt[st.flatten() == 1]
                if len(a) >= 10:
                    M, inl = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=2.0)
                    if M is not None and inl is not None and inl.sum() >= 8:
                        sc = math.hypot(M[0, 0], M[1, 0])
                        cx, cy = 135.0, 240.0
                        tx = M[0, 0] * cx + M[0, 1] * cy + M[0, 2] - cx
                        ty = M[1, 0] * cx + M[1, 1] * cy + M[1, 2] - cy
                        cur['x'] += tx / 270.0 * 100; cur['y'] += ty / 270.0 * 100; cur['s'] *= sc
                        cur['vmax'] = max(cur['vmax'], math.hypot(cur['x'], cur['y']))
                        cur['smax'] = max(cur['smax'], abs(cur['s'] - 1) * 100)
                        cur['n'] += 1
            cur['ref'] = g
        if 'ref' not in cur:
            cur['ref'] = g
        prev, prev_h = g, h
        i += 1
    if cur is not None:
        cur['t1'] = i / fps; shots.append(cur)
    cap.release()
    for s in shots:
        s.pop('ref', None)
        v = max(s['vmax'], s['smax'])
        s['v'] = round(v, 1); s['seconds'] = round(s['t1'] - s['t0'], 2); s['at'] = round(s['t0'], 2)
        s['kind'] = 'held' if v < 2 else 'drift' if v < 6 else ('push in' if s['s'] > 1 else 'pull out') if s['smax'] >= s['vmax'] else ('pan' if abs(s['x']) >= abs(s['y']) else 'tilt')
        s['by'] = 'picture'
        set_cam_energy(s, v)
    return fps, shots


def set_cam_energy(s, v):
    sp = v / max(0.4, s['seconds'])                       # % of the width a second
    s['cam'] = round(0.5 if v < 2 else 2.0 + min(1.5, sp / 4.0) if v < 6 else min(8.0, 4.0 + sp / 6.0), 1)


def head_size(px):
    """shot size from the height of the largest head on a 1920 px frame. Our people are about 2.8 heads tall, so a whole person
    fills the frame at a head of about 600 px: these limits are ours, set on the 2027 figures"""
    return 'CU' if px >= 850 else 'MCU' if px >= 560 else 'MS' if px >= 380 else 'FS' if px >= 200 else 'WS' if px >= 90 else 'EWS'


def probe_shots(d, shots, fps):
    """From the probe of the SAME draft: the 3D camera of each shot (its real travel decides held / drift / move), and the PEOPLE
    really drawn (the heads of the rig, with their size on screen). Rain, jars and statues are not rigs: they are not counted."""
    cams = d.get('cams') or {}
    frames = d.get('frames') or {}
    keys = sorted({int(k) for k in frames} | {int(k) for k in cams})
    any_cam = bool(cams)
    pf = float(d.get('fps') or fps)
    W_, H_ = (d.get('viewport') or [1080, 1920])[:2]
    for s in shots:
        ks = [k for k in keys if s['t0'] * pf + 1 <= k <= s['t1'] * pf - 1]
        ent = []
        for k in ks:
            e = cams.get(str(k))
            e = e[0] if isinstance(e, list) and e else e
            if isinstance(e, dict) and e.get('cam'):
                ent.append(e['cam'])
        # the people: the frame of the shot with the most heads in view
        best = []
        for k in ks:
            hs = []
            for p in frames.get(str(k)) or []:
                if p.get('part') != 'head' or (p.get('op', 1) or 0) < 0.5:
                    continue
                sc = p.get('scr') or {}
                if 't' not in sc or 'b' not in sc or 'c' not in sc:
                    continue
                px = math.hypot(sc['t'][0] - sc['b'][0], sc['t'][1] - sc['b'][1]) * 1920.0 / H_
                cx, cy = sc['c']
                if px < 12 or not (-0.05 * W_ <= cx <= 1.05 * W_ and -0.05 * H_ <= cy <= 1.05 * H_):
                    continue
                hs.append({'px': px, 'back': bool((p.get('info') or {}).get('back')), 'rid': p.get('rid')})
            if len(hs) > len(best) or (hs and len(hs) == len(best) and max(h['px'] for h in hs) > max(h['px'] for h in best)):
                best = hs
        s['people'] = len(best)
        s['flat'] = not ent and any_cam
        if best:
            front = [h for h in best if not h['back']]
            big = max(front or best, key=lambda h: h['px'])
            s['head_px'] = round(big['px']); s['size'] = head_size(big['px'])
            s['face'] = big['px'] >= 560 and not big['back']
            s['layers'] = round(max(h['px'] for h in best) / max(12.0, min(h['px'] for h in best)), 2)
        else:
            s['size'] = 'INSERT' if not ent else 'SET'; s['face'] = False; s['layers'] = 1.0
        s['angle'] = 'eye'
        if ent:
            c = ent[len(ent) // 2]; pos, tgt = c['pos'], c['target']
            hd = math.hypot(tgt[0] - pos[0], tgt[2] - pos[2])
            pitch = math.degrees(math.atan2(pos[1] - tgt[1], hd or 1e-6))           # + looks down
            s['pitch'] = round(pitch, 1); s['lens'] = c.get('fov')
            s['angle'] = 'low' if pitch <= -7 else 'high' if pitch >= 15 else 'eye'
            a, b = ent[0], ent[-1]
            travel = math.sqrt(sum((b['pos'][i] - a['pos'][i]) ** 2 for i in range(3)))
            def aim(c_):
                v_ = [c_['target'][i] - c_['pos'][i] for i in range(3)]; n_ = math.sqrt(sum(x * x for x in v_)) or 1
                return [x / n_ for x in v_]
            dot = max(-1.0, min(1.0, sum(p * q for p, q in zip(aim(a), aim(b)))))
            turn = math.degrees(math.acos(dot))
            dfov = (b.get('fov') or 35) - (a.get('fov') or 35)
            dist_a = math.sqrt(sum((a['target'][i] - a['pos'][i]) ** 2 for i in range(3))) or 1
            # how far the picture changes, as a share of the frame: travel against the distance to the subject, the turn against the lens
            v = 100.0 * max(travel / dist_a, turn / float(a.get('fov') or 35), abs(dfov) / float(a.get('fov') or 35))
            s['travel'] = round(travel, 2); s['turn'] = round(turn, 1); s['speed'] = round(travel / max(0.3, s['seconds']), 2)
            s['v'] = round(v, 1); s['by'] = 'camera'
            if v < 2:
                s['kind'] = 'held'
            elif v < 6:
                s['kind'] = 'drift'
            else:
                along = sum((b['pos'][i] - a['pos'][i]) * aim(a)[i] for i in range(3))
                if abs(dfov) / float(a.get('fov') or 35) * 100 >= max(travel / dist_a * 100, turn / float(a.get('fov') or 35) * 100) or abs(along) >= 0.7 * travel > 0:
                    s['kind'] = 'push in' if (along > 0 or dfov < 0) else 'pull out'
                elif travel / dist_a * 100 >= turn / float(a.get('fov') or 35) * 100:
                    s['kind'] = 'track'
                else:
                    da, db = aim(a), aim(b)
                    s['kind'] = 'tilt' if abs(db[1] - da[1]) > math.hypot(db[0] - da[0], db[2] - da[2]) else 'pan'
            set_cam_energy(s, v)
        elif any_cam and s['kind'] not in ('held', 'drift'):
            # a flat shot has no camera: what moved is a hand, a page or a person. It is motion IN the frame, not a camera move.
            s['kind'] = 'drift'; s['note'] = 'motion in a flat shot (no 3D camera)'; s['cam'] = min(s['cam'], 3.0)
    return shots


def score_draft(video, mp4, probe=None, plan=None, t_from=None, t_to=None):
    R = Res()
    d = None
    if probe and os.path.exists(probe):
        try:
            d = json.load(open(probe, encoding='utf-8'))
        except Exception:
            R.notes.append('the probe file could not be read: ' + probe)
        if d is not None and not (d.get('cams') or any(p.get('part') == 'head' for fr_ in (d.get('frames') or {}).values() for p in fr_)):
            R.notes.append('the probe file holds no camera and no person: it is not used (an old probe?)'); d = None
    extra = ffmpeg_cuts(mp4) + (probe_cuts(d) if d else [])
    fps, shots = measure(mp4, t_from, t_to, extra)
    if not shots:
        R.gates.append('no picture could be read from ' + mp4); return R
    has_probe = d is not None
    if has_probe:
        probe_shots(d, shots, fps)
    R.shots = shots
    dur = shots[-1]['t1'] - shots[0]['t0']
    still = sum(s['seconds'] for s in shots if s['kind'] == 'held') / dur
    drift = sum(s['seconds'] for s in shots if s['kind'] == 'drift') / dur
    R.facts = {'shots': len(shots), 'seconds': round(dur, 1), 'held_pct': round(100 * still), 'drift_pct': round(100 * drift),
               'real_moves': sum(1 for s in shots if s['kind'] not in ('held', 'drift')), 'mean_len': round(dur / len(shots), 2), 'probe': has_probe}
    if has_probe:
        R.facts.update({'faces': sum(1 for s in shots if s.get('face')), 'heights': sorted({s['angle'] for s in shots if not s.get('flat')}),
                        'flat_shots': sum(1 for s in shots if s.get('flat')), 'sizes': sorted({s['size'] for s in shots})})
    rows = [r for r in (plan.get('shots') or []) if isinstance(r, dict)] if plan else None
    whole = t_from is None and t_to is None
    if whole:
        gate_files(R, video)

    def row_at(t):
        return next((r for r in rows if r.get('at', 0) <= t < r.get('at', 0) + r.get('seconds', 0)), None) if rows else None
    # holy: a GATE only where the plan says who is holy. From the probe alone it is a place to look (names of rigs are not reliable).
    for s in shots:
        r = row_at((s['t0'] + s['t1']) / 2)
        holy = r is not None and r.get('holy') not in (None, 'none', '')
        if holy:
            if s.get('pitch', 0) >= 15:
                R.gates.append(f"a holy figure ({r.get('holy')}) is looked down on by {s['pitch']:.0f} degrees at {s['at']:.1f} s")
            if s.get('speed', 0) > 2.0:
                R.gates.append(f"the camera moves at {s['speed']:.1f} m/s with a holy figure in frame at {s['at']:.1f} s (2.0 at most)")
            if s['kind'] not in ('held', 'drift') and s['seconds'] < 1.2:
                R.gates.append(f"a move of {s['seconds']:.1f} s on a holy figure at {s['at']:.1f} s (1.2 s or more)")
        elif not rows and s.get('pitch', 0) >= 15 and s.get('people'):
            R.notes.append(f"LOOK at {s['at']:.1f} s: the camera looks down by {s['pitch']:.0f} degrees on a person. Never on a holy figure.")
    # 1 and 7: only with the plan beside it
    if rows:
        notmade, noreason, n = [], [], 0
        for s in shots:
            r = row_at((s['t0'] + s['t1']) / 2)
            if not r:
                continue
            n += 1
            planned_move = r.get('move') not in cl.STILL + (None,)
            if planned_move and s['kind'] == 'held':
                notmade.append((s, r))
            if not planned_move and s['kind'] not in ('held', 'drift'):
                noreason.append((s, r))
        pr = score_plan(plan, video)
        base = pr.crit[1]['got'] if 1 in pr.crit else 10
        pen = 20.0 * (len(notmade) + len(noreason)) / max(1, n)
        R.set(1, base - pen, why=pr.crit.get(1, {}).get('why', []) +
              ([f"{len(notmade)} planned move(s) were NEVER MADE (the picture stands): " + ', '.join(f"{r['id']} \"{r['move']}\" at {s['at']:.0f} s" for s, r in notmade[:5])] if notmade else []) +
              ([f"{len(noreason)} move(s) in the picture that the plan does not ask for: " + ', '.join(f"{s['at']:.0f} s ({s['kind']})" for s, r in noreason[:5])] if noreason else []))
        R.crit[7] = pr.crit[7]
        keyr = [(s, r) for s in shots for r in [row_at((s['t0'] + s['t1']) / 2)] if r and r.get('key')]
    else:
        R.set(1, 0, skip='no camera plan: the reasons cannot be judged')
        R.set(7, 0, skip='no camera plan: a designed sequence cannot be recognised in a picture')
        keyr = []
    if not has_probe:
        for k in (2, 3, 4):
            R.set(k, 0, skip='no probe file of this draft: who is in the frame, how large and from what height is not known')
    else:
        # 2 a clear frame (what a measure can see)
        got, why, of2 = 0.0, [], 0.0
        if keyr:
            ok = sum(1 for s, r in keyr if s['kind'] in ('held', 'drift'))
            got += 8.0 * ok / len(keyr); of2 += 8
            if ok < len(keyr): why.append(f'{len(keyr) - ok} key shot(s) where the picture moves while the key word is said')
        short = [s for s in shots if s['seconds'] < 1.5]
        got += 3.0 * (sum(1 for s in short if s['kind'] in ('held', 'drift')) / float(len(short)) if short else 1); of2 += 3
        if any(s['kind'] not in ('held', 'drift') for s in short): why.append('a shot under 1.5 s has a real camera move in it')
        faces = [s for s in shots if s.get('face')]
        need = max(1, int(dur // 20))
        ins_run = max([0] + [len(g) for g in _runs([s.get('people', 0) == 0 for s in shots])])
        got += 6.0 * min(1.0, len(faces) / float(need)) * (1.0 if ins_run <= 3 else 0.5); of2 += 6
        if len(faces) < need: why.append(f'{len(faces)} close shot(s) of a face in {dur:.0f} s (a head of 560 px or more on the 1920 px frame, seen from the front)')
        if ins_run > 3: why.append(f'{ins_run} shots in a row with no person in them')
        R.set(2, 20.0 * got / of2 if of2 else 0, why=why)
        # 3 variety
        why, got = [], 0.0
        kinds = [s['kind'] for s in shots]
        still_all = still + drift
        got += 4 if still_all <= 0.6 else 2.5 if still_all <= 0.75 else 1 if still_all <= 0.88 else 0
        if still_all > 0.6: why.append(f'the picture stands or creeps for {int(round(still_all * 100))} % of the time')
        same = sum(1 for i in range(1, len(kinds)) if kinds[i] == kinds[i - 1]) / float(max(1, len(kinds) - 1))
        got += 3 * (1 - max(0.0, same - 0.3) / 0.7)
        if same > 0.5: why.append(f'{int(round(same * 100))} % of the shots move like the shot before')
        sz = [s.get('size') for s in shots]
        k = len(set(sz)); got += {0: 0, 1: 0, 2: 1, 3: 2.5}.get(k, 4)
        if k < 4: why.append(f'only {k} shot sizes')
        runs = sum(1 for i in range(2, len(sz)) if sz[i] == sz[i - 1] == sz[i - 2])
        got += max(0.0, 2 - 0.5 * runs)
        if runs: why.append(f'{runs} time(s) the same size three shots running')
        real = [s for s in shots if not s.get('flat')]
        ak = len({s['angle'] for s in real})
        got += 2 if ak >= 3 else 1 if ak == 2 else 0
        if real and ak < 3: why.append(f'{ak} camera height(s) only')
        R.set(3, got, why=why)
        # 4 depth and staging: people at clearly different distances in one frame, or a camera that really travels
        withp = [s for s in shots if s.get('people', 0) >= 1]
        deep = [s for s in withp if s.get('layers', 1) >= 1.5 or s.get('travel', 0) >= 1.0]
        share = len(deep) / float(len(withp)) if withp else 0
        R.set(4, 15 * min(1.0, share / 0.4), why=[] if share >= 0.4 else [f'{len(deep)} of {len(withp)} shots with people have them at clearly different distances (one head 1.5 times the other) or a camera that travels a metre'])
    # 5 energy: only against the PLAN's story numbers (a guess from words alone separated nothing on 26 videos)
    if rows:
        story = []
        for s in shots:
            r = row_at((s['t0'] + s['t1']) / 2)
            story.append(r.get('story', 4.0) if r else 4.0)
        got, why = 0.0, []
        cam = [s['cam'] + (1.5 if s['seconds'] < 1.5 else 0) for s in shots]
        rho = spearman(story, cam)
        got += 7 * max(0.0, min(1.0, (rho or 0) / 0.5))
        if (rho or 0) < 0.25: why.append(f'the picture does not rise and fall with the story (agreement {(rho or 0):.2f})')
        pk = max(range(len(shots)), key=lambda i: story[i])
        top = max(range(len(shots)), key=lambda i: cam[i])
        if abs(top - pk) <= 2 and cam[top] >= 4:
            got += 3
        else:
            why.append(f"the strongest camera is at {shots[top]['at']:.0f} s, the story's peak at {shots[pk]['at']:.0f} s")
        nb = [cam[i] for i in (pk - 1, pk + 1) if 0 <= i < len(shots)]
        if nb and min(nb) <= 2.5:
            got += 3
        else:
            why.append('no quiet shot beside the peak')
        if shots[-1]['kind'] in ('held', 'drift'):
            got += 2
        else:
            why.append('the picture moves on the last line')
        R.set(5, got, why=why)
        R.peak_i = pk
    else:
        R.set(5, 0, skip='no camera plan: the story energy of each beat is not known')
        R.peak_i = None
    # 6 rhythm
    for s in shots:
        s.setdefault('move', s['kind'])
    rhythm(R, shots, R.peak_i)
    R.measured_only = not rows
    return R


# ------------------------------------------------------------------------------------------------ the report
def report(R, title, as_json=False, say=False):
    sc, of = R.score()
    partial = of < 100
    verdict = 'FAIL (a hard gate)' if R.gates else 'MEASURED ONLY (no camera plan: no verdict)' if getattr(R, 'measured_only', False) else ('PASS' if sc >= 80 else 'WEAK')
    weakest = None
    seen = [(k, c) for k, c in R.crit.items() if not c['skip']]
    if seen:
        k, c = min(seen, key=lambda kc: kc[1]['got'] / kc[1]['of'])
        weakest = f"{NAMES[k].lower()} ({c['got']:.1f} of {c['of']})" + (': ' + c['why'][0] if c['why'] else '')
    if as_json:
        print(json.dumps({'score': None if getattr(R, 'measured_only', False) else round(sc), 'points': round(sum(c['got'] for c in R.crit.values() if not c['skip']), 1), 'of_points': of, 'verdict': verdict, 'gates': R.gates, 'weakest': weakest,
                          'criteria': {NAMES[k]: (None if c['skip'] else round(c['got'], 1)) for k, c in R.crit.items()}, 'facts': getattr(R, 'facts', None)}, ensure_ascii=False))
        return sc, verdict, weakest
    if say:
        if getattr(R, 'measured_only', False):
            f = R.facts
            print(f"CAMERA (measured, no plan to judge it by): the picture stands {f['held_pct']} % of the time and creeps {f['drift_pct']} %; {f['real_moves']} real move(s) in {f['shots']} shots. Weakest point: {weakest}")
        else:
            print(f"CAMERA: {round(sc)}/100{' of what can be seen' if partial else ''}. {verdict}. Weakest point: {weakest}")
        return sc, verdict, weakest
    print('CAMERA SCORE: ' + title)
    if getattr(R, 'facts', None):
        f = R.facts
        print(f"measured: {f['shots']} shots in {f['seconds']} s (mean {f['mean_len']} s) · the picture stands {f['held_pct']} % of the time, creeps {f['drift_pct']} % · {f['real_moves']} shot(s) with a real move")
    print()
    for k in sorted(R.crit):
        c = R.crit[k]
        if c['skip']:
            print(f"  {k}  {NAMES[k].ljust(24)} not judged   {c['skip']}")
            continue
        print(f"  {k}  {NAMES[k].ljust(24)} {c['got']:4.1f} / {c['of']}")
        for w in c['why']:
            print('       - ' + w)
    if R.gates:
        print('\nHARD GATES FAILED:')
        for g in R.gates:
            print('  X  ' + g)
    for n in R.notes:
        print('  note: ' + n)
    if getattr(R, 'measured_only', False):
        print(f"\nCAMERA: {sum(c['got'] for c in R.crit.values() if not c['skip']):.0f} of the {of} points a picture alone can show. RESULT: {verdict}")
        print('  This is NOT a score out of 100. Use it to compare two cuts of the SAME video, and read the shot list (--shots) as places to LOOK.')
    else:
        print(f"\nCAMERA: {round(sc)}/100{' of what can be seen (' + str(of) + ' of the 100 points could be judged)' if partial else ''}. RESULT: {verdict}")
    if weakest:
        print('Weakest point: ' + weakest)
    return sc, verdict, weakest


def self_test():
    import copy
    ok = True
    def T(name, cond, detail=''):
        nonlocal ok
        print(('  ok   ' if cond else '  FAIL ') + name + (': ' + detail if detail and not cond else ''))
        ok = ok and cond
    def row(i, at, sec, size, angle, move, story, why, **k):
        d = {'id': f'B{i:02d}', 'at': at, 'seconds': sec, 'beat': k.pop('beat', 'A widow sweeps her house for one lost coin.'), 'line': 'She sweeps the house for the coin.', 'holy': 'none',
             'size': size, 'angle': angle, 'lens': 35, 'move': move, 'story': story, 'cam': cl.MOVE_ENERGY[move], 'why': why}
        d.update(k); return d
    good = {'video': None, 'shots': [
        row(1, 0, 3.0, 'FS', 'eye', 'hold', 6, 'The widow drops the coin and it rolls out of the lamp light.'),
        row(2, 3.0, 2.0, 'INSERT', 'pov', 'hold', 4, 'Nine coins in her palm: the viewer counts the gap for the tenth coin.', key='coin'),
        row(3, 5.0, 3.5, 'MS', 'low', 'slow push in', 5, 'The widow lights the lamp: we go nearer as the house gets brighter.'),
        row(4, 8.5, 2.5, 'WS', 'high', 'pan with', 6, 'The broom crosses the whole floor of the house, wall to wall.', beat='She walks across the room behind the broom.'),
        row(5, 11.0, 1.2, 'MCU', 'eye', 'hold', 7, 'The widow hears the coin ring under the broom and stops.'),
        row(6, 12.2, 1.4, 'INSERT', 'eye', 'hold', 8, 'The coin shines in the dust: the key thing, still.', key='coin', seq='question_to_proof', seq_shot=4, tag='proof'),
        row(7, 13.6, 2.4, 'CU', 'eye', 'punch in', 9, 'The widow sees the coin: the one hard beat of joy lands on her face.', tag='peak'),
        row(8, 16.0, 3.4, 'FS', 'ots', 'follow behind', 6, 'The widow runs to the neighbours through the doorway, coin held high.', beat='She runs out through the doorway to her neighbours.'),
        row(9, 19.4, 4.0, 'MS', 'eye', 'hold', 6, 'The neighbours laugh with the widow: one lost coin is still hers.', tag='answer'),
    ]}
    for r in good['shots'][5:6]:
        pass
    # give the sequence its other shots so its rules can be read
    for n_, i in enumerate((3, 4, 5)):
        good['shots'][i - 1 + 0]['seq'] = 'question_to_proof'; good['shots'][i - 1]['seq_shot'] = n_ + 1
    good['shots'][6]['seq'] = 'question_to_proof'; good['shots'][6]['seq_shot'] = 5
    for r in good['shots']:
        r['id'] = 'B03' + 'abcde'[r['seq_shot'] - 1] if r.get('seq') else r['id']
    Rg = score_plan(copy.deepcopy(good))
    sg, _ = Rg.score()
    T('a good plan passes with no gate', sg >= 80 and not Rg.gates, f'{sg:.0f} {Rg.gates} ' + str({k: (c['got'], c['why']) for k, c in Rg.crit.items()}))

    def worse(name, change, crit=None, gate=None):
        p = copy.deepcopy(good); change(p['shots'])
        Rb = score_plan(p); sb, _ = Rb.score()
        cond = sb < sg - 0.5 if not gate else any(gate in g for g in Rb.gates)
        if crit and not gate:
            cond = cond and Rb.crit[crit]['got'] < Rg.crit[crit]['got']
        T(name, cond, f'{sg:.1f} -> {sb:.1f} gates {Rb.gates[:1]}')

    def all_hold(rows):
        for r in rows:
            r['move'] = 'hold'; r['cam'] = 0.5
    worse('every shot held: lower on energy and variety (stillness everywhere marks nothing)', all_hold, 5)

    def all_move(rows):
        for r in rows:
            if r['seconds'] >= 1.2:
                r['move'] = 'slow push in'; r['cam'] = 2.5; r['why'] = 'The camera pushes in to add energy to the shot.'
    worse('every shot pushes in with one copied reason: lower (movement alone earns nothing)', all_move, 1)
    worse('reasons removed from two shots', lambda rows: [r.__setitem__('why', '') for r in rows[:2]], gate='camera_pick check')
    worse('borrowed reasons earn half', lambda rows: [r.__setitem__('why_from', 'table') for r in rows], 1)
    worse('the camera moves on the key word', lambda rows: [r.update(move='pan reveal', cam=4.5) for r in rows if r.get('key')], 2)
    worse('one size for every shot', lambda rows: [r.__setitem__('size', 'MS') for r in rows], 3)
    worse('one height for every shot', lambda rows: [r.__setitem__('angle', 'eye') for r in rows], 3)
    worse('equal shot lengths', lambda rows: [r.__setitem__('seconds', 2.5) for r in rows], 6)
    worse('no sequence', lambda rows: [(r.pop('seq', None), r.pop('seq_shot', None)) for r in rows], 7)
    worse('the peak camera is moved away from the story peak', lambda rows: (rows[6].update(move='hold', cam=0.5), rows[1].update(move='crane up', cam=5.5, key=None)), 5)

    def holy_punch(rows):
        rows[6]['holy'] = 'Christ'; rows[6]['beat'] = 'Christ looks at the widow.'
    worse('a punch-in on a holy figure is a hard gate', holy_punch, gate='camera_pick check')

    def holy_high(rows):
        rows[3]['holy'] = 'Christ'; rows[3]['beat'] = 'Christ walks across the room.'
    worse('a high angle on a holy figure is a hard gate', holy_high, gate='camera_pick check')
    # the planner's own draft must be readable by this score and by the check
    try:
        import camera_pick as cp
        if os.path.exists(os.path.join(ROOT, 'docs', 'faith', 'beats.md')):
            pl = cl.draft_plan('faith', cp, {})
            Rf = score_plan(pl, 'faith'); sf, _ = Rf.score()
            holy_fail = [g for g in Rf.gates if 'HOLY' in g]
            T('the planner draft of a real video is scored and has no holy gate', 30 <= sf <= 100 and not holy_fail, f'{sf:.0f} {holy_fail[:2]}')
    except Exception as e:
        T('the planner draft of a real video is scored', False, repr(e))
    print('SELF-TEST: ' + ('PASS' if ok else 'FAIL'))
    return 0 if ok else 1


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return 0
    if a[0] == '--self-test':
        return self_test()
    def opt(k):
        return a[a.index(k) + 1] if k in a and a.index(k) + 1 < len(a) else None
    if a[0] in ('plan', 'draft') and len(a) > 1 and not a[1].startswith('--'):
        v = a[1]
        pp = opt('--plan') or os.path.join(ROOT, 'docs', v, 'camera_plan.json')
        plan = json.load(open(pp, encoding='utf-8')) if os.path.exists(pp) else None
        if a[0] == 'plan':
            if not plan:
                print(f'no docs/{v}/camera_plan.json. Make it: python tools/camera_pick.py plan {v}'); return 2
            R = score_plan(plan, v)
            title = f'{v} · the plan ({len(plan.get("shots") or [])} shots)'
        else:
            mp4 = opt('--mp4')
            if not mp4 or not os.path.exists(mp4):
                print('give the picture: --mp4 <file>'); return 2
            tf, tt = opt('--from'), opt('--to')
            R = score_draft(v, mp4, opt('--probe'), plan, float(tf) if tf else None, float(tt) if tt else None)
            title = f'{v} · measured from {os.path.basename(mp4)}' + (f' ({tf} to {tt} s)' if tf or tt else '')
        sc, verdict, weakest = report(R, title, '--json' in a, '--say' in a)
        if '--no-save' not in a and not (a[0] == 'draft' and (opt('--from') or opt('--to'))):
            out = os.path.join(ROOT, 'docs', v, 'camera_score.json') if a[0] == 'plan' else os.path.join(ROOT, 'out', 'qa', 'camera', f'{v}_cine.json')
            if os.path.isdir(os.path.join(ROOT, 'docs', v)):
                os.makedirs(os.path.dirname(out), exist_ok=True)
                _, of = R.score()
                with open(out, 'w', encoding='utf-8', newline='\n') as f:
                    json.dump({'stage': a[0], 'video': v, 'score': round(sc), 'of_points': of, 'verdict': verdict, 'gates': R.gates, 'weakest': weakest,
                               'criteria': {NAMES[k]: (None if c['skip'] else round(c['got'], 1)) for k, c in R.crit.items()}, 'facts': getattr(R, 'facts', None)}, f, ensure_ascii=False, indent=1)
        if '--shots' in a and getattr(R, 'shots', None):
            for s in R.shots:
                print(f"  {s['at']:6.1f} {s['seconds']:4.1f}s  {s['kind'].ljust(9)} v {s['v']:5.1f} % ({s.get('by', 'picture')})  {str(s.get('size', '')).ljust(7)}{str(s.get('angle', '')).ljust(5)}"
                      + (f" people {s['people']}" if 'people' in s else '') + (f" head {s['head_px']} px" if 'head_px' in s else '') + (' FACE' if s.get('face') else '')
                      + (f" pitch {s['pitch']}" if 'pitch' in s else '') + (f" travel {s['travel']} m" if s.get('travel') else '') + ('  ' + s['note'] if s.get('note') else ''))
        if '--log' in a and a[0] == 'plan':
            import datetime
            pk = next((r for r in plan['shots'] if r.get('tag') == 'peak'), None)
            cl.log_plan(v, datetime.date.today().isoformat(), sorted({r['seq'] for r in plan['shots'] if r.get('seq')}), f"{pk['cam']:.0f} at {pk['at']:.0f} s" if pk else '?', f'{round(sc)} {verdict}')
        return 0 if verdict == 'PASS' or verdict.startswith('MEASURED') else 1
    print(__doc__); return 2


if __name__ == '__main__':
    sys.exit(main())
