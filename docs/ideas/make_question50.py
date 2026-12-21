# -*- coding: utf-8 -*-
"""Check the Question 50 (rotation + every opening question) and write the document (2026-12-20).
   python docs/ideas/make_question50.py           -> docs/VIDEO_IDEAS_QUESTIONS_50.md + docs/ideas/question50.html + out/ideas/Question_50.docx
   python docs/ideas/make_question50.py --check   -> checks only
Exit code 1 when a check finds a FAIL."""
import io, os, sys, datetime, collections
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'tools'))
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
from make_top50 import OPENERS, HOOKLEN, STRUCT, THROUGH, PART, PAYOFF, NARR, SERIES, PLAIN, to_md, to_html
from question50_data import IDEAS, DOORS, FORMS, AREA, ANCHORS, BENCH, SPRING, NEEDS_YES
import qa_question as QQ

TITLE = 'The Question 50: fifty videos that open one question in two seconds'
DOOR_NAME = {'kid': 'A child\'s question', 'missing': 'What happened to it?', 'motive': 'Why did He do that?', 'count': 'How many, how long?',
             'word': 'A word you never looked at', 'really': 'Is that really true?', 'dilemma': 'What would you do?', 'clash': 'Both cannot be true',
             'life': 'A 2 a.m. question', 'proof': 'How do we know?', 'notice': 'Hidden in plain sight'}
FORM_NAME = {'claim': 'Screen asks, voice claims', 'spoken': 'The voice asks', 'character': 'Someone in the story asks', 'you': 'You are told to guess or pick'}

