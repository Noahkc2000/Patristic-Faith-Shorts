#!/usr/bin/env python3
"""plan_variation.py — make every Short different on purpose while keeping the retention contracts (variation-engine skill).

YouTube judges a channel as a whole for "generic or repetitive / mass-produced" content, and viewers get bored of a format
they can predict. This tool keeps a log of HOW each video was built (14 dimensions: opener family, hook length, structure,
re-hook type and position, camera grammar, edit rhythm, colour arc, through-line, viewer participation, payoff, loop,
narration mode, length) and plans the next one so it is clearly different from the last few — without ever breaking the
fixed contracts (swipe-stop contract, clarity, honesty, hidden ending, safe zones).

Usage:
  python tools/plan_variation.py --type story --suggest            # propose a full profile for the next video
  python tools/plan_variation.py --type myth --suggest --dur 42    # + the timing map (when each hook happens)
  python tools/plan_variation.py --check "opener=cold-open,structure=refrain-pattern,..."   # test a chosen profile
  python tools/plan_variation.py --timing --structure mystery-box --dur 45 [--hook-len snap] [--rehook-slot mid]
  python tools/plan_variation.py --add "date=2026-12-20,video=Name,type=story,opener=..." # append a row to the log
  python tools/plan_variation.py --show                            # print the log as the tool reads it
  python tools/plan_variation.py --self-test                       # checks this tool
  python tools/plan_variation.py --list                            # every option of every dimension

Options per dimension and what each one must still deliver: .claude/skills/variation-engine/references/DIMENSIONS.md
Log: docs/variation_log.md (newest rows at the BOTTOM). --log points elsewhere (e.g. jobs_channel/variation_log.md).
Exit code 1 when --check finds a FAIL.
"""
import argparse
import hashlib
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
try:
    from pick_opener import FAMILIES as OPENERS  # one source of truth for opener families
except Exception:  # pragma: no cover
    OPENERS = {}

LOG = os.path.join(HERE, '..', 'docs', 'variation_log.md')
TYPES = ['story', 'argument', 'myth', 'mystery', 'debate', 'history', 'question', 'interpretation']
ALL = set(TYPES)

