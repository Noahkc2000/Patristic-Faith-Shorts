#!/usr/bin/env python3
"""REVIEW PACK: everything a FRESH reviewer needs to judge a draft, and the merge of what the reviewers find.

WHY (owner 2026-12-24, and five rounds of frame notes on one video before it): the automatic checks measure numbers;
the maker's own eye is anchored on what it meant to draw. The faults the owner keeps finding (a hand flipped, an arm
through a window frame, a thing nobody can name, a man who looks different when he bows) are faults a STRANGER sees at
once. So every draft is shown to reviewers who have seen nothing else: not the plan, not the maker's notes.

  build   cuts the video into pictures a reviewer can really read:
            open_*.jpg      the first three seconds, frame by frame
            shots/sNN_*.jpg every shot, three frames an image, 540 px wide each, nothing unseen for more than 1.3 s
            sheet_*.jpg     the whole video at one frame a second (the story at a glance)
            crops/*.jpg     every hand of 40 px or more and every head of 90 px or more, enlarged (needs --probe)
            script.txt      every sentence with its time and its shots
            briefs/*.md     one brief per reviewer (five lenses), ready to hand to a subagent
  merge   reads the reviewers' findings (findings/<lens>.json), groups the ones about the same moment, and writes
          docs/<video>/fresh_eyes.md with a verdict line for the maker to fill in for every finding
  check   the gate: every "must" finding, and every finding two reviewers share, has a verdict

Usage
  python tools/review_pack.py build <video.mp4> --name <video> [--probe out/qa/<Comp>_probe.json]
                                    [--words src/data/<name>_words.json] [--shots docs/<video>/shots.json | auto]
                                    [--tag v2]  (a draft's own folder: out/review/<video>_<tag>)
  python tools/review_pack.py merge <video> [--tag v2]
  python tools/review_pack.py check <video> [--tag v2]
  python tools/review_pack.py score <video> --truth notes.json [--tag v2]   (how many KNOWN faults did the panel find?)
  python tools/review_pack.py --self-test

Guide: .claude/skills/fresh-eyes/SKILL.md
"""
import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FW, FH = 540, 960            # one frame in a shot strip
LENSES = ('stranger', 'bodies', 'world', 'phone', 'owner')
VERDICTS = ('FIXED', 'RIGHT', 'NOT A FAULT', 'LATER')

# YouTube's cover zones in a 1080x1920 frame, as fractions. The rule of thumb in use since 2026-12-08; a measured table
# replaces it when tools/phone/cover_zones.json exists (the phone-truth task).
DEFAULT_ZONES = [
    {'name': 'top bar', 'x0': 0.0, 'y0': 0.0, 'x1': 1.0, 'y1': 0.08},
    {'name': 'title and channel', 'x0': 0.0, 'y0': 0.78, 'x1': 1.0, 'y1': 1.0},
    {'name': 'buttons', 'x0': 0.85, 'y0': 0.50, 'x1': 1.0, 'y1': 0.78},
]


def fail(msg):
    print(msg)
    sys.exit(1)


def load_zones():
    p = os.path.join(ROOT, 'tools', 'phone', 'cover_zones.json')
    if os.path.exists(p):
        try:
            z = json.load(open(p, encoding='utf-8'))
            z = z.get('zones', z) if isinstance(z, dict) else z
            if z and all(k in z[0] for k in ('x0', 'y0', 'x1', 'y1')):
                return z, os.path.relpath(p, ROOT)
        except Exception:
            pass
    return DEFAULT_ZONES, 'the rule of thumb (top 8 %, bottom 22 %, right 15 % below mid-height)'


def ff(args):
    return subprocess.run(['ffmpeg', '-loglevel', 'error', '-y'] + args, capture_output=True, text=True)


def video_info(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                        'stream=width,height,r_frame_rate:format=duration', '-of', 'json', path],
                       capture_output=True, text=True)
    try:
        j = json.loads(r.stdout)
        st = j['streams'][0]
        a, b = st['r_frame_rate'].split('/')
        return {'w': int(st['width']), 'h': int(st['height']), 'fps': float(a) / float(b), 'dur': float(j['format']['duration'])}
    except Exception:
        fail(f'FAIL  cannot read {path}')


_DUR = {}


def grab(video, t, out, w=None, h=None):
    """One frame. A time in the last tenth of a second gives no picture, so it is pulled back (a reviewer once got a
    blank last frame and rightly asked whether the video ended early)."""
    if video not in _DUR:
        _DUR[video] = video_info(video)['dur']
    t = max(0.0, min(t, _DUR[video] - 0.15))
    vf = ['-vf', f'scale={w}:{h}'] if w else []
    ff(['-ss', f'{t:.3f}', '-i', video, '-frames:v', '1'] + vf + ['-update', '1', out])
    return os.path.exists(out)


