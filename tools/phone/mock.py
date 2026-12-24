#!/usr/bin/env python3
"""DRAWINGS for the phone tools: a frame shown inside a phone with the YouTube app's furniture at true scale, the true
cover shapes drawn on a frame, the old-rule / true-shape diagram, and the RULER test picture.

The phone picture is a MODEL built from tools/phone/geometry.py. It is not a screenshot and it says so on the picture.
Icons are simple stand-ins of the right SIZE and PLACE: their exact shapes do not matter, what they cover does."""
import math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from . import geometry as G, media

CORNER = dict(se=0, mini=44, n61=47, di61=55, di63=62, air=62, n67=53, di67=55, di69=62, a20x9=30)   # screen corner radius, points
RED, ORANGE, INK, PAPER = (226, 48, 48), (255, 150, 30), (27, 22, 17), (244, 240, 230)

# ---------------------------------------------------------------- the app's furniture ----------------------------------------------------------------
def _icon(d, kind, cx, cy, r, col=(255, 255, 255, 255)):
    """A stand-in icon of half-size r centred at (cx, cy)."""
    w = max(2, int(round(r * 0.17)))
    if kind == 'heart':
        rr = r * 0.54; top = cy - r * 0.82
        d.ellipse([cx - r, top, cx - r + 2 * rr, top + 2 * rr], fill=col); d.ellipse([cx + r - 2 * rr, top, cx + r, top + 2 * rr], fill=col)
        d.polygon([(cx - r * 0.93, top + rr * 1.30), (cx + r * 0.93, top + rr * 1.30), (cx, cy + r * 0.95)], fill=col)
    elif kind == 'comment':
        d.rounded_rectangle([cx - r, cy - r * 0.85, cx + r, cy + r * 0.50], radius=r * 0.28, fill=col)
        d.polygon([(cx + r * 0.25, cy + r * 0.45), (cx + r * 0.85, cy + r * 0.45), (cx + r * 0.85, cy + r * 1.0)], fill=col)
    elif kind == 'share':
        d.polygon([(cx + r * 0.05, cy - r * 0.95), (cx + r, cy - r * 0.1), (cx + r * 0.05, cy + r * 0.75)], fill=col)
        d.arc([cx - r * 1.0, cy - r * 0.45, cx + r * 0.9, cy + r * 1.7], 180, 275, fill=col, width=int(r * 0.5))
    elif kind == 'remix':
        d.polygon([(cx + r * 0.25, cy - r), (cx - r * 0.75, cy + r * 0.15), (cx - r * 0.05, cy + r * 0.15), (cx - r * 0.3, cy + r),
                   (cx + r * 0.75, cy - r * 0.2), (cx + r * 0.05, cy - r * 0.2)], fill=col)
    elif kind == 'save':
        d.polygon([(cx - r * 0.62, cy - r), (cx + r * 0.62, cy - r), (cx + r * 0.62, cy + r), (cx, cy + r * 0.42), (cx - r * 0.62, cy + r)], fill=col)
    elif kind == 'bag':
        d.rounded_rectangle([cx - r * 0.85, cy - r * 0.45, cx + r * 0.85, cy + r], radius=r * 0.2, fill=col)
        d.arc([cx - r * 0.45, cy - r, cx + r * 0.45, cy + r * 0.1], 180, 360, fill=col, width=w + 1)
    elif kind == 'cast':
        d.rounded_rectangle([cx - r, cy - r * 0.75, cx + r, cy + r * 0.75], radius=r * 0.18, outline=col, width=w)
        d.rectangle([cx - r * 1.05, cy + r * 0.15, cx - r * 0.35, cy + r * 0.85], fill=col)
    elif kind == 'search':
        d.ellipse([cx - r * 0.85, cy - r * 0.85, cx + r * 0.45, cy + r * 0.45], outline=col, width=w)
        d.line([(cx + r * 0.28, cy + r * 0.28), (cx + r * 0.9, cy + r * 0.9)], fill=col, width=w + 1)
    elif kind == 'dots':
        for k in (-1, 0, 1): d.ellipse([cx - r * 0.17, cy + k * r * 0.62 - r * 0.17, cx + r * 0.17, cy + k * r * 0.62 + r * 0.17], fill=col)
    elif kind == 'back':
        d.line([(cx + r * 0.4, cy - r * 0.8), (cx - r * 0.45, cy), (cx + r * 0.4, cy + r * 0.8)], fill=col, width=w + 1, joint='curve')
    elif kind == 'home':
        d.polygon([(cx - r, cy - r * 0.05), (cx, cy - r * 0.95), (cx + r, cy - r * 0.05)], fill=col); d.rectangle([cx - r * 0.72, cy - r * 0.08, cx + r * 0.72, cy + r * 0.9], fill=col)
    elif kind == 'shorts':
        d.rounded_rectangle([cx - r * 0.72, cy - r, cx + r * 0.72, cy + r], radius=r * 0.45, fill=col)
        d.polygon([(cx - r * 0.25, cy - r * 0.42), (cx + r * 0.42, cy), (cx - r * 0.25, cy + r * 0.42)], fill=(0, 0, 0, 255))
    elif kind == 'plus':
        d.ellipse([cx - r * 1.25, cy - r * 1.25, cx + r * 1.25, cy + r * 1.25], fill=(60, 60, 60, 255))
        d.line([(cx - r * 0.6, cy), (cx + r * 0.6, cy)], fill=col, width=w); d.line([(cx, cy - r * 0.6), (cx, cy + r * 0.6)], fill=col, width=w)
    elif kind == 'subs':
        d.rounded_rectangle([cx - r, cy - r * 0.45, cx + r, cy + r * 0.9], radius=r * 0.2, outline=col, width=w)
        d.line([(cx - r * 0.7, cy - r * 0.85), (cx + r * 0.7, cy - r * 0.85)], fill=col, width=w)
        d.polygon([(cx - r * 0.22, cy - r * 0.1), (cx + r * 0.38, cy + r * 0.22), (cx - r * 0.22, cy + r * 0.55)], fill=col)
    elif kind == 'you':
        d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=col, width=w); d.ellipse([cx - r * 0.35, cy - r * 0.55, cx + r * 0.35, cy + r * 0.15], fill=col)
    elif kind == 'play':
        d.polygon([(cx - r * 0.4, cy - r * 0.6), (cx + r * 0.65, cy), (cx - r * 0.4, cy + r * 0.6)], fill=col)

