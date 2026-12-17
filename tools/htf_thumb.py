"""Hard to Fathom SIMPLE thumbnail (owner 2026-12-17: "more simple thumbnails but the best you can think of").
One clean render frame + at most 2 words (white, key word signal orange #FF6A13) + an optional orange ring on the one detail
that matters. Nothing else: no arrows, no stickers, no third word.
  python3 tools/htf_thumb.py SRC.png OUT.png --words "NO|CRASH." [--ring X,Y,R] [--crop Y0] [--text-y 0.70]
  SRC = the shot's own render (never the captioned mp4). Coordinates are in 1080x1920 output pixels. '|' = line break;
  the LAST word is the orange key word. Writes OUT.png + OUT_feedsize.png (180 px wide) for the feed-size check.
"""
import argparse
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
FONT = ROOT / "assets/fonts/Montserrat-VF.ttf"
ORANGE, WHITE, INK = (255, 106, 19), (255, 255, 255), (8, 12, 16)
W, H = 1080, 1920

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("out")
ap.add_argument("--words", default="")
ap.add_argument("--ring", default="")
ap.add_argument("--zoom", type=float, default=1.0, help="crop in around --focus (1 = full frame)")
ap.add_argument("--focus", default="540,960")
ap.add_argument("--text-y", type=float, default=0.70, help="top of the text block, as a fraction of the height")
ap.add_argument("--lift", type=float, default=1.10)
a = ap.parse_args()

img = Image.open(a.src).convert("RGB").resize((W, H), Image.LANCZOS)
if a.zoom > 1:
    fx, fy = map(float, a.focus.split(","))
    cw, ch = W / a.zoom, H / a.zoom
    x0 = min(max(fx - cw / 2, 0), W - cw); y0 = min(max(fy - ch / 2, 0), H - ch)
    img = img.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), Image.LANCZOS)
img = ImageEnhance.Brightness(img).enhance(a.lift)
img = ImageEnhance.Contrast(img).enhance(1.10)
img = ImageEnhance.Color(img).enhance(1.08)

def font(size):
    f = ImageFont.truetype(str(FONT), size)
    try: f.set_variation_by_axes([800])
    except Exception: pass
    return f

base = img.convert("RGBA")
if a.words:
    # soft dark floor under the words only
    grad = Image.new("L", (W, H), 0); gd = ImageDraw.Draw(grad)
    start = H * (a.text_y - 0.10)
    for y in range(H):
        t = max(0.0, (y - start) / (H - start)); gd.line([(0, y), (W, y)], fill=int(190 * min(1.0, t * 1.6) ** 1.2))
    base = Image.composite(Image.new("RGBA", (W, H), INK + (255,)), base, grad)

if a.ring:
    x, y, r = map(float, a.ring.split(","))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse((x - r, y - r, x + r, y + r), outline=ORANGE + (200,), width=30)
    base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(14)))
    ImageDraw.Draw(base).ellipse((x - r, y - r, x + r, y + r), outline=ORANGE + (255,), width=14)

if a.words:
    lines = a.words.split("|")
    y = int(H * a.text_y)
    for i, line in enumerate(lines):
        size = 230 if len(lines) > 1 else 260
        d = ImageDraw.Draw(base)
        while d.textbbox((0, 0), line, font=font(size))[2] > W - 110: size -= 6
        f = font(size); w = d.textbbox((0, 0), line, font=f)[2]; x = (W - w) // 2
        col = ORANGE if i == len(lines) - 1 and len(lines) > 1 else WHITE
        sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(sh).text((x + 6, y + 10), line, font=f, fill=(0, 0, 0, 190))
        base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(9)))
        ImageDraw.Draw(base).text((x, y), line, font=f, fill=col, stroke_width=8, stroke_fill=INK)
        y += int(size * 1.02)

out = Path(a.out); out.parent.mkdir(parents=True, exist_ok=True)
base.convert("RGB").save(out, optimize=True)
base.convert("RGB").resize((180, 320), Image.LANCZOS).save(out.with_name(out.stem + "_feedsize.png"))
print("wrote", out)