# ---------------------------------------------------------------- dimensions
# option id -> (label, types it fits). 'major' dims count toward the distance rule.
D = {
    'series': ('Series / promise', False, {
        'hidden-detail':  ('Hidden in the Bible (familiar story + unnoticed detail)', ALL),
        'hard-question':  ('Hard question (the sceptic\'s question, answered fairly)', {'question', 'argument', 'debate'}),
        'myth-check':     ('Myth check (a popular claim tested)', {'myth', 'history', 'interpretation'}),
        'church-history': ('Church history story (a real event, a real person)', {'history', 'story'}),
        'bible-mystery':  ('Bible mystery (strange passage explained)', {'mystery', 'interpretation', 'story'}),
        'misquoted':      ('Verses quoted wrong (what it really says)', {'interpretation', 'myth'}),
        'both-sides':     ('Both sides (Christians disagree: the strongest case for each)', {'debate', 'argument'}),
    }),
    'opener': ('Opener family (swipe-stopper)', True, {k: (v[0], v[1]) for k, v in OPENERS.items()}),
    'hook_len': ('Length of the first attention grab (frame 0 → first cut)', True, {
        'snap':     ('SNAP 1.2–1.8 s: one image + ≤ 5 words, hard cut, line 2 does the work', ALL),
        'standard': ('STANDARD 2.0–2.8 s: hook stack, change at 1 s, cut at 2–2.8 s', ALL),
        'held':     ('HELD 3.5–5 s: one continuous shot whose ACTION escalates every ~1 s (no cut needed)', {'story', 'history', 'mystery'}),
        'double':   ('DOUBLE 1.2 s + 1.3 s: picture A, then a picture that contradicts it by 2.5 s', {'debate', 'argument', 'myth', 'interpretation', 'question'}),
    }),
    'structure': ('Video structure', True, {
        'mystery-box':      ('Mystery box: a strange fact, clues, the turn at 65–75 %, the answer as the last line', ALL),
        'myth-bust':        ('Myth bust: the claim, 3 pieces of evidence, the truth', {'myth', 'history', 'interpretation'}),
        'thought-exp':      ('Thought experiment: "you" act it out, the principle appears', {'question', 'argument'}),
        'refrain-pattern':  ('Refrain pattern: the same beat 3×, the viewer predicts it, then it is confirmed', {'story', 'interpretation', 'mystery'}),
        'clue-trail':       ('Clue trail: 3 numbered clues on screen, each narrows the answer', {'mystery', 'history', 'interpretation'}),
        'both-witnesses':   ('Two witnesses: the best case for each side, then what both missed', {'debate', 'argument', 'question'}),
        'time-jump':        ('Time jump: then ↔ now (or reverse order), the link revealed', {'history', 'story', 'myth'}),
        'real-time':        ('Real time: one continuous moment told second by second', {'story'}),
        'ledger-count':     ('Ledger / count: count something on screen (words, days, times)', {'mystery', 'interpretation', 'story', 'myth'}),
        'zoom-out':         ('Zoom out: a tiny detail grows into the huge picture', {'story', 'mystery', 'question'}),
        'parallel-cut':     ('Parallel cut: two stories intercut, they meet at the answer', {'story', 'interpretation', 'debate'}),
        'witness-voice':    ('Witness voice: told by a first-hand source (a letter, a quote) on screen', {'history', 'story'}),
        'wrong-answer-ladder': ('Wrong-answer ladder: 3 common answers fail, the 4th fits', {'question', 'myth', 'argument'}),
    }),
    'rehook': ('Re-hook type (35–60 %)', True, {
        'new-number':   ('A new number that changes the size of the story', ALL),
        'new-witness':  ('A second source says the same thing (or the opposite)', ALL),
        'reversal':     ('A reversal: what we thought was true flips', ALL),
        'one-more':     ('"But there is one more…" — a detail that was hidden in plain sight', ALL),
        'visual-reveal': ('A picture reveal: the camera shows what was off-screen', ALL),
        'viewer-test':  ('A test for the viewer: "pause — which one is it?"', {'question', 'mystery', 'interpretation', 'myth', 'argument'}),
    }),
    'rehook_slot': ('Re-hook position', False, {
        'early': ('35–42 % of the video', ALL), 'mid': ('45–52 %', ALL), 'late': ('55–60 %', ALL)}),
    'camera': ('Camera grammar', True, {
        'observer':       ('Observer: steady framed shots + slow drifts, the CUTS carry the energy', ALL),
        'traveling':      ('Traveling: long dolly/truck moves through depth, foreground passes the lens', ALL),
        'handheld-close': ('Handheld close: CU/ECU, shoulder-height, breathing frame', {'story', 'question', 'history'}),
        'god-view':       ('God view: high/overhead vs low hero angles by meaning, big scale contrasts', ALL),
        'inserts':        ('Inserts first: hands, objects, text, macro details lead each beat', {'mystery', 'myth', 'history', 'interpretation'}),
        'oner':           ('Oner: one continuous move with few cuts, punctuated by 1–2 whips', {'story', 'mystery'}),
        'pov':            ('POV: the viewer\'s own eyes and hands', {'question', 'story', 'argument'}),
    }),
    'rhythm': ('Edit rhythm', True, {
        'steady':      ('Steady: a change every 2.2–2.6 s', ALL),
        'accelerate':  ('Accelerate: 3 s shots tighten to 1.5 s toward the answer', ALL),
        'breath-burst': ('Breath + burst: calm 3 s shots, then a 4-cut burst at the re-hook', ALL),
        'pulse-hold':  ('Pulse + hold: quick cuts, then one held 2.5–3.5 s shot just before the payoff', ALL),
    }),
    'colour': ('Colour arc (by act)', True, {
        'night-dawn':      ('Night blue → first light → gold', ALL),
        'noon-dark-gold':  ('Bright noon → darkness → gold', ALL),
        'cold-warm':       ('Cold grey-blue → warm amber', ALL),
        'warm-cold-gold':  ('Warm → cold (the problem) → gold (the answer)', ALL),
        'mono-accent':     ('Near-monochrome + ONE colour that carries the meaning', ALL),
        'day-sunset':      ('Clean daylight → red sunset', ALL),
        'lamp-daylight':   ('Lamp-lit interior → open daylight exterior', ALL),
    }),
    'through_line': ('Through-line device (what the eye follows)', True, {
        'object':   ('An object that passes through the whole video (tablet, lamp, coin, scroll)', ALL),
        'refrain':  ('A spoken refrain the viewer starts to predict', ALL),
        'counter':  ('An on-screen number that counts up or down', ALL),
        'ledger':   ('A table / ledger that fills in', ALL),
        'route':    ('A map route that draws on', {'history', 'story'}),
        'gaze':     ('One character\'s eyes/hands we keep returning to', {'story', 'question'}),
        'sound':    ('A sound motif that returns at each turn', ALL),
    }),
    'participation': ('What the viewer DOES', True, {
        'try-it':   ('Try it yourself (a thought experiment)', {'question', 'argument'}),
        'count':    ('Count along', ALL),
        'spot-it':  ('Spot the detail before it is shown', {'mystery', 'interpretation', 'story', 'myth'}),
        'predict':  ('Predict the next beat (refrain)', ALL),
        'choose':   ('Choose a side before the answer', {'debate', 'argument', 'question', 'myth'}),
        'none':     ('Nothing asked — pure story pull', {'story', 'history'}),
    }),
    'payoff': ('Payoff type (the last line)', True, {
        'last-word':     ('A last WORD that reframes everything', ALL),
        'image-reveal':  ('A picture that answers it (the line just names it)', ALL),
        'number':        ('A number', ALL),
        'verse':         ('A verse line on screen', ALL),
        'character-line': ('A character\'s own words', {'story', 'history'}),
        'callback-flip': ('Line 1 comes back with a new meaning', ALL),
    }),
    'loop': ('Loop type (last frame → frame 1)', True, {
        'whip':          ('Whip-pan into the exact frame 1', ALL),
        'match-cut':     ('Match cut on a shape into frame 1', ALL),
        'sentence-run':  ('The last sentence runs straight into line 1', ALL),
        'sound-bridge':  ('A sound from the end carries into frame 1', ALL),
        'object-handoff': ('An object leaves the last frame and lands in frame 1', ALL),
    }),
    'narration': ('Narration mode', True, {
        'narrator':     ('Narrator only', ALL),
        'quoted':       ('Narrator + quoted lines spoken on screen by the person (lip sync)', ALL),
        'second-person': ('Second person: "you"', {'question', 'argument', 'story'}),
        'witness':      ('First-person witness reading (a letter, a Father, an Apostle)', {'history', 'story', 'interpretation'}),
        'dialogue':     ('Two voices (narrator + one character in conversation)', {'story', 'debate'}),
    }),
    'length': ('Length bucket', False, {
        'short': ('30–37 s', ALL), 'mid': ('38–46 s', ALL), 'long': ('47–55 s', ALL)}),
}
MAJOR = [k for k, v in D.items() if v[1]]

