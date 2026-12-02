"""paste_tile.py — Part 8: re-render only the part of a 4K still that changed, then paste it into the previous render.

    python3 lookdev_benchmark.py --shots medium --mode premium4k --samples 40 --threshold 0.02 --border 0.38,0.0,0.88,0.25 --out DIR
    python3 paste_tile.py base.png tile.png 0.38,0.0,0.88,0.25 out.png

The border is Blender's (x0, y0, x1, y1) in 0..1 with y measured from the BOTTOM of the frame. The tile render is full size
with black outside the border (use_crop_to_border off); the rectangle is pasted 2 px inside its edge so no seam shows.
16-bit in, 16-bit out.
"""
import sys

import cv2


def paste(base_path, tile_path, border, out_path, inset=2):
    base = cv2.imread(base_path, cv2.IMREAD_UNCHANGED)
    tile = cv2.imread(tile_path, cv2.IMREAD_UNCHANGED)
    assert base.shape == tile.shape, (base.shape, tile.shape)
    H, W = base.shape[:2]
    x0, y0, x1, y1 = border
    px0, px1 = int(round(x0 * W)) + inset, int(round(x1 * W)) - inset
    py0, py1 = int(round((1 - y1) * H)) + inset, int(round((1 - y0) * H)) - inset
    py0, py1 = max(0, py0), min(H, py1 if y0 > 0 else H)
    px0, px1 = max(0, px0 if x0 > 0 else 0), min(W, px1 if x1 < 1 else W)
    base[py0:py1, px0:px1] = tile[py0:py1, px0:px1]
    cv2.imwrite(out_path, base)
    return (px0, py0, px1, py1)


if __name__ == '__main__':
    b = tuple(float(v) for v in sys.argv[3].split(','))
    print('pasted', paste(sys.argv[1], sys.argv[2], b, sys.argv[4]))
