#!/usr/bin/env python3
"""FIRST-2-SECONDS CHECK (skill: .claude/skills/swipe-stopper/references/FIRST_2_SECONDS.md, owner 2026-12-10:
"stayed to watch" sat at 55-65 % on the last posts; find everything to add and avoid in the first 2 seconds).

Measures what a viewer actually gets in the moment they decide to stay or swipe (frames 0-60) and prints PASS / WARN / FAIL
with the fix. Works on a finished video, or on a folder/list of stills (frame 0 only).

  python tools/qa_first2s.py final.mp4 [--words src/data/<name>_words.json] [--hook "LINE ONE ON SCREEN"]
  python tools/qa_first2s.py --still out/x_f0.png [--still out/y_f0.png ...]      # frame-0 picture checks only

Checks (thresholds and why: FIRST_2_SECONDS.md §3):
  F1 frame-0 brightness       mean luma of frame 0 (Rec.709, 0-255)       FAIL < 55 · WARN < 75  (dark night frames read as "nothing")
  F2 focal value contrast     luma p95 - p5 of frame 0                    FAIL < 120 · WARN < 150 (washed-out/murky = no grab)
  F3 colourfulness            Hasler-Susstrunk M of frame 0               WARN < 25 (grey/brown/blue wash) · WARN > 110 (noisy)
  F4 subject dominance        saliency mass in the top region             WARN if the salient blob covers < 18 % of the frame
  F5 headline on frame 0      outlined-caption pixels in frame 0 + the --hook text count   FAIL if no caption pixels at frame 0
  F6 readable hook by 0.5 s   the words on screen at 0.5 s (from --words, 1-3 word captions) vs the full hook   WARN if the
                              hook sentence is only shown as fragments (needs the full headline layer)
  F7 motion on frame 0-6      mean abs diff frames 0->6                   FAIL < 1.0 (a still first frame looks like a photo/ad)
  F8 change by 1.0 s          biggest frame-to-frame jump in 0.6-1.4 s     WARN if nothing changes (< 4)
  F9 cut by 2.0-2.8 s         a hard cut/whip in 1.8-3.0 s                 WARN if none
  F10 sound by 0.3 s          RMS of the first 100 ms and of the first 500  FAIL when both are < -40 dBFS (silence), WARN < -30
                              (2026-12-24: the narrator's first word IS the frame-0 sound; it may start at 0.2 s)
  F11 first word              first word start (from --words)              FAIL > 0.3 s · WARN > 0.2 s
  F12 frame-0 = loop target   similarity of the last frame to frame 0      info only (the LoopWhip should make it high)
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np

try:
    import cv2
except ImportError:  # pragma: no cover
    cv2 = None
from PIL import Image

FPS = 30


def luma(rgb):
    r, g, b = rgb[..., 0].astype(np.float32), rgb[..., 1].astype(np.float32), rgb[..., 2].astype(np.float32)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def colourfulness(rgb):
    r, g, b = [rgb[..., i].astype(np.float32) for i in range(3)]
    rg, yb = r - g, 0.5 * (r + g) - b
    return float(np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2))


def caption_pixels(rgb):
    """fraction of the frame that looks like our outlined captions: caption yellow or near-white strokes sitting right
    next to near-black outline pixels (the thick black outline is what separates captions from white clouds/robes)."""
    r, g, b = [rgb[..., i].astype(np.int16) for i in range(3)]
    yellow = (r > 220) & (g > 190) & (b < 120)
    white = (r > 238) & (g > 238) & (b > 238)
    black = (r < 35) & (g < 35) & (b < 35)
    if cv2 is not None:
        near_black = cv2.dilate(black.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
    else:
        near_black = black
    fill = (yellow | white) & near_black
    return float(fill.mean())


def subject_share(rgb):
    """share of the frame covered by the most salient blob (spectral-residual saliency). Rough, but separates a big
    close subject (≥ 25-60 %) from a small figure in a wide (< 15 %)."""
    if cv2 is None or not hasattr(cv2, 'saliency'):
        return None
    small = cv2.resize(rgb, (270, 480))
    sal = cv2.saliency.StaticSaliencyFineGrained_create()
    ok, m = sal.computeSaliency(cv2.cvtColor(small, cv2.COLOR_RGB2BGR))
    if not ok:
        return None
    m = cv2.GaussianBlur((m * 255).astype(np.uint8) if m.max() <= 1 else m.astype(np.uint8), (21, 21), 0)
    t = np.percentile(m, 70)
    mask = (m >= t).astype(np.uint8)
    n, lab, stats, _ = cv2.connectedComponentsWithStats(mask)
    if n <= 1:
        return 0.0
    big = stats[1:, cv2.CC_STAT_AREA].max()
    # use the bounding box of the biggest blob (a subject's silhouette, not just its edges)
    i = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    w, h = stats[i, cv2.CC_STAT_WIDTH], stats[i, cv2.CC_STAT_HEIGHT]
    return float(min(1.0, (w * h) / (270 * 480)))


def frame_checks(rgb, out, tag=''):
    y = luma(rgb)
    mean, p5, p95 = float(y.mean()), float(np.percentile(y, 5)), float(np.percentile(y, 95))
    col = colourfulness(rgb)
    cap = caption_pixels(rgb)
    sub = subject_share(rgb)
    out.append(('F1', 'frame-0 brightness', f'{mean:.0f}', 'FAIL' if mean < 55 else 'WARN' if mean < 75 else 'PASS',
                'brighten frame 0: a lit subject on a mid-value set (night shots: a bright key/lamp on the face, never murk)'))
    out.append(('F2', 'value range p5-p95', f'{p95 - p5:.0f}', 'FAIL' if p95 - p5 < 120 else 'WARN' if p95 - p5 < 150 else 'PASS',
                'push the focal subject to the lightest value and darken the edges (squint test)'))
    out.append(('F3', 'colourfulness', f'{col:.0f}', 'WARN' if col < 25 or col > 110 else 'PASS',
                'one vivid focal colour (robe, fire, gold) against a muted set; avoid all-brown/all-blue/all-grey frames'))
    if sub is not None:
        out.append(('F4', 'subject share (salient blob)', f'{sub * 100:.0f} %', 'WARN' if sub < 0.18 else 'PASS',
                    'frame closer: the subject (face/hands/object) should own 25-60 % of the frame on frame 0'))
    out.append(('F5', 'headline pixels on frame 0', f'{cap * 100:.2f} %', 'FAIL' if cap < 0.002 else 'PASS',
                'put the WHOLE hook (3-7 words) on screen from frame 0 as a headline layer, not word-by-word captions'))
    return out


def read_frames(path, n=None):
    if cv2 is None:
        sys.exit('needs opencv-python')
    cap = cv2.VideoCapture(path)
    frames = []
    i = 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        frames.append(cv2.cvtColor(f, cv2.COLOR_BGR2RGB))
        i += 1
        if n is not None and i >= n:
            break
    return frames


def last_frame(path):
    cap = cv2.VideoCapture(path)
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, total - 1))
    ok, f = cap.read()
    return cv2.cvtColor(f, cv2.COLOR_BGR2RGB) if ok else None


def first_rms_db(path, ms=100):
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, 'a.wav')
        r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', path, '-t', '1.0', '-ac', '1', '-ar', '48000', wav])
        if r.returncode or not os.path.exists(wav):
            return None, None
        import soundfile as sf
        a, sr = sf.read(wav)
        if len(a) == 0:
            return None, None
        def db(x):
            return 20 * np.log10(max(1e-9, float(np.sqrt(np.mean(x ** 2)))))
        return db(a[: int(sr * ms / 1000)]), db(a[: int(sr * 0.5)])


def load_words(p):
    w = json.load(open(p))
    if isinstance(w, dict):
        w = w.get('words', w.get('segments', []))
    return [(x.get('word') or x.get('text') or '').strip(), float(x['start']), float(x['end'])] if False else \
        [((x.get('word') or x.get('text') or '').strip(), float(x['start']), float(x['end'])) for x in w]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video', nargs='?')
    ap.add_argument('--still', action='append', default=[])
    ap.add_argument('--words')
    ap.add_argument('--hook', help='the headline text you put on screen at frame 0 (to check its length)')
    ap.add_argument('--plan', help='Christian channel: docs/<name>/hook_plan.json -> also print the 0-7 s HOOK SCORECARD '
                    '(tools/hook_scorecard.py; opt-in, the default output is unchanged)')
    a = ap.parse_args()
    # 2026-12-21: with a hook plan that names its on-screen QUESTION (docs/<video>/hook_plan.json "question"), that question
    # is the frame-0 headline: F6 / F6b are judged on it without --hook (the default output without a plan is unchanged).
    if a.plan and not a.hook and os.path.exists(a.plan):
        try:
            a.hook = (json.load(open(a.plan, encoding='utf-8')).get('question') or '').strip() or None
        except (ValueError, OSError):
            pass

    rows = []
    if a.still:
        for s in a.still:
            rgb = np.array(Image.open(s).convert('RGB'))
            r = frame_checks(rgb, [])
            print(f'\n== {os.path.basename(s)} (frame-0 picture checks)')
            for c in r:
                print(f'  {c[0]:<4} {c[3]:<4} {c[1]:<28} {c[2]:>9}   {"" if c[3] == "PASS" else "→ " + c[4]}')
        return

    if not a.video:
        ap.error('give a video or --still')
    frames = read_frames(a.video, n=FPS * 3 + 1)
    f0 = frames[0]
    frame_checks(f0, rows)
    # F6 readable hook by 0.5 s
    if a.words:
        words = load_words(a.words)
        line1 = []
        for w, s, e in words:
            line1.append(w)
            if w.endswith(('.', '?', '!')):
                break
        on_at_half = [w for w, s, e in words if s <= 0.5 + 0.35 and e >= 0.5 - 0.6][:3]
        full_shown = a.hook is not None and len(a.hook.split()) >= 3
        rows.append(('F6', 'hook readable as a whole by 0.5 s', 'headline' if full_shown else ' '.join(on_at_half) or '-',
                     'PASS' if full_shown else 'WARN',
                     f'line 1 is "{" ".join(line1)}" — show it (or its 3-7 word core) as ONE headline from frame 0; word captions alone '
                     'show fragments while the viewer decides'))
        first = words[0][1] if words else 99
        rows.append(('F11', 'first word starts', f'{first:.2f} s', 'FAIL' if first > 0.3 else 'WARN' if first > 0.2 else 'PASS',
                     'trim the VO head so the first word lands ≤ 0.2 s'))
    if a.hook:
        n = len(a.hook.split())
        rows.append(('F6b', 'headline length', f'{n} words', 'PASS' if 3 <= n <= 7 else 'WARN',
                     'headline 3-7 words (readable in ~1 s at 3-4 words/s)'))
    # motion
    g = [cv2.cvtColor(f, cv2.COLOR_RGB2GRAY).astype(np.float32) for f in frames]
    m06 = float(np.abs(g[min(6, len(g) - 1)] - g[0]).mean())
    rows.append(('F7', 'motion frames 0->6', f'{m06:.1f}', 'FAIL' if m06 < 1.0 else 'WARN' if m06 < 2.0 else 'PASS',
                 'frame 0 must already move: a push-in (looming) + an action already happening'))
    diffs = [float(np.abs(g[i] - g[i - 1]).mean()) for i in range(1, len(g))]
    w1 = diffs[int(0.6 * FPS):int(1.4 * FPS)]
    rows.append(('F8', 'change at ~1.0 s (max step)', f'{max(w1) if w1 else 0:.1f}', 'WARN' if not w1 or max(w1) < 4 else 'PASS',
                 'land a visible change at ~1.0 s (punch-in, prop lands, head snaps, light flares, second text line)'))
    w2 = diffs[int(1.8 * FPS):int(3.0 * FPS)]
    cut = max(w2) if w2 else 0
    rows.append(('F9', 'cut/whip in 1.8-3.0 s', f'{cut:.1f}', 'WARN' if cut < 18 else 'PASS', 'cut to a new angle between 2.0 and 2.8 s'))
    d100, d500 = first_rms_db(a.video)
    if d100 is not None:
        best = max(d100, d500) if d500 is not None else d100   # 2026-12-24: a voice that starts at 0.2 s is the frame-0 sound
        rows.append(('F10', 'sound by 0.3 s', f'{d100:.0f} dBFS in the first 100 ms, {best:.0f} at best in the first 500', 'FAIL' if best < -40 else 'WARN' if best < -30 else 'PASS',
                     "the narrator's first word is the frame-0 sound (by 0.2 s, 0.3 at most); Christian channel: nothing else under the hook sentence"))
    lf = last_frame(a.video)
    if lf is not None:
        sim = 1 - float(np.abs(cv2.cvtColor(lf, cv2.COLOR_RGB2GRAY).astype(np.float32) - g[0]).mean()) / 255
        rows.append(('F12', 'last frame ≈ frame 0 (loop)', f'{sim:.2f}', 'INFO', ''))

    if a.plan and a.words:
        # 2026-12-16 (Christian channel, --plan): the 0-7 s HOOK SCORECARD is the verdict. The headline (F5) and the frame-0
        # light (F1/F2) become advice: Joseph (70.3 % stayed) had no headline and a dim frame 0; Forgive v7 (50 %) had a
        # headline and a brighter frame. Without --plan nothing changes.
        rows = [(c[0], c[1], c[2], 'WARN' if c[3] == 'FAIL' and c[0] in ('F1', 'F2', 'F5') else c[3], c[4]) for c in rows]
    print(f'\nFIRST-2-SECONDS CHECK — {a.video}')
    fails = 0
    for c in rows:
        fails += c[3] == 'FAIL'
        print(f'  {c[0]:<4} {c[3]:<4} {c[1]:<32} {c[2]:>12}   {"" if c[3] in ("PASS", "INFO") else "→ " + c[4]}')
    warns = sum(c[3] == 'WARN' for c in rows)
    print(f'\n  {"FAIL" if fails else "WARN" if warns else "PASS"} — {fails} fail, {warns} warn')
    if a.plan and a.words:
        # 2026-12-16: the 0-7 s score is the Christian channel's verdict. F5 (no headline) is demoted to advice there:
        # Joseph (70.3 % stayed) had no headline; Forgive v7 (50 %) had one.
        hs = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hook_scorecard.py'),
                             '--video', a.video, '--words', a.words, '--plan', a.plan])
        fails += hs.returncode != 0          # hook score < 70 = rewrite the hook
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
