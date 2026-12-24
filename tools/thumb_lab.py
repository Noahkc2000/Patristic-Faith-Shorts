#!/usr/bin/env python
"""THUMBNAIL LAB: our own thumbnail proposer. It WATCHES the finished video and proposes the six best moments, each with
its words, a mock at true size on every YouTube surface, and a brief for the builder. It also CHECKS a finished thumbnail.
Skill: .claude/skills/thumbnail-lab/SKILL.md. Standard: .claude/skills/apostolic-shorts/references/THUMBNAILS.md.

  WATCH AND PROPOSE
    python tools/thumb_lab.py <final.mp4> --name <video> [--probe out/qa/<Comp>_probe.json] [--timings src/data/<name>_words.json]
                              [--title "..."] [--known santa,nick] [--top 6] [--step 3] [--out out/thumb/<video>] [--no-md]
      reads   the video; the probe (exact heads, lids, mouths, hands, camera, kit texts); the word timings; and from
              docs/<video>/: hook_lab.json (the three thumbnail ideas, who is known, the answer), beats.md, youtube.md (title)
      writes  docs/<video>/thumb_lab.md and, in out/thumb/<video>/: contact.jpg, frames.jpg, grid.png, NN_mock.jpg, NN_surfaces.png
  CHECK A FINISHED THUMBNAIL                                  
    python tools/thumb_lab.py --check <thumb.png> --name <video> [--words "TELL NO ONE"] [--title "..."] [--sheet out.png] [--no-write]
      writes  docs/<video>/thumb_check.json (the evidence: file, sha1, size, time, verdict, every row); --no-write stops that
      exit    0 PASS (warnings allowed) · 1 FAIL · 2 a usage error
  CHECK WORDS ONLY
    python tools/thumb_lab.py --try-words "TELL NO ONE|HE GOT CAUGHT|SANTA AT NIGHT" --name <video>
  OTHER
    python tools/thumb_lab.py --surfaces          the surface table the mocks and checks use
    python tools/thumb_lab.py --calibrate-faces <mp4> <probe> [<mp4> <probe> ...]   how well the drawn-face finder does
    python tools/thumb_lab.py --plant <thumb.png> <kind> <out.png>   make a faulty copy for a proof (kinds: --plant list)
    python tools/thumb_lab.py --self-test

WHAT THE SCORE IS (100 points; the weights are our own choice, see the skill for the evidence behind each):
  figure 20 (10 for big and whole, 10 for the figure viewers already know) · eyes 16 (open, on the viewer, not covered) · feeling 10 (lids, mouth, a hand
  with a job) · one subject 8 · ground 12 (the head stands off a dark or plain ground) · clutter 6 · colour and light 5 ·
  clean 5 (no caption or card baked over the subject) · held 4 (a settled, sharp moment) · surfaces 6 (it survives every
  crop and still reads there) · story 8 (the moment asks the video's question and does not give the ending away).
A candidate is a MOMENT plus a FRAMING plus WORDS. The final is always drawn from the scene code, never a blown-up frame."""
import argparse, datetime, json, math, os, re, sys, tempfile

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from thumb import probe as P, faces as F, letters as LT, measure as ME, story as ST, mock as MK, surfaces as SF, report as RP   # noqa: E402

W, H = 1080, 1920
WEIGHTS = {'figure': 20, 'eyes': 16, 'feeling': 10, 'one': 8, 'ground': 12, 'clutter': 6, 'colour': 5, 'clean': 5, 'held': 4, 'surfaces': 6, 'story': 8}
HEADWEAR_WORDS = {'santaCap': 'a red cap', 'crown': 'a crown', 'turban': 'a turban', 'phrygian': 'a soft cap', 'klobuk': 'a monk\'s hat'}


def clamp01(x): return max(0.0, min(1.0, x))
def ramp(x, lo, hi): return clamp01((x - lo) / (hi - lo)) if hi != lo else 0.0


# =============================================================== 1. WATCH ==================================================
def person_from_face(fc):
    """a face found in the picture (no probe) in the same shape as a probe person"""
    turn = clamp01(1 - fc['sym']) * 0.7
    return {'rid': 'eyes', 'cx': fc['cx'], 'cy': fc['cy'], 'rx': fc['rx'], 'top': fc['cy'] - fc['ry'], 'bottom': fc['cy'] + fc['ry'], 'back': False,
            'turn': turn, 'pitch': 0.0, 'tilt': 0.0, 'lid': [P.NEUTRAL_LID, 0, 0], 'm': [18, 0, 0, 0], 'face_clear': 1.0, 'cover': {}, 'cover_n': 0, 'hands': [],
            'scale': 1.0, 'look': {}, 'body': {}, 'id': None, 'frame': None, 'by': 'eyes'}


