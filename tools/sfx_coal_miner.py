#!/usr/bin/env python3
"""JOBS — coal miner: place real recordings (FilmCow + the private pro library, never committed) on the frames their actions
happen, plus continuous ambience (never digital silence), and mix them under the voice.
Writes out/coal_miner_premix.wav (voice + effects + ambience, 48 kHz stereo). Then: tools/add_score.py adds the score.
Levels: effects -14…-24 dB under the voice peak, high-passed 120 Hz, ducked 4 dB more while the voice speaks, 15 ms fades."""
import json, subprocess, sys
import numpy as np
SR = 48000
LIB = 'public/sfx_lib/filmcow'
PRO = 'public/sfx_lib/pro/library'
# v2 (owner 2026-12-13): two lines were added (the pay rule after "A coal miner.", the stakes after "didn't count.").
# Every cue below is written in the ORIGINAL timings; S() moves it to the v2 timeline.
W = json.load(open('src/data/coal_miner_words_v2.json'))
CA, DA, CB, DB = 6.3, 4.340, 44.15, 3.040
def S(t): return t + (DA if t >= CA else 0) + (DB if t >= CB else 0)
DUR = (round((W[-1]['end'] + 0.66) * 30) + 1) / 30 + 0.02

def load(path, a=0.0, d=None):
    cmd = ['ffmpeg', '-v', 'quiet', '-ss', str(a)] + (['-t', str(d)] if d else []) + ['-i', path, '-ac', '2', '-ar', str(SR), '-af', 'highpass=f=120', '-f', 'f32le', '-']
    x = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()
    if len(x) == 0: sys.exit(f'missing/empty: {path}')
    f = int(0.015 * SR); r = np.linspace(0, 1, min(f, len(x)))[:, None]
    x[:len(r)] *= r; x[-len(r):] *= r[::-1]
    return x / (np.abs(x).max() + 1e-9)
fc = lambda name, i: f'{LIB}/{name[0].upper()}/{name} {i}.wav'

voice = load('public/jobs/coal_miner/voice_v2.wav') * 0.89
N = int(DUR * SR)
voice = np.pad(voice, ((0, max(0, N - len(voice))), (0, 0)))[:N]
fx = np.zeros((N, 2), np.float32)
amb = np.zeros((N, 2), np.float32)
def put(buf, clip, t, db, pan=0.0, raw=False):
    if not raw: t = S(t)
    i = int(t * SR); g = 10 ** (db / 20)
    if i >= N: return
    c = clip[: N - i] * g
    c = c * np.array([1 - max(0, pan), 1 + min(0, pan)], np.float32)
    buf[i:i + len(c)] += c
