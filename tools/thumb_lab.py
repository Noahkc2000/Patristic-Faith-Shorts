#!/usr/bin/env python
"""THUMBNAIL LAB: our own thumbnail proposer. It WATCHES the finished video and proposes up to six moments that DIFFER,
each with its words (or none), a mock at true size on every YouTube surface, and a brief for the builder. It also CHECKS a
finished thumbnail. Skill: .claude/skills/thumbnail-lab/SKILL.md. Standard: .claude/skills/apostolic-shorts/references/THUMBNAILS.md.

  WATCH AND PROPOSE
    python tools/thumb_lab.py <final.mp4> --name <video> [--probe out/qa/<Comp>_probe.json] [--timings src/data/<name>_words.json]
                              [--title "..."] [--known santa,nick] [--try-words "A|B"] [--top 6] [--step 3] [--out out/thumb/<video>] [--no-md]
      reads   the video; the probe (exact heads, lids, mouths, hands, camera, kit texts); the word timings; and from
              docs/<video>/: hook_lab.json (the thumbnail ideas, who is known, the answer), question.json (the guess, the
              last line), beats.md, youtube.md (the title and the pack's own thumbnail words)
      writes  docs/<video>/thumb_lab.md and, in out/thumb/<video>/: contact.jpg, frames.jpg, grid.png, cover.jpg, NN_mock.jpg, NN_surfaces.png
      The page names THE COVER FRAME first: the one frame of the video, as it is, to choose in the YouTube phone app when no
      thumbnail has been drawn (tools/thumb/cover.py): its time, how long the picture stays the same, the reason, two spares.
      --cover                 only that: prints it and writes cover.jpg and cover.json, no mocks, no page
      --used "ONE SPOT|..."   words already on the channel for another upload of this story: they are refused. Also read from
                              youtube.md, where it says: the first upload's is ... ("ONE / SPOT")
      --answer "his forehead; between his eyes"   after a semicolon: the same answer in other words, refused as well
  CHECK A FINISHED THUMBNAIL
    python tools/thumb_lab.py --check <thumb.png> --name <video> [--words "TELL NO ONE"] [--title "..."] [--sheet out.png] [--no-write]
                              [--keep "the gift:300,1180,160,200"] [--accept "K12=the cross is a plain one in the scene"]
      writes  docs/<video>/thumb_check.json (the evidence: file, sha1, size, time, verdict, every row); --no-write stops that
      exit    0 PASS (warnings allowed) · 1 FAIL · 2 a usage error
    python tools/thumb_lab.py --fresh <video>       is the evidence still for the picture on disk? exit 0 fresh and PASS · 1 not
  WORDS AND LAYOUT ONLY
    python tools/thumb_lab.py --try-words "TELL NO ONE|HE GOT CAUGHT|SANTA AT NIGHT" --name <video>
    python tools/thumb_lab.py --layout "TELL NO ONE" [--up 2.2] [--points "0.2,0.85"]    head size and ThumbText numbers that fit together
  OTHER
    python tools/thumb_lab.py --surfaces          the surface table the mocks and checks use
    python tools/thumb_lab.py --calibrate-faces <mp4> <probe> [<mp4> <probe> ...]   how well the drawn-face finder does
    python tools/thumb_lab.py --plant <thumb.png> <kind> <out.png>   make a faulty copy for a proof (kinds: --plant list)
    python tools/thumb_lab.py --self-test

WHAT THE SCORE IS (100 points; the weights are our own choice, see the skill for the evidence behind each):
  event 20 (what HAPPENS: a hand at the face, another person's hand at the head, a thing in the air beside it; a resting
  face with idle hands gets nothing) · figure 16 (8 for big and whole, 8 for the figure viewers already know) · eyes 12
  (open, on the viewer, not covered) · ground 10 (the head stands off a dark or plain ground) · story 10 (the moment asks
  the video's question, shows one of the plan's own thumbnail ideas, and does not give the ending away) · one subject 6 ·
  clean 6 (no caption or card baked over the subject, no half face at the edge, no edge the mock had to fill in) ·
  surfaces 6 (it survives every crop and still reads there) · clutter 5 · colour and light 5 · held 4 (a settled, sharp moment).
A candidate is a MOMENT plus a FRAMING plus WORDS. The final is always drawn from the scene code, never a blown-up frame.

THE WORDS (tools/thumb/story.py): the tool does not write words and does not cut them out of the narration. An idea of
the plan goes to the moment that SHOWS it; the plan's pick is lent once to the best moment when that one has no words of
its own; words the video itself puts on screen are used when they open a question; otherwise the mock has NO words.
THE LAYOUT (tools/thumb/layout.py): head size and word place are worked out together and judged by the rules --check uses."""
import argparse, datetime, json, math, os, re, sys, tempfile

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from thumb import probe as P, faces as F, letters as LT, measure as ME, story as ST, mock as MK, surfaces as SF, report as RP, layout as LY, happen as HP, marks as MA, evidence as EV, cover as CV   # noqa: E402

W, H = 1080, 1920
WEIGHTS = {'event': 20, 'figure': 16, 'eyes': 12, 'ground': 10, 'story': 10, 'one': 6, 'clean': 6, 'surfaces': 6, 'clutter': 5, 'colour': 5, 'held': 4}
REST = 0.30               # under this much 'event' the picture is a resting face with idle hands (our guess)
LOOKS_AT = 0.85           # a three-quarter face whose eyes are on the thing that happens counts this much as 'eyes' (on the viewer = 1; our guess)
HAPPENS_MIN = 0.6         # a thing found moving beside the head counts from here: on three videos 22 of 23 such finds were real, under it most were not
IN_FIRE = 0.75             # a face with living fire all round it counts this much as 'something happens' (a hand at the face = 1; our guess)
FILL_MAX = 0.30           # a mock whose visible middle is this much filled-in edge is not proposed while others remain (our guess)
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


def hat_rooms(samples, shortlist, frames):
    """one hat, one height. The top of the hair or hat is measured in every shortlisted frame of a person (at the face the
    picture shows, lettering left out), and each of that person's frames gets the room that most of them agree on
    (faces.typical_room), in head half-widths above the bare crown: 'hat_room'. One frame alone is wrong too often: in
    Goliath's first shot the video's own headline lies over the helmet and hides its spike; behind the bowed father of
    the Nicholas video the wall was taken for a hat. Where no two frames agree nothing is set, and the mock measures
    its own frame."""
    seen = []
    for i in shortlist:
        s = samples[i]; p = s['q'].get('person')
        if not p or p.get('nobody') or p.get('back'): continue
        fr = frames[s['f']]
        avoid = [tuple(t['box']) for t in s.get('texts') or [] if t.get('box')] + [tuple(L['box']) for L in LT.find_lines(fr)]
        r = F.hat_room(fr, p, avoid)
        if r is not None: seen.append((p, r))
    wear = lambda p: (p.get('look') or {}).get('head')
    for i in shortlist:
        p = samples[i]['q'].get('person')
        if not p: continue
        room = F.typical_room([r for q, r in seen if (q is p or same_person(p, q)) and wear(q) == wear(p)])
        if room is not None: p['hat_room'] = room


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
    """is this person one the viewers know? `known` holds names or probe ids, or a ROBE COLOUR as the page prints it
    ('#8e2a22'): the way to name a figure when the probe names nobody (rig ids change from frame to frame, a robe does not)"""
    ids = [str(person.get(k) or '').lower() for k in ('id', 'rid')]
    robe = str((person.get('look') or {}).get('robe') or '').lower()
    for k in known:
        if k in ids or (k.startswith('#') and k == robe): return True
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


def event_group(q):
    """the kind of thing that happens, for telling twins apart: 'rest' (a resting face, idle hands) · 'feeling' (lids or
    mouth doing something, hands idle) · 'hand_at_face' (the person's own hand at the face) · 'gesture' (their own hand
    raised or holding; or a thing found moving that is joined to their arm, which is their own hand too) · 'thing' (a thing
    free in the air, or reaching in from the edge) · 'other_hand' (another person's hand at the head)"""
    k, kind = q.get('event', 0.0), q.get('event_kind', 'rest')
    if k < REST or kind == 'rest': return 'rest'
    if kind == 'face': return 'feeling'
    if kind == 'own_hand': return 'hand_at_face' if q.get('gest_k', 0) >= 1.0 else 'gesture'
    if kind == 'thing' and k < 0.8: return 'gesture'
    return kind                                             # 'fire' too: a calm man inside a fire is a picture of its own


