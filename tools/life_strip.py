"""LIFE STRIP (stage 2, how alive the people are, 2026-12-25).

Makes two pictures from a stretch of a finished mp4, so a "dead hold" that tools/qa_life.py names can be LOOKED at:

  1. a STRIP: N frames of the stretch side by side (optionally cropped to one person),
  2. a MOTION MAP: the middle frame in grey, with everything that changed during the stretch painted orange.
     Where nothing is orange, nothing moved in those seconds.

  python tools/life_strip.py <video.mp4> --from 954 --to 1035 [--n 8] [--crop x,y,w,h] [--out out/characters/stage2/strips/name]
                             [--h 640] [--label "text"] [--thr 10]

It also prints the share of the (cropped) picture that changed at all. Reads the mp4 only: no render, no lock needed.
"""
import argparse
import os
import sys

import cv2
import numpy as np


def read_frames(path, a, b):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        print(f'cannot open {path}')
        sys.exit(2)
    cap.set(cv2.CAP_PROP_POS_FRAMES, a)
    out = []
    for _ in range(a, b + 1):
        ok, fr = cap.read()
        if not ok:
            break
        out.append(fr)
    cap.release()
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--from', dest='a', type=int, required=True)
    ap.add_argument('--to', dest='b', type=int, required=True)
    ap.add_argument('--n', type=int, default=8)
    ap.add_argument('--crop', default=None, help='x,y,w,h in the video\'s pixels')
    ap.add_argument('--out', default=None)
    ap.add_argument('--h', type=int, default=640, help='height of each frame in the strip')
    ap.add_argument('--thr', type=int, default=10, help='grey levels a pixel must change to count as moved')
    ap.add_argument('--label', default=None)
    ap.add_argument('--nomap', action='store_true')
    args = ap.parse_args()

    frames = read_frames(args.video, args.a, args.b)
    if len(frames) < 2:
        print('too few frames read')
        sys.exit(2)
    if args.crop:
        x, y, w, h = [int(v) for v in args.crop.split(',')]
        frames = [f[y:y + h, x:x + w] for f in frames]
    base = args.out or os.path.join('out', 'characters', 'stage2', 'strips', f'{os.path.splitext(os.path.basename(args.video))[0]}_{args.a}_{args.b}')
    os.makedirs(os.path.dirname(base), exist_ok=True)

    # 1. the strip
    idx = np.linspace(0, len(frames) - 1, min(args.n, len(frames))).round().astype(int)
    H = args.h
    cells = []
    for i in idx:
        f = frames[i]
        s = H / f.shape[0]
        c = cv2.resize(f, (max(1, int(round(f.shape[1] * s))), H), interpolation=cv2.INTER_AREA)
        cv2.rectangle(c, (0, 0), (150, 34), (0, 0, 0), -1)
        cv2.putText(c, f'f {args.a + int(i)}', (6, 25), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2, cv2.LINE_AA)
        cells.append(c)
        cells.append(np.full((H, 6, 3), 255, np.uint8))
    strip = np.hstack(cells[:-1])
    if args.label:
        bar = np.full((44, strip.shape[1], 3), 255, np.uint8)
        cv2.putText(bar, args.label, (8, 31), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 0, 0), 2, cv2.LINE_AA)
        strip = np.vstack([bar, strip])
    cv2.imwrite(base + '_strip.png', strip)

    # 2. the motion map: per pixel, the biggest change against the frame before it, and the whole range over the stretch
    g = np.stack([cv2.GaussianBlur(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (5, 5), 0).astype(np.int16) for f in frames])
    rng = (g.max(axis=0) - g.min(axis=0)).astype(np.uint8)
    moved = rng >= args.thr
    share = float(moved.mean()) * 100
    # frame-to-frame: how many frames show ANY change (more than 0.05 % of the pixels)
    per = [float((np.abs(g[i] - g[i - 1]) >= args.thr).mean()) * 100 for i in range(1, len(g))]
    still_frames = sum(1 for p in per if p < 0.05)
    print(f'{os.path.basename(args.video)} frames {args.a} to {args.b}: {share:.1f} % of the picture changed at all; '
          f'{still_frames} of {len(per)} frame steps show no change (under 0.05 % of the pixels).')
    if not args.nomap:
        mid = frames[len(frames) // 2]
        grey = cv2.cvtColor(cv2.cvtColor(mid, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
        grey = (grey * 0.55 + 255 * 0.25).astype(np.uint8)
        heat = grey.copy()
        k = np.clip((rng.astype(np.float32) - args.thr) / 60.0, 0, 1)[..., None]
        orange = np.zeros_like(grey)
        orange[:] = (0, 120, 255)
        heat = np.where(moved[..., None], (grey * (1 - (0.45 + 0.55 * k)) + orange * (0.45 + 0.55 * k)).astype(np.uint8), grey)
        s = H / heat.shape[0]
        heat = cv2.resize(heat, (max(1, int(round(heat.shape[1] * s))), H), interpolation=cv2.INTER_AREA)
        cv2.imwrite(base + '_map.png', heat)
    print(base + '_strip.png')


if __name__ == '__main__':
    main()