def probe_agrees(video, pr, tries=14):
    """does the probe belong to THIS file? At moments where it says a big front face is on screen, is there skin there?"""
    import cv2, numpy as np
    cap = cv2.VideoCapture(video); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    ks = [k for k in pr['_keys'] if k < n]
    picks = []
    for k in ks[::max(1, len(ks) // 60)]:
        big = [q for q in P.people(pr, k) if not q['back'] and q['rx'] >= 70 and q['face_clear'] >= 0.8 and 0 < q['cx'] < W and 0 < q['cy'] < H]
        if big: picks.append((k, max(big, key=lambda q: q['rx'])))
    picks = picks[::max(1, len(picks) // tries)][:tries]
    ok = 0
    for k, q in picks:
        cap.set(cv2.CAP_PROP_POS_FRAMES, k); got, fr = cap.read()
        if not got: continue
        r = int(0.28 * q['rx']); x, y = int(q['cx']), int(q['cy'] + 0.45 * q['rx'])
        patch = fr[max(0, y - r):y + r, max(0, x - r):x + r].reshape(-1, 3)
        if patch.size and F._skin_like(np.median(patch, axis=0)): ok += 1
    cap.release()
    return (ok / len(picks)) if picks else None, len(picks)


def real_lines(lines):
    """lines of three letters or more; a line of two letters only when it stands beside such a line (a short word of a headline)"""
    big = [L for L in lines if L['letters'] >= 3]
    near = lambda L: any(abs(L['box'][1] - M['box'][1]) < 0.5 * M['cap'] and 0.7 < L['cap'] / M['cap'] < 1.4 for M in big)
    return big + [L for L in lines if L['letters'] == 2 and near(L)]


def merge_texts(known, found):
    """the probe's kit texts plus the lettering found in the picture that they do not already cover"""
    def covered(b):
        x, y, w, h = b
        for t in known:
            X, Y, W_, H_ = t['box']
            if min(x + w, X + W_) - max(x, X) > 0.4 * w and min(y + h, Y + H_) - max(y, Y) > 0.4 * h: return True
        return False
    return list(known) + [t for t in found if not covered(t['box'])]


def watch(video, pr=None, step=None, log=print):
    """read the video once; at every sampled frame note who is there, what text is there, the light and how much moved"""
    import cv2, numpy as np
    cap = cv2.VideoCapture(video)
    if not cap.isOpened(): raise SystemExit(f'cannot open {video}')
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)); fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    fw, fh = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    step = int(step or (pr.get('every', 3) if pr else 3))
    use_texts = bool(pr and P.has_texts(pr))
    samples = []; prev = None; f = 0; found = []
    while True:
        if not cap.grab(): break
        if f % step == 0:
            ok, fr = cap.retrieve()
            if not ok: break
            if (fw, fh) != (W, H): fr = cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA)
            sm = cv2.resize(fr, (270, 480), interpolation=cv2.INTER_AREA); g = cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY)
            ppl = P.people(pr, f) if pr else [person_from_face(x) for x in F.find_faces(fr)]
            for q in ppl:                                      # does the PICTURE show open eyes? (the lid number is not always what is drawn)
                q['seen'] = F.eyes_seen(fr, q) if (pr and not q['back'] and q['face_clear'] >= 0.6) else None
            tx = [{'role': t.get('role', ''), 'text': t.get('text', ''), 'box': tuple(t['box']), 'cap': t.get('cap')} for t in P.texts(pr, f)] if use_texts else []
            # lettering the probe does not list (the opening headline): looked for in every second sample, carried over to the next
            cutted = prev is not None and float(np.abs(g.astype(np.int16) - prev.astype(np.int16)).mean()) > 20
            if not use_texts or cutted or len(samples) % 2 == 0: found = [{'role': 'found', 'text': '', 'box': tuple(L['box']), 'cap': L['cap']} for L in real_lines(LT.find_lines(fr))]
            tx = merge_texts(tx, found); graphics = MK.graphics_in(fr, tx)
            lo, hi = np.percentile(g, [2, 98])
            d = float(np.abs(g.astype(np.int16) - prev.astype(np.int16)).mean()) if prev is not None else 0.0
            samples.append({'f': f, 't': f / fps, 'small': sm, 'gray': g, 'people': ppl, 'texts': tx, 'graphics': graphics, 'luma': float(g.mean()), 'range': float(hi - lo), 'diff': d})
            prev = g
        f += 1
    cap.release()
    diffs = sorted(s['diff'] for s in samples[1:]) or [0.0]
    med = diffs[len(diffs) // 2]; thr = max(20.0, 5.0 * med)
    shot = 0
    for i, s in enumerate(samples):
        if i and s['diff'] > thr: shot += 1
        s['shot'] = shot
    # how much the subject's own patch moves between neighbours in the same shot (0 = a held moment)
    for i, s in enumerate(samples):
        s['motion'] = None
    return {'samples': samples, 'n': n, 'fps': fps, 'dur': n / fps, 'step': step, 'shots': shot + 1, 'size': (fw, fh)}


def head_motion(samples, i, person):
    import numpy as np
    s = samples[i]; k = 270.0 / W
    x0, y0 = int((person['cx'] - 1.3 * person['rx']) * k), int((person['cy'] - 1.3 * person['rx']) * k)
    x1, y1 = int((person['cx'] + 1.3 * person['rx']) * k), int((person['cy'] + 1.5 * person['rx']) * k)
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(270, x1), min(480, y1)
    if x1 - x0 < 6 or y1 - y0 < 6: return 12.0
    ds = []
    for j in (i - 1, i + 1):
        if 0 <= j < len(samples) and samples[j]['shot'] == s['shot']:
            ds.append(float(np.abs(samples[j]['gray'][y0:y1, x0:x1].astype(np.int16) - s['gray'][y0:y1, x0:x1].astype(np.int16)).mean()))
    return max(ds) if ds else 6.0


# =============================================================== 2. SCORE ==================================================
def box_inside(cx, cy, rx, ry=None):
    ry = ry or rx
    x0, y0, x1, y1 = cx - rx, cy - ry, cx + rx, cy + ry
    iw = max(0.0, min(W, x1) - max(0.0, x0)); ih = max(0.0, min(H, y1) - max(0.0, y0))
    return (iw * ih) / max(1e-6, (x1 - x0) * (y1 - y0))


def look_key(person):
    k = person.get('look') or {}
    return (k.get('robe'), k.get('beard'), k.get('skin')) if k.get('robe') else None


def same_person(a, b):
    """one robe, beard and skin (a person can have several ids), or one id when the probe records no clothes"""
    ka, kb = look_key(a), look_key(b)
    if ka and kb: return ka == kb
    return bool(a.get('id')) and a.get('id') == b.get('id')


def fix_ids(samples):
    """the probe sometimes gives a person the id of whoever stands near: an id is believed only with the clothes that id
    wears in at least 15 % of its samples; else the person gets the id those clothes belong to, or none"""
    seen = {}
    for s in samples:
        for q in s['people']:
            if q.get('id') and look_key(q): seen.setdefault(q['id'], {}).setdefault(look_key(q), 0); seen[q['id']][look_key(q)] += 1
    own = {i: {k for k, n in d.items() if n >= 0.15 * sum(d.values())} for i, d in seen.items()}
    first = {}
    for i in sorted(own, key=lambda i: -sum(seen[i].values())):
        for k in own[i]: first.setdefault(k, i)
    for s in samples:
        for q in s['people']:
            if q.get('id') and look_key(q) and look_key(q) not in own.get(q['id'], ()): q['id'] = first.get(look_key(q))


def matches_known(person, known):
    ids = [str(person.get(k) or '').lower() for k in ('id', 'rid')]
    for k in known:
        if k in ids: return True
        pid = ids[0]
        if len(pid) >= 4 and k.startswith(pid) or len(k) >= 4 and pid.startswith(k): return True
    return False


def cast_table(samples, known, every_s):
    """who is on screen, and for how long as the biggest clear face; marks who is the known figure in every sample.
    -> [{'ids', 'rids', 'secs', 'known', 'look'}], most seen first"""
    fix_ids(samples)
    looks = {look_key(q) for s in samples for q in s['people'] if matches_known(q, known) and look_key(q)} if known else set()
    rows = []
    for s in samples:
        for q in s['people']: q['known'] = bool(known) and (matches_known(q, known) or look_key(q) in looks)
        front = [q for q in s['people'] if not q['back'] and q['face_clear'] >= 0.6 and q['rx'] >= 30 and box_inside(q['cx'], q['cy'], q['rx']) > 0.55]
        if not front: continue
        q = max(front, key=lambda z: z['rx'])
        r = next((r for r in rows if same_person(r['who'], q)), None)
        if r is None: r = {'who': q, 'ids': [], 'rids': [], 'secs': 0.0, 'known': False}; rows.append(r)
        r['secs'] += every_s; r['known'] = r['known'] or q['known']
        if q.get('id') and q['id'] not in r['ids']: r['ids'].append(q['id'])
        if q['rid'] not in r['rids']: r['rids'].append(q['rid'])
    rows.sort(key=lambda r: -r['secs'])
    return rows


def known_score(person, story, any_ids):
    """-> (1 the figure viewers already know, 0 not or cannot be judged; the reason)"""
    who = person.get('id') or 'unnamed'
    if not story.known: return 0.0, 'who is known was not given (--known)'
    if person.get('known'): return 1.0, f"the figure viewers know ({who})"
    if not any_ids: return 0.0, 'the probe names nobody, so who is known could not be judged'
    return 0.0, f"not the known figure ({who})"


def pick_main(people, story, any_ids):
    front = [q for q in people if not q['back'] and box_inside(q['cx'], q['cy'], q['rx']) > 0.55]
    if not front: return None
    def key(q):
        op, tw, _ = P.eyes_state(q)
        return ramp(2 * q['rx'] / W, 0.03, 0.30) * (0.3 + 0.7 * op * tw) * (1.0 if known_score(q, story, any_ids)[0] else 0.8) * (0.3 if q.get('seen') is False else 1.0) * (0.4 + 0.6 * q['face_clear'])
    return max(front, key=key)


def quick_score(s, i, W_, story, any_ids):
    """the parts of the score that need no mock: used to choose which moments are worth a full look"""
    ppl = s['people']; p = pick_main(ppl, story, any_ids)
    place, place_word, beat = story.place(s['t'])
    out = {'person': p, 'place': place, 'place_word': place_word, 'beat': beat}
    if p is None:
        out['quick'] = 8.0 * place + 4.0 * ramp(s['luma'], 35, 60); out['gate'] = 'no front face'
        return out
    op, tw, eyes_word = P.eyes_state(p)
    feel_k, feel_word = P.feeling(p); gest_k, gest_word = P.gesture(p)
    kn, kn_word = known_score(p, story, any_ids)
    size_s = ramp(2 * p['rx'] / W, 0.07, 0.26); whole_s = ramp(box_inside(p['cx'], p['cy'], p['rx']), 0.7, 1.0) * (1 - 0.6 * ramp(-MK.head_top(p), 0, 0.3 * p['rx']))
    n = max(1, p.get('cover_n') or 1); cov = p.get('cover') or {}
    blocked = (cov.get('other', 0) + cov.get('text', 0) + cov.get('scenery', 0)) / n
    clear_s = ramp(1 - blocked, 0.6, 0.95) * ramp(p['face_clear'], 0.3, 0.7)
    others = [q for q in ppl if q is not p and q['rx'] >= 0.45 * p['rx'] and box_inside(q['cx'], q['cy'], q['rx']) > 0.3]
    one_s = {0: 1.0, 1: 0.85, 2: 0.6}.get(len(others), 0.35)
    hb = (p['cx'] - p['rx'], p['cy'] - p['rx'], p['cx'] + p['rx'], p['cy'] + p['rx'])
    over = 0.0
    for t in s['texts']:
        x, y, w, h = t['box']
        iw = min(hb[2], x + w) - max(hb[0], x); ih = min(hb[3], y + h) - max(hb[1], y)
        if iw > 0 and ih > 0: over += iw * ih / ((hb[2] - hb[0]) * (hb[3] - hb[1]))
    card = any(t['role'] == 'verse' for t in s['texts'])
    clean_s = 0.25 if over > 0.12 else 0.55 if (over > 0.02 or card or s['graphics']) else 1.0
    eyes = op * tw * clear_s
    if p.get('seen') is False: eyes = min(eyes, 0.35); eyes_word = 'the eyes do not show as open in this picture'
    shock = P.shock_face(p)
    out.update({'eyes': eyes, 'shock': shock, 'open': op, 'toward': tw, 'eyes_word': eyes_word, 'feel_k': feel_k, 'feel_word': feel_word, 'gest_k': gest_k, 'gest_word': gest_word,
                'known': kn, 'known_word': kn_word, 'size_s': size_s, 'whole_s': whole_s, 'one_s': one_s, 'others': len(others), 'clean_s': clean_s, 'text_over_head': over})
    figure = 0.5 * size_s * whole_s + 0.5 * kn
    feeling = 0.0 if shock else clamp01(max(0.25, 0.6 * feel_k + 0.5 * gest_k))
    out['figure_s'] = figure; out['feeling_s'] = feeling
    q = 20 * figure + 16 * out['eyes'] + 10 * feeling + 8 * one_s + 5 * clean_s + 8 * place + 4 * ramp(s['luma'], 35, 60) * ramp(s['range'], 80, 130)
    out['quick'] = q
    out['gate'] = 'back of the head' if p['back'] else 'eyes shut' if op < 0.25 else ''
    return out


def describe(person, q):
    look = person.get('look') or {}
    bits = []
    if person.get('id'): bits.append(f"`{person['id']}`")
    wear = look.get('head')
    if wear and wear != 'none': bits.append(HEADWEAR_WORDS.get(str(wear), f"headwear `{wear}`"))
    if look.get('beard') and look['beard'] not in ('none', False): bits.append(f"{look['beard']} beard")
    if look.get('robe'): bits.append(f"robe {look['robe']}")
    if person.get('by') == 'eyes': bits.append('found by its eyes in the picture (no probe)')
    return ', '.join(bits) if bits else 'a figure the probe does not name'


def full_score(cand, story, any_ids):
    """everything, after the mock is made. Fills cand['rows'], cand['score'], the reasons and the warnings."""
    q = cand['q']; p = cand['person']; info = cand['info']; pic0 = cand['plain']; hd = info['head']
    sg = ME.subject_ground(ME.small(pic0, 270), hd['cx'] * 0.25, hd['cy'] * 0.25, hd['rx'] * 0.25)
    cl = ME.clutter(pic0, 120); col = ME.colourfulness(ME.small(pic0, 270)); li = ME.light(ME.small(pic0, 270))
    ground = 0.6 * ramp(sg['dL'], 10, 45) + 0.4 * (1 - ramp(sg['ground_edge'], 0.05, 0.22))
    dark_or_plain = 'dark' if sg['ground_luma'] < 70 else 'plain' if sg['ground_edge'] < 0.09 else 'busy'
    clutter = 1 - ramp(cl['edge'], 0.10, 0.26)
    colour = 0.5 * ramp(col, 18, 55) + 0.5 * ramp(li['luma'], 40, 62) * ramp(li['range'], 90, 135)
    held = (1 - ramp(cand['motion'], 2.5, 11.0)) * (0.5 + 0.5 * ramp(cand['sharp'], 25, 160))
    # text baked into the reframed crop (the anchors in this function are our guess)
    rf = info['reframe']; crop_area = rf['cw'] * rf['ch']; in_crop = 0.0; on_head = q.get('text_over_head', 0.0)
    for b in cand['text_boxes']:
        iw = min(rf['x0'] + rf['cw'], b[0] + b[2]) - max(rf['x0'], b[0]); ih = min(rf['y0'] + rf['ch'], b[1] + b[3]) - max(rf['y0'], b[1])
        if iw > 0 and ih > 0: in_crop += iw * ih / crop_area
    gfx = 0.0
    for b in info['graphics']:
        iw = min(rf['x0'] + rf['cw'], b[0] + b[2]) - max(rf['x0'], b[0]); ih = min(rf['y0'] + rf['ch'], b[1] + b[3]) - max(rf['y0'], b[1])
        if iw > 0 and ih > 0: gfx += iw * ih / crop_area
    cand['graphic_share'] = gfx
    clean = 0.2 if on_head > 0.12 else 0.5 if (on_head > 0.02 or in_crop > 0.14) else 0.8 if in_crop > 0.03 else 1.0
    clean *= 1 - ramp(gfx, 0.0, 0.35)
    cand['top_cut'] = MK.head_top(q['person']) < -0.06 * q['person']['rx']
    cand['red_mark'] = ME.red_ring_or_arrow(info['plain']) > ME.RED_MARK
    # the surfaces
    reads = {}; surf_pts = 0.0; wsum = 0.0; trouble_all = []
    head_share = 2 * hd['rx'] / W
    head_box = [(hd['cx'] - hd['rx']) / W, hd['top'] / H, (hd['cx'] + hd['rx']) / W, hd['bottom'] / H]
    for s in SF.thumb_surfaces():
        r = SF.read_on(s, head_share, [L['cap'] / W for L in info['lines']])
        trouble = []
        hb = SF.to_tile(s, head_box)
        if SF.inside_share(hb) < 0.97: trouble.append('the head is cut')
        for what, ov in SF.covers(s, hb)[0]:
            if ov > 0.15: trouble.append('the head is under the ' + what)
        for L in info['lines']:
            lb = SF.to_tile(s, [L['box'][0] / W, L['box'][1] / H, (L['box'][0] + L['box'][2]) / W, (L['box'][1] + L['box'][3]) / H])
            if SF.inside_share(lb) < 0.97: trouble.append(f"\"{L['text']}\" is cut")
            for what, ov in SF.covers(s, lb)[0]: trouble.append(f"\"{L['text']}\" is under the " + what)
        r['trouble'] = '; '.join(dict.fromkeys(trouble)); reads[s['id']] = r
        pts = 1.0
        if r.get('face') == 'lost': pts -= 0.5
        elif r.get('face') == 'small': pts -= 0.2
        if r.get('words') == 'lost': pts -= 0.4
        elif r.get('words') == 'small': pts -= 0.15
        if trouble: pts -= 0.4
        surf_pts += s['weight'] * max(0.0, pts); wsum += s['weight']
        if trouble: trouble_all.append(f"{s['id']}: {r['trouble']}")
    surfaces = surf_pts / max(1e-6, wsum)
    if not info['fits'] and info['lines']: surfaces *= 0.7
    cand['reads'] = reads
    parts = {'figure': q['figure_s'], 'eyes': q['eyes'], 'feeling': q['feeling_s'], 'one': q['one_s'], 'ground': ground, 'clutter': clutter, 'colour': colour,
             'clean': clean, 'held': held, 'surfaces': surfaces, 'story': q['place']}
    cand['parts'] = parts
    score = sum(WEIGHTS[k] * parts[k] for k in WEIGHTS)
    notes = {
        'figure': f"head {2 * p['rx'] / W * 100:.0f} % of the frame's width in the video, {'whole' if q['whole_s'] > 0.95 else 'partly cut by the frame'}; {q['known_word']}",
        'eyes': f"{q['eyes_word']} (lid {p['lid'][0]:.2f}, turn {p['turn']:+.2f}); {p['face_clear'] * 100:.0f} % of the face clear",
        'feeling': f"{q['feel_word']}" + (f"; {q['gest_word']}" if q['gest_word'] else '') + ' (lids, mouth and hands only: brows are not recorded)',
        'one': f"{q['others'] + 1} head(s) of like size in the frame",
        'ground': f"head {sg['dL']:.0f} levels off its ground (want 45+); the ground is {dark_or_plain} ({sg['ground_edge'] * 100:.0f} % edge)",
        'clutter': f"{cl['edge'] * 100:.0f} % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); {cl['patches']} colour patches",
        'colour': f"colourfulness {col:.0f} (45+ is rich); luma {li['luma']:.0f}, range {li['range']:.0f} (floors 55 and 120)",
        'clean': (f"a baked-in graphic (a verse card or page) covers {gfx * 100:.0f} % of the reframed picture and stays in the mock" if gfx > 0.005 else 'text lies over the head' if on_head > 0.02 else f"{in_crop * 100:.0f} % of the reframed picture is baked-in text" if in_crop > 0.03 else 'no baked-in text in the reframed picture') + ' (lettering is taken out of the mock; the builder draws without any of it)',
        'held': f"the head's patch moves {cand['motion']:.1f} levels between neighbours (under 2.5 is a held moment); sharpness {cand['sharp']:.0f}",
        'surfaces': ('; '.join(trouble_all) if trouble_all else 'whole and clear on every surface') + ('' if info['fits'] or not info['lines'] else '; the words do not fit above the head at full size'),
        'story': q['place_word'],
    }
    cand['rows'] = [(k, WEIGHTS[k] * parts[k], WEIGHTS[k], notes[k]) for k in WEIGHTS]
    cand['score'] = score
    # plain reasons and warnings
    good = []
    if q['size_s'] * q['whole_s'] > 0.75: good.append('the figure is big and whole' + (' and known' if q['known'] >= 1.0 else ''))
    if q['open'] * q['toward'] > 0.85 and q['person'].get('seen') is not False: good.append('eyes open, on the viewer')
    if q['gest_k'] >= 0.7: good.append(q['gest_word'])
    elif q['feel_k'] > 0.45 and not q.get('shock'): good.append(q['feel_word'])
    if ground > 0.7: good.append(f"stands off a {dark_or_plain} ground")
    if q['one_s'] >= 1.0: good.append('one subject')
    if q['place'] >= 0.9: good.append(q['place_word'])
    watch = []
    if q['place'] <= 0.55: watch.append(q['place_word'])
    if q.get('shock'): watch.append('a wide open mouth reads as a shock face: the standard forbids it (no points for feeling)')
    if cand['top_cut']: watch.append('the top of the head is cut off by the video\'s own frame')
    if cand['red_mark']: watch.append('a red ring or arrow is drawn in this frame: the standard forbids it on a thumbnail')
    if gfx > 0.005: watch.append('a verse card or page is baked into this frame and stays in the mock: the builder draws without it')
    if parts['eyes'] < 0.55: watch.append('eyes: ' + q['eyes_word'])
    if parts['feeling'] <= 0.3 and not q.get('shock'): watch.append('a resting face with idle hands: the picture may say nothing')
    if ground < 0.4: watch.append(f"the head does not stand off its ground ({sg['dL']:.0f} levels): darken or simplify behind it")
    if clutter < 0.35: watch.append('a busy picture: simplify')
    if q['others'] >= 2: watch.append(f"{q['others'] + 1} heads: one face is stronger")
    if on_head > 0.02: watch.append('text is baked over the subject in the video frame (the builder draws without it)')
    if rf['zoom'] > 2.4: watch.append(f"the face is small in the video (the mock is blown up {rf['zoom']:.1f}x and soft): judge the idea, not the sharpness")
    if trouble_all: watch.append('surface trouble: ' + '; '.join(trouble_all))
    if info['lines'] and not info['fits']: watch.append('the words do not fit above the head: fewer letters or a lower head')
    if any_ids and story.known and not q['known']: watch.append(q['known_word'])
    if rf['share'] > 0.54 or rf['cw'] > W: watch.append('the head is bigger in the video than a thumbnail wants, so the mock\'s edges are filled in: the builder pulls the camera back')
    if not cand['words']: watch.append('no word option passed the rules here: shown with no words (a thumbnail may have none)')
    cand['why'] = (', '.join(good) + '.').capitalize() if good else 'The best the tool found in this shot, on balance.'
    cand['watch'] = '; '.join(watch)
    line = cand['why'] + (' Watch: ' + watch[0] if watch else ''); cand['one_line'] = line if len(line) <= 90 else line[:88].rsplit(' ', 1)[0] + ' …'
    return cand


HOLY_IDS = ('christ', 'jesus', 'lord', 'theotokos', 'mary', 'virgin', 'angel', 'gabriel', 'michael', 'saint', 'apostle', 'nick', 'peter', 'paul', 'john')


def holy_note(cand):
    """why the reverence note stands on this candidate, or '' """
    pid = str(cand['person'].get('id') or '').lower()
    if pid and any(pid == h or (len(h) > 4 and h in pid) for h in HOLY_IDS): return f"the main figure is holy (`{cand['person']['id']}`)"
    h = (cand.get('beat') or {}).get('holy')
    return f"this beat names a holy figure ({h})" if h else ''


def builder_brief(cand, pr, story, comp=None):
    p = cand['person']; rf = cand['info']['reframe']; hd = cand['info']['head']; f = cand['f']
    lines = [f"Moment: {cand['t']:.2f} s = frame {f} of the video" + (f" (comp `{comp}`)" if comp else '') + f"; shot {cand['shot'] + 1}. Said there: \"{cand['said'][:90]}\"."]
    lines.append(f"Who: {cand['who']}. Keep the pose of this moment: eyes {cand['eyes_word']}; {cand['feel_word']}" + (f"; {cand['gesture_word']}" if cand['gesture_word'] else '') + '.')
    hands = [f"{h['side'].upper()} hand `{h['kind']}`" + (' holding something' if h['held'] else '') for h in p.get('hands', []) if not h['behind']]
    if hands: lines.append('Hands in the frame: ' + ', '.join(hands) + '. Every hand gets a job or leaves the picture.')
    cam = P.camera(pr, f) if pr else None
    if cam and p.get('world') is not None:
        eyes = [p['world'][0], p['world'][1] + 0.843 * p.get('h', 1.78), p['world'][2]]
        yaw, elev = P.yaw_elev(cam['cam'], eyes); Hn = P.shot_height(cam['cam'], eyes); Ht = Hn * rf['ch'] / H
        lines.append(f"Camera in the video: pos {[round(v, 2) for v in cam['cam']['pos']]}, target {[round(v, 2) for v in cam['cam']['target']]}, fov {cam['cam']['fov']:.0f}; "
                     f"that is yaw {yaw:.0f}°, elevation {elev:.0f}°, a picture {Hn:.1f} m high at the subject.")
        lines.append(f"Thumbnail camera: `frameExact(0, [{eyes[0]:.2f}, {eyes[1]:.2f}, {eyes[2]:.2f}], {Ht:.2f}, {int(round((HEAD_Y_PX())))} , {yaw:.0f}, {max(-6.0, min(6.0, elev)):.0f}, {min(40, max(28, cam['cam']['fov'])):.0f}, 540)` "
                     f"(a picture about {Ht:.1f} m high: the head is then {rf['share'] * 100:.0f} % of the width; eyes near 57 % of the height; keep the camera within 6° of level).")
    else:
        lines.append(f"Framing: in the video the head is {2 * p['rx'] / W * 100:.0f} % of the width at ({p['cx']:.0f}, {p['cy']:.0f}). For the thumbnail make it about {rf['share'] * 100:.0f} % of the width "
                     f"(the mock zooms {rf['zoom']:.1f}x) with the head's centre at {MK.HEAD_Y * 100:.0f} % of the height. No 3D camera is recorded for this video: frame it by eye from the scene.")
    lines.append(f"Words: {cand['words'] or '(choose)'} in `ThumbText` (white lead, yellow key). The mock has them at top={MK.WORDS_TOP}, the very edge of what tiles show. In the final start them at top=240 or lower and move the head down to match; nothing of the head may meet them.")
    lines.append("Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).")
    holy = holy_note(cand)
    if holy: lines.append(f"Reverence: {holy}. A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.")
    lines.append("Place: " + SF.KEEP_BAND)
    lines.append("Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).")
    name = story.video or '<video>'
    png = f"docs/{name}/{name}_thumbnail.png"; keep = ''
    if os.path.exists(os.path.join(ROOT, png)):            # never point a new still at a finished thumbnail
        n = 2
        while os.path.exists(os.path.join(ROOT, f"docs/{name}/{name}_thumbnail_v{n}.png")): n += 1
        keep = f" (`{png}` exists already and is kept: this is a new file)"; png = f"docs/{name}/{name}_thumbnail_v{n}.png"
    lines.append(f"Then: take the render lock, `npx remotion still <ThumbComp> {png} --scale=2 --gl=angle`{keep}, and `python tools/thumb_lab.py --check {png} --name {name}`.")
    return lines


def HEAD_Y_PX(): return MK.HEAD_Y * H + 6


# =============================================================== 3. PROPOSE ================================================
def read_frames(video, wanted):
    import cv2
    cap = cv2.VideoCapture(video); out = {}
    for f in sorted(set(wanted)):
        cap.set(cv2.CAP_PROP_POS_FRAMES, f); ok, fr = cap.read()
        if ok:
            if fr.shape[1] != W or fr.shape[0] != H: fr = cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA)
            out[f] = fr
    cap.release()
    return out