def happening(samples, i, p, ppl, story=None):
    """WHAT HAPPENS in the picture -> (k 0..1, word, kind, box in frame px or None). kind: 'own_hand' (the person's own
    hand at the face, raised, or holding), 'other_hand' (another person's hand at the head), 'thing' (a thing in the air,
    or one that has just come beside the head), 'fire' (living fire all round the head, at a moment where the story speaks
    of fire), 'face' (lids or mouth doing something), 'rest' (a resting face, idle hands)"""
    gest_k, gest_word = P.gesture(p); feel_k, feel_word = P.feeling(p)
    best = (gest_k, gest_word, 'own_hand', None) if gest_k > 0 else (0.0, '', 'rest', None)
    if samples is not None and not p.get('nobody'):
        h = HP.what_happens(samples, i, p, ppl)
        if h['k'] >= HAPPENS_MIN and h['k'] > best[0]: best = (h['k'], h['word'], h['kind'], h['box'])
    if story is not None and samples is not None and not p.get('nobody') and best[0] < IN_FIRE and story.speaks_of(samples[i]['t'], ST.FIRE_WORDS):
        k = IN_FIRE * HP.fire_round(samples, i, p)[0]
        if k > best[0]: best = (k, 'fire all round the head', 'fire', None)
    if 0.5 * feel_k > best[0]: best = (0.5 * feel_k, feel_word, 'face', None)
    if best[0] < REST: best = (best[0], 'a resting face, idle hands', 'rest', None)
    return best


def quick_score(s, i, W_, story, any_ids, samples=None):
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
    shock = P.shock_face(p)
    ev_k, ev_word, ev_kind, ev_box = happening(samples, i, p, ppl, story)
    if shock: ev_k, ev_kind = 0.0, 'rest'
    if ev_box is not None and ev_kind in ('thing', 'other_hand') and ev_k >= HAPPENS_MIN and tw < LOOKS_AT and tw >= 0.35 and p.get('eye_dx') is not None:
        ex = ev_box[0] + ev_box[2] / 2 - p['cx']        # a three-quarter face that looks AT the thing that happens is not looking away
        if abs(p['eye_dx']) >= 0.05 and p['eye_dx'] * ex > 0 and abs(ex) > 0.8 * p['rx']: tw = LOOKS_AT; eyes_word = 'on what happens'
    eyes = op * tw * clear_s
    if p.get('seen') is False: eyes = min(eyes, 0.35); eyes_word = 'the eyes do not show as open in this picture'
    out.update({'eyes': eyes, 'shock': shock, 'open': op, 'toward': tw, 'eyes_word': eyes_word, 'feel_k': feel_k, 'feel_word': feel_word, 'gest_k': gest_k, 'gest_word': gest_word,
                'event': ev_k, 'event_word': ev_word, 'event_kind': ev_kind, 'event_box': ev_box,
                'known': kn, 'known_word': kn_word, 'size_s': size_s, 'whole_s': whole_s, 'one_s': one_s, 'others': len(others), 'clean_s': clean_s, 'text_over_head': over})
    figure = 0.5 * size_s * whole_s + 0.5 * kn
    out['figure_s'] = figure
    q = WEIGHTS['figure'] * figure + WEIGHTS['eyes'] * out['eyes'] + WEIGHTS['event'] * ev_k + WEIGHTS['one'] * one_s + WEIGHTS['clean'] * clean_s + WEIGHTS['story'] * 0.7 * place + 4 * ramp(s['luma'], 35, 60) * ramp(s['range'], 80, 130)
    out['quick'] = q
    out['gate'] = 'back of the head' if p['back'] else 'eyes shut' if (op < 0.25 and ev_k < 0.6) else ''        # shut eyes are allowed only when something happens to them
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


def head_under_words(cand):
    """does ANOTHER person's head lie under the mock's words? -> the share of the words' box it fills. The layout only knows
    the main head: the king's hat behind WHO IS FOURTH? was seen by a reader, not by the tool."""
    rf, lines = cand['info']['reframe'], cand['info']['plan'].get('lines') or []; worst = 0.0
    for q in cand['people']:
        if q is cand['person'] or q['rx'] < 0.3 * cand['person']['rx']: continue
        x0, x1 = [(q['cx'] + s * q['rx'] - rf['x0']) * rf['k'] for s in (-1, 1)]; y0, y1 = [(v - rf['y0']) * rf['k'] for v in (MK.head_top(q), q['cy'] + q['rx'])]
        for L in lines:
            x, y, w, h = L['box']; over = max(0.0, min(x + w, x1) - max(x, x0)) * max(0.0, min(y + h, y1) - max(y, y0)) / max(1.0, w * h); worst = max(worst, over)
    return worst


