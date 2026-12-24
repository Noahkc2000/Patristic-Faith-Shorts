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

  PHONE    (2026-12-24, phone truth) the same text against the TRUE cover shapes of the Shorts player on an iPhone
           (tools/phone/geometry.py): the two top right icons, the real button column, the side strips that tall phones
           cut off. A text that the old SAFE zones pass and the true shapes cover is a WARN row, and becomes a failed
           row with PHONE_STRICT=1 (to be switched on when the words standard takes the new numbers).              WARN
           Sizes are also given in millimetres on a 6.1 inch iPhone and on an iPhone SE, and a text that passes the
           kit's floor but is under the reading floor at 36 cm, or on an SE, is named once per kind of text.        WARN

Exit code 1 on a FAIL. Numbers and their basis: src/engine/words/WordsStd.ts; the phone numbers: .claude/skills/phone-screen/."""
import json, os, shutil, subprocess, sys, tempfile
from collections import defaultdict
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    from phone import geometry as PG, checks as PC, ocr as POCR      # needs numpy and opencv; the kit's own checks below do not
except Exception:
    PG = PC = POCR = None
PHONE_STRICT = os.environ.get('PHONE_STRICT') == '1'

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
    fails, warns, n_items = [], [], 0; soft = defaultdict(list)
    def t_of(f): return f'{int(f) / fps:.2f} s'
    chunk_at = {int(f): ' '.join(it['text'] for it in rep['items'] if it['role'] == 'caption') for f, rep in texts.items()}
    def stretches(role, seen):
        """Each time a text is on screen: sightings that follow one another. A caption word belongs to its caption."""
        out, cur = [], []
        for x in seen:
            if cur and (x[0] - cur[-1][0] > 2 * every + 0.5 or (role == 'caption' and chunk_at.get(x[0]) != chunk_at.get(cur[-1][0]))): out.append(cur); cur = []
            cur.append(x)
        if cur: out.append(cur)
        return out
    # A GROUP whose text changes in place (a counter that rolls x1 ... x6, a 1-2-3 count: several texts that share one `g`) is
    # ONE thing to read: the eye follows the count, it does not read each number afresh. Its time on screen is the whole
    # group's, judged once (2026-12-21; before, every step of a counter was called too short to read).
    gspan, gdone = {}, set()
    for (role, g, text), seen in life.items():
        fs_ = [x[0] for x in seen]; a = gspan.get((role, g))
        gspan[(role, g)] = (min(fs_ + ([a[0]] if a else [])), max(fs_ + ([a[1]] if a else [])), (a[2] if a else 0) + 1, max(len(text.split()), a[3] if a else 0))
    for (role, g, text), seen in sorted(life.items(), key=lambda kv: kv[1][0][0]):
        n_items += 1
        seen.sort(); caps = sorted(x[2] for x in seen); cap = caps[len(caps) // 2]      # the commonest size of this text in the whole video (for the lists below)
        name = f'{role} "{text}" at {t_of(seen[0][0])}'
        # SIZE, SAFE and PHONE are judged for EVERY time the text is on screen (2026-12-24). Before, a word was judged once
        # for the whole video at its commonest size, so the one caption in which "TO" ran past the buttons was thrown away
        # with the pop frames (Nicholas v5, 23.6 s: "KNOW WHO TO", right end x 925).
        for part in stretches(role, seen):
            pc = sorted(x[2] for x in part); pcap = pc[-1] if role == 'caption' else pc[len(pc) // 2]     # at REST: a caption pops in from 0.9, a key word slams in bigger
            rest = [x for x in part if abs(x[2] - pcap) <= 0.03 * pcap] or part
            pname = f'{role} "{text}" at {t_of(part[0][0])}'
            if pcap < MIN_CAP.get(role, 30) - 0.5: fails.append(f'SIZE  {pname}: cap height {pcap:.0f} px, the smallest for a {role} is {MIN_CAP.get(role, 30)}')
            bad = defaultdict(int)
            for f, box, _, _ in rest:
                why = safe(tight(box) if role != 'caption' else box)
                if why: bad[why] += 1
            old_bad = False
            for why, n in bad.items():
                if n * step >= 0.1 or n == len(rest): fails.append(f'SAFE  {pname}: {why} ({n} of {len(rest)} frames looked at)'); old_bad = True
            if PC and not old_bad and role not in ('ref', 'note'):   # the true phone shapes: only what the old zones let through (the kit reports the box of the whole LINE for a reference or a note, so those two are judged on the picture by tools/qa_phone.py)
                deep, dmax = defaultdict(int), {}
                for f, box, _, _ in rest:
                    for nm, d, _sh in PC.zone_hits(tight(box) if role != 'caption' else box, 'iphones'):
                        if d >= PC.lose_px(pcap): deep[nm] += 1; dmax[nm] = max(dmax.get(nm, 0), d)
                for nm, n in deep.items():
                    if n * step >= 0.3 or n == len(rest):
                        (fails if PHONE_STRICT else warns).append(f'PHONE {pname}: {"cut off by " if "edge of the screen" in nm else "under "}{nm} on an iPhone for {n * step:.1f} s ({dmax[nm]:.0f} px inside); the old zones do not cover this (python tools/phone_view.py --diagram)')
        if PC and MIN_CAP.get(role, 30) - 0.5 <= cap < PC.cap_floor(role)[1] - 0.5: soft[role].append((cap, text, seen[0][0]))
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
    for role, lst in soft.items():
        cap, text, f0 = min(lst); lo, ok, am = PC.cap_floor(role)
        warns.append(f'PHONE {len(lst)} {role} text(s) pass the kit floor ({MIN_CAP.get(role, 30)} px) but are under {ok:.0f} px, where a {role} reaches {am:.0f} minutes of arc at 36 cm on a 6.1 inch iPhone and at 30 cm on an iPhone SE (smallest: "{text[:30]}" at {t_of(f0)}, {cap:.0f} px)')
    if say:
        for (role, g, text), seen in sorted(life.items(), key=lambda kv: kv[1][0][0]):
            caps = sorted(x[2] for x in seen); cap = caps[len(caps) // 2]
            mm = f'{cap * PG.mm_per_px("di61"):4.1f} mm on a 6.1 inch iPhone ({PG.arcmin(cap, "di61", 30):.0f} arcmin at 30 cm), {cap * PG.mm_per_px("se"):4.1f} mm on an SE' if PG else f'{cap * 65 / 1080:4.1f} mm on a phone'
            print(f'  {role:8s} cap {cap:5.0f} px = {mm}   {t_of(seen[0][0])}-{t_of(seen[-1][0])}   {text}')
    for x in fails: print('FAIL  ' + x)
    for x in warns: print('WARN  ' + x)
    print(f'TEXT SIZE: {"FAIL" if fails else "PASS"}  {n_items} texts in {len(texts)} frames, {len(fails)} fail, {len(warns)} warn')
    return 1 if fails else 0

def run_ocr(video):
    """No probe file: read the words off the picture (places are true, sizes are estimates). Warnings only."""
    if not (PC and POCR.engine_name()):
        print('WARN  NOT RUN  text check on a video file: no reader is installed (python -m pip install rapidocr-onnxruntime). Probe the composition instead for the exact check')
        return 0
    soften = lambda line: print(('WARN  ' + line[6:]) if line.startswith('FAIL  ') else line, flush=True)
    rep = PC.ui_zone_scan(video, say=soften); rep.say = soften; PC.size_eval(rep.apps, rep)
    print(f'TEXT SIZE (read off the picture, approximate): {len(rep.apps)} lines of words, {len(rep.fails) + len(rep.warns)} to look at. For the exact check probe the composition.')
    return 0

if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: print(__doc__); sys.exit(2)
    sys.exit(run_ocr(args[0]) if args[0].lower().endswith(('.mp4', '.mov', '.webm')) else run_probe(args[0], '--say' in sys.argv))
