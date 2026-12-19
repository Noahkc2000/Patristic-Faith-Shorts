#!/usr/bin/env python3
"""SILHOUETTE TEST for the story poses (Ultra T14, 2026-12-19).

Every pose is drawn filled in black on white (comp StoryPoseSheet, sil: true) and measured:

  REST     how different the black shape is from a figure standing at rest  (1 - overlap; the two shapes are slid sideways
           to their best fit first).  A story pose that looks like someone standing still tells nothing.
  NEAREST  the pose whose black shape is closest to this one.  Two poses that cannot be told apart in black are one pose.
  MIRROR   how alike the shape's left and right halves are.  A shape that is its own mirror image is a "twin" (stiff),
           unless the pose is marked symmetric on purpose (open-hand prayer, breaking bread).
  CLEAR    how much of the shape stands at least 24 rig units clear of the resting figure's outline, counted in hands
           (one hand = about 40 x 44 units): the part that carries the story (the arm, the kneel, the thing held).

In REST, NEAREST and MIRROR a thin part (an arm, a hand, a held thing) counts six times a trunk pixel: the trunk and the
big head are the same in every pose, so plain overlap would call an open-armed welcome "almost at rest".
  EDGE     black touching the side of its cell = the picture is cut off on the sheet.
  QUIET    a pose marked `quiet` in StoryPoses.ts is read from the head and face (bowed head, lifted eyes, hand over the
           mouth). It cannot read in black, so it is not failed here: it is counted, and must be framed medium-close or closer.

Every pose is drawn with the SAME person, so only the pose differs.

  python tools/qa_silhouette.py --render            render the black sheets, then measure   (GL=angle is set for you)
  python tools/qa_silhouette.py                     measure the sheets already rendered
  python tools/qa_silhouette.py --holy [--render]   the versions for holy figures
  --at extreme|windup    which key to test (default extreme)
  --strict               proof that the test bites: the quiet marks are ignored, so the quiet poses must FAIL

The limits are our own estimates (research file 14, section 1: no published number exists for "different enough");
they were set from this sheet: every pose a person could name in black passed, the two that could not did not.
Passing the numbers is not the end: LOOK at out/qa/story_sil_*.png as well.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLS, PER, CELL_W, CELL_H, TOP = 3, 9, 360, 596, 104
REST_FAIL, REST_WARN = 0.22, 0.28        # 1 - overlap with the figure at rest
PAIR_FAIL, PAIR_WARN = 0.15, 0.22        # 1 - overlap with the nearest other pose
MIRROR_WARN = 0.90                       # overlap of the shape with its own mirror image
OUT_FAIL = 1.0                           # at least one hand's area must stand 24 units clear of the resting outline


def sh(cmd):
    env = dict(os.environ, GL='angle')
    return subprocess.run(cmd, cwd=ROOT, shell=True, env=env, capture_output=True, text=True)


def cells(tag, n):
    out = []
    for pg in range((n + PER - 1) // PER):
        im = np.asarray(Image.open(os.path.join(ROOT, 'out', 'qa', f'story_sil_{tag}p{pg}.png')).convert('L'))
        for i in range(PER):
            if pg * PER + i >= n:
                break
            x0, y0 = (i % COLS) * CELL_W, TOP + (i // COLS) * CELL_H
            m = im[y0:y0 + CELL_H, x0:x0 + CELL_W] < 110
            out.append(m[::2, ::2])                      # half size is plenty and four times faster
    return out


def slide(m, dx):
    r = np.zeros_like(m)
    if dx > 0:
        r[:, dx:] = m[:, :-dx]
    elif dx < 0:
        r[:, :dx] = m[:, -dx:]
    else:
        r = m
    return r


THIN_R = 8            # px at half size = 32 rig units: anything narrower than ~64 units (an arm, a hand, a held thing) is a "limb"
LIMB_W = 6.0          # a limb pixel counts six times a trunk pixel: the limbs carry the gesture, the trunk is the same in every pose
CLEAR_PX = 6          # 24 rig units = the smallest gap that still reads (research 14, 1b)
HAND_PX = 110.0       # one hand's area (about 40 x 44 units)
_DISK = None


def weights(m):
    """1 on the trunk and head, LIMB_W on the thin parts (what an 'opening' with a disc removes)."""
    global _DISK
    if _DISK is None:
        yy, xx = np.mgrid[-THIN_R:THIN_R + 1, -THIN_R:THIN_R + 1]
        _DISK = (xx * xx + yy * yy) <= THIN_R * THIN_R
    core = ndi.binary_opening(m, structure=_DISK)
    w = m.astype(np.float32)
    w[np.logical_and(m, ~core)] = LIMB_W
    return w


def best_iou(a, b, span=70, step=2):
    """overlap of two weighted shapes, slid sideways to their best fit: sum(min) / sum(max)"""
    best, at = 0.0, 0
    for dx in range(-span, span + 1, step):
        s = slide(b, dx)
        u = np.maximum(a, s).sum()
        if u:
            v = np.minimum(a, s).sum() / u
            if v > best:
                best, at = v, dx
    return best, at


def main():
    holy = '--holy' in sys.argv
    at = sys.argv[sys.argv.index('--at') + 1] if '--at' in sys.argv else 'extreme'
    tag = ('holy_' if holy else '') + ('' if at == 'extreme' else at + '_')
    lst = os.path.join(ROOT, 'out', 'qa', f'story_poses{"_holy" if holy else ""}.json')
    os.makedirs(os.path.dirname(lst), exist_ok=True)
    r = sh(f'npx tsx tools/qa_poses.ts --list "{lst}"' + (' --holy' if holy else ''))
    if r.returncode:
        print(r.stdout, r.stderr); sys.exit(2)
    poses = json.load(open(lst, encoding='utf-8'))
    n = len(poses)
    if '--render' in sys.argv:
        for pg in range((n + PER - 1) // PER):
            pf = os.path.join(ROOT, 'out', 'qa', f'story_sil_props_{pg}.json')
            json.dump({'page': pg, 'sil': True, 'holy': holy, 'at': at}, open(pf, 'w'))
            out = f'out/qa/story_sil_{tag}p{pg}.png'
            r = sh(f'npx remotion still StoryPoseSheet {out} --frame=90 --props="{pf}" --gl=angle --log=error')
            if r.returncode or not os.path.exists(os.path.join(ROOT, out)):
                print('render failed, page', pg, r.stdout[-400:], r.stderr[-400:]); sys.exit(2)
            print('rendered', out)
    M = cells(tag, n)
    Wt = [weights(m) for m in M]
    rest = M[0]
    far = ndi.distance_transform_edt(~rest)            # distance of every pixel from the resting figure
    rest_area = max(1, int(rest.sum()))
    rows, fail, warn, quiet = [], 0, 0, 0
    strict = '--strict' in sys.argv          # self-test of the detector: ignore the quiet marks (the quiet poses must then FAIL)
    iou = np.zeros((n, n))
    for i in range(n):
        for j in range(i + 1, n):
            iou[i, j] = iou[j, i] = best_iou(Wt[i], Wt[j])[0]
    for i in range(1, n):
        p, m = poses[i], M[i]
        v, dx = best_iou(Wt[i], Wt[0])
        d_rest = 1 - v
        outside = np.logical_and(m, slide(far, dx) > CLEAR_PX).sum() / HAND_PX     # in hands: how much stands 24 units clear of the resting outline
        others = [(iou[i, j], j) for j in range(1, n) if j != i]
        nv, nj = max(others)
        loud = [(iou[i, j], j) for j in range(1, n) if j != i and not poses[j].get('quiet')]
        if not p.get('quiet') and loud:
            nv, nj = max(loud)                         # a pose that reads in black is compared with the others that must
        d_pair = 1 - nv
        mir = best_iou(Wt[i], Wt[i][:, ::-1])[0]
        edge = bool(m[:, :2].any() or m[:, -2:].any())
        notes = []
        # a QUIET pose is read from the head and the face (it is marked so on purpose and must be framed close):
        # it is not asked to read in black, but it is counted and named
        q = p.get('quiet') and not strict
        if q:
            notes.append('QUIET (frame it close)'); quiet += 1
        if d_rest < REST_FAIL and not q:
            notes.append('FAIL looks like standing at rest'); fail += 1
        elif d_rest < REST_WARN and not q:
            notes.append('WARN close to standing at rest'); warn += 1
        if d_pair < PAIR_FAIL and not (q or (poses[nj].get('quiet') and not strict)):
            notes.append(f'FAIL cannot be told from "{poses[nj]["id"]}"'); fail += 1
        elif d_pair < PAIR_WARN and not (q or poses[nj].get('quiet')):
            notes.append(f'WARN close to "{poses[nj]["id"]}"'); warn += 1
        if mir > MIRROR_WARN and not p['symmetric']:
            notes.append('WARN its own mirror image (a twin)'); warn += 1
        if outside < OUT_FAIL and not (q or p['handsOnBody']):
            notes.append('FAIL nothing stands clear of the resting outline (less than one hand)'); fail += 1
        if edge and not p['things']:
            notes.append('WARN cut off by the side of its cell'); warn += 1
        rows.append((p['id'], d_rest, d_pair, poses[nj]['id'], mir, outside, '; '.join(notes)))
    print(f'\nSILHOUETTE TEST - {n - 1} poses{" (holy versions)" if holy else ""}, key: {at}')
    print(f'{"pose":20s} {"rest":>5s} {"near":>5s}  {"nearest pose":20s} {"mirror":>6s} {"clear":>7s}')
    for id_, a, b, nj, c, d, note in rows:
        print(f'{id_:20s} {a:5.2f} {b:5.2f}  {nj:20s} {c:6.2f} {d:7.2f}  {note}')
    worst = sorted(rows, key=lambda r_: r_[1])[:3]
    print('\nleast different from rest:', ', '.join(f'{w[0]} {w[1]:.2f}' for w in worst))
    json.dump([dict(id=r_[0], rest=round(float(r_[1]), 3), nearest=round(float(r_[2]), 3), nearestPose=r_[3], mirror=round(float(r_[4]), 3), clear=round(float(r_[5]), 2), notes=r_[6]) for r_ in rows],
              open(os.path.join(ROOT, 'out', 'qa', f'story_sil_{tag}report.json'), 'w'), indent=1)
    print(f'\nRESULT: {"FAIL" if fail else "PASS"} - {fail} fail, {warn} warn; {quiet} quiet poses (close shots only)')
    sys.exit(1 if fail else 0)


if __name__ == '__main__':
    main()
