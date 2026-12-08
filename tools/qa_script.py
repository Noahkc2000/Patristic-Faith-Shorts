#!/usr/bin/env python3
"""SCRIPT QA — proof-read a narration script for CLARITY, HOOK, ENGAGEMENT and SUSTAINED ATTENTION before it is recorded
(owner, 2026-12-08: "give me a clarity score for scripts and proof read them … we gotta make some insanely good content").
This is the automatic half; the judgement half is the scorecard in
.claude/skills/original-shorts-storyteller/references/SCRIPT_SCORECARD.md (Claude scores both and reports them together).

  python3 tools/qa_script.py voiceover/scripts/stick_horse.txt [--channel stickman|christian]

It measures only what can be counted honestly (it cannot judge whether a story is good):
  CLARITY    sentence length + variety, clauses/commas per sentence, passive voice, hard words, reading grade,
             numbers per sentence, how many names, a pronoun right after two names, "..." pauses
  HOOK       first sentence length, a concrete number/name/object in it, banned openers, a tension word
  ENGAGEMENT turn words (but / so / then / until / still …) = the "but-therefore" engine, banned hype words
  ATTENTION  longest stretch without a turn, three long sentences in a row, wrap-up words at the end, the loop
             (last sentence shares words with the first), estimated length in the channel's range
Prints each check (PASS / WARN / FAIL) with the line it is about, a score out of 100 per area, and a total.
Exit code 1 if any FAIL."""
import re, sys, statistics as st

args = [a for a in sys.argv[1:] if not a.startswith('--')]
channel = 'christian' if '--channel' in sys.argv and sys.argv[sys.argv.index('--channel') + 1] == 'christian' else 'stickman'
if channel == 'christian':
    args = [a for a in args if a != 'christian']
else:
    args = [a for a in args if a != 'stickman']
raw = open(args[0]).read()

PROFILE = {  # words per second measured on each narrator's real VO; length range and hook limit per channel rules
    'stickman': dict(wps=2.65, lo=35, hi=60, hook=12),   # Told by Noah (captain 143 w / 54 s)
    'christian': dict(wps=2.45, lo=30, hi=55, hook=15),  # Marcus (CHANNEL_DIRECTION §8–9)
}[channel]

text = re.sub(r'\s+', ' ', raw).strip()
# sentences (keep "..." inside a sentence; split on . ? ! followed by space + capital/quote)
sents = [s.strip() for s in re.split(r'(?<=[.?!])["”’)]?\s+(?=[A-Z"“‘(0-9])', text) if s.strip()]
words_of = lambda s: re.findall(r"[A-Za-z0-9][A-Za-z0-9'’\-]*", s)
nw = [len(words_of(s)) for s in sents]
allw = words_of(text)
N = len(allw)

res = {'CLARITY': [], 'HOOK': [], 'ENGAGEMENT': [], 'ATTENTION': []}


def chk(area, level, msg, cost):
    """cost = points taken off the area's 100 for a WARN (FAIL takes double)."""
    res[area].append((level, msg, 0 if level == 'PASS' else cost * (2 if level == 'FAIL' else 1)))


short = lambda s: (s[:70] + '…') if len(s) > 70 else s

# ───────────── CLARITY ─────────────
avg = sum(nw) / len(nw)
chk('CLARITY', 'PASS' if avg <= 10 else 'WARN' if avg <= 13 else 'FAIL',
    f'average sentence {avg:.1f} words (ear target 6–10; broadcast rule of thumb ≤ 12)', 15)
long_s = [(n, s) for n, s in zip(nw, sents) if n > 16]
chk('CLARITY', 'PASS' if not long_s else 'WARN' if len(long_s) <= 1 else 'FAIL',
    f'{len(long_s)} sentence(s) over 16 words' + ''.join(f'\n        · ({n}) {short(s)}' for n, s in long_s), 10)
