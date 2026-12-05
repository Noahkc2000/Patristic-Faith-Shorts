#!/usr/bin/env python3
"""Mixes voice + room tone + effects with exact level rules, writes the mix and the level-matched stems for QA.
Usage: python3 tools/mix_moral2.py vo_processed.wav TOTAL_SECONDS"""
import json, os, sys, wave
import numpy as np
from scipy.signal import lfilter

SR = 44100
vo_path, TOTAL = sys.argv[1], float(sys.argv[2])
N = int(TOTAL * SR)
P = os.environ.get('PREFIX', 'moral2')   # which video's room/fx files to mix (out/<P>_room.wav …)


def read(p):
    with wave.open(p) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
        ch = w.getnchannels()
    x = x.reshape(-1, ch).mean(1)
    out = np.zeros(N); out[:min(N, len(x))] = x[:N]
    return out


def write(p, x):
    st = np.stack([x, x], 1)
    with wave.open(p, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


db = lambda x: 20 * np.log10(np.maximum(x, 1e-9))
vo, room, fx = read(vo_path), read(f'out/{P}_room.wav'), read(f'out/{P}_fx.wav')
win = int(0.05 * SR)
rms = lambda x: np.sqrt(np.convolve(x ** 2, np.ones(win) / win, mode='same'))
vo_r = rms(vo)
speech = vo_r > np.max(vo_r) * 0.08
vo_level = np.sqrt(np.mean(vo[speech] ** 2))           # typical speech level
vo_peak_db = db(np.percentile(vo_r[speech], 95))

# room tone: 38 dB under the voice, everywhere
room *= (vo_level * 10 ** (-38 / 20)) / (np.sqrt(np.mean(room ** 2)) + 1e-12)

# effects: each event 12 dB under the voice level around it (or under typical speech level in pauses)
events = json.load(open(f'out/{P}_fx_list.json'))
fx_r = rms(fx)
gain = np.ones(N)
for k, (t0, name) in enumerate(events):
    a = int(t0 * SR); b = int(min(TOTAL, events[k + 1][0] if k + 1 < len(events) else TOTAL) * SR)
    seg_peak = np.max(fx_r[a:b]) if b > a else 1e-9
    around = vo_r[max(0, a - SR):min(N, b + SR)]
    ref_db = db(np.percentile(around, 95)) if np.any(around > np.max(vo_r) * 0.08) else vo_peak_db
    g = 10 ** ((ref_db - 12 - db(seg_peak)) / 20)
    gain[a:b] = g
fx *= gain
# duck the effects a further 5 dB while the narrator speaks (smoothed sidechain)
side = speech.astype(float)
alpha = 1 - np.exp(-1 / (0.08 * SR))
side = lfilter([alpha], [1, alpha - 1], side)
fx *= 10 ** (-5 * np.clip(side, 0, 1) / 20)

mix = vo + room + fx
# HIDDEN ENDING (owner 2026-12-05, docs/CHANNEL_DIRECTION.md §5): no audible wind-down — the sound keeps going to the
# cut and only a 0.25 s micro-fade removes the click, so the loop back to frame 1 feels continuous.
# END_FADE=1.5 restores the old "natural fade before the last frame".
import os
END_FADE = float(os.environ.get('END_FADE', 0.25))
fe = int((TOTAL - (0.1 if END_FADE > 0.5 else 0.0)) * SR); fs = fe - int(END_FADE * SR)
fade = np.ones(N); fade[fs:fe] = np.linspace(1, 0, fe - fs) ** 1.5; fade[fe:] = 0.0005 if fe < N else 1
for x in (mix,): x *= fade
vo_s, room_s, fx_s = vo * fade, room * fade, fx * fade
peak = np.max(np.abs(mix)); k = 0.5 / peak
write(f'out/{P}_mix.wav', mix * k)
write(f'out/{P}_stem_vo.wav', vo_s * k); write(f'out/{P}_stem_room.wav', room_s * k); write(f'out/{P}_stem_fx.wav', fx_s * k)
print(f'mixed: room tone at -38 dB, {len(events)} effects at -12 dB under the voice (+5 dB ducking under speech)')
