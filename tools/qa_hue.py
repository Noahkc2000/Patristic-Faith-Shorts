#!/usr/bin/env python3
"""qa_hue.py — does the video have a COLOUR ARC, or does it sit in one hue family?

  python3 tools/qa_hue.py final.mp4 [--sections 0,12,30,44] [--max-family 60] [--json out.json]

Reads one small frame per second, drops near-grey pixels (saturation < 0.18 or very dark), and sorts the rest into six hue
families: red, orange-brown, yellow-olive, green, cyan-blue, purple. Reports the share of each family for the whole video and
per section, the dominant family of each second, and how many seconds are > 60 % one family.

WARN  one family holds more than --max-family % of all coloured pixels (pro-channel audit 2026-12-16, rule 3)
WARN  two neighbouring sections have the same dominant family (no colour change between acts)
The check is hue-only on purpose: brightness and contrast are qa_values.py / qa_frames.py's job.

VERSION 2 (Ultra T21, 2026-12-19; every new flag is opt-in, the plain call prints what it always printed):
  --v2              weigh every pixel by saturation x brightness (a vivid sky counts more than a dull wall), report the share
                    of the picture that is NEUTRAL (grey, black, white), and report the families again WITHOUT skin
                    (hue 15-35 deg, saturation 30-65 %, brightness 45-92 %), so close-ups of faces do not read as "all orange"
  --script f.json   the video's colour script (src/engine/light/ColourScript.ts scriptJson): the acts come from it, and each
                    act's measured leading family, warm share and brightness are compared with the plan; neighbouring acts must
                    differ by family, or 25 points of warm share, or 12 points of brightness. Implies --v2.
  --barcode o.png   a picture of the whole video: one stripe a second in its mean colour, the leading family under it
  --strict          warnings count as FAIL (exit 1). Use it once a video has a colour script.
"""
import argparse, json, os, subprocess, sys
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


FAM_RGB = [(190, 60, 60), (200, 130, 70), (200, 180, 80), (90, 160, 90), (70, 140, 200), (150, 100, 180)]


def family_share_v2(rgb, skin_free=False):
    """Shares weighted by saturation x brightness; also the neutral share of the frame and its mean brightness (0-100)."""
    h, s, v = hue_sat_val(rgb)
    keep = (s >= 0.18) & (v >= 0.12)
    if skin_free:
        keep = keep & ~((h >= 15) & (h < 35) & (s >= 0.30) & (s <= 0.65) & (v >= 0.45) & (v <= 0.92))
    wgt = s * v * keep
    out = []
    for _, a, b in FAMILIES:
        inside = ((h >= a) | (h < b)) if a > b else ((h >= a) & (h < b))
        out.append(float((wgt * inside).sum()))
    tot = sum(out) or 1.0
    return [x / tot for x in out], float(1.0 - keep.mean()), float(v.mean() * 100.0)


