"""Shared drawing basics for the nature engine (channel style: crisp vector shapes, ONE light direction, ink outlines on
objects, thinner lines on background pieces, palettes from ACTING_AND_ENVIRONMENTS.md §3.3).
Frames are drawn supersampled (S×) and downscaled, so edges are smooth and crisp."""
import math
import subprocess

import numpy as np
from PIL import Image, ImageDraw

W, H, FPS = 1080, 1920, 30
INK = (27, 22, 17)                     # #1B1611

PALETTES = {  # zenith → horizon → shadow (§3.3)
    'dawn': ('#2b3a67', '#e9a27a', '#1f2a44'),
    'day': ('#5aa9e6', '#eaf6fb', '#3f5e3a'),
    'golden': ('#f2a65a', '#fbe7b8', '#9a5a34'),
    'sunset': ('#3d3b6e', '#ffc98f', '#1e3558'),
    'night': ('#1b1f3b', '#e3906b', '#151627'),
    'storm': ('#2e3a46', '#7d8b93', '#141b22'),
}


def hexc(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def lerp(a, b, t):
    t = max(0.0, min(1.0, t))
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def lerp_np(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return np.asarray(a, float) * (1 - t) + np.asarray(b, float) * t


class Canvas:
    """A supersampled RGBA canvas. Draw in OUTPUT pixel units (1080×1920); everything is scaled by S internally."""

    def __init__(self, S=2, bg=None, w=W, h=H):
        self.S, self.w, self.h = S, w, h
        self.img = Image.new('RGBA', (w * S, h * S), (0, 0, 0, 0) if bg is None else (*bg, 255))
        self.d = ImageDraw.Draw(self.img)

    def P(self, pts):
        S = self.S
        return [(x * S, y * S) for x, y in pts]

    def poly(self, pts, fill, outline=None, width=0.0):
        if len(pts) < 3:
            return
        self.d.polygon(self.P(pts), fill=fill if fill is None or len(fill) == 4 else (*fill, 255),
                       outline=outline, width=max(1, int(width * self.S)) if outline else 0)

    def line(self, pts, fill, width=1.0, joint='curve'):
        self.d.line(self.P(pts), fill=fill if len(fill) == 4 else (*fill, 255), width=max(1, int(round(width * self.S))), joint=joint)

    def ellipse(self, cx, cy, rx, ry, fill=None, outline=None, width=0.0):
        S = self.S
        if (fill is not None and len(fill) == 4 and fill[3] < 255) or (outline is not None and len(outline) == 4 and outline[3] < 255):
            if not getattr(self, '_is_overlay', False):   # semi-transparent: blend through an overlay (PIL would replace pixels)
                o = self.overlay()
                o.ellipse(cx, cy, rx, ry, fill, outline, width)
                self.merge(o)
                return
        self.d.ellipse([(cx - rx) * S, (cy - ry) * S, (cx + rx) * S, (cy + ry) * S], fill=fill, outline=outline,
                       width=max(1, int(width * S)) if outline else 0)

    def overlay(self):
        """A transparent layer of the same size to draw semi-transparent things on, then merge()."""
        o = Canvas(self.S, None, self.w, self.h)
        o._is_overlay = True
        return o

    def merge(self, other):
        self.img = Image.alpha_composite(self.img, other.img)
        self.d = ImageDraw.Draw(self.img)

    def paste_array(self, arr, y0=0):
        """Paste a float/uint8 RGB(A) numpy array (supersampled size) at row y0 (output px)."""
        a = np.clip(arr, 0, 255).astype(np.uint8)
        if a.shape[2] == 3:
            a = np.concatenate([a, np.full(a.shape[:2] + (1,), 255, np.uint8)], 2)
        self.img.paste(Image.fromarray(a, 'RGBA'), (0, int(y0 * self.S)))
        self.d = ImageDraw.Draw(self.img)

    def frame(self):
        """Downscale to output size (RGB)."""
        return self.img.convert('RGB').resize((self.w, self.h), Image.LANCZOS)

    def frame_rgba(self):
        return self.img.resize((self.w, self.h), Image.LANCZOS)


def sky(S, top, mid, bot, horizon_y, h=H, w=W):
    """3-stop vertical sky gradient (zenith → mid → horizon) as a supersampled RGB array, down to `horizon_y` and beyond."""
    ys = (np.arange(h * S) / S)[:, None]
    t = np.clip(ys / max(1, horizon_y), 0, 1)
    c = np.where((t < 0.6)[..., None], lerp_np(hexc(top) if isinstance(top, str) else top, hexc(mid) if isinstance(mid, str) else mid, t / 0.6),
                 lerp_np(hexc(mid) if isinstance(mid, str) else mid, hexc(bot) if isinstance(bot, str) else bot, (t - 0.6) / 0.4))
    return np.broadcast_to(c, (h * S, w * S, 3)).copy()


def glow(cv, cx, cy, r, col, alpha=150, steps=22):
    """Soft radial bloom (sun, moon, lamp) — never a ring around a holy figure's head."""
    o = cv.overlay()
    for k in range(steps, 0, -1):
        rr = r * k / steps
        a = int(alpha * (1 - k / steps) ** 1.6)
        o.ellipse(cx, cy, rr, rr, fill=(*col, a))
    cv.merge(o)


def vignette(img, k=0.45):
    """Darker edges (hue-neutral) on an RGB PIL image."""
    w, h = img.size
    y, x = np.ogrid[:h, :w]
    r = np.sqrt(((x - w / 2) / (w * 0.62)) ** 2 + ((y - h * 0.52) / (h * 0.6)) ** 2)
    m = 1 - k * np.clip((r - 0.62) / 0.5, 0, 1) ** 1.5
    a = np.asarray(img).astype(np.float32) * m[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def grain(img, amt=3.0, seed=0):
    """A 2–4 % noise so flat fills don't look digital-sterile (§3.1.11). Deterministic per seed."""
    rng = np.random.default_rng(seed)
    a = np.asarray(img).astype(np.float32)
    a += rng.normal(0, amt, a.shape[:2])[..., None]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


class Writer:
    """Pipe frames straight into an H.264 mp4 (1080×1920, 30 fps)."""

    def __init__(self, path, w=W, h=H, fps=FPS, crf=18):
        self.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(fps), '-i', '-',
                                   '-c:v', 'libx264', '-preset', 'medium', '-crf', str(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path],
                                  stdin=subprocess.PIPE)

    def write(self, img):
        self.p.stdin.write(img.convert('RGB').tobytes())

    def close(self):
        self.p.stdin.close()
        self.p.wait()


def smoothstep(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def rot(pts, cx, cy, ang_deg):
    a = math.radians(ang_deg)
    c, s = math.cos(a), math.sin(a)
    return [(cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c) for x, y in pts]
