#!/usr/bin/env python3
"""PREDICTION LEDGER (top-tier upgrade, task 3, 2026-12-24): every video gets a predicted "stayed to watch" band BEFORE it is
made, the band is scored when the real number comes in, and the method that made it must beat a plain baseline.

WHY: the only prediction we ever scored (Goliath v3: 70 to 76 % predicted from a hook score of 100, 60 % measured) missed by
ten points. "About the same as our other videos" would have been right. A method that cannot beat that guess is not
knowledge yet. This tool keeps the score, so we find out which of our rules really predict.

  python tools/predict_log.py                      the scoreboard (same as `score`)
  python tools/predict_log.py baseline             the plain guess: the middle of our measured videos and its 80 % band
  python tools/predict_log.py add <id> --lo 62 --hi 70 --why "..." --change "the ONE change" [--title ".."] [--method ".."]
        [--factor question=on --factor face=close] [--idea-score 78] [--hook-score 92] [--date 2026-12-24] [--source file]
        [--folder <name>]   the docs/<name>/ this video's files are in, when it cannot be told from the id (see NAMES)
  python tools/predict_log.py result <id or folder> --stayed 61.4 [--avg-viewed 88] [--shown 2400] [--measured 2026-12-30]
  python tools/predict_log.py sync                 reads every docs/<video>/stats.json into the list of measured videos
  python tools/predict_log.py margin --stayed 64 --shown 1200 [--other-shown 900]   how sure one number is
  python tools/predict_log.py plan --factor "question:claim|question" --factor "frame0:face|event" [--n 12] [--sd 4]
        the order of the next uploads: ONE thing flips at every upload, and after n uploads each factor has been tried
        both ways on half the videos (a Gray-code order). Prints the smallest difference that plan can show.
  python tools/predict_log.py effects              what each factor did so far, with how sure we are
  python tools/predict_log.py has <video> [--scored]   exit 0 when a prediction is logged for it (for the checklist), 1 when
        not. <video> is an id or a folder name; the NEWEST prediction of that folder answers. --scored: exit 0 only when
        that newest prediction has its result
  python tools/predict_log.py folders              every prediction with its docs/<folder>/ and the plan files found there;
        fills in a missing `folder` (nothing else in a row is touched)
  python tools/predict_log.py page                 writes docs/ideas/PREDICTIONS.md (plain words, for the owner)
  python tools/predict_log.py --self-test

NAMES (second pass, 2026-12-24): a prediction's `id` names ONE upload (goliath-v3, goliath-hook2, christmas-v4). Its
`folder` names where that video's files are (docs/goliath/, docs/christmas/), so a row can be joined to its hook plan,
beat sheet and stats. Two uploads may share a folder; an id is never reused. The folder is worked out when the row is
added: --folder, else the folder of its numbers (--stats), else the id itself, else the id with a version tail taken off.

RULES IT KEEPS: a prediction is written before the result and is never edited after it; the baseline band is frozen into
the row on the day of the prediction (from the videos measured on or before that day); a band is a HIT when the real number is
inside it; a method "beats the baseline" only after five scored predictions with a smaller average miss.
The ledger is docs/ideas/prediction_ledger.json. Numbers are "stayed to watch" in percent unless it says otherwise.
HONEST LIMITS: with a handful of videos every figure here is rough. "Stayed to watch" also depends on who YouTube showed
the video to, which no change of ours controls. The tool measures our guessing; it cannot make a video hold viewers."""
import argparse, datetime, glob, json, math, os, re, sys

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
LEDGER = os.path.join(ROOT, 'docs', 'ideas', 'prediction_ledger.json')
PAGE = os.path.join(ROOT, 'docs', 'ideas', 'PREDICTIONS.md')
T90 = [3.078, 1.886, 1.638, 1.533, 1.476, 1.440, 1.415, 1.397, 1.383, 1.372, 1.363, 1.356, 1.350, 1.345, 1.341, 1.337, 1.333, 1.330, 1.328, 1.325,
       1.323, 1.321, 1.319, 1.318, 1.316, 1.315, 1.314, 1.313, 1.311, 1.310]      # t for a two-sided 80 % band, df 1..30
NEED = 5              # scored predictions before a method may be said to beat the baseline
ALPHA = 0.2           # every band is treated as an 80 % band when two methods are compared


def t90(df): return T90[min(max(int(df), 1), 30) - 1] if df < 31 else 1.282

def mean(xs): return sum(xs) / len(xs)

def sd(xs):
    if len(xs) < 2: return 0.0
    m = mean(xs); return math.sqrt(sum((x - m) ** 2 for x in xs) / (len(xs) - 1))

def band(values):
    """the plain guess for the NEXT video: mean and an 80 % prediction band (mean ± t * s * sqrt(1 + 1/n))"""
    n = len(values)
    if n < 3: return None
    m, s = mean(values), sd(values); h = t90(n - 1) * s * math.sqrt(1 + 1.0 / n)
    return {'lo': round(m - h, 1), 'hi': round(m + h, 1), 'mid': round(m, 1), 'n': n, 'sd': round(s, 2)}