sd = st.pstdev(nw) if len(nw) > 1 else 0
chk('CLARITY', 'PASS' if sd >= 2.5 else 'WARN', f'rhythm variety: sentence-length spread {sd:.1f} (≥ 2.5 = short punches mixed with medium lines)', 5)
commas = [(s.count(',') + s.count(';') + s.count(':'), s) for s in sents]
heavy = [s for c, s in commas if c >= 3]
chk('CLARITY', 'PASS' if not heavy else 'WARN', f'{len(heavy)} sentence(s) with 3+ commas (clause-stacking is hard by ear)'
    + ''.join(f'\n        · {short(s)}' for s in heavy), 8)
SUBORD = r'\b(which|whom|whose|whereas|although|though|despite|whereby|whilst)\b'
sub = [s for s in sents if re.search(SUBORD, s, re.I)]
chk('CLARITY', 'PASS' if len(sub) <= 1 else 'WARN', f'{len(sub)} sentence(s) with a dependent clause (which/although/despite…) — NPR: "toxic to radio writing"'
    + ''.join(f'\n        · {short(s)}' for s in sub), 6)
PASSIVE = r'\b(is|are|was|were|be|been|being|gets|got)\s+(\w+ly\s+)?(\w+ed|built|made|done|given|taken|seen|known|told|found|shown|sent|kept|held|left|caught|thrown|written|broken|hidden|stolen)\b'
pas = [s for s in sents if re.search(PASSIVE, s, re.I)]
chk('CLARITY', 'PASS' if not pas else 'WARN', f'{len(pas)} possible passive sentence(s) (people should DO things)'
    + ''.join(f'\n        · {short(s)}' for s in pas), 6)


def syl(w):
    w = w.lower().strip("'’")
    if len(w) <= 3:
        return 1
    w = re.sub(r'(?:[^laeiouy]es|ed|[^laeiouy]e)$', '', w)
    w = re.sub(r'^y', '', w)
    return max(1, len(re.findall(r'[aeiouy]{1,2}', w)))


syls = [syl(w) for w in allw]
fk = 0.39 * (N / len(sents)) + 11.8 * (sum(syls) / N) - 15.59
chk('CLARITY', 'PASS' if fk <= 6 else 'WARN' if fk <= 8 else 'FAIL', f'reading grade {fk:.1f} (Flesch-Kincaid; ≤ 6 = easy to follow at speed)', 8)
hard = sorted({w for w, s in zip(allw, syls) if s >= 4 and not w[0].isupper()})
chk('CLARITY', 'PASS' if len(hard) <= 3 else 'WARN', f'{len(hard)} long everyday word(s) (4+ syllables): {", ".join(hard) or "none"}', 4)
NUMW = r'\b(\d[\d,.]*|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|half|percent)\b'
numsent = [(len(re.findall(NUMW, s, re.I)), s) for s in sents]
crowd = [s for c, s in numsent if c >= 3]
tot_num = sum(c for c, _ in numsent)
chk('CLARITY', 'PASS' if not crowd and tot_num <= 10 else 'WARN', f'{tot_num} number words; {len(crowd)} sentence(s) with 3+ numbers (listeners can\'t re-read numbers)'
    + ''.join(f'\n        · {short(s)}' for s in crowd), 6)
STOPCAP = {'The', 'A', 'An', 'He', 'She', 'It', 'They', 'We', 'You', 'I', 'His', 'Her', 'Their', 'Then', 'So', 'But', 'And', 'Now',
           'This', 'That', 'There', 'On', 'In', 'As', 'If', 'When', 'Nobody', 'Even', 'Two', 'Three', 'One', 'Thirty', 'Not', 'Still', 'What'}
CAL = {'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'January', 'February', 'March', 'April',
       'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'}
midcaps = {w for s in sents for w in words_of(s)[1:] if w[0].isupper()}
names = []
for s in sents:
    ws = words_of(s)
    i = 0
    while i < len(ws):
        w = ws[i]
        # a sentence-first word only counts as a name if it is also capitalised mid-sentence somewhere
        if w[0].isupper() and w not in STOPCAP and w not in CAL and not re.match(NUMW, w, re.I) and (i > 0 or w in midcaps):
            j = i + 1
            while j < len(ws) and ws[j][0].isupper() and ws[j] not in STOPCAP:  # "New York", "Oskar Pfungst" = one name
                j += 1
            names.append(' '.join(ws[i:j])); i = j
        else:
            i += 1
