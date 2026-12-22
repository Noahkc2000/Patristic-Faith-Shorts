#!/usr/bin/env python3
"""TEXT SIZE AND PLACE CHECK (Ultra T25): can every word in the picture be read on a phone, and is it in a safe place?

  python tools/qa_text_size.py out/qa/<Comp>_probe.json [--say] [--every-frame]
  python tools/qa_text_size.py draft.mp4                 (fallback: reads the words with OCR, sizes and zones only)

The first form is exact. It reads what the probe measured in the FINISHED picture
(GL=angle node tools/probe_scene.mjs <Comp> --every 3): every text element of the words kit reports its job, its box
and its cap height, and every rig reports where its head is. Checks:

  SIZE     cap height at rest at or above the smallest for the text's job (caption 60, headline 54, key word 60,
           verse 34, label 30, reference 26, note 22 px of the 1080 x 1920 frame)                          FAIL
  SAFE     the whole text inside the frame, below the top 8 %, above the bottom 22 %, left of the buttons    FAIL
  FACE     no text on a face (a rig's head, lower two thirds), for 0.2 s or more                             FAIL
  TWO      at most two fresh things to read besides the caption, for 0.3 s or more                           FAIL
  TIME     a text is on screen long enough to be read once (0.4 s + 0.2 s a word)                            WARN
  QUIET    a reference or note is the only thing allowed under 30 px; everything else must not hide there    (in SIZE)

Exit code 1 on a FAIL. Numbers and their basis: src/engine/words/WordsStd.ts."""
import json, os, shutil, subprocess, sys, tempfile
from collections import defaultdict

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass

MIN_CAP = {'caption': 60, 'headline': 54, 'key': 60, 'verse': 34, 'label': 30, 'ref': 26, 'note': 22}
W, H = 1080, 1920
SAFE = dict(left=44, top=0.08 * H, right=0.85 * W, bottom=0.78 * H, buttons_from=0.45 * H, right_above=W - 44)

def safe(b):
    x, y, w, h = b
    if x < -1 or y < -1 or x + w > W + 1 or y + h > H + 1: return 'cut off by the edge of the frame'
    if x < SAFE['left'] - 2: return 'too close to the left edge'
    if y < SAFE['top'] - 2: return 'under the top bar (top 8 %)'
    if y + h > SAFE['bottom'] + 2: return 'under the title and channel name (bottom 22 %)'
    right = SAFE['right'] if y + h > SAFE['buttons_from'] else SAFE['right_above']
    if x + w > right + 2: return 'under the buttons (right 15 %)' if y + h > SAFE['buttons_from'] else 'too close to the right edge'
    return None

def inter(a, b):
    return max(0, min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])) * max(0, min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1]))

def tight(b):  # the letters themselves: a text box is taller than its capitals
    x, y, w, h = b
    return (x, y + 0.18 * h, w, 0.64 * h)

