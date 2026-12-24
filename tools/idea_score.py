#!/usr/bin/env python3
"""IDEA SCORE (top-tier upgrade, task 3, 2026-12-24): score a video IDEA before any script is written, rank the idea lists,
and show which famous stories still have unused angles.

WHY: every check we had started at the script or the picture. But across our six measured videos nothing in the first-second
craft (opener family, headline, brightness, how much moved, when the key word fell) went with "stayed to watch". What did
differ was the IDEA: a known story with one concrete surprise (Joseph, 70.3 %) against a question of doctrine (Forgive,
59.1 % and 50 %). So the cheapest moment to raise a video's chances is before the script exists. This tool makes that
judgement the same way every time, and the prediction ledger (tools/predict_log.py) tests whether the score means anything.

  python tools/idea_score.py                       both idea lists (docs/ideas/top50_data.py, question50_data.py), ranked
  python tools/idea_score.py --page                the same, written to docs/ideas/IDEA_SCORES.md (plain words)
  python tools/idea_score.py --one --title ".." --hook ".." [--ask ".."] [--guess ".."] [--last ".."] [--frame0 ".."]
        [--proof ".."] [--door kid] [--form claim] [--known A|B|C] [--when ".."]        one idea typed on the command line
  python tools/idea_score.py --json ideas.json     a list of idea dicts in a file
  python tools/idea_score.py --grid                famous stories against the eleven doors: which angles are still unused
  python tools/idea_score.py --backtest            the same score on our six MEASURED videos, beside their real numbers
  python tools/idea_score.py --self-test

THE EIGHT ROWS (100 points; the weights are OUR GUESS until the ledger has tested them: see --backtest and HONEST LIMITS)
  K 25  KNOWN IN ONE SECOND   a story most Christians can already tell (A), a known person or second-rank story (B), neither (C)
  Q 20  AN OPEN QUESTION      one question the viewer cannot close in their head (tools/qa_question.py rules); a gap word if no question
  C 15  CONCRETE, CHECKABLE   a number, a thing you can draw, a verse; no fog words
  A 10  THE ANSWER            a last line that is written, short (10 words or fewer), in the text, and not a moral
  P 10  A FIRST PICTURE       frame 0 shows the known person or thing, and something is HAPPENING
  T 10  WORTH TELLING         a number or a reversal a viewer can repeat to someone in one sentence; a question for the comments
  W  5  A WIDE DOOR           a question newcomers ask too, or a date people search
  F  5  PLAIN AND FAIR        no church labels or Greek in the first words; ideas that need the owner's yes are marked
Bands: 80 or more = MAKE IT · 65 to 79 = FIX THE WEAKEST ROW FIRST · under 65 = BENCH. An idea is never refused by the tool.

HONEST LIMITS: this is a checklist, not a forecast. It reads WORDS in the idea card, so a card written carelessly scores
badly and a clever card can score well for a dull idea. The "known" list comes from surveys of American churchgoers
(Lifeway 2023, Pew 2019) and our own judgement. On our six measured videos the score does NOT rank them the way the
viewers did (run --backtest): keep that in mind. It becomes a rule only if the ledger shows it beats the plain guess."""
import argparse, json, os, re, sys

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'docs', 'ideas'))
import qa_question as QQ
from hook_scorecard import GAP_WORDS
PAGE = os.path.join(ROOT, 'docs', 'ideas', 'IDEA_SCORES.md')

