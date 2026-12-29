#!/usr/bin/env python
"""qa_cut_flash.py: no stray frame at a cut (found on faith2, 2026-12-29).

What it looks for. A frame that is very different from the frame BEFORE it and from the frame AFTER it: one wrong
picture, or one black frame, that flashes for 1/30 s. On faith2 the last frame of eight kept shots drew the NEXT
shot of the old video, and at three cuts nothing at all (black). The full check run only said "one-frame snap" in a
long list, and every still that was looked at was a frame in the middle of a shot.

  python tools/qa_cut_flash.py <video.mp4> [--thresh 18] [--sheet out/qa/<name>_cut_flash.jpg]
  python tools/qa_cut_flash.py --self-test

It prints every stray frame with its time, and ends with  CUT FLASH: PASS  or  CUT FLASH: FAIL (n).
With --sheet it also writes one picture: for each find, the frame before, the stray frame, the frame after.

HONEST LIMITS. It compares small grey pictures (108 x 192), so a stray frame that looks almost like its
neighbours is not found (a label that stays one frame too long over the next shot, for example). A designed
one-frame flash of white (lightning, a camera flash) is found too: look, then say why it stays. Two very short
shots in a row (each one frame long) cannot be told from a stray frame, and should not exist anyway.
"""
import argparse
import subprocess
import sys

import numpy as np

W, H = 108, 192


def frames_of(mp4):
    out = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
                         capture_output=True).stdout
    n = len(out) // (W * H)
    return np.frombuffer(out[:n * W * H], np.uint8).reshape(n, H, W).astype(np.float32)


def fps_of(mp4):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', mp4],
                       capture_output=True, text=True).stdout.strip()
    try:
        a, b = r.split('/')
        return float(a) / float(b)
    except Exception:
        return 30.0


def find(fr, thresh):
    """indexes of frames that differ by more than `thresh` (mean grey levels) from BOTH neighbours, while the two
    neighbours on each side are steady (so a fast move, where every frame differs, is not a find)"""
    d = np.abs(fr[1:] - fr[:-1]).mean(axis=(1, 2))   # d[i] = frame i -> i+1
    hits = []
    for i in range(1, len(fr) - 1):
        if d[i - 1] > thresh and d[i] > thresh:
            before = d[i - 2] if i >= 2 else 0.0
            after = d[i + 1] if i + 1 < len(d) else 0.0
            # one side may still be moving a little (the next shot's first frames often move): a find needs one quiet side, and no side as
            # wild as a cut
            if min(before, after) < thresh * 0.5 and max(before, after) < thresh:
                hits.append((i, float(d[i - 1]), float(d[i]), float(fr[i].mean())))
    return hits


def sheet(mp4, hits, path):
    from PIL import Image
    w, h = 270, 480
    rows = []
    for i, *_ in hits[:24]:
        out = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vf', f"select='between(n,{i - 1},{i + 1})',scale={w}:{h}", '-fps_mode', 'passthrough',
                              '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        k = len(out) // (w * h * 3)
        row = Image.new('RGB', (w * 3, h))
        for j in range(min(3, k)):
            row.paste(Image.frombytes('RGB', (w, h), out[j * w * h * 3:(j + 1) * w * h * 3]), (j * w, 0))
        rows.append(row)
    if not rows:
        return
    sh = Image.new('RGB', (w * 3, h * len(rows)))
    for j, r in enumerate(rows):
        sh.paste(r, (0, j * h))
    sh.save(path, quality=88)


def self_test():
    rng = np.random.default_rng(7)
    a = np.full((H, W), 60, np.float32) + rng.normal(0, 1, (H, W)).astype(np.float32)
    b = np.full((H, W), 170, np.float32) + rng.normal(0, 1, (H, W)).astype(np.float32)
    clean = np.stack([a] * 10 + [b] * 10)                                  # one plain cut
    black = np.stack([a] * 10 + [np.zeros((H, W), np.float32)] + [b] * 10)  # a black frame at the cut
    stray = np.stack([a] * 9 + [b] + [a * 0 + 120] * 10)                    # the last frame of a shot is another picture
    move = np.stack([np.roll(a + np.linspace(0, 120, W, dtype=np.float32), 9 * k, axis=1) for k in range(20)])  # a fast move
    ok = [
        ('a plain cut is no find', len(find(clean, 18)) == 0),
        ('a black frame at a cut is found', [h[0] for h in find(black, 18)] == [10]),
        ('a stray last frame is found', [h[0] for h in find(stray, 18)] == [9]),
        ('a fast move is no find', len(find(move, 18)) == 0),
    ]
    for name, good in ok:
        print(('ok   ' if good else 'FAIL ') + name)
    print('SELF-TEST: ' + ('PASS' if all(g for _, g in ok) else 'FAIL'))
    return 0 if all(g for _, g in ok) else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('mp4', nargs='?')
    ap.add_argument('--thresh', type=float, default=18.0)
    ap.add_argument('--sheet')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.mp4:
        ap.error('give a video')
    fr = frames_of(a.mp4)
    fps = fps_of(a.mp4)
    hits = find(fr, a.thresh)
    print(f'{a.mp4}: {len(fr)} frames at {fps:.0f} a second')
    for i, d0, d1, mean in hits:
        kind = 'a BLACK frame' if mean < 8 else 'a stray frame'
        print(f'  frame {i} ({i / fps:.2f} s): {kind} (differs {d0:.0f} from the frame before and {d1:.0f} from the frame after)')
    if a.sheet and hits:
        sheet(a.mp4, hits, a.sheet)
        print(f'  sheet: {a.sheet} (before, the stray frame, after)')
    print('CUT FLASH: ' + ('PASS' if not hits else f'FAIL ({len(hits)})'))
    return 0 if not hits else 1


if __name__ == '__main__':
    sys.exit(main())
