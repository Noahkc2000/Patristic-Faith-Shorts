"""Sound bed for the Stickman sample: quiet suburban morning through the window (FilmCow 'ambience - woods near suburbs'),
a soft kitchen clock tick, and the phone buzzing on the wooden table + a gentle 2-note ringtone from the ring moment.
Everything sits 12+ dB under the voice. Out: public/stickman/sample_fx.wav"""
import json, math, subprocess, numpy as np, wave
SR = 48000
W = json.load(open('src/data/stick_sample_words.json'))
DUR = W[-1]['end'] + 0.45
N = int(DUR * SR)
t = np.arange(N) / SR
ring = [w for w in W if w['word'].lower().startswith('rings')][0]['start'] - 0.25
cut = [w for w in W if w['word'].lower() == 'and'][0]['start'] - 0.08

def load(path, gain_db):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-t', str(DUR + 0.5), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    x = np.pad(x, (0, max(0, N - len(x))))[:N]
    return x * 10 ** (gain_db / 20)

amb = load('public/sfx_lib/filmcow/A/ambience - woods near suburbs.wav', -27)
# soft clock tick, once per second (wide shot quieter, closer in the table shot)
tick = np.zeros(N)
for s in np.arange(0.35, DUR, 1.0):
    i = int(s * SR); L = int(0.018 * SR)
    env = np.exp(-np.arange(L) / (0.003 * SR))
    burst = np.random.default_rng(int(s * 10)).standard_normal(L) * env
    tick[i:i + L] += burst[:max(0, min(L, N - i))] * (0.012 if s < cut else 0.02)
# phone: vibration bursts gated like the picture (on while sin(2π·1.6·t) > 0), rattle on wood + 2-note marimba ringtone
gate = ((np.sin(2 * np.pi * 1.6 * t) > 0) & (t >= ring)).astype(float)
gate = np.convolve(gate, np.ones(240) / 240, mode='same')
motor = np.sign(np.sin(2 * np.pi * 172 * t)) * 0.5 + np.sin(2 * np.pi * 344 * t) * 0.3
rattle = np.random.default_rng(3).standard_normal(N) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 86 * t)))
buzz = (motor * 0.6 + rattle * 0.25) * gate * 0.05
tone = np.zeros(N)
notes = [(0.0, 784.0), (0.16, 1046.5), (0.62, 784.0), (0.78, 1046.5)]
for rep in np.arange(ring + 0.05, DUR, 1.25):
    for off, fr in notes:
        i = int((rep + off) * SR); L = int(0.42 * SR)
        if i >= N: continue
        tt = np.arange(L) / SR
        env = np.exp(-tt * 9) * (1 - np.exp(-tt * 400))
        sig = (np.sin(2 * np.pi * fr * tt) + 0.35 * np.sin(2 * np.pi * fr * 4 * tt) * np.exp(-tt * 30)) * env
        tone[i:i + L] += sig[:N - i] * 0.05
mix = amb + tick + buzz + tone
# 0.3 s fade-in, 0.25 s micro-fade out (hidden ending)
mix[:int(0.3 * SR)] *= np.linspace(0, 1, int(0.3 * SR))
mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
mix = np.clip(mix, -1, 1)
with wave.open('public/stickman/sample_fx.wav', 'wb') as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f'fx {DUR:.2f}s, ring at {ring:.2f}s, cut at {cut:.2f}s')