# ---- what viewers already know (Lifeway 2023: share of monthly churchgoers who could tell the story at least roughly: Noah 82 %,
# David and Goliath 73 %, Abraham and Isaac 64 %, Jonah 63 %, Daniel and the lions 63 %; Pew 2019: about 8 in 10 US adults know
# Easter is the resurrection, Moses led the Exodus, David killed with a stone; Lifeway: 53 % of US adults could tell the Christmas
# story at least roughly. Favourites named unprompted: Exodus, Noah, Genesis, David and Goliath, Adam and Eve. The rest is our judgement.)
STORIES_A = {
 'Christmas': r"christmas|nativity|manger|bethlehem|wise men|magi\b|shepherds|santa|saint nicholas|born in a stable|no room|the inn\b",
 'The cross and Easter': r"\bcross\b|crucif|easter|resurrect|risen|rose again|empty tomb|\btomb\b|good friday|calvary|golgotha|nails?\b",
 'Noah': r"noah|\bark\b|the flood|rainbow",
 'Moses and the Exodus': r"moses|red sea|exodus|ten commandments|burning bush|pharaoh|plagues?\b|manna|sinai",
 'David and Goliath': r"goliath|\bsling\b|david and",
 'Adam and Eve': r"\badam\b|\beve\b|eden|forbidden fruit|the apple|serpent|the fall\b",
 'Creation': r"creation|in the beginning|six days|seventh day|genesis 1",
 'Jonah': r"jonah|the whale|great fish|nineveh",
 'Daniel and the lions': r"daniel|lions'? den|\blions\b",
 'The Last Supper, Judas and Peter': r"last supper|judas|thirty pieces|denied|rooster|upper room|betray",
 "Jesus's famous miracles": r"water (in)?to wine|first miracle|\bwine\b|cana\b|five thousand|loaves|walk(ed|s|ing)? on (the )?water|lazarus|calm(ed|s)? the storm|blind man",
 'The famous parables': r"good samaritan|prodigal|lost sheep|mustard seed|sower\b|talents\b",
 "The Lord's Prayer and famous verses": r"lord's prayer|our father|daily bread|john 3:16|psalm 23|the lord is my shepherd|golden rule|love your neighbou?r|turn the other cheek|eye of a needle",
 'Heaven, hell, the devil, angels': r"\bheaven\b|\bhell\b|\bdevil\b|\bsatan\b|\bangels?\b|demons?\b",
}
STORIES_B = {
 'Abraham': r"abraham|isaac|sarah\b", 'Joseph and his brothers': r"coat of many|joseph'?s brothers|sold .{0,12}brothers", 'Samson': r"samson|delilah", 'Cain and Abel': r"\bcain\b|\babel\b",
 'Job': r"\bjob\b", 'Babel': r"babel", 'Sodom': r"sodom|lot's wife|pillar of salt", 'Jericho': r"jericho|joshua", 'Solomon': r"solomon", 'Elijah': r"elijah|elisha",
 'Esther and Ruth': r"esther|\bruth\b", 'The fiery furnace': r"furnace|shadrach|meshach|abednego", 'John the Baptist': r"john the baptist|baptis", 'Paul': r"\bpaul\b|damascus|\bsaul\b",
 'Pentecost': r"pentecost|tongues of fire", 'Revelation': r"revelation|666|four horsemen|armageddon|antichrist", 'Pilate and the trial': r"pilate|barabbas|herod",
 'Thomas and Mary Magdalene': r"thomas|magdalene", 'Gethsemane': r"gethsemane|let this cup", 'The thief on the cross': r"\bthief\b|paradise", 'Sermon on the Mount': r"sermon on the mount|beatitudes|blessed are",
 'Zacchaeus and the tax collectors': r"zacchaeus|tax collector", 'The Temple': r"\btemple\b|money ?changers|fig tree", 'Mary and Joseph': r"\bmary\b|\bjoseph\b", 'Temptation': r"tempt|forty days|wilderness",
}
FIGURES = r"\bjesus\b|\bchrist\b|\bgod\b|\bpeter\b|\bmary\b|\bjoseph\b|\bbible\b|\bpray(er|ed|s|ing)?\b|\bsin\b|\bforgiv"
NUMBER = r"\b\d[\d,.]*\b|\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|twice|half|double|dozen)\b"
ABSOLUTE = r"\b(never|only|first|last|every|none|nobody|nothing|no one|not one|always|zero)\b"
VERSE = r"\b(?:[1-3] ?)?(?:gen(?:esis)?|exod(?:us)?|lev|num|deut|josh|judg|ruth|sam(?:uel)?|kings|chron|ezra|neh|esth(?:er)?|job|ps(?:alm)?s?|prov|eccl|isa(?:iah)?|jer|ezek|dan(?:iel)?|hos|joel|amos|jonah|mic|zech|mal|matt(?:hew)?|mark|luke|john|acts|rom(?:ans)?|cor|gal|eph|phil|col|thess|tim|titus|heb|james|pet(?:er)?|jude|rev)\.? ?\d+(?::\d+)?"
THINGS = set('''stone stones jar jars wine bread fish net nets boat sea water fire furnace rope ropes sword spear armor armour helmet shield coin coins silver gold bag door gate tomb cross nail nails crown robe coat
cloak sandals staff sling lamp oil scroll book page letter table cup bowl basket well tree fig vine garden ark flood rain star stable manger donkey camel sheep lamb goat lion lions dove snake serpent
baby child boy girl son daughter father mother king queen soldier soldiers giant crowd prisoner slave fisherman carpenter shepherd shepherds window roof house temple wall city road hill mountain river desert
grave bones skull blood tears hand hands feet face eyes ear hair beard night dawn dark light storm wind wave waves chains prison bed dream angel wedding feast money debt wages field seed harvest bottle bottles'''.split())
FOG = set('''concept theology theological doctrine significance importance meaning meaningful reality aspect essentially fundamental relationship understanding perspective context framework notion principle
nature essence ultimately various profound spiritual spirituality dimension implication theme symbolism symbolic identity tradition approach issue matter'''.split())
MOTION = r"\b(pour|fall|run|throw|open|snap|drop|break|land|strik|fl(y|ies)|turn|slam|ris|climb|tear|grab|pull|push|count|writ|cut|light|burn|walk|kneel|leap|jump|sink|swing|step|reach|lift|carr|drag|shut|clos|crack|spill|roll|tip|freez|tiptoe|point|wav|lean|whisper|shout|cry|cri|weep|laugh|smil|flinch|duck|hide|peek|sneak|chas|catch|hand|pass|plac|set|strikes?|stamps?|slides?|sweeps?|bursts?|appears?|vanish|melt|grow|shrink|dissolv)\w*"
MORAL = r"\b(should|must|need to|have to|ought|remember to|let us|let's|never forget|so next time|the lesson)\b"
WIDE_DOORS = {'kid', 'life', 'really', 'count', 'notice', 'missing'}
ROWS = [('K', 25, 'known in one second'), ('Q', 20, 'an open question'), ('C', 15, 'concrete, checkable'), ('A', 10, 'the answer'), ('P', 10, 'a first picture'), ('T', 10, 'worth telling'), ('W', 5, 'a wide door'), ('F', 5, 'plain and fair')]