# number and date every idea: Tuesday and Friday from 29 June 2027
d0 = datetime.date(2027, 6, 29)
for k, i in enumerate(IDEAS):
    day = d0 + datetime.timedelta(days=7 * (k // 2) + (3 if k % 2 else 0))
    i['n'] = k + 1
    i['day'] = day
    i['date'] = f"{day.strftime('%a')} {day.day} {day.strftime('%b')}"
    i.setdefault('src', 'new for this list')
    i.setdefault('video', i['key'])
    i.setdefault('crack', i['proof'])


def check():
    fails, warns = [], []
    assert set(DOORS) == set(QQ.DOORS) and set(FORMS) == set(QQ.FORMS), 'doors or forms differ from tools/qa_question.py'
    prev = []
    for i in IDEAS:
        o, hl, st, th, pa, pay, na, sec = i['shape']
        for v, L, nm in ((o, OPENERS, 'opener'), (hl, HOOKLEN, 'hook_len'), (st, STRUCT, 'structure'), (th, THROUGH, 'through_line'),
                         (pa, PART, 'participation'), (pay, PAYOFF, 'payoff'), (na, NARR, 'narration')):
            if v not in L: fails.append(f"#{i['n']} unknown {nm} '{v}'")
        if i['series'] not in SERIES: fails.append(f"#{i['n']} unknown series")
        if i['area'] not in AREA: fails.append(f"#{i['n']} unknown area")
        if i['day'].weekday() not in (1, 4): fails.append(f"#{i['n']} {i['date']} is not a Tuesday or Friday")
        if not 30 <= sec <= 55: fails.append(f"#{i['n']} length {sec}")
        p1 = prev[-1] if prev else None
        p2 = prev[-2] if len(prev) > 1 else None
        p3 = prev[-3] if len(prev) > 2 else None
        last5 = prev[-5:]
        if p1 and p2 and p1['series'] == p2['series'] == i['series']: fails.append(f"#{i['n']} third '{i['series']}' in a row")
        if (p1 and p1['shape'][0] == o) or (p2 and p2['shape'][0] == o): fails.append(f"#{i['n']} opener '{o}' used in the last two")
        if sum(1 for x in last5 if x['shape'][0] == o) >= 2: fails.append(f"#{i['n']} opener '{o}' three times in six")
        if p1 and p1['shape'][2] == st: fails.append(f"#{i['n']} structure '{st}' twice running")
        if sum(1 for x in last5 if x['shape'][2] == st) >= 2: fails.append(f"#{i['n']} structure '{st}' three times in six")
        if p1 and p2 and p1['shape'][1] == p2['shape'][1] == hl: fails.append(f"#{i['n']} hook length '{hl}' three times running")
        if p1 and p2 and p1['shape'][5] == p2['shape'][5] == pay: fails.append(f"#{i['n']} payoff '{pay}' three times running")
        if p1 and p2 and p1['shape'][3] == p2['shape'][3] == th: fails.append(f"#{i['n']} through-line '{th}' three times running")
        if p1 and p2 and p1['shape'][6] == p2['shape'][6] == na: fails.append(f"#{i['n']} narration '{na}' three times running")
        band = lambda s: 0 if s <= 36 else (1 if s <= 44 else 2)
        if p1 and p2 and band(p1['shape'][7]) == band(p2['shape'][7]) == band(sec): fails.append(f"#{i['n']} third video running in the same length band")
        if p1 and p2 and p3 and p1['area'] == p2['area'] == p3['area'] == i['area']: fails.append(f"#{i['n']} fourth video running from '{AREA[i['area']]}'")
        # the question itself
        R = QQ.check_question(i)
        sc = QQ.score(R)
        for lv, code, msg in R:
            if lv == 'FAIL': fails.append(f"#{i['n']} {i['key']} question {code}: {msg}")
            elif lv == 'WARN': warns.append(f"#{i['n']} {i['key']} question {code}: {msg}")
        if sc < 85: fails.append(f"#{i['n']} {i['key']} question score {sc}")
        for f in ('why', 'frame0', 'turn', 'proof', 'check', 'q'):
            if not i.get(f): fails.append(f"#{i['n']} {i['key']} has no '{f}'")
        prev.append(i)
    F, W = QQ.check_list(IDEAS)
    fails += F
    warns += W
    keys = [i['key'] for i in IDEAS]
    if len(set(keys)) != len(keys): fails.append('a folder name is used twice')
    if len(IDEAS) != 50: fails.append(f'{len(IDEAS)} ideas, not 50')
    by = {i['key']: i for i in IDEAS}
    for key, d, m in ANCHORS:
        if (by[key]['day'].day, by[key]['day'].month) != (d, m): fails.append(f"{key} is tied to {d}/{m} but falls on {by[key]['date']}")
    try:
        from top50_data import IDEAS as OLD
        dup = set(keys) & {o['key'] for o in OLD}
        if dup: fails.append('folder names already used in the first 50: ' + ', '.join(sorted(dup)))
    except Exception as e:
        warns.append(f'could not compare with the first 50: {e}')
    return fails, warns


def prompt(i):
    o, hl, st, th, pa, pay, na, sec = i['shape']
    tw = f" It is a yes/no question, so the twist must land: {i['twist']}" if i.get('twist') else ''
    return (f"Christian channel. New video: {i['title']} (working name: {i['key']}). Use the QUESTION MASTER PROMPT rules. "
            f"Run /engage on this idea and follow the build checklist from step 1 (python tools/checklist.py {i['key']}).\n"
            f"THE QUESTION ON SCREEN FROM FRAME 0: \"{i['ask']}\" (door: {i['door']}; form: {i['form']} = {FORMS[i['form']]}).\n"
            f"LINE 1, SPOKEN (you may sharpen it, keep its subject): \"{i['hook']}\"\n"
            f"THE GUESS TO NAME BY 4 s: \"{i['guess']}\"{tw}\n"
            f"FRAME 0: {i['frame0']}\n"
            f"THE PROOF THAT CRACKS THE GUESS, ON SCREEN BY 7 s: {i['proof']}\n"
            f"THE STAIRCASE (each small question is answered, and its answer opens the next): 1. {i['steps'][0]} 2. {i['steps'][1]}\n"
            f"THE TURN: {i['turn']}\n"
            f"THE ANSWER IS THE LAST LINE (nothing ending-shaped before it): \"{i['last']}\"\n"
            f"WHY PEOPLE WILL CARE: {i['why']}\n"
            f"SHAPE (run plan_variation --check on it before scripting, then --add): series={i['series']}, opener={o}, hook_len={hl}, "
            f"structure={st}, through_line={th}, participation={pa}, payoff={pay}, narration={na}, length about {sec} s. "
            f"Choose re-hook, camera, rhythm, colour arc and loop with --suggest so they differ from the last three videos.\n"
            f"SETTLE IN THE CLAIM LEDGER BEFORE ANY SCRIPT: {i['check']}\n"
            f"PINNED COMMENT QUESTION: \"{i['q']}\"\n"
            f"First write docs/{i['key']}/question.json and pass python tools/qa_question.py {i['key']} --add. "
            f"Stop after the script block (the four aims, the clarity check, the script gate, the hook lab's five first frames) and wait for my yes.")


MASTER = """Christian channel (Lampstand). You are making ONE Short from my Question 50 list. Before anything else, read HOOK_MASTER_SKILL.md in full and show me the [3-SECOND HOOK AUDIT] for 0 to 7 s. Load the skill instant-question first, then run /engage on the idea and walk docs/BUILD_CHECKLIST.md with python tools/checklist.py <name> at the start of every session.

THE ONE IDEA BEHIND EVERY VIDEO: take something the viewer already knows, and ask the one honest question about it that they never thought to ask and cannot answer in their head. The answer is in the text or the record, and it feels obvious the moment they hear it.

WHO IT IS FOR: someone new. A 12-year-old who has never been to church must understand the question in one second. No church words, no Greek, no theology terms, no church named as right or wrong. My point of view is in the substance and is never labelled.

THE FIRST TWO SECONDS: the QUESTION is on screen from frame 0 as one headline of 7 words or fewer. The voice does what the idea's FORM says (a claim that opens the question, the question itself, someone in the story asking it, or telling the viewer to guess). Motion and sound on frame 0. The first-frame subject is the subject of line 1 and stays through the first cut.

THEN HOLD THEM, IN THIS ORDER: (1) GUESS, by 4 s: say the answer most people would give, so the viewer commits to it. (2) CRACK, by 7 s: one proof on screen that the guess is wrong or not the whole story. (3) STAIRCASE: two small questions, each one answered, each answer opening the next with "but" or "so"; a small win about every 12 seconds; one picture per sentence. (4) TURN, at 60 to 75 %: the piece that changes how everything before it looks. (5) SNAP: the answer to the question on screen is the LAST line, 25 words or fewer; no wrap-up, no second question in the last 12 seconds; loop into frame 1.

HOW IT IS TOLD: beside the viewer, never above them. Say "you" and "we". Stories in the present tense. Say plainly what the text does not tell us. Aim the payoff at wonder or warmth, never at outrage. Honest claims only, each as strong as its evidence; reverence for holy figures.

CHANGE EVERY TIME (so no two videos feel alike): use the SHAPE given with the idea, run python tools/plan_variation.py --check on it, let --suggest pick the rest, then --add it. The question's DOOR and FORM rotate too: write docs/<name>/question.json and pass python tools/qa_question.py <name> --add (85 or more, no FAIL).

SCRIPT: load retention-script and scholar-script. Claim ledger first (docs/<name>/claims.md); settle the CHECK FIRST notes that come with the idea. Then the script as a shot table, 30 to 55 s. Pass qa_script.py (85 or more), qa_claims.py (100), the cold reader, the picture board, and show me the script gate block.

PLAN THE PICTURE: hook lab (five first frames, one pick, one logged prediction), animatic before any scene code, a camera language card, a colour script, ONE hero moment and ONE spectacle beat. Cast every person with a casting card; new, different-looking people in every video.

BUILD: LampstandStyle + LampRig + one light plan per shot; hero sets, prop kit, planned walks, planned hands, words kit; then every check in the checklist. Give me a short "Caught and fixed" list. Stop and wait for my yes after the script block and again before the final render."""

SOURCES = [
 '[Kang and others 2009: curiosity is highest when you half know the answer](https://neuroecon.berkeley.edu/papers/papers_files/Kang_PsychSci_2009.html)',
 '[Gruber and others 2014: curiosity and memory](https://pmc.ncbi.nlm.nih.gov/articles/PMC4252494)',
 '[Brod and Breitwieser 2019: guessing first raises curiosity](https://link.springer.com/article/10.1038/s41539-019-0056-y)',
 '[Lai and Farbrot 2014, reported by the British Psychological Society: question headlines](https://www.bps.org.uk/research-digest/are-you-more-likely-click-headlines-are-phrased-question)',
 '[Blom and Hansen 2015: headlines that hold something back](https://www.ucviden.dk/da/publications/click-bait-forward-reference-as-lure-in-online-news-headlines/)',
 '[Dubey and Griffiths 2020: too big a gap kills curiosity](https://www.pubmed.gov/32622725/)',
 '[Ely, Frankel and Kamenica 2015: suspense and surprise](https://www.journals.uchicago.edu/doi/10.1086/677350)',
 '[van Laer and others 2014: being carried away by a story](https://openaccess.city.ac.uk/id/eprint/6755/1/SSRN-id2033192.pdf)',
 '[Cialdini on opening with a mystery](https://www.anecdote.com/2008/04/why-should-we-care-about-mystery-stories/)',
 '[Mayer: the personalization principle (talk with people, not at them)](https://www.cambridge.org/core/books/multimedia-learning/personalization-voice-and-image-principles/97F9B31362E6491806A4718FECCADE3D)',
 '[Berger and Milkman 2012: what gets shared (awe)](https://faculty.wharton.upenn.edu/wp-content/uploads/2011/11/Virality.pdf)',
 '[YouTube Help: how Shorts views and "viewed vs swiped away" are counted](https://support.google.com/youtube/answer/12220281)',
 '[TechCrunch: YouTube\'s rule on mass-produced and repetitive videos](https://techcrunch.com/2025/07/09/youtube-prepares-crackdown-on-mass-produced-and-repetitive-videos-as-concern-over-ai-slop-grows)',
 '[Search Engine Journal: the same rule explained](https://www.searchenginejournal.com/youtube-targets-mass-produced-content-in-monetization-update/550337/)',
 '[Relevant Magazine: the most Googled faith questions in 2025](https://relevantmagazine.com/life5/what-the-most-googled-faith-questions-in-2025-say-about-our-spiritual-state/)',
 '[Christian Post: 7 most googled questions about God](http://www.christianpost.com/voice/7-most-googled-questions-about-god.html)',
 '[The Gospel Coalition: search volumes for basic faith questions (2019)](https://www.thegospelcoalition.org/article/search-bar-spiritual-battleground/)',
 '[GotQuestions: top 20 most asked questions](https://gotquestions.org/top20.html)',
 '[GotQuestions: things people think are in the Bible](https://gotquestions.org/not-in-the-Bible.html)',
 '[Blue Letter Bible: who was Cain\'s wife?](https://www.blueletterbible.org:443/faq/cain.cfm)',
 '[Barna: three common reasons people doubt Christianity](https://www.barna.com/trends/3-common-reasons-people-doubt-christianity/)',
 '[Lifeway Research: Generation Z summary of results](https://research.lifeway.com/wp-content/uploads/2026/06/Generation-Z-Summary-of-Results-for-Release.pdf)',
]


def counts(f):
    return collections.Counter(f(i) for i in IDEAS)


def blocks():
    B = []
    A = B.append
    N = {i['key']: i['n'] for i in IDEAS}
    A(('h1', TITLE))
    A(('p', 'Made 20 December 2026 for the Christian channel. This is the second half of 2027: two videos a week (Tuesday and Friday) '
            f"from {IDEAS[0]['date']} to {IDEAS[-1]['date']} 2027. It follows the Top 50 (January to June) and repeats none of it."))
    A(('h2', '1. The angle, in one sentence'))
    A(('p', '**Take something the viewer already knows, and ask the one honest question about it that they never thought to ask and cannot answer in their head.** '
            'The answer is in the Bible or in the historical record, and it feels obvious the moment they hear it. I call it THE INSTANT QUESTION.'))
    A(('ul', ['**Something they know** (Cain, the wedding wine, the word "Christ", a cross on a chain). Curiosity is strongest about things people half know. A question about something unknown gets a shrug.',
              '**A question they cannot answer in their head.** "Is God real?" gets a yes or a no in half a second, and the viewer swipes. "Who was Cain afraid of?" gets silence, and they stay.',
              '**An honest answer that is really there.** No trick. They can check it in their own Bible, and that is why they send it to someone.',
              '**Nothing in it needs church knowledge.** No labels, no Greek, no theology words. The point of view is in what the video shows, and it is never named.']))
    A(('h2', '2. How the first two seconds work'))
    A(('p', 'The question is on the screen from the very first frame, as one big headline of 7 words or fewer. That way it lands even with the sound off. What the VOICE does changes from video to video. There are four ways:'))
    A(('table', ['Way', 'What happens', 'Example from this list', 'How often'],
       [['Screen asks, voice claims', 'The voice says a short surprising fact. The fact is what makes the question bite.', 'Screen: WHEN DID SAUL BECOME PAUL? Voice: "God never changed Saul\'s name to Paul."', 'About two in three (the default)'],
        ['The voice asks', 'Line 1 is the question. Only when it is concrete and cannot be answered yes or no.', '"Cain was afraid of other people. What other people?"', 'About one in six'],
        ['Someone in the story asks', 'A person in the Bible asks it. It is their question, so it never sounds like a quiz.', '"Jesus healed ten men. Then He asked: where are the nine?"', 'About one in twelve'],
        ['You are told to guess or pick', 'The viewer has to choose before anything is explained.', 'Three doors on screen: a palace, the Temple, a dark hillside. PICK ONE.', 'About one in seven']]))
    A(('p', 'Why the voice usually makes a claim and does not ask: on our own videos, the spoken-question opening was the weakest one when the question was abstract ("Couldn\'t God just forgive us?" held 50 %). '
            'The research agrees that a question only pulls when the viewer cannot close it themselves. So the screen carries the question, and the voice gives the fact that opens it.'))
    A(('h2', '3. Where the questions come from: eleven doors'))
    A(('p', 'Every question on this list came through one of these doors. The door changes from video to video, so the channel never feels like one trick repeated.'))
    cd = counts(lambda i: i['door'])
    A(('table', ['Door', 'The kind of question', 'In this list'], [[DOOR_NAME[k], QQ.DOORS[k], str(cd.get(k, 0))] for k in QQ.DOORS]))
    A(('h2', '4. How each video keeps people watching after the question'))
    A(('p', 'Asking a good question gets two seconds. Keeping someone for forty needs a plan. Every video on this list follows the same five moves. The moves are fixed. Everything inside them changes.'))
    A(('table', ['When', 'Move', 'What it does'],
       [['0 to 2 s', 'ASK', 'The question is on screen. Motion and sound from the first frame.'],
        ['2 to 4 s', 'GUESS', 'The video says the answer most people would give ("Most people say Paul."). Now the viewer has a stake: they want to know if they were right.'],
        ['by 7 s', 'CRACK', 'One proof on screen that the guess is wrong, or not the whole story: a verse, a count, a date, an object.'],
        ['7 s to about 60 %', 'STAIRCASE', 'Two small questions. Each one is answered, and each answer opens the next. The viewer gets a small win about every 12 seconds, so staying keeps paying.'],
        ['60 to 75 %', 'TURN', 'The piece that changes how everything before it looks.'],
        ['the last line', 'SNAP', 'The answer to the question on screen, in one short line. Nothing after it. The video loops, and the opening now means something new.']]))
    A(('p', '**How it is told.** Beside the viewer, never above them: "you" and "we", plain words, stories in the present tense. '
            'The video says so when the Bible does not tell us something; that honesty is part of the pull. The ending aims at wonder or warmth, never at outrage.'))
    A(('h2', '5. What the research says, and how sure it is'))
    A(('ul', ['**Curiosity is strongest about what you half know.** Brain and memory studies found people most curious when they had a partial idea of the answer. Fairly strong. [Kang 2009](https://neuroecon.berkeley.edu/papers/papers_files/Kang_PsychSci_2009.html), [Gruber 2014](https://pmc.ncbi.nlm.nih.gov/articles/PMC4252494)',
              '**Guessing first makes people want the answer more.** In one study, people who had to predict an answer were more curious and more surprised by it. This is where the GUESS move comes from. Fairly strong, from a classroom setting. [Brod and Breitwieser 2019](https://link.springer.com/article/10.1038/s41539-019-0056-y)',
              '**Question headlines got more clicks than statements, and "you" questions most.** One small test on Twitter, about clicks, not about watching to the end, and one topic went the other way. Weak. [Lai and Farbrot 2014](https://www.bps.org.uk/research-digest/are-you-more-likely-click-headlines-are-phrased-question)',
              '**Too big a gap gives no curiosity at all.** If the question is about a name or a word people have never met, they do not feel anything missing. This is why every question starts from a known story. [Dubey and Griffiths 2020](https://www.pubmed.gov/32622725/)',
              '**Suspense is the feeling that the next moment could go two ways.** That is a theory from economics, never tested on YouTube. It is why each stair has two possible answers. [Ely, Frankel and Kamenica 2015](https://www.journals.uchicago.edu/doi/10.1086/677350)',
              '**People learn and stay more when they are talked with, not at.** Many studies of teaching videos. Strong, with limits. [Mayer](https://www.cambridge.org/core/books/multimedia-learning/personalization-voice-and-image-principles/97F9B31362E6491806A4718FECCADE3D)',
              '**People share what fills them with awe.** A study of thousands of news articles. [Berger and Milkman 2012](https://faculty.wharton.upenn.edu/wp-content/uploads/2011/11/Virality.pdf)',
              '**What people actually ask.** The same questions lead every list of the most searched faith questions: Is there a God? Why does God allow suffering? Is the Bible reliable? Who is Jesus? In the one study with real numbers (2019), the biggest searches were the most basic ones: "What is the Bible?", "Who is Jesus?", "What is the gospel?". That is why this list has more beginner questions than the first 50. [Relevant](https://relevantmagazine.com/life5/what-the-most-googled-faith-questions-in-2025-say-about-our-spiritual-state/), [The Gospel Coalition](https://www.thegospelcoalition.org/article/search-bar-spiritual-battleground/)',
              '**What people outside the Church doubt.** The top reason given is hypocrisy among Christians, then suffering. Ideas ' + f"{N['hardeston']} and {N['whosinned']}" + ' answer those two from the Gospels. [Barna](https://www.barna.com/trends/3-common-reasons-people-doubt-christianity/)',
              '**What I could NOT find.** No study tests a question opening against a statement opening on Shorts. No study compares yes/no questions with "why" questions (that rule is my reasoning from the others). Nobody outside YouTube has trustworthy retention numbers for Shorts. So this method is the best reading of the evidence, and only your own uploads can prove it.']))
    A(('h2', '6. How the 50 stay different from each other'))
    A(('p', 'The whole list was run through a checker (docs/ideas/make_question50.py). It passes all of these:'))
    A(('ul', ['Never the same door three times running. Never a spoken question twice running. Never three questions running that start with the same word.',
              'Never the same kind of opening as either of the two videos before it. Never the same story structure twice running.',
              'Never the same series three times running, and never four videos running from the same part of the story.',
              'Never three hooks of the same length, three endings of the same kind, three voices of the same kind or three videos of the same length running.',
              'Every question passes its own test (tools/qa_question.py): 7 words or fewer, plain words, a written guess, no bare yes/no, two stairs, an answer for the last line.']))
    ca = counts(lambda i: i['area'])
    A(('table', ['Where the story comes from', 'Videos'], [[AREA[k], str(v)] for k, v in sorted(ca.items(), key=lambda kv: -kv[1])]))
    cf = counts(lambda i: i['form'])
    A(('table', ['How the question reaches the viewer', 'Videos'], [[FORM_NAME[k], str(v)] for k, v in sorted(cf.items(), key=lambda kv: -kv[1])]))
    for title, f, names in (('Series', lambda i: i['series'], SERIES), ('How it opens', lambda i: i['shape'][0], None),
                            ('How the story is built', lambda i: i['shape'][2], None), ('How it ends', lambda i: i['shape'][5], None)):
        c = counts(f)
        A(('table', [title, 'Videos'], [[(names[k] if names else PLAIN[k].capitalize()), str(v)] for k, v in sorted(c.items(), key=lambda kv: -kv[1])]))
    secs = [i['shape'][7] for i in IDEAS]
    A(('p', f"Lengths run from {min(secs)} to {max(secs)} seconds: {sum(1 for s in secs if s <= 36)} short (36 s or less), "
            f"{sum(1 for s in secs if 37 <= s <= 44)} middle, {sum(1 for s in secs if s >= 45)} long (45 s or more). "
            f"{len(counts(lambda i: i['shape'][0]))} of the 16 kinds of opening and {len(counts(lambda i: i['shape'][2]))} of the 13 story structures are used."))
    A(('h2', '7. How to use this'))
    A(('ul', ['Open a new chat. Paste the QUESTION MASTER PROMPT (section 8) once.',
              'Then paste the prompt under the idea you want (section 10). That is all.',
              'Go in order if you can: the order is what keeps the videos from feeling alike, and fourteen of them are tied to a date. If you skip one, take a swap from the bench (section 11).',
              'Every prompt stops after the script and waits for your yes.']))
    A(('h2', '8. The QUESTION MASTER PROMPT (paste once at the start of a new chat)'))
    A(('code', MASTER))
    A(('h2', '9. The calendar'))
    A(('table', ['No.', 'Upload', 'The question on screen', 'Door', 'Series', 'Length'],
       [[str(i['n']), i['date'], i['ask'] + (' (your idea)' if i['src'].startswith('YOURS') else ''),
         DOOR_NAME[i['door']], SERIES[i['series']], f"{i['shape'][7]} s"] for i in IDEAS]))
    A(('h2', '10. The 50 ideas, each with its prompt'))
    for i in IDEAS:
        o, hl, st, th, pa, pay, na, sec = i['shape']
        A(('h3', f"{i['n']}. {i['title']}"))
        A(('p', f"**{i['date']} 2027 · {SERIES[i['series']]} · {AREA[i['area']]} · about {sec} s" + (f" · {i['when']}" if i.get('when') else '') + (f" · from: {i['src']}" if not i['src'].startswith('new') else '') + '**'))
        L = [f"**On screen from the first frame:** {i['ask']}",
             f"**Line 1 (spoken):** \"{i['hook']}\"",
             f"**What most people will guess:** {i['guess']}" + (f" **The twist:** {i['twist']}" if i.get('twist') else ''),
             f"**Why people will care:** {i['why']}",
             f"**The turn:** {i['turn']}",
             f"**Last line (the answer):** \"{i['last']}\"",
             f"**What makes it different.** Door: {DOOR_NAME[i['door']].lower().rstrip('?')}. Question: {FORM_NAME[i['form']].lower()}. Opening: {PLAIN[o]}. Built as: {PLAIN[st]}. "
             f"The eye follows: {PLAIN[th]}. The viewer: {PLAIN[pa]}. Ends on: {PLAIN[pay]}. Voice: {PLAIN[na]}."]
        A(('ul', L))
        A(('p', '**Prompt to paste:**'))
        A(('code', prompt(i)))
    A(('h2', '11. The bench: 14 swaps'))
    A(('p', 'If you do not like one of the 50, take one of these. Tell the chat which idea it replaces, so it takes over that idea\'s date and shape.'))
    A(('table', ['The question', 'Door', 'The surprise'], [[b[0], DOOR_NAME[b[1]], b[2]] for b in BENCH]))
    A(('h2', '12. Four for next spring (Easter 2028)'))
    A(('table', ['The question', 'The surprise'], [list(b) for b in SPRING]))
    A(('h2', '13. Strong, but they need your yes first'))
    A(('table', ['Idea', 'Why I did not put it in'], [list(b) for b in NEEDS_YES]))
    A(('h2', '14. What I am not sure of'))
    A(('ul', ['Nobody can promise a view count or a "stayed to watch" number. The method is built on research about curiosity and on our own five measured videos. No study has tested question openings on Shorts.',
              'Every "settle in the claim ledger" line in a prompt is a real open point. A few last lines may have to change once the ledger is done. That is the ledger doing its job.',
              f"Idea {N['biblealone']} (\"Bible alone\") is your own, and it is the riskiest on the list: it asks Christians to hear both sides of a 500-year argument. It has a strong pull and could also bring angry comments. You decide.",
              f"Ideas {N['eighteenyears']} and {N['firstwords']} show Jesus at twelve. They need the child body, which is still waiting for your yes.",
              'The demand data is solid for the big questions and thin for individual Bible stories. Where I had no data, I used the stranger test: would someone who has never been to church get the question in one second?',
              'After each upload, send me the numbers. If the question videos hold better than the others after three uploads, the method becomes a fixed rule. If not, we change it.']))
    A(('h2', 'Sources'))
    A(('ul', SOURCES))
    return B


if __name__ == '__main__':
    fails, warns = check()
    for w in warns: print('WARN', w)
    for f in fails: print('FAIL', f)
    print(f"question 50 check: {len(IDEAS)} ideas, {len(fails)} FAIL, {len(warns)} WARN")
    if fails: sys.exit(1)
    if '--check' in sys.argv: sys.exit(0)
    B = blocks()
    md = to_md(B)
    ht = to_html(B).replace('The Top 50: video ideas for January to June 2027', TITLE)
    io.open(os.path.join(ROOT, 'docs', 'VIDEO_IDEAS_QUESTIONS_50.md'), 'w', encoding='utf-8', newline='\n').write(md)
    io.open(os.path.join(HERE, 'question50.html'), 'w', encoding='utf-8', newline='\n').write(ht)
    from docx_writer import write_docx
    os.makedirs(os.path.join(ROOT, 'out', 'ideas'), exist_ok=True)
    nl = write_docx(B, os.path.join(ROOT, 'out', 'ideas', 'Question_50.docx'), TITLE)
    print(f"wrote out/ideas/Question_50.docx ({nl} links)")
    print(f"wrote docs/VIDEO_IDEAS_QUESTIONS_50.md: {len(md.split())} words")
