#!/usr/bin/env python3
"""SCRIPT RETENTION CHECK — score a narration script for watch time BEFORE it is recorded (owner 2026-12-10: "knowing ahead
of time what would create very high engagement and long watch time for every video"). Rules + evidence:
.claude/skills/retention-script/SKILL.md and docs/research/SCRIPT_RETENTION_RESEARCH.md.

Usage:  python tools/qa_script.py voiceover/scripts/<name>.txt [--wpm 155] [--stickman] [--answer "phrase that answers the hook"]
        [--json out.json]
It estimates when every sentence lands (Marcus ≈ 157 words/min overall, pauses included (measured on 4 videos); Stickman PVC ≈ 175), then checks:
  S1 hook length + banned openers   S2 hook is concrete (a name, number or picture)   S3 length in range
  S4 long sentences / context dumps S5 every sentence is a PICTURE (concrete nouns, visible verbs) S6 abstract fog
  S7 causal chain ("and then" chains)  S8 the 4–20 s danger zone holds only pictures   S9 hook not answered before ~8 s
  S10 a re-hook turn near 35–60 %   S11 the TURN near 62–90 % (the answer itself is the last line)   S12 nothing ending-shaped before the last line
  S13 payoff = a short last line, no wrap-up words   S14 loop seam (last line echoes line 1)   S15 refrain (pattern the
  viewer can predict)   S16 names per 10 s (few voices)   S17 citations stacked after 55 %
  S18 the opening question is not closed in its own words before the last line   S19 no short 'restart' line in the middle
  (S18 and S19 come from our own curves: tools/script_curve.py, docs/research/ULTRA_2026-12/27_SCRIPT_ENGINE.md)
Prints a per-sentence timeline, every finding, and a score /100 (target ≥ 85, no FAIL). Exit 1 on FAIL.
A heuristic — it can't judge truth, reverence or taste. It catches the structural mistakes that cost viewers."""
import argparse, json, re, sys
from collections import Counter

ap = argparse.ArgumentParser()
ap.add_argument('script')
ap.add_argument('--wpm', type=float, default=None)
ap.add_argument('--stickman', action='store_true')
ap.add_argument('--jobs', action='store_true', help='Jobs channel: also count work/trade picture words (tools, loads, places of work)')
ap.add_argument('--christian', action='store_true', help='Christian channel (2026-12-16): also count Bible-world / church / story picture words (bishop, manger, sleigh, robe…)')
ap.add_argument('--answer', default=None, help='a phrase that answers the hook (checked to land after ~8 s)')
ap.add_argument('--length', type=float, default=None, help='the planned length in seconds when the owner has set one for this video (2026-12-26, the script rule: a Short is 45 to 60 s, or longer on his word); S3 then asks for that length, 5 percent either way, instead of the default band')
ap.add_argument('--json', default=None)
a = ap.parse_args()

text = open(a.script, encoding='utf-8').read()
wpm = a.wpm or (175 if a.stickman else 157)   # measured overall rate incl. pauses: moment 157, prayer 159, canon 153, trinity 155
lo, hi = (35, 60) if a.stickman else (30, 55)

# ---- sentences --------------------------------------------------------------------------------------------------------
raw = re.sub(r'\s+', ' ', text).strip()
parts = re.findall(r'[^.!?…]+(?:[.!?…]+["”’\']?|$)', raw)   # keeps a closing quote with its sentence: '…from Me." It didn't.'
sents = [s.strip() for s in parts if s.strip() and re.search(r'[A-Za-z0-9]', s)]
words_of = lambda s: re.findall(r"[A-Za-z0-9’'\-]+", s)
SENT_PAUSE, DOTS_PAUSE = 0.0, 0.55   # sentence pauses are already inside the measured overall rate
t, rows = 0.15, []
for s in sents:
    n = len(words_of(s))
    dur = n * 60.0 / wpm + s.count('...') * DOTS_PAUSE + s.count('…') * DOTS_PAUSE
    rows.append({'s': s, 'n': n, 't0': round(t, 2), 't1': round(t + dur, 2)})
    t += dur + SENT_PAUSE
total = rows[-1]['t1'] + 0.4 if rows else 0

