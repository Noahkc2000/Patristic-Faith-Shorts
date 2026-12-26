#!/usr/bin/env python3
"""HOOK LAB (Ultra T28): choose the first frame, the thumbnail words and the title ON PURPOSE, and log a prediction.

  python tools/hook_lab.py <video>              reads docs/<video>/hook_lab.json, writes docs/<video>/hook_lab.md
  python tools/hook_lab.py <video> --log        the same, and adds the prediction row to docs/opener_log.md (once)
  python tools/hook_lab.py --template <video>   prints a hook_lab.json to fill in
  python tools/hook_lab.py --picture <image>    the picture numbers of one frame (saliency, light, phone-size text)

docs/<video>/hook_lab.json:
  script      the narration file
  words       optional: the word timings of a voice that is already recorded (src/data/<name>_words.json); the scorecard
              then uses the real times, not estimates (a re-cut of a finished video)
  family      the opener family of the pick; each candidate may carry its own `family` and its first-2-second `device`
              (swipe-stopper references/FIRST_2_DEVICES.md): five candidates should come from at least four families
  base_plan   the hook plan fields every candidate shares (see tools/hook_scorecard.py: answer, paid, promise, ...)
  change      the ONE thing this video changes against the last one (TESTING_PLAN: one change a video)
  candidates  FIVE first frames: {id, name, frame0 (what the eye lands on), why, plan: {the fields that differ},
              image | video (frame 0 is taken) (optional), subject_box [x0, y0, x1, y1] as shares of the frame,
              headline "THE WORDS ON FRAME 0"; rough: true for a block-figure frame from the animatic (light and the
              button zone are then not judged); face_box + headline_box (a headline over a head is a fault);
              by_eye: ["what a person saw in the frame"]; script: another narration file when the candidate needs a
              different line 1 (it is then marked NEEDS A SCRIPT CHANGE and is never picked by the tool itself)}
  thumbs      THREE thumbnails: {words (3 at most), picture, proves (what in the picture proves the words)}
  titles      the title options;  search: the phrases people really type for this idea

What it does:
  1 MEANING   each candidate's plan through tools/hook_scorecard.py on the script (55 of its 100 points are meaning)
  2 PICTURE   when a candidate has a picture: light (luma 55+, range 120+), SALIENCY (where the eye is pulled: the share
              of the pull that lands on the subject, and the share under YouTube's own buttons and title), and the
              PHONE TEST (the picture shrunk to phone size: how much of the headline's edge contrast is left)
  3 WORDS     the headline on frame 0: 7 words or fewer, shares a word with line 1, is not the whole of line 1
  4 RANK      score = the scorecard's points, minus 4 for each picture or headline fault; ties go to the earlier proof
  5 THUMBS    three, 3 words or fewer each, each adds a word the title does not have, no bait words
  6 TITLES    60 letters or fewer, the search phrase's words inside the first 40 letters, not all capitals
  7 PREDICT   "stayed to watch" from our own measured videos (four of them: a rough line, said as a band)
The scorecard's G1 GAP GATE applies (2026-12-21): a candidate with no question on screen and no gap word heard by 2 s is
capped at 80, so it cannot be the pick.
The reason for the pick is written from the rows where the winner beat the runner-up. Exit 1 when the best candidate
is under 85, when there are not five candidates or three thumbnails, or when no title passes."""
import json, os, re, subprocess, sys, tempfile

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
BAIT = ['shocking', "you won't believe", 'you wont believe', 'insane', 'crazy', 'exposed', 'destroyed', 'gone wrong', 'mind blowing', 'mind-blowing', 'secret they', 'what happens next', 'must watch', '!!!']
SMALL = set('the a an of to in and is it he she they was that this for not but with you your our his her him them from are were be been have has had what who how why when did do does'.split())
# our measured videos: hook score -> stayed to watch (docs/research/RETENTION_MAX_RESEARCH.md section 2)
MEASURED = [(100, 70.3, 'Joseph'), (75, 59.1, 'Forgive v10'), (65, 50.0, 'Forgive v7'), (80, 60.0, 'Goliath v3 (100 on the old card; 80 under the gap gate)')]

