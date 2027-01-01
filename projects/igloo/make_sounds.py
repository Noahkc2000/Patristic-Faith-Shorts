"""The igloo video's own sounds -> public/x3d/_kit/igloo_*.wav (git-ignored; rebuild any time: python projects/igloo/make_sounds.py)
No AI tool is used. Sources: Kenney impact sounds (CC0), FilmCow library (royalty free, no credit needed),
Mixkit (free licence, no credit; raw file never shared), and wind / air made here from filtered noise."""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / "tools"))
from x3d_sfx_kit import write, SR
LIB = Path("C:/Users/user/SFX_Library"); KEN = LIB / "CC0_lavender/kenney_impactsounds/Audio"; FC = ROOT / "public/sfx_lib/filmcow"
rng = np.random.default_rng(11)

def load(p, a=0, d=None, rate=1.0):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), *(["-t", str(d)] if d else []), "-i", str(p), "-ac", "2", "-ar", str(int(SR / rate)), "-f", "f32le", "-"], capture_output=True)
    assert r.returncode == 0, r.stderr
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(float)
def fc(name): return next(FC.rglob(name + ".wav"))
def flt(x, lo=None, hi=None):
    if lo: x = sosfilt(butter(2, lo, "high", fs=SR, output="sos"), x, axis=0)
    if hi: x = sosfilt(butter(3, hi, "low", fs=SR, output="sos"), x, axis=0)
    return x
def fade(x, i, o):
    x = x.copy(); n, m = int(i * SR), int(o * SR)
    if n: x[:n] *= np.linspace(0, 1, n)[:, None] ** 1.5
    if m: x[-m:] *= np.linspace(1, 0, m)[:, None] ** 1.5
    return x
def trim(x, thr=0.004):
    k = np.nonzero(np.abs(x).max(1) > thr * np.abs(x).max())[0]; return x[max(0, k[0] - 60):k[-1]]
def slow(n, hz, lo, hi):
    k = max(4, int(n / SR * hz) + 4); return np.interp(np.linspace(0, k - 1, n), np.arange(k), rng.uniform(lo, hi, k))
def noise(d): return rng.standard_normal((int(d * SR), 2))
def howl(d):
    """a blizzard: a wide rush, plus two narrow bands that wander in pitch like wind round a corner"""
    n = int(d * SR); body = flt(noise(d), 130, 1500) * slow(n, 1.2, 0.45, 1.0)[:, None]; out = body / body.std()
    for base, g in ((430, 1.1), (760, 0.6)):
        f = base * 2 ** slow(n, 0.9, -0.35, 0.45); ph = 2 * np.pi * np.cumsum(f) / SR
        wob = np.stack([flt(rng.standard_normal(n), None, 28) for _ in range(4)], 1); wob /= wob.std()
        t = np.stack([wob[:, 0] * np.cos(ph) + wob[:, 1] * np.sin(ph), wob[:, 2] * np.cos(ph) + wob[:, 3] * np.sin(ph)], 1)
        out += g * t * slow(n, 1.1, 0.1, 1.0)[:, None]
    return out
def air(d, f0, f1, peak):
    """a breath of air that sinks (f0 > f1) or rises"""
    n = int(d * SR); x = noise(d); a = flt(x, max(60, f0 * .5), f0 * 1.6); b = flt(x, max(60, f1 * .5), f1 * 1.6); u = np.linspace(0, 1, n)[:, None]
    e = np.interp(u, [0, peak, 1], [0, 1, 0]) ** 1.6
    return (a / a.std() * (1 - u) + b / b.std() * u) * e

w = howl(8.0)
write("igloo_wind", fade(w, 0.05, 0.6))
write("igloo_wind_far", fade(flt(w, 90, 420), 0.4, 0.8))                         # the same storm heard through the snow wall
for i in range(4):                                                              # a block of snow landing
    a = trim(load(KEN / f"impactSoft_heavy_00{i}.ogg", rate=0.9)); b = trim(load(KEN / f"footstep_snow_00{i}.ogg", rate=0.85)); n = max(len(a), len(b))
    m = np.zeros((n, 2)); m[:len(a)] += a / np.abs(a).max() * 0.7; m[:len(b)] += b / np.abs(b).max()
    write(f"igloo_block_{i + 1}", fade(flt(m, 110), 0, 0.03))
write("igloo_palm", fade(trim(load(KEN / "footstep_snow_004.ogg", rate=1.15)), 0, 0.03))
for i, k in enumerate((1, 3, 4)): write(f"igloo_hop_{i + 1}", fade(flt(trim(load(KEN / f"footstep_carpet_00{k}.ogg", rate=1.2)), 120), 0, 0.03))
write("igloo_flame", fade(flt(load(LIB / "Mixkit/ambience/1329_campfire_burning_crackles.flac", 2, 5), 350, 7000), 0.4, 0.8))
write("igloo_coat", fade(trim(load(fc("clothing movement 3"), 0, 1.2), 0.05), 0.02, 0.2))
write("igloo_door", fade(trim(load(fc("door open 4"), 0, 1.4), 0.03), 0, 0.15))
write("igloo_cold_in", air(1.9, 900, 420, 0.35))
write("igloo_cold_sink", air(1.7, 620, 190, 0.45))
write("igloo_warm_rise", air(2.6, 260, 760, 0.6))
