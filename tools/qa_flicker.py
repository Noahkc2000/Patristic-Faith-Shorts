#!/usr/bin/env python3
"""qa_flicker.py: does part of the picture FLASH for single frames?

WHY (owner 2026-12-23, Nicholas: "whenever they are outside the floor seems to be flashing or flickering light"). The lane's
paving and the ground under it had their tops at the same height. Two surfaces in one place: the renderer showed one on
some frames and the other on other frames, so the whole floor jumped about 14 levels brighter for ONE frame, about one
frame in four. Every other check passed: the motion check looks at movement, not at brightness that jumps and comes back.

WHAT IT MEASURES. The picture is cut into blocks. Inside each shot, a block FLASHES on frame n when its brightness jumps
away from frame n-1 and frame n+1 by more than `--level` while those two neighbours agree with each other. A thing that
moves through a block changes it and it stays changed; a flash goes and comes back. A shot fails when a large part of
the picture flashes together several times.

  python tools/qa_flicker.py video.mp4                 (FAIL / WARN / PASS, one line a shot that flashes)
  python tools/qa_flicker.py video.mp4 --sheet out.jpg (a picture: where it flashes, shot by shot)
  python tools/qa_flicker.py --self-test

Exit code 1 on FAIL. Limits: it reads brightness only (a flash of colour at equal brightness is not seen); a real
lightning flash or a camera flash that the story asks for is reported too: name it with --allow "12.3-12.8".
"""
import argparse, sys
import numpy as np

BW, BH = 18, 32            # blocks across and down (60 px blocks on a 1080 x 1920 frame)


def to_blocks(gray):
    h, w = gray.shape
    g = gray[: h - h % BH, : w - w % BW].astype(np.float32)
    return g.reshape(BH, g.shape[0] // BH, BW, g.shape[1] // BW).mean(axis=(1, 3))


def find_shots(blocks, cut_level=18.0):
    """a cut = most of the picture changes at once and does NOT come back on the next frame"""
    n = len(blocks); d = np.array([np.abs(blocks[i] - blocks[i - 1]).mean() for i in range(1, n)])
    cuts = [0]
    for i in range(1, n):
        if d[i - 1] > cut_level:
            back = np.abs(blocks[min(n - 1, i + 1)] - blocks[i - 1]).mean() if i + 1 < n else 99
            if back > cut_level * 0.6 and i - cuts[-1] >= 3: cuts.append(i)
    return [(cuts[k], (cuts[k + 1] if k + 1 < len(cuts) else n)) for k in range(len(cuts))]


def flashes(blocks, a, b, level):
    """for the shot [a, b): per frame, the mask of blocks that flash on that frame"""
    out = {}
    for i in range(a + 1, b - 1):
        p, c, q = blocks[i - 1], blocks[i], blocks[i + 1]
        up = (c - p > level) & (c - q > level); dn = (p - c > level) & (q - c > level)
        m = (up | dn) & (np.abs(p - q) < level * 0.5)
        if m.any(): out[i] = m
    return out


def judge(blocks, fps, level=3.0, area=0.06, allow=()):
    """returns (rows, worst): rows = [(verdict, a, b, n flash frames, largest share of the picture, heat)]"""
    rows, worst = [], 'PASS'
    for a, b in find_shots(blocks):
        fl = {i: m for i, m in flashes(blocks, a, b, level).items() if not any(lo <= i / fps <= hi for lo, hi in allow)}
        big = {i: m for i, m in fl.items() if m.mean() >= area}
        heat = np.zeros((BH, BW), np.float32)
        for m in big.values(): heat += m
        share = max((m.mean() for m in big.values()), default=0.0)
        v = 'FAIL' if len(big) >= 3 else 'WARN' if len(big) >= 1 else 'PASS'
        if v != 'PASS': rows.append((v, a, b, len(big), share, heat, sorted(big)))
        if v == 'FAIL' or (v == 'WARN' and worst == 'PASS'): worst = v
    return rows, worst


def read_blocks(path):
    import cv2
    cap = cv2.VideoCapture(path); fps = cap.get(cv2.CAP_PROP_FPS) or 30.0; bl, keep = [], {}
    i = 0
    while True:
        ok, f = cap.read()
        if not ok: break
        bl.append(to_blocks(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)))
        if i % 15 == 0: keep[i] = cv2.resize(f, (270, 480))
        i += 1
    return bl, fps, keep


