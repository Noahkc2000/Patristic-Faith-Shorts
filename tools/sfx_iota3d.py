#!/usr/bin/env python3
"""Sound for "One Letter" (3D) (same rules as the moral v2 sound) (FIX_moral_argument_v2.md, section A).
- NO music, pads, choirs or drones.
- One continuous room-tone bed matched to each space (cell / cold stage / hall / plain / space / crypt / church / night),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Writes out/iota3d_room.wav and out/iota3d_fx.wav (levels are set in tools/master_moral2.sh).
Usage: python3 tools/sfx_moral2.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
W = json.load(open('src/data/iota_words.json'))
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
    'and1': 'and it almost', 'listen': 'Listen', 'homo1': 'homoousios', 'homoi1': 'homoiousios', 'in300': 'In the 300s', 'taught': 'taught',
    'in325': 'In 325', 'church': 'the Church answered', 'oneword': 'with one word', 'same': 'the same essence as', 'then': 'Then compromise',
    'notsame': 'not the same', 'similar': 'just similar', 'extra': 'One extra', 'harmless': 'Harmless', 'while1': 'And for a while',
    'jerome': 'St. Jerome', 'bishop': 'One bishop', 'exiled': 'exiled', 'against': 'Athanasius against', 'why': 'Why fight', 'because': 'Because',
    'only': 'Only God', 'became': 'God became', 'every': 'Every Sunday', 'ofone': 'of one essence'}.items()}
T['oneend'] = at('One letter', T['every'])

def space(kind, n):
    x = rng.standard_normal(n)
    tt = np.arange(n) / SR
    if kind == 'desk':      # quiet scriptorium: soft low air
        y = filt(x, 'band', [120, 900]) * 0.7
    elif kind == 'church':
        y = filt(x, 'band', [160, 2400]) * 0.7 * (0.85 + 0.15 * np.sin(tt * 2 * np.pi * 0.4))
    elif kind == 'cell':
        y = filt(x, 'band', [120, 900]) * 0.8
    elif kind == 'harbour': # sea + breeze
        y = filt(x, 'band', [150, 1400]) * (0.7 + 0.3 * np.sin(tt * 2 * np.pi * 0.18) ** 2)
    elif kind == 'hall':    # big hall, faint murmur
        y = filt(x, 'band', [200, 2200]) * 0.7 * (0.8 + 0.2 * np.sin(tt * 2 * np.pi * 0.7))
    elif kind == 'space':
        y = filt(x, 'band', [150, 1200]) * 0.35
    elif kind == 'wind':    # open wind on the rock
        y = filt(x, 'band', [180, 1300]) * (0.6 + 0.4 * np.sin(tt * 2 * np.pi * 0.25) ** 2)
    else:                   # 'pit': close earthy air
        y = filt(x, 'band', [120, 700]) * 0.8
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'desk'), (T['and1'], 'church'), (T['listen'], 'cell'), (T['homo1'], 'desk'), (T['in300'], 'harbour'), (T['taught'], 'space'),
        (T['in325'], 'hall'), (T['same'], 'desk'), (T['then'], 'space'), (T['harmless'], 'hall'), (T['harmless'] + 1.3, 'cell'), (T['while1'] - 3.4, 'space'),
        (T['jerome'], 'desk'), (T['bishop'], 'hall'), (T['bishop'] + 1.86, 'cell'), (T['exiled'], 'harbour'), (T['exiled'] + 0.88, 'space'), (T['against'], 'wind'), (T['why'], 'cell'),
        (T['because'], 'pit'), (T['became'], 'space'), (T['every'], 'church'), (T['oneend'], 'desk')]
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


n_ = lambda sec: int(sec * SR)
def ring(f, sec, dec, parts=((1, 1, 1), (2.0, 0.4, 0.6), (2.76, 0.25, 0.45))):
    tt = np.arange(n_(sec)) / SR
    return sum(a * np.sin(2 * np.pi * f * m * tt) * np.exp(-tt / (dec * d)) for m, a, d in parts) * np.minimum(1, tt / 0.003)
def scratch(sec, strokes):
    x = np.zeros(n_(sec))
    for k in range(strokes):
        s0 = int(k / strokes * sec * SR); L = n_(sec / strokes * 0.8)
        c = filt(noise(L / SR), 'band', [2500, 7500]) * np.sin(np.linspace(0, np.pi, L)) ** 2 * (0.6 + 0.4 * np.abs(np.sin(np.arange(L) / SR * 90)))
        x[s0:s0 + len(c)] += c[:len(x) - s0]
    return x
put(0.0, scratch(0.5, 2), 0.7, 'quill writes the iota', 0.3)
put(T['and1'] + 0.35, filt(noise(1.2), 'band', [800, 5000]) * env(n_(1.2), 0.01, 0.25) * (0.5 + 0.5 * np.abs(np.sin(np.arange(n_(1.2)) / SR * 30))), 0.7, 'gold leaf cracking', 0.6)
put(T['homo1'] - 0.05, scratch(0.95, 5), 0.6, 'quill: homoousios', 0.3)
put(T['homoi1'] - 0.05, scratch(1.05, 6), 0.6, 'quill: homoiousios', 0.3)
put(T['oneword'] - 0.2, filt(noise(0.6), 'band', [900, 5000]) * np.sin(np.linspace(0, np.pi, n_(0.6))) ** 2, 0.5, 'scroll raised', 0.6)
put(T['same'] + 0.3, filt(noise(0.5), 'band', [300, 2500]) * np.sin(np.linspace(0, np.pi, n_(0.5))) ** 2, 0.5, 'flame catches (lamp lit)', 0.4)
fl = np.zeros(n_(1.2))
for k in range(10):
    s0 = int(k * 0.1 * SR); c = filt(noise(0.06), 'band', [1200, 6000]) * env(n_(0.06), 0.003, 0.02); fl[s0:s0 + len(c)] += c
put(T['then'] + 0.4, fl, 0.45, 'scrolls flutter out', 0.4)
put(T['notsame'] + 0.1, ring(2600, 0.6, 0.12) + ring(3100, 0.6, 0.1) * 0.6, 0.55, 'coins set down (clink)', 0.4)
put(T['similar'] - 0.15, filt(noise(0.6), 'band', [1500, 6000]) * np.sin(np.linspace(0, np.pi, n_(0.6))), 0.6, 'coin scratched', 0.3)
tt = np.arange(n_(0.35)) / SR
put(T['extra'], np.sin(2 * np.pi * (500 + 500 * tt) * tt) * env(n_(0.35), 0.005, 0.08), 0.35, 'iota hop (soft pluck)', 0.3)
put(T['jerome'] + 0.2, scratch(1.2, 4), 0.5, 'Jerome writing', 0.5)
# (no signing is shown in the 3D version, so no pen sound here)
cr = np.zeros(n_(0.8)); tt = np.arange(len(cr)) / SR
cr += np.sin(2 * np.pi * (180 + 60 * tt) * tt) * (0.4 + 0.6 * np.abs(np.sin(tt * 35))) * np.sin(np.linspace(0, np.pi, len(cr)))
put(T['exiled'] + 0.1, filt(cr, 'band', [150, 1500]), 0.4, 'ship timbers creak (night departure)', 0.5)
put(T['because'] + 0.6, filt(noise(0.9), 'band', [200, 2000]) * env(n_(0.9), 0.02, 0.3), 0.6, 'earth slides (pit)', 0.4)
put(T['every'] + 0.05, ring(784, 2.0, 0.8), 0.45, 'church bell', 1.0)
put(T['oneend'] + 0.05, scratch(0.3, 1), 0.5, 'quill touches the iota', 0.3)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/iota3d_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/iota3d_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(sorted(log), open('out/iota3d_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in log))