uniq = list(dict.fromkeys(names))
chk('CLARITY', 'PASS' if len(uniq) <= 6 else 'WARN', f'{len(uniq)} capitalised names/places: {", ".join(uniq)} (more than ~6 = name soup; put extras on screen)', 5)
amb = []
for a, b in zip(sents, sents[1:]):
    caps = {w for w in words_of(a)[1:] if w[0].isupper() and w not in STOPCAP}
    if len(caps) >= 2 and re.match(r'(He|She|They|It|His|Her)\b', b):
        amb.append(b)
chk('CLARITY', 'PASS' if not amb else 'WARN', f'{len(amb)} pronoun(s) right after a sentence with two names (who is "he"?)'
    + ''.join(f'\n        · {short(s)}' for s in amb), 6)
dots = text.count('...') + text.count('…')
chk('CLARITY', 'PASS' if dots <= 2 else 'WARN', f'{dots} "..." pause(s) (≤ 2: one dramatic pause is the rule)', 3)

# ───────────── HOOK ─────────────
h = sents[0]
hn = nw[0]
chk('HOOK', 'PASS' if hn <= PROFILE['hook'] else 'WARN' if hn <= PROFILE['hook'] + 3 else 'FAIL',
    f'line 1 = {hn} words (≤ {PROFILE["hook"]}): "{h}"', 20)
BANNED_OPEN = r'^(did you know|imagine|have you ever|in this video|today|hey|hi|welcome|so,|let me|here\'s|what if|ever wonder)'
chk('HOOK', 'FAIL' if re.search(BANNED_OPEN, h, re.I) else 'PASS', 'no banned opener (did you know / imagine / have you ever / today…)', 25)
chk('HOOK', 'PASS' if not h.rstrip().endswith('?') else 'WARN', 'line 1 is a statement, not a rhetorical question', 10)
concrete = re.search(NUMW, h, re.I) or any(w[0].isupper() for w in words_of(h)[1:]) or re.search(
    r'\b(horse|dog|plane|ship|bomb|pig|captain|doctor|surgeon|king|war|money|gun|car|window|bolt|knife|bridge|door|army)\b', h, re.I)
chk('HOOK', 'PASS' if concrete else 'WARN', 'line 1 names a concrete thing (a number, a name or an object you can SEE)', 15)
TENSION = r"\b(can't|cannot|won't|never|nobody|no one|only|last|already|still|wrong|left|without|until|about to|trick|secret|nothing|dies?|dead|lost|missing|fails?)\b"
chk('HOOK', 'PASS' if re.search(TENSION, h, re.I) else 'WARN', 'line 1 carries tension (a problem, a limit, an impossibility)', 15)

# ───────────── ENGAGEMENT ─────────────
# a turn = a cause ("so", "because"), a contrast ("but", "still", "instead") or a reversal/negation that changes what we
# believed ("can't", "never", "nobody", "not", "wrong") — the "but / therefore" engine (Parker & Stone)
TURN = (r"\b(but|so|then|until|still|now|instead|except|yet|because|only|even|meanwhile|later|suddenly|"
        r"can't|cannot|couldn't|won't|never|nobody|no one|not|wrong|actually)\b")
