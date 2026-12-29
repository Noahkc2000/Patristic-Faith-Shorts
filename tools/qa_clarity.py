#!/usr/bin/env python
"""THE CLARITY SCORE: does a stranger understand this video the FIRST time? One number out of 100.

It is run three times on every video, each time on what exists by then:

  python tools/qa_clarity.py script <video>      the words alone (criteria 1 to 6) + strangers who only HEAR it
  python tools/qa_clarity.py plan   <video>      adds the picture of every line (7 to 9) + strangers who see the plan
  python tools/qa_clarity.py draft  <video> [--mp4 <file>] [--probe out/qa/<Comp>_probe.json]
                                                 all eleven + strangers who watch on MUTE and with the words

  python tools/qa_clarity.py template <video>    writes docs/<video>/clarity.json and clarity_plan.json to fill in
  python tools/qa_clarity.py pack <stage> <video> [--mp4 <file>] [--tag vN]
                                                 writes the strangers' packs and prompts to out/clarity/<video>/<stage>/
  python tools/qa_clarity.py --self-test         plants faults in a clear script and plan; each must be caught

What you fill in BEFORE the test (the tool cannot guess what you MEAN):
  docs/<video>/clarity.json        the message, the answer, every step with its WHY, names and their tags, hard words,
                                   comparisons (the 8-point card), five questions with their right answers, the lines to keep
  docs/<video>/clarity_plan.json   one row a beat: the line, the picture, the labels, and for each line what it SAYS
                                   (1 to 3 things) beside what the picture SHOWS

The strangers. A python tool cannot start a reader. `pack` writes one folder and one prompt for each stranger; the session
gives each prompt to a FRESH subagent that has seen nothing else (a small model is enough), and the reader writes its
answers file. Three lives: a twelve-year-old, an adult who never opened a Bible, a churchgoer who thinks they know the
story. Every answer carries an ANCHOR: the words of the script it came from, or the id of the picture. An answer with no
true anchor counts as NOT UNDERSTOOD, because a language model already knows the Bible.

Result: the score, each criterion with its points and one reason, the hard gates, the weakest point, the CLARITY MAP (one
row a beat: flags, what the strangers said, the smallest fix), then the QUALITY GUARD. Pass = 85 or more and no gate.
92 or more = CLEAR TO ANYONE. With no strangers the score is PROVISIONAL and can never pass. Exit 1 unless it passes.

Options: --script <txt|md>  --words <json>  --sheet <clarity.json>  --plan <clarity_plan.json>  --answers <dir>
         --probe <json>  --weights <json>  --no-guard  --json  --map  --say  --log  --no-save

Every run on a video's own files writes docs/<video>/clarity/result_<stage>.json (the checklist, the script gate and
qa_all read it). --log also writes the row in docs/clarity_log.md. --say prints the one line for the delivery message.

HONEST LIMITS
- The counted part reads what the plan SAYS is in the picture. A plan that lies passes. The strangers and your eye catch that.
- The strangers are language models reading text and stills. They do not see motion and do not hear the voice.
- Idea matching is by word stems against the lists you wrote. A stranger who says it in other words can be marked wrong:
  read the map before you believe a low number.
- The weights are a starting set (the owner's brief of 2026-12-28). They change only with evidence from the calibration.
- A high score has not been shown to hold more viewers. Only uploads can show that.
- A gap of 3 points or fewer means nothing: the same version scored twice moved by up to 3 (03_CALIBRATION.md).

GOOD TO KNOW (added after the calibration, 2026-12-28)
- One more hard gate: EVERY stranger was lost at the same line. One line is a wall; the sum can hide it.
- A plan label that starts "tag:", "source:", "verse:" or "ref:" is a name tag or a citation, not text that fights the voice.
- A second trio of strangers is named twelve2, never2, church2. Use one when a result is within 3 points of 85.
- Before a new round, move the old answer sheets to docs/<video>/clarity/before/: a stranger's file is overwritten.
"""
import copy
import glob
import json
import math
import os
import re
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WPM = 155.0
PASS_MARK, CLEAR_MARK = 85, 92

# The numbers. Each is "ours" unless a source is named (docs/research/CLARITY_2027/02_LAWS.md).
N = dict(
    message_words=15,        # the brief
    new_in_window=3,         # new names / terms in any 10 s (working memory while watching: 3, law on load)
    window_s=10.0,
    gap_after_hard=0.25,     # s of quiet after a hard line (ours)
    sentence_words=16,       # the script rule
    clauses=3,               # 3 or more joined clauses in one sentence (the ear cannot go back)
    tag_reach=8,             # a name's tag within this many words
    name_within_s=2.0,       # a person is named within this long of first sight
    says_reach_s=0.6,        # the thing named is in the picture within this long of its row
    texts_at_once=3,         # the caption and two more
    text_hold=(0.4, 0.2),    # a text stays 0.4 s + 0.2 s a word ...
    letters_per_s=15.0,      # ... and never asks for more than 15 letters a second (20 is the fastest speed tested: law 11)
    years_apart_s=3.0,       # two different years on screen closer than this
    cause_words_per_100=2.0, # but / so / because / therefore ...
)

WEIGHTS = {  # (counted, strangers) points; the sum is 100
    1: ('One message', 5, 5),
    2: ('Question and answer', 4, 4),
    3: ('The chain: every WHY, no gap', 6, 6),
    4: ('Plain, exact words', 10, 0),
    5: ('Load and pace', 8, 0),
    6: ('Comparisons and examples', 7, 5),
    7: ('The picture shows the meaning', 7, 5),
    8: ('Who, where, when', 4, 2),
    9: ('Words on screen help the voice', 6, 0),
    10: ('Mute, and sound only', 0, 8),
    11: ('The whole video, once', 0, 8),
}
STAGE_CRITERIA = {'script': [1, 2, 3, 4, 5, 6, 11], 'plan': [1, 2, 3, 4, 5, 6, 7, 8, 9, 11], 'draft': list(range(1, 12))}

KINDS = {
    1: 'no WHY', 2: 'a word that points at nothing', 3: 'a stranger with no tag', 4: 'a skipped step',
    5: 'the next question left open', 6: 'an insider picture', 7: 'the picture against the words',
    8: 'a jump in time or place', 9: 'a break in who has what', 10: 'too much at once', 11: 'a link never named',
    12: 'a comparison that does not carry', 13: 'the named thing cannot be seen', 14: 'the picture reads as something else',
    15: 'the words on screen say something else alone', 16: 'the point comes out backwards',
}
# the smallest fix first (the repair ladder of the skill, references/CLARITY_SCORE.md)
FIX = {
    1: 'say the reason in the same sentence or the one before (rung 5: one short line)',
    2: 'put the noun back: say WHAT (rung 4: one word)',
    3: 'say who they are before the name, or put a label on them (rung 3 or 4)',
    4: 'show or say the middle step (rung 2: the picture; else rung 5)',
    5: 'answer it in six words, or cut the line that raises it (rung 5 or 6)',
    6: 'draw the thing itself, or the known picture for it (rung 2)',
    7: 'change the picture so it shows this line (rung 2). If it confused twice, change the words',
    8: 'carry an action or a sound across the cut, or say where and when (rung 1 or 3)',
    9: 'show where the thing went, or keep it in the hand (rung 2)',
    10: 'one new thing in this beat: move the other to the next (rung 1), or cut a side idea (rung 6)',
    11: 'name the link in one plain line (rung 5)',
    12: 'fill the comparison card; say where it ends; or use another comparison (rung 7)',
    13: 'make it large, lit and uncovered when it is named (rung 2)',
    14: 'draw it as its kind: a stranger must name it in a second (rung 2)',
    15: 'use the key words the voice says, so the screen reads right alone (rung 3)',
    16: 'the line and its picture must point the same way: change the picture, then the words (rung 2, 4)',
}

STOP = set('''a an the and or but so if of to in on at by for from with without into onto over under up down out off as is are
was were be been being am do does did done have has had having it its this that these those he she they we you i
him her them us me my your his their our who whom whose which what when where why how there here then than too very just
only also even still again once will would can could shall should may might must about before after because while one two
s t d ll re ve m isn don didn wasn weren couldn wouldn doesn hasn haven hadn won aren'''.split())
# 'not', 'no', 'nor', 'never', 'without' are NOT stop words: "haven't done" and "have done" must not match each other (calibration, 2026-12-28)
CAUSE = {'but', 'so', 'because', 'therefore', 'yet', 'instead', 'since'}
POINTERS = {'it', 'this', 'that', 'these', 'those'}        # 'they' was dropped: it nearly always means the people just named (calibration)
NEEDS_OBJECT = {'certain', 'sure', 'convinced', 'aware', 'persuaded'}   # 'They were certain.' Certain of WHAT? (the owner, Unforgivable v2)
EASY_LONG = set('''everything everybody everywhere everyone anybody anything something somebody impossible understand understanding
understood immediately absolutely especially eventually generation generations community ordinary celebrate celebrated celebration
necessary definitely interesting information american different important remember remembered beginning yesterday tomorrow together
beautiful terrible actually finally certainly completely family families animal animals whatever whenever wherever already
unbelievable incredible comfortable january february'''.split())
CLAUSE = {'which', 'who', 'whom', 'whose', 'that', 'although', 'though', 'while', 'after', 'before', 'because', 'when',
          'unless', 'until', 'since', 'where'}
NEG = {'not', 'no', 'never', 'nobody', 'nothing', 'none', 'neither', 'without', 'cannot'}
EVERYONE = {'god', 'jesus', 'christ', 'bible', 'christian', 'christians', 'lord', 'heaven', 'hell', 'church', 'sunday',
            'christmas', 'easter', 'english', 'greek', 'german', 'hebrew', 'latin', 'rome', 'roman', 'israel', 'january',
            'february', 'march', 'april', 'june', 'july', 'august', 'september', 'october', 'november', 'december'}
CHURCH_WORDS = '''justified justification sanctified sanctification atonement propitiation righteousness covenant
incarnation eucharist liturgy epistle apostle apostolic gentile gentiles pharisee pharisees sadducee sanhedrin tabernacle
synod heresy heretic doctrine dogma trinity redemption repentance salvation grace gospel scripture testament sola
reformation patristic septuagint canon creed sacrament baptism transfiguration messiah prophet disciple parable'''.split()


def rel(p):
    try:
        return os.path.relpath(p, ROOT).replace('\\', '/')
    except ValueError:
        return p


def stem(w):
    w = w.lower().strip("’'")
    w = re.sub(r"(n't|’t|'s|’s)$", '', w)
    if w in ('hers', 'his', 'ours', 'theirs', 'yours', 'its', 'this', 'thus', 'less', 'yes', 'always', 'perhaps'):
        return w
    if w in STOP:
        return w
    if len(w) >= 5 and w.endswith(('ies', 'ied')):            # carries, carried -> carry
        return w[:-3] + 'y'
    for suf in ('ing', 'edly', 'ed', 'es', 'ly', 's'):
        if w.endswith(suf) and len(w) - len(suf) >= 3:
            w = w[:-len(suf)]
            if suf in ('ing', 'ed') and len(w) >= 4 and w[-1] == w[-2] and w[-1] not in 'lsfzaeiou':   # stopped -> stop, begging -> beg
                w = w[:-1]
            break
    if len(w) >= 4 and w.endswith('e') and not w.endswith('ee'):   # save / saved / saves / saving are one word (calibration)
        w = w[:-1]
    return w


def words_of(s):
    return re.findall(r"[A-Za-z0-9][A-Za-z0-9’']*", s or '')


def toks(s):
    out = []
    for w in words_of(s):
        lw = w.lower()
        if re.search(r"n['’]t$", lw) or lw == 'cannot':        # haven't = have + not: the NOT must survive
            base = {'can': 'can', 'won': 'will', 'shan': 'shall', 'cannot': 'can'}.get(re.sub(r"n['’]t$", '', lw), stem(w))
            out += [base, 'not']
        else:
            out.append(stem(w))
    return out


def content(s):
    return [t for t in toks(s) if t not in STOP and len(t) > 1]


def has_alt(alts, tk):
    """one idea = a list of alternatives; an alternative is a word or a phrase (all its words must be there)"""
    if isinstance(alts, str):
        alts = [alts]
    st = set(tk)
    for a in alts:
        ta = toks(a)
        need = [t for t in ta if t not in STOP] or ta
        if need and all(n in st for n in need):
            return True
    return False


def share(groups, text):
    """how many of the idea groups are in the text, 0..1"""
    if not groups:
        return None
    tk = toks(text)
    return sum(1 for g in groups if has_alt(g, tk)) / float(len(groups))


def syllables(w):
    return max(1, len(re.findall(r'[aeiouy]+', re.sub(r'e$', '', w.lower()))))


def split_sentences(text):
    text = re.sub(r'\s+', ' ', text.strip())
    parts = re.sub(r'([.!?]["”’\')]*)\s+(?=["“‘(]?[A-Z0-9])', '\\1\x00', text).split('\x00')   # the closing quote stays with its sentence
    return [p.strip() for p in parts if words_of(p)]


def clean_audio(s):
    s = re.sub(r'\((?:pause|beat|breath)[^)]*\)', ' ', s, flags=re.I)
    s = re.sub(r'\[[^\]]*\]', ' ', s)
    s = s.replace('*', '')
    return re.sub(r'\s+', ' ', s).strip()


