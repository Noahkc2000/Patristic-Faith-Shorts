#!/usr/bin/env python3
"""PHONE VIEW: see a 1080 x 1920 Short the way an iPhone in the YouTube app shows it, before it is uploaded.

  python tools/phone_view.py <video> --sheet              one frame a second with the TRUE cover shapes drawn on
  python tools/phone_view.py <video|picture> --mock       the frame inside the phone, the app's buttons at true scale
        [--at 12.5] [--device se,di61,di69 | all] [--ui typical|long|worst] [--fit fill|fit|both] [--clear] [--clip]
  python tools/phone_view.py <video> --youtube            re-encoded like YouTube's Shorts streams, beside the source
        [--at 3,12,20] [--presets 1080,720,608]
  python tools/phone_view.py --mm 60 34 22                how big a height of N pixels is on each phone (mm, minutes of arc)
  python tools/phone_view.py --table                      every phone: scale, what is cut off, where the buttons are
  python tools/phone_view.py [<video>] --diagram          the old rule beside what the phone really covers (one picture)
  python tools/phone_view.py <video> --grain              how strong the film grain is and what survives YouTube
  python tools/phone_view.py <final.mp4> --upload         write <final>_upload.mp4: the same picture with the colour labels YouTube asks for
  python tools/phone_view.py <final.mp4> --upload-check   is there an upload file, are its labels right, and was it made from THIS final?
  python tools/phone_view.py --upload-pages [video ...]   the file each docs/<video>/youtube.md tells the owner to upload: is it there, right labels, made from its final?
  python tools/phone_view.py --svg <path.svg>             the cover shapes as a text picture (the skill keeps one)
  python tools/phone_view.py --zones                      write tools/phone/cover_zones.json (the shapes as numbers, for tools/review_pack.py)
  python tools/phone_view.py --card                       the numbers a new video is built to, and whether the phone card carries them
  python tools/phone_view.py --ruler                      make the test clip for the owner's phone (out/phone/ruler.mp4)
  python tools/phone_view.py --calibrate shot.png [--device di61] [--save]
                                                          read a screenshot of the ruler on a real phone: the true numbers
  python tools/phone_view.py --self-test

Everything is written under out/phone/<name>/ (never committed). The phone pictures are DRAWN from one table
(tools/phone/geometry.py), set from two published measurements of the app on a 6.3 inch iPhone (October 2026), YouTube's
own pictures of the player, its web player and Apple's screen sizes. They are not screenshots, and the owner's own phone
has not been measured: `--ruler`, then `--calibrate`, does that.
Skill: .claude/skills/phone-screen/. Research: docs/research/TOPTIER_2026-12/01_PHONE_TRUTH_RESEARCH.md.
"""
import argparse, json, math, os, shutil, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from phone import geometry as G, media, mock, ytsim, eye, upload

def name_of(path): return os.path.splitext(os.path.basename(path))[0]
def say(*a): print(*a, flush=True)

