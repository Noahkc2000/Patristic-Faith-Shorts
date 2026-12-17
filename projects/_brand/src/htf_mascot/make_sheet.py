"""Comparison sheet for the Hard to Fathom mascot banner + 3 profile pictures.
Shows the banner as YouTube crops it (TV = whole image, desktop = full-width strip, phone = centre safe area)
and each profile picture as a circle at 800, 98 and 48 px on light and dark backgrounds.
Run from the repo root: python projects/_brand/src/htf_mascot/make_sheet.py
"""
from PIL import Image, ImageDraw, ImageFont
import os

B = 'projects/_brand'
BANNER = f'{B}/hard_to_fathom_banner_mascot_2560x1440.png'
PFPS = [('1. MASCOT (recommended)', f'{B}/pfp_options/htf_pfp_mascot.png'),
        ('2. SWIRL EYE', f'{B}/pfp_options/htf_pfp_swirleye.png'),
        ('3. POP-TOP', f'{B}/pfp_options/htf_pfp_poptop.png')]
OUT = f'{B}/mascot_compare_sheet.png'
FONT = 'assets/fonts/Montserrat-VF.ttf'
SAFE = (507, 508, 2053, 931)  # 1546 x 423 centre safe area
DESK = (0, 508, 2560, 931)    # desktop shows the full width, safe height


def font(size):
    f = ImageFont.truetype(FONT, size)
    try:
        f.set_variation_by_axes([800])
    except Exception:
        pass
    return f


def circle(im, size, bg):
    im = im.convert('RGB').resize((size, size), Image.LANCZOS)
    m = Image.new('L', (size * 4, size * 4), 0)
    ImageDraw.Draw(m).ellipse((0, 0, size * 4 - 1, size * 4 - 1), fill=255)
    m = m.resize((size, size), Image.LANCZOS)
    out = Image.new('RGB', (size, size), bg)
    out.paste(im, (0, 0), m)
    return out


W, H = 2700, 2110
sh = Image.new('RGB', (W, H), (246, 246, 244))
d = ImageDraw.Draw(sh)
ink = (20, 24, 28)
d.text((50, 30), 'HARD TO FATHOM — mascot banner + profile pictures', font=font(56), fill=ink)

ban = Image.open(BANNER).convert('RGB')
# TV (whole image) with the safe area marked
tv = ban.resize((1280, 720), Image.LANCZOS)
td = ImageDraw.Draw(tv)
k = 1280 / 2560
td.rectangle([SAFE[0] * k, SAFE[1] * k, SAFE[2] * k, SAFE[3] * k], outline=(255, 230, 0), width=3)
td.rectangle([DESK[0] * k + 1, DESK[1] * k, DESK[2] * k - 2, DESK[3] * k], outline=(56, 189, 248), width=2)
sh.paste(tv, (50, 160))
d.text((50, 115), 'TV (whole image)   yellow = phone safe area, blue = desktop strip', font=font(30), fill=ink)

desk = ban.crop(DESK).resize((1300, int(1300 * 423 / 2560)), Image.LANCZOS)
sh.paste(desk, (1370, 160))
d.text((1370, 115), 'DESKTOP', font=font(30), fill=ink)
phone = ban.crop(SAFE).resize((1000, int(1000 * 423 / 1546)), Image.LANCZOS)
d.text((1370, 420), 'PHONE', font=font(30), fill=ink)
sh.paste(phone, (1370, 465))
small = ban.crop(SAFE).resize((420, int(420 * 423 / 1546)), Image.LANCZOS)
d.text((1370, 775), 'PHONE, real size on screen', font=font(30), fill=ink)
sh.paste(small, (1370, 820))

y0 = 960
for i, (label, path) in enumerate(PFPS):
    im = Image.open(path)
    x = 50 + i * 880
    d.text((x, y0), label, font=font(40), fill=ink)
    sh.paste(circle(im, 800, (246, 246, 244)), (x, y0 + 70))
    yy = y0 + 900
    d.text((x, yy), '98 px', font=font(26), fill=ink)
    sh.paste(circle(im, 98, (246, 246, 244)), (x, yy + 40))
    d.text((x + 150, yy), '48 px', font=font(26), fill=ink)
    sh.paste(circle(im, 48, (246, 246, 244)), (x + 150, yy + 40))
    dark = Image.new('RGB', (230, 140), (15, 15, 15))
    dark.paste(circle(im, 98, (15, 15, 15)), (10, 21))
    dark.paste(circle(im, 48, (15, 15, 15)), (150, 46))
    d.text((x + 270, yy), 'dark mode', font=font(26), fill=ink)
    sh.paste(dark, (x + 270, yy + 40))

sh.save(OUT)
print('wrote', OUT, os.path.getsize(OUT) // 1024, 'KB')
