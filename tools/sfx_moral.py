#!/usr/bin/env python3
"""Code-generated (royalty-free) sound design for "Who Decides What's Evil?".
Every sound is placed on a word time from src/data/moral_words.json.
Writes out/moral_sfx.wav (effects) and out/moral_bed.wav (drone + choir pad bed, ducked under the voice later).
Usage: python3 tools/sfx_moral.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR) + SR
rng = np.random.default_rng(7)
W = json.load(open('src/data/moral_words.json'))
n = lambda s: re.sub(r"[^a-z0-9]", '', s.lower().replace("'", ''))


def at(phrase, after=0.0):
    toks = [n(x) for x in phrase.split()]
    for i in range(len(W) - len(toks) + 1):
        if W[i]['start'] < after - 1e-3:
            continue
        if all(n(W[i + k]['word']) == t for k, t in enumerate(toks)):
            return W[i]['start']
    raise SystemExit(f'phrase not found: {phrase}')


def end_of(phrase, after=0.0):
    toks = [n(x) for x in phrase.split()]
    for i in range(len(W) - len(toks) + 1):
        if W[i]['start'] < after - 1e-3:
            continue
        if all(n(W[i + k]['word']) == t for k, t in enumerate(toks)):
            return W[i + len(toks) - 1]['end']


T = {}
T['you'] = at('You'); T['society'] = at('Society'); T['good'] = at('good', T['society']); T['vote'] = at('vote')
T['evolution'] = at('Evolution'); T['cruelty'] = at('cruelty'); T['survival'] = at('survival'); T['but'] = at('But')
T['know'] = at('know'); T['everywhere'] = at('Everywhere'); T['always'] = at('Always'); T['so'] = at('So where')
T['answer'] = at('answer'); T['because'] = at('because'); T['basil'] = at('St. Basil'); T['darkness'] = at('darkness')
T['absence'] = at('absence'); T['light'] = at('light'); T['and2'] = at('And the Good'); T['made'] = at('made up')
T['christ1'] = at('Christ said'); T['goodness'] = at('Goodness'); T['chrys'] = at('St. John'); T['planted'] = at('planted')
T['conscience'] = at('conscience'); T['so2'] = at('So every'); T['measuring'] = at('measuring'); T['someone'] = at('Someone')
T['real'] = at('The real'); T['exists'] = at('exists'); T['whether2'] = at("It's whether"); T['good3'] = at('Good', T['whether2'])
T['freeze'] = T['but'] - 0.5

sfx = np.zeros(N); bed = np.zeros(N)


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


# ---- 1. match strike + the flame catching, low drone (until "But") ----
x = hp(noise(0.25), 1800) * env(int(0.25 * SR), 0.002, 0.05)
x += bp(noise(0.25), 3000, 9000) * env(int(0.25 * SR), 0.001, 0.02) * 0.6
add(sfx, 0.0, x, 0.9)
add(sfx, 0.08, lp(noise(0.9), 700) * env(int(0.9 * SR), 0.05, 0.35), 0.8)  # whoomp of the flame
t = np.arange(int(T['but'] * SR)) / SR
drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 82.4 * t) + 0.3 * np.sin(2 * np.pi * 110.3 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.15 * t))
drone *= np.minimum(1, t / 1.5)
drone[-int(0.04 * SR):] *= np.linspace(1, 0, int(0.04 * SR))  # the drone drops out on "But"
add(bed, 0, drone, 0.22)

# ---- 2. coin-flip ticks while the thumb spins ----
k = 0
while True:
    tt = T['you'] + 0.2 + (k + 0.25) / 3.2
    if tt >= T['society'] - 0.15:
        break
    add(sfx, tt, bp(noise(0.03), 2500, 7000) * env(int(0.03 * SR), 0.0005, 0.006), 0.5)
    k += 1

# ---- whip-pan whooshes ----
def whoosh(t0, dur=0.32, gain=0.7):
    nn = int(dur * SR)
    lo = bp(noise(dur), 300, 1200); hi = bp(noise(dur), 1200, 4000)
    u = np.linspace(0, 1, nn)
    y = lo * (1 - u) + hi * u  # the pitch of the air rises through the move
    add(sfx, t0, y * np.sin(np.pi * u) ** 2, gain)


whoosh(T['society'] - 0.16); whoosh(T['evolution'] - 0.16)

# ---- 3. crowd murmur + split-flap clatter ----
dur = T['evolution'] - T['society']
m = bp(noise(dur), 250, 1200) * (0.6 + 0.4 * np.abs(np.sin(np.arange(int(dur * SR)) / SR * 2 * np.pi * 1.7)))
m *= np.minimum(1, np.arange(len(m)) / (0.3 * SR)) * np.minimum(1, (len(m) - np.arange(len(m))) / (0.2 * SR))
add(sfx, T['society'], m, 0.35)
for flip in (T['good'] - 0.3, T['vote']):
    for tile in range(4):
        for st in range(5):
            tt = flip + tile * 0.07 + st * 0.084
            add(sfx, tt, bp(noise(0.02), 1500, 6000) * env(int(0.02 * SR), 0.0003, 0.004), 0.7)
add(sfx, T['vote'], lp(noise(0.4), 200) * env(int(0.4 * SR), 0.003, 0.12), 0.9)  # thud with the shake

# ---- 4. wind on the plain, heartbeat during the hunt ----
dur = T['but'] - T['evolution']
wnd = bp(noise(dur), 200, 900) * (0.6 + 0.4 * np.sin(np.arange(int(dur * SR)) / SR * 2 * np.pi * 0.4))
wnd *= np.minimum(1, np.arange(len(wnd)) / (0.4 * SR))
add(sfx, T['evolution'], wnd, 0.35)


def heartbeat(t0, gain=0.9):
    for d, g in ((0, 1.0), (0.18, 0.7)):
        x = tone(52, 0.25) * env(int(0.25 * SR), 0.004, 0.06)
        add(sfx, t0 + d, x, gain * g)


for hb in (T['cruelty'], T['cruelty'] + 0.75, T['survival'], T['survival'] + 0.55):
    heartbeat(hb)

# ---- freeze, crack, shatter ----
add(sfx, T['freeze'], lp(noise(0.5), 300) * env(int(0.5 * SR), 0.002, 0.15), 0.9)
for c in range(6):
    add(sfx, T['freeze'] + 0.18 + c * 0.035, hp(noise(0.03), 3000) * env(int(0.03 * SR), 0.0003, 0.008), 0.6)
sh = hp(noise(1.0), 2500) * env(int(1.0 * SR), 0.001, 0.18)
add(sfx, T['but'], sh, 0.9)
for p in range(26):
    f = 2500 + rng.random() * 5000
    add(sfx, T['but'] + rng.random() * 0.7, tone(f, 0.25) * env(int(0.25 * SR), 0.001, 0.04), 0.12)

# ---- 6. two deep hits ----
for hit in (T['everywhere'], T['always']):
    nn = int(1.6 * SR); tt = np.arange(nn) / SR
    x = np.sin(2 * np.pi * (70 * np.exp(-tt * 2) + 38) * tt) * np.exp(-tt * 2.2)
    x += lp(noise(1.6), 150) * np.exp(-tt * 8) * 0.6
    add(sfx, hit, x, 1.0)

# ---- 7. page turn, the dive ----
add(sfx, T['so'] + 0.05, bp(noise(0.5), 1500, 7000) * np.sin(np.linspace(0, np.pi, int(0.5 * SR))) ** 3, 0.5)
whoosh(T['answer'] - 0.5, 0.55, 0.8)

# ---- 8–10. room tone, choir pad bed from St. Basil, flame out, swell ----
dur = TOTAL - T['answer']
rt = lp(noise(dur), 300) * 0.5
add(bed, T['answer'], rt, 0.06)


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


D = [146.8, 220.0, 293.7, 349.2]   # D minor-ish, solemn
F = [174.6, 261.6, 349.2, 440.0]   # F major, warm
G = [196.0, 293.7, 392.0, 493.9]   # G major, bright
choir(T['basil'] - 0.3, T['darkness'] + 0.1, D, 0.35)
add(sfx, T['darkness'], lp(noise(0.35), 900) * env(int(0.35 * SR), 0.005, 0.08), 0.7)  # the flame goes out
choir(T['light'] - 0.6, T['christ1'] + 0.2, F, 0.32, 0.8)
add(sfx, T['and2'] + 0.05, bp(noise(0.9), 2000, 8000) * (0.5 + 0.5 * np.abs(np.sin(np.arange(int(0.9 * SR)) / SR * 60))) * np.sin(np.linspace(0, np.pi, int(0.9 * SR))), 0.35)


def shimmer(t0, dur=1.2, gain=0.25):
    for i in range(14):
        f = [1318, 1568, 1760, 2093, 2349, 2637][i % 6]
        add(sfx, t0 + i * dur / 14, tone(f, 0.6) * env(int(0.6 * SR), 0.002, 0.18), gain * 0.5)


shimmer(T['made'] - 0.1)


def bell(t0, f0, gain, dec=2.5):
    dur = dec * 2.4
    nn = int(dur * SR); tt = np.arange(nn) / SR
    x = sum(a * np.sin(2 * np.pi * f0 * m * tt) * np.exp(-tt / (dec * d)) for m, a, d in ((1, 1, 1), (2.0, 0.6, 0.7), (2.76, 0.45, 0.5), (5.4, 0.25, 0.3), (0.5, 0.4, 1.3)))
    add(sfx, t0, x * np.minimum(1, tt / 0.003), gain)


bell(T['christ1'], 523.3, 0.35)
choir(T['christ1'], T['chrys'] + 0.4, G, 0.32, 0.6)
choir(T['goodness'] - 0.1, T['chrys'] + 0.4, [392.0, 587.3, 784.0], 0.2, 0.5)  # swell
choir(T['chrys'] - 0.2, T['so2'] + 0.3, F, 0.3, 0.7)
heartbeat(T['conscience'] - 0.05, 0.8)
add(sfx, T['conscience'], tone(440, 1.2, ((1, 1), (2, 0.3))) * env(int(1.2 * SR), 0.05, 0.4), 0.18)
shimmer(T['so2'] + 0.2, 2.2, 0.2)
add(sfx, T['measuring'] + 0.1, tone(1760, 0.6) * env(int(0.6 * SR), 0.001, 0.15), 0.25)
choir(T['so2'], T['real'] + 0.4, G, 0.28, 0.6)
choir(T['real'] - 0.2, TOTAL + 0.5, F, 0.3, 0.8)
add(sfx, T['exists'] + 0.12, lp(noise(0.35), 180) * env(int(0.35 * SR), 0.002, 0.07), 1.0)  # book thump
bell(T['good3'], 196.0, 0.45, 3.0)  # church bell, rings out over the final frame
bell(T['good3'] + 1.2, 196.0, 0.25, 2.0)


def write(path, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())


peak = max(np.abs(sfx).max(), 1e-6)
write('out/moral_sfx.wav', sfx * (0.9 / peak) if peak > 0.9 else sfx)
peakb = max(np.abs(bed).max(), 1e-6)
write('out/moral_bed.wav', bed * (0.9 / peakb) if peakb > 0.9 else bed)
print('sfx + bed written')
