#!/usr/bin/env python3
"""Sound for "Can God Die?" v5 (same rules as the moral v2 sound) (FIX_moral_argument_v2.md, section A).
- NO music, pads, choirs or drones.
- One continuous room-tone bed matched to each space (cell / cold stage / hall / plain / space / crypt / church / night),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Writes out/god5_room.wav and out/god5_fx.wav (levels are set in tools/master_moral2.sh).
Usage: python3 tools/sfx_moral2.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(21)
W = json.load(open('src/data/god2_words.json'))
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
    'that': 'that Christ', 'one': 'one of', 'was': 'was crucified', 'crucified': 'crucified', 'so1': 'So can', 'if1': 'If God',
    'but1': 'But if', 'christ2': 'Christ is one', 'united': 'united', 'never': 'never mixed', 'so2': 'So who', 'stjohn': 'St. John',
    'and3': 'And when', 'as1': 'As the Church', 'inthe': 'In the tomb', 'death1': 'Death swallowed', 'found': 'found', 'inside': 'inside',
    'thats': "That's why", 'by': 'by death'}.items()}

# ---------- continuous room tone, matched to each space ----------
def space(kind, n):
    x = rng.standard_normal(n)
    tt = np.arange(n) / SR
    if kind == 'church':    # big stone church: warm air, faint distant murmur
        y = filt(x, 'band', [160, 2400]) * 0.7 * (0.85 + 0.15 * np.sin(tt * 2 * np.pi * 0.4))
    elif kind == 'storm':   # wind + rain hiss on the hill
        y = filt(x, 'band', [200, 1400]) * (0.6 + 0.4 * np.sin(tt * 2 * np.pi * 0.23) ** 2) + filt(rng.standard_normal(n), 'band', [2500, 8000]) * 0.35
    elif kind == 'cell':    # small whitewashed cell: soft low air
        y = filt(x, 'band', [120, 900]) * 0.8
    elif kind == 'space':   # near-silent air
        y = filt(x, 'band', [150, 1200]) * 0.35
    elif kind == 'gold':    # quiet warm air (icon scenes)
        y = filt(x, 'band', [200, 1800]) * 0.45
    elif kind == 'forge':   # fire breathing
        y = filt(x, 'band', [150, 1200]) * (0.7 + 0.3 * np.abs(np.sin(tt * 2 * np.pi * 0.6)))
    elif kind == 'hill':    # morning breeze over grass
        y = filt(x, 'band', [180, 1500]) * (0.7 + 0.3 * np.sin(tt * 2 * np.pi * 0.3))
    elif kind == 'tomb':    # small rock chamber
        y = filt(x, 'band', [120, 800]) * 0.75
    else:                   # 'hades': deep cavern air
        y = filt(x, 'band', [130, 900]) * 0.9
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'church'), (T['that'], 'storm'), (T['one'], 'gold'), (T['was'], 'storm'), (T['so1'], 'cell'), (T['if1'], 'space'),
        (T['christ2'], 'gold'), (T['united'], 'forge'), (T['so2'], 'storm'), (T['stjohn'], 'hill'), (T['and3'], 'tomb'),
        (T['as1'], 'church'), (T['inthe'], 'gold'), (T['death1'], 'hades'), (T['thats'], 'gold'), (T['by'], 'church')]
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
# 1. censer chains clinking (the incense drifting through the church on frame 1)
cl = np.zeros(n_(1.4))
for k in range(5):
    s0 = int((0.05 + k * 0.15 + rng.random() * 0.04) * SR); p = ring(2900 + rng.random() * 900, 0.3, 0.06); cl[s0:s0 + len(p)] += p * (0.5 + 0.5 * rng.random())
put(0.02, cl, 0.6, 'censer chains', 0.9)
# 2. thunder with the lightning on "crucified" (a high-passed roll, no sub boom)
nn = n_(2.4); th = filt(noise(2.4), 'band', [140, 900]) * env(nn, 0.02, 0.7) * (0.6 + 0.4 * np.abs(np.sin(np.arange(nn) / SR * 7)))
put(T['crucified'] + 0.05, th, 1.0, 'thunder (lightning)', 0.6)
# 3. a soft air shimmer as Christ appears in the light (the gold flash)
sh = np.zeros(n_(1.2))
for k, f in enumerate([1568, 2093, 2637, 3136][:4]):
    s0 = n_(k * 0.12); p = tone(f, 0.6) * env(n_(0.6), 0.01, 0.2); sh[s0:s0 + len(p)] += p
# (no sound on the light flash: effects only for visible physical actions, ~11 per minute)
# 4. forge: the fire breathes up as the iron glows, then a soft ring of iron on "never mixed"
put(T['united'], filt(noise(1.0), 'band', [250, 2500]) * np.sin(np.linspace(0, np.pi, n_(1.0))) ** 2, 0.6, 'forge whoosh', 0.4)
put(T['never'], ring(1320, 1.4, 0.5), 0.5, 'iron ring', 0.5)
# 5. three axe blows into the trunk, a creak, the fall
for k, c in enumerate((1.76, 2.62, 3.48)):
    hit = filt(noise(0.25), 'band', [400, 3000]) * env(n_(0.25), 0.001, 0.035) + tone(220, 0.25) * env(n_(0.25), 0.001, 0.05) * 0.5
    put(T['stjohn'] + c, hit, 0.9, f'axe blow {k + 1}', 0.3)
cr = np.zeros(n_(0.9)); tt = np.arange(len(cr)) / SR
cr += np.sin(2 * np.pi * (300 + 140 * tt) * tt) * (0.4 + 0.6 * np.abs(np.sin(tt * 60))) * np.sin(np.linspace(0, np.pi, len(cr)))
put(T['stjohn'] + 3.75, filt(cr, 'band', [200, 2000]), 0.5, 'trunk creak', 0.3) if False else None
put(T['stjohn'] + 4.55, filt(noise(1.2), 'band', [200, 3500]) * env(n_(1.2), 0.005, 0.3), 0.9, 'tree lands (leaves + thud)', 0.4)
# 6. birds take off at the first blow
fl = np.zeros(n_(0.8))
for k in range(14):
    s0 = int(k * 0.045 * SR); c = filt(noise(0.03), 'band', [700, 4000]) * env(n_(0.03), 0.002, 0.01); fl[s0:s0 + len(c)] += c
put(T['stjohn'] + 1.8, fl, 0.4, 'wings', 0.3)
# 7. the gates of Hades crack open when the light bursts out (a high-passed crack, no boom)
put(T['found'] + 0.1, filt(noise(0.7), 'band', [300, 5000]) * env(n_(0.7), 0.001, 0.12), 0.9, 'crack (light bursts out)', 0.8)
# 8. chains and locks falling as the gates break (Anastasis)
ch = np.zeros(n_(1.8))
for k in range(9):
    s0 = int((k * 0.12 + rng.random() * 0.05) * SR); p = ring(1800 + rng.random() * 1600, 0.35, 0.05); ch[s0:s0 + len(p)] += p * (0.4 + 0.6 * rng.random())
put(T['thats'] + 0.05, ch, 0.55, 'chains falling', 0.7)
# 9. Paschal bells: two soft high strokes as the candles are lit
for k in range(2):
    put(T['by'] + 0.1 + k * 0.7, ring(784 if k == 0 else 659, 2.0, 0.8), 0.5, f'church bell {k + 1}', 1.0)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/god5_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/god5_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(sorted(log), open('out/god5_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in log))
