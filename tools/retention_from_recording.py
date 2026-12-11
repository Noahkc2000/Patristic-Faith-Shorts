#!/usr/bin/env python3
"""retention_from_recording.py — read the YouTube Studio "Audience retention" curve out of a phone SCREEN RECORDING and line it up
with the video's words (2026-12-09).

How the owner makes the recording: YouTube Studio app → the Short → Analytics → Overview → Audience retention → start a screen
recording and let the video play to the end (the curve is drawn in full on every frame).

  python3 tools/retention_from_recording.py recording.mp4 src/data/<name>_words.json [--dur 52] [--step 2] [--csv out.csv]

Prints retention every --step seconds with the words spoken in that window, flags the steepest drops, and gives:
  • START (0 s, can exceed 100 % because of rewatches/loops)  • HOOK LOSS (0→8 s)  • MIDDLE slope  • END DROP (last 4 s).
Add --stayed <%> for the two-checkpoint diagnosis (tools/diagnose_retention.py).
Reads the curve from a frame near the end of the recording: pink line pixels; scale from the grey 100 % / 66 % / 33 % gridlines.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image


def grab(video, t):
    out = os.path.join(tempfile.mkdtemp(), 'f.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', video, '-frames:v', '1', out], check=True)
    return np.asarray(Image.open(out).convert('RGB')).astype(int)


def duration(video):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())


def words_of(path):
    w = json.load(open(path))
    if isinstance(w, dict):
        w = w.get('words', w.get('segments', []))
    out = []
    for x in w:
        s = x.get('start', x.get('s'))
        t = x.get('word', x.get('w', x.get('text', '')))
        if s is not None:
            out.append((float(s), str(t).strip()))
    return out


def read_curve(img):
    H, W = img.shape[:2]
    R, G, B = img[..., 0], img[..., 1], img[..., 2]
    pink = (R > 180) & (G < 130) & (B > 90) & (B < 200)
    pink[: int(H * 0.3)] = False          # ignore the red progress bar / video area at the top
    pink[int(H * 0.75):] = False
    # gridlines: thin grey rows (R≈B, G a bit lower, value 35–50) across most of the chart width
    grey = (R > 34) & (R < 52) & (abs(R - B) <= 3) & (G <= R) & (G >= R - 8)
    cols = slice(int(W * 0.3), int(W * 0.85))
    rows = [y for y in range(int(H * 0.3), int(H * 0.75)) if grey[y, cols].mean() > 0.55]
    groups = []
    for y in rows:
        if groups and y - groups[-1][-1] <= 3:
            groups[-1].append(y)
        else:
            groups.append([y])
    lines = [sum(g) / len(g) for g in groups]
    if len(lines) < 3:
        sys.exit('Could not find the 100 % / 66 % / 33 % gridlines — send a recording of the Audience retention screen.')
    y100, y33 = lines[0], lines[2]
    per = (y33 - y100) / 67.0
    # keep only the chart box: between the gridlines' left/right ends, from ~70 % above "100 %" down to the 0 % line
    gy = int(round(y100))
    gx = np.where(grey[gy - 1:gy + 2].any(axis=0))[0]
    gl, gr = int(gx.min()), int(gx.max())
    box = np.zeros_like(pink)
    box[max(0, int(y100 - 70 * per)):int(y100 + 101 * per), gl:gr + 1] = True
    pink &= box
    xs = [x for x in range(W) if pink[:, x].any()]
    x0, x1 = min(xs), max(xs)
    return pink, x0, x1, y100, per


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('recording')
    ap.add_argument('words')
    ap.add_argument('--dur', type=float, help='video length in seconds (default: last word + 1 s)')
    ap.add_argument('--step', type=float, default=2.0)
    ap.add_argument('--csv')
    ap.add_argument('--stayed', type=float, help='"Stayed to watch" %% from Studio → adds the two-checkpoint diagnosis')
    ap.add_argument('--answer-at', type=float, help='second the hook question is answered')
    a = ap.parse_args()
    words = words_of(a.words)
    dur = a.dur or (words[-1][0] + 1.0)
    img = grab(a.recording, max(0.5, duration(a.recording) - 3))
    pink, x0, x1, y100, per = read_curve(img)
    pts = []
    t = 0.0
    while t <= dur + 1e-6:
        x = int(round(x0 + (x1 - x0) * t / dur))
        ys = np.where(pink[:, max(x - 1, x0):min(x + 2, x1 + 1)])[0]
        if len(ys):
            pts.append((t, 100 - (float(np.median(ys)) - y100) / per))
        t += a.step
    if not pts:
        sys.exit('No curve found.')
    print(f'\nRetention curve ({len(pts)} points, {dur:.0f} s video)\n')
    print('  time   ret%   change  words in this window')
    drops = []
    for i, (t, r) in enumerate(pts):
        prev = pts[i - 1][1] if i else r
        d = r - prev
        nxt = pts[i + 1][0] if i + 1 < len(pts) else t + a.step
        ws = ' '.join(w for s, w in words if t <= s < nxt)
        flag = ' <<' if i and d <= -6 and t > a.step else ''
        print(f'  {t:5.1f}  {r:5.0f}   {d:+5.0f}   {ws[:70]}{flag}')
        if i:
            drops.append((d, pts[i - 1][0], t))
    r = dict(pts)
    start = pts[0][1]
    at8 = min(pts, key=lambda p: abs(p[0] - 8))[1]
    mid = [p for p in pts if 10 <= p[0] <= dur - 6]
    slope = (mid[-1][1] - mid[0][1]) / (mid[-1][0] - mid[0][0]) if len(mid) > 1 else 0
    end4 = min(pts, key=lambda p: abs(p[0] - (dur - 4)))[1]
    print(f'\n  START {start:.0f} %  (above 100 % = people rewatching the opening / the loop works)')
    print(f'  HOOK LOSS 0→8 s: {start - at8:.0f} points   MIDDLE slope: {slope:.2f} points/s   END DROP last 4 s: {end4 - pts[-1][1]:.0f} points')
    print('\n  Steepest windows after the first 2 s:')
    for d, t0, t1 in sorted([x for x in drops if x[1] >= a.step])[:4]:
        ws = ' '.join(w for s, w in words if t0 <= s < t1)
        print(f'    {t0:4.0f}–{t1:<4.0f} s  {d:+.0f}   "{ws}"')
    if a.csv:
        with open(a.csv, 'w') as f:
            f.write('t,retention\n' + ''.join(f'{t:.1f},{v:.1f}\n' for t, v in pts))
    if a.stayed is not None:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        from diagnose_retention import diagnose
        found, m = diagnose(a.stayed, pts, dur, a.answer_at, words)
        print(f'\n  DIAGNOSIS (diagnose_retention.py)  A stayed {a.stayed:.0f} % · B at ~12 s {m["b_rel"]:.0f} % of the start')
        for i, (label, detail, fix) in enumerate(found, 1):
            print(f'  {i}. {label}: {detail}\n     FIX: {fix}')


if __name__ == '__main__':
    main()
