#!/usr/bin/env python3
"""SIDE-BY-SIDE REEL (Ultra T34, 2026-12-20): two clips of the same length next to each other, each with a plain label,
with the sound of one of them. Used to show a rebuilt stretch beside the published one.

  python tools/side_by_side.py OLD.mp4 NEW.mp4 OUT.mp4 [--left "BEFORE"] [--right "AFTER"] [--audio right|left|none]
                                                      [--h 960] [--note "one line under the pictures"] [--sheet out.jpg --every 30]

The labels are drawn with OpenCV (this machine's ffmpeg has no working drawtext). The pictures are never stretched: each is
scaled to the same height. If the clips differ in length the shorter one holds its last frame.
"""
import argparse, subprocess, sys
import cv2, numpy as np


def label(img, text, sub=None):
    h, w = img.shape[:2]
    bar = np.full((64 if not sub else 96, w, 3), 18, np.uint8)
    (tw, th), _ = cv2.getTextSize(text, cv2.FONT_HERSHEY_DUPLEX, 1.0, 2)
    cv2.putText(bar, text, ((w - tw) // 2, 42), cv2.FONT_HERSHEY_DUPLEX, 1.0, (240, 240, 240), 2, cv2.LINE_AA)
    if sub:
        (sw, _), _ = cv2.getTextSize(sub, cv2.FONT_HERSHEY_SIMPLEX, 0.55, 1)
        cv2.putText(bar, sub, ((w - sw) // 2, 78), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (170, 170, 170), 1, cv2.LINE_AA)
    return np.vstack([bar, img])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('old'); ap.add_argument('new'); ap.add_argument('out')
    ap.add_argument('--left', default='BEFORE'); ap.add_argument('--right', default='AFTER')
    ap.add_argument('--left-sub', default=None); ap.add_argument('--right-sub', default=None)
    ap.add_argument('--audio', default='right', choices=['right', 'left', 'none'])
    ap.add_argument('--h', type=int, default=960); ap.add_argument('--sheet', default=None); ap.add_argument('--every', type=int, default=30)
    a = ap.parse_args()
    A, B = cv2.VideoCapture(a.old), cv2.VideoCapture(a.new)
    if not A.isOpened() or not B.isOpened():
        print('cannot open one of the clips'); sys.exit(2)
    fps = A.get(cv2.CAP_PROP_FPS) or 30
    nA, nB = int(A.get(cv2.CAP_PROP_FRAME_COUNT)), int(B.get(cv2.CAP_PROP_FRAME_COUNT))
    n = max(nA, nB)

    def fit(f):
        h, w = f.shape[:2]; k = a.h / h
        return cv2.resize(f, (int(round(w * k / 2)) * 2, a.h), interpolation=cv2.INTER_AREA)

    proc, lastA, lastB, picks = None, None, None, []
    for i in range(n):
        okA, fA = A.read(); okB, fB = B.read()
        lastA = fit(fA) if okA else lastA; lastB = fit(fB) if okB else lastB
        if lastA is None or lastB is None:
            print('a clip has no frames'); sys.exit(2)
        gap = np.full((lastA.shape[0] + (96 if (a.left_sub or a.right_sub) else 64), 12, 3), 0, np.uint8)
        frame = np.hstack([label(lastA, a.left, a.left_sub or (' ' if a.right_sub else None)), gap, label(lastB, a.right, a.right_sub or (' ' if a.left_sub else None))])
        if frame.shape[0] % 2: frame = frame[:-1]
        if proc is None:
            h, w = frame.shape[:2]
            cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-']
            if a.audio != 'none':
                cmd += ['-i', a.new if a.audio == 'right' else a.old, '-map', '0:v', '-map', '1:a?', '-c:a', 'aac', '-b:a', '192k', '-shortest']
            cmd += ['-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', a.out]
            proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        proc.stdin.write(frame.tobytes())
        if a.sheet and i % a.every == a.every // 2:
            small = cv2.resize(frame, (frame.shape[1] // 3, frame.shape[0] // 3), interpolation=cv2.INTER_AREA)
            cv2.putText(small, f'{i / fps:.1f}s', (6, small.shape[0] - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 1, cv2.LINE_AA)
            picks.append(small)
    proc.stdin.close(); rc = proc.wait()
    if a.sheet and picks:
        cols = 4
        while len(picks) % cols: picks.append(np.zeros_like(picks[0]))
        cv2.imwrite(a.sheet, np.vstack([np.hstack(picks[r:r + cols]) for r in range(0, len(picks), cols)]), [cv2.IMWRITE_JPEG_QUALITY, 86])
    print(f'{a.out}: {n} frames at {fps:.0f} fps (left {nA}, right {nB}), ffmpeg exit {rc}')
    sys.exit(rc)


if __name__ == '__main__':
    main()
