#!/usr/bin/env python3
"""HOOK SCORECARD (0-7 s) — Christian channel (Lampstand). Owner 2026-12-16: "stayed to watch" as close to 80 % as is
truly achievable; frames 0-60 first, then 2-7 s. Research + evidence levels: docs/research/RETENTION_MAX_RESEARCH.md.
Rules: .claude/skills/swipe-stopper/references/PLAYBOOK_0_7S.md (§ numbers below) and references/SCORECARD.md.

ONE score out of 100 for the first 7 seconds, run TWICE per video:
  1. on the SCRIPT before recording (times estimated at 157 wpm, our measured Marcus pace):
       python tools/hook_scorecard.py --script voiceover/scripts/<name>.txt --plan docs/<name>/hook_plan.json
  2. on every DRAFT (times from the real word timings, picture measured from the video):
       python tools/hook_scorecard.py --video out/<name>.mp4 --words src/data/<name>_words.json --plan docs/<name>/hook_plan.json
  (qa_first2s.py --plan <plan.json> prints the same score.)

Bar: >= 85 animate / ship · 70-84 rewrite the weakest rows first · < 70 rewrite the hook before anything is animated.

WHY THE WEIGHTS LOOK LIKE THIS (our own data, n = 3, 2026-12-16): Joseph (70.3 % stayed), Forgive v10 (59.1 %) and
Forgive v7 (50 %) are almost identical on every PICTURE measurement (motion in 0-1 s, a visible event by 1.3 s, a cut at
2.17 s, first word <= 0.12 s; Forgive was even brighter and had the headline). They differ on MEANING: is the frame-0
subject the subject of line 1, is it someone a Christian already knows, does the first cut keep it, is the hook a
concrete checkable fact about a known story or an abstract doctrine question, and does the first piece of evidence
arrive by ~7 s. So 55 points are those meaning checks (filled in the plan, judged honestly — they are the reason the
tool ranks the videos the way reality did) and 45 points are the measured floors. The old picture-only checks ranked
Forgive v7 ABOVE Joseph (86 vs 73), the opposite of reality. Re-weight when >= 6 logged videos disagree (TESTING_PLAN).

PLAN FILE (docs/<name>/hook_plan.json) — every field honest, written BEFORE building the opening:
{
  "frame0_subject": "Joseph, asleep; his eyes snap open",      # what the eye lands on at frame 0
  "line1_subject":  "Joseph",                                    # who/what line 1 is about
  "subject_match": true,           # S1: frame-0 subject IS line 1's subject (a stranger standing in for "God" = false)
  "familiar_shown": true,          # S2a: frame 0 shows a figure/object a Christian already knows (Jesus, Joseph, Mary,
                                   #      Peter, the cross, the manger, a known scene) — a stranger/role-play = false
  "familiar_named": "Jesus",       # S2b: the word in line 1 that names the familiar figure ('' if none) — heard by 1.5 s
  "cut1_keeps_subject": true,      # S3: the first cut stays on (or escalates) the hook's subject — never a new stranger
  "hook_kind": "concrete",         # S4: concrete = a checkable fact/event inside a known story ("never speaks a word");
                                   #     abstract = a doctrine/opinion question with no picture of its own
  "first_instalment": "not one sentence",   # S5: phrase whose start = the first PROOF/new fact toward the promise
                                   #     (or {"at": 4.0}); a set-up / role-play / background is NOT an instalment
  "key_word": "never",             # M9: the word that opens the gap
  "answer": "He just gets up",     # S6: phrase where the hook's question is answered (must be >= 8 s)
  "promise": "the Bible never gives Joseph a line — the video proves it, then shows why",
  "paid": "Jesus",                 # S7: phrase where the promise is paid in full (the payoff)
  "question": "HOW DID ONE STONE BEAT GOLIATH?",   # G1: the words ON SCREEN from frame 0 when they are the video's question
  "gap_word": "never",             # G1: or the word of line 1 that opens the gap (never, nobody, missed, stolen ...), heard by 2 s
  "device": "frozen-peak",         # the first-2-second device (swipe-stopper references/FIRST_2_DEVICES.md; rotated)
  "hook_len": "standard"           # M6, optional: snap | standard | held | double, as tools/plan_variation.py chose it. The
                                   #     first cut is then scored against THAT length's window (2026-12-24, second pass:
                                   #     until then a snap or a held hook lost points for following its own plan)
}

G1, THE GAP GATE (2026-12-21, after Goliath: hook score 100, stayed to watch about 60 %, average viewed about 105 %).
Goliath's old opening passed every row: a famous figure on frame 0, named at 0.0 s, a concrete fact, proof at 3 s. But
frame 0 was a LABEL ("GOLIATH: 125 LB OF BRONZE") over a man standing still, and nothing a viewer could wonder about was
said or shown before 4.3 s. Joseph (70.3 %) had the gap word "never" inside line 1. So: by 2.0 s there must be an OPEN
GAP: the video's question on screen from frame 0 (7 words or fewer, ends with a question mark; skill instant-question),
or a gap word of line 1 heard by 2.0 s. No gap by 2 s = the score is capped at 80 (under the bar), whatever the rows say.
"""
import argparse, json, os, re, sys

