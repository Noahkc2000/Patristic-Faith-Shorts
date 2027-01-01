"""The igloo video's music bed -> public/x3d/_kit/igloo_music.wav (git-ignored). python projects/igloo/make_music.py
'Katabasis II' by Scott Buckley (a composer; CC BY 4.0), cut to the story by us. Cuts sit on the song's own beats."""
import subprocess, sys, re
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfiltfilt
ROOT = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(ROOT / "tools"))
from x3d_sfx_kit import write_raw, SR
SRC = "C:/Users/user/SFX_Library/music_scott_buckley_katabasis2/sb_katabasis_ii.mp3"
END = 42.84                                   # the video's length
# (video second, song second): quiet strings on the hook, the storm swells, then it runs; it drops to one thin line on the
# question "And the heat itself?" and comes back warm and full on the answer "It's their own bodies"
PLAN = [(0.0, 151.30), (33.56, 192.03), (36.08, 246.02)]
GAIN = [0, 0, -2.5]                            # dB: the full part sits under the last lines, not beside them
def song(a, d):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{a:.4f}", "-t", f"{d:.4f}", "-i", SRC, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(float)
y = np.zeros((int(END * SR), 2)); X = 0.05
for k, (v, s) in enumerate(PLAN):
    e = PLAN[k + 1][0] if k + 1 < len(PLAN) else END
    p = song(s - X, e - v + 2 * X); n = int(2 * X * SR); r = np.sin(np.linspace(0, np.pi / 2, n))[:, None]
    p = p[: int((e - v + 2 * X) * SR)]
    p[:n] *= r
    if k + 1 < len(PLAN): p[-n:] *= r[::-1]
    p *= 10 ** (GAIN[k] / 20)
    a = int((v - X) * SR); q = max(0, -a); m = min(len(p) - q, len(y) - max(a, 0)); y[max(a, 0):max(a, 0) + m] += p[q:q + m]
mid = sosfiltfilt(butter(2, [900, 3800], "band", fs=SR, output="sos"), y, axis=0); y -= 0.38 * mid      # room for the voice (about -4 dB)
def lufs(z):
    write_raw("igloo_music", z); o = subprocess.run(["ffmpeg", "-nostats", "-i", str(ROOT / "public/x3d/_kit/igloo_music.wav"), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1])
y *= 0.5 / np.abs(y).max(); y *= 10 ** ((-27 - lufs(y)) / 20); print("bed", round(lufs(y), 1), "LUFS,", round(len(y) / SR, 2), "s")