def full_score(cand, story, any_ids):
    """everything, after the mock is made. Fills cand['rows'], cand['score'], the reasons and the warnings."""
    q = cand['q']; p = cand['person']; info = cand['info']; pic0 = cand['plain']; hd = info['head']; PL = info['plan']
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
    fill, half = rf['fill'], rf['half']                       # the mock had to invent this share of what the tiles show; another head is cut in half by the edge
    clean *= (1 - 0.5 * ramp(fill, 0.03, FILL_MAX)) * (0.5 if half else 1.0)
    cand['fill'] = fill; cand['half'] = half; cand['under_words'] = head_under_words(cand)
    if cand['under_words'] > 0.05: clean *= 0.5
    cand['top_cut'] = MK.head_top(q['person']) < -0.06 * q['person']['rx']
    cand['red_mark'] = ME.red_ring_or_arrow(info['plain']) > ME.RED_MARK
    # the surfaces: the layout's own rows, from the very rules --check uses (layout.judge)
    reads = PL['reads']; surf_pts = 0.0; wsum = 0.0; trouble_all = []
    for s in SF.thumb_surfaces():
        r = reads[s['id']]; pts = 1.0
        if r.get('face') == 'lost': pts -= 0.5
        elif r.get('face') == 'small': pts -= 0.2
        if r.get('words') == 'lost': pts -= 0.4
        elif r.get('words') == 'small': pts -= 0.15
        if r.get('trouble'): pts -= 0.4; trouble_all.append(f"{s['id']}: {r['trouble']}")
        surf_pts += s['weight'] * max(0.0, pts); wsum += s['weight']
    surfaces = surf_pts / max(1e-6, wsum)
    unfit = bool(PL['asked']) and not PL['fits']
    if unfit: surfaces *= 0.7
    cand['reads'] = reads
    idea_k = cand.get('idea_k', 0.0)
    story_k = q['place'] if q['place'] <= 0.35 else 0.7 * q['place'] + 0.3 * idea_k          # an idea of the plan never lifts a picture of the ending
    parts = {'event': q['event'], 'figure': q['figure_s'], 'eyes': q['eyes'], 'ground': ground, 'story': story_k, 'one': q['one_s'], 'clean': clean, 'surfaces': surfaces,
             'clutter': clutter, 'colour': colour, 'held': held}
    cand['parts'] = parts; cand['kind'] = event_group(q)
    score = sum(WEIGHTS[k] * parts[k] for k in WEIGHTS)
    soft = [m for lv, code, m in PL['rows'] if lv == 'WARN' and code in ('K6', 'K6h')]
    notes = {
        'event': (q['event_word'] if not q.get('shock') else 'a wide open mouth: a shock face gets nothing here') + ' (hands from the probe, moving things from the picture; brows are not recorded)',
        'figure': f"head {2 * p['rx'] / W * 100:.0f} % of the frame's width in the video, {'whole' if q['whole_s'] > 0.95 else 'partly cut by the frame'}; {q['known_word']}",
        'eyes': f"{q['eyes_word']} (lid {p['lid'][0]:.2f}, turn {p['turn']:+.2f}); {p['face_clear'] * 100:.0f} % of the face clear",
        'ground': f"head {sg['dL']:.0f} levels off its ground (want 45+); the ground is {dark_or_plain} ({sg['ground_edge'] * 100:.0f} % edge)",
        'story': q['place_word'] + (f"; it shows an idea of the plan ({cand['idea_word']})" if idea_k >= ST.PROOF_MIN and q['place'] > 0.35 else ''),
        'one': f"{q['others'] + 1} head(s) of like size in the frame",
        'clean': (f"a baked-in graphic (a verse card or page) covers {gfx * 100:.0f} % of the reframed picture and stays in the mock" if gfx > 0.005 else 'text lies over the head' if on_head > 0.02 else f"{in_crop * 100:.0f} % of the reframed picture is baked-in text" if in_crop > 0.03 else 'no baked-in text in the reframed picture')
                 + (f"; {fill * 100:.0f} % of what the tiles show lies outside the video's frame and was filled in" if fill > 0.03 else '') + ('; another head is cut in half by the edge' if half else '') + ' (lettering is taken out of the mock; the builder draws without any of it)',
        'surfaces': ('; '.join(trouble_all) if trouble_all else 'whole and clear on every surface') + ('; the words do not fit above the head at a size that reads' if unfit else ''),
        'clutter': f"{cl['edge'] * 100:.0f} % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); {cl['patches']} colour patches",
        'colour': f"colourfulness {col:.0f} (45+ is rich); luma {li['luma']:.0f}, range {li['range']:.0f} (floors 55 and 120)",
        'held': f"the head's patch moves {cand['motion']:.1f} levels between neighbours (under 2.5 is a held moment); sharpness {cand['sharp']:.0f}",
    }
    cand['rows'] = [(k, WEIGHTS[k] * parts[k], WEIGHTS[k], notes[k]) for k in WEIGHTS]
    cand['score'] = score
    # plain reasons and warnings
    good = []
    if q['event'] >= 0.6: good.append(q['event_word'])
    if q['size_s'] * q['whole_s'] > 0.75: good.append('the figure is big and whole' + (' and known' if q['known'] >= 1.0 else ''))
    if q['open'] * q['toward'] > 0.85 and q['person'].get('seen') is not False: good.append('eyes open, on the viewer')
    elif q.get('eyes_word') == 'on what happens' and q['open'] > 0.6: good.append('eyes open, on what happens')
    if REST <= q['event'] < 0.6: good.append(q['event_word'])
    if ground > 0.7: good.append(f"stands off a {dark_or_plain} ground")
    if q['one_s'] >= 1.0: good.append('one subject')
    if q['place'] >= 0.9: good.append(q['place_word'])
    watch = []
    if q['place'] <= 0.55: watch.append(q['place_word'])
    if q.get('shock'): watch.append('a wide open mouth reads as a shock face: the standard forbids it (no points for what happens)')
    if cand['top_cut']: watch.append('the top of the head is cut off by the video\'s own frame')
    if cand['red_mark']: watch.append('a red ring or arrow is drawn in this frame: the standard forbids it on a thumbnail')
    if gfx > 0.005: watch.append('a verse card or page is baked into this frame and stays in the mock: the builder draws without it')
    if parts['eyes'] < 0.55: watch.append('eyes: ' + q['eyes_word'])
    if q['event'] < REST and not q.get('shock'): watch.append('a resting face with idle hands: nothing happens in this picture')
    if ground < 0.4: watch.append(f"the head does not stand off its ground ({sg['dL']:.0f} levels): darken or simplify behind it")
    if clutter < 0.35: watch.append('a busy picture: simplify')
    if q['others'] >= 2: watch.append(f"{q['others'] + 1} heads: one face is stronger")
    if half: watch.append('another head is cut in half by the edge of the picture: the builder leaves that person out or brings them in whole')
    if cand['under_words'] > 0.05: watch.append("another person's head or hat lies under the words: the builder moves that person down, aside or out")
    if on_head > 0.02: watch.append('text is baked over the subject in the video frame (the builder draws without it)')
    if rf['zoom'] > 2.4: watch.append(f"the face is small in the video (the mock is blown up {rf['zoom']:.1f}x and soft): judge the idea, not the sharpness")
    if trouble_all: watch.append('surface trouble: ' + '; '.join(trouble_all))
    for m in dict.fromkeys(soft): watch.append(m)
    if PL.get('dropped'): watch.append('a hand below the chin ends up under the search tile\'s title in this layout: lift it in the pose, or it is not seen there')
    if unfit: watch.append(f"the words {PL['asked']} do not fit above this head at a size that reads: shown with no words")
    if any_ids and story.known and not q['known']: watch.append(q['known_word'])
    if fill > 0.10: watch.append(f"{fill * 100:.0f} % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there")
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
    """what the builder needs to draw this candidate from the scene. The layout numbers come from the planner that made
    the mock (layout.plan), so the brief, the mock and --check agree."""
    p = cand['person']; info = cand['info']; rf = info['reframe']; PL = info['plan']; f = cand['f']; q = cand['q']
    said = ' '.join((cand['said'] or '').replace('"', "'").split()).strip("' ")
    if len(said) > 120: said = said[:117].rsplit(' ', 1)[0] + ' ...'
    lines = [f"Moment: {cand['t']:.2f} s = frame {f} of the video" + (f" (comp `{comp}`)" if comp else '') + f"; shot {cand['shot'] + 1}." + (f" Said there: \"{said}\"" if said else ' Nothing is said there.')]
    lines.append(f"Who: {cand['who']}. Keep the pose of this moment: eyes {cand['eyes_word']}; {cand['feel_word']}" + (f"; {cand['gesture_word']}" if cand['gesture_word'] else '') + '.')
    if q['event'] >= REST: lines.append(f"What happens: {q['event_word']}. That is the picture: keep it whole, inside the frame and above y {PL['title_y']:.0f} (the phone's search tile writes the video's title from there down).")
    else: lines.append("What happens: nothing yet (a resting face, idle hands). Give a hand a job that tells the story, or pick another moment.")
    hands = [f"{h['side'].upper()} hand `{h['kind']}`" + (' holding something' if h['held'] else '') for h in p.get('hands', []) if not h['behind']]
    if hands: lines.append('Hands in the frame: ' + ', '.join(hands) + '. Every hand gets a job or leaves the picture.')
    wear = (p.get('look') or {}).get('head')
    topname = 'hat' if wear and wear not in ('none', 'band') else 'helmet or hat' if PL.get('up', 0) > 1.85 else 'hair'
    lines.append(f"Layout (head and words worked out TOGETHER; it passes the check's own rules): the head {PL['share'] * 100:.0f} % of the picture's width ({2 * PL['rx']:.0f} px), "
                 f"its centre at x {rf['head']['cx']:.0f}, y {rf['head']['cy']:.0f}; the top of the {topname} near y {rf['head']['top']:.0f}. A bigger head or lower words put the head under the title: change one and the other must change too "
                 f"(`python tools/thumb_lab.py --layout \"{PL['words'] or 'YOUR WORDS'}\" --up {PL['up']:.3f}" + (' --points "' + '|'.join(f'{dx:.3f},{dy:.3f}' for dx, dy in PL['points']) + '"' if PL['points'] else '') + "` works it out again).")
    if PL['words'] and PL['share'] < 0.45 and not p.get('nobody'):          # a small head: say what holds it down, and what a bigger one costs
        pts = '|'.join(f"{dx:.3f},{dy:.3f}" for dx, dy in PL['points']); cmd = f"python tools/thumb_lab.py --layout \"{PL['words']}\" --up {PL['up']:.3f}" + (f" --points \"{pts}\"" if pts else '')
        free = LY.plan(PL['up'], PL['words'], (), PL['wide']) if PL['points'] else None
        tile = LY.plan(PL['up'], PL['words'], PL['points'], PL['wide'], None, (), True)
        why = [f"the {topname} is tall (its top is {PL['up']:.1f} head half-widths above the head's centre; a bare head has 1.5)"] if PL['up'] > 1.8 else []
        if free and free['fits'] and free['share'] >= PL['share'] + 0.025: why.append(f"the hand must stay above the title (with the hand left to fall under it the head could be {free['share'] * 100:.0f} %)")
        txt = f"Why the head is only {PL['share'] * 100:.0f} %: " + ('; '.join(why) if why else 'the words need their room above it') + '.'
        if tile['fits'] and not tile['fails'] and tile['share'] >= PL['share'] + 0.025:
            txt += (f" A bigger head, {tile['share'] * 100:.0f} %, is possible when the words start at y {tile['lines'][0]['box'][1]:.0f} and not at y {PL['lines'][0]['box'][1]:.0f}: the phone website's big search card "
                    f"(about 5 % of the views by our guess) then cuts the top of the first line. `{cmd} --from-tile` gives those numbers. Your choice; the mock shows the careful one.")
        lines.append(txt)
    if PL['words']:
        caps = ' and '.join(f"{L['cap']:.0f} px" for L in PL['lines'])
        lines.append(f"Words: `{LY.thumbtext(PL['words'], PL)}` (white lead, yellow key). The capitals are {caps} high and run from y {PL['lines'][0]['box'][1]:.0f} to y {PL['words_bottom']:.0f}: {PL['why']}."
                     + (f" Where the words come from: {cand['words_note'].rstrip('.')}." if cand.get('words_note') else ''))
    else:
        lines.append("Words: NONE on this mock. " + (cand.get('words_note') or 'No idea of the plan is shown here.') + " A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.")
    cam = P.camera(pr, f) if pr else None
    face_y = PL['hy'] + 0.03 * PL['rx']
    if cam and p.get('world') is not None:
        eyes = [p['world'][0], p['world'][1] + 0.843 * p.get('h', 1.78), p['world'][2]]
        yaw, elev = P.yaw_elev(cam['cam'], eyes); Hn = P.shot_height(cam['cam'], eyes); Ht = Hn * rf['ch'] / H
        # where that world point is drawn in THIS frame, next to the head's centre: a leaning or nodding figure carries its
        # head away from it, and the still is framed on the point, so the offset goes into the numbers (the first proof
        # still came out 14 px high and 30 px to the side without it)
        ex, ey, _ = P.project(cam['cam'], eyes); kk = PL['rx'] / max(4.0, p['rx'])
        if abs(ex - p['cx']) < 1.5 * p['rx'] and abs(ey - p['cy']) < 1.5 * p['rx']:
            face_y = rf['head']['cy'] + (ey - p['cy']) * kk; aim_x = rf['head']['cx'] + (ex - p['cx']) * kk
        else: aim_x = rf['head']['cx']
        lines.append(f"Camera in the video: pos {[round(v, 2) for v in cam['cam']['pos']]}, target {[round(v, 2) for v in cam['cam']['target']]}, fov {cam['cam']['fov']:.0f}; "
                     f"that is yaw {yaw:.0f}°, elevation {elev:.0f}°, a picture {Hn:.1f} m high at the subject.")
        lines.append(f"Thumbnail camera: `frameExact(0, [{eyes[0]:.2f}, {eyes[1]:.2f}, {eyes[2]:.2f}], {Ht:.2f}, {face_y:.0f}, {yaw:.0f}, {max(-6.0, min(6.0, elev)):.0f}, {min(40, max(28, cam['cam']['fov'])):.0f}, {aim_x:.0f})` "
                     f"(a picture {Ht:.2f} m high puts the head at {PL['share'] * 100:.0f} % of the width; that point of the figure lands at x {aim_x:.0f}, y {face_y:.0f}, which puts the head's centre at x {rf['head']['cx']:.0f}, y {rf['head']['cy']:.0f} in this pose; keep the camera within 6° of level).")
    else:
        lines.append(f"Framing: in the video the head is {2 * p['rx'] / W * 100:.0f} % of the width at ({p['cx']:.0f}, {p['cy']:.0f}). For the thumbnail make it {PL['share'] * 100:.0f} % of the width "
                     f"(the mock zooms {rf['zoom']:.1f}x) with the eyes at y {face_y:.0f}. No 3D camera is recorded for this video: frame it by eye from the scene, then let `--check` measure it.")
    bad = [m for lv, code, m in PL['rows'] if lv != 'PASS']
    seen = next((d for d in F.find_faces(cand['frame']) if math.hypot(d['cx'] - p['cx'], d['cy'] - p['cy']) < 0.6 * p['rx'] and 0.8 < d['rx'] / max(4.0, p['rx']) < 1.25), None) if cand.get('frame') is not None and not p.get('nobody') else None
    reads = (f" In this video's own frame the face finder reads this head {seen['rx'] / p['rx'] * 100 - 100:+.0f} % against the probe, so `--check` will call it about {PL['share'] * seen['rx'] / p['rx'] * 100:.0f} % wide."
             if seen else " The face finder reads a head a little wider or narrower than the plan (about 8 % either way).")
    lines.append(f"The plan's own check: {PL['fails']} FAIL, {PL['warns']} WARN" + (': ' + '; '.join(bad[:3]) if bad else ' on every measured tile') + ". The finished still is measured again with `--check`." + reads
                 + f" It also measures the top of the {topname} against the words: the plan leaves {LY.GAP} px there.")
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
    lines.append(f"Then: take the render lock, `npx remotion still <ThumbComp> {png} --scale=2 --gl=angle`{keep}, and `python tools/thumb_lab.py --check {png} --name {name}" + (f" --words \"{PL['words']}\"" if PL['words'] else '') + ("""` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).""" if q['event'] >= REST else '`.'))
    return lines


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


