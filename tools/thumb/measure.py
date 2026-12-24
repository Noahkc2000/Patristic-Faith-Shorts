"""Picture numbers for the thumbnail lab. Every number here is a plain measurement of pixels; none of them knows what
the picture MEANS. What each stands in for, and how far to trust it, is in the skill (thumbnail-lab, section "what the
numbers can and cannot say").

  light(bgr)                 mean luma, the 2nd and 98th percentile and their distance (our floors: 55 and 120)
  colourfulness(bgr)         Hasler and Suesstrunk 2003 (about 15 dull, 33 moderate, 45 quite, 59 highly colourful)
  clutter(bgr, w)            share of the picture that is edge at a small view width (the busier, the higher) and the
                             number of separate colour patches
  saliency(gray)             spectral residual (Hou and Zhang 2007): where the picture differs from its own average look
  sharp(gray, box)           variance of the Laplacian inside a box (low = motion blur or an out-of-focus subject)
  subject_ground(bgr, ...)   how far the subject's brightness and colour stand off the ground around it"""
import math


def light(bgr):
    import cv2, numpy as np
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    lo, hi = np.percentile(g, [2, 98])
    return {'luma': float(g.mean()), 'lo': float(lo), 'hi': float(hi), 'range': float(hi - lo)}


def colourfulness(bgr):
    import numpy as np
    b, g, r = [bgr[:, :, i].astype(np.float32) for i in range(3)]
    rg = r - g; yb = 0.5 * (r + g) - b
    return float(math.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * math.sqrt(rg.mean() ** 2 + yb.mean() ** 2))


def small(bgr, w):
    import cv2
    h = max(4, int(round(bgr.shape[0] * w / bgr.shape[1])))
    return cv2.resize(bgr, (int(w), h), interpolation=cv2.INTER_AREA)