def detect_cuts(video, dur):
    """Hard cuts by picture change. Our videos cut hard; a whip or a flash can give two marks close together."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', video, '-vf', "select='gt(scene,0.30)',showinfo", '-an', '-f', 'null', '-'],
                       capture_output=True, text=True)
    ts = [float(m) for m in re.findall(r"pts_time:([0-9.]+)", r.stderr)]
    cuts = [0.0]
    for t in ts:
        if t - cuts[-1] >= 0.45 and dur - t >= 0.3:
            cuts.append(t)
    return cuts


def load_shots(path, video, dur):
    """Shots = the cuts found in the picture, PLUS the cuts of a shot list when one exists. A shot list can be a version
    old and detection can miss a cut between two like pictures; an extra boundary only costs one more strip."""
    cuts = detect_cuts(video, dur)
    src = 'cuts found in the picture'
    names = {}
    if path and path != 'auto' and os.path.exists(path):
        try:
            s = json.load(open(path, encoding='utf-8'))
            s = s.get('shots', s) if isinstance(s, dict) else s
            for x in s:
                if 't0' not in x:
                    continue
                t = float(x['t0'])
                names[t] = str(x.get('id', ''))
                if 0.3 < t < dur - 0.3 and all(abs(t - c) > 0.35 for c in cuts):
                    cuts.append(t)
            src = 'cuts found in the picture + ' + (os.path.relpath(path, ROOT) if os.path.isabs(path) else path).replace('\\', '/')
        except Exception:
            pass
    cuts = sorted(cuts)
    out = []
    for i, c in enumerate(cuts):
        near = min(names, key=lambda t: abs(t - c)) if names else None
        nm = names[near] if near is not None and abs(near - c) <= 0.35 else ''
        out.append({'id': f's{i + 1:02d}', 'name': nm, 't0': round(c, 3), 't1': round(cuts[i + 1] if i + 1 < len(cuts) else dur, 3)})
    return out, src


def font(size):
    from PIL import ImageFont
    for name in ('arialbd.ttf', 'arial.ttf', 'DejaVuSans-Bold.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except Exception:
            continue
    return ImageFont.load_default()


def draw_zones(d, x, y, w, h, zones):
    for z in zones:
        box = [x + z['x0'] * w, y + z['y0'] * h, x + z['x1'] * w - 1, y + z['y1'] * h - 1]
        # a dashed outline: the picture under it stays readable
        step = 14
        x0, y0, x1, y1 = box
        for xx in range(int(x0), int(x1), step):
            d.line([xx, y0, min(xx + 7, x1), y0], fill=(255, 60, 60), width=2)
            d.line([xx, y1, min(xx + 7, x1), y1], fill=(255, 60, 60), width=2)
        for yy in range(int(y0), int(y1), step):
            d.line([x0, yy, x0, min(yy + 7, y1)], fill=(255, 60, 60), width=2)
            d.line([x1, yy, x1, min(yy + 7, y1)], fill=(255, 60, 60), width=2)


def label(d, x, y, text, size=24):
    f = font(size)
    w = d.textlength(text, font=f) if hasattr(d, 'textlength') else 9 * len(text)
    d.rectangle([x, y, x + w + 14, y + size + 10], fill=(0, 0, 0))
    d.text((x + 7, y + 4), text, fill=(255, 255, 255), font=f)


def strip(video, times, labels, out, zones=None, fw=FW, fh=FH):
    from PIL import Image, ImageDraw
    tmp = tempfile.mkdtemp(prefix='rp_')
    sheet = Image.new('RGB', (fw * len(times), fh), (20, 20, 20))
    d = ImageDraw.Draw(sheet)
    for i, t in enumerate(times):
        cell = os.path.join(tmp, f'c{i}.png')
        if grab(video, t, cell, fw, fh):
            sheet.paste(Image.open(cell).convert('RGB'), (fw * i, 0))
        if zones:
            draw_zones(d, fw * i, 0, fw, fh, zones)
        label(d, fw * i + 4, 4, labels[i])
        if i:
            d.line([fw * i, 0, fw * i, fh], fill=(0, 0, 0), width=3)
    shutil.rmtree(tmp, ignore_errors=True)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    sheet.save(out, quality=88)


def sentences(words):
    out, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.?!][\"')\]]*$", w['word']):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [{'t0': s[0]['start'], 't1': s[-1]['end'], 'text': ' '.join(x['word'] for x in s)} for s in out]


def shots_of(shots, t0, t1):
    return [s['id'] for s in shots if s['t1'] > t0 and s['t0'] < t1]


# ------------------------------------------------------------------ crops from the probe
def probe_crops(video, probe_path, shots, out_dir, info):
    from PIL import Image, ImageDraw
    p = json.load(open(probe_path, encoding='utf-8'))
    frames = p.get('frames', {})
    if not frames:
        return []
    fps = p.get('fps', 30)
    sx, sy = info['w'] / p.get('width', 1080), info['h'] / p.get('height', 1920)
    keys = sorted(int(k) for k in frames)
    tmp = tempfile.mkdtemp(prefix='rpc_')
    tiles = []     # (kind, label, image)
    for s in shots:
        # A hand can be right in the middle of a shot and wrong at its start (the catch, the wipe of an eye), so a
        # long shot is looked at three times. A hand or face that has hardly moved since its last crop is not cut
        # again, and two hands clasped together give ONE crop (the first pack showed the same pair three times).
        dur = s['t1'] - s['t0']
        fracs = (0.2, 0.5, 0.8) if dur >= 2.4 else (0.5,)
        kept = []      # (frame, who, kind, cx, cy, size)
        for fr in fracs:
            k = min(keys, key=lambda f: abs(f / fps - (s['t0'] + dur * fr)))
            if not (s['t0'] - 0.05 <= k / fps <= s['t1'] + 0.05) or any(q[0] == k for q in kept):
                continue
            for part in frames.get(str(k), []):
                scr = part.get('scr') or {}
                if part.get('op', 1) < 0.5 or not scr:
                    continue
                pts = [v for v in scr.values() if isinstance(v, list) and len(v) == 2]
                if not pts:
                    continue
                xs, ys = [q[0] * sx for q in pts], [q[1] * sy for q in pts]
                cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
                ext = max(max(xs) - min(xs), max(ys) - min(ys))
                what = part.get('part', '')
                if what in ('handl', 'handr') and ext >= 40:
                    kind, size = 'hand', max(180, ext * 2.6)
                elif what == 'head' and ext >= 90 and not (part.get('info') or {}).get('back'):
                    kind, size = 'face', ext * 1.35
                else:
                    continue
                if not (-50 < cx < info['w'] + 50 and -50 < cy < info['h'] + 50):
                    continue
                who = f"{part.get('rid', '')}:{what}"
                seen = False
                for (k2, who2, kind2, x2, y2, size2) in kept:
                    d = ((cx - x2) ** 2 + (cy - y2) ** 2) ** 0.5
                    if kind2 != kind:
                        continue
                    if k2 == k and d < 0.35 * size:                    # two hands together: one crop
                        seen = True
                    if who2 == who and d < 0.5 * size and kind == 'hand':  # the same hand, hardly moved
                        seen = True
                    if who2 == who and kind == 'face' and k2 != k:      # one crop of a face a shot
                        seen = True
                if not seen:
                    kept.append((k, who, kind, cx, cy, size))
        kept = kept[:10]
        for k in sorted({q[0] for q in kept}):
            full = os.path.join(tmp, f"{s['id']}_{k}.png")
            if not grab(video, k / fps, full):
                continue
            im = Image.open(full).convert('RGB')
            for (k2, who, kind, cx, cy, size) in kept:
                if k2 != k:
                    continue
                half = size / 2
                box = [int(cx - half), int(cy - half), int(cx + half), int(cy + half)]
                crop = im.crop(box).resize((400, 400), Image.LANCZOS)
                tiles.append((kind, f"{s['id']} {k / fps:.2f}s {kind}", crop))
    shutil.rmtree(tmp, ignore_errors=True)
    made = []
    for kind in ('hand', 'face'):
        mine = [t for t in tiles if t[0] == kind]
        for i in range(0, len(mine), 6):
            page = Image.new('RGB', (1200, 800), (20, 20, 20))
            d = ImageDraw.Draw(page)
            for j, (_, lab, crop) in enumerate(mine[i:i + 6]):
                x, y = (j % 3) * 400, (j // 3) * 400
                page.paste(crop, (x, y))
                label(d, x + 4, y + 4, lab, 20)
            name = os.path.join(out_dir, 'crops', f'{kind}s_{i // 6 + 1:02d}.jpg')
            os.makedirs(os.path.dirname(name), exist_ok=True)
            page.save(name, quality=90)
            made.append(os.path.relpath(name, out_dir).replace('\\', '/'))
    return made


# ------------------------------------------------------------------ the briefs
LOOK = """THE LOOK OF THIS CHANNEL (do not report these as faults): simple storybook 2D people with big round heads and thick
ink outlines, standing in simple 3D sets. Flat colours with one soft shadow. Bold white captions with a black outline
sit in a band a little below the middle of the picture; one word is yellow. No halos on anyone, by rule. The red dashed
boxes on some pictures are NOT in the video: they mark where the phone app covers the picture (top bar, the title and
channel at the bottom, the buttons at the lower right)."""

RULES = """HOW TO REPORT
- Report only what you can SEE in a picture you can name. Give the picture's file name and the time printed on the frame.
- Say where in the frame (for example "lower left, the old man's right hand").
- Say what is wrong and what a viewer would take it for. One or two plain sentences.
- severity: "must" (a viewer would notice and it breaks the picture or the story), "should", or "nit".
- sure: "high", "medium" or "low". If you are guessing, say low. Do not pad the list.
- Do not report the channel's look as a fault. Do not guess what the maker meant. You have not been told what anyone
  thinks of this video, and that is on purpose.