def story_points(p, q):
    """what belongs to the head's picture, in head half-widths from its centre: the person's hands near the face and the
    thing that happens. -> (hard, soft, wide): hard = at face height or above (kept above the search tile's title),
    soft = lower (kept above it only when that costs little), wide = (leftmost, rightmost) kept inside the picture"""
    rx = max(4.0, p['rx']); hard, soft = [], []; lo, hi = -1.0, 1.0

    def take(x, y, half):
        nonlocal lo, hi
        dx, dy = (x - p['cx']) / rx, (y - p['cy']) / rx
        (hard if dy <= 1.0 else soft).append((dx, dy)); lo = min(lo, dx - half); hi = max(hi, dx + half)
    for h in p.get('hands', []):                            # a hand lies between its wrist and its tip: the probe's tip alone is its far end
        if h['behind'] or math.hypot(h['tip'][0] - p['cx'], h['tip'][1] - p['cy']) >= 1.7 * rx: continue
        w_ = h.get('w') or h['tip']
        take((w_[0] + h['tip'][0]) / 2, (w_[1] + h['tip'][1]) / 2, LY.HAND / 2)
    b = q.get('event_box')
    if b:
        x, y = b[0] + b[2] / 2, b[1] + b[3] / 2
        if abs(x - p['cx']) < 3.2 * rx and -2.6 * rx < y - p['cy'] < 1.6 * rx: take(x, y, min(0.8, b[2] / 2 / rx))
    return hard, soft, (max(-3.4, lo), min(3.4, hi))


def candidate(s, i, samples, fr, opts, words, story, any_ids, shown=(), note=''):
    """one moment + framing + words, scored in full. shown = [(words, match, why)] the plan's ideas this moment shows"""
    import cv2
    q = s['q']; p = q['person']
    if p is None:                                           # an object or a place: frame the middle of the picture
        p = {'cx': W / 2, 'cy': H * 0.45, 'rx': W * 0.25, 'top': H * 0.45 - W * 0.25, 'bottom': H * 0.45 + W * 0.25, 'back': False, 'turn': 0, 'pitch': 0, 'tilt': 0,
             'lid': [P.NEUTRAL_LID, 0, 0], 'm': [18, 0, 0, 0], 'face_clear': 1.0, 'cover': {}, 'cover_n': 0, 'hands': [], 'look': {}, 'body': {}, 'id': None, 'rid': 'nobody', 'nobody': True}
        q.update({'person': p, 'figure_s': 0.0, 'eyes': 0.0, 'event': 0.0, 'event_word': 'no face', 'event_kind': 'rest', 'event_box': None, 'one_s': 1.0, 'open': 0, 'toward': 0, 'eyes_word': 'no face',
                  'feel_word': 'no face', 'gest_word': '', 'gest_k': 0, 'feel_k': 0, 'known': 0.0, 'known_word': 'no figure', 'size_s': 0.0, 'whole_s': 1.0, 'others': -1, 'text_over_head': 0.0, 'shock': False})
    hard, soft, wide = story_points(p, q)
    mockpic, info = MK.compose(fr, p, words, s['texts'], hard, wide, s['people'], None, soft)
    g = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
    best = max(shown, key=lambda x: x[1], default=None)
    c = {'i': i, 'f': s['f'], 't': s['t'], 'shot': s['shot'], 'frame': fr, 'people': s['people'], 'person': p, 'q': q, 'text_boxes': [t['box'] for t in s['texts']], 'plain': info['plain'], 'mock': mockpic, 'info': info,
         'options': opts, 'words': info['words'], 'words_note': note, 'words_from': '', 'shown': list(shown), 'idea_k': best[1] if best else 0.0, 'idea_word': best[0].upper() if best else '',
         'motion': head_motion(samples, i, p), 'sharp': ME.sharp(g, (p['cx'] - p['rx'], p['cy'] - p['rx'], 2 * p['rx'], 2 * p['rx'])),
         'said': story.said_at(s['t'], 0.4), 'beat': q.get('beat'), 'place_word': q['place_word'], 'who': describe(p, q), 'eyes_word': q['eyes_word'], 'feel_word': q['feel_word'], 'gesture_word': q['gest_word'],
         'face_src': 'probe, eyes checked in the picture' if p.get('by') != 'eyes' else 'picture', 'hash': ME.dhash(info['plain'])}
    return full_score(c, story, any_ids)


NO_WORDS = 'no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.'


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


def idea_table(story, samples, shortlist, given=()):
    """the word ideas a PERSON wrote (--try-words first, then the plan's own, its pick first) against every scored moment.
    -> ({i: [(words, match, why)] the ideas that moment shows}, {words: what the page says about the idea})"""
    ideas = [{'words': w, 'picture': '', 'proves': '', 'src': '--try-words', 'pick': False, 'given': True} for w in given] + [dict(x, given=False) for x in story.ideas()]
    table = {}; offered = {i: [] for i in shortlist}
    for idea in ideas:
        w = idea['words']
        if word_key(w) in [word_key(x) for x in table]: continue
        got = []
        for i in shortlist:
            q = samples[i]['q']; extra = (describe(q['person'], q) if q.get('person') else '') + ' . ' + str(q.get('event_word', ''))
            got.append((story.match(idea, samples[i]['t'], screen_near(samples, i)[0], extra), i))
        best = max((m for (m, _), _ in got), default=0.0); at = [i for (m, _), i in got if m == best and best > 0]; n = 0
        for (m, why), i in got:
            if m >= ST.PROOF_MIN and m >= ST.PROOF_SHARE * best: offered[i].append((w, m, why)); n += 1
        faults, notes = story.check_words(w, 'GIVEN' if idea['given'] else 'PLAN')
        table[w] = {'best': best, 'at': samples[at[0]]['t'] if at else None, 'moments': n, 'faults': faults, 'notes': notes, 'src': idea['src'], 'pick': idea['pick'], 'given': idea['given'],
                    'picture': idea['picture'], 'placed': ''}
    return offered, table


SCENE = 6.0              # seconds: the same person twice within this is the same scene, whatever the hands do (our guess)
SEATS = 3                # how many of the plan's ideas get a seat among the proposals
LEND_TOP = 2             # the plan's pick is lent only to one of the best two moments
NEAR_TOP = 0.85          # from the fourth proposal on, a moment must score this share of the best one (our guess): no weak fillers
ENDING = 0.35            # story.place at or under this = a picture of the ending


