# -*- coding: utf-8 -*-
"""Check the rotation of the 50 ideas and write the document (2026-12-20).
   python docs/ideas/make_top50.py           -> docs/VIDEO_IDEAS_TOP50_2027.md + docs/ideas/top50_2027.html + out/ideas/Top_50_video_ideas_2027.docx
   python docs/ideas/make_top50.py --check   -> rotation check only
Exit code 1 when the rotation check finds a FAIL."""
import io, os, re, sys, html, datetime, collections
sys.path.insert(0, os.path.dirname(__file__))
from top50_data import IDEAS, BENCH, HELD, AREA, AREA_OF

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OPENERS = 'cold-open verse-slam myth-smash direct-you big-number mystery-object split-contradiction impossible-image flash-forward overheard-line wrong-answer time-stamp pov shocking-claim hidden-detail three-way'.split()
HOOKLEN = 'snap standard held double'.split()
STRUCT = 'mystery-box myth-bust thought-exp refrain-pattern clue-trail both-witnesses time-jump real-time ledger-count zoom-out parallel-cut witness-voice wrong-answer-ladder'.split()
THROUGH = 'object refrain counter ledger route gaze sound'.split()
PART = 'try-it count spot-it predict choose none'.split()
PAYOFF = 'last-word image-reveal number verse character-line callback-flip'.split()
NARR = 'narrator quoted second-person witness dialogue'.split()
SERIES = {'hidden-detail': 'Hidden in the Bible', 'hard-question': 'Hard Questions', 'myth-check': 'Myth Check',
          'church-history': 'Church History Stories', 'bible-mystery': 'Bible Mysteries', 'misquoted': 'Verses Quoted Wrong',
          'both-sides': 'Both Sides'}
PLAIN = {
 'cold-open': 'in the middle of the action', 'verse-slam': 'a verse slammed on screen', 'myth-smash': 'a popular belief is broken',
 'direct-you': 'straight to "you"', 'big-number': 'a big number', 'mystery-object': 'one strange object',
 'split-contradiction': 'two things that cannot both be true', 'impossible-image': 'a picture that should not exist',
 'flash-forward': 'the ending first', 'overheard-line': 'a line someone says', 'wrong-answer': 'the wrong answer first',
 'time-stamp': 'a time and place stamp', 'pov': 'through your own eyes', 'shocking-claim': 'a shocking true claim',
 'hidden-detail': 'a known story, one hidden detail', 'three-way': 'three things side by side',
 'snap': 'snap (1.2 to 1.8 s)', 'standard': 'standard (2 to 2.8 s)', 'held': 'held (one shot, 3.5 to 5 s)', 'double': 'double (two pictures in 2.5 s)',
 'mystery-box': 'a strange fact, clues, then the answer', 'myth-bust': 'the claim, the evidence, the truth',
 'thought-exp': 'you act it out', 'refrain-pattern': 'the same beat three times', 'clue-trail': 'three numbered clues',
 'both-witnesses': 'the best case for each side', 'time-jump': 'then and now', 'real-time': 'one moment, second by second',
 'ledger-count': 'we count it on screen', 'zoom-out': 'a small detail grows into the big picture',
 'parallel-cut': 'two stories cut together', 'witness-voice': 'told in a witness\'s own words', 'wrong-answer-ladder': 'three answers fail, the fourth fits',
 'object': 'one object', 'refrain': 'a line that repeats', 'counter': 'a number that counts', 'ledger': 'a list that fills in',
 'route': 'a route on a map', 'gaze': 'one person\'s eyes', 'sound': 'a sound that returns',
 'try-it': 'tries it', 'count': 'counts along', 'spot-it': 'spots the detail', 'predict': 'predicts the next beat', 'choose': 'picks a side', 'none': 'just watches',
 'last-word': 'a last word that changes everything', 'image-reveal': 'a picture that answers it', 'number': 'a number',
 'verse': 'a verse on screen', 'character-line': 'the person\'s own words', 'callback-flip': 'line 1 comes back with a new meaning',
 'narrator': 'narrator only', 'quoted': 'narrator and spoken quotes', 'second-person': 'spoken to "you"', 'witness': 'a first-person reading', 'dialogue': 'two voices',
}
MON = {'Jan': 1, 'Feb': 2, 'Mar': 3, 'Apr': 4, 'May': 5, 'Jun': 6}


