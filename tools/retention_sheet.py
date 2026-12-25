#!/usr/bin/env python3
"""RETENTION SHEET (Ultra T29): one video's real retention curve, second by second, beside what was SAID and what was
ON SCREEN, and one page that sums up every measured video.

  python tools/retention_sheet.py <video>            writes docs/<video>/retention_sheet.md  (+ .csv)
  python tools/retention_sheet.py --page             rebuilds docs/WHAT_HOLDS_OUR_VIEWERS.md from every docs/*/stats.json
  python tools/retention_sheet.py --strip <video>    prints the command that makes a strip of real frames
  python tools/retention_sheet.py --self-test        checks this tool on made-up curves
  python tools/retention_sheet.py --help             this text

It reads docs/<video>/stats.json (written by tools/yt_stats.py, or by hand):
  {"title", "name" (the word-timings name: src/data/<name>_words.json), "version", "uploaded", "measured",
   "stayed" (% stayed to watch, from Studio), "avg_viewed" (%), "views", "curve": "docs/<video>/retention_curve_<date>.csv",
   "script_md": "docs/<video>/script.md" (its shot table says what was PLANNED on screen), "shots": [{"t": seconds,
   "picture": "what is really on screen from here"}] (written by eye from the strip of real frames; used instead of the
   plan when present), "strip": a folder of one frame
   a second (optional: tools/retention_sheet.py --strip prints the command that makes it), "answer_at": seconds,
   "read_step": points (the size of one step of the graph, when the curve file holds finer numbers than the graph could show),
   "next_change": "the ONE change this video's sheet gives the next video", "notes"}

For every second: retention, the change, the change the video's own falling trend expects there, what is being said, the
shot that is on screen, and a mark. A curve read off a graph moves in STEPS (0.3 to 0.7 points on ours), so one second
alone proves nothing: a mark looks at the three seconds round it. COSTLY = those three seconds lost 1.5 times the trend
or more, and the extra loss is at least two steps of the curve; holds = 0.4 times or less, by at least one and a half steps. The sentence table comes from tools/script_curve.py and the verdict from
tools/diagnose_retention.py. A curve cannot tell words from pictures: read the mark beside BOTH columns."""
import csv, glob, json, math, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from script_curve import fit_end

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
R = lambda p: os.path.join(ROOT, p)