def barcode(fr, per, path):
    """One stripe a second: the mean colour of the frame (top), the leading family (bottom)."""
    try:
        from PIL import Image
    except Exception:
        print('  (no barcode: the picture library PIL is not installed)'); return
    n, sw, hh = len(fr), max(4, 1080 // max(1, len(fr))), 220
    img = np.zeros((hh, n * sw, 3), np.uint8)
    for i in range(n):
        img[:150, i * sw:(i + 1) * sw] = (fr[i].reshape(-1, 3).mean(0) * 255).astype(np.uint8)
        img[160:, i * sw:(i + 1) * sw] = FAM_RGB[int(np.argmax(per[i]))]
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    Image.fromarray(img).save(path)
    print(f'  barcode: {path}')


def v2_report(a, fr, names):
    """The version-2 lines. Returns (warnings, json part)."""
    warns = []
    rows = [family_share_v2(f) for f in fr]
    per = [r[0] for r in rows]; neutral = float(np.mean([r[1] for r in rows])); val = [r[2] for r in rows]
    whole = np.mean(per, axis=0); nosk = np.mean([family_share_v2(f, True)[0] for f in fr], axis=0)
    print('\nVERSION 2 (weighted by saturation x brightness)')
    print('  whole video: ' + ' · '.join(f'{n} {100 * w:.0f}%' for n, w in zip(names, whole)) + f'   neutral {100 * neutral:.0f}% of the picture')
    print('  without skin: ' + ' · '.join(f'{n} {100 * w:.0f}%' for n, w in zip(names, nosk)))
    warm_all = float(whole[0] + whole[1] + whole[2])
    acts = None
    if a.script:
        sc = json.load(open(a.script, encoding='utf-8')); acts = sc['acts']
        if abs(sc.get('dur', len(fr)) - len(fr)) > 2:
            warns.append(f'SCRIPT-LENGTH the colour script is for {sc.get("dur")} s, the video is {len(fr)} s')
        meas = []
        for i, ac in enumerate(acts):
            lo, hi = max(0, int(round(ac['from']))), min(len(fr), max(int(round(ac['from'])) + 1, int(round(ac['to']))))
            seg = np.mean(per[lo:hi], axis=0); k = int(np.argmax(seg)); warm = 100 * float(seg[0] + seg[1] + seg[2]); v = float(np.mean(val[lo:hi]))
            neu = float(np.mean([r[1] for r in rows[lo:hi]]))
            fam = 'neutral' if neu > 0.72 and ac['dominant'] == 'neutral' else names[k]
            meas.append((fam, warm, v))
            ok_f = fam in (ac['dominant'], ac['second']) or (ac['dominant'] == 'neutral' and neu > 0.55)
            print(f'  act {i + 1} "{ac["id"]}" ({lo}-{hi} s): leads {fam} {100 * seg[k]:.0f}% (plan {ac["dominant"]}/{ac["second"]}) · '
                  f'warm {warm:.0f}% (plan {ac["warm"]}) · brightness {v:.0f} (plan {ac["value"]}) · neutral {100 * neu:.0f}%')
            if not ok_f:
                warns.append(f'OFF-SCRIPT act {i + 1} "{ac["id"]}" is led by {fam}; the script says {ac["dominant"]} with {ac["second"]}')
            if abs(warm - ac['warm']) > 30:
                warns.append(f'OFF-SCRIPT act {i + 1} "{ac["id"]}" is {warm:.0f}% warm; the script says {ac["warm"]}')
            if abs(v - ac['value']) > 22:
                warns.append(f'OFF-SCRIPT act {i + 1} "{ac["id"]}" has brightness {v:.0f}; the script says {ac["value"]}')
        for i in range(len(meas) - 1):
            (f0, w0, v0), (f1, w1, v1) = meas[i], meas[i + 1]
            if f0 == f1 and abs(w0 - w1) < 25 and abs(v0 - v1) < 12:
                warns.append(f'NO-ARC acts {i + 1} and {i + 2} look alike: both {f0}, warm {w0:.0f}/{w1:.0f}, brightness {v0:.0f}/{v1:.0f}')
    top = int(np.argmax(whole))
    if whole[top] * 100 > a.max_family:
        warns.append(f'ONE-FAMILY (weighted) {names[top]} holds {100 * whole[top]:.0f}% of the colour (limit {a.max_family:.0f}%)')
    if warm_all * 100 > 75:
        warns.append(f'WARM-ONLY (weighted) red/orange/yellow hold {100 * warm_all:.0f}% of the colour')
    if a.barcode:
        barcode(fr, per, a.barcode)
    return warns, {'v2': {'whole': [float(x) for x in whole], 'withoutSkin': [float(x) for x in nosk], 'neutral': neutral, 'brightness': val}}


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')      # a Windows console could not print the arrows and dashes
    except Exception:
        pass
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--sections', default='')
    ap.add_argument('--max-family', type=float, default=60.0)
    ap.add_argument('--json', default='')
    ap.add_argument('--v2', action='store_true')
    ap.add_argument('--script', default='')
    ap.add_argument('--barcode', default='')
    ap.add_argument('--strict', action='store_true')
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
    extra = {}
    if a.v2 or a.script or a.barcode:
        if a.script:
            warns = [w for w in warns if not w.startswith('NO-ARC')]      # with a script the acts decide, not four equal quarters
        w2, extra = v2_report(a, fr, names)
        warns += w2
    print('\nRESULT')
    tag = 'FAIL' if a.strict else 'WARN'
    for w in warns:
        print(f'  {tag} ' + w)
    print(f'  {"PASS" if not warns else tag} — {len(warns)} {"failure" if a.strict else "warning"}(s)')
    if a.json:
        json.dump({'families': names, 'whole': [float(x) for x in whole], 'perSecond': per, 'dominant': dom, 'warnings': warns, **extra},
                  open(a.json, 'w'))
    if a.strict and warns:
        sys.exit(1)


if __name__ == '__main__':
    main()
