#!/usr/bin/env python3
"""A STAND-IN FOR YOUTUBE'S RE-ENCODE: squeeze a finished video the way YouTube's Shorts streams are squeezed, then
measure what was lost. It is a stand-in: YouTube's encoders are its own chips and their settings are not public, so
the presets copy the SHAPE of its streams (picture size, codec family, average bitrate) as read from the format tables
of real Shorts (2025 and 2026). Sources and the confidence of every number:
.claude/skills/phone-screen/references/PIPELINE.md and docs/research/TOPTIER_2026-12/01_raw_B_picture_pipeline.md.

A preset's bitrate is an AVERAGE for a Short. YouTube fits the bits to the content: a still picture got about a third
of these numbers and a busy film twice as much. No measured DRAWN Short was found, so these are our best estimate.
"""
import os, subprocess, hashlib
import numpy as np
from . import media

# name: (width, height), codec, average video kbit/s, what it stands for.
PRESETS = {
    '1080':    dict(size=(1080, 1920), codec='vp9', kbps=1700, what='the best stream: good wifi, "Higher picture quality" (VP9 1080 x 1920, itag 248)'),
    '720':     dict(size=(720, 1280),  codec='vp9', kbps=1100, what='a normal case on mobile data (VP9 720 x 1280, itag 247)'),
    '608':     dict(size=(608, 1080),  codec='vp9', kbps=440,  what='the Shorts-only phone rung, shown as "480p" (VP9 608 x 1080, itag 779): the harsh normal case'),
    '608hi':   dict(size=(608, 1080),  codec='vp9', kbps=820,  what='the better copy of the same rung (itag 780)'),
    '360':     dict(size=(360, 640),   codec='vp9', kbps=170,  what='a bad signal, or Data saver (VP9 360 x 640, itag 243)'),
    '1080avc': dict(size=(1080, 1920), codec='avc', kbps=1900, what='the H.264 stream (itag 137): fresh uploads and fallback'),
    '1080av1': dict(size=(1080, 1920), codec='av1', kbps=1200, what='the AV1 stream (itag 399): iPhone 15 Pro, 16 and newer when YouTube has made it'),
}
DEFAULT = ['1080', '720', '608']
GOP = 150   # frames between keyframes: YouTube's engineers use "150 frames, 5 seconds" as their example chunk (weak)

def have(codec):
    r = subprocess.run([media.FFMPEG, '-hide_banner', '-encoders'], capture_output=True, text=True).stdout
    return {'vp9': 'libvpx-vp9', 'av1': 'libsvtav1', 'avc': 'libx264'}[codec] in r

def _enc_args(codec, kbps, quick):
    if codec == 'vp9':
        return ['-c:v', 'libvpx-vp9', '-b:v', f'{kbps}k', '-minrate', f'{kbps // 2}k', '-maxrate', f'{int(kbps * 1.45)}k', '-bufsize', f'{kbps * 3}k', '-deadline', 'good',
                '-cpu-used', '5' if quick else '2', '-row-mt', '1', '-tile-columns', '1', '-g', str(GOP)]
    if codec == 'av1':
        return ['-c:v', 'libsvtav1', '-b:v', f'{kbps}k', '-preset', '9' if quick else '6', '-g', str(GOP)]
    return ['-c:v', 'libx264', '-b:v', f'{kbps}k', '-maxrate', f'{int(kbps * 1.45)}k', '-bufsize', f'{kbps * 3}k', '-preset', 'veryfast' if quick else 'medium', '-profile:v', 'high', '-g', '60']

def encode(src, preset='1080', out=None, ss=None, dur=None, quick=True, force=False):
    """Re-encode `src` (or a window of it) like the named stream. Returns the path. Results are cached under out/phone/yt/."""
    P = PRESETS[preset]; st = os.stat(src)
    if not have(P['codec']): raise RuntimeError(f'this ffmpeg has no encoder for {P["codec"]}')
    key = hashlib.md5(f'{os.path.abspath(src)}|{st.st_size}|{int(st.st_mtime)}|{preset}|{P}|{ss}|{dur}|{quick}|{GOP}'.encode()).hexdigest()[:10]
    ext = 'mp4' if P['codec'] == 'avc' else 'webm' if P['codec'] == 'vp9' else 'mkv'
    out = out or os.path.join(media.out_dir('yt'), f'{os.path.splitext(os.path.basename(src))[0]}_{preset}_{key}.{ext}')
    if os.path.exists(out) and os.path.getsize(out) > 1000 and not force: return out
    w, h = P['size']
    # one step: shrink (as a streaming site does) AND turn the picture into plain limited-range BT.709 with all four labels
    vf = f'scale={w}:{h}:out_color_matrix=bt709:out_range=tv:flags=lanczos+{media.ACC},format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv'
    cmd = [media.FFMPEG, '-v', 'error', '-y'] + (['-ss', f'{ss:.3f}'] if ss else []) + ['-i', src] + (['-t', f'{dur:.3f}'] if dur else []) + \
          ['-an', '-vf', vf] + _enc_args(P['codec'], P['kbps'], quick) + [out]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(out): raise RuntimeError('the re-encode did not run: ' + (r.stderr or '')[-400:])
    return out