def run(args):
    p = subprocess.run([sys.executable] + args, capture_output=True, cwd=ROOT, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
    return ((p.stdout or b'').decode('utf-8', 'replace') + (p.stderr or b'').decode('utf-8', 'replace')).replace('\r', '')

def load_curve(path):
    pts = []
    for row in csv.reader(open(R(path), encoding='utf-8')):
        try: pts.append((float(row[0]), float(row[1])))
        except Exception: pass
    return sorted(pts)

def at(pts, t):
    if t <= pts[0][0]: return pts[0][1]
    for (a, va), (b, vb) in zip(pts, pts[1:]):
        if a <= t <= b: return va + (vb - va) * (t - a) / max(1e-9, b - a)
    return pts[-1][1]

def load_words(name):
    raw = json.load(open(R(f'src/data/{name}_words.json'), encoding='utf-8')); raw = raw if isinstance(raw, list) else raw.get('words', [])
    return [(w.get('word') or w.get('text') or '', float(w['start']), float(w['end'])) for w in raw if 'start' in w]

def norm(s): return re.sub(r'[^a-z0-9 ]', '', s.lower().replace('’', "'").replace("'", '')).split()

def shot_table(md_path, words):
    """rows of a script.md shot table (| n | time | line | picture | camera | text | ...) placed by their LINE in the real voice"""
    if not md_path or not os.path.exists(R(md_path)): return []
    W = [norm(w)[0] if norm(w) else '' for w, _, _ in words]; out = []; pos = 0
    for ln in open(R(md_path), encoding='utf-8'):
        c = [x.strip() for x in ln.strip().strip('|').split('|')]
        if len(c) < 4 or not re.fullmatch(r'\d+[a-z]?', c[0]) or not re.fullmatch(r'[\d.]+', c[1] or 'x'): continue
        key = norm(re.sub(r'\*', '', c[2]))[:4]; found = None
        for n in (4, 3, 2):
            k = key[:n]
            if len(k) < n: continue
            for i in range(pos, len(W) - n + 1):
                if W[i:i + n] == k: found = i; break
            if found is not None: break
        t = words[found][1] if found is not None else None
        if found is not None: pos = found + 1
        out.append({'n': c[0], 'planned': float(c[1]), 't': t, 'line': re.sub(r'\*', '', c[2]), 'picture': re.sub(r'\*', '', c[3]), 'camera': c[4] if len(c) > 4 else '', 'text': c[5] if len(c) > 5 else ''})
    return out

def fit_trend(pts, hook, dur):
    """C + A exp(-(t - hook) / tau) through the curve after the hook (the same idea as tools/script_curve.py)"""
    xs = [t for t, _ in pts if hook <= t <= dur]; ys = [v for t, v in pts if hook <= t <= dur]
    best = None
    for tau in [x * 2.0 for x in range(2, 60)]:
        e = [math.exp(-(x - hook) / tau) for x in xs]; n = len(xs); se = sum(e); see = sum(v * v for v in e); sy = sum(ys); sey = sum(a * b for a, b in zip(e, ys))
        den = n * see - se * se
        if abs(den) < 1e-9: continue
        A = (n * sey - se * sy) / den; C = (sy - A * se) / n
        if A <= 0: continue
        err = sum((C + A * a - b) ** 2 for a, b in zip(e, ys))
        if best is None or err < best[0]: best = (err, C, A, tau)
    if not best: return lambda t: at(pts, t)
    _, C, A, tau = best
    return lambda t: C + A * math.exp(-(t - hook) / tau)

WINDOWS = [('first 2 s', lambda d: (0, 2)), ('2 to 7 s', lambda d: (2, 7)), ('4 to 8 s', lambda d: (4, 8)), ('7 s to the end', lambda d: (7, d)),
           ('last 40 %', lambda d: (d * 0.6, d)), ('last 12 s', lambda d: (d - 12, d)), ('last 4 s', lambda d: (d - 4, d)), ('last 4 s without the final second', lambda d: (d - 4, d - 1)), ('final second', lambda d: (d - 1, d))]

def windows(pts, trend, dur, hook=7.0):
    """the same stretches of every curve, so two videos can be laid side by side. 'share' = the part of the people STILL WATCHING at the
    start of the window who are gone at its end: curves start at different heights, so points alone do not compare."""
    out = []
    for name, f in WINDOWS:
        a, b = f(dur)
        if a < 0 or b <= a or (name.startswith('last 12') and a < hook): continue
        v0, v1 = at(pts, a), at(pts, b); e = trend(a) - trend(b) if a >= hook else None
        out.append({'name': name, 'from': round(a, 1), 'to': round(b, 1), 'v0': round(v0, 1), 'v1': round(v1, 1), 'lost': round(v0 - v1, 1),
                    'share': round((v0 - v1) / v0 * 100, 1) if v0 else 0.0, 'exp': None if e is None else round(e, 1)})
    return out

def sheet(video):
    sp = R(f'docs/{video}/stats.json')
    if not os.path.exists(sp): print(f'no docs/{video}/stats.json: make it with tools/yt_stats.py manual {video} ...'); sys.exit(2)
    S = json.load(open(sp, encoding='utf-8'))
    if not S.get('curve'): print(f'docs/{video}/stats.json has no curve: add one with tools/yt_stats.py manual {video} --curve ... or --csv ...'); sys.exit(2)
    name = S.get('name', video)
    pts = load_curve(S['curve']); words = load_words(name); dur = min(pts[-1][0], words[-1][2] + 1.0); hook = 7.0
    real = bool(S.get('shots'))
    shots = ([{'n': str(i + 1), 't': float(x['t']), 'picture': x['picture'], 'text': x.get('text', ''), 'line': '', 'camera': ''} for i, x in enumerate(S['shots'])] if real
             else shot_table(S.get('script_md'), words)); trend = fit_trend(pts, hook, fit_end(pts, dur))
    jp = R(f'out/_sheet_{video}.json'); os.makedirs(R('out'), exist_ok=True)
    run(['tools/script_curve.py', f'src/data/{name}_words.json', S['curve'], '--name', video, '--json', jp] + (['--step', str(S['read_step'])] if S.get('read_step') else []))
    SC = json.load(open(jp, encoding='utf-8')) if os.path.exists(jp) else {'rows': [], 'hold': None}
    dx = ['tools/diagnose_retention.py', '--dur', f'{dur:.0f}', '--csv', S['curve'], '--words', f'src/data/{name}_words.json'] + (['--stayed', str(S['stayed'])] if S.get('stayed') is not None else ['--stayed', '65']) + (['--answer-at', str(S['answer_at'])] if S.get('answer_at') else [])
    diag = run(dx); verdicts = re.findall(r'^\d+\. (.+)$', diag, re.M)
    ds = sorted(set(round(abs(b[1] - a[1]), 2) for a, b in zip(pts, pts[1:]) if abs(b[1] - a[1]) > 0.05)); step = S.get('read_step') or (ds[0] if ds else 0.0)
    win = windows(pts, trend, dur)
    rows = []
    for sec in range(0, int(dur)):
        v0, v1 = at(pts, sec), at(pts, sec + 1); d = v1 - v0; exp = (trend(sec + 1) - trend(sec)) if sec >= hook else None
        a0, a1 = max(hook, sec - 1), min(dur, sec + 2); w3 = at(pts, a1) - at(pts, a0); e3 = trend(a1) - trend(a0)
        said = ' '.join(w for w, a, _ in words if sec <= a < sec + 1)
        sh = [s for s in shots if s['t'] is not None and sec <= s['t'] < sec + 1]
        cur = [s for s in shots if s['t'] is not None and s['t'] <= sec]; on = sh[0] if sh else None
        mark = ''
        if exp is not None and e3 < 0 and a1 - a0 >= 2:
            x = w3 / e3
            if x >= 1.5 and (e3 - w3) >= max(1.0, 2 * step): mark = f'COSTLY ({x:.1f}x)'
            elif x <= 0.4 and (w3 - e3) >= 1.5 * step: mark = 'holds'
        elif sec < hook: mark = 'hook'
        rows.append({'t': sec, 'ret': v0, 'd': d, 'exp': exp, 'said': said, 'new_shot': on, 'shot': (cur[-1] if cur else None), 'mark': mark})
    costly = [r for r in rows if r['mark'].startswith('COSTLY')]; holds = [r for r in rows if r['mark'] == 'holds']
    L = [f"# Retention sheet: {S.get('title', video)}", '',
         f"Version {S.get('version', '?')} · uploaded {S.get('uploaded', '?')} · numbers read {S.get('measured', '?')} · {dur:.0f} s", '',
         '| Stayed to watch | Average viewed | Views | Kept from 7 s to the end | Start of the curve |', '|---|---|---|---|---|',
         f"| {S.get('stayed', '?')} % | {S.get('avg_viewed', '?')} % | {S.get('views', '?')} | {'?' if SC.get('hold') is None else str(round(SC['hold'] * 100)) + ' %'} | {pts[0][1]:.0f} % |", '']
    if S.get('notes'): L += [S['notes'], '']
    L += ['## 1. The verdict (tools/diagnose_retention.py)', ''] + [f'- {v}' for v in verdicts] + ['']
    L += ['### The same stretches as in every other video', '', 'Lost = points. Share = the part of the people still watching at the start of the stretch who are gone at its end (this is the number to compare between videos). Trend = what this video\'s own falling trend, fitted to its curve after 7 s (a sudden fall in the final second is left out of the fit), would lose there.', '',
          '| Stretch | Watching | Lost | Share | Trend |', '|---|---|---|---|---|']
    for w in win: L.append(f"| {w['name']} ({w['from']:g} to {w['to']:g} s) | {w['v0']:.0f} % to {w['v1']:.0f} % | {w['lost']:.1f} | {w['share']:.1f} % | {'' if w['exp'] is None else format(w['exp'], '.1f')} |")
    L += ['']
    L += ['## 2. Sentence by sentence (tools/script_curve.py)', '', 'Loss against what the video\'s own falling trend expects at that moment: 1.0 = as expected, 1.4 or more = COSTLY, 0.6 or less = holds.', '',
          '| # | From | Sentence | Lost | Against the trend | |', '|---|---|---|---|---|---|']
    for r in SC.get('rows', []):
        m = r.get('mark', '')
        L.append(f"| {r['i']} | {r['t0']:.1f} s | {r['s']} | {r['lost_pct']:.1f} % | {'' if r.get('hook') else str(r['x']) + 'x'} | {m} |")
    L += ['', '## 3. Second by second', '', ('A new shot is written in the second it starts (written by eye from the strip of real frames); `"` means the same shot is still on screen.' if real else 'A new shot is written in the second it starts (from the shot table in the script file, placed by its line in the real voice: the PLAN, which the finished video may not match); `"` means the same shot is still on screen.'), '']
    if S.get('strip_image'): L += [f"One frame a second, in rows of ten: ![strip]({os.path.basename(S['strip_image'])})", '']
    L += ['| Second | Watching | Change | Trend expects | Said | On screen | |', '|---|---|---|---|---|---|---|']
    for r in rows:
        on = (f"**shot {r['new_shot']['n']}:** {r['new_shot']['picture']}" + (f" · text: {r['new_shot']['text']}" if r['new_shot']['text'] not in ('', '—', '-') else '')) if r['new_shot'] else ('"' if r['shot'] else '')
        L.append(f"| {r['t']} | {r['ret']:.0f} % | {r['d']:+.1f} | {'' if r['exp'] is None else format(r['exp'], '+.1f')} | {r['said']} | {on} | {r['mark']} |")
    L += ['', '## 4. What the sheet shows', '']
    def runs_of(rs):
        out, cur = [], []
        for r in rs:
            if cur and r['t'] == cur[-1]['t'] + 1: cur.append(r)
            else:
                if cur: out.append(cur)
                cur = [r]
        if cur: out.append(cur)
        return out
    L.append(f'This curve moves in steps of {step:.1f} points, so marks look at three seconds at a time.'); L.append('')
    for g in runs_of(costly):
        sh = g[0]['shot']; d = at(pts, g[-1]['t'] + 1) - at(pts, g[0]['t']); e = trend(g[-1]['t'] + 1) - trend(g[0]['t'])
        L.append(f"- **{g[0]['t']} to {g[-1]['t'] + 1} s, COSTLY** ({d:+.1f} points where {e:+.1f} was expected): said \"{' '.join(x['said'] for x in g)[:150]}\"" + (f"; on screen shot {sh['n']}: {sh['picture'][:140]}" if sh else ''))
    if not costly: L.append('- No stretch after the hook lost clearly more than the trend expects.')
    if holds:
        for g in sorted(runs_of(holds), key=lambda g: -len(g))[:4]:
            sh = g[0]['shot']; L.append(f"- **{g[0]['t']} to {g[-1]['t'] + 1} s, holds**: said \"{' '.join(x['said'] for x in g)[:120]}\"" + (f"; on screen shot {sh['n']}: {sh['picture'][:120]}" if sh else ''))
    L += ['', '## 5. The one change for the next video', '', S.get('next_change') or '**NOT WRITTEN YET.** Read sections 2 to 4 and write ONE change into `next_change` in stats.json.', '']
    L += ['## 6. How to read this, and what it cannot say', '',
          '- The curve counts only people who stayed past the first swipe. "Stayed to watch" is a separate number.',
          '- A viewer who leaves at 14 s decided a second or two earlier. Read each mark together with the second before it.',
          '- The curve cannot tell words from pictures. A costly second may be a weak line, a weak shot, or a cut.',
          ('- "On screen" was written by eye from one real frame a second. A change between two of those frames is placed to the nearest second.' if real else '- "On screen" is the PLAN from the script file; the finished video may differ. Make a strip of real frames (`--strip`) and write `shots` into stats.json.'),
          f'- This curve was read in steps of {step:.1f} points. A sentence marked with a ? in section 2 is inside that reading error.',
          '- One video is one video. A rule changes after three videos agree.', '']
    open(R(f'docs/{video}/retention_sheet.md'), 'w', encoding='utf-8').write('\n'.join(L))
    with open(R(f'docs/{video}/retention_sheet.csv'), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f); w.writerow(['second', 'watching_pct', 'change', 'trend_expects', 'said', 'shot', 'on_screen', 'mark'])
        for r in rows: w.writerow([r['t'], round(r['ret'], 1), round(r['d'], 2), '' if r['exp'] is None else round(r['exp'], 2), r['said'], r['shot']['n'] if r['shot'] else '', r['shot']['picture'] if r['shot'] else '', r['mark']])
    S['_sheet'] = {'dur': round(dur, 1), 'hold': SC.get('hold'), 'verdicts': verdicts, 'costly_seconds': [r['t'] for r in costly],
                   'step': step, 'windows': win, 'costly_lines': [r['s'] for r in SC.get('rows', []) if r.get('mark') == 'COSTLY'], 'holding_lines': [r['s'] for r in SC.get('rows', []) if r.get('mark') == 'holds']}
    json.dump(S, open(sp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f"RETENTION SHEET · {video} · {len(rows)} seconds · {len(shots)} shots placed ({sum(1 for s in shots if s['t'] is None)} not found in the voice) · {len(costly)} costly second(s), {len(holds)} that hold")
    for v in verdicts: print('  verdict: ' + v)
    for g in runs_of(costly): print(f"  COSTLY {g[0]['t']:>2} to {g[-1]['t'] + 1} s  \"{' '.join(x['said'] for x in g)[:90]}\"")
    print('  one change: ' + (S.get('next_change') or 'NOT WRITTEN YET')[:160]); print(f'  written: docs/{video}/retention_sheet.md')

def page_lines(V, rules_text=''):
    V = list(V); V.sort(key=lambda s: str(s.get('uploaded', '')))
    L = ['# What holds our viewers', '', 'Made by `python tools/retention_sheet.py --page` from every `docs/<video>/stats.json`. Do not edit by hand: add a video\'s numbers with `tools/yt_stats.py`, run its sheet, then run this again.', '',
         '## 1. Every measured video', '', '| Uploaded | Video | Stayed to watch | Average viewed | Kept from 7 s to the end | Verdict | Sheet |', '|---|---|---|---|---|---|---|']
    for S in V:
        sh = S.get('_sheet') or {}
        L.append(f"| {S.get('uploaded', '?')} | {S.get('title', S['_video'])} | {'' if S.get('stayed') is None else str(S['stayed']) + ' %'} | {'' if S.get('avg_viewed') is None else str(S['avg_viewed']) + ' %'} | {'' if sh.get('hold') is None else str(round(sh['hold'] * 100)) + ' %'} | {(sh.get('verdicts') or ['no curve yet'])[0][:60]} | {'[sheet](' + S['_video'] + '/retention_sheet.md)' if sh else 'numbers only'} |")
    full = [S for S in V if S.get('_sheet')]
    L += ['', f'{len(V)} videos have numbers; {len(full)} have a curve. A rule needs three videos that agree.']
    # 2026-12-21: the OPENING of every measured video beside its number (stats.json "opening": device, question, gap word,
    # and the world motion tools/qa_event.py measured). So a pattern can be SEEN when there are enough videos, and not guessed.
    ops = [S for S in V if S.get('opening')]
    if ops:
        L += ['', '## 1b. The opening of each video, beside its number', '',
              'World motion = the share of the frame anything in the WORLD moved through, camera and words taken out (`tools/qa_event.py`). It is a record, not a rule.', '',
              '| Video | Stayed to watch | Device | On screen at frame 0 | Gap word heard at | World motion by 1 s | by 2 s |', '|---|---|---|---|---|---|---|']
        for S in sorted(ops, key=lambda s: -(s.get('stayed') or 0)):
            o = S['opening']
            L.append(f"| {S.get('title', S['_video'])} | {'' if S.get('stayed') is None else str(S['stayed']) + ' %'} | {o.get('device', '')} | {o.get('on_screen', '')} | {o.get('gap_word', '')} | {'' if o.get('e1') is None else str(o['e1']) + ' %'} | {'' if o.get('e2') is None else str(o['e2']) + ' %'} |")
    W = [S for S in full if S['_sheet'].get('windows')]
    if W:
        L += ['', '## 1c. The same stretches of every curve, side by side', '',
              'Each number is the share of the people STILL WATCHING at the start of that stretch who were gone at its end. Lower is better. It says where viewers left, never why.', '',
              '| Video | ' + ' | '.join(n for n, _ in WINDOWS) + ' |', '|---|' + '---|' * len(WINDOWS)]
        for S in W:
            by = {w['name']: w for w in S['_sheet']['windows']}
            L.append(f"| {S.get('title', S['_video'])} | " + ' | '.join(f"{by[n]['share']:.1f} %" if n in by else '' for n, _ in WINDOWS) + ' |')
    L += ['', '## 2. Lines that cost us viewers', '']
    for S in full:
        for s in S['_sheet'].get('costly_lines', []): L.append(f"- {S.get('title', S['_video'])}: \"{s}\"")
    L += ['', '## 3. Lines that held', '']
    for S in full:
        for s in S['_sheet'].get('holding_lines', []): L.append(f"- {S.get('title', S['_video'])}: \"{s}\"")
    L += ['', '## 4. The change each video gave the next one', '']
    for S in V:
        if S.get('next_change'): L.append(f"- **{S.get('title', S['_video'])}:** {S['next_change']}")
    if rules_text: L += ['', rules_text.rstrip()]
    return L, len(V), len(full)

def page():
    V = []
    for sp in sorted(glob.glob(R('docs/*/stats.json'))):
        S = json.load(open(sp, encoding='utf-8')); S['_video'] = os.path.basename(os.path.dirname(sp)); V.append(S)
    rules = R('docs/what_holds_rules.md')
    L, nv, nf = page_lines(V, open(rules, encoding='utf-8').read() if os.path.exists(rules) else '')
    open(R('docs/WHAT_HOLDS_OUR_VIEWERS.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
    print(f'WHAT HOLDS OUR VIEWERS · {nv} videos with numbers, {nf} with a curve · written: docs/WHAT_HOLDS_OUR_VIEWERS.md')

def self_test():
    n = [0, 0]
    def ok(c, what):
        n[0 if c else 1] += 1; print(('  ok    ' if c else '  WRONG ') + what)
    steady = [(t, 100 * 0.99 ** t) for t in range(0, 41)]; T = fit_trend(steady, 7, 40); W = {w['name']: w for w in windows(steady, T, 40)}
    ok(len(W) == len(WINDOWS), f'every stretch is measured on a 40 s curve ({len(W)})')
    ok(abs(W['last 12 s']['share'] - (1 - 0.99 ** 12) * 100) < 0.1, f"a steady 1 % a second reads as {(1 - 0.99 ** 12) * 100:.1f} % over the last 12 s ({W['last 12 s']['share']})")
    ok(abs(W['last 12 s']['lost'] - W['last 12 s']['exp']) < 0.4, f"a steady curve loses what its own trend expects at the end ({W['last 12 s']['lost']} and {W['last 12 s']['exp']})")
    high = [(t, v * 1.6) for t, v in steady]; WH = {w['name']: w for w in windows(high, fit_trend(high, 7, 40), 40)}
    ok(abs(WH['4 to 8 s']['share'] - W['4 to 8 s']['share']) < 0.05 and WH['4 to 8 s']['lost'] > W['4 to 8 s']['lost'], 'a curve that starts higher has the same share and more points, so the share is the number to compare')
    cliff = [(t, v if t < 40 else v - 20) for t, v in steady]; WC = {w['name']: w for w in windows(cliff, fit_trend(cliff, 7, 40), 40)}
    ok(WC['final second']['share'] > 25 and WC['last 4 s without the final second']['share'] < 4, f"a fall in the final second is not blamed on the seconds before it ({WC['final second']['share']} and {WC['last 4 s without the final second']['share']})")
    ok(fit_end(cliff, 40) == 38 and fit_end(steady, 40) == 40, 'a cliff in the final second is left out of the trend; a plain ending is not')
    TC = fit_trend(cliff, 7, fit_end(cliff, 40)); ok(abs((TC(10) - TC(20)) - (steady[10][1] - steady[20][1])) < 0.3, 'so the cliff no longer bends the trend in the middle of the video')
    early = [(t, v if t < 30 else v - 8) for t, v in steady]; WE = {w['name']: w for w in windows(early, fit_trend(early, 7, 40), 40)}
    ok(WE['last 12 s']['share'] > W['last 12 s']['share'] + 5, f"a planted loss 10 s before the end shows in the last 12 s ({WE['last 12 s']['share']} against {W['last 12 s']['share']})")
    ok(not any(w['name'] == 'last 12 s' for w in windows(steady[:16], T, 15)), 'a 15 s curve has no "last 12 s": it would run into the hook')
    ok(all(w['exp'] is None for w in windows(steady, T, 40) if w['from'] < 7), 'no trend is claimed for the hook seconds')
    V = [{'title': 'A', '_video': 'a', 'uploaded': '2026-01-01', 'stayed': 60, '_sheet': {'windows': windows(steady, T, 40), 'verdicts': ['x']}}, {'title': 'B', '_video': 'b', 'uploaded': '2026-01-02', 'stayed': 61}]
    L, nv, nf = page_lines(V, '## 5. rules here'); txt = '\n'.join(L)
    ok(nv == 2 and nf == 1 and '## 1c.' in txt and '| B |' not in txt.split('## 1c.')[1].split('## 2.')[0], 'the page lays only the videos with a curve side by side')
    ok(txt.endswith('## 5. rules here'), 'the rules file is carried over word for word at the end')
    ok('## 1c.' not in '\n'.join(page_lines(V[1:], '')[0]), 'no curve on file: no side by side table')
    p = subprocess.run([sys.executable, os.path.abspath(__file__), '--help'], capture_output=True); ok(p.returncode == 0 and b'RETENTION SHEET' in p.stdout, '--help prints the help')
    p = subprocess.run([sys.executable, os.path.abspath(__file__), '--nonsense'], capture_output=True); ok(p.returncode == 2 and b'unknown option' in p.stdout, 'an unknown option is refused, not taken for a video name')
    print(f"RETENTION SHEET SELF-TEST: {'PASS' if not n[1] else 'FAIL'}  {n[0]} checks passed, {n[1]} failed"); return 1 if n[1] else 0

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(2)
    if a[0] in ('--help', '-h'): print(__doc__); sys.exit(0)
    if a[0] == '--self-test': sys.exit(self_test())
    if a[0].startswith('--') and a[0] not in ('--page', '--strip'): print(f'unknown option {a[0]}\n'); print(__doc__); sys.exit(2)
    if a[0] == '--page': page()
    elif a[0] == '--strip': print(f'npx remotion render <Comp> out/strip_{a[1] if len(a) > 1 else "video"} --sequence --image-format=jpeg --every-nth-frame=30 --scale=0.25 --gl=angle')
    else: sheet(a[0])
