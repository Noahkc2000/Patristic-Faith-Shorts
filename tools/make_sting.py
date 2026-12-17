#!/usr/bin/env python3
"""LAMPSTAND SOUND SIGNATURE — the channel's recurring sound, built from real recordings + a synthesised tone
(skill .claude/skills/channel-growth/, references/SOUND_UPGRADE.md §5). OPT-IN: nothing plays it unless a video asks.

Why a sound and not a logo: a branded intro at the start of a Short costs viewers (they decide in the first second), so the
channel's signature lives where it costs nothing — under the loop seam and on every Scripture card. Research summary: simple
melodies are remembered best, the SAME timbre every time matters (changing the instruments slows recognition), and a sound
tied to the name helps people attribute it ("Lampstand" → the sound of a lamp being lit).

It builds three files (44.1 kHz stereo mp3, peak -1 dBFS; the SoundKit sets the playback level):
  sting-loop.mp3   0.6 s  a match strike + the flame catching — plays under the LoopWhip (the lamp lights again as the video
                          loops). No tone, so it never clashes with the score's key.
  sig-verse.mp3    1.6 s  "the Lampstand tone": a soft breath of flame + two warm mallet-glass notes rising a fifth (D5 → A5 by default) — plays the
                          moment a Scripture reference appears on screen (every video has one: channel rule).
  sting-full.mp3   2.0 s  strike → flame → tone — for the channel trailer, long-form chapter cards, Posts clips and the
                          banner/teaser videos. NEVER at the start of a Short.

USE
  python3 tools/make_sting.py                      # 3 candidate sets → public/sfx/signature/ (git-ignored) to audition
  python3 tools/make_sting.py --root D --install 2 # copy set 2 into public/sfx/ (sting-loop.mp3, sig-verse.mp3, sting-full.mp3)
  --root  the tone's first note (A B C D E F G, optional # or b; default D). Pick the score's key note when you can (the
          make_score prompt or a tuner app on the score) so the tone sits inside the music. --interval 7 = a fifth (default),
          5 = a fourth, 9 = a major sixth.
  --lib   sound library folder (default public/sfx_lib; FilmCow 'match 1..10' recordings are used for the strike).
Keep the chosen set in the private repo too (../afa-sfx-private/christian/signature/) so both accounts have the same sound.
Never commit these files (they contain FilmCow audio; public repo)."""
import argparse, os, shutil, subprocess, sys
import numpy as np

SR = 44100
ap = argparse.ArgumentParser()
ap.add_argument('--lib', default='public/sfx_lib')
ap.add_argument('--out', default='public/sfx/signature')
ap.add_argument('--root', default='D')
ap.add_argument('--interval', type=int, default=7, help='semitones from the first note to the second (7 = fifth)')
ap.add_argument('--install', type=int, help='copy candidate set N into public/sfx/ as the live signature')
ap.add_argument('--seed', type=int, default=11)
a = ap.parse_args()

NOTE = {'C': -9, 'D': -7, 'E': -5, 'F': -4, 'G': -2, 'A': 0, 'B': 2}


def note_hz(name: str, octave: int = 4) -> float:
    n = NOTE[name[0].upper()] + (1 if '#' in name else -1 if name.endswith('b') and len(name) > 1 else 0)
    return 440.0 * 2 ** ((n + 12 * (octave - 4)) / 12)


def load(path: str) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def save(x: np.ndarray, path: str):
    x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (-1 / 20)            # peak -1 dBFS
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-',
                    '-codec:a', 'libmp3lame', '-q:a', '2', path], input=x.astype(np.float32).tobytes(), check=True)


def onepole_lp(x: np.ndarray, hz: float) -> np.ndarray:
    from scipy.signal import butter, sosfiltfilt
    return sosfiltfilt(butter(2, hz, 'low', fs=SR, output='sos'), x, axis=0)


def onepole_hp(x: np.ndarray, hz: float) -> np.ndarray:
    from scipy.signal import butter, sosfiltfilt
    return sosfiltfilt(butter(2, hz, 'high', fs=SR, output='sos'), x, axis=0)


def fade(x: np.ndarray, fin=0.004, fout=0.05) -> np.ndarray:
    n = len(x); i, o = int(fin * SR), int(fout * SR)
    env = np.ones(n)
    if i: env[:i] = np.linspace(0, 1, i)
    if o: env[-o:] = np.minimum(env[-o:], np.linspace(1, 0, o) ** 2)
    return x * env[:, None]


def strike(match_file: str) -> np.ndarray:
    """The match strike: find the scrape's onset, keep 15 ms before it and ~0.45 s after, high-pass the table thump."""
    x = load(match_file)
    env = np.abs(x).max(axis=1)
    k = max(1, int(0.004 * SR))
    env = np.convolve(env, np.ones(k) / k, mode='same')
    on = int(np.argmax(env > 0.3 * env.max()))
    seg = x[max(0, on - int(0.015 * SR)): on + int(0.45 * SR)]
    return fade(onepole_hp(seg, 250), 0.003, 0.12)