# ------------------------------------------------------------------------------------------------ loading
def read_json(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def parse_script(path):
    """-> (sentences, beats). A three-line script gives beats [{line, visual, sfx}]; a plain text gives none."""
    with open(path, encoding='utf-8') as f:
        raw = f.read()
    beats = []
    if re.search(r'^AUDIO:', raw, flags=re.M):
        vis = sfx = ''
        for ln in raw.splitlines():
            m = re.match(r'\[VISUAL:\s*(.*?)\]?\s*$', ln)
            if m:
                vis = m.group(1); continue
            m = re.match(r'\[SFX:\s*(.*?)\]?\s*$', ln)
            if m:
                sfx = m.group(1); continue
            m = re.match(r'AUDIO:\s*(.*)$', ln)
            if m:
                beats.append({'line': clean_audio(m.group(1)), 'visual': vis, 'sfx': sfx}); vis = sfx = ''
        text = ' '.join(b['line'] for b in beats)
    else:
        text = ' '.join(l for l in raw.splitlines() if l.strip() and not l.lstrip().startswith('#'))
        text = clean_audio(text)
    return split_sentences(text), beats


def time_sentences(sents, words_path):
    """-> [(t0, t1)] for each sentence; real times when a words file fits, else 155 words a minute"""
    counts = [len(words_of(s)) for s in sents]
    if words_path and os.path.exists(words_path):
        w = read_json(words_path)
        if isinstance(w, dict):
            w = w.get('words') or w.get('items') or []
        if w and abs(len(w) - sum(counts)) <= max(3, 0.04 * sum(counts)):
            out, i = [], 0
            for c in counts:
                a = min(i, len(w) - 1); b = min(i + c - 1, len(w) - 1)
                out.append((float(w[a]['start']), float(w[b]['end']))); i += c
            return out, True
    out, t = [], 0.0
    for c in counts:
        d = c * 60.0 / WPM
        out.append((round(t, 2), round(t + d, 2))); t += d
    return out, False


class Doc:
    pass


def load(video, a, stage):
    d = Doc()
    d.video, d.stage = video, stage
    base = os.path.join(ROOT, 'docs', video)
    d.script_path = a.get('script') or next((p for p in [os.path.join(base, 'script_human.md'),
                                                         os.path.join(ROOT, 'voiceover', 'scripts', video + '.txt')]
                                             if os.path.exists(p)), None)
    if not d.script_path or not os.path.exists(d.script_path):
        sys.exit(f'NOT DONE: no script for "{video}" (docs/{video}/script_human.md, or pass --script <file>)')
    d.sents, d.beats = parse_script(d.script_path)
    wp = a.get('words') or os.path.join(ROOT, 'src', 'data', video + '_words.json')
    d.times, d.real_times = time_sentences(d.sents, wp)
    d.dur = d.times[-1][1] if d.times else 0.0
    sp = a.get('sheet') or os.path.join(base, 'clarity.json')
    if not os.path.exists(sp):
        sys.exit(f'NOT DONE: {rel(sp)} is missing. Start it: python tools/qa_clarity.py template {video}')
    d.sheet_path, d.sheet = sp, read_json(sp)
    pp = a.get('plan') or os.path.join(base, 'clarity_plan.json')
    d.plan = read_json(pp) if os.path.exists(pp) else None
    d.plan_path = pp
    if stage in ('plan', 'draft') and d.plan is None:
        sys.exit(f'NOT DONE: {rel(pp)} is missing (the plan: what each line SAYS beside what its picture SHOWS). '
                 f'Start it: python tools/qa_clarity.py template {video}')
    d.probe = None
    if stage == 'draft':
        pr = a.get('probe')
        if pr and os.path.exists(pr):
            d.probe = read_json(pr)
    d.answers_dir = a.get('answers') or os.path.join(base, 'clarity')
    d.answers = load_answers(d.answers_dir, stage)
    return d


def load_answers(folder, stage):
    out = []
    for p in sorted(glob.glob(os.path.join(folder, f'answers_{stage}_*.json'))):
        try:
            j = read_json(p)
        except Exception as e:  # a broken file is said, never hidden
            out.append({'_file': p, '_broken': str(e)}); continue
        j['_file'] = p
        m = re.match(r'answers_%s_([a-z0-9]+)_([a-z]+)\.json' % stage, os.path.basename(p))
        if m:
            j.setdefault('persona', m.group(1)); j.setdefault('pack', m.group(2))
        out.append(j)
    return out


# ------------------------------------------------------------------------------------------------ the counted checks
class Res:
    def __init__(self):
        self.crit = {}      # n -> dict(counted=(got,max), strangers=(got,max)|None, why=[...])
        self.flags = []     # dict(kind, code, where (sentence index or row id), t, text, cost)
        self.gates = []
        self.notes = []

    def flag(self, kind, code, text, si=None, row=None, t=None, cost=1.0, crit=None):
        self.flags.append(dict(kind=kind, code=code, text=text, si=si, row=row, t=t, cost=cost, crit=crit))


def sent_at(d, t):
    for i, (a, b) in enumerate(d.times):
        if a - 0.01 <= t <= b + 0.01:
            return i
    return None


def find_sentence(d, groups, start=0):
    """first sentence (or pair of neighbours) holding every idea group"""
    for i in range(start, len(d.sents)):
        if share(groups, d.sents[i]) == 1.0:
            return i
    for i in range(start, len(d.sents) - 1):
        if share(groups, d.sents[i] + ' ' + d.sents[i + 1]) == 1.0:
            return i + 1
    return None


def quoted(s):
    return bool(re.search(r'["“][^"”]{8,}["”]', s))


def check_words(d, r):
    """criteria 1 to 6 from the words"""
    sh = d.sheet
    full = ' '.join(d.sents)
    n = len(d.sents)
    # 1 one message
    msg = sh.get('message', '')
    got = 0.0; why = []
    mw = len(words_of(msg))
    if msg and mw <= N['message_words']:
        got += 2
    else:
        why.append(f'the message is {mw} words (15 at most)' if msg else 'no message written')
    mi = sh.get('message_ideas') or []
    best = max([share(mi, s) or 0 for s in d.sents] +
               [share(mi, d.sents[i] + ' ' + d.sents[i + 1]) or 0 for i in range(n - 1)] + [0]) if mi else 0
    got += 3 * best
    if best < 1:
        why.append(f'no sentence says the whole message ({int(round(best * 100))} % of its ideas is the most)')
    r.crit[1] = dict(counted=(got, 5), why=why)
    # 2 question and answer
    got = 0.0; why = []
    ai = sh.get('answer_ideas') or []
    tail = ' '.join(d.sents[-2:])
    s_ans = share(ai, tail) or 0
    got += 2 * s_ans
    if s_ans < 1:
        why.append('the last line does not hold the whole answer')
    late_q = [i for i in range(n) if d.sents[i].rstrip('"”’\'').endswith('?') and d.times[i][0] > d.dur - 12 and not quoted(d.sents[i])
              and (i == n - 1 or d.sents[i + 1].rstrip('"”’\'').endswith('?'))]      # answered in the next breath = not an open question
    if not late_q:
        got += 1
    else:
        why.append('a new question in the last 12 seconds')
        r.flag(5, 'LATE-QUESTION', 'a question is asked in the last 12 seconds', si=late_q[0], crit=2, cost=0)
    q = sh.get('question', '')
    if q and len(words_of(q)) <= 7:
        got += 1
    else:
        why.append('the question on screen is missing or longer than 7 words')
    r.crit[2] = dict(counted=(got, 4), why=why)
    # 3 the chain
    got = 0.0; why = []
    steps = sh.get('steps') or []
    okc = 0
    for st in steps:
        ev = find_sentence(d, st.get('event_ideas') or [])
        wi = st.get('why_ideas') or []
        if st.get('why') == 'open':            # the ONE question the video is built on
            okc += 1; continue
        # the words of a reason must stand TOGETHER (two neighbouring sentences), not be gathered from the whole script:
        # "They were certain." got half credit because "evil" stood ten sentences earlier (calibration, Unforgivable v1)
        spots = [j for j in range(n) if share(wi, ' '.join(d.sents[j:j + 2])) == 1.0]
        if ev is None:
            ok = bool(spots)
            where = None
        else:
            lo, hi = max(0, ev - 2), min(n, ev + 3)   # the reason may follow at once: 'No. Paul's point is ...'
            ok = share(wi, ' '.join(d.sents[lo:hi])) == 1.0
            where = ev
            if not ok and spots:
                ok = 'far' if min(spots) < ev else 'late'
        if ok is True:
            okc += 1
        elif ok == 'far':
            okc += 0.5
            r.flag(1, 'WHY-FAR', f'the reason for "{st.get("event", "?")}" is said more than two sentences before it', si=where, crit=3, cost=0)
        elif ok == 'late':                     # at the event the viewer asks "why?" and gets nothing: still a gate, said truthfully
            late_by = min(j for j in spots if j >= ev) - ev
            r.flag(1, 'NO-WHY', f'the reason for "{st.get("event", "?")}" comes only about {late_by} sentences later: say it beside the event, or mark the step "why": "open" if it is the ONE question the video is built on', si=where, crit=3, cost=0)
            r.gates.append(f'an event with no WHY beside it (the reason comes about {late_by} sentences later): "{st.get("event", "?")}"')
        else:
            r.flag(1, 'NO-WHY', f'no reason is said for "{st.get("event", "?")}"', si=where, crit=3, cost=0)
            r.gates.append(f'an event with no WHY: "{st.get("event", "?")}"')
    if steps:
        got += 4.0 * okc / len(steps)
        if okc < len(steps):
            why.append(f'{len(steps) - int(okc)} of {len(steps)} steps have no reason beside them')
    else:
        why.append('no steps written in the sheet')
    nw = len(words_of(full)) or 1
    cw = sum(1 for w in toks(full) if w in CAUSE) * 100.0 / nw
    got += 2 * min(1.0, cw / N['cause_words_per_100'])
    if cw < N['cause_words_per_100']:
        why.append(f'few joining words (but, so, because): {cw:.1f} in 100 words')
    r.crit[3] = dict(counted=(got, 6), why=why)
    # 4 plain, exact words
    names = {k.lower(): v for k, v in (sh.get('names') or {}).items()}
    known = set(w.lower() for w in sh.get('known') or []) | EVERYONE
    terms = {k.lower(): v for k, v in (sh.get('terms') or {}).items()}
    seen_name, first_use = set(), {}
    hard_stems = set()
    d_terms_seen = set()
    for i, s in enumerate(d.sents):
        ws = words_of(s)
        low = [w.lower() for w in ws]
        st = [stem(w) for w in ws]
        inq = quoted(s)
        # names
        for j, w in enumerate(ws):
            lw = re.sub(r"['’]s?$", '', w.lower())            # Jesus' and Paul's are Jesus and Paul
            if lw in names and lw not in seen_name:
                seen_name.add(lw); first_use[lw] = i
                tag = names[lw]
                near = ' '.join(ws[max(0, j - N['tag_reach']): j + N['tag_reach'] + 1])
                prev = d.sents[i - 1] if i else ''
                if tag and not has_alt(tag, toks(near)) and not has_alt(tag, toks(prev)) and not plan_labels_name(d, lw, i):
                    r.flag(3, 'NO-TAG', f'"{w}" comes with no word that says who or what it is', si=i, crit=4)
            elif j > 0 and w[0].isupper() and lw not in names and lw not in known and lw not in terms and not inq \
                    and re.split(r"['’]", lw)[0] not in STOP \
                    and len(w) > 2 and not ws[j - 1].endswith(('.', '?', '!')) and lw not in first_use \
                    and not (lw in ('new', 'old') and j + 1 < len(ws) and ws[j + 1].lower().startswith('testament')) and lw != 'testament':
                if not re.match(r'^[A-Z]+$', w) or len(w) > 3:
                    first_use[lw] = i
                    r.flag(3, 'NAME-NOT-IN-SHEET', f'"{w}" is a name the sheet does not list: tag it or mark it known', si=i, crit=4, cost=0.5)
        # hard words
        for j, w in enumerate(ws):
            lw = low[j]
            if lw in first_use or lw in names or lw in known:
                continue
            is_term = lw in terms or stem(lw) in [stem(k) for k in terms]
            hard = is_term or lw in CHURCH_WORDS or stem(lw) in [stem(c) for c in CHURCH_WORDS] or (syllables(lw) >= 4 and len(lw) >= 9 and lw not in EASY_LONG)
            if hard and lw not in seen_name and stem(lw) not in hard_stems:
                first_use[lw] = i
                hard_stems.add(stem(lw))
                if is_term:
                    d_terms_seen.add(lw)
                    key = lw if lw in terms else next(k for k in terms if stem(k) == stem(lw))
                    ex = terms[key]
                    around = ' '.join(d.sents[max(0, i - 1): i + 2])
                    if ex and ex != 'known' and not has_alt(ex, toks(around)) and not plan_shows(d, ex, i):
                        r.flag(2, 'TERM-NOT-EXPLAINED', f'"{w}": the sheet says it is explained, but no explaining word is near it', si=i, crit=4)
                elif not inq:
                    r.flag(2, 'HARD-WORD', f'"{w}" may be unknown to a stranger: explain it, swap it, or list it as known', si=i, crit=4, cost=0.5)
        # a word that points at nothing
        if low and len(low) <= 5 and not inq and re.sub(r"[^a-z]", '', low[-1]) in NEEDS_OBJECT:
            r.flag(2, 'BARE-POINTER', f'"{d.sents[i]}" {low[-1].strip(".!?")} of WHAT? Say the thing', si=i, crit=4, cost=1.0)
        if low and low[0] in POINTERS and len(low) > 1 and not inq:
            nxt = low[1]
            if nxt in ('is', 'was', 'means', 'meant', 'changed', 'made', 'did', 'does', 'will', 'would', 'can', "isn't", "wasn't", 'are', 'were') \
                    and i > 0 and len([t for t in content(d.sents[i - 1]) if t not in CAUSE]) >= 4:
                r.flag(2, 'BARE-POINTER', f'the sentence opens with a bare "{ws[0]}": say WHAT', si=i, crit=4, cost=0.5)
        # double negative
        negs, run = 0, 0   # two negatives count only inside ONE clause
        for w in low:
            if w in CLAUSE or w in ('and', 'but', 'so', 'or'):
                run = 0
            if w in NEG or w.endswith(("n't", 'n’t')):
                run += 1; negs = max(negs, run)
        if negs >= 2 and not inq:
            r.flag(16, 'TWO-NEGATIVES', 'two "not" words in one sentence: the ear turns it round', si=i, crit=4)
        # too long, too many clauses
        if not inq:
            cl = sum(1 for w in low[1:] if w in CLAUSE)
            if len(ws) > N['sentence_words']:
                r.flag(10, 'LONG-SENTENCE', f'{len(ws)} words in one sentence ({N["sentence_words"]} at most)', si=i, crit=4)
            elif cl >= N['clauses']:
                r.flag(10, 'CLAUSES', f'{cl + 1} clauses in one sentence: one idea a sentence', si=i, crit=4, cost=0.5)
        # a number with nothing after it
        for m in re.finditer(r'\b(\d[\d,.]*)\b(?!\s*[:%])', s):
            v = m.group(1).replace(',', '')
            rest = s[m.end():].strip()
            if re.match(r'^\d{4}$', v) and 1000 <= int(v) <= 2100:
                continue
            if re.match(r'^\d{2,4}$', v) and re.search(r'\b(in|around|about|by|since|until|year|before|after)\s+$', s[:m.start()].lower()):
                continue
            if re.search(r'[A-Za-z]\s+%s' % re.escape(m.group(1)), s) and re.match(r'^[:.]?\d', rest):
                continue
            if not rest or rest[0] in '.!?,;' and not re.search(r'\b(of|in|chapter|verse|psalm|james|romans|john|luke|mark|matthew)\b[^.]*$', s[:m.start()].lower()):
                r.flag(2, 'BARE-NUMBER', f'the number {m.group(1)} has no thing after it: {m.group(1)} WHAT?', si=i, crit=4, cost=0.5)
    cost4 = sum(f['cost'] for f in r.flags if f['crit'] == 4)
    r.crit[4] = dict(counted=(max(0.0, 10 - cost4), 10),
                     why=[f'{sum(1 for f in r.flags if f["crit"] == 4)} word flags (see the map)'] if cost4 else [])
    d.first_use = first_use
    # 5 load and pace
    got = 8.0; why = []; mx = 8.0
    newat = sorted((d.times[i][0], w, i) for w, i in first_use.items() if w in names or w in d_terms_seen or w in seen_name)
    worst = 0
    for k, (t, w, i) in enumerate(newat):
        inwin = [x for x in newat if t <= x[0] < t + N['window_s']]
        worst = max(worst, len(inwin))
        if len(inwin) > N['new_in_window'] and (k == 0 or newat[k - 1][0] < t - 0.01):
            if not any(f['code'] == 'TOO-MANY-NEW' and abs(f['t'] - t) < N['window_s'] for f in r.flags):
                r.flag(10, 'TOO-MANY-NEW', f'{len(inwin)} new names or hard words in {int(N["window_s"])} s: ' + ', '.join(x[1] for x in inwin),
                       si=i, t=t, crit=5)
    lost = sum(1 for f in r.flags if f['code'] == 'TOO-MANY-NEW')
    got -= min(3, lost)
    if lost:
        why.append(f'{lost} stretch(es) bring more than {N["new_in_window"]} new names or hard words in 10 s')
    per = {}
    for w, i in first_use.items():
        if w in names or w in d_terms_seen:
            per.setdefault(i, []).append(w)
    two = [(i, ws) for i, ws in per.items() if len(ws) >= 2]
    for i, ws in two:
        r.flag(10, 'TWO-NEW-IN-ONE', 'two new names or hard words in one sentence: ' + ', '.join(ws), si=i, crit=5)
    got -= min(2, len(two))
    if two:
        why.append(f'{len(two)} sentence(s) bring two new things at once')
    hard = sh.get('hard_lines') or []
    if d.real_times and hard:
        rates = sorted(len(words_of(s)) / max(0.2, d.times[i][1] - d.times[i][0]) for i, s in enumerate(d.sents) if len(words_of(s)) >= 4)
        med = rates[len(rates) // 2] if rates else 2.6
        for h in hard:
            i = find_sentence(d, [[w] for w in content(h)[:6]])
            if i is None:
                continue
            rate = len(words_of(d.sents[i])) / max(0.2, d.times[i][1] - d.times[i][0])
            gap = (d.times[i + 1][0] - d.times[i][1]) if i + 1 < n else 1.0
            if rate > med * 1.08:
                got -= 2.0 / len(hard); why.append('a hard line is spoken faster than the rest')
                r.flag(10, 'HARD-LINE-FAST', f'the hard line is spoken at {rate:.1f} words a second (the middle of the script is {med:.1f})', si=i, crit=5, cost=0)
            if gap < N['gap_after_hard']:
                got -= 1.0 / len(hard); why.append('no quiet after a hard line')
                r.flag(10, 'NO-GAP-AFTER', f'only {gap:.2f} s of quiet after the hard line', si=i, crit=5, cost=0)
    elif hard:
        mx = 5.0; got = max(0.0, got - 3.0); why.append('no recorded voice yet: the pace of the hard lines is not measured')
    r.crit[5] = dict(counted=(max(0.0, got), mx), why=why)
    # 6 comparisons
    comps = sh.get('comparisons')
    if comps is None:
        r.crit[6] = dict(counted=(0, 7), why=['the sheet does not say which comparisons the script uses (write "comparisons": [] if none)'])
    elif not comps:
        r.crit[6] = dict(counted=(0, 0), why=['no comparison is used: nothing to mislead, nothing to help (not scored)'], skip=True)
    else:
        got = 0.0; why = []
        fields = ['target', 'base', 'base_known', 'point', 'link', 'breaks', 'false_if_pushed', 'picture']
        filled = sum(1 for c in comps for f in fields if str(c.get(f, '')).strip()) / float(len(fields) * len(comps))
        got += 3 * filled
        if filled < 1:
            why.append('a comparison card is not filled in')
        linked = 0
        for c in comps:
            li = c.get('link_ideas') or [[w] for w in content(c.get('link', ''))[:5]]
            idx = find_sentence(d, li) if li else None
            if idx is not None:
                linked += 1
            else:
                r.flag(12, 'NO-LINK-LINE', f'the comparison "{c.get("base", "?")}" is never tied to "{c.get("target", "?")}" in one spoken line', crit=6, cost=0)
            fp = str(c.get('false_if_pushed', '')).strip().lower()
            if fp and fp not in ('none', 'no', 'nothing', '-'):
                lim = c.get('limit_ideas') or []
                alone = str(c.get('true_if_limit_forgotten', '')).strip().lower()
                if not lim or share(lim, full) < 1.0:
                    r.gates.append(f'a comparison can teach something untrue ("{c.get("base", "?")}": {c.get("false_if_pushed")}) and its limit is not said')
                    r.flag(12, 'COMPARISON-UNTRUE', f'"{c.get("base", "?")}" pushed too far teaches: {c.get("false_if_pushed")}', si=idx, crit=6, cost=0)
                    got -= 3
                elif not alone.startswith('yes'):
                    # a spoken limit is the first thing a viewer forgets: what is left must still be true
                    r.gates.append(f'the comparison "{c.get("base", "?")}" is safe only while its limit is remembered: write "true_if_limit_forgotten": "yes: ..." or change it')
                    r.flag(12, 'LIMIT-MAY-BE-FORGOTTEN', f'"{c.get("base", "?")}": with its limit forgotten, is what is left still true?', si=idx, crit=6, cost=0)
                    got -= 2
            if str(c.get('base_known', '')).strip().lower().startswith('no'):
                r.flag(12, 'BASE-UNKNOWN', f'the viewer may not know "{c.get("base", "?")}": a comparison must start from their world', si=idx, crit=6, cost=0)
                got -= 1
        got += 3.0 * linked / len(comps)
        if linked < len(comps):
            why.append('a comparison has no link sentence')
        ext = sum(1 for c in comps if c.get('extended'))
        if ext <= 1:
            got += 1
        else:
            why.append(f'{ext} extended comparisons (one at most)')
        r.crit[6] = dict(counted=(max(0.0, got), 7), why=why)


def read_time(txt):
    letters = len(re.sub(r'\s+', '', txt))
    return max(N['text_hold'][0] + N['text_hold'][1] * len(words_of(txt)), letters / N['letters_per_s'])


def row_span(d, k):
    row = d.plan[k]
    return float(row.get('t0', 0)), float(row.get('t1', row.get('t0', 0)))


def row_of_sentence(d, i):
    if not d.plan:
        return None
    t = (d.times[i][0] + d.times[i][1]) / 2.0
    for k in range(len(d.plan)):
        a, b = row_span(d, k)
        if a - 0.05 <= t <= b + 0.05:
            return k
    return None


def row_text(row):
    return ' '.join([str(row.get('picture', ''))] + [str(x) for x in row.get('shows') or []] + [str(x) for x in row.get('labels') or []])


def plan_labels_name(d, name, i):
    if not d.plan:
        return False
    k = row_of_sentence(d, i)
    if k is None:
        return False
    for kk in (k - 1, k, k + 1):
        if 0 <= kk < len(d.plan):
            lab = ' '.join(str(x) for x in d.plan[kk].get('labels') or [])
            if name in [w.lower() for w in words_of(lab)] and len(words_of(lab)) >= 2:
                return True
    return False


def plan_shows(d, alts, i):
    if not d.plan:
        return False
    k = row_of_sentence(d, i)
    return k is not None and has_alt(alts, toks(row_text(d.plan[k])))


def check_plan(d, r):
    """criteria 7 to 9 from the plan (and the probe of the finished picture when there is one)"""
    sh, plan = d.sheet, d.plan
    # 7 the picture shows the meaning
    got = 0.0; why = []
    tot = hit = 0
    lose7 = 0.0
    for k, row in enumerate(plan):
        says = row.get('says')
        if says is None:
            r.flag(7, 'ROW-NOT-FILLED', 'the row does not say what its line SAYS', row=k, crit=7, cost=0)
            tot += 1; lose7 += 1.0; continue
        here = toks(row_text(row))
        a, b = row_span(d, k)
        near = []
        for kk in (k - 1, k + 1):
            if 0 <= kk < len(plan):
                aa, bb = row_span(d, kk)
                if (kk < k and a - bb <= N['says_reach_s'] and (b - a) < 1.2) or (kk > k and aa - b <= N['says_reach_s'] and (b - a) < 1.2):
                    near += toks(row_text(plan[kk]))
        for item in says:
            tot += 1
            if has_alt(item, here):
                hit += 1
            elif has_alt(item, near):
                hit += 0.5; lose7 += 0.5
                r.flag(13, 'SHOWN-LATE', f'"{item if isinstance(item, str) else item[0]}" is said here and shown only in the next or last shot', row=k, crit=7, cost=0)
            else:
                lose7 += 1.0
                r.flag(7, 'SAID-NOT-SHOWN', f'the line says "{item if isinstance(item, str) else item[0]}" and the picture does not show it', row=k, crit=7, cost=0)
        opp = row.get('against')
        if opp:
            r.flag(16, 'PICTURE-AGAINST', f'the plan itself notes the picture goes against the line: {opp}', row=k, crit=7, cost=0)
            hit -= 1; lose7 += 2.0
            r.gates.append(f'the picture goes against its line (row {row.get("id", k + 1)}): the point can come out backwards')
        seen = str(row.get('seen', '')).lower()
        if seen in ('small', 'hidden', 'covered', 'cut off', 'behind'):
            r.flag(13, 'CANNOT-BE-SEEN', f'the thing the line names is {seen} in this picture', row=k, crit=7, cost=0)
            hit -= 0.5; lose7 += 1.0
    frac = max(0.0, hit) / tot if tot else 0.0
    # in proportion to how much the lines name: a long video names more, and a flat 'minus one each' hit zero for every plan, so
    # a draft and its fixed version scored the same (calibration, faith draft 4 against the final)
    got += 4 * max(0.0, 1 - lose7 / max(3.0, 0.35 * tot)) if tot else 0.0
    if frac < 1:
        why.append(f'{int(round((1 - frac) * 100))} % of the things the lines name are not in their picture')
    many = [k for k, row in enumerate(plan) if len(row.get('new') or []) > 1]
    for k in many:
        r.flag(10, 'TWO-NEW-IN-SHOT', 'two new things in one shot: ' + ', '.join(str(x) for x in plan[k]['new']), row=k, crit=7, cost=0)
    got += max(0.0, 2 - 0.7 * len(many)) if plan else 0
    if many:
        why.append(f'{len(many)} shot(s) bring two new things')
    hard = sh.get('hard_lines') or []
    held = 0
    for h in hard:
        i = find_sentence(d, [[w] for w in content(h)[:6]])
        k = row_of_sentence(d, i) if i is not None else None
        if k is not None and plan[k].get('hold'):
            held += 1
        elif k is not None:
            r.flag(10, 'HARD-LINE-NO-HOLD', 'the hardest line plays over a moving or busy shot: hold the camera here', row=k, crit=7, cost=0)
    got += (held / float(len(hard))) if hard else 1
    if hard and held < len(hard):
        why.append('a hard line has no held shot')
    r.crit[7] = dict(counted=(got, 7), why=why)
    # 8 who, where, when
    got = 0.0; why = []
    names = {k.lower(): v for k, v in (sh.get('names') or {}).items()}
    seenp = {}
    for k, row in enumerate(plan):
        for p in row.get('people') or []:
            seenp.setdefault(str(p).lower(), k)
    bad = 0
    for p, k in seenp.items():
        a, b = row_span(d, k)
        said = ''
        for i, (s0, s1) in enumerate(d.times):
            if s1 >= a - N['name_within_s'] and s0 <= a + N['name_within_s'] + (b - a) * 0:
                said += ' ' + d.sents[i]
        lab = ' '.join(str(x) for kk in (k, k + 1) if kk < len(plan) and row_span(d, kk)[0] <= a + N['name_within_s'] for x in plan[kk].get('labels') or [])
        alts = [p] + list(names.get(p, []) if isinstance(names.get(p), list) else [])
        if not has_alt(alts, toks(said + ' ' + lab)):
            bad += 1
            r.flag(3, 'PERSON-NOT-NAMED', f'"{p}" comes on screen and nothing says who it is within {N["name_within_s"]:.0f} s', row=k, crit=8, cost=0)
    got += 2 * (1 - bad / float(len(seenp))) if seenp else 2
    if bad:
        why.append(f'{bad} person(s) on screen with no name or tag in time')
    jumps = njump = 0
    for k in range(1, len(plan)):
        ch = [f for f in ('place', 'when') if plan[k].get(f) and plan[k - 1].get(f) and plan[k].get(f) != plan[k - 1].get(f)]
        if ch:
            njump += 1
            # a cut BACK to a place and time the viewer has already been shown is not a new jump: they know where they are
            back = any(plan[j].get('place') == plan[k].get('place') and plan[j].get('when') == plan[k].get('when') for j in range(k - 1))
            if not str(plan[k].get('device', '')).strip() and not back:
                jumps += 1
                r.flag(8, 'JUMP-NO-DEVICE', f'the {" and the ".join(ch)} change at this cut and nothing carries the viewer over', row=k, crit=8, cost=0)
    got += 2 * (1 - jumps / float(njump)) if njump else 2
    if jumps:
        why.append(f'{jumps} of {njump} jumps in time or place have no device')
    yrs = []
    for k, row in enumerate(plan):
        for lab in row.get('labels') or []:
            # 2026-12-29 (faith2): "1,100 YEARS" is a length of time, not a year the viewer is in: a number followed by YEARS, or one that
            # is the tail of a number with a comma, is not counted
            for y in re.findall(r'(?<![\d,])\b(1\d{3}|20\d{2}|[1-9]\d{2})\b(?!,\d)(?!\s*years)', str(lab), flags=re.I):
                yrs.append((row_span(d, k)[0], y, k))
    for (t1, y1, k1), (t2, y2, k2) in zip(yrs, yrs[1:]):
        gap = 0.0 if k1 == k2 else max(0.0, t2 - row_span(d, k1)[1])     # a label may stand to the end of its row: measure from there
        if y1 != y2 and gap < N['years_apart_s']:
            r.flag(8, 'TWO-YEARS', f'the years {y1} and {y2} are on screen {gap:.1f} s apart: which year are we in?', row=k2, crit=8, cost=0)
            got -= 1
    r.crit[8] = dict(counted=(max(0.0, got), 4), why=why)
    # 9 words on screen
    got = 6.0; why = []
    if d.probe and d.probe.get('texts'):
        got, why = check_probe_texts(d, r)
    else:
        over = [k for k, row in enumerate(plan) if len(row.get('labels') or []) > N['texts_at_once'] - 1]
        for k in over:
            r.flag(10, 'TOO-MANY-TEXTS', f'{len(plan[k]["labels"])} texts besides the caption in one shot ({N["texts_at_once"] - 1} at most)', row=k, crit=9, cost=0)
        got -= min(2.0, len(over))
        off = 0; nlab = 0
        for k, row in enumerate(plan):
            a, b = row_span(d, k)
            heard = toks(' '.join(d.sents[i] for i, (s0, s1) in enumerate(d.times) if s1 >= a - 2 and s0 <= b + 2) + ' ' + str(row.get('line', '')))
            quest = toks(str(sh.get('question', '')))
            for lab in row.get('labels') or []:
                lw = content(str(lab))
                # not judged as "a second message": a verse reference, a marked verse card, a source line, a name TAG on a person
                # (law 3 asks for it), and the question headline (the instant question stays on screen by rule)
                if len(lw) < 2 or re.search(r'\d+:\d+', str(lab)) or str(lab).lower().startswith(('verse:', 'ref:', 'source:', 'tag:')) or (quest and toks(str(lab)) == quest):
                    continue
                nlab += 1
                if sum(1 for w in lw if w in heard) < math.ceil(len(lw) / 2.0):
                    off += 1
                    r.flag(15, 'LABEL-OTHER-WORDS', f'the label "{lab}" uses words the voice does not say here', row=k, crit=9, cost=0)
                need = read_time(str(lab))
                if need > (b - a) + 0.05 and not row.get('label_stays'):
                    r.flag(10, 'LABEL-TOO-SHORT', f'the label "{lab}" needs {need:.1f} s and the shot is {b - a:.1f} s', row=k, crit=9, cost=0)
                    got -= 0.5
        if nlab:
            got -= 2.0 * off / nlab
        if off:
            why.append(f'{off} label(s) use other words than the voice')
        if over:
            why.append(f'{len(over)} shot(s) with too many texts')
    alone = [row for row in plan if row.get('reads_alone') and str(row.get('reads_alone')).lower() not in ('ok', 'same', 'yes')]
    for row in alone:
        r.flag(15, 'READS-WRONG-ALONE', f'with the sound off the screen reads: {row["reads_alone"]}', row=plan.index(row), crit=9, cost=0)
        got -= 1
    r.crit[9] = dict(counted=(max(0.0, got), 6), why=why)
    # the argument's needs: shown or named somewhere
    full = toks(' '.join(d.sents) + ' ' + ' '.join(row_text(x) for x in plan))
    for need in sh.get('needs') or []:
        if not has_alt(need, full):
            r.gates.append(f'the argument needs "{need if isinstance(need, str) else need[0]}" and it is never shown or named')


def check_probe_texts(d, r):
    """words really on screen in the finished picture (the probe's texts): how many at once, how long, the same words"""
    P = d.probe; fps = float(P.get('fps', 30))
    got = 6.0; why = []
    frames = sorted((int(f), v.get('items') or []) for f, v in P['texts'].items())
    step = float(P.get('every', 3)) / fps
    spans = {}   # (group, text) -> [first_t, last_t]
    busy = []
    for f, items in frames:
        t = f / fps
        live = [it for it in items if it.get('op', 1) >= 0.5 and it.get('role') not in ('far', 'verse', 'caption')]
        groups = set((it.get('g') or it.get('role'), it.get('role')) for it in live)
        if len(groups) > N['texts_at_once'] - 1:
            busy.append(t)
        blocks = {}
        for it in live:
            blocks.setdefault((it.get('g') or it.get('role'), it.get('role')), []).append(it.get('text', ''))
        for key, ws in blocks.items():
            txt = ' '.join(ws)
            sp = spans.setdefault((key, txt), [t, t]); sp[1] = t
    runs = []
    for t in busy:
        if runs and t - runs[-1][1] <= step * 1.5:
            runs[-1][1] = t
        else:
            runs.append([t, t])
    runs = [x for x in runs if x[1] - x[0] >= 0.5]
    for a, b in runs:
        r.flag(10, 'TOO-MANY-TEXTS', f'more than {N["texts_at_once"] - 1} texts besides the caption on screen for {b - a + step:.1f} s', t=a, crit=9, cost=0)
    got -= min(2.0, len(runs))
    if runs:
        why.append(f'{len(runs)} moment(s) with too many texts at once')
    short = other = nblk = 0
    for (key, txt), (a, b) in spans.items():
        nw = len(words_of(txt))
        if nw == 0:
            continue
        nblk += 1
        need = read_time(txt)
        if (b - a + step) < need - 0.11 and key[1] in ('label', 'headline', 'key', 'note'):
            short += 1
            r.flag(10, 'TEXT-TOO-SHORT', f'"{txt[:40]}" is on screen {b - a + step:.1f} s and needs {need:.1f} s', t=a, crit=9, cost=0)
        if nw >= 4 and key[1] in ('label', 'headline', 'key'):
            heard = toks(' '.join(d.sents[i] for i, (s0, s1) in enumerate(d.times) if s1 >= a - 2 and s0 <= b + 2))
            cw = content(txt)
            if cw and sum(1 for w in cw if w in heard) < math.ceil(len(cw) / 2.0):
                other += 1
                r.flag(15, 'TEXT-OTHER-WORDS', f'"{txt[:40]}" uses words the voice does not say within 2 s', t=a, crit=9, cost=0)
    got -= min(2.0, short * 0.5)
    got -= min(2.0, other * 0.7)
    if short:
        why.append(f'{short} text(s) on screen too briefly to read')
    if other:
        why.append(f'{other} text(s) say other words than the voice')
    return max(0.0, got), why


# ------------------------------------------------------------------------------------------------ the strangers
def anchor_ok(d, anchor):
    """an anchor is a quote from the script (7 of 10 of its words in one or two neighbouring sentences) or a real picture id"""
    if not anchor or not str(anchor).strip():
        return False
    a = str(anchor)
    ids = set()
    for k, row in enumerate(d.plan or []):
        ids.add(str(row.get('id', k + 1)).lower())
    m = re.match(r'^\s*(?:picture|shot|row|beat|frame|sheet|second|t)?\s*[#:=]?\s*([A-Za-z]?\d+(?:\.\d+)?)\s*(?:s|sec)?\s*$', a, flags=re.I)
    if m and (m.group(1).lower() in ids or re.match(r'^\d+(\.\d+)?$', m.group(1))):
        return True
    aw = [w for w in toks(a)]
    if aw and any(aw == toks(x) for x in d.sents):       # a whole sentence of the script, however short ("Forgiven.")
        return True
    if len(aw) < 3:
        return False
    for i in range(len(d.sents)):
        st = set(toks(d.sents[i] + ' ' + (d.sents[i + 1] if i + 1 < len(d.sents) else '')))
        if sum(1 for w in aw if w in st) >= 0.7 * len(aw):
            return True
    lab = set(toks(' '.join(row_text(x) for x in d.plan or [])))
    return sum(1 for w in aw if w in lab) >= 0.8 * len(aw)


NOT_KNOWN = re.compile(r"^\s*(no reason given|i (do not|don't|could not|couldn't) (know|tell|say)|not (said|given|shown)|unclear|none|\?+)?\s*$", re.I)


HEDGE = re.compile(r"\b(i (think|guess|suppose)|i'?m not sure|not sure|maybe|probably|it seems|seems to|kind of|sort of|"
                   r"(didn'?t|did not|doesn'?t|does not|never) (actually |really |quite )?(say|said|spell|finish|explain|tell)|"
                   r"had to (work|figure|guess)|worked (it )?out|my guess)\b", re.I)


def understood(d, text, anchor, groups, need_anchor=True, floor=0.6, hedge=False):
    """1 = the stranger has it, 0.5 = half of it, 0 = not. With hedge=True a right answer that the stranger had to WORK OUT
    ("I think ... it didn't actually say") counts 0.6: the viewer did the video's work (calibration, Hell v2: "Same Greek word.")"""
    if not text or NOT_KNOWN.match(str(text)):
        return 0.0
    s = share(groups, str(text))
    if s is None:
        return 0.0
    if need_anchor and not anchor_ok(d, anchor):
        return 0.0
    v = 1.0 if s >= floor else (0.5 if s >= 0.34 else 0.0)
    if hedge and v and HEDGE.search(str(text)):
        v *= 0.6
    return v


def check_strangers(d, r):
    sh = d.sheet
    A = [a for a in d.answers if not a.get('_broken')]
    for a in d.answers:
        if a.get('_broken'):
            r.notes.append(f'answers file not readable: {rel(a["_file"])} ({a["_broken"]})')
    d.stranger_rows = []
    if not A:
        return False
    listen = [a for a in A if a.get('pack') in ('listen', 'sound')]
    mute = [a for a in A if a.get('pack') in ('mute', 'look', 'plan')]
    full = [a for a in A if a.get('pack') in ('full',)]
    mi, ai = sh.get('message_ideas') or [], sh.get('answer_ideas') or []

    def avg(xs):
        xs = [x for x in xs if x is not None]
        return sum(xs) / float(len(xs)) if xs else None

    def m_of(a):
        return understood(d, a.get('message'), a.get('message_anchor'), mi, need_anchor=False, floor=0.6)

    def a_of(a):
        return understood(d, a.get('answer'), a.get('answer_anchor'), ai, floor=0.6, hedge=True)

    def w_of(a):
        steps = [s for s in sh.get('steps') or [] if s.get('why') != 'open']
        if not steps:
            return None
        by = {str(w.get('id')): w for w in a.get('whys') or []}
        return sum(understood(d, (by.get(str(s.get('id'))) or {}).get('why'), (by.get(str(s.get('id'))) or {}).get('anchor'), s.get('why_ideas') or [], floor=0.5, hedge=True)
                   for s in steps) / float(len(steps))

    def five_of(a):
        qs = sh.get('five_questions') or []
        if not qs:
            return None
        by = {int(x.get('i', k + 1)): x for k, x in enumerate(a.get('five') or [])}
        return sum(understood(d, (by.get(k + 1) or {}).get('a'), (by.get(k + 1) or {}).get('anchor'), q.get('ideas') or [], floor=0.5)
                   for k, q in enumerate(qs)) / float(len(qs))

    msg = avg([m_of(a) for a in A]); ans = avg([a_of(a) for a in A])
    hear = listen + full
    whys = avg([w_of(a) for a in hear]) if hear else avg([w_of(a) for a in A])
    r.crit[1]['strangers'] = (5 * (msg or 0), 5)
    r.crit[2]['strangers'] = (4 * (ans or 0), 4)
    if msg is not None and max([m_of(a) for a in A]) < 0.5:
        r.gates.append('no stranger could say the message')
    if ans is not None and max([a_of(a) for a in A]) < 0.5:
        r.gates.append('no stranger could say the answer to the question')
    # lost lines
    lost = {}
    for a in A:
        for ln in a.get('lost') or []:
            txt = ln if isinstance(ln, str) else ln.get('line', '')
            i = find_sentence(d, [[w] for w in content(txt)[:5]]) if content(txt) else None
            key = i if i is not None else txt[:40]
            lost.setdefault(key, set()).add(a.get('persona', '?'))
            d.stranger_rows.append((i, f'{a.get("persona", "?")} was LOST here' + (f': {ln.get("why")}' if isinstance(ln, dict) and ln.get('why') else '')))
    shared = sum(1 for v in lost.values() if len(v) >= 2); single = len(lost) - shared
    people = len({a.get('persona', '?') for a in A})
    weight = sum(len(v) for v in lost.values())                # every stranger lost at a line counts, so two versions that both lose people are still told apart
    lostpts = 2 * max(0.0, 1 - weight / (3.0 * max(1, people)))
    r.crit[3]['strangers'] = (4 * (whys or 0) + lostpts, 6)
    if shared:
        r.crit[3]['why'].append(f'{shared} line(s) where two or more strangers were lost')
    need = people if people <= 3 else int(math.ceil(0.67 * people))      # three strangers: all three; six (a second trio, personas twelve2 ...): four
    d.all_lost = [k for k, v in lost.items() if people >= 3 and len(v) >= need]
    d.wall = sum(max(0.0, len(v) / float(people) - 0.5) * 3.0 for v in lost.values()) if people >= 3 else 0.0   # 2 of 3 lost = 0.5, all lost = 1.5: no cliff between them
    for k in d.all_lost:                                       # the strongest sign there is: nobody got past this line
        line = d.sents[k] if isinstance(k, int) else str(k)
        r.gates.append((f'EVERY stranger was lost at one line: "{line[:70]}"' if people <= 3 else f'{len(lost[k])} of {people} strangers were lost at one line: "{line[:70]}"')
                       + (' (three strangers can be unlucky: if this is the only gate, let a second trio read it as twelve2, never2, church2; the wall stands when 4 of 6 are lost there)' if people <= 3 else ''))
    for a in A:
        for w in a.get('whys') or []:
            if HEDGE.search(str(w.get('why') or '')):
                st = next((s for s in sh.get('steps') or [] if str(s.get('id')) == str(w.get('id'))), None)
                i = find_sentence(d, st.get('event_ideas') or []) if st else None
                d.stranger_rows.append((i, f'{a.get("persona", "?")} had to WORK OUT the reason for {w.get("id")} (it was not said): "{str(w.get("why"))[:90]}"'))
    for a in A:
        for q in a.get('left') or []:
            qt = q if isinstance(q, str) else q.get('q', '')
            i = None
            if isinstance(q, dict) and q.get('after'):
                i = find_sentence(d, [[w] for w in content(q['after'])[:5]])
            d.stranger_rows.append((i, f'{a.get("persona", "?")} asks: {qt}'))
        for w in a.get('unknown') or []:
            i = next((k for k, s in enumerate(d.sents) if stem(str(w)) in toks(s)), None)
            d.stranger_rows.append((i, f'{a.get("persona", "?")} does not know the word "{w}"'))
    # comparisons
    comps = sh.get('comparisons') or []
    if comps and 6 in r.crit and not r.crit[6].get('skip'):
        sc = []
        for a in A:
            said = ' '.join(f'{c.get("what", "")} {c.get("showed", "")}' for c in a.get('compared') or [])
            anc = next((c.get('anchor') for c in a.get('compared') or [] if c.get('anchor')), None)
            sc.append(avg([understood(d, said, anc, c.get('point_ideas') or [[w] for w in content(c.get('point', ''))[:4]], floor=0.5) for c in comps]))
        r.crit[6]['strangers'] = (5 * (avg(sc) or 0), 5)
    # pictures
    if 7 in r.crit:
        verd = []; opp = {}; els = {}
        nrows = len(d.plan or [])
        for a in A:
            for p in a.get('pictures') or []:
                v = str(p.get('verdict', '')).lower()
                rid = str(p.get('id', '')).lower()
                k = next((kk for kk, row in enumerate(d.plan or []) if str(row.get('id', kk + 1)).lower() == rid), None)
                if 'opposite' in v:
                    verd.append(0.0); opp.setdefault(k, set()).add(a.get('persona', '?'))
                    d.stranger_rows.append((('row', k), f'{a.get("persona", "?")}: the picture shows the OPPOSITE of the line ({p.get("sees", "")})'))
                elif 'else' in v or 'other' in v or 'not' in v:
                    verd.append(0.0); els.setdefault(k, set()).add(a.get('persona', '?'))
                    d.stranger_rows.append((('row', k), f'{a.get("persona", "?")}: the picture shows something else ({p.get("sees", "")})'))
                elif v:
                    verd.append(1.0)
        if verd:
            pts = 3 * (sum(verd) / len(verd))
            pts += 2
            if opp:
                pts -= 2
            elif any(len(v) >= 2 for v in els.values()):
                pts -= 1
            r.crit[7]['strangers'] = (max(0.0, pts), 5)
            for k, who in opp.items():
                if len(who) >= 2 or (k is not None and k >= nrows - 2):
                    r.gates.append(f'the picture shows the opposite of its line (row {d.plan[k].get("id", k + 1) if k is not None else "?"}): the point can come out backwards')
        else:
            r.crit[7]['strangers'] = None
    if 8 in r.crit:
        names = sh.get('names') or {}
        sc = []
        for a in A:
            by = {str(w.get('name', '')).lower(): w.get('is', '') for w in a.get('who') or []}
            # 2026-12-29 (faith2): a stranger writes "Martin Luther" where the sheet says "Luther": the name is matched as a part of
            # the stranger's name, not letter for letter. A ROLE ("the reader", "the hungry man") is not a name the "who" question asks
            # for (it asks for "a name I met"), so a role is not counted here; the picture check (PERSON-NOT-NAMED) still covers it.
            def told(k):
                k = k.lower()
                return ' '.join(v for n, v in by.items() if n == k or k in n.split() or k in n)
            real = {k: v for k, v in names.items() if not k.lower().startswith('the ')}
            if real and by:
                sc.append(avg([1.0 if (v and has_alt(v, toks(told(k)))) or not v else 0.0 for k, v in real.items()]))
        r.crit[8]['strangers'] = (2 * (avg(sc) or 0), 2) if sc else None
    if 10 in r.crit:
        mm = avg([avg([m_of(a), a_of(a), w_of(a)]) for a in mute])
        ll = avg([avg([m_of(a), a_of(a), w_of(a)]) for a in listen])
        if mm is None and ll is None:
            r.crit[10] = dict(counted=(0, 0), strangers=None, why=['no mute and no sound-only stranger has answered'])
        else:
            pts = 4 * (mm or 0) + 3 * (ll or 0) + (1 if (mm or 0) >= 0.5 and (ll or 0) >= 0.5 else 0)
            why = []
            if mm is None:
                why.append('no stranger watched on mute')
            elif mm < 0.5:
                why.append('on mute the message and the chain do not come through')
            if ll is None:
                why.append('no stranger heard it without the picture')
            r.crit[10] = dict(counted=(0, 0), strangers=(pts, 8), why=why)
    if 11 in r.crit:
        pool = full or listen or A
        fv = avg([five_of(a) for a in pool])
        rep = avg([1.0 if a.get('repeat') and anchor_ok(d, a.get('repeat_anchor') or a.get('repeat')) else 0.0 for a in pool])
        wall = min(4.0, getattr(d, 'wall', 0.0))                    # lines that stopped most or all strangers: the video was not followed once
        r.crit[11] = dict(counted=(0, 0), strangers=(max(0.0, 7 * (fv or 0) + (rep or 0) - wall), 8),
                          why=([] if (fv or 0) >= 0.8 else [f'the five questions: {int(round((fv or 0) * 100))} % answered right, with an anchor'])
                          + ([f'{len(d.all_lost)} line(s) where EVERY stranger was lost'] if getattr(d, 'all_lost', None) else []))
    d.n_strangers = len(A)
    d.personas = sorted(set(a.get('persona', '?') for a in A)); d.packs = sorted(set(a.get('pack', '?') for a in A))
    return True


# ------------------------------------------------------------------------------------------------ the quality guard
def guard(d, a):
    rows = []
    sh = d.sheet
    full = ' '.join(d.sents)
    ln = sh.get('length')
    if isinstance(ln, list) and len(ln) == 2:
        slack = 0.5 if d.real_times else 0.15 * d.dur           # no recorded voice: 155 words a minute is only a plan
        rows.append(('length inside its kind', ln[0] - slack <= d.dur <= ln[1] + slack, f'{d.dur:.1f} s' + ('' if d.real_times else ' estimated') + f' (the kind allows {ln[0]} to {ln[1]} s)'))
    for sig in sh.get('signature_lines') or []:
        cw = toks(sig)
        cands = list(d.sents) + ([d.sents[i] + ' ' + d.sents[i + 1] for i in range(len(d.sents) - 1)] if len(split_sentences(sig)) > 1 else [])
        best = max(sum(1 for w in cw if w in set(toks(s))) for s in cands) if cw else 0
        rows.append((f'kept: "{sig[:44]}"', (not cw) or best >= 0.8 * len(cw), 'still in the script' if cw and best >= 0.8 * len(cw) else 'this line was lost or flattened'))
    ai = sh.get('answer_ideas') or []
    if ai:
        rows.append(('the answer is the last line', share(ai, ' '.join(d.sents[-2:])) == 1.0, ''))
    if a.get('no_guard'):
        rows.append(('the other checks (script rule, story, claims, question)', None, 'NOT RUN (--no-guard)'))
        return rows
    v = d.video
    base = os.path.join(ROOT, 'docs', v)
    cmds = []
    if os.path.basename(d.script_path) == 'script_human.md':
        cmds.append(('script rule', [sys.executable, os.path.join(ROOT, 'tools', 'qa_human_script.py'), d.script_path]))
    if os.path.exists(os.path.join(base, 'beats.md')):
        cmds.append(('story check', [sys.executable, os.path.join(ROOT, 'tools', 'qa_story.py'), v]))
    plain = next((q for q in [os.path.join(ROOT, 'voiceover', 'scripts', v + '.txt'), os.path.join(base, 'narration.txt')] if os.path.exists(q)), None)
    if os.path.exists(os.path.join(base, 'claims.md')) and plain:
        cmds.append(('claim ledger', [sys.executable, os.path.join(ROOT, 'tools', 'qa_claims.py'), plain, os.path.join(base, 'claims.md')]))
    if os.path.exists(os.path.join(base, 'question.json')):
        cmds.append(('instant question', [sys.executable, os.path.join(ROOT, 'tools', 'qa_question.py'), v]))
    env = dict(os.environ, PYTHONUTF8='1')
    for name, cmd in cmds:
        try:
            p = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=180, env=env, cwd=ROOT)
            tail = [l for l in (p.stdout or '').splitlines() if l.strip()]
            key = next((l for l in reversed(tail) if re.search(r'RESULT|SCORE|/100|PASS|FAIL', l)), tail[-1] if tail else '')
            rows.append((name, p.returncode == 0, key.strip()[:90]))
        except Exception as e:
            rows.append((name, None, f'NOT RUN ({e.__class__.__name__})'))
    return rows


# ------------------------------------------------------------------------------------------------ scoring and printing
def run(d, a):
    r = Res()
    check_words(d, r)
    if d.stage in ('plan', 'draft'):
        check_plan(d, r)
    for n in STAGE_CRITERIA[d.stage]:
        r.crit.setdefault(n, dict(counted=(0, 0), why=[]))
    r.have_strangers = check_strangers(d, r)
    r.guard = guard(d, a)
    for name, ok, note in r.guard:
        if ok is False:
            r.gates.append(f'quality guard: {name} ({note})' if note else f'quality guard: {name}')
    W = dict(WEIGHTS)
    if a.get('weights'):
        for k, v in read_json(a['weights']).items():
            W[int(k)] = (WEIGHTS[int(k)][0], float(v[0]), float(v[1]))
    got = mx = 0.0
    r.rows = []
    for n in STAGE_CRITERIA[d.stage]:
        c = r.crit[n]
        name, wc, ws = W[n]
        cg, cm = c.get('counted', (0, 0))
        base_c = WEIGHTS[n][1]
        # the counted part is scaled to its weight; a part that cannot be measured yet is left out of the total
        cpts = (cg / cm * wc * (cm / float(base_c) if base_c else 1.0)) if cm else 0.0
        cmax = wc * (cm / float(base_c)) if (cm and base_c) else 0.0
        st = c.get('strangers')
        if st and ws:
            spts, smax = st[0] / st[1] * ws, ws
        else:
            spts, smax = 0.0, 0.0
        if c.get('skip'):
            cpts = cmax = spts = smax = 0.0
        got += cpts + spts; mx += cmax + smax
        r.rows.append((n, name, cpts, cmax, spts, smax, ws if not c.get('skip') else 0, c.get('why') or []))
    r.score = int(round(100.0 * got / mx)) if mx else 0
    r.max_seen = mx
    seen_gates = []
    for g in r.gates:
        if g not in seen_gates:
            seen_gates.append(g)
    r.gates = seen_gates
    r.passed = bool(r.have_strangers and r.score >= PASS_MARK and not r.gates)
    weak = [x for x in r.rows if (x[3] + x[5]) > 0]
    r.weakest = min(weak, key=lambda x: (x[2] + x[4]) / (x[3] + x[5])) if weak else None
    return r


def clip(s, n):
    s = re.sub(r'\s+', ' ', str(s or ''))
    return s if len(s) <= n else s[:n - 1] + '…'


def build_map(d, r):
    """one row a beat (plan row when there is a plan, else a sentence)"""
    rows = []
    if d.plan:
        for k, row in enumerate(d.plan):
            a, b = row_span(d, k)
            rows.append(dict(key=('row', k), t=a, t1=b, line=row.get('line', ''), pic=row.get('picture', ''), id=row.get('id', k + 1), flags=[], said=[]))
    else:
        for i, s in enumerate(d.sents):
            rows.append(dict(key=('s', i), t=d.times[i][0], t1=d.times[i][1], line=s, pic='', id=i + 1, flags=[], said=[]))

    def place(si=None, row=None, t=None):
        if d.plan:
            if row is not None:
                return row
            if si is not None:
                return row_of_sentence(d, si)
            if t is not None:
                return next((k for k in range(len(d.plan)) if row_span(d, k)[0] - 0.05 <= t <= row_span(d, k)[1] + 0.05), None)
            return None
        if si is not None:
            return si
        if t is not None:
            return sent_at(d, t)
        return None
    loose = []
    for f in r.flags:
        k = place(f.get('si'), f.get('row'), f.get('t'))
        (rows[k]['flags'] if k is not None and k < len(rows) else loose).append(f)
    for where, txt in getattr(d, 'stranger_rows', []):
        if isinstance(where, tuple):
            k = where[1] if d.plan else None
        else:
            k = place(si=where) if where is not None else None
        if k is not None and k < len(rows):
            rows[k]['said'].append(txt)
        else:
            loose.append(dict(kind=0, code='STRANGER', text=txt))
    return rows, loose


def report(d, r, a):
    out = []
    P = out.append
    stage_word = {'script': 'the words alone', 'plan': 'the words and the planned pictures', 'draft': 'the finished draft'}[d.stage]
    P(f'CLARITY SCORE: {d.video} · {d.stage} ({stage_word})')
    P(f'script: {rel(d.script_path)} · {len(d.sents)} sentences · {d.dur:.1f} s ' + ('(recorded voice)' if d.real_times else '(estimated at 155 words a minute)'))
    if r.have_strangers:
        P(f'strangers: {d.n_strangers} answer sheets ({", ".join(d.personas)}; packs: {", ".join(d.packs)})')
    else:
        P(f'strangers: NOT RUN. Make the packs: python tools/qa_clarity.py pack {d.stage} {d.video}')
    P('')
    for n, name, cp, cm, sp, sm, ws, why in r.rows:
        if cm + sm == 0 and not ws:
            P(f'  {n:>2}  {name:<34} not scored    ' + clip('; '.join(why), 70)); continue
        tot, mx = cp + sp, cm + sm
        srt = f'strangers {sp:.1f}/{sm:.0f}' if sm else ('strangers NOT RUN' if ws else '')
        P(f'  {n:>2}  {name:<34} {tot:4.1f} / {mx:<4.0f}  ' + (f'counted {cp:.1f}/{cm:.0f}  ' if cm else '') + srt)
        for w in why[:3]:
            P(f'        - {w}')
    P('')
    if r.gates:
        P('HARD GATES FAILED:')
        for g in r.gates:
            P(f'  X  {g}')
    else:
        P('HARD GATES: none failed' + ('' if r.have_strangers else ' (the two stranger gates are not tested yet)'))
    P('')
    word = 'PROVISIONAL (no strangers yet: it cannot pass)' if not r.have_strangers else ('CLEAR TO ANYONE' if r.passed and r.score >= CLEAR_MARK else ('PASS' if r.passed else 'FAIL'))
    P(f'CLARITY: {r.score}/100 of what this stage can see. RESULT: {word}')
    if r.weakest:
        n, name, cp, cm, sp, sm, ws, why = r.weakest
        P(f'Weakest point: {name.lower()} ({cp + sp:.1f} of {cm + sm:.0f})' + (f': {why[0]}' if why else ''))
    P('')
    rows, loose = build_map(d, r)
    P('CLARITY MAP (only the beats with something to fix' + ('' if a.get('map_all') else '; --map-all shows every beat') + ')')
    shown = 0
    for row in rows:
        if not row['flags'] and not row['said'] and not a.get('map_all'):
            continue
        shown += 1
        P(f'  [{row["t"]:5.1f} s] {row["id"]}: "{clip(row["line"], 86)}"')
        if row['pic']:
            P(f'            picture: {clip(row["pic"], 96)}')
        for f in row['flags']:
            P(f'            ! {f["code"]} (kind {f["kind"]}, {KINDS.get(f["kind"], "")}): {clip(f["text"], 120)}')
        for s in row['said'][:5]:
            P(f'            > {clip(s, 130)}')
        kinds = []
        for f in row['flags']:
            if f['kind'] in FIX and f['kind'] not in kinds:
                kinds.append(f['kind'])
        for k in kinds[:2]:
            P(f'            fix: {FIX[k]}')
    for f in loose:
        shown += 1
        P(f'  [whole video] ! {f["code"]}: {clip(f["text"], 130)}')
    if not shown:
        P('  nothing flagged')
    P('')
    P('QUALITY GUARD (a clarity edit may never lower these)')
    for name, ok, note in r.guard:
        P(f'  {"PASS" if ok else ("FAIL" if ok is False else "----")}  {name}' + (f'  ·  {note}' if note else ''))
    for nt in r.notes:
        P(f'note: {nt}')
    if a.get('say'):
        P('')
        P('FOR THE DELIVERY MESSAGE:')
        wk = r.weakest
        P(f'CLARITY: {r.score}/100' + ('' if r.have_strangers else ' (provisional, no strangers)') + (f'. Weakest point: {wk[1].lower()}' + (f' ({wk[7][0]})' if wk[7] else '') if wk else '') + '.')
    return '\n'.join(out)


def as_json(d, r):
    return dict(video=d.video, stage=d.stage, score=r.score, passed=r.passed, strangers=r.have_strangers, gates=r.gates,
                criteria=[dict(n=n, name=name, counted=round(cp, 2), counted_max=round(cm, 2), strangers=round(sp, 2), strangers_max=round(sm, 2), why=why)
                          for n, name, cp, cm, sp, sm, ws, why in r.rows],
                flags=[dict(kind=f['kind'], code=f['code'], text=f['text'], si=f.get('si'), row=f.get('row'), t=f.get('t')) for f in r.flags],
                guard=[dict(name=n, ok=ok, note=note) for n, ok, note in r.guard])


def weakest_line(r):
    wk = r.weakest
    if not wk:
        return ''
    return wk[1].lower() + (f' ({wk[7][0]})' if wk[7] else '')


def save_result(d, r, a):
    """Writes docs/<video>/clarity/result_<stage>.json (read by the checklist, the script gate and qa_all) and, with --log,
    a row in docs/clarity_log.md. Not written when another script or sheet was passed in (a calibration run)."""
    import datetime
    if a.get('script') or a.get('sheet') or a.get('weights') or a.get('no_save') or d.video == 'selftest':
        return None
    out = os.path.join(ROOT, 'docs', d.video, 'clarity')
    os.makedirs(out, exist_ok=True)
    j = as_json(d, r)
    j['weakest'] = weakest_line(r)
    j['date'] = datetime.date.today().isoformat()
    j['verdict'] = ('CLEAR TO ANYONE' if r.passed and r.score >= CLEAR_MARK else 'PASS' if r.passed else
                    'PROVISIONAL' if not r.have_strangers else 'NOT YET')
    p = os.path.join(out, f'result_{d.stage}.json')
    with open(p, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(j, f, ensure_ascii=False, indent=1)
    if a.get('log'):
        lp = os.path.join(ROOT, 'docs', 'clarity_log.md')
        head = ['# Clarity log', '',
                'One row a video and stage, written by `python tools/qa_clarity.py <stage> <video> --log`. The last column is filled by hand',
                'after the upload (stayed to watch, from `docs/<video>/stats.json`). The score has NOT been shown to predict it: this page is how we find out.', '',
                '| Date | Video | Stage | Score | Verdict | Gates | Weakest point | Stayed to watch |', '|---|---|---|---|---|---|---|---|']
        rows = []
        if os.path.exists(lp):
            for ln in open(lp, encoding='utf-8').read().splitlines():
                if ln.startswith('| ') and not ln.startswith('| Date') and not ln.startswith('|---'):
                    rows.append(ln)
        keep, stayed = [], ''
        for ln in rows:
            c = [x.strip() for x in ln.strip('|').split('|')]
            if len(c) >= 8 and c[1] == d.video and c[2] == d.stage:
                stayed = c[7]; continue
            keep.append(ln)
        keep.append(f"| {j['date']} | {d.video} | {d.stage} | {r.score} | {j['verdict']} | {len(r.gates)} | {j['weakest'].replace('|', '/')[:110]} | {stayed} |")
        with open(lp, 'w', encoding='utf-8', newline='\n') as f:
            f.write('\n'.join(head + keep) + '\n')
    return p


# ------------------------------------------------------------------------------------------------ template and packs
def cmd_template(video, a):
    base = os.path.join(ROOT, 'docs', video)
    sp = a.get('script') or os.path.join(base, 'script_human.md')
    if not os.path.exists(sp):
        sys.exit(f'no script at {rel(sp)} (pass --script <file>)')
    sents, beats = parse_script(sp)
    times, real = time_sentences(sents, a.get('words') or os.path.join(ROOT, 'src', 'data', video + '_words.json'))
    made = []
    p1 = a.get('sheet') or os.path.join(base, 'clarity.json')
    if not os.path.exists(p1):
        caps = []
        for s in sents:
            ws = words_of(s)
            for j, w in enumerate(ws[1:], 1):
                if w[0].isupper() and w.lower() not in EVERYONE and w not in caps and len(w) > 2:
                    caps.append(w)
        sheet = {
            'video': video, 'kind': 'story or argument', 'length': [45, 60],
            'message': 'the one message, 15 plain words or fewer',
            'message_ideas': [['idea one', 'or this word'], ['idea two']],
            'question': 'THE QUESTION ON SCREEN?',
            'answer_ideas': [['a word the last line must hold'], ['another']],
            'steps': [{'id': 'S1', 'event': 'what happens, in plain words', 'ask': 'Why did ...? (never give the reason away here)',
                       'event_ideas': [['a word of the sentence where it happens']], 'why_ideas': [['a word of the REASON'], ['another']]}],
            'names': {w: ['the word that says who or what this is'] for w in caps[:12]},
            'known': ['names every viewer knows'],
            'terms': {'a hard word': ['the plain words that explain it']},
            'needs': [['a person, place or thing the argument cannot do without']],
            'comparisons': [],
            'five_questions': [{'q': 'Who is this about?', 'ideas': [['...']]}, {'q': 'What happened?', 'ideas': [['...']]},
                               {'q': 'Why did it happen?', 'ideas': [['...']]}, {'q': 'What was it compared to, and what did that show?', 'ideas': [['...']]},
                               {'q': 'What is the answer to the question on screen?', 'ideas': [['...']]}],
            'signature_lines': ['three to five lines that must survive every clarity edit'],
            'hard_lines': ['the hardest sentence, word for word'],
        }
        os.makedirs(base, exist_ok=True)
        with open(p1, 'w', encoding='utf-8') as f:
            json.dump(sheet, f, ensure_ascii=False, indent=1)
        made.append(rel(p1))
    p2 = a.get('plan') or os.path.join(base, 'clarity_plan.json')
    if not os.path.exists(p2):
        rows = []
        if beats:
            i = 0
            for k, b in enumerate(beats):
                ns = len(split_sentences(b['line'])) or 1
                t0 = times[min(i, len(times) - 1)][0]; t1 = times[min(i + ns - 1, len(times) - 1)][1]; i += ns
                labs = re.findall(r'(?:Label|On screen|Small label|Card|Stamp)s?:\s*([^.\]]+)', b['visual'], flags=re.I)
                rows.append({'id': f'B{k + 1:02d}', 't0': round(t0, 2), 't1': round(t1, 2), 'line': b['line'], 'picture': b['visual'],
                             'labels': [l.strip() for l in labs], 'says': None, 'shows': [], 'new': [], 'people': [], 'place': '', 'when': '',
                             'device': '', 'hold': False})
        else:
            for i, s in enumerate(sents):
                rows.append({'id': f'L{i + 1:02d}', 't0': times[i][0], 't1': times[i][1], 'line': s, 'picture': '', 'labels': [], 'says': None,
                             'shows': [], 'new': [], 'people': [], 'place': '', 'when': '', 'device': '', 'hold': False})
        with open(p2, 'w', encoding='utf-8') as f:
            json.dump(rows, f, ensure_ascii=False, indent=1)
        made.append(rel(p2))
    print('written: ' + ', '.join(made) if made else 'both files exist already: nothing is overwritten')
    print('Fill them in BEFORE any stranger reads. In the plan, "says" = the 1 to 3 things the line names (each a list of '
          'alternatives); "shows" = plain nouns of what is in the picture; "new" = what is new in this shot; "people" = who is on '
          'screen; "place", "when" and the "device" that carries a jump; "hold": true when the camera is held.')


PERSONAS = {
    'twelve': 'You are TWELVE years old. You read well for your age. You have never been to church and nobody taught you the '
              'Bible. Long or churchy words are unknown to you: list each one. You get bored fast.',
    'never': 'You are an ADULT who has never opened a Bible and was not raised in any religion. You are bright and busy. You '
             'know famous names only as names (Jesus, Moses, Noah). You do not know what any of them did.',
    'church': 'You go to CHURCH most Sundays and think you know these stories. You are a little impatient: you watch for the '
              'moment the video tells you something you did not know, and for anything that sounds wrong or vague.',
}
RULES = '''THE RULES (they matter more than being helpful)
- You saw or heard this ONCE, at normal speed, on a phone. Do not study it. Do not go back.
- Answer ONLY from what is in this pack. You may know the Bible or history from elsewhere: that knowledge is NOT allowed.
  If the pack does not say or show a thing, the right answer is "no reason given" or "I could not tell".
- Every answer needs an ANCHOR: the exact words of the script that told you (copy 5 to 12 words), or the id of the picture
  that showed you. No anchor means you did not get it from the video. Never invent an anchor.
- Stay in your life: answer as that person would, in their words. Short answers.
- Write ONE JSON object to the answers file named below, and nothing else in it. Then reply with one line: "done".'''
FORMAT = '''{
 "message": "what the video wanted me to understand, one sentence, my own words",
 "question": "the question the video asked at the start, as I remember it",
 "answer": "the answer it gave", "answer_anchor": "...",
 "whys": [%WHYS%],
 "five": [%FIVE%],
 "compared": [{"what": "X was compared to Y", "showed": "what that was meant to show", "anchor": "..."}],
 "who": [{"name": "a name I met", "is": "who or what that is, as the video told me"}],
 "lost": [{"line": "the words where I lost the thread", "why": "what I could not follow"}],
 "left": [{"q": "a question I was left with", "after": "the words after which I had it"}],
 "unknown": ["a word I did not know"],
 "repeat": "the one line I would say to a friend", "repeat_anchor": "...",
 "swipe": "the words where I would have swiped away, or empty"%PICS%
}'''


def cmd_pack(stage, video, a):
    d = load(video, dict(a, answers=None), 'script' if stage == 'script' else ('plan' if stage == 'plan' else 'draft')) if stage != 'draft' or True else None
    out = os.path.join(ROOT, 'out', 'clarity', video, stage + (('_' + a['tag']) if a.get('tag') else ''))
    os.makedirs(out, exist_ok=True)
    ans_dir = a.get('answers') or os.path.join(ROOT, 'docs', video, 'clarity')
    os.makedirs(ans_dir, exist_ok=True)
    sh = d.sheet
    steps = [s for s in sh.get('steps') or [] if s.get('why') != 'open']
    whys = ', '.join('{"id": "%s", "why": "%s", "anchor": "..."}' % (s.get('id'), (s.get('ask') or ('Why: ' + s.get('event', ''))).replace('"', "'")) for s in steps)
    five = ', '.join('{"i": %d, "a": "%s", "anchor": "..."}' % (k + 1, q.get('q', '').replace('"', "'")) for k, q in enumerate(sh.get('five_questions') or []))
    heard = '\n'.join(f'[{d.times[i][0]:5.1f} s] {s}' for i, s in enumerate(d.sents))
    with open(os.path.join(out, 'heard.txt'), 'w', encoding='utf-8') as f:
        f.write('WHAT THE NARRATOR SAYS (you hear it once, at this speed)\n\n' + heard + '\n')
    packs = {}
    if stage == 'script':
        packs['listen'] = ('You HEAR this video and see nothing. Read `heard.txt` once, top to bottom, at speaking pace.', '')
    elif stage == 'plan':
        lines = []
        for k, row in enumerate(d.plan):
            lines.append(f'--- picture {row.get("id", k + 1)} [{float(row.get("t0", 0)):.1f} to {float(row.get("t1", 0)):.1f} s]\n'
                         f'THE PICTURE: {row.get("picture", "")}\nWORDS ON SCREEN: {"; ".join(str(x) for x in row.get("labels") or []) or "(none)"}\n'
                         f'THE VOICE SAYS: {row.get("line", "")}\n')
        with open(os.path.join(out, 'plan.txt'), 'w', encoding='utf-8') as f:
            f.write('THE PLAN: every picture as it is described, with the line the voice says over it\n\n' + '\n'.join(lines))
        mute = []
        for k, row in enumerate(d.plan):
            mute.append(f'--- picture {row.get("id", k + 1)} [{float(row.get("t0", 0)):.1f} s]\nTHE PICTURE: {row.get("picture", "")}\n'
                        f'WORDS ON SCREEN: {"; ".join(str(x) for x in row.get("labels") or []) or "(none)"}\n')
        with open(os.path.join(out, 'mute.txt'), 'w', encoding='utf-8') as f:
            f.write('THE PICTURES ALONE, sound off: every picture as it is described. No voice.\n\n' + '\n'.join(mute))
        packs['plan'] = ('You see each PLANNED picture described in words, with the line said over it. Read `plan.txt` once. For EVERY picture give a '
                         'verdict: does the picture SHOW what the voice says there ("shows it"), show something else ("something else"), or show the '
                         'opposite ("opposite")? Say in a few words what YOU would think the picture is, with no voice.', 'pics')
        packs['mute'] = ('The SOUND IS OFF. Read `mute.txt` once: the pictures and the words on screen only. You never read the voice. Answer from that alone. '
                         'For every picture say in a few words what you think it is; use the verdict "shows it" when you could tell what was going on, '
                         '"something else" when you could not name it.', 'pics')
    else:
        mp4 = a.get('mp4')
        sheets = []
        if mp4 and os.path.exists(mp4):
            sheets = make_sheets(mp4, out, d)
        img = ('Look at the picture sheets in this folder, in order (`sheet_01.jpg` ...): one frame a second, the time is printed on each frame. ' if sheets
               else 'NO PICTURE SHEETS WERE MADE (no --mp4): this pack cannot be used yet. ')
        packs['mute'] = (img + 'The SOUND IS OFF: you see the frames and the words on them, nothing else. Do NOT open `heard.txt`. For each sheet '
                         'say what happens in it; give a "pictures" entry for every moment you could not name or that seemed to say something odd '
                         '(id = the second printed on the frame).', 'pics')
        packs['full'] = (img + 'Then read `heard.txt` beside the sheets: the same seconds. For every line whose picture does not show what the line '
                         'says, give a "pictures" entry (id = the second on the frame) with the verdict "something else" or "opposite".', 'pics')
        packs['listen'] = ('You HEAR this video and see nothing. Read `heard.txt` once, top to bottom, at speaking pace. Do NOT open the pictures.', '')
    n = 0
    for pack, (how, pics) in packs.items():
        for per, life in PERSONAS.items():
            fmt = FORMAT.replace('%WHYS%', whys).replace('%FIVE%', five).replace(
                '%PICS%', ',\n "pictures": [{"id": "the picture id or the second", "sees": "what I think it is", "verdict": "shows it | something else | opposite"}]' if pics else '')
            ans = os.path.join(ans_dir, f'answers_{stage}_{per}_{pack}.json')
            txt = (f'A STRANGER WATCHES A SHORT VIDEO ONCE\n\nWHO YOU ARE\n{life}\n\nWHAT YOU GET\n{how}\nRead ONLY files inside `{rel(out)}`. Nothing else '
                   f'in this project.\n\n{RULES}\n\nTHE ANSWERS FILE: `{rel(ans)}`\n\nIts shape (the questions are inside it: replace each question with your '
                   f'answer; keep the ids):\n{fmt}\n')
            with open(os.path.join(out, f'prompt_{per}_{pack}.md'), 'w', encoding='utf-8') as f:
                f.write(txt)
            n += 1
    print(f'{n} prompts written to {rel(out)} (prompt_<stranger>_<pack>.md). Give each to a FRESH subagent, one line: '
          f'"Read {rel(out)}/prompt_<stranger>_<pack>.md and do exactly what it says." Never tell a stranger what the video is about. '
          f'Then: python tools/qa_clarity.py {stage} {video}')


def make_sheets(mp4, out, d):
    """one frame a second, ten a sheet, the second printed on each frame (ffmpeg; no other package)"""
    sheets = []
    dur = d.dur
    try:
        p = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4], capture_output=True, text=True, timeout=60)
        dur = float(p.stdout.strip())
    except Exception:
        pass
    n = int(math.ceil(dur / 10.0))
    # this PC's ffmpeg has no font config: drawtext needs a font FILE or it writes nothing (found on the first real pack, 2026-12-28)
    font = ''
    for fp in ('C:/Windows/Fonts/arialbd.ttf', 'C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/System/Library/Fonts/Helvetica.ttc'):
        if os.path.exists(fp):
            font = "fontfile='" + fp.replace(':', '\\:') + "':"
            break
    for k in range(n):
        o = os.path.join(out, f'sheet_{k + 1:02d}.jpg')
        vf = (f"fps=1,scale=324:576,drawtext={font}text='%{{eif\\:t+{k * 10}\\:d}} s':x=8:y=8:fontsize=30:fontcolor=white:box=1:boxcolor=black@0.6,"
              f"tile=5x2:padding=6:margin=6")
        cmd = ['ffmpeg', '-v', 'error', '-y', '-ss', str(k * 10), '-t', '10', '-i', mp4, '-vf', vf, '-frames:v', '1', '-q:v', '3', o]
        if os.path.exists(o):
            os.remove(o)                     # never leave an older sheet standing in for this draft
        try:
            subprocess.run(cmd, capture_output=True, timeout=180)
        except Exception:
            continue
        if os.path.exists(o):
            sheets.append(o)
    if len(sheets) < n:
        print(f'WARNING: only {len(sheets)} of {n} picture sheets were made from {rel(mp4)}: the mute and full packs are not usable until this is fixed.')
    return sheets


