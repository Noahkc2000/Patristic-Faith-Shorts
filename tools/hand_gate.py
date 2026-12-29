#!/usr/bin/env python
"""hand_gate.py: no video is delivered with a hand nobody looked at (owner, 2026-12-28).

The owner: "make sure hands are completely fine everytime they are drawn on any video and dont have any hand come out
incorrect or bad ... i dont want to see any hand drawn wrong ever".

What it does. It cuts out EVERY hand of 40 px or more, at every change of pose, from the finished picture, enlarged.
Each hand gets one line in docs/<video>/hands_<tag>.json. The gate passes only when every line has a verdict, two
reviewers who saw nothing else have looked at the same pictures, every fault they named is answered, and the video
has not changed since.

  python tools/hand_gate.py build <mp4> --probe out/qa/<Comp>_probe.json --name <video> [--tag v1] [--every 0.5]
  python tools/hand_gate.py add   <video> --t 12.3 --box 540,960,300 --note "close-up hand, drawn by hand" [--tag v1]
  python tools/hand_gate.py mark  <video> h001,h004-h009 OK [--note "..."] [--tag v1]
  python tools/hand_gate.py check <video> [--tag v1]
  python tools/hand_gate.py --self-test

Verdicts: OK (looked at full size, right) · FIXED (was wrong; the note says what changed, and the pictures are from the
re-render) · HIDDEN (behind a thing or a body, nothing of it shows; note) · NOT-A-HAND (the crop holds no hand; note).

THE SEVEN QUESTIONS for every hand (skill real-hands, section 5):
  1 five fingers, countable (four and a thumb)        5 a held thing is really gripped: fingers round it, the thumb
  2 the thumb is on the right side for THAT hand         on the other side, the arm not showing through it
  3 the side that shows (palm or back) fits the arm   6 a hand that hangs is curled and its thumb is toward the body
  4 the wrist joins the forearm with no step or line  7 a pointing finger is plainly the index finger

HONEST LIMITS. The probe only knows hands drawn by the rig. A close-up hand drawn by hand (an insert, a POV hand) is
not found: put it in with `add`. A verdict can be typed without looking; the two reviewers are the second eye, and
they are another model looking at stills, so they miss some faults and name some that are not there. Stills do not
show a hand that pops for one frame: tools/qa_rig.mjs --jumps and tools/qa_fingers.mjs do that.
"""
import argparse
import json
import os
import shutil
import sys
import tempfile
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
GOOD = ('OK', 'FIXED', 'HIDDEN', 'NOT-A-HAND')
NEED_NOTE = ('FIXED', 'HIDDEN', 'NOT-A-HAND')

BRIEF = """YOU CHECK HANDS, AND ONLY HANDS. You have seen nothing else of this video and you are told nothing about it, on purpose.

THE LOOK (not a fault): simple storybook 2D people, thick ink outlines, flat colour, big heads. Hands are simple but
they are real hands: four fingers and a thumb.

Open every picture `sheet_*.jpg` in this folder, in order. Each sheet holds up to six enlarged pictures of a hand; the
label on each gives its id (h001 ...), the time and "arm L" or "arm R". That is only the drawing's own name for the
arm: it is NOT a promise that it is the person's left or right. Work out left and right yourself, from which way the
person faces and which arm the hand grows from. The hand in question is at the CENTRE of its picture, or the nearest
hand to the centre. Other hands may be in view: judge that one.
If NO hand can be seen at or near the centre (it is hidden behind a body or a thing, or out of the frame), answer
"seen": "no" for that id, leave the other answers "", and go on. Never guess a hand you cannot see.

For EVERY id answer these, from what you can SEE:
0. seen: can you see the hand? (yes / partly / no)
1. fingers: how many fingers and thumbs can you count on it? (a number, or "cannot count")
2. thumb: is the thumb on the correct side for that hand of that person, seen this way round? (yes / no / cannot tell)
   A small hand hanging at the side of a person seen from BEHIND, drawn with no nails or palm lines, is right when its
   thumb is toward the body: do not report that as a swapped hand.
3. side: which side shows: palm, back, or edge? Does that fit the way the arm comes into it? (fits / does not fit)
4. wrist: does the hand join the forearm cleanly, with no step, gap or hard line? (yes / no)
5. grip: if it holds or touches something: do the fingers really go round or rest on it, with the thumb opposite?
   Does the arm or the hand show THROUGH the thing? (grips / fake grip / shows through / holds nothing)
6. hang: if it hangs or rests: is it curled a little, thumb toward the body? (yes / no / not hanging)
7. point: if it points: is it plainly the index finger? (yes / no / not pointing)
Then: fault: "" if the hand is right, or ONE plain sentence saying what a viewer would see wrong.
      sure: high / medium / low.  Do not pad: a right hand gets fault "".

WRITE your answers as JSON to the file {out} in exactly this form:
{{"reviewer": "{who}", "hands": [{{"id": "h001", "seen": "yes", "fingers": "5", "thumb": "yes", "side": "back, fits", "wrist": "yes",
  "grip": "grips", "hang": "not hanging", "point": "not pointing", "fault": "", "sure": "high"}}]}}
Every id on every sheet must be in the list. Read no file outside this folder. Then reply with one line: how many
hands you looked at and how many have a fault."""


