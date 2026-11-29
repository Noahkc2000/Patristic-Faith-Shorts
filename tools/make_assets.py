"""Generate the paper-grain texture and the sound effects (pure code, no licensing issues).
Run: python3 tools/make_assets.py"""
import numpy as np, subprocess, wave
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
rng = np.random.default_rng(7)
SR = 44100

def blur(img, k):
    # cheap box blur via cumulative sums, applied twice
    for _ in range(2):
        for ax in (0, 1):
            c = np.cumsum(np.pad(img, [(k, k) if a == ax else (0, 0) for a in (0, 1)], mode='wrap'), axis=ax)
            img = (np.take(c, range(2 * k, c.shape[ax]), axis=ax) - np.take(c, range(0, c.shape[ax] - 2 * k), axis=ax)) / (2 * k)
    return img

def save_png(arr, path):  # arr: HxW (gray) uint8 or HxWx4 RGBA
    h, w = arr.shape[:2]
    fmt = 'gray' if arr.ndim == 2 else 'rgba'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', fmt, '-s', f'{w}x{h}',
                    '-i', '-', '-frames:v', '1', str(path)], input=arr.tobytes(), check=True)

# Paper texture: fine grain + soft fibrous blotches, mid-grey centred (used with "overlay"/"multiply")
H, W = 1920, 1080
fine = rng.normal(0, 1, (H, W))
mid = blur(rng.normal(0, 1, (H, W)), 3); mid /= mid.std()
big = blur(rng.normal(0, 1, (H // 4, W // 4)), 6); big = np.kron(big, np.ones((4, 4))); big /= big.std()
paper = 128 + fine * 10 + mid * 8 + big * 10
save_png(np.clip(paper, 0, 255).astype(np.uint8), ROOT / 'public/textures/paper.png')

def write_wav(x, path):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    s = (x * 32767).astype(np.int16)
    st = np.stack([s, np.roll(s, 300)], axis=1)  # tiny stereo width
    with wave.open(str(path), 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes(st.tobytes())

def shaped_noise(n, lo, hi, slope=-1.0):
    spec = np.fft.rfft(rng.normal(0, 1, n))
    f = np.fft.rfftfreq(n, 1 / SR); f[0] = 1
    g = (f ** (slope / 2)) * (f > lo) * np.exp(-(f / hi) ** 2)
    return np.fft.irfft(spec * g, n)

t = lambda d: np.arange(int(d * SR)) / SR

# Ocean waves loop (24 s): surf swells, seamless loop via crossfade
d = 24; n = int(d * SR); tt = t(d)
swell = 0.55 + 0.45 * np.sin(2 * np.pi * tt / 6.0) ** 2 * (0.7 + 0.3 * np.sin(2 * np.pi * tt / 24))
wash = shaped_noise(n, 60, 1800) * swell ** 1.5
hiss = shaped_noise(n, 400, 6000, -0.4) * np.clip(np.sin(2 * np.pi * tt / 6.0 - 0.6), 0, 1) ** 3 * 0.35
low = shaped_noise(n, 20, 160, -1.5) * 0.8
waves = wash / wash.std() + hiss / hiss.std() * 0.4 + low / low.std() * 0.6
fade = int(2 * SR); w = np.linspace(0, 1, fade)
waves[:fade] = waves[:fade] * w + waves[-fade:] * (1 - w); waves = waves[:-fade]
write_wav(waves, ROOT / 'public/sfx/waves.wav')

# Big wave crash (5 s): fast attack, roaring decay, falling brightness + low thump
d = 5; n = int(d * SR); tt = t(d)
env = np.minimum(tt / 0.12, 1) * np.exp(-tt / 1.4)
bright = shaped_noise(n, 80, 5000, -0.6); dark = shaped_noise(n, 30, 600, -1.2)
mixw = np.exp(-tt / 0.8)
crash = (bright / bright.std() * mixw + dark / dark.std() * (1 - mixw * 0.5)) * env
crash += np.sin(2 * np.pi * 42 * tt) * np.exp(-tt / 0.9) * np.minimum(tt / 0.05, 1) * 1.2
write_wav(crash, ROOT / 'public/sfx/crash.wav')

# Deep rumble (6 s): sub-bass swell for the sea closing
d = 6; n = int(d * SR); tt = t(d)
env = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.2
r = shaped_noise(n, 15, 140, -1.8); r /= r.std()
r += np.sin(2 * np.pi * 33 * tt + 2 * np.sin(2 * np.pi * 0.7 * tt)) * 0.8
write_wav(r * env, ROOT / 'public/sfx/rumble.wav')

# Sinking / bubbling (4 s): low gurgles for the dark chariots going under
d = 4; n = int(d * SR); tt = t(d)
g = shaped_noise(n, 40, 500, -1.0); g /= g.std()
bub = np.zeros(n)
for _ in range(40):
    s = rng.integers(0, n - 4000); f0 = rng.uniform(180, 520); L = 3000
    k = np.arange(L) / SR
    bub[s:s + L] += np.sin(2 * np.pi * (f0 + 900 * k) * k) * np.exp(-k / 0.015)
sink = (g * 0.6 + bub * 0.5) * np.minimum(tt / 0.2, 1) * np.exp(-tt / 2.2)
write_wav(sink, ROOT / 'public/sfx/sink.wav')

# Gentle water ripple (8 s loop): very quiet ambience for the baptismal font
d = 8; n = int(d * SR); tt = t(d)
lap = shaped_noise(n, 100, 1400, -1.0) * (0.6 + 0.4 * np.sin(2 * np.pi * tt / 4) ** 2)
write_wav(lap, ROOT / 'public/sfx/ripple.wav')
print('assets written')
