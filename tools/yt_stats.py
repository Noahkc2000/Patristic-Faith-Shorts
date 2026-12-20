#!/usr/bin/env python3
"""YT STATS (Ultra T29): put a video's real YouTube numbers where the other tools can read them.

TWO WAYS IN. Both write docs/<video>/stats.json (+ the curve file), then run the per-second sheet and the summary page.

1 BY HAND, from YouTube Studio (works today; nothing to connect):
    python tools/yt_stats.py manual <video> --title "..." --name <words name> --version v3 --uploaded 2026-12-10 \\
        --measured 2026-12-14 --stayed 70.3 --avg-viewed 87.5 --views 1840 \\
        --curve "0:167,2:140,5:110,12:95,20:88,30:80,41:69"      (or --csv <file>, or a screen recording through
                                                                 tools/retention_from_recording.py --csv)
        [--script-md docs/<video>/script.md] [--answer-at 31] [--next-change "the ONE change for the next video"]
   Where the numbers are in Studio: Content > the Short > Analytics > Engagement: "Stayed to watch" (shown in feed),
   "Average percentage viewed", and the retention graph (hover it for a value at each second).
   Run it again with only the fields that changed: the file is merged, never wiped.

2 THE YOUTUBE ANALYTICS API (the owner signs in himself, in his own browser; no password is ever typed here):
    python tools/yt_stats.py auth                       opens Google's own sign-in page; saves a token on THIS PC only
    python tools/yt_stats.py fetch <video> --id <the 11-letter video id> [--from 2026-12-10] [--to 2026-12-20]
   One-time set-up by the owner (about ten minutes, free): console.cloud.google.com > new project > enable "YouTube
   Analytics API" > OAuth consent screen (External, add yourself as a test user) > Credentials > Create OAuth client ID >
   Desktop app > download the JSON and save it as  %USERPROFILE%\\.lampstand\\client_secret.json .
   The token and that file stay in %USERPROFILE%\\.lampstand, OUTSIDE the project, and are never put in git.
   The API gives views, average percentage viewed, average view duration, likes, shares, comments, subscribers gained and
   the retention curve (100 points). It does NOT give "Stayed to watch": that number is still typed in by hand
   (--stayed with `manual`). NOT YET TESTED against the live API (no account was connected when this was written);
   `python tools/yt_stats.py selftest` checks the request it builds and how it reads a reply.

    python tools/yt_stats.py list                       every video with numbers on file"""
import argparse, csv, datetime, glob, json, os, re, subprocess, sys, urllib.parse, urllib.request

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
HOME = os.path.join(os.path.expanduser('~'), '.lampstand'); CLIENT = os.path.join(HOME, 'client_secret.json'); TOKEN = os.path.join(HOME, 'yt_token.json')
SCOPE = 'https://www.googleapis.com/auth/yt-analytics.readonly'
API = 'https://youtubeanalytics.googleapis.com/v2/reports'
R = lambda p: os.path.join(ROOT, p)