# ---- word lists -------------------------------------------------------------------------------------------------------
CONCRETE = set('''hand hands eye eyes face mouth lips head feet foot arm arms knee knees tears blood bone bones heart back
night day morning dawn noon dark light sun moon star stars sky cloud clouds rain storm wind fire flame flames smoke water
sea river lake boat boats ship net nets fish bread wine cup table bed door doors wall walls house home roof room tomb stone
stones rock cave hill hills mountain road gate gates city town village temple field tree trees fig olive vine garden
desert sand donkey camel horse sheep lamb goat ox dove bird birds snake lion dog child children baby boy girl son daughter
mother father wife husband brother sister man men woman women king queen soldier soldiers guard guards crowd army priest
priests angel crowd prophet fisherman carpenter scroll scrolls book books page letter coin coins sword spear cross nail nails
rope chain chains crown throne robe cloak lamp lamps oil candle knife jar jars well bowl basket ring key keys tablet pen ink
body bodies grave dust ash ashes gold silver iron wood bell bells bridge plane car phone bomb bombs pig island ships wheel
egypt rome jerusalem galilee bethlehem nazareth judea
wake wakes woke get gets got rise rises rose run runs ran flee flees fled walk walks walked carry carries carried hold holds
held lift lifts lifted drop drops dropped fall falls fell climb kneel kneels knelt pray prays prayed cry cries cried weep wept
shout shouts whisper whispers speak speaks spoke say says said tell tells told write writes wrote read reads burn burns burned
break breaks broke open opens opened shut shuts close closes closed cut cuts kill kills killed die dies died dead bury buried
eat eats ate drink drinks drank throw throws threw push pushes pull pulls grab grabs take takes took give gives gave pack
packs packed sleep sleeps slept dream dreams dreamed look looks looked see sees saw turn turns turned stand stands stood sit
sits sat leave leaves left come comes came go goes went enter enters strike strikes struck crash crashes sink sinks sank
swim name names named call calls called pregnant born missing'''.split())
# Jobs channel (opt-in --jobs): work and trade nouns/verbs a viewer can SEE
JOBS_CONCRETE = set('''coal pick picks shovel shovels shovelled cart carts tub tubs rails rail tunnel tunnels seam shaft cage mine
mines miner miners lamp lamps flame flames spark sparks gas dust smoke steam soot ash rope ropes ladder ladders hammer hammers
anvil forge furnace sledge axe chisel saw barrel barrels crate crates sack sacks load loads ton tons stone stones rock rocks
brick bricks beam beams chimney chimneys brush brushes crawl crawled crawls crawling chip chipped chips swing swung weigh
weighed weighs lift lifted haul hauled drag dragged climb climbed climbs ice saw rig helmet boots apron gloves wheel valve pipe
pipes lever bucket buckets match matches needle thread blade crane hook hooks net nets boat boats engine whistle clock'''.split())
if a.jobs:
    CONCRETE |= JOBS_CONCRETE
# Christian channel (opt-in --christian, 2026-12-16): people, places and things of Bible / church history a viewer can SEE —
# the base list missed "bishop", "manger", "sleigh", "innkeeper" and scored real picture lines as "no picture"
CHRISTIAN_CONCRETE = set('''bishop bishops priest priests monk monks saint saints apostle apostles disciple disciples prophet
prophets shepherd shepherds angel angels king kings queen soldier soldiers crowd crowds tomb tombs cross crosses manger mangers
stable innkeeper inn scroll scrolls codex altar icon icons candle candles incense temple synagogue cave caves sleigh toys toy
stocking stockings chimney gift gifts beard bones skull crypt coffin daughters sons father mother baby child children widow
sell sold buy bought pay paid purse bag bags dowry wedding weddings bride donkey camel camels sheep lamb lambs star stars
desert river mountain hill hills well boat net nets bread wine fish loaves jar jars lamp lamps sword spear chains prison'''.split())
if a.christian:
    CONCRETE |= CHRISTIAN_CONCRETE