WPM = 157.0      # measured Marcus pace across 4 voiceovers (qa_script.py calibration)
HEAD = 0.12      # first word start after trimming (our finals: 0.08-0.12 s)

# M6: the window the first cut is scored in, by hook length. 'standard' is the window this row always had; the others are
# the planning tool's own lengths (snap 1.2-1.8 s, held 3.5-5.0 s, double 2.3-2.7 s) with the same slack.
CUT_WIN = {'snap': (1.0, 2.0), 'standard': (1.8, 3.2), 'held': (3.2, 5.4), 'double': (1.8, 3.2)}


def cut_window(plan):
    hl = str((plan or {}).get('hook_len') or 'standard').strip().lower()
    return (hl if hl in CUT_WIN else 'standard'), CUT_WIN.get(hl, CUT_WIN['standard'])


def hook_len_note(plan):
    """a hook length that is missing or misspelt used to be scored as 'standard' without a word (2026-12-24)"""
    v = (plan or {}).get('hook_len')
    if v is None or not str(v).strip(): return 'no hook_len in the plan: the first cut is scored as a STANDARD hook (1.8-3.2 s). Write the length you chose: ' + ' | '.join(CUT_WIN)
    if str(v).strip().lower() not in CUT_WIN: return f'hook_len "{v}" IS NOT A LENGTH, so the first cut was scored as standard. Correct it to one of: ' + ' | '.join(CUT_WIN)
    return ''


def cut_points(c1, plan):
    """-> (share of the 5 points, note). Standard keeps its old scale exactly (full 1.8-3.2 s, half up to 4.0 s)."""
    hl, (lo, hi) = cut_window(plan)
    if not c1: return 0.0, ''
    note = '' if hl == 'standard' else f' ({hl} hook: {lo:.1f}-{hi:.1f} s)'
    if lo <= c1 <= hi: return 1.0, note
    if hl == 'standard': return (0.5 if c1 <= 4.0 else 0.0), note
    return (0.5 if lo - 0.8 <= c1 <= hi + 0.8 else 0.0), note


ROWS = [  # id, points, label
    ('S1', 15, 'frame-0 subject = line-1 subject'),
    ('S2', 10, 'familiar figure shown on frame 0 + named by 1.5 s'),
    ('S3', 10, 'first cut keeps / escalates the hook subject'),
    ('S4', 5, 'concrete, checkable hook (not abstract doctrine)'),
    ('S5', 10, 'first instalment of proof by <= 7 s'),
    ('S6', 5, 'no answer before 8 s'),
    ('M1', 5, 'first word <= 0.3 s'),
    ('M2', 3, 'sound by 0.3 s (the voice)'),
    ('M3', 7, 'a visible event in the picture by 1.3 s'),
    ('M4', 5, 'picture alive in second 1 (no frozen frame)'),
    ('M5', 5, 'words on screen by 0.5 s'),
    ('M6', 5, 'first cut at 1.8-3.2 s'),            # or the window of the plan's hook_len (CUT_WIN)
    ('M7', 5, '>= 2 new shots/beats in 2-7 s'),
    ('M8', 5, 'frame-0 light floor (luma >= 55, range >= 120)'),
    ('M9', 5, 'key word heard by 2.0 s'),
]
PTS = {r[0]: r[1] for r in ROWS}


