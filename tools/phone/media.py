#!/usr/bin/env python3
"""Small ffmpeg helpers for the phone tools: read a file's facts, pull frames as numpy pictures, find fonts.
This PC's ffmpeg: no -vsync (use -fps_mode), no glob input, a single image needs -update 1."""
import json, os, shutil, subprocess, sys
import numpy as np

FFMPEG = shutil.which('ffmpeg') or 'ffmpeg'
FFPROBE = shutil.which('ffprobe') or 'ffprobe'

# swscale's fast paths are off by 2 to 4 levels of 255 (white comes back 253, 255, 253): always ask for the exact ones
ACC = 'accurate_rnd+full_chroma_int+full_chroma_inp'
SWS = ['-sws_flags', 'bicubic+' + ACC]
# THE VERIFIED CHAIN to a correct BT.709, limited-range, fully labelled picture from any input (tested on 18 flat colour
# patches made like our finals: worst error 2 of 255). NOTE: on ffmpeg 9.1 the plain output options -color_primaries and
# -color_trc are NOT written when a filter chain runs (they came out "unknown"); setparams and -x264-params are.
TO_709 = f'scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+{ACC},format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv'
X264_709 = ['-x264-params', 'colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv']

def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, **kw)

def probe(path):
    """The facts of the first video stream: size, frame rate, length, pixel format and the four colour tags."""
    r = run([FFPROBE, '-v', 'error', '-select_streams', 'v:0', '-show_entries',
             'stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,color_range,color_space,color_transfer,color_primaries,bit_rate,nb_frames:format=duration,bit_rate',
             '-of', 'json', path], text=True)
    j = json.loads(r.stdout or '{}'); s = (j.get('streams') or [{}])[0]; f = j.get('format', {})
    num, den = (s.get('r_frame_rate') or '30/1').split('/')
    return dict(codec=s.get('codec_name'), profile=s.get('profile'), w=int(s.get('width', 0)), h=int(s.get('height', 0)), fps=float(num) / float(den or 1),
                dur=float(f.get('duration', 0) or 0), pix_fmt=s.get('pix_fmt'), range=s.get('color_range', 'unknown'), matrix=s.get('color_space', 'unknown'),
                transfer=s.get('color_transfer', 'unknown'), primaries=s.get('color_primaries', 'unknown'),
                kbps=round(float(s.get('bit_rate') or f.get('bit_rate') or 0) / 1000), total_kbps=round(float(f.get('bit_rate') or 0) / 1000))

def is_image(path): return os.path.splitext(path)[1].lower() in ('.png', '.jpg', '.jpeg', '.webp', '.bmp')

def grab(path, t=0.0, size=None):
    """One frame at time t (seconds) as an RGB numpy picture. size = (w, h) to scale."""
    if is_image(path):
        from PIL import Image
        im = Image.open(path).convert('RGB')
        if size: im = im.resize(size, Image.LANCZOS)
        return np.asarray(im)
    p = probe(path); w, h = size or (p['w'], p['h'])
    vf = ['-vf', f'scale={w}:{h}:flags=bicubic'] if size else []
    r = run([FFMPEG, '-v', 'error'] + SWS + ['-ss', f'{max(0.0, t):.4f}', '-i', path, '-frames:v', '1'] + vf + ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    if len(r.stdout) < w * h * 3:
        # past the end: take the last frame
        r = run([FFMPEG, '-v', 'error'] + SWS + ['-sseof', '-0.2', '-i', path, '-frames:v', '1'] + vf + ['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    if len(r.stdout) < w * h * 3: raise RuntimeError(f'could not read a frame at {t:.2f} s from {path}: {r.stderr.decode(errors="ignore")[-300:]}')
    return np.frombuffer(r.stdout[:w * h * 3], np.uint8).reshape(h, w, 3)

def stream(path, fps=1.0, size=None, ss=None, dur=None):
    """Frames at a steady rate as (time, RGB picture), read through one ffmpeg process. Each frame is the one ON SHOW at
    its time: the latest frame at or before it. (ffmpeg's fps filter alone hands back the LAST frame of each slot, which
    is up to half a slot later than the time it is labelled with: 0.22 s late at two a second, 0.47 s at one a second.
    Measured 2026-12-24; it put crops and contrast readings on the wrong frame.) The 4 ms shift keeps a frame whose
    time stamp is a millisecond late (WebM) in its own slot."""
    p = probe(path); w, h = size or (p['w'], p['h'])
    sub = bool(p.get('fps')) and fps < p['fps'] * 0.75
    vf = (f'setpts=PTS-STARTPTS-0.004/TB,fps={fps}:round=up' if sub else f'fps={fps}') + (f',scale={w}:{h}:flags=bicubic' if size else '')
    cmd = [FFMPEG, '-v', 'error'] + SWS + (['-ss', f'{ss:.4f}'] if ss else []) + ['-i', path] + (['-t', f'{dur:.4f}'] if dur else []) + ['-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=w * h * 3)
    n, i = w * h * 3, 0
    try:
        while True:
            buf = proc.stdout.read(n)
            if len(buf) < n: break
            yield ((ss or 0.0) + i / fps, np.frombuffer(buf, np.uint8).reshape(h, w, 3)); i += 1
    finally:
        proc.stdout.close(); proc.kill() if proc.poll() is None else None

def font(size, bold=False):
    """A clean sans-serif at a pixel size: Segoe UI or Arial on Windows, DejaVu on Linux, PIL's own if none."""
    from PIL import ImageFont
    cands = (['C:/Windows/Fonts/segoeuib.ttf', 'C:/Windows/Fonts/arialbd.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/Library/Fonts/Arial Bold.ttf'] if bold else
             ['C:/Windows/Fonts/segoeui.ttf', 'C:/Windows/Fonts/arial.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/Library/Fonts/Arial.ttf'])
    for c in cands:
        if os.path.exists(c):
            try: return ImageFont.truetype(c, int(round(size)))
            except Exception: pass
    try: return ImageFont.load_default(int(round(size)))
    except TypeError: return ImageFont.load_default()

def luma(rgb):
    """Rec.709 luma 0-255 as float32."""
    a = rgb.astype(np.float32); return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]

def lin_lum(rgb):
    """Relative luminance 0-1 (linear light) of an sRGB picture."""
    a = rgb.astype(np.float32) / 255.0
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    return 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]

def out_dir(*parts):
    """A folder under out/phone (never committed)."""
    root = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'out', 'phone', *parts)
    os.makedirs(root, exist_ok=True); return root