def check():
    fails, warns = [], []
    prev = []
    for i in IDEAS:
        o, hl, st, th, pa, pay, na, sec = i['shape']
        for v, L, nm in ((o, OPENERS, 'opener'), (hl, HOOKLEN, 'hook_len'), (st, STRUCT, 'structure'), (th, THROUGH, 'through_line'),
                         (pa, PART, 'participation'), (pay, PAYOFF, 'payoff'), (na, NARR, 'narration')):
            if v not in L: fails.append(f"#{i['n']} unknown {nm} '{v}'")
        if i['series'] not in SERIES: fails.append(f"#{i['n']} unknown series")
        wd, d, m = i['date'].split()
        real = datetime.date(2027, MON[m], int(d)).strftime('%a')
        if real != wd: fails.append(f"#{i['n']} {i['date']} is a {real}")
        if not 30 <= sec <= 55: fails.append(f"#{i['n']} length {sec}")
        if len(i['hook'].split()) > 15: fails.append(f"#{i['n']} line 1 is {len(i['hook'].split())} words")
        elif len(i['hook'].split()) > 12: warns.append(f"#{i['n']} line 1 is {len(i['hook'].split())} words (aim 11 or fewer)")
        p1 = prev[-1] if prev else None
        p2 = prev[-2] if len(prev) > 1 else None
        if p1 and p2 and p1['series'] == p2['series'] == i['series']: fails.append(f"#{i['n']} third '{i['series']}' in a row")
        if (p1 and p1['shape'][0] == o) or (p2 and p2['shape'][0] == o): fails.append(f"#{i['n']} opener '{o}' used in the last two")
        last5 = prev[-5:]
        if sum(1 for x in last5 if x['shape'][0] == o) >= 2: fails.append(f"#{i['n']} opener '{o}' three times in six")
        if p1 and p1['shape'][2] == st: fails.append(f"#{i['n']} structure '{st}' twice running")
        if sum(1 for x in last5 if x['shape'][2] == st) >= 2: fails.append(f"#{i['n']} structure '{st}' three times in six")
        if p1 and p2 and p1['shape'][1] == p2['shape'][1] == hl: fails.append(f"#{i['n']} hook length '{hl}' three times running")
        if p1 and p2 and p1['shape'][5] == p2['shape'][5] == pay: fails.append(f"#{i['n']} payoff '{pay}' three times running")
        if p1 and p1['shape'][3] == th and p2 and p2['shape'][3] == th: fails.append(f"#{i['n']} through-line '{th}' three times running")
        band = lambda s: 0 if s <= 36 else (1 if s <= 44 else 2)
        if p1 and p2 and band(p1['shape'][7]) == band(p2['shape'][7]) == band(sec): fails.append(f"#{i['n']} third video running in the same length band")
        w = i['title'].split()[0].lower()
        p3 = prev[-3] if len(prev) > 2 else None
        ar = AREA_OF[i['key']]
        if p1 and p2 and p3 and AREA_OF[p1['key']] == AREA_OF[p2['key']] == AREA_OF[p3['key']] == ar:
            fails.append(f"#{i['n']} fourth video running from '{AREA[ar]}'")
        if p1 and p1['title'].split()[0].lower() == w and w in ('why', 'how', 'what', 'did'):
            warns.append(f"#{i['n']} title starts with '{w}' like the one before")
        prev.append(i)
    keys = [i['key'] for i in IDEAS]
    if len(set(keys)) != len(keys): fails.append('a folder name is used twice')
    if [i['n'] for i in IDEAS] != list(range(1, len(IDEAS) + 1)): fails.append('numbering')
    return fails, warns