def margin(p_pct, n, z=1.96):
    """95 % margin, in points, of a percentage measured on n people"""
    p = p_pct / 100.0
    return 100.0 * z * math.sqrt(max(p * (1 - p), 1e-9) / max(n, 1))

def margin_diff(p_pct, n1, n2, z=1.96):
    p = p_pct / 100.0
    return 100.0 * z * math.sqrt(max(p * (1 - p), 1e-9) * (1.0 / max(n1, 1) + 1.0 / max(n2, 1)))

def interval_score(lo, hi, x, alpha=ALPHA):
    """Gneiting and Raftery 2007: the width of the band, plus a fine when the real number falls outside. Lower is better."""
    return (hi - lo) + (2 / alpha) * max(0.0, lo - x) + (2 / alpha) * max(0.0, x - hi)

def gray_plan(factors, n):
    """factors: [(name, [level0, level1])]. Upload i takes cell gray(i mod 2^k): exactly ONE factor flips at every upload."""
    k = len(factors); out = []
    for i in range(n):
        g = (i % (1 << k)) ^ ((i % (1 << k)) >> 1)
        out.append({name: lv[(g >> j) & 1] for j, (name, lv) in enumerate(factors)})
    return out

def detectable(sdv, n_a, n_b, z=1.645 + 0.84):
    """the smallest true difference that n_a against n_b videos would show 4 times in 5 (two-sided 10 % test)"""
    return z * sdv * math.sqrt(1.0 / max(n_a, 1) + 1.0 / max(n_b, 1))


# ---- the ledger -------------------------------------------------------------------------------------------------------
def load(path=LEDGER):
    if os.path.exists(path): return json.load(open(path, encoding='utf-8'))
    return {'about': 'Predictions of "stayed to watch", written before each video and scored after. Made by tools/predict_log.py: do not edit by hand.',
            'measured': [], 'predictions': []}

def save(L, path=LEDGER):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'w', encoding='utf-8', newline='\n').write(json.dumps(L, ensure_ascii=False, indent=1) + '\n')

VERSION_TAIL = re.compile(r'[-_ ](?:v\d+(?:[._]\d+)*|hook\d*|re-?cut\d*|cut\d+|take\d+|draft\d*|final|\d+)$', re.I)

def folder_of(pid, stats=None, source='', folder=None, exists=None):
    """the docs/<folder>/ a prediction's files are in: said outright; else the folder its numbers come from (`stats`); else
    its id; else its id with a version tail taken off (goliath-v3, goliath-hook2 -> goliath); else the folder its source
    file is in, when the id begins with that folder's name. None when no such folder exists."""
    exists = exists or (lambda f: os.path.isdir(os.path.join(ROOT, 'docs', f)))
    if folder: return folder
    if stats: return stats
    base = pid
    while base:
        if exists(base): return base
        m = VERSION_TAIL.search(base)
        if not m: break
        base = base[:m.start()]
    m = re.match(r'docs/([^/]+)/', (source or '').replace('\\', '/'))
    if m and pid.lower().startswith(m.group(1).lower()) and exists(m.group(1)): return m.group(1)
    return None

def fill_folders(L, exists=None):
    """every row gets its `folder`, right after its id. Nothing else in a row is touched: the prediction itself never changes.
    -> how many rows were given one"""
    n = 0
    for i, p in enumerate(L['predictions']):
        f = p.get('folder') or folder_of(p['id'], p.get('stats'), p.get('source') or '', None, exists)
        if p.get('folder') != f or list(p)[:2] != ['id', 'folder']: n += 1
        L['predictions'][i] = {'id': p['id'], 'folder': f, **{k: v for k, v in p.items() if k not in ('id', 'folder')}}
    return n

def rows_for(L, name):
    """every prediction a name means: the one with that id and every one whose files are in docs/<name>/, oldest first"""
    return sorted((p for p in L['predictions'] if name in (p['id'], p.get('folder'), p.get('stats'))), key=lambda p: p['predicted_on'])

def resolve(L, name):
    """the ONE prediction a result belongs to: the row with that id, else the only prediction of docs/<name>/ still waiting"""
    if any(p['id'] == name for p in L['predictions']): return name
    rows = rows_for(L, name); waiting = [p for p in rows if (p.get('result') or {}).get('stayed') is None]
    if len(waiting) == 1: return waiting[0]['id']
    if not rows: return name                                         # set_result explains what to do
    raise SystemExit(f"REFUSED: docs/{name}/ has {len(rows)} predictions ({', '.join(p['id'] for p in rows)}) and {len(waiting)} of them wait for a result: "
                     'say which upload the number belongs to by its id')

def known_before(L, date):
    """every 'stayed' number we had before that day: one per video (measured list + scored predictions)"""
    seen = {}
    for m in L['measured']:
        if m.get('stayed') is not None and str(m.get('measured') or '0') <= date: seen[m['video']] = float(m['stayed'])
    for p in L['predictions']:
        r = p.get('result') or {}
        if r.get('stayed') is not None and str(r.get('measured') or '0') <= date: seen[p.get('stats') or p['id']] = float(r['stayed'])
    return list(seen.values())

