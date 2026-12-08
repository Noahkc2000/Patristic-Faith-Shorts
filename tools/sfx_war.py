#!/usr/bin/env python3
"""Sound for "Can a Christian go to war?" (war) (same rules as the moral v2 / canon sound).
- The STORY SCORE is added afterwards (tools/add_score.py); no other music, pads or drones here.
- One continuous room-tone bed matched to each space (spring hillside / study / Temple court / fire / grey dawn),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Recorded sounds: FilmCow (leaves, dry-leaf crunch, paper, wood, metal 'coins', rocks, debris) + the private Sonniss picks (spring
meadow, wind, a crowd murmur low-passed until no word is intelligible, fire, page turns, a canvas flap for wings), trimmed into
public/sfx_lib/figtree/ by tools/prep_sfx_war.sh.
Writes out/war_room.wav, out/war_fx.wav, out/war_fx_list.json (levels: tools/mix_moral2.py with PREFIX=war).
Usage: python3 tools/sfx_figtree.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve
from scipy.io import wavfile

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
W = json.load(open('src/data/war_words.json'))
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



FC = 'public/sfx_lib/war/'    # built by tools/prep_sfx_war.sh (not in git: the repo is public)
def load(name):
    sr, x = wavfile.read(FC + name)
    assert sr == SR, name
    x = x.astype(float) / 32768.0
    return x.mean(1) if x.ndim > 1 else x


def bed(name, n):
    """an ambience read on the video's own clock (a space we return to carries on), looped"""
    x = load(name); idx = np.arange(n) % len(x)
    return x[idx]



INSECTS = bed('night_insects.wav', N)
FOREST = bed('forest_crickets_birds.wav', N)
WIND = bed('soft_wind.wav', N)
TORCH = bed('torch_crackle.wav', N)
T = {k: at(p, a) for k, (p, a) in {
    'ear1': ('ear to', 0), 'stopped': ('Jesus stopped', 0), 'so': ('So', 0), 'wrong': ('wrong', 0), 'many': ('Many early', 0),
    'but1': ('But Jesus', 0), 'he1': ('He chose', 0), 'chose': ('chose', 0), 'cross1': ('cross', 12), 'but2': ('But what', 0),
    'said': ('Jesus said', 0), 'if1': ('If no', 0), 'between': ('between', 0), 'in300': ('In the', 20), 'wrote': ('wrote', 0),
    'but3': ('but he', 0), 'why': ('Why', 0), 'because': ('Because', 0), 'he2': ('He wants', 0), 'turn': ('turn back', 0),
    'it1': ('It can', 0), 'its': ("It's never", 0), 'never': ('never clean', 0), 'in2': ('In the garden', 0), 'stop': ('stop Peter', 0),
    'last': ('The last', 0), 'healed': ('healed', 0)}.items()}


def norm(v): return v / (np.sqrt(np.mean(v ** 2)) + 1e-9)


def space(kind, n, a=0):
    x = rng.standard_normal(n)
    if kind == 'garden':      # Gethsemane at night: crickets, a torch crackling, a breath of wind
        y = norm(filt(INSECTS[a:a + n], 'high', 150, 2)) + 0.4 * norm(filt(TORCH[a:a + n], 'high', 200, 2)) + 0.25 * norm(filt(WIND[a:a + n], 'band', [200, 2000]))
    elif kind == 'house':     # a lamp-lit house church / upper room: quiet room tone
        y = norm(filt(x, 'band', [140, 900])) * 0.8
    elif kind == 'sky':       # the legions: open night air
        y = norm(filt(WIND[a:a + n], 'band', [180, 2200])) + 0.4 * norm(filt(INSECTS[a:a + n], 'high', 300, 2))
    elif kind == 'yard':      # the courtyard at dusk: wind, far crickets
        y = norm(filt(WIND[a:a + n], 'band', [180, 2400])) + 0.5 * norm(filt(FOREST[a:a + n], 'high', 250, 2))
    elif kind == 'church':    # the basilica: a big, still room
        y = norm(filt(x, 'band', [120, 700])) + 0.15 * norm(filt(WIND[a:a + n], 'band', [150, 800]))
    else:                     # 'dawn': road at sunrise, birds and wind
        y = norm(filt(FOREST[a:a + n], 'high', 200, 2)) + 0.4 * norm(filt(WIND[a:a + n], 'band', [180, 2200]))
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'garden'), (T['many'], 'house'), (T['but1'], 'sky'), (T['he1'], 'garden'), (T['but2'], 'yard'), (T['said'], 'house'),
        (T['if1'], 'yard'), (T['in300'], 'house'), (T['but3'], 'church'), (T['because'], 'house'), (T['he2'], 'dawn'), (T['it1'], 'yard'),
        (T['its'], 'house'), (T['in2'], 'garden')]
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