def run_probe(path, say):
    d = json.load(open(path, encoding='utf-8'))
    texts, fps, every = d.get('texts') or {}, d.get('fps', 30), d.get('every', 1)
    if not texts:
        print('SKIP  text check: the probe file has no text reports (the composition uses no words-kit component, or it was probed before the kit existed)')
        return 0
    step = every / fps
    life = defaultdict(list)          # (role, group, text) -> [(frame, box, cap, live)]
    faces = {}                        # frame -> [box]
    for f, recs in (d.get('frames') or {}).items():
        for r in recs:
            if r.get('part') != 'head' or r.get('op', 1) < 0.5 or (r.get('info') or {}).get('back'): continue
            s = r['scr']; c, rr, t, b = s['c'], s['r'], s['t'], s['b']
            rad = abs(rr[0] - c[0]) + abs(rr[1] - c[1]); top, bot = min(t[1], b[1]), max(t[1], b[1]); hh = bot - top
            vw = (d.get('viewport') or [W, H])[0] or W; k = W / vw
            faces.setdefault(f, []).append(((c[0] - rad * 0.7) * k, (top + hh * 0.34) * k, rad * 1.4 * k, hh * 0.62 * k))
    busy = defaultdict(set)           # frame -> live groups besides caption / note
    for f, rep in texts.items():
        k = W / (rep.get('vw') or W)
        for it in rep['items']:
            box = [v * k for v in it['box']]; cap = it['cap'] * k; role = it['role']; g = it.get('g') or (role + ':' + it['text'])
            life[(role, g, it['text'])].append((int(f), box, cap, it.get('live', 1)))
            if role not in ('caption', 'note') and it.get('live', 1) and it.get('op', 1) > 0.3: busy[int(f)].add(g)
    fails, warns, n_items = [], [], 0
    def t_of(f): return f'{int(f) / fps:.2f} s'
    # A GROUP whose text changes in place (a counter that rolls x1 ... x6, a 1-2-3 count: several texts that share one `g`) is
    # ONE thing to read: the eye follows the count, it does not read each number afresh. Its time on screen is the whole
    # group's, judged once (2026-12-21; before, every step of a counter was called too short to read).
    gspan, gdone = {}, set()
    for (role, g, text), seen in life.items():
        fs_ = [x[0] for x in seen]; a = gspan.get((role, g))
        gspan[(role, g)] = (min(fs_ + ([a[0]] if a else [])), max(fs_ + ([a[1]] if a else [])), (a[2] if a else 0) + 1, max(len(text.split()), a[3] if a else 0))
    for (role, g, text), seen in sorted(life.items(), key=lambda kv: kv[1][0][0]):
        n_items += 1
        seen.sort(); caps = sorted(x[2] for x in seen); cap = caps[len(caps) // 2]      # the size at REST: a word that slams in is bigger for a few frames
        rest = [x for x in seen if abs(x[2] - cap) <= 0.03 * cap] or seen
        name = f'{role} "{text}" at {t_of(seen[0][0])}'
        if cap < MIN_CAP.get(role, 30) - 0.5: fails.append(f'SIZE  {name}: cap height {cap:.0f} px, the smallest for a {role} is {MIN_CAP.get(role, 30)}')
        bad = defaultdict(int)
        for f, box, _, _ in rest:
            why = safe(tight(box) if role != 'caption' else box)
            if why: bad[why] += 1
        for why, n in bad.items():
            if n * step >= 0.1 or n == len(rest): fails.append(f'SAFE  {name}: {why} ({n} of {len(rest)} frames looked at)')
        onface = 0
        for f, box, _, _ in seen:
            tb = tight(box); ta = max(1, tb[2] * tb[3])
            for fb in faces.get(str(f), []):
                ov = inter(tb, fb)
                if ov > 0.14 * fb[2] * fb[3] or ov > 0.3 * ta: onface += 1; break
        if onface * step >= 0.2: fails.append(f'FACE  {name}: on a face for {onface * step:.1f} s')
        elif onface: warns.append(f'FACE  {name}: touches a face in {onface} frame(s)')
        if role not in ('caption', 'verse'):
            dur = (seen[-1][0] - seen[0][0]) / fps + step; need = 0.4 + 0.2 * len(text.split())
            gs = gspan[(role, g)]
            if gs[2] > 1:                                             # a group that changes in place: judged once, on its whole span
                if (role, g) in gdone: continue
                gdone.add((role, g)); dur = (gs[1] - gs[0]) / fps + step; need = 0.4 + 0.2 * gs[3]; name = f'{role} group "{g}" ({gs[2]} texts) at {t_of(gs[0])}'
            if dur + 1e-6 < need and seen[-1][0] < max(int(x) for x in texts) - every: warns.append(f'TIME  {name}: on screen {dur:.1f} s, a first read needs {need:.1f} s')
    run, worst = 0, None
    for f in sorted(busy):
        if len(busy[f]) > 2:
            run += 1
            if worst is None or len(busy[f]) > worst[1]: worst = (f, len(busy[f]), sorted(busy[f]))
        else:
            if run * step >= 0.3 and worst: fails.append(f'TWO   {worst[1]} fresh things to read at {t_of(worst[0])} for {run * step:.1f} s: {", ".join(x.split(":", 1)[-1][:22] for x in worst[2])}')
            run, worst = 0, None
    if run * step >= 0.3 and worst: fails.append(f'TWO   {worst[1]} fresh things to read at {t_of(worst[0])} for {run * step:.1f} s: {", ".join(x.split(":", 1)[-1][:22] for x in worst[2])}')
    if say:
        for (role, g, text), seen in sorted(life.items(), key=lambda kv: kv[1][0][0]):
            caps = sorted(x[2] for x in seen); cap = caps[len(caps) // 2]; mm = cap * 65 / 1080
            print(f'  {role:8s} cap {cap:5.0f} px = {mm:4.1f} mm on a phone   {t_of(seen[0][0])}-{t_of(seen[-1][0])}   {text}')
    for x in fails: print('FAIL  ' + x)
    for x in warns: print('WARN  ' + x)
    print(f'TEXT SIZE: {"FAIL" if fails else "PASS"}  {n_items} texts in {len(texts)} frames, {len(fails)} fail, {len(warns)} warn')
    return 1 if fails else 0

def run_ocr(video):
    if not shutil.which('tesseract'):
        print('SKIP  text check on a video file needs the tesseract program; probe the composition instead for the exact check')
        return 0
    tmp = tempfile.mkdtemp(prefix='txtsize_')
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', video, '-vf', 'fps=2,scale=1080:-2', f'{tmp}/f%05d.png'], check=True)
    fails, n = [], 0
    for i, fn in enumerate(sorted(os.listdir(tmp))):
        r = subprocess.run(['tesseract', f'{tmp}/{fn}', 'stdout', '--psm', '11', 'tsv'], capture_output=True, text=True)
        for line in r.stdout.splitlines()[1:]:
            c = line.split('\t')
            if len(c) < 12 or not c[11].strip() or float(c[10]) < 70 or len(c[11].strip()) < 3: continue
            x, y, w, h = map(float, c[6:10]); n += 1; word = c[11].strip()
            cap = h if word.isupper() else h * 0.75
            if cap < 22: fails.append(f'SIZE  "{word}" at {i / 2:.1f} s: about {cap:.0f} px tall')
            why = safe((x, y, w, h))
            if why and not (0.62 * H <= y <= 0.74 * H): fails.append(f'SAFE  "{word}" at {i / 2:.1f} s: {why}')
    shutil.rmtree(tmp, ignore_errors=True)
    for x in sorted(set(fails))[:40]: print('WARN  ' + x)
    print(f'TEXT SIZE (OCR, approximate): {n} words read, {len(set(fails))} to look at. For the exact check probe the composition.')
    return 0

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: print(__doc__); sys.exit(2)
    sys.exit(run_ocr(args[0]) if args[0].lower().endswith(('.mp4', '.mov', '.webm')) else run_probe(args[0], '--say' in sys.argv))