def counts(ix):
    c = collections.Counter(i['shape'][ix] if ix >= 0 else i['series'] for i in IDEAS)
    return c


def prompt(i):
    o, hl, st, th, pa, pay, na, sec = i['shape']
    return (f"Christian channel. New video: {i['title']} (working name: {i['key']}). Use the MASTER PROMPT rules. "
            f"Run /engage on this idea and follow the build checklist from step 1 (python tools/checklist.py {i['key']}).\n"
            f"THE IDEA: {i['why']} The turn: {i['turn']}\n"
            f"LINE 1 (you may sharpen it, but keep its subject): \"{i['hook']}\"\n"
            f"FRAME 0: {i['frame0']}\n"
            f"PROOF ON SCREEN BY 7 s: {i['proof']}\n"
            f"THE ANSWER IS THE LAST LINE (nothing ending-shaped before it): \"{i['last']}\"\n"
            f"SHAPE (run plan_variation --check on it before scripting, then --add): series={i['series']}, opener={o}, hook_len={hl}, "
            f"structure={st}, through_line={th}, participation={pa}, payoff={pay}, narration={na}, length about {sec} s. "
            f"Choose re-hook, camera, rhythm, colour arc and loop with --suggest so they differ from the last three videos.\n"
            f"SETTLE IN THE CLAIM LEDGER BEFORE ANY SCRIPT: {i['check']}\n"
            f"PINNED COMMENT QUESTION: \"{i['q']}\"\n"
            f"Stop after the script block (the four aims, the clarity check, the script gate, the hook lab's five first frames) and wait for my yes.")


MASTER = """Christian channel (Lampstand). You are making ONE Short from my Top 50 list. Before anything else, read HOOK_MASTER_SKILL.md in full and show me the [3-SECOND HOOK AUDIT] for 0 to 7 s. Then run /engage on the idea and walk docs/BUILD_CHECKLIST.md with python tools/checklist.py <name> at the start of every session.

WHO IT IS FOR: a casual viewer, a 12-year-old who does not go to church. If the idea, line 1 or any picture needs church knowledge, a Greek word or a theology term, change it. Run the one-second stranger test on the premise and on line 1.

THE FOUR AIMS: the viewer works the answer out with us; is honestly entertained; learns something true, clear and useful; through my point of view, which is never labelled. For every Christian: Scripture on screen, fair to every side, no church named as right or wrong.

FIXED EVERY TIME (never vary): motion and sound on frame 0; words on screen by 0.5 s; the first-frame subject is the subject of line 1 and stays through the first cut; a familiar figure named by 1.5 s; the first proof on screen by 7 s; no answer before 8 s; the answer is the LAST line; no wrap-up words; a loop into frame 1; honest claims only, each as strong as its evidence; reverence for holy figures.

CHANGE EVERY TIME (so no two videos feel alike): load variation-engine, use the SHAPE given with the idea, run python tools/plan_variation.py --check on it, let --suggest pick the rest, then --add it to docs/variation_log.md. Never the opener family of the last two videos, never the same structure twice running, never the same series three times running.

SCRIPT: load retention-script and scholar-script. Write the claim ledger first (docs/<name>/claims.md) and settle the CHECK FIRST notes that come with the idea. Then the script as a shot table, 30 to 55 s. Pass qa_script.py (85 or more), qa_claims.py (100), the cold reader, the picture board, and show me the script gate block.

PLAN THE PICTURE: hook lab (five first frames, one pick, one logged prediction), animatic before any scene code, a camera language card, a colour script, ONE hero moment and ONE spectacle beat. Cast every person, even vague ones, with a casting card. New, different-looking people in every video.

BUILD: LampstandStyle + LampRig + one light plan per shot; hero sets, prop kit, planned walks, planned hands, words kit; then every check in the checklist. Give me a short "Caught and fixed" list. Stop and wait for my yes after the script block and again before the final render."""