- 25 findings at most, the most damaging first. If something is good, say so in "good" (three lines at most).

WRITE your answer as JSON to the file {findings} (make the folder if it is missing), in exactly this form:
{{"lens": "{lens}", "summary": "two sentences", "good": ["..."],
  "findings": [{{"t": 12.3, "shot": "s07", "file": "shots/s07_a.jpg", "where": "...", "what": "...",
                "severity": "must|should|nit", "sure": "high|medium|low"}}]}}
Then reply with five lines at most: how many findings, and the three worst."""

LENS_TEXT = {
    'stranger': """YOU ARE A STRANGER. You have never seen this video. You may or may not know the Bible or the saint.
Do these in order:
1. Read `script.txt` once, as if you heard it once.
2. Look at the `sheet_*.jpg` pictures in order: the whole video at one frame a second.
3. Look at `open_*.jpg`: the first three seconds, frame by frame.
Then report, as findings:
- THE OPENING: what happens in the first second? Is anything MOVING or CHANGING, or is it a person standing with words
  over them? Would you stop scrolling? Give one honest word (weak / fine / good / very engaging) in your summary.
- Every moment where you could not say WHAT you were looking at, WHO a person was, or WHY something happened.
- Every line whose picture did not show what the words were saying.
- Every person who seemed to change (clothes, hair, beard, age, what they hold) with no reason shown.
- STORY SENSE: anything a person does in one shot that makes a later line odd (he is awake when the gift comes,
  and then we are told he must stay awake to see who brings it).
- THE ENDING: did the last line answer the question the opening raised? Was there anything after the answer?
- In your summary: say in two sentences what the video told you. If you cannot, that is the main finding.""",
    'bodies': """YOU CHECK BODIES. Look at every `shots/*.jpg` picture in order, then every `crops/*.jpg` picture
(enlarged hands and faces; they may be missing).
For EVERY person in EVERY shot go down the body: head, face, neck, shoulders, both arms, both elbows, both hands,
chest, hips, both legs, both feet. For each part ask: is it drawn? is it attached? what is it resting on? does it pass
through anything? Report:
- HANDS: the wrong side showing (a palm where the back of the hand should be), the thumb on the wrong side for that
  hand, fingers you cannot count, a hand that reads as a mitten or as carved wood, two hands exactly alike, a hand
  that holds a thing without really gripping it, a thing that is not in the hand that carries it.
- THINGS HELD: for every thing a person holds or carries, say to yourself which hand holds it and how (under it,
  round its sides, by its handle, in two cupped palms). If the hold is not one a real hand would use, report it. If
  you cannot see the hold because a caption or another thing covers it, report THAT: nobody else can check it either.
- ARMS: an elbow folded into the chest or stomach, an elbow flared up like a wing, forearms crossed in an X, an arm
  that shows through the thing it holds, an arm that passes through a wall, a sill, a table or another person.
- LEGS AND FEET: missing, cut off, a ball at the knee, a stick of one width, feet not on the ground, a body that
  bends like a board or a box where it should fold.
- FACES: a smile that does not fit the moment, a face half hidden by a prop, by text or by another head, eyes shut
  in a held pose, a holy person with bared teeth or a wide open mouth.