turns = [bool(re.search(TURN, s, re.I)) or s.rstrip('"”’)').endswith('?') for s in sents]  # a real question opens a gap too
dens = sum(turns) / max(1, N / PROFILE['wps'] / 10)
chk('ENGAGEMENT', 'PASS' if dens >= 1.0 else 'WARN', f'turn words: {sum(turns)} sentences turn the story (but / so / until / can not / nobody …) = {dens:.1f} per 10 s (≥ 1.0: "but-therefore", not "and-then")', 15)
andthen = len(re.findall(r'\band then\b', text, re.I))
chk('ENGAGEMENT', 'PASS' if andthen == 0 else 'WARN', f'{andthen} "and then" (a list of events, not a chain of causes)', 8)
HYPE = r"\b(insane|insanely|crazy|shocking|literally|unbelievable|mind-?blowing|you won't believe|little did|what happened next|wait for it|like and subscribe|subscribe|moral of the story)\b"
hy = re.findall(HYPE, text, re.I)
chk('ENGAGEMENT', 'PASS' if not hy else 'FAIL', f'banned hype words: {", ".join(hy) or "none"} (the calm voice never sells; the picture does)', 15)
spec = len(re.findall(NUMW, text, re.I)) + len(uniq)
chk('ENGAGEMENT', 'PASS' if spec >= 5 else 'WARN', f'{spec} specifics (numbers + names) — specifics beat adjectives', 8)
you = len(re.findall(r'\byou(r)?\b', text, re.I))
chk('ENGAGEMENT', 'PASS', f'{you} direct "you/your" (optional; one well-placed "you" can pull the viewer in)', 0)

# ───────────── ATTENTION ─────────────
sec = N / PROFILE['wps']
chk('ATTENTION', 'PASS' if PROFILE['lo'] <= sec <= PROFILE['hi'] else 'WARN' if sec <= PROFILE['hi'] + 4 else 'FAIL',
    f'{N} words ≈ {sec:.0f} s at {PROFILE["wps"]} words/s (range {PROFILE["lo"]}–{PROFILE["hi"]} s)', 20)
run, best, bi = 0, 0, 0
for i, (t_, n_) in enumerate(zip(turns, nw)):
    run = 0 if t_ else run + n_
    if run > best:
        best, bi = run, i
gap_s = best / PROFILE['wps']
chk('ATTENTION', 'PASS' if gap_s <= 9 else 'WARN' if gap_s <= 13 else 'FAIL',
    f'longest stretch with no turn ≈ {gap_s:.1f} s (≤ 9 s; re-hook every 10–15 s), ending at: "{short(sents[bi])}"', 12)
three = any(all(n > 14 for n in nw[i:i + 3]) for i in range(len(nw) - 2))
chk('ATTENTION', 'FAIL' if three else 'PASS', 'no three long sentences (> 14 words) in a row (a "context dump")', 15)
WRAP = r"\b(in the end|in conclusion|so remember|the lesson|that's why|which is why|and that's how|to sum up|the end|thanks for watching|follow for more|turns out)\b"
tail = ' '.join(sents[-2:])
wr = re.findall(WRAP, tail, re.I)
chk('ATTENTION', 'PASS' if not wr else 'WARN', f'no wrap-up words in the last 2 sentences ({", ".join(wr) or "none"})', 12)
CW = lambda s: {w.lower() for w in words_of(s) if len(w) > 3} - {'this', 'that', 'with', 'they', 'their', 'there', 'were', 'have', 'from', 'because', 'just'}
shared = CW(sents[0]) & CW(sents[-1])
chk('ATTENTION', 'PASS' if shared else 'WARN', f'loop: last sentence shares words with line 1 ({", ".join(sorted(shared)) or "none"}) — or loop by picture', 10)
end_short = nw[-1] <= 16
chk('ATTENTION', 'PASS' if end_short else 'WARN', f'last sentence {nw[-1]} words (a short sting lands harder)', 6)

# ───────────── report ─────────────
print(f'SCRIPT QA — {args[0]}  ({channel}: {len(sents)} sentences, {N} words)\n')
fails, scores = 0, {}
for area, items in res.items():
    sc = max(0, 100 - sum(c for _, _, c in items))
    scores[area] = sc
    print(f'── {area}  {sc}/100')
    for lvl, msg, _ in items:
        fails += lvl == 'FAIL'
        print(f'  {lvl:4s}  {msg}')
    print()
tot = round(sum(scores.values()) / 4)
print('AUTOMATIC SCORES  ' + '  ·  '.join(f'{a.title()} {s}' for a, s in scores.items()) + f'   →  {tot}/100')
print('(automatic = countable craft only. Claude adds the judgement scorecard: SCRIPT_SCORECARD.md)')
sys.exit(1 if fails else 0)