# ------------------------------------------------------------------------------------------------ the self-test
T_SCRIPT = '''[VISUAL: Frame 0, a woman on her knees sweeps under a bed by lamplight. One coin is missing from a row of ten on a cloth. On screen: WHY SEARCH FOR ONE COIN?]
[SFX: broom on a stone floor]
AUDIO: A woman had ten silver coins, and she lost one.

[VISUAL: Close on the cloth: nine coins and one empty place. Label: ONE DAY'S PAY EACH.]
[SFX: a coin clicks]
AUDIO: Each coin was one day's pay. But she still had nine.

[VISUAL: She lights a clay lamp and holds it low over the dark floor.]
[SFX: flame catches]
AUDIO: So why did she light a lamp and sweep the whole house?

[VISUAL: The broom reaches the corner. A small glint in the dust.]
[SFX: HARD SILENCE]
AUDIO: Because the lost coin was still hers.

[VISUAL: She lifts the coin in her open hand, laughing, neighbours at the door.]
[SFX: door opens, voices]
AUDIO: She found the coin, and she called her neighbours to be glad with her.

[VISUAL: The coin goes back in its place: ten of ten. The lamp burns on.]
[SFX: coin set down]
AUDIO: Jesus told this story about God. One lost person is still his, so he keeps searching.
'''
T_SHEET = {
    'video': 'selftest', 'kind': 'story', 'length': [20, 40],
    'message': 'God searches for one lost person because that person is still his.',
    'message_ideas': [['god', 'he'], ['search', 'searching'], ['lost'], ['his', 'hers']],
    'question': 'WHY SEARCH FOR ONE COIN?',
    'answer_ideas': [['still his', 'his'], ['search', 'searching']],
    'steps': [{'id': 'S1', 'event': 'she lit a lamp and swept the whole house', 'ask': 'Why did she light a lamp and sweep the whole house?',
               'event_ideas': [['lamp'], ['sweep']], 'why_ideas': [['hers', 'his', 'belong'], ['lost']]},
              {'id': 'S2', 'event': 'she called her neighbours', 'ask': 'Why did she call her neighbours?',
               'event_ideas': [['neighbours']], 'why_ideas': [['found'], ['glad', 'happy', 'joy']]}],
    'names': {'Jesus': []}, 'known': ['Jesus', 'God'], 'terms': {}, 'needs': [['coin'], ['lamp']],
    'comparisons': [{'target': 'God and one lost person', 'base': 'a woman and one lost coin', 'base_known': 'yes: anyone has lost something of value',
                     'point': 'what is lost still belongs to the one who searches', 'point_ideas': [['his', 'hers', 'belong'], ['search', 'look']],
                     'link': 'Jesus told this story about God', 'link_ideas': [['story'], ['god']], 'breaks': 'a coin cannot walk away; a person can',
                     'false_if_pushed': 'none', 'picture': 'the coin back in its place: ten of ten', 'extended': True}],
    'five_questions': [{'q': 'Who is the story about?', 'ideas': [['woman']]}, {'q': 'What did she lose?', 'ideas': [['coin']]},
                       {'q': 'Why did she search?', 'ideas': [['hers', 'belong', 'his']]},
                       {'q': 'What was the coin compared to?', 'ideas': [['person', 'people', 'someone']]},
                       {'q': 'Why search for one coin?', 'ideas': [['his', 'hers', 'belong']]}],
    'signature_lines': ['Because the lost coin was still hers.'], 'hard_lines': ['One lost person is still his, so he keeps searching.'],
}
T_PLAN = [
    {'id': 'B01', 't0': 0.0, 't1': 3.5, 'line': 'A woman had ten silver coins, and she lost one.', 'picture': 'a woman sweeps under a bed; a row of coins on a cloth, one missing',
     'labels': ['WHY SEARCH FOR ONE COIN?'], 'says': [['woman'], ['coin']], 'shows': ['woman', 'coins', 'cloth', 'broom'], 'new': ['woman'], 'people': ['woman'],
     'place': 'house', 'when': 'night', 'device': '', 'hold': False},
    {'id': 'B02', 't0': 3.5, 't1': 7.7, 'line': "Each coin was one day's pay. But she still had nine.", 'picture': 'close on the cloth: nine coins and one empty place',
     'labels': ["ONE DAY'S PAY EACH"], 'says': [['coin'], ['nine']], 'shows': ['nine coins', 'empty place'], 'new': ['empty place'], 'people': [],
     'place': 'house', 'when': 'night', 'device': '', 'hold': True},
    {'id': 'B03', 't0': 7.7, 't1': 12.4, 'line': 'So why did she light a lamp and sweep the whole house?', 'picture': 'she lights a clay lamp and holds it low over the floor',
     'labels': [], 'says': [['lamp']], 'shows': ['woman', 'lamp', 'floor'], 'new': ['lamp'], 'people': ['woman'], 'place': 'house', 'when': 'night', 'device': '', 'hold': False},
    {'id': 'B04', 't0': 12.4, 't1': 15.1, 'line': 'Because the lost coin was still hers.', 'picture': 'the broom reaches the corner; a glint in the dust: the coin',
     'labels': [], 'says': [['coin']], 'shows': ['broom', 'corner', 'coin'], 'new': ['glint'], 'people': [], 'place': 'house', 'when': 'night', 'device': '', 'hold': True},
    {'id': 'B05', 't0': 15.1, 't1': 20.5, 'line': 'She found the coin, and she called her neighbours to be glad with her.', 'picture': 'she lifts the coin in her open hand; neighbours at the door',
     'labels': [], 'says': [['coin'], ['neighbours']], 'shows': ['woman', 'coin', 'hand', 'neighbours', 'door'], 'new': ['neighbours'], 'people': ['woman'],
     'place': 'house', 'when': 'night', 'device': '', 'hold': False},
    {'id': 'B06', 't0': 20.5, 't1': 27.1, 'line': 'Jesus told this story about God. One lost person is still his, so he keeps searching.', 'picture': 'the coin goes back in its place: ten of ten; the lamp burns on',
     'labels': [], 'says': [['coin', 'lost']], 'shows': ['coin', 'ten coins', 'lamp'], 'new': [], 'people': [], 'place': 'house', 'when': 'night', 'device': '', 'hold': True},
]


