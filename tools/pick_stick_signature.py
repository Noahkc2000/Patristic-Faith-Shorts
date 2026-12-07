"""Build the final Stickman SOUND SIGNATURE from the chosen ElevenLabs candidates (tools/make_stick_signature.py):
trim, fade, peak-normalise to −1 dBFS, 48 kHz mono WAV → ../afa-sfx-private/stickman_signature/<name>.wav and a copy in
public/stickman/sig/ (git-ignored). Also writes a demo reel (each sound twice with a gap) for the owner.
Choices (2026-12-07, by measurement + spectrogram): clean onset, low noise floor, one clear event."""
import pathlib, subprocess, wave
import numpy as np

SR = 48000
SRC = pathlib.Path('../afa-sfx-private/stickman_signature/candidates')
DST = pathlib.Path('../afa-sfx-private/stickman_signature')
PUB = pathlib.Path('public/stickman/sig')
PUB.mkdir(parents=True, exist_ok=True)


def load(name, start=0.0, dur=None, rate=1.0):
    af = f'asetrate={int(44100 * rate)},aresample={SR}' if rate != 1.0 else f'aresample={SR}'
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', str(SRC / name)] + (['-t', str(dur / rate)] if dur else []) + \
          ['-af', af, '-ac', '1', '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).copy()


def finish(x, fin=0.003, fout=0.04):
    a, b = int(fin * SR), int(fout * SR)
    x[:a] *= np.linspace(0, 1, a)
    x[-b:] *= np.linspace(1, 0, b)
    return x / (np.max(np.abs(x)) + 1e-9) * 10 ** (-1 / 20)


def save(name, x):
    for d in (DST, PUB):
        with wave.open(str(d / f'{name}.wav'), 'wb') as fh:
            fh.setnchannels(1); fh.setsampwidth(2); fh.setframerate(SR)
            fh.writeframes((x * 32767).astype(np.int16).tobytes())
    print(f'{name:11} {len(x) / SR:.2f}s')


S = {}
S['stamp'] = finish(load('stamp_5.mp3', 0, 0.7), fout=0.15)
S['grade_good'] = finish(load('grade_good_4.mp3', 0, 0.9), fout=0.25)
note = load('grade_good_4.mp3', 0, 0.35)
lo1, lo2 = load('grade_good_4.mp3', 0, 0.35, rate=2 ** (-3 / 12)), load('grade_good_4.mp3', 0, 0.45, rate=2 ** (-8 / 12))
bad = np.zeros(int(0.75 * SR)); bad[:len(lo1)] += lo1; i = int(0.14 * SR); bad[i:i + len(lo2)] += lo2[:len(bad) - i]
S['grade_bad'] = finish(bad, fout=0.2)
S['receipt'] = finish(load('receipt_2.mp3', 0, 0.6), fout=0.12)
t2 = load('tick_2.mp3', 0.1, 0.12)
S['tick'] = finish(t2, fin=0.001, fout=0.03)
S['rewind'] = finish(load('rewind_2.mp3', 0, 0.95), fout=0.06)
S['label_pop'] = finish(load('label_pop_1.mp3', 0, 0.22), fin=0.001, fout=0.08)
S['whip'] = finish(load('whip_2.mp3', 0, 0.55), fout=0.15)
S['stop'] = finish(load('stop_5.mp3', 0, 1.0), fout=0.2)
for k, v in S.items():
    save(k, v)
reel = []
for k, v in S.items():
    for _ in range(2):
        reel += [v, np.zeros(int(0.45 * SR))]
    reel.append(np.zeros(int(0.5 * SR)))
save('_demo_reel', np.concatenate(reel) * 0.8)
