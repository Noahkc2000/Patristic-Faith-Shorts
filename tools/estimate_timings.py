"""Write ESTIMATED word timings (no audio) so the video can be built before the real voiceover exists.
Run: python3 tools/estimate_timings.py voiceover/scripts/episode1.txt episode1"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
text = Path(sys.argv[1]).read_text().strip(); name = sys.argv[2]
t = 0.35; words = []
for para in text.split('\n\n'):
    for w in para.split():
        letters = sum(c.isalnum() for c in w)
        dur = 0.11 + 0.058 * letters if letters else 0.05
        words.append({"word": w, "start": round(t, 3), "end": round(t + dur, 3)})
        t += dur + 0.04
        if w[-1] in '.!?:;"…' or w.endswith('."'): t += 0.38
        elif w[-1] in ',—': t += 0.18
    t += 0.3
(ROOT / f'src/data/{name}_words.json').write_text(json.dumps(words, indent=1))
(ROOT / f'src/data/{name}_meta.json').write_text(json.dumps({"hasAudio": False, "estimated": True}))
print(f'{len(words)} words, ~{t:.1f}s (estimated)')