def t_answers(pack):
    pics = [{'id': r['id'], 'sees': r['picture'][:30], 'verdict': 'shows it'} for r in T_PLAN]
    return {'persona': 'p', 'pack': pack, 'message': 'God keeps searching for a lost person because they are still his',
            'question': 'why search for one coin', 'answer': 'because the lost one is still his so he keeps searching', 'answer_anchor': 'One lost person is still his, so he keeps searching',
            'whys': [{'id': 'S1', 'why': 'the lost coin still belonged to her, it was hers', 'anchor': 'Because the lost coin was still hers'},
                     {'id': 'S2', 'why': 'she found it and was glad', 'anchor': 'She found the coin, and she called her neighbours to be glad'}],
            'five': [{'i': 1, 'a': 'a woman', 'anchor': 'A woman had ten silver coins'}, {'i': 2, 'a': 'a coin', 'anchor': 'she lost one of ten silver coins'},
                     {'i': 3, 'a': 'it was still hers', 'anchor': 'Because the lost coin was still hers'},
                     {'i': 4, 'a': 'a lost person', 'anchor': 'One lost person is still his'},
                     {'i': 5, 'a': 'the lost one is still his', 'anchor': 'One lost person is still his, so he keeps searching'}],
            'compared': [{'what': 'the coin and a lost person', 'showed': 'God will search because the person is his', 'anchor': 'Jesus told this story about God'}],
            'who': [{'name': 'Jesus', 'is': 'the one who told the story'}], 'lost': [], 'left': [], 'unknown': [],
            'repeat': 'the lost coin was still hers', 'repeat_anchor': 'Because the lost coin was still hers', 'pictures': pics if pack != 'listen' else []}


