import sys
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
src = Image.open(sys.argv[1]).convert('RGBA'); out = sys.argv[2]
s = float(sys.argv[3]); W, H = 2560, 1440
YEL, BLK = np.array([251, 186, 24]), np.array([7, 7, 7])
a = np.array(src).astype(int); rgb = a[:, :, :3]; al = a[:, :, 3]
cx, cy, R = 399.5, 399.5, 372
yy, xx = np.mgrid[0:800, 0:800]
inside = (xx - cx) ** 2 + (yy - cy) ** 2 < R ** 2
BAND = float(sys.argv[4]) if len(sys.argv) > 4 else 406
from scipy.ndimage import binary_fill_holes, binary_dilation
kid = (np.abs(rgb - YEL).sum(2) > 60) & (yy < BAND + 8) & (xx > 110) & (xx < 690) & inside
kid = binary_fill_holes(binary_dilation(kid, iterations=3)) & (yy < BAND + 8)
txt = (np.abs(rgb - BLK).sum(2) > 90) & (yy > BAND + 20) & inside & (xx > 60) & (xx < 740)
mask = ((kid | txt) & (al > 200)).astype(np.uint8) * 255
m = Image.fromarray(mask).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(2.5))
top, bot = 62, 688
w = round(800 * s); ox = round(W / 2 - 400 * s); oy = round(719.5 - (top + bot) / 2 * s)
bg = Image.new('RGB', (W, H), tuple(YEL))
ImageDraw.Draw(bg).rectangle([0, oy + BAND * s, W, H], fill=tuple(BLK))
bg.paste(src.convert('RGB').resize((w, w), Image.LANCZOS), (ox, oy), m.resize((w, w), Image.LANCZOS))
bg.save(out); print(ox, oy, w)
