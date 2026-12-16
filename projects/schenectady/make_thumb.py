"""Schenectady thumbnail (owner 2026-12-15): the hook shot's own render (no captions) + two words, "SNAPPED." / "PARKED.".
   python projects/schenectady/make_thumb.py  ->  projects/schenectady/out/schenectady_thumb.png (1080x1920)
Font: Montserrat (SIL Open Font License) at assets/fonts/Montserrat-VF.ttf, ExtraBold instance. Get it once with:
   curl -sL -o assets/fonts/Montserrat-VF.ttf "https://github.com/google/fonts/raw/main/ofl/montserrat/Montserrat%5Bwght%5D.ttf"
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "projects/schenectady/renders/s01_hook/preview/f_0045.png"
OUT = ROOT / "projects/schenectady/out/schenectady_thumb.png"
FONT = ROOT / "assets/fonts/Montserrat-VF.ttf"

img = Image.open(SRC).convert("RGB")
W, H = img.size
# lift the ship a touch (the night frame is dark at feed size) without washing the lights
img = ImageEnhance.Brightness(img).enhance(1.12)
img = ImageEnhance.Contrast(img).enhance(1.08)
img = ImageEnhance.Color(img).enhance(1.10)

# soft dark gradient behind the words so they read on any phone
grad = Image.new("L", (W, H), 0)
gd = ImageDraw.Draw(grad)
for y in range(H):
    t = max(0.0, (y - H * 0.60) / (H * 0.40))
    gd.line([(0, y), (W, y)], fill=int(170 * min(1.0, t) ** 1.3))
img = Image.composite(Image.new("RGB", (W, H), (4, 6, 12)), img, grad)


def font(size):
    f = ImageFont.truetype(str(FONT), size)
    try:
        f.set_variation_by_name("ExtraBold")
    except Exception:
        try:
            f.set_variation_by_axes([800])
        except Exception:
            pass
    return f


def word(text, size, y, fill):
    f = font(size)
    d = ImageDraw.Draw(img)
    w = d.textbbox((0, 0), text, font=f, stroke_width=0)[2]
    while w > W - 120:                                   # never wider than the frame minus margins
        size -= 4
        f = font(size)
        w = d.textbbox((0, 0), text, font=f)[2]
    x = (W - w) // 2
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))         # soft drop shadow
    ImageDraw.Draw(sh).text((x + 8, y + 12), text, font=f, fill=(0, 0, 0, 200), stroke_width=14, stroke_fill=(0, 0, 0, 200))
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    base = img.convert("RGBA")
    base.alpha_composite(sh)
    ImageDraw.Draw(base).text((x, y), text, font=f, fill=fill, stroke_width=14, stroke_fill=(10, 10, 12))
    return base.convert("RGB")


import sys
# usage: make_thumb.py ["LINE 1" "LINE 2" [suffix]]  (line 1 white, line 2 caption yellow)
L1, L2 = (sys.argv[1], sys.argv[2]) if len(sys.argv) > 2 else ("NOTHING", "HIT IT.")
if len(sys.argv) > 3:
    OUT = OUT.with_name(f"schenectady_thumb_{sys.argv[3]}.png")
img = word(L1, 215, 1300, (255, 255, 255))
img = word(L2, 245, 1540, (255, 217, 59))
OUT.parent.mkdir(parents=True, exist_ok=True)
img.save(OUT, optimize=True)
img.resize((180, 320), Image.LANCZOS).save(OUT.with_name(OUT.stem + "_feedsize.png"))
print("wrote", OUT)