def wl(s): return [w.lower().strip("’'") for w in re.findall(r"[A-Za-z0-9’'\-]+", s or '')]

def has_number(s):
    """a real number in the words: a verse reference ("Matthew 18:23 to 27") or a timing note ("by 7 s") is not one"""
    s = re.sub(VERSE, ' ', (s or '').lower()); s = re.sub(r"\bto \d+\b|\b\d+(?:\.\d+)? ?s\b|\b\d+:\d+\b", ' ', s)
    return bool(re.search(NUMBER, s))

def known(d):
    """-> (tier, the story or person found). An idea card may say `known: 'A'|'B'|'C'` itself; the words are still checked."""
    txt = ' '.join(str(d.get(k) or '') for k in ('title', 'ask', 'hook', 'frame0')).lower()
    a = [n for n, rx in STORIES_A.items() if re.search(rx, txt)]; b = [n for n, rx in STORIES_B.items() if re.search(rx, txt)]
    found = ('A', a[0]) if a else ('B', b[0]) if b else ('B-', 'a known person or word, no known scene') if re.search(FIGURES, txt) else ('C', 'nothing a newcomer already knows')
    said = (d.get('known') or '').upper()
    if said in ('A', 'B', 'C') and said != found[0][0]: return said, f"the card says {said}; the words point to {found[0]} ({found[1]}): say who knows this story"
    return found

