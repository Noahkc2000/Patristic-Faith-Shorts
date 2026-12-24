#!/usr/bin/env python3
"""Find the WORDS in a finished frame. Engine: RapidOCR (pip install rapidocr-onnxruntime; its models are inside the
package, nothing is fetched when it runs). If it is missing, tesseract is tried. If neither is there the caller is told
so and must print NOT RUN (never PASS): the old UI-zone check printed SKIP and was shown as PASS for weeks."""
import shutil, subprocess, tempfile, os
import numpy as np

_engine = None
def engine_name():
    global _engine
    if _engine is not None: return _engine[0]
    try:
        from rapidocr_onnxruntime import RapidOCR
        _engine = ('rapidocr', RapidOCR()); return 'rapidocr'
    except Exception:
        pass
    if shutil.which('tesseract'):
        _engine = ('tesseract', None); return 'tesseract'
    _engine = (None, None); return None

HOW_TO = 'no text reader is installed: run  python -m pip install rapidocr-onnxruntime'

def read(rgb, min_conf=0.5):
    """[(text, confidence 0-1, (x, y, w, h))] for one RGB picture, or None when no engine is installed."""
    name = engine_name()
    if name is None: return None
    if name == 'rapidocr':
        res, _ = _engine[1](np.ascontiguousarray(rgb[..., ::-1]))   # it wants BGR
        out = []
        for box, text, conf in (res or []):
            xs = [p[0] for p in box]; ys = [p[1] for p in box]; conf = float(conf)
            if conf >= min_conf and text.strip():
                out.append((text.strip(), conf, (float(min(xs)), float(min(ys)), float(max(xs) - min(xs)), float(max(ys) - min(ys)))))
        return out
    from PIL import Image
    with tempfile.TemporaryDirectory() as td:
        p = os.path.join(td, 'f.png'); Image.fromarray(rgb).save(p)
        tsv = subprocess.run(['tesseract', p, '-', '--psm', '11', 'tsv'], capture_output=True, text=True).stdout
    out = []
    for line in tsv.splitlines()[1:]:
        c = line.split('\t')
        if len(c) < 12 or not c[11].strip(): continue
        try: conf = float(c[10]) / 100
        except ValueError: continue
        if conf >= max(min_conf, 0.6) and len(c[11].strip()) >= 2 and c[11].strip().isalpha():
            out.append((c[11].strip(), conf, (float(c[6]), float(c[7]), float(c[8]), float(c[9]))))
    return out

def squash(s):
    """Letters and digits only, upper case: 'A SECOND BAG' and 'ASECOND BAG' are the same words."""
    return ''.join(ch for ch in s.upper() if ch.isalnum())

def same_words(a, b):
    """Share of a's letters found, in order, in b (0-1). Used to ask 'can the words still be read after YouTube?'."""
    a, b = squash(a), squash(b)
    if not a: return 1.0
    import difflib
    return sum(m.size for m in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks()) / len(a)