def _fit_text(d, text, font, maxw):
    if d.textlength(text, font=font) <= maxw: return text
    while len(text) > 1 and d.textlength(text + '…', font=font) > maxw: text = text[:-1]
    return text.rstrip() + '…'

def ui_layer(dev, ui='typical', SS=2, title=None, clear=False, paused=False):
    """The YouTube Shorts player's furniture for one phone on a transparent picture, at SS x the phone's real pixels."""
    d0 = G.DEVICES[dev]; W, H = d0['pt']; k = d0['px'][0] / W * SS; U = {**G.UI, **G.load_calibration().get(dev, {}).get('ui', {})}
    area_h = H - U['tab'] - d0['home']; top = d0['top']
    Wp, Hp = int(round(W * k)), int(round(H * k)); P = lambda v: v * k
    # 1. dark gradients (so the app's white text reads)
    meta = dict(typical=U['meta_typ'], long=U['meta_long'], worst=U['meta_worst'])[ui]
    alpha = np.zeros((Hp, Wp), np.float32)
    if not clear:
        h = int(P(meta * U['scrim_bottom'])); y1 = int(P(area_h)); y0 = max(0, y1 - h)
        alpha[y0:y1, :] = np.maximum(alpha[y0:y1, :], (np.linspace(0, 1, y1 - y0) ** 1.4 * 0.55)[:, None])
        h = int(P((top + U['top_row']) * U['scrim_top'])); alpha[:h, :] = np.maximum(alpha[:h, :], (np.linspace(1, 0, h) ** 1.4 * 0.38)[:, None])
    scrim = np.zeros((Hp, Wp, 4), np.uint8); scrim[..., 3] = (alpha * 255).astype(np.uint8)
    layer = Image.fromarray(scrim, 'RGBA')
    ink = Image.new('RGBA', (Wp, Hp), (0, 0, 0, 0)); d = ImageDraw.Draw(ink)
    f = lambda pt, bold=False: media.font(pt * k, bold)
    white, soft = (255, 255, 255, 255), (255, 255, 255, 215)
    # 2. status bar: clock, the cut-out, battery
    cy = P(top / 2 + (3 if d0['kind'] in ('island', 'notch') else 0))
    tx = P(W / 2) if d0['kind'] == 'bar' else P(W * 0.155)
    d.text((tx, cy), '9:41', font=f(15.5, True), fill=white, anchor='mm')
    bx = P(W - (28 if d0['kind'] == 'bar' else W * 0.105))
    d.rounded_rectangle([bx - P(12), cy - P(5.5), bx + P(12), cy + P(5.5)], radius=P(3.2), outline=soft, width=max(1, int(P(1))))
    d.rounded_rectangle([bx - P(10), cy - P(3.6), bx + P(6), cy + P(3.6)], radius=P(1.8), fill=white)
    for i in range(4): d.rectangle([bx - P(40) + i * P(4.6), cy + P(4.5) - P(2.5 + i * 2.1), bx - P(40) + i * P(4.6) + P(3), cy + P(4.5)], fill=white)
    # 3. search and menu icons, top right (and the back arrow in the busiest case)
    if not clear:
        iy = P(top + U['top_icon_cy']); ih = U['top_icon'] / 2
        _icon(d, 'search', P(W - U['top_icons_w'] + ih), iy, P(11)); _icon(d, 'dots', P(W - U['top_icons_r'] - ih), iy, P(12))
        if ui == 'worst': _icon(d, 'back', P(U['back_w'] - ih), iy, P(11)); _icon(d, 'cast', P(W - U['top_cast_w'] + ih), iy, P(10))
    # 4. the button column
    if not clear:
        rx = P(W - U['rail_w'] / 2 - 4); items = [('heart', '12K'), ('comment', '345'), ('save', 'Save'), ('share', 'Share'), ('remix', 'Remix')]     # the six of October 2026: these five and the sound tile
        if ui == 'worst': items = items[:3] + [('bag', 'Shop')] + items[3:]
        y0 = area_h - (U['rail_worst'] if ui == 'worst' else U['rail_typ'])
        pitch = (area_h - U['rail_gap'] - 40 - 8 - y0) / len(items)
        for i, (kind, lab) in enumerate(items):
            _icon(d, kind, rx, P(y0 + i * pitch + 16), P(14)); d.text((rx, P(y0 + i * pitch + 41)), lab, font=f(11.5, True), fill=white, anchor='mm')
        ty = area_h - U['rail_gap'] - 40
        d.rounded_rectangle([rx - P(20), P(ty), rx + P(20), P(ty + 40)], radius=P(7), fill=(70, 66, 62, 255), outline=white, width=max(1, int(P(1.6))))
        d.ellipse([rx - P(7), P(ty + 13), rx + P(7), P(ty + 27)], fill=(200, 196, 190, 255))
    else:
        _icon(d, 'back', P(W - 30), P(area_h - 34), P(10))
    # 5. the text block: (a chip), channel row with Subscribe, title, sound row
    if not clear:
        x0 = P(U['meta_left']); xr = P(W - U['meta_right']); y = area_h - meta
        if ui == 'worst':
            chip = 'Includes paid promotion'; tw = d.textlength(chip, font=f(12.5))
            d.rounded_rectangle([x0, P(y + 2), x0 + tw + P(20), P(y + 28)], radius=P(13), fill=(20, 20, 20, 170)); d.text((x0 + P(10), P(y + 15)), chip, font=f(12.5), fill=white, anchor='lm'); y += 36
        d.ellipse([x0, P(y + 4), x0 + P(32), P(y + 36)], fill=(150, 140, 126, 255), outline=white, width=max(1, int(P(1))))
        name = '@channelname'; nf = f(14.5, True); d.text((x0 + P(40), P(y + 20)), name, font=nf, fill=white, anchor='lm')
        sx = x0 + P(40) + d.textlength(name, font=nf) + P(10); sub = 'Subscribe'; sf = f(13, True); sw = d.textlength(sub, font=sf)
        d.rounded_rectangle([sx, P(y + 5), sx + sw + P(24), P(y + 35)], radius=P(15), fill=white); d.text((sx + P(12), P(y + 20)), sub, font=sf, fill=(0, 0, 0, 255), anchor='lm')
        tf = f(14.5); title = title or ('A title of about this many words, long enough to need a second line here on the phone' if ui != 'typical' else 'The title of the Short sits on this line')
        if ui == 'typical':
            d.text((x0, P(y + 56)), _fit_text(d, title, tf, xr - x0), font=tf, fill=white, anchor='lm'); y += 0
        else:
            words = title.split(); line1 = ''
            while words and d.textlength((line1 + ' ' + words[0]).strip(), font=tf) <= xr - x0: line1 = (line1 + ' ' + words.pop(0)).strip()
            d.text((x0, P(y + 56)), line1, font=tf, fill=white, anchor='lm'); d.text((x0, P(y + 76)), _fit_text(d, ' '.join(words), tf, xr - x0), font=tf, fill=white, anchor='lm'); y += 22
        d.ellipse([x0, P(y + 78), x0 + P(12), P(y + 90)], outline=white, width=max(1, int(P(1.4))))
        d.text((x0 + P(18), P(y + 84)), _fit_text(d, 'Original sound · channelname', f(12.5), xr - x0 - P(18)), font=f(12.5), fill=white, anchor='lm')
    # 6. paused: the play mark in the middle
    if paused:
        d.ellipse([P(W / 2 - 34), P(area_h / 2 - 34), P(W / 2 + 34), P(area_h / 2 + 34)], fill=(0, 0, 0, 120)); _icon(d, 'play', P(W / 2), P(area_h / 2), P(22))
    # soft shadow under the white ink, then the ink
    a = ink.split()[3].filter(ImageFilter.GaussianBlur(P(1.6)))
    shadow = Image.merge('RGBA', (Image.new('L', (Wp, Hp), 0),) * 3 + (a.point(lambda v: int(v * 0.45)),))
    layer = Image.alpha_composite(Image.alpha_composite(layer, shadow), ink)
    d = ImageDraw.Draw(layer)
    # 7. progress line, the tab bar, the home indicator, the cut-out (all opaque: drawn last)
    d.rectangle([0, P(area_h - U['progress'] + 1), Wp, P(area_h)], fill=(255, 255, 255, 90)); d.rectangle([0, P(area_h - U['progress'] + 1), P(W * 0.36), P(area_h)], fill=(255, 0, 51, 255))
    d.rectangle([0, P(area_h), Wp, Hp], fill=(0, 0, 0, 255))
    for i, (kind, lab) in enumerate([('home', 'Home'), ('shorts', 'Shorts'), ('plus', ''), ('subs', 'Subscriptions'), ('you', 'You')]):
        cx = P(W * (i + 0.5) / 5); _icon(d, kind, cx, P(area_h + (17 if lab else 24)), P(10.5 if lab else 11))
        if lab: d.text((cx, P(area_h + 39)), lab, font=f(9.6), fill=white, anchor='mm')
    if d0['home']: d.rounded_rectangle([P(W / 2 - 67), P(H - 13), P(W / 2 + 67), P(H - 8)], radius=P(2.5), fill=(255, 255, 255, 235))
    if d0['kind'] == 'island': d.rounded_rectangle([P(W / 2 - 63), P(11), P(W / 2 + 63), P(48)], radius=P(18.5), fill=(0, 0, 0, 255))
    elif d0['kind'] == 'notch': d.rounded_rectangle([P(W / 2 - 80), P(-20), P(W / 2 + 80), P(32)], radius=P(20), fill=(0, 0, 0, 255))
    elif d0['kind'] == 'hole': d.ellipse([P(W / 2 - 7), P(13), P(W / 2 + 7), P(27)], fill=(0, 0, 0, 255))
    return layer

