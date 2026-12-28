#!/usr/bin/env python3
"""SCRIPT GATE (Ultra T27): the four aims and the clarity pass in ONE block, from the checks that already exist.

  python tools/script_gate.py <video> [--script voiceover/scripts/<video>.txt] [--answer "phrase that answers the hook"]

It looks in docs/<video>/ for what the script stage leaves behind and runs each check that has its file:
  the beat sheet        docs/<video>/beats.md                  -> tools/qa_story.py      (the story: links, stakes, four fields, rhythm, ending)
  the script            voiceover/scripts/<video>.txt          -> tools/qa_script.py     (structure, ending, pace)
  the claim ledger      docs/<video>/claims.md                 -> tools/qa_claims.py     (every claim sourced, worded as strongly as the evidence)
  the intent            docs/<video>/intent.json               \\
  the newest cold read  docs/<video>/cold_read_<n>.json        -> tools/cold_reader.py   (a stranger hears it once)
  the picture board     docs/<video>/board.json or animatic.json -> tools/picture_board.py (one picture a line)

Then it prints the block to show the owner, one line an aim, each with its evidence:
  1 THE VIEWER WORKS IT OUT     the cold reader said the message and the answer in their own words; no answer before 8 s
  2 ENTERTAINED                 structure score, a turn in the middle, a payoff that is the last line, pictures from 4 rungs
  3 EDUCATED, CLEARLY           every why said back by the cold reader; no line where they were lost; claims at 100
  4 THE OWNER'S PERSPECTIVE     cannot be measured: the block prints the message line for the owner to read
A missing file is printed as NOT DONE (never as a pass). Exit 1 when a check that ran has failed or a file is missing."""
import json
import glob, os, re, subprocess, sys

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)