- LAYERS: anything drawn in front of a thing it should be behind (a body over a window sill, a beard under an arm).
- The same person looking like a different person from another side (front, back, side view).""",
    'world': """YOU CHECK THE WORLD AND ITS CONTINUITY. Look at every `shots/*.jpg` picture IN ORDER, and read `script.txt`
so you know what each shot is about. If `cards.md` is in the pack, it says the place, the season, the hour and who is
present according to the source: check the pictures against it. Report:
- A THING YOU CANNOT NAME in one second, or that reads as something else at phone size.
- PROPS DRAWN AS THEIR KIND: name every prop, toy, tool and piece of furniture. Does each have the parts that make
  it that thing (a teddy bear has ears, arms, legs and a muzzle; a lamp has a bowl and a flame at its spout; a door
  has thickness and hinges)? A lump with a face, or a shape that only its maker could name, is a finding.
- TWO LOOKS IN ONE SHOT: a floor, wall or sky that looks different in two frames of the SAME shot (lighter, another
  pattern) with no cause. In the moving video that is a flash.
- FLOATING: a prop, a building, a lid, a person, a shadow that does not touch what it should stand on.
- CONTINUITY across cuts: what each person wears and holds from shot to shot; a door that opens a different way; a
  lamp that is lit and then not; an hour of day that changes inside one scene; a thing that appears or vanishes with
  no cause shown.
- LIGHT: a person lit from one side while the window or lamp is on the other; two windows in one room showing two
  times of day; a person who is flat and bright in a dark room.
- THE PLACE: an empty or unfinished background; a wall, a path or a building that ends in nothing; a row of people or
  things lined up like a school photo; a line or a bright shape that sits on or beside a head.
- THE PERIOD: anything that could not be there in that time and place (a modern shape, the wrong kind of lamp, pen,
  shoe, hat, house). Say how sure you are; you may be wrong about the period.
- PHYSICS: a thing that falls, flies, pours or swings in a way no real thing would.""",
    'phone': """YOU CHECK HOW IT READS ON A PHONE. The video is watched on a phone held in one hand, often outdoors, often
without sound. Look at every `shots/*.jpg` picture (540 px wide for each frame is close to phone size) and the
`sheet_*.jpg` pictures (smaller than a phone: what still reads there is strong). The red dashed boxes are where the
app covers the picture. Report:
- THE MAIN SUBJECT of a shot not whole in the frame, cut by the edge, or under a red box.
- A FACE, a key prop or a label under a red box, or under the caption.
- WORDS: too small to read at this size, on a face or a head, cut off by the edge, more than two separate texts
  besides the caption at one moment, a label that repeats the caption word for word.
- DARK OR FLAT: a shot where the main person does not stand out from the background, or the whole frame is murky.
- CROWDED: more things than the eye can take in before the cut; or EMPTY: a third of the frame with nothing in it.
- SMALL: a thing the line is about that is too small to see at this size.
- WITHOUT SOUND: a stretch of more than about four seconds where the pictures and captions alone would not tell
  you what is going on.""",
    'owner': """YOU CHECK WITH THE OWNER'S EYE. First read `OWNER_EYE_CHECKLIST.md` in the pack: every line in it is a