def screen(frame_rgb, dev='di61', ui='typical', fit='fill', title=None, clear=False, paused=False, with_ui=True):
    """What the phone's screen shows, at the phone's real pixels: the frame placed as the player places it, the app on top."""
    d0 = G.DEVICES[dev]; W, H = d0['pt']; ppp = d0['px'][0] / W; Wp, Hp = d0['px']
    p = G.placement(dev, fit); area_h = p['area'][3]
    im = Image.new('RGB', (Wp, Hp), (0, 0, 0))
    fr = Image.fromarray(frame_rgb).convert('RGB')
    vw, vh = int(round(G.FRAME_W * p['s'] * ppp)), int(round(G.FRAME_H * p['s'] * ppp))
    fr = fr.resize((vw, vh), Image.LANCZOS)
    ax1, ay1 = Wp, int(round(area_h * ppp)); x, y = int(round(p['x0'] * ppp)), int(round(p['y0'] * ppp))
    area = Image.new('RGB', (ax1, ay1), (0, 0, 0)); area.paste(fr, (x, y)); im.paste(area, (0, 0))
    if with_ui:
        ul = ui_layer(dev, ui, 2, title, clear, paused).resize((Wp, Hp), Image.LANCZOS)
        im = Image.alpha_composite(im.convert('RGBA'), ul).convert('RGB')
    return im