# Per-dimension caps: an option may appear at most N times in the last W videos.
CAP = {'opener': (2, 6), 'structure': (2, 6), 'hook_len': (3, 5), 'camera': (2, 5), 'rhythm': (2, 4), 'colour': (2, 6),
       'through_line': (2, 5), 'participation': (2, 5), 'payoff': (2, 5), 'loop': (3, 6), 'narration': (3, 5),
       'rehook': (2, 5), 'rehook_slot': (2, 4), 'series': (2, 3), 'length': (3, 5)}
NO_REPEAT_LAST = {'opener': 2, 'structure': 1, 'camera': 1, 'colour': 1, 'payoff': 1, 'rehook': 1, 'participation': 1}

# Combinations that need each other (if A then B must be one of …).
REQUIRES = [
    (('structure', 'refrain-pattern'), ('through_line', {'refrain', 'sound'})),
    (('participation', 'predict'), ('through_line', {'refrain', 'counter', 'sound'})),
    (('participation', 'count'), ('through_line', {'counter', 'ledger'})),
    (('structure', 'ledger-count'), ('through_line', {'ledger', 'counter'})),
    (('structure', 'thought-exp'), ('narration', {'second-person'})),
    (('participation', 'try-it'), ('narration', {'second-person'})),
    (('opener', 'pov'), ('camera', {'pov', 'handheld-close', 'traveling'})),
    (('camera', 'oner'), ('rhythm', {'steady', 'pulse-hold'})),
    (('hook_len', 'held'), ('opener', {'cold-open', 'impossible-image', 'pov', 'mystery-object', 'flash-forward'})),
    (('structure', 'real-time'), ('rhythm', {'steady', 'pulse-hold', 'accelerate'})),
]