ABSTRACT = set('''concept concepts theology theological doctrine doctrines significance significant importance important
meaning meaningful truth truths reality aspect aspects essentially basically fundamental fundamentally relationship
understanding perspective context framework notion idea ideas principle principles nature essence ultimately various
numerous furthermore moreover therefore thus indeed actually literally really profound profoundly spiritual spirituality
dimension implications implication theme themes symbolism symbolic'''.split())
BANNED_OPEN = r"^(did you know|have you ever|in this video|today we|today,? i|let me|imagine|welcome|hey|so,? |what if i told|here'?s)"
WRAP = r"\b(and that'?s why|in the end|the lesson|remember (this|that)|next time you|so remember|amen|follow for more|like and subscribe|comment below|thanks for watching|to sum up|in conclusion|that'?s the story)\b"
ENDING_SHAPE = r"^(and (so|that'?s)|so,? |in the end|it didn'?t\.?$|that'?s it|the end|and it worked|finally,? )"
TURN = r"\b(but|except|yet|until|even|instead|wrong|strangest|stranger|real reason|one more|not (the|what|why)|only|never|every time|same words?|(two|three|four) times)\b|\?"
ANSWER_SHAPE = r"\b(the answer is|that'?s why|because|it means|which means|the reason (is|was))\b"
CONTEXT_SHAPE = r"^(in (the )?\d{2,4}s?|back in|born in|long ago|centuries ago|historians|scholars|according to)"

def caps(s):
    ws = words_of(s)
    return [w for i, w in enumerate(ws) if w[:1].isupper() and (i > 0 or w in mid_caps) and w.lower() not in ('i',)]
mid_caps = set()
for r in rows:
    ws = words_of(r['s'])
    mid_caps.update(w for w in ws[1:] if w[:1].isupper())

def concrete_score(s):
    ws = [w.lower().strip("’'") for w in words_of(s)]
    c = sum(1 for w in ws if w in CONCRETE or re.fullmatch(r'\d[\d,]*', w))
    c += len(caps(s))
    ab = sum(1 for w in ws if w in ABSTRACT)
    return c, ab

findings = []   # (level, code, message)
def add(level, code, msg): findings.append((level, code, msg))

# S1 / S2 hook
if rows:
    h = rows[0]
    if re.search(BANNED_OPEN, h['s'].lower()): add('FAIL', 'S1', f'banned opener in line 1: "{h["s"]}"')
    if h['n'] > 11: add('FAIL', 'S1', f'line 1 is {h["n"]} words (≤ 8 target, 11 max)')
    elif h['n'] > 8: add('WARN', 'S1', f'line 1 is {h["n"]} words (≤ 8 is the swipe-stopper target)')
    c, ab = concrete_score(h['s'])
    if c == 0: add('WARN', 'S2', 'line 1 has no name, number or drawable thing — the picture and the words must hook together')
# S3 length
if a.length:
    if abs(total - a.length) > 0.05 * a.length: add('FAIL', 'S3', f'estimated {total:.1f} s at {wpm:.0f} wpm — more than 5 % from the planned {a.length:g} s; cut or add a beat')
elif not (lo <= total <= hi): add('FAIL', 'S3', f'estimated {total:.1f} s at {wpm:.0f} wpm — outside {lo}–{hi} s; cut or add a beat')
# S4 long sentences / dumps
streak = 0
for i, r in enumerate(rows):
    if r['n'] > 20: add('WARN', 'S4', f'#{i+1} is {r["n"]} words — split it (one idea, one picture per sentence)')
    streak = streak + 1 if r['n'] > 14 else 0
    if streak == 3: add('FAIL', 'S4', f'three long sentences in a row ending at #{i+1} — a context dump')
# S5 / S6 pictures
nopic = []
for i, r in enumerate(rows):
    c, ab = concrete_score(r['s'])
    r['pic'] = c; r['abs'] = ab
    if c == 0 and r['n'] > 3: nopic.append(i)
    if ab >= 2 and ab >= c: add('WARN', 'S6', f'#{i+1} is abstract ({ab} abstract words): "{r["s"][:70]}" — say it with a picture')
