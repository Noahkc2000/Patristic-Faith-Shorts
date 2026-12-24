# -*- coding: utf-8 -*-
"""THE INSTANT QUESTION: check the ONE question a Christian-channel Short plants in the first two seconds (2026-12-20).

    python tools/qa_question.py --template <video>      write docs/<video>/question.json to fill in
    python tools/qa_question.py <video> [--say]         check docs/<video>/question.json (85 or more, no FAIL)
    python tools/qa_question.py <video> --add           the same, then log it in docs/question_log.md (door and form rotate)
    python tools/qa_question.py --doors                 the eleven doors and the four forms, in plain words
    python tools/qa_question.py --self-test             planted faults the checker must catch

The plan (question.json): ask = the question on screen from frame 0; hook = line 1 as spoken; door = where the question
comes from; form = how it reaches the viewer; guess = what most viewers will answer in their head; twist = for a yes/no
question, why neither easy answer is right; crack = the proof on screen by 7 s that cracks the guess; steps = the two or
three small questions answered on the way; last = the last line, which answers the question.
Guide: .claude/skills/instant-question/SKILL.md. It reads a PLAN, not a picture: the hook scorecard and the hook lab
still judge the first frame, and qa_script.py still judges the script."""
import io, json, os, re, sys

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOG = os.path.join(ROOT, 'docs', 'question_log.md')

DOORS = {
    'kid': 'the question a child asks and adults stopped asking ("Who made God?")',
    'missing': 'what happened to it, where is it now, what happened next ("Where is the Ark now?")',
    'motive': 'why did He do that, when He did not have to ("Why did Jesus touch the leper?")',
    'count': 'how many, how long, how much ("How much wine did Jesus make?")',
    'word': 'a plain word heard a thousand times and never looked at ("What does Christ mean?")',
    'really': 'is that really in the Bible, is that really true (a myth or a misquote)',
    'dilemma': 'what would you have done (the viewer has to choose before the story does)',
    'clash': 'two things that cannot both be true ("Why pray if God already knows?")',
    'life': 'the question people carry at 2 in the morning (pain, prayer, death, doubt)',
    'proof': 'how do we know (a find, a date, a document, a witness)',
    'notice': 'hidden in plain sight: something in a story everyone knows that nobody noticed',
}
FORMS = {
    'claim': 'the question is on screen; the voice makes a CLAIM that opens it (the default, about two in three)',
    'spoken': 'the voice asks the question itself (only a concrete one that cannot be answered yes or no)',
    'character': 'someone IN the story asks it ("Where are the nine?")',
    'you': 'the viewer is told to guess, pick or look before anything is explained',
}
YESNO = 'is are was were do does did can could will would should has have had am must may'.split()
BANNED = ['have you ever wondered', 'did you know', 'in this video', 'today we', "today i", 'let me tell you', 'what if i told you',
          'welcome back', 'hey guys', 'you won\'t believe', 'you wont believe', 'here\'s why', 'stay to the end', 'watch till the end']
INSIDER = ['orthodox', 'catholic', 'protestant', 'evangelical', 'baptist', 'lutheran', 'calvinist', 'pentecostal', 'patristic',
           'church fathers', 'theology', 'theological', 'doctrine', 'dogma', 'liturgy', 'liturgical', 'sacrament', 'eucharist',
           'soteriology', 'eschatology', 'christology', 'trinitarian', 'hypostatic', 'homoousios', 'septuagint', 'canonical',
           'exegesis', 'hermeneutic', 'apologetics', 'atonement', 'justification', 'sanctification', 'incarnation', 'theosis',
           'koine', 'katalyma', 'pericope', 'synoptic', 'apocrypha', 'deuterocanonical', 'ecumenical', 'heresy', 'heretic',
           'transubstantiation', 'filioque', 'tetragrammaton', 'christological', 'typology', 'eschaton']
STOP = set('a an the of to in on at for and or but if is are was were be been do does did he she it they them his her their its you your we our i me my '
           'that this these those so not no then than as by with from into out up down who what why how where when which ever really just one'.split())