def t_doc(script=T_SCRIPT, sheet=None, plan=None, answers=None, stage='draft', probe=None):
    import tempfile
    d = Doc()
    d.video, d.stage = 'selftest', stage
    fd, p = tempfile.mkstemp(suffix='.md'); os.close(fd)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(script)
    d.script_path = p
    d.sents, d.beats = parse_script(p)
    os.remove(p)
    d.times, d.real_times = time_sentences(d.sents, None)
    d.dur = d.times[-1][1]
    d.sheet = copy.deepcopy(sheet if sheet is not None else T_SHEET)
    d.sheet_path = 'selftest'
    d.plan = copy.deepcopy(plan if plan is not None else T_PLAN)
    k = 0
    for row in d.plan:      # the plan's times follow the script's sentences
        ns = len(split_sentences(row['line'])) or 1
        row['t0'] = d.times[min(k, len(d.times) - 1)][0]; row['t1'] = d.times[min(k + ns - 1, len(d.times) - 1)][1]; k += ns
    d.plan_path = 'selftest'
    d.probe = probe
    d.answers = copy.deepcopy(answers if answers is not None else [dict(t_answers('listen'), persona='twelve'), dict(t_answers('mute'), persona='never'),
                                                                 dict(t_answers('full'), persona='church')])
    d.answers_dir = ''
    return d