if nopic:
    lvl = 'WARN' if len(nopic) <= max(1, len(rows) // 6) else 'FAIL'
    add(lvl, 'S5', 'no picture in ' + ', '.join(f'#{i+1}' for i in nopic) + ' — what does the viewer SEE on these words?')
# S7 causal chain
andthen = len(re.findall(r'\band then\b', raw, re.I))
if andthen >= 2: add('WARN', 'S7', f'"and then" ×{andthen} — link beats with but / so / therefore (each beat causes the next)')
# S8 danger zone 4–20 s
dz = [i for i, r in enumerate(rows) if r['t0'] < 20 and r['t1'] > 4 and ((r['pic'] == 0 and r['n'] > 3) or re.search(CONTEXT_SHAPE, r['s'].lower()))]
if dz: add('FAIL' if len(dz) >= 2 else 'WARN', 'S8', 'danger zone 4–20 s holds context/no-picture lines: ' + ', '.join(f'#{i+1}' for i in dz)
           + ' — keep it action + a new visible fact every ~2 s')
# S9 early answer
if a.answer:
    hit = next((r for r in rows if a.answer.lower() in r['s'].lower()), None)
    if hit and hit['t0'] < 8: add('FAIL', 'S9', f'the hook is answered at {hit["t0"]:.1f} s (Canon answered at 3.7 s and lost 25.8 % of the people watching between 4 and 8 s; our other three curves 15 to 18 %) — hold it past ~8 s')
    elif not hit: add('WARN', 'S9', f'--answer phrase not found: "{a.answer}"')
else:
    early = [i for i, r in enumerate(rows) if r['t0'] < 8 and i > 0 and re.search(ANSWER_SHAPE, r['s'].lower())]
    if early: add('WARN', 'S9', 'answer-shaped line before 8 s: ' + ', '.join(f'#{i+1}' for i in early) + ' — does it settle the hook too early?')
# S10 / S11 turns
def turn_in(f0, f1):
    return [i for i, r in enumerate(rows) if f0 * total <= r['t0'] <= f1 * total and re.search(TURN, r['s'].lower())]
if not turn_in(0.35, 0.60): add('WARN', 'S10', 'no re-hook turn between 35 and 60 % (the "sag") — add a "but"/new question/new fact')
if not turn_in(0.62, 0.90): add('WARN', 'S11', 'no turn between 62 and 90 %: the TURN (the step that changes the story) belongs here; the answer itself is the LAST line')
# S12 ending-shaped lines before the last
for i, r in enumerate(rows[:-1]):
    if r['t0'] > total - 12 and (re.search(ENDING_SHAPE, r['s'].lower()) or re.search(WRAP, r['s'].lower())):
        add('FAIL', 'S12', f'#{i+1} sounds like an ending before the payoff: "{r["s"]}" (a craft rule; our curves do not show it)')
# S13 payoff
if rows:
    last = rows[-1]
    if re.search(WRAP, last['s'].lower()) or re.search(r"^(so,? |and that'?s)", last['s'].lower()): add('FAIL', 'S13', f'last line is a wrap-up: "{last["s"]}"')
    if last['n'] > 10: add('WARN', 'S13', f'last line is {last["n"]} words — payoffs land harder short (≤ 10)')
    if re.search(WRAP, ' '.join(r['s'] for r in rows if r['t0'] > total - 10).lower()): add('FAIL', 'S13', 'wrap-up words in the last 10 s')
# S14 loop seam
if len(rows) > 1:
    first = set(w.lower() for w in words_of(rows[0]['s']) if len(w) > 3)
    lastw = [w.lower() for w in words_of(rows[-1]['s']) if len(w) > 3]
    if lastw and (lastw[-1] in first or (set(lastw) & first)):
        add('PASS', 'S14', f'loop seam: the last line echoes line 1 ({", ".join(sorted(set(lastw) & first)) or lastw[-1]})')
    else: add('WARN', 'S14', 'the last line shares no word with line 1 — plan a visual or sound loop (LoopWhip into frame 0)')
# S15 refrain
grams = Counter()
for r in rows:
    ws = [w.lower() for w in words_of(r['s'])]
    for k in (3, 2):
        for j in range(len(ws) - k + 1):
            g = ' '.join(ws[j:j + k])
            if not re.fullmatch(r'(the|a|of|to|in|and|is|it|he|she|they|was|that)( (the|a|of|to|in|and|is|it|he|she|they|was|that))*', g):
                grams[g] += 1
ref = [g for g, c in grams.items() if c >= 3 and len(g.split()) >= 2]
if ref: add('PASS', 'S15', f'refrain the viewer can predict: "{max(ref, key=len)}" — confirm it in the picture each time')
# S16 names density
names = Counter(w for r in rows for w in caps(r['s']))
per10 = len(names) / max(total / 10, 1)
if per10 > 3: add('WARN', 'S16', f'{len(names)} different names in {total:.0f} s ({per10:.1f} per 10 s) — fewer voices, tag each on screen')

# S17 late citations (2026-12-14, Forgive v10: four authorities in the last 18 s → −0.95 points/s; Joseph's last 40 % = new
# events → a slow fall, 0.48 points/s). Late lines should be events or turns; extra witnesses go in the pinned comment.
CITE = r"\b(?:[a-z]+)\s+(?:says|said|writes|wrote|tells us|taught|explains)\b"
late_cites = [i for i, r in enumerate(rows) for _ in re.findall(CITE, r['s'].lower()) if r['t0'] >= 0.55 * total]
if len(late_cites) >= 2:
    add('WARN', 'S17', f'{len(late_cites)} citations after 55 % (' + ', '.join(f'#{i+1}' for i in sorted(set(late_cites))) +
        ') — late lines should be new events or turns; keep one witness per point, the rest go in the pinned comment')

# S18 the question closed before the last line (Ultra T27, 2026-12-20; measured with tools/script_curve.py: Forgive's "God did
# just forgive." answered the hook in the hook's own words 4 s before the end, and the line AFTER it lost viewers at twice the
# expected rate; Joseph's last line brought something new and lost half the expected rate). The echo belongs IN the last line.
STOP18 = set('the a an of to in and is it he she they was that this for not but with you your our his her him them from are were be been have has had what who how why when just only even'.split())
NAMES18 = set(w.lower() for w in mid_caps)      # a name comes back all through a script: sharing a NAME with line 1 closes nothing
def content18(s): return set(w.lower().strip("’'") for w in words_of(s) if len(w) >= 3 and w.lower() not in STOP18 and w.lower() not in NAMES18)
if len(rows) > 3:
    first18 = content18(rows[0]['s'])
    for i, r in enumerate(rows[1:-1], start=1):
        if r['t0'] < 0.7 * total: continue
        if r['s'].rstrip('"”’\' ').endswith('?'): continue      # a question opens something, it closes nothing
        shared = first18 & content18(r['s'])
        if len(shared) >= 2 or (len(shared) >= 1 and r['n'] <= 6):
            add('WARN', 'S18', f'#{i+1} closes the opening question in its own words ({", ".join(sorted(shared))}) {total - r["t0"]:.0f} s before the end: "{r["s"]}" '
                '(viewers hear an ending and leave). Put that echo IN the last line, or cut it')
            break
# S19 a restart in the middle (Ultra T27; measured: Forgive's "Jesus told this story." at 16 s lost 1.4 times the expected rate:
# a short line that only announces a new story tells the viewer the set-up is starting again).
RESTART = r"\b(told|tells|tell) (this|a|the|that|another) (story|parable)\b|^here'?s (the|what|why|how)\b|^let me (explain|show)|^consider this|^picture this|^think about (it|this)|^now,? (here|listen|watch)|^let'?s (go|look) back"
for i, r in enumerate(rows[1:-1], start=1):
    if 0.2 * total <= r['t0'] <= 0.75 * total and r['n'] <= 7 and re.search(RESTART, r['s'].lower()):
        add('WARN', 'S19', f'#{i+1} is a restart at {r["t0"]:.0f} s: "{r["s"]}" (a short line that only announces what comes next). '
            'Start the new story INSIDE a sentence that already moves ("Jesus told of a servant who owed...")')

# ---- report -----------------------------------------------------------------------------------------------------------
pen = sum(12 for f in findings if f[0] == 'FAIL') + sum(4 for f in findings if f[0] == 'WARN')
score = max(0, 100 - pen)
print(f'SCRIPT CHECK · {a.script} · {sum(r["n"] for r in rows)} words · ≈ {total:.1f} s at {wpm:.0f} wpm')
print(' #   time        words pic  line')
for i, r in enumerate(rows):
    zone = ' ◆' if 4 <= r['t0'] < 20 else '  '
    pct = r['t0'] / total * 100 if total else 0
    print(f'{i+1:>2} {r["t0"]:5.1f}–{r["t1"]:5.1f} {pct:3.0f}% {r["n"]:>3} {r["pic"]:>3}{zone} {r["s"]}')
print('(◆ = the 4–20 s danger zone; pic = drawable words/names in the line)')
for lvl in ('FAIL', 'WARN', 'PASS'):
    for f in findings:
        if f[0] == lvl: print(f'{f[0]:<5} {f[1]:<4} {f[2]}')
print(f'SCRIPT SCORE: {score}/100 — ' + ('FAIL: fix before recording' if any(f[0] == 'FAIL' for f in findings)
                                       else 'PASS' if score >= 85 else 'below 85: tighten before recording'))
if a.json:
    json.dump({'score': score, 'seconds': total, 'rows': rows, 'findings': findings}, open(a.json, 'w'), indent=1)
sys.exit(1 if any(f[0] == 'FAIL' for f in findings) else 0)