def load(video):
    p = R(f'docs/{video}/stats.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}

def save(video, S):
    os.makedirs(R(f'docs/{video}'), exist_ok=True)
    json.dump(S, open(R(f'docs/{video}/stats.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

def parse_curve(text):
    pts = []
    for part in re.split(r'[,\s]+', text.strip()):
        if ':' in part:
            a, b = part.split(':'); pts.append((float(a), float(b.rstrip('%'))))
    return sorted(pts)

def write_curve(video, pts, date):
    rel = f'docs/{video}/retention_curve_{date}.csv'
    with open(R(rel), 'w', encoding='utf-8', newline='') as f:
        w = csv.writer(f); w.writerow(['t', 'retention']); [w.writerow([round(t, 2), round(v, 1)]) for t, v in pts]
    return rel

def after(video, S):
    """a curve on file -> the per-second sheet; always -> the summary page"""
    py = [sys.executable]; env = {**os.environ, 'PYTHONIOENCODING': 'utf-8'}
    if S.get('curve') and os.path.exists(R(f"src/data/{S.get('name', video)}_words.json")):
        print(subprocess.run(py + [os.path.join(HERE, 'retention_sheet.py'), video], capture_output=True, cwd=ROOT, env=env).stdout.decode('utf-8', 'replace').replace('\r', ''), end='')
    elif S.get('curve'): print(f"  no word timings at src/data/{S.get('name', video)}_words.json: the per-second sheet needs them (give --name)")
    print(subprocess.run(py + [os.path.join(HERE, 'retention_sheet.py'), '--page'], capture_output=True, cwd=ROOT, env=env).stdout.decode('utf-8', 'replace').replace('\r', ''), end='')

def manual(a):
    S = load(a.video); today = datetime.date.today().isoformat()
    for k in ('title', 'name', 'version', 'uploaded', 'measured', 'script_md', 'next_change', 'notes', 'video_id', 'strip_image'):
        v = getattr(a, k, None)
        if v is not None: S[k] = v
    for k, attr in (('stayed', 'stayed'), ('avg_viewed', 'avg_viewed'), ('views', 'views'), ('answer_at', 'answer_at')):
        v = getattr(a, attr, None)
        if v is not None: S[k] = v
    S.setdefault('measured', today)
    if a.curve: S['curve'] = write_curve(a.video, parse_curve(a.curve), S['measured'])
    elif a.csv: S['curve'] = os.path.relpath(os.path.abspath(a.csv), ROOT).replace('\\', '/')
    S['source'] = S.get('source') or 'typed in from YouTube Studio'
    save(a.video, S); print(f'saved docs/{a.video}/stats.json  ' + ' · '.join(f'{k} {S[k]}' for k in ('stayed', 'avg_viewed', 'views') if S.get(k) is not None))
    after(a.video, S)

# ---- the API ----------------------------------------------------------------------------------------------------------
def client():
    if not os.path.exists(CLIENT): print(f'no {CLIENT}\nSee the one-time set-up at the top of this file (python tools/yt_stats.py with no arguments).'); sys.exit(2)
    c = json.load(open(CLIENT, encoding='utf-8')); return c.get('installed') or c.get('web') or c

def auth_url(c, port): return 'https://accounts.google.com/o/oauth2/v2/auth?' + urllib.parse.urlencode({'client_id': c['client_id'], 'redirect_uri': f'http://127.0.0.1:{port}', 'response_type': 'code', 'scope': SCOPE, 'access_type': 'offline', 'prompt': 'consent'})

def post(url, data): return json.loads(urllib.request.urlopen(urllib.request.Request(url, urllib.parse.urlencode(data).encode()), timeout=30).read().decode())

def auth():
    import http.server, webbrowser
    c = client(); got = {}
    class H(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            got.update(urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)); self.send_response(200); self.send_header('Content-Type', 'text/html'); self.end_headers()
            self.wfile.write(b'<h2>Done. You can close this tab and go back to the terminal.</h2>')
        def log_message(self, *x): pass
    srv = http.server.HTTPServer(('127.0.0.1', 0), H); port = srv.server_address[1]; url = auth_url(c, port)
    print('Your browser will open Google\'s own sign-in page. Sign in there yourself and allow READ-ONLY access to YouTube Analytics.\nIf it does not open, paste this into your browser:\n' + url)
    webbrowser.open(url)
    while 'code' not in got and 'error' not in got: srv.handle_request()
    if 'error' in got: print('not allowed: ' + got['error'][0]); sys.exit(1)
    tok = post(c.get('token_uri', 'https://oauth2.googleapis.com/token'), {'code': got['code'][0], 'client_id': c['client_id'], 'client_secret': c['client_secret'], 'redirect_uri': f'http://127.0.0.1:{port}', 'grant_type': 'authorization_code'})
    tok['got'] = datetime.datetime.now().timestamp(); os.makedirs(HOME, exist_ok=True); json.dump(tok, open(TOKEN, 'w')); print(f'signed in. Token saved at {TOKEN} (on this PC only; never in the project).')

def access():
    if not os.path.exists(TOKEN): print('not signed in yet: python tools/yt_stats.py auth'); sys.exit(2)
    t = json.load(open(TOKEN)); c = client()
    if datetime.datetime.now().timestamp() > t.get('got', 0) + t.get('expires_in', 0) - 60:
        n = post(c.get('token_uri', 'https://oauth2.googleapis.com/token'), {'refresh_token': t['refresh_token'], 'client_id': c['client_id'], 'client_secret': c['client_secret'], 'grant_type': 'refresh_token'})
        t.update(n); t['got'] = datetime.datetime.now().timestamp(); json.dump(t, open(TOKEN, 'w'))
    return t['access_token']

def report_url(video_id, start, end, metrics, dimensions=None, extra_filter=''):
    q = {'ids': 'channel==MINE', 'startDate': start, 'endDate': end, 'metrics': metrics, 'filters': f'video=={video_id}' + extra_filter}
    if dimensions: q['dimensions'] = dimensions; q['sort'] = dimensions
    return API + '?' + urllib.parse.urlencode(q)

def read_report(rep):
    """the API's table -> a list of dicts"""
    cols = [h['name'] for h in rep.get('columnHeaders', [])]
    return [dict(zip(cols, row)) for row in rep.get('rows', []) or []]

def curve_from_report(rows, dur):
    """elapsedVideoTimeRatio 0.01 .. 1.0 with audienceWatchRatio (1.0 = everyone who started) -> (seconds, percent)"""
    return [(round(float(r['elapsedVideoTimeRatio']) * dur, 2), round(float(r['audienceWatchRatio']) * 100, 1)) for r in rows]

def fetch(a):
    S = load(a.video); tok = access(); today = datetime.date.today().isoformat()
    start = a.start or S.get('uploaded') or '2026-01-01'; end = a.end or today
    def get(url): return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers={'Authorization': 'Bearer ' + tok}), timeout=30).read().decode())
    basic = read_report(get(report_url(a.id, start, end, 'views,averageViewPercentage,averageViewDuration,likes,shares,comments,subscribersGained')))
    if basic:
        b = basic[0]; S.update({'views': int(b.get('views', 0)), 'avg_viewed': round(float(b.get('averageViewPercentage', 0)), 1), 'avg_view_s': round(float(b.get('averageViewDuration', 0)), 1),
                                'likes': b.get('likes'), 'shares': b.get('shares'), 'comments': b.get('comments'), 'subs_gained': b.get('subscribersGained')})
    name = a.name or S.get('name', a.video); wp = R(f'src/data/{name}_words.json'); dur = a.dur
    if not dur and os.path.exists(wp):
        raw = json.load(open(wp, encoding='utf-8')); raw = raw if isinstance(raw, list) else raw.get('words', []); dur = float(raw[-1]['end']) + 0.5
    ret = read_report(get(report_url(a.id, start, end, 'audienceWatchRatio', 'elapsedVideoTimeRatio')))
    if ret and dur: S['curve'] = write_curve(a.video, curve_from_report(ret, dur), today)
    elif ret: print('  the curve came back but the video length is unknown: give --dur <seconds> or --name <words name>')
    S.update({'video_id': a.id, 'name': name, 'measured': today, 'source': 'YouTube Analytics API'})
    save(a.video, S); print(f"saved docs/{a.video}/stats.json  views {S.get('views')} · average viewed {S.get('avg_viewed')} %" + ('' if S.get('stayed') is not None else '\n  "Stayed to watch" is not in the API: read it in Studio and add it with  python tools/yt_stats.py manual ' + a.video + ' --stayed <number>'))
    after(a.video, S)

def selftest():
    passed, failed = 0, []
    def ok(c, what):
        nonlocal passed
        if c: passed += 1
        else: failed.append(what)
    ok(parse_curve('0:167, 2:140 5:110%') == [(0.0, 167.0), (2.0, 140.0), (5.0, 110.0)], 'a typed curve is read')
    u = report_url('abcdefghijk', '2026-12-10', '2026-12-20', 'audienceWatchRatio', 'elapsedVideoTimeRatio'); q = urllib.parse.parse_qs(urllib.parse.urlparse(u).query)
    ok(u.startswith(API) and q['ids'] == ['channel==MINE'] and q['filters'] == ['video==abcdefghijk'] and q['dimensions'] == ['elapsedVideoTimeRatio'] and q['metrics'] == ['audienceWatchRatio'], 'the retention request is built as the API expects')
    q2 = urllib.parse.parse_qs(urllib.parse.urlparse(report_url('abcdefghijk', '2026-12-10', '2026-12-20', 'views,averageViewPercentage')).query); ok('dimensions' not in q2 and q2['startDate'] == ['2026-12-10'], 'the totals request has no dimension')
    rep = {'columnHeaders': [{'name': 'elapsedVideoTimeRatio'}, {'name': 'audienceWatchRatio'}], 'rows': [[0.01, 1.45], [0.5, 0.8], [1.0, 0.61]]}
    c = curve_from_report(read_report(rep), 40.0); ok(c == [(0.4, 145.0), (20.0, 80.0), (40.0, 61.0)], f'an API reply becomes seconds and percent ({c})')
    ok(read_report({'columnHeaders': [{'name': 'views'}]}) == [], 'an empty reply gives no rows')
    a = auth_url({'client_id': 'x'}, 5000); ok('yt-analytics.readonly' in urllib.parse.unquote(a) and 'access_type=offline' in a and '127.0.0.1%3A5000' in a, 'the sign-in page asks for read-only access and comes back to this PC')
    ok(not HOME.replace('\\', '/').startswith(ROOT.replace('\\', '/')), 'the token folder is outside the project')
    for f in failed: print('FAIL  ' + f)
    print(f'YT STATS: {"FAIL" if failed else "PASS"}  {passed + len(failed)} checks, {len(failed)} failed (the live API was not called)'); sys.exit(1 if failed else 0)

def main():
    if len(sys.argv) < 2: print(__doc__); sys.exit(2)
    cmd = sys.argv[1]
    if cmd == 'selftest': selftest()
    if cmd == 'auth': auth(); return
    if cmd == 'list':
        for sp in sorted(glob.glob(R('docs/*/stats.json'))):
            S = json.load(open(sp, encoding='utf-8')); print(f"  {os.path.basename(os.path.dirname(sp)):12s} stayed {S.get('stayed', '?'):>5} · average viewed {S.get('avg_viewed', '?'):>5} · {'curve' if S.get('curve') else 'no curve'} · {S.get('title', '')}")
        return
    ap = argparse.ArgumentParser(); ap.add_argument('cmd'); ap.add_argument('video')
    for k in ('title', 'name', 'version', 'uploaded', 'measured', 'curve', 'csv', 'script-md', 'next-change', 'notes', 'id', 'strip-image'): ap.add_argument('--' + k)
    ap.add_argument('--from', dest='start'); ap.add_argument('--to', dest='end')
    for k in ('stayed', 'avg-viewed', 'answer-at', 'dur'): ap.add_argument('--' + k, type=float)
    ap.add_argument('--views', type=int)
    a = ap.parse_args(); a.video_id = a.id
    if cmd == 'manual': manual(a)
    elif cmd == 'fetch':
        if not a.id: ap.error('fetch needs --id <the video id>')
        fetch(a)
    else: print(__doc__); sys.exit(2)

if __name__ == '__main__': main()