def out_dir(name, tag):
    return os.path.join(ROOT, 'out', 'hands', f'{name}_{tag}')


def sheet_path(name, tag):
    return os.path.join(ROOT, 'docs', name, f'hands_{tag}.json')


def load(name, tag):
    p = sheet_path(name, tag)
    if not os.path.exists(p):
        sys.exit(f'FAIL  no hand sheet {os.path.relpath(p, ROOT)}: run `python tools/hand_gate.py build` first')
    return json.load(open(p, encoding='utf-8')), p


def save(d, p):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(d, open(p, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=1)


def same_pose(a, b):
    """Is hand b the same hand in the same pose as a (already cut)? Then it is not cut again."""
    if a['who'] != b['who']:
        return False
    d = ((a['cx'] - b['cx']) ** 2 + (a['cy'] - b['cy']) ** 2) ** 0.5
    if d > 1.5 * max(a['px'], b['px']) + 60:      # a slow camera move carries a still hand a little way: not a new pose
        return False
    if a.get('kind') != b.get('kind') or bool(a.get('held')) != bool(b.get('held')):
        return False
    dr = abs((a.get('roll') or 0) - (b.get('roll') or 0)) % 360
    if min(dr, 360 - dr) > 25:
        return False
    if abs((a.get('ang') or 0) - (b.get('ang') or 0)) > 30:
        return False
    return abs(a['px'] - b['px']) <= 0.3 * max(a['px'], b['px'])


def find_hands(probe, shots, info, every=0.5, min_px=40):
    frames = probe.get('frames', {})
    fps = probe.get('fps', 30)
    sx, sy = info['w'] / probe.get('width', 1080), info['h'] / probe.get('height', 1920)
    keys = sorted(int(k) for k in frames)
    found = []
    for s in shots:
        ts, t = [], s['t0'] + 0.1
        while t < s['t1'] - 0.05:
            ts.append(t)
            t += every
        ts.append(max(s['t0'], s['t1'] - 0.12))
        kept, done = [], set()
        for t in ts:
            if not keys:
                break
            k = min(keys, key=lambda f: abs(f / fps - t))
            if k in done or not (s['t0'] - 0.02 <= k / fps < s['t1']):
                continue
            done.add(k)
            for part in frames.get(str(k), []):
                if part.get('part') not in ('handl', 'handr') or part.get('op', 1) < 0.5:
                    continue
                scr = part.get('scr') or {}
                pts = [v for v in scr.values() if isinstance(v, list) and len(v) == 2]
                if not pts:
                    continue
                xs, ys = [q[0] * sx for q in pts], [q[1] * sy for q in pts]
                cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
                px = max(max(xs) - min(xs), max(ys) - min(ys))
                if px < min_px or not (-20 < cx < info['w'] + 20 and -20 < cy < info['h'] + 20):
                    continue
                inf = part.get('info') or {}
                h = {'shot': s['id'], 't': round(k / fps, 2), 'frame': k, 'who': f"{part.get('rid', '')}:{part['part']}",
                     'side': 'LEFT' if part['part'] == 'handl' else 'RIGHT', 'kind': inf.get('kind', ''),
                     'held': bool(inf.get('held')), 'behind': bool(inf.get('behind')), 'roll': inf.get('roll'),
                     'ang': inf.get('ang'), 'cx': round(cx), 'cy': round(cy), 'px': round(px)}
                # the probe can report one hand two or three times in one frame (the rig is measured in more than one pass)
                # (and one person can be mounted under more than one rig id). Same frame, same side, same place = one hand.
                twin = any(q['frame'] == h['frame'] and q['side'] == h['side'] and
                           ((q['cx'] - h['cx']) ** 2 + (q['cy'] - h['cy']) ** 2) ** 0.5 < 0.3 * max(q['px'], h['px']) + 10 for q in kept)
                if not twin and not any(same_pose(q, h) for q in kept):
                    kept.append(h)
        found += kept
    return found


def cut_crops(video, hands, odir, info):
    from PIL import Image, ImageDraw
    import review_pack as rp
    os.makedirs(odir, exist_ok=True)
    tmp = tempfile.mkdtemp(prefix='hg_')
    by_t = {}
    for h in hands:
        by_t.setdefault(h['t'], []).append(h)
    for t, hs in sorted(by_t.items()):
        full = os.path.join(tmp, f'f_{t:.2f}.png')
        rp.grab(video, t, full)
        if not os.path.exists(full):
            for h in hs:
                h['file'] = ''
            continue
        im = Image.open(full).convert('RGB')
        for h in hs:
            size = h.get('box') or max(260, h['px'] * 3.2)
            half = size / 2
            crop = im.crop([int(h['cx'] - half), int(h['cy'] - half), int(h['cx'] + half), int(h['cy'] + half)])
            crop = crop.resize((520, 520), Image.LANCZOS)
            d = ImageDraw.Draw(crop)
            d.rectangle([0, 0, 520, 30], fill=(0, 0, 0))
            rp.label(d, 6, 4, f"{h['id']}  {h['t']:.2f}s  arm {h['side'][:1]}  {h.get('kind', '')}{'  HOLDS' if h.get('held') else ''}{'  (rig: behind the body)' if h.get('behind') else ''}", 20)
            name = os.path.join(odir, f"{h['id']}.jpg")
            crop.save(name, quality=92)
            h['file'] = os.path.relpath(name, ROOT).replace('\\', '/')
    shutil.rmtree(tmp, ignore_errors=True)
    have = [h for h in hands if h.get('file')]
    for old in [f for f in os.listdir(odir) if f.startswith('sheet_')]:
        os.remove(os.path.join(odir, old))
    for i in range(0, len(have), 6):
        page = Image.new('RGB', (1560, 1040), (20, 20, 20))
        for j, h in enumerate(have[i:i + 6]):
            page.paste(Image.open(os.path.join(ROOT, h['file'])), ((j % 3) * 520, (j // 3) * 520))
            h['sheet'] = f'sheet_{i // 6 + 1:02d}.jpg'
        page.save(os.path.join(odir, f'sheet_{i // 6 + 1:02d}.jpg'), quality=90)


def write_briefs(odir):
    rel = os.path.relpath(odir, ROOT).replace('\\', '/')
    for who in ('a', 'b'):
        open(os.path.join(odir, f'brief_{who}.md'), 'w', encoding='utf-8', newline='\n').write(
            BRIEF.format(out=f'{rel}/review_{who}.json', who=who) + '\n')


def cmd_build(a):
    import review_pack as rp
    video = os.path.abspath(a.mp4)
    if not os.path.exists(video):
        sys.exit(f'FAIL  no video {a.mp4}')
    if not os.path.exists(a.probe):
        sys.exit(f'FAIL  no probe file {a.probe}: run `GL=angle node tools/probe_scene.mjs <Comp> --every 3` on THIS draft')
    info = rp.video_info(video)
    shots, _ = rp.load_shots(os.path.join(ROOT, 'docs', a.name, 'shots.json'), video, info['dur'])
    probe = json.load(open(a.probe, encoding='utf-8'))
    hands = find_hands(probe, shots, info, a.every)
    p = sheet_path(a.name, a.tag)
    extra = []
    if os.path.exists(p):
        old = json.load(open(p, encoding='utf-8'))
        extra = [h for h in old.get('hands', []) if h.get('added')]
        shutil.copyfile(p, p + '.prev')
    for h in extra:
        h['verdict'], h['note_old'] = '', h.get('note', '')
    hands += extra
    for i, h in enumerate(hands):
        h['id'] = f'h{i + 1:03d}'
        h.setdefault('verdict', '')
        h.setdefault('note', '')
    odir = out_dir(a.name, a.tag)
    if os.path.isdir(odir):
        for f in os.listdir(odir):
            if f.startswith(('h', 'review_', 'sheet_')):
                os.remove(os.path.join(odir, f))
    cut_crops(video, hands, odir, info)
    write_briefs(odir)
    d = {'video': a.name, 'tag': a.tag, 'mp4': os.path.relpath(video, ROOT).replace('\\', '/'),
         'mp4_mtime': os.path.getmtime(video), 'mp4_size': os.path.getsize(video),
         'probe': a.probe.replace('\\', '/'), 'probe_older_than_video': os.path.getmtime(a.probe) < os.path.getmtime(video) - 3600,
         'built': time.strftime('%Y-%m-%d %H:%M'), 'crops': os.path.relpath(odir, ROOT).replace('\\', '/'), 'hands': hands}
    save(d, p)
    rel = d['crops']
    print(f"HAND GATE built: {len(hands)} hands of {40} px or more, in {len(shots)} shots · sheets in {rel}/")
    print(f"  the sheet: {os.path.relpath(p, ROOT)}")
    if not hands:
        print('  NO rig hand was found. Hand-drawn close-up hands are not in the probe: put each in with `add`.')
    print(f'  1. Start TWO fresh reviewers (Opus, high), each with one line: "Read {rel}/brief_a.md (the other: brief_b.md) and do exactly what it says."')
    print('  2. Open every sheet yourself at full size. Ask the seven questions of every hand.')
    print(f'  3. python tools/hand_gate.py mark {a.name} h001-h{len(hands):03d} OK --tag {a.tag}   (only the ones that ARE right)')
    print(f'  4. python tools/hand_gate.py check {a.name} --tag {a.tag}   must print PASS before delivery')


def parse_ids(spec, all_ids):
    out = []
    for piece in spec.split(','):
        piece = piece.strip()
        if '-' in piece:
            lo, hi = piece.split('-', 1)
            lo, hi = int(lo.lstrip('h')), int(hi.lstrip('h'))
            out += [f'h{i:03d}' for i in range(lo, hi + 1)]
        elif piece:
            out.append(f"h{int(piece.lstrip('h')):03d}")
    bad = [i for i in out if i not in all_ids]
    if bad:
        sys.exit(f'FAIL  no such hand: {", ".join(bad)}')
    return out


def cmd_mark(a):
    d, p = load(a.name, a.tag)
    v = a.verdict.upper()
    if v not in GOOD:
        sys.exit(f'FAIL  verdict must be one of {", ".join(GOOD)}')
    if v in NEED_NOTE and not a.note:
        sys.exit(f'FAIL  {v} needs --note: say what was changed, or what hides it')
    ids = parse_ids(a.ids, {h['id'] for h in d['hands']})
    for h in d['hands']:
        if h['id'] in ids:
            h['verdict'] = v
            if a.note:
                h['note'] = a.note
    save(d, p)
    print(f'marked {len(ids)} hand(s) {v}')


def cmd_add(a):
    d, p = load(a.name, a.tag)
    cx, cy, size = [float(x) for x in a.box.split(',')]
    h = {'id': f"h{len(d['hands']) + 1:03d}", 'shot': '', 't': round(a.t, 2), 'who': 'added', 'side': a.side.upper(), 'kind': 'drawn by hand',
         'held': False, 'behind': False, 'cx': round(cx), 'cy': round(cy), 'px': round(size / 3.2), 'box': size, 'added': True,
         'verdict': '', 'note': a.note or ''}
    d['hands'].append(h)
    import review_pack as rp
    video = os.path.join(ROOT, d['mp4'])
    cut_crops(video, d['hands'], os.path.join(ROOT, d['crops']), rp.video_info(video))
    save(d, p)
    print(f"added {h['id']} at {a.t:.2f} s; the sheets are rebuilt")


def judge(d, reviews, mp4_mtime=None, mp4_size=None):
    """The gate, as a pure function (the self-test calls it). Returns (fails, warns, counts)."""
    fails, warns = [], []
    hands = d.get('hands', [])
    if mp4_mtime is not None and (abs(mp4_mtime - d.get('mp4_mtime', 0)) > 2 or (mp4_size is not None and mp4_size != d.get('mp4_size'))):
        fails.append('STALE: the video file changed after the hands were cut out. Build again and look again')
    if d.get('probe_older_than_video'):
        warns.append('the probe file is more than an hour older than the video: is it the probe of THIS draft?')
    if not hands and not d.get('no_hands_reason'):
        fails.append('no hand in the sheet. If the video truly shows no hand of 40 px or more, write "no_hands_reason" in the sheet; '
                     'a hand drawn by hand (an insert, a POV hand) is put in with `add`')
    for h in hands:
        if not h.get('file'):
            fails.append(f"{h['id']}: no picture was cut ({h.get('t')} s)")
        v = h.get('verdict', '')
        if v not in GOOD:
            fails.append(f"{h['id']} ({h.get('t')} s, {h.get('side', '')}): no verdict. Look at it at full size")
        elif v in NEED_NOTE and not (h.get('note') or '').strip():
            fails.append(f"{h['id']}: {v} with no note")
    flagged, unseen = {}, {}
    for r in reviews:
        seen = {x.get('id') for x in r.get('hands', [])}
        missing = [h['id'] for h in hands if h['id'] not in seen]
        if missing:
            fails.append(f"reviewer {r.get('reviewer', '?')} did not look at {len(missing)} hand(s): {', '.join(missing[:6])}")
        for x in r.get('hands', []):
            if (x.get('fault') or '').strip():
                flagged.setdefault(x.get('id'), []).append(f"{r.get('reviewer', '?')}: {x['fault']}")
            if str(x.get('seen', 'yes')).strip().lower() == 'no':
                unseen.setdefault(x.get('id'), []).append(r.get('reviewer', '?'))
    if hands and len(reviews) < 2:
        fails.append(f'{len(reviews)} of 2 blind reviewers have looked (out/hands/.../brief_a.md, brief_b.md)')
    for h in hands:
        if h['id'] in flagged and h.get('verdict') == 'OK' and not (h.get('note') or '').strip():
            fails.append(f"{h['id']}: a reviewer named a fault ({flagged[h['id']][0][:90]}) and it is marked OK with no answer. "
                         f"Fix it (FIXED) or say in the note why the reviewer is wrong")
        if h['id'] in unseen and h.get('verdict') == 'OK' and not (h.get('note') or '').strip():
            fails.append(f"{h['id']}: a reviewer could see no hand in this picture and it is marked OK with no note. Mark it HIDDEN and say "
                         f"what hides it, or say in the note where the hand is")
    return fails, warns, {'hands': len(hands), 'flagged': len(flagged), 'reviews': len(reviews)}


def cmd_check(a):
    d, p = load(a.name, a.tag)
    odir = os.path.join(ROOT, d.get('crops', ''))
    reviews = []
    for who in ('a', 'b', 'c', 'd'):
        f = os.path.join(odir, f'review_{who}.json')
        if os.path.exists(f):
            try:
                reviews.append(json.load(open(f, encoding='utf-8')))
            except Exception:
                print(f'WARN  cannot read {f}')
    video = os.path.join(ROOT, d.get('mp4', ''))
    mt = os.path.getmtime(video) if os.path.exists(video) else None
    sz = os.path.getsize(video) if os.path.exists(video) else None
    fails, warns, n = judge(d, reviews, mt, sz)
    for w in warns:
        print('WARN ', w)
    for f in fails:
        print('FAIL ', f)
    if fails:
        print(f"HAND GATE: FAIL · {len(fails)} thing(s) open · {n['hands']} hands · {os.path.relpath(p, ROOT)}")
        sys.exit(1)
    fixed = sum(1 for h in d['hands'] if h.get('verdict') == 'FIXED')
    print(f"HAND GATE: PASS · {n['hands']} hands, each looked at full size · {n['reviews']} blind reviewers · "
          f"{n['flagged']} named by a reviewer, all answered · {fixed} fixed")


def self_test():
    ok = True

    def t(name, cond):
        nonlocal ok
        print(('PASS  ' if cond else 'FAIL  ') + name)
        ok = ok and cond
    H = lambda i, v='OK', note='': {'id': f'h{i:03d}', 't': 1.0, 'side': 'LEFT', 'file': 'x.jpg', 'verdict': v, 'note': note}
    R = lambda who, faults=None, ids=(1, 2): {'reviewer': who, 'hands': [{'id': f'h{i:03d}', 'fault': (faults or {}).get(i, '')} for i in ids]}
    base = {'mp4_mtime': 100.0, 'mp4_size': 5, 'hands': [H(1), H(2)]}
    f, _, _ = judge(base, [R('a'), R('b')], 100.0, 5)
    t('all looked at, two reviewers, nothing named: PASS', not f)
    f, _, _ = judge({**base, 'hands': [H(1), H(2, '')]}, [R('a'), R('b')], 100.0, 5)
    t('a hand with no verdict fails', any('no verdict' in x for x in f))
    f, _, _ = judge(base, [R('a'), R('b')], 500.0, 5)
    t('a video changed after the look fails (STALE)', any('STALE' in x for x in f))
    f, _, _ = judge(base, [R('a'), R('b')], 100.0, 6)
    t('a video of another size fails (STALE)', any('STALE' in x for x in f))
    f, _, _ = judge(base, [R('a')], 100.0, 5)
    t('one reviewer is not enough', any('blind reviewers' in x for x in f))
    f, _, _ = judge(base, [R('a', {2: 'six fingers'}), R('b')], 100.0, 5)
    t('a named fault marked OK with no answer fails', any('named a fault' in x for x in f))
    f, _, _ = judge({**base, 'hands': [H(1), H(2, 'FIXED', 'thumb moved to the body side; re-rendered')]}, [R('a', {2: 'thumb'}), R('b')], 100.0, 5)
    t('a named fault that was FIXED with a note passes', not f)
    f, _, _ = judge({**base, 'hands': [H(1), H(2, 'OK', 'the sixth shape is the staff behind the hand, seen in the frame before')]},
                    [R('a', {2: 'six fingers'}), R('b')], 100.0, 5)
    t('a named fault answered in the note passes', not f)
    f, _, _ = judge(base, [{'reviewer': 'a', 'hands': [{'id': 'h001', 'fault': ''}, {'id': 'h002', 'seen': 'no', 'fault': ''}]}, R('b')], 100.0, 5)
    t('a hand a reviewer could not see, marked OK with no note, fails', any('could see no hand' in x for x in f))
    f, _, _ = judge({**base, 'hands': [H(1), H(2, 'HIDDEN', 'behind the woman in green')]},
                    [{'reviewer': 'a', 'hands': [{'id': 'h001', 'fault': ''}, {'id': 'h002', 'seen': 'no', 'fault': ''}]}, R('b')], 100.0, 5)
    t('the same hand marked HIDDEN with what hides it passes', not f)
    f, _, _ = judge({**base, 'hands': [H(1), H(2, 'HIDDEN')]}, [R('a'), R('b')], 100.0, 5)
    t('HIDDEN with no note fails', any('no note' in x for x in f))
    f, _, _ = judge(base, [R('a', ids=(1,)), R('b')], 100.0, 5)
    t('a reviewer who skipped a hand fails', any('did not look' in x for x in f))
    f, _, _ = judge({'mp4_mtime': 1, 'mp4_size': 1, 'hands': []}, [], 1, 1)
    t('no hands and no reason fails', any('no hand in the sheet' in x for x in f))
    f, _, _ = judge({'mp4_mtime': 1, 'mp4_size': 1, 'hands': [], 'no_hands_reason': 'maps and words only'}, [], 1, 1)
    t('no hands with a reason passes', not f)
    a = {'who': 'r1:handl', 'cx': 500, 'cy': 900, 'px': 80, 'kind': 'relaxed', 'held': False, 'roll': 50, 'ang': 70}
    t('the same hand, hardly moved, is one crop', same_pose(a, {**a, 'cx': 512, 'roll': 58}))
    t('the same hand turned over is a new crop', not same_pose(a, {**a, 'roll': 140}))
    t('the same hand now holding is a new crop', not same_pose(a, {**a, 'held': True}))
    t('the same hand moved across the frame is a new crop', not same_pose(a, {**a, 'cx': 760}))
    t('the other hand is a new crop', not same_pose(a, {**a, 'who': 'r1:handr'}))
    probe = {'fps': 30, 'width': 1080, 'height': 1920, 'frames': {
        '30': [{'rid': 'r1', 'part': 'handl', 'op': 1, 'info': {'kind': 'relaxed', 'roll': 50}, 'scr': {'w': [500, 900], 'x': [560, 960]}},
               {'rid': 'r1', 'part': 'handr', 'op': 1, 'info': {'kind': 'fist'}, 'scr': {'w': [700, 900], 'x': [710, 910]}}],
        '60': [{'rid': 'r1', 'part': 'handl', 'op': 1, 'info': {'kind': 'point', 'roll': 50}, 'scr': {'w': [500, 900], 'x': [560, 960]}}]}}
    probe['frames']['30'].append({'rid': 'r7', 'part': 'handl', 'op': 1, 'info': {'kind': 'relaxed', 'roll': 95}, 'scr': {'w': [505, 905], 'x': [575, 975]}})
    hs = find_hands(probe, [{'id': 's01', 't0': 0.0, 't1': 3.0}], {'w': 1080, 'h': 1920}, 0.5)
    t('find_hands: the big hand twice (two poses), its twin in the same frame once, the 14 px hand never', len(hs) == 2 and all(h['side'] == 'LEFT' for h in hs))
    print('SELF-TEST: ' + ('PASS' if ok else 'FAIL'))
    sys.exit(0 if ok else 1)


def main():
    if '--self-test' in sys.argv:
        self_test()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    b = sub.add_parser('build')
    b.add_argument('mp4')
    b.add_argument('--probe', required=True)
    b.add_argument('--name', required=True)
    b.add_argument('--tag', default='v1')
    b.add_argument('--every', type=float, default=0.5)
    m = sub.add_parser('mark')
    m.add_argument('name')
    m.add_argument('ids')
    m.add_argument('verdict')
    m.add_argument('--note', default='')
    m.add_argument('--tag', default='v1')
    ad = sub.add_parser('add')
    ad.add_argument('name')
    ad.add_argument('--t', type=float, required=True)
    ad.add_argument('--box', required=True, help='cx,cy,size in video pixels')
    ad.add_argument('--side', default='?')
    ad.add_argument('--note', default='')
    ad.add_argument('--tag', default='v1')
    c = sub.add_parser('check')
    c.add_argument('name')
    c.add_argument('--tag', default='v1')
    a = ap.parse_args()
    {'build': cmd_build, 'mark': cmd_mark, 'add': cmd_add, 'check': cmd_check}[a.cmd](a)


if __name__ == '__main__':
    main()
