#!/usr/bin/env python3
"""qa_frames.py — automatic "picture critic" for a rendered video (assessment 2026-12-09).

Catches by numbers what the moment_v2 review caught by eye:
  WASHOUT  — too much of the frame near white (the resurrection bloom at 0:32 drowned the tomb and the figure)
  DULL     — the "cardboard set" signature: mid values, no light accents, little detail (end shot 0:34–0:40)
  SOFT     — little surface detail overall (bloom / fog / haze washing a shot: the reveal at 0:32)
  MURKY    — low value range (no darks or no lights: the squint test fails)
  NOFOCUS  — nothing stands out in saturation or value (no focal subject)
  DARKVOID — mostly near-black

Usage:  python3 tools/qa_frames.py video.mp4 [--fps 2] [--sheet out/qa_frames.png]
Prints one line per sampled frame + a summary; exit code 1 if any FAIL. Captions sit in y 62–72 % (CAPTION_LOCK) and are
excluded from the measurements so white letters don't count as washout or detail.
Thresholds are tuned on moment_v2 (good shots pass, the two weak shots fail) — adjust with care.
"""
import argparse, subprocess, sys
import numpy as np

W, H = 270, 480          # analysis size (9:16)

def frames(path, fps):
    cmd = ['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'fps={fps},scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = W * H * 3
    i = 0
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield i / fps, np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32) / 255.0
        i += 1

def _box(a, k):
    c = np.cumsum(np.cumsum(np.pad(a, ((k, k), (k, k)), mode='edge'), 0), 1)
    return (c[2 * k:, 2 * k:] - c[:-2 * k, 2 * k:] - c[2 * k:, :-2 * k] + c[:-2 * k, :-2 * k]) / (4 * k * k)

def analyse(img):
    lum = 0.2126 * img[..., 0] + 0.7152 * img[..., 1] + 0.0722 * img[..., 2]
    mx, mn = img.max(-1), img.min(-1)
    sat = np.where(mx > 1e-3, (mx - mn) / np.maximum(mx, 1e-3), 0)
    mask = np.ones_like(lum, bool)
    mask[int(H * 0.60):int(H * 0.75), :] = False          # caption band
    mask[:int(H * 0.04), :] = False                        # top bar
    L = lum[mask]
    p5, p95 = np.percentile(L, [5, 95])
    # detail: mean gradient of a slightly blurred image (film grain is removed by the blur, real edges and texture stay)
    b = _box(lum, 3)[:H, :W]
    g = np.zeros_like(lum)
    g[:, :W - 1] += np.abs(np.diff(b, axis=1)); g[:H - 1] += np.abs(np.diff(b, axis=0))
    S = sat[mask]
    return dict(blown=float((L > 0.92).mean()), hi=float((L > 0.70).mean()), dark=float((L < 0.06).mean()),
                range=float(p95 - p5), mean=float(L.mean()), detail=float(g[mask].mean()),
                focal=float(np.percentile(S, 97) - np.median(S)))

def judge(m):
    f = []
    if m['blown'] > 0.30: f.append(('FAIL', f"WASHOUT {m['blown']:.0%} near-white"))
    elif m['blown'] > 0.15: f.append(('WARN', f"WASHOUT {m['blown']:.0%} near-white"))
    if m['range'] < 0.22: f.append(('FAIL', f"MURKY value range {m['range']:.2f}"))
    elif m['range'] < 0.33: f.append(('WARN', f"MURKY value range {m['range']:.2f} (squint test: no clear darks/lights)"))
    # DULL = the "cardboard set" signature: mid values, no light accents, little surface detail
    if m['range'] < 0.5 and m['hi'] < 0.02 and m['detail'] < 0.013:
        f.append(('WARN', f"DULL no light accents + little detail (range {m['range']:.2f}, detail {m['detail']:.4f}) — add texture, a lit focal area, darker accents"))
    elif m['detail'] < 0.0100:
        f.append(('WARN', f"SOFT little surface detail ({m['detail']:.4f}) — bloom/fog/haze may be washing the shot"))
    if m['focal'] < 0.12 and m['range'] < 0.4: f.append(('WARN', 'NOFOCUS nothing stands out in colour or value'))
    if m['dark'] > 0.6: f.append(('WARN', f"DARKVOID {m['dark']:.0%} near-black"))
    return f

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--fps', type=float, default=2)
    a = ap.parse_args()
    fails = warns = 0
    runs = {}
    print(f"{'time':>6}  blown  range detail focal  flags")
    for t, img in frames(a.video, a.fps):
        m = analyse(img)
        fl = judge(m)
        fails += sum(1 for s, _ in fl if s == 'FAIL'); warns += sum(1 for s, _ in fl if s == 'WARN')
        for s, msg in fl:
            runs.setdefault(msg.split()[0], []).append(t)
        print(f"{t:6.1f}  {m['blown']:5.0%} {m['range']:5.2f} {m['detail']:.4f} {m['focal']:5.2f}  " + '; '.join(f'{s} {x}' for s, x in fl))
    print('\nSUMMARY')
    for k, ts in runs.items():
        print(f"  {k}: {len(ts)} samples, at {', '.join(f'{x:.1f}s' for x in ts[:12])}{' …' if len(ts) > 12 else ''}")
    print(f"  {'PASS' if fails == 0 else 'FAIL'} — {fails} FAIL, {warns} WARN")
    sys.exit(1 if fails else 0)

if __name__ == '__main__':
    main()