def twins(c, d):
    """the same person doing the same kind of thing (two resting faces of one person are that). With no probe nobody can be told apart."""
    air = all((x.get('q') or {}).get('event_kind') == 'thing' for x in (c, d))      # a stone beside the head twice is one idea, also when one of them was too weak to be called more than a gesture
    return c['person'].get('by') != 'eyes' and same_person(c['person'], d['person']) and (c['kind'] == d['kind'] or air)


def pick_six(cands, top=6, table=None):
    """up to six that DIFFER. FEWER THAN SIX IS BETTER THAN TWINS OR FILLERS.
      A  each of the plan's ideas gets a seat (three at most): the best moment that SHOWS it, not a picture of the ending
      B  the other seats go by score
    Never, at any step: two moments within a second; the same person twice within six seconds (one scene); a near copy of a
    picture above. In B also never: the same person doing the same thing twice (a moment that is the twin of a SEAT comes
    in only when it scores higher: propose() then decides which of the two stays); a resting face of a person who is
    already there; a frame with the video's own red ring, arrow or big graphic; a picture of the ending; from the fourth
    on, a moment under 85 % of the best score. Afterwards a resting
    face goes when the same person has a picture where something happens, and only one resting face stays beside three
    such pictures. The softer limits (one per shot, three of one person, no filled-in edge, no half face) loosen when
    moments run out."""
    chosen = []
    inn = lambda c: any(c is d for d in chosen)             # by identity: two candidates are never compared as dicts (they hold pictures)
    named = lambda c: c['person'].get('by') != 'eyes'
    bad = lambda c: c.get('red_mark') or c.get('top_cut') or c.get('graphic_share', 0) > 0.10      # a frame nobody would call a thumbnail
    best = max((c['score'] for c in cands), default=0.0)

    def same_scene(c):
        return any(abs(c['t'] - d['t']) < 1.0 or (named(c) and same_person(c['person'], d['person']) and abs(c['t'] - d['t']) < SCENE) or ME.hash_dist(c['hash'], d['hash']) < 5 for d in chosen)

    def twin(c):
        if same_scene(c): return True
        if any(twins(c, d) and not (d.get('seat') and c['score'] > d['score']) for d in chosen): return True
        if c['kind'] != 'rest' or not named(c): return False
        return any(same_person(c['person'], d['person']) for d in chosen) or sum(1 for d in chosen if d['kind'] == 'rest') >= 2
    for w, v in (table or {}).items():                       # A
        if v['faults'] or sum(1 for d in chosen if d.get('seat')) >= SEATS: continue
        shows = [c for c in cands if not inn(c) and any(word_key(x) == word_key(w) for x, _, _ in c['shown'])]
        shows = [c for c in shows if c['q']['place'] > ENDING] or shows
        shows.sort(key=lambda c: (-max(m for x, m, _ in c['shown'] if word_key(x) == word_key(w)), -c['score']))
        c = next((c for c in shows if not bad(c) and not same_scene(c) and not any(twins(c, d) for d in chosen)), None)      # two ideas never bring in one person doing one thing twice
        if c is not None: c['seat'] = w; chosen.append(c)
    for level in (0, 1, 2):                                  # B
        if level == 2 and len(chosen) >= 3: break            # the loosest limits only for a video that has almost nothing to offer
        for c in cands:
            if inn(c) or len(chosen) >= top or bad(c) or twin(c): continue
            if len(chosen) >= 3 and c['score'] < NEAR_TOP * best: continue
            if c['q']['place'] <= ENDING and level < 2: continue
            shots = sum(1 for d in chosen if d['shot'] == c['shot']); beats = sum(1 for d in chosen if c['beat'] and d['beat'] is c['beat'])
            person = sum(1 for d in chosen if same_person(c['person'], d['person']))
            if any(ME.hash_dist(c['hash'], d['hash']) < (10 if level < 2 else 5) for d in chosen): continue
            if shots >= (1 if level == 0 else 2) or (level == 0 and beats >= 2): continue
            if level < 2 and person >= 3: continue
            if level < 2 and (c.get('fill', 0) > FILL_MAX or c.get('half')): continue
            chosen.append(c)
    event = [c for c in chosen if c['kind'] != 'rest']
    for c in [c for c in chosen if c['kind'] == 'rest' and not c.get('seat')]:
        if named(c) and any(same_person(c['person'], d['person']) for d in event): chosen[:] = [x for x in chosen if x is not c]      # the calm version of a picture already there
    rest = sorted((c for c in chosen if c['kind'] == 'rest' and not c.get('seat')), key=lambda c: -c['score'])
    for c in rest[(1 if len(event) >= 3 else 2):]: chosen[:] = [x for x in chosen if x is not c]
    chosen.sort(key=lambda c: -c['score'])
    return chosen


def assign_words(order, table):
    """which words stand on which of the chosen moments (best first). -> {id(candidate): (words, note, from)}
      1 an idea a person wrote goes where it is SHOWN: the best-scoring moment that shows it. One idea, one moment
      2 --try-words that no moment shows are drawn all the same (a person asked to see them), on the best moments left
      3 the plan's PICK is lent once, to the best of the top two moments that has no words yet: marked 'borrowed'
      4 every other moment: the video's own on-screen words there when they open a question; else NO words"""
    taken = {}
    free = lambda: [c for c in order if id(c) not in taken]
    own = lambda c, used=(): next((o for o in c['options'] if o['draw'] and o['from'] == 'SCREEN' and word_key(o['words']) not in used), None)
    over = lambda c: not c.get('seat') and any(d is not c and d.get('seat') and twins(c, d) and c['score'] > d['score'] for d in order)
    for w, v in table.items():
        if v['faults']: continue
        c = next((c for c in free() if c.get('seat') == w), None) or next((c for c in free() if any(word_key(x) == word_key(w) for x, _, _ in c['shown'])), None)
        if c is not None:
            why = next(y for x, _, y in c['shown'] if word_key(x) == word_key(w))
            taken[id(c)] = (w.upper(), ('given with --try-words; ' if v['given'] else "the plan's own idea; ") + why, 'GIVEN' if v['given'] else 'PLAN'); v['placed'] = f"{c['t']:.1f} s"
    for w, v in table.items():
        if v['given'] and not v['faults'] and not v['placed']:
            c = next((c for c in free() if not own(c) and not over(c)), None) or next((c for c in free() if not over(c)), None)
            if c is not None: taken[id(c)] = (w.upper(), 'given with --try-words; the tool found nothing here that shows it', 'GIVEN'); v['placed'] = f"{c['t']:.1f} s (lent)"
    pick = next(((w, v) for w, v in table.items() if v['pick'] and not v['given']), None)
    c = next((c for c in order[:LEND_TOP] if id(c) not in taken and not own(c) and not over(c)), None)
    if pick and not pick[1]['faults'] and c is not None:
        w, v = pick
        said = f"said at {v['at']:.1f} s, not here" if v['at'] is not None and v['best'] >= ST.PROOF_MIN else 'the video does not say it'
        taken[id(c)] = (w.upper(), f"borrowed: the plan's pick ({said}). Use it only if this picture shows it.", 'PLAN')
        v['placed'] = (v['placed'] + ' and ' if v['placed'] else '') + f"lent to {c['t']:.1f} s"
    used = {word_key(w) for w, _, _ in taken.values()}
    for c in free():
        o = None if over(c) else own(c, used)
        if o: taken[id(c)] = (o['words'], "the video's own words on screen at this moment", 'SCREEN'); used.add(word_key(o['words']))
        else: taken[id(c)] = ('', NO_WORDS, '')
    return taken


def split_bar(text): return [w.strip() for w in (text or '').split('|') if w.strip()]


def judge_samples(wd, story):
    """who is who and the quick score of every sample, kept in the samples; -> does the probe name anybody?"""
    samples = wd['samples']
    any_ids = any(q.get('id') for s in samples for q in s['people'])
    wd['cast'] = cast_table(samples, story.known, wd['step'] / wd['fps'])
    wd['known_found'] = any(q.get('known') for s in samples for q in s['people']); wd['any_ids'] = any_ids
    for i, s in enumerate(samples): s['q'] = quick_score(s, i, W, story, any_ids, samples)
    return any_ids


def cover_look(video, samples):
    """the full-size look at a frame about to be named as the cover (thumb/cover.py, pick) -> look(i, a, b)"""
    def look(i, a, b):
        some = sorted({i} | {a + round((b - a) * k / 4) for k in range(5)}); frames = read_frames(video, [samples[k]['f'] for k in some]); s = samples[i]; fr = frames.get(s['f'])
        if fr is None: return 'the frame could not be read'
        some = [k for k in some if samples[k]['f'] in frames]
        if [c for c in MA.find_crosses(fr) if c['bars'] == 3] or MA.find_leaning(fr): return 'a three-bar cross is in the picture'
        head = lambda n: samples[n]['q']['person']; near = lambda n: [tuple(t['box']) for t in samples[n].get('texts') or [] if t.get('box')] + [tuple(L['box']) for L in LT.find_lines(frames[samples[n]['f']])]
        room = F.typical_room([F.hat_room(frames[samples[n]['f']], head(n), near(n)) for n in some])      # one stretch is one person, with or without a probe (hat_rooms needs clothes or an id)
        if room is not None: s['q']['person']['hat_room'] = room
        k = 1080.0 / fr.shape[1]
        lines = [{'role': 'found', 'text': '', 'box': tuple(v * k for v in L['box'])} for L in LT.find_lines(fr)]
        real = {tuple(v * k for v in L['box']) for L in real_lines(LT.find_lines(fr))}; mid = lambda b: abs(b[0] + b[2] / 2 - CV.CAPTION_X) < 70
        s['texts'] = merge_texts(s.get('texts') or [], [t for t in lines if CV.in_caption_band(t['box']) and (t['box'] in real or mid(t['box']))])      # IS, two letters alone, is a caption too, where captions stand (two lion's eyes are not)
        return ''
    return look