def blocks():
    B = []
    A = B.append
    n = len(IDEAS)
    mine = [i for i in IDEAS if i['src'].startswith('YOURS')]
    N = {i['key']: i['n'] for i in IDEAS}
    nsaved = sum(1 for i in IDEAS if i['src'].startswith('saved'))
    nnew = sum(1 for i in IDEAS if i['src'].startswith(('new', 'channel')))
    A(('h1', 'The Top 50: video ideas for January to June 2027'))
    A(('p', 'Made 20 December 2026 for the Christian channel. Two videos a week (Tuesday and Friday) from 5 January to 25 June 2027. '
            '"Let the Dead Bury Their Dead" stays first, on Tuesday 29 December.'))
    A(('h2', '1. How to use this'))
    A(('ul', ['Open a new chat. Paste the MASTER PROMPT (section 5) once.',
              'Then paste the prompt under the idea you want (section 7). That is all.',
              'Go in order if you can. The order is what keeps the videos from feeling alike. If you skip one, take a swap from the bench (section 8), not the next one in the list.',
              'Every prompt stops after the script and waits for your yes.']))
    A(('h2', '2. What I found in your saved lists'))
    A(('ul', ['**Your own handwritten list (16 December), 7 lines.** Four are in this 50: "Why did Jesus call Peter Satan?" (no. ' + str(N['petersatan']) + '), "Solomon: wise, so how did he fall?" (no. ' + str(N['solomon']) + '), "Do pets go to heaven?" (no. ' + str(N['pets']) + ') and "Why did Jesus say eat my flesh?" (no. ' + str(N['eatflesh']) + '). One is already made (Christmas). One is held for October ("Bible alone": see section 9). One was not finished on the page ("The st... differences"): tell me what it was.',
              '**The growth list we made together (17 December), 16 ideas.** Eleven are in: the 5,000, the Ark, Peter\'s prison break, Gideon, Jericho, the furnace, Paul\'s shipwreck, Lazarus, Polycarp, Methuselah, the twelve disciples. One is made (Goliath). Three are on the bench. "Elijah against 450 prophets" became no. ' + str(N['elijah']) + ', the day AFTER that victory, which is the part nobody knows.',
              '**The three big lists I wrote earlier (224 ideas).** ' + str(nsaved) + ' are in. I left out the ones that need church knowledge, a Greek word or a long explanation, because the channel is in its growth phase and every idea has to work for someone who has never been to church.',
              '**New for this list: ' + str(nnew) + ' ideas**, most of them from what people searched this year and from the 2027 calendar.',
              'Nothing in the 50 repeats a video you have already made.']))
    A(('h2', '3. What the research said'))
    A(('ul', ['**What people type into Google about faith.** The same questions lead every list I found: Is there a God? Why does God allow suffering? Is the Bible reliable? Is Jesus God? Does life have a purpose? Ideas ' + ', '.join(str(x) for x in sorted([N['job'], N['claimgod'], N['outsidebible']])) + ' answer three of these head on, each through a story, not a lecture. [Relevant Magazine](https://relevantmagazine.com/life5/what-the-most-googled-faith-questions-in-2025-say-about-our-spiritual-state/), [Christian Post](https://christianpost.com/voices/7-most-googled-questions-about-god.html)',
              '**What people searched in the Bible app in 2026.** "Psalm 91" was the top search, and "anxiety", "hope" and "healing" were close behind. Ideas ' + ', '.join(str(x) for x in sorted([N['elijah'], N['psalm91'], N['anxious']])) + ' are built on that. This comes from news reports of the app\'s own release, so the scripts must confirm it before saying it. [Relevant Magazine](https://relevantmagazine.com/faith/the-most-searched-thing-in-the-bible-app-this-year-was-psalm-91-anxiety-hope-and-healing-werent-far-behind/), [The Blaze](https://www.theblaze.com/lifestyle/move-over-isaiah-st-paul-tops-the-bible-charts-in-2026)',
              '**What YouTube calls repetitive.** In July 2026 YouTube made its rule clearer: videos that look made from a template, or that feel the same after several in a row from one channel, can lose their earnings. It is judged on the whole channel, from its recent uploads. It is about sameness, not about the tools used. Section 4 is my answer to it. [Tubefilter](https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/), [TechCrunch](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/)',
              '**What makes a Short travel.** The guides agree on the order and disagree on every number, and none is official: first, people must not swipe away in the first seconds; then they must watch to the end or watch again; then shares and saves. So every idea here has a reason to send it to someone, and a last line that sends you back to the start. [vidIQ](https://vidiq.com/blog/post/youtube-shorts-algorithm/), [1of10](https://1of10.com/blog/youtube-shorts-analytics/)',
              '**The 2027 dates.** Ash Wednesday 10 February, Easter 28 March, Passover from the evening of 21 April, Easter in the East 2 May, Pentecost 16 May (20 June in the East). [Almanac](https://www.almanac.com/content/when-easter), [Wisconsin calendar](https://www.wisconsin.edu/academic-calendars/download/2027-Universities-of-Wisconsin-religious-and-spiritual-calendar-1_8_24.pdf)',
              '**What I could not find:** a trustworthy list of which topics get the most views for animated Bible Shorts. The tracker sites I found gave numbers that disagreed with themselves. So the choice of topics rests on search data, your own five measured videos, and the stranger test.']))
    A(('h2', '4. How the 50 stay different from each other'))
    A(('p', 'Some things are the same in every video, on purpose: the first seven seconds do their job, the claims are honest, the answer is the last line, and it looks and sounds like your channel. Everything else moves. I checked the whole list with a small tool (docs/ideas/make_top50.py) and it passes these rules:'))
    A(('ul', ['Never the same kind of opening as either of the two videos before it, and never three times in any six.',
              'Never the same story structure twice running.',
              'Never the same series three times running.',
              'Never four videos running from the same part of the story. The life of Jesus leads, because that is what most people search for, but Old Testament battles, the first Christians, real history and today\'s big questions keep cutting in. Around Easter the Gospels come three in a row at most.',
              'Never three hooks of the same length running, three endings of the same kind running, or three videos of the same length running.',
              'The subject keeps moving: a question, a battle, a verse, a real person from history, a myth, a number.']))
    ca = collections.Counter(AREA_OF[i['key']] for i in IDEAS)
    A(('table', ['Where the story comes from', 'Videos'], [[AREA[k], str(v)] for k, v in sorted(ca.items(), key=lambda kv: -kv[1])]))
    for title, ix, names in (('Series', -1, SERIES), ('How it opens', 0, None), ('How the story is built', 2, None), ('How it ends', 5, None)):
        c = counts(ix)
        rows = [[(names[k] if names else PLAIN[k].capitalize()), str(v)] for k, v in sorted(c.items(), key=lambda kv: -kv[1])]
        A(('table', [title, 'Videos'], rows))
    secs = [i['shape'][7] for i in IDEAS]
    A(('p', f"Lengths run from {min(secs)} to {max(secs)} seconds: {sum(1 for s in secs if s <= 36)} short (36 s or less), "
            f"{sum(1 for s in secs if 37 <= s <= 44)} middle, {sum(1 for s in secs if s >= 45)} long (45 s or more). "
            f"{len(counts(0))} of the 16 kinds of opening and all {len(counts(2))} story structures are used."))
    A(('p', 'One more thing protects you: each video is told a different way too. Some are counted on screen, some are told in a witness\'s own words, '
            'some speak to "you", two are fair two-sided debates, one is seen through your own eyes. No two neighbours share a cast or a place.'))
    A(('h2', '5. The MASTER PROMPT (paste once at the start of a new chat)'))
    A(('code', MASTER))
    A(('h2', '6. The calendar'))
    A(('table', ['No.', 'Upload', 'Video', 'Series', 'Opens with', 'Length'],
       [[str(i['n']), i['date'], i['title'] + (' (your idea)' if i['src'].startswith('YOURS') else ''), SERIES[i['series']],
         PLAIN[i['shape'][0]].capitalize(), f"{i['shape'][7]} s"] for i in IDEAS]))
    A(('h2', '7. The 50 ideas, each with its prompt'))
    for i in IDEAS:
        o, hl, st, th, pa, pay, na, sec = i['shape']
        A(('h3', f"{i['n']}. {i['title']}"))
        A(('p', f"**{i['date']} 2027 · {SERIES[i['series']]} · about {sec} s · from: {i['src']}**"))
        A(('ul', [f"**Why this one:** {i['why']}",
                  f"**Line 1:** \"{i['hook']}\"",
                  f"**The turn:** {i['turn']}",
                  f"**Last line (the answer):** \"{i['last']}\"",
                  f"**What makes it different.** Opening: {PLAIN[o]}. Hook: {PLAIN[hl]}. Built as: {PLAIN[st]}. The eye follows: {PLAIN[th]}. "
                  f"The viewer: {PLAIN[pa]}. Ends on: {PLAIN[pay]}. Voice: {PLAIN[na]}."]))
        A(('p', '**Prompt to paste:**'))
        A(('code', prompt(i)))
    A(('h2', '8. The bench: 12 swaps'))
    A(('p', 'If you do not like one of the 50, or a week needs something lighter, take one of these. Tell the chat which idea it replaces, so it takes over that idea\'s shape.'))
    A(('table', ['Idea', 'From', 'The surprise'], [list(b) for b in BENCH]))
    A(('h2', '9. Held back on purpose'))
    A(('table', ['Idea', 'From', 'Why it waits'], [list(b) for b in HELD]))
    A(('h2', '10. What I am not sure of'))
    A(('ul', ['Nobody can promise a view count. This list is built on what people search, on your own five measured videos and on the stranger test. The first four uploads will tell us more than any research.',
              'Every "Check first" line is a real open point. A few last lines may have to change once the claim ledger is done. That is the ledger doing its job.',
              'The dates were confirmed for Easter, Ash Wednesday, Passover and Pentecost. Saints\' days were written from the usual calendars and should be checked the week before.',
              'After each upload, send me the numbers. One change per video goes into the next one, and after ten videos I will re-order what is left of this list.']))
    A(('h2', 'Sources'))
    A(('ul', ['[Relevant Magazine: the most Googled faith questions in 2025](https://relevantmagazine.com/life5/what-the-most-googled-faith-questions-in-2025-say-about-our-spiritual-state/)',
              '[Christian Post: 7 most googled questions about God](https://christianpost.com/voices/7-most-googled-questions-about-god.html)',
              '[Relevant Magazine: the most searched thing in the Bible app this year](https://relevantmagazine.com/faith/the-most-searched-thing-in-the-bible-app-this-year-was-psalm-91-anxiety-hope-and-healing-werent-far-behind/)',
              '[The Blaze: St. Paul tops the Bible charts in 2026](https://www.theblaze.com/lifestyle/move-over-isaiah-st-paul-tops-the-bible-charts-in-2026)',
              '[Tubefilter: YouTube inauthentic content policy update, July 2026](https://www.tubefilter.com/2026/07/13/youtube-inauthentic-content-monetization-policy-update/)',
              '[TechCrunch: YouTube clarifies its policies, July 2026](https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/)',
              '[vidIQ: how the Shorts algorithm works in 2026](https://vidiq.com/blog/post/youtube-shorts-algorithm/)',
              '[1of10: Shorts analytics, the metrics that matter](https://1of10.com/blog/youtube-shorts-analytics/)',
              '[Almanac: when is Easter](https://www.almanac.com/content/when-easter)',
              '[Universities of Wisconsin: 2027 religious calendar](https://www.wisconsin.edu/academic-calendars/download/2027-Universities-of-Wisconsin-religious-and-spiritual-calendar-1_8_24.pdf)']))
    return B, len(mine)