def candidate(s, i, samples, fr, opts, words, story, any_ids):
    """one moment + framing + words, scored in full"""
    import cv2
    q = s['q']; p = q['person']
    if p is None:                                           # an object or a place: frame the middle of the picture
        p = {'cx': W / 2, 'cy': H * 0.45, 'rx': W * 0.25, 'top': H * 0.45 - W * 0.25, 'bottom': H * 0.45 + W * 0.25, 'back': False, 'turn': 0, 'pitch': 0, 'tilt': 0,
             'lid': [P.NEUTRAL_LID, 0, 0], 'm': [18, 0, 0, 0], 'face_clear': 1.0, 'cover': {}, 'cover_n': 0, 'hands': [], 'look': {}, 'body': {}, 'id': None, 'rid': 'nobody', 'nobody': True}
        q.update({'person': p, 'figure_s': 0.0, 'eyes': 0.0, 'feeling_s': 0.25, 'one_s': 1.0, 'open': 0, 'toward': 0, 'eyes_word': 'no face', 'feel_word': 'no face', 'gest_word': '', 'gest_k': 0, 'feel_k': 0,
                  'known': 0.0, 'known_word': 'no figure', 'size_s': 0.0, 'whole_s': 1.0, 'others': -1, 'text_over_head': 0.0, 'shock': False})
    include = [h['tip'] for h in p.get('hands', []) if not h['behind'] and (math.hypot(h['tip'][0] - p['cx'], h['tip'][1] - p['cy']) < 1.6 * p['rx'])]
    mockpic, info = MK.compose(fr, p, words, s['texts'], include, others=s['people'])
    g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
    c = {'i': i, 'f': s['f'], 't': s['t'], 'shot': s['shot'], 'frame': fr, 'people': s['people'], 'person': p, 'q': q, 'text_boxes': [t['box'] for t in s['texts']], 'plain': info['plain'], 'mock': mockpic, 'info': info,
         'options': opts, 'words': words, 'motion': head_motion(samples, i, p), 'sharp': ME.sharp(g, (p['cx'] - p['rx'], p['cy'] - p['rx'], 2 * p['rx'], 2 * p['rx'])),
         'said': story.said_at(s['t'], 0.4), 'beat': q.get('beat'), 'place_word': q['place_word'], 'who': describe(p, q), 'eyes_word': q['eyes_word'], 'feel_word': q['feel_word'], 'gesture_word': q['gest_word'],
         'face_src': 'probe, eyes checked in the picture' if p.get('by') != 'eyes' else 'picture', 'hash': ME.dhash(info['plain'])}
    return full_score(c, story, any_ids)