def cover_frame(video, wd, story, path=None):
    """the cover frame and its spares (thumb/cover.py) -> {'picks', 'refused', 'line'}; draws cover.jpg when path is given"""
    samples = wd['samples']; heads = [s['q']['person'] for s in samples if s['q'].get('person')]; kept = [(p, p.pop('hat_room', None)) for p in heads]      # measured afresh: --cover alone and the full run must name the same frame
    picks, refused = CV.pick(samples, story, look=cover_look(video, samples))
    for p, room in kept:
        if room is not None: p['hat_room'] = room
        else: p.pop('hat_room', None)
    out = {'picks': picks, 'refused': refused, 'line': CV.one_line(picks[0], wd['dur']) if picks else ''}
    if picks and path: CV.sheet(picks, read_frames(video, [p['f'] for p in picks]), story.title, path)
    return out


def propose(video, story, pr=None, step=None, top=6, pool=18, log=print, try_words=None):
    wd = watch(video, pr, step, log)
    samples = wd['samples']; any_ids = judge_samples(wd, story)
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
    given = list(try_words or [])
    hat_rooms(samples, shortlist, frames)
    offered, wd['ideas'] = idea_table(story, samples, shortlist, given)
    cands = []
    for i in shortlist:
        s = samples[i]
        # the sampled text was carried from a neighbour in places: read this frame's own lettering before cleaning it
        s['texts'] = merge_texts([t for t in s['texts'] if t['role'] != 'found'], [{'role': 'found', 'text': '', 'box': tuple(L['box']), 'cap': L['cap']} for L in real_lines(LT.find_lines(frames[s['f']]))])
        opts = story.options(s['t'], screen_near(samples, i)[1], [x['id'] for x in s['people'] if x.get('id')], lab=[x for x in offered[i] if not wd['ideas'][x[0]]['given']], given=given)
        shown = [x for x in offered[i] if not wd['ideas'][x[0]]['faults']]
        cands.append(candidate(s, i, samples, frames[s['f']], opts, '', story, any_ids, shown))      # ranked with NO words: the words must not choose the picture
    cands.sort(key=lambda c: -c['score'])
    chosen = pick_six(cands, top, wd['ideas'])
    taken = assign_words(chosen, wd['ideas'])
    for c in list(chosen):                               # a better frame of a seat's picture that got no words of its own takes the seat over
        d = next((d for d in chosen if d is not c and d.get('seat') and twins(c, d) and c['score'] > d['score']), None)
        if d is None or taken[id(c)][0] or not any(c is x for x in chosen): continue
        w = d['seat']; taken[id(c)] = (w.upper(), f"the plan's own idea, shown at {d['t']:.1f} s: this is the same person doing the same thing, the better frame of it", 'PLAN')
        c['seat'] = w; chosen = [x for x in chosen if x is not d]; wd['ideas'][w]['placed'] = f"{c['t']:.1f} s (the better frame of {d['t']:.1f} s)"
    out = []
    for c in chosen:
        w, note, src = taken[id(c)]
        if w:
            c2 = candidate(samples[c['i']], c['i'], samples, c['frame'], c['options'], w, story, any_ids, c['shown'], note)
            if c2['info']['fits']: c = c2; c['words_from'] = src
            else: c['words_note'] = f"{w} does not fit above this head at a size that reads: shown with no words"
        else: c['words_note'] = note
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


def title_band():
    """where a tile writes the video's title over the picture, as one band in px of 1080 x 1920 (every such surface together)"""
    bs = [SF.from_tile(s, o['box']) for s in SF.thumb_surfaces() for o in s['over'] if o['what'] == 'title']
    return (0, min(b[1] for b in bs) * H, W, min(H, max(b[3] for b in bs) * H))


def parse_keep(text):
    """--keep "the gift:300,1180,160,200|the lamp:..." -> [(name, x, y, w, h)] in px of a 1080 x 1920 picture, or None when it cannot be read"""
    out = []
    for part in [x for x in (text or '').split('|') if x.strip()]:
        name, _, nums = part.rpartition(':')
        try: x, y, w, h = [float(v) for v in nums.split(',')]
        except Exception: return None
        if w <= 0 or h <= 0: return None
        out.append((name.strip() or 'the named thing', x, y, w, h))
    return out


ACCEPTABLE = ('K12',)      # the only rows a person may accept with a written reason (a finder that reads shapes can be wrong)


def check_image(path, story, words=None, sheet=None, quiet=False, keep=(), accept=None, max_words=3):
    """-> (rows [(level, code, message)], facts). Levels: PASS, WARN, FAIL.
    keep = [(name, x, y, w, h)] the things that carry the story (--keep); accept = {'K12': 'the reason'} (--accept)."""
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
    elif n_words > max_words: add('FAIL', 'K1', f'{n_words} words ({max_words} at most)')
    else: add('PASS', 'K1', f'{n_words} word(s)' + (f': {declared.upper()}' if declared else ' (counted from the picture; give --words to check them against the title)') + (f' (the house rule is 3; --max-words {max_words} was given: the owner asked for a full question)' if n_words > 3 else ''))
    # K2 the words against the title
    if declared:
        faults, notes = story.check_words(declared, 'PLAN', max_words=max_words)
        if faults: add('FAIL', 'K2', 'the words: ' + '; '.join(faults) + (f' (title: "{story.title}")' if story.title else ''))
        else: add('PASS', 'K2', 'the words add to the title, give no answer and no ending away, no bait' + (f' (title: "{story.title}")' if story.title else ' (NO TITLE FOUND: give --title)'))
        for nt in notes: add('WARN', 'K2', nt)
        if not story.title: add('WARN', 'K2', 'no title was found, so "adds a word the title lacks" was not checked')
    elif lines: add('WARN', 'K2', 'the words were not given (--words "..."): the title, answer and bait rules were not checked')
    # K4 the face
    faces = F.find_faces(full); face = faces[0] if faces else None
    if face is not None:                                    # the top of the hair or hat, measured: the words must not sit on it
        face['hat_top'] = F.crown_top(full, face['cx'], face['cy'] - F.CROWN_BELOW * face['rx'], face['rx'], avoid=[tuple(L['box']) for L in lines])   # the words themselves are never part of a hat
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
    # K5 .. K8 place and size on every surface: the rules the layout planner uses (layout.judge), so a brief cannot contradict them
    hands = []
    if face is not None:
        for hnd in MA.hands_in(full, title_band(), face):
            if hnd.get('kind') == 'hand':
                x, y, w, h = hnd['box']; hands.append({'box': (x, y, x + w, y + h), 'what': 'what looks like a hand (skin colour, inked all round)'})
    judged, reads = LY.judge(face, lines, hands, [{'box': (x, y, x + w, y + h), 'what': name} for name, x, y, w, h in keep])
    rows += judged; facts['reads'] = reads; facts['hands'] = hands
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
    # K12 the three-bar cross (the channel's rule since 2026-12-05: no Orthodox cross on a thumbnail)
    three = [c for c in MA.find_crosses(full) if c['bars'] == 3] or MA.find_leaning(full); facts['crosses'] = three
    if three:
        where = '; '.join(f"x {c['box'][0]:.0f}, y {c['box'][1]:.0f}, {c['box'][3]:.0f} px tall" for c in three[:3])
        if accept and accept.get('K12'): add('WARN', 'K12', f"a three-bar cross was found ({where}) and ACCEPTED by a person: {accept['K12']}")
        else: add('FAIL', 'K12', f"a three-bar cross is drawn in the picture ({where}): the channel's rule is no Orthodox cross on a thumbnail. If the finder is wrong, say why with --accept \"K12=...\"")
    else: add('PASS', 'K12', 'no three-bar cross found (one that is shaded, half covered or under about 60 px tall can be missed: look)')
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