# Timing map: where the TURN sits (fraction of the video). The ANSWER itself is the LAST line in every structure: three of
# our measured videos lost viewers after an early answer.
# 2026-12-24, second pass: ONE band for every structure. Until today this was a table of thirteen ranges (0.55 to 0.88) that
# had been written as ANSWER positions and then relabelled as the turn; nine of the thirteen fell outside the 60 to 75 %
# that every rule page gives (the story skill, the card, qa_story.py R8). No data exists for any position, so the tool no
# longer prints thirteen made-up ones. The old table, for the record: mystery-box 65-75, myth-bust 55-65, thought-exp 60-72,
# refrain-pattern 65-78, clue-trail 70-80, both-witnesses 70-82, time-jump 60-72, real-time 70-85, ledger-count 60-72,
# zoom-out 75-88, parallel-cut 70-82, witness-voice 65-78, wrong-answer-ladder 68-80.
TURN_AT = (0.60, 0.75)
ANSWER_AT = {}   # kept by name only: nothing reads a per-structure position any more
HOOK_CUT = {'snap': (1.2, 1.8), 'standard': (2.0, 2.8), 'held': (3.5, 5.0), 'double': (2.3, 2.7)}
SLOT = {'early': (0.35, 0.42), 'mid': (0.45, 0.52), 'late': (0.55, 0.60)}
# Elements our two better videos of 2026-12-14 used (docs/assessment/2026-12-14_WINNERS_ANALYSIS.md). A HABIT, not a finding.
# 2026-12-24, second pass: the bonus is a tie-breaker now (HABIT_BONUS 0.3, was 1.5, which outweighed the rotation itself),
# and the two structures left the set: 'thought-exp' was Forgive, whose opening holds our weakest "stayed to watch", and an
# option is ranked by results only when three measured videos used it (the `perf` term in suggest()).
PROVEN = {('through_line', 'object'), ('through_line', 'refrain'), ('payoff', 'last-word'), ('payoff', 'callback-flip'),
          ('loop', 'whip'), ('loop', 'sentence-run'), ('participation', 'try-it'), ('participation', 'predict'),
          ('participation', 'count')}
HABIT_BONUS = 0.3
# Options that cost much more to make — only when the story asks for them (a small penalty in --suggest).
COSTLY = {('narration', 'dialogue'), ('narration', 'witness'), ('camera', 'oner'), ('hook_len', 'held')}
COLS = ['date', 'video', 'type'] + list(D.keys()) + ['dur', 'stayed', 'avg_viewed', 'note']


# ---------------------------------------------------------------- log I/O
def read_log(path):
    rows = []
    if not os.path.exists(path):
        return rows
    header = None
    for line in open(path, encoding='utf-8'):
        s = line.strip()
        if not s.startswith('|'):
            continue
        c = [x.strip() for x in s.strip('|').split('|')]
        if header is None:
            if 'video' in [x.lower() for x in c]:
                header = [x.lower() for x in c]
            continue
        if set(''.join(c)) <= set('-: '):
            continue
        r = dict(zip(header, c))
        for k in ('stayed', 'avg_viewed'):
            try:
                r[k] = float(str(r.get(k, '')).rstrip('%'))
            except ValueError:
                r[k] = None
        rows.append(r)
    return rows


def parse_kv(s):
    out = {}
    for part in s.split(','):
        if '=' in part:
            k, v = part.split('=', 1)
            out[k.strip()] = v.strip()
    return out