def clutter(bgr, w=120):
    """edge share at a view `w` pixels wide + how many colour patches (areas of one flat colour) cover 90 % of it"""
    import cv2, numpy as np
    s = small(bgr, w); g = cv2.cvtColor(s, cv2.COLOR_BGR2GRAY).astype(np.float32)
    gx = cv2.Sobel(g, cv2.CV_32F, 1, 0); gy = cv2.Sobel(g, cv2.CV_32F, 0, 1); mag = np.sqrt(gx * gx + gy * gy)
    edge = float((mag > 60).mean())
    q = (s // 48).astype(np.int32); key = q[:, :, 0] * 36 + q[:, :, 1] * 6 + q[:, :, 2]
    vals, counts = np.unique(key, return_counts=True); counts = np.sort(counts)[::-1]
    patches = int(np.searchsorted(np.cumsum(counts), 0.9 * key.size) + 1)
    return {'edge': edge, 'patches': patches}


def saliency(gray, sw=64):
    import cv2, numpy as np
    h, w = gray.shape; sh = max(8, int(round(sw * h / w)))
    g = cv2.resize(gray, (sw, sh), interpolation=cv2.INTER_AREA).astype(np.float32)
    F = np.fft.fft2(g); la = np.log(np.abs(F) + 1e-6); ph = np.angle(F)
    res = la - cv2.blur(la, (3, 3))
    s = np.abs(np.fft.ifft2(np.exp(res + 1j * ph))) ** 2
    s = cv2.GaussianBlur(s.astype(np.float32), (0, 0), 2.5); s -= s.min()
    return s / (s.sum() + 1e-9)


def pull_in(S, box):
    """share of the picture's pull inside a box given in shares of the picture [x0, y0, x1, y1], and its lift
    (that share divided by the box's own share of the area: over 1 means the eye is pulled there)"""
    sh, sw = S.shape
    x0, y0, x1, y1 = [max(0.0, min(1.0, v)) for v in box]
    if x1 <= x0 or y1 <= y0: return 0.0, 0.0
    m = float(S[int(y0 * sh):max(int(y0 * sh) + 1, int(math.ceil(y1 * sh))), int(x0 * sw):max(int(x0 * sw) + 1, int(math.ceil(x1 * sw)))].sum())
    return m, m / max(1e-6, (x1 - x0) * (y1 - y0))


def sharp(gray, box=None):
    import cv2
    if box is not None:
        x, y, w, h = [int(round(v)) for v in box]
        H, W = gray.shape
        x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
        if x1 - x0 < 8 or y1 - y0 < 8: return 0.0
        gray = gray[y0:y1, x0:x1]
    return float(cv2.Laplacian(gray, cv2.CV_32F).var())


def subject_ground(bgr, cx, cy, rx, ry=None):
    """the head disc against the ring just outside it: brightness distance (0..255), colour distance (CIE Lab, delta E
    of the two means) and how plain the ground ring is (share of it that is edge)"""
    import cv2, numpy as np
    ry = ry or rx
    H, W = bgr.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    d = ((xx - cx) / max(1.0, rx)) ** 2 + ((yy - cy) / max(1.0, ry)) ** 2
    inner = d <= 0.72 ** 2
    ring = (d > 1.25 ** 2) & (d <= 2.1 ** 2)
    if inner.sum() < 20 or ring.sum() < 40:
        return {'dL': 0.0, 'dE': 0.0, 'ground_edge': 1.0, 'ground_luma': 0.0, 'subject_luma': 0.0, 'ring_px': int(ring.sum())}
    lab = cv2.cvtColor(bgr, cv2.COLOR_BGR2LAB).astype(np.float32)
    g = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
    mi = lab[inner].mean(axis=0); mr = lab[ring].mean(axis=0)
    dE = float(np.sqrt((((mi - mr) * np.array([100.0 / 255.0, 1.0, 1.0])) ** 2).sum()))
    gx = cv2.Sobel(g, cv2.CV_32F, 1, 0); gy = cv2.Sobel(g, cv2.CV_32F, 0, 1); mag = np.sqrt(gx * gx + gy * gy)
    return {'dL': float(abs(g[inner].mean() - g[ring].mean())), 'dE': dE, 'ground_edge': float((mag[ring] > 60).mean()),
            'ground_luma': float(g[ring].mean()), 'subject_luma': float(g[inner].mean()), 'ring_px': int(ring.sum())}


def dhash(bgr, n=8):
    """a small picture fingerprint: two pictures with a low distance look alike"""
    import cv2
    g = cv2.cvtColor(cv2.resize(bgr, (n + 1, n), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    bits = (g[:, 1:] > g[:, :-1]).flatten()
    return bits


def hash_dist(a, b):
    return int((a != b).sum())


RED_MARK = 0.0015        # share of the picture. Measured on 18 mocks: Goliath's drawn red ring 0.0038, everything else (Santa's coat too) 0.0003 or less


def red_ring_or_arrow(bgr):
    """a rough look for the two bait marks the standard forbids: a thin ring or a long thin wedge in flat, saturated red.
    Returns a share of the picture; over RED_MARK deserves a look by eye. The channel's own reds (robes, Santa's coat) are
    darker and shaded, and they are filled shapes, not thin strokes."""
    import cv2, numpy as np
    b = bgr[:, :, 0].astype(np.int16); g = bgr[:, :, 1].astype(np.int16); r = bgr[:, :, 2].astype(np.int16)
    red = ((r > 200) & (g < 115) & (b < 115) & (r - g > 110)).astype(np.uint8)
    if red.sum() == 0: return 0.0
    k = max(3, int(0.012 * bgr.shape[1])) | 1
    filled = cv2.morphologyEx(red, cv2.MORPH_OPEN, np.ones((k * 2 + 1, k * 2 + 1), np.uint8))     # filled shapes survive; thin strokes do not
    filled = cv2.dilate(filled, np.ones((9, 9), np.uint8))
    return float(((red == 1) & (filled == 0)).mean())