mistake the channel's owner has already pointed out at least once; the number in brackets is how often it came back.
Then look at every `shots/*.jpg` picture in order (and `crops/*.jpg` if present) and go through the checklist's TOP
REPEAT OFFENDERS first, then its groups. Report every place where a line of the checklist is broken, and name the
line (its group and first words) in "what". Do not report anything that is not on the checklist: other reviewers
cover the rest.""",
}


def write_briefs(out_dir, name, files, has_crops, has_cards):
    bdir = os.path.join(out_dir, 'briefs')
    os.makedirs(bdir, exist_ok=True)
    rel_out = os.path.relpath(out_dir, ROOT).replace('\\', '/')
    for lens in LENSES:
        findings = f'{rel_out}/findings/{lens}.json'
        body = (f"# Fresh-eyes review: lens `{lens}` | video `{name}`\n\n"
                f"You are reviewing a short vertical animated video (a YouTube Short, about 30 to 55 seconds) for its maker.\n"
                f"Everything you need is in the folder `{rel_out}/` (paths below are inside it). Read pictures with your\n"
                f"file-reading tool. Look at EVERY picture your lens names; do not sample.\n\n"
                f"{LOOK}\n\n## Your lens\n\n{LENS_TEXT[lens]}\n\n## The pack\n\n"
                + '\n'.join(f'- `{f}`' for f in files) + '\n'
                + ('' if has_crops else '- (no enlarged crops in this pack)\n')
                + ('- `cards.md`\n' if has_cards else '')
                + '\n## ' + RULES.format(findings=findings, lens=lens) + '\n')
        with open(os.path.join(bdir, f'{lens}.md'), 'w', encoding='utf-8', newline='\n') as f:
            f.write(body)


# ------------------------------------------------------------------ build
def pack_dir(name, tag):
    return os.path.join(ROOT, 'out', 'review', name + (f'_{tag}' if tag else ''))


def cmd_build(a):
    video = a.video
    if not os.path.exists(video):
        fail(f'FAIL  no such video: {video}')
    info = video_info(video)
    out = pack_dir(a.name, a.tag)
    if os.path.isdir(out):
        for sub in ('shots', 'crops', 'briefs'):
            shutil.rmtree(os.path.join(out, sub), ignore_errors=True)
    os.makedirs(out, exist_ok=True)
    zones, zsrc = load_zones()
    shots_path = a.shots or os.path.join(ROOT, 'docs', a.name, 'shots.json')
    shots, ssrc = load_shots(shots_path, video, info['dur'])
    files = []

    # 1. the opening, frame by frame
    fps = info['fps']
    open_frames = [0, 6, 15, 30, 45, 60, 75, 90, 105]
    for i in range(0, len(open_frames), 3):
        fr = [f for f in open_frames[i:i + 3] if f / fps < info['dur']]
        if not fr:
            continue
        name = f'open_{i // 3 + 1}.jpg'
        strip(video, [f / fps for f in fr], [f'frame {f} = {f / fps:.2f}s' for f in fr], os.path.join(out, name), zones)
        files.append(name)

    # 2. every shot: nothing unseen for more than 1.3 s
    for s in shots:
        ln = s['t1'] - s['t0']
        n = max(3, math.ceil(ln / 1.3) + 1)
        n = min(n, 12)
        pad = min(0.1, ln / 4)
        ts = [s['t0'] + pad + (ln - 2 * pad) * i / (n - 1) for i in range(n)]
        for j in range(0, n, 3):
            part = ts[j:j + 3]
            name = f"shots/{s['id']}_{'abcd'[j // 3]}.jpg"
            strip(video, part, [f"{s['id']} {t:.2f}s" for t in part], os.path.join(out, name), zones)
            files.append(name)

    # 3. the whole video at one frame a second
    secs = [min(info['dur'] - 0.05, i + 0.5) for i in range(int(math.ceil(info['dur'])))]
    from PIL import Image, ImageDraw
    cw, ch = 312, 555
    for i in range(0, len(secs), 10):
        page = Image.new('RGB', (cw * 5, ch * 2), (20, 20, 20))
        d = ImageDraw.Draw(page)
        tmp = tempfile.mkdtemp(prefix='rps_')
        for j, t in enumerate(secs[i:i + 10]):
            cell = os.path.join(tmp, f'{j}.png')
            x, y = (j % 5) * cw, (j // 5) * ch
            if grab(video, t, cell, cw, ch):
                page.paste(Image.open(cell).convert('RGB'), (x, y))
            draw_zones(d, x, y, cw, ch, zones)
            label(d, x + 3, y + 3, f'{t:.1f}s', 20)
        shutil.rmtree(tmp, ignore_errors=True)
        name = f'sheet_{i // 10 + 1:02d}.jpg'
        page.save(os.path.join(out, name), quality=88)
        files.append(name)

    # 4. enlarged hands and faces
    crops = []
    if a.probe and os.path.exists(a.probe):
        crops = probe_crops(video, a.probe, shots, out, info)
        files += crops

    # 5. the script with times
    words_path = a.words or os.path.join(ROOT, 'src', 'data', f'{a.name}_words.json')
    has_script = False
    if os.path.exists(words_path):
        w = json.load(open(words_path, encoding='utf-8'))
        w = w.get('words', w) if isinstance(w, dict) else w
        lines = [f"{s['t0']:6.2f}-{s['t1']:6.2f}s  [{', '.join(shots_of(shots, s['t0'], s['t1']))}]  {s['text']}" for s in sentences(w)]
        with open(os.path.join(out, 'script.txt'), 'w', encoding='utf-8', newline='\n') as f:
            f.write('THE NARRATION, sentence by sentence, with its time and the shots it plays over\n\n' + '\n'.join(lines) + '\n')
        files.insert(0, 'script.txt')
        has_script = True

    # 6. the owner's-eye checklist and the place/time/people block, copied in so a reviewer needs nothing else
    oe = os.path.join(ROOT, '.claude', 'skills', 'frame-critic', 'references', 'OWNER_EYE_CHECKLIST.md')
    if os.path.exists(oe):
        shutil.copyfile(oe, os.path.join(out, 'OWNER_EYE_CHECKLIST.md'))
    cards = os.path.join(ROOT, 'docs', a.name, 'cards.md')
    has_cards = os.path.exists(cards)
    if has_cards:
        shutil.copyfile(cards, os.path.join(out, 'cards.md'))

    write_briefs(out, a.name, files, bool(crops), has_cards)
    os.makedirs(os.path.join(out, 'findings'), exist_ok=True)
    pack = {'video': os.path.relpath(os.path.abspath(video), ROOT).replace('\\', '/'), 'name': a.name, 'tag': a.tag or '',
            'dur': round(info['dur'], 2), 'shots': shots, 'shots_from': ssrc, 'zones_from': zsrc, 'files': files,
            'crops': len(crops), 'script': has_script, 'lenses': list(LENSES)}
    with open(os.path.join(out, 'pack.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(pack, f, indent=1)
    n_img = len([f for f in files if f.endswith('.jpg')])
    print(f"OK    review pack: {len(shots)} shots ({ssrc}), {n_img} pictures, {len(crops)} crop pages, "
          f"script {'yes' if has_script else 'NO (no word timings found)'}  ->  {os.path.relpath(out, ROOT)}")
    print(f'      cover zones from {zsrc}')
    print('NEXT  hand each brief in ' + os.path.relpath(os.path.join(out, 'briefs'), ROOT) + ' to its own FRESH subagent (one message, all at once);')
    print(f"      then: python tools/review_pack.py merge {a.name}" + (f' --tag {a.tag}' if a.tag else ''))
    return 0


# ------------------------------------------------------------------ merge, check, score
def load_findings(out):
    got = []
    fdir = os.path.join(out, 'findings')
    for lens in LENSES:
        p = os.path.join(fdir, f'{lens}.json')
        if not os.path.exists(p):
            continue
        try:
            j = json.load(open(p, encoding='utf-8'))
        except Exception as e:
            print(f'WARN  findings/{lens}.json is not valid JSON ({e}); skipped')
            continue
        for f in j.get('findings', []):
            try:
                t = float(f.get('t', -1))
            except (TypeError, ValueError):
                t = -1.0
            got.append({'lens': lens, 't': t, 'shot': str(f.get('shot', '')), 'file': str(f.get('file', '')),
                        'where': str(f.get('where', '')), 'what': str(f.get('what', '')),
                        'severity': str(f.get('severity', 'should')).lower(), 'sure': str(f.get('sure', 'medium')).lower()})
    return got


STOP = set("""the a an of to in on at is are was it its his her he she and or with for from that this as by be not no into
over under one two same which who what when there their they them you your then than but also only has have had does did
can could would should like look looks read reads seem seems show shows shown seen see picture frame frames shot shots
group top line left right upper lower centre center middle half side here now very more most just all any both each
while where whose been being were out off about still""".split())


def stem(w):
    for end in ('ing', 'ed', 'es', 's'):
        if w.endswith(end) and len(w) - len(end) >= 3:
            return w[:-len(end)]
    return w


def key_words(s):
    return {stem(w) for w in re.findall(r"[a-z]{3,}", s.lower()) if w not in STOP}


def word_weights(findings):
    """A word that many findings use (father, hand) says little about which fault this is; a rare word (purple,
    barefoot) says a lot. Weight = log(N / how many findings use it)."""
    import math
    n = max(1, len(findings))
    df = {}
    for f in findings:
        for w in f['_k']:
            df[w] = df.get(w, 0) + 1
    return {w: math.log((n + 1) / c) for w, c in df.items()}


def likeness(a, b, wt):
    """0 to 1: the weight of the words two findings share, over the weight of the smaller one's words."""
    if a['t'] >= 0 and b['t'] >= 0:
        if abs(a['t'] - b['t']) > 2.0:
            return 0.0
    elif a['shot'] != b['shot']:
        return 0.0
    ka, kb = a['_k'], b['_k']
    if not ka or not kb:
        return 0.0
    both = sum(wt.get(w, 0) for w in ka & kb)
    small = min(sum(wt.get(w, 0) for w in ka), sum(wt.get(w, 0) for w in kb)) or 1.0
    return both / small


