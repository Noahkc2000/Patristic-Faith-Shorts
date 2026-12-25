#!/usr/bin/env python3
"""FIRST CUT CHECK (top-tier upgrade, task 3, 2026-12-24): does the person the video opens on stay on screen through the
first cut, and how often does a cut throw away everyone the viewer was looking at?

WHY: a craft rule, not a finding. A viewer who has just met a face should not have to start again with a stranger at 2 s.
Our four curves do NOT separate on it (2026-12-24): of the people watching at 2 s, gone by 7 s: Prayer 18.6 % and Joseph
21.5 % (first cut kept the person), Forgive 20.6 % and Canon 24.0 % (first cut left them). Numbers: docs/what_holds_rules.md.
Until now the rule was only a box ticked by hand in the hook plan (`cut1_keeps_subject`).

IT READS THREE KINDS OF FILE and says which one it was given (the first two were added in the second pass, 2026-12-24,
so the check runs on the PLAN, where a wrong first cut costs nothing to fix; on the finished picture it costs hours):
  1 THE TYPED PLAN    docs/<video>/animatic.json       before the animatic tool has run. NAMES ONLY: it knows whom each
                                                       shot is ABOUT and who is listed in the scene, not who is in frame
  2 THE CAMERA PLAN   docs/<video>/shots*.json         the shot table the animatic tool writes, or one kept by hand: every
                                                       listed head is put through the shot's own camera
  3 THE PICTURE       out/qa/<Comp>_probe.json         the draft: the drawn heads and the recorded camera, frame by frame

  python tools/qa_firstcut.py docs/<video>/animatic.json
  python tools/qa_firstcut.py docs/<video>/shots.json
  python tools/qa_firstcut.py out/qa/<Comp>_probe.json [--plan docs/<video>/shots.json]
        for all three: [--words src/data/<name>_words.json] [--same santa=nick ...] [--subject-is-object] [--json out.json]
        (--json docs/<video>/firstcut_plan.json leaves the verdict line in a file: "verdict": "FIRST CUT ON THE PLAN: PASS")
  python tools/qa_firstcut.py --self-test

WHAT IT DOES
  1 finds the shots (probe: the camera jumps between two samples, a moving camera does not count; plan: the shots as listed)
  2 finds who is ON SCREEN in each shot. Probe: a stage person whose drawn head is really inside the frame. Shot table: a
        listed head that the shot's camera puts inside the frame, plus whoever the shot says it is about (`subject`).
        Typed plan: the names only.
  3 FIRST CUT: the people the eye is on at frame 0 (the declared subject, else the biggest heads) against the people on
        screen after the first cut.
        PASS        at least one of them is still there (it says whether the shot went closer or wider)
        FAIL        none of them is: the first cut left the opening's subject for somebody new
        NOT JUDGED  the cut goes to an insert or to a shot with no named person (his hand? his coat? another place?):
                    say whose it is with --same, or judge it by eye. Never counted as a pass.
        --same a=b says two names are one figure to the viewer (Santa and Nicholas in a match cut; Goliath and his coat).
        The tool then passes it and prints the claim, so a reviewer checks it by eye.
        So that it need not be typed every time, write it once: "same": ["santa=nick"] in docs/<video>/hook_plan.json, or in the
        plan file itself. It is read by itself (for a probe: from the folder of the --plan file).
        NOT SURE    (shot table) the shot after the cut SAYS it is about the opening's person, but the person's eye point is not
                    inside that shot's own camera, and the shot is not tagged as an insert. Never counted as a pass.
  4 EVERY CUT is sorted into three kinds: it KEEPS someone on screen; it RETURNS to people the viewer has met; or it
        brings only NEW people. New people are listed with the sentence being spoken (--words). WARN for new people
        inside the first 7 s, and for new people twice within 3 s (Forgive 16 to 20 s: a new street with three new
        people, then a new hall one second later, on a line that only set up a story: 8.6 points lost, 4.7 expected; 1 video).
  5 numbers to LOG beside the retention numbers: how many cuts keep, return, or bring new people.
  6 --plan (with a probe): when the PICTURE cannot answer (a 2D opening, an older probe with no camera, no cut found),
        the first cut is read from this shot table instead, and the last line says it came from the plan.
        When the plan cannot judge it either (its first cut goes to an insert), the last line says so: not a pass.

TIMES ON A PLAN: a shot table carries its own times. The typed plan gets them from its `from` phrases and the word
timings (src/data/<video>_words.json is found by itself). While the voice is not recorded (src/data/<video>_meta.json
says "estimated") the timings are scaled to 157 words a minute and the plan's pauses are added, as the animatic tool does.

HONEST LIMITS: a probe only knows people who stand on the 3D stage with a name (probe field `cams`). Seconds drawn only in
2D are reported as NOT MEASURED, never passed. A plan is not the picture: a PASS on the plan says the plan is right, not
that the draft followed it. A shot table is only as fresh as the last time it was written. On a shot table a head counts
as on screen when its eye point is inside the frame: a shoulder at the edge of an over-the-shoulder shot does not count.
The typed plan knows names, not frames: when the opening's person is only LISTED in the next shot it says NOT SURE.
The tool cannot tell whether two different drawings are one person to a viewer, or whether an OBJECT is the subject (a
stone, a jar): then give --subject-is-object and it reports the cuts only. A person who is given ANOTHER stage name in a
later shot (Nicholas: the father is `father`, `a5f`, `a6f`, `a11f`) looks like a new person: pass --same father=a5f, or
better, give one person one stage name in every shot. The rule it checks is a craft rule (see WHY). Exit 1 on FAIL."""
import argparse, json, math, os, re, sys

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass

POS_JUMP, AIM_JUMP, FOV_JUMP = 0.8, 1.0, 6.0     # metres / metres / degrees between two samples that make a cut
GROUP = 0.70                                     # heads at least this share of the biggest head are "the subject" together
HEAD_M = 0.8                                     # the drawn head is about 0.8 m tall in the world. Only RATIOS of it are used
SIZE_M = {'ECU': 1.3, 'XCU': 1.3, 'BCU': 1.6, 'CU': 1.9, 'MCU': 2.3, 'MS': 3.0, 'MFS': 3.4, 'MLS': 3.4, 'FS': 3.8, 'LS': 3.8,
          'WS': 6.0, 'EWS': 12.0, 'XWS': 12.0}   # picture height in metres per shot size (CU, MCU, MS, FS: the animatic's own numbers for this figure)
SRC = {'probe': 'THE PICTURE (a probe of the draft)', 'table': 'THE CAMERA PLAN (a shot table; nothing is drawn yet)',
       'names': 'THE TYPED PLAN (names only; no cameras yet)'}


def project(cam, p, W, H):
    px, py, pz = cam['pos']; tx, ty, tz = cam['target']
    f = [tx - px, ty - py, tz - pz]; n = math.sqrt(sum(v * v for v in f)) or 1.0; f = [v / n for v in f]
    r = [-f[2], 0.0, f[0]]; n = math.sqrt(sum(v * v for v in r)) or 1.0; r = [v / n for v in r]            # f x up, up = +Y
    u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    d = [p[0] - px, p[1] - py, p[2] - pz]
    z = sum(a * b for a, b in zip(d, f))
    if z <= 0.05: return None
    t = math.tan(math.radians(cam.get('fov', 40)) / 2.0)
    return (W / 2 + sum(a * b for a, b in zip(d, r)) / (z * t * W / H) * W / 2, H / 2 - sum(a * b for a, b in zip(d, u)) / (z * t) * H / 2, z)


