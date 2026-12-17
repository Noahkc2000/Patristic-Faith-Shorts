"""Skin-hue check for the Pro Look grades (src/engine/ProLook.tsx PRO_GRADES).

Reads every preset straight from the TypeScript file, runs the same maths the SVG filter does (lift/gamma/gain per
channel -> S-curve table -> saturate matrix, then the key-light pool as a soft-light blend at the focal point) on the
channel's skin tones (lit, mid and shadow versions of each), and reports the worst hue / saturation change.

Rule (CLAUDE.md §7 skin-hue protection): hue within ±5° (we aim ≤ 4°), saturation within ±10 %.
Usage:  python tools/qa_skin_grade.py            → table + PASS/FAIL (exit 1 on FAIL)
"""
import colorsys
import re
import sys
from pathlib import Path

SRC = Path(__file__).resolve().parent.parent / 'src' / 'engine' / 'ProLook.tsx'
SKINS = ['#E2B184', '#D9A577', '#E6BC95', '#E2B48C', '#D8A47A', '#C8946A', '#B98A5E', '#F0C8A6', '#D2A07A', '#8C5A3C', '#6E4630']
HUE_MAX, SAT_MAX = 4.0, 0.10
CENTRE_SAT = 1.0


def hex2rgb(h):
    h = h.lstrip('#')
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]


def centre_sat():
    m = re.search(r'PRO_CENTRE_SAT = ([\d.]+)', SRC.read_text(encoding='utf8'))
    return float(m.group(1)) if m else 1.0


def parse():
    txt = SRC.read_text(encoding='utf8')
    block = txt[txt.index('export const PRO_GRADES'):txt.index('export const GRADE_AUTO')]
    out = {}
    for m in re.finditer(r"^\s+(\w+):\s+\{lift: \[([^\]]+)\],\s+gamma: \[([^\]]+)\],\s+gain: \[([^\]]+)\],\s+contrast: ([\d.]+),\s+sat: ([\d.]+).*?pool: '(#[0-9A-Fa-f]{6})', poolAmt: ([\d.]+)", block, re.M):
        f = lambda s: [float(v) for v in s.split(',')]
        out[m.group(1)] = dict(lift=f(m.group(2)), gamma=f(m.group(3)), gain=f(m.group(4)), contrast=float(m.group(5)),
                               sat=float(m.group(6)), pool=hex2rgb(m.group(7)), poolAmt=float(m.group(8)))
    return out


def clamp(v):
    return max(0.0, min(1.0, v))


def table(x, c):
    # same 17-point table as sCurve() in ProLook.tsx, linearly interpolated
    pts = [(1 - c) * (i / 16) + c * ((i / 16) ** 2 * (3 - 2 * i / 16)) for i in range(17)]
    k = min(15, int(x * 16))
    u = x * 16 - k
    return pts[k] * (1 - u) + pts[k + 1] * u


def saturate(rgb, s):
    r, g, b = rgb
    m = [[0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s],
         [0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s],
         [0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s]]
    return [clamp(m[i][0] * r + m[i][1] * g + m[i][2] * b) for i in range(3)]


def softlight(a, b):
    # W3C soft-light: a = backdrop, b = source
    def d(x):
        return ((16 * x - 12) * x + 4) * x if x <= 0.25 else x ** 0.5
    return a - (1 - 2 * b) * a * (1 - a) if b <= 0.5 else a + (2 * b - 1) * (d(a) - a)


def grade(rgb, g, pool=True):
    out = [clamp(g['gain'][i] * rgb[i] ** g['gamma'][i] + g['lift'][i]) for i in range(3)]
    out = [table(v, g['contrast']) for v in out]
    out = saturate(out, g['sat'])
    if pool:  # the focal centre gets the full pool and the centre vibrance (PRO_CENTRE_SAT)
        out = [clamp(out[i] * (1 - g['poolAmt']) + softlight(out[i], g['pool'][i]) * g['poolAmt']) for i in range(3)]
        out = saturate(out, CENTRE_SAT)
    return out


def hs(rgb):
    h, l, s = colorsys.rgb_to_hls(*rgb)
    return h * 360, s


def main():
    global CENTRE_SAT
    CENTRE_SAT = centre_sat()
    grades = parse()
    if not grades:
        print('no presets parsed'); return 1
    worst_all = 0
    fail = False
    print(f"{'grade':10} {'max hue Δ°':>11} {'max sat Δ':>10}  (skin tones lit / mid / shadow, focal pool on)")
    for name, g in grades.items():
        mh = ms = 0
        for sk in SKINS:
            base = hex2rgb(sk)
            for k in (1.0, 0.8, 0.55):          # lit, mid, shadow side (brightness only, like the rig)
                c = [v * k for v in base]
                h0, s0 = hs(c)
                h1, s1 = hs(grade(c, g))
                dh = abs((h1 - h0 + 180) % 360 - 180)
                mh, ms = max(mh, dh), max(ms, abs(s1 - s0))
        bad = mh > HUE_MAX or ms > SAT_MAX
        fail |= bad
        print(f"{name:10} {mh:11.2f} {ms:10.3f}  {'FAIL' if bad else 'PASS'}")
        worst_all = max(worst_all, mh)
    print('RESULT:', 'FAIL' if fail else 'PASS', f'(worst hue shift {worst_all:.2f}°)')
    return 1 if fail else 0


if __name__ == '__main__':
    sys.exit(main())