def self_test():
    rng = np.random.default_rng(7); ok = True
    def base(n=60):
        f = [np.full((BH, BW), 90, np.float32) + rng.normal(0, 0.4, (BH, BW)).astype(np.float32) for _ in range(n)]
        return f
    def check(name, blocks, want):
        nonlocal ok
        _, w = judge(blocks, 30.0)
        good = w == want; ok &= good
        print(f"  {'ok ' if good else 'BAD'} {name}: {w} (want {want})")
    # 1 a steady shot
    check('a steady shot passes', base(), 'PASS')
    # 2 the floor (the lower 40 %) jumps 14 levels for one frame, six times
    f = base()
    for i in (7, 12, 20, 31, 40, 52): f[i][int(BH * 0.6):] += 14
    check('a floor that flashes six times fails', f, 'FAIL')
    # 3 a thing moves through the picture (changes and stays changed)
    f = base()
    for i in range(60): f[i][10:16, max(0, i // 4): i // 4 + 3] += 40
    check('a moving thing passes', f, 'PASS')
    # 4 a cut is not a flash
    f = base(30) + [x + 60 for x in base(30)]
    check('a cut passes', f, 'PASS')
    # 5 a slow fade of light passes
    f = base()
    for i in range(60): f[i] += i * 0.5
    check('a slow change of light passes', f, 'PASS')
    # 6 one flash only is a warning
    f = base(); f[20][int(BH * 0.6):] += 14
    check('one flash is a warning', f, 'WARN')
    # 7 a small glint (under 6 % of the picture) passes
    f = base()
    for i in (9, 19, 29, 39): f[i][5:7, 5:8] += 30
    check('a small glint passes', f, 'PASS')
    # 8 a flash that the story asks for can be allowed
    f = base()
    for i in (30, 33, 36): f[i] += 20
    _, w = judge(f, 30.0, allow=[(0.9, 1.3)]); good = w == 'PASS'; ok &= good
    print(f"  {'ok ' if good else 'BAD'} an allowed flash passes: {w}")
    print('SELF-TEST', 'PASS (8 checks)' if ok else 'FAIL')
    return 0 if ok else 1


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video', nargs='?'); ap.add_argument('--level', type=float, default=3.0, help='brightness jump that counts (levels of 255; default 3)')
    ap.add_argument('--area', type=float, default=0.06, help='share of the picture that must flash together (default 0.06)')
    ap.add_argument('--allow', action='append', default=[], help='a flash the story asks for, seconds: "12.3-12.8"')
    ap.add_argument('--sheet', help='write a picture of where it flashes')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test: sys.exit(self_test())
    if not a.video: ap.error('give a video')
    allow = [tuple(float(v) for v in s.split('-')) for s in a.allow]
    blocks, fps, keep = read_blocks(a.video)
    rows, worst = judge(blocks, fps, a.level, a.area, allow)
    for v, s0, s1, n, share, _, frames in rows:
        at = ', '.join(f'{i / fps:.2f}' for i in frames[:6]) + (' ...' if len(frames) > 6 else '')
        print(f'{v}  FLASH  shot {s0 / fps:5.2f}-{s1 / fps:5.2f} s: {n} single-frame flash(es), up to {share * 100:.0f} % of the picture (at {at} s)')
    if a.sheet and rows:
        import cv2
        cells = []
        for v, s0, s1, n, share, heat, frames in rows[:12]:
            k = min(keep, key=lambda i: abs(i - frames[0])); im = keep[k].copy()
            hm = cv2.resize(np.clip(heat / max(1, heat.max()) * 255, 0, 255).astype(np.uint8), (270, 480), interpolation=cv2.INTER_NEAREST)
            im2 = cv2.addWeighted(im, 0.45, cv2.applyColorMap(hm, cv2.COLORMAP_INFERNO), 0.55, 0)
            cv2.putText(im2, f'{s0 / fps:.1f}s x{n}', (6, 24), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2); cells.append(im2)
        cv2.imwrite(a.sheet, np.hstack(cells))
    print(f'FLICKER: {worst}' + ('' if rows else ' (no part of the picture flashes for single frames)'))
    sys.exit(1 if worst == 'FAIL' else 0)


if __name__ == '__main__':
    main()
