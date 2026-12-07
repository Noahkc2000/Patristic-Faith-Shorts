#!/usr/bin/env python3
"""Sound for "Why did Jesus kill a fig tree out of season?" (figtree) (same rules as the moral v2 / canon sound).
- The STORY SCORE is added afterwards (tools/add_score.py); no other music, pads or drones here.
- One continuous room-tone bed matched to each space (spring hillside / study / Temple court / fire / grey dawn),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Recorded sounds: FilmCow (leaves, dry-leaf crunch, paper, wood, metal 'coins', rocks, debris) + the private Sonniss picks (spring
meadow, wind, a crowd murmur low-passed until no word is intelligible, fire, page turns, a canvas flap for wings), trimmed into
public/sfx_lib/figtree/ by tools/prep_sfx_figtree.sh.
Writes out/figtree_room.wav, out/figtree_fx.wav, out/figtree_fx_list.json (levels: tools/mix_moral2.py with PREFIX=figtree).
Usage: python3 tools/sfx_figtree.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve
from scipy.io import wavfile

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
W = json.load(open('src/data/figtree_words.json'))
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



FC = 'public/sfx_lib/figtree/'    # built by tools/prep_sfx_figtree.sh (not in git: the repo is public)
def load(name):
    sr, x = wavfile.read(FC + name)
    assert sr == SR, name
    x = x.astype(float) / 32768.0
    return x.mean(1) if x.ndim > 1 else x


def bed(name, n):
    """an ambience read on the video's own clock (a space we return to carries on), looped"""
    x = load(name); idx = np.arange(n) % len(x)
    return x[idx]


MEADOW = bed('spring_meadow.wav', N)
WIND = bed('soft_wind.wav', N)
CROWD = bed('court_walla.wav', N)
FIRE = bed('fire_crackle.wav', N)
T = {k: at(p, a) for k, (p, a) in {
    'mark1': ('Mark admits', 0), 'but1': ('but it was', 0), 'full1': ('full leaf', 0), 'nothing': ('nothing to eat', 0), 'then': ('Then Mark', 0),
    'cuts': ('cuts', 0), 'half': ('half', 0), 'in': ('In the middle', 0), 'overturns': ('overturns', 0), 'my': ('My house', 0), 'a1': ('A tree full', 0),
    'a2': ('a Temple full', 0), 'den2': ('Den of robbers', 31), 'jer2': ('Jeremiah also', 0), 'figTree': ('fig tree', 36), 'leaves3': ('leaves are', 0),
    'and3': ("And Jeremiah's", 0), 'burned': ('burned', 0), 'by': ('By morning', 0), 'within': ('Within', 0), 'fell': ('fell', 0),
    'not': ('not one', 0), 'one': ('one stone', 0), 'stone': ('stone', 46), 'left': ('left on', 0), 'another': ('another', 0)}.items()}


def norm(v): return v / (np.sqrt(np.mean(v ** 2)) + 1e-9)


def space(kind, n, a=0):
    x = rng.standard_normal(n)
    if kind == 'spring':        # the hillside between Bethany and Jerusalem: meadow birds, insects, a soft breeze
        y = norm(filt(MEADOW[a:a + n], 'high', 150, 2)) + 0.35 * norm(filt(WIND[a:a + n], 'band', [200, 2500]))
    elif kind == 'study':       # a quiet room with a lamp (the scrolls)
        y = norm(filt(x, 'band', [140, 900])) * 0.8
    elif kind == 'court':       # the Temple's outer court: a big murmuring crowd, LOW-PASSED so no word can be understood
        y = norm(filt(filt(CROWD[a:a + n], 'low', 1100, 4), 'high', 160, 2)) + 0.25 * norm(filt(x, 'band', [200, 1200]))
    elif kind == 'split':       # tree | Temple side by side: meadow with a faint murmur
        y = norm(filt(MEADOW[a:a + n], 'high', 150, 2)) + 0.5 * norm(filt(filt(CROWD[a:a + n], 'low', 1100, 4), 'high', 160, 2))
    elif kind == 'fire':        # a burning Temple: crackling fire, wind
        y = norm(filt(FIRE[a:a + n], 'high', 150, 2)) + 0.35 * norm(filt(WIND[a:a + n], 'band', [200, 2000]))
    elif kind == 'dawn':        # grey morning: wind, fewer birds
        y = norm(filt(WIND[a:a + n], 'band', [180, 2200])) + 0.35 * norm(filt(MEADOW[a:a + n], 'high', 300, 2))
    else:                       # 'farfire': the valley in AD 70: wind with distant fire
        y = norm(filt(WIND[a:a + n], 'band', [180, 2200])) + 0.6 * norm(filt(FIRE[a:a + n], 'band', [150, 3000]))
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'spring'), (T['mark1'], 'study'), (T['but1'], 'spring'), (T['then'], 'study'), (T['in'], 'court'), (T['a1'], 'spring'), (T['a2'], 'split'),
        (T['den2'], 'study'), (T['and3'], 'fire'), (T['by'], 'dawn'), (T['within'], 'farfire'), (T['not'], 'fire')]
