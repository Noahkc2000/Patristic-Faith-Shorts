#!/usr/bin/env python
"""STAGE 7 (turned views): does a drawing JUMP while a person turns or walks?

    python tools/qa_turn_frames.py <clip.mp4> [<clip2.mp4> ...] [--ratio 2.6] [--floor 0.45]
    python tools/qa_turn_frames.py --self-test

It reads every frame of a rendered clip (small, grey), and measures how much the picture changes from one frame to
the next. A person who turns or walks changes the picture a little in every frame, and by about as much as in the
frames before and after. A drawing that SWAPS (one hair shape for another, an arm that pops in front of the body) is
one frame that changes far more than its neighbours. The check names every such frame:

    JUMP   the change at this frame is more than `ratio` times the usual change of the eight frames round it,
           and more than `floor` (a mean grey step, 0 to 255, over the part of the picture that moves)

It does not know WHAT jumped: open the two frames it names. A hard cut, or a foot that lands, can be a true alarm
that is no fault. Used for the stage 7 proof clips; it is not part of any video's checklist.
"""
import subprocess
import sys

W, H = 270, 480


def frames(path):
    cmd = ['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = len(raw) // (W * H)
    return [raw[i * W * H:(i + 1) * W * H] for i in range(n)]


def changes(fr):
    """mean absolute grey step between neighbours, over the pixels that move at all somewhere in the clip"""
    if len(fr) < 3:
        return []
    moving = bytearray(W * H)
    step = max(1, len(fr) // 40)
    base = fr[0]
    for k in range(step, len(fr), step):
        f = fr[k]
        for i in range(0, W * H, 1):
            if not moving[i] and abs(f[i] - base[i]) > 12:
                moving[i] = 1
    idx = [i for i in range(W * H) if moving[i]]
    if not idx:
        return [0.0] * (len(fr) - 1)
    out = []
    for k in range(1, len(fr)):
        a, b = fr[k - 1], fr[k]
        out.append(sum(abs(a[i] - b[i]) for i in idx) / len(idx))
    return out


def jumps(d, ratio=2.6, floor=0.45):
    """frames whose change stands out of the eight round it"""
    found = []
    for i, v in enumerate(d):
        nb = sorted(d[max(0, i - 4):i] + d[i + 1:i + 5])
        if len(nb) < 4:
            continue
        usual = nb[len(nb) // 2]
        if v > floor and v > ratio * max(usual, 0.08):
            found.append((i + 1, v, usual))
    return found


def check(path, ratio, floor):
    fr = frames(path)
    d = changes(fr)
    if len(fr) < 10:   # a jump is found by its neighbours: with fewer frames nothing is measured, and a PASS would say more than is known
        print(f'{path}: {len(fr)} frame(s)')
        print('   FAIL: too short to judge (it needs 10 frames or more)')
        return False
    js = jumps(d, ratio, floor)
    worst = max(((v / max(u, 0.08)) for _, v, u in js), default=0.0)
    top = 0.0
    for i, v in enumerate(d):
        nb = sorted(d[max(0, i - 4):i] + d[i + 1:i + 5])
        if len(nb) >= 4 and v > floor:
            top = max(top, v / max(nb[len(nb) // 2], 0.08))
    print(f'{path}: {len(fr)} frames, largest change {max(d) if d else 0:.2f}, the frame that stands out most is {top:.1f} times its neighbours')
    for f, v, u in js:
        print(f'   JUMP at frame {f} ({f / 30:.2f} s): the picture changes by {v:.2f}, the frames round it by {u:.2f}')
    print(f'   {"FAIL" if js else "PASS"}: {len(js)} jump(s)' + (f', the worst {worst:.1f} times its neighbours' if js else ''))
    return not js


def self_test():
    ok = True
    smooth = [1.0 + 0.3 * ((i % 20) / 20) for i in range(80)]
    if jumps(smooth):
        ok = False
        print('FAIL a smooth run was called a jump')
    pop = list(smooth)
    pop[40] = 6.0
    js = jumps(pop)
    if [f for f, _, _ in js] != [41]:
        ok = False
        print('FAIL the planted jump at frame 41 was not the one found:', js)
    still = [0.01] * 60
    still[30] = 0.3
    if jumps(still):
        ok = False
        print('FAIL a tiny change in a still picture was called a jump')
    ramp = [0.2 * 1.25 ** i for i in range(20)]
    if jumps(ramp):
        ok = False
        print('FAIL a move that speeds up smoothly was called a jump')
    print('SELF-TEST ' + ('PASS: a smooth run passes, a planted jump is found, a still picture and a smooth start pass' if ok else 'FAIL'))
    return ok


def main(argv):
    if '--self-test' in argv:
        return 0 if self_test() else 1
    ratio, floor, paths = 2.6, 0.45, []
    i = 0
    while i < len(argv):
        if argv[i] == '--ratio':
            ratio = float(argv[i + 1]); i += 2
        elif argv[i] == '--floor':
            floor = float(argv[i + 1]); i += 2
        else:
            paths.append(argv[i]); i += 1
    if not paths:
        print(__doc__)
        return 2
    good = True
    for p in paths:
        try:
            good = check(p, ratio, floor) and good
        except (subprocess.CalledProcessError, FileNotFoundError) as e:
            print(f'{p}: could not be read ({e})')
            good = False
    print('RESULT: ' + ('PASS' if good else 'FAIL'))
    return 0 if good else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