def add(L, a, today=None):
    today = today or datetime.date.today().isoformat(); date = a.get('date') or today
    old = next((p for p in L['predictions'] if p['id'] == a['id']), None)
    if old and (old.get('result') or {}).get('stayed') is not None:
        raise SystemExit(f"REFUSED: {a['id']} already has its result ({old['result']['stayed']} %). A prediction is never changed after the number is in.")
    if a['lo'] > a['hi']: raise SystemExit('REFUSED: --lo is above --hi')
    if not (a.get('why') or '').strip(): raise SystemExit('REFUSED: a prediction needs its reasons (--why): a band with no reason teaches nothing when it misses')
    row = {'id': a['id'], 'folder': folder_of(a['id'], a.get('stats'), a.get('source') or '', a.get('folder'), a.get('_exists')),
           'title': a.get('title') or a['id'], 'predicted_on': date, 'lo': a['lo'], 'hi': a['hi'],
           'mid': a.get('mid') if a.get('mid') is not None else round((a['lo'] + a['hi']) / 2.0, 1), 'method': a.get('method') or 'by hand',
           'why': a['why'].strip(), 'change': (a.get('change') or '').strip(), 'factors': a.get('factors') or {},
           'idea_score': a.get('idea_score'), 'hook_score': a.get('hook_score'), 'source': a.get('source') or '', 'stats': a.get('stats'),
           'baseline': band(known_before(L, date)), 'result': None}
    if old: L['predictions'][L['predictions'].index(old)] = row
    else: L['predictions'].append(row)
    L['predictions'].sort(key=lambda p: p['predicted_on'])
    return row

def set_result(L, pid, stayed, avg=None, shown=None, measured=None):
    p = next((p for p in L['predictions'] if p['id'] == pid), None)
    if not p: raise SystemExit(f'no prediction with id {pid}: add it first (a result with no prediction teaches nothing; use `sync` for plain numbers)')
    p['result'] = {'stayed': stayed, 'avg_viewed': avg, 'shown': shown, 'measured': measured or datetime.date.today().isoformat()}
    return p

def sync(L):
    """every docs/<video>/stats.json -> the measured list; a prediction whose `stats` names that folder gets its result"""
    n = 0
    for sp in sorted(glob.glob(os.path.join(ROOT, 'docs', '*', 'stats.json'))):
        S = json.load(open(sp, encoding='utf-8')); v = os.path.basename(os.path.dirname(sp))
        if S.get('stayed') is None: continue
        row = {'video': v, 'title': S.get('title', v), 'stayed': S['stayed'], 'avg_viewed': S.get('avg_viewed'), 'shown': S.get('shown'),
               'measured': S.get('measured') or S.get('uploaded') or '', 'uploaded': S.get('uploaded') or ''}
        L['measured'] = [m for m in L['measured'] if m['video'] != v] + [row]; n += 1
        for p in L['predictions']:
            if p.get('stats') == v and not (p.get('result') or {}).get('stayed'):
                p['result'] = {'stayed': S['stayed'], 'avg_viewed': S.get('avg_viewed'), 'shown': S.get('shown'), 'measured': row['measured']}
    L['measured'].sort(key=lambda m: m['measured'])
    return n

def scoreboard(L):
    rows = []
    for p in L['predictions']:
        r = p.get('result') or {}; x = r.get('stayed'); b = p.get('baseline')
        row = {'p': p, 'x': x, 'hit': None, 'miss': None, 'b_hit': None, 'b_miss': None}
        if x is not None:
            row['hit'] = p['lo'] <= x <= p['hi']; row['miss'] = abs(x - p['mid']); row['is'] = interval_score(p['lo'], p['hi'], x)
            if b: row['b_hit'] = b['lo'] <= x <= b['hi']; row['b_miss'] = abs(x - b['mid']); row['b_is'] = interval_score(b['lo'], b['hi'], x)
        rows.append(row)
    done = [r for r in rows if r['x'] is not None and r['b_miss'] is not None]
    S = {'rows': rows, 'n': len(done)}
    if done:
        S.update(mae=mean([r['miss'] for r in done]), b_mae=mean([r['b_miss'] for r in done]), hits=sum(r['hit'] for r in done),
                 b_hits=sum(r['b_hit'] for r in done), iscore=mean([r['is'] for r in done]), b_iscore=mean([r['b_is'] for r in done]))
        if S['n'] < NEED: S['verdict'] = f"NOT SHOWN YET: {S['n']} scored prediction(s), {NEED} are needed before anything is said about the method"
        elif S['mae'] < S['b_mae'] and S['iscore'] <= S['b_iscore']: S['verdict'] = 'THE METHOD BEATS THE PLAIN GUESS: its bands may be used for planning'
        else: S['verdict'] = 'THE PLAIN GUESS IS AS GOOD OR BETTER: plan with the baseline band; the method has not earned trust'
    else: S['verdict'] = 'NOT SHOWN YET: no prediction has been scored'
    return S

