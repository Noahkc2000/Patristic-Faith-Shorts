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
       a row that starts with the failed-check word = under the buttons, the title block, the clock strip or the two top right
                    icons, or cut off by the screen edge, on an iPhone of any size, for 0.3 s or more;
       WARN       = there for less than 0.3 s, or closer than 12 px to a button (20 px to the screen edge), or covered only in the
                    worst case (an iPhone SE with a two-line title and a label row, a tall Android phone).
     Captions in the locked band (62 to 72 % down) are clear on every iPhone.
  3. For the exact check (every kit text, sizes, contrast, faces): python tools/qa_phone.py <video> --probe out/qa/<Comp>_probe.json

Usage: python tools/qa_ui_zone.py video.mp4 [--every 0.3] [--conf 60]
Exit code 1 when a word is covered on every iPhone. Engine: tools/phone/checks.py (ui_zone_scan). Skill: .claude/skills/phone-screen/.
"""
import argparse, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass

ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--every', type=float, default=0.3)
ap.add_argument('--conf', type=float, default=60, help='least confidence of the reader, 0 to 100')
a = ap.parse_args()

if not os.path.exists(a.video):
    print(f'FAIL  the video {a.video} does not exist'); sys.exit(1)
try:
    from phone import checks
except Exception as e:      # numpy, opencv or Pillow missing: say so loudly, do not pass
    print(f'WARN  NOT RUN  UI-zone check: the phone engine could not be loaded ({str(e)[:120]}): python -m pip install numpy opencv-python pillow rapidocr-onnxruntime')
    sys.exit(0)
rep = checks.ui_zone_scan(a.video, every=a.every, min_conf=a.conf / 100.0 if a.conf > 1 else a.conf)
sys.exit(1 if rep.fails else 0)
