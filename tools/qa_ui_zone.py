#!/usr/bin/env python3
"""UI-ZONE CHECK: is any readable word sitting where the YouTube Shorts player covers the picture? (both channels)

Owner 2026-12-12 (Forgive v5 to v6): the DEBT tablet, the one prop that told a muted viewer what the hook was about, sat
under the Short's title and channel name. Every other check passed. This check reads the words in the picture every 0.3 s
and names any word that is under the app's furniture. A word seen under a cover in ONE sample is looked at again 0.1 and
0.2 s either side, so the verdict does not hang on where the samples fell.

CHANGED 2026-12-24 (phone truth, top-tier task 1):
  1. It RUNS now. The old version needed the `tesseract` program, which is not on the owner's PC, so it printed SKIP and
     was shown as a pass on every draft. The reader is now RapidOCR (python -m pip install rapidocr-onnxruntime: the models
     are inside the package), tesseract second. With no reader at all it prints "WARN  NOT RUN": a warning, never a pass.
  2. The shapes are the TRUE ones (tools/phone/geometry.py), not "bottom 22 %, right 15 %":
       a row that starts with the failed-check word = half a letter under the buttons, the text block, the clock strip or the two
                    top right icons, or cut off by the screen edge, on a notch or Dynamic Island iPhone of some size (5.4 to 6.9
                    inch), for 0.3 s or more. The row says on WHICH sizes;
       WARN       = there for less than 0.3 s, or closer than 12 px to a button (20 px to the screen edge), or covered only in the
                    worst case (a 16:9 iPhone SE, whose layout nobody has measured; a tall Android phone; one more line of title;
                    one more button; a cast icon; the back arrow at the top left).
     Captions in the locked band (62 to 72 % down) are clear on every iPhone when a line ends at x 870.
  3. For the exact check (every kit text, sizes, contrast, faces): python tools/qa_phone.py <video> --probe out/qa/<Comp>_probe.json

Usage: python tools/qa_ui_zone.py video.mp4 [--every 0.3] [--conf 60]
       python tools/qa_ui_zone.py --self-test      (two made-up clips: the clean one must pass, the planted words must be named)
Exit code 1 when half a letter of a word is covered on an iPhone. Engine: tools/phone/checks.py (ui_zone_scan). Skill: .claude/skills/phone-screen/.
"""
import argparse, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass


def self_test():
    res = []
    def chk(name, cond, detail=''):
        res.append(bool(cond)); print(('PASS  ' if cond else 'FAIL  ') + name + (f'   [{str(detail)[:400]}]' if not cond else ''), flush=True)
    from phone import checks, ocr, media
    import qa_phone
    quiet = lambda *a, **k: None
    z = checks.zone_hits((740, 1282, 340, 47)); chk('shapes: a label at x 740 to 1080, y 1282 is under the button column by more than half a letter', z and z[0][0] == 'the button column' and z[0][1] >= checks.lose_px(30), z)
    chk('shapes: the caption band (x 90 to 870, y 1190 to 1286) is clear on every iPhone', checks.zone_hits((90, 1190, 780, 96)) == [])
    d = media.out_dir('selftest_ui_zone'); good, _ = qa_phone.synth(os.path.join(d, 'good.mp4'), 'good'); bad, _ = qa_phone.synth(os.path.join(d, 'bad.mp4'), 'bad')
    if ocr.engine_name():
        r = checks.ui_zone_scan(good, say=quiet); chk('clean clip: no failed row', not r.fails, [x['msg'][:120] for x in r.fails])
        r = checks.ui_zone_scan(bad, say=quiet); got = [x['msg'][:160] for x in r.fails]
        chk('clip with planted words: the label under the button column is a failed row that names the iPhone sizes', r.has('COVER', 'the button column', 'lost on', level='FAIL'), got)
        chk('clip with planted words: the label under the two top right icons is a failed row', r.has('COVER', 'the search and menu icons', level='FAIL'), got)
        chk('clip with planted words: the label under the channel name and title is a failed row', r.has('COVER', 'the channel name and title', level='FAIL'), got)
        chk('clip with planted words: the word at the very edge is a failed row (cut off by the screen)', r.has('COVER', 'cut off by the left edge of the screen', level='FAIL'), got)
        chk('clip with planted words: the good caption in it is not blamed', not any('SECOND' in x['msg'] or 'ABOUT AD' in x['msg'] for x in r.fails), got)
    else:
        print('WARN  NOT RUN  six self-checks that need the machine reader: none is installed. ' + ocr.HOW_TO, flush=True)
    real = ocr.engine_name; ocr.engine_name = lambda: None
    try:
        r = checks.ui_zone_scan(bad, say=quiet); chk('with no reader the check says NOT RUN as a warning, never a quiet pass', r.has('NOT RUN', level='WARN') and not r.fails)
    finally: ocr.engine_name = real
    print(f'RESULT {sum(res)} of {len(res)} checks pass'); return 0 if all(res) else 1


if '--self-test' in sys.argv:
    sys.exit(self_test())
ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--every', type=float, default=0.3)
ap.add_argument('--conf', type=float, default=60, help='least confidence of the reader, 0 to 100')
ap.add_argument('--prints', default=None, help='docs/<video>/phone_prints.json: old prints shown as proof, whose words are pictures (2026-12-29)')
a = ap.parse_args()

if not os.path.exists(a.video):
    print(f'FAIL  the video {a.video} does not exist'); sys.exit(1)
try:
    from phone import checks
except Exception as e:      # numpy, opencv or Pillow missing: say so loudly, do not pass
    print(f'WARN  NOT RUN  UI-zone check: the phone engine could not be loaded ({str(e)[:120]}): python -m pip install numpy opencv-python pillow rapidocr-onnxruntime')
    sys.exit(0)
prints = None
if a.prints and os.path.exists(a.prints):
    import json
    prints = json.load(open(a.prints, encoding='utf-8'))
rep = checks.ui_zone_scan(a.video, every=a.every, min_conf=a.conf / 100.0 if a.conf > 1 else a.conf, prints=prints)
sys.exit(1 if rep.fails else 0)