def bloom(rng: np.random.Generator, dur=0.55, rise=0.09) -> np.ndarray:
    """The flame catching: a low, soft 'whumpf' of air (low-passed noise swelling in ~90 ms and dying away) + a few
    tiny crackles. Low-passed hard so it reads as warm air, never hiss."""
    n = int(dur * SR); t = np.arange(n) / SR
    noise = rng.standard_normal((n, 2))
    body = onepole_lp(noise, 700) * 3.0
    env = np.where(t < rise, (t / rise) ** 1.5, np.exp(-(t - rise) / 0.16))
    crack = np.zeros((n, 2))
    for c in rng.uniform(0.06, dur * 0.8, 5):
        i = int(c * SR); L = int(0.004 * SR)
        crack[i:i + L] += rng.standard_normal((min(L, n - i), 2)) * np.exp(-np.arange(min(L, n - i)) / (0.0012 * SR))[:, None]
    crack = onepole_hp(crack, 1500) * 0.35
    return fade(body * env[:, None] + crack, 0.002, 0.08)


def mallet(hz: float, dur: float, detune_cents=1.6) -> np.ndarray:
    """A warm mallet-on-glass note: fundamental + soft harmonics + one slightly inharmonic shimmer partial; higher partials
    decay faster; 7 ms attack; the two channels detuned ±1.6 cents for width (mono-safe: they sum without cancelling)."""
    n = int(dur * SR); t = np.arange(n) / SR
    parts = [(1.0, 1.0, 1.15), (2.0, 0.32, 0.55), (3.0, 0.10, 0.32), (4.17, 0.05, 0.18)]
    out = np.zeros((n, 2))
    for ch, sgn in ((0, -1), (1, 1)):
        f0 = hz * 2 ** (sgn * detune_cents / 1200)
        for mult, amp, tau in parts:
            out[:, ch] += amp * np.sin(2 * np.pi * f0 * mult * t) * np.exp(-t / tau)
    att = int(0.007 * SR)
    out[:att] *= np.linspace(0, 1, att)[:, None]
    return out


def tone(root: str, interval: int, gap=0.12, dur=1.5) -> np.ndarray:
    # octave 5 (D5 ≈ 587 Hz): the notes and their harmonics sit in the 500 Hz–4 kHz band a phone speaker actually plays;
    # the softer octave below gives warmth on headphones (measured: octave 4 put 95 % of the energy under 1 kHz = dull on phones)
    f1 = note_hz(root, 5); f2 = f1 * 2 ** (interval / 12)
    a_ = mallet(f1, dur) * 0.85 + mallet(f1 / 2, dur) * 0.18        # first note + a soft octave below for warmth
    b_ = mallet(f2, dur - gap) * 0.7
    x = a_.copy(); g = int(gap * SR)
    x[g:g + len(b_)] += b_
    return fade(onepole_lp(x, 6500), 0.002, 0.35)


def place(dst: np.ndarray, src: np.ndarray, at: float, gain: float):
    """Mix `src` in at `at` seconds with its PEAK set to `gain` (each layer is normalised first, so a quiet recording
    can't vanish under the synthesised tone)."""
    src = src / (np.max(np.abs(src)) + 1e-9)
    i = int(at * SR); j = min(len(dst), i + len(src))
    dst[i:j] += src[:j - i] * gain


lib_match = os.path.join(a.lib, 'filmcow', 'M')
matches = [os.path.join(lib_match, f'match {n}.wav') for n in (6, 9, 4)]
matches = [m for m in matches if os.path.exists(m)]
if not matches:
    sys.exit(f'No FilmCow match recordings under {lib_match} — run `bash tools/get_sfx_library.sh` first (or pass --lib).')
if a.install:
    src = os.path.join(a.out, f'set{a.install}')
    for f in ('sting-loop.mp3', 'sig-verse.mp3', 'sting-full.mp3'):
        shutil.copy(os.path.join(src, f), os.path.join('public/sfx', f))
    print(f'installed set {a.install} into public/sfx/ (sting-loop.mp3, sig-verse.mp3, sting-full.mp3)')
    sys.exit(0)

for k, mf in enumerate(matches, 1):
    rng = np.random.default_rng(a.seed + k)
    s, b = strike(mf), bloom(rng)
    loop = np.zeros((int(0.6 * SR), 2)); place(loop, s, 0, 1.0); place(loop, b, 0.05, 0.45)
    verse = np.zeros((int(1.65 * SR), 2)); place(verse, bloom(rng, 0.4, 0.06), 0, 0.25); place(verse, tone(a.root, a.interval), 0.05, 0.9)
    full = np.zeros((int(2.0 * SR), 2)); place(full, s, 0, 1.0); place(full, b, 0.05, 0.45); place(full, tone(a.root, a.interval), 0.32, 0.55)
    d = os.path.join(a.out, f'set{k}')
    save(fade(loop, 0, 0.1), os.path.join(d, 'sting-loop.mp3'))
    save(fade(verse, 0, 0.25), os.path.join(d, 'sig-verse.mp3'))
    save(fade(full, 0, 0.3), os.path.join(d, 'sting-full.mp3'))
    print(f'set{k}: strike from "{os.path.basename(mf)}", tone {a.root}5 + {a.interval} semitones → {d}/')
print(f'Listen (headphones AND the phone speaker at low volume), pick one, then: python3 tools/make_sting.py --install N')
