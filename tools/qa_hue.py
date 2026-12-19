#!/usr/bin/env python3
"""qa_hue.py — does the video have a COLOUR ARC, or does it sit in one hue family?

  python3 tools/qa_hue.py final.mp4 [--sections 0,12,30,44] [--max-family 60] [--json out.json]

Reads one small frame per second, drops near-grey pixels (saturation < 0.18 or very dark), and sorts the rest into six hue
families: red, orange-brown, yellow-olive, green, cyan-blue, purple. Reports the share of each family for the whole video and
per section, the dominant family of each second, and how many seconds are > 60 % one family.

WARN  one family holds more than --max-family % of all coloured pixels (pro-channel audit 2026-12-16, rule 3)
WARN  two neighbouring sections have the same dominant family (no colour change between acts)
The check is hue-only on purpose: brightness and contrast are qa_values.py / qa_frames.py's job.
"""
import argparse, json, subprocess, sys
import numpy as np

FAMILIES = [('red', 345, 15), ('orange-brown', 15, 45), ('yellow-olive', 45, 75), ('green', 75, 165),
            ('cyan-blue', 165, 265), ('purple', 265, 345)]
W, H = 108, 192


def frames(path):
    cmd = ['ffmpeg', '-v', 'error', '-i', path, '-vf', f'fps=1,scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    n = len(raw) // (W * H * 3)
    return np.frombuffer(raw[:n * W * H * 3], np.uint8).reshape(n, H, W, 3).astype(np.float32) / 255.0


def hue_sat_val(rgb):
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.zeros_like(mx)
    m = d > 1e-6
    rc = m & (mx == r); gc = m & (mx == g) & ~rc; bc = m & ~rc & ~gc
    h[rc] = ((g - b)[rc] / d[rc]) % 6
    h[gc] = (b - r)[gc] / d[gc] + 2
    h[bc] = (r - g)[bc] / d[bc] + 4
    return h * 60.0, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx


def family_share(rgb):
    h, s, v = hue_sat_val(rgb)
    keep = (s >= 0.18) & (v >= 0.12)
    out = []
    for _, a, b in FAMILIES:
        inside = ((h >= a) | (h < b)) if a > b else ((h >= a) & (h < b))
        out.append(float((inside & keep).sum()))
    tot = sum(out) or 1.0
    return [x / tot for x in out], float(keep.mean())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--sections', default='')
    ap.add_argument('--max-family', type=float, default=60.0)
    ap.add_argument('--json', default='')
    a = ap.parse_args()
    fr = frames(a.video)
    if not len(fr):
        print('FAIL could not read frames'); sys.exit(2)
    per = [family_share(f)[0] for f in fr]
    names = [f[0] for f in FAMILIES]
    whole = np.mean(per, axis=0)
    dom = [int(np.argmax(p)) for p in per]
    cuts = [int(float(x)) for x in a.sections.split(',') if x.strip()] or [round(len(fr) * k / 4) for k in range(4)]
    cuts = sorted(set([c for c in cuts if 0 <= c < len(fr)] + [0])) + [len(fr)]
    print(f'qa_hue: {a.video}  ({len(fr)} s)')
    print('  whole video: ' + ' · '.join(f'{n} {100 * w:.0f}%' for n, w in zip(names, whole)))
    warm = whole[1] + whole[2]
    print(f'  warm (orange-brown + yellow-olive) {100 * warm:.0f}%   seconds over 60 % one family: '
          f'{sum(max(p) > 0.6 for p in per)} of {len(fr)}')
    sec_dom = []
    for i in range(len(cuts) - 1):
        seg = np.mean(per[cuts[i]:cuts[i + 1]], axis=0)
        k = int(np.argmax(seg)); sec_dom.append(k)
        print(f'  section {i + 1} ({cuts[i]}–{cuts[i + 1]} s): dominant {names[k]} {100 * seg[k]:.0f}%  '
              + ' '.join(f'{n[:3]} {100 * w:.0f}' for n, w in zip(names, seg)))
    warns = []
    top = int(np.argmax(whole))
    if whole[top] * 100 > a.max_family:
        warns.append(f'ONE-FAMILY {names[top]} holds {100 * whole[top]:.0f}% of coloured pixels (limit {a.max_family:.0f}%)')
    if warm * 100 > 75:
        warns.append(f'WARM-ONLY orange/brown/yellow hold {100 * warm:.0f}% — plan a colour script with a cool or neutral act')
    same = [i + 1 for i in range(len(sec_dom) - 1) if sec_dom[i] == sec_dom[i + 1]]
    if same:
        warns.append('NO-ARC neighbouring sections share a dominant family: ' + ', '.join(f'{i}→{i + 1}' for i in same))
    print('\nRESULT')
    for w in warns:
        print('  WARN ' + w)
    print(f'  {"PASS" if not warns else "WARN"} — {len(warns)} warning(s)')
    if a.json:
        json.dump({'families': names, 'whole': [float(x) for x in whole], 'perSecond': per, 'dominant': dom, 'warnings': warns},
                  open(a.json, 'w'))


if __name__ == '__main__':
    main()