LIKE = 0.26     # tuned on 125 real findings (Nicholas v1): lower chains different faults, higher splits one fault


def same_thing(a, b, wt=None):
    for f in (a, b):
        if '_k' not in f:
            f['_k'] = key_words(f['where'] + ' ' + f['what'])
    if wt is None:
        wt = word_weights([a, b])
        wt = {w: 1.0 for w in wt}
        if len(a['_k'] & b['_k']) < 2:
            return False
    return likeness(a, b, wt) >= LIKE


def group(findings):
    """One group = one fault. A finding joins a group only when it is like the group's FIRST finding and like at
    least half of its members: no chains (A like B, B like C, so A and C in one group) - the first version of this
    put 28 findings about eight different faults into one group."""
    for f in findings:
        # the owner's-eye reviewer starts each finding by quoting the checklist line it breaks ("Group 2 '...':");
        # those quoted words are about the rule, not about this picture, so they are left out of the comparison
        what = re.sub(r"^(?:Top \d+|[Gg]roup \d+)[^:]{0,220}:\s*", '', f['what'])
        f['_k'] = key_words(f['where'] + ' ' + what)
    wt = word_weights(findings)
    order = {'must': 0, 'should': 1, 'nit': 2}
    sure = {'high': 0, 'medium': 1, 'low': 2}
    groups = []
    for f in sorted(findings, key=lambda x: (order.get(x['severity'], 1), sure.get(x['sure'], 1),
                                             x['t'] if x['t'] >= 0 else 1e9)):
        best, best_s = None, 0.0
        for g in groups:
            s0 = likeness(f, g[0], wt)
            if s0 < LIKE:
                continue
            near = sum(1 for x in g if likeness(f, x, wt) >= LIKE)
            if near * 2 >= len(g) and s0 > best_s:
                best, best_s = g, s0
        if best is not None:
            best.append(f)
        else:
            groups.append([f])

    def rank(g):
        lenses = len({x['lens'] for x in g})
        sev = min(order.get(x['severity'], 1) for x in g)
        return (-lenses, sev, g[0]['t'] if g[0]['t'] >= 0 else 1e9)
    return sorted(groups, key=rank)


def cmd_merge(a):
    out = pack_dir(a.name, a.tag)
    if not os.path.exists(os.path.join(out, 'pack.json')):
        fail(f'FAIL  no pack at {os.path.relpath(out, ROOT)} (build it first)')
    findings = load_findings(out)
    lenses_in = sorted({f['lens'] for f in findings})
    missing = [l for l in LENSES if not os.path.exists(os.path.join(out, 'findings', f'{l}.json'))]
    groups = group(findings)
    ddir = os.path.join(ROOT, 'docs', a.name)
    os.makedirs(ddir, exist_ok=True)
    md = os.path.join(ddir, 'fresh_eyes' + (f'_{a.tag}' if a.tag else '') + '.md')
    old = {}
    if os.path.exists(md):      # keep verdicts already written
        for m in re.finditer(r"^### F\d+ .*?\n(.*?)(?=^### F|\Z)", open(md, encoding='utf-8').read(), re.S | re.M):
            blk = m.group(0)
            w = re.search(r"^what:\s*(.*)$", blk, re.M)
            v = re.search(r"^verdict:\s*(.*)$", blk, re.M)
            if w and v and v.group(1).strip():
                old[w.group(1).strip()] = v.group(1).strip()
    lines = [f"# Fresh eyes: {a.name}" + (f' {a.tag}' if a.tag else ''), '',
             f"Reviewers in: {', '.join(lenses_in) or 'none'}." + (f" Missing: {', '.join(missing)}." if missing else ''),
             f"{len(findings)} findings in {len(groups)} groups. A group seen by two or more reviewers is real until shown otherwise.",
             'LOOK at the named picture at full size before writing a verdict. Verdict: FIXED (what was done) | RIGHT (it is',
             'right for the story, why) | NOT A FAULT (why the reviewer was wrong) | LATER (why, and where it is noted).',
             f"Gate: `python tools/review_pack.py check {a.name}" + (f' --tag {a.tag}' if a.tag else '') + '`', '']
    for i, g in enumerate(groups, 1):
        lens = sorted({x['lens'] for x in g})
        sev = min((x['severity'] for x in g), key=lambda s: {'must': 0, 'should': 1, 'nit': 2}.get(s, 1))
        head = g[0]
        when = f"{head['t']:.1f} s" if head['t'] >= 0 else 'no time'
        what = head['what']
        lines.append(f"### F{i} | {sev} | seen by {len(lens)}: {', '.join(lens)} | {when} {head['shot']}")
        lines.append(f"where:   {head['where']}")
        lines.append(f"what:    {what}")
        lines.append(f"picture: {', '.join(sorted({x['file'] for x in g if x['file']}))}")
        if len(g) > 1:
            for x in g:
                lines.append(f"  - {x['lens']} ({x['severity']}, {x['sure']}): {x['what']}")
        lines.append(f"verdict: {old.get(what, '')}")
        lines.append('')
    with open(md, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(lines))
    shared = sum(1 for g in groups if len({x['lens'] for x in g}) >= 2)
    print(f"OK    {len(findings)} findings from {len(lenses_in)} reviewers -> {len(groups)} groups ({shared} seen by two or more)"
          f"  ->  {os.path.relpath(md, ROOT)}")
    if missing:
        print('WARN  no findings file from: ' + ', '.join(missing))
    return 0