def score_idea(d, needs_yes=()):
    """-> {'total', 'rows': {id: (points, max, note)}, 'weakest', 'band', 'flags'}"""
    R, flags = {}, []
    title, ask, hook, guess, last, frame0, proof = [(d.get(k) or '').strip() for k in ('title', 'ask', 'hook', 'guess', 'last', 'frame0', 'proof')]
    turn = (d.get('turn') or '').strip(); head = ' '.join([title, ask, hook])
    # K
    tier, what = known(d)
    R['K'] = ({'A': 25, 'B': 17, 'B-': 12, 'C': 5}[tier], 25, f'{tier}: {what}')
    # Q
    if ask:
        q = QQ.check_question(d); f = [r for r in q if r[0] == 'FAIL']; w = [r for r in q if r[0] == 'WARN']
        R['Q'] = (max(0, 20 - 6 * len(f) - 2 * len(w)), 20, ('question rules met' if not (f or w) else '; '.join(f'{r[1]} {r[2][:60]}' for r in (f + w)[:2])))
    else:
        gw = [w for w in wl(hook) if w in GAP_WORDS]
        if not hook: R['Q'] = (0, 20, 'no line 1')
        elif not gw: R['Q'] = (3, 20, 'no question written and no gap word in line 1: a label, not a hook')
        else:   # a CLAIM that opens a gap is worth as much as a question (question headlines test mixed to negative; our best opening was a claim)
            g, l = QQ.content(guess), QQ.content(last); differs = bool(guess and last) and not (g and l and len(g) >= 2 and len(g & l) / max(1, len(g)) >= 0.8)
            R['Q'] = (14 + (3 if guess else 0) + (3 if differs else 0), 20, f"a claim that opens a gap ('{gw[0]}')" + ('' if guess else "; write the viewer's GUESS")
                      + ('' if differs or not guess else '; the last line must not be the guess'))
    # C
    c = 0; notes = []
    absolute = re.search(ABSOLUTE, (hook + ' ' + ask).lower())
    if has_number(hook + ' ' + ask + ' ' + proof): c += 5; notes.append('a number')
    elif absolute: c += 5; notes.append(f"a claim you can check by counting ('{absolute.group(0)}')")
    th = [w for w in wl(hook + ' ' + ask) if w in THINGS]
    if th: c += 5; notes.append('a thing to draw (' + th[0] + ')')
    if re.search(VERSE, (proof + ' ' + (d.get('check') or '') + ' ' + turn).lower()): c += 5; notes.append('a verse')
    fog = [w for w in wl(ask + ' ' + hook) if w in FOG]
    if fog: c = max(0, c - 3 * len(fog)); notes.append('fog words: ' + ', '.join(fog))
    R['C'] = (c, 15, ', '.join(notes) or 'no number, no thing, no verse')
    # A
    n = len(wl(last))
    a = 0 if not last else 10 if n <= 10 else 7 if n <= 16 else 4 if n <= 25 else 2
    moral = bool(re.search(MORAL, last.lower())); qend = last.rstrip('"”’\' ').endswith('?')
    if moral: a = max(0, a - 4)
    if qend: a = max(0, a - 4)
    R['A'] = (a, 10, 'no last line written: write the answer first' if not last else f'{n} words' + (' (10 or fewer lands harder)' if n > 10 else '') + ('; a moral ("should"): say what IS' if moral else '') + ('; ends on a question' if qend else ''))
    # P
    p = 0; pn = []
    if frame0:
        ft = frame0.lower()
        if any(re.search(rx, ft) for rx in list(STORIES_A.values()) + list(STORIES_B.values())) or re.search(FIGURES, ft): p += 5; pn.append('shows someone known')
        if re.search(MOTION, ft): p += 5; pn.append('something happens')
        else: pn.append('nothing is happening in it')
    R['P'] = (p, 10, ', '.join(pn) if frame0 else 'no first picture written')
    # T
    t = 0; tn = []
    if has_number(last + ' ' + turn) or re.search(r"\bnot\b.{2,60}\b(but|it was|he was|they were)\b|\bnot\b[^.]*\.\s", (last + ' ' + turn).lower()): t += 5; tn.append('a number or a reversal to repeat')
    if re.search(VERSE, (proof + ' ' + (d.get('check') or '')).lower()): t += 3; tn.append('can be looked up')
    if (d.get('q') or '').strip(): t += 2; tn.append('a comment question')
    R['T'] = (t, 10, ', '.join(tn) or 'nothing a viewer would repeat to someone')
    # W
    wide = d.get('door') in WIDE_DOORS or d.get('area') == 'BQ' or bool((d.get('when') or '').strip()) or bool(re.search(r'\bwhy\b|\bhow\b|\bwho\b|\bwhat\b', (ask or title).lower()))
    R['W'] = (5 if wide else 2, 5, 'a question newcomers ask, or a date' if wide else 'an insider angle: fine in a mix, not every week')
    # F
    ins = [w for w in QQ.INSIDER if re.search(r'\b' + re.escape(w) + r'\b', head.lower())]
    R['F'] = (0 if ins else 5, 5, ('church words in the first words: ' + ', '.join(ins)) if ins else 'plain words')
    if any(title and title.lower()[:40] in str(x).lower() for x in needs_yes): flags.append("NEEDS THE OWNER'S YES")
    total = sum(v[0] for v in R.values())
    weakest = min(ROWS, key=lambda r: R[r[0]][0] / r[1])
    return {'total': total, 'rows': R, 'weakest': weakest[0], 'band': 'MAKE IT' if total >= 80 else 'FIX THE WEAKEST ROW' if total >= 65 else 'BENCH', 'flags': flags}