def norm(s):
    return re.sub(r"[^a-z0-9']", '', s.lower().replace('’', "'"))


def find_phrase(words, phrase, last=False):
    """start time of the first (or last) occurrence of phrase in [(word, start, end)]"""
    if not phrase:
        return None
    if isinstance(phrase, dict):
        return float(phrase.get('at')) if phrase.get('at') is not None else None
    toks = [norm(t) for t in phrase.split() if norm(t)]
    ws = [norm(w[0]) for w in words]
    hits = [words[i][1] for i in range(len(ws) - len(toks) + 1) if ws[i:i + len(toks)] == toks]
    return (hits[-1] if last else hits[0]) if hits else None


def words_from_script(path):
    txt = open(path, encoding='utf-8').read()
    toks = re.findall(r"\S+", txt)
    step = 60.0 / WPM
    return [(t, HEAD + i * step, HEAD + (i + 1) * step) for i, t in enumerate(toks)]


def load_words(p):
    w = json.load(open(p, encoding='utf-8'))
    if isinstance(w, dict):
        w = w.get('words', w.get('segments', []))
    return [((x.get('word') or x.get('text') or '').strip(), float(x['start']), float(x['end'])) for x in w]


def picture_metrics(video):
    """measured floors from the draft (picture with on-screen text masked out, so captions don't count as motion)"""
    import numpy as np, cv2
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from qa_first2s import luma, caption_pixels, first_rms_db
    cap = cv2.VideoCapture(video)
    fr = []
    while len(fr) < 30 * 7 + 1:
        ok, f = cap.read()
        if not ok:
            break
        fr.append(cv2.cvtColor(f, cv2.COLOR_BGR2RGB))
    f0 = fr[0]
    y = luma(f0)

    def textmask(rgb):
        r, g, b = [rgb[..., i].astype(np.int16) for i in range(3)]
        light = ((r > 215) & (g > 185) & (b < 140)) | ((r > 235) & (g > 235) & (b > 235))
        black = (r < 40) & (g < 40) & (b < 40)
        nb = cv2.dilate(black.astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
        return cv2.dilate((light & nb).astype(np.uint8), np.ones((25, 25), np.uint8)) > 0

    small = [cv2.resize(f, (270, 480)) for f in fr]
    pic, corr = [], []
    for i in range(1, len(small)):
        m = textmask(small[i]) | textmask(small[i - 1])
        a = cv2.cvtColor(small[i], cv2.COLOR_RGB2GRAY).astype(np.float32)
        b = cv2.cvtColor(small[i - 1], cv2.COLOR_RGB2GRAY).astype(np.float32)
        d = np.abs(a - b)
        pic.append(float(d[~m].mean()) if (~m).any() else 0.0)
        # layout similarity: a cut changes WHERE things are; lights switching on / a flash only changes how bright
        corr.append(float(np.corrcoef(cv2.resize(a, (54, 96)).ravel(), cv2.resize(b, (54, 96)).ravel())[0, 1]))
    pic = np.array(pic)
    corr = np.nan_to_num(np.array(corr), nan=1.0)

    def t(i):
        return (i + 1) / 30.0
    cuts = [t(i) for i, v in enumerate(pic) if v > 12 and corr[i] < 0.55]
    # collapse multi-frame transitions into one cut
    cl = []
    for c in cuts:
        if not cl or c - cl[-1] > 0.25:
            cl.append(c)
    txt05 = max(caption_pixels(fr[k]) for k in range(0, min(16, len(fr))))
    d100, d500 = first_rms_db(video)
    if d100 is not None and d500 is not None: d100 = max(d100, d500)   # 2026-12-24: a voice that starts at 0.2 s is the frame-0 sound
    beats_2_7 = [c for c in cl if 2.0 <= c <= 7.0]
    big = [t(i) for i, v in enumerate(pic) if 5.0 <= v <= 25 and 2.0 <= t(i) <= 7.0]
    ev = []
    for b in big:
        if not ev or b - ev[-1] > 0.6:
            ev.append(b)
    return dict(luma=float(y.mean()), rng=float(np.percentile(y, 95) - np.percentile(y, 5)),
                spike=float(pic[int(0.15 * 30):int(1.3 * 30)].max()), energy1=float(pic[:30].mean()),
                cuts=cl, text05=txt05, db100=d100, beats=len(beats_2_7) + min(len(ev), 2))


def score(plan, words, pm=None):
    out = []

    def row(i, frac, note):
        out.append((i, round(PTS[i] * frac, 1), PTS[i], note))

    row('S1', 1.0 if plan.get('subject_match') else 0.0,
        f"frame 0: {plan.get('frame0_subject', '?')} · line 1: {plan.get('line1_subject', '?')}")
    tn = find_phrase(words, plan.get('familiar_named') or '')
    named = tn is not None and tn <= 1.5
    shown = bool(plan.get('familiar_shown'))
    row('S2', (0.5 if shown else 0) + (0.5 if named else 0),
        f"shown on frame 0: {'yes' if shown else 'NO'} · named: "
        + (f"'{plan.get('familiar_named')}' at {tn:.2f} s" if tn is not None else 'NO'))
    row('S3', 1.0 if plan.get('cut1_keeps_subject') else 0.0,
        'first cut keeps the subject' if plan.get('cut1_keeps_subject') else 'first cut leaves the hook subject (a craft rule: our four curves do not settle it, docs/what_holds_rules.md)')
    row('S4', 1.0 if plan.get('hook_kind') == 'concrete' else 0.0, f"hook kind: {plan.get('hook_kind', '?')}")
    ti = find_phrase(words, plan.get('first_instalment'))
    row('S5', 0.0 if ti is None else 1.0 if ti <= 7.0 else 0.5 if ti <= 9.0 else 0.0,
        f"first proof at {ti:.1f} s" if ti is not None else 'no first instalment marked / found')
    ta = find_phrase(words, plan.get('answer'))
    row('S6', 1.0 if ta is None or ta >= 8.0 else 0.0,
        f"answer at {ta:.1f} s" if ta is not None else 'answer phrase not found (assumed late)')
    first = words[0][1] if words else 99
    row('M1', 1.0 if first <= 0.3 else 0.0, f'first word {first:.2f} s')
    tk = find_phrase(words, plan.get('key_word'))
    if pm:
        d = pm['db100']
        row('M2', 1.0 if d is not None and d >= -40 else 0.0, f"first 0.5 s {d:.0f} dBFS at best" if d is not None else 'no audio')
        row('M3', 1.0 if pm['spike'] >= 5 else 0.5 if pm['spike'] >= 3 else 0.0, f"biggest picture change 0.15-1.3 s: {pm['spike']:.1f}")
        row('M4', 1.0 if pm['energy1'] >= 1.0 else 0.0, f"picture motion in second 1: {pm['energy1']:.2f}")
        row('M5', 1.0 if pm['text05'] >= 0.002 else 0.0, f"text pixels by 0.5 s: {pm['text05'] * 100:.2f} %")
        c1 = pm['cuts'][0] if pm['cuts'] else None
        m6, m6note = cut_points(c1, plan)
        row('M6', m6, f"first cut {c1:.2f} s{m6note}" if c1 else 'no cut in 7 s')
        row('M7', 1.0 if pm['beats'] >= 2 else 0.5 if pm['beats'] == 1 else 0.0, f"{pm['beats']} new shots/beats in 2-7 s")
        row('M8', 1.0 if pm['luma'] >= 55 and pm['rng'] >= 120 else 0.0, f"luma {pm['luma']:.0f} · range {pm['rng']:.0f}")
    else:  # script stage: the picture rows are promises in the plan, scored when the draft exists
        for i, k in (('M2', 'sound_frame0'), ('M3', 'event_by_1_3s'), ('M4', 'alive_second1'), ('M5', 'text_by_0_5s'),
                     ('M6', 'cut1_at'), ('M7', 'beats_2_7s'), ('M8', 'lit_subject')):
            v = plan.get(k)
            ok = bool(v) if not isinstance(v, (int, float)) or isinstance(v, bool) else (cut_points(v, plan)[0] == 1.0 if i == 'M6' else v >= 2 if i == 'M7' else bool(v))
            row(i, 1.0 if ok else 0.0, (f'planned: {v}' + (cut_points(v, plan)[1] if i == 'M6' and isinstance(v, (int, float)) and not isinstance(v, bool) else '')) if v is not None else 'not planned yet')
    row('M9', 1.0 if tk is not None and tk <= 2.0 else 0.5 if tk is not None and tk <= 3.0 else 0.0,
        f"'{plan.get('key_word')}' at {tk:.2f} s" if tk is not None else 'key word not found')
    tp = find_phrase(words, plan.get('paid'), last=True)
    return out, tp


# words that open a gap by themselves when they sit inside line 1 (a fact with none of them is a label, not a hook)
GAP_WORDS = set("never no not nobody nothing none nowhere didn't doesn't don't wasn't isn't can't couldn't won't wouldn't without "
                "missed missing wrong stolen lost hidden secret only except until almost last first why how who what where "
                "really actually but yet still forbidden refused failed empty gone dead killed".split())
GAP_CAP = 80


def gap_gate(plan, words, limit=2.0):
    """G1: is a gap OPEN by 2.0 s?  -> (ok, note).  A question on screen from frame 0, or a gap word of line 1 heard by 2 s."""
    q = (plan.get('question') or '').strip()
    if not q:                                   # older plans: the headline is described in text_by_0_5s
        m = re.search(r"([A-Z0-9][A-Z0-9 ,'’:\-]{6,}\?)", plan.get('text_by_0_5s') or '')
        q = m.group(1).strip() if m else ''
    if q.endswith('?'):
        n = len(re.findall(r"[A-Za-z0-9’'\-]+", q))
        if n <= 7:
            return True, f'the question is on screen from frame 0: "{q}" ({n} words)'
        return False, f'the question on screen is {n} words (7 at most: it must be read in under a second): "{q}"'
    gw = plan.get('gap_word') or (plan.get('key_word') if norm(plan.get('key_word') or '') in GAP_WORDS else '')
    if gw:
        tg = find_phrase(words, gw)
        if tg is not None and tg <= limit:
            return True, f"gap word '{gw}' heard at {tg:.2f} s"
        return False, (f"gap word '{gw}' is heard at {tg:.2f} s (after 2 s)" if tg is not None else f"gap word '{gw}' not found in the words")
    return False, ('no question on screen from frame 0 and no gap word in line 1: the opening is a LABEL. Put the video\'s question on '
                   'screen (plan field "question", 7 words or fewer, ends with ?) or name the "gap_word" heard by 2 s')


def self_test():
    n = [0, 0]
    def ok(c, what):
        n[0 if c else 1] += 1; print(('  ok    ' if c else '  WRONG ') + what)
    P = lambda **k: k
    ok(cut_points(2.4, {})[0] == 1.0 and cut_points(3.6, {})[0] == 0.5 and cut_points(4.5, {})[0] == 0.0, 'standard: full at 2.4 s, half at 3.6 s, nothing at 4.5 s')
    ok(cut_points(1.5, P(hook_len='snap'))[0] == 1.0 and cut_points(1.5, {})[0] == 0.5, 'a cut at 1.5 s is full marks for a snap hook only')
    ok(cut_points(4.5, P(hook_len='held'))[0] == 1.0, 'a cut at 4.5 s is full marks for a held hook')
    ok(cut_points(None, {})[0] == 0.0, 'no cut: no points')
    ok('IS NOT A LENGTH' in hook_len_note(P(hook_len='snapp')) and cut_window(P(hook_len='snapp'))[0] == 'standard', 'a misspelt length is said out loud')
    ok('no hook_len' in hook_len_note({}) and 'no hook_len' in hook_len_note(P(hook_len='')), 'a missing length is said out loud')
    ok(all(hook_len_note(P(hook_len=x)) == '' for x in (*CUT_WIN, ' Snap ')), 'the four real lengths say nothing')
    from plan_variation import D, HOOK_CUT
    ok(set(D['hook_len'][2]) == set(HOOK_CUT) == set(CUT_WIN), 'the planning tool and this one know the same lengths')
    ok(all(CUT_WIN[k][0] <= a and b <= CUT_WIN[k][1] for k, (a, b) in HOOK_CUT.items()), "every time the planning tool advises gets full marks here")
    W = [('The', .1, .3), ('man', .3, .6), ('never', .9, 1.3), ('speaks.', 1.3, 2.0)]
    ok(gap_gate(P(gap_word='never'), W)[0] and not gap_gate(P(gap_word='speaks'), [(w, a + 2, b + 2) for w, a, b in W])[0], 'the gap gate: a gap word by 2 s passes, a late one does not')
    ok(gap_gate(P(question='WHO NEVER SPEAKS?'), W)[0] and not gap_gate(P(question='WHO IS THE ONE MAN WHO NEVER EVER SPEAKS?'), W)[0], 'the gap gate: a question of 7 words or fewer passes, a longer one does not')
    ok(not gap_gate({}, W)[0], 'no question and no gap word: a label')
    ok(sum(PTS.values()) == 100, 'the rows add up to 100')
    print(f"HOOK SCORECARD SELF-TEST: {'PASS' if not n[1] else 'FAIL'}  {n[0]} checks passed, {n[1]} failed")
    return 1 if n[1] else 0


def main():
    if '--self-test' in sys.argv:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.exit(self_test())
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--plan', required=True)
    ap.add_argument('--script')
    ap.add_argument('--video')
    ap.add_argument('--words')
    ap.add_argument('--bar', type=float, default=85)
    a = ap.parse_args()
    plan = json.load(open(a.plan, encoding='utf-8'))
    if a.words:
        words = load_words(a.words)
    elif a.script:
        words = words_from_script(a.script)
    else:
        ap.error('give --words (draft) or --script (before recording)')
    pm = picture_metrics(a.video) if a.video else None
    rows, tp = score(plan, words, pm)
    total = sum(r[1] for r in rows)
    gap_ok, gap_note = gap_gate(plan, words, 2.0 if a.words else 2.3)   # script times are estimates: 0.3 s of slack
    raw = total
    if not gap_ok:
        total = min(total, GAP_CAP)
    print(f"\nHOOK SCORECARD 0-7 s — {a.video or a.script}  ({'draft' if pm else 'script, times at 157 wpm'})")
    for i, got, mx, note in rows:
        lab = next(r[2] for r in ROWS if r[0] == i)
        if i == 'M6' and cut_window(plan)[0] != 'standard':      # a snap or held hook is scored in its own window: say so
            lab = 'first cut at %.1f-%.1f s (%s hook)' % (cut_window(plan)[1] + (cut_window(plan)[0],))
        st = 'PASS' if got >= mx else 'WARN' if got > 0 else 'FAIL'
        print(f"  {i:<3} {st:<4} {got:>4.1f}/{mx:<2}  {lab:<48} {note}")
    print(f"  G1  {'PASS' if gap_ok else 'FAIL'}   gate   {'a gap is open by 2.0 s':<48} {gap_note}"
          + ('' if gap_ok else f'  -> score capped at {GAP_CAP} (the rows add up to {raw:.0f})'))
    hn = hook_len_note(plan)
    if hn: print('  M6  note   ' + hn)
    dev = plan.get('device')
    if dev:
        print(f"  device: {dev}  (rotation: python tools/pick_opener.py --type <type> --devices)")
    print(f"\n  promise: {plan.get('promise', '—')}")
    print(f"  paid in full at: {tp:.1f} s" if tp is not None else '  paid in full at: phrase not found — say where the promise is paid')
    verdict = 'PASS — animate / ship' if total >= a.bar else 'REWRITE the weakest rows first' if total >= 70 else 'FAIL — rewrite the hook before animating'
    print(f"\n  SCORE {total:.0f}/100 · {verdict}")
    print("  (a checklist of practices, not a forecast: scored once against a real number, it missed. The plain guess for any video is 57 to 70 % stayed: python tools/predict_log.py)")
    sys.exit(0 if total >= 70 else 1)


if __name__ == '__main__':
    main()