def parse_md(md):
    out = []
    for blk in re.split(r"^### ", open(md, encoding='utf-8').read(), flags=re.M)[1:]:
        head = blk.split('\n', 1)[0]
        hm = re.match(r"F(\d+) \| (\w+) \| seen by (\d+)", head)
        if not hm:
            continue
        v = re.search(r"^verdict:\s*(.*)$", blk, re.M)
        w = re.search(r"^what:\s*(.*)$", blk, re.M)
        out.append({'n': int(hm.group(1)), 'sev': hm.group(2), 'seen': int(hm.group(3)),
                    'verdict': (v.group(1).strip() if v else ''), 'what': (w.group(1).strip() if w else '')})
    return out


def cmd_check(a):
    md = os.path.join(ROOT, 'docs', a.name, 'fresh_eyes' + (f'_{a.tag}' if a.tag else '') + '.md')
    if not os.path.exists(md):
        fail(f'FAIL  no {os.path.relpath(md, ROOT)} (run the reviewers, then merge)')
    rows = parse_md(md)
    fails, opened = [], 0
    for r in rows:
        need = r['sev'] == 'must' or r['seen'] >= 2
        vw = next((v for v in VERDICTS if r['verdict'].upper().startswith(v)), None)
        if need and not vw:
            fails.append(f"F{r['n']} ({r['sev']}, seen by {r['seen']}) has no verdict")
        elif vw and vw != 'FIXED' and len(r['verdict']) < len(vw) + 8:
            fails.append(f"F{r['n']}: verdict {vw} needs its reason")
        elif not vw:
            opened += 1
    for f in fails:
        print('FAIL ', f)
    print(f"FRESH EYES  {len(rows)} groups, {opened} minor ones left open: " + ('FAIL' if fails else 'PASS'))
    return 1 if fails else 0


def cmd_score(a):
    """How many KNOWN faults (the owner's own notes on this draft) did the panel find by itself?"""
    out = pack_dir(a.name, a.tag)
    truth = json.load(open(a.truth, encoding='utf-8'))
    findings = load_findings(out)
    hits, rows, said = 0, [], []
    for tr in truth:
        t = float(tr.get('t', -1))
        keys = [k.lower() for k in tr.get('keys', [])]
        need = int(tr.get('need', 1))
        found_by = []
        for f in findings:
            if t >= 0 and f['t'] >= 0 and abs(f['t'] - t) > float(tr.get('window', 3.0)):
                continue
            text = (f['where'] + ' ' + f['what']).lower()
            if sum(1 for k in keys if re.search(k, text)) >= need:
                found_by.append(f['lens'])
                said.append(f"{f['lens']} {f['t']:.1f} s: {f['what'][:150]}")
        ok = bool(found_by)
        hits += ok
        rows.append((ok, tr.get('note', ''), sorted(set(found_by)), said[:3]))
        said = []
    for ok, note, by, quotes in rows:
        print(('FOUND  ' if ok else 'MISSED ') + note[:110] + (f"   [{', '.join(by)}]" if by else ''))
        for q in quotes:        # a key word can match the wrong finding: read what was matched
            print('         > ' + q)
    by_lens = {}
    for _, _, by, _ in rows:
        for l in by:
            by_lens[l] = by_lens.get(l, 0) + 1
    print('\nREAD the quoted lines: a match on key words is a candidate, not proof.')
    print(f"RECALL  {hits} of {len(truth)} known faults found ({100 * hits / max(1, len(truth)):.0f} %)."
          f"  Findings in all: {len(findings)}.  By reviewer: " + ', '.join(f'{k} {v}' for k, v in sorted(by_lens.items())))
    return 0