# ---------------------------------------------------------------- rules
def check(profile, rows, vtype=None):
    """Return a list of (level, message). level in PASS/WARN/FAIL."""
    msgs = []
    for k, v in profile.items():
        if k in D and v not in D[k][2]:
            msgs.append(('FAIL', f'{k}={v} is not a known option (see --list)'))
    if vtype:
        for k in D:
            v = profile.get(k)
            if v in D[k][2] and vtype not in D[k][2][v][1]:
                msgs.append(('WARN', f'{k}={v} is not a usual fit for a "{vtype}" video'))
    missing = [k for k in MAJOR if k not in profile]
    if missing:
        msgs.append(('WARN', 'not chosen yet: ' + ', '.join(missing)))
    for (ak, av), (bk, bset) in REQUIRES:
        if profile.get(ak) == av and profile.get(bk) and profile.get(bk) not in bset:
            msgs.append(('FAIL', f'{ak}={av} needs {bk} in {{{", ".join(sorted(bset))}}} (has {profile.get(bk)})'))
    for k, n in NO_REPEAT_LAST.items():
        if profile.get(k) and any(r.get(k) == profile[k] for r in rows[-n:]):
            msgs.append(('FAIL', f'{k}={profile[k]} was used in the last {n} video(s)'))
    for k, (cap, win) in CAP.items():
        if profile.get(k):
            used = sum(1 for r in rows[-win:] if r.get(k) == profile[k])
            if used >= cap:
                msgs.append(('FAIL', f'{k}={profile[k]} already {used}× in the last {win} (cap {cap})'))
    if profile.get('series') and len(rows) >= 2 and all(r.get('series') == profile['series'] for r in rows[-2:]):
        msgs.append(('FAIL', f'series={profile["series"]} would be 3 in a row'))
    pair = (profile.get('opener'), profile.get('structure'))
    if all(pair) and any((r.get('opener'), r.get('structure')) == pair for r in rows[-10:]):
        msgs.append(('FAIL', f'the opener + structure pair {pair[0]} + {pair[1]} was used in the last 10'))
    # distance: how many major dimensions differ from each recent video
    for i, r in enumerate(reversed(rows[-3:])):
        known = [k for k in MAJOR if profile.get(k) and r.get(k) and r.get(k) not in ('', '–', '?')]
        if len(known) < 6:
            continue
        diff = sum(1 for k in known if profile[k] != r[k])
        need = 8 if i == 0 else 6
        scaled = need * len(known) / len(MAJOR)
        lvl = 'PASS' if diff >= scaled else 'FAIL'
        msgs.append((lvl, f'differs from "{r.get("video")}" on {diff}/{len(known)} major dimensions (need ≥ {scaled:.0f})'))
    if not any(m[0] == 'FAIL' for m in msgs):
        msgs.append(('PASS', 'variation rules met — now keep the fixed contracts (SKILL.md §2) and score the script'))
    return msgs


def suggest(vtype, rows, seed, fixed):
    prof = dict(fixed)
    alts = {}
    order = ['series', 'opener', 'structure', 'narration', 'through_line', 'participation', 'hook_len', 'camera', 'rhythm',
             'rehook', 'rehook_slot', 'colour', 'payoff', 'loop', 'length']
    for k in order:
        opts = D[k][2]
        scored = []
        for oid, (label, types) in opts.items():
            if vtype not in types:
                continue
            trial = dict(prof)
            trial[k] = oid
            fails = [m for m in check({kk: vv for kk, vv in trial.items() if kk in D}, rows, None) if m[0] == 'FAIL'
                     and not m[1].startswith('differs') and 'not chosen' not in m[1]]
            # only count fails that involve this dimension or a REQUIRES pair already decided
            if fails:
                continue
            last = next((len(rows) - i for i, r in enumerate(rows) if r.get(k) == oid), None)
            since = (len(rows) - last) if last is not None else 99
            measured = [r['stayed'] for r in rows if r.get(k) == oid and r.get('stayed') is not None]
            perf = (sum(measured) / len(measured) - 62.0) if len(measured) >= 3 else 0.0   # 2026-12-24: one or two videos cannot rank an option
            jitter = int(hashlib.md5(f'{seed}:{k}:{oid}'.encode()).hexdigest(), 16) % 100 / 100.0
            score = (min(since, 3) + perf * 0.4 + jitter * 0.8
                     + (HABIT_BONUS if (k, oid) in PROVEN else 0.0) - (1.2 if (k, oid) in COSTLY else 0.0))
            scored.append((score, oid))
        if k in fixed:
            continue
        if not scored:
            prof[k] = '?'
            continue
        scored.sort(reverse=True)
        prof[k] = scored[0][1]
        alts[k] = [o for _, o in scored[1:3]]
    return prof, alts


