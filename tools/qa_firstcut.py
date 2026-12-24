#!/usr/bin/env python3
"""FIRST CUT CHECK (top-tier upgrade, task 3, 2026-12-24): does the person the video opens on stay on screen through the
first cut, and how often does a cut throw away everyone the viewer was looking at?

WHY: it is the best supported opening finding in our own numbers. Forgive v10 cut at 3 s from Jesus on the cross to a
stranger and lost 16 points in two seconds; Joseph kept Joseph and lost nothing unusual (2 videos: a direction, not a law).
Until now the rule was only a box ticked by hand in the hook plan (`cut1_keeps_subject`). This reads it off the finished
PICTURE: the probe run already records the camera and who stands on the 3D stage in every frame.

  python tools/qa_firstcut.py out/qa/<Comp>_probe.json [--words src/data/<name>_words.json] [--same santa=nick ...]
        [--json out.json]
  python tools/qa_firstcut.py --self-test

WHAT IT DOES
  1 finds the cuts (the camera jumps between two samples; a moving camera does not count)
  2 finds who is ON SCREEN in every sample: a stage person whose drawn head is really inside the frame
  3 FIRST CUT: the people the eye is on at frame 0 (the biggest heads) against the people on screen after the first cut.
        PASS  at least one of them is still there (it says whether the shot went closer or wider)
        FAIL  none of them is: the first cut left the opening's subject for somebody new
        --same a=b says two stage names are one figure to the viewer (Santa and Nicholas in a match cut). The tool then
        passes it and prints the claim, so a reviewer checks it by eye.
  4 EVERY CUT is sorted into three kinds: it KEEPS someone on screen; it RETURNS to people the viewer has met; or it
        brings only NEW people. New people are listed with the sentence being spoken (--words). WARN for new people
        inside the first 7 s, and for new people twice within 3 s (Forgive 16 to 20 s: a new street with three new
        people, then a new hall one second later, on a line that only set up a story: 9 points lost; 1 video).
  5 numbers to LOG beside the retention numbers: how many cuts keep, return, or bring new people.

HONEST LIMITS: it only knows people who stand on the 3D stage with a name (probe field `cams`). Seconds drawn only in 2D
are reported as NOT MEASURED, never passed. It cannot tell whether two different drawings are one person to a viewer, or
whether an OBJECT is the subject (a stone, a jar): then give --subject-is-object and it reports the cuts only. A person
who is given ANOTHER stage name in a later shot (Nicholas: the father is `father`, `a5f`, `a6f`, `a11f`) looks like a new
person: pass --same father=a5f, or better, give one person one stage name in every shot. The rule it checks rests on two
videos. Exit 1 on FAIL."""
import argparse, json, math, os, re, sys

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass

POS_JUMP, AIM_JUMP, FOV_JUMP = 0.8, 1.0, 6.0     # metres / metres / degrees between two samples that make a cut
GROUP = 0.70                                     # heads at least this share of the biggest head are "the subject" together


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