# ---- the lists --------------------------------------------------------------------------------------------------------
def load_lists():
    import top50_data as T, question50_data as Q
    out = []
    for i in T.IDEAS: out.append(dict(i, list='Top 50 (Jan to Jun 2027)', area=T.AREA_OF.get(i.get('key'))))
    for k, i in enumerate(Q.IDEAS): out.append(dict(i, list='Question 50 (Jul to Dec 2027)', n=k + 1))
    return out, [x[0] for x in Q.NEEDS_YES]

def spearman(xs, ys):
    def rank(v):
        o = sorted(range(len(v)), key=lambda i: v[i]); r = [0.0] * len(v); i = 0
        while i < len(o):
            j = i
            while j + 1 < len(o) and v[o[j + 1]] == v[o[i]]: j += 1
            for k in range(i, j + 1): r[o[k]] = (i + j) / 2.0 + 1
            i = j + 1
        return r
    rx, ry = rank(xs), rank(ys); n = len(xs); mx, my = sum(rx) / n, sum(ry) / n
    den = (sum((a - mx) ** 2 for a in rx) * sum((b - my) ** 2 for b in ry)) ** 0.5
    return sum((a - mx) * (b - my) for a, b in zip(rx, ry)) / den if den else 0.0

# our measured videos as idea cards, in the words of their own scripts (voiceover/scripts) and openings (docs/<video>/stats.json)
MEASURED = [
 dict(key='joseph', title='The man who raised Jesus never speaks', hook='The man who raised Jesus never speaks.', last='The name he gave the boy... Jesus.', frame0='Joseph asleep, close; his eyes snap open.',
      proof='A ledger of Joseph\'s spoken lines in the Bible: none (Matthew 1 to 2).', turn='Four dreams, four times he just gets up and does it.', stayed=70.3, apv=87.5),
 dict(key='war', title='Peter cut off a man\'s ear', hook='Peter cut off a man\'s ear to protect Jesus.', last='The last person he healed before the cross was the man whose ear Peter cut off.', frame0='Peter with the sword among soldiers at night.',
      proof='John 18:10 and Luke 22:51.', turn='Jesus stopped him.', stayed=64.5, apv=None),
 dict(key='canon', title='Constantine chose the Bible?', ask='CONSTANTINE CHOSE THE BIBLE?', guess='Yes, at Nicaea.', hook='You\'ve probably heard Constantine picked the books of the Bible.', door='really', form='claim',
      steps=['Did the bishops vote at Nicaea?', 'Who listed the books first?'], last='He wrote down what the churches had already been reading for two hundred years.', frame0='Constantine sitting at a table of scrolls.',
      proof='The canons of Nicaea: no list of books.', turn='He didn\'t.', stayed=64.0, apv=None),
 dict(key='prayer', title='God said no to Jesus', hook='God said no to Jesus.', last='And that "no" is the reason you can be saved.', frame0='Jesus kneeling at a rock under the moon.', proof='Matthew 26:39.',
      turn='He fell on His face and begged.', stayed=63.3, apv=None),
 dict(key='goliath', title='The spot Goliath\'s armor missed', hook='Goliath wore 125 pounds of bronze armor.', last='"The battle is the Lord\'s."', frame0='Goliath standing under a label: GOLIATH: 125 LB OF BRONZE.',
      proof='1 Samuel 17:5 to 7, the weights counted.', turn='One stone found the spot it missed.', stayed=60.0, apv=105.0),
 dict(key='forgive', title='Couldn\'t God just forgive us?', ask="COULDN'T GOD JUST FORGIVE US?", guess='Yes, He is God.', hook='Couldn\'t God just forgive us?', door='life', form='spoken', steps=['What does forgiving cost you?', 'Who pays a debt that is forgiven?'],
      last='The cross is what it costs to forgive.', frame0='Jesus on the cross in bright late-morning light.', proof='Matthew 18:23 to 27, the king and the debt.', turn='The king forgives all of it and takes the whole loss himself.', stayed=59.1, apv=77.0),
]


# ---- output -----------------------------------------------------------------------------------------------------------
def row_line(S): return ' '.join(f"{k}{S['rows'][k][0]:>2}" for k, _, _ in ROWS)

def rank_all():
    ideas, ny = load_lists(); out = []
    for d in ideas:
        S = score_idea(d, ny); out.append((S, d))
    out.sort(key=lambda x: -x[0]['total'])
    return out

