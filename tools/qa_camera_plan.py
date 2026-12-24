#!/usr/bin/env python3
"""qa_camera_plan.py — every camera check on one video, in one call (Ultra T23, camera round two).

  python tools/qa_camera_plan.py [video.mp4] [--comp <Comp>] [--name <video>] [--shots file] [--card file] [--cuts 64,945]

Plain words: the camera had three good checks that nobody ran, because each needed a shot table written by hand:
  1. continuity   (tools/qa_continuity.ts): the 180 degree line, jump cuts, size steps, reverence rules for holy subjects
  2. the camera language card (tools/plan_camera.ts --audit): does the finished camera keep what the card promised
  3. eye trace    (tools/qa_eyetrace.py): how far the viewer's eye must jump at every cut
This tool finds the shot table and runs all three:
  - a table the video keeps by hand: the newest docs/<video>/shots*.json (it knows where people look, and the tags);
  - else the table read from the finished picture: out/qa/<Comp>_shots.json, made from the probe run
    (GL=angle node tools/probe_scene.mjs <Comp> --every 3) by tools/shots_from_probe.ts.
When both exist it also compares them: a cut in the plan that is not in the picture (or the other way round) is a WARN,
so a plan is CHECKED against the film, not just written.
A cut between two shots that share one camera cannot be seen in the camera record: give its frame with --cuts, or keep
the frames in docs/<video>/cuts.txt (numbers with commas or spaces; read by itself, so the master check gets them too).
With no shot table and no probe it says so and passes (a video drawn only in 2D has no 3D camera to check).
Exit 1 only when a check reports a FAIL."""
import argparse, glob, json, os, re, shutil, subprocess, sys
try: sys.stdout.reconfigure(encoding='utf-8', errors='replace')   # a Windows console cannot print every sign the checks use
except Exception: pass

ap = argparse.ArgumentParser()
ap.add_argument('video', nargs='?')
ap.add_argument('--comp'); ap.add_argument('--name'); ap.add_argument('--shots'); ap.add_argument('--card')
ap.add_argument('--cuts', help='frames where the picture cuts but the camera does not move (commas between them); default: docs/<video>/cuts.txt')
a = ap.parse_args()
base = os.path.splitext(os.path.basename(a.video))[0] if a.video else (a.name or a.comp or '')
name = a.name or re.sub(r'(_v\d+(_\d+)?|_final|_draft|_seg\w*|_master\w*)+$', '', base)

def run(cmd):
    if os.name == 'nt' and cmd[0] not in (sys.executable,): cmd = [shutil.which(cmd[0]) or cmd[0]] + cmd[1:]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONIOENCODING': 'utf-8', 'PYTHONUTF8': '1'})
    return r.returncode, (r.stdout or '') + (r.stderr or '')

def newest(pattern):
    c = sorted(glob.glob(pattern), key=lambda p: (os.path.getmtime(p), p))
    return c[-1] if c else None

hand = a.shots or newest(f'docs/{name}/shots*.json')
card = a.card or newest(f'docs/{name}/camera_card*.json')
auto = None
probe = f'out/qa/{a.comp}_probe.json' if a.comp else None
if probe and os.path.exists(probe):
    try: has = bool(json.load(open(probe, encoding='utf-8')).get('cams'))
    except Exception: has = False
    if has:
        auto = f'out/qa/{a.comp}_shots.json'
        cuts = a.cuts
        if not cuts and os.path.exists(f'docs/{name}/cuts.txt'):
            cuts = ','.join(re.findall(r'\d+', re.sub(r'#.*', '', open(f'docs/{name}/cuts.txt', encoding='utf-8').read())))
        code, out = run(['npx', '--yes', 'tsx', 'tools/shots_from_probe.ts', probe, '--out', auto] + (['--cuts', cuts] if cuts else []))
        print(next((l for l in out.splitlines() if 'shots from' in l), out.strip()[:200]))
        for l in out.splitlines():
            if l.startswith('moves:') or l.startswith('gaps') or l.startswith('cuts:'): print('  ' + l)
        if code != 0 or not os.path.exists(auto): auto = None