TEMPLATE = {
    'video': '', 'ask': 'THE QUESTION ON SCREEN FROM FRAME 0 (7 WORDS OR FEWER)?', 'hook': 'Line 1 exactly as spoken (11 words or fewer).',
    'door': 'kid | missing | motive | count | word | really | dilemma | clash | life | proof | notice',
    'form': 'claim | spoken | character | you',
    'guess': 'What most viewers will answer in their head by 3 seconds. Write it honestly.',
    'twist': 'Only for a yes/no question: why neither easy answer is right. Otherwise delete this line.',
    'crack': 'The proof on screen by 7 s that cracks the guess (a verse, a count, a date, an object).',
    'steps': ['Small question 1, answered by about 15 s', 'Small question 2, answered by about 60 %'],
    'last': 'The last line: the answer to the question. In the finished script it is 10 words or fewer (tools/qa_story.py checks it); a draft here may run to 25.',
    'stake': 'Why they care: the loved story or the part of their own life this touches.',
}


def words(s):
    return re.findall(r"[A-Za-z0-9][A-Za-z0-9'\-]*", s or '')


def content(s):
    out = set()
    for w in words(s):
        w = re.sub(r"'s?$", '', w.lower().strip("'"))
        if w not in STOP and len(w) > 1: out.add(w.rstrip('s'))
    return out


def check_question(d):
    """Return a list of (level, code, message). level: FAIL | WARN | OK."""
    R = []
    A = lambda lv, code, msg: R.append((lv, code, msg))
    ask, hook, guess, last = (d.get('ask') or '').strip(), (d.get('hook') or '').strip(), (d.get('guess') or '').strip(), (d.get('last') or '').strip()
    door, form, twist = d.get('door'), d.get('form'), (d.get('twist') or '').strip()
    steps = [s for s in (d.get('steps') or []) if str(s).strip()]
    # Q1 one breath
    n = len(words(ask))
    if not ask.endswith('?'): A('FAIL', 'Q1', 'the question on screen does not end with a question mark')
    if n == 0: A('FAIL', 'Q1', 'no question on screen')
    elif n > 9: A('FAIL', 'Q1', f'the question on screen is {n} words (7 or fewer; a headline is read in one second)')
    elif n > 7: A('WARN', 'Q1', f'the question on screen is {n} words (7 is the limit, 5 the aim: people read about 4 words a second)')
    else: A('OK', 'Q1', f'one breath: {n} words on screen')
    # Q2 plain words
    low = (ask + ' ' + hook).lower()
    bad = [w for w in INSIDER if re.search(r'\b' + re.escape(w) + r'\b', low)]
    if re.search(r'[Ͱ-Ͽ֐-׿ἀ-῿]', ask + hook): bad.append('Greek or Hebrew letters')
    if bad: A('FAIL', 'Q2', 'church words or labels in the first two seconds: ' + ', '.join(bad) + ' (a 12-year-old who has never been to church must get it)')
    else: A('OK', 'Q2', 'plain words: no church terms, no labels, no Greek')
    # Q3 it cannot be answered in the head
    first = (words(ask) or [''])[0].lower()
    choice = bool(re.search(r'\bor\b', ask.lower()))
    if not guess: A('FAIL', 'Q3', 'no guess written: say what most viewers will answer in their head (if you cannot, the question is too far from what they know)')
    elif first in YESNO and not choice:
        if twist: A('OK', 'Q3', f'a yes/no question with a twist: "{twist}"')
        else: A('FAIL', 'Q3', 'a yes/no question with no twist: a viewer answers it in their head and swipes. Ask why/who/what/how, or write `twist` (why neither easy answer is right)')
    else: A('OK', 'Q3', f'an open question; the guess is "{guess}"')
    # Q4 a real answer, and the guess is not it
    nl = len(words(last))
    if not last: A('FAIL', 'Q4', 'no last line: write the answer before the script (last line first)')
    else:
        if nl > 30: A('WARN', 'Q4', f'the last line is {nl} words (a draft may run to 25; the finished last line is 10 or fewer)')
        g, l = content(guess), content(last)
        if g and l and len(g & l) / max(1, len(g)) >= 0.8 and len(g) >= 2:
            A('WARN', 'Q4', 'the guess and the last line say nearly the same thing: if the viewer already guessed the answer there is nothing to stay for')
        elif nl <= 30: A('OK', 'Q4', f'the answer is the last line ({nl} words)')
    # Q5 the hook
    nh = len(words(hook))
    hb = [b for b in BANNED if b in hook.lower()]
    if hb: A('FAIL', 'Q5', 'banned opener in line 1: ' + ', '.join(hb))
    if nh == 0: A('FAIL', 'Q5', 'no line 1')
    elif nh > 15: A('FAIL', 'Q5', f'line 1 is {nh} words (11 or fewer)')
    elif nh > 11: A('WARN', 'Q5', f'line 1 is {nh} words (aim for 11 or fewer)')
    elif not hb: A('OK', 'Q5', f'line 1 is {nh} words')
    # Q6 the form is kept
    if form not in FORMS: A('FAIL', 'Q6', f"unknown form '{form}' (one of: {', '.join(FORMS)})")
    else:
        hq = '?' in hook
        if form == 'spoken' and not hq: A('FAIL', 'Q6', 'form is "spoken" but line 1 asks nothing')
        elif form == 'claim' and hq: A('WARN', 'Q6', 'form is "claim" but line 1 asks a question: call it "spoken" (and count it in the rotation)')
        elif form == 'character' and not re.search(r"\bask(s|ed)?\b|[:\"“]", hook.lower()): A('WARN', 'Q6', 'form is "character" but line 1 does not show someone asking')
        elif form == 'you' and not (re.search(r"\b(you|your)\b", hook.lower()) or re.match(r'(guess|pick|open|look|count|choose|name|imagine)\b', hook.lower())
                                    or re.search(r'pick|choose|guess', (d.get('frame0') or '').lower())):
            A('WARN', 'Q6', 'form is "you" but neither line 1 nor frame 0 speaks to the viewer')
        else: A('OK', 'Q6', f'form: {form} ({FORMS[form].split(" (")[0]})')
    if door not in DOORS: A('FAIL', 'Q6', f"unknown door '{door}' (one of: {', '.join(DOORS)})")
    # Q7 the headline and line 1 are about the same thing, and are not the same words
    ca, ch = content(ask), content(hook)
    norm = lambda s: ' '.join(w.lower() for w in words(s))
    if norm(ask) == norm(hook) and form != 'spoken': A('WARN', 'Q7', 'the words on screen only repeat line 1: let the screen ask and the voice claim')
    elif ca and ch and not (ca & ch) and form != 'you':
        A('WARN', 'Q7', 'the question on screen and line 1 share no word: check that they are about the same subject')
    else: A('OK', 'Q7', 'screen and voice are about the same subject')
    # Q8 the staircase
    if len(steps) < 2: A('FAIL', 'Q8', f'{len(steps)} small question(s) on the way: plan at least two, each answered before the end (a viewer needs a small win about every 12 seconds)')
    else: A('OK', 'Q8', f'a staircase of {len(steps)} small questions')
    if not (d.get('crack') or d.get('proof') or '').strip(): A('WARN', 'Q8', 'no proof by 7 s written (`crack`): the first proof is what cracks the guess')
    # Q9 line 1 does not hand over the answer
    cl = content(last)
    if cl and len(cl) >= 4 and len(cl & (ca | ch)) / len(cl) >= 0.7:
        A('WARN', 'Q9', 'most of the last line\'s words are already in the first two seconds: the opening may give the answer away')
    return R


