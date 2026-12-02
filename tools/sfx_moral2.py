#!/usr/bin/env python3
"""v2 sound for "Who Decides What's Evil?" (FIX_moral_argument_v2.md, section A).
- NO music, pads, choirs or drones.
- One continuous room-tone bed matched to each space (cell / cold stage / hall / plain / space / crypt / church / night),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Writes out/moral2_room.wav and out/moral2_fx.wav (levels are set in tools/master_moral2.sh).
Usage: python3 tools/sfx_moral2.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(21)
W = json.load(open('src/data/moral_words.json'))
nrm = lambda s: re.sub(r"[^a-z0-9]", '', s.lower().replace("'", ''))


def at(phrase, after=0.0):
    toks = [nrm(x) for x in phrase.split()]
    for i in range(len(W) - len(toks) + 1):
        if W[i]['start'] < after - 1e-3:
            continue
        if all(nrm(W[i + k]['word']) == tk for k, tk in enumerate(toks)):
            return W[i]['start']
    raise SystemExit(f'phrase not found: {phrase}')


def end_of(phrase, after=0.0):
    toks = [nrm(x) for x in phrase.split()]
    for i in range(len(W) - len(toks) + 1):
        if W[i]['start'] < after - 1e-3:
            continue
        if all(nrm(W[i + k]['word']) == tk for k, tk in enumerate(toks)):
            return W[i + len(toks) - 1]['end']


def filt(x, kind, f, order=2):
    b, a = butter(order, (np.array(f) / (SR / 2)).tolist() if isinstance(f, (list, tuple)) else f / (SR / 2), kind)
    return lfilter(b, a, x)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def fades(x, ms=15):
    n = min(len(x) // 2, int(ms / 1000 * SR))
    if n > 0:
        x[:n] *= np.linspace(0, 1, n)
        x[-n:] *= np.linspace(1, 0, n)
    return x


def env(n, att, dec):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(att, 1e-4)) * np.exp(-t / max(dec, 1e-4))


def tone(f, sec, parts=((1, 1),)):
    t = np.arange(int(sec * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * m * t) for m, a in parts)


T = {k: at(p) for k, p in {
    'you': 'You', 'society': 'Society', 'slavery': 'slavery', 'vote': 'vote', 'evolution': 'Evolution', 'but': 'But you',
    'everywhere': 'Everywhere', 'always': 'Always', 'so': 'So where', 'answer': 'answer', 'basil': 'St. Basil', 'lack': "It's a lack",
    'darkness': 'darkness', 'absence': 'absence', 'light': 'light', 'and2': 'And the Good', 'made': 'made up', 'christ': 'Christ said',
    'chrys': 'St. John', 'so2': 'So every', 'real': 'The real', 'exists': 'exists', 'whether': "It's whether"}.items()}
T['good3'] = at('Good', T['whether'])
T['freeze'] = T['but'] - 0.5

# ---------- continuous room tone, matched to each space ----------
def space(kind, n):
    x = noise(n / SR)
    if kind == 'cell':      # small stone room: soft low air
        y = filt(x, 'band', [120, 900]) * 0.8
    elif kind == 'stage':   # open cold space: airy hiss
        y = filt(x, 'band', [300, 4000]) * 0.5
    elif kind == 'hall':    # bigger hall with a faint murmur of people
        y = filt(x, 'band', [200, 2200]) * 0.7 * (0.8 + 0.2 * np.sin(np.arange(n) / SR * 2 * np.pi * 0.7))
    elif kind == 'plain':   # wind over a plain
        y = filt(x, 'band', [180, 1500]) * (0.7 + 0.3 * np.sin(np.arange(n) / SR * 2 * np.pi * 0.35))
    elif kind == 'space':   # near-silent air
        y = filt(x, 'band', [150, 1200]) * 0.35
    elif kind == 'crypt':   # larger stone space, airy
        y = filt(x, 'band', [140, 1400]) * 0.85
    elif kind == 'church':  # church interior air
        y = filt(x, 'band', [160, 2600]) * 0.7
    else:                   # 'night': faint outdoor night air
        y = filt(x, 'band', [200, 3000]) * 0.5
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'cell'), (T['you'], 'stage'), (T['society'], 'hall'), (T['evolution'], 'plain'), (T['freeze'], 'cell'),
        (T['everywhere'], 'space'), (T['always'], 'cell'), (T['answer'], 'crypt'), (T['and2'], 'church'),
        (T['chrys'], 'church'), (T['so2'], 'stage'), (T['real'], 'cell'), (T['whether'], 'night')]
room = np.zeros(N)
XF = int(0.4 * SR)
for i, (t0, kind) in enumerate(plan):
    t1 = plan[i + 1][0] if i + 1 < len(plan) else TOTAL
    a = max(0, int(t0 * SR) - XF // 2); b = min(N, int(t1 * SR) + XF // 2)
    seg = space(kind, b - a)
    w = np.ones(b - a)
    if i > 0: w[:XF] = np.linspace(0, 1, XF)
    if i + 1 < len(plan): w[-XF:] = np.linspace(1, 0, XF)
    room[a:b] += seg * w

# ---------- a small-room reverb shared by every effect in a space ----------
def reverb(x, size=0.35, mix=0.22):
    n = int(size * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / (size * SR / 5))
    ir = filt(ir, 'low', 6000)
    wet = fftconvolve(x, ir)[:len(x)]
    wet /= (np.max(np.abs(wet)) + 1e-9) / (np.max(np.abs(x)) + 1e-9)
    return x * (1 - mix) + wet * mix


fx = np.zeros(N)
log = []


def put(t0, x, gain, name, size=0.35):
    x = filt(x, 'high', 130, 2)          # no sub-bass
    x = filt(x, 'low', 9000, 1)          # tame harshness
    x = reverb(fades(x.copy()), size)
    x = fades(x / (np.max(np.abs(x)) + 1e-9) * gain, 15)
    i = int(t0 * SR); j = min(N, i + len(x))
    fx[i:j] += x[: j - i]
    log.append((round(t0, 2), name))


# 1. match strike (0 s)
put(0.0, filt(noise(0.35), 'band', [1500, 7000]) * env(int(0.35 * SR), 0.002, 0.06) + filt(noise(0.35), 'band', [300, 1200]) * env(int(0.35 * SR), 0.03, 0.15) * 0.6, 1.0, 'match strike')
# 2. soft coin-flip tick (~4 s)
for k in range(2):
    put(T['you'] + 0.6 + k * 0.62, tone(3200, 0.05) * env(int(0.05 * SR), 0.001, 0.012), 0.45, 'coin tick')
# 3. soft split-flap flutter (as the board lands on GOOD)
fl = np.zeros(int(0.7 * SR))
for k in range(18):
    s0 = int(k * 0.035 * SR)
    c = filt(noise(0.012), 'band', [1800, 6000]) * env(int(0.012 * SR), 0.0005, 0.003)
    fl[s0:s0 + len(c)] += c * (0.6 + 0.4 * rng.random())
put(T['slavery'], fl, 0.6, 'split-flap flutter', 0.5)
# 4. gentle glass crack + tinkle at the shatter (not an explosion)
gl = filt(noise(0.9), 'high', 3000) * env(int(0.9 * SR), 0.002, 0.08) * 0.5
for k in range(14):
    s0 = int(rng.random() * 0.6 * SR)
    p = tone(2600 + rng.random() * 3200, 0.25) * env(int(0.25 * SR), 0.001, 0.05)
    gl[s0:s0 + len(p)] += p * 0.35
put(T['but'], gl, 0.7, 'glass tinkle', 0.6)
# 5. page turn (the book opens / a page turns)
put(T['so'] + 0.9, filt(noise(0.45), 'band', [1200, 6000]) * np.sin(np.linspace(0, np.pi, int(0.45 * SR))) ** 3, 0.55, 'page turn')
# 6. candle snuff
put(T['darkness'], filt(noise(0.3), 'band', [300, 2000]) * env(int(0.3 * SR), 0.004, 0.06), 0.55, 'candle snuff', 0.8)
# 7. soft high shimmer as the light returns
sh = np.zeros(int(1.2 * SR))
for k, f in enumerate([1568, 2093, 2349, 2637, 3136]):
    s0 = int(k * 0.14 * SR); p = tone(f, 0.6) * env(int(0.6 * SR), 0.01, 0.2); sh[s0:s0 + len(p)] += p
put(T['absence'] + 0.2, sh, 0.35, 'soft shimmer (light returns)', 0.8)
# 8. paper rustle as the scroll dissolves
put(T['made'] - 0.1, filt(noise(0.8), 'band', [1500, 7000]) * (0.5 + 0.5 * np.abs(np.sin(np.arange(int(0.8 * SR)) / SR * 40))) * np.sin(np.linspace(0, np.pi, int(0.8 * SR))), 0.45, 'paper rustle')
# 9. two soft page turns (the monk's hand turns the pages in the closing insert)
for k, t0 in enumerate([T['real'] + 0.4, T['exists'] - 0.5]):
    put(t0, filt(noise(0.45), 'band', [1200, 6000]) * np.sin(np.linspace(0, np.pi, int(0.45 * SR))) ** 3, 0.5, f'page turn {k + 2}')
# 10. one gentle, short, high church bell at the end
n = int(2.2 * SR); tt = np.arange(n) / SR
bl = sum(a * np.sin(2 * np.pi * 784 * m * tt) * np.exp(-tt / (0.9 * d)) for m, a, d in ((1, 1, 1), (2.0, 0.4, 0.6), (2.76, 0.25, 0.45)))
put(T['good3'] - 0.05, bl * np.minimum(1, tt / 0.004), 0.5, 'church bell (soft, high)', 1.0)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/moral2_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/moral2_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(log, open('out/moral2_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in log))