def effects(L):
    """per factor: mean of 'stayed' at each level and the difference, with a rough 80 % band (Welch). Direction, not law."""
    data = [(p['factors'], p['result']['stayed']) for p in L['predictions'] if p.get('factors') and (p.get('result') or {}).get('stayed') is not None]
    out = []
    for name in sorted({k for f, _ in data for k in f}):
        lv = {}
        for f, x in data:
            if name in f: lv.setdefault(f[name], []).append(x)
        if len(lv) != 2: out.append({'factor': name, 'note': f'{len(lv)} level(s) tried so far: two are needed'}); continue
        (a, xa), (b, xb) = sorted(lv.items()); d = mean(xb) - mean(xa)
        if min(len(xa), len(xb)) < 3: out.append({'factor': name, 'a': a, 'b': b, 'na': len(xa), 'nb': len(xb), 'diff': round(d, 1), 'note': 'fewer than 3 videos on one side: an anecdote, not a finding'}); continue
        se = math.sqrt(sd(xa) ** 2 / len(xa) + sd(xb) ** 2 / len(xb)); h = t90(len(xa) + len(xb) - 2) * se
        clear = abs(d) > h
        out.append({'factor': name, 'a': a, 'b': b, 'na': len(xa), 'nb': len(xb), 'diff': round(d, 1), 'lo': round(d - h, 1), 'hi': round(d + h, 1),
                    'note': (f'"{b if d > 0 else a}" held more viewers; a direction worth keeping (a rule after the band stays clear of 0 with 5 a side)' if clear
                             else 'no clear difference yet: the band includes 0')})
    return out


# ---- printing ---------------------------------------------------------------------------------------------------------
def fmt_band(b): return 'n/a' if not b else f"{b['lo']:.0f} to {b['hi']:.0f}"

def print_score(L):
    S = scoreboard(L); now = band(known_before(L, '9999'))
    print(f"PREDICTION LEDGER · {len(L['predictions'])} predictions · {S['n']} scored · {len(L['measured'])} measured videos")
    print(f"  {'video':<26} {'predicted':<11} {'baseline':<10} {'real':<6} {'band':<5} {'miss':<6} {'baseline':<8} method")
    for r in S['rows']:
        p = r['p']; x = r['x']
        print(f"  {p['id'][:25]:<26} {p['lo']:.0f} to {p['hi']:.0f}{'':<3} {fmt_band(p.get('baseline')):<10} {('' if x is None else format(x, '.1f')):<6} "
              f"{('' if r['hit'] is None else 'HIT' if r['hit'] else 'MISS'):<5} {('' if r['miss'] is None else format(r['miss'], '.1f')):<6} "
              f"{('' if r['b_hit'] is None else ('HIT ' if r['b_hit'] else 'MISS') + ' ' + format(r['b_miss'], '.1f')):<8} {p['method'][:40]}")
    if S['n']:
        print(f"\n  average miss of the middle: method {S['mae']:.1f} points · plain guess {S['b_mae']:.1f} points")
        print(f"  bands that held the real number: method {S['hits']} of {S['n']} · plain guess {S['b_hits']} of {S['n']}")
    print(f"  VERDICT: {S['verdict']}")
    if now: print(f"  the plain guess for the next video: {now['mid']:.0f} %, band {now['lo']:.0f} to {now['hi']:.0f} (from {now['n']} measured videos, spread {now['sd']:.1f} points)")
    other = [f"{p['id']} -> docs/{p['folder']}/" for p in L['predictions'] if p.get('folder') and p['folder'] != p['id']]
    none = [p['id'] for p in L['predictions'] if not p.get('folder')]
    if other: print('  files under another name: ' + ' · '.join(other))
    if none: print('  NO FOLDER KNOWN for: ' + ', '.join(none) + '  (python tools/predict_log.py folders, or add it again with --folder)')
    return S

