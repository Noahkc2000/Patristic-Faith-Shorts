#!/usr/bin/env python3
"""Build the 3D explainer channel's HOUSE SOUND KIT → public/x3d/_kit/ (git-ignored; rebuild any time).

    python3 tools/x3d_sfx_kit.py            # needs the FilmCow library: bash tools/get_sfx_library.sh

Every file is 48 kHz stereo, trimmed, faded, peak-normalised to −1 dBFS. LEVELS ARE SET IN THE EDIT (Remotion
`sfx` cues in dB), never baked in here. The kit (what each sound is FOR):
  whoosh_1..4   recorded FilmCow swooshes            → every whip-pan / hard cut (starts 2 frames BEFORE the cut)
  pop_1..3      synthesised UI pops (pitch-drop sine) → a HUD label / callout appearing
  tick_1..2     FilmCow clicky buttons, trimmed       → counters, gauges, each digit of a countdown
  blip          short 1.6 kHz sine blip               → a target ring locking on
  sub_drop_1..2 synthesised sub-drop WITH harmonics   → impacts, the cut-open moment, the twist. Phone speakers can't
                                                        play < 80 Hz, so the 2nd/3rd harmonics + a soft click carry it
  riser         noise + sine sweep, ends hard          → the 1.5 s before the big reveal (cut on its end)
  tension_bed   30 s seamless dark pad                 → under the whole video at −26 dB (ducks under the voice)
  glass_tap     FilmCow glass clink, trimmed           → glass / clinical props
Sources: FilmCow Royalty Free SFX Library (free for commercial use, no credit needed) + our own synthesis.
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FC = ROOT / "public" / "sfx_lib" / "filmcow"
OUT = ROOT / "public" / "x3d" / "_kit"
SR = 48000


def write(name, x):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    peak = np.abs(x).max() or 1.0
    x = x / peak * 10 ** (-1 / 20)
    import wave
    p = OUT / f"{name}.wav"
    with wave.open(str(p), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())
    print(f"  {p.relative_to(ROOT)}  {len(x) / SR:.2f}s")


def measure_lufs(path):
    import re
    r = subprocess.run(["ffmpeg", "-nostats", "-i", str(path), "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1])


def write_raw(name, x):
    """write WITHOUT re-normalising (for files whose level is baked)."""
    import wave
    with wave.open(str(OUT / f"{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def load(rel, max_s=None):
    src = FC / rel
    if not src.exists():
        sys.exit(f"missing {src} — run: bash tools/get_sfx_library.sh")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    env = np.abs(x).max(axis=1)
    thr = env.max() * 0.03
    on = np.argmax(env > thr)
    off = len(env) - np.argmax(env[::-1] > thr * 0.5)
    x = x[max(0, on - int(0.004 * SR)):off]
    if max_s:
        x = x[: int(max_s * SR)]
    return fade(x, 0.002, 0.03)


def fade(x, a, b):
    n = len(x)
    na, nb = int(a * SR), int(b * SR)
    e = np.ones(n)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nb:
        e[-nb:] *= np.linspace(1, 0, nb) ** 2
    return x * (e[:, None] if x.ndim == 2 else e)


def t_(s):
    return np.arange(int(s * SR)) / SR


def lowpass(x, fc):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2, min(fc, SR * 0.45), "low", fs=SR, output="sos"), x)


def sub_drop(seed=0, length=1.6, f_hi=110, f_lo=34):
    t = t_(length)
    f = f_lo + (f_hi - f_lo) * np.exp(-t * 5.5)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = (1 - np.exp(-t / 0.004)) * np.exp(-t * 2.0)
    body = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.22 * np.sin(3 * ph)       # harmonics = audible on phones
    body = np.tanh(1.6 * body) * env
    rng = np.random.default_rng(seed)
    click = rng.normal(0, 1, len(t)) * np.exp(-t / 0.012)
    click = np.convolve(click, np.ones(8) / 8, mode="same") * 0.35
    return fade(body + click, 0.0, 0.25)


def ui_pop(f0=1100, f1=380, length=0.09, seed=0):
    t = t_(length)
    f = f1 + (f0 - f1) * np.exp(-t / 0.018)
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = (1 - np.exp(-t / 0.0015)) * np.exp(-t / 0.028)
    return fade(np.sin(ph) * env + 0.25 * np.sin(2 * ph) * env, 0.0, 0.01)


def blip(f=1600, length=0.07):
    t = t_(length)
    env = (1 - np.exp(-t / 0.002)) * np.exp(-t / 0.03)
    return np.sin(2 * np.pi * f * t) * env + 0.3 * np.sin(2 * np.pi * f * 1.5 * t) * env


def riser(length=1.5, seed=3):
    """Band-passed noise whose centre sweeps 300 Hz → 4 kHz + a rising tone; gets louder, ends hard (cut on it)."""
    from scipy.signal import stft, istft
    t = t_(length)
    rng = np.random.default_rng(seed)
    f, tt, Z = stft(rng.normal(0, 1, len(t)), fs=SR, nperseg=2048)
    prog = np.clip(tt / length, 0, 1)
    fc = 300 * (4000 / 300) ** prog                               # centre per STFT column
    band = np.exp(-0.5 * (np.log(np.maximum(f[:, None], 1) / fc[None, :]) / 0.45) ** 2)
    _, noise = istft(Z * band, fs=SR, nperseg=2048)
    noise = noise[: len(t)]
    fr = 180 * (5 ** (t / length))
    tone = np.sin(2 * np.pi * np.cumsum(fr) / SR) * 0.25
    env = (t / length) ** 2.2
    return fade((noise / (np.abs(noise).max() or 1) + tone) * env, 0.05, 0.004)


def tension_bed(length=30.0, root=55.0):
    t = t_(length)
    x = np.zeros_like(t)
    for f, amp, det in ((root, 1.0, 0.0), (root * 1.5, 0.55, 0.12), (root * 2, 0.35, -0.08), (root * 3.01, 0.12, 0.05)):
        for d in (-1, 1):
            ff = f * (1 + d * 0.0025) + det
            # loop-exact: round the frequency so a whole number of cycles fits the loop
            ff = round(ff * length) / length
            x += amp * np.sin(2 * np.pi * ff * t + d)
    lfo = 0.6 + 0.4 * np.sin(2 * np.pi * t / length * 3)          # 3 slow swells per loop (loop-exact)
    rng = np.random.default_rng(7)
    air = lowpass(rng.normal(0, 1, len(t)), 900) * 0.6
    y = np.tanh(0.7 * x) * lfo + air * (0.5 + 0.5 * lfo)
    n = int(1.0 * SR)                                              # seamless loop: crossfade the tail into the head
    head, tail = y[:n].copy(), y[-n:].copy()
    w = np.linspace(0, 1, n)
    y[:n] = head * w + tail * (1 - w)
    y = y[: len(y) - n]
    L = y
    R = np.roll(y, int(0.013 * SR))                                # a touch of width
    return np.stack([L, R], axis=1)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    print("house kit →", OUT.relative_to(ROOT))
    for i, n in enumerate((1, 4, 7, 9), 1):
        write(f"whoosh_{i}", load(f"S/swoosh {n}.wav", 0.8))
    for i, (a, b) in enumerate(((1100, 380), (900, 300), (1350, 520)), 1):
        write(f"pop_{i}", ui_pop(a, b))
    for i, n in enumerate((3, 7), 1):
        write(f"tick_{i}", load(f"C/clicky button {n}.wav", 0.15))
    write("blip", blip())
    write("sub_drop_1", sub_drop(0))
    write("sub_drop_2", sub_drop(1, length=1.2, f_hi=140, f_lo=40))
    write("riser", riser())
    write("glass_tap", load("G/glass clink 3.wav", 0.6))
    print("  (tension bed takes ~20 s)")
    bed = tension_bed()
    write("tension_bed", bed)
    # the bed is played at volume 1.0 in Remotion (fine ducking steps), so its level is BAKED: −26 LUFS integrated
    lufs = measure_lufs(OUT / "tension_bed.wav")
    write_raw("tension_bed_m26", bed / (np.abs(bed).max() or 1) * 10 ** (-1 / 20) * 10 ** ((-26 - lufs) / 20))
    print(f"  tension_bed_m26 baked: {lufs:.1f} → −26.0 LUFS")


if __name__ == "__main__":
    main()
