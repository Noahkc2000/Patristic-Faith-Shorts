#!/usr/bin/env python3
"""A STAND-IN FOR YOUTUBE'S RE-ENCODE: squeeze a finished video the way YouTube's Shorts streams are squeezed, then
measure what was lost. It is a stand-in: YouTube's own encoder settings are not public, so the presets copy the SHAPE
of its streams (picture size, codec family, average bitrate) as read from real Shorts in December 2026. Sources and
the confidence of every number: .claude/skills/phone-screen/references/PIPELINE.md.

A preset's bitrate is the AVERAGE over a whole video. A quiet drawn cartoon gets fewer bits than a busy film, a grainy
or fast one gets more of the budget eaten: that is exactly what this tool is for.
"""
import os, subprocess, hashlib
import numpy as np
from . import media

# name: picture height, codec, average video bitrate in kbit/s, what it stands for.
# Filled from the measured ladders in PIPELINE.md section 2 (vertical 9:16, 30 fps).
PRESETS = {
    '1080':     dict(h=1920, codec='vp9', kbps=1900, what='the best stream a phone on good wifi gets (VP9, 1080 x 1920)'),
    '720':      dict(h=1280, codec='vp9', kbps=1050, what='what the app often picks on mobile data (VP9, 720 x 1280)'),
    '480':      dict(h=854,  codec='vp9', kbps=520,  what='a weak signal, or Data Saver (VP9, 480 x 854)'),
    '360':      dict(h=640,  codec='vp9', kbps=300,  what='a bad signal (VP9, 360 x 640)'),
    '1080avc':  dict(h=1920, codec='avc', kbps=2700, what='the H.264 stream older phones and fresh uploads get (1080 x 1920)'),
    '1080av1':  dict(h=1920, codec='av1', kbps=1500, what='the AV1 stream popular videos and the newest phones get (1080 x 1920)'),
}
DEFAULT = ['1080', '720', '480']

def _enc_args(codec, kbps, quick):
    if codec == 'vp9':
        return ['-c:v', 'libvpx-vp9', '-b:v', f'{kbps}k', '-maxrate', f'{int(kbps * 1.6)}k', '-bufsize', f'{kbps * 3}k', '-deadline', 'good',
                '-cpu-used', '5' if quick else '3', '-row-mt', '1', '-tile-columns', '1', '-g', '150', '-pix_fmt', 'yuv420p']
    if codec == 'av1':
        return ['-c:v', 'libsvtav1', '-b:v', f'{kbps}k', '-preset', '9' if quick else '7', '-g', '150', '-pix_fmt', 'yuv420p']
    return ['-c:v', 'libx264', '-b:v', f'{kbps}k', '-maxrate', f'{int(kbps * 1.6)}k', '-bufsize', f'{kbps * 3}k', '-preset', 'veryfast' if quick else 'medium',
            '-profile:v', 'high', '-g', '60', '-pix_fmt', 'yuv420p']