# ---- 3 THE PICTURE: a probe of the draft ---------------------------------------------------------------------------------
def _heads(P, k):
    W, H = P.get('width', 1080), P.get('height', 1920); out = []
    for x in (P.get('frames') or {}).get(k, []):
        if x.get('part') != 'head' or x.get('op', 1) < 0.5: continue
        c = x['scr']['c']; hh = abs(x['scr']['b'][1] - x['scr']['t'][1])
        if 0 <= c[0] <= W and 0 <= c[1] <= H and hh > 8: out.append({'c': c, 'h': hh, 'used': False})
    return out

def _spots(P, k):
    """every named thing on the stage at sample k -> (id, where its head would be if it stood upright, body centre, body px)"""
    W, H = P.get('width', 1080), P.get('height', 1920); out = []
    for st in (P.get('cams') or {}).get(k) or []:
        cam = st.get('cam') or {}
        if 'pos' not in cam: continue
        for ch in st.get('chars', []):
            h = ch.get('h') or 1.75; x, y, z = ch['pos']
            top = project(cam, [x, y + h, z], W, H); foot = project(cam, [x, y, z], W, H); mid = project(cam, [x, y + 0.5 * h, z], W, H)
            if top and foot and mid: out.append((ch['id'], top, mid, abs(foot[1] - top[1])))
    return out

def person_ids(P):
    """the stage names that are PEOPLE: a drawn head sits where an upright head would be in a good share of their samples.
    (The stage list also holds fire, walls and props; they never have a head.)"""
    W, H = P.get('width', 1080), P.get('height', 1920); seen, hit = {}, {}
    for k in (P.get('cams') or {}):
        heads = _heads(P, k)
        for cid, top, mid, body in _spots(P, k):
            if not (0 <= mid[0] <= W and 0 <= mid[1] <= H): continue
            seen[cid] = seen.get(cid, 0) + 1
            if any(abs(hd['c'][0] - top[0]) <= 0.15 * hd['h'] + 30 and abs(hd['c'][1] - (top[1] + 0.33 * hd['h'])) <= 0.35 * hd['h'] + 20 for hd in heads): hit[cid] = hit.get(cid, 0) + 1
    return {c for c, n in seen.items() if hit.get(c, 0) >= 3 and hit.get(c, 0) >= 0.3 * n}

def people_on_screen(P, k, persons=None):
    """{stage id: head height in px} for the people whose drawn head is inside the frame at sample k; None = no stage data"""
    if not (P.get('cams') or {}).get(k): return None
    if persons is None:
        if '_persons' not in P: P['_persons'] = person_ids(P)
        persons = P['_persons']
    heads = _heads(P, k); cand = []
    for cid, top, mid, body in _spots(P, k):
        if cid not in persons: continue
        for i, hd in enumerate(heads):
            ex, ey = top[0], top[1] + 0.33 * hd['h']                       # an upright head; a falling or kneeling body is found by its centre
            strict = abs(hd['c'][0] - ex) <= 0.15 * hd['h'] + 30 and abs(hd['c'][1] - ey) <= 0.35 * hd['h'] + 20
            loose = math.hypot(hd['c'][0] - mid[0], hd['c'][1] - mid[1]) <= 0.6 * body + 0.5 * hd['h']
            if strict or loose: cand.append((math.hypot(hd['c'][0] - ex, hd['c'][1] - ey) + (0 if strict else 200), cid, i))
    out = {}
    for _, cid, i in sorted(cand):
        if cid in out or heads[i]['used']: continue
        heads[i]['used'] = True; out[cid] = heads[i]['h']
    return out


def shots(P):
    """[(first sample, last sample)] in frame numbers; a cut = the camera jumps, or stage data starts or stops"""
    cams = P.get('cams') or {}; ks = sorted((k for k in (P.get('frames') or {})), key=int)
    if not ks: ks = sorted(cams, key=int)
    out, start, prev = [], None, None
    def cam_of(k):
        s = cams.get(k)
        return (s[0].get('cam') if s and s[0].get('cam') and 'pos' in s[0]['cam'] else None)
    for k in ks:
        c = cam_of(k)
        if start is None: start = k
        else:
            pc = cam_of(prev); cut = (c is None) != (pc is None)
            if c and pc:
                dp = math.dist(c['pos'], pc['pos']); da = math.dist(c['target'], pc['target'])
                cut = dp > POS_JUMP or da > AIM_JUMP or abs(c.get('fov', 0) - pc.get('fov', 0)) > FOV_JUMP
            if cut: out.append((int(start), int(prev))); start = k
        prev = k
    if start is not None: out.append((int(start), int(prev)))
    return out