BORROW_MIN = 0.8         # a hook-lab idea is lent to another moment only when its own best proof is at least this (our guess)


def word_key(words): return re.sub(r'[^A-Z0-9 ]', '', words.upper()).strip()


def screen_near(samples, i):
    """the kit texts on screen within the proof window of sample i (for the proof rule), and those at the moment itself"""
    t = samples[i]['t']; near = {}
    for s in samples:
        if abs(s['t'] - t) <= ST.PROOF_WINDOW:
            for x in s['texts']:
                if x['text'] and x['role'] != 'caption': near.setdefault((x['role'], x['text']), x)
    return list(near.values()), [x for x in samples[i]['texts'] if x['text']]


def without_graphic(samples, i):
    """a neighbour within 0.6 s, same shot and pose, that has no verse card or page baked in; else i itself"""
    s = samples[i]; p = s['q']['person']
    if not s['graphics'] or p is None: return i
    best = i; score = -1
    for j, o in enumerate(samples):
        if o['shot'] != s['shot'] or abs(o['t'] - s['t']) > 0.6 or o['graphics'] or o['q'].get('gate'): continue
        r = o['q']['person']
        if r and same_person(p, r) and math.hypot(r['cx'] - p['cx'], r['cy'] - p['cy']) < 0.25 * p['rx'] and abs(r['rx'] / p['rx'] - 1) < 0.1 and o['q']['quick'] > score: best, score = j, o['q']['quick']
    return best


def lab_proofs(story, samples, shortlist):
    """the hook lab's word ideas against every scored moment. -> ({i: [(words, proof, why)] offered there}, [a line per idea for the page])"""
    table = {}; offered = {i: [] for i in shortlist}
    for th in story.thumbs:
        w = (th.get('words') or '').strip()
        if not w: continue
        got = [(story.proof(w, samples[i]['t'], screen_near(samples, i)[0]), i) for i in shortlist]
        best = max((pv for (pv, _), _ in got), default=0.0); at = [i for (pv, _), i in got if pv == best and best > 0]
        for (pv, why), i in got:
            if pv >= ST.PROOF_MIN and pv >= ST.PROOF_SHARE * best: offered[i].append((w, pv, why))
        faults, _ = story.check_words(w)
        table[w] = {'best': best, 'at': samples[at[0]]['t'] if at else None, 'moments': sum(1 for (pv, _), _ in got if pv >= ST.PROOF_MIN and pv >= ST.PROOF_SHARE * best), 'faults': faults}
    return offered, table


