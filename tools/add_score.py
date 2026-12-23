#!/usr/bin/env python3
"""Mix the video's STORY SCORE (tools/make_score.py) under the voice + effects mix, at the level the owner approved
(manger music test, 2026-12-05): score RMS = 20 dB under the voice's speech level (MUSIC_DB), ducked a further 4 dB while
the voice speaks, high-passed at 150 Hz (no low drone), low-passed at 8 kHz. HIDDEN ENDING (owner 2026-12-05): the score
does NOT fade out — it plays to the last frame with a 0.25 s micro-fade, and starts at level (0.3 s fade-in) so the loop back
to frame 1 is seamless. --end-fade 1.5 --start-fade 1.5 gives the old fades.
Run it on the PRE-MASTER mix, then master as usual (-14 LUFS, TP <= -1) and check with
  SCORE=1 python3 tools/qa_audio.py final.mp4 PREFIX      (allows the score; checks it stays >= 16 dB under the voice).
  python3 tools/add_score.py MIX.wav VOICE.mp3 SCORE.mp3 OUT.wav --prefix NAME [--db -20] [--offset 0] [--end-fade 0.25]
Writes OUT.wav, out/NAME_stem_score.wav and out/NAME_stem_premix.wav (both for qa_audio)."""
import argparse, subprocess, wave
import numpy as np
from scipy.signal import butter, lfilter

SR = 44100
ap = argparse.ArgumentParser()
ap.add_argument('mix'); ap.add_argument('voice'); ap.add_argument('score'); ap.add_argument('out')
ap.add_argument('--prefix', required=True)
ap.add_argument('--db', type=float, default=-20)
ap.add_argument('--offset', type=float, default=0, help='seconds into the score file to start from')
ap.add_argument('--start-fade', type=float, default=0.3)
ap.add_argument('--end-fade', type=float, default=0.25)
ap.add_argument('--fast', action='store_true', help='moving averages by running sum (same result to rounding; np.convolve took over 30 minutes on a busy PC, 2026-12-22)')
a = ap.parse_args()
dbf = lambda d: 10 ** (d / 20)


def load(p, start=0.0, ch=2):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(start), '-i', p, '-ac', str(ch), '-ar', str(SR),
                          '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64).reshape(-1, ch)


def filt(x, kind, f):
    b, c = butter(2, f / (SR / 2), kind)
    return lfilter(b, c, x, axis=0)


mix = load(a.mix)
N = len(mix)
vo = load(a.voice, ch=1)[:, 0]
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N]
w = int(0.05 * SR)
def box(x, n):
    if not a.fast:
        return np.convolve(x, np.ones(n) / n, 'same')
    from scipy.ndimage import uniform_filter1d
    return uniform_filter1d(x.astype(np.float64), n, mode='constant')


vr = np.sqrt(np.maximum(0, box(vo ** 2, w)))
speaking = vr > 0.08 * vr.max()
speech_rms = np.sqrt(np.mean(mix.mean(1)[speaking] ** 2))   # the voice as it sits in THIS mix (effects are >= 10 dB under)
sm = box(speaking.astype(float), int(0.25 * SR))
duck = lfilter([0.0005], [1, -0.9995], 1 - (1 - dbf(-4)) * np.clip(sm * 3, 0, 1))

sc = load(a.score, a.offset)
if len(sc) < N:   # loop with a 2 s crossfade if the score is shorter than the video
    xf = 2 * SR
    while len(sc) < N:
        r = np.linspace(0, 1, xf)[:, None]
        sc = np.concatenate([sc[:-xf], sc[-xf:] * (1 - r) + sc[:xf] * r, sc[xf:]])
sc = sc[:N]
sc = filt(filt(filt(sc, 'high', 150), 'high', 150), 'low', 8000)
sc *= speech_rms / (np.sqrt(np.mean(sc ** 2)) + 1e-9) * dbf(a.db)
env = np.ones(N)
f0, f1 = max(1, int(a.start_fade * SR)), max(1, int(a.end_fade * SR))
env[:f0] = np.linspace(0, 1, f0)
env[-f1:] *= np.linspace(1, 0, f1)
sc *= (duck * env)[:, None]


def wr(path, x):
    with wave.open(path, 'wb') as fh:
        fh.setnchannels(2); fh.setsampwidth(2); fh.setframerate(SR)
        fh.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


out = mix + sc
peak = np.max(np.abs(out))
g = 0.89 / peak if peak > 0.89 else 1.0      # headroom only; loudness is set by the master step
wr(a.out, out * g)
wr(f'out/{a.prefix}_stem_score.wav', sc * g)
wr(f'out/{a.prefix}_stem_premix.wav', mix * g)   # same scale, for qa_audio's score check
print(f'Wrote {a.out} (score {a.db:+.0f} dB under the voice, ducked 4 dB) and out/{a.prefix}_stem_score.wav')