def write_page(L):
    S = scoreboard(L); now = band(known_before(L, '9999')); E = effects(L)
    o = ['# Predictions against results', '', 'Made by `python tools/predict_log.py page`. Do not edit by hand.', '',
         'Before a video is made we write down how many viewers we think will stay. When the real number comes in, we score the guess. '
         'A way of guessing is only trusted when it beats the plain guess: "about the same as our other videos".', '',
         '## 1. The score so far', '', '| Video | Guessed on | We guessed | Plain guess | Real | Our band | Missed the middle by | Plain guess | How the guess was made |', '|---|---|---|---|---|---|---|---|---|']
    for r in S['rows']:
        p = r['p']; x = r['x']
        o.append(f"| {p['title']} | {p['predicted_on']} | {p['lo']:.0f} to {p['hi']:.0f} % | {fmt_band(p.get('baseline'))} % | {'not in yet' if x is None else format(x, '.1f') + ' %'} | "
                 f"{'' if r['hit'] is None else 'held' if r['hit'] else '**missed**'} | {'' if r['miss'] is None else format(r['miss'], '.1f') + ' points'} | "
                 f"{'' if r['b_hit'] is None else ('held' if r['b_hit'] else 'missed') + ', ' + format(r['b_miss'], '.1f') + ' points'} | {p['method']} |")
    o += ['', f"**Verdict: {S['verdict'].lower().capitalize()}.**", '']
    if S['n']: o += [f"Scored so far: {S['n']}. Average miss: our method {S['mae']:.1f} points, the plain guess {S['b_mae']:.1f} points.", '']
    if now: o += ['## 2. The plain guess for the next video', '', f"Our {now['n']} measured videos sit around **{now['mid']:.0f} %**. Four times in five the next one should land between **{now['lo']:.0f} % and {now['hi']:.0f} %** "
                  f"if nothing important changes. A result inside that band is ordinary. Only a result outside it is news.", '']
    o += ['## 3. Why each guess was made', '']
    for p in L['predictions']:
        o.append(f"- **{p['title']}** ({p['lo']:.0f} to {p['hi']:.0f} %): {p['why']}" + (f" The one change: {p['change']}" if p['change'] else '') + (f" Written in `{p['source']}`." if p['source'] else '')
                 + ('' if p.get('folder') == p['id'] else f" Logged as `{p['id']}`; its files are in `docs/{p['folder']}/`." if p.get('folder') else f" Logged as `{p['id']}`; no folder of files is known for it."))
    o += ['', '## 4. What each tested change did', '']
    if not E: o.append('No change has been tried on enough videos yet. A change needs at least three videos each way before the tool says anything.')
    for e in E:
        o.append(f"- **{e['factor']}**: " + (f"\"{e['a']}\" on {e['na']} videos against \"{e['b']}\" on {e['nb']}: a difference of {e['diff']:+.1f} points"
                 + (f" (band {e['lo']:+.1f} to {e['hi']:+.1f})" if 'lo' in e else '') + '. ' if 'a' in e else '') + e['note'])
    o += ['', '## 5. Every measured video', '', '| Video | Stayed to watch | Average viewed | Both together | Shown in feed | Sure to within |', '|---|---|---|---|---|---|']
    for m in L['measured']:
        o.append(f"| {m['title']} | {m['stayed']} % | {'' if m.get('avg_viewed') is None else str(m['avg_viewed']) + ' %'} | {'' if m.get('avg_viewed') is None else format(m['stayed'] * m['avg_viewed'] / 100, '.0f')} | {m.get('shown') or 'not recorded'} | "
                 f"{'unknown: the number shown in feed was not written down' if not m.get('shown') else '± ' + format(margin(m['stayed'], m['shown']), '.1f') + ' points'} |")
    o += ['', 'A "stayed to watch" number is a share of the people the video was shown to. With 1,000 people it is sure to within about 3 points, with 4,000 to within about 1.5. '
          'Always write down "Shown in feed" beside it: `python tools/predict_log.py result <video> --stayed <percent> --shown <number>`.', '',
          '"Average viewed" counts only the people who stayed (YouTube Help: "among those who stayed to watch"). So read the two numbers together, never one alone. '
          '"Both together" is stayed x average viewed / 100: a rough figure for the whole audience, viewers who swiped away included. It is our own sum, not a YouTube number.', '']
    open(PAGE, 'w', encoding='utf-8', newline='\n').write('\n'.join(o) + '\n')
    print(f'written: docs/ideas/PREDICTIONS.md ({len(L["predictions"])} predictions, {S["n"]} scored)')