def pick_six(cands, top=6):
    """six that differ: at most 3 of one person, 2 from one shot, no near copy; the limits loosen only when moments run out"""
    chosen = []
    for level in (0, 1, 2):
        for c in cands:
            if c in chosen or len(chosen) >= top: continue
            shots = sum(1 for d in chosen if d['shot'] == c['shot']); beats = sum(1 for d in chosen if c['beat'] and d['beat'] is c['beat'])
            person = sum(1 for d in chosen if same_person(c['person'], d['person']))
            if any(abs(c['t'] - d['t']) < 1.0 for d in chosen): continue
            if any(ME.hash_dist(c['hash'], d['hash']) < (10 if level < 2 else 5) for d in chosen): continue
            if shots >= (1 if level == 0 else 2) or (level == 0 and beats >= 2): continue
            if level < 2 and person >= 3: continue
            if level < 2 and (c.get('red_mark') or c.get('top_cut') or c.get('graphic_share', 0) > 0.10): continue      # a frame nobody would call a thumbnail
            chosen.append(c)
    chosen.sort(key=lambda c: -c['score'])
    return chosen


def propose(video, story, pr=None, step=None, top=6, pool=18, log=print, try_words=None):
    wd = watch(video, pr, step, log)
    samples = wd['samples']
    any_ids = any(q.get('id') for s in samples for q in s['people'])
    wd['cast'] = cast_table(samples, story.known, wd['step'] / wd['fps'])
    wd['known_found'] = any(q.get('known') for s in samples for q in s['people']); wd['any_ids'] = any_ids
    for i, s in enumerate(samples): s['q'] = quick_score(s, i, W, story, any_ids)
    # the best one or two samples of every shot, at least 1.2 s apart
    by_shot = {}
    for i, s in enumerate(samples):
        if s['q'].get('gate') or s['q']['person'] is None: continue
        by_shot.setdefault(s['shot'], []).append(i)
    shortlist = []
    for shot, idx in by_shot.items():
        idx.sort(key=lambda i: -samples[i]['q']['quick'])
        taken = []
        for i in idx:
            if all(abs(samples[i]['t'] - samples[j]['t']) >= 1.2 for j in taken):
                taken.append(i)
            if len(taken) == 2: break
        shortlist += taken
    if not shortlist:                                    # no front face anywhere: fall back to the brightest calm frames
        shortlist = sorted(range(len(samples)), key=lambda i: -samples[i]['q']['quick'])[:pool]
    shortlist.sort(key=lambda i: -samples[i]['q']['quick'])
    shortlist = list(dict.fromkeys(without_graphic(samples, i) for i in shortlist[:pool]))
    frames = read_frames(video, [samples[i]['f'] for i in shortlist])
    shortlist = [i for i in shortlist if samples[i]['f'] in frames]
    offered, wd['ideas'] = lab_proofs(story, samples, shortlist)
    cands = []
    for i in shortlist:
        s = samples[i]
        # the sampled text was carried from a neighbour in places: read this frame's own lettering before cleaning it
        s['texts'] = merge_texts([t for t in s['texts'] if t['role'] != 'found'], [{'role': 'found', 'text': '', 'box': tuple(L['box']), 'cap': L['cap']} for L in real_lines(LT.find_lines(frames[s['f']]))])
        opts = story.options(s['t'], screen_near(samples, i)[1], [x['id'] for x in s['people'] if x.get('id')], lab=offered[i])
        if try_words:
            extra = []
            for wtxt in try_words:
                fl, nt = story.check_words(wtxt)
                extra.append({'words': wtxt.upper(), 'from': 'GIVEN', 'faults': fl, 'notes': nt, 'proved': story.proves(wtxt, s['q'].get('beat')), 'rank': 20 - 6 * len(fl), 'why': 'given with --try-words', 'gap': ST.opens_gap(wtxt)})
            opts = sorted(extra, key=lambda o: -o['rank']) + opts
        best = next((o for o in opts if not o['faults']), None)
        cands.append(candidate(s, i, samples, frames[s['f']], opts, best['words'] if best else '', story, any_ids))
    cands.sort(key=lambda c: -c['score'])
    chosen = pick_six(cands, top)
    # Words: a moment's own gap-opener first. The video's best-proven hook-lab idea is BORROWED ONCE, by the best-scoring
    # moment that has no gap-opener of its own, and marked (lent to every such moment, all six mocks said the same words).
    # Every other moment keeps its own best option, marked flat when it is flat. No two moments carry the same OWN words
    # unless one has no other passing option (the lower-ranked one gives way).
    ideas = [(v['best'], w, v['at']) for w, v in wd['ideas'].items() if not v['faults'] and v['best'] >= BORROW_MIN and ST.opens_gap(w)]
    lend = max(ideas) if ideas else None
    used = set(); out = []
    for c in sorted(chosen, key=lambda c: -c['score']):
        ok = [o for o in c['options'] if not o['faults']]
        own_gap = any(o.get('gap') or o['from'] == 'GIVEN' for o in ok); note = ''
        if not own_gap and lend:
            new = lend[1].upper(); note = f"borrowed: said at {lend[2]:.1f} s, not here. Use it only if this picture shows it."
            lend = None                                                    # lent once
        else:
            pick = next((o for o in ok if word_key(o['words']) not in used), ok[0] if ok else None)
            new = pick['words'] if pick else ''
            if pick: used.add(word_key(new))
            if pick and not ST.opens_gap(new): note = ST.FLAT_NOTE
        if new != c['words']: c = candidate(samples[c['i']], c['i'], samples, c['frame'], c['options'], new, story, any_ids)
        c['words_note'] = note
        if note: c['one_line'] = note; c['watch'] = '; '.join(x for x in (note, c['watch']) if x)
        out.append(c)
    out.sort(key=lambda c: -c['score'])
    return out, cands, wd


# =============================================================== 4. CHECK A FINISHED THUMBNAIL ==============================
BY_EYE = [
    'Cover the words: does the picture alone raise the video\'s question?',
    'Do the words ADD to the title, and does the picture PROVE them?',
    'Holy figures: a calm face at full size, no ring or disc of light at the head, no three-bar cross anywhere.',
    'No arrows, no red circles, no shock face; nothing of the ending is given away.',
    'On a small tile only a smile or surprise is read reliably. Sorrow, fear and anger are not (a study on photographs).',
    'Everything sits where it would in real life: hands on what they hold, nothing floating, nothing cut off awkwardly.',
]


LIGHT_FAIL = (35, 80)       # luma, range: under either the check FAILS (our guess)


