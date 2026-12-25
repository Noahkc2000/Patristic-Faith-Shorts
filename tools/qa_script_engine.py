#!/usr/bin/env python3
"""SELF-TEST of the script engine's round-two tools (Ultra T27).   python tools/qa_script_engine.py
Planted cases: a reader who got it and one who did not; a board with every fault; a made-up curve with one costly
sentence; the two curve-backed rules of qa_script.py (S18, S19) on scripts written to trip them and to pass them."""
import json, os, subprocess, sys, tempfile

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
passed, failed = 0, []
def ok(c, what):
    global passed
    if c: passed += 1
    else: failed.append(what)
def run(args):
    p = subprocess.run([sys.executable] + args, capture_output=True, cwd=ROOT, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
    return p.returncode, ((p.stdout or b'').decode('utf-8', 'replace') + (p.stderr or b'').decode('utf-8', 'replace')).replace('\r', '')
T = tempfile.mkdtemp()
def put(name, obj):
    p = os.path.join(T, name)
    open(p, 'w', encoding='utf-8').write(obj if isinstance(obj, str) else json.dumps(obj, ensure_ascii=False))
    return p

# ---- 1. the cold reader ---------------------------------------------------------------------------------------------
SCRIPT = 'Why did the baker close his shop? The flour was gone. A storm had sunk the grain ship. So he baked nothing. He gave his last loaf to a widow.'
sp = put('s.txt', SCRIPT)
rc, out = run(['tools/cold_reader.py', 'template', sp]); tpl = json.loads(out)
ok(rc == 0 and len(tpl['steps']) == 5 and tpl['hook_question'].startswith('Why did the baker'), 'the template has one step a sentence and the first line as the hook question')
rc, out = run(['tools/cold_reader.py', 'prompt', sp])
ok('exactly once' in out and '[ 0.1 s]' in out and '"would_stop_at"' in out and out.count('\n[') == 5, 'the prompt gives every sentence its time and asks for the JSON')
intent = put('i.json', {'message': 'He closed because he had no flour, and still gave away his last loaf.', 'message_ideas': [['flour', 'grain'], ['gave', 'give', 'last loaf']],
                        'hook_answer_ideas': [['flour', 'grain']], 'steps': [{'id': 'flour', 'says': 'The flour was gone.', 'why_ideas': [['storm', 'ship', 'sunk']]}],
                        'open_questions': [['widow']], 'known_terms': ['loaf']})
good = put('g.json', {'message': 'The baker shut because the flour ran out, yet he gave his last loaf away.', 'hook_answer': 'There was no flour.', 'steps': [{'what': 'the flour was gone', 'why': 'a storm sank the ship'}],
                      'questions': ['Who was the widow?'], 'lost_at': [], 'terms': ['loaf'], 'would_stop_at': '', 'felt': 'warm'})
rc, out = run(['tools/cold_reader.py', 'score', intent, good]); ok(rc == 0 and 'COLD READER: PASS' in out and 'score 100' in out, 'a reader who got it passes at 100 (an allowed open question and a known term cost nothing)')
def variant(**kw):
    b = json.load(open(good, encoding='utf-8')); b.update(kw); return put('v.json', b)
rc, out = run(['tools/cold_reader.py', 'score', intent, variant(message='The baker was lazy.')]); ok(rc == 1 and 'FAIL  MESSAGE' in out, 'a wrong message fails')
rc, out = run(['tools/cold_reader.py', 'score', intent, variant(message='He closed up but gave a loaf away.')]); ok('MESSAGE' in out and 'would not SAY it' in out, 'an idea missing from the one sentence but present elsewhere is a warning that says so')
rc, out = run(['tools/cold_reader.py', 'score', intent, variant(hook_answer='I could not tell')]); ok(rc == 1 and 'FAIL  ANSWER' in out, 'a reader who cannot say the answer fails')
rc, out = run(['tools/cold_reader.py', 'score', intent, variant(steps=[{'what': 'the flour was gone', 'why': 'no reason given'}])]); ok(rc == 1 and 'FAIL  WHY' in out, 'a reader who cannot say a why fails')
rc, out = run(['tools/cold_reader.py', 'score', intent, variant(lost_at=['So he baked nothing.'])]); ok(rc == 1 and 'FAIL  LOST' in out, 'a line where the reader was lost fails')
rc, out = run(['tools/cold_reader.py', 'score', intent, variant(questions=['Why did nobody else sell flour?'])]); ok(rc == 0 and 'WARN  QUESTION' in out, 'an unintended question is a warning, not a failure')
rc, out = run(['tools/cold_reader.py', 'score', intent, variant(terms=['grain ship'], would_stop_at='So he baked nothing.')]); ok('WARN  TERM' in out and 'WARN  STOP' in out, 'an unknown word and a stopping point are warnings')
rc, out = run(['tools/cold_reader.py', 'score', intent, put('w.txt', 'Here is my answer:\n' + open(good, encoding='utf-8').read() + '\nthanks')]); ok(rc == 0, 'an answer with words round the JSON is still read')

# ---- 2. the picture board -------------------------------------------------------------------------------------------
def board(rows): return put('b.json', {'rows': rows})
R = lambda i, rung, pic, **k: {'i': i, 't': i * 3.0 - 3, 'line': k.pop('line', 'A line.'), 'rung': rung, 'picture': pic, 'on_screen': k.pop('on', ''), 'why_this': k.pop('why', 'because'), **k}
GOOD = [R(1, 'literal', 'the baker locks his door'), R(2, 'evidence', 'an empty flour ledger, the last row crossed out'), R(3, 'example', 'one wrecked grain ship on the rocks'),
        R(4, 'time', 'the shop shelf emptying day by day'), R(5, 'comparison', 'one loaf beside an empty table'), R(6, 'literal', 'he hands the loaf to a widow')]
rc, out = run(['tools/picture_board.py', 'check', board(GOOD)]); ok(rc == 0 and 'PICTURE BOARD: PASS' in out, 'a sound board passes')
def bad(mut):
    rows = json.loads(json.dumps(GOOD)); mut(rows); return run(['tools/picture_board.py', 'check', board(rows)])
rc, out = bad(lambda r: r[2].update(picture='')); ok(rc == 1 and 'PICTURE  row 3 has no picture' in out, 'a line with no picture fails')
rc, out = bad(lambda r: r[1].update(picture=' '.join(['word'] * 24))); ok(rc == 1 and 'ONE' in out, 'a picture that takes 24 words to say fails the one-second test')
rc, out = bad(lambda r: [x.update(rung='literal') for x in r]); ok(rc == 1 and 'LADDER' in out and 'LITERAL' in out, 'a board of literal pictures only fails twice (one rung; nothing but literal)')
rc, out = bad(lambda r: r[5].update(picture=r[4]['picture'])); ok(rc == 1 and 'SAME' in out, 'two neighbours with the same picture fail')
rc, out = bad(lambda r: r[5].update(same_as=5, picture='')); ok(rc == 0, 'a line that shares the picture before it is allowed when it says so')
rc, out = bad(lambda r: r[2].update(rung='symbol', holy_standin=True)); ok(rc == 1 and 'HOLY' in out, 'a symbol standing in for a holy person fails')
rc, out = bad(lambda r: r[2].update(rung='symbol')); ok('KNOWN' in out, 'a symbol not marked as known or explained is warned about')
rc, out = bad(lambda r: r[1].update(t=12.0)); ok('PROOF' in out, 'a first proof after 7 s is warned about')
rc, out = bad(lambda r: r[0].update(line='Then Peter went out.', picture='a door closing')); ok('NOUN' in out and 'Peter' in out, 'a named person missing from the picture is warned about')
rc, out = run(['tools/picture_board.py', 'template', sp]); ok(rc == 0 and len(json.loads(out)['rows']) == 5, 'the template has one row a sentence')
if os.path.exists(os.path.join(ROOT, 'docs/bury/animatic.json')):
    rc, out = run(['tools/picture_board.py', 'check', 'docs/bury/animatic.json']); ok('PICTURE BOARD:' in out and 'rungs:' in out, 'an animatic\'s shot list is read as a board')

# ---- 3. the script against a curve ----------------------------------------------------------------------------------
words, t = [], 0.1
for si, sent in enumerate(['One two three four five.', 'Six seven eight nine ten.', 'Aa bb cc dd ee.', 'Ff gg hh ii jj.', 'Kk ll mm nn oo.', 'Pp qq rr ss tt.', 'Uu vv ww xx yy.', 'Zz ab cd ef gh.']):
    for w in sent.split(): words.append({'word': w, 'start': round(t, 2), 'end': round(t + 0.7, 2)}); t += 0.8
wp = put('w_words.json', words)                                    # 8 sentences of 4 s each, 32 s
r, curve = 100.0, ['t,retention']
for sec in range(0, 33):
    curve.append(f'{sec},{r:.2f}')
    r *= (1 - (0.06 if sec < 7 else 0.03 if 16 <= sec < 20 else 0.008))   # the hook, then steady, with one costly stretch at 16-20 s (sentence 5)
cp = put('c.csv', '\n'.join(curve)); jp = os.path.join(T, 'o.json')
rc, out = run(['tools/script_curve.py', wp, cp, '--name', 'test', '--json', jp])
ok(rc == 0 and os.path.exists(jp), 'the curve tool runs')
if os.path.exists(jp):
    Rj = json.load(open(jp, encoding='utf-8')); rows = Rj['rows']
    ok(len(rows) == 8, 'eight sentences found from the word timings')
    ok(rows[0]['hook'] and rows[1]['hook'] and not rows[2]['hook'], 'the sentences inside the first 7 s are marked as the hook\'s')
    ok(rows[4]['x'] >= 1.4 and max(r_['x'] for i, r_ in enumerate(rows) if i >= 2 and i != 4) < 1.4, f'only the planted sentence is costly ({[r_["x"] for r_ in rows]})')
    ok(abs(rows[6]['rate'] - 0.8) < 0.1, f'a steady 0.8 % a second is read as 0.8 ({rows[6]["rate"]})')
    ok(0.5 < Rj['hold'] < 0.9, 'the share kept from the hook to the end is reported')
    rc, out = run(['tools/script_curve.py', '--pool', jp, jp]); ok('POOLED: 12 sentences' in out, 'pooling leaves the hook sentences out')

# a curve read in coarse steps: the same shape rounded to whole points must not claim a small difference as a finding
r, coarse = 100.0, ['t,retention']
for sec in range(0, 33):
    coarse.append(f'{sec},{round(r):d}'); r *= (1 - (0.06 if sec < 7 else 0.012 if 16 <= sec < 20 else 0.008))
jp2 = os.path.join(T, 'o2.json'); rc, out = run(['tools/script_curve.py', wp, put('c2.csv', '\n'.join(coarse)), '--name', 'coarse', '--json', jp2])
if os.path.exists(jp2):
    R2 = json.load(open(jp2, encoding='utf-8')); ok(R2['step'] >= 0.9, f"the curve's step is found ({R2['step']})")
    ok(not any(r_['mark'] == 'COSTLY' for r_ in R2['rows']), 'a difference smaller than the steps the graph was read in is never called COSTLY')
    ok('reading error' in out, 'the report says what the question mark means')
    # 2026-12-24: the real size of one step can be given when the file holds finer numbers than the graph could show
    jp3 = os.path.join(T, 'o3.json'); run(['tools/script_curve.py', wp, cp, '--name', 'step', '--step', '3', '--json', jp3]); R3 = json.load(open(jp3, encoding='utf-8'))
    ok(R3['step'] == 3 and R3['rows'][4]['mark'] == 'costly?' and rows[4]['mark'] == 'COSTLY', f"a planted loss is COSTLY on a fine curve and only costly? when one step is said to be 3 points ({rows[4]['mark']}, {R3['rows'][4]['mark']})")

# ---- 4. the two curve-backed rules of the script checker ------------------------------------------------------------
def score(text, extra=()):
    rc, out = run(['tools/qa_script.py', put('q.txt', text), '--christian', *extra]); return out
BASE = ('Why did Peter sink in the storm? He stepped out of the boat onto the waves. He walked toward Jesus across the black water. '
        'But the wind hit his face and he looked down. Then the sea took his feet. He cried out and a hand caught his wrist. '
        'Matthew says the hand came at once. The wind died as they climbed into the boat. The men in the boat fell on their knees. ')
out = score(BASE + 'Peter did sink. The hand was already there.'); ok('S18' in out, 'a short line that closes the opening question in its own words before the last line is warned about (S18)')
out = score(BASE + 'Nobody rowed. The hand was already there before Peter went under.'); ok('S18' not in out, 'the same echo in the LAST line is not warned about')
out = score(BASE.replace('Matthew says the hand came at once.', 'Did Peter sink for good?') + 'The hand was already there.'); ok('S18' not in out, 'a question is never taken for a closing line')
out = score(BASE.replace('Then the sea took his feet.', 'Jesus told a story.') + 'The hand was already there.'); ok('S19' in out, 'a short line that only announces a story in the middle is warned about (S19)')
out = score(BASE + 'The hand was already there.'); ok('S19' not in out and 'S18' not in out, 'a script with neither fault gets neither warning')
for name, want in (('joseph', lambda s: s == 100), ('forgive_marcus', lambda s: s < 85)):
    p = f'voiceover/scripts/{name}.txt'
    if os.path.exists(os.path.join(ROOT, p)):
        rc, out = run(['tools/qa_script.py', p, '--christian']); import re; m = re.search(r'SCRIPT SCORE: (\d+)', out)
        ok(bool(m) and want(int(m.group(1))), f'{name} scores as its real curve says ({m.group(1) if m else "?"})')

for f in failed: print('FAIL  ' + f)
print(f'SCRIPT ENGINE: {"FAIL" if failed else "PASS"}  {passed + len(failed)} checks, {len(failed)} failed')
sys.exit(1 if failed else 0)