def seen_in(P, f0, f1, need=0.5):
    """people on screen in at least `need` of the samples from f0 to f1 -> ({id: median head height}, measured?)"""
    step = int(P.get('every', 3)); ks = [str(f) for f in range(f0, f1 + 1, step) if str(f) in (P.get('frames') or {}) or str(f) in (P.get('cams') or {})]
    got, n = {}, 0
    for k in ks:
        ppl = people_on_screen(P, k)
        if ppl is None: continue
        n += 1
        for i, h in ppl.items(): got.setdefault(i, []).append(h)
    if n == 0: return {}, False
    return {i: sorted(hs)[len(hs) // 2] for i, hs in got.items() if len(hs) >= need * n}, True


def probe_rows(P, cid=lambda i: i):
    fps = float(P.get('fps', 30)); rows = []
    for n, (a, b) in enumerate(shots(P)):
        head, ok1 = seen_in(P, a, min(b, a + int(1.0 * fps))); tail, ok2 = seen_in(P, max(a, b - int(0.5 * fps)), b)
        rows.append({'n': n + 1, 't': a / fps, 'head': {cid(i): h for i, h in head.items()}, 'tail': {cid(i): h for i, h in tail.items()}, 'measured': ok1 and ok2})
    return rows


# ---- 2 THE CAMERA PLAN: a shot table (docs/<video>/shots*.json) -----------------------------------------------------------
def _size_in_frame(cam, pt, W=1080, H=1920):
    """how tall a head at world point pt is drawn by this camera, in px; None when the point is outside the frame"""
    if not cam or 'pos' not in cam or 'target' not in cam or not pt: return None
    p = project(cam, pt, W, H)
    if not p or not (0 <= p[0] <= W and 0 <= p[1] <= H): return None
    return HEAD_M / (2.0 * p[2] * math.tan(math.radians(cam.get('fov', 40)) / 2.0)) * H

def _tags(s): return [str(x).lower() for x in (s.get('tags') or [])] + [str(s.get('kind') or '').lower()]

def table_rows(T, cid=lambda i: i):
    """one row a shot: who the START camera shows, who the END camera shows. Whoever the shot says it is ABOUT always counts
    as shown (an insert of his hand still shows him); his size is None when his head point is outside the frame."""
    rows = []
    for n, s in enumerate(T):
        cam0 = s.get('cam') or {}; cam1 = s.get('camEnd') or cam0
        about = cid(s['subject']) if s.get('subject') else None
        acts = [ac for ac in (s.get('actors') or []) if isinstance(ac, dict) and ac.get('id')]
        def who(cam):
            out = {}
            for ac in acts:
                px = _size_in_frame(cam, ac.get('head'))
                if px: out[cid(ac['id'])] = max(px, out.get(cid(ac['id'])) or 0)
            if about and about not in out: out[about] = None
            return out
        rows.append({'n': n + 1, 't': float(s['t0']) if s.get('t0') is not None else None, 'name': str(s.get('id') or ''), 'head': who(cam0), 'tail': who(cam1),
                     'measured': True, 'about': about, 'insert': 'insert' in _tags(s), 'listed': {cid(ac['id']) for ac in acts}})
    return rows


# ---- 1 THE TYPED PLAN: docs/<video>/animatic.json, names only -------------------------------------------------------------
def _norm(w): return re.sub(r'[^a-z0-9]', '', str(w).lower())

def animatic_rows(A, words=(), cid=lambda i: i):
    """one row a shot from the names alone. A time comes from `from`, read as the animatic tool reads it: seconds, or a
    phrase of the narration found after the shot before ("phrase#2" = the second time it is said from there, "phrase@+0.2"
    = that much later; a cut lands 0.02 s before its word). None when it cannot be found. The person whose eyes the camera
    is (`pov`) is not in the shot."""
    rows, after = [], 0.0; toks = [_norm(w[0]) for w in words]
    for n, s in enumerate(A.get('shots') or []):
        fr, t = s.get('from'), None
        if n == 0 and fr is None: t = 0.0
        elif isinstance(fr, (int, float)) and not isinstance(fr, bool): t = float(fr)
        elif isinstance(fr, str) and toks:
            m = re.match(r'^(.*?)(?:#(\d+))?(?:@([+-]?\d*\.?\d+))?$', fr)
            ph = [x for x in (_norm(x) for x in m.group(1).split()) if x]; nth = int(m.group(2) or 1)
            for i in range(len(toks) - len(ph) + 1):
                if ph and words[i][1] >= after - 0.001 and toks[i:i + len(ph)] == ph:
                    nth -= 1
                    if nth == 0: t = max(0.0, words[i][1] + (float(m.group(3)) if m.group(3) else -0.02)); break
        if t is not None: after = t
        about = cid(s['subject']) if s.get('subject') else None
        ac = s.get('actors') or {}
        ids = list(ac) if isinstance(ac, dict) else [(x.get('id') if isinstance(x, dict) else x) for x in ac]
        listed = {cid(i) for i in ids if isinstance(i, str) and i and i != s.get('pov')}
        s0 = str(s.get('size') or '').upper(); to = s.get('to') if isinstance(s.get('to'), dict) else {}; s1 = str(to.get('size') or s0).upper()
        px = lambda z: HEAD_M / SIZE_M[z] * 1920 if z in SIZE_M else None
        head = {i: None for i in listed}; tail = dict(head)
        if about: head[about] = px(s0); tail[about] = px(s1)
        rows.append({'n': n + 1, 't': t, 'name': str(s.get('id') or ''), 'head': head, 'tail': tail, 'measured': True, 'about': about, 'insert': 'insert' in _tags(s),
                     'listed': listed, 'ots': cid(s['ots']) if s.get('ots') else None, 'size': (s0, s1), 'from': fr})
    return rows


def plan_times(A, words, estimated):
    """the word timings as the animatic tool uses them: ESTIMATED timings (no recorded voice yet) are scaled to 157 words a
    minute, and the pauses the plan asks the narrator for are added. Recorded timings are left alone."""
    if not words or not estimated: return list(words)
    k = (len(words) / 157.0 * 60.0) / max(words[-1][2], 1e-6)
    words = [(w, s * k, e * k) for w, s, e in words]; toks = [_norm(w[0]) for w in words]
    for ps in ((A.get('pauses') or []) if isinstance(A, dict) else []):
        ph = [x for x in (_norm(x) for x in str(ps.get('after', '')).split()) if x]
        for i in range(len(toks) - len(ph) + 1):
            if ph and toks[i:i + len(ph)] == ph:
                last, add = i + len(ph) - 1, float(ps.get('add') or 0)
                words = [(w, s + add, e + add) if j > last else (w, s, e) for j, (w, s, e) in enumerate(words)]; break
    return words

def is_estimated(words_path):
    """tools/estimate_timings.py leaves src/data/<name>_meta.json with "estimated": true until a real voice is synced"""
    try: return bool(json.load(open(re.sub(r'_words\.json$', '_meta.json', words_path), encoding='utf-8')).get('estimated'))
    except Exception: return False


def sentence_at(words, t):
    if not words or t is None: return ''
    sents, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[.?!…]["”’)]*$', w[0]): sents.append(cur); cur = []
    if cur: sents.append(cur)
    for s in sents:                                                       # a cut in the breath before a line belongs to that line
        if s[0][1] - 0.15 <= t <= s[-1][2]: return ' '.join(w[0] for w in s)
    for s in sents:
        if s[0][1] - 0.15 <= t <= s[-1][2] + 0.4: return ' '.join(w[0] for w in s)
    return ''


def load_words(p):
    if not p: return []
    w = json.load(open(p, encoding='utf-8')); w = w if isinstance(w, list) else w.get('words', [])
    return [((x.get('word') or x.get('text') or '').strip(), float(x['start']), float(x['end'])) for x in w if 'start' in x]


# ---- the judgement, the same for all three kinds of file -------------------------------------------------------------------
def _when(r): return f"{r['t']:.2f} s" if r.get('t') is not None else f"shot {r['n']}"

def _subject(first):
    """who the eye is on in the opening shot: the declared subject, else the biggest heads together"""
    if first.get('about') and first['about'] in first['head']: return [first['about']]
    sized = {i: h for i, h in first['head'].items() if h}
    if not sized: return sorted(first['head'])
    big = max(sized.values()); return sorted(i for i, h in sized.items() if h >= GROUP * big)

def _judge(rows, words=(), same=(), subject_is_object=False, src='probe'):
    plan = src != 'probe'
    R = {'findings': [], 'cuts': [], 'shots': len(rows), 'source': src}
    def add(level, code, msg): R['findings'].append((level, code, msg))
    if len(rows) < 2:
        add('WARN', 'C0', 'the plan has fewer than two shots: there is no first cut to check' if plan else 'no cut was found in the probe: nothing to check'); return R
    if same: add('INFO', 'C6', 'DECLARED the same figure by the maker: ' + ', '.join(f'{a} = {b}' for a, b in same) + '. The tool believes it: check by eye that a first-time viewer sees ONE person each time')
    # ---- the first cut
    first, second = rows[0], rows[1]; w1 = _when(second); t1 = second.get('t')
    nm = f', "{second["name"]}"' if second.get('name') else ''
    if subject_is_object: add('INFO', 'C1', f'the subject of frame 0 is an object (said by the maker): the first cut at {w1} is not judged')
    elif not first['measured'] or not first['head']:
        add('WARN', 'C1', f'NOT MEASURED: shot 1 of the plan names nobody (no `subject`, no `actors`). Say who or what the eye is on at frame 0, then run this again. The first cut is at {w1}' if plan else
                          f'NOT MEASURED: no named person stands on the 3D stage in the first second (a 2D opening, or people outside `characters`). Judge the first cut at {w1} by eye')
    elif not second['measured']:
        add('WARN', 'C1', f'NOT MEASURED: the shot after the first cut ({w1}) has no stage data. Judge it by eye')
    else:
        subj = _subject(first); kept = [i for i in subj if i in second['head']]; about2 = second.get('about')
        if kept and src == 'names' and about2 and about2 not in subj:
            how = f"over {kept[0]}'s shoulder" if second.get('ots') in kept else f"{', '.join(kept)} is only listed in the scene"
            add('WARN', 'C1', f"NOT SURE: after the first cut ({w1}{nm}) the shot is ABOUT {about2} ({how}). Names cannot tell whether the face we opened on is still inside the frame. "
                              'Make the animatic, then run this check on its shot table (docs/<video>/shots.json)')
        elif kept and src == 'table' and not any(second['head'].get(i) for i in kept) and not second.get('insert'):
            add('WARN', 'C1', f"NOT SURE: after the first cut ({w1}{nm}) the plan SAYS the shot is about {', '.join(kept)}, but its own camera does not show their eyes. If a face was meant, the camera misses it: "
                              'aim it again. If the shot is a hand, a back or a thing held, tag it "insert" and this check takes the plan at its word')
        elif kept:
            k = kept[0]; h0, h1 = first['head'].get(k), second['head'].get(k); ratio = (h1 / h0) if h0 and h1 else None
            way = 'CLOSER' if ratio and ratio > 1.15 else 'WIDER' if ratio and ratio < 0.87 else 'to the same size'
            if not plan: add('PASS', 'C1', f"the first cut ({w1}) keeps {', '.join(kept)}: the shot goes {way} (head {h0:.0f} px, then {h1:.0f} px)")
            elif ratio is None and second.get('insert'): add('PASS', 'C1', f"the first cut ({w1}{nm}) goes to an insert the plan says is PART of {', '.join(kept)}. Check by eye that a first-time viewer sees whose it is")
            elif ratio is None: add('PASS', 'C1', f"the first cut ({w1}{nm}) keeps {', '.join(kept)} (the two sizes could not be compared: say closer or wider by eye)")
            elif src == 'names': add('PASS', 'C1', f"the first cut ({w1}{nm}) keeps {', '.join(kept)} as the subject: the shot goes {way} ({first['size'][1] or '?'}, then {second['size'][0] or '?'}). Names only: the cameras are not checked yet")
            else: add('PASS', 'C1', f"the first cut ({w1}{nm}) keeps {', '.join(kept)}: the shot goes {way} (the head is drawn {ratio:.2f} times as big)")
            if ratio and ratio < 0.87: add('WARN', 'C1b', 'the first cut goes WIDER on the subject: an opening should escalate (closer, or the same person doing the next thing)')
        elif not second['head'] or second.get('insert'):
            what = ', '.join(sorted(second['head'])); kind = 'an insert' if second.get('insert') else 'a shot'
            add('WARN', 'C1', f"NOT JUDGED: the first cut ({w1}{nm}) goes to {kind} that shows {what or 'no named person'}. If that is PART of {', '.join(subj)} (a hand, a coat, the thing held), the subject is kept: "
                              + (f"say so with --same {subj[0]}={sorted(second['head'])[0]}. " if what else 'judge it by eye. ') + 'If it is another thing or another place, the cut leaves the subject (the Forgive fault)')
        elif plan:
            add('FAIL', 'C1', f"the first cut ({w1}{nm}) LEAVES the opening's subject: shot 1 is about {', '.join(subj)}; after the cut the plan shows {', '.join(sorted(second['head']))}. "
                              'Keep the frame-0 person through the first cut (Forgive lost 16 points in two seconds here). On the plan this costs nothing to fix: change shot 2. '
                              'If the two are ONE figure to a viewer, say so: --same <first>=<second>')
        else:
            add('FAIL', 'C1', f"the first cut ({w1}) LEAVES the opening's subject: on frame 0 the eye is on {', '.join(subj)}; after the cut the screen shows {', '.join(sorted(second['head']))}. "
                              'Keep the frame-0 person through the first cut (Forgive lost 16 points in two seconds here). If the two are ONE figure to a viewer, say so: --same <first>=<second>')
    if src == 'table':
        for r in rows[:2]:
            if r.get('about') and r['about'] in r['listed'] and r['head'].get(r['about']) is None:
                add('INFO', 'C7', f"shot {r['n']} says it is about {r['about']}, but the eye point of {r['about']} is outside the frame of its own camera. Fine for a shot of a hand or of a thing held; if a face was meant, the camera misses it")
    # ---- every cut: KEEPS someone / RETURNS to people seen before / NEW people only
    known = set(first['head']) | set(first['tail']); off = set(first.get('listed') or ()); new = []
    for i in range(1, len(rows)):
        p, n = rows[i - 1], rows[i]; here = set(n['head']) | set(n['tail'])
        cut = {'t': round(n['t'], 2) if n.get('t') is not None else None, 'shot': n.get('name') or n['n']}
        if not (p['measured'] and n['measured']): cut['kind'] = 'not measured'
        elif not p['tail'] or not n['head']: cut['kind'] = 'to or from a shot with no named person'
        else:
            keep = sorted(set(p['tail']) & set(n['head']))
            kind = 'keeps' if keep else 'returns' if set(n['head']) & known else 'insert' if n.get('insert') else 'new'      # an insert of a thing is a detail, not a set of strangers
            cut.update(kind=kind, keeps=keep, before=sorted(p['tail']), after=sorted(n['head']), said=sentence_at(words, n.get('t')), off_before=sorted(set(n['head']) & (off - known)))
            if kind == 'new': new.append(cut)
        R['cuts'].append(cut); known |= here; off |= set(n.get('listed') or ())
    judged = [c for c in R['cuts'] if c['kind'] in ('keeps', 'returns', 'new')]
    R['new'] = new; R['keep_share'] = round(100.0 * sum(c['kind'] == 'keeps' for c in judged) / len(judged), 1) if judged else None
    R['measured_share'] = round(100.0 * sum(r['measured'] for r in rows) / len(rows), 1)
    for c in new:
        if c['t'] is not None and c['t'] <= 7.0 and not (t1 is not None and abs(c['t'] - t1) <= 0.02):
            add('WARN', 'C2', f"new people inside the first 7 s, at {c['t']:.2f} s: {', '.join(c['before'])} -> {', '.join(c['after'])}" + (f" on \"{c['said'][:70]}\"" if c['said'] else '')
                + (f" ({', '.join(c['off_before'])}: listed in an earlier shot, but outside its frame)" if c.get('off_before') else '')
                + '. If it is the same figure in another form, say so with --same; if not, ask whether the opening has earned a new face yet')
    for a, b in zip(new, new[1:]):
        if a['t'] is not None and b['t'] is not None and b['t'] - a['t'] <= 3.0:
            add('WARN', 'C3', f"new people twice within 3 s ({a['t']:.1f} s and {b['t']:.1f} s): the viewer is given two sets of strangers on one line" + (f". Said: \"{a['said'][:70]}\"" if a['said'] else '')
                + ' (Forgive 16 to 20 s lost 8.6 points this way where 4.7 were expected; 1 video, and Prayer held through one such jump)')
    if R['keep_share'] is not None:
        where = {'probe': 'cuts between shots with named people', 'table': 'planned cuts between shots with named people', 'names': 'planned cuts between shots with names (names only: "keep" means the two shots share a listed name)'}[src]
        ins = sum(c['kind'] == 'insert' for c in R['cuts'])
        add('INFO', 'C4', f"of {len(judged)} {where}: {sum(c['kind'] == 'keeps' for c in judged)} keep someone on screen ({R['keep_share']:.0f} %), "
                          f"{sum(c['kind'] == 'returns' for c in judged)} return to people seen before, {len(new)} bring only NEW people"
                          + (f" ({ins} more go to an insert of a thing and are not counted)" if ins else '') + ". LOG these beside the video's retention")
    if not plan and R['measured_share'] < 60: add('WARN', 'C5', f"only {R['measured_share']:.0f} % of the shots have stage data: the rest of the video was not measured")
    if plan and any(r.get('t') is None for r in rows):
        lost = [r for r in rows if r.get('t') is None]
        add('INFO', 'C8', f"{len(lost)} of {len(rows)} shots have no time (no word timings, or a `from` phrase that was not found in them after the shot before): "
                          + '; '.join(f"\"{r.get('name') or r['n']}\"" + (f" from \"{r['from']}\"" if r.get('from') else '') for r in lost[:4]) + (' ...' if len(lost) > 4 else '')
                          + '. They are named by shot, and the 7-second and 3-second warnings skip them. Give --words src/data/<name>_words.json, or correct the phrase')
    return R


def _canon(same):
    m = {b: a for a, b in same}
    return lambda i: m.get(i, i)

def analyse(P, words=(), same=(), subject_is_object=False):
    """a probe of the draft"""
    return _judge(probe_rows(P, _canon(same)), words, same, subject_is_object, 'probe')

def analyse_table(T, words=(), same=(), subject_is_object=False):
    """a shot table: a list of shots, or {"shots": [...]}"""
    return _judge(table_rows(T['shots'] if isinstance(T, dict) else T, _canon(same)), words, same, subject_is_object, 'table')

def analyse_animatic(A, words=(), same=(), subject_is_object=False):
    """the typed plan, names only"""
    return _judge(animatic_rows(A, words, _canon(same)), words, same, subject_is_object, 'names')

def kind_of(d):
    """'probe' | 'table' | 'names' | None, from the shape of the file"""
    if isinstance(d, dict) and ('frames' in d or 'cams' in d): return 'probe'
    sh = d.get('shots') if isinstance(d, dict) else d
    if isinstance(sh, list) and sh and all(isinstance(x, dict) for x in sh): return 'table' if 't0' in sh[0] else 'names'
    return None

def analyse_any(d, words=(), same=(), subject_is_object=False, plan=None, plan_file=''):
    """judge any of the three kinds of file. `plan` (a shot table or a typed plan) answers the first-cut question when
    `d` is a probe that could not."""
    k = kind_of(d)
    if k is None: raise SystemExit('not a probe, a shot table or an animatic plan: expected {"frames": ..}, a list of shots with "t0", or {"shots": [..]}')
    R = {'probe': analyse, 'table': analyse_table, 'names': analyse_animatic}[k](d, words, same, subject_is_object)
    if plan is not None and k == 'probe' and _c1(R) is None and not subject_is_object:
        pk = kind_of(plan)
        if pk in ('table', 'names'):
            R['plan'] = {'table': analyse_table, 'names': analyse_animatic}[pk](plan, words, same, subject_is_object); R['plan_file'] = plan_file
    return R


def _c1(R):
    lv = [f[0] for f in R['findings'] if f[1] == 'C1']
    return 'FAIL' if 'FAIL' in lv else 'PASS' if 'PASS' in lv else None

def final(R):
    """-> (the last line, the exit code)"""
    plan = R.get('source', 'probe') != 'probe'; v = _c1(R)
    if v: return f"FIRST CUT{' ON THE PLAN' if plan else ''}: {v}", (1 if v == 'FAIL' else 0)
    pv = _c1(R['plan']) if R.get('plan') else None
    if pv: return f"FIRST CUT: {pv} ON THE PLAN. The picture's own first cut was not measured: check by eye that the draft follows the plan", (1 if pv == 'FAIL' else 0)
    if plan: return 'FIRST CUT ON THE PLAN: NOT JUDGED (read the WARN lines)', 0
    if R.get('plan'): return 'FIRST CUT: NOT MEASURED in the picture, NOT JUDGED on the plan (read the WARN lines, then judge by eye)', 0
    return 'FIRST CUT: NOT MEASURED (judge by eye)', 0


def report(R, name):
    print(f"FIRST CUT CHECK · {name} · {R['shots']} shots")
    print(f"  read as {SRC[R.get('source', 'probe')]}")
    order = {'FAIL': 0, 'WARN': 1, 'PASS': 2, 'INFO': 3}
    for lvl, code, msg in sorted(R['findings'], key=lambda f: order[f[0]]): print(f'  {lvl:<4} {code:<3} {msg}')
    for c in R.get('new', []):
        at = f"{c['t']:6.2f} s" if c['t'] is not None else f"shot \"{c['shot']}\""
        print(f"         new people {at}  {', '.join(c['before'])} -> {', '.join(c['after'])}" + (f"   \"{c['said'][:80]}\"" if c.get('said') else '')
              + (f"   (off frame before: {', '.join(c['off_before'])})" if c.get('off_before') else ''))
    if R.get('new'): print('         (someone already seen under another name? say so: --same <known name>=<this name>)')
    if R.get('plan'):
        print(f"  the same question, asked of the plan ({R.get('plan_file') or 'a plan'}; read as {SRC[R['plan']['source']]}):")
        for lvl, code, msg in sorted(R['plan']['findings'], key=lambda f: order[f[0]]):
            if code in ('C0', 'C1', 'C1b', 'C6', 'C7'): print(f'  {lvl:<4} P{code[1:]:<2} {msg}')
    line, code = final(R)
    print('  ' + line)
    return code


# ---- self-test: probes and plans made by hand ------------------------------------------------------------------------------
def fake_probe(shot_list, fps=30, every=3):
    """shot_list: [(seconds, cam_x, [(id, x, head_px)] or None for a 2D shot)]: a camera looking down +z at people 4 m away"""
    P = {'fps': fps, 'width': 1080, 'height': 1920, 'every': every, 'frames': {}, 'cams': {}}; f = 0
    for secs, cx, people in shot_list:
        for _ in range(int(secs * fps / every)):
            k = str(f)
            if people is None: P['frames'][k] = [{'part': 'head', 'op': 1, 'scr': {'c': [540, 800], 't': [540, 650], 'b': [540, 950]}}]
            else:
                cam = {'pos': [cx, 1.4, -4.0], 'target': [cx, 1.4, 0.0], 'fov': 40}; chars, parts = [], []
                for pid, x, hp in people:
                    chars.append({'id': pid, 'pos': [x, 0, 0], 'h': 1.75}); m = project(cam, [x, 0.82 * 1.75, 0], 1080, 1920)
                    parts.append({'part': 'head', 'op': 1, 'scr': {'c': [m[0], m[1] - 20], 't': [m[0], m[1] - 20 - hp / 2], 'b': [m[0], m[1] - 20 + hp / 2]}})
                P['cams'][k] = [{'cam': cam, 'chars': chars + [{'id': 'wall', 'pos': [0.3, 0, 2], 'h': 1.75}]}]; P['frames'][k] = parts
            f += every
    return P

def fake_table(shot_list):
    """shot_list: [(t0, t1, cam_x, metres back, [(id, x) or (id, x, z)], subject or None, tags)]: the camera stands `metres
    back` in front of x = cam_x at eye height and looks straight at the wall of heads (at 4 m the frame is 1.2 m wide)"""
    return [{'id': f'{i + 1:02d} shot', 't0': t0, 't1': t1, 'scene': 'set', 'cam': {'pos': [cx, 1.5, d], 'target': [cx, 1.5, 0.0], 'fov': 30},
             'actors': [{'id': p[0], 'head': [p[1], 1.5, p[2] if len(p) > 2 else 0.0]} for p in people], **({'subject': subj} if subj else {}), 'tags': list(tags)}
            for i, (t0, t1, cx, d, people, subj, tags) in enumerate(shot_list)]

def self_test():
    n_ok, bad = 0, []
    def ok(c, what):
        nonlocal n_ok
        if c: n_ok += 1
        else: bad.append(what)
    lv = lambda R, code: [f[0] for f in R['findings'] if f[1] == code]
    msg = lambda R, code: ' '.join(f[2] for f in R['findings'] if f[1] == code)
    # ---- the picture (a probe)
    A = analyse(fake_probe([(2.2, 0.0, [('joseph', 0.0, 300)]), (3.0, 5.0, [('joseph', 5.0, 520)]), (3.0, 12.0, [('joseph', 12.0, 300), ('mary', 12.4, 280)])]))
    ok(lv(A, 'C1') == ['PASS'] and 'CLOSER' in A['findings'][0][2], 'the same person, closer, after the first cut passes and is called closer')
    ok(A['keep_share'] == 100.0 and not A['new'], 'every cut keeps a person: 100 %, no cut to new people')
    B = analyse(fake_probe([(3.0, 0.0, [('christ', 0.0, 500)]), (2.0, 5.0, [('servant', 5.0, 420)]), (2.0, 12.0, [('king', 12.0, 400)])]))
    ok(lv(B, 'C1') == ['FAIL'], 'a first cut from Christ to a stranger fails (the Forgive fault)')
    ok(len(B['new']) == 2 and lv(B, 'C3') == ['WARN'] and B['keep_share'] == 0.0, 'new people twice within 3 s are warned about and the share is 0 %')
    C = analyse(fake_probe([(3.0, 0.0, [('santa', 0.0, 500)]), (2.0, 5.0, [('nick', 5.0, 420)])]), same=[('santa', 'nick')])
    ok(lv(C, 'C1') == ['PASS'] and lv(C, 'C6') == ['INFO'], 'two names declared as one figure pass, and the claim is printed')
    D = analyse(fake_probe([(2.5, 0.0, [('a', -0.4, 300), ('b', 0.0, 320), ('c', 0.4, 290), ('king', 0.2, 60)]), (2.5, 6.0, [('c', 6.0, 500)])]))
    ok(lv(D, 'C1') == ['PASS'], 'a group on frame 0: one of the group after the cut is enough')
    D2 = analyse(fake_probe([(2.5, 0.0, [('a', -0.4, 300), ('b', 0.0, 320), ('king', 0.3, 60)]), (2.5, 6.0, [('king', 6.0, 500)])]))
    ok(lv(D2, 'C1') == ['FAIL'], 'a small far figure on frame 0 is not the subject: cutting to him alone fails')
    E = analyse(fake_probe([(2.5, 0.0, None), (2.5, 6.0, [('c', 6.0, 500)])]))
    ok(lv(E, 'C1') == ['WARN'] and 'NOT MEASURED' in E['findings'][0][2], 'a 2D opening is reported as not measured, never passed')
    F = analyse(fake_probe([(4.0, 0.0, [('a', 0.0, 300)])]))
    ok(lv(F, 'C0') == ['WARN'], 'a probe with no cut says so')
    G = analyse(fake_probe([(2.2, 0.0, [('joseph', 0.0, 500)]), (3.0, 5.0, [('joseph', 5.0, 250)])]))
    ok(lv(G, 'C1b') == ['WARN'], 'a first cut that goes wider on the subject is warned about')
    Pm = fake_probe([(3.0, 0.0, [('a', 0.0, 300)])]); ks = sorted(Pm['cams'], key=int)
    for i, k in enumerate(ks): Pm['cams'][k][0]['cam']['pos'][0] = 0.02 * i; Pm['cams'][k][0]['cam']['target'][0] = 0.02 * i     # a slow truck
    ok(len(shots(Pm)) == 1, 'a moving camera is not a cut')
    W = [('Jesus', 0.1, 0.4), ('told', 0.45, 0.7), ('this', 0.72, 0.9), ('story.', 0.92, 1.4), ('A', 1.9, 2.0), ('king.', 2.05, 2.6)]
    ok(sentence_at(W, 1.0) == 'Jesus told this story.' and sentence_at(W, 2.3) == 'A king.', 'the sentence at a cut is found from the word timings')
    ok(sentence_at(W, 1.8) == 'A king.' and sentence_at(W, 1.6) == 'Jesus told this story.', 'a cut in the breath just before a line belongs to that line; a cut just after a line belongs to the line that ended')
    H = analyse(fake_probe([(2.0, 0.0, [('a', 0.0, 300)]), (2.0, 5.0, [('a', 5.0, 400)]), (1.5, 11.0, [('z', 11.0, 400)])]))
    ok(lv(H, 'C1') == ['PASS'] and lv(H, 'C2') == ['WARN'], 'new people at 4 s are warned about even when the first cut passed')
    I = analyse(fake_probe([(2.0, 0.0, [('nick', 0.0, 400)]), (2.0, 5.0, [('nick', 5.0, 500), ('father', 5.5, 480)]), (2.0, 11.0, [('father', 11.0, 500)]), (2.0, 17.0, [('nick', 17.0, 500)]), (2.0, 23.0, [('father', 23.0, 500)])]))
    ok([c['kind'] for c in I['cuts']] == ['keeps', 'keeps', 'returns', 'returns'] and not I['new'] and not lv(I, 'C3'), 'a conversation cut back and forth returns to known people: no warning')
    Pf = fake_probe([(2.0, 0.0, [('abed', 0.0, 300)]), (2.0, 5.0, [('abed', 5.0, 300)])])
    for k in sorted(Pf['frames'], key=int)[20:]:                                       # after the cut he falls: the head is drawn far below where an upright head would be
        hd = Pf['frames'][k][0]['scr']
        for key in ('c', 't', 'b'): hd[key][1] += 260; hd[key][0] -= 120
    ok(lv(analyse(Pf), 'C1') == ['PASS'], 'a falling man, his head off its upright place, is still found after the cut')
    ok('wall' not in person_ids(fake_probe([(3.0, 0.0, [('a', 0.0, 300)])])), 'a prop on the stage list is never taken for a person')
    Pn = fake_probe([(2.0, 0.0, [('a', 0.0, 400)]), (2.0, 5.0, [('a', 9.0, 400)])])     # after the cut the stage has a camera but nobody in frame (an insert of a thing)
    for k in sorted(Pn['frames'], key=int)[20:]: Pn['frames'][k] = []
    N = analyse(Pn)
    ok(lv(N, 'C1') == ['WARN'] and 'NOT JUDGED' in msg(N, 'C1') and final(N) == ('FIRST CUT: NOT MEASURED (judge by eye)', 0), 'a cut to a shot with nobody on screen is not judged: neither a pass nor a fail')
    # ---- the camera plan (a shot table)
    T1 = fake_table([(0, 2.0, 0.0, 4.0, [('santa', 0.0)], 'santa', ['hook']), (2.0, 5.0, 0.0, 2.6, [('santa', 0.0)], 'santa', [])])
    R = analyse_table(T1)
    ok(lv(R, 'C1') == ['PASS'] and 'CLOSER' in msg(R, 'C1') and final(R) == ('FIRST CUT ON THE PLAN: PASS', 0), 'shot table: the same person, nearer, passes on the plan and is called closer')
    T2 = fake_table([(0, 3.0, 0.0, 4.0, [('christ', 0.0)], 'christ', []), (3.0, 5.0, 8.0, 4.0, [('christ', 0.0), ('servant', 8.0)], 'servant', [])])
    R = analyse_table(T2)
    ok(lv(R, 'C1') == ['FAIL'] and final(R)[1] == 1 and 'costs nothing' in msg(R, 'C1'), 'shot table: a cut to a stranger fails, and a head that is listed but outside the frame is not "kept"')
    T3 = fake_table([(0, 1.8, 6.0, 4.0, [('goliath', 6.0)], 'goliath', []), (1.8, 4.2, 6.0, 1.2, [('coat', 6.0)], 'coat', ['insert'])])
    R = analyse_table(T3)
    ok(lv(R, 'C1') == ['WARN'] and 'NOT JUDGED' in msg(R, 'C1') and '--same goliath=coat' in msg(R, 'C1') and final(R) == ('FIRST CUT ON THE PLAN: NOT JUDGED (read the WARN lines)', 0), 'shot table: a first cut to an insert is not judged, and the way to say whose it is is printed')
    R = analyse_table(T3, same=[('goliath', 'coat')])
    ok(lv(R, 'C1') == ['PASS'] and lv(R, 'C6') == ['INFO'], 'shot table: the insert declared part of the same figure passes, and the claim is printed')
    lion = [('daniel', 0.0), ('lion', 0.2, 2.0)]                                         # the lion is nearer the camera: its head is drawn twice as big
    R = analyse_table(fake_table([(0, 2.5, 0.0, 4.0, lion, 'daniel', []), (2.5, 5.0, 6.0, 4.0, [('lion', 6.0)], 'lion', [])]))
    ok(lv(R, 'C1') == ['FAIL'], 'shot table: the DECLARED subject wins over a bigger head; leaving him fails')
    R = analyse_table(fake_table([(0, 2.5, 0.0, 4.0, lion, None, []), (2.5, 5.0, 6.0, 4.0, [('lion', 6.0)], None, [])]))
    ok(lv(R, 'C1') == ['PASS'], 'shot table: with no declared subject the biggest head is the subject')
    ok(kind_of(T1) == 'table' and kind_of({'shots': T1}) == 'table' and lv(analyse_any({'shots': T1}), 'C1') == ['PASS'], 'a shot table is known as a list and inside {"shots": [...]}')
    T7 = fake_table([(0, 2, 0, 4, [('nick', 0)], 'nick', []), (2, 4, 0.2, 4, [('nick', 0), ('father', 0.4)], None, []), (4, 6, 0.4, 2.6, [('father', 0.4)], 'father', []),
                     (6, 6.5, 20, 4, [('stranger', 20)], 'stranger', []), (6.5, 9, 0, 4, [('nick', 0)], 'nick', []), (9, 11, 50, 4, [], None, ['insert'])])
    R = analyse_table(T7)
    ok([c['kind'] for c in R['cuts']] == ['keeps', 'keeps', 'new', 'returns', 'to or from a shot with no named person'] and lv(R, 'C2') == ['WARN'] and R['keep_share'] == 50.0,
       'shot table: every planned cut is sorted (keeps, returns, new), new people at 6 s are warned about, a shot with no names is set aside')
    T8 = fake_table([(0, 2, 0, 4, [('david', 0), ('saul', 9)], 'david', []), (2, 4, 30, 1.0, [('stones', 30)], 'stones', ['insert']), (4, 6, 0, 4, [('david', 0)], 'david', []), (6, 8, 9, 4, [('saul', 9)], 'saul', [])])
    R = analyse_table(T8)
    ok([c['kind'] for c in R['cuts']] == ['insert', 'returns', 'new'] and len(R['new']) == 1 and R['new'][0]['off_before'] == ['saul'] and 'not counted' in msg(R, 'C4'),
       'shot table: a cut to an insert of a thing is not "new people"; a person who was listed off frame before is named as such')
    R = analyse_table(fake_table([(0, 2, 0, 4, [], None, []), (2, 4, 0, 4, [('a', 0)], 'a', [])]))
    ok(lv(R, 'C1') == ['WARN'] and 'names nobody' in msg(R, 'C1'), 'shot table: an opening shot that names nobody is not measured, and says what to add')
    R = analyse_table(fake_table([(0, 2, 5.0, 4.0, [('santa', 0.0)], 'santa', []), (2, 4, 0, 4, [('santa', 0)], 'santa', [])]))
    ok(lv(R, 'C7') == ['INFO'] and lv(R, 'C1') == ['PASS'], 'shot table: a shot about someone whose head is outside its own camera is pointed out')
    # ---- the typed plan (names only)
    sh = lambda i, subj, size, people, **kw: {'id': i, 'subject': subj, 'size': size, 'actors': {p: [0, 0, 0] for p in people}, 'shows': '..', **kw}
    A1 = {'video': 'x', 'shots': [sh('pov shore', 'jesus', 'MCU', ['jesus', 'son'], pov='son'), {**sh('the answer', 'jesus', 'CU', ['jesus', 'son'], ots='son'), 'from': 2.5}]}
    R = analyse_animatic(A1)
    ok(kind_of(A1) == 'names' and lv(R, 'C1') == ['PASS'] and 'CLOSER' in msg(R, 'C1') and 'MCU, then CU' in msg(R, 'C1') and R['cuts'][0]['t'] == 2.5,
       'typed plan: the same declared subject in both shots passes; the sizes say closer; a `from` in seconds is the time of the cut')
    A2 = {'shots': [sh('a', 'christ', 'MS', ['christ']), {**sh('b', 'servant', 'MS', ['servant', 'king']), 'from': 3.0}]}
    R = analyse_animatic(A2)
    ok(lv(R, 'C1') == ['FAIL'] and final(R)[1] == 1, 'typed plan: a first cut to a shot that does not even list the opening person fails')
    A3 = {'shots': [sh('a', 'jesus', 'MCU', ['jesus', 'son']), {**sh('b', 'son', 'CU', ['jesus', 'son'], ots='jesus'), 'from': 3.0}]}
    R = analyse_animatic(A3)
    ok(lv(R, 'C1') == ['WARN'] and 'NOT SURE' in msg(R, 'C1') and "over jesus's shoulder" in msg(R, 'C1') and final(R)[1] == 0 and _c1(R) is None,
       'typed plan: the opening person only listed in a shot about someone else is NOT SURE, never a pass')
    A4 = {'shots': [{'id': 'a', 'size': 'MCU', 'pov': 'son', 'actors': {'jesus': [0, 0, 0], 'son': [0, 4, 180]}}, {'id': 'b', 'from': 2.0, 'size': 'CU', 'actors': {'son': [0, 4, 180]}}]}
    ok(lv(analyse_animatic(A4), 'C1') == ['FAIL'], 'typed plan: the person whose eyes the camera is (pov) is not in the shot, so cutting to him alone leaves the subject')
    Ww = [('Santa', 0.1, 0.4), ('comes', 0.45, 0.7), ('at', 0.72, 0.8), ('night.', 0.82, 1.3), ('Why?', 2.0, 2.4), ('A', 3.0, 3.1), ('real', 3.1, 3.4), ('man.', 3.4, 3.9)]
    A5 = {'shots': [sh('a', 'santa', 'MCU', ['santa']), {**sh('b', 'santa', 'CU', ['santa']), 'from': 'Why'}, {**sh('c', 'nicholas', 'CU', ['nicholas']), 'from': 'A real'}]}
    R = analyse_animatic(A5, Ww)
    ok([c['t'] for c in R['cuts']] == [1.98, 2.98] and lv(R, 'C2') == ['WARN'] and 'A real man.' in msg(R, 'C2'), 'typed plan: a `from` phrase is timed from the word timings (the cut lands 0.02 s before its word), and a new face at 3 s is warned about with its sentence')
    Wr = [('First', 0.5, 0.8), ('me.', 0.85, 1.2), ('First', 2.0, 2.3), ('You.', 2.35, 2.8), ('First', 4.0, 4.3), ('God.', 4.35, 4.9)]
    A6 = {'shots': [sh('a', 'son', 'MS', ['son']), {**sh('b', 'son', 'CU', ['son']), 'from': 'First#2'}, {**sh('c', 'son', 'MS', ['son']), 'from': 'First#2@+0.2'}, {**sh('d', 'son', 'CU', ['son']), 'from': 'nowhere'}]}
    R = analyse_animatic(A6, Wr)
    ok([c['t'] for c in R['cuts']] == [1.98, 4.2, None] and 'from "nowhere"' in msg(R, 'C8'), 'typed plan: "phrase#2" is the second time it is said from the shot before, "@+0.2" is that much later; a phrase that is not said is named')
    R = analyse_animatic(A5)
    ok(lv(R, 'C1') == ['PASS'] and lv(R, 'C8') == ['INFO'] and 'shot 2' in msg(R, 'C1') and not lv(R, 'C2'), 'typed plan: with no word timings the first cut is still judged and named by shot; the timed warnings are skipped and it says so')
    Ws = plan_times({'pauses': [{'after': 'at night', 'add': 0.5}]}, Ww, True)
    ok(abs(Ws[-1][2] - (8 / 157.0 * 60.0 + 0.5)) < 1e-6 and abs(Ws[3][2] - 1.3 * (8 / 157.0 * 60.0) / 3.9) < 1e-6 and plan_times({}, Ww, False) == Ww,
       'estimated word timings are scaled to 157 words a minute and the asked-for pause is added after its phrase; recorded timings are left alone')
    # ---- a probe that cannot answer, helped by the plan
    P2d = fake_probe([(2.5, 0.0, None), (2.5, 6.0, [('c', 6.0, 500)])])
    R = analyse_any(P2d, plan=T1, plan_file='shots.json')
    ok(_c1(R) is None and final(R)[1] == 0 and final(R)[0].startswith('FIRST CUT: PASS ON THE PLAN'), 'a 2D opening in the probe is answered from the plan, and the last line says it came from the plan')
    R = analyse_any(P2d, plan=T2, plan_file='shots.json')
    ok(final(R)[1] == 1 and final(R)[0].startswith('FIRST CUT: FAIL ON THE PLAN'), 'a 2D opening whose plan leaves the subject fails')
    R = analyse_any(P2d, plan=T3, plan_file='shots.json')
    ok(final(R) == ('FIRST CUT: NOT MEASURED in the picture, NOT JUDGED on the plan (read the WARN lines, then judge by eye)', 0),
       'a 2D opening whose plan cuts to an insert: the last line says that NEITHER could answer, and it is not a pass')
    R = analyse_any(P2d, plan=T3, same=[('goliath', 'coat')], plan_file='shots.json')
    ok(final(R)[0].startswith('FIRST CUT: PASS ON THE PLAN') and final(R)[1] == 0, 'the same, once the insert is declared part of the figure: answered from the plan')
    R = analyse_any(fake_probe([(2.2, 0.0, [('joseph', 0.0, 300)]), (3.0, 5.0, [('joseph', 5.0, 520)])]), plan=T2)
    ok('plan' not in R and final(R) == ('FIRST CUT: PASS', 0), 'when the picture answers, the plan is not asked: the picture wins')
    # 2026-12-24, round 3
    R = analyse_table(fake_table([(0, 2, 0, 4, [('joseph', 0)], 'joseph', []), (2, 4, 30, 1.0, [('joseph', 0)], 'joseph', ['insert'])]))
    ok(lv(R, 'C1') == ['PASS'] and 'PART of joseph' in msg(R, 'C1'), 'shot table: an insert the plan says is his (tag insert, subject joseph) needs no --same')
    R = analyse_table(fake_table([(0, 2, 0, 4, [('joseph', 0)], 'joseph', []), (2, 4, 30, 4, [('joseph', 0), ('mary', 30)], 'joseph', [])]))
    ok(lv(R, 'C1') == ['WARN'] and 'NOT SURE' in msg(R, 'C1'), 'shot table: the plan names joseph but only mary is in frame: not a pass')
    import tempfile
    with tempfile.TemporaryDirectory() as td:
        json.dump({'same': ['goliath=coat', 'goliath=coat']}, open(os.path.join(td, 'hook_plan.json'), 'w'))
        ds = declared_same(td, {'same': ['a=b']}, None)
        ok(ds == [('a', 'b'), ('goliath', 'coat')], 'pairs written in the plan and in hook_plan.json beside it are read, once each')
        ok(final(analyse_table(T3, same=declared_same(td)))[0] == 'FIRST CUT ON THE PLAN: PASS', 'and they answer the insert question without --same')
        ok(declared_same(os.path.join(td, 'none')) == [] and declared_same('') == [], 'no file: no pairs')
    try: _pairs(['santa']); ok(False, 'a pair without = is refused')
    except SystemExit: ok(True, 'a pair without = is refused')
    for b in bad: print('FAIL  ' + b)
    print(f'FIRST CUT CHECK: {"FAIL" if bad else "PASS"}  {n_ok + len(bad)} checks, {len(bad)} failed'); sys.exit(1 if bad else 0)


def _pairs(items):
    out = []
    for s in items or ():
        a, eq, b = str(s).partition('=')
        if not eq or not a.strip() or not b.strip(): raise SystemExit(f'"same" must look like santa=nick, not: {s}')
        out.append((a.strip(), b.strip()))
    return out

def declared_same(folder, *docs):
    """the pairs written down once: "same": ["santa=nick"] in the plan itself, or in hook_plan.json beside it"""
    got = []
    for d in docs:
        if isinstance(d, dict) and isinstance(d.get('same'), list): got += _pairs(d['same'])
    hp = os.path.join(folder, 'hook_plan.json') if folder else ''
    if hp and os.path.exists(hp):
        try: h = json.load(open(hp, encoding='utf-8'))
        except Exception: h = {}
        if isinstance(h, dict) and isinstance(h.get('same'), list): got += _pairs(h['same'])
    return list(dict.fromkeys(got))

def _auto_words(path, d):
    """the word timings that belong to a plan file, when they exist: src/data/<video>_words.json"""
    v = (d.get('video') if isinstance(d, dict) else None) or os.path.basename(os.path.dirname(os.path.abspath(path)))
    p = os.path.join('src', 'data', f'{v}_words.json')
    return p if v and os.path.exists(p) else None

def main():
    if '--self-test' in sys.argv: self_test()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('file', help='a typed plan (animatic.json), a shot table (shots*.json) or a probe (out/qa/<Comp>_probe.json)')
    ap.add_argument('--words'); ap.add_argument('--same', action='append', default=[]); ap.add_argument('--json')
    ap.add_argument('--plan', help='with a probe: a shot table or typed plan that answers when the picture cannot')
    ap.add_argument('--subject-is-object', action='store_true')
    a = ap.parse_args()
    d = json.load(open(a.file, encoding='utf-8')); k = kind_of(d)
    wpath = a.words or (_auto_words(a.file, d) if k in ('table', 'names') else None)
    plan = json.load(open(a.plan, encoding='utf-8')) if a.plan else None
    words, est = load_words(wpath), False
    if wpath and (k in ('table', 'names') or plan is not None) and is_estimated(wpath):          # a plan made before the voice exists runs on scaled timings
        src_plan = d if k == 'names' else None
        if src_plan is None:
            sib = os.path.join(os.path.dirname(os.path.abspath(a.file if k == 'table' else a.plan)), 'animatic.json')
            try: src_plan = json.load(open(sib, encoding='utf-8'))
            except Exception: src_plan = {}
        words, est = plan_times(src_plan, words, True), True
    folder = os.path.dirname(os.path.abspath(a.file)) if k in ('table', 'names') else os.path.dirname(os.path.abspath(a.plan)) if a.plan else ''
    R = analyse_any(d, words, list(dict.fromkeys(_pairs(a.same) + declared_same(folder, d, plan))), a.subject_is_object, plan, a.plan or '')
    name = (d.get('comp') if isinstance(d, dict) else None) or (f"{d.get('video')} {d.get('version', '')}".strip() if isinstance(d, dict) and d.get('video') else None) or a.file.replace('\\', '/')
    code = report(R, name)
    if wpath and (est or not a.words): print(f'  (word timings: {wpath.replace(os.sep, "/")}' + ('; ESTIMATED, no voice yet: scaled to 157 words a minute as the animatic tool does' if est else '') + ')')
    if a.json:                                             # the verdict line is in the file, so a checklist can find it
        R = {'verdict': final(R)[0], 'file': a.file.replace('\\', '/'), 'plan_file': (a.plan or '').replace('\\', '/'), **{k: v for k, v in R.items() if k != 'plan_file'}}
        json.dump(R, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1, default=lambda o: sorted(o) if isinstance(o, set) else str(o))
    sys.exit(code)


if __name__ == '__main__':
    main()