def self_test():
    opts = {'no_guard': True}
    ok = True
    base = run(t_doc(), opts)

    def line(name, cond, detail=''):
        nonlocal ok
        ok = ok and bool(cond)
        print(f'  {"ok  " if cond else "FAIL"} {name}' + (f'  ({detail})' if detail else ''))
    print('SELF-TEST: tools/qa_clarity.py')
    line('the clear example passes', base.passed and base.score >= CLEAR_MARK, f'score {base.score}, gates {base.gates}')
    line('the clear example has no flag', not base.flags, '; '.join(f['code'] for f in base.flags))
    nostr = run(t_doc(answers=[]), opts)
    line('with no strangers it is provisional and cannot pass', not nostr.passed and not nostr.have_strangers)

    def planted(name, code, script=None, sheet=None, plan=None, answers=None, gate=None):
        nonlocal ok
        r = run(t_doc(script=script or T_SCRIPT, sheet=sheet, plan=plan, answers=answers), opts)
        codes = [f['code'] for f in r.flags]
        hit = (code in codes) if code else True
        if gate:
            hit = hit and any(gate in g for g in r.gates)
        lower = r.score < base.score
        good = hit and lower
        ok = ok and good
        print(f'  {"ok  " if good else "FAIL"} planted: {name}  ->  {code or gate} {"caught" if hit else "MISSED"}, score {base.score} -> {r.score}')
        return good

    S = T_SCRIPT
    caught = 0; total = 0

    def P(*x, **k):
        nonlocal caught, total
        total += 1
        caught += 1 if planted(*x, **k) else 0
    # 1 a WHY removed
    P('a WHY removed (kind 1)', 'NO-WHY', script=S.replace('Because the lost coin was still hers.', 'She kept looking.'), gate='no WHY')
    # 2 a bare "it"
    P('a bare "This" opens a sentence (kind 2)', 'BARE-POINTER', script=S.replace("Each coin was one day's pay.", 'This was a great loss for the woman.'))
    # 3 an untagged name
    sh = copy.deepcopy(T_SHEET); sh['names']['Zebulon'] = ['fisherman']
    P('a name with no tag (kind 3)', 'NO-TAG', script=S.replace('A woman had ten', 'Near Zebulon a woman had ten'), sheet=sh)
    # 4 a term never explained
    P('a hard word never explained (kind 2)', 'HARD-WORD', script=S.replace('Jesus told this story about God.', 'Jesus told this story about justification.'))
    # 5 a comparison with an unknown base
    sh = copy.deepcopy(T_SHEET); sh['comparisons'][0]['base_known'] = 'no: few viewers have seen a drachma'
    P('a comparison from outside the viewer\'s world (kind 12)', 'BASE-UNKNOWN', sheet=sh)
    # 6 a comparison that teaches something untrue
    sh = copy.deepcopy(T_SHEET); sh['comparisons'][0]['false_if_pushed'] = 'God owns people the way one owns money'
    P('a comparison that teaches something untrue, limit not said (kind 12)', 'COMPARISON-UNTRUE', sheet=sh, gate='untrue')
    # 7 a label against the voice
    pl = copy.deepcopy(T_PLAN); pl[1]['labels'] = ['A SMALL FORTUNE GONE FOREVER']
    P('a label that says other words than the voice (kind 15)', 'LABEL-OTHER-WORDS', plan=pl)
    # 8 a noun never shown
    pl = copy.deepcopy(T_PLAN); pl[2]['shows'] = ['woman', 'window']; pl[2]['picture'] = 'she stands at the window'
    P('the line names a thing the picture does not show (kind 7)', 'SAID-NOT-SHOWN', plan=pl)
    # 9 two new things in one shot
    pl = copy.deepcopy(T_PLAN); pl[4]['new'] = ['neighbours', 'a dog', 'a feast']
    P('several new things in one shot (kind 10)', 'TWO-NEW-IN-SHOT', plan=pl)
    # 10 a jump with no device
    pl = copy.deepcopy(T_PLAN); pl[5]['place'] = 'a hillside'; pl[5]['when'] = 'day'
    P('a jump in place and time with no device (kind 8)', 'JUMP-NO-DEVICE', plan=pl)
    # 11 a second question at the end
    P('a new question in the last seconds (kind 5)', 'LATE-QUESTION', script=S.replace('One lost person is still his, so he keeps searching.', 'One lost person is still his, so he keeps searching. But would you?'))
    # 12 a text shown too briefly
    pl = copy.deepcopy(T_PLAN); pl[3]['labels'] = ['THE LOST COIN WAS STILL HERS AND SHE KNEW THE LOST COIN WAS STILL HERS']
    P('a text on screen too briefly to read (kind 10)', 'LABEL-TOO-SHORT', plan=pl)
    # 13 a picture that shows the opposite (strangers)
    an = [dict(t_answers('listen'), persona='twelve'), dict(t_answers('mute'), persona='never'), dict(t_answers('full'), persona='church')]
    for x in an[1:]:
        x['pictures'][-1] = {'id': 'B06', 'sees': 'she throws the coin away', 'verdict': 'opposite'}
    P('strangers see the opposite of the last line (kind 16)', None, answers=an, gate='opposite')
    # 14 two hard words in one sentence
    sh = copy.deepcopy(T_SHEET); sh['terms'] = {'drachma': ['coin'], 'denarius': ['pay']}
    P('two new hard words in one sentence (kind 10)', 'TWO-NEW-IN-ONE', script=S.replace("Each coin was one day's pay.", "Each coin was a drachma, about one denarius, one day's pay."), sheet=sh)
    # 15 a stranger cannot say the answer
    an = [dict(t_answers('listen'), persona='twelve'), dict(t_answers('mute'), persona='never'), dict(t_answers('full'), persona='church')]
    for x in an:
        x['answer'] = 'I could not tell'; x['five'][4]['a'] = 'no reason given'
    P('no stranger can say the answer', None, answers=an, gate='answer')
    # 16 answers with no anchor are not believed
    an = [dict(t_answers('listen'), persona='twelve'), dict(t_answers('mute'), persona='never'), dict(t_answers('full'), persona='church')]
    for x in an:
        x['answer_anchor'] = ''
        for w in x['whys']:
            w['anchor'] = 'I know this from Sunday school'
        for w in x['five']:
            w['anchor'] = ''
    P('right answers with no true anchor are not counted', None, answers=an)
    # 17 two years on screen
    pl = copy.deepcopy(T_PLAN); pl[1]['labels'] = ['PAY IN 1522', 'PAY IN 1545']
    P('two different years on screen within 3 s (kind 8)', 'TWO-YEARS', plan=pl)
    # 18 the picture cannot be seen
    pl = copy.deepcopy(T_PLAN); pl[3]['seen'] = 'hidden'
    P('the named thing is hidden in its picture (kind 13)', 'CANNOT-BE-SEEN', plan=pl)
    # 19 a person nobody names
    pl = copy.deepcopy(T_PLAN); pl[4]['people'] = ['woman', 'a tax collector']
    P('a person on screen whom nothing names (kind 3)', 'PERSON-NOT-NAMED', plan=pl)
    # 20 the two negatives
    P('two negatives in one sentence (kind 16)', 'TWO-NEGATIVES', script=S.replace('But she still had nine.', "But she never had nothing left."))
    line(f'planted faults caught: {caught} of {total} (11 of the first 12 or more are needed)', caught >= total - 1)
    # the guard notices a lost signature line
    r = run(t_doc(script=S.replace('Because the lost coin was still hers.', 'Because she wanted it back.')), {'no_guard': True})
    line('the quality guard fails when a line to keep is lost', any('kept' in g for g in r.gates))
    # the map prints
    d = t_doc(script=S.replace('Because the lost coin was still hers.', 'She kept looking.'))
    txt = report(d, run(d, opts), {})
    line('the report prints a clarity map with a fix', 'CLARITY MAP' in txt and 'fix:' in txt)
    line('the three stages score different criteria', len(run(t_doc(stage='script'), opts).rows) < len(run(t_doc(stage='plan'), opts).rows) < len(base.rows))
    print('SELF-TEST: ' + ('PASS' if ok else 'FAIL'))
    return ok