def sentence_at(words, t):
    if not words: return ''
    sents, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[.?!…]["”’)]*$', w[0]): sents.append(cur); cur = []
    if cur: sents.append(cur)
    for s in sents:
        if s[0][1] - 0.15 <= t <= s[-1][2] + 0.4: return ' '.join(w[0] for w in s)
    return ''


def load_words(p):
    if not p: return []
    w = json.load(open(p, encoding='utf-8')); w = w if isinstance(w, list) else w.get('words', [])
    return [((x.get('word') or x.get('text') or '').strip(), float(x['start']), float(x['end'])) for x in w if 'start' in x]


def analyse(P, words=(), same=(), subject_is_object=False):
    fps = float(P.get('fps', 30)); S = shots(P); canon = {}
    for a, b in same: canon[b] = a
    cid = lambda i: canon.get(i, i)
    R = {'findings': [], 'cuts': [], 'shots': len(S)}
    def add(level, code, msg): R['findings'].append((level, code, msg))
    if len(S) < 2: add('WARN', 'C0', 'no cut was found in the probe: nothing to check'); return R
    if same: add('INFO', 'C6', 'DECLARED the same figure by the maker: ' + ', '.join(f'{a} = {b}' for a, b in same) + '. The tool believes it: check by eye that a first-time viewer sees ONE person each time')
    rows = []
    for (a, b) in S:
        head, ok1 = seen_in(P, a, min(b, a + int(1.0 * fps))); tail, ok2 = seen_in(P, max(a, b - int(0.5 * fps)), b)
        rows.append({'a': a, 'b': b, 'head': {cid(i): h for i, h in head.items()}, 'tail': {cid(i): h for i, h in tail.items()}, 'measured': ok1 and ok2})
    # ---- the first cut
    first, second = rows[0], rows[1]; t1 = second['a'] / fps
    if subject_is_object: add('INFO', 'C1', f'the subject of frame 0 is an object (said by the maker): the first cut at {t1:.2f} s is not judged')
    elif not first['measured'] or not first['head']:
        add('WARN', 'C1', f'NOT MEASURED: no named person stands on the 3D stage in the first second (a 2D opening, or people outside `characters`). Judge the first cut at {t1:.2f} s by eye')
    elif not second['measured']:
        add('WARN', 'C1', f'NOT MEASURED: the shot after the first cut ({t1:.2f} s) has no stage data. Judge it by eye')
    else:
        big = max(first['head'].values()); subj = sorted(i for i, h in first['head'].items() if h >= GROUP * big); kept = [i for i in subj if i in second['head']]
        if kept:
            ratio = second['head'][kept[0]] / max(first['head'][kept[0]], 1e-6)
            add('PASS', 'C1', f"the first cut ({t1:.2f} s) keeps {', '.join(kept)}: the shot goes {'CLOSER' if ratio > 1.15 else 'WIDER' if ratio < 0.87 else 'to the same size'} "
                              f"(head {first['head'][kept[0]]:.0f} px, then {second['head'][kept[0]]:.0f} px)")
            if ratio < 0.87: add('WARN', 'C1b', 'the first cut goes WIDER on the subject: an opening should escalate (closer, or the same person doing the next thing)')
        else:
            add('FAIL', 'C1', f"the first cut ({t1:.2f} s) LEAVES the opening's subject: on frame 0 the eye is on {', '.join(subj)}; after the cut the screen shows {', '.join(sorted(second['head'])) or 'nobody'}. "
                              'Keep the frame-0 person through the first cut (Forgive lost 16 points in two seconds here). If the two are ONE figure to a viewer, say so: --same <first>=<second>')
    # ---- every cut: KEEPS someone / RETURNS to people seen before / NEW people only
    known = set(rows[0]['head']) | set(rows[0]['tail']); new = []
    for i in range(1, len(rows)):
        p, n = rows[i - 1], rows[i]; t = n['a'] / fps; here = set(n['head']) | set(n['tail'])
        if not (p['measured'] and n['measured']): R['cuts'].append({'t': round(t, 2), 'kind': 'not measured'})
        elif not p['tail'] or not n['head']: R['cuts'].append({'t': round(t, 2), 'kind': 'to or from a shot with no named person'})
        else:
            keep = sorted(set(p['tail']) & set(n['head']))
            kind = 'keeps' if keep else ('returns' if set(n['head']) & known else 'new')
            R['cuts'].append({'t': round(t, 2), 'kind': kind, 'keeps': keep, 'before': sorted(p['tail']), 'after': sorted(n['head']), 'said': sentence_at(words, t)})
            if kind == 'new': new.append(R['cuts'][-1])
        known |= here
    judged = [c for c in R['cuts'] if c['kind'] in ('keeps', 'returns', 'new')]
    R['new'] = new; R['keep_share'] = round(100.0 * sum(c['kind'] == 'keeps' for c in judged) / len(judged), 1) if judged else None
    R['measured_share'] = round(100.0 * sum(r['measured'] for r in rows) / len(rows), 1)
    for c in new:
        if c['t'] <= 7.0 and abs(c['t'] - t1) > 0.02:
            add('WARN', 'C2', f"new people inside the first 7 s, at {c['t']:.2f} s: {', '.join(c['before'])} -> {', '.join(c['after'])}" + (f" on \"{c['said'][:70]}\"" if c['said'] else '')
                + '. If it is the same figure in another form, say so with --same; if not, ask whether the opening has earned a new face yet')
    for a, b in zip(new, new[1:]):
        if b['t'] - a['t'] <= 3.0: add('WARN', 'C3', f"new people twice within 3 s ({a['t']:.1f} s and {b['t']:.1f} s): the viewer is given two sets of strangers on one line" + (f". Said: \"{a['said'][:70]}\"" if a['said'] else '')
                                       + ' (Forgive 16 to 20 s lost 9 points this way; 1 video)')
    if R['keep_share'] is not None:
        add('INFO', 'C4', f"of {len(judged)} cuts between shots with named people: {sum(c['kind'] == 'keeps' for c in judged)} keep someone on screen ({R['keep_share']:.0f} %), "
                          f"{sum(c['kind'] == 'returns' for c in judged)} return to people seen before, {len(new)} bring only NEW people. LOG these beside the video's retention")
    if R['measured_share'] < 60: add('WARN', 'C5', f"only {R['measured_share']:.0f} % of the shots have stage data: the rest of the video was not measured")
    return R


def report(R, name):
    print(f"FIRST CUT CHECK · {name} · {R['shots']} shots")
    order = {'FAIL': 0, 'WARN': 1, 'PASS': 2, 'INFO': 3}
    for lvl, code, msg in sorted(R['findings'], key=lambda f: order[f[0]]): print(f'  {lvl:<4} {code:<3} {msg}')
    for c in R.get('new', []): print(f"         new people {c['t']:6.2f} s  {', '.join(c['before'])} -> {', '.join(c['after'])}" + (f"   \"{c['said'][:80]}\"" if c.get('said') else ''))
    if R.get('new'): print('         (someone already seen under another stage name? say so: --same <known name>=<this name>)')
    fail = any(f[0] == 'FAIL' for f in R['findings'])
    print('  FIRST CUT: ' + ('FAIL' if fail else 'PASS' if any(f[0] == 'PASS' and f[1] == 'C1' for f in R['findings']) else 'NOT MEASURED (judge by eye)'))
    return fail


# ---- self-test: probes made by hand (a camera looking down +z at people 4 m away) --------------------------------------
def fake_probe(shot_list, fps=30, every=3):
    """shot_list: [(seconds, cam_x, [(id, x, head_px)] or None for a 2D shot)]"""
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

def self_test():
    n_ok, bad = 0, []
    def ok(c, what):
        nonlocal n_ok
        if c: n_ok += 1
        else: bad.append(what)
    lv = lambda R, code: [f[0] for f in R['findings'] if f[1] == code]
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
    for b in bad: print('FAIL  ' + b)
    print(f'FIRST CUT CHECK: {"FAIL" if bad else "PASS"}  {n_ok + len(bad)} checks, {len(bad)} failed'); sys.exit(1 if bad else 0)


def main():
    if '--self-test' in sys.argv: self_test()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('probe'); ap.add_argument('--words'); ap.add_argument('--same', action='append', default=[]); ap.add_argument('--json')
    ap.add_argument('--subject-is-object', action='store_true')
    a = ap.parse_args()
    P = json.load(open(a.probe, encoding='utf-8'))
    R = analyse(P, load_words(a.words), [tuple(s.split('=', 1)) for s in a.same], a.subject_is_object)
    fail = report(R, P.get('comp') or os.path.basename(a.probe))
    if a.json: json.dump(R, open(a.json, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    sys.exit(1 if fail else 0)


if __name__ == '__main__':
    main()