# ---- self-test --------------------------------------------------------------------------------------------------------
def self_test():
    ok_n, bad = 0, []
    def ok(c, what):
        nonlocal ok_n
        if c: ok_n += 1
        else: bad.append(what)
    b = band([64.0, 63.3, 64.5, 70.3, 59.1])
    ok(b and abs(b['mid'] - 64.2) < 0.06 and 57.0 < b['lo'] < 58.0 and 70.5 < b['hi'] < 71.5, f'the baseline band of five videos is about 57.5 to 71 ({b})')
    ok(band([60, 61]) is None, 'two videos give no band')
    ok(abs(margin(64, 1200) - 2.72) < 0.03, f'64 % on 1,200 people is sure to within 2.7 points ({margin(64, 1200):.2f})')
    ok(margin(64, 300) > 5.0 and margin(64, 5000) < 1.4, 'the margin shrinks as more people are shown the video')
    ok(abs(margin_diff(64, 1000, 1000) - 4.21) < 0.05, 'two videos of 1,000 people each must differ by 4.2 points to be told apart')
    ok(interval_score(70, 76, 60) == 6 + 10 * 10 and interval_score(57, 71, 60) == 14, 'a band that misses is fined; a wide band that holds is not')
    P = gray_plan([('q', ['claim', 'question']), ('f', ['face', 'event'])], 12)
    flips = [sum(P[i][k] != P[i - 1][k] for k in P[i]) for i in range(1, 12)]
    ok(all(f == 1 for f in flips), f'exactly one factor flips at every upload ({flips})')
    ok(sum(p['q'] == 'question' for p in P) == 6 and sum(p['f'] == 'event' for p in P) == 6, 'after 12 uploads each factor was tried both ways six times')
    P3 = gray_plan([('a', [0, 1]), ('b', [0, 1]), ('c', [0, 1])], 8)
    ok(len({tuple(sorted(p.items())) for p in P3}) == 8 and all(sum(P3[i][k] != P3[i - 1][k] for k in 'abc') == 1 for i in range(1, 8)), 'three factors: eight uploads visit all eight cells, one flip each time')
    ok(5.5 < detectable(4.0, 6, 6) < 6.0 and detectable(4.0, 3, 3) > 8, f'six against six videos can show about 6 points ({detectable(4.0, 6, 6):.1f}); three against three need over 8')
    # the real history as a planted case: a scorecard-line prediction that misses, where the plain guess holds
    L = {'measured': [{'video': v, 'title': v, 'stayed': s, 'measured': d} for v, s, d in
                      [('canon', 64.0, '2026-12-08'), ('prayer', 63.3, '2026-12-09'), ('war', 64.5, '2026-12-11'), ('joseph', 70.3, '2026-12-14'), ('forgive', 59.1, '2026-12-14')]], 'predictions': []}
    r = add(L, {'id': 'goliath-v3', 'lo': 70, 'hi': 76, 'why': 'a famous figure, a concrete number, proof at 3 s', 'date': '2026-12-17', 'method': 'hook scorecard'})
    ok(r['baseline'] and r['baseline']['n'] == 5 and r['baseline']['lo'] < 60 < r['baseline']['hi'], 'the baseline is frozen from the five videos measured before the prediction')
    set_result(L, 'goliath-v3', 60.0, 105.0, None, '2026-12-21'); S = scoreboard(L)
    ok(S['rows'][0]['hit'] is False and S['rows'][0]['b_hit'] is True and S['rows'][0]['miss'] == 13.0, 'Goliath v3: the method missed by 13, the plain guess held')
    ok(S['verdict'].startswith('NOT SHOWN YET'), 'one scored prediction proves nothing about the method')
    try: add(L, {'id': 'goliath-v3', 'lo': 58, 'hi': 62, 'why': 'changed afterwards', 'date': '2026-12-22'}); ok(False, 'a prediction edited after its result must be refused')
    except SystemExit as e: ok('REFUSED' in str(e), 'a prediction edited after its result is refused')
    try: add(L, {'id': 'x', 'lo': 60, 'hi': 66, 'why': ' '}); ok(False, 'a prediction with no reason must be refused')
    except SystemExit as e: ok('REFUSED' in str(e), 'a prediction with no reason is refused')
    for i, (lo, hi, x) in enumerate([(66, 74, 62), (66, 74, 61), (67, 75, 64), (66, 74, 63)]):      # a method that keeps guessing high
        add(L, {'id': f'v{i}', 'lo': lo, 'hi': hi, 'why': 'high score', 'date': f'2026-12-2{i + 2}'}); set_result(L, f'v{i}', x, None, None, f'2026-12-2{i + 3}')
    ok(scoreboard(L)['verdict'].startswith('THE PLAIN GUESS'), 'five high guesses: the plain guess is declared as good or better')
    L2 = {'measured': L['measured'], 'predictions': []}
    for i, x in enumerate([64, 70, 59, 63, 66]):                                                     # a method that guesses right
        add(L2, {'id': f'g{i}', 'lo': x - 2, 'hi': x + 2, 'why': 'a good method', 'date': '2026-12-20'}); set_result(L2, f'g{i}', x + 0.5, None, None, '2026-12-25')
    ok(scoreboard(L2)['verdict'].startswith('THE METHOD BEATS'), 'five close guesses: the method is declared better')
    L3 = {'measured': [], 'predictions': []}
    for i, (q, x) in enumerate([('on', 68), ('off', 61), ('on', 69), ('off', 60), ('on', 70), ('off', 62)]):
        add(L3, {'id': f'e{i}', 'lo': 60, 'hi': 70, 'why': 'test', 'factors': {'question': q}}); set_result(L3, f'e{i}', x)
    e = effects(L3)[0]
    ok(e['a'] == 'off' and e['diff'] == 8.0 and e['lo'] > 0, f'a planted 8-point effect is found with its band clear of 0 ({e})')
    L4 = {'measured': [], 'predictions': []}
    for i, (q, x) in enumerate([('on', 68), ('off', 61)]):
        add(L4, {'id': f'a{i}', 'lo': 60, 'hi': 70, 'why': 'test', 'factors': {'question': q}}); set_result(L4, f'a{i}', x)
    ok('anecdote' in effects(L4)[0]['note'], 'one video each way is called an anecdote, never a finding')
    # names: an id is one upload, a folder is where its files are
    ex = lambda f: f in ('goliath', 'christmas', 'nicholas', 'research')
    ok(folder_of('nicholas', exists=ex) == 'nicholas' and folder_of('goliath-v3', exists=ex) == 'goliath' and folder_of('goliath-hook2', exists=ex) == 'goliath'
       and folder_of('christmas_v4.1', exists=ex) == 'christmas', 'the folder is the id, or the id with its version tail taken off')
    ok(folder_of('war2', stats='war', exists=ex) == 'war' and folder_of('x', folder='moment', exists=ex) == 'moment' and folder_of('unknown-v2', exists=ex) is None
       and folder_of('xmas', source='docs/research/notes.md', exists=ex) is None and folder_of('christmas-special', source='docs/christmas/plan.md', exists=ex) == 'christmas',
       'the folder said outright or the folder of the numbers wins; a source file only counts when the id begins with its folder; no folder is None, never a guess')
    L5 = {'measured': [], 'predictions': []}
    add(L5, {'id': 'goliath-v3', 'lo': 70, 'hi': 76, 'why': 'w', 'date': '2026-12-17', '_exists': ex}); set_result(L5, 'goliath-v3', 60.0, None, None, '2026-12-21')
    add(L5, {'id': 'goliath-hook2', 'lo': 65, 'hi': 73, 'why': 'w', 'date': '2026-12-21', '_exists': ex}); add(L5, {'id': 'nicholas', 'lo': 67, 'hi': 75, 'why': 'w', 'date': '2026-12-22', '_exists': ex})
    ok([p['folder'] for p in L5['predictions']] == ['goliath', 'goliath', 'nicholas'] and list(L5['predictions'][0])[:2] == ['id', 'folder'], 'a new row carries its folder right after its id')
    ok([p['id'] for p in rows_for(L5, 'goliath')] == ['goliath-v3', 'goliath-hook2'] and rows_for(L5, 'goliath')[-1]['result'] is None and [p['id'] for p in rows_for(L5, 'nicholas')] == ['nicholas'],
       'a folder name finds every upload made from it, oldest first: the newest one answers for the checklist')
    ok(resolve(L5, 'goliath') == 'goliath-hook2' and resolve(L5, 'goliath-v3') == 'goliath-v3' and resolve(L5, 'nobody') == 'nobody', 'a result given by folder goes to the one upload still waiting; an id is always taken as said')
    add(L5, {'id': 'goliath-hook3', 'lo': 65, 'hi': 73, 'why': 'w', 'date': '2026-12-23', '_exists': ex})
    try: resolve(L5, 'goliath'); ok(False, 'a result by folder with two uploads waiting must be refused')
    except SystemExit as e: ok('REFUSED' in str(e) and 'goliath-hook2' in str(e), 'a result by folder with two uploads waiting is refused and the ids are listed')
    old = {'id': 'christmas-v4', 'title': 't', 'predicted_on': '2026-12-16', 'lo': 50, 'hi': 60, 'mid': 55, 'why': 'w', 'stats': None, 'source': '', 'result': None}
    L6 = {'measured': [], 'predictions': [dict(old)]}; n6 = fill_folders(L6, ex); new = L6['predictions'][0]
    ok(n6 == 1 and list(new)[:2] == ['id', 'folder'] and new['folder'] == 'christmas' and {k: v for k, v in new.items() if k != 'folder'} == old and fill_folders(L6, ex) == 0,
       'an old row is given its folder and nothing else in it changes; a second run changes nothing')
    for b in bad: print('FAIL  ' + b)
    print(f'PREDICT LOG: {"FAIL" if bad else "PASS"}  {ok_n + len(bad)} checks, {len(bad)} failed'); sys.exit(1 if bad else 0)