def score(R):
    return max(0, 100 - 15 * sum(1 for r in R if r[0] == 'FAIL') - 5 * sum(1 for r in R if r[0] == 'WARN'))


def check_list(ideas):
    """Rotation over a list of plans in upload order. Returns (fails, warns)."""
    F, W = [], []
    prev = []
    for k, d in enumerate(ideas, 1):
        nm = d.get('n', k)
        p1 = prev[-1] if prev else None
        p2 = prev[-2] if len(prev) > 1 else None
        p3 = prev[-3] if len(prev) > 2 else None
        if p1 and p2 and p1['door'] == p2['door'] == d['door']: F.append(f"#{nm} door '{d['door']}' three times running")
        if sum(1 for x in prev[-5:] if x['door'] == d['door']) >= 3: F.append(f"#{nm} door '{d['door']}' four times in six")
        if d['form'] != 'claim' and p1 and p1['form'] == d['form']: F.append(f"#{nm} form '{d['form']}' twice running (only a claim may repeat)")
        if p1 and p2 and p3 and p1['form'] == p2['form'] == p3['form'] == d['form']: F.append(f"#{nm} form '{d['form']}' four times running")
        fw = lambda x: (words(x['ask']) or [''])[0].lower()
        if p1 and p2 and fw(p1) == fw(p2) == fw(d): F.append(f"#{nm} third question running that starts with '{fw(d).upper()}'")
        prev.append(d)
    n = len(ideas)
    if n >= 8:
        sp = sum(1 for d in ideas if d['form'] == 'spoken')
        if sp / n > 0.3: F.append(f'{sp} of {n} are spoken questions (30 % at most: it was our weakest opener when it was abstract)')
        yn = sum(1 for d in ideas if (words(d['ask']) or [''])[0].lower() in YESNO and not re.search(r'\bor\b', d['ask'].lower()))
        if yn / n > 0.34: W.append(f'{yn} of {n} are yes/no questions (a third at most)')
        used = {d['door'] for d in ideas}
        if len(used) < 7: W.append(f'only {len(used)} of the {len(DOORS)} doors are used')
        asks = [' '.join(w.lower() for w in words(d['ask'])) for d in ideas]
        if len(set(asks)) != len(asks): F.append('the same question is on the list twice')
    return F, W


