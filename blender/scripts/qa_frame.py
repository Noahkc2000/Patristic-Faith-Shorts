"""qa_frame.py — crispness QA for a rendered still (BLENDER_PRO_PIPELINE.md Parts 7.1 and 7.4). Pure Python (Pillow + numpy).

    python3 blender/scripts/qa_frame.py render.png --points crops.json --shot close --out qa_dir [--crop 360]

Writes into qa_dir:
  <shot>_crop_<name>.png   100 % crops (no scaling) around each QA point — book edges, prosphora seal, flames...
  <shot>_phone390.png      the frame at phone size (390 px wide) — Part 7.1 identifiability test
  <shot>_report.txt        clipping %, a noise estimate per crop (high-frequency energy in the crop), sharpness
"""
import argparse
import json
import pathlib

import numpy as np
from PIL import Image, ImageFilter


def load(path):
    """Read 8- or 16-bit PNGs correctly (Pillow truncates 16-bit RGB, which shows fake banding). 16-bit -> 8-bit with a
    tiny dither so smooth gradients stay smooth."""
    try:
        import cv2
        a = cv2.imread(str(path), cv2.IMREAD_UNCHANGED)
        if a is not None:
            a = a[..., :3][..., ::-1]
            if a.dtype == np.uint16:
                f = a.astype(np.float32) / 257.0
                f += np.random.default_rng(0).uniform(-0.5, 0.5, f.shape).astype(np.float32)
                a = np.clip(np.round(f), 0, 255).astype(np.uint8)
            return Image.fromarray(a, 'RGB')
    except ImportError:
        pass
    return Image.open(path).convert('RGB')


def to8(src, dst):
    """Save an 8-bit sRGB copy of a 16-bit render (for review / sharing)."""
    load(src).save(dst)
    return dst


def noise_and_sharpness(crop):
    """Noise ~ median absolute Laplacian (flat areas dominate the median); sharpness ~ 99th percentile of the gradient."""
    g = np.asarray(crop.convert('L')).astype(np.float32)
    lap = np.abs(4 * g[1:-1, 1:-1] - g[:-2, 1:-1] - g[2:, 1:-1] - g[1:-1, :-2] - g[1:-1, 2:])
    gx = np.abs(np.diff(g, axis=1))
    return float(np.median(lap)), float(np.percentile(gx, 99))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('image')
    ap.add_argument('--points', default='')
    ap.add_argument('--shot', default='')
    ap.add_argument('--out', required=True)
    ap.add_argument('--crop', type=int, default=360, help='crop size in px at 2160x3840 (scaled for other sizes)')
    a = ap.parse_args()
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    im = load(a.image)
    W, H = im.size
    arr = np.asarray(im)
    shot = a.shot or pathlib.Path(a.image).stem
    lines = [f'{shot}: {W}x{H}',
             f'clipped (any channel >= 254): {100 * (arr.max(axis=2) >= 254).mean():.3f} %',
             f'crushed (all channels <= 2): {100 * (arr.max(axis=2) <= 2).mean():.3f} %']
    phone = im.resize((390, int(390 * H / W)), Image.LANCZOS)
    phone.save(out / f'{shot}_phone390.png')
    if a.points:
        pts = json.loads(pathlib.Path(a.points).read_text()).get(shot, {})
        cs = max(96, int(a.crop * W / 2160))
        for name, (u, v) in pts.items():
            x, y = int(u * W), int(v * H)
            if not (0 <= x < W and 0 <= y < H):
                lines.append(f'  {name}: outside the frame')
                continue
            box = (max(0, x - cs // 2), max(0, y - cs // 2), min(W, x + cs // 2), min(H, y + cs // 2))
            crop = im.crop(box)
            crop.save(out / f'{shot}_crop_{name}.png')
            n, s = noise_and_sharpness(crop)
            lines.append(f'  {name}: crop {box}  noise {n:.2f}  edge-sharpness {s:.1f}')
    (out / f'{shot}_report.txt').write_text('\n'.join(lines) + '\n')
    print('\n'.join(lines))


if __name__ == '__main__':
    main()