def bed(buf, path, t0, t1, db, a=0.0, fade=0.4, raw=False):
    if not raw: t0, t1 = S(t0), min(S(t1), DUR)
    clip = load(path, a, t1 - t0 + 0.1)
    while len(clip) < int((t1 - t0) * SR): clip = np.concatenate([clip, clip])
    clip = clip[: int((t1 - t0) * SR)].copy()
    f = int(fade * SR); r = np.linspace(0, 1, min(f, len(clip) // 2))[:, None]
    clip[:len(r)] *= r; clip[-len(r):] *= r[::-1]
    put(buf, clip, t0, db, raw=True)

# ---------------- ambience (continuous) ----------------
bed(amb, f'{PRO}/wind/' + subprocess.run(['bash', '-c', f'ls "{PRO}/wind" | grep -i chimney | head -1'], capture_output=True, text=True).stdout.strip(), 0, 3.1, -24)
bed(amb, f'{LIB}/A/ambience - dripping water 1.wav', 2.85, CA - 0.01, -27)
bed(amb, f'{LIB}/A/ambience - dripping water 1.wav', CA, 39.05, -27, a=3)
bed(amb, f'{LIB}/A/ambience - dripping water 1.wav', 9.2, 30.3, -33, a=7)   # deeper in: a second layer of drips
bed(amb, f'{PRO}/wind/' + subprocess.run(['bash', '-c', f'ls "{PRO}/wind" | grep -i chimney | head -1'], capture_output=True, text=True).stdout.strip(), 38.85, DUR, -31, a=20)

# ---------------- the cage ----------------
put(fx, load(fc('chain', 1)), 0.0, -16)
put(fx, load(fc('metal latch', 1)), 0.96, -15)
put(fx, load(fc('chain', 2)), 1.0, -19)
put(fx, load(fc('metal hit floor large', 1)), 2.98, -16)
# ---------------- walking + stooping ----------------
for k, t in enumerate(np.arange(3.5, 9.2, 0.47)):
    put(fx, load(fc('footstep dirt', 1 + k % 5)), float(t), -24, pan=0.15 * (-1) ** k)
put(fx, load(fc('punch soft thud', 1)), 8.38, -20)
put(fx, load(fc('land in dirt', 1)), 8.44, -27)
for k, t in enumerate(np.arange(9.35, 11.3, 0.59)):
    put(fx, load(fc('land in dirt', 1 + k % 3)), float(t), -27)
# ---------------- holing: the pick ----------------
HITS = [12.82, 13.24, 13.62, 14.22, 14.95, 15.3, 15.95, 16.4, 16.9, 17.4, 17.9, 18.4]
for k, t in enumerate(HITS):
    put(fx, load(f'{LIB}/R/rock {1 + k % 6} low.wav' if k % 2 else fc('rock', 1 + k % 5)), t, -17 if t < 16.2 else -23)
put(fx, load(fc('wood scrape', 1)), 15.48, -24)            # "no room to swing it": the handle scrapes the roof
for k, t in enumerate([27.5, 27.95, 28.6, 29.05, 29.7, 30.1]):
    put(fx, load(fc('rock', 1 + k % 5)), t, -20)
# ---------------- the lamp test + the spark ----------------
put(fx, load(fc('metal latch', 2)), 21.2, -27)               # the lamp lifted
put(fx, load(fc('metal hits metal', 1)), 24.72, -18)
# ---------------- shovel + tram ----------------
for t in [30.3, 31.45]: put(fx, load(fc('wood scrape', 2)), t, -21)
for t in [31.0, 32.15]: put(fx, load(fc('rock', 3)), t, -19)
put(fx, load(fc('metal dragged on floor', 1)), 32.6, -24)
put(fx, load(fc('metal dragged on floor', 2)), 33.6, -25)
# ---------------- dust, cough ----------------
put(fx, load(fc('clothes ruffle', 1)), 35.93, -19)
put(fx, load(fc('cough', 1)), 37.96, -15)
# ---------------- surface ----------------
put(fx, load(fc('swoosh', 1)), 38.7, -18)
put(fx, load(fc('metal dragged on floor', 3)), 38.9, -24)
put(fx, load(fc('metal latch', 3)), 39.65, -17)
put(fx, load(f'{LIB}/M/metal panel slide open.wav'), 39.75, -22)
put(fx, load(fc('rock', 2)), 41.5, -21)
put(fx, load(fc('wood scrape', 3)), 42.86, -22)              # chalk on wood
put(fx, load(fc('punch soft thud', 2)), 43.52, -15)          # STOPPED stamp
put(fx, load(fc('swoosh', 2)), DUR - 9 / 30 - 0.02, -18, raw=True)      # the loop whip
# ---------------- v2 insert A: the pay rule (surface weigh-house) ----------------
CHIM = f'{PRO}/wind/' + subprocess.run(['bash', '-c', f'ls "{PRO}/wind" | grep -i chimney | head -1'], capture_output=True, text=True).stdout.strip()
bed(amb, CHIM, CA - 0.05, CA + DA + 0.05, -29, a=8, fade=0.15, raw=True)
for k in range(7):                                             # the clock hands racing
    put(fx, load(f'public/sfx_lib/manger/tick_clicky_button_{[3, 5, 8, 9, 12][k % 5]}.wav'), CA + 0.12 + k * 0.24, -27, raw=True)
put(fx, load(fc('punch soft thud', 1)), CA + 1.26, -20, raw=True)                    # the red cross on "hour"
put(fx, load(fc('metal dragged on floor', 1)), CA + 1.80, -24, raw=True)              # tram rolls onto the scale
put(fx, load(fc('metal latch', 3)), CA + 2.50, -18, raw=True)                         # beam kicks on "weight"
put(fx, load('public/sfx_lib/figtree/coins_many_1.wav'), CA + 2.89 + 0.57, -19, raw=True)   # pennies into the tin
# ---------------- v2 insert B: "a whole day's work for nothing" ----------------
put(fx, load(fc('punch soft thud', 2)), CB + DA + (50.45 - 48.49), -17, raw=True)    # DAY'S PAY: 0 stamp

# duck effects 4 dB under speech
env = np.zeros(N, np.float32)
for w in W:
    env[int(max(0, w['start'] - 0.05) * SR): int((w['end'] + 0.1) * SR)] = 1
k = int(0.08 * SR); env = np.convolve(env, np.ones(k) / k, 'same')
duck = (10 ** (-4 / 20)) ** env
mix = voice + (fx + amb) * duck[:, None]
peak = np.abs(mix).max()
if peak > 0.98: mix *= 0.98 / peak
out = 'out/coal_miner_premix.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', out], input=mix.astype(np.float32).tobytes())
# stems for qa_audio
for nm, b in [('voice', voice), ('fx', fx * duck[:, None]), ('amb', amb * duck[:, None])]:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', f'out/coal_miner_stem_{nm}.wav'], input=b.astype(np.float32).tobytes())
print(f'wrote {out}  ({DUR:.2f} s)')