def timing(structure, dur, hook_len='standard', slot='mid'):
    for what, v, known in (('hook length', hook_len, HOOK_CUT), ('re-hook slot', slot, SLOT), ('structure', structure, D['structure'][2])):
        if v not in known:    # 2026-12-24: a misspelt one used to get the standard times without a word
            sys.exit(f'"{v}" is not a {what}. Use one of: ' + ', '.join(known))
    a0, a1 = TURN_AT          # the same band for every structure (see TURN_AT)
    h0, h1 = HOOK_CUT.get(hook_len, (2.0, 2.8))
    s0, s1 = SLOT.get(slot, (0.45, 0.52))
    fi0 = max(8.5, 0.22 * dur)
    fi1 = max(fi0 + 2.0, min(0.32 * dur, s0 * dur - 1.5))
    lines = [
        f'(score the opening: python tools/hook_scorecard.py --script <txt> --plan docs/<video>/hook_plan.json, bar 85;\n'
        f' write "hook_len": "{hook_len}" in that plan, so the first-cut row is scored against THIS hook length)',
        f'Timing map — {structure}, {dur:.0f} s, hook {hook_len}, re-hook {slot}',
        f'  0.0 s        frame 0: the subject of line 1, already in motion; the question on screen (7 words at most, not line 1 again); the voice alone, first word by 0.2 s (0.3 at most)',
        f'  ≤ 2.0 s      a gap word is heard (or the question is already on screen); a visible EVENT at ~1.0 s (not just a zoom)',
        f'  {h0:.1f}–{h1:.1f} s    first cut: SAME subject, closer or escalated (never a new stranger/place) — line 2 widens the question',
        f'  3.0–7.0 s    FIRST PROOF on screen by ~5 s (≤ 7 s): a ledger, a verse card, a crossed-out date — never set-up (2026-12-16)',
        f'  ≤ 8 s        never answer the hook here; tease it',
        f'  {fi0:4.1f}–{fi1:4.1f} s second instalment: one concrete new fact/picture (the "small second hook")',
        f'  {s0 * dur:4.1f}–{s1 * dur:4.1f} s re-hook (reframe: new number / witness / reversal / reveal)',
        f'  {a0 * dur:4.1f}–{a1 * dur:4.1f} s THE TURN (60 to 75 %, a planning default for every structure): the step that changes the story (the answer itself is the LAST line)',
        f'  {a1 * dur:4.1f}–{dur - 2:4.1f} s the last small answers and the last proof; then the ANSWER as the last line (10 words or fewer, what IS)',
        f'  {dur - 1.5:4.1f}–{dur:4.1f} s payoff = the LAST line; cut 0.3–0.6 s after it, camera still moving; loop into frame 0',
    ]
    return '\n'.join(lines)


def self_test():
    n = [0, 0]

    def ok(c, what):
        n[0 if c else 1] += 1
        print(('  ok    ' if c else '  WRONG ') + what)

    def refused(*args, **kw):
        try:
            timing(*args, **kw)
        except SystemExit as e:
            return 'is not a' in str(e)
        return False
    st = next(iter(D['structure'][2]))
    ok(all(f'{HOOK_CUT[h][0]:.1f}–{HOOK_CUT[h][1]:.1f} s    first cut' in timing(st, 45, h) for h in HOOK_CUT), 'each hook length prints its own first-cut times')
    ok(refused(st, 45, 'snapp'), 'a misspelt hook length is refused, not timed as standard')
    ok(refused(st, 45, 'snap', 'midd'), 'a misspelt re-hook slot is refused')
    ok(refused('mystery-boxx', 45), 'a misspelt structure is refused')
    ok(set(D['hook_len'][2]) == set(HOOK_CUT) and set(D['rehook_slot'][2]) == set(SLOT), 'every length and slot that can be chosen has times')
    ok(any(l == 'FAIL' and 'not a known option' in m for l, m in check({'hook_len': 'snapp'}, [])), '--check fails an unknown option')
    r = {'opener': 'cold-open', 'structure': st}
    ok(any(l == 'FAIL' and 'pair' in m for l, m in check(dict(r), [dict(r)])), '--check fails the same opener and structure pair twice')
    ok(f'"hook_len": "held"' in timing(st, 45, 'held'), 'the timing map tells the maker to write the length into the hook plan')
    print(f"VARIATION PLAN SELF-TEST: {'PASS' if not n[1] else 'FAIL'}  {n[0]} checks passed, {n[1]} failed")
    return 1 if n[1] else 0


