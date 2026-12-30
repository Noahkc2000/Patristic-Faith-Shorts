"""Hard to Fathom: join the portraits from tools/x3d_people_sheet.py into sheets.

    python tools/x3d_people_sheet_join.py direction natural     -> out/htf_people/sheet_A_natural.jpg  (for reviewers)
    python tools/x3d_people_sheet_join.py owner --pick film     -> out/htf_people/sheet_owner.jpg     (today's people
                                                                    against the three directions)
A direction sheet: six people x (neutral, smile, fear), a row of full bodies, a row at phone size (face ~120 px).
No names of looks are printed on a direction sheet: a reviewer sees only the people."""
import argparse
import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "out" / "htf_people"
PEOPLE = ["pilot", "engineer", "doctor", "student", "diver", "teacher"]
LOOKS = [("none", "TODAY"), ("natural", "A  Natural"), ("film", "B  Film"), ("toon", "C  Bold")]
BG = (244, 242, 246)
INK = (28, 30, 38)


def font(size, bold=True):
    for name in (("arialbd.ttf", "segoeuib.ttf") if bold else ("arial.ttf", "segoeui.ttf")):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    return ImageFont.load_default()


def pic(look, i, kind, size):
    p = OUT / look / f"{i + 1:02d}_{PEOPLE[i]}_{kind}.png"
    if not p.exists():
        im = Image.new("RGB", size, (225, 225, 230))
        ImageDraw.Draw(im).text((10, 10), "missing", fill=INK, font=font(18))
        return im
    return Image.open(p).convert("RGB").resize(size, Image.LANCZOS)


def phone_face(look, i):
    """The neutral portrait scaled so the face is about 120 px tall (as on a phone in a medium shot)."""
    p = OUT / look / f"{i + 1:02d}_{PEOPLE[i]}_neutral.png"
    if not p.exists():
        return Image.new("RGB", (200, 250), (225, 225, 230))
    im = Image.open(p).convert("RGB")                       # 720 x 900, the face is about 400 px tall in it
    return im.resize((216, 270), Image.LANCZOS)


def direction(look):
    cw, ch = 400, 500
    bw, bh = 240, 427
    W = cw * 3 + 40
    H = 20 + 6 * (ch + 8) + 30 + bh + 40 + 270 + 30
    sh = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(sh)
    y = 20
    for i in range(6):
        for k, kind in enumerate(("neutral", "smile", "fear")):
            sh.paste(pic(look, i, kind, (cw, ch)), (20 + k * cw, y))
        y += ch + 8
    y += 10
    x0 = (W - 6 * (bw - 34)) // 2
    for i in range(6):
        b = pic(look + "_body", i, "body", (bw, bh)).crop((17, 0, bw - 17, bh))
        sh.paste(b, (x0 + i * (bw - 34), y))
    y += bh + 20
    d.text((20, y), "as small as on a phone:", fill=INK, font=font(20, False))
    y += 28
    x0 = (W - 6 * 200) // 2
    for i in range(6):
        sh.paste(phone_face(look, i).crop((8, 0, 208, 270)), (x0 + i * 200, y))
    tag = {"natural": "A", "film": "B", "toon": "C", "none": "today"}[look]
    out = OUT / f"sheet_{tag}_{look}.jpg"
    sh.save(out, quality=90)
    print("wrote", out, sh.size)
    return out


def owner(pick=None, why=""):
    cw, ch = 360, 450
    left = 30
    W = left + 4 * cw + 30
    head = 150
    e_h = 190
    bw, bh = 150, 267
    H = head + 6 * (ch + 6) + 60 + 3 * (e_h + 46) + 60 + 4 * (bh + 44) + 30
    sh = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(sh)
    d.text((left, 22), "Hard to Fathom: the people, reworked", fill=INK, font=font(40))
    d.text((left, 72), "Left: today's people.  Then three finished directions on the same six people.",
           fill=(70, 74, 86), font=font(22, False))
    for k, (look, label) in enumerate(LOOKS):
        x = left + k * cw
        is_pick = look == pick
        if is_pick:
            d.rounded_rectangle((x + 4, 106, x + cw - 4, 146), 10, fill=(255, 214, 10))
        d.text((x + 14, 110), label + ("   (my pick)" if is_pick else ""), fill=INK, font=font(26))
    y = head
    for i in range(6):
        for k, (look, _) in enumerate(LOOKS):
            sh.paste(pic(look, i, "neutral", (cw, ch)), (left + k * cw, y))
        y += ch + 6
    y += 14
    d.text((left, y), "Smiling and afraid (each direction)", fill=INK, font=font(28))
    y += 44
    ew = int(e_h * 0.8)
    for look, label in LOOKS[1:]:
        d.text((left, y), label, fill=INK, font=font(22))
        y += 30
        x = left
        for kind in ("smile", "fear"):
            for i in range(6):
                if x + ew > W - 20:
                    break
                sh.paste(pic(look, i, kind, (ew, e_h)), (x, y))
                x += ew + 2
            x += 0
        y += e_h + 16
    y += 14
    d.text((left, y), "Whole body, dressed for the job", fill=INK, font=font(28))
    y += 44
    for look, label in LOOKS:
        d.text((left, y), label, fill=INK, font=font(22))
        y += 30
        for i in range(6):
            sh.paste(pic(look + "_body", i, "body", (bw, bh)), (left + i * (bw + 8), y))
        if look != "none":
            xs = left + 6 * (bw + 8) + 30
            d.text((xs, y + 4), "phone size:", fill=(70, 74, 86), font=font(18, False))
            for i in range(3):
                sh.paste(phone_face(look, i).resize((130, 162), Image.LANCZOS), (xs + i * 134, y + 30))
        y += bh + 14
    if why:
        d.text((left, H - 40), why, fill=INK, font=font(22))
    out = OUT / "sheet_owner.jpg"
    sh.crop((0, 0, W, min(H, y + 60))).save(out, quality=90)
    print("wrote", out)
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("what", choices=["direction", "owner"])
    ap.add_argument("look", nargs="?", default="film")
    ap.add_argument("--pick", default=None)
    ap.add_argument("--why", default="")
    a = ap.parse_args()
    if a.what == "direction":
        direction(a.look)
    else:
        owner(a.pick, a.why)