def window(src, t, preset, lead=1.5, tail=0.5, quick=True):
    """Encode a short window around time t and return (path, the time of t inside it). The frame is taken 1.5 s into
    the window, deep inside a group of frames, not from the clean first frame."""
    ss = max(0.0, t - lead); return encode(src, preset, ss=ss, dur=(t - ss) + tail, quick=quick), t - ss

def real_kbps(path):
    p = media.probe(path); return round(os.path.getsize(path) * 8 / 1000 / max(0.1, p['dur']))

# ---------------------------------------------------------------- what was lost ----------------------------------------------------------------
def _blur(a, sigma):
    import cv2
    return cv2.GaussianBlur(a, (0, 0), sigma)

def same_size(src_rgb, enc_rgb):
    """The stream enlarged back to the frame's size, as the phone does when it fills the screen."""
    if enc_rgb.shape == src_rgb.shape: return enc_rgb
    import cv2
    return cv2.resize(enc_rgb, (src_rgb.shape[1], src_rgb.shape[0]), interpolation=cv2.INTER_CUBIC)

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

def compare(src_rgb, enc_rgb, box=None, sigma=2.0):
    """Numbers for one frame, or one box (x, y, w, h) of it: ssim, detail kept, mean brightness change. sigma sets what
    counts as detail: 2 = everything finer than about 5 px; a bigger value = the coarser detail that carries a big thing."""
    enc_rgb = same_size(src_rgb, enc_rgb)
    a, b = media.luma(src_rgb), media.luma(enc_rgb)
    if box:
        x, y, w, h = [int(round(v)) for v in box]; x, y = max(0, x), max(0, y)
        a, b = a[y:y + h, x:x + w], b[y:y + h, x:x + w]
    if a.size < 64: return None
    return dict(ssim=ssim(a, b), kept=detail_kept(a, b, sigma), dy=float(b.mean() - a.mean()))

def worst_blocks(src_rgb, enc_rgb, n=2, size=300):
    """The n square blocks of the frame that lost the most fine detail, worst first: [(x, y, size, size)]."""
    import cv2
    enc_rgb = same_size(src_rgb, enc_rgb)
    a, b = media.luma(src_rgb), media.luma(enc_rgb); ha, hb = a - _blur(a, 2.0), b - _blur(b, 2.0)
    lost = cv2.boxFilter(np.maximum(0.0, ha * ha - ha * hb), -1, (size, size), normalize=True)
    H, W = a.shape; out = []; lost = lost.copy()
    for _ in range(n):
        y, x = np.unravel_index(int(np.argmax(lost)), lost.shape)
        x0, y0 = int(np.clip(x - size // 2, 0, W - size)), int(np.clip(y - size // 2, 0, H - size)); out.append((x0, y0, size, size))
        lost[max(0, y0 - size // 2):y0 + size + size // 2, max(0, x0 - size // 2):x0 + size + size // 2] = -1
    return out

def grain_level(path, t, n=6):
    """The strength of the MOVING grain in a video near time t, in levels of 255 (RMS per pixel) and as a percent of the
    range: the fine frame-to-frame flicker in the parts of the picture whose content does not move (their blurred picture
    changes by under 0.6 of a level a frame). It is the MIDDLE value over those parts, so neither a moving figure nor the
    blocks an encoder froze decide it (the first version took the calmest fifth, which is exactly where an encoder has
    already thrown the grain away, and read 0.00). dict(levels, percent, still = the share of the picture used); levels
    is None when under a twentieth of the picture is still."""
    import cv2
    fps = media.probe(path)['fps']
    fr = [media.luma(f).astype(np.float32) for _, f in media.stream(path, fps=fps, ss=t, dur=n / fps + 0.01)][:n]
    if len(fr) < 3: return None
    d = np.stack([fr[i + 1] - fr[i] for i in range(len(fr) - 1)])
    lo = np.stack([cv2.blur(x, (15, 15)) for x in d]); hi = d - lo           # what moves as content, and what flickers finely
    still = cv2.boxFilter(np.sqrt((lo * lo).mean(0)), -1, (48, 48)) < 0.6; share = float(still.mean())
    if share < 0.05: return dict(levels=None, percent=None, still=share)
    loc = np.sqrt(np.maximum(cv2.boxFilter((hi * hi).mean(0), -1, (32, 32)), 0.0))
    g = float(np.median(loc[still]) / np.sqrt(2)); return dict(levels=g, percent=g / 255 * 100, still=share)
