#!/usr/bin/env python3
"""SCRIPT AGAINST THE REAL CURVE (Ultra T27 / T29): which SENTENCES lost viewers?

  python tools/script_curve.py <words.json> <curve.csv> [--name joseph] [--hook 7] [--step 0.3] [--json out.json] [--md out.md]
  python tools/script_curve.py --pool <a.json> <b.json> ...      (several --json results: what do the losing lines share?)

words.json  the word timings of the voice that was uploaded (src/data/<name>_words.json)
curve.csv   "t,retention" one row a second, as typed from YouTube Studio (docs/<video>/retention_curve_<date>.csv)

For every sentence it gives the share of the viewers still watching at its first word who left before its last word,
as a RATE (percent a second), next to what the script checker counts in that sentence (picture words, abstract words,
length). The first seconds are the hook's business, not the script's, so they are shown but kept out of the sums
(--hook, default 7 s).

Viewers leave fastest at the start and ever more slowly after it, whatever is said (the ones who are left are the ones
who like it). So a sentence is not judged against one flat rate: a smooth falling TREND is fitted to the video's own
curve after the hook, and a sentence is "costly" when it loses 1.4 times what the trend expects at that moment or more,
and "holds" at 0.6 times or less.
The difference must also be two steps of the curve or more (--step = the real size of one step when the file holds finer
numbers than the graph could show; without it the smallest change in the file is used). Anything less gets a ?.

It is a magnifying glass, not a judge: a curve has one number a second, a viewer who leaves at 14.2 s decided a second
or two earlier, and two videos are not a law. Read the costly lines, look at what was on screen, and change ONE thing."""
import csv, json, os, re, subprocess, sys, tempfile

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__))

def load_words(p):
    w = json.load(open(p, encoding='utf-8'))
    w = w.get('words', w) if isinstance(w, dict) else w
    return [x for x in w if re.search(r'[A-Za-z0-9]', x.get('word', ''))]

def load_curve(p):
    pts = []
    for row in csv.reader(open(p, encoding='utf-8')):
        try: pts.append((float(row[0]), float(row[1])))
        except Exception: pass
    return sorted(pts)

def at(curve, t):
    if t <= curve[0][0]: return curve[0][1]
    if t >= curve[-1][0]: return curve[-1][1]
    for (a, ra), (b, rb) in zip(curve, curve[1:]):
        if a <= t <= b: return ra + (rb - ra) * (t - a) / (b - a or 1)
    return curve[-1][1]

def trend(curve, hook, end_t):
    """the video's own falling leave-rate after the hook: rate(t) = C + A * exp(-(t - hook) / tau), fitted by least squares
    on the per-second rates (tau by a small search). Returns a function t -> expected rate, in percent a second."""
    import math
    pts = []
    t = hook
    while t + 1 <= end_t + 1e-6:
        pts.append((t + 0.5, (1 - at(curve, t + 1) / at(curve, t)) * 100)); t += 1
    if len(pts) < 6:
        m = sum(y for _, y in pts) / max(1, len(pts)); return lambda t: m
    best = None
    for tau in (3, 4, 5, 6, 8, 10, 13, 16, 20, 26, 34):
        xs = [math.exp(-(tt - hook) / tau) for tt, _ in pts]; ys = [y for _, y in pts]; n = len(pts)
        mx, my = sum(xs) / n, sum(ys) / n; sxx = sum((x - mx) ** 2 for x in xs)
        A = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx if sxx else 0; C = my - A * mx
        if A < 0 or C < 0.05: A = max(A, 0); C = max(0.05, my - A * mx)
        err = sum((C + A * x - y) ** 2 for x, y in zip(xs, ys))
        if best is None or err < best[0]: best = (err, tau, A, C)
    _, tau, A, C = best
    return lambda t: C + A * math.exp(-(max(t, hook) - hook) / tau)

def fit_end(curve, end_t):
    """where the trend fit stops. A cliff in the final second (Prayer: 21 points in one second, on the last two words) is not part of the
    video's own falling trend, and one such point bends the whole fit: then the last two seconds are left out. Without a cliff: end_t."""
    last = at(curve, end_t - 1) - at(curve, end_t); before = (at(curve, end_t - 4) - at(curve, end_t - 1)) / 3
    return end_t - 2 if last >= 5 and last > 4 * max(before, 0.1) else end_t

def sentences(words):
    out, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r'[.!?…]["”’\']?$', w['word']):
            out.append(cur); cur = []
    if cur: out.append(cur)
    return out

