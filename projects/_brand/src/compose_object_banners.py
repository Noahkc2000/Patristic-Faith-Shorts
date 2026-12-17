"""Compose the three object banners (2560x1440) from the Blender renders in objects/."""
import numpy as np, math
from PIL import Image, ImageFilter, ImageDraw
W, H = 2560, 1440
OBJ = 'objects/'
def load(n):
    im = Image.open(OBJ + n + '.png').convert('RGBA'); return im.crop(im.getbbox())
def radial(c0, c1, cx=.5, cy=.5, k=1.0):
    y, x = np.mgrid[0:H, 0:W]; d = np.sqrt(((x / W - cx) * 1.6) ** 2 + (y / H - cy) ** 2) * k
    d = np.clip(d, 0, 1)[..., None]; a = np.array(c0) * (1 - d) + np.array(c1) * d
    return Image.fromarray(a.astype(np.uint8), 'RGB')
def grain(im, amt=5):
    n = np.random.default_rng(3).normal(0, amt, (H, W, 1)); a = np.array(im).astype(float) + n
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def place(bg, name, cx, cy, h, rot=0, shadow=(0, 0, 0), sh_op=.45, glow=None):
    im = load(name); s = h / im.height; im = im.resize((max(1, round(im.width * s)), round(h)), Image.LANCZOS)
    if rot: im = im.rotate(rot, Image.BICUBIC, expand=True)
    P = 90; pad = Image.new('RGBA', (im.width + 2 * P, im.height + 2 * P), (0, 0, 0, 0)); pad.alpha_composite(im, (P, P)); im = pad
    x, y = round(cx - im.width / 2), round(cy - im.height / 2)
    a = im.split()[3]
    if glow:  # soft rim glow behind (for dark backgrounds)
        g = Image.new('RGBA', im.size, glow + (0,)); g.putalpha(a.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * .55)))
        bg.alpha_composite(g, (x, y))
    sh = Image.new('RGBA', im.size, shadow + (0,)); sh.putalpha(a.filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * sh_op)))
    bg.alpha_composite(sh, (x + 18, y + 26)); bg.alpha_composite(im, (x, y))

# ---------- A: investigation desk, dark navy studio + faint blueprint grid
bg = radial((38, 62, 104), (8, 14, 30), .5, .5, 1.25).convert('RGBA')
ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
for gx in range(0, W, 80): d.line([(gx, 0), (gx, H)], fill=(110, 150, 220, 40), width=2)
for gy in range(0, H, 80): d.line([(0, gy), (W, gy)], fill=(110, 150, 220, 40), width=2)
bg.alpha_composite(ov)
L = [('vintage_microscope', 300, 700, 470, 0), ('binder_notebook', 760, 760, 300, -4), ('magnifying_glass_01', 1250, 715, 420, -18),
     ('vintage_pocket_watch', 1700, 740, 360, 6), ('gears', 2150, 720, 400, 0), ('seadogs_compass', 2430, 280, 300, 10),
     ('binoculars', 160, 1220, 280, -8), ('Lantern_01', 1260, 230, 330, 0), ('ship_pinnace', 2200, 1200, 340, 0)]
for n, x, y, h, r in L: place(bg, n, x, y, h, r, glow=(120, 170, 255))
grain(bg.convert('RGB'), 4).save('../hard_to_fathom_banner_objects_A_2560x1440.png')

# ---------- B: brand yellow studio
bg = radial((255, 205, 70), (226, 146, 10), .5, .45, 1.15).convert('RGBA')
L = [('ship_pinnace', 330, 690, 440, 0), ('adjustable_wrench', 760, 720, 400, -24), ('gears', 1190, 715, 410, 0),
     ('retro_multimeter', 1600, 735, 380, 4), ('brass_blowtorch', 2010, 720, 400, 0), ('vintage_pocket_watch', 2400, 700, 300, -8),
     ('bunsen_burner', 1280, 1210, 300, 0), ('vintage_radio_transceiver', 260, 230, 260, 0), ('magnifying_glass_01', 2300, 220, 300, 20)]
for n, x, y, h, r in L: place(bg, n, x, y, h, r, shadow=(120, 60, 0), sh_op=.5)
grain(bg.convert('RGB'), 4).save('../hard_to_fathom_banner_objects_B_2560x1440.png')

# ---------- C: deep-blue sunburst (like the photo) with explorer things
base = radial((40, 105, 225), (8, 30, 105), .5, .5, 1.2)
rays = Image.new('L', (W, H), 0); d = ImageDraw.Draw(rays)
for k in range(40):
    a0, a1 = math.radians(k * 9), math.radians(k * 9 + 4.5)
    d.polygon([(W / 2, H / 2), (W / 2 + 4000 * math.cos(a0), H / 2 + 4000 * math.sin(a0)), (W / 2 + 4000 * math.cos(a1), H / 2 + 4000 * math.sin(a1))], fill=38)
bg = Image.composite(Image.new('RGB', (W, H), (110, 170, 255)), base, rays.filter(ImageFilter.GaussianBlur(2))).convert('RGBA')
L = [('treasure_chest', 330, 735, 360, 0), ('seadogs_compass', 760, 720, 380, -10), ('vintage_spacecraft_instrument', 1230, 730, 360, 0),
     ('Lantern_01', 1640, 700, 430, 0), ('binoculars', 2060, 760, 300, 8), ('vintage_microscope', 2420, 700, 430, 0),
     ('ship_pinnace', 1280, 230, 360, 0), ('gears', 180, 1210, 330, 0), ('vintage_pocket_watch', 2380, 1220, 300, 12)]
for n, x, y, h, r in L: place(bg, n, x, y, h, r, shadow=(0, 10, 50), sh_op=.55)
grain(bg.convert('RGB'), 4).save('../hard_to_fathom_banner_objects_C_2560x1440.png')
print('ok')