def report(d, say=False):
    R = check_question(d)
    sc = score(R)
    fails = [r for r in R if r[0] == 'FAIL']
    print(f"THE INSTANT QUESTION: {d.get('video') or d.get('key') or ''}")
    print(f"  on screen : {d.get('ask')}")
    print(f"  line 1    : {d.get('hook')}")
    print(f"  door/form : {d.get('door')} / {d.get('form')}      their guess: {d.get('guess')}")
    for lv, code, msg in R:
        if lv != 'OK' or say: print(f'  {lv:4} {code}  {msg}')
    print(f"  SCORE {sc}/100  {'PASS' if sc >= 85 and not fails else 'FIX IT'} ({len(fails)} FAIL, {sum(1 for r in R if r[0] == 'WARN')} WARN)")
    return sc >= 85 and not fails


def read_log():
    rows = []
    if os.path.exists(LOG):
        for ln in io.open(LOG, encoding='utf-8'):
            c = [x.strip() for x in ln.strip().strip('|').split('|')]
            if len(c) >= 5 and c[2] in DOORS and c[3] in FORMS: rows.append({'date': c[0], 'video': c[1], 'door': c[2], 'form': c[3], 'ask': c[4]})
    return rows


def add_log(d):
    import datetime
    rows = read_log()
    if any(r['video'] == d['video'] for r in rows):
        print(f"  already in docs/question_log.md: {d['video']}")
        return True
    F, W = check_list(rows[-5:] + [dict(d, n=d['video'])])
    for w in W: print('  WARN', w)
    for f in F: print('  FAIL rotation:', f)
    if F: return False
    new = not os.path.exists(LOG)
    with io.open(LOG, 'a', encoding='utf-8', newline='\n') as fh:
        if new:
            fh.write('# Question log (Christian channel)\n\nOne row per video, in upload order. Written by `python tools/qa_question.py <video> --add`. '
                     'The door and the form rotate: never the same door three times running, never a spoken question twice running.\n\n'
                     '| Date | Video | Door | Form | The question on screen |\n|---|---|---|---|---|\n')
        fh.write(f"| {datetime.date.today().isoformat()} | {d['video']} | {d['door']} | {d['form']} | {d['ask']} |\n")
    print(f"  logged in docs/question_log.md ({len(rows) + 1} rows)")
    return True