def grid():
    """famous stories against the eleven doors: which cells no idea in either list uses"""
    ideas, _ = load_lists(); G = {}
    for d in ideas:
        txt = ' '.join(str(d.get(k) or '') for k in ('title', 'ask', 'hook', 'frame0')).lower()
        for name, rx in STORIES_A.items():
            if re.search(rx, txt): G.setdefault(name, []).append(d)
    return G

def print_grid():
    G = grid(); doors = list(QQ.DOORS)
    print('FAMOUS STORIES AGAINST THE ELEVEN DOORS (both idea lists). An unused door on a famous story is a place to look for the next idea.\n')
    for name in STORIES_A:
        ds = G.get(name, []); used = sorted({d['door'] for d in ds if d.get('door')})
        print(f"  {name:<36} {len(ds):>2} ideas · doors used: {', '.join(used) or 'none named'}")
        print(f"  {'':<36}    doors NOT used: {', '.join(x for x in doors if x not in used)}")
    return G

def backtest():
    rows = [(score_idea(d), d) for d in MEASURED]
    print('THE IDEA SCORE ON OUR SIX MEASURED VIDEOS (cards written from their own scripts)\n')
    print(f"  {'video':<10} {'idea':>4}  {'rows':<34} {'stayed':>6}  {'avg viewed':>10}")
    for S, d in sorted(rows, key=lambda x: -x[1]['stayed']):
        print(f"  {d['key']:<10} {S['total']:>4}  {row_line(S):<34} {d['stayed']:>5.1f}%  {'' if d['apv'] is None else str(d['apv']) + ' %':>10}")
    rho = spearman([S['total'] for S, _ in rows], [d['stayed'] for _, d in rows])
    print(f"\n  rank agreement between the idea score and stayed to watch (Spearman): {rho:+.2f} on 6 videos")
    for k, _, lab in ROWS:
        r = spearman([S['rows'][k][0] for S, _ in rows], [d['stayed'] for _, d in rows]); print(f"    row {k} ({lab}): {r:+.2f}")
    print('  With six videos a figure between -0.8 and +0.8 can be chance. READ IT AS: ' + ('the score did not rank our videos the way viewers did. It is a checklist of what we believe, not yet a predictor.' if rho < 0.6
          else 'the score and the viewers agree so far; six videos cannot prove it.'))
    return rho, rows

def write_page():
    R = rank_all(); G = grid(); doors = list(QQ.DOORS)
    o = ['# Idea scores', '', 'Made by `python tools/idea_score.py --page`. Do not edit by hand: change the idea data, then run it again.', '',
         'Every idea in both lists is scored the same way BEFORE any script is written. The score is a checklist of eight things we believe make an idea travel. '
         'It is not a forecast: on our six measured videos it did not rank them the way viewers did (section 4). The prediction ledger (`docs/ideas/PREDICTIONS.md`) will show whether it earns trust.', '',
         '## 1. What the letters mean', '', '| Row | Points | What it asks |', '|---|---|---|']
    ask = {'K': 'Can most Christians already tell this story? (A = a famous story, B = a known person or a second-rank story, C = neither)', 'Q': 'Is there ONE question the viewer cannot answer in their head?',
           'C': 'Is there a number, a thing you can draw, a verse? No fog words?', 'A': 'Is the last line written, short, and a fact (not a moral)?', 'P': 'Does the first picture show someone known, with something happening?',
           'T': 'Is there a number or a reversal a viewer could repeat to a friend?', 'W': 'Would a newcomer ask this too? Is there a date people search?', 'F': 'Plain words, no church labels in the first words?'}
    for k, pts, lab in ROWS: o.append(f'| {k} | {pts} | {ask[k]} |')
    o += ['', '80 or more: make it. 65 to 79: fix the weakest row first. Under 65: bench it, or rewrite the card.', '', '## 2. Every idea, best first', '',
          '| Score | Idea | List | K | Q | C | A | P | T | W | F | Weakest row and why |', '|---|---|---|---|---|---|---|---|---|---|---|---|']
    for S, d in R:
        wk = S['weakest']
        o.append(f"| **{S['total']}** | {d['title']}{' · **' + S['flags'][0] + '**' if S['flags'] else ''} | {d['list'].split(' (')[0]} no. {d.get('n', '')} | " + ' | '.join(str(S['rows'][k][0]) for k, _, _ in ROWS) + f" | {wk}: {S['rows'][wk][2][:110]} |")
    n80 = sum(1 for S, _ in R if S['total'] >= 80); n65 = sum(1 for S, _ in R if 65 <= S['total'] < 80)
    o += ['', f'{len(R)} ideas: {n80} score 80 or more, {n65} score 65 to 79, {len(R) - n80 - n65} score under 65.', '',
          '## 3. Famous stories and the doors nobody has opened yet', '', 'A "door" is where a question comes from (a child\'s question, a count, a missing thing, a motive, a word, and so on). '
          'A famous story with an unused door is the first place to look for a new idea: the viewer already knows the story, and the angle is new.', '',
          '| Famous story | Ideas so far | Doors used | Doors not used yet |', '|---|---|---|---|']
    for name in STORIES_A:
        ds = G.get(name, []); used = sorted({d['door'] for d in ds if d.get('door')})
        o.append(f"| {name} | {len(ds)} | {', '.join(used) or 'none named'} | {', '.join(x for x in doors if x not in used)} |")
    o += ['', '## 4. The honest test: the score on our six measured videos', '', '| Video | Idea score | Stayed to watch | Average viewed |', '|---|---|---|---|']
    rows = [(score_idea(d), d) for d in MEASURED]
    for S, d in sorted(rows, key=lambda x: -x[1]['stayed']): o.append(f"| {d['title']} | {S['total']} | {d['stayed']} % | {'' if d['apv'] is None else str(d['apv']) + ' %'} |")
    rho = spearman([S['total'] for S, _ in rows], [d['stayed'] for _, d in rows])
    o += ['', f'Rank agreement between the score and "stayed to watch": {rho:+.2f} (1 = the same order, 0 = no link). With six videos anything between about -0.8 and +0.8 can be chance. '
          + ('So far the score does NOT put our videos in the order the viewers did.' if rho < 0.6 else 'So far they agree, which six videos cannot prove.')
          + ' From now on every new video\'s idea score goes into the prediction ledger, so this table grows by itself.', '']
    open(PAGE, 'w', encoding='utf-8', newline='\n').write('\n'.join(o) + '\n')
    print(f'written: docs/ideas/IDEA_SCORES.md ({len(R)} ideas; {n80} at 80 or more)')


