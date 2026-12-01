#!/usr/bin/env python3
"""Code-generated (royalty-free) sound design for "Can God Die?". Every sound sits on a word time.
Writes out/god_sfx.wav (effects) and out/god_bed.wav (choir/drone bed, ducked under the voice later).
Usage: python3 tools/sfx_god.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(11)
W = json.load(open('src/data/god_words.json'))
n = lambda s: re.sub(r"[^a-z0-9]", '', s.lower().replace("'", ''))
sfx = np.zeros(N); bed = np.zeros(N)

def at(phrase, after=0.0):
    toks = [n(x) for x in phrase.split()]
    for i in range(len(W) - len(toks) + 1):
        if W[i]['start'] < after - 1e-3:
            continue
        if all(n(W[i + k]['word']) == t for k, t in enumerate(toks)):
            return W[i]['start']
    raise SystemExit(f'phrase not found: {phrase}')


def bp(x, lo, hi, order=2):
    b, a = butter(order, [lo / (SR / 2), min(hi / (SR / 2), 0.99)], 'band')
    return lfilter(b, a, x)


def lp(x, f, order=2):
    b, a = butter(order, f / (SR / 2), 'low')
    return lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = butter(order, f / (SR / 2), 'high')
    return lfilter(b, a, x)


def env(nn, att, dec):
    t = np.arange(nn) / SR
    e = np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / max(dec, 1e-4))
    return e


def add(buf, t0, x, gain=1.0):
    i = int(t0 * SR)
    if i < 0:
        x = x[-i:]; i = 0
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i] * gain


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def tone(freq, sec, partials=((1, 1),)):
    t = np.arange(int(sec * SR)) / SR
    return sum(a * np.sin(2 * np.pi * freq * m * t) for m, a in partials)


def whoosh(t0, dur=0.32, gain=0.7):
    nn = int(dur * SR)
    lo = bp(noise(dur), 300, 1200); hi = bp(noise(dur), 1200, 4000)
    u = np.linspace(0, 1, nn)
    y = lo * (1 - u) + hi * u  # the pitch of the air rises through the move
    add(sfx, t0, y * np.sin(np.pi * u) ** 2, gain)


def heartbeat(t0, gain=0.9):
    for d, g in ((0, 1.0), (0.18, 0.7)):
        x = tone(52, 0.25) * env(int(0.25 * SR), 0.004, 0.06)
        add(sfx, t0 + d, x, gain * g)


def choir(t0, t1, chord, gain, fade=1.5):
    dur = t1 - t0
    nn = int(dur * SR); tt = np.arange(nn) / SR
    x = np.zeros(nn)
    for i, f in enumerate(chord):
        vib = 1 + 0.004 * np.sin(2 * np.pi * (5 + i * 0.3) * tt + i)
        ph = 2 * np.pi * np.cumsum(f * vib) / SR
        x += np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    x = lp(x, 1600)
    e = np.minimum(1, tt / fade) * np.minimum(1, (dur - tt) / fade)
    add(bed, t0, x * e / len(chord), gain)


def shimmer(t0, dur=1.2, gain=0.25):
    for i in range(14):
        f = [1318, 1568, 1760, 2093, 2349, 2637][i % 6]
        add(sfx, t0 + i * dur / 14, tone(f, 0.6) * env(int(0.6 * SR), 0.002, 0.18), gain * 0.5)


def bell(t0, f0, gain, dec=2.5):
    dur = dec * 2.4
    nn = int(dur * SR); tt = np.arange(nn) / SR
    x = sum(a * np.sin(2 * np.pi * f0 * m * tt) * np.exp(-tt / (dec * d)) for m, a, d in ((1, 1, 1), (2.0, 0.6, 0.7), (2.76, 0.45, 0.5), (5.4, 0.25, 0.3), (0.5, 0.4, 1.3)))
    add(sfx, t0, x * np.minimum(1, tt / 0.003), gain)


def write(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())



T = {k: at(p) for k, p in {
    'sing': 'sing', 'shocking': 'shocking', 'that': 'that Christ', 'holy': 'Holy', 'crucified': 'crucified', 'so1': 'So can',
    'if1': 'If God', 'held': 'held', 'three': 'three days', 'but1': 'But if', 'save': 'save', 'christ2': 'Christ is one',
    'fullyGod': 'fully God', 'united': 'united', 'so2': 'So who', 'truly': 'truly', 'stJohn': 'St. John', 'chop': 'Chop',
    'sun': 'sun shines', 'falls': 'falls', 'sunlight': 'sunlight', 'and3': 'And when', 'soul': 'soul', 'as1': 'As the Church',
    'inThe': 'In the tomb', 'tomb': 'tomb', 'hades': 'Hades', 'throne': 'throne', 'all': 'all at once', 'death1': 'Death swallowed',
    'body': 'body', 'found': 'found', 'inside': 'inside', 'thats': "That's why", 'trampled': 'trampled'}.items()}
T['body'] = at('body', T['death1'])
T['death2'] = at('death', at('by death'))

D = [146.8, 220.0, 293.7, 349.2]; F = [174.6, 261.6, 349.2, 440.0]; G = [196.0, 293.7, 392.0, 493.9]


def chant(t0, t1, gain=0.3):
    """A Byzantine-style choir: an ison drone on D with a simple chant line above it."""
    dur = t1 - t0; nn = int(dur * SR); tt = np.arange(nn) / SR
    ison = sum(a * np.sin(2 * np.pi * f * tt * (1 + 0.003 * np.sin(2 * np.pi * 4.8 * tt + f))) for f, a in ((73.4, 1), (146.8, 0.7), (220.2, 0.25)))
    notes = [293.7, 329.6, 349.2, 392.0, 349.2, 329.6, 293.7, 329.6]
    seg = dur / len(notes); line = np.zeros(nn)
    for i, f in enumerate(notes):
        a = int(i * seg * SR); b = min(nn, int((i + 1) * seg * SR)); u = np.arange(b - a) / SR
        ph = 2 * np.pi * f * u * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * u))
        line[a:b] = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * np.minimum(1, np.minimum(u / 0.08, (u[-1] - u + 1e-3) / 0.08))
    x = lp(ison * 0.5 + line * 0.5, 1800)
    e = np.minimum(1, tt / 0.4) * np.minimum(1, (dur - tt) / 0.4)
    add(bed, t0, x * e, gain)


# 1. the Liturgy: bell on frame 1, the choir chanting
bell(0.0, 392.0, 0.3, 2.5)
chant(0.0, T['that'] + 0.2, 0.45)
add(sfx, 0.0, lp(noise(1.2), 900) * np.sin(np.linspace(0, np.pi, int(1.2 * SR))), 0.3)  # the pull-back swell
shimmer(T['holy'] - 0.1, 1.0, 0.18)
choir(T['that'], T['crucified'], F, 0.25, 0.4)
# crucified: a deep hit, then a dark drone
for hit in (T['crucified'],):
    nn = int(1.8 * SR); tt = np.arange(nn) / SR
    add(sfx, hit, np.sin(2 * np.pi * (60 * np.exp(-tt * 2) + 36) * tt) * np.exp(-tt * 2) + lp(noise(1.8), 140) * np.exp(-tt * 7) * 0.6, 1.0)
choir(T['crucified'], T['if1'] + 0.3, D, 0.3, 0.5)
add(bed, T['so1'], lp(noise(T['if1'] - T['so1']), 400), 0.05)
# the universe: air, golden threads, three day-chimes
nn = int((T['but1'] - T['if1']) * SR); tt = np.arange(nn) / SR
add(bed, T['if1'], (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt)) * np.minimum(1, tt / 1.0) * np.minimum(1, (tt[-1] - tt) / 0.4), 0.2)
shimmer(T['held'], 1.3, 0.22)
for d in range(3):
    add(sfx, T['three'] + (d + 0.6) * (T['but1'] - T['three']) / 3, tone(880 + d * 110, 0.8) * env(int(0.8 * SR), 0.002, 0.25), 0.25)
# one lone man: wind, then a swell as the whole world appears
dur = T['christ2'] - T['but1']
add(sfx, T['but1'], bp(noise(dur), 200, 800) * np.minimum(1, np.arange(int(dur * SR)) / (0.5 * SR)), 0.25)
choir(T['save'] - 0.4, T['christ2'] + 0.2, D, 0.25, 0.5)
# Christ: a bell and a warm pad; the forge
bell(T['christ2'], 523.3, 0.3)
choir(T['christ2'], T['united'] + 0.2, F, 0.3, 0.5)
shimmer(T['fullyGod'] - 0.1, 0.9, 0.2)
dur = T['so2'] - T['united'] + 0.1
cr = hp(noise(dur), 1500) * (rng.random(int(dur * SR)) > 0.9985) * 6
add(sfx, T['united'], lp(noise(dur), 500) * 0.6 + cr, 0.45)  # roar and crackle of the fire
add(sfx, T['united'] + 0.1, tone(1200, 1.2, ((1, 1), (2.7, 0.5), (5.1, 0.25))) * env(int(1.2 * SR), 0.001, 0.3), 0.25)  # ring of iron
# the cross again: dark pad, a hit on "truly"
choir(T['so2'], T['stJohn'] + 0.3, D, 0.3, 0.5)
nn = int(1.2 * SR); tt = np.arange(nn) / SR
add(sfx, T['truly'], np.sin(2 * np.pi * (70 * np.exp(-tt * 2.5) + 40) * tt) * np.exp(-tt * 2.5), 0.7)
# the sun and the tree: birds, four chops, a creak, the fall
dur = T['and3'] - T['stJohn']
for b in range(7):
    t0 = T['stJohn'] + rng.random() * dur * 0.8
    nn = int(0.25 * SR); tt = np.arange(nn) / SR
    add(sfx, t0, np.sin(2 * np.pi * (2800 + 900 * np.sin(2 * np.pi * 18 * tt)) * tt) * env(nn, 0.01, 0.08), 0.06)
choir(T['stJohn'], T['and3'] + 0.3, G, 0.2, 0.6)
for c in (T['chop'] + 0.1, T['chop'] + 0.75, T['sun'] - 0.05, T['sun'] + 0.6):
    add(sfx, c, lp(noise(0.25), 1200) * env(int(0.25 * SR), 0.001, 0.04) + tone(180, 0.25) * env(int(0.25 * SR), 0.001, 0.05) * 0.5, 0.9)
nn = int(0.6 * SR); tt = np.arange(nn) / SR
add(sfx, T['falls'] - 0.6, bp(noise(0.6), 300, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * tt)) * np.sin(np.pi * tt / 0.6), 0.5)  # creak
whoosh(T['falls'] - 0.1, 0.7, 0.6)
add(sfx, T['falls'] + 0.65, lp(noise(0.8), 220) * env(int(0.8 * SR), 0.003, 0.2), 1.0)  # the trunk hits the ground
shimmer(T['sunlight'] - 0.1, 1.2, 0.22)
# the echo on the cross: warm swell, light going down
choir(T['and3'], T['as1'] + 0.2, F, 0.3, 0.5)
nn = int(1.6 * SR); tt = np.arange(nn) / SR
add(sfx, T['soul'], np.sin(2 * np.pi * (440 * np.exp(-tt * 0.8)) * tt) * env(nn, 0.05, 0.6), 0.15)
# the Church sings
chant(T['as1'] - 0.1, T['inThe'] + 0.6, 0.45)
# tomb / Hades / throne: a soft whoosh as each panel arrives; all at once: chord + bell
for p in (T['tomb'] - 0.25, T['hades'] - 0.2, T['throne'] - 0.2):
    whoosh(p, 0.3, 0.45)
choir(T['inThe'], T['death1'] + 0.2, D, 0.22, 0.5)
choir(T['all'] - 0.1, T['death1'] + 0.2, G, 0.32, 0.3)
bell(T['all'], 392.0, 0.3, 2.0)
# death swallowed a body: rumble, the jaws slam, stone cracks, light bursts
dur = T['found'] - T['death1']
add(sfx, T['death1'], lp(noise(dur), 120) * np.minimum(1, np.arange(int(dur * SR)) / (0.3 * SR)), 0.6)
add(sfx, T['body'] - 0.05, lp(noise(0.9), 160) * env(int(0.9 * SR), 0.002, 0.25), 1.0)
for c in range(8):
    add(sfx, T['found'] + 0.05 + c * 0.07, hp(noise(0.06), 1500) * env(int(0.06 * SR), 0.0005, 0.02), 0.6)
nn = int(2.0 * SR); tt = np.arange(nn) / SR
add(sfx, T['inside'], lp(noise(2.0), 300) * np.exp(-tt * 2.5) + np.sin(2 * np.pi * 48 * tt) * np.exp(-tt * 1.5), 1.0)
shimmer(T['inside'], 1.0, 0.3)
# He trampled down death by death: bell, stomp, bright choir, the final bell ringing out
bell(T['thats'], 523.3, 0.3)
choir(T['thats'] - 0.1, TOTAL + 0.5, G, 0.38, 0.4)
add(sfx, T['trampled'], lp(noise(0.6), 180) * env(int(0.6 * SR), 0.002, 0.15), 1.0)
bell(T['death2'], 196.0, 0.45, 3.0)
bell(T['death2'] + 1.0, 293.7, 0.25, 2.0)

peak = max(np.abs(sfx).max(), 1e-6); write('out/god_sfx.wav', sfx * (0.9 / peak) if peak > 0.9 else sfx)
peakb = max(np.abs(bed).max(), 1e-6); write('out/god_bed.wav', bed * (0.9 / peakb) if peakb > 0.9 else bed)
print('sfx + bed written')
