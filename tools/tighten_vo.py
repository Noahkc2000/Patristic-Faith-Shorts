#!/usr/bin/env python3
"""Cut DEAD AIR out of a voiceover (owner 2026-12-05: "cut dead air or slow setups … keep the pace moving").
Every pause between words longer than --max (default 0.40 s) is shortened to --max by removing silence from the MIDDLE of
the pause (20 ms crossfade, so breaths and word tails stay). Pauses you want for drama are kept with --keep "word" (the
word BEFORE the pause, e.g. --keep "finger" … use once or twice per video, before a reveal). The leading silence is
trimmed to --lead (0.12 s). Writes the tightened audio and SHIFTED word timings, so scenes keyed with tl.at() follow.
  python3 tools/tighten_vo.py VOICE.mp3 WORDS.json OUT_VOICE.(wav|mp3) OUT_WORDS.json [--max 0.40] [--keep word ...]
  STICKMAN (Rick's-Clips spec 2026-12-07): --over 0.7 --to 0.25  (only gaps > 0.7 s are cut, down to 0.25 s), plus
  --keep <word> for the ONE deliberate silence drop.
Then: re-run Rhubarb lip sync on the new audio, and python3 tools/qa_pacing.py OUT_WORDS.json. Keep the original file."""
import argparse, json, re, subprocess
import numpy as np

ap = argparse.ArgumentParser()
ap.add_argument('voice'); ap.add_argument('words'); ap.add_argument('out'); ap.add_argument('out_words')
ap.add_argument('--max', type=float, default=0.40)
ap.add_argument('--over', type=float, default=None, help='only pauses LONGER than this are cut (Stickman spec: 0.7) …')
ap.add_argument('--to', type=float, default=None, help='… down to this length (Stickman spec: 0.25)')
ap.add_argument('--lead', type=float, default=0.12)
ap.add_argument('--keep', nargs='*', default=[])
a = ap.parse_args()
THR = a.over if a.over is not None else a.max   # pauses longer than THR …
TGT = a.to if a.to is not None else a.max       # … become TGT seconds
SR = 44100
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', a.voice, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                     capture_output=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64)
W = json.load(open(a.words))
nrm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
keep = {nrm(k) for k in a.keep}
# pieces of audio to KEEP, in seconds
cuts = []                                  # (start_s, length_s) of silence removed
if W[0]['start'] > a.lead:
    cuts.append((0.0, W[0]['start'] - a.lead))
for i in range(len(W) - 1):
    g0, g1 = W[i]['end'], W[i + 1]['start']
    if g1 - g0 > THR and nrm(W[i]['word']) not in keep:
        rm = (g1 - g0) - TGT
        cuts.append((g0 + (g1 - g0 - rm) / 2, rm))
keepseg, pos = [], 0.0
for c0, ln in cuts:
    if c0 > pos: keepseg.append((pos, c0))
    pos = c0 + ln
keepseg.append((pos, len(x) / SR))
fd = int(0.01 * SR)                        # 10 ms fade out/in at every join (joins sit inside silence)
out = []
for j, (s0, s1) in enumerate(keepseg):
    seg = x[int(round(s0 * SR)):int(round(s1 * SR))].copy()
    if len(seg) > 2 * fd:
        if j > 0: seg[:fd] *= np.linspace(0, 1, fd)
        if j < len(keepseg) - 1: seg[-fd:] *= np.linspace(1, 0, fd)
    out.append(seg)
y = np.concatenate(out)


def shift(t):                              # exact: subtract all removed silence before t
    return round(max(0.0, t - sum(min(ln, max(0.0, t - c0)) for c0, ln in cuts)), 3)


NW = [dict(w, start=shift(w['start']), end=shift(w['end'])) for w in W]
json.dump(NW, open(a.out_words, 'w'), indent=1)
pcm = (np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', a.out], input=pcm, check=True)
saved = len(x) / SR - len(y) / SR
print(f'{len(cuts)} pauses shortened, {saved:.2f} s of dead air removed ({len(x)/SR:.1f} s -> {len(y)/SR:.1f} s)')
print(f'Wrote {a.out} and {a.out_words}. Next: Rhubarb on the new audio, then python3 tools/qa_pacing.py {a.out_words}')