def self_test():
    n_ok, bad = 0, []
    def ok(c, what):
        nonlocal n_ok
        if c: n_ok += 1
        else: bad.append(what)
    good = dict(title='How Much Wine Did Jesus Make?', ask='HOW MUCH WINE DID JESUS MAKE?', hook="Jesus' first miracle made far too much wine.", guess='A few jugs.', door='count', form='claim',
                steps=['How big is one jar?', 'Why so much?'], proof='John 2:6 with SIX JARS by 6 s.', last='More than six hundred bottles for one wedding.', frame0='Six stone jars; a servant pours water into one.',
                turn='Six stone jars, twenty to thirty gallons each.', q='What was that first sign saying?')
    G = score_idea(good)
    ok(G['total'] >= 85 and G['band'] == 'MAKE IT', f"a famous miracle with a count and a short answer scores high ({G['total']})")
    ok(G['rows']['K'][0] == 25 and 'miracles' in G['rows']['K'][2], 'water into wine is found as a famous story')
    dull = dict(title='The Significance of Homoousios in Trinitarian Theology', hook='The doctrine of the Trinity has a profound theological meaning.', last='And so we should remember to study the tradition more deeply in our own lives.',
                frame0='A bishop stands at a lectern.')
    D = score_idea(dull)
    ok(D['total'] < 40 and D['band'] == 'BENCH', f"an insider doctrine card with a moral for an ending scores low ({D['total']})")
    ok(D['rows']['F'][0] == 0 and D['rows']['K'][0] == 5 and D['rows']['C'][0] == 0, 'church words, nothing known, fog: each row sees its own fault')
    ok('moral' in D['rows']['A'][2] and D['rows']['A'][0] <= 3, 'a last line with "should" is marked as a moral')
    ok('nothing is happening' in D['rows']['P'][2], 'a first picture where someone only stands is marked')
    yn = dict(good, ask='DID JESUS MAKE WINE?', guess='Yes.'); Y = score_idea(yn)
    ok(Y['rows']['Q'][0] < G['rows']['Q'][0], 'a bare yes/no question loses points on the question row')
    noq = dict(title='Goliath', hook='Goliath wore 125 pounds of bronze armor.', last='"The battle is the Lord\'s."', frame0='Goliath standing.')
    ok(score_idea(noq)['rows']['Q'][0] == 3 and 'label' in score_idea(noq)['rows']['Q'][2], 'a fact with no question and no gap word is called a label')
    gap = dict(noq, hook='The man who raised Jesus never speaks.')
    ok(score_idea(gap)['rows']['Q'][0] == 14, 'a claim with a gap word and no guess written earns 14 of 20')
    ok(score_idea(dict(gap, guess='He must say something somewhere.', last='The name he gave the boy... Jesus.'))['rows']['Q'][0] == 20, 'a claim with a gap word, a guess and a different answer earns the same 20 as a question')
    ok(not has_number('Matthew 18:23 to 27 on the verse card by 7 s') and has_number('six stone jars') and has_number('125 pounds of bronze'), 'a verse reference or a timing note is not counted as a number; a real count is')
    ok('check by counting' in score_idea(dict(title='Joseph', hook='The man who raised Jesus never speaks.'))['rows']['C'][2], '"never" in line 1 is read as a claim you can check by counting')
    ok(known(dict(title='Arius and the council of 325'))[0] == 'C' and known(dict(title='Why did Samson lose his strength?'))[0] == 'B' and known(dict(title='What did Noah eat on the ark?'))[0] == 'A', 'the three tiers are told apart')
    ok('say who knows' in known(dict(title='Arius and the council', known='A'))[1], 'a card that claims A with no famous story in its words is questioned')
    ok(score_idea(dict(good, last='What would you have done?'))['rows']['A'][0] < G['rows']['A'][0], 'a last line that is a question loses points')
    ok(abs(spearman([1, 2, 3, 4], [10, 20, 30, 40]) - 1) < 1e-9 and abs(spearman([1, 2, 3, 4], [4, 3, 2, 1]) + 1) < 1e-9, 'the rank measure is +1 for the same order and -1 for the opposite')
    ideas, ny = load_lists()
    ok(len(ideas) == 100 and all(score_idea(d, ny)['total'] <= 100 for d in ideas), 'both lists load (100 ideas) and every score is 100 or less')
    ok(any(score_idea(d, ny)['flags'] for d in [dict(title=ny[0][:60], hook='x')]) if ny else True, "an idea on the needs-the-owner's-yes list is flagged")
    for b in bad: print('FAIL  ' + b)
    print(f'IDEA SCORE: {"FAIL" if bad else "PASS"}  {n_ok + len(bad)} checks, {len(bad)} failed'); sys.exit(1 if bad else 0)


