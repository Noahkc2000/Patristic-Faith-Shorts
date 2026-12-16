#!/usr/bin/env python3
"""Clean voice edit (2026-12-16, after the Christmas v1 audio glitches): shorten long pauses ONLY inside measured silence.

Why: tighten_vo.py trusts word timings. When the timings come from local speech-to-text they can be 50-150 ms off, so a cut
can land on a word's tail or a breath -> clipped words, "skips", lines that run together. This tool ignores word timings
for cutting: it finds real silence from the audio energy, keeps a guard of sound-tail after each phrase and before the next
onset, cuts in the middle of the silence with an equal-power crossfade, and NEVER time-stretches.

Usage: python3 tools/voice_edit_clean.py in.mp3 words.json out.wav out_words.json [--cap 0.48] [--keep-after "pagans." 0.62 ...]
       [--replace start end clip.mp3 clip_words.json]   (splice a re-voiced sentence in place of raw [start,end] seconds)
words.json = ElevenLabs alignment words (accurate) — they are only SHIFTED through the edit, never used to place cuts.
"""
import argparse, json, subprocess, numpy as np
SR = 48000
ap = argparse.ArgumentParser()
ap.add_argument('voice'); ap.add_argument('words'); ap.add_argument('out'); ap.add_argument('out_words')
ap.add_argument('--cap', type=float, default=0.48, help='longest pause kept (s); natural ElevenLabs pauses are 0.40-0.60')
ap.add_argument('--floor', type=float, default=-45, help='silence threshold dBFS')
ap.add_argument('--guard', type=float, default=0.10, help='sound tail kept after a phrase / before the next onset (s)')
ap.add_argument('--keep-after', nargs=2, action='append', default=[], metavar=('WORD', 'SECONDS'), help='pause after this word kept at this length')
ap.add_argument('--replace', nargs=4, action='append', default=[], metavar=('START', 'END', 'CLIP', 'CLIPWORDS'))
a = ap.parse_args()

def load(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(b, np.float32).copy()
x = load(a.voice); words = json.load(open(a.words))
# 1) splice re-voiced sentences (each clip trimmed to its own sound, level-matched, set into room tone)
def sound_span(y):
    e = np.sqrt(np.convolve(y ** 2, np.ones(480) / 480, 'same')); db = 20 * np.log10(e + 1e-9)
    idx = np.where(db > a.floor)[0]; return idx[0], idx[-1]
for st, en, clip, cw in a.replace:
    st, en = float(st), float(en); c = load(clip); cwords = json.load(open(cw))
    s0, s1 = sound_span(c); g0 = int(0.02 * SR)
    c = c[max(0, s0 - g0): s1 + g0]; off = max(0, s0 - g0) / SR
    seg = x[int(st * SR): int(en * SR)]; r0, r1 = sound_span(seg)
    rms = lambda y: np.sqrt((y ** 2).mean()); c *= rms(seg[r0:r1]) / rms(c)          # level match to the line it replaces
    lead, tail = r0 / SR, (len(seg) - r1) / SR                                           # keep the original silence around it
    room = seg[:max(1, r0 - g0)]
    pad = lambda n: np.resize(room, n) if len(room) > 10 else np.zeros(n, np.float32)
    new = np.concatenate([pad(int(lead * SR)), c, pad(int(tail * SR))])
    shift = len(new) / SR - (en - st)
    t_in = st + lead
    keep = [w for w in words if w['end'] <= st or w['start'] >= en]
    for w in keep:
        if w['start'] >= en: w['start'] += shift; w['end'] += shift
    ins = [{'word': w['word'], 'start': round(t_in + w['start'] - off, 3), 'end': round(t_in + w['end'] - off, 3)} for w in cwords]
    words = sorted(keep + ins, key=lambda w: w['start'])
    x = np.concatenate([x[:int(st * SR)], new, x[int(en * SR):]])
# 2) measure silences
hop = 240; e = np.array([np.sqrt((x[i:i + 480] ** 2).mean()) for i in range(0, len(x) - 480, hop)]); db = 20 * np.log10(e + 1e-9)
runs, s = [], None
for i, v in enumerate(db < a.floor):
    if v and s is None: s = i
    if not v and s is not None: runs.append((s * hop / SR, i * hop / SR)); s = None
keep_after = {w.lower(): float(v) for w, v in a.keep_after}
cuts = []
for r0, r1 in runs:
    if r0 < 0.3: continue
    prev = [w for w in words if w['end'] <= r1 + 0.05]
    target = a.cap
    if prev and prev[-1]['word'].lower() in keep_after: target = keep_after[prev[-1]['word'].lower()]
    length = r1 - r0
    if length <= target + 0.02: continue
    remove = length - target
    usable = length - 2 * a.guard
    if usable <= 0.03: continue
    remove = min(remove, usable)
    mid = (r0 + r1) / 2; cuts.append((mid - remove / 2, mid + remove / 2))
# 3) apply cuts with 15 ms equal-power crossfades (all inside silence)
fd = int(0.015 * SR); out = []; pos = 0; tl = []; removed = 0.0
for c0, c1 in cuts:
    i0, i1 = int(c0 * SR), int(c1 * SR)
    out.append(x[pos:i0 - fd]); A = x[i0 - fd:i0]; B = x[i1:i1 + fd]; k = np.linspace(0, np.pi / 2, fd)
    out.append(A * np.cos(k) + B * np.sin(k)); pos = i1 + fd; tl.append((c1, c1 - c0))
out.append(x[pos:]); y = np.concatenate(out).astype(np.float32)
def sh(t): return t - sum(d for c, d in tl if c <= t + 1e-6)
for w in words: w['start'] = round(sh(w['start']), 3); w['end'] = round(sh(w['end']), 3)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', a.out], input=y.tobytes(), check=True)
json.dump(words, open(a.out_words, 'w'), indent=1)
print(f'{len(cuts)} pauses shortened, {sum(d for _, d in tl):.2f} s removed, {len(a.replace)} line(s) replaced -> {a.out} ({len(y) / SR:.2f} s)')