def check_image(path, story, words=None, sheet=None, quiet=False):
    """-> (rows [(level, code, message)], facts). Levels: PASS, WARN, FAIL."""
    import cv2
    img = cv2.imread(path)
    rows = []; add = lambda lvl, code, msg: rows.append((lvl, code, msg))
    if img is None: return [('FAIL', 'K0', f'cannot read {path}')], {}
    ih, iw = img.shape[:2]
    OF = SF.OFFICIAL; size = os.path.getsize(path); mb = size / 1048576
    if abs(iw / ih / OF['ratio'] - 1) > OF['ratio_tol']: add('FAIL', 'K0', f'the picture is {iw} x {ih}: a Short\'s thumbnail is 9:16 (YouTube asks for {OF["w"]} x {OF["h"]})')
    elif ih < OF['min_h']: add('FAIL', 'K0', f'the picture is only {ih} px high: YouTube needs at least {OF["min_h"]}')
    elif mb > OF['max_mb']: add('FAIL', 'K0', f'the file is {mb:.0f} MB: YouTube takes at most {OF["max_mb"]} MB')
    elif iw < OF['w'] or ih < OF['h']: add('WARN', 'K0', f'the picture is {iw} x {ih}: YouTube recommends {OF["w"]} x {OF["h"]}: render the still at double size')
    else: add('PASS', 'K0', f'{iw} x {ih}, 9:16, {mb:.1f} MB')
    full = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA if iw > W else cv2.INTER_CUBIC) if (iw, ih) != (W, H) else img
    lines = LT.find_lines(full); sm = LT.summary(lines)
    declared = (words or '').strip()
    # K1 how many words
    n_decl = len(ST.tokens(declared))
    n_words = n_decl if declared else sm['words']
    if declared and not lines: add('WARN', 'K1', f'the words given ("{declared}") were not found in the picture: too dark, another style, or not there')
    if declared and lines:
        letters_decl = len(re.sub(r'[^A-Za-z0-9]', '', declared))
        if abs(letters_decl - sm['letters']) > max(1, 0.2 * letters_decl):
            add('WARN', 'K1', f'the words given have {letters_decl} letters but {sm["letters"]} outlined letters were found in the picture ({sm["words"]} words): is --words right, or is there other lettering in the picture?')
        n_words = max(n_decl, sm['words'])
    if not declared and not lines: add('PASS', 'K1', 'no words found (allowed: then the picture must carry it alone)')
    elif n_words > 3: add('FAIL', 'K1', f'{n_words} words (3 at most)')
    else: add('PASS', 'K1', f'{n_words} word(s)' + (f': {declared.upper()}' if declared else ' (counted from the picture; give --words to check them against the title)'))
    # K2 the words against the title
    if declared:
        faults, notes = story.check_words(declared)
        if faults: add('FAIL', 'K2', 'the words: ' + '; '.join(faults) + (f' (title: "{story.title}")' if story.title else ''))
        else: add('PASS', 'K2', 'the words add to the title, give no answer away, no bait' + (f' (title: "{story.title}")' if story.title else ' (NO TITLE FOUND: give --title)'))
        for nt in notes: add('WARN', 'K2', nt)
        if not story.title: add('WARN', 'K2', 'no title was found, so "adds a word the title lacks" was not checked')
    elif lines: add('WARN', 'K2', 'the words were not given (--words "..."): the title, answer and bait rules were not checked')
    # K4 the face
    faces = F.find_faces(full); face = faces[0] if faces else None
    facts = {'lines': lines, 'faces': faces, 'summary': sm}
    head_share = None
    if face is None:
        add('WARN', 'K4', 'no face with two open eyes was found (shut eyes, a profile, a back view, or an object thumbnail): the standard asks for one big face with its eyes on the viewer; judge by eye')
    else:
        head_share = 2 * face['rx'] / W
        msg = f"the biggest face is {head_share * 100:.0f} % of the picture's width (head centre {face['cx']:.0f}, {face['cy']:.0f})"
        if head_share < 0.20: add('FAIL', 'K4', msg + ': under 20 %, the eyes are specks on a phone tile')
        elif head_share < 0.30: add('WARN', 'K4', msg + ': under 30 %, the face is not read at a glance on the channel grid')
        else: add('PASS', 'K4', msg)
        if len(faces) > 3: add('WARN', 'K4', f'{len(faces)} faces found: one big face is the standard')
        if face['sym'] < 0.6: add('WARN', 'K4', 'one eye is much smaller than the other: a turned head. Eyes on the viewer are stronger')
    # K5 words on the face
    if face is not None and lines:
        hb = (face['cx'] - face['rx'], face['cy'] - face['ry'], face['cx'] + face['rx'], face['cy'] + face['ry'])
        worst = 0.0
        for L in lines:
            x, y, w, h = L['box']; iwid = min(hb[2], x + w) - max(hb[0], x); ihgt = min(hb[3], y + h) - max(hb[1], y)
            if iwid > 0 and ihgt > 0: worst = max(worst, iwid * ihgt / (w * h))
        if worst > 0.10: add('FAIL', 'K5', f'the words lie over the face ({worst * 100:.0f} % of a line)')
        elif worst > 0.0: add('WARN', 'K5', 'the words touch the head: move them up or the head down')
        else: add('PASS', 'K5', 'the words are clear of the face')
    elif lines:
        mid = [L for L in lines if 0.36 * H < L['box'][1] + L['box'][3] / 2 < 0.76 * H]
        if mid: add('FAIL', 'K5', 'words stand in the middle of the picture, where the face belongs, and no open eyes were found there: they lie over the face (the standard puts the words in the top third)')
    # K6a YouTube's safe middle (one region, in surfaces.py; WARN only while its exact meaning is being checked)
    sm_box = SF.safe_middle(W, H); out_of = []
    if face is not None and SF.overlap_share([face['cx'] - face['rx'], face['cy'] - face['ry'], face['cx'] + face['rx'], face['cy'] + face['ry']], sm_box) < 0.98: out_of.append('the face')
    if any(SF.overlap_share([L['box'][0], L['box'][1], L['box'][0] + L['box'][2], L['box'][1] + L['box'][3]], sm_box) < 0.98 for L in lines): out_of.append('words')
    where = f"(on 1080 x 1920: x {sm_box[0]:.0f} to {sm_box[2]:.0f}, y {sm_box[1]:.0f} to {sm_box[3]:.0f})"
    if out_of: add('WARN', 'K6a', f"{' and '.join(out_of)} reach outside YouTube's safe middle {where}")
    else: add('PASS', 'K6a', f"face and words are inside YouTube's safe middle {where}")
    # K6..K8 every surface: cut, covered, still reads
    caps = [L['cap'] / W for L in lines]
    worst_face = worst_words = 'reads'; order = {'reads': 0, 'small': 1, 'lost': 2}
    for s in SF.thumb_surfaces():
        r = SF.read_on(s, head_share, caps)
        heavy = s['weight'] >= 0.15
        trouble = []; soft = []
        if face is not None:
            hb = SF.to_tile(s, [(face['cx'] - face['rx']) / W, (face['cy'] - face['ry']) / H, (face['cx'] + face['rx']) / W, (face['cy'] + face['ry']) / H])
            if SF.inside_share(hb) < 0.95: trouble.append('the head is cut by the crop')
            for what, ov in SF.covers(s, hb)[0]:
                if ov > 0.15: trouble.append('the head is under the ' + what)
        for L in lines:
            x, y, w, h = L['box']; lb = SF.to_tile(s, [x / W, y / H, (x + w) / W, (y + h) / H])
            if SF.inside_share(lb) < 0.97: trouble.append('words are cut by the crop')
            hide, may = SF.covers(s, lb)
            for what, ov in hide: trouble.append('words are under the ' + what)
            for what in may: soft.append(('the ' if what == 'menu dots' else 'on a new upload the ') + what + (' sit' if what == 'menu dots' else ' sits') + ' on the words')
        for x in dict.fromkeys(soft): add('WARN', 'K6', f"{s['name']}: {x}")
        trouble = list(dict.fromkeys(trouble))
        if trouble: add('FAIL' if heavy else 'WARN', 'K6', f"{s['name']}: " + '; '.join(trouble))
        if r.get('face') == 'lost': add('FAIL' if heavy else 'WARN', 'K7', f"{s['name']}: the face is {r['head_deg']:.2f}° wide at the eye ({r['head_mm']:.1f} mm): the eyes are lost (0.8° is the floor)")
        elif r.get('face') == 'small': add('WARN', 'K7', f"{s['name']}: the face is {r['head_deg']:.2f}° wide ({r['head_mm']:.1f} mm): seen, not read at a glance (1.2°)")
        if lines:
            cd, cm = r['caps_deg'], r['caps_mm']; big = max(range(len(cd)), key=lambda n: cd[n]); low = min(range(len(cd)), key=lambda n: cd[n]); RD = SF.READ
            nm = lambda n: f"line {n + 1} of {len(cd)}" + (' (the biggest)' if n == big and len(cd) > 1 else ' (the smallest)' if len(cd) > 1 else '')
            deg = lambda v: f'{v:.2f}' if min(abs(v - RD['word_fail']), abs(v - RD['word_glance'])) > 0.005 else f'{v:.3f}'      # near a limit: one more digit
            if cd[low] < RD['word_fail']: add('FAIL' if heavy else 'WARN', 'K8', f"{s['name']}: {nm(low)} has capitals {deg(cd[low])} degrees high ({cm[low]:.1f} mm): under {RD['word_fail']} it cannot be read without stopping")
            elif cd[big] < RD['word_glance']: add('FAIL' if heavy else 'WARN', 'K8', f"{s['name']}: {nm(big)} has capitals {deg(cd[big])} degrees high ({cm[big]:.1f} mm): under {RD['word_glance']} no line is read at a glance")
            elif cd[low] < RD['word_glance']: add('WARN', 'K8', f"{s['name']}: {nm(low)} has capitals {deg(cd[low])} degrees high ({cm[low]:.1f} mm): readable, but not at a glance ({RD['word_glance']})")
        if r.get('face') and order[r['face']] > order[worst_face]: worst_face = r['face']
        if r.get('words') and order[r['words']] > order[worst_words]: worst_words = r['words']
        facts.setdefault('reads', {})[s['id']] = r
    if not any(c in ('K6',) for _, c, _ in rows): add('PASS', 'K6', 'nothing is cut or covered on any surface')
    if face is not None and worst_face == 'reads': add('PASS', 'K7', 'the face reads at a glance on every surface')
    if lines and worst_words == 'reads': add('PASS', 'K8', 'the words read at a glance on every surface')
    # K9 light and contrast
    li = ME.light(ME.small(full, 270))
    if li['luma'] < LIGHT_FAIL[0] or li['range'] < LIGHT_FAIL[1]: add('FAIL', 'K9', f"light: luma {li['luma']:.0f}, range {li['range']:.0f}: too dark or too flat to see on a feed (fails under {LIGHT_FAIL[0]} or {LIGHT_FAIL[1]}; the floors are 55 and 120)")
    elif li['luma'] < 45 or li['range'] < 110: add('WARN', 'K9', f"light: luma {li['luma']:.0f}, range {li['range']:.0f} (floors 55 and 120): it will sink on a dark feed")
    else: add('PASS', 'K9', f"light: luma {li['luma']:.0f}, range {li['range']:.0f}")
    if face is not None:
        sg = ME.subject_ground(ME.small(full, 270), face['cx'] * 0.25, face['cy'] * 0.25, face['rx'] * 0.25)
        if sg['dL'] < 20: add('WARN', 'K9', f"the face stands only {sg['dL']:.0f} levels off the ground around it (45+ is strong): darken or simplify behind the head")
        else: add('PASS', 'K9', f"the face stands {sg['dL']:.0f} levels off its ground")
    cl = ME.clutter(full, 128)
    if cl['edge'] > 0.26: add('WARN', 'K10', f"busy: {cl['edge'] * 100:.0f} % of the picture is edge at channel-grid size (over 26 %)")
    else: add('PASS', 'K10', f"clutter {cl['edge'] * 100:.0f} % edge at channel-grid size")
    red = ME.red_ring_or_arrow(full)
    if red > ME.RED_MARK: add('WARN', 'K11', f'thin strokes of pure red cover {red * 100:.1f} % of the picture: is that a ring or an arrow? (the standard forbids both)')
    if sheet:
        MK.surface_sheet(full, story.title, 2.0, header='CHECK · ' + os.path.basename(path)).save(sheet)
    return rows, facts


