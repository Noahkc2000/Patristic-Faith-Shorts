#!/usr/bin/env python3
"""PACING / HOOK / HIDDEN-ENDING check on a voiceover's word timings (owner 2026-12-05: "nail the opening seconds, cut dead
air, no drop-off points, tighter endings"). Run it on the SCRIPT'S VOICEOVER before any scene is built, and again on the final.
  python tools/qa_pacing.py src/data/NAME_words.json [VIDEO_SECONDS]
Checks (rules: docs/CHANNEL_DIRECTION.md §5 and §8):
  1. first spoken word starts <= 0.30 s (no silent/slow intro)
  2. hook = first sentence <= 11 words (8 is the aim) and finished by ~4 s; the tension is stated by 3 s
  3. dead air: gaps between words > 0.45 s (one deliberate pause <= 0.8 s allowed; tools/tighten_vo.py fixes the rest)
  4. pace: overall 145-175 words/min; sentences of 6+ words < 115 or > 235 wpm flagged (drags / rushed-glitchy)
  5. no "context dump": no 3 sentences in a row of > 18 words
  6. HIDDEN ENDING: no wrap-up words in the last 10 s; video ends 0.3-0.7 s after the last word (if VIDEO_SECONDS given)
Prints PASS/WARN/FAIL per check; exit code 1 if any FAIL."""
import json, re, sys

W = json.load(open(sys.argv[1]))
video = float(sys.argv[2]) if len(sys.argv) > 2 else None
nrm = lambda s: re.sub(r'[^a-z0-9\']', '', s.lower())
fails = 0


def say(level, msg):
    global fails
    fails += level == 'FAIL'
    print(f'{level:4s}  {msg}')


# sentences
sents, cur = [], []
for w in W:
    cur.append(w)
    if re.search(r'[.?!]["”’)]*$', w['word']):
        sents.append(cur); cur = []
if cur:
    sents.append(cur)
text = lambda s: ' '.join(w['word'] for w in s)

# 1. first word
t0 = W[0]['start']
say('PASS' if t0 <= 0.30 else 'FAIL', f'1. first word at {t0:.2f} s (target <= 0.30 s)')

# 2. hook
h = sents[0]
hw, hend = len(h), h[-1]['end']
lvl = 'PASS' if hw <= 11 and hend <= 4.5 else ('WARN' if hw <= 15 and hend <= 6 else 'FAIL')   # 2026-12-24: 8 the aim, 11 the limit (was 15 / 20)
say(lvl, f'2. hook = {hw} words, ends at {hend:.1f} s: "{text(h)}" (target 8 words, 11 at most, done by ~4 s)')

# 3. dead air
gaps = [(W[i]['end'], W[i + 1]['start'] - W[i]['end'], W[i]['word'], W[i + 1]['word']) for i in range(len(W) - 1)]
long = [g for g in gaps if g[1] > 0.45]
big = [g for g in long if g[1] > 0.8]
lvl = 'PASS' if len(long) <= 2 and len(big) <= 1 else ('WARN' if len(big) <= 1 else 'FAIL')
say(lvl, f'3. dead air: {len(long)} gaps > 0.45 s, {len(big)} > 0.8 s (allowed: 2, incl. one deliberate pause <= 0.8 s before a reveal)'
         + ('  → fix: python tools/tighten_vo.py' if lvl != 'PASS' else ''))
for t, g, a, b in sorted(long, key=lambda g: -g[1])[:8]:
    print(f'        {t:6.2f} s  {g:.2f} s  between "{a}" and "{b}"')

# 4. pace
spoken = W[-1]['end'] - t0
wpm = len(W) / spoken * 60
say('PASS' if 145 <= wpm <= 175 else 'WARN', f'4. pace {wpm:.0f} words/min overall (target 145-175)')
for s in sents:
    d = s[-1]['end'] - s[0]['start']
    if len(s) >= 6 and d > 0:
        r = len(s) / d * 60
        if r < 115 or r > 235:
            print(f'        WARN {r:4.0f} wpm at {s[0]["start"]:5.1f} s: "{text(s)[:70]}"')

# 5. context dump
run = 0
for s in sents:
    run = run + 1 if len(s) > 18 else 0
    if run == 3:
        say('WARN', f'5. three long sentences in a row ending at {s[-1]["end"]:.1f} s — a likely drop-off point; split or cut')
        break
else:
    say('PASS', '5. no context dump (3+ long sentences in a row)')

# 6. hidden ending
end = W[-1]['end']
WRAP = ['so', 'in the end', "that's why", 'that is why', 'today', 'remember', 'the lesson', 'next time', 'amen', 'follow',
        'subscribe', 'in conclusion', 'ultimately', 'and so', 'so next']
tail = ' '.join(nrm(w['word']) for w in W if w['start'] >= end - 10)
hits = [p for p in WRAP if re.search(r'(^| )' + re.escape(p) + r'( |$)', tail)]
say('PASS' if not hits else 'WARN', f'6a. wrap-up words in the last 10 s: {hits or "none"} (check each: does it SIGNAL the end?)')
if video:
    t = video - end
    say('PASS' if 0.3 <= t <= 0.7 else ('WARN' if t <= 1.2 else 'FAIL'),
        f'6b. video ends {t:.2f} s after the last word (target 0.3-0.7 s; no held tableau)')
print(f'\nLast line (must be the payoff): "{text(sents[-1])}"')
sys.exit(1 if fails else 0)