def main():
    if '--self-test' in sys.argv:
        sys.exit(self_test())
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--type', choices=TYPES)
    ap.add_argument('--suggest', action='store_true')
    ap.add_argument('--fix', default='', help='keep these choices when suggesting: "opener=pov,series=hard-question"')
    ap.add_argument('--check', metavar='PROFILE')
    ap.add_argument('--timing', action='store_true')
    ap.add_argument('--structure')
    ap.add_argument('--hook-len', default='standard')
    ap.add_argument('--rehook-slot', default='mid')
    ap.add_argument('--dur', type=float, default=45.0)
    ap.add_argument('--add', metavar='ROW')
    ap.add_argument('--show', action='store_true')
    ap.add_argument('--list', action='store_true')
    ap.add_argument('--seed', default='next')
    ap.add_argument('--log', default=LOG)
    a = ap.parse_args()
    rows = read_log(a.log)

    if a.list:
        for k, (name, major, opts) in D.items():
            print(f'{k} — {name}{"  [major]" if major else ""}')
            for oid, (label, _) in opts.items():
                print(f'   {oid:22} {label}')
        return
    if a.show:
        for r in rows:
            print(f"{r.get('date', ''):11} {r.get('video', '')[:34]:34} " + ' '.join(f"{k}={r.get(k, '')}" for k in MAJOR)
                  + f"  stayed={r.get('stayed')}")
        return
    if a.timing:
        print(timing(a.structure or 'mystery-box', a.dur, a.hook_len, a.rehook_slot))
        return
    if a.add:
        r = parse_kv(a.add)
        bad = [f'{k}={v}' for k, v in r.items() if k in D and v not in D[k][2]]
        if bad:
            sys.exit('unknown options: ' + ', '.join(bad))
        if not os.path.exists(a.log):
            sys.exit(f'log not found: {a.log}')
        with open(a.log, 'a', encoding='utf-8') as fh:
            fh.write('| ' + ' | '.join(str(r.get(c, '–')) for c in COLS) + ' |\n')
        print(f'added "{r.get("video")}" to {a.log}')
        return
    if a.check:
        prof = parse_kv(a.check)
        msgs = check(prof, rows, a.type)
        for lvl, m in msgs:
            print(f'  [{lvl}] {m}')
        sys.exit(1 if any(l == 'FAIL' for l, _ in msgs) else 0)
    if a.suggest:
        if not a.type:
            sys.exit('--suggest needs --type')
        prof, alts = suggest(a.type, rows, a.seed, parse_kv(a.fix))
        print(f'Suggested profile for the next "{a.type}" video (log: {len(rows)} videos; last: '
              f'{rows[-1].get("video") if rows else "none"}):\n')
        for k in D:
            v = prof.get(k, '?')
            label = D[k][2].get(v, ('?',))[0]
            alt = ', '.join(alts.get(k, []))
            print(f'  {k:14} {v:20} {label}' + (f'\n  {"":14} {"":20} alternatives: {alt}' if alt else ''))
        print('\nChecks:')
        for lvl, m in check({k: v for k, v in prof.items() if v != '?'}, rows, a.type):
            print(f'  [{lvl}] {m}')
        print('\n' + timing(prof.get('structure', 'mystery-box'), a.dur, prof.get('hook_len', 'standard'),
                            prof.get('rehook_slot', 'mid')))
        print('\nThe profile serves the SCRIPT, never the other way round: swap any choice the story does not want, then '
              're-run --check. Fill the opener with swipe-stopper (pick_opener.py) if it disagrees.')
        print('Command line for --check:\n  --check "' + ','.join(f'{k}={v}' for k, v in prof.items() if v != '?') + '"')
        return
    ap.print_help()


if __name__ == '__main__':
    main()