def print_check(path, rows, story):
    fails = sum(1 for r in rows if r[0] == 'FAIL'); warns = sum(1 for r in rows if r[0] == 'WARN')
    print(f"THUMBNAIL CHECK: {path}")
    if story.title: print(f"  title: \"{story.title}\" ({story.title_src})")
    for lvl, code, msg in rows: print(f"  {lvl:4} {code:3} {msg}")
    print('  BY EYE (the tool cannot judge these):')
    for b in BY_EYE: print('    - ' + b)
    print(f"THUMBNAIL CHECK: {'FAIL' if fails else 'PASS'} ({fails} FAIL, {warns} WARN)")
    return fails


def write_evidence(path, rows, name, words):
    """docs/<video>/thumb_check.json: what was checked, when, and every row. -> its path, or None when the video has no docs folder"""
    d = os.path.join(ROOT, 'docs', name or '')
    if not name or not os.path.isdir(d): return None
    import hashlib
    ap = os.path.abspath(path); inside = ap.lower().startswith(ROOT.lower() + os.sep)
    with open(path, 'rb') as f: sha = hashlib.sha1(f.read()).hexdigest()
    ev = {'file': (os.path.relpath(ap, ROOT) if inside else ap).replace('\\', '/'), 'sha1': sha, 'bytes': os.path.getsize(path), 'size': picture_size(path), 'time': datetime.datetime.now().isoformat(timespec='seconds'),
          'words': words, 'verdict': 'FAIL' if any(r[0] == 'FAIL' for r in rows) else 'PASS', 'fails': sum(r[0] == 'FAIL' for r in rows), 'warns': sum(r[0] == 'WARN' for r in rows),
          'rows': [{'level': a, 'code': b, 'message': c} for a, b, c in rows]}
    out = os.path.join(d, 'thumb_check.json')
    with open(out, 'w', encoding='utf-8', newline='\n') as f: json.dump(ev, f, indent=1, ensure_ascii=False); f.write('\n')
    return out


def picture_size(path):
    import cv2
    im = cv2.imread(path); return None if im is None else [int(im.shape[1]), int(im.shape[0])]


# =============================================================== 5. PLANTED FAULTS (for proofs) ============================
PLANTS = {
    'six_words': 'the words replaced by six small ones',
    'on_face': 'the words moved down onto the face',
    'small_face': 'the whole picture shrunk to 38 % on a dark ground, so the face is small',
    'low_words': 'the words moved to the bottom, under the shelf\'s title',
    'dim': 'the picture darkened and flattened',
}


def plant(src, kind, dst):
    import cv2, numpy as np
    img = cv2.imread(src)
    if img is None: raise SystemExit(f'cannot read {src}')
    img = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA) if img.shape[:2] != (H, W) else img
    lines = LT.find_lines(img)
    faces = F.find_faces(img); face = faces[0] if faces else None
    plate, _ = MK.clean_plate(img, [{'role': 'found', 'box': L['box'], 'cap': L['cap'], 'text': ''} for L in lines])
    if kind == 'six_words':
        im = MK.to_pil(plate); from PIL import ImageDraw
        d = ImageDraw.Draw(im); f1 = MK.font(64, 'thumb')
        for j, t in enumerate(('THIS IS WHY', 'HE COMES LATE')):
            b = d.textbbox((0, 0), t, font=f1, stroke_width=5); d.text(((W - (b[2] - b[0])) / 2, 170 + j * 84), t, font=f1, fill=MK.WHITE if j == 0 else MK.YELLOW, stroke_width=5, stroke_fill=MK.BLACK)
        out = MK.to_bgr(im)
    elif kind == 'on_face':
        top = int(face['cy'] - 0.5 * face['ry']) if face else 900
        im, _, _ = MK.draw_words(MK.to_pil(plate), 'TELL NO ONE', head_top_y=None, top=top); out = MK.to_bgr(im)
    elif kind == 'low_words':
        im, _, _ = MK.draw_words(MK.to_pil(plate), 'TELL NO ONE', head_top_y=None, top=1520); out = MK.to_bgr(im)
    elif kind == 'small_face':
        k = 0.38; small = cv2.resize(img, (int(W * k), int(H * k)), interpolation=cv2.INTER_AREA)
        out = np.full_like(img, 14); x, y = (W - small.shape[1]) // 2, int(H * 0.36); out[y:y + small.shape[0], x:x + small.shape[1]] = small
    elif kind == 'dim':
        out = (img.astype(np.float32) * 0.28 + 12).clip(0, 255).astype(np.uint8)
    else:
        raise SystemExit('kinds: ' + ', '.join(f'{k} ({v})' for k, v in PLANTS.items()))
    cv2.imwrite(dst, out)
    return dst


# =============================================================== 6. CALIBRATE THE FACE FINDER ==============================
def calibrate(pairs):
    import cv2, numpy as np
    allr, ally = [], []
    print('DRAWN-FACE FINDER against the probes (clear front faces: eyes open, at most a half turn, 80 % of the face uncovered)')
    for video, probe in pairs:
        pr = P.load(probe); cap = cv2.VideoCapture(video); n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        tot = {'close (head 300 px+)': [0, 0], 'medium (140 to 300 px)': [0, 0], 'far (60 to 140 px)': [0, 0]}; extra = 0; frames = 0; rat, eyy = [], []
        for f in range(0, n, 15):
            cap.set(cv2.CAP_PROP_POS_FRAMES, f); ok, fr = cap.read()
            if not ok: break
            frames += 1; ppl = P.people(pr, f); det = F.find_faces(fr)
            gt = [q for q in ppl if not q['back'] and q['lid'][0] < 0.6 and q['face_clear'] >= 0.8 and abs(q['turn']) < 0.5 and q['rx'] >= 30 and 0 < q['cx'] < W and 0 < q['cy'] < H]
            used = set()
            for q in gt:
                b = 'close (head 300 px+)' if q['rx'] >= 150 else 'medium (140 to 300 px)' if q['rx'] >= 70 else 'far (60 to 140 px)'
                tot[b][1] += 1
                m = [(math.hypot(d['cx'] - q['cx'], d['cy'] - q['cy']), i) for i, d in enumerate(det)]; m = [x for x in m if x[0] < 0.8 * q['rx']]
                if m:
                    i = min(m)[1]; used.add(i); tot[b][0] += 1; rat.append(q['rx'] / det[i]['gap']); eyy.append((det[i]['eye_y'] - q['cy']) / q['rx'])
            extra += sum(1 for i, d in enumerate(det) if i not in used and not any(math.hypot(d['cx'] - q['cx'], d['cy'] - q['cy']) < q['rx'] for q in ppl))
        cap.release()
        print(f"  {os.path.basename(video)}: {frames} frames · " + ' · '.join(f"{k} {a}/{b}" for k, (a, b) in tot.items()) + f" · {extra} faces found that the probe does not list (toys, crowd figures or mistakes)")
        allr += rat; ally += eyy
    if allr:
        print(f"  head half-width / eye distance: median {np.median(allr):.3f} (10th to 90th percentile {np.percentile(allr, 10):.2f} to {np.percentile(allr, 90):.2f}); the finder uses {F.HEAD_RX_PER_GAP}")
        print(f"  eye line below the head's centre, in head half-widths: median {np.median(ally):.3f}; the finder uses {F.EYE_Y_IN_HEAD}")