def overlay(dev='di61', ui='typical', title=None, clear=False):
    """The app's furniture alone (transparent where the video shows), at the phone's real pixels: for laying over a clip."""
    return ui_layer(dev, ui, 2, title, clear).resize(G.DEVICES[dev]['px'], Image.LANCZOS)

def phone(frame_rgb, dev='di61', ui='typical', fit='fill', px_per_mm=None, scale=0.5, label=True, **kw):
    """The screen inside a phone body, with a caption underneath. px_per_mm makes several phones share one physical scale."""
    d0 = G.DEVICES[dev]; scr = screen(frame_rgb, dev, ui, fit, **kw); Wp, Hp = scr.size; ppp = Wp / d0['pt'][0]
    r = int(CORNER.get(dev, 40) * ppp); mask = Image.new('L', (Wp, Hp), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, Wp - 1, Hp - 1], radius=r, fill=255)
    bz = int(11 * ppp); body = Image.new('RGB', (Wp + 2 * bz, Hp + 2 * bz), PAPER)
    ImageDraw.Draw(body).rounded_rectangle([0, 0, body.width - 1, body.height - 1], radius=r + bz, fill=(24, 24, 26))
    body.paste(scr, (bz, bz), mask)
    if px_per_mm: scale = px_per_mm * (d0['px'][0] / d0['ppi'] * 25.4) / Wp
    body = body.resize((max(2, int(round(body.width * scale))), max(2, int(round(body.height * scale)))), Image.LANCZOS)
    if not label: return body
    lines = [d0['name'], f'{"fills the height: " + str(round(G.covers(dev, ui, fit)[0]["rect"][2])) + " px cut off each side" if fit == "fill" and not d0["pt"][1] / d0["pt"][0] < 1.8 else ("fills the width" if fit == "fill" else "whole picture shown")}'
             f' · 1 px = {G.mm_per_px(dev, fit):.3f} mm', 'MODEL of the YouTube app, not a screenshot']
    fnt = media.font(max(13, body.width * 0.036)); pad = int(fnt.size * 0.5)
    out = Image.new('RGB', (body.width + 2 * pad, body.height + pad * 2 + (fnt.size + 5) * len(lines)), PAPER); out.paste(body, (pad, pad))
    d = ImageDraw.Draw(out)
    for i, t in enumerate(lines): d.text((out.width / 2, body.height + pad * 1.6 + i * (fnt.size + 5) + fnt.size / 2), _fit_text(d, t, fnt, out.width - 8), font=fnt, fill=INK if i < 2 else (150, 60, 40), anchor='mm')
    return out

def row(images, gap=18, bg=PAPER):
    h = max(i.height for i in images); out = Image.new('RGB', (sum(i.width for i in images) + gap * (len(images) + 1), h + 2 * gap), bg); x = gap
    for i in images: out.paste(i, (x, gap + h - i.height)); x += i.width + gap
    return out

# ---------------------------------------------------------------- the true cover shapes on a frame ----------------------------------------------------------------
def _dashed(d, box, col, w, dash=14):
    x0, y0, x1, y1 = box
    for (ax, ay, bx, by) in [(x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)]:
        n = max(1, int(math.hypot(bx - ax, by - ay) / dash))
        for i in range(0, n, 2):
            d.line([(ax + (bx - ax) * i / n, ay + (by - ay) * i / n), (ax + (bx - ax) * min(n, i + 1) / n, ay + (by - ay) * min(n, i + 1) / n)], fill=col, width=w)