def checker_rows(text, extra):
    """the script checker's own count for each sentence (picture words, abstract words)"""
    with tempfile.TemporaryDirectory() as d:
        sp, jp = os.path.join(d, 's.txt'), os.path.join(d, 's.json')
        open(sp, 'w', encoding='utf-8').write(text)
        subprocess.run([sys.executable, os.path.join(HERE, 'qa_script.py'), sp, '--json', jp] + extra, capture_output=True, env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
        try: return json.load(open(jp, encoding='utf-8'))
        except Exception: return {'rows': [], 'score': None, 'findings': []}

def run(words_p, curve_p, name, hook, extra, read_step=None):
    words, curve = load_words(words_p), load_curve(curve_p)
    S = sentences(words); text = ' '.join(w['word'] for w in words)
    Q = checker_rows(text, extra); qr = Q.get('rows', [])
    dur = words[-1]['end']; end_t = min(dur, curve[-1][0])
    base = (1 - at(curve, end_t) / at(curve, hook)) * 100 / max(0.1, end_t - hook)      # the video's own rate after the hook, % a second
    rows = []; T = trend(curve, hook, fit_end(curve, end_t))
    # THE CURVE'S READING ERROR: a curve read off a graph moves in steps (Joseph's: 0.7 points). A loss smaller than about
    # two steps away from what was expected cannot be told from the way the graph was read (2026-12-24: was one and a half,
    # which called a Joseph line costly while the second-by-second sheet, at two steps, said nothing stood out).
    ds = sorted(set(round(abs(b[1] - a[1]), 2) for a, b in zip(curve, curve[1:]) if abs(b[1] - a[1]) > 0.05)); step = read_step or (ds[0] if ds else 0.0)
    for i, s in enumerate(S):
        t0, t1 = s[0]['start'], s[-1]['end']
        # a viewer who leaves decided a little earlier: count the loss from this sentence's first word to the NEXT sentence's first word
        t1n = S[i + 1][0]['start'] if i + 1 < len(S) else min(end_t, t1 + 0.4)
        r0, r1 = at(curve, t0), at(curve, t1n); span = max(0.25, t1n - t0)
        rate = (1 - r1 / r0) * 100 / span
        q = qr[i] if i < len(qr) and len(qr) == len(S) else {}
        exp = T((t0 + t1n) / 2)
        err = step / r0 * 100; lost = (1 - r1 / r0) * 100; x = rate / exp if exp > 0 else 0
        sure = abs(lost - exp * span) >= 2 * err
        rows.append({'i': i + 1, 't0': round(t0, 2), 't1': round(t1, 2), 'lost_pct': round(lost, 2), 'rate': round(rate, 2), 'exp': round(exp, 2), 'x': round(x, 2), 'err': round(err, 2), 'sure': bool(sure),
                     'mark': 'hook' if t0 < hook else ('COSTLY' if x >= 1.4 and sure else 'costly?' if x >= 1.4 else 'holds' if x <= 0.6 and sure else 'holds?' if x <= 0.6 else ''),
                     'hook': t0 < hook, 'n': len(s), 'pic': q.get('pic'), 'abs': q.get('abs'), 'pos': round(t0 / dur, 2), 's': ' '.join(w['word'] for w in s)})
    return {'name': name, 'step': step, 'dur': round(dur, 2), 'hook': hook, 'base_rate': round(base, 3), 'hold': round(at(curve, end_t) / at(curve, hook), 3), 'script_score': Q.get('score'),
            'findings': Q.get('findings', []), 'rows': rows}

def show(R):
    print(f"SCRIPT AGAINST THE CURVE · {R['name']} · {R['dur']} s · script score {R['script_score']}")
    print(f"after the hook ({R['hook']:.0f} s) the video loses {R['base_rate']:.2f} % of its viewers a second and keeps {R['hold'] * 100:.0f} % of them to the end")
    print(' #   time         lost   %/s  trend   x   words pic abs  line')
    for r in R['rows']:
        flag = f"{r.get('mark', ''):>7s}"
        print(f"{r['i']:2d}  {r['t0']:5.1f}-{r['t1']:5.1f}  {r['lost_pct']:5.1f}  {r['rate']:5.2f}  {r['exp']:5.2f} {r['x']:4.1f}  {r['n']:3d}  {str(r['pic'] if r['pic'] is not None else '-'):>3} {str(r['abs'] if r['abs'] is not None else '-'):>3} {flag} {r['s'][:92]}")
    print(f"  this curve moves in steps of {R.get('step', 0):.1f} points: a mark with a ? is inside that reading error and proves nothing")
    costly = [r for r in R['rows'] if r.get('mark') == 'COSTLY']
    print(f"costly lines after the hook: {len(costly)}" + (': ' + ', '.join('#' + str(r['i']) for r in costly) if costly else ''))

def md(R):
    L = [f"### {R['name']} ({R['dur']} s, script score {R['script_score']})", '',
         f"After the hook ({R['hook']:.0f} s) it loses **{R['base_rate']:.2f} %** of its viewers a second and keeps **{R['hold'] * 100:.0f} %** of them to the end.", '',
         '| # | Time | Lost | Rate, % a second | Expected then | Times expected | Words | Picture words | Line |', '|---|---|---|---|---|---|---|---|---|']
    for r in R['rows']:
        tag = {'COSTLY': '**COSTLY**'}.get(r.get('mark', ''), r.get('mark', ''))
        L.append(f"| {r['i']} | {r['t0']:.1f}-{r['t1']:.1f} | {r['lost_pct']:.1f} % | {r['rate']:.2f} | {r['exp']:.2f} | {r['x']:.1f} {tag} | {r['n']} | {r['pic'] if r['pic'] is not None else '-'} | {r['s']} |")
    return '\n'.join(L) + '\n'

def pool(paths):
    rows = []
    for p in paths:
        R = json.load(open(p, encoding='utf-8'))
        rows += [{**r, 'video': R['name']} for r in R['rows'] if not r['hook']]
    if not rows: print('no rows'); return
    def mean(xs): xs = [x for x in xs if x is not None]; return sum(xs) / len(xs) if xs else float('nan')
    def corr(a, b):
        pr = [(x, y) for x, y in zip(a, b) if x is not None and y is not None]
        if len(pr) < 4: return float('nan')
        ma, mb = mean([x for x, _ in pr]), mean([y for _, y in pr])
        sa = sum((x - ma) ** 2 for x, _ in pr) ** 0.5; sb = sum((y - mb) ** 2 for _, y in pr) ** 0.5
        return sum((x - ma) * (y - mb) for x, y in pr) / (sa * sb) if sa and sb else float('nan')
    x = [r['x'] for r in rows]
    print(f"POOLED: {len(rows)} sentences after the hook from {len(paths)} videos (each sentence is measured against what its OWN video's falling trend expects at that moment)")
    for key, label in (('n', 'words in the sentence'), ('pic', 'picture words'), ('abs', 'abstract words'), ('pos', 'how late in the video')):
        print(f"  {label:26s} r = {corr([r[key] for r in rows], x):+.2f}")
    dens = [(r['pic'] / r['n'] if r['pic'] is not None and r['n'] else None) for r in rows]
    print(f"  {'picture words per word':26s} r = {corr(dens, x):+.2f}")
    for label, test in (('no picture word', lambda r: r['pic'] == 0), ('1 or more picture words', lambda r: (r['pic'] or 0) >= 1), ('12 words or fewer', lambda r: r['n'] <= 12), ('13 words or more', lambda r: r['n'] >= 13),
                        ('first half', lambda r: r['pos'] < 0.5), ('second half', lambda r: r['pos'] >= 0.5)):
        g = [r['x'] for r in rows if r['pic'] is not None and test(r)]
        if g: print(f"  {label:26s} {len(g):2d} sentences, mean {mean(g):.2f} times expected")
    print('  the costliest five:')
    for r in sorted(rows, key=lambda r: -r['x'])[:5]: print(f"    {r['x']:.1f}x  {r['video']} #{r['i']} ({r['t0']:.0f} s, {r['n']} words, {r['pic']} picture): {r['s'][:80]}")
    print('  the five that held best:')
    for r in sorted(rows, key=lambda r: r['x'])[:5]: print(f"    {r['x']:.1f}x  {r['video']} #{r['i']} ({r['t0']:.0f} s, {r['n']} words, {r['pic']} picture): {r['s'][:80]}")
    print('  (a handful of sentences from a few videos: a direction to test, never a rule)')

if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == '--pool': pool(a[1:]); sys.exit(0)
    if len(a) < 2: print(__doc__); sys.exit(2)
    opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    R = run(a[0], a[1], opt('--name', os.path.basename(a[0]).split('_words')[0]), float(opt('--hook', 7)), ['--christian'] if '--christian' in a or '--stickman' not in a else ['--stickman'], float(opt('--step')) if opt('--step') else None)
    show(R)
    if opt('--json'): json.dump(R, open(opt('--json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    if opt('--md'): open(opt('--md'), 'w', encoding='utf-8').write(md(R))