# =============================================================== 7. MAIN ====================================================
def run_watch(a):
    import cv2
    video = a.video
    name = a.name or re.sub(r'_(v\d+|final|hook\d+).*$', '', os.path.splitext(os.path.basename(video))[0])
    pr = None; probe_note = 'none (faces found by their eyes in the picture, text by its outlined letters)'
    if a.probe:
        pr = P.load(a.probe)
        agree, tries = probe_agrees(video, pr)
        if agree is not None and agree < 0.5:
            print(f"WARNING: the probe {a.probe} does not match this file (skin where it says a face is: {agree * 100:.0f} % of {tries} tries). Using the picture only.")
            pr = None; probe_note = f'`{a.probe}` was given but does not match this file; the picture was used'
        else:
            probe_note = f"`{a.probe}`" + (f" (agrees with the picture at {agree * 100:.0f} % of {tries} checked faces)" if agree is not None else '') + ('' if P.has_cams(pr) else '; it records no 3D camera') + ('' if P.has_texts(pr) else '; it records no kit texts (text found by its outlined letters)')
    story = ST.Story(ROOT, name, a.timings, a.title, a.answer, a.known)
    out = a.out or os.path.join('out', 'thumb', name); os.makedirs(os.path.join(ROOT, out) if not os.path.isabs(out) else out, exist_ok=True)
    outp = os.path.join(ROOT, out) if not os.path.isabs(out) else out
    try_words = [w.strip() for w in a.try_words.split('|') if w.strip()] if a.try_words else None
    chosen, cands, wd = propose(video, story, pr, a.step, a.top, try_words=try_words)
    if not chosen: print('THUMB LAB: no usable moment found'); return 1
    comp = pr.get('comp') if pr else None
    who = ', '.join(story.known)
    if not wd['any_ids']: known_note = 'The probe names nobody' if pr else 'There is no probe, so nobody is named'
    if not wd['any_ids']: known_note += f". \"Known\" could not be judged{' for ' + who if who else ''}: no moment gets those 10 points, so every score here is out of 90. Judge it by eye."
    elif not story.known: known_note = 'Nobody was named as the figure viewers know (use --known): no moment gets those 10 points.'
    elif not wd['known_found']: known_note = f"The known figure \"{who}\" matches no person in the probe: no moment gets those 10 points. Give the ids below with --known."
    else: known_note = f"The figure viewers know: {who}. A moment with that figure gets 10 points for it."
    for c in chosen: c['brief'] = builder_brief(c, pr, story, comp)
    RP.contact_sheet(chosen, os.path.join(outp, 'contact.jpg'), f"{name} · {story.title}")
    RP.frames_sheet(chosen, os.path.join(outp, 'frames.jpg'))
    RP.grid_sheet(chosen, os.path.join(outp, 'grid.png'), story.title)
    for i, c in enumerate(chosen):
        cv2.imwrite(os.path.join(outp, f'{i + 1:02d}_mock.jpg'), c['mock'], [cv2.IMWRITE_JPEG_QUALITY, 92])
        MK.surface_sheet(c['mock'], story.title, 2.0, header=f"{i + 1} · {c['t']:.1f} s · {c['words'] or 'no words'}").save(os.path.join(outp, f'{i + 1:02d}_surfaces.png'))
    meta = {'date': datetime.date.today().isoformat(), 'video': os.path.relpath(video, ROOT).replace('\\', '/') if os.path.isabs(video) else video.replace('\\', '/'), 'dur': wd['dur'], 'probe_note': probe_note, 'out': out.replace('\\', '/'),
            'command': 'python tools/thumb_lab.py ' + ' '.join('"' + x + '"' if ' ' in x or '|' in x else x for x in sys.argv[1:]).replace('\\', '/'), 'known_note': known_note, 'cast': wd['cast'], 'ideas': wd['ideas']}
    if not a.no_md and story.video and os.path.isdir(os.path.join(ROOT, 'docs', story.video)):
        mdp = os.path.join(ROOT, 'docs', story.video, 'thumb_lab.md'); RP.write_md(mdp, name, story, chosen, meta)
    else:
        mdp = os.path.join(outp, 'thumb_lab.md'); RP.write_md(mdp, name, story, chosen, meta)
    with open(os.path.join(outp, 'thumb_lab.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump({'video': meta['video'], 'title': story.title, 'candidates': [{'rank': i + 1, 't': round(c['t'], 2), 'frame': c['f'], 'shot': c['shot'], 'score': round(c['score'], 1), 'words': c['words'],
                   'parts': {k: round(v, 3) for k, v in c['parts'].items()}, 'who': c['who'], 'options': [{k: o[k] for k in ('words', 'from', 'faults', 'proved', 'gap')} for o in c['options']]} for i, c in enumerate(chosen)]}, f, indent=1)
    print(f"THUMB LAB: {name} · {wd['dur']:.1f} s · {len(wd['samples'])} frames looked at in {wd['shots']} shots · {len(cands)} moments scored in full · title \"{story.title}\"")
    print(f"  probe: {probe_note}")
    print('  who is on screen (seconds as the biggest clear face): ' + ' · '.join(f"{'/'.join(r['ids']) or 'unnamed ' + '/'.join(r['rids'][:2])} {r['secs']:.1f}{' KNOWN' if r['known'] else ''}" for r in wd['cast'][:8]))
    print('  ' + known_note)
    for w, v in wd['ideas'].items(): print(f"  idea \"{w}\": best proof {v['best']:.2f}" + (f" at {v['at']:.1f} s" if v['at'] is not None else '') + f", offered at {v['moments']} moment(s)" + (' · FAILS the rules: ' + '; '.join(v['faults']) if v['faults'] else ''))
    for i, c in enumerate(chosen):
        print(f"  {i + 1}. {c['t']:5.1f} s  score {c['score']:5.1f}  {c['words'] or '(no words)':22}  {c['why']}")
        if c['watch']: print(f"       watch: {c['watch']}")
    print(f"  page: {os.path.relpath(mdp, ROOT)}   pictures: {out}/contact.jpg, frames.jpg, grid.png, NN_mock.jpg, NN_surfaces.png")
    print("  These are candidates. Build the pick from the scene with ThumbKit, then: python tools/thumb_lab.py --check <png> --name " + name)
    return 0


def usage(msg):
    print('THUMB LAB: ' + msg); return 2


def main():
    ap = argparse.ArgumentParser(prog='python tools/thumb_lab.py', description='Thumbnail lab: finds the best thumbnail moments in a finished video, mocks them, and checks a finished thumbnail. It never makes the final picture.')
    g = ap.add_argument_group('watch a video')
    g.add_argument('video', nargs='?', help='the finished mp4')
    g.add_argument('--name', help='the video\'s folder name in docs/ (nicholas, furnace ...)')
    g.add_argument('--probe', help='out/qa/<Comp>_probe.json: who is where, which way they look')
    g.add_argument('--timings', help='the word times, when they are not src/data/<name>_words.json')
    g.add_argument('--known', help='the figure viewers already know: names or probe ids, comma separated')
    g.add_argument('--title', help='the YouTube title, when docs/<name>/youtube.md has none')
    g.add_argument('--answer', help='the video\'s answer: no words may give it away')
    g.add_argument('--try-words', help='your own word ideas to try, split by | ("TELL NO ONE|WHY?")')
    g.add_argument('--top', type=int, default=6, help='how many moments to propose (6)')
    g.add_argument('--step', type=int, help='look at every Nth frame (3)')
    g.add_argument('--out', help='folder for the pictures (out/thumb/<name>)')
    g.add_argument('--no-md', action='store_true', help='do not write docs/<name>/thumb_lab.md')
    g = ap.add_argument_group('check a finished thumbnail')
    g.add_argument('--check', metavar='PNG', help='the picture to check; exit 0 pass, 1 fail, 2 usage error')
    g.add_argument('--words', help='the words on it')
    g.add_argument('--sheet', metavar='PNG', help='also draw it on every YouTube surface')
    g.add_argument('--no-write', action='store_true', help='do not write docs/<name>/thumb_check.json')
    g = ap.add_argument_group('about the tool')
    g.add_argument('--surfaces', action='store_true', help='print the table of places a thumbnail is seen')
    g.add_argument('--self-test', action='store_true', help='test the tool on pictures it makes itself')
    g.add_argument('--calibrate-faces', nargs='+', metavar='FILE', help='mp4 probe pairs: how often the face finder agrees with the probe')
    g.add_argument('--plant', nargs='+', metavar='X', help='<thumb.png> <kind> <out.png>: make a faulty copy; kinds: ' + ', '.join(PLANTS))
    a = ap.parse_args()
    if a.self_test:
        from thumb import selftest
        return selftest.run()
    if a.surfaces:
        print('WHERE A SHORT\'S THUMBNAIL IS SEEN (tools/thumb/surfaces.py; measured on the website 2026-12-24: docs/research/TOPTIER_2026-12/02_raw_A_surfaces.md)')
        print('  id | where | width | on the device | shape | what is shown | drawn over it | weight (our guess, NOT a share of views) | how sure')
        for r in SF.table(): print('  ' + ' | '.join(r))
        print('  ' + SF.KEEP_BAND)
        print(f"  reading floors (visual angle): words {SF.READ['word_fail']}° fail, {SF.READ['word_glance']}° at a glance, {SF.READ['word_easy']}° comfortable; face {SF.READ['face_fail']}° fail, {SF.READ['face_glance']}° at a glance")
        print('  ' + SF.NOT_KNOWN)
        return 0
    if a.calibrate_faces:
        v = a.calibrate_faces
        if len(v) % 2: return usage('give pairs: <mp4> <probe> ...')
        calibrate(list(zip(v[0::2], v[1::2]))); return 0
    if a.plant and len(a.plant) == 3 and (a.plant[1] not in PLANTS or picture_size(a.plant[0]) is None): return usage('--plant <thumb.png> <kind> <out.png>; kinds: ' + ', '.join(PLANTS))
    if a.plant:
        if a.plant[0] == 'list' or len(a.plant) != 3:
            print('python tools/thumb_lab.py --plant <thumb.png> <kind> <out.png>; kinds:'); [print(f'  {k}: {v}') for k, v in PLANTS.items()]; return 0
        print('planted:', plant(a.plant[0], a.plant[1], a.plant[2])); return 0
    if a.check:
        story = ST.Story(ROOT, a.name, a.timings, a.title, a.answer, a.known)
        words = a.words if a.words is not None else (ST.pack_thumb_words(ROOT, a.name) if a.name else '')
        if picture_size(a.check) is None: return usage(f'cannot read the picture {a.check}')
        rows, _ = check_image(a.check, story, words, a.sheet)
        bad = print_check(a.check, rows, story)
        if not a.no_write:
            ev = write_evidence(a.check, rows, a.name, words)
            print('  evidence: ' + (os.path.relpath(ev, ROOT).replace('\\', '/') if ev else 'not written (give --name with a video that has a docs folder)'))
        return 1 if bad else 0
    if a.try_words and not a.video:
        story = ST.Story(ROOT, a.name, a.timings, a.title, a.answer, a.known)
        print(f"WORDS against the title \"{story.title}\" and the answer \"{story.answer}\":"); bad = 0
        for wtxt in [w.strip() for w in a.try_words.split('|') if w.strip()]:
            fl, nt = story.check_words(wtxt); bad += 1 if fl else 0
            print(f"  {'FAIL' if fl else 'PASS'}  {wtxt.upper():24} " + ('; '.join(fl + nt) if (fl or nt) else 'adds to the title, no bait, not the answer'))
        return 1 if bad else 0
    if not a.video: ap.print_help(); return 2
    for f in (a.video, a.probe, a.timings):
        if f and not os.path.exists(f): return usage(f'no such file: {f}')
    return run_watch(a)


if __name__ == '__main__':
    sys.exit(main())