# ------------------------------------------------------------------------------------------------ main
def parse_args(argv):
    a = {}
    pos = []
    flags = {'--no-guard': 'no_guard', '--json': 'json', '--map': 'map', '--map-all': 'map_all', '--say': 'say', '--log': 'log', '--no-save': 'no_save'}
    vals = {'--script': 'script', '--words': 'words', '--sheet': 'sheet', '--plan': 'plan', '--answers': 'answers', '--probe': 'probe',
            '--weights': 'weights', '--mp4': 'mp4', '--tag': 'tag', '--name': 'name'}
    i = 0
    while i < len(argv):
        x = argv[i]
        if x in flags:
            a[flags[x]] = True
        elif x in vals and i + 1 < len(argv):
            a[vals[x]] = argv[i + 1]; i += 1
        else:
            pos.append(x)
        i += 1
    return a, pos


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass
    argv = sys.argv[1:]
    if '--self-test' in argv:
        sys.exit(0 if self_test() else 1)
    a, pos = parse_args(argv)
    if not pos or pos[0] in ('-h', '--help', 'help'):
        print(__doc__); sys.exit(0)
    cmd = pos[0]
    if cmd == 'template' and len(pos) >= 2:
        cmd_template(pos[1], a); return
    if cmd == 'pack' and len(pos) >= 3 and pos[1] in STAGE_CRITERIA:
        cmd_pack(pos[1], pos[2], a); return
    if cmd in STAGE_CRITERIA:
        video = a.get('name') or (pos[1] if len(pos) > 1 else None)
        if cmd == 'draft' and video and video.lower().endswith('.mp4'):
            a['mp4'] = video; video = a.get('name')
        if not video:
            sys.exit('which video? python tools/qa_clarity.py %s <video>' % cmd)
        d = load(video, a, cmd)
        r = run(d, a)
        save_result(d, r, a)
        if a.get('json'):
            print(json.dumps(as_json(d, r), ensure_ascii=False, indent=1))
        else:
            print(report(d, r, a))
        sys.exit(0 if r.passed else 1)
    print(__doc__); sys.exit(2)


if __name__ == '__main__':
    main()