# ------------------------------------------------------------------ self-test
def self_test():
    ok, bad = 0, []

    def t(name, cond):
        nonlocal ok
        if cond:
            ok += 1
        else:
            bad.append(name)

    name = '_rp_selftest'
    out = pack_dir(name, '')
    ddir = os.path.join(ROOT, 'docs', name)
    tmp = tempfile.mkdtemp(prefix='rpt_')
    vid = os.path.join(tmp, 't.mp4')
    try:
        # a 6-second test video with two hard cuts (three flat colours with a moving box)
        r = ff(['-f', 'lavfi', '-i', 'color=c=0x101830:s=540x960:d=2:r=30', '-f', 'lavfi', '-i', 'color=c=0xE8D890:s=540x960:d=2:r=30',
                '-f', 'lavfi', '-i', 'color=c=0x507050:s=540x960:d=2:r=30', '-filter_complex',
                '[0:v][1:v][2:v]concat=n=3:v=1:a=0,drawbox=x=mod(t*200\\,400):y=300:w=120:h=120:color=white:t=fill', '-pix_fmt', 'yuv420p', vid])
        t('a test video is made', os.path.exists(vid))
        info = video_info(vid)
        cuts = detect_cuts(vid, info['dur'])
        t('two hard cuts are found (three shots)', len(cuts) == 3 and abs(cuts[1] - 2.0) < 0.15 and abs(cuts[2] - 4.0) < 0.15)
        ns = argparse.Namespace(video=vid, name=name, tag='', probe=None, words=None, shots='auto')
        cmd_build(ns)
        pack = json.load(open(os.path.join(out, 'pack.json'), encoding='utf-8'))
        t('the pack lists three shots', len(pack['shots']) == 3)
        t('the opening strips exist', os.path.exists(os.path.join(out, 'open_1.jpg')))
        t('every shot has a strip', all(os.path.exists(os.path.join(out, 'shots', f's{i:02d}_a.jpg')) for i in (1, 2, 3)))
        t('the one-a-second sheet exists', os.path.exists(os.path.join(out, 'sheet_01.jpg')))
        t('five briefs are written', all(os.path.exists(os.path.join(out, 'briefs', f'{l}.md')) for l in LENSES))
        b = open(os.path.join(out, 'briefs', 'bodies.md'), encoding='utf-8').read()
        t('a brief names its findings file and its pictures', 'findings/bodies.json' in b and 'shots/s01_a.jpg' in b)
        t('a brief does not leak a verdict or the maker\'s notes', 'v5_notes' not in b and 'fixed' not in b.lower().split('how to report')[0])
        from PIL import Image
        t('a shot strip is three frames of 540 px', Image.open(os.path.join(out, 'shots', 's01_a.jpg')).size == (FW * 3, FH))
        # findings from three reviewers: two agree on one thing
        fd = os.path.join(out, 'findings')
        json.dump({'lens': 'bodies', 'findings': [
            {'t': 2.4, 'shot': 's02', 'file': 'shots/s02_a.jpg', 'where': "the father's right hand", 'what': 'the hand shows its palm and the thumb is on the outside', 'severity': 'must', 'sure': 'high'},
            {'t': 5.0, 'shot': 's03', 'file': 'shots/s03_a.jpg', 'where': 'left edge', 'what': 'a foot is cut by the frame', 'severity': 'nit', 'sure': 'low'}]},
            open(os.path.join(fd, 'bodies.json'), 'w', encoding='utf-8'))
        json.dump({'lens': 'owner', 'findings': [
            {'t': 2.9, 'shot': 's02', 'file': 'shots/s02_a.jpg', 'where': 'father, right hand', 'what': 'hands: the hand shows the wrong side, palm for back, thumb outside', 'severity': 'should', 'sure': 'medium'}]},
            open(os.path.join(fd, 'owner.json'), 'w', encoding='utf-8'))
        open(os.path.join(fd, 'world.json'), 'w', encoding='utf-8').write('{not json')
        ns2 = argparse.Namespace(name=name, tag='')
        cmd_merge(ns2)
        md = os.path.join(ddir, 'fresh_eyes.md')
        rows = parse_md(md)
        t('three findings become two groups', len(rows) == 2)
        t('the shared one is first and counted as seen by two', rows and rows[0]['seen'] == 2 and rows[0]['sev'] == 'must')
        t('an unanswered shared finding fails the gate', cmd_check(ns2) == 1)
        txt = open(md, encoding='utf-8').read().replace('verdict: \n', 'verdict: RIGHT\n', 1)
        open(md, 'w', encoding='utf-8', newline='\n').write(txt)
        t('a verdict with no reason fails', cmd_check(ns2) == 1)
        txt = txt.replace('verdict: RIGHT\n', 'verdict: FIXED the hand now shows its back, thumb toward the body\n', 1)
        open(md, 'w', encoding='utf-8', newline='\n').write(txt)
        t('a real verdict passes; a lone nit may stay open', cmd_check(ns2) == 0)
        cmd_merge(ns2)
        t('a second merge keeps the verdict already written', 'FIXED the hand now shows its back' in open(md, encoding='utf-8').read())
        truth = os.path.join(tmp, 'truth.json')
        json.dump([{'t': 2.5, 'keys': ['hand', 'palm|thumb'], 'need': 2, 'note': 'the hand is flipped'},
                   {'t': 4.2, 'keys': ['beard'], 'note': 'the beard from behind is a tuft'}], open(truth, 'w', encoding='utf-8'))
        import io
        import contextlib
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf):
            cmd_score(argparse.Namespace(name=name, tag='', truth=truth))
        t('the score finds one of two known faults', 'RECALL  1 of 2' in buf.getvalue())
        t('two findings far apart in time are not grouped', not same_thing({'t': 1, 'shot': 'a', 'where': 'hand', 'what': 'the hand shows its palm'},
                                                                              {'t': 9, 'shot': 'b', 'where': 'hand', 'what': 'the hand shows its palm'}))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
        shutil.rmtree(out, ignore_errors=True)
        shutil.rmtree(ddir, ignore_errors=True)
    print(f'review_pack.py self-test: {ok} passed, {len(bad)} failed')
    for b in bad:
        print('  FAILED:', b)
    return 1 if bad else 0


def main():
    if '--self-test' in sys.argv:
        sys.exit(self_test())
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    b = sub.add_parser('build')
    b.add_argument('video')
    b.add_argument('--name', required=True)
    b.add_argument('--tag', default='')
    b.add_argument('--probe')
    b.add_argument('--words')
    b.add_argument('--shots', help="a shot list, or 'auto' to find the cuts in the picture (default docs/<video>/shots.json, else auto)")
    for nm in ('merge', 'check'):
        c = sub.add_parser(nm)
        c.add_argument('name')
        c.add_argument('--tag', default='')
    s = sub.add_parser('score')
    s.add_argument('name')
    s.add_argument('--tag', default='')
    s.add_argument('--truth', required=True)
    a = ap.parse_args()
    sys.exit({'build': cmd_build, 'merge': cmd_merge, 'check': cmd_check, 'score': cmd_score}[a.cmd](a))


if __name__ == '__main__':
    main()