def main():
    if '--self-test' in sys.argv: self_test()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('cmd', nargs='?', default='score', choices=['score', 'baseline', 'add', 'result', 'sync', 'margin', 'plan', 'effects', 'page', 'has', 'folders'])
    ap.add_argument('id', nargs='?')
    for k in ('lo', 'hi', 'mid', 'stayed', 'avg-viewed', 'idea-score', 'hook-score', 'sd'): ap.add_argument('--' + k, type=float)
    for k in ('shown', 'other-shown', 'n'): ap.add_argument('--' + k, type=int)
    for k in ('why', 'change', 'title', 'method', 'date', 'source', 'stats', 'measured', 'folder'): ap.add_argument('--' + k)
    ap.add_argument('--factor', action='append', default=[]); ap.add_argument('--scored', action='store_true')
    a = ap.parse_args(); L = load()
    if a.cmd == 'score': print_score(L)
    elif a.cmd == 'baseline':
        now = band(known_before(L, '9999'))
        if not now: print('fewer than three measured videos: run `sync` first'); return
        print(f"the plain guess: {now['mid']:.1f} % stayed to watch · 80 % band {now['lo']:.0f} to {now['hi']:.0f} · from {now['n']} videos, spread {now['sd']:.1f} points")
    elif a.cmd == 'add':
        if not a.id or a.lo is None or a.hi is None: ap.error('add needs <id> --lo --hi --why')
        r = add(L, {'id': a.id, 'lo': a.lo, 'hi': a.hi, 'mid': a.mid, 'why': a.why or '', 'change': a.change, 'title': a.title, 'method': a.method, 'date': a.date, 'source': a.source,
                    'stats': a.stats, 'folder': a.folder, 'idea_score': a.idea_score, 'hook_score': a.hook_score, 'factors': dict(f.split('=', 1) for f in a.factor)})
        save(L); b = r['baseline']
        print(f"logged: {r['id']} · {r['lo']:.0f} to {r['hi']:.0f} % · the plain guess on that day: {fmt_band(b)}" + ('' if not b or r['hi'] - r['lo'] >= 6 else '  (a band under 6 points wide is narrower than our videos have ever allowed)'))
        print(f"  its files: docs/{r['folder']}/" if r['folder'] else f"  NO FOLDER docs/{r['id']}/ was found: add it again with --folder <name>, so the row can be joined to the video's plan files")
    elif a.cmd == 'result':
        if not a.id or a.stayed is None: ap.error('result needs <id> --stayed')
        p = set_result(L, resolve(L, a.id), a.stayed, a.avg_viewed, a.shown, a.measured); save(L)
        print(f"{p['id']}: real {a.stayed} % against {p['lo']:.0f} to {p['hi']:.0f} -> {'HIT' if p['lo'] <= a.stayed <= p['hi'] else 'MISS'}"
              + (f" · sure to within ± {margin(a.stayed, a.shown):.1f} points" if a.shown else ' · give --shown (Shown in feed) so the margin is known'))
    elif a.cmd == 'sync': n = sync(L); save(L); print(f'{n} measured videos read from docs/*/stats.json')
    elif a.cmd == 'margin':
        if a.stayed is None or not a.shown: ap.error('margin needs --stayed and --shown')
        print(f"{a.stayed} % of {a.shown} people: sure to within ± {margin(a.stayed, a.shown):.1f} points (19 times in 20)")
        if a.other_shown: print(f"against a video shown to {a.other_shown}: the two must differ by more than {margin_diff(a.stayed, a.shown, a.other_shown):.1f} points before the difference is real")
    elif a.cmd == 'plan':
        fs = [(f.split(':', 1)[0], f.split(':', 1)[1].split('|')) for f in a.factor]
        if not fs or any(len(lv) != 2 for _, lv in fs): ap.error('plan needs --factor "name:levelA|levelB" (one to three of them)')
        n = a.n or 12; P = gray_plan(fs, n); now = band(known_before(L, '9999')); s = a.sd or (now['sd'] if now else 4.0)
        print(f"The next {n} uploads (one thing flips each time):")
        for i, p in enumerate(P): print(f"  {i + 1:>2}. " + ' · '.join(f'{k} = {v}' for k, v in p.items()) + ('' if i == 0 else '   <- flips ' + next(k for k in p if p[k] != P[i - 1][k])))
        for name, lv in fs:
            na = sum(p[name] == lv[0] for p in P); nb = n - na
            print(f"  {name}: {na} against {nb} videos -> shows a true difference of about {detectable(s, na, nb):.0f} points or more (our videos differ by {s:.1f} points from each other anyway)")
        print('  Everything else stays at the standard. Smaller effects than that cannot be learned from "stayed to watch" at this pace.')
    elif a.cmd == 'effects':
        E = effects(L)
        if not E: print('no factor has results yet')
        for e in E: print(f"  {e['factor']}: " + (f"{e['a']} ({e['na']}) against {e['b']} ({e['nb']}): {e['diff']:+.1f} points" + (f", band {e['lo']:+.1f} to {e['hi']:+.1f}" if 'lo' in e else '') + ' · ' if 'a' in e else '') + e['note'])
    elif a.cmd == 'page': write_page(L)
    elif a.cmd == 'has':   # for the build checklist: exit 0 when a prediction is logged for this video, 1 when not
        rows = rows_for(L, a.id); p = rows[-1] if rows else None; x = ((p or {}).get('result') or {}).get('stayed')
        print(f"{a.id}: " + ((f"predicted {p['lo']:.0f} to {p['hi']:.0f} % on {p['predicted_on']}" + ('' if p['id'] == a.id else f" (logged as {p['id']})")
                             + (f" · real {x} %" if x is not None else ' · the result is not in yet') + (f" · {len(rows)} uploads logged for this folder; this is the newest" if len(rows) > 1 else ''))
                            if p else 'NO PREDICTION LOGGED: python tools/predict_log.py add ' + str(a.id) + ' --lo .. --hi .. --why ".."'))
        sys.exit(0 if p and (x is not None or not a.scored) else 1)
    elif a.cmd == 'folders':   # every prediction with the folder its video's files are in
        n = fill_folders(L)
        if n: save(L)
        for p in L['predictions']:
            f = p.get('folder'); here = [x for x in ('question.json', 'hook_plan.json', 'hook_lab.json', 'beats.md', 'animatic.json', 'shots.json', 'stats.json') if f and os.path.exists(os.path.join(ROOT, 'docs', f, x))]
            print(f"  {p['id']:<16} {('docs/' + f + '/') if f else 'NO FOLDER FOUND':<18} {', '.join(here) if here else ('' if not f else 'none of the plan files yet')}")
        print(f"{len(L['predictions'])} predictions · {n} row(s) were given a folder just now" + ('' if n else ' (the ledger was not changed)'))


if __name__ == '__main__':
    main()