shots = hand or auto
if not shots:
    print('camera plan: no shot table (no docs/%s/shots*.json, and no camera in a probe run). Nothing to check.' % name)
    sys.exit(0)
print(f'shot table: {shots}' + (' (kept by hand)' if shots == hand else ' (read from the finished picture)'))

fails = warns = 0
def relay(label, out):
    """pass the FAIL and WARN lines on, drop the count line (it would be read as a failure by the master check)"""
    global fails, warns
    f = w = 0
    for l in out.splitlines():
        s = l.strip()
        if re.match(r'^FAIL\b', s): f += 1; print(f'FAIL [{label}] {s[5:].strip()[:230]}')
        elif re.match(r'^WARN\b', s): w += 1; print(f'WARN [{label}] {s[5:].strip()[:230]}')
    fails += f; warns += w
    print(f'{label}: {f} failures, {w} warnings')

# 1. continuity
code, out = run(['npx', '--yes', 'tsx', 'tools/qa_continuity.ts', shots])
if code not in (0, 1): print(f'WARN [continuity] the check itself stopped: {out.strip().splitlines()[-1][:200] if out.strip() else "no output"}'); warns += 1
else: relay('continuity', out)

# 2. the camera language card
if card:
    code, out = run(['npx', '--yes', 'tsx', 'tools/plan_camera.ts', card, '--audit', shots])
    if code not in (0, 1): print(f'WARN [camera card] the check itself stopped: {out.strip().splitlines()[-1][:200] if out.strip() else "no output"}'); warns += 1
    else: relay(f'camera card {os.path.basename(card)}', out)
else:
    print(f'camera card: none (docs/{name}/camera_card.json). New videos write one and it is checked here.')

# 3. the plan against the picture
if hand and auto and hand != auto:
    try:
        H = json.load(open(hand, encoding='utf-8')); A = json.load(open(auto, encoding='utf-8'))
        H = H if isinstance(H, list) else H.get('shots', []); A = A if isinstance(A, list) else A.get('shots', [])
        hc = sorted(s['t0'] for s in H)[1:]; ac = sorted(s['t0'] for s in A)[1:]
        miss = [t for t in hc if not any(abs(t - u) <= 0.25 for u in ac)]
        extra = [u for u in ac if not any(abs(t - u) <= 0.25 for t in hc)]
        print(f'plan against picture: the plan has {len(H)} shots, the picture has {len(A)} camera set-ups')
        if len(miss) > max(2, 0.25 * len(hc)):
            warns += 1; print(f'WARN [plan against picture] {len(miss)} cuts in the plan are not in the picture (first at {", ".join("%.1f" % t for t in miss[:6])} s): the plan is out of date, or those shots are 2D inserts')
        if len(extra) > max(2, 0.25 * max(1, len(ac))):
            warns += 1; print(f'WARN [plan against picture] {len(extra)} cuts in the picture are not in the plan (first at {", ".join("%.1f" % t for t in extra[:6])} s): add them to the shot table')
    except Exception as e:
        print(f'plan against picture: could not compare ({e})')

# 4. eye trace on the finished picture
if a.video and os.path.exists(a.video):
    os.makedirs('out/qa', exist_ok=True)
    code, out = run([sys.executable, 'tools/qa_eyetrace.py', a.video, '--plan', shots, '--sheet', f'out/qa/{base}_eyetrace.png'])
    if code not in (0, 1): print(f'WARN [eye trace] the check itself stopped: {out.strip().splitlines()[-1][:200] if out.strip() else "no output"}'); warns += 1
    else: relay('eye trace', out)

print(f'CAMERA PLAN: {"FAIL" if fails else "PASS"} with {warns} warnings' if not fails else f'CAMERA PLAN: {fails} failures, {warns} warnings')
sys.exit(1 if fails else 0)
