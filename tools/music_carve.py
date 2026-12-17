#!/usr/bin/env python3
"""MUSIC CARVE — clear a POCKET for the voice inside the score instead of pumping the whole music level
(skill .claude/skills/channel-growth/, references/SOUND_UPGRADE.md §2). OPT-IN: nothing changes unless a video uses its output.

Why: the MusicBed ducks the WHOLE score 10 dB under every word (−28 → −38 dB). On a phone that sounds like the music
breathing in and out, and under speech the score almost disappears. Film mixers do it the other way: they keep the music's
body (lows, air) and take out only what fights the voice — the melody / the 250 Hz–4 kHz band where speech intelligibility
lives (1–4 kHz) and where phone speakers play loudest (≈ 500 Hz–4 kHz). This tool does that with the word timings:

  BAND MODE (any score): split into low / voice band / high with zero-phase filters (they sum back to the exact original),
  lower ONLY the voice band by --depth dB while words are spoken (pauses ≥ --bridge s let it come back), smooth attack /
  release, then sum. Lows and air keep playing, so the score stays present under the narration.
  STEM MODE (--stems): give the score's stems (e.g. from ElevenLabs stem separation, tools/make_score_plan.py --stems) with a
  duck depth each — melody 10 dB, pads 3 dB, bass 0 — and they are mixed back into one bed. This is the "mix without the
  lead melody under dialogue" delivery film composers give.

USE
  python3 tools/music_carve.py score.mp3 src/data/NAME_words.json public/sfx/carved/NAME_score.wav [--depth 7] [--offset 0]
  python3 tools/music_carve.py --stems melody.wav:10 pads.wav:3 bass.wav:0 --words src/data/NAME_words.json out.wav
  then: bash tools/prep_music_bed.sh out.wav public/sfx/music_NAME.mp3   (the −20 dB copy for <MusicBed fileDb={-20}>)
  and in the video: <MusicBed … duck={-34}>  (a carved bed needs only ~6 dB of whole-level ducking instead of 10 —
  the voice band is already clear; listen on the phone speaker at low volume and on headphones).
--offset = where the music starts relative to the voice, in seconds (MusicBed `from` / fps).
It prints how much the voice band dropped under speech and how much the low band kept, so you can see it worked."""
import argparse, json, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfiltfilt

SR = 44100
ap = argparse.ArgumentParser()
ap.add_argument('music', nargs='?')
ap.add_argument('words_pos', nargs='?')
ap.add_argument('out', nargs='?')
ap.add_argument('--words')
ap.add_argument('--stems', nargs='+', help='file:depth_dB … (stem mode)')
ap.add_argument('--depth', type=float, default=7.0, help='dB taken out of the voice band while words are spoken (band mode)')
ap.add_argument('--band', default='250-4000', help='voice pocket in Hz (default 250-4000)')
ap.add_argument('--bridge', type=float, default=0.3, help='pauses shorter than this stay ducked (s)')
ap.add_argument('--attack', type=float, default=0.08)
ap.add_argument('--release', type=float, default=0.25)
ap.add_argument('--offset', type=float, default=0.0, help='music start time relative to the voice (s)')
a = ap.parse_args()
if a.stems:
    words_file, out = a.words, a.music  # positional: out only
    if not words_file or not out:
        sys.exit('stem mode: music_carve.py --stems a.wav:10 b.wav:3 --words words.json out.wav')
else:
    if not (a.music and a.words_pos and a.out):
        sys.exit('band mode: music_carve.py score.mp3 words.json out.wav')
    words_file, out = a.words_pos, a.out


def load(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def save(x, path):
    import os
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    peak = np.max(np.abs(x))
    if peak > 0.999:  # never clip; carving only removes energy, so this only guards odd stem sums
        x = x / peak * 0.999
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', path],
                   input=x.astype(np.float32).tobytes(), check=True)


def speech_intervals(words, bridge):
    out = []
    for w in sorted(words, key=lambda w: w['start']):
        if out and w['start'] - out[-1][1] < bridge:
            out[-1][1] = max(out[-1][1], w['end'])
        else:
            out.append([w['start'], w['end']])
    return out


def duck_curve(n, intervals, depth_db, attack, release, offset):
    """Gain (linear) per sample: −depth inside speech, eased in `attack` s before a word and out `release` s after it."""
    t = np.arange(n) / SR + offset          # music sample → voice time
    k = np.zeros(n)                          # 1 = fully ducked
    sm = lambda x: np.clip(x, 0, 1) ** 2 * (3 - 2 * np.clip(x, 0, 1))
    for s, e in intervals:
        lo, hi = np.searchsorted(t, s - attack), np.searchsorted(t, e + release)
        if hi <= lo:
            continue
        tt = t[lo:hi]
        v = np.where(tt < s, sm(1 - (s - tt) / attack), np.where(tt <= e, 1.0, sm(1 - (tt - e) / release)))
        k[lo:hi] = np.maximum(k[lo:hi], v)
    return 10 ** (-depth_db * k / 20), k


def band_db(x, mask, lo, hi):
    sos = butter(4, [lo, hi], 'band', fs=SR, output='sos')
    y = sosfiltfilt(sos, x, axis=0)
    return 10 * np.log10(np.mean(y[mask] ** 2) + 1e-12)


words = json.load(open(words_file, encoding='utf-8'))
iv = speech_intervals(words, a.bridge)
if a.stems:
    mix = None
    for spec in a.stems:
        path, _, d = spec.rpartition(':')
        x = load(path)
        g, k = duck_curve(len(x), iv, float(d), a.attack, a.release, a.offset)
        x = x * g[:, None]
        mix = x if mix is None else (np.pad(mix, ((0, max(0, len(x) - len(mix))), (0, 0)))[:max(len(mix), len(x))] +
                                     np.pad(x, ((0, max(0, len(mix) - len(x))), (0, 0))))
        print(f'  stem {path}: −{float(d):g} dB under speech')
    save(mix, out)
    print(f'carved stem bed → {out}')
    sys.exit(0)

f1, f2 = (float(v) for v in a.band.split('-'))
x = load(a.music)
low = sosfiltfilt(butter(4, f1, 'low', fs=SR, output='sos'), x, axis=0)
high = sosfiltfilt(butter(4, f2, 'high', fs=SR, output='sos'), x, axis=0)
mid = x - low - high                         # exact remainder: low + mid + high == x
g, k = duck_curve(len(x), iv, a.depth, a.attack, a.release, a.offset)
y = low + high + mid * g[:, None]
save(y, out)
m = k > 0.99
if m.any():
    print(f'under speech: voice band 1–4 kHz {band_db(x, m, 1000, 4000):.1f} → {band_db(y, m, 1000, 4000):.1f} dB, '
          f'low band 60–200 Hz {band_db(x, m, 60, 200):.1f} → {band_db(y, m, 60, 200):.1f} dB (kept)')
print(f'carved bed → {out}  (pocket {f1:g}–{f2:g} Hz, −{a.depth:g} dB under {len(iv)} speech stretches)')