def write_evidence(path, rows, name, words, keep=(), accept=None):
    """docs/<video>/thumb_check.json: what was checked, when, and every row. -> its path, or None when the video has no docs folder"""
    d = os.path.join(ROOT, 'docs', name or '')
    if not name or not os.path.isdir(d): return None
    import hashlib
    ap = os.path.abspath(path); inside = ap.lower().startswith(ROOT.lower() + os.sep)
    with open(path, 'rb') as f: sha = hashlib.sha1(f.read()).hexdigest()
    ev = {'file': (os.path.relpath(ap, ROOT) if inside else ap).replace('\\', '/'), 'sha1': sha, 'bytes': os.path.getsize(path), 'size': picture_size(path), 'time': datetime.datetime.now().isoformat(timespec='seconds'),
          'words': words, 'keep': [{'what': k[0], 'box': list(k[1:])} for k in keep], 'accepted': accept or {},
          'verdict': 'FAIL' if any(r[0] == 'FAIL' for r in rows) else 'PASS', 'fails': sum(r[0] == 'FAIL' for r in rows), 'warns': sum(r[0] == 'WARN' for r in rows),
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
    'three_bar': 'a three-bar cross drawn in the top left corner',
    'low_hand': 'a drawn hand put where the phone\'s search tile writes the title',
    'head_low': 'the whole picture moved down by 90 px, so the head sits under the title',
    'words_on_hat': 'the words moved down until their outline touches the top of the hair or hat (a WARN, not a FAIL)',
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
        im, _ = MK.draw_words(MK.to_pil(plate), 'TELL NO ONE', top); out = MK.to_bgr(im)
    elif kind == 'low_words':
        im, _ = MK.draw_words(MK.to_pil(plate), 'TELL NO ONE', 1520); out = MK.to_bgr(im)
    elif kind == 'three_bar':
        out = MA.draw_cross(img, 60, 520, 190, 3)
    elif kind == 'low_hand':
        out = img.copy(); skin = (126, 168, 222); ink = (17, 22, 27); cx, cy = 300, int(title_band()[1]) + 95      # a mitten: palm, four fingers, a thumb, inked all round
        for col, grow in ((ink, 9), (skin, 0)):
            cv2.ellipse(out, (cx, cy), (58 + grow, 70 + grow), 0, 0, 360, col, -1, cv2.LINE_AA)
            for k in range(4): cv2.ellipse(out, (cx - 42 + 28 * k, cy - 78), (13 + grow, 34 + grow), 0, 0, 360, col, -1, cv2.LINE_AA)
            cv2.ellipse(out, (cx + 66, cy - 18), (14 + grow, 36 + grow), -35, 0, 360, col, -1, cv2.LINE_AA)
    elif kind == 'head_low':
        out = np.zeros_like(img); out[90:] = img[:-90]; out[:90] = img[:1]
    elif kind == 'words_on_hat':
        hat = F.crown_top(plate, face['cx'], face['cy'] - F.CROWN_BELOW * face['rx'], face['rx']) if face else None
        if hat is None: hat = (face['cy'] - 1.5 * face['rx']) if face else 700
        _, ls = MK.draw_words(MK.to_pil(plate), 'TELL NO ONE', 300)
        low = max(L['box'][1] + L['box'][3] + LY.STROKE.get(L.get('role'), 12) for L in ls)
        im, _ = MK.draw_words(MK.to_pil(plate), 'TELL NO ONE', 300 + hat - 3 - low); out = MK.to_bgr(im)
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
def save_cover(cover, path, video):
    keep = ('t', 'f', 'score', 'from', 'to', 'hold', 'why', 'weak', 'words', 'said')
    with open(path, 'w', encoding='utf-8', newline='\n') as f:
        json.dump({'video': os.path.basename(video), 'pick': cover['line'], 'picks': [{k: (round(p[k], 2) if isinstance(p[k], float) else p[k]) for k in keep} for p in cover['picks']], 'refused': cover['refused']}, f, indent=1)


def print_cover(cover, out):
    if not cover['picks']: print('  COVER FRAME: none. ' + (', '.join(f'{n} x {k}' for k, n in cover['refused'].items()) or 'no frames')); return
    print('  COVER FRAME (for the phone app, when no thumbnail is drawn): ' + cover['line'])
    if cover['picks'][0]['weak']: print('       weak: ' + cover['picks'][0]['weak'])
    for p in cover['picks'][1:]: print(f"       spare: {CV.clock(p['t'])} (frame {p['f']}, score {p['score']:.0f} against {cover['picks'][0]['score']:.0f})" + (': ' + p['weak'] if p['weak'] else ''))
    print(f'       look at it: {out}/cover.jpg')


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
    story = ST.Story(ROOT, name, a.timings, a.title, a.answer, a.known, used=split_bar(a.used))
    out = a.out or os.path.join('out', 'thumb', name); os.makedirs(os.path.join(ROOT, out) if not os.path.isabs(out) else out, exist_ok=True)
    outp = os.path.join(ROOT, out) if not os.path.isabs(out) else out
    if a.cover:
        wd = watch(video, pr, a.step); judge_samples(wd, story); cover = cover_frame(video, wd, story, os.path.join(outp, 'cover.jpg'))
        save_cover(cover, os.path.join(outp, 'cover.json'), video); print(f"THUMB LAB: {name} · {wd['dur']:.1f} s · {len(wd['samples'])} frames looked at\n  probe: {probe_note}"); print_cover(cover, out)
        return 0 if cover['picks'] else 1
    try_words = split_bar(a.try_words) or None
    chosen, cands, wd = propose(video, story, pr, a.step, a.top, try_words=try_words)
    if not chosen: print('THUMB LAB: no usable moment found'); return 1
    cover = cover_frame(video, wd, story, os.path.join(outp, 'cover.jpg')); save_cover(cover, os.path.join(outp, 'cover.json'), video)
    comp = pr.get('comp') if pr else None
    who = ', '.join(('the figure in robe ' + k.upper()) if k.startswith('#') else k for k in story.known)
    if wd['known_found']: known_note = f"The figure viewers know: {who}. A moment with that figure gets 8 points for it."
    elif not wd['any_ids']:
        known_note = ('The probe names nobody' if pr else 'There is no probe, so nobody is named') + (f". \"Known\" could not be judged{' for ' + who if who else ''}: no moment gets those 8 points, so every score "
                      "here is out of 92. Judge it by eye" + (", or name the figure by its robe colour from the table below: --known \"#8E2A22\"." if pr else '.'))
    elif not story.known: known_note = 'Nobody was named as the figure viewers know (use --known): no moment gets those 8 points.'
    elif not wd['known_found']: known_note = f"The known figure \"{who}\" matches no person in the probe: no moment gets those 8 points. Give the ids below with --known."
    else: known_note = f"The figure viewers know: {who}. A moment with that figure gets 8 points for it."
    for c in chosen: c['brief'] = builder_brief(c, pr, story, comp)
    RP.contact_sheet(chosen, os.path.join(outp, 'contact.jpg'), f"{name} · {story.title}")
    RP.frames_sheet(chosen, os.path.join(outp, 'frames.jpg'))
    RP.grid_sheet(chosen, os.path.join(outp, 'grid.png'), story.title)
    for fn in os.listdir(outp):                          # an earlier run may have proposed more: its own numbered pictures go, nothing else is touched
        if re.fullmatch(r'\d\d_(mock\.jpg|surfaces\.png)', fn) and int(fn[:2]) > len(chosen): os.remove(os.path.join(outp, fn))
    for i, c in enumerate(chosen):
        cv2.imwrite(os.path.join(outp, f'{i + 1:02d}_mock.jpg'), c['mock'], [cv2.IMWRITE_JPEG_QUALITY, 92])
        MK.surface_sheet(c['mock'], story.title, 2.0, header=f"{i + 1} · {c['t']:.1f} s · {c['words'] or 'no words'}").save(os.path.join(outp, f'{i + 1:02d}_surfaces.png'))
    meta = {'date': datetime.date.today().isoformat(), 'video': os.path.relpath(video, ROOT).replace('\\', '/') if os.path.isabs(video) else video.replace('\\', '/'), 'dur': wd['dur'], 'probe_note': probe_note, 'out': out.replace('\\', '/'),
            'command': 'python tools/thumb_lab.py ' + ' '.join('"' + x + '"' if ' ' in x or '|' in x or '#' in x else x for x in sys.argv[1:]).replace('\\', '/'), 'known_note': known_note, 'cast': wd['cast'], 'ideas': wd['ideas'], 'cover': cover,
            'fewer': (f"Only {len(chosen)} of the {len(cands)} scored moments are proposed, not {a.top}. The others were left out on purpose: the same person doing the same thing as a picture above, "
                      "the calm version of a picture above, a picture of the ending, a near copy, a frame with the video's own red ring or graphic, or (from the fourth on) a moment scoring under 85 % of the best one. Fewer is better than twins or fillers.") if len(chosen) < a.top else ''}
    if not a.no_md and story.video and os.path.isdir(os.path.join(ROOT, 'docs', story.video)):
        mdp = os.path.join(ROOT, 'docs', story.video, 'thumb_lab.md'); RP.write_md(mdp, name, story, chosen, meta)
    else:
        mdp = os.path.join(outp, 'thumb_lab.md'); RP.write_md(mdp, name, story, chosen, meta)
    with open(os.path.join(outp, 'thumb_lab.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump({'video': meta['video'], 'title': story.title, 'candidates': [{'rank': i + 1, 't': round(c['t'], 2), 'frame': c['f'], 'shot': c['shot'], 'score': round(c['score'], 1), 'words': c['words'],
                   'words_from': c.get('words_from', ''), 'words_note': c.get('words_note', ''), 'kind': c['kind'], 'layout': {k: round(c['info']['plan'][k], 1) for k in ('share', 'hx', 'hy', 'top', 'lead_size', 'key_size', 'hat_top')},
                   'parts': {k: round(v, 3) for k, v in c['parts'].items()}, 'who': c['who'], 'options': [{k: o[k] for k in ('words', 'from', 'faults', 'proved', 'gap', 'draw')} for o in c['options']]} for i, c in enumerate(chosen)]}, f, indent=1)
    print(f"THUMB LAB: {name} · {wd['dur']:.1f} s · {len(wd['samples'])} frames looked at in {wd['shots']} shots · {len(cands)} moments scored in full · title \"{story.title}\"")
    print(f"  probe: {probe_note}")
    print('  who is on screen (seconds as the biggest clear face): ' + ' · '.join(f"{'/'.join(r['ids']) or 'unnamed ' + '/'.join(r['rids'][:2]) + ' robe ' + str((r['who'].get('look') or {}).get('robe'))} {r['secs']:.1f}{' KNOWN' if r['known'] else ''}" for r in wd['cast'][:8]))
    print('  ' + known_note)
    for w, v in wd['ideas'].items():
        print(f"  idea \"{w}\" ({v['src']}{', the pick' if v['pick'] else ''}): shown best {v['best']:.2f}" + (f" at {v['at']:.1f} s" if v['at'] is not None else '') + (f"; drawn at {v['placed']}" if v['placed'] else '; drawn nowhere') + (' · FAILS the rules: ' + '; '.join(v['faults']) if v['faults'] else ''))
    print_cover(cover, out)
    if len(chosen) < a.top: print(f"  {len(chosen)} moment(s) proposed, not {a.top}: the others were twins or calm copies of these, pictures of the ending, or scored under 85 % of the best")
    for i, c in enumerate(chosen):
        print(f"  {i + 1}. {c['t']:5.1f} s  score {c['score']:5.1f}  {c['words'] or '(no words)':18} head {c['info']['plan']['share'] * 100:.0f} %  {c['why']}")
        if c.get('words_note'): print(f"       words: {c['words_note']}")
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
    g.add_argument('--known', help='the figure viewers already know: names or probe ids, comma separated; when the probe names nobody, a robe colour as the page prints it ("#8E2A22")')
    g.add_argument('--title', help='the YouTube title, when docs/<name>/youtube.md has none')
    g.add_argument('--answer', help='the video\'s answer: no words may give it away')
    g.add_argument('--try-words', help='your own word ideas to try, split by | ("TELL NO ONE|WHY?")')
    g.add_argument('--used', help='words already on the channel for another upload of this story, split by |: they are refused')
    g.add_argument('--cover', action='store_true', help='only name the cover frame: the one frame to choose in the YouTube phone app')
    g.add_argument('--top', type=int, default=6, help='how many moments to propose (6)')
    g.add_argument('--step', type=int, help='look at every Nth frame (3)')
    g.add_argument('--out', help='folder for the pictures (out/thumb/<name>)')
    g.add_argument('--no-md', action='store_true', help='do not write docs/<name>/thumb_lab.md')
    g = ap.add_argument_group('check a finished thumbnail')
    g.add_argument('--check', metavar='PNG', help='the picture to check; exit 0 pass, 1 fail, 2 usage error')
    g.add_argument('--words', help='the words on it')
    g.add_argument('--sheet', metavar='PNG', help='also draw it on every YouTube surface')
    g.add_argument('--no-write', action='store_true', help='do not write docs/<name>/thumb_check.json')
    g.add_argument('--keep', metavar='BOXES', help='what carries the story and must be seen on every tile: "the gift:300,1180,160,200|..." (name:x,y,w,h in px of a 1080 x 1920 picture)')
    g.add_argument('--max-words', type=int, default=3, metavar='N', help='with --check: allow up to N words (3 to 6) when the owner asks for a full question; the reading rows K7 and K8 still decide. Default 3, the house rule')
    g.add_argument('--accept', metavar='K12=WHY', help='accept a K12 row (a three-bar cross found) with a written reason; it is kept in the evidence')
    g.add_argument('--fresh', metavar='VIDEO', help='is docs/<video>/thumb_check.json still for the picture on disk? exit 0 = yes and it passed')
    g = ap.add_argument_group('layout only')
    g.add_argument('--layout', metavar='WORDS', help='head size and ThumbText numbers that fit together for these words ("" = no words)')
    g.add_argument('--up', type=float, default=1.5, help='the top of the hair or hat above the head\'s centre, in head half-widths (bare head 1.5, a tall cap 2.2)')
    g.add_argument('--points', help='what must stay above the title, in head half-widths from the head\'s centre: "0.2,0.85|-1.8,-0.3"')
    g.add_argument('--from-tile', action='store_true', help='let the words start inside the common tile (y 215): a bigger head under a tall hat; the phone website\'s big search card then cuts the first line')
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
    if a.fresh:
        st = EV.state(ROOT, a.fresh)
        print(f"THUMBNAIL EVIDENCE for {a.fresh}: {st['state']} · {st['why']}")
        return 0 if (st['state'] == 'FRESH' and st['verdict'] == 'PASS') else 1
    if a.layout is not None:
        try: pts = [tuple(float(v) for v in x.split(',')) for x in (a.points or '').split('|') if x.strip()]
        except Exception: return usage('--points "dx,dy|dx,dy" in head half-widths from the head\'s centre')
        if any(len(x) != 2 for x in pts): return usage('--points "dx,dy|dx,dy" in head half-widths from the head\'s centre')
        fl, nt = (ST.Story(ROOT, a.name, a.timings, a.title, a.answer, a.known, used=split_bar(a.used)).check_words(a.layout, 'GIVEN') if a.layout.strip() else ([], []))
        wide = (min([-1.0] + [x - LY.HAND / 2 for x, _ in pts]), max([1.0] + [x + LY.HAND / 2 for x, _ in pts]))
        PL = LY.plan(a.up, ' '.join(a.layout.upper().split()), pts, wide, None, (), a.from_tile)
        print(f"LAYOUT for \"{a.layout.upper()}\" above a head whose top is {a.up:.2f} half-widths over its centre" + (f", keeping {len(pts)} point(s) above the title" if pts else ''))
        print(f"  head   {PL['share'] * 100:.0f} % of the width ({2 * PL['rx']:.0f} px); centre x {PL['hx']:.0f}, y {PL['hy']:.0f}; eyes at y {PL['hy'] + 0.03 * PL['rx']:.0f}; top of the hair or hat at y {PL['hat_top']:.0f}")
        print(f"  words  {LY.thumbtext(PL['words'], PL)}" + (f"   capitals {' and '.join(str(round(L['cap'])) + ' px' for L in PL['lines'])}, y {PL['lines'][0]['box'][1]:.0f} to {PL['words_bottom']:.0f}" if PL['lines'] else ''))
        print(f"  why    {PL['why']}")
        for lv, code, m in PL['rows']:
            if lv != 'PASS': print(f"  {lv:4} {code:3} {m}")
        if fl: print('  WORDS FAIL: ' + '; '.join(fl))
        for n in nt: print('  note: ' + n)
        print(f"  the plan's own check: {PL['fails']} FAIL, {PL['warns']} WARN (the finished still is measured with --check)")
        return 1 if (PL['fails'] or fl or not PL['fits']) else 0
    if a.check:
        story = ST.Story(ROOT, a.name, a.timings, a.title, a.answer, a.known, used=split_bar(a.used))
        words = a.words if a.words is not None else (ST.pack_thumb_words(ROOT, a.name) if a.name else '')
        if picture_size(a.check) is None: return usage(f'cannot read the picture {a.check}')
        keep = parse_keep(a.keep)
        if keep is None: return usage('--keep "name:x,y,w,h|name:x,y,w,h" in px of a 1080 x 1920 picture')
        accept = {}
        if a.accept:
            code, _, why = a.accept.partition('=')
            if code.strip() not in ACCEPTABLE or len(why.strip()) < 8: return usage('--accept "K12=the reason in a sentence" (only K12 can be accepted)')
            accept[code.strip()] = why.strip()
        old = EV.state(ROOT, a.name) if a.name else None
        rows, _ = check_image(a.check, story, words, a.sheet, keep=keep, accept=accept, max_words=max(3, min(6, a.max_words or 3)))
        bad = print_check(a.check, rows, story)
        if old and old['state'] in ('STALE', 'NOFILE'): print(f"  note: the last evidence was for another picture ({old['why']})")
        if not a.no_write:
            ev = write_evidence(a.check, rows, a.name, words, keep, accept)
            print('  evidence: ' + (os.path.relpath(ev, ROOT).replace('\\', '/') if ev else 'not written (give --name with a video that has a docs folder)'))
        return 1 if bad else 0
    if a.try_words and not a.video:
        story = ST.Story(ROOT, a.name, a.timings, a.title, a.answer, a.known, used=split_bar(a.used))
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