def mark(im, labels=False, old=False):
    """Draw the cover shapes on a picture of the frame (any size). Red = hidden on today's iPhones with a normal title;
    orange dashes = hidden in the worst case (a small 16:9 phone, a long title and a label, one more button);
    hatched dark = cut off by the screen's edge. old=True draws the OLD rule instead (top 8 %, bottom 22 %, right 15 %)."""
    im = im.convert('RGB'); k = im.width / G.FRAME_W; S = lambda r: [r[0] * k, r[1] * k, r[2] * k, r[3] * k]
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov); lw = max(2, int(round(5 * k))); fnt = media.font(max(11, 30 * k), True)
    def tag(r, text, col):
        if labels: d.text(((r[0] + r[2]) / 2 * k, (r[1] + r[3]) / 2 * k), text, font=fnt, fill=col + (255,), anchor='mm', stroke_width=max(1, int(3 * k)), stroke_fill=(0, 0, 0, 255))
    if old:
        o = G.OLD_RULE
        for r, t in [((0, 0, 1080, o['top']), 'top 8 %'), ((0, o['bottom'], 1080, 1920), 'bottom 22 %'), ((o['right'], o['right_from'], 1080, o['bottom']), 'right\n15 %')]:
            d.rectangle(S(r), fill=(40, 110, 220, 95), outline=(40, 110, 220, 255), width=lw); tag(r, t, (255, 255, 255))
        for r in [(0, 0, o['side'], 1920), (1080 - o['side'], 0, 1080, 1920)]: d.rectangle(S(r), fill=(40, 110, 220, 60))
        return Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')
    zm, zw = G.zones()['modern'], G.zones()['worst']
    # cut off by the screen edge (worst case of all phones), hatched
    crops = [(0, 0, zw['side'], 1920), (1080 - zw['side'], 0, 1080, 1920)]
    for r in crops:
        d.rectangle(S(r), fill=(0, 0, 0, 150))
        x0, y0, x1, y1 = S(r); step = max(6, int(22 * k))
        for yy in range(int(y0) - int(x1 - x0), int(y1), step): d.line([(x0, yy + (x1 - x0)), (x1, yy)], fill=(255, 255, 255, 110), width=max(1, lw // 3))
    for r in [(0, 0, 1080, zw['crop_top']), (0, zw['crop_bottom'], 1080, 1920)]:
        if r[3] - r[1] > 1: _dashed(d, S(r), (255, 255, 255, 200), max(1, lw // 2))
    # hidden on today's iPhones (typical)
    red = [((0, 0, 1080, zm['top']), 'clock'), ((zm['corner_x'], 0, 1080, zm['corner_y']), 'icons'), ((zm['rail_x'], zm['rail_y'], 1080, 1920), 'buttons'), ((0, zm['meta_y'], zm['meta_x'], 1920), 'channel + title')]
    for r, t in red: d.rectangle(S(r), fill=RED + (105,), outline=RED + (255,), width=lw); tag(r, t, (255, 255, 255))
    # worst case, dashed
    for r in [(zw['corner_x'], 0, 1080, zw['corner_y']), (zw['rail_x'], zw['rail_y'], 1080, 1920), (0, zw['meta_y'], 1080, 1920)]: _dashed(d, S(r), ORANGE + (255,), lw)
    return Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB')

def legend(width, old=False):
    fnt = media.font(max(14, width * 0.0125)); h = int(fnt.size * 2.4); im = Image.new('RGB', (width, h), (20, 20, 22)); d = ImageDraw.Draw(im); x = 14; cy = h / 2
    items = [((40, 110, 220), 'the old rule: top 8 %, bottom 22 %, right 15 %')] if old else \
            [(RED, 'hidden on today\'s iPhones (normal title)'), (ORANGE, 'worst case: small phone, long title + label, one more button'), ((120, 120, 120), 'hatched: cut off by the screen edge on tall phones')]
    for col, t in items:
        d.rectangle([x, cy - fnt.size * 0.45, x + fnt.size * 1.4, cy + fnt.size * 0.45], fill=col); x += int(fnt.size * 1.8)
        d.text((x, cy), t, font=fnt, fill=(240, 240, 240), anchor='lm'); x += int(d.textlength(t, font=fnt) + fnt.size * 1.6)
    return im

def diagram(frame_rgb=None, h=1280):
    """THE BEFORE / AFTER PICTURE: the old rule beside what the phone really covers, with the numbers written on."""
    base = Image.fromarray(frame_rgb).convert('RGB') if frame_rgb is not None else Image.new('RGB', (1080, 1920), (120, 116, 108))
    w = int(h * 9 / 16); a = mark(base.resize((w, h), Image.LANCZOS), labels=True, old=True); b = mark(base.resize((w, h), Image.LANCZOS), labels=True)
    zm, zi, zw = G.zones()['modern'], G.zones()['iphones'], G.zones()['worst']; fnt = media.font(h * 0.0185); big = media.font(h * 0.028, True); pad = int(h * 0.025); colw = int(w * 1.42)
    out = Image.new('RGB', (2 * w + colw + 4 * pad, h + int(h * 0.075) + pad), PAPER); d = ImageDraw.Draw(out); ty = int(h * 0.075)
    d.text((pad + w / 2, ty / 2), 'THE OLD RULE', font=big, fill=INK, anchor='mm'); d.text((2 * pad + w + w / 2, ty / 2), 'WHAT THE PHONE REALLY COVERS', font=big, fill=INK, anchor='mm')
    out.paste(a, (pad, ty)); out.paste(b, (2 * pad + w, ty)); x = 3 * pad + 2 * w; y = ty
    o = G.OLD_RULE
    rows = [('in our 1080 x 1920 frame', 'old rule', 'new iPhones', 'every iPhone', 'worst case'),
            ('cut off at each side', f'{o["side"]:.0f} px kept', f'{zm["side"]:.0f} px', f'{zi["side"]:.0f} px', f'{zw["side"]:.0f} px'),
            ('clock strip, down to y', f'{o["top"]:.0f}', f'{zm["top"]:.0f}', f'{zi["top"]:.0f}', f'{zw["top"]:.0f}'),
            ('top right icons, x over', 'no rule', f'{zm["corner_x"]:.0f}', f'{zi["corner_x"]:.0f}', f'{zw["corner_x"]:.0f}'),
            ('top right icons, down to y', 'no rule', f'{zm["corner_y"]:.0f}', f'{zi["corner_y"]:.0f}', f'{zw["corner_y"]:.0f}'),
            ('buttons, x over', f'{o["right"]:.0f}', f'{zm["rail_x"]:.0f}', f'{zi["rail_x"]:.0f}', f'{zw["rail_x"]:.0f}'),
            ('buttons, from y', f'{o["right_from"]:.0f}', f'{zm["rail_y"]:.0f}', f'{zi["rail_y"]:.0f}', f'{zw["rail_y"]:.0f}'),
            ('title block, from y', f'{o["bottom"]:.0f}', f'{zm["meta_y"]:.0f}', f'{zi["meta_y"]:.0f}', f'{zw["meta_y"]:.0f}')]
    cx = [x, x + colw * 0.36, x + colw * 0.52, x + colw * 0.68, x + colw * 0.85]; cols = [INK, (40, 110, 220), RED, (120, 30, 30), (190, 100, 10)]
    for i, r in enumerate(rows):
        for j, t in enumerate(r): d.text((cx[j], y + i * fnt.size * 1.9), t, font=media.font(fnt.size, i == 0), fill=cols[j] if i == 0 or j == 0 else INK)
    y += int(len(rows) * fnt.size * 1.9 + fnt.size)
    notes = ['Red (new iPhones) = hidden on every tall iPhone since 2020 with a one-line title.', 'Every iPhone = the same plus the small 16:9 iPhone SE and the mini: the line the checks FAIL on.',
             'Orange dashes (worst case) = a two-line title with a label row, one more button, a cast icon, tall Android phones.', 'Hatched = off the edge of the glass: tall phones fill the height and lose the sides.', '',
             'What it means:', '1. Words must stay 90 px from each side (the old 44 px is cut off on tall phones).', f'2. The button column reaches in to x {zw["rail_x"]:.0f} to {zm["rail_x"]:.0f} and starts at y {zi["rail_y"]:.0f} on the smallest iPhone ({zm["rail_y"]:.0f} on the tall ones).',
             '3. The top right corner has two icons: no rule covered it.', '4. The bottom 22 % rule was right. The caption band (62 to 72 % down) is clear on every phone.', '',
             'Source: tools/phone/geometry.py. Set from two published measurements of the app on a 6.3 inch iPhone (October 2026) and Apple\'s screen sizes; other phone sizes are worked out. A screenshot from the owner\'s own iPhone will make it exact.']
    def wrap(t, wmax):                                   # a note never runs off the picture's right edge
        cur, got = '', []
        for word in t.split(' '):
            trial = (cur + ' ' + word).strip()
            if not cur or d.textlength(trial, font=fnt) <= wmax: cur = trial
            else: got.append(cur); cur = word
        return got + [cur]
    lines = [(seg, t.endswith(':')) for t in notes for seg in wrap(t, out.width - x - pad)]
    for i, (t, bold) in enumerate(lines): d.text((x, y + i * fnt.size * 1.5), t, font=media.font(fnt.size, bold), fill=(70, 60, 50))
    return out

# ---------------------------------------------------------------- the ruler: a test picture for the owner's phone ----------------------------------------------------------------
# ArUco markers (4x4 dictionary) at known places in the frame: id -> (left, top, size). Spread so that some survive any cover.
RULER_MARKERS = {0: (150, 335, 110), 1: (495, 335, 110), 2: (800, 335, 110), 3: (150, 640, 110), 4: (495, 640, 110), 5: (790, 640, 110),
                 6: (150, 940, 110), 7: (495, 940, 110), 8: (750, 940, 110), 9: (150, 1340, 110), 10: (495, 1340, 110), 11: (740, 1340, 110)}
RULER_GREYS = [0, 8, 16, 24, 32, 48, 64, 96, 128, 160, 192, 224, 235, 245, 255]
RULER_COLOURS = [(255, 0, 0), (0, 255, 0), (0, 0, 255), (158, 43, 34), (122, 31, 31), (201, 162, 39), (31, 58, 147), (196, 140, 100), (255, 217, 59), (239, 227, 200)]

def ruler_frame():
    """A 1080 x 1920 test picture. Uploaded as a private Short and screenshotted on the phone, it shows exactly where the
    picture is cut, what covers it, which line widths and letter sizes survive, and whether the colours came through.
    The places where the app draws its buttons and its title are left PLAIN grey, so the white furniture stands out."""
    import cv2
    im = Image.new('RGB', (1080, 1920), (128, 128, 128)); d = ImageDraw.Draw(im); tiny = media.font(13)
    for v in range(0, 1081, 60): d.line([(v, 0), (v, 1920)], fill=(138, 138, 138), width=1)
    for v in range(0, 1921, 60): d.line([(0, v), (1080, v)], fill=(138, 138, 138), width=1)
    # level rulers (numbers = x): read the first and last number you can see to know what the sides cut off
    for y in (292, 560, 870):
        d.rectangle([0, y - 22, 1080, y + 22], fill=(236, 236, 236))
        for x in range(0, 1081, 10): d.line([(x, y - 22), (x, y - 22 + (16 if x % 50 == 0 else 8))], fill=(0, 0, 0), width=2 if x % 50 == 0 else 1)
        for x in range(0, 1081, 50): d.text((x, y + 9), str(x), font=tiny, fill=(0, 0, 0), anchor='mm')
    # upright rulers (numbers = y): the one at the far left runs the whole height: read the lowest number you can see
    for x, y1 in ((60, 1920), (400, 1075), (700, 1075)):
        d.rectangle([x - 26, 0, x + 26, y1], fill=(236, 236, 236))
        for y in range(0, y1 + 1, 10): d.line([(x - 26, y), (x - 26 + (16 if y % 50 == 0 else 8), y)], fill=(0, 0, 0), width=2 if y % 50 == 0 else 1)
        for y in range(0, y1 + 1, 50): d.text((x + 8, y), str(y), font=tiny, fill=(0, 0, 0), anchor='mm')
    # markers
    dic = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)
    for i, (x, y, s) in RULER_MARKERS.items():
        d.rectangle([x - 14, y - 14, x + s + 14, y + s + 14], fill=(255, 255, 255))
        im.paste(Image.fromarray(cv2.aruco.generateImageMarker(dic, i, s)).convert('RGB'), (x, y))
    d = ImageDraw.Draw(im)
    # grey steps (is black still black, is 16 still seen, is 235 clipped to white?): the number sits in the lower half
    for i, g in enumerate(RULER_GREYS):
        x = 96 + i * 60; d.rectangle([x, 470, x + 60, 525], fill=(g, g, g)); d.text((x + 30, 512), str(g), font=tiny, fill=(255, 255, 255) if g < 128 else (0, 0, 0), anchor='mm')
    # colour patches
    for i, c in enumerate(RULER_COLOURS): d.rectangle([96 + i * 90, 780, 96 + i * 90 + 90, 835], fill=c)
    # line widths: dark on light and light on dark, 1 to 8 px, upright and level
    for j, (bg, fg) in enumerate([((239, 227, 200), (27, 22, 17)), ((27, 22, 17), (239, 227, 200))]):
        x0 = 96 + j * 300; d.rectangle([x0, 1090, x0 + 280, 1145], fill=bg); x = x0 + 14
        for w in (1, 2, 3, 4, 6, 8): d.rectangle([x, 1096, x + w - 1, 1139], fill=fg); d.rectangle([x + 14, 1100 + w * 3, x + 30, 1100 + w * 3 + w - 1], fill=fg); x += 44
    # letter sizes: the number is the capital's height in frame pixels
    x = 110
    for cap in (20, 26, 30, 34, 44, 60):
        f = media.font(cap / 0.72, True); d.text((x, 1215), f'A{cap}', font=f, fill=(255, 255, 255), stroke_width=max(2, cap // 9), stroke_fill=(0, 0, 0), anchor='ls'); x += int(d.textlength(f'A{cap}', font=f)) + 24
    # contrast steps: grey words on the grey ground
    x = 110
    for g in (255, 208, 176, 152, 140, 116, 104, 80, 40, 0): d.text((x, 1262), f'{g}', font=media.font(30, True), fill=(g, g, g), anchor='ls'); x += 72
    d.text((540, 215), 'PHONE RULER · 1080 x 1920', font=media.font(30, True), fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0), anchor='mm')
    return im

def ruler_points():
    """The four corners of every marker in frame pixels: {id: [(x, y) x 4]} in the detector's order (TL, TR, BR, BL)."""
    return {i: [(x, y), (x + s, y), (x + s, y + s), (x, y + s)] for i, (x, y, s) in RULER_MARKERS.items()}


# ---------------------------------------------------------------- the diagram as text (SVG) ----------------------------------------------------------------
def svg(path):
    """The frame with the true cover shapes as an SVG text file. The skill keeps this one, so no binary picture goes into git.
    Made by `python tools/phone_view.py --svg <path>`; every number comes from geometry.py."""
    Z = G.zones(); zi, zw, o = Z['iphones'], Z['worst'], G.OLD_RULE; FW, FH = G.FRAME_W, G.FRAME_H; PW = 1060
    ki, kw = dict(G.keepout('iphones')), dict(G.keepout('worst'))
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {FW + PW} {FH}" font-family="Arial, Helvetica, sans-serif">',
           '<!-- Made by tools/phone_view.py (its svg option). Every number comes from tools/phone/geometry.py. Do not edit by hand. -->',
           f'<rect width="{FW + PW}" height="{FH}" fill="#f4efe4"/>', f'<rect width="{FW}" height="{FH}" fill="#46505f"/>']
    def R(x0, y0, x1, y1, fill, op, stroke='none', dash='', sw=0):
        out.append(f'<rect x="{x0:.0f}" y="{y0:.0f}" width="{x1 - x0:.0f}" height="{y1 - y0:.0f}" fill="{fill}" fill-opacity="{op}" stroke="{stroke}" stroke-width="{sw}"' + (f' stroke-dasharray="{dash}"' if dash else '') + '/>')
    def T(x, y, s, size=34, fill='#1b1611', bold=False, anchor='start'):
        out.append(f'<text x="{x:.0f}" y="{y:.0f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"' + (' font-weight="bold"' if bold else '') + f'>{s}</text>')
    R(kw['the left edge of the screen'][2], 0.62 * FH, kw['the button column'][0], 0.72 * FH, '#3fae5a', 0.5)
    for r in [(0, 0, zw['side'], FH), (FW - zw['side'], 0, FW, FH), (zw['rail_x'], zw['rail_y'], FW, FH), (0, zw['meta_y'], FW, FH)]: R(*r, '#ff9b2f', 0.16, '#ff9b2f', '18 12', 5)
    for r in [(0, 0, zi['side'], FH), (FW - zi['side'], 0, FW, FH), (0, 0, FW, zi['top']), (zi['corner_x'], 0, FW, zi['corner_y']), (zi['rail_x'], zi['rail_y'], FW, FH), (0, zi['meta_y'], FW, FH)]: R(*r, '#e23a2e', 0.5)
    for r in [(0, 0, FW, o['top']), (o['right'], o['right_from'], FW, FH), (0, o['bottom'], FW, FH), (0, 0, o['side'], FH), (FW - o['side'], 0, FW, FH)]: R(*r, 'none', 0, '#2f6fe2', '', 5)
    T(FW / 2, zi['top'] / 2 + 12, 'clock, Dynamic Island', 34, '#ffffff', True, 'middle')
    T((zi['corner_x'] + FW) / 2, (zi['top'] + zi['corner_y']) / 2 + 14, 'icons', 32, '#ffffff', True, 'middle')
    T((zi['rail_x'] + FW) / 2, zi['rail_y'] + 300, 'buttons', 30, '#ffffff', True, 'middle')
    T(FW / 2 - 60, (zi['meta_y'] + FH) / 2 + 12, 'channel name, title, sound', 40, '#ffffff', True, 'middle')
    T(FW / 2 - 60, 0.67 * FH + 14, 'caption band, 62 to 72 %', 40, '#ffffff', True, 'middle')
    T(FW / 2 - 60, zw['meta_y'] + 60, 'worst case: a two-line title and a label row on an old 16:9 iPhone', 26, '#ffd9a8', False, 'middle')
    x = FW + 44; y = 90
    def P(s, size=32, bold=False, fill='#1b1611', gap=None):
        nonlocal y
        T(x, y, s, size, fill, bold); y += gap or int(size * 1.5)
    P('What an iPhone covers in a 1080 x 1920 Short', 46, True, gap=90)
    P('RED: covered, or cut off, on an iPhone of some size', 34, True, '#b3261e')
    P('(half a letter in here and the phone check fails)', 28, gap=58)
    P(f'each side: {zi["side"]:.0f} px (tall phones fill the height and cut the sides)')
    P(f'clock strip: above y {zi["top"]:.0f}')
    P(f'search and menu icons: x over {zi["corner_x"]:.0f}, y under {zi["corner_y"]:.0f}')
    P(f'button column: x over {zi["rail_x"]:.0f}, from y {zi["rail_y"]:.0f} down')
    P(f'channel name and title: below y {zi["meta_y"]:.0f}', gap=84)
    P('ORANGE DASHES: the worst case (a warning)', 34, True, '#b96a12')
    P('(old 16:9 iPhone with a two-line title and a label row;', 28, gap=40)
    P('one more button; a tall Android phone)', 28, gap=58)
    P(f'each side: {zw["side"]:.0f} px')
    P(f'button column: x over {zw["rail_x"]:.0f}, from y {zw["rail_y"]:.0f} down')
    P(f'title block: below y {zw["meta_y"]:.0f}', gap=84)
    P('BLUE LINES: the old rule', 34, True, '#2f6fe2')
    P('top 8 %, bottom 22 %, right 15 % below 45 %, 44 px sides', 28, gap=84)
    P('GREEN: the caption band. Clear on every iPhone.', 34, True, '#2c8a45', gap=84)
    P('BUILD TO (the covers plus a little air)', 34, True)
    P(f'words between x {kw["the left edge of the screen"][2]:.0f} and x {kw["the right edge of the screen"][0]:.0f}')
    P(f'left of x {kw["the button column"][0]:.0f} from y {kw["the button column"][1]:.0f} down')
    P(f'nothing to read above y {ki["the clock and the Dynamic Island"][3]:.0f}')
    P(f'top right corner: nothing right of x {ki["the search and menu icons"][0]:.0f} above y {ki["the search and menu icons"][3]:.0f}')
    P(f'nothing important below y {ki["the channel name and title"][1]:.0f} (the old 22 % line: it was right)', gap=84)
    P('This is a MODEL of the YouTube app (June 2026 layout),', 28, fill='#7a2a22', gap=40)
    P('not a screenshot. Table: references/GEOMETRY.md', 28, fill='#7a2a22')
    out.append('</svg>')
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    open(path, 'w', encoding='utf-8', newline='\n').write('\n'.join(out) + '\n'); return path
