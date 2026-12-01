#!/usr/bin/env python3
"""Automated picture QA (section H4 + H5). Exit code 1 on failure.
  H4 static-shot check: per-frame motion (frame differences, caption band masked) — flag any span > 4 s with near-zero motion.
  H5 crossfade check: flag frames that are a blend of the frames before and after a shot change (both > 15 % visible) for > 4 frames.
Usage: python3 tools/qa_video.py draft.mp4"""
import subprocess, sys
import numpy as np

path = sys.argv[1]
W, H = 54, 96


def frames(fps):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps={fps},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    f = np.frombuffer(raw, dtype=np.uint8).reshape(-1, H, W).astype(np.float64)
    f[:, int(380 / 1920 * H):int(780 / 1920 * H), :] = 0  # ignore the caption band
    return f

ok = True
f10 = frames(10)
d = np.abs(np.diff(f10, axis=0)).mean(axis=(1, 2))
still = d < 0.35
spans, cur = [], 0
for i, s in enumerate(still):
    cur = cur + 1 if s else 0
    if cur == 41: spans.append(round((i - 40) / 10, 1))
print(f'H4 static-shot check (> 4 s with near-zero motion): {"none" if not spans else spans}')
ok &= not spans

f30 = frames(30)
flag = np.zeros(len(f30), bool)
def coarse(X): return X.reshape(12, 8, 6, 9).mean(axis=(1, 3)).ravel()
for k in range(12, len(f30) - 12):
    F = f30[k]
    for gap in (4, 8, 12):
        A, B = f30[k - gap], f30[k + gap]
        AB = A - B
        dd = np.abs(AB).mean()
        if dd < 12: continue
        # a crossfade joins two DIFFERENT shots: their coarse layouts must not match (a zoom or pan keeps them alike)
        if np.corrcoef(coarse(A), coarse(B))[0, 1] > 0.8: continue
        a = float(((F - B) * AB).sum() / ((AB ** 2).sum() + 1e-9))
        res = np.abs(F - (a * A + (1 - a) * B)).mean()
        if 0.15 < a < 0.85 and res < 0.25 * dd:
            flag[k] = True
            break
runs, cur = [], 0
for i, fl in enumerate(flag):
    cur = cur + 1 if fl else 0
    if cur == 5: runs.append(round((i - 4) / 30, 2))
print(f'H5 crossfade check (two shots both visible > 15 % for > 4 frames): {"none" if not runs else runs}')
ok &= not runs
print('VIDEO QA: PASS' if ok else 'VIDEO QA: FAIL')
sys.exit(0 if ok else 1)
