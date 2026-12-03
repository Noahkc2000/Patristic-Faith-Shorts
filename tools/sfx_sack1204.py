#!/usr/bin/env python3
"""Sound for "The Day Crusaders Sacked Constantinople" (sack1204) (same rules as the moral v2 sound) (FIX_moral_argument_v2.md, section A).
- NO music, pads, choirs or drones.
- One continuous room-tone bed matched to each space (cell / cold stage / hall / plain / space / crypt / church / night),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Writes out/sack1204_room.wav and out/sack1204_fx.wav (levels are set in tools/master_moral2.sh).
Usage: python3 tools/sfx_moral2.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
W = json.load(open('src/data/sack1204_words.json'))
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
    'wearing': 'wearing crosses', 'crusaders': 'Crusaders sworn', 'but': 'But they owed', 'venice': 'Venice a fortune', 'fortune': 'fortune',
    'first': 'First', 'pope1': 'The pope forbade', 'they': 'They did it', 'then': 'Then Constantinople', 'const': 'Constantinople',
    'for3': 'For three days', 'inhagia': 'In Hagia Sophia', 'smashed': 'smashed', 'led': 'led mules', 'mules': 'mules', 'anda': 'and a prostitute',
    'even1': 'Even the pope', 'furious': 'furious', 'pope2': 'Pope John Paul', 'and2004': 'And in 2004', 'patriarch': 'the Patriarch of',
    'even2': 'Even the hatred', 'looted': 'looted', 'stripped': 'stripped'}.items()}
T['smash'] = T['furious'] + 0.72


def crackle(n, rate):
    """fire: sparse sharp pops over a soft roar"""
    y = filt(rng.standard_normal(n), 'band', [150, 900]) * 0.5
    k = int(n / SR * rate)
    for p in rng.integers(0, max(1, n - 800), k):
        L = int(rng.uniform(80, 500))
        y[p:p + L] += filt(rng.standard_normal(L), 'high', 1500)[:len(y[p:p + L])] * rng.uniform(1, 3) * np.exp(-np.arange(L) / (L / 4))[:len(y[p:p + L])]
    return y


def space(kind, n):
    x = rng.standard_normal(n)
    tt = np.arange(n) / SR
    if kind == 'nightwar':   # night wind + distant crowd + far fire
        y = filt(x, 'band', [180, 1200]) * (0.6 + 0.4 * np.sin(tt * 2 * np.pi * 0.2) ** 2)
        y += filt(rng.standard_normal(n), 'band', [300, 1100]) * 0.5 * (0.6 + 0.4 * np.sin(tt * 2 * np.pi * 1.3) * np.sin(tt * 2 * np.pi * 0.31))
        y += crackle(n, 4) * 0.5
    elif kind == 'wind':     # open field at dawn
        y = filt(x, 'band', [180, 1300]) * (0.6 + 0.4 * np.sin(tt * 2 * np.pi * 0.25) ** 2)
    elif kind == 'chamber':  # Venetian chamber: quiet air, faint lagoon lapping outside
        y = filt(x, 'band', [120, 900]) * 0.7 + filt(rng.standard_normal(n), 'band', [200, 900]) * 0.3 * np.sin(tt * 2 * np.pi * 0.35) ** 2
    elif kind == 'harbour':  # water + creaking timber
        y = filt(x, 'band', [150, 1400]) * (0.7 + 0.3 * np.sin(tt * 2 * np.pi * 0.18) ** 2)
        y += filt(np.sin(2 * np.pi * (170 + 30 * np.sin(tt * 1.7)) * tt) * (np.sin(tt * 2 * np.pi * 0.3) > 0.85), 'band', [150, 900]) * 0.25
    elif kind == 'fire':     # the sack: roaring crackle, far shouts
        y = crackle(n, 14) + filt(rng.standard_normal(n), 'band', [400, 1400]) * 0.35 * (0.5 + 0.5 * np.sin(tt * 2 * np.pi * 0.9) ** 4)
    elif kind == 'bigchurch':  # vast stone space: airy, slow swell, faint fire through the doors
        y = filt(x, 'band', [160, 2400]) * 0.6 * (0.85 + 0.15 * np.sin(tt * 2 * np.pi * 0.3)) + crackle(n, 3) * 0.2
    elif kind == 'room':     # quiet stone room (Rome)
        y = filt(x, 'band', [120, 900]) * 0.75
    elif kind == 'dust':     # stillness
        y = filt(x, 'band', [150, 800]) * 0.4
    elif kind == 'hall':     # modern hall room tone (Athens)
        y = filt(x, 'band', [200, 2000]) * 0.6 + np.sin(2 * np.pi * 180 * tt) * 0.02
    elif kind == 'church':   # quiet church
        y = filt(x, 'band', [160, 2400]) * 0.6 * (0.85 + 0.15 * np.sin(tt * 2 * np.pi * 0.4))
    else:                    # 'dawn': soft open air
        y = filt(x, 'band', [200, 1500]) * (0.55 + 0.25 * np.sin(tt * 2 * np.pi * 0.15) ** 2)
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'nightwar'), (T['crusaders'], 'wind'), (T['but'], 'chamber'), (T['first'], 'harbour'), (T['pope1'], 'room'), (T['then'], 'harbour'),
        (T['for3'], 'fire'), (T['inhagia'], 'bigchurch'), (T['even1'], 'room'), (T['smash'], 'dust'), (T['pope2'], 'hall'),
        (T['and2004'], 'church'), (T['even2'], 'dawn')]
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

tb = np.arange(int(4.0 * SR)) / SR
for tb0 in (T['patriarch'] + 0.4, T['even2'] + 0.4):
    b = sum(a * np.sin(2 * np.pi * 660 * m * tb) * np.exp(-tb / (1.2 * d)) for m, a, d in ((1, 1, 1), (2.0, 0.4, 0.6), (2.76, 0.25, 0.45)))
    i0 = int(tb0 * SR); room[i0:i0 + len(b)] += b[:max(0, N - i0)] * 2.0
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

clank = ring(1400, 0.6, 0.12) * 0.7 + ring(2100, 0.6, 0.08) * 0.5 + filt(noise(0.6), 'band', [300, 4000]) * env(n_(0.6), 0.001, 0.04) * 1.2
put(0.13, clank, 0.65, 'shield snaps up into place (frame 1)', 0.5)
put(T['wearing'] + 0.1, ring(1900, 0.7, 0.18) + ring(2700, 0.7, 0.12) * 0.6 + filt(noise(0.7), 'band', [1500, 6000]) * env(n_(0.7), 0.002, 0.05), 0.7, 'shields and mail clank (reveal)', 0.5)
cn = np.zeros(n_(1.0)); c1 = ring(2600, 0.5, 0.1) + ring(3300, 0.5, 0.08) * 0.6; cn[:len(c1)] += c1; s1 = int((T['fortune'] - T['venice'] - 0.05) * SR); cn[s1:s1 + len(c1)] += ring(2400, 0.5, 0.1)[:len(cn) - s1] * 0.9
put(T['venice'] + 0.1, cn, 0.55, 'coins drop on the stacks', 0.35)
cr = np.zeros(n_(0.9))
for k in range(9):
    s0 = int(k * 0.09 * SR + rng.uniform(0, 300)); c = filt(noise(0.08), 'band', [900, 6000]) * env(n_(0.08), 0.002, 0.03); cr[s0:s0 + len(c)] += c[:len(cr) - s0]
put(T['they'] + 0.3, cr, 0.6, 'letter crumpled', 0.35)
tt = np.arange(n_(1.6)) / SR
horn = (np.sin(2 * np.pi * 233 * tt) + 0.5 * np.sin(2 * np.pi * 466 * tt) + 0.25 * np.sin(2 * np.pi * 699 * tt)) * np.minimum(1, tt / 0.15) * np.exp(-np.maximum(0, tt - 1.0) / 0.2)
fw = filt(noise(1.2), 'band', [200, 2500]) * np.minimum(1, np.arange(n_(1.2)) / SR / 0.25) * np.exp(-np.arange(n_(1.2)) / SR / 0.5) + crackle(n_(1.2), 20) * 0.3
put(T['looted'], fw, 0.45, 'the city catches fire (whoosh + crackle)', 0.8)
crk = np.sin(2 * np.pi * (220 + 80 * np.sin(np.arange(n_(1.0)) / SR * 6)) * np.arange(n_(1.0)) / SR) * (0.4 + 0.6 * np.abs(np.sin(np.arange(n_(1.0)) / SR * 40)))
pry = np.zeros(n_(1.9)); c = filt(crk, 'band', [300, 2500]) * np.sin(np.linspace(0, np.pi, n_(1.0))) * 0.5; pry[:len(c)] += c
s0 = int(1.25 * SR); cl_ = ring(1700, 0.6, 0.15) + ring(2350, 0.6, 0.1) * 0.6 + filt(noise(0.6), 'band', [1500, 6000]) * env(n_(0.6), 0.001, 0.03); pry[s0:s0 + len(cl_)] += cl_[:len(pry) - s0]
put(T['stripped'] - 0.9, pry, 0.55, 'crowbar prises the silver plate, it clangs down', 0.6)
thud = lambda f: filt(noise(0.5), 'band', [180, 2500]) * env(n_(0.5), 0.001, 0.07) + ring(f, 0.5, 0.12) * 0.5
put(T['smashed'], thud(1250), 0.75, 'axe bites into the gold altar', 1.2)
put(T['smashed'] + 0.6, thud(950), 0.85, 'war hammer splits the altar', 1.2)
crash = filt(noise(1.4), 'band', [150, 3000]) * env(n_(1.4), 0.003, 0.35) + ring(900, 1.4, 0.3) * 0.3 + ring(1500, 1.4, 0.2) * 0.2
put(T['smashed'] + 1.12, crash, 0.95, 'altar halves crash to the floor, jewels scatter', 1.2)
hv = np.zeros(n_(1.9))
for k, tk in enumerate([0.0, 0.42, 0.84, 1.26]):
    s0 = int(tk * SR); c = filt(noise(0.09), 'band', [400, 3500]) * env(n_(0.09), 0.001, 0.025) + ring(700 + 60 * k, 0.09, 0.02) * 0.3
    hv[s0:s0 + len(c)] += c[:len(hv) - s0]
s0 = int(0.62 * SR); sc = filt(noise(0.35), 'band', [1200, 6000]) * np.sin(np.linspace(0, np.pi, n_(0.35))); hv[s0:s0 + len(sc)] += sc * 0.8
put(T['led'] + 0.05, hv, 0.6, 'hooves on marble + a slip', 1.0)
jg = np.zeros(n_(0.9))
for k in range(7):
    s0 = int((0.02 + k * 0.11) * SR * (1 + k * 0.05)); c = ring(4200 + 300 * (k % 3), 0.2, 0.05) * (1 - k / 8)
    jg[s0:s0 + len(c)] += c[:len(jg) - s0]
# (tambourine dropped in v3 to keep ~12 effects per minute)
put(T['even1'] + 0.1, scratch(1.6, 6), 0.55, 'quill scratching hard', 0.35)
put(T['furious'], filt(noise(0.1), 'band', [2000, 8000]) * env(n_(0.1), 0.001, 0.015) + ring(3800, 0.1, 0.02) * 0.4, 0.6, 'nib splits', 0.35)
ign = np.zeros(n_(2.6))
for k in range(5):
    s0 = int((0.4 + k * 0.55) * SR); c = filt(noise(0.25), 'band', [400, 3000]) * env(n_(0.25), 0.01, 0.07)
    ign[s0:s0 + len(c)] += c[:len(ign) - s0]
put(T['and2004'], ign, 0.4, 'candles lit one by one', 0.6)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/sack1204_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/sack1204_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(sorted(log), open('out/sack1204_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in log))