def words(s): return re.findall(r"[A-Za-z0-9’'\-]+", s or '')
def content(s): return [w.lower().strip("’'") for w in words(s) if w.lower() not in SMALL and len(w) > 1]

def _baseline_note():
    """2026-12-24: the plain guess, printed beside every hook-score prediction (tools/predict_log.py)"""
    try:
        import predict_log as PL
        b = PL.band([m['stayed'] for m in PL.load()['measured']])
        band = f"{b['lo']:.0f} to {b['hi']:.0f} %" if b else '57 to 70 %'
    except Exception: band = '57 to 70 %'
    return (f'**Read this beside it:** the plain guess for ANY video of ours is {band} stayed to watch. The straight line above has been scored once against a real '
            'number and it missed (Goliath v3: predicted 70 to 76 %, real 60 %; the line was re-drawn afterwards). Until five scored predictions beat the plain guess, '
            'trust the plain guess. Log this prediction: `python tools/predict_log.py add <video> --lo .. --hi .. --why ".." --change ".."`.')


BASELINE_NOTE = _baseline_note()


def predict(score):
    n = len(MEASURED); mx = sum(a for a, _, _ in MEASURED) / n; my = sum(b for _, b, _ in MEASURED) / n
    k = sum((a - mx) * (b - my) for a, b, _ in MEASURED) / sum((a - mx) ** 2 for a, _, _ in MEASURED); c = my - k * mx
    res = max(abs(b - (c + k * a)) for a, b, _ in MEASURED)
    mid = c + k * min(100, max(50, score)); band = max(4.0, res + 2.0)
    return round(mid - band), round(mid + band), round(mid, 1)

# ---- the picture ------------------------------------------------------------------------------------------------------
def load_frame(c):
    import cv2
    if c.get('image'):
        return cv2.imread(os.path.join(ROOT, c['image']))
    if c.get('video'):
        cap = cv2.VideoCapture(os.path.join(ROOT, c['video'])); cap.set(cv2.CAP_PROP_POS_FRAMES, int(c.get('frame', 0))); ok, fr = cap.read(); cap.release()
        return fr if ok else None
    return None

def saliency(gray):
    """spectral residual saliency (Hou and Zhang 2007): what stands out from the picture's own average look"""
    import cv2, numpy as np
    h, w = gray.shape; sw = 64; sh = max(8, int(round(sw * h / w)))
    g = cv2.resize(gray, (sw, sh), interpolation=cv2.INTER_AREA).astype(np.float32)
    F = np.fft.fft2(g); la = np.log(np.abs(F) + 1e-6); ph = np.angle(F)
    res = la - cv2.blur(la, (3, 3))
    s = np.abs(np.fft.ifft2(np.exp(res + 1j * ph))) ** 2
    s = cv2.GaussianBlur(s.astype(np.float32), (0, 0), 2.5); s -= s.min()
    return s / (s.sum() + 1e-9)

def ui_boxes():
    """Where YouTube's own things lie over the picture, as fractions [x0, y0, x1, y1]. The true shapes on iPhones (skill
    phone-screen, 2026-12-24) from tools/phone/cover_zones.json; the old three boxes when that file is missing."""
    old = [[0, 0.78, 1, 1], [0.85, 0.5, 1, 0.78], [0, 0, 1, 0.08]]
    try:
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'phone', 'cover_zones.json'), encoding='utf-8') as f:
            Z = json.load(f)['zones']
        out = [[q['x0'], q['y0'], q['x1'], q['y1']] for q in Z]
        return out if len(out) >= 4 else old
    except Exception:
        return old


UI_BOXES = ui_boxes()