# ---------- effects: only for things we SEE (about 12 in 54 s) ----------
def steps(t0, t1, n, names, gain, label, size=0.3):
    for k in range(n):
        put(t0 + (t1 - t0) * k / max(1, n - 1), onset(load(names[k % len(names)]))[:n_(0.5)], gain * (0.85 + 0.15 * (k % 2)), f'{label} {k + 1}', size)
put(T['ear1'] - 0.24, onset(load('sword_swing.wav'))[:n_(0.6)], 0.5, "frame 1 → Peter's fast sword stroke lands on 'ear' [Sonniss long-blade swing]", 0.3)
put(0.02, load('cloth_move_24.wav')[:n_(0.5)], 0.3, 'Peter draws back (robe) [Sonniss cloth]', 0.25)
put(T['stopped'] - 0.05, load('cloth_move_29.wav')[:n_(0.45)], 0.34, "Jesus' hand closes on Peter's wrist (cloth grab) [Sonniss cloth]", 0.25)
put(T['wrong'] - 0.25, onset(load('sheath.wav')), 0.42, 'the sword slides home into the scabbard [FilmCow dagger sheath]', 0.3)
put(T['chose'] + 0.1, onset(load('rope_tighten.wav'))[:n_(0.7)], 0.3, 'the rope closes around His offered wrists [FilmCow rope tighten]', 0.3)
steps(T['if1'] + 0.15, T['between'] + 0.05, 3, ['step_dirt_1.wav', 'step_dirt_2.wav'], 0.3, 'the defender steps in (dirt)')
put(T['wrote'] - 0.1, load('paper_handled_2.wav')[:n_(0.8)], 0.26, 'Basil writes on the sheet [FilmCow paper handled]', 0.25)
put(T['because'] - 0.05, load('scroll_roll.wav')[:n_(1.1)], 0.28, 'the Ezekiel scroll [Sonniss page turns]', 0.3)
steps(T['he2'] + 0.05, T['turn'] - 0.05, 2, ['step_dirt_2.wav', 'step_dirt_1.wav'], 0.24, 'the raider walks the road (dirt)')
put(T['turn'] + 0.02, load('cloth_move_24.wav')[:n_(0.5)], 0.26, 'he turns back and lowers the spear (cloth) [Sonniss cloth]', 0.3)
put(T['its'] - 0.02, layer((0, load('water_pour.wav')[:n_(1.0)], 0.5), (0.1, load('water_ripple.wav')[:n_(1.6)], 1.0)), 0.3, 'his hands go into the basin [FilmCow pour + Sonniss ripples]', 0.25)
steps(T['in2'] + 0.2, T['stop'] - 0.1, 4, ['step_grass_1.wav', 'step_grass_2.wav'], 0.22, 'Christ walks past Peter (grass)')
put(T['healed'] - 0.04, load('ding_2.wav')[:n_(1.4)], 0.2, 'the ear is healed: a soft glint as the warm light blooms [FilmCow ding]', 0.45)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/war_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/war_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(sorted(log), open('out/war_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in sorted(log)))
