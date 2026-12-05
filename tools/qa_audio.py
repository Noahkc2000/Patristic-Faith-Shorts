#!/usr/bin/env python3
"""Automated audio QA (FIX_moral_argument_v2.md, section H1). Exit code 1 if any check fails.
  1. No span > 50 ms below -70 dBFS (digital silence) before the final fade.
  2. No effect peak within 8 dB of the voice level around it.
  3. Energy below 120 Hz in the mix does not exceed the voice's own low end (no rumble / drone).
  4. Spectral-peak list per 5 s window of everything that is NOT the voice; fail on sustained tones (music).
  5. Integrated loudness and true peak.
Usage: python3 tools/qa_audio.py final.mp4 [stem_prefix]   (stems out/<prefix>_stem_*.wav from the mix script; default moral2)"""
import json, os, subprocess, sys, wave
import numpy as np

SR = 44100
final = sys.argv[1]
ok = True


def dec(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768


def rd(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
    return x.reshape(-1, 2).mean(1)


db = lambda v: 20 * np.log10(np.maximum(v, 1e-12))
mix = dec(final)
dur = len(mix) / SR
win = int(0.01 * SR)
frames = mix[: len(mix) // win * win].reshape(-1, win)
lvl = db(np.sqrt(np.mean(frames ** 2, axis=1)))
fade_start = int((dur - 1.7) / 0.01)
quiet = lvl[:fade_start] < -70
runs, cur = [], 0
for i, q in enumerate(quiet):
    cur = cur + 1 if q else 0
    if cur == 6: runs.append(round((i - 5) * 0.01, 2))
print(f'1. digital silence (>50 ms below -70 dBFS before the final fade): {"none" if not runs else runs}')
ok &= not runs

PFX = sys.argv[2] if len(sys.argv) > 2 else 'moral2'          # which video's stems (moral2 / god5 / iota …)
vo, fx, room = rd(f'out/{PFX}_stem_vo.wav'), rd(f'out/{PFX}_stem_fx.wav'), rd(f'out/{PFX}_stem_room.wav')
w50 = int(0.05 * SR)
r = lambda x: np.sqrt(np.convolve(x ** 2, np.ones(w50) / w50, mode='same'))
vo_r, fx_r = r(vo), r(fx)
speech = vo_r > np.max(vo_r) * 0.08
typ = db(np.percentile(vo_r[speech], 95))
events = json.load(open(f'out/{PFX}_fx_list.json'))
worst = []
for k, (t0, name) in enumerate(events):
    a = int(t0 * SR); b = int((events[k + 1][0] if k + 1 < len(events) else dur) * SR)
    p = db(np.max(fx_r[a:b]))
    around = vo_r[max(0, a - SR):min(len(vo_r), b + SR)]
    ref = db(np.percentile(around, 95)) if np.any(around > np.max(vo_r) * 0.08) else typ
    worst.append((round(ref - p, 1), name, t0))
fails = [w for w in worst if w[0] < 8]
print('2. effects vs voice (dB below the voice around them): ' + ', '.join(f'{n} {d} dB' for d, n, _ in worst))
ok &= not fails

def low(x):
    X = np.abs(np.fft.rfft(x)) ** 2; f = np.fft.rfftfreq(len(x), 1 / SR)
    return X[f < 120].sum()
n = min(len(mix), len(vo))
ratio_db = 10 * np.log10((low(fx[:n] + room[:n]) + 1e-12) / (low(vo[:n]) + 1e-12))
print(f'3. energy below 120 Hz from effects + room tone vs the voice: {ratio_db:.1f} dB (must be below 0)')
ok &= ratio_db < 0

print('4. strongest non-voice spectral peaks per 5 s window (Hz):')
other = fx + room
tonal = []
prev = None
for s0 in range(0, int(dur) - 4, 5):
    seg = other[int(s0 * SR): int((s0 + 5) * SR)]
    X = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))); f = np.fft.rfftfreq(len(seg), 1 / SR)
    m = (f > 60) & (f < 8000)
    Xs = X[m]; fs = f[m]
    idx = np.argsort(Xs)[-3:][::-1]
    med = np.median(Xs) + 1e-12
    prom = [20 * np.log10(Xs[i] / med) for i in idx]
    peaks = [int(fs[i]) for i in idx]
    print(f'   {s0:>2}-{s0 + 5:<2}s: ' + ', '.join(f'{p} Hz ({q:.0f} dB)' for p, q in zip(peaks, prom)))
    strong = [p for p, q in zip(peaks, prom) if q > 30]
    if prev is not None and any(any(abs(a - b) < 6 for b in prev) for a in strong): tonal.append(s0)
    prev = strong
print(f'   sustained tones (music) across windows: {"none" if not tonal else tonal}')
# The approved story score (owner 2026-12-05, tools/add_score.py) is music on purpose: pass SCORE=1 to allow it.
# Its level is then checked instead: the score stem must stay >= 16 dB under the voice.
if os.environ.get('SCORE') == '1':
    import pathlib
    sp = f'out/{PFX}_stem_score.wav'
    if pathlib.Path(sp).exists():
        sc = rd(sp); pm = rd(f'out/{PFX}_stem_premix.wav'); n2 = min(len(sc), len(pm), len(speech))
        gap = db(np.sqrt(np.mean(pm[:n2][speech[:n2]] ** 2))) - db(np.sqrt(np.mean(sc[:n2][speech[:n2]] ** 2)) + 1e-12)
        print(f'   story score allowed (SCORE=1): score is {gap:.1f} dB under the voice while speaking (must be >= 16)')
        ok &= gap >= 16
    else:
        print('   story score allowed (SCORE=1) but no score stem found: ' + sp)
else:
    ok &= not tonal

m = subprocess.run(['ffmpeg', '-hide_banner', '-i', final, '-af', 'loudnorm=I=-14:TP=-1:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
j = json.loads(m[m.index('{', m.rfind('[Parsed_loudnorm')):].split('}')[0] + '}')
I, TP = float(j['input_i']), float(j['input_tp'])
print(f'5. loudness: integrated {I} LUFS, true peak {TP} dBTP')
ok &= abs(I + 14) <= 1 and TP <= -1
print('AUDIO QA: PASS' if ok else 'AUDIO QA: FAIL')
sys.exit(0 if ok else 1)