def inline_html(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\[([^\]]+)\]\((https?://[^)]+)\)', r'<a href="\2">\1</a>', t)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)


def to_md(B):
    out = []
    for b in B:
        k = b[0]
        if k in ('h1', 'h2', 'h3'): out += ['#' * int(k[1]) + ' ' + b[1], '']
        elif k == 'p': out += [b[1], '']
        elif k == 'ul': out += ['- ' + x for x in b[1]] + ['']
        elif k == 'code': out += ['```text', b[1], '```', '']
        elif k == 'table':
            out += ['| ' + ' | '.join(b[1]) + ' |', '|' + '---|' * len(b[1])]
            out += ['| ' + ' | '.join(c.replace('|', '/') for c in r) + ' |' for r in b[2]] + ['']
    return '\n'.join(out)


def to_html(B):
    css = ('body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.45;max-width:820px;margin:24px auto;padding:0 16px;color:#1b1611}'
           'h1{font-size:24pt}h2{font-size:16pt;margin-top:28pt;border-bottom:2px solid #c9a227;padding-bottom:3pt}h3{font-size:13pt;margin-top:22pt;color:#1f3a93}'
           'table{border-collapse:collapse;width:100%;margin:8pt 0}td,th{border:1px solid #bbb;padding:4pt 6pt;font-size:10pt;vertical-align:top;text-align:left}'
           'th{background:#efe3c8}.code{background:#f4f1ea;border:1px solid #d8cfb8;padding:8pt;font-family:Consolas,"Courier New",monospace;font-size:9.5pt;white-space:pre-wrap}')
    out = ['<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>The Top 50: video ideas for January to June 2027</title>',
           f'<style>{css}</style></head><body>']
    for b in B:
        k = b[0]
        if k in ('h1', 'h2', 'h3'): out.append(f'<{k}>{inline_html(b[1])}</{k}>')
        elif k == 'p': out.append(f'<p>{inline_html(b[1])}</p>')
        elif k == 'ul': out.append('<ul>' + ''.join(f'<li>{inline_html(x)}</li>' for x in b[1]) + '</ul>')
        elif k == 'code': out.append('<table><tr><td class="code">' + html.escape(b[1], quote=False).replace('\n', '<br>') + '</td></tr></table>')
        elif k == 'table':
            out.append('<table><tr>' + ''.join(f'<th>{inline_html(c)}</th>' for c in b[1]) + '</tr>' +
                       ''.join('<tr>' + ''.join(f'<td>{inline_html(c)}</td>' for c in r) + '</tr>' for r in b[2]) + '</table>')
    out.append('</body></html>')
    return '\n'.join(out)


if __name__ == '__main__':
    fails, warns = check()
    for w in warns: print('WARN', w)
    for f in fails: print('FAIL', f)
    print(f"rotation check: {len(IDEAS)} ideas, {len(fails)} FAIL, {len(warns)} WARN")
    if fails: sys.exit(1)
    if '--check' in sys.argv: sys.exit(0)
    B, mine = blocks()
    md, ht = to_md(B), to_html(B)
    io.open(os.path.join(ROOT, 'docs', 'VIDEO_IDEAS_TOP50_2027.md'), 'w', encoding='utf-8', newline='\n').write(md)
    io.open(os.path.join(ROOT, 'docs', 'ideas', 'top50_2027.html'), 'w', encoding='utf-8', newline='\n').write(ht)
    from docx_writer import write_docx
    os.makedirs(os.path.join(ROOT, 'out', 'ideas'), exist_ok=True)
    nl = write_docx(B, os.path.join(ROOT, 'out', 'ideas', 'Top_50_video_ideas_2027.docx'), 'The Top 50: video ideas for January to June 2027')
    print(f"wrote out/ideas/Top_50_video_ideas_2027.docx ({nl} links)")
    print(f"wrote the document: {len(md.split())} words, {mine} of the owner's own ideas in the 50")
