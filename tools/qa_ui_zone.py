#!/usr/bin/env python3
"""UI-ZONE CHECK — is any readable word sitting where YouTube Shorts covers the picture? (both channels)

Owner 2026-12-12 (Forgive v5 → v6): the DEBT tablet, the one prop that told a muted viewer what the hook was about, sat in
the bottom 22 % of the frame, under the Short's title and channel name. Every other check passed. This one reads the words
on screen (tesseract OCR) every 0.5 s and flags any word in:
  · the BOTTOM 22 %  (title, channel name, description, music line)
  · the RIGHT 15 % below 45 % of the height  (like / comment / share / remix buttons)
Text that stays there ≥ 1 s = FAIL (a label, a prop's writing, a sign); a single sample = WARN (often a passing prop).
Captions live at 62–72 % and are never in these zones; if this flags a caption, the caption band is wrong.

Usage: python3 tools/qa_ui_zone.py video.mp4 [--every 0.5] [--conf 60]
Needs the `tesseract` program (cloud: apt-get install -y tesseract-ocr). Without it the check prints SKIP and passes."""
import argparse, os, shutil, subprocess, sys, tempfile

ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--every', type=float, default=0.5)
ap.add_argument('--conf', type=float, default=60)
a = ap.parse_args()

if not shutil.which('tesseract'):
    print('SKIP  UI-zone check: tesseract is not installed (apt-get install -y tesseract-ocr)')
    sys.exit(0)

tmp = tempfile.mkdtemp(prefix='uizone_')
subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', a.video, '-vf', f'fps={1 / a.every},scale=1080:-2', f'{tmp}/f%05d.png'], check=True)
frames = sorted(f for f in os.listdir(tmp) if f.endswith('.png'))

def words_in(path):
    r = subprocess.run(['tesseract', path, 'stdout', '--psm', '11', 'tsv'], capture_output=True, text=True)
    out = []
    lines = r.stdout.splitlines()
    for ln in lines[1:]:
        c = ln.split('\t')
        if len(c) < 12: continue
        txt = c[11].strip()
        try: conf = float(c[10])
        except ValueError: continue
        if conf < a.conf or len(txt) < 3 or sum(ch.isalpha() for ch in txt) < 3: continue
        x, y, w, h = (int(v) for v in c[6:10])
        out.append((txt, x + w / 2, y + h / 2))
    return out

W, H = 1080, 1920
hits = {}   # word -> list of (time, zone)
for i, f in enumerate(frames):
    t = i * a.every
    for txt, cx, cy in words_in(f'{tmp}/{f}'):
        zone = 'bottom 22 %' if cy > 0.78 * H else 'right 15 %' if (cx > 0.85 * W and cy > 0.45 * H) else None
        if zone: hits.setdefault(txt.upper(), []).append((t, zone))
shutil.rmtree(tmp, ignore_errors=True)

print(f'UI-ZONE CHECK — {os.path.basename(a.video)} ({len(frames)} samples every {a.every} s)')
fail = False
if not hits:
    print('  PASS  no readable words under the YouTube buttons / title area')
for word, ts in sorted(hits.items(), key=lambda kv: kv[1][0][0]):
    times = [t for t, _ in ts]
    run = max_run = 1
    for p, q in zip(times, times[1:]):
        run = run + 1 if abs(q - p - a.every) < 1e-6 else 1
        max_run = max(max_run, run)
    level = 'FAIL' if max_run >= 2 else 'WARN'
    fail |= level == 'FAIL'
    print(f'{level}  "{word}" in the {ts[0][1]} at {", ".join(f"{t:.1f}" for t in times[:10])} s — move it into the clear middle (y 20–72 %, x < 85 %)')
sys.exit(1 if fail else 0)