def self_test():
    good = dict(video='t', ask='WHO WROTE MOST OF THE NEW TESTAMENT?', hook='Guess who wrote the most of the New Testament.', door='count', form='you',
                guess='Paul.', crack='the scales tip', steps=['Whose two books?', 'Was he there?'], last='A man who was not there. So he asked everyone who was.')
    cases = [
        ('a good plan passes', good, None),
        ('yes/no with no twist', dict(good, ask='IS GOD REAL?', form='claim', hook='People argue about God.'), 'Q3'),
        ('yes/no with a twist passes', dict(good, ask='DID MOSES EVER GET IN?', form='claim', hook='Moses died outside the land.', twist='He dies outside and is later seen inside.'), None),
        ('an either/or question is not yes/no', dict(good, ask='IS HALLOWEEN PAGAN OR CHRISTIAN?', form='claim', hook='The word Halloween is a church word.'), None),
        ('no guess', dict(good, guess=''), 'Q3'),
        ('church word', dict(good, ask='WHAT IS THE HYPOSTATIC UNION?', form='claim', hook='Theology has a word for it.'), 'Q2'),
        ('a label', dict(good, hook='Guess what Orthodox Christians say about who wrote the most.'), 'Q2'),
        ('Greek letters', dict(good, ask='WHAT DOES λόγος MEAN?', form='claim', hook='John uses one word.'), 'Q2'),
        ('banned opener', dict(good, hook='Have you ever wondered who wrote the most?'), 'Q5'),
        ('long headline', dict(good, ask='WHO WAS THE PERSON THAT WROTE THE MOST WORDS IN THE WHOLE NEW TESTAMENT?'), 'Q1'),
        ('no question mark', dict(good, ask='WHO WROTE MOST OF THE NEW TESTAMENT'), 'Q1'),
        ('long line 1', dict(good, hook='Guess who it was that wrote the most words of anybody in the whole of the New Testament.'), 'Q5'),
        ('spoken form that asks nothing', dict(good, form='spoken'), 'Q6'),
        ('no staircase', dict(good, steps=['only one']), 'Q8'),
        ('no last line', dict(good, last=''), 'Q4'),
        ('unknown door', dict(good, door='sideways'), 'Q6'),
    ]
    bad = 0
    for name, d, want in cases:
        R = check_question(d)
        fails = {r[1] for r in R if r[0] == 'FAIL'}
        ok = (not fails) if want is None else (want in fails)
        bad += not ok
        print(f"  {'ok  ' if ok else 'BAD '} {name}: {'no FAIL' if not fails else 'FAIL ' + ', '.join(sorted(fails))}")
    seq = lambda doors, forms, asks=None: [dict(door=a, form=b, ask=(asks[i] if asks else f'WORD{i} X?'), n=i + 1) for i, (a, b) in enumerate(zip(doors, forms))]
    lists = [
        ('door three times running', seq(['kid', 'kid', 'kid'], ['claim'] * 3), True),
        ('spoken twice running', seq(['kid', 'count', 'word'], ['spoken', 'spoken', 'claim']), True),
        ('claim three times running is fine', seq(['kid', 'count', 'word'], ['claim'] * 3), False),
        ('claim four times running', seq(['kid', 'count', 'word', 'life'], ['claim'] * 4), True),
        ('WHY three times running', seq(['kid', 'count', 'word'], ['claim', 'you', 'claim'], ['WHY A?', 'WHY B?', 'WHY C?']), True),
        ('a mixed list passes', seq(['kid', 'count', 'kid', 'word'], ['claim', 'you', 'claim', 'spoken']), False),
    ]
    for name, L, want in lists:
        F, _ = check_list(L)
        ok = bool(F) == want
        bad += not ok
        print(f"  {'ok  ' if ok else 'BAD '} list: {name}: {F if F else 'no FAIL'}")
    print(f"qa_question self-test: {len(cases) + len(lists)} checks, {bad} wrong")
    return bad == 0


def main():
    a = sys.argv[1:]
    if '--self-test' in a: sys.exit(0 if self_test() else 1)
    if '--doors' in a:
        print('THE ELEVEN DOORS (where the question comes from; never the same door three times running):')
        for k, v in DOORS.items(): print(f'  {k:8} {v}')
        print('THE FOUR FORMS (how it reaches the viewer in the first two seconds):')
        for k, v in FORMS.items(): print(f'  {k:10} {v}')
        return
    if '--template' in a:
        v = a[a.index('--template') + 1]
        p = os.path.join(ROOT, 'docs', v, 'question.json')
        if os.path.exists(p): sys.exit(f'{p} already exists')
        os.makedirs(os.path.dirname(p), exist_ok=True)
        io.open(p, 'w', encoding='utf-8', newline='\n').write(json.dumps(dict(TEMPLATE, video=v), indent=1, ensure_ascii=False) + '\n')
        print(f'wrote docs/{v}/question.json: fill it in, then python tools/qa_question.py {v}')
        return
    names = [x for x in a if not x.startswith('--')]
    if not names: sys.exit(__doc__)
    v = names[0]
    p = v if v.endswith('.json') else os.path.join(ROOT, 'docs', v, 'question.json')
    if not os.path.exists(p): sys.exit(f'NOT DONE: {p} is missing (python tools/qa_question.py --template {v})')
    d = json.load(io.open(p, encoding='utf-8'))
    d.setdefault('video', os.path.basename(os.path.dirname(p)))
    ok = report(d, '--say' in a)
    if ok and '--add' in a: ok = add_log(d)
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
