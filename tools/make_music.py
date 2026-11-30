"""Generate a quiet, prayerful ambient bed in code (no licensing issues): a low 'ison' drone on D with a fifth,
slow open chords, and a few soft sustained melody tones, with a long reverb. Run: python3 tools/make_music.py out.wav [seconds]"""
import numpy as np, sys, wave
SR = 44100
out_path = sys.argv[1] if len(sys.argv) > 1 else 'music/ambient.wav'
DUR = float(sys.argv[2]) if len(sys.argv) > 2 else 60.0
rng = np.random.default_rng(11)
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)

def note(freq, start, length, amp, att=2.5, rel=3.5, harm=((1, 1.0), (2, 0.28), (3, 0.14), (4, 0.06))):
    n = int((length + rel) * SR)
    tt = np.arange(n) / SR
    env = np.minimum(tt / att, 1.0) * np.where(tt > length, np.exp(-(tt - length) / (rel / 3.0)), 1.0)
    env *= 0.92 + 0.08 * np.sin(2 * np.pi * 0.11 * tt + rng.uniform(0, 6.28))  # slow breathing
    for ch, buf in ((0, L), (1, R)):
        sig = np.zeros(n)
        for d in (-0.22, 0.0, 0.22):  # slight detune = soft chorus
            for h, a in harm:
                sig += a * np.sin(2 * np.pi * (freq * h + d * h) * tt + rng.uniform(0, 6.28))
        i0 = int(start * SR)
        i1 = min(N, i0 + n)
        if i0 < N:
            buf[i0:i1] += amp * env[: i1 - i0] * sig[: i1 - i0] / 6.0

D2, A2 = 73.42, 110.0
D3, F3, G3, A3, C4 = 146.83, 174.61, 196.0, 220.0, 261.63
D4, E4, F4, G4, A4, D5 = 293.66, 329.63, 349.23, 392.0, 440.0, 587.33
C3, E3, Bb2 = 130.81, 164.81, 116.54

# ison: continuous low D with its fifth
note(D2, 0, DUR - 4, 0.9, att=4.0, rel=4.0)
note(A2, 2, DUR - 6, 0.45, att=5.0, rel=4.0)
# slow open chords (every ~12 s), overlapping
for start, notes in [(0, (D3, A3, D4)), (11, (D3, A3, F4 / 2 * 1.0)), (22, (C3, G3 * 1.0, E4)), (33, (D3, A3, F3 * 2)), (44, (D3, A3, D4))]:
    for f in notes:
        note(f, start, 13.0, 0.5, att=3.5, rel=4.0)
# a few soft sustained melody tones, like a distant cantor line
for start, f, ln in [(5, A4, 6), (14, G4, 6), (23, F4, 7), (32, G4, 6), (40, A4, 7), (49, D4 * 1.0, 8)]:
    note(f, start, ln, 0.26, att=2.8, rel=3.5, harm=((1, 1.0), (2, 0.2), (3, 0.08)))

# reverb (3.4 s tail), different for left and right
def reverb(x, seed):
    r = np.random.default_rng(seed)
    n = int(3.4 * SR)
    ir = r.normal(size=n) * np.exp(-np.arange(n) / SR / 0.9)
    ir[0] = 0
    size = 1 << int(np.ceil(np.log2(len(x) + n)))
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
    return 0.45 * x + 0.55 * y / (np.abs(y).max() + 1e-9) * np.abs(x).max() * 1.6
L = reverb(L, 1); R = reverb(R, 2)
st = np.stack([L, R], axis=1)
st = st / (np.abs(st).max() + 1e-9) * 0.5
rms = 20 * np.log10(np.sqrt((st ** 2).mean()))
print(f'peak 0.5, rms {rms:.1f} dBFS')
pcm = (st * 32767).astype(np.int16)
with wave.open(out_path, 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
print('wrote', out_path)