def run(args):
    p = subprocess.run([sys.executable] + args, capture_output=True, cwd=ROOT, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
    return p.returncode, ((p.stdout or b'').decode('utf-8', 'replace') + (p.stderr or b'').decode('utf-8', 'replace')).replace('\r', '')

def last(pattern, out, default=''):
    m = re.findall(pattern, out, re.M); return m[-1] if m else default

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a or a[0].startswith('-'): print(__doc__); sys.exit(2)
    v = a[0]; opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    script = opt('--script', f'voiceover/scripts/{v}.txt'); d = f'docs/{v}'
    ex = lambda p: os.path.exists(os.path.join(ROOT, p))
    rows, bad = [], 0
    # the story (the beat sheet, skill christian-storytelling-master, 2026-12-22)
    if ex(f'{d}/beats.md'):
        rc, out = run(['tools/qa_story.py', v] + (['--script', script] if ex(script) else []))
        t_line = last(r'^STORY SCORE: .*$', out, out.strip().splitlines()[-1] if out.strip() else '?'); t_ok = rc == 0; bad += not t_ok
        t_codes = re.findall(r'^\s+(?:FAIL|WARN)\s+(\w+)', out, re.M)
    else:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import qa_story
        if qa_story.before_rule(v):                    # finished videos stay as they are; a NEW video needs its sheet, recorded or not
            t_line, t_ok, t_codes = 'no beat sheet: this voice was recorded before the story rule (2026-12-22), so none is asked for', 'older', []
        else: t_line, t_ok, t_codes = f'NOT DONE: no beat sheet at {d}/beats.md (python tools/qa_story.py --template {v})', None, []; bad += 1
    # structure
    if ex(script):
        rc, out = run(['tools/qa_script.py', script, '--christian'] + (['--answer', opt('--answer')] if opt('--answer') else []))
        s_line = last(r'^SCRIPT SCORE: .*$', out); s_score = int(last(r'SCRIPT SCORE: (\d+)', out, '0'))
        early = bool(re.search(r'^FAIL\s+S9', out, re.M)); turn = not re.search(r'^WARN\s+S10', out, re.M); ending = not re.search(r'^(FAIL|WARN)\s+S1[238]', out, re.M)
        warns = re.findall(r'^(?:FAIL|WARN)\s+(S\d+)', out, re.M)
        bad += s_score < 85
    else: s_line, s_score, early, turn, ending, warns = 'NOT DONE: no script at ' + script, None, None, None, None, []; bad += 1
    # claims
    if ex(f'{d}/claims.md') and ex(script):
        rc, out = run(['tools/qa_claims.py', script, f'{d}/claims.md']); c_line = last(r'^.*(?:CLAIMS|SCORE|RESULT).*$', out, out.strip().splitlines()[-1] if out.strip() else '?'); c_ok = rc == 0; bad += not c_ok
    else: c_line, c_ok = f'NOT DONE: no claim ledger at {d}/claims.md', None; bad += 1
    # cold reader
    reads = sorted(glob.glob(os.path.join(ROOT, d, 'cold_read_*.json')), key=lambda p: int(re.findall(r'(\d+)\.json$', p)[0]))
    if ex(f'{d}/intent.json') and reads:
        rc, out = run(['tools/cold_reader.py', 'score', f'{d}/intent.json', reads[-1], '--say']); r_line = last(r'^COLD READER: .*$', out); r_ok = rc == 0; bad += not r_ok
        r_msg = last(r"^the reader's message:\s+(.*)$", out); i_msg = last(r'^the intended message:\s+(.*)$', out)
        lost = re.findall(r'^FAIL\s+LOST\s+.*?: "(.*)"$', out, re.M); r_fail = re.findall(r'^FAIL\s+(\w+)', out, re.M)
    elif glob.glob(os.path.join(ROOT, d, 'clarity', 'answers_script_*.json')):     # 2026-12-28: the clarity score's listening strangers are the cold read
        r_line, r_ok, r_msg, i_msg, lost, r_fail = 'covered by the clarity score: its listening strangers are the cold read (see the clarity line)', None, '', '', [], []
    else: r_line, r_ok, r_msg, i_msg, lost, r_fail = f'NOT DONE: needs {d}/intent.json and a cold read ({d}/cold_read_1.json)', None, '', '', [], []; bad += 1
    # clarity score (2026-12-28, skill clarity-master): read from the result files tools/qa_clarity.py writes; never re-run here
    k_bits, k_bad = [], 0
    recorded = ex(f'src/data/{v}_words.json')          # a voice that is already recorded: the score is shown, not asked for
    for stage in ('script', 'plan'):
        rp = os.path.join(ROOT, d, 'clarity', f'result_{stage}.json')
        if os.path.exists(rp):
            try:
                kj = json.load(open(rp, encoding='utf-8'))
                k_bits.append(f"{stage} {kj.get('score')}/100 {kj.get('verdict', '')}" + (f" ({len(kj['gates'])} gate(s))" if kj.get('gates') else '') + (f", weakest: {kj.get('weakest')}" if kj.get('weakest') else ''))
                k_bad += (not kj.get('passed')) and not recorded
            except Exception:
                k_bits.append(f'{stage}: the result file could not be read'); k_bad += not recorded
        else:
            k_bits.append(f'{stage}: NOT DONE (python tools/qa_clarity.py {stage} {v})'); k_bad += not recorded
    k_line = ' · '.join(k_bits) + ('   (voice already recorded: shown, not asked for)' if recorded else '')
    bad += k_bad
    # pictures
    board = next((p for p in (f'{d}/board.json', f'{d}/animatic.json') if ex(p)), None)
    if board:
        rc, out = run(['tools/picture_board.py', 'check', board]); b_line = last(r'^PICTURE BOARD: .*$', out); b_ok = rc == 0; bad += not b_ok
    else: b_line, b_ok = f'NOT DONE: no picture board ({d}/board.json or {d}/animatic.json)', None; bad += 1

    yn = lambda x: 'yes' if x else ('NOT DONE' if x is None else 'NO')
    print(f'SCRIPT GATE · {v} · {script}')
    print(f'  story            {t_line}' + (f'   ({", ".join(t_codes)})' if t_codes else ''))
    print(f'  structure        {s_line}' + (f'   ({", ".join(warns)})' if warns else ''))
    print(f'  claims           {c_line}')
    print(f'  cold reader      {r_line}' + (f'   (read {len(reads)} of {len(reads)})' if reads else ''))
    print(f'  clarity score    {k_line}')
    print(f'  pictures         {b_line}')
    print()
    print('THE FOUR AIMS')
    print(f'  1 the viewer works it out      message said back by a stranger: {yn(None if r_ok is None else "MESSAGE" not in r_fail and "ANSWER" not in r_fail)} · no answer before 8 s: {yn(None if early is None else not early)}')
    print(f'  2 entertained                  structure {s_score if s_score is not None else "NOT DONE"}/100 · a turn in the middle: {yn(turn)} · nothing ending-shaped before the last line: {yn(ending)} · pictures: {yn(b_ok)} · the story (links, stakes, rhythm): {"older video, no sheet" if t_ok == "older" else yn(t_ok)}')
    print(f'  3 educated, clearly            every why said back: {yn(None if r_ok is None else "WHY" not in r_fail)} · lost nowhere: {yn(None if r_ok is None else not lost)} · claims: {yn(c_ok)}')
    print(f'  4 the owner\'s perspective      (for the owner to read) the message: {i_msg or "NOT DONE: write docs/" + v + "/intent.json"}')
    if r_msg: print(f'                                 what the stranger said:  {r_msg}')
    for l in lost: print(f'  CLARITY: the stranger lost the thread at "{l}"')
    print(f'SCRIPT GATE: {"PASS" if not bad else "NOT YET"}' + ('' if not bad else f'  ({bad} thing(s) failed or not done)'))
    sys.exit(1 if bad else 0)