room = np.zeros(N)
XF = int(0.4 * SR)
for i, (t0, kind) in enumerate(plan):
    t1 = plan[i + 1][0] if i + 1 < len(plan) else TOTAL
    a = max(0, int(t0 * SR) - XF // 2); b = min(N, int(t1 * SR) + XF // 2)
    if i == 0: a = 0
    seg = space(kind, b - a, a)
    w = np.ones(b - a)
    if i > 0: w[:XF] = np.linspace(0, 1, XF)
    if i + 1 < len(plan): w[-XF:] = np.linspace(1, 0, XF)
    room[a:b] += seg * w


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
    i = max(0, int(t0 * SR)); j = min(N, i + len(x))
    fx[i:j] += x[: j - i]
    log.append((round(t0, 2), name))


n_ = lambda sec: int(sec * SR)
def onset(x):
    k = int(np.argmax(np.abs(x))); return x[max(0, k - n_(0.005)):]
def layer(*parts):
    """[(offset s, clip, gain)] -> one clip"""
    L = max(n_(o) + len(c) for o, c, g in parts); out = np.zeros(L)
    for o, c, g in parts: out[n_(o):n_(o) + len(c)] += g * c
    return out

# ---------- effects: only for things we SEE (11 in 49 s) ----------
tipAt = T['overturns'] + 0.18
land = tipAt + 0.5 + 0.13
put(0.0, layer((0, load('leaves_rustle_2.wav')[:n_(1.4)], 1.0), (0.45, load('paper_crunchy_3.wav')[:n_(0.9)], 0.5)), 0.42,
    'frame 1: the leaves shiver and curl (rustle + dry crunch) [FilmCow leaves rustle + paper crunchy]', 0.25)
put(T['nothing'] - 0.05, load('leaves_rustle_4.wav')[:n_(1.2)], 0.36, 'the crown rustles: nothing to eat [FilmCow leaves rustle]', 0.25)
put(T['cuts'] - 0.02, load('paper_ripping_4.wav')[:n_(0.7)], 0.4, 'the page is cut in half (gold slash) [FilmCow paper ripping]', 0.3)
put(T['overturns'] - 0.1, onset(load('wood_friction_5.wav'))[:n_(0.5)], 0.32, 'He grips and heaves the table (wood scrapes) [FilmCow wood bark friction]', 0.35)
put(land - 0.02, layer((0, onset(load('wood_hit_ground_3.wav')), 1.0), (0.02, onset(load('wood_large_land_2.wav')), 0.6)), 0.55,
    'the table lands upside down [FilmCow wood hitting ground]', 0.4)
put(tipAt + 0.22, layer((0, load('coins_many_1.wav'), 1.0), (0.25, load('coins_many_2.wav'), 0.7)), 0.4, 'coins scatter over the paving [FilmCow metal many little hits]', 0.4)
put(land, layer(*[(k * 0.07, filt(load('wing_flap.wav')[:n_(0.4)], 'high', 400, 2), 0.8) for k in range(5)]), 0.3,
    'the doves burst out of the cage (wing flaps) [Sonniss canvas flap]', 0.35)
put(T['jer2'] - 0.05, load('scroll_roll.wav')[:n_(1.2)], 0.3, 'the scroll rolls on to the next column [Sonniss page turns]', 0.3)
put(T['figTree'] + 0.85, layer((0, load('land_in_leaves_2.wav')[:n_(0.5)], 0.5), (0.4, load('paper_crunchy_6.wav')[:n_(1.4)], 0.9)), 0.3,
    'the fig leaf lands on the scroll, then crinkles brown [FilmCow land in leaves + paper crunchy]', 0.25)
put(T['and3'] - 0.01, load('fire_flare.wav')[:n_(2.2)], 0.5, 'smash cut: the first Temple in flames (586 BC) [Sonniss fire]', 0.4)
put(T['fell'] - 0.02, layer((0, onset(load('rock_low_19.wav')), 1.0), (0.12, load('debris_3.wav')[:n_(1.4)], 0.8), (0.3, onset(load('rock_low_23.wav')), 0.6)), 0.55,
    'the sanctuary collapses (stone + debris) [FilmCow rock low + crashing through debris]', 0.45)
blocks = [onset(load(f)) for f in ('rock_low_12.wav', 'rock_low_7.wav', 'rock_low_19.wav', 'rock_low_23.wav', 'rock_low_12.wav')]
put(T['not'] + 0.2, layer(*[(T[w] - T['not'], blocks[i], 0.9 - i * 0.05) for i, w in enumerate(['not', 'one', 'stone', 'left', 'another'])],
                          (T['another'] - T['not'] + 0.2, load('debris_9.wav')[:n_(1.0)], 0.6)), 0.55,
    'one stone topples per word, then rubble [FilmCow rock low + debris]', 0.45)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/figtree_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/figtree_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(sorted(log), open('out/figtree_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in sorted(log)))