def picture(frame, subject_box=None, headline_box=None):
    import cv2, numpy as np
    h, w = frame.shape[:2]; gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    luma = float(gray.mean()); lo, hi = np.percentile(gray, [2, 98]); rng = float(hi - lo)
    S = saliency(gray); sh, sw = S.shape
    box = subject_box or [0.15, 0.20, 0.85, 0.58]             # default: the action zone of the frame
    def mass(b): return float(S[int(b[1] * sh):max(int(b[1] * sh) + 1, int(b[3] * sh)), int(b[0] * sw):max(int(b[0] * sw) + 1, int(b[2] * sw))].sum())
    on_subject = mass(box); ui = sum(mass(b) for b in UI_BOXES)
    ys, xs = np.mgrid[0:sh, 0:sw]; cx = float((S * xs).sum() / sw); cy = float((S * ys).sum() / sh)
    flat = np.sort(S.ravel())[::-1]; half = int(np.searchsorted(np.cumsum(flat), 0.5)) + 1; spread = half / flat.size     # share of the frame that holds half the pull
    area = max(1e-6, (box[2] - box[0]) * (box[3] - box[1]))
    # the phone test: shrink to a phone-in-the-hand view (a quarter of the width), bring it back, see how much edge contrast is left
    hb = headline_box or [0.04, 0.08, 0.96, 0.48]
    y0, y1, x0, x1 = int(hb[1] * h), int(hb[3] * h), int(hb[0] * w), int(hb[2] * w); band = gray[y0:y1, x0:x1]
    edges = cv2.Laplacian(band, cv2.CV_32F); strong = np.abs(edges) > 40
    small = cv2.resize(band, (max(8, band.shape[1] // 4), max(8, band.shape[0] // 4)), interpolation=cv2.INTER_AREA)
    back = cv2.resize(small, (band.shape[1], band.shape[0]), interpolation=cv2.INTER_LINEAR)
    g1 = cv2.Sobel(band, cv2.CV_32F, 1, 0) ** 2 + cv2.Sobel(band, cv2.CV_32F, 0, 1) ** 2; g2 = cv2.Sobel(back, cv2.CV_32F, 1, 0) ** 2 + cv2.Sobel(back, cv2.CV_32F, 0, 1) ** 2
    kept = float(np.sqrt(g2[strong].mean() / (g1[strong].mean() + 1e-6))) if strong.sum() > 200 else None
    return {'luma': round(luma, 1), 'range': round(rng, 1), 'on_subject': round(on_subject, 3), 'lift': round(on_subject / area, 2), 'ui': round(ui, 3), 'eye': [round(cx, 2), round(cy, 2)],
            'spread': round(spread, 3), 'text_edges': int(strong.sum()), 'phone_kept': None if kept is None else round(kept, 2)}

def overlap(a, b):
    w = min(a[2], b[2]) - max(a[0], b[0]); h = min(a[3], b[3]) - max(a[1], b[1])
    return max(0.0, w) * max(0.0, h) / max(1e-6, (a[2] - a[0]) * (a[3] - a[1]))

def picture_faults(P, rough=False):
    f = []
    if not rough and (P['luma'] < 55 or P['range'] < 120): f.append(f"light: luma {P['luma']:.0f}, range {P['range']:.0f} (floors 55 and 120)")
    if P['lift'] < 1.0: f.append(f"the eye is not pulled to the subject: its box holds {P['on_subject'] * 100:.0f} % of the pull, less than its share of the frame")
    if not rough and P['ui'] > 0.30: f.append(f"{P['ui'] * 100:.0f} % of the pull sits under YouTube's own title and buttons")
    if P['phone_kept'] is not None and P['phone_kept'] < 0.30: f.append(f"at phone size only {P['phone_kept'] * 100:.0f} % of the text's edge contrast is left (letters too small or too thin)")
    return f

# ---- words ------------------------------------------------------------------------------------------------------------
def headline_faults(h, line1):
    if not h: return ['no words on frame 0 (a headline or captions by 0.5 s is a floor)']
    f = []; n = len(words(h))
    if n > 7: f.append(f'the headline is {n} words (7 at most: it is read in under a second)')
    if not set(content(h)) & set(content(line1)): f.append('the headline shares no word with line 1 (picture, words and voice must say one thing)')
    if n >= 5 and [w.lower() for w in words(h)] == [w.lower() for w in words(line1)]: f.append('the headline is the whole of line 1 (a second copy, not a hook)')
    return f

def thumb_check(th, title_words):
    f = []; ws = words(th.get('words', ''))
    if not ws: f.append('no words')
    if len(ws) > 3: f.append(f'{len(ws)} words (3 at most)')
    if ws and not [w for w in content(th['words']) if w not in title_words]: f.append('adds no word the title does not already have')
    if any(b in th.get('words', '').lower() for b in BAIT): f.append('bait word')
    if not (th.get('picture') or '').strip(): f.append('no picture described')
    if not (th.get('proves') or '').strip(): f.append('does not say what in the picture PROVES the words')
    return f

def title_check(t, search):
    f = []; tw = content(t)
    if len(t) > 60: f.append(f'{len(t)} letters (60 at most)')
    if t.isupper(): f.append('all capitals')
    if any(b in t.lower() for b in BAIT): f.append('bait word')
    best, cover, early = '', 0.0, False
    for ph in search:
        pw = [w for w in content(ph)]
        if not pw: continue
        hit = sum(1 for w in pw if any(w == x or (len(w) > 3 and (x.startswith(w) or w.startswith(x))) for x in tw)) / len(pw)
        if hit > cover: best, cover = ph, hit; head = content(t[:40]); early = any(w in head or any(x.startswith(w) for x in head) for w in pw)
    if search and cover < 0.5: f.append(f'holds under half the words of any search phrase (best: "{best}", {cover * 100:.0f} %)')
    if search and cover >= 0.5 and not early: f.append('the search words come after the first 40 letters')
    return f, best, cover

# ---- the run ----------------------------------------------------------------------------------------------------------
def scorecard(script, plan, words=None):
    with tempfile.TemporaryDirectory() as d:
        pp = os.path.join(d, 'plan.json'); json.dump(plan, open(pp, 'w', encoding='utf-8'))
        src = ['--words', os.path.join(ROOT, words)] if words else ['--script', os.path.join(ROOT, script)]
        p = subprocess.run([sys.executable, os.path.join(HERE, 'hook_scorecard.py'), *src, '--plan', pp], capture_output=True, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
        out = ((p.stdout or b'').decode('utf-8', 'replace') + (p.stderr or b'').decode('utf-8', 'replace')).replace('\r', '')
    m = re.search(r'SCORE (\d+)/100', out)
    rows = {r[0]: (r[1], float(r[2]), float(r[3]), re.sub(r'\s{2,}', ': ', r[4].strip())) for r in re.findall(r'^\s+([SM]\d)\s+(PASS|WARN|FAIL)\s+([\d.]+)/(\d+)\s+(.*)$', out, re.M)}
    proof = re.search(r'first proof at ([\d.]+) s', out)
    return (int(m.group(1)) if m else 0), rows, (float(proof.group(1)) if proof else 99.0), out

def template(v):
    print(json.dumps({'script': f'voiceover/scripts/{v}.txt', 'change': 'the ONE thing this video changes against the last one',
        'base_plan': {'line1_subject': '', 'familiar_named': '', 'hook_kind': 'concrete', 'first_instalment': '', 'key_word': '', 'answer': '', 'promise': '', 'paid': '',
                      'sound_frame0': '', 'event_by_1_3s': '', 'alive_second1': '', 'text_by_0_5s': '', 'cut1_at': 2.2, 'beats_2_7s': 2, 'lit_subject': ''},
        'candidates': [{'id': c, 'name': '', 'frame0': '', 'why': '', 'headline': '', 'plan': {'frame0_subject': '', 'subject_match': True, 'familiar_shown': True, 'cut1_keeps_subject': True}} for c in 'ABCDE'],
        'thumbs': [{'words': '', 'picture': '', 'proves': ''} for _ in range(3)], 'titles': ['', '', ''], 'search': ['', '']}, indent=1, ensure_ascii=False))

def main():
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(2)
    if a[0] == '--template': template(a[1] if len(a) > 1 else 'video'); return
    if a[0] == '--picture':
        import cv2
        fr = cv2.imread(a[1]); P = picture(fr); print(json.dumps(P)); [print('  FAULT ' + x) for x in picture_faults(P)]; return
    v = a[0]; L = json.load(open(os.path.join(ROOT, f'docs/{v}/hook_lab.json'), encoding='utf-8'))
    script = L['script']
    def first_line(path): return re.split(r'(?<=[.!?…"”])\s+', re.sub(r'\s+', ' ', open(os.path.join(ROOT, path), encoding='utf-8').read()).strip())[0]
    line1 = first_line(script)
    # opt-in (2026-12-26): a hook that is ONE spoken line of two short sentences ("God made everything good. So who made sin?")
    # is named whole in hook_lab.json as "line1"; without the key the first sentence is line 1, as before
    if L.get('line1'): line1 = L['line1']
    C, problems = [], []
    for c in L.get('candidates', []):
        plan = {**L.get('base_plan', {}), **c.get('plan', {})}
        sp = c.get('script') or script
        sc, rows, proof, sc_out = scorecard(sp, plan, None if c.get('script') else L.get('words'))
        faults = [('headline', x) for x in headline_faults(c.get('headline', ''), line1 if (L.get('line1') and not c.get('script')) else first_line(sp))]
        P = None; fr = load_frame(c)
        if fr is not None:
            P = picture(fr, c.get('subject_box'), c.get('headline_box')); faults += [('picture', x) for x in picture_faults(P, bool(c.get('rough')))]
        if c.get('face_box') and c.get('headline_box'):
            o = overlap(c['headline_box'], c['face_box'])
            if o > 0.15: faults.append(('picture', f'{o * 100:.0f} % of the headline lies over a head'))
        faults += [('by eye', x) for x in c.get('by_eye', [])]
        gap = re.search(r'G1\s+(PASS|FAIL)[^\n]*', sc_out)
        C.append({'c': c, 'score': sc, 'rows': rows, 'proof': proof, 'faults': faults, 'pic': P, 'total': sc - 4 * len(faults), 'needs': bool(c.get('script')), 'line1': first_line(sp), 'gap': gap.group(0) if gap else ''})
    C.sort(key=lambda x: (-x['total'], x['proof']))
    top = C[0] if C else None
    C = [x for x in C if not x['needs']] + [x for x in C if x['needs']]            # the tool picks only among frames that need no script change
    if len(C) < 5: problems.append(f'{len(C)} candidates (five are needed: the first idea is rarely the best)')
    kinds = set((x['c'].get('plan', {}).get('frame0_subject') or x['c'].get('frame0') or '').strip().lower() for x in C)
    if len(kinds) < len(C): problems.append('two candidates have the same frame-0 subject: they are one candidate')
    fams = [x['c'].get('family') for x in C]
    if len(C) >= 5 and all(fams) and len(set(fams)) < 4: problems.append(f'the candidates come from only {len(set(fams))} opener families (four or more: five versions of one idea are one idea)')
    best = C[0] if C and not C[0]['needs'] else None; second = C[1] if len(C) > 1 and not C[1]['needs'] else None
    if C and not best: problems.append('every candidate needs a script change: write at least one for the script as it is')
    if best and best['total'] < 85: problems.append(f'the best candidate scores {best["total"]} (85 is the bar): write better candidates before anything is animated')
    titles = [(t, *title_check(t, L.get('search', []))) for t in L.get('titles', []) if t.strip()]
    good_titles = [t for t in titles if not t[1]]; titles.sort(key=lambda t: (len(t[1]), -t[3], len(t[0])))
    if not good_titles: problems.append('no title passes')
    tw = set(content(titles[0][0])) if titles else set()
    thumbs = [(th, thumb_check(th, tw)) for th in L.get('thumbs', [])]
    if len(thumbs) < 3: problems.append(f'{len(thumbs)} thumbnail options (three are needed)')
    if len(set(th['words'].strip().lower() for th, _ in thumbs)) < len(thumbs): problems.append('two thumbnails have the same words')
    if thumbs and all(f for _, f in thumbs): problems.append('no thumbnail option passes')
    lo, hi, mid = predict(best['total']) if best else (0, 0, 0)

    out = [f'# Hook lab: {v}', '', f'Script: `{script}` · line 1: "{line1}"', '', f'**The one change in this video:** {L.get("change", "NOT SAID")}', '', '## 1. Five first frames, ranked', '',
           '| Rank | | First frame | Headline | Meaning + plan | Faults | Total |', '|---|---|---|---|---|---|---|']
    for i, x in enumerate(C):
        c = x['c']; out.append(f"| {'(' + str(i + 1) + ')' if x['needs'] else i + 1} | {c.get('id', '')} | **{c.get('name', '')}**: {c.get('frame0', '')}{' · NEEDS A SCRIPT CHANGE: line 1 would be \"' + x['line1'] + '\"' if x['needs'] else ''} | {c.get('headline', '') or '(none)'} | {x['score']} | {len(x['faults'])} | **{x['total']}** |")
    out += ['']
    for x in C:
        c = x['c']; lost = [f"{k} {r[1]:.0f}/{r[2]:.0f} ({r[3][:90]})" for k, r in x['rows'].items() if r[1] < r[2]]
        out.append(f"- **{c.get('id', '')}** {('(' + ', '.join(z for z in [c.get('family'), ('device ' + c['device']) if c.get('device') else None] if z) + ') ') if c.get('family') or c.get('device') else ''}{('· lost: ' + '; '.join(lost)) if lost else '· full marks on the scorecard'}" + ''.join(f' · {k}: {m}' for k, m in x['faults'])
                   + (' · gap gate FAILED (capped at 80): ' + re.sub(r'\s+', ' ', x['gap'])[:140] if 'FAIL' in x['gap'][:12] else ''))
        if x['pic'] and c.get('rough'): P = x['pic']; out.append(f"  - rough block-figure frame (composition only): the subject's box holds {P['on_subject'] * 100:.0f} % of the eye's pull ({P['lift']:.1f} times its share of the frame) · phone test: {'no text found' if P['phone_kept'] is None else str(round(P['phone_kept'] * 100)) + ' % of the text edge contrast kept'}")
        elif x['pic']: P = x['pic']; out.append(f"  - picture: luma {P['luma']:.0f}, range {P['range']:.0f} · the subject's box holds {P['on_subject'] * 100:.0f} % of the eye's pull ({P['lift']:.1f} times its share of the frame) · {P['ui'] * 100:.0f} % under YouTube's own title and buttons · phone test: {'no text found' if P['phone_kept'] is None else str(round(P['phone_kept'] * 100)) + ' % of the text edge contrast kept'}")
    if best:
        b = best['c']; why = []
        if second:
            for k in best['rows']:
                if k in second['rows'] and best['rows'][k][1] > second['rows'][k][1]: why.append(f"{k}: {best['rows'][k][3][:100]} (the runner-up: {second['rows'][k][3][:80]})")
            if len(second['faults']) > len(best['faults']): why.append('the runner-up has ' + '; '.join(m for _, m in second['faults'])[:200])
            if not why: why.append('a tie on points with the runner-up; this one shows its first proof ' + ('earlier' if best['proof'] < second['proof'] else 'no later') + f" ({best['proof']:.1f} s)")
        out += ['', f"## 2. The pick: {b.get('id', '')}, {b.get('name', '')}", '', f"{b.get('why', '')}", '', 'Why it beat the runner-up' + (f" ({second['c'].get('id', '')}, {second['total']})" if second else '') + ':', ''] + [f'- {w}' for w in why]
        out += ['', '## 3. The prediction (written before the video is made)', '',
                f"Hook score {best['total']} -> **stayed to watch between {lo} % and {hi} %** (middle {mid} %).", '',
                f'This comes from a straight line through our {len(MEASURED)} measured videos (' + ', '.join(f'{n}: score {s} -> {r} %' for s, r, n in MEASURED) + '). A handful of videos is a rough line: the band is wide on purpose. '
                'When the real number comes in, write it beside this one in `docs/opener_log.md`; a miss outside the band is the lesson.', '',
                BASELINE_NOTE]
    if top is not None and top['needs'] and best and top['total'] > best['total']:
        out += ['', f"**For the owner:** candidate {top['c'].get('id', '')} scores higher ({top['total']} against {best['total']}) but needs the script's first line changed to \"{top['line1']}\". The tool never picks a script change by itself."]
    out += ['', '## 4. Thumbnails (three, at most three words, the picture proves the words)', '', '| Words | Picture | What proves the words | Check |', '|---|---|---|---|']
    for th, f in thumbs: out.append(f"| **{th.get('words', '')}** | {th.get('picture', '')} | {th.get('proves', '')} | {'ok' if not f else '; '.join(f)} |")
    out += ['', '## 5. Titles against what people type', '', '| Title | Letters | Nearest search phrase | Its words in the title | Check |', '|---|---|---|---|---|']
    for t, f, ph, cov in titles: out.append(f"| {t} | {len(t)} | {ph} | {cov * 100:.0f} % | {'ok' if not f else '; '.join(f)} |")
    if problems: out += ['', '## Not yet', ''] + [f'- {p}' for p in problems]
    md = os.path.join(ROOT, f'docs/{v}/hook_lab.md'); open(md, 'w', encoding='utf-8').write('\n'.join(out) + '\n')

    print(f'HOOK LAB · {v} · {len(C)} first frames · {len(thumbs)} thumbnails · {len(titles)} titles')
    for i, x in enumerate(C): print(f"  {'*' if x['needs'] else ' '}{i + 1}. {x['c'].get('id', ''):2s} {x['total']:5.1f}  (scorecard {x['score']}, {len(x['faults'])} fault(s))  {x['c'].get('name', '')[:60]}{'   (needs a script change)' if x['needs'] else ''}")
    if best: print(f"  pick: {best['c'].get('id', '')} · predicted stayed to watch {lo}-{hi} %")
    if titles: print(f"  title: {titles[0][0]}" + ('' if not titles[0][1] else '   (' + '; '.join(titles[0][1]) + ')'))
    for th, f in thumbs: print(f"  thumb: {th.get('words', ''):22s} {'ok' if not f else '; '.join(f)}")
    for p in problems: print('  NOT YET: ' + p)
    print(f'  written: docs/{v}/hook_lab.md')
    if '--log' in a and best and not problems:
        lp = os.path.join(ROOT, 'docs/opener_log.md'); s = open(lp, encoding='utf-8', newline='').read(); nl = '\r\n' if '\r\n' in s else '\n'
        tag = f"hook lab {L.get('label', v)}"
        if tag in s: print('  already in docs/opener_log.md (not added twice)')
        else:
            import datetime
            row = (f"| {datetime.date.today().isoformat()} | {L.get('label', v)} ({tag}: PLANNED, not made yet) | {best['c'].get('family') or L.get('family', '?')} | {('device ' + best['c']['device'] + ' · ') if best['c'].get('device') else ''}{best['c'].get('frame0', '')[:150]} | {L.get('base_plan', {}).get('sound_frame0', '-')[:60]} | "
                   f"PREDICTION {lo}-{hi} % (hook score {best['total']}; picked from 5: {best['c'].get('id', '')}; one change: {L.get('change', '')[:90]}) |")
            lines = s.split(nl); idx = max(i for i, l in enumerate(lines) if l.startswith('| 20'))
            lines.insert(idx + 1, row); open(lp, 'w', encoding='utf-8', newline='').write(nl.join(lines)); print('  logged in docs/opener_log.md')
    sys.exit(1 if problems else 0)

if __name__ == '__main__': main()
