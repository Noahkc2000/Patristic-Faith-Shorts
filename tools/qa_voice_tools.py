"""SELF-TEST of the narrator tools (Ultra T31): voice_sheet.py, take_picker.py, the pronunciation list.
    python tools/qa_voice_tools.py
Takes are built as word timings from a sheet (a clean read at the sheet's own pace), then one fault at a time is planted
and the picker must find it on the right line and nowhere else."""
import copy, json, os, re, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
PY = sys.executable
passed, fails = 0, []


def ok(c, what):
    global passed
    if c:
        passed += 1
    else:
        fails.append(what)


def run(*args):
    r = subprocess.run([PY, *args], capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
    return r.returncode, r.stdout + r.stderr


tmp = tempfile.mkdtemp(prefix='voiceqa_')
script = os.path.join(tmp, 'demo.txt')
LINES = ['A son asks to bury his father.', 'Jesus says, "Let the dead bury their own dead."', 'Heartless?', 'But Jews buried their dead fast... usually the same day.',
         'So why is he here with Jesus, not at a grave?', 'His father may still be alive.', 'That could take forty years in Nicaea.', 'He is not against fathers. He is against later.',
         'Others can bury the dead. Jesus sends you to wake them.']
open(script, 'w', encoding='utf-8').write('\n'.join(LINES) + '\n')
before = open(script, 'rb').read()
code, out = run('tools/voice_sheet.py', script, '--name', 'demo', '--out', tmp)
sheet_p = os.path.join(tmp, 'performance_sheet.json')
ok(code == 0 and os.path.exists(sheet_p), 'the sheet is written for a short script: ' + out[-200:])
sheet = json.load(open(sheet_p, encoding='utf-8'))
ok(open(script, 'rb').read() == before, 'the sheet never changes the script file')
L = sheet['lines']
ok(len(L) == len(LINES) and L[0]['role'] == 'hook' and L[-1]['role'] == 'payoff' and L[2]['role'] == 'beat', f"roles: first is the hook, last the payoff, a one-word line a beat ({[r['role'] for r in L]})")
ok(L[0]['lps'] > L[5]['lps'] > L[-1]['lps'] > L[2]['lps'], 'pace: the hook is the quickest, then an even line, then the payoff, a beat the slowest')
ok(all(1 <= len(r['stress']) <= 2 for r in L), 'every line has one or two stressed words, never more')
ok(L[4]['stress'] and 'not' in [w.lower() for w in L[4]['stress']] and L[-1]['stress'][-1].lower() in ('wake', 'them'), f"stress finds the contrast word and the last content word ({L[4]['stress']}, {L[-1]['stress']})")
ok(sheet['planned_pause_before'] == len(LINES) and sum(1 for r in L if r['planned_pause']) == 1 and L[-1]['gap_before'] >= 0.4, 'ONE planned pause, before the last line by default')
ok('...' in sheet['send_text'].split('\n')[-2][-4:], 'the planned pause is written into the text to send as an ellipsis before the last line')
ok(any('Nicaea' in w for w in L[6]['watch']), 'a word on the pronunciation watch list is named on its line')
code2, out2 = run('tools/voice_sheet.py', script, '--name', 'demo', '--out', tmp, '--pause-before', 'His father', '--tags')
s2 = json.load(open(sheet_p, encoding='utf-8'))
ok(code2 == 0 and s2['planned_pause_before'] == 6 and s2['send_text'].split('\n')[5].startswith('[pause]'), 'the planned pause can be moved, and written as a tag')
long_script = os.path.join(tmp, 'long.txt')
open(long_script, 'w', encoding='utf-8').write('\n'.join(LINES * 3))
code3, out3 = run('tools/voice_sheet.py', long_script, '--name', 'long', '--out', os.path.join(tmp, 'long'))
ok(code3 == 1 and 'over the 55 s limit' in out3, 'a script too long to read in 55 s is a fault')
run('tools/voice_sheet.py', script, '--name', 'demo', '--out', tmp)
sheet = json.load(open(sheet_p, encoding='utf-8')); L = sheet['lines']

# ---- calibration against three finished voiceovers
for name, f, real in (('joseph', 'voiceover/scripts/joseph.txt', 41.1), ('goliath', 'voiceover/scripts/goliath_voice.txt', 49.7)):
    if os.path.exists(f):
        d = os.path.join(tmp, name)
        run('tools/voice_sheet.py', f, '--name', name, '--out', d)
        est = json.load(open(os.path.join(d, 'performance_sheet.json'), encoding='utf-8'))['total_s']
        ok(abs(est - real) / real <= 0.08, f'{name}: the sheet says {est} s, the real voiceover is {real} s (within 8 %)')


def make_take(sheet, mutate=None):
    """a read exactly as the sheet asks: words spread by their letters inside each line, the sheet's gaps between lines"""
    words, t = [], 0.3
    for li, r in enumerate(sheet['lines']):
        t += r['gap_before']
        toks = r['line'].split()
        letters = [max(1, len(re.sub(r"[^a-z0-9']", '', w.lower()))) for w in toks]
        dur = sum(letters) / r['lps']
        for w, n in zip(toks, letters):
            d = dur * n / sum(letters)
            words.append({'word': w, 'start': round(t, 3), 'end': round(t + d * 0.92, 3), 'li': li})
            t += d
    if mutate:
        words = mutate(words)
    return [{k: v for k, v in w.items() if k != 'li'} for w in words]


def shift_from(words, i, dt):
    for w in words[i:]:
        w['start'] = round(w['start'] + dt, 3); w['end'] = round(w['end'] + dt, 3)
    return words


def rushed(li, k=1.7):
    def f(words):
        idx = [i for i, w in enumerate(words) if w['li'] == li]
        s0 = words[idx[0]]['start']; old = words[idx[-1]]['end'] - s0
        for i in idx:
            words[i]['start'] = round(s0 + (words[i]['start'] - s0) / k, 3); words[i]['end'] = round(s0 + (words[i]['end'] - s0) / k, 3)
        return shift_from(words, idx[-1] + 1, -(old - old / k))
    return f


def stall(li, after, gap=0.7):
    def f(words):
        idx = [i for i, w in enumerate(words) if w['li'] == li]
        return shift_from(words, idx[after] + 1, gap)
    return f


def drop_word(li, k):
    def f(words):
        idx = [i for i, w in enumerate(words) if w['li'] == li]
        del words[idx[k]]
        return words
    return f


def no_pause(words):
    i = next(i for i, w in enumerate(words) if w['li'] == len(L) - 1)
    return shift_from(words, i, -(words[i]['start'] - words[i - 1]['end'] - 0.05))


def stretched(li, k):
    def f(words):
        idx = [i for i, w in enumerate(words) if w['li'] == li]
        i = idx[k]; add = (words[i]['end'] - words[i]['start']) * 3.5
        words[i]['end'] = round(words[i]['end'] + add, 3)
        return shift_from(words, i + 1, add)
    return f


def pick(takes, names):
    paths = []
    for n, t in zip(names, takes):
        p = os.path.join(tmp, f'take_{n}_words.json'); json.dump(t, open(p, 'w', encoding='utf-8')); paths.append(p)
    out = os.path.join(tmp, 'takes_' + '_'.join(names) + '.md')
    code, txt = run('tools/take_picker.py', sheet_p, '--takes', *paths, '--names', *names, '--out', out)
    return code, txt, json.load(open(os.path.splitext(out)[0] + '.json', encoding='utf-8')), open(out, encoding='utf-8').read()


clean = make_take(sheet)
code, txt, js, md = pick([clean], ['clean'])
ok(code == 0 and js['unclean'] == [] and all(not l['flags'] for l in js['takes'][0]['lines']), 'a read exactly as the sheet asks has no flag at all: ' + txt[:160])
ok(js['takes'][0]['total'] >= 97, f"and scores near 100 ({js['takes'][0]['total']})")
code, txt, js, md = pick([make_take(sheet, rushed(4))], ['rush'])
fl = [l['flags'] for l in js['takes'][0]['lines']]
ok(code == 1 and 'RUSHED' in fl[4] and sum('RUSHED' in f for f in fl) == 1 and js['unclean'] == [5], f'a line read 1.7 x too fast is RUSHED, on that line only, and the verdict fails ({fl})')
code, txt, js, md = pick([make_take(sheet, rushed(4)), clean], ['rush', 'clean'])
ok(code == 0 and js['pick'][4] == 'clean', 'with a second, clean take the picker takes that line from it and passes')
code, txt, js, md = pick([make_take(sheet, stall(7, 1))], ['stall'])
fl = [l['flags'] for l in js['takes'][0]['lines']]
ok('STALL' in fl[7] and sum('STALL' in f for f in fl) == 1, f'a 0.7 s stop in the middle of a phrase is a STALL ({fl[7]})')
code, txt, js, md = pick([make_take(sheet, stall(3, 5, 0.5))], ['dots'])
ok('STALL' not in js['takes'][0]['lines'][3]['flags'], 'a half-second stop at an ellipsis the script wrote is not a stall')
code, txt, js, md = pick([make_take(sheet, drop_word(5, 3))], ['lost'])
ok('WORDS' in js['takes'][0]['lines'][5]['flags'] and 'not heard: still' in md, 'a word that was not said is named')
code, txt, js, md = pick([make_take(sheet, drop_word(6, 6))], ['nicaea'])
ok('WATCH WORD "Nicaea"' in md, 'a watch-list word that did not come back as written is called out by name')
code, txt, js, md = pick([make_take(sheet, no_pause)], ['nopause'])
ok('NO PAUSE' in js['takes'][0]['lines'][-1]['flags'] and js['unclean'] == [], 'a missing planned pause is flagged (and can be fixed by an edit, so the line still counts as clean)')
code, txt, js, md = pick([make_take(sheet, stretched(4, 4))], ['stretch'])
ok('GLITCH' in js['takes'][0]['lines'][4]['flags'], f"a word that lasts 4.5 x too long is a GLITCH ({js['takes'][0]['lines'][4]['flags']})")
a, b = make_take(sheet, rushed(1)), make_take(sheet, stall(7, 1))
code, txt, js, md = pick([a, b], ['a', 'b'])
ok(code == 0 and js['pick'][1] == 'b' and js['pick'][7] == 'a' and 'never stretch' in md.lower(), f"two takes with one bad line each: each line comes from the take that read it cleanly ({js['pick']})")
ok('NEVER time-stretch' in md and 'inside silence' in md, 'the splice rules are printed with every edit')

# ---- the pronunciation list
P = json.load(open('voiceover/pronunciations.json', encoding='utf-8'))
ok(P['words']['Nyssa']['proven'] and P['words']['Cyril']['proven'] and sum(1 for v in P['words'].values() if v['proven']) == 2, 'only the two respellings the owner has heard are marked proven')
src = open('voiceover/make_voiceover.py', encoding='utf-8').read()
ok('pronunciations.json' in src and 'v.get("proven")' in src, 'the voiceover tool sends only proven respellings')
ok(all(not v['proven'] and v['say'] for k, v in P['words'].items() if k not in ('Nyssa', 'Cyril')), 'every other word is a watch word with a guide for the ear')

for f in fails:
    print('FAIL  ' + f)
print(f'VOICE TOOLS: {"FAIL" if fails else "PASS"}  {passed + len(fails)} checks, {len(fails)} failed')
sys.exit(1 if fails else 0)