# ---------------------------------------------------------------- --sheet ----------------------------------------------------------------
def do_sheet(src, out=None, fps=1.0, cols=8, tile_w=270):
    out = out or os.path.join(media.out_dir(name_of(src)), 'sheet.jpg'); th = int(tile_w * 16 / 9); tiles = []
    fnt = media.font(tile_w * 0.085, True)
    for t, fr in media.stream(src, fps=fps, size=(tile_w, th)):
        im = mock.mark(Image.fromarray(fr)); d = ImageDraw.Draw(im)
        d.text((tile_w / 2, th * 0.30), f'{t:.0f} s' if fps <= 1 else f'{t:.1f} s', font=fnt, fill=(255, 255, 255), anchor='mm', stroke_width=3, stroke_fill=(0, 0, 0))
        tiles.append(im)
    if not tiles: raise SystemExit('no frames could be read from ' + src)
    rows = math.ceil(len(tiles) / cols); gap = 6; W = cols * tile_w + (cols + 1) * gap
    leg = mock.legend(W); sheet = Image.new('RGB', (W, rows * (th + gap) + gap + leg.height), (20, 20, 22))
    for i, im in enumerate(tiles): sheet.paste(im, (gap + (i % cols) * (tile_w + gap), gap + (i // cols) * (th + gap)))
    sheet.paste(leg, (0, sheet.height - leg.height)); sheet.save(out, quality=90)
    say(f'sheet: {len(tiles)} frames, {out}'); return out

# ---------------------------------------------------------------- --mock ----------------------------------------------------------------
def _devices(arg):
    if not arg: return ['se', 'di61', 'di69']
    if arg == 'all': return list(G.DEVICES)
    devs = [d.strip() for d in arg.split(',') if d.strip()]
    for d in devs:
        if d not in G.DEVICES: raise SystemExit(f'unknown device "{d}". Known: {", ".join(G.DEVICES)}')
    return devs

def do_mock(src, at=None, devices=None, ui='typical', fit='fill', clear=False, out=None, px_per_mm=8.0, true_px=False):
    p = None if media.is_image(src) else media.probe(src); at = (p['dur'] * 0.33 if p else 0.0) if at is None else at
    fr = media.grab(src, at, size=None)
    if fr.shape[1] != 1080 or fr.shape[0] != 1920: fr = np.asarray(Image.fromarray(fr).resize((1080, 1920), Image.LANCZOS))
    devs = _devices(devices); fits = ['fill', 'fit'] if fit == 'both' else [fit]; pics = []
    for dev in devs:
        for f in fits:
            pics.append(mock.phone(fr, dev, ui, f, clear=clear, **({'scale': 1.0} if true_px else {'px_per_mm': px_per_mm})))
    im = mock.row(pics)
    out = out or os.path.join(media.out_dir(name_of(src)), f'mock_{"-".join(devs)}_{ui}_{fit}_{at:.1f}s.png'); im.save(out)
    say(f'mock: {", ".join(devs)} ({ui} UI, {fit}), frame at {at:.1f} s, {out}'); return out

def do_clip(src, device='di61', ui='typical', fit='fill', start=0.0, dur=8.0, out=None):
    """A clip played inside the phone: the app's furniture is one picture laid over the moving video."""
    d0 = G.DEVICES[device]; Wp, Hp = d0['px']; ppp = Wp / d0['pt'][0]; p = G.placement(device, fit); area = int(round(p['area'][3] * ppp))
    vw, vh = int(round(1080 * p['s'] * ppp / 2) * 2), int(round(1920 * p['s'] * ppp / 2) * 2); x, y = int(round(p['x0'] * ppp)), int(round(p['y0'] * ppp))
    folder = media.out_dir(name_of(src)); ov = os.path.join(folder, f'_overlay_{device}_{ui}.png'); mock.overlay(device, ui).save(ov)
    out = out or os.path.join(folder, f'mock_{device}_{ui}_{fit}.mp4'); H2 = Hp // 2 * 2; W2 = Wp // 2 * 2
    crop = f'crop={min(vw, W2)}:{min(vh, area)}:{max(0, -x)}:{max(0, -y)}'
    fc = f'[0:v]scale={vw}:{vh}:flags=lanczos,{crop},pad={W2}:{H2}:{max(0, x)}:{max(0, y)}:black[v];[v][1:v]overlay=0:0,scale={W2 // 2 // 2 * 2}:{H2 // 2 // 2 * 2}:flags=lanczos,format=yuv420p[o]'
    r = subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-ss', f'{start}', '-t', f'{dur}', '-i', src, '-i', ov, '-filter_complex', fc, '-map', '[o]', '-map', '0:a?', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-c:a', 'aac', out], capture_output=True, text=True)
    if r.returncode: raise SystemExit('the clip did not render: ' + r.stderr[-400:])
    say(f'mock clip: {device} ({ui} UI, {fit}), {dur:.0f} s from {start:.0f} s, {out}'); return out

# ---------------------------------------------------------------- --youtube ----------------------------------------------------------------
def do_youtube(src, ats=None, presets=None, out=None, quick=True):
    p = media.probe(src); presets = presets or ytsim.DEFAULT
    for q in presets:
        if q not in ytsim.PRESETS: raise SystemExit(f'unknown preset "{q}". Known: {", ".join(ytsim.PRESETS)}')
    ats = ats or [round(p['dur'] * k, 1) for k in (0.12, 0.38, 0.62, 0.86)]
    say(f'source: {p["w"]} x {p["h"]}, {p["fps"]:.0f} fps, {p["kbps"]} kbit/s {p["codec"]}, labels: range {p["range"]}, matrix {p["matrix"]}, transfer {p["transfer"]}, primaries {p["primaries"]}')
    if (p['range'], p['matrix'], p['transfer'], p['primaries']) != ('tv', 'bt709', 'bt709', 'bt709'):
        say('WARN  the colour labels are not the ones YouTube asks for (limited range, BT.709 on all three). See PIPELINE.md section 4 for the one-line fix.')
    for q in presets: say(f'  stream {q:8s} {ytsim.PRESETS[q]["size"][0]} x {ytsim.PRESETS[q]["size"][1]} {ytsim.PRESETS[q]["codec"]} about {ytsim.PRESETS[q]["kbps"]} kbit/s: {ytsim.PRESETS[q]["what"]}')
    rows = []; fnt = media.font(22, True); small = media.font(18); Z = 300
    say(f'\n{"time":>6s}  {"stream":8s} {"same picture":>12s} {"fine detail kept":>17s} {"brightness":>10s}')
    for t in ats:
        a = media.grab(src, t); encs = {}
        for q in presets:
            f, tt = ytsim.window(src, t, q, quick=quick); b = ytsim.same_size(a, media.grab(f, tt)); encs[q] = b; c = ytsim.compare(a, b)
            say(f'{t:6.1f}  {q:8s} {c["ssim"]:12.3f} {("%.0f %%" % (c["kept"] * 100)) if c["kept"] is not None else "flat":>17s} {c["dy"]:+10.1f}')
        blocks = ytsim.worst_blocks(a, encs[presets[-1]], n=2, size=Z)
        thumb = Image.fromarray(a).resize((338, 600), Image.LANCZOS); d = ImageDraw.Draw(thumb)
        for i, (x, y, w, h) in enumerate(blocks): d.rectangle([x * 338 / 1080, y * 600 / 1920, (x + w) * 338 / 1080, (y + h) * 600 / 1920], outline=(255, 220, 0), width=3); d.text((x * 338 / 1080 + 5, y * 600 / 1920 + 3), 'AB'[i], font=fnt, fill=(255, 220, 0))
        cols = ['source'] + presets; row = Image.new('RGB', (338 + 24 + len(cols) * (Z + 8), 2 * (Z + 34) + 8), (24, 24, 26)); row.paste(thumb, (0, (row.height - 600) // 2)); d = ImageDraw.Draw(row)
        d.text((8, 8), f'{t:.1f} s', font=fnt, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
        for bi, (x, y, w, h) in enumerate(blocks):
            for ci, c in enumerate(cols):
                pic = a if c == 'source' else encs[c]; px, py = 338 + 24 + ci * (Z + 8), bi * (Z + 34) + 30
                row.paste(Image.fromarray(pic[y:y + h, x:x + w]), (px, py))
                lab = f'{"AB"[bi]} source' if c == 'source' else f'{c}: {((ytsim.compare(a, encs[c], (x, y, w, h)) or {}).get("kept") or 0) * 100:.0f} % of fine detail'
                d.text((px + 4, py - 24), lab, font=small, fill=(255, 220, 0) if c == 'source' else (235, 235, 235))
        rows.append(row)
    W = max(r.width for r in rows); head = Image.new('RGB', (W, 44), (24, 24, 26)); ImageDraw.Draw(head).text((10, 22), f'{name_of(src)}: the two worst blocks of each frame at true pixel size, after a YouTube-like re-encode (a stand-in, see PIPELINE.md)', font=small, fill=(235, 235, 235), anchor='lm')
    sheet = Image.new('RGB', (W, 44 + sum(r.height + 10 for r in rows)), (24, 24, 26)); sheet.paste(head, (0, 0)); y = 44
    for r in rows: sheet.paste(r, (0, y)); y += r.height + 10
    out = out or os.path.join(media.out_dir(name_of(src)), 'youtube.png'); sheet.save(out); say(f'\nyoutube: {out}'); return out

def do_grain(src, ats=None):
    p = media.probe(src); ats = ats or [round(p['dur'] * k, 1) for k in (0.2, 0.5, 0.8)]
    say(f'{"time":>6s} {"moving grain in the file":>26s} {"still part":>11s}   fine flicker left in each YouTube-like stream (levels of 255)')
    for t in ats:
        g = ytsim.grain_level(src, t)
        if not g: say(f'{t:6.1f}  (not enough frames)'); continue
        if g.get('levels') is None: say(f'{t:6.1f}  (nothing in the picture is still here: {g["still"] * 100:.0f} %)'); continue
        line = f'{t:6.1f} {g["levels"]:10.2f} levels = {g["percent"]:4.2f} % {g["still"] * 100:9.0f} %  '
        for q in ytsim.DEFAULT:
            f, tt = ytsim.window(src, t + 0.2, q, lead=1.5, tail=0.5); e = ytsim.grain_level(f, tt - 0.2)
            line += f' {q}: {e["levels"]:4.2f}' if e and e.get('levels') is not None else f' {q}:  n/a'
        say(line)
    say('Read it like this: the number is the fine frame-to-frame flicker where the picture itself is still. A stream adds flicker of its own,')
    say('so a stream number near the file number does not mean the grain came through. Under about 1 level of 255, grain 2 px wide is too weak')
    say('to see at phone size (our reading of the eye\'s contrast limit for detail that fine, EYE.md); it then only costs bits.')

# ---------------------------------------------------------------- --mm, --table ----------------------------------------------------------------
def do_mm(values, view=(30.0, 36.0)):
    say('How big a height of N frame pixels is on the glass, and the angle it fills at the eye (minutes of arc; 60 = 1 degree).')
    say(f'Floors for a CAPITAL letter: {eye.FLOOR_ARCMIN["any"]:.0f} = the least for any text (ANSI/HFES 100-2007, which says characters SHOULD be 22 to 30); '
        f'{eye.FLOOR_ARCMIN["comfortable"]:.0f} = our choice for a label or a verse; {eye.FLOOR_ARCMIN["glance"]:.0f} = our choice for words read at a glance while the picture moves.')
    say(f'The distances are ASSUMED ({view[0]:.0f} cm held close, {view[1]:.0f} cm held far): nobody has measured how far people hold a phone to watch Shorts.\n')
    say(f'{"phone":8s} {"1 px":>9s}' + ''.join(f'   {v:>4.0f} px: {"mm":>5s} {"@%d cm" % view[0]:>7s} {"@%d cm" % view[1]:>7s}' for v in values))
    for dev in G.DEVICES:
        m = G.mm_per_px(dev); line = f'{dev:8s} {m:6.4f} mm'
        for v in values: line += f'            {v * m:5.2f} {eye.arcmin_of(v * m, view[0]):6.1f}\' {eye.arcmin_of(v * m, view[1]):6.1f}\''
        say(line)
    say('\nTo be at a floor on a 6.1 inch iPhone (di61) and on the smallest (se), a capital must be this many frame pixels tall:')
    for k, am in eye.FLOOR_ARCMIN.items():
        say(f'  {k:12s} {am:4.0f}\'   di61: {eye.mm_of(am, view[0]) / G.mm_per_px("di61"):5.1f} px at {view[0]:.0f} cm, {eye.mm_of(am, view[1]) / G.mm_per_px("di61"):5.1f} px at {view[1]:.0f} cm'
            f'   se: {eye.mm_of(am, view[0]) / G.mm_per_px("se"):5.1f} px, {eye.mm_of(am, view[1]) / G.mm_per_px("se"):5.1f} px')

def do_table(md=False):
    rows = G.table(); z = G.zones()
    if md:
        say('| Phone class | Points | Screen width | 1 frame px | Cut off each side | Cut top and bottom | Clock strip to y | Top right icons | Buttons from (x, y) | Buttons, worst y | Title block from y | Title block, worst y |')
        say('|---|---|---|---|---|---|---|---|---|---|---|---|')
        for r in rows:
            say(f'| `{r["dev"]}` {r["name"]} | {r["pt"][0]} x {r["pt"][1]} | {r["mm_wide"]} mm | {r["mm_per_px"]:.4f} mm | {r["crop_side"]:.0f} px | {r["crop_tb"]:.0f} px | {r["status_y"]:.0f} | x > {r["corner"][0]:.0f}, y < {r["corner"][1]:.0f} | {r["rail"][0]:.0f}, {r["rail"][1]:.0f} | {r["rail_worst_y"]:.0f} | {r["meta_y"]:.0f} | {r["meta_worst_y"]:.0f} |')
    else:
        say(f'{"phone":7s} {"points":>9s} {"mm":>5s} {"mm/px":>7s} {"side cut":>8s} {"t/b cut":>7s} {"clock y":>7s} {"corner x,y":>11s} {"buttons x,y":>12s} {"worst y":>7s} {"title y":>7s} {"worst y":>7s}')
        for r in rows:
            say(f'{r["dev"]:7s} {r["pt"][0]:>4d}x{r["pt"][1]:<4d} {r["mm_wide"]:5.1f} {r["mm_per_px"]:7.4f} {r["crop_side"]:8.1f} {r["crop_tb"]:7.1f} {r["status_y"]:7.0f} {r["corner"][0]:5.0f},{r["corner"][1]:<5.0f} {r["rail"][0]:6.0f},{r["rail"][1]:<5.0f} {r["rail_worst_y"]:7.0f} {r["meta_y"]:7.0f} {r["meta_worst_y"]:7.0f}')
    say('')
    for k, what in [('modern', 'iPhones from 6.1 inch up, the layout as measured (drawn red on the sheets)'), ('iphones', 'every notch / Dynamic Island iPhone, 5.4 to 6.9 inch, as measured (the FAIL level of the checks)'),
                    ('worst', 'every phone incl. the 16:9 SE and a tall Android, the busiest view (the WARN level)')]:
        v = z[k]; say(f'{k:8s} {what}: side {v["side"]:.0f}, clock to y {v["top"]:.0f}, corner x > {v["corner_x"]:.0f} y < {v["corner_y"]:.0f}, buttons x > {v["rail_x"]:.0f} from y {v["rail_y"]:.0f}, title block from y {v["meta_y"]:.0f}'
                      + (f', back arrow x < {v["back_x"]:.0f}' if v['back_x'] else ''))
    rd = G.READINGS['di63']; say(f'measured on a 6.3 inch iPhone, October 2026 (two readings): side {rd["side"][0]} and {rd["side"][1]}, top icons end at y {rd["icons_end"][0]} and {rd["icons_end"][1]}, '
                                 f'buttons from x {rd["rail_x"][0]}, y {rd["rail_y"][0]} and x {rd["rail_x"][1]}, y {rd["rail_y"][1]}, text block from y {rd["block_y"][0]} (the owner\'s view) and words kept above y {rd["block_y"][1]} (a viewer, with a related-video pill)')
    say(f'Google\'s own template for vertical ADS: safe box x {G.AD_SAFE[0]} to {G.AD_SAFE[2]}, y {G.AD_SAFE[1]} to {G.AD_SAFE[3]} (stricter: ads carry more buttons).')

CARD_FILES = ['.claude/skills/phone-screen/PHONE_CARD.md', 'docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/PHONE_CARD.md']
def card_tokens():
    """The words a phone card must hold to agree with the table."""
    b = G.build_to()
    return [f'x {b["left"]} and x {b["right"]}', f'y {b["top"]}', f'y {b["top_row"]}', f'x {b["rail_x"]}', f'y {b["rail_y"]}', f'y {b["bottom"]}', f'y {b["cap_y0"]} to {b["cap_y1"]}', f'{b["cap_w"]} px']

def card_state(path):
    """(True, []) when the card at `path` carries every build-to number of the table, else (False, the missing ones); None when there is no file."""
    if not os.path.exists(path): return None
    t = ' '.join(open(path, encoding='utf-8').read().replace('**', '').split()); miss = [k for k in card_tokens() if k not in t]
    return (not miss, miss)

def do_card():
    b = G.build_to(); z = G.zones()
    say(f'THE NUMBERS A NEW VIDEO IS BUILT TO (tools/phone/geometry.py; the table was last changed {G.TABLE_FINAL})')
    say(f'  words between x {b["left"]} and x {b["right"]}')
    say(f'  nothing to read above y {b["top"]}')
    say(f'  every word at the top starts at y {b["top_row"]} or lower, on either side')
    say(f'  left of x {b["rail_x"]} from y {b["rail_y"]} down')
    say(f'  nothing important below y {b["bottom"]}')
    say(f'  caption band y {b["cap_y0"]} to {b["cap_y1"]}; a caption line ends at x {b["cap_right"]}, so it is {b["cap_w"]} px wide at most')
    for k, what in [('iphones', 'a failed row (bare covers, 5.4 to 6.9 inch iPhones)'), ('worst', 'a warning (bare covers, the worst case)')]:
        v = z[k]; say(f'{what}: side {v["side"]:.0f}, clock to y {v["top"]:.0f}, top right icons x > {v["corner_x"]:.0f} y < {v["corner_y"]:.0f}, buttons x > {v["rail_x"]:.0f} from y {v["rail_y"]:.0f}, text block from y {v["meta_y"]:.0f}'
                      + (f', back arrow x < {v["back_x"]:.0f}' if v['back_x'] else ''))
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    for f in CARD_FILES:
        st = card_state(os.path.join(root, f))
        say(f'{f}: ' + ('no such file' if st is None else 'IN STEP with the table' if st[0] else 'OUT OF STEP with the table (it does not say: ' + '; '.join(st[1]) + ')'))
    return 0

def do_diagram(src=None, at=None, out=None):
    fr = None
    if src:
        p = None if media.is_image(src) else media.probe(src); fr = media.grab(src, (p['dur'] * 0.4 if p else 0) if at is None else at)
    out = out or os.path.join(media.out_dir(name_of(src) if src else 'phone'), 'diagram.png'); mock.diagram(fr).save(out); say(f'diagram: {out}'); return out

# ---------------------------------------------------------------- --ruler, --calibrate ----------------------------------------------------------------
def do_upload(src, out=None, crf=14):
    """The file to UPLOAD: the same picture, re-encoded once at high quality with limited range BT.709 and all four colour
    labels (what YouTube asks for). The sound is copied untouched. The colour chain is the tested one (media.TO_709)."""
    P = media.probe(src); out = out or os.path.splitext(src)[0] + '_upload.mp4'
    tags = (P['range'], P['matrix'], P['transfer'], P['primaries'])
    if tags == ('tv', 'bt709', 'bt709', 'bt709') and P['pix_fmt'] == 'yuv420p':
        say(f'upload: {src} already carries the right labels (limited range, BT.709 three times). Upload it as it is.')
        say('RESULT  upload file: PASS'); return 0
    if out == os.path.splitext(src)[0] + '_upload.mp4' and os.path.exists(out):
        why = upload.compare(src, out) if upload.labels_ok(media.probe(out)) else 'its labels are not right'
        if not why:
            say(f'upload: {out} is there already: right labels, and the same length, sound and picture as {os.path.basename(src)}. Nothing was written.')
            say('RESULT  upload file: PASS'); return 0
        say(f'upload: the old {os.path.basename(out)} is made again, because {why}')
    cmd = ([media.FFMPEG, '-v', 'error', '-y', '-i', src, '-map', '0:v:0', '-map', '0:a?', '-vf', media.TO_709, '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-profile:v', 'high',
            '-bf', '2', '-g', str(max(1, int(round((P['fps'] or 30) / 2))))] + media.X264_709 + ['-movflags', '+faststart', '-c:a', 'copy', out])
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(out):
        say('FAIL  the upload file could not be written: ' + r.stderr[-300:]); return 1
    Q = media.probe(out); good = (Q['range'], Q['matrix'], Q['transfer'], Q['primaries']) == ('tv', 'bt709', 'bt709', 'bt709') and Q['pix_fmt'] == 'yuv420p'
    shift = 0.0
    for k in (0.2, 0.5, 0.8):
        t = max(0.0, P['dur'] * k); a = media.grab(src, t).astype(int); b = media.grab(out, t).astype(int)
        if a.shape == b.shape: shift = max(shift, float(np.abs((b - a).reshape(-1, 3).mean(0)).max()))
    say(f'upload: wrote {out}')
    say(f'  before: {P["pix_fmt"]}, range {tags[0]}, matrix {tags[1]}, transfer {tags[2]}, primaries {tags[3]}, {P["kbps"] / 1000:.1f} Mbit/s')
    say(f'  after:  {Q["pix_fmt"]}, range {Q["range"]}, matrix {Q["matrix"]}, transfer {Q["transfer"]}, primaries {Q["primaries"]}, {Q["kbps"] / 1000:.1f} Mbit/s, {Q["dur"]:.2f} s (was {P["dur"]:.2f} s)')
    say(f'  colour unchanged: the mean of each colour channel moved {shift:.2f} of 255 at most (three frames compared)')
    res = good and shift < 1.5 and abs(Q['dur'] - P['dur']) < 0.1
    say('RESULT  upload file: ' + ('PASS' if res else 'NOT RIGHT (labels, colour or length differ: do not upload it)'))
    return 0 if res else 1

def do_upload_check(src):
    s = upload.state(src); f = s['file']; good = s['state'] in ('itself', 'ready')
    if good: say(f'upload file: {f}  ({s["why"]})')
    elif s['state'] == 'missing': say(f'FAIL  no upload file for {src}: python tools/phone_view.py {src} --upload')
    elif s['state'] == 'stale': say(f'FAIL  {f} was made from another version of the final: {s["why"]}. Do not upload it. Make it again: python tools/phone_view.py {src} --upload')
    else: say(f'FAIL  {f} is not right: {s["why"]}. Make it again: python tools/phone_view.py {src} --upload')
    say(f'RESULT  upload check: {"PASS, upload " + f if good else "NOT READY"}'); return 0 if good else 1

def do_upload_pages(names):
    rows = upload.page_rows(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), names); bad = 0
    for v, level, msg in rows: bad += level == 'FAIL'; say(f'{level}  {v}: {msg}')
    if not rows: say('WARN  no upload page found')
    say(f'RESULT  upload pages: {bad} of {len(rows)} are not right (the file is missing, has the wrong colour labels or was made from another final)'); return 1 if bad else 0

def do_ruler(fixed=False, out=None, dur=10):
    folder = media.out_dir(); png = os.path.join(folder, 'ruler.png'); mock.ruler_frame().save(png)
    out = out or os.path.join(folder, 'ruler_fixed.mp4' if fixed else 'ruler.mp4')
    if fixed: enc = ['-vf', media.TO_709] + media.X264_709
    else: enc = ['-pix_fmt', 'yuvj420p', '-colorspace', 'bt470bg']     # exactly like our finished videos today: full range, BT.601 matrix, the other two labels empty
    r = subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-i', png, '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo', '-t', str(dur)] + enc +
                       ['-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-r', '30', '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', out], capture_output=True, text=True)
    if r.returncode: raise SystemExit('the ruler clip did not render: ' + r.stderr[-400:])
    p = media.probe(out); say(f'ruler: {out}  ({p["w"]} x {p["h"]}, {p["dur"]:.0f} s; labels: {p["range"]}, {p["matrix"]}, {p["transfer"]}, {p["primaries"]})')
    back = media.grab(out, dur / 2).astype(float); want = np.asarray(mock.ruler_frame()).astype(float)
    err = max(abs(back[482, 96 + i * 60 + 30] - g).max() for i, g in enumerate(mock.RULER_GREYS)); errc = max(abs(back[807, 96 + i * 90 + 45] - np.array(c)).max() for i, c in enumerate(mock.RULER_COLOURS))
    say(f'       colours inside the file, read back: grey steps within {err:.0f} of 255, colour patches within {errc:.0f}' + ('' if max(err, errc) <= 4 else '   WARN  more than 4: the file is not a clean test picture'))
    say('Upload it as a PRIVATE Short. On the iPhone open the YouTube app, tap You, Your videos, Shorts, tap the ruler and let it play. Take ONE screenshot')
    say('(side button and volume up together). Get the picture to the PC at its full size, then: python tools/phone_view.py --calibrate <screenshot> --device <class> --save'); return out

def _load_shot(path):
    im = Image.open(path)
    try:
        icc = im.info.get('icc_profile')
        if icc:
            from PIL import ImageCms; import io
            im = ImageCms.profileToProfile(im.convert('RGB'), ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode='RGB')
    except Exception: pass
    return np.asarray(im.convert('RGB'))

def calibrate(shot_rgb, dev=None):
    """Read a screenshot of the ruler playing in the app. Returns a dict of measured numbers (points and frame pixels)."""
    import cv2
    Hs, Ws = shot_rgb.shape[:2]; exact = [k for k, d in G.DEVICES.items() if tuple(d['px']) == (Ws, Hs)]
    if dev is None:
        if not exact:
            return dict(ok=False, why=f'the picture is {Ws} x {Hs} px, which is not the screen of any phone in the table: it was made smaller on the way (a chat or mail app does that). '
                                      f'It can still be read: say which phone it is with --device ({", ".join(G.DEVICES)})')
        dev = exact[0]
    d0 = G.DEVICES[dev]; size0 = (Ws, Hs)
    if exact and dev not in exact:
        return dict(ok=False, why=f'the picture is {Ws} x {Hs} px: that is exactly the screen of "{exact[0]}" ({G.DEVICES[exact[0]]["name"]}), not of "{dev}". Leave --device out, or give --device {exact[0]}')
    if abs(Ws / Hs - d0['px'][0] / d0['px'][1]) > 0.012:
        return dict(ok=False, why=f'the picture is {Ws} x {Hs} px: that is not the shape of the screen of "{dev}" ({d0["px"][0]} x {d0["px"][1]}). Was it cropped, or is it another phone?')
    if not exact:      # shrunk on its way here: read it at the phone's own size, so every step below sees what it would see in a full-size screenshot
        shot_rgb = cv2.resize(shot_rgb, tuple(d0['px']), interpolation=cv2.INTER_CUBIC if Ws < d0['px'][0] else cv2.INTER_AREA); Hs, Ws = shot_rgb.shape[:2]
    ppp = Ws / d0['pt'][0]
    det = cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50), cv2.aruco.DetectorParameters())
    corners, ids, _ = det.detectMarkers(cv2.cvtColor(shot_rgb, cv2.COLOR_RGB2GRAY))
    if ids is None or len(ids) < 2: return dict(ok=False, why=f'only {0 if ids is None else len(ids)} ruler markers were found in the screenshot (2 or more are needed): is the ruler clip on screen?')
    ref = mock.ruler_points(); fx, fy, sx, sy = [], [], [], []
    for c, i in zip(corners, ids.flatten()):
        if int(i) not in ref: continue
        for (rx, ry), (px, py) in zip(ref[int(i)], c.reshape(4, 2)): fx.append(rx); fy.append(ry); sx.append(px); sy.append(py)
    ax, tx = np.polyfit(fx, sx, 1); ay, ty = np.polyfit(fy, sy, 1)
    res = float(np.sqrt(np.mean((np.array(fx) * ax + tx - sx) ** 2 + (np.array(fy) * ay + ty - sy) ** 2)))
    m = dict(ok=True, dev=dev, markers=int(len(set(int(i) for i in ids.flatten()))), px_per_frame_px=(float(ax), float(ay)), stretch=float(ax / ay), fit_error_px=res,
             s=float((ax + ay) / 2 / ppp), x0=float(tx / ppp), y0=float(ty / ppp), resized=not exact, size=size0)
    # what part of our frame is on the screen at all
    vis = [max(0.0, (0 - tx) / ax), max(0.0, (0 - ty) / ay), min(1080.0, (Ws - tx) / ax), min(1920.0, (Hs - ty) / ay)]
    # the cover mask: the known ruler frame laid over the screenshot, the dark gradient taken out, what still differs is furniture
    M = np.float32([[ax, 0, tx], [0, ay, ty]]); ruler = np.asarray(mock.ruler_frame())
    warped = cv2.warpAffine(ruler, M, (Ws, Hs), flags=cv2.INTER_AREA, borderValue=(0, 0, 0)).astype(np.float32)
    inside = cv2.warpAffine(np.full(ruler.shape[:2], 255, np.uint8), M, (Ws, Hs), flags=cv2.INTER_NEAREST) > 0
    shot = shot_rgb.astype(np.float32); la, lb = warped.mean(2), shot.mean(2)
    gain = np.clip(cv2.GaussianBlur(lb, (0, 0), ppp * 10) / np.maximum(8.0, cv2.GaussianBlur(la, (0, 0), ppp * 10)), 0.2, 1.2)     # the smooth dimming (the dark gradient)
    sg = ppp * 1.6; bw = cv2.GaussianBlur(warped, (0, 0), sg) * gain[..., None]; bs = cv2.GaussianBlur(shot, (0, 0), sg)
    # fine ruler detail (ticks, small letters) never lines up to the pixel after two different resizes: ask more there
    kk = np.ones((int(ppp * 4) | 1, int(ppp * 4) | 1), np.uint8); busy = (cv2.dilate(la, kk) - cv2.erode(la, kk)) * gain
    resid = np.abs(bs - bw).max(2) - 0.22 * busy
    ui = ((resid > 30) & inside).astype(np.uint8)
    ui = cv2.morphologyEx(ui, cv2.MORPH_OPEN, np.ones((int(ppp * 2.5) | 1, int(ppp * 2.5) | 1), np.uint8))
    ui = cv2.morphologyEx(ui, cv2.MORPH_CLOSE, np.ones((int(ppp * 9) | 1, int(ppp * 9) | 1), np.uint8)) > 0
    # the icons of the top row are thin white lines (a lens, a chevron): a finer net for that row only, or a shrunk screenshot loses half an icon
    fine = ((resid > 20) & inside).astype(np.uint8)
    fine = cv2.morphologyEx(fine, cv2.MORPH_OPEN, np.ones((int(ppp * 1.4) | 1, int(ppp * 1.4) | 1), np.uint8))
    fine = cv2.morphologyEx(fine, cv2.MORPH_CLOSE, np.ones((int(ppp * 9) | 1, int(ppp * 9) | 1), np.uint8)) > 0
    # the bottom of the player area: the lowest screen row where the ruler is still seen at all
    match_row = ((resid < 30) & inside).mean(1); rows_ok = np.where(match_row > 0.25)[0]
    area_px = int(rows_ok.max()) + 1 if len(rows_ok) else Hs
    vis[3] = min(vis[3], (area_px - ty) / ay)
    m['area_h'] = area_px / ppp; m['visible'] = [float(v) for v in vis]
    m['crop'] = dict(left=vis[0], top=vis[1], right=1080 - vis[2], bottom=1920 - vis[3])
    toF = lambda x, y: ((x - tx) / ax, (y - ty) / ay)
    def bbox(mask, min_px=None):
        ys, xs = np.where(mask)
        if len(xs) < (min_px or (ppp * 6) ** 2): return None
        (x0, y0), (x1, y1) = toF(xs.min(), ys.min()), toF(xs.max() + 1, ys.max() + 1); return [float(x0), float(y0), float(x1), float(y1)]
    yy, xx = np.mgrid[0:Hs, 0:Ws]; top_px = d0['top'] * ppp
    reg = dict(rail=(xx > Ws * 0.80) & (yy > Hs * 0.30) & (yy < area_px - ppp * 4), corner=(xx > Ws * 0.60) & (yy > top_px) & (yy < top_px + ppp * 70),
               meta=(xx < Ws * 0.78) & (yy > Hs * 0.55) & (yy < area_px - ppp * 5), status=(yy < top_px),
               back=(xx < Ws * 0.25) & (yy > top_px) & (yy < top_px + ppp * 70))
    m['boxes'] = {k: bbox((fine if k in ('corner', 'back') else ui) & r, (ppp * 4) ** 2 if k == 'back' else None) for k, r in reg.items()}
    rg = np.median(gain[:, :Ws // 2], axis=1); low = np.where((rg < 0.93) & (np.arange(Hs) > Hs * 0.4) & (np.arange(Hs) < area_px))[0]
    m['dim_from_y'] = float(toF(0, low.min())[1]) if len(low) else None
    W = d0['pt'][0]; U = {}
    b = m['boxes']
    if b['rail']: U['rail_w'] = round(W - (b['rail'][0] * ax + tx) / ppp - 4, 1); U['rail_typ'] = round(m['area_h'] - (b['rail'][1] * ay + ty) / ppp, 1); U['rail_gap'] = round(max(0.0, m['area_h'] - (b['rail'][3] * ay + ty) / ppp), 1)
    if b['meta']: U['meta_typ'] = round(m['area_h'] - (b['meta'][1] * ay + ty) / ppp, 1); U['meta_right'] = round(W - (b['meta'][2] * ax + tx) / ppp, 1)
    if b['corner']:
        U['top_icons_w'] = round(W - (b['corner'][0] * ax + tx) / ppp, 1); U['top_icons_r'] = round(max(0.0, W - (b['corner'][2] * ax + tx) / ppp), 1)
        U['top_icon'] = round((b['corner'][3] - b['corner'][1]) * ay / ppp, 1); U['top_icon_cy'] = round(((b['corner'][1] + b['corner'][3]) / 2 * ay + ty) / ppp - d0['top'], 1)
    if b['back']: U['back_w'] = round(((b['back'][0] + b['back'][2]) / 2 * ax + tx) / ppp + U.get('top_icon', G.UI['top_icon']) / 2, 1)     # the arrow's own middle, plus half an icon box: where its box ends
    m['ui'] = U; m['back_arrow'] = bool(b['back'])
    # which way was the video fitted?
    sf, st = G.placement(dev, 'fill')['s'], G.placement(dev, 'fit')['s']
    m['fit'] = 'fill' if abs(m['s'] - sf) / sf < 0.012 and abs(sf - st) / sf > 0.02 else 'fit' if abs(m['s'] - st) / st < 0.012 and abs(sf - st) / sf > 0.02 else 'measured'
    # the colours: which reading of our file do the grey and colour patches match?
    m['colour'] = _colour_verdict(shot, ax, tx, ay, ty)
    return m

def _yuv(rgb, kr, kb, full):
    r, g, b = [np.asarray(rgb, float)[..., i] for i in range(3)]; y = kr * r + (1 - kr - kb) * g + kb * b; cb = (b - y) / (2 * (1 - kb)); cr = (r - y) / (2 * (1 - kr))
    return (y, cb, cr) if full else (16 + y * 219 / 255, cb * 224 / 255, cr * 224 / 255)
def _rgb(y, cb, cr, kr, kb, full):
    if not full: y, cb, cr = (y - 16) * 255 / 219, cb * 255 / 224, cr * 255 / 224
    r = y + 2 * (1 - kr) * cr; b = y + 2 * (1 - kb) * cb; g = (y - kr * r - kb * b) / (1 - kr - kb); return np.clip(np.stack([r, g, b], -1), 0, 255)
def _colour_verdict(shot, ax, tx, ay, ty):
    """Compare the ruler's grey steps and colour patches, as photographed, with four readings of a full-range BT.601 file."""
    pts = [((96 + i * 60 + 30, 483), (g, g, g)) for i, g in enumerate(mock.RULER_GREYS)] + [((96 + i * 90 + 45, 807), c) for i, c in enumerate(mock.RULER_COLOURS)]
    got, want = [], []
    for (fx, fy), c in pts:
        x, y = int(round(fx * ax + tx)), int(round(fy * ay + ty)); r = max(2, int(abs(ax) * 9))
        if r <= x < shot.shape[1] - r and r <= y < shot.shape[0] - r: got.append(shot[y - r:y + r, x - r:x + r].reshape(-1, 3).mean(0)); want.append(c)
    if len(got) < 8: return dict(ok=False, why='too few colour patches are visible')
    got, want = np.array(got), np.array(want, float); K601, K709 = (0.299, 0.114), (0.2126, 0.0722); out = {}
    for name, (dec, full) in {'shown correctly': (K601, True), 'matrix read as BT.709 (reds shift)': (K709, True), 'range read as limited (darks crushed, lights clipped)': (K601, False), 'both wrong': (K709, False)}.items():
        y, cb, cr = _yuv(want, *K601, True); out[name] = float(np.abs(_rgb(y, cb, cr, *dec, full) - got).mean())
    best = min(out, key=out.get); return dict(ok=True, errors={k: round(v, 1) for k, v in out.items()}, best=best, patches=len(got))

def do_calibrate(path, dev=None, save=False):
    m = calibrate(_load_shot(path), dev)
    if not m['ok']: say('FAIL  ' + m['why']); return 1
    dev = m['dev']; d0 = G.DEVICES[dev]; mod = G.placement(dev, 'fill'); fitp = G.placement(dev, 'fit')
    say(f'screenshot read as: {d0["name"]} ({dev}); {m["markers"]} ruler markers found; fit error {m["fit_error_px"]:.1f} screen px; stretch {m["stretch"]:.4f} (1 = none)')
    if m['resized']:
        k = m['size'][0] / d0['px'][0]
        say(f'NOTE  the picture is {m["size"][0]} x {m["size"][1]} px, {k * 100:.0f} % of that phone\'s own {d0["px"][0]} x {d0["px"][1]}: it was shrunk on the way. '
            + ('In our tests a shrunk JPEG gives the same scale, side cut, buttons, icons and text block as the full-size picture, to about 2 px of our frame (tested down to a third of the size).' if k >= 0.33 else
               'WARN  under a third of the size is not tested: send the screenshot again at its full size (mail it to yourself as "Actual Size").'))
    say(f'\nHOW THE VIDEO IS FITTED: {m["fit"].upper()}')
    say(f'  scale {m["s"]:.4f} points per frame pixel   (the model: fill {mod["s"]:.4f}, fit {fitp["s"]:.4f})')
    c = m['crop']; say(f'  cut off: left {c["left"]:.0f} px, right {c["right"]:.0f} px, top {c["top"]:.0f} px, bottom {c["bottom"]:.0f} px of our 1080 x 1920   (the model: {G.covers(dev)[0]["rect"][2] if G.covers(dev)[0]["name"] == "crop left" else 0:.0f} px each side)')
    say(f'  the player area is {m["area_h"]:.0f} points tall   (the model: {mod["area"][3]:.0f})')
    say('\nWHAT COVERS THE PICTURE, in our frame\'s pixels (measured | the model)')
    model = {c2['name']: c2['rect'] for c2 in G.covers(dev, 'typical')}
    model['back arrow'] = {c2['name']: c2['rect'] for c2 in G.covers(dev, 'worst')}.get('back arrow')
    for k, mk in [('status', 'status bar'), ('corner', 'search and menu'), ('back', 'back arrow'), ('rail', 'buttons'), ('meta', 'channel and title')]:
        b = m['boxes'][k]; r = model.get(mk)
        say(f'  {mk:18s} ' + (f'x {b[0]:5.0f} to {b[2]:5.0f}, y {b[1]:5.0f} to {b[3]:5.0f}' if b else 'nothing found' + ' ' * 22) + (f'   | x {r[0]:5.0f} to {r[2]:5.0f}, y {r[1]:5.0f} to {r[3]:5.0f}' if r else ''))
    if m['ui']: say('  in points: ' + ', '.join(f'{k} {v}' for k, v in m['ui'].items()))
    say('  A screenshot of your OWN Short is the owner\'s view: its text block has rows that a viewer does not get, so it is the tallest block there is.')
    say('  The back arrow is there because the Short was opened from a page; in the Shorts tab there is none.' if m['back_arrow'] else '  No back arrow in this screenshot (the Short was opened in the Shorts tab, or the app has changed).')
    cv = m['colour']
    if cv.get('ok'): say(f'\nCOLOURS: the patches match "{cv["best"]}" best. Mean error in levels of 255 for each reading: ' + '; '.join(f'{k} {v}' for k, v in cv['errors'].items()))
    else: say('\nCOLOURS: ' + cv.get('why', 'not read'))
    if save:
        cal = G.load_calibration(); cal[dev] = dict(s=m['s'], x0=m['x0'], y0=m['y0'], area_h=m['area_h'], fit=m['fit'], ui=m['ui'], source=os.path.basename(path), date=time.strftime('%Y-%m-%d'))
        with open(G.CALIBRATION, 'w', encoding='utf-8', newline='\n') as f: json.dump(cal, f, indent=1)
        say(f'\nsaved to {G.CALIBRATION}: every phone tool now uses the measured scale and place for {dev}, and the measured sizes of the buttons, the icons and the text block'
            + (' for every notch / Dynamic Island iPhone (the app lays them out in points).' if dev in G.FAMILY else f' for {dev} only.'))
        say(f'the zone file was written again from the measured numbers: {G.write_zones()}')
        say('NEXT: python tools/phone_view.py --card   (the numbers to build to, and whether the phone card still agrees with them)')
    else: say('\n(not saved: add --save to make every phone tool use these numbers)')
    return 0

# ---------------------------------------------------------------- --self-test ----------------------------------------------------------------
def self_test():
    T = []; ok = lambda name, cond, got='': (T.append(bool(cond)), say(('PASS  ' if cond else 'FAIL  ') + name + (f'   [{got}]' if got != '' else '')))
    cal_backup = None; zones_now = G.review_zones()      # with the saved measurements, as the zone file on disk was written
    if os.path.exists(G.CALIBRATION): cal_backup = open(G.CALIBRATION, encoding='utf-8').read(); os.remove(G.CALIBRATION)     # test the MODEL, not saved measurements
    try:
        c = {x['name']: x['rect'] for x in G.covers('di61')}
        ok('iPhone 15 (393 x 852 points, 83-point bottom bar) cuts 49.4 px off each side', abs(c['crop left'][2] - 49.4) < 0.2, c['crop left'][2])
        c = {x['name']: x['rect'] for x in G.covers('se')}
        ok('a 16:9 iPhone SE cuts nothing off the sides and 70 px off top and bottom', 'crop left' not in c and abs(c['crop top'][3] - 70.1) < 0.4, c.get('crop top'))
        ok('on the SE (worked out, never measured) the six buttons start at x 927, y 828 and the text block at y 1392', abs(c['buttons'][0] - 927.4) < 1 and abs(c['buttons'][1] - 827.5) < 1 and abs(c['channel and title'][1] - 1392.0) < 1, (c['buttons'][0], c['buttons'][1], c['channel and title'][1]))
        c = {x['name']: x['rect'] for x in G.covers('di63')}; rd = G.READINGS['di63']
        ok('on a 6.3 inch iPhone the table gives what two people measured in October 2026: 52 to 54 px off each side, buttons from x 898 to 906 and y 1061 to 1071, top icons down to y 232 to 245',
           51 < c['crop left'][2] < 55 and 896 < c['buttons'][0] < 908 and 1055 < c['buttons'][1] < 1073 and 231 < c['search and menu'][3] < 246, (c['crop left'][2], c['buttons'][:2], c['search and menu'][3]))
        ok('there the text block starts at y 1534, the TALLER of the two readings (1534 and 1554): a mock or a check is never kinder than the app',
           abs(c['channel and title'][1] - min(rd['block_y'])) < 1.5, c['channel and title'][1])
        a, b = {x['name']: x['rect'] for x in G.covers('di61', fit='fill')}, {x['name']: x['rect'] for x in G.covers('di61', fit='fit')}
        ok('if the app showed the whole picture instead (fit), every cover is smaller: the model is the safe case', 'crop left' not in b and b['buttons'][0] > a['buttons'][0] and b['channel and title'][1] > a['channel and title'][1], (a['buttons'][0], b['buttons'][0]))
        x, y = G.to_frame('di61', 393 / 2, 0); ok('the top middle of the screen is the top middle of the frame', abs(x - 540) < 0.01 and abs(y) < 0.01, (x, y))
        z = G.zones(); ok('levels nest: worst covers at least what the FAIL level covers, which covers at least today\'s iPhones',
                          z['worst']['side'] >= z['iphones']['side'] >= z['modern']['side'] and z['worst']['meta_y'] <= z['iphones']['meta_y'] <= z['modern']['meta_y'] and z['worst']['rail_x'] <= z['iphones']['rail_x'] <= z['modern']['rail_x'])
        ok('the caption band (y 1190 to 1382, 90 px from the sides) is clear on every iPhone', G.hit((90, 1190, 780, 192), 'iphones') == [], G.hit((90, 1190, 780, 192), 'iphones'))
        b = G.build_to()
        ok('the numbers a new video is built to: x 90 to 990, nothing above y 170, words at the top from y 260, left of x 870 from y 640 down, nothing below y 1490, a caption line 760 px wide',
           b == dict(left=90, right=990, top=170, top_row=260, rail_x=870, rail_y=640, bottom=1490, cap_y0=1190, cap_y1=1382, cap_right=870, cap_w=760), b)
        ki = dict(G.keepout('iphones')); kw = dict(G.keepout('worst'))
        ok('each of them is at least as safe as the shape it comes from, to 3 px (the rounding to 10)',
           b['left'] >= kw['the left edge of the screen'][2] - 3 and b['right'] <= kw['the right edge of the screen'][0] + 3 and b['top'] >= ki['the clock and the Dynamic Island'][3] - 3
           and b['top_row'] >= ki['the search and menu icons'][3] and b['top_row'] >= max(rd['icons_end']) + G.AIR and b['rail_x'] <= kw['the button column'][0] and b['rail_y'] <= kw['the button column'][1] + 3
           and b['bottom'] <= ki['the channel name and title'][1] + 3, (ki, kw))
        ok('the worst case is the measured layout plus ONE step: one more button (417 points) and one more line of title (178 points)',
           G.UI['rail_typ'] + G.UI['rail_step'] == 417 and G.block_pt(G.UI, 'worst') == 178 and G.block_pt(G.UI, 'typical') == 159 and G.block_pt(G.UI, 'long') == 178)
        zs = G.device_zones('se'); zv = G.zones()
        ok('the 16:9 SE is in the WARN level only: its buttons (from y 828) and its text block (from y 1392) reach further than the FAIL level (y 985 and y 1501)',
           'se' not in G.FAMILY and zs['rail_y'] < zv['iphones']['rail_y'] - 100 and zs['meta_y'] < zv['iphones']['meta_y'] - 100 and zv['worst']['rail_y'] <= zs['rail_y'] and zv['worst']['meta_y'] <= zs['meta_y'],
           (zs['rail_y'], zs['meta_y'], zv['iphones']['rail_y'], zv['iphones']['meta_y']))
        ok('a word 44 px from the left edge (the old side margin) is cut by the screen edge', any(n.startswith('the left edge') for n, _ in G.hit((44, 900, 300, 60), 'iphones')))
        ok('a word at x 900 to 1000, y 1200 sits under the buttons', any('button' in n for n, _ in G.hit((900, 1200, 100, 60), 'iphones')))
        ok('60 px on a 6.1 inch iPhone is 3.98 mm', abs(60 * G.mm_per_px('di61') - 3.98) < 0.03, 60 * G.mm_per_px('di61'))
        ok('the eye maths passes its own test', all(g for _, g, _ in eye.self_test()))
        zf = json.load(open(G.ZONES_FILE, encoding='utf-8')) if os.path.exists(G.ZONES_FILE) else {}
        ok('tools/phone/cover_zones.json holds exactly the table\'s shapes (tools/review_pack.py draws them; write it again with --zones)', zf.get('zones') == zones_now, len(zf.get('zones') or []))
        zz = G.review_zones(); zn = {q['name']: q for q in zz}
        ok('the zone file has the form the review pack reads: named boxes as fractions of the frame', len(zz) == 6 and all(set(q) == {'name', 'x0', 'y0', 'x1', 'y1'} and 0 <= q['x0'] < q['x1'] <= 1 and 0 <= q['y0'] < q['y1'] <= 1 for q in zz), len(zz))
        ok('in it the buttons start at x 894, y 985 and the text block at y 1501 (the iPhones from 5.4 to 6.9 inch, as measured)', abs(zn['buttons']['x0'] * 1080 - 894) < 1.5 and abs(zn['buttons']['y0'] * 1920 - 985) < 2 and abs(zn['channel name and title']['y0'] * 1920 - 1501) < 2, (round(zn['buttons']['x0'] * 1080), round(zn['buttons']['y0'] * 1920), round(zn['channel name and title']['y0'] * 1920)))
        ok('the zone file carries the build-to numbers too', zf.get('build_to') == G.build_to(), zf.get('build_to'))
        import datetime
        ok('an old table says so: no line on the day it was read, a WARN line 300 days later', G.stale_line(datetime.date.fromisoformat(G.TABLE_DATE)) == '' and G.stale_line(datetime.date.fromisoformat(G.TABLE_DATE) + datetime.timedelta(days=300)).startswith('WARN  TABLE'))
        # a frame with a green stripe at its far left edge and a blue block where the buttons are
        fr = np.full((1920, 1080, 3), 120, np.uint8); fr[:, :30] = (0, 255, 0); fr[900:1000, 540:640] = (255, 0, 255)
        s1 = np.asarray(mock.screen(fr, 'di61', with_ui=False)); s2 = np.asarray(mock.screen(fr, 'se', with_ui=False)); s3 = np.asarray(mock.screen(fr, 'di61', fit='fit', with_ui=False))
        green = lambda a: int(((a[..., 1] > 200) & (a[..., 0] < 80)).sum())
        ok('mock: the stripe at the far left of the frame is OFF the screen of a tall iPhone, ON it on a 16:9 SE, ON it if the app fits', green(s1) == 0 and green(s2) > 1000 and green(s3) > 1000, (green(s1), green(s2), green(s3)))
        full = np.asarray(mock.screen(fr, 'di61')); Wp, Hp = G.DEVICES['di61']['px']
        ok('mock: the bottom bar is black and the picture has the phone\'s real pixel size', full.shape[:2] == (Hp, Wp) and full[Hp - 150:Hp - 60, 5:60].max() < 40, full.shape)
        ph = mock.phone(fr, 'di61', px_per_mm=8.0); ok('mock: at 8 px per mm a 6.1 inch phone picture is about 540 to 620 px wide', 520 < ph.width < 640, ph.size)
        m1 = mock.mark(Image.fromarray(fr).resize((270, 480))); ok('sheet tile: the cover shapes change the picture', np.abs(np.asarray(m1).astype(int) - np.asarray(Image.fromarray(fr).resize((270, 480))).astype(int)).sum() > 1e5)
        # the ruler and the closed calibration loop: the model's own "screenshot" must give the model's numbers back
        import cv2
        rf = np.asarray(mock.ruler_frame()); det = cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50), cv2.aruco.DetectorParameters())
        _, ids, _ = det.detectMarkers(cv2.cvtColor(rf, cv2.COLOR_RGB2GRAY)); ok('ruler: all 12 markers are found in the ruler frame', ids is not None and len(ids) == 12, 0 if ids is None else len(ids))
        for dev, fit in [('di61', 'fill'), ('di69', 'fill'), ('se', 'fill'), ('di61', 'fit')]:
            m = calibrate(np.asarray(mock.screen(rf, dev, 'typical', fit)), dev); p = G.placement(dev, fit)
            good = m['ok'] and abs(m['s'] - p['s']) / p['s'] < 0.004 and abs(m['x0'] - p['x0']) < 0.6 and abs(m['y0'] - p['y0']) < 0.6
            ok(f'calibrate: reads the scale and place back from the model\'s own picture ({dev}, {fit})', good, (round(m.get('s', 0), 4), round(p['s'], 4), round(m.get('x0', 0), 1), round(p['x0'], 1)) if m['ok'] else m['why'])
            if dev == 'se' or not m['ok']: continue
            ok(f'calibrate: names the fit ({dev}, {fit})', m['fit'] == fit, m['fit'])
            mdl = {c2['name']: c2['rect'] for c2 in G.covers(dev, 'typical', fit)}; b = m['boxes']
            near = b['rail'] and abs(b['rail'][0] - mdl['buttons'][0]) < 22 and abs(b['rail'][1] - mdl['buttons'][1]) < 45 and b['meta'] and abs(b['meta'][1] - mdl['channel and title'][1]) < 45 and b['corner'] and abs(b['corner'][0] - mdl['search and menu'][0]) < 60
            ok(f'calibrate: finds the buttons, the title block and the top icons near where the model drew them ({dev}, {fit})', near, {k: [round(v) for v in b[k]] if b[k] else None for k in ('rail', 'meta', 'corner')})
            if fit == 'fill':
                ok(f'calibrate: reads the text block\'s height back to 4 points and the button column\'s to 8 ({dev}: {m["ui"].get("meta_typ")} and {m["ui"].get("rail_typ")} against {G.UI["meta_typ"]} and {G.UI["rail_typ"]})',
                   abs(m['ui'].get('meta_typ', 0) - G.UI['meta_typ']) < 4 and abs(m['ui'].get('rail_typ', 0) - G.UI['rail_typ']) < 8, m['ui'])
            if fit == 'fill': ok(f'calibrate: measures the side cut ({dev})', abs(m['crop']['left'] - mdl['crop left'][2]) < 1.5, (round(m['crop']['left'], 1), mdl['crop left'][2]))
            if dev == 'di61' and fit == 'fill':
                ok('calibrate: says the colours are shown correctly when they are', m['colour'].get('best') == 'shown correctly', m['colour'])
                mb = {c2['name']: c2['rect'] for c2 in G.covers(dev, 'worst', fit)}['back arrow']; mid = lambda r: ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
                Gs, Gx = G.placement(dev, fit)['s'], G.placement(dev, fit)['x0']; ink = [b['back'][0] * Gs + Gx, b['back'][2] * Gs + Gx] if b['back'] else [0, 0]
                ok('calibrate: finds the back arrow at the top left, its middle within 8 px of where the drawing put it, and the box it gives back holds the whole arrow',
                   m['back_arrow'] and b['back'] and abs(mid(b['back'])[0] - mid(mb)[0]) < 8 and abs(mid(b['back'])[1] - mid(mb)[1]) < 8 and m['ui']['back_w'] - m['ui']['top_icon'] <= ink[0] + 0.5 and ink[1] <= m['ui']['back_w'] + 0.5,
                   ([round(v) for v in b['back']] if b['back'] else None, [round(v) for v in mb], m['ui'].get('back_w'), m['ui'].get('top_icon'), [round(v, 1) for v in ink]))
        ok('calibrate: a picture with no ruler is refused, not guessed', calibrate(fr)['ok'] is False)
        # the owner's road: the screenshot reaches the PC through a chat or mail app, at half size and as a JPEG
        import io as _io
        full_shot = mock.screen(rf, 'di63', 'typical', 'fill'); buf = _io.BytesIO(); full_shot.resize((full_shot.width // 2, full_shot.height // 2), Image.LANCZOS).save(buf, 'JPEG', quality=78)
        small = np.asarray(Image.open(_io.BytesIO(buf.getvalue())).convert('RGB')); m0 = calibrate(np.asarray(full_shot)); m1 = calibrate(small); m2 = calibrate(small, 'di63')
        ok('calibrate: a screenshot at the phone\'s own size names the phone by itself', m0['ok'] and m0['dev'] == 'di63' and not m0['resized'], m0.get('dev'))
        ok('calibrate: a screenshot that a chat app shrank is not guessed at: it asks which phone', m1['ok'] is False and '--device' in m1['why'], m1.get('why', m1.get('dev')))
        same = lambda ma, mb2, tol: all(ma['boxes'][k] and mb2['boxes'][k] and max(abs(u - v) for u, v in zip(ma['boxes'][k][:2] if k in ('rail', 'meta') else ma['boxes'][k], mb2['boxes'][k][:2] if k in ('rail', 'meta') else mb2['boxes'][k])) < tol for k in ('rail', 'meta', 'corner', 'back'))
        ok('calibrate: told the phone, the shrunk JPEG gives the same scale, side cut, buttons, text block, top icons and back arrow as the full-size picture, to 3 px of our frame',
           m2['ok'] and m2['resized'] and abs(m2['s'] - m0['s']) / m0['s'] < 0.004 and abs(m2['crop']['left'] - m0['crop']['left']) < 2 and same(m2, m0, 3)
           and all(abs(m2['ui'][k] - m0['ui'][k]) < 1.0 for k in ('rail_typ', 'meta_typ', 'top_icons_w', 'back_w')),
           {k: ([round(v) for v in m2['boxes'][k]] if m2['boxes'][k] else None, [round(v) for v in m0['boxes'][k]] if m0['boxes'][k] else None) for k in ('rail', 'meta', 'corner', 'back')} if m2.get('ok') else m2.get('why'))
        buf3 = _io.BytesIO(); big = mock.screen(rf, 'di69', 'typical', 'fill'); big.resize((big.width // 3, big.height // 3), Image.LANCZOS).save(buf3, 'JPEG', quality=70)
        m3 = calibrate(np.asarray(Image.open(_io.BytesIO(buf3.getvalue())).convert('RGB')), 'di69'); m3f = calibrate(np.asarray(big))
        ok('calibrate: the same at a third of the size on the largest iPhone (the thin lens and the back arrow are not lost)', m3['ok'] and m3f['ok'] and same(m3, m3f, 3), {k: m3['boxes'][k] and [round(v) for v in m3['boxes'][k]] for k in ('corner', 'back')} if m3.get('ok') else m3.get('why'))
        ok('calibrate: a picture with no buttons on it gives no buttons, no icons and no back arrow (nothing is invented)',
           (lambda r: r['ok'] and not r['boxes']['corner'] and not r['boxes']['back'] and not r['boxes']['rail'] and not r['back_arrow'])(calibrate(np.asarray(mock.screen(rf, 'di61', 'typical', 'fill', clear=True)))))
        ok('calibrate: a picture of the wrong shape for the phone named is refused', calibrate(small[:, :small.shape[1] * 3 // 4], 'di63')['ok'] is False)
        ok('calibrate: a full-size screenshot of one phone given the name of another is refused, with the right name', (lambda r: r['ok'] is False and 'di63' in r['why'])(calibrate(np.asarray(full_shot), 'di61')))
        # a measurement on ONE notch iPhone is used for all of them (the app lays out in points); the SE keeps the table
        try:
            json.dump({'di61': dict(ui=dict(rail_typ=340.0, meta_typ=150.0), date='2027-01-01')}, open(G.CALIBRATION, 'w', encoding='utf-8'))
            u1, u2, u3 = G.ui_of('di61'), G.ui_of('di69'), G.ui_of('se'); zc = G.zones()
            ok('a measurement on one iPhone moves the buttons and the text block on every notch / Dynamic Island iPhone, and leaves the 16:9 SE alone',
               u1['rail_typ'] == 340.0 and u2['rail_typ'] == 340.0 and u2['meta_typ'] == 150.0 and u3['rail_typ'] == G.UI['rail_typ'] and u3['meta_typ'] == G.UI['meta_typ'], (u1['rail_typ'], u2['rail_typ'], u3['rail_typ']))
            ok('with it the levels still nest, and the worst case is still one button and one line more than what was measured',
               zc['worst']['rail_y'] <= zc['iphones']['rail_y'] <= zc['modern']['rail_y'] and zc['worst']['meta_y'] <= zc['iphones']['meta_y'] and G.block_pt(u2, 'worst') == 169.0, (zc['iphones']['rail_y'], zc['iphones']['meta_y']))
        finally:
            if os.path.exists(G.CALIBRATION): os.remove(G.CALIBRATION)
        # a short real clip through ffmpeg: sheet, mock clip, re-encode
        tmp = media.out_dir('selftest'); clip = os.path.join(tmp, 'test.mp4')
        r = subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=s=1080x1920:r=30:d=3', '-pix_fmt', 'yuvj420p', '-colorspace', 'bt470bg', '-c:v', 'libx264', '-crf', '20', '-preset', 'ultrafast', clip], capture_output=True, text=True)
        ok('ffmpeg can make a test clip', r.returncode == 0 and os.path.exists(clip), r.stderr[-200:])
        if r.returncode == 0:
            s = do_sheet(clip, out=os.path.join(tmp, 'sheet.jpg')); ok('sheet: a 3 s clip gives a sheet with 3 tiles', os.path.exists(s) and Image.open(s).width > 2000)
            mk = do_mock(clip, at=1.0, out=os.path.join(tmp, 'mock.png')); ok('mock: three phones side by side are written', os.path.exists(mk) and Image.open(mk).width > 1200, Image.open(mk).size)
            pr = media.probe(clip); ok('the test clip is labelled like our finished videos (full range, BT.601 matrix)', pr['range'] == 'pc' and pr['matrix'] == 'bt470bg', (pr['range'], pr['matrix']))
            if ytsim.have('vp9'):
                f, tt = ytsim.window(clip, 2.0, '720'); pe = media.probe(f); c = ytsim.compare(media.grab(clip, 2.0), media.grab(f, tt))
                ok('re-encode: the 720 stream is 720 x 1280, limited range, BT.709 on all three labels', (pe['w'], pe['h'], pe['range'], pe['matrix'], pe['transfer'], pe['primaries']) == (720, 1280, 'tv', 'bt709', 'bt709', 'bt709'), pe)
                ok('re-encode: brightness is unchanged (under 1.5 levels) and detail is lost, not gained', abs(c['dy']) < 1.5 and c['kept'] is not None and 0.2 < c['kept'] < 1.0, c)
            else: say('WARN  this ffmpeg has no VP9 encoder: the --youtube view cannot run here')
            # the upload file: missing, made, up to date, stale after a new final, wrong labels, and what the owner's page names
            fin = os.path.join(tmp, 'up_final.mp4'); upf = os.path.join(tmp, 'up_final_upload.mp4')
            for q in (fin, upf): os.path.exists(q) and os.remove(q)
            def final(seed):
                return subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-i', clip, '-f', 'lavfi', '-i', f'sine=f={seed}:d=3', '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-shortest', fin], capture_output=True).returncode == 0
            ok('upload check: a final with no upload file is NOT READY', final(440) and upload.state(fin)['state'] == 'missing' and do_upload_check(fin) == 1)
            ok('upload: the file is written, its labels are right and its sound is the final\'s own', do_upload(fin) == 0 and upload.state(fin)['state'] == 'ready' and do_upload_check(fin) == 0, upload.state(fin))
            t0 = os.path.getmtime(upf); ok('upload: run again on the same final, nothing is written', do_upload(fin) == 0 and os.path.getmtime(upf) == t0)
            ok('upload check: a NEW final under the same name makes the old upload file stale (its sound differs)', final(660) and upload.state(fin)['state'] == 'stale' and do_upload_check(fin) == 1, upload.state(fin))
            ok('upload: run on the new final, the stale file is made again', do_upload(fin) == 0 and upload.state(fin)['state'] == 'ready', upload.state(fin))
            subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-i', fin, '-vf', 'hflip', '-pix_fmt', 'yuvj420p', '-c:v', 'libx264', '-preset', 'ultrafast', '-c:a', 'copy', fin + '.mp4'], capture_output=True); os.replace(fin + '.mp4', fin)
            ok('upload check: a new PICTURE with the same sound and length is seen too', upload.state(fin)['state'] == 'stale' and 'picture' in upload.state(fin)['why'], upload.state(fin))
            # a normal re-cut (2026-12-24, night): the same length and sound, one small thing changed for four frames, between the moments looked at before
            do_upload(fin); t0 = os.path.getmtime(upf)
            subprocess.run([media.FFMPEG, '-v', 'error', '-y', '-i', fin, '-vf', "drawbox=x=500:y=900:w=60:h=70:color=white:t=fill:enable='between(n,45,48)'", '-pix_fmt', 'yuvj420p', '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '14', '-c:a', 'copy', fin + '.mp4'], capture_output=True); os.replace(fin + '.mp4', fin)
            os.utime(upf)                                    # the old upload file even carries the newer date
            ok('upload check: a re-cut that changes one hand-sized thing for four frames makes the old upload file stale, whatever its date', upload.state(fin)['state'] == 'stale' and '1.5 s' in upload.state(fin)['why'] and do_upload_check(fin) == 1, upload.state(fin))
            ok('upload: that stale file is made again, not called ready', do_upload(fin) == 0 and upload.state(fin)['state'] == 'ready', upload.state(fin))
            o_ = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'out'); real = lambda n: os.path.join(o_, *n.split('/'))
            for old, new in (('nicholas/nicholas_v4_final.mp4', 'nicholas/nicholas_v5_final'), ('furnace/furnace_v3_final.mp4', 'furnace/furnace_v4_final'), (None, 'goliath/goliath_hook8_final')):
                f_, u_ = real(new + '.mp4'), real(new + '_upload.mp4')
                if not (os.path.exists(f_) and os.path.exists(u_)): say(f'NOT RUN  real file {new}: not on this machine'); continue
                ok(f'real file: the upload file of {new} is ready', upload.state(f_)['state'] == 'ready', upload.state(f_))
                if old and os.path.exists(real(old)): ok(f'real file: {old} is not taken for {new}', 'picture' in upload.compare(f_, real(old)) and 'picture' in upload.compare(real(old), u_), upload.compare(f_, real(old)))
            shutil.copyfile(clip, upf); ok('upload check: an upload file with the renderer\'s own labels is refused', upload.state(fin)['state'] == 'wrong', upload.state(fin))
            pg = os.path.join(tmp, 'pages'); shutil.rmtree(pg, ignore_errors=True)  # a second run must not find the first run's files
            os.makedirs(os.path.join(pg, 'docs', 'one'), exist_ok=True); os.makedirs(os.path.join(pg, 'docs', 'two'), exist_ok=True); os.makedirs(os.path.join(pg, 'out'), exist_ok=True)
            shutil.copyfile(clip, os.path.join(pg, 'out', 'one_final.mp4')); do_upload(clip, os.path.join(pg, 'out', 'two_upload.mp4'))
            open(os.path.join(pg, 'docs', 'one', 'youtube.md'), 'w', encoding='utf-8').write('# pack\n\nFile to upload: `out/one_final.mp4` (1080 x 1920)\n')
            open(os.path.join(pg, 'docs', 'two', 'youtube.md'), 'w', encoding='utf-8').write('# pack\n\n**THE FILE TO UPLOAD is now `out/two_upload.mp4`** and before that\nthe file to upload was `out/one_final.mp4`\n')
            got = {v: lv for v, lv, _ in upload.page_rows(pg)}
            ok('upload pages: a page that names the renderer\'s own file is a failed row, a page that names the upload file passes, and the first mention on a page counts', got == {'one': 'FAIL', 'two': 'PASS'}, got)
            page = lambda f: open(os.path.join(pg, 'docs', 'two', 'youtube.md'), 'w', encoding='utf-8').write(f'File to upload: `{f}`\n'); two = lambda: upload.page_rows(pg, ['two'])[0]
            page('out/gone_upload.mp4'); ok('upload pages: a page that names a missing file FAILS', two()[1] == 'FAIL' and 'does not exist' in two()[2], two())
            page('out/one_upload.mp4'); ok('upload pages: a missing file whose final is there FAILS and gives the command', two()[1] == 'FAIL' and 'out/one_final.mp4 --upload --out out/one_upload.mp4' in two()[2], two())
            shutil.copyfile(upf.replace('_upload', ''), os.path.join(pg, 'out', 'one_final.mp4')); do_upload(clip, os.path.join(pg, 'out', 'one_upload.mp4'))
            ok('upload pages: an upload file that was not made from the final beside it FAILS', two()[1] == 'FAIL' and 'not made from' in two()[2], two())
            a = media.grab(clip, 1.0); ok('frames are read exactly: the same frame twice is identical', np.array_equal(a, media.grab(clip, 1.0)))
            late = [float(np.abs(fr.astype(np.float32) - media.grab(clip, max(0.0, t - 0.012)).astype(np.float32)).mean()) for t, fr in media.stream(clip, fps=2.0)]
            wrong = float(np.abs(media.grab(clip, 1.0 - 0.012).astype(np.float32) - media.grab(clip, 1.2167 - 0.012).astype(np.float32)).mean())   # what the old reading would have differed by
            ok('a frame sampled at two a second is the frame on show at the time it is labelled with (ffmpeg alone hands back one 0.22 s later)', len(late) >= 4 and max(late[:-1]) < 0.01 and wrong > 0.05, ([round(x, 2) for x in late], round(wrong, 2)))
    finally:
        if cal_backup is not None: open(G.CALIBRATION, 'w', encoding='utf-8', newline='\n').write(cal_backup)
    say(f'\nRESULT {sum(T)} of {len(T)} checks pass'); return 0 if all(T) else 1

def main():
    ap = argparse.ArgumentParser(description='See a Short the way an iPhone in the YouTube app shows it.')
    ap.add_argument('src', nargs='?'); ap.add_argument('--sheet', action='store_true'); ap.add_argument('--mock', action='store_true'); ap.add_argument('--youtube', action='store_true')
    ap.add_argument('--mm', nargs='*', type=float); ap.add_argument('--table', action='store_true'); ap.add_argument('--md', action='store_true'); ap.add_argument('--diagram', action='store_true')
    ap.add_argument('--grain', action='store_true'); ap.add_argument('--ruler', action='store_true'); ap.add_argument('--fixed', action='store_true'); ap.add_argument('--calibrate'); ap.add_argument('--save', action='store_true')
    ap.add_argument('--upload', action='store_true'); ap.add_argument('--upload-check', action='store_true'); ap.add_argument('--upload-pages', nargs='*'); ap.add_argument('--svg'); ap.add_argument('--zones', action='store_true'); ap.add_argument('--card', action='store_true')
    ap.add_argument('--self-test', action='store_true'); ap.add_argument('--at'); ap.add_argument('--device'); ap.add_argument('--ui', default='typical', choices=['typical', 'long', 'worst'])
    ap.add_argument('--fit', default='fill', choices=['fill', 'fit', 'both']); ap.add_argument('--clear', action='store_true'); ap.add_argument('--clip', action='store_true'); ap.add_argument('--true', action='store_true')
    ap.add_argument('--from', dest='start', type=float, default=0.0); ap.add_argument('--dur', type=float, default=8.0); ap.add_argument('--presets'); ap.add_argument('--fps', type=float, default=1.0)
    ap.add_argument('--cols', type=int, default=8); ap.add_argument('--out'); ap.add_argument('--slow', action='store_true', help='slower, closer re-encode')
    a = ap.parse_args()
    if a.self_test: return self_test()
    ats = [float(x) for x in a.at.split(',')] if a.at else None
    did = False
    if a.mm is not None: do_mm(a.mm or [60, 54, 34, 30, 26, 22]); did = True
    if a.table: do_table(a.md); did = True
    if a.ruler: do_ruler(a.fixed, a.out); did = True
    if a.svg: say('svg: ' + mock.svg(a.svg)); did = True
    if a.zones:
        say('zones: ' + G.write_zones()); did = True
        for q in G.review_zones(): say(f"  {q['name']:38s} x {q['x0'] * 1080:6.0f} to {q['x1'] * 1080:6.0f}   y {q['y0'] * 1920:6.0f} to {q['y1'] * 1920:6.0f}")
    if a.card: do_card(); did = True
    if a.upload:
        if not a.src or not os.path.exists(a.src): raise SystemExit('give the finished video to make the upload file from')
        return do_upload(a.src, a.out)
    if a.upload_check:
        if not a.src or not os.path.exists(a.src): raise SystemExit('give the finished video whose upload file is to be checked')
        return do_upload_check(a.src)
    if a.upload_pages is not None: return do_upload_pages(a.upload_pages)
    if a.calibrate: return do_calibrate(a.calibrate, a.device, a.save)
    if a.diagram: do_diagram(a.src, ats[0] if ats else None, a.out); did = True
    need = a.sheet or a.mock or a.youtube or a.grain or a.clip
    if need and not a.src: raise SystemExit('give the video (or picture) to look at')
    if need and not os.path.exists(a.src): raise SystemExit('not found: ' + a.src)
    if a.sheet: do_sheet(a.src, a.out, a.fps, a.cols); did = True
    if a.mock and not a.clip: do_mock(a.src, ats[0] if ats else None, a.device, a.ui, a.fit, a.clear, a.out, true_px=a.true); did = True
    if a.clip: do_clip(a.src, (a.device or 'di61').split(',')[0], a.ui, 'fill' if a.fit == 'both' else a.fit, a.start, a.dur, a.out); did = True
    if a.youtube: do_youtube(a.src, ats, a.presets.split(',') if a.presets else None, a.out, quick=not a.slow); did = True
    if a.grain: do_grain(a.src, ats); did = True
    if not did: ap.print_help()
    if G.stale_line(): say(G.stale_line())
    return 0

if __name__ == '__main__':
    sys.exit(main())