def encode(src, preset='1080', out=None, ss=None, dur=None, quick=True, force=False):
    """Re-encode `src` (or a window of it) like the named stream. Returns the path. Results are cached under out/phone/yt/."""
    P = PRESETS[preset]; st = os.stat(src)
    key = hashlib.md5(f'{os.path.abspath(src)}|{st.st_size}|{int(st.st_mtime)}|{preset}|{P}|{ss}|{dur}|{quick}'.encode()).hexdigest()[:10]
    ext = 'mp4' if P['codec'] == 'avc' else 'webm' if P['codec'] == 'vp9' else 'mkv'
    out = out or os.path.join(media.out_dir('yt'), f'{os.path.splitext(os.path.basename(src))[0]}_{preset}_{key}.{ext}')
    if os.path.exists(out) and os.path.getsize(out) > 1000 and not force: return out
    w = int(round(P['h'] * 9 / 16 / 2) * 2)
    # the source is turned into plain limited-range BT.709 first, as a streaming site does
    vf = f'scale={w}:{P["h"]}:flags=bicubic:out_color_matrix=bt709:out_range=tv,format=yuv420p'
    cmd = [media.FFMPEG, '-v', 'error', '-y'] + (['-ss', f'{ss:.3f}'] if ss else []) + ['-i', src] + (['-t', f'{dur:.3f}'] if dur else []) + \
          ['-an', '-vf', vf, '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'] + _enc_args(P['codec'], P['kbps'], quick) + [out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(out): raise RuntimeError('the re-encode did not run: ' + (r.stderr or '')[-400:])
    return out

def real_kbps(path):
    p = media.probe(path); return round(os.path.getsize(path) * 8 / 1000 / max(0.1, p['dur']))

# ---------------------------------------------------------------- what was lost ----------------------------------------------------------------
def _blur(a, sigma):
    import cv2
    return cv2.GaussianBlur(a, (0, 0), sigma)

def ssim(a, b):
    """Structural similarity of two luma pictures (float32, 0-255): 1 = the same, under 0.9 = clearly worse."""
    c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    mu_a, mu_b = _blur(a, 1.5), _blur(b, 1.5)
    va, vb, vab = _blur(a * a, 1.5) - mu_a ** 2, _blur(b * b, 1.5) - mu_b ** 2, _blur(a * b, 1.5) - mu_a * mu_b
    m = ((2 * mu_a * mu_b + c1) * (2 * vab + c2)) / ((mu_a ** 2 + mu_b ** 2 + c1) * (va + vb + c2))
    return float(m.mean())

def detail_kept(a, b, sigma=2.0):
    """How much of a's FINE detail (ink lines, letter edges, texture, grain: everything finer than about 5 px) is still
    in b, in the same place. 1 = all of it, 0.5 = half, 0 = gone. Flat areas (no detail to lose) return None."""
    ha, hb = a - _blur(a, sigma), b - _blur(b, sigma)
    e = float((ha * ha).sum())
    if e / ha.size < 1.0: return None
    return float((ha * hb).sum() / e)

def compare(src_rgb, enc_rgb, box=None):
    """Numbers for one frame, or one box (x, y, w, h) of it: ssim, detail kept, mean brightness change."""
    if enc_rgb.shape != src_rgb.shape:
        import cv2
        enc_rgb = cv2.resize(enc_rgb, (src_rgb.shape[1], src_rgb.shape[0]), interpolation=cv2.INTER_CUBIC)
    a, b = media.luma(src_rgb), media.luma(enc_rgb)
    if box:
        x, y, w, h = [int(round(v)) for v in box]; x, y = max(0, x), max(0, y)
        a, b = a[y:y + h, x:x + w], b[y:y + h, x:x + w]
    if a.size < 64: return None
    return dict(ssim=ssim(a, b), kept=detail_kept(a, b), dy=float(b.mean() - a.mean()))

def worst_blocks(src_rgb, enc_rgb, n=2, size=300):
    """The n square blocks of the frame that lost the most fine detail (top-left corners), busiest first."""
    import cv2
    if enc_rgb.shape != src_rgb.shape: enc_rgb = cv2.resize(enc_rgb, (src_rgb.shape[1], src_rgb.shape[0]), interpolation=cv2.INTER_CUBIC)
    a, b = media.luma(src_rgb), media.luma(enc_rgb); ha, hb = a - _blur(a, 2.0), b - _blur(b, 2.0)
    lost = cv2.boxFilter(np.maximum(0.0, ha * ha - ha * hb), -1, (size, size), normalize=True)
    H, W = a.shape; out = []; lost = lost.copy()
    for _ in range(n):
        y, x = np.unravel_index(int(np.argmax(lost)), lost.shape)
        x0, y0 = int(np.clip(x - size // 2, 0, W - size)), int(np.clip(y - size // 2, 0, H - size)); out.append((x0, y0, size, size))
        lost[max(0, y0 - size // 2):y0 + size + size // 2, max(0, x0 - size // 2):x0 + size + size // 2] = -1
    return out