def main():
    if '--self-test' in sys.argv: self_test()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for f in ('page', 'grid', 'backtest', 'one'): ap.add_argument('--' + f, action='store_true')
    ap.add_argument('--json'); ap.add_argument('--top', type=int, default=0)
    for k in ('title', 'hook', 'ask', 'guess', 'last', 'frame0', 'proof', 'door', 'form', 'known', 'when', 'turn', 'q'): ap.add_argument('--' + k)
    a = ap.parse_args()
    if a.page: write_page(); return
    if a.grid: print_grid(); return
    if a.backtest: backtest(); return
    if a.one or a.json:
        cards = json.load(open(a.json, encoding='utf-8')) if a.json else [{k: getattr(a, k) for k in ('title', 'hook', 'ask', 'guess', 'last', 'frame0', 'proof', 'door', 'form', 'known', 'when', 'turn', 'q') if getattr(a, k)}]
        for d in cards:
            S = score_idea(d); print(f"\nIDEA SCORE {S['total']}/100 · {S['band']} · {d.get('title', '')}")
            for k, pts, lab in ROWS: print(f"  {k} {S['rows'][k][0]:>2}/{pts:<2} {lab:<22} {S['rows'][k][2]}")
            print(f"  weakest row: {S['weakest']}. Log the score with the prediction: python tools/predict_log.py add <video> --idea-score {S['total']} ...")
        return
    R = rank_all(); top = R[:a.top] if a.top else R
    print(f"IDEA SCORES · {len(R)} ideas · best first   (rows: {' '.join(k for k, _, _ in ROWS)})")
    for S, d in top: print(f"  {S['total']:>3}  {row_line(S)}  {d['title'][:58]:<58} {d['list'][:11]} {d.get('n', '')}" + (f"  [{S['flags'][0]}]" if S['flags'] else ''))
    print(f"  80 or more: {sum(1 for S, _ in R if S['total'] >= 80)} · 65 to 79: {sum(1 for S, _ in R if 65 <= S['total'] < 80)} · under 65: {sum(1 for S, _ in R if S['total'] < 65)}")


if __name__ == '__main__':
    main()
