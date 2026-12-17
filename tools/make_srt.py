#!/usr/bin/env python3
"""SRT CAPTIONS for the YouTube upload, made from the exact word timings (skill channel-growth, PACKAGING_CHECKLIST.md §3).

Why: the burned-in captions are pictures, so YouTube can't read them. An uploaded caption file (a) gives search the exact
words, (b) gives auto-dubbing a correct starting text instead of its own speech recognition, and (c) serves deaf viewers who
turn burned-in captions… nowhere. It costs one minute per video.

  python3 tools/make_srt.py src/data/NAME_words.json out/NAME.en.srt [--fix "Nissa=Nyssa,Seerul=Cyril"] [--max-words 7]

Cues break at sentence ends and commas, ≤ --max-words words and ≤ 42 characters a line (2 lines at most), each on screen
≥ 0.8 s and never overlapping the next. `--fix` puts back real spellings of names the voice was sent as respellings
(CLAUDE.md: "Nyssa" is sent as "Nissa"). Upload: Studio → the video → Subtitles → English → Upload file → With timing."""
import argparse, json, re, textwrap

ap = argparse.ArgumentParser()
ap.add_argument('words')
ap.add_argument('out')
ap.add_argument('--fix', default='')
ap.add_argument('--max-words', type=int, default=7)
a = ap.parse_args()
fixes = dict(p.split('=', 1) for p in a.fix.split(',') if '=' in p)
W = json.load(open(a.words, encoding='utf-8'))


def fixw(w):
    core = re.sub(r'[^\w\'’-]', '', w)
    return w.replace(core, fixes[core]) if core in fixes else w


cues, cur = [], []
for i, w in enumerate(W):
    cur.append(w)
    txt = w['word']
    nxt = W[i + 1] if i + 1 < len(W) else None
    gap = (nxt['start'] - w['end']) if nxt else 9
    end_sentence = re.search(r'[.!?…]["”’)]*$', txt) is not None
    soft = re.search(r'[,;:—–]$', txt) is not None
    chars = len(' '.join(x['word'] for x in cur))
    if not nxt or end_sentence or gap > 0.6 or len(cur) >= a.max_words or chars > 70 or (soft and len(cur) >= 3):
        cues.append(cur); cur = []


def ts(t):
    t = max(0.0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f'{h:02d}:{m:02d}:{int(s):02d},{int(round((s - int(s)) * 1000)) % 1000:03d}'


lines = []
for k, c in enumerate(cues):
    start = c[0]['start']; end = max(c[-1]['end'], start + 0.8)
    if k + 1 < len(cues):
        end = min(end, cues[k + 1][0]['start'] - 0.01)
    text = '\n'.join(textwrap.wrap(' '.join(fixw(x['word']) for x in c), 42)[:2])
    lines += [str(k + 1), f'{ts(start)} --> {ts(end)}', text, '']
open(a.out, 'w', encoding='utf-8').write('\n'.join(lines))
print(f'{len(cues)} cues → {a.out}')
