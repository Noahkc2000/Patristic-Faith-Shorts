#!/usr/bin/env python3
"""Sound for "Who ran the universe when Jesus was a baby?" (manger) (same rules as the moral v2 sound) (FIX_moral_argument_v2.md, section A).
- NO music, pads, choirs or drones.
- One continuous room-tone bed matched to each space (cell / cold stage / hall / plain / space / crypt / church / night),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Recorded sounds come from the FilmCow Royalty Free SFX Library (clips trimmed into public/sfx_lib/manger/ by tools/prep_sfx_manger.sh; licence: docs/FilmCow_license.pdf):
night insects, cave drips, hay, cloth, paper, a soft bell glint and soft clicks. The ox/donkey breaths and the quill scratch
are still synthesised (the library has no animal or quill sounds).
Writes out/manger_room.wav and out/manger_fx.wav (levels are set in tools/master_manger.sh).
Usage: python3 tools/sfx_manger.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve
from scipy.io import wavfile

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
W = json.load(open('src/data/manger_words.json'))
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



FC = 'public/sfx_lib/manger/'   # built by tools/prep_sfx_manger.sh (not in git: the repo is public)
def load(name):
    sr, x = wavfile.read(FC + name)
    assert sr == SR, name
    x = x.astype(float) / 32768.0
    return x.mean(1) if x.ndim > 1 else x


def bed(name, n):
    """A FilmCow ambience read on the video's own clock (so a space we return to carries on), looped with a soft seam."""
    x = load(name); L = len(x); out = np.zeros(n)
    idx = (np.arange(n)) % L
    return x[idx]


NIGHT = bed('night_insects_swamp.wav', N)
CAVE = bed('cave_dripping_water.wav', N)


T = {k: at(p) for k, p in {
    'god': 'God', 'who': 'who ran', 'ababy': 'a baby', 'did': 'Did the stars', 'run': 'run on', 'st': 'St Athanasius', 'answered': 'answered',
    'n1700': '1700', 'son': 'The Son of', 'trapped': 'trapped', 'nothing': 'Nothing could', 'so': 'So at', 'laid': 'laid', 'still': 'he was still',
    'holding': 'holding every', 'place': 'place', 'hands': 'The hands', 'hung': 'hung', 'were': 'were holding', 'holding2': 'holding his', 'finger': 'finger'}.items()}
T['loop'] = T['finger'] + 1.1


def space(kind, n, a=0):
    x = rng.standard_normal(n)
    tt = np.arange(n) / SR
    def norm(v): return v / (np.sqrt(np.mean(v ** 2)) + 1e-9)
    if kind == 'night':      # open night outside the cave: FilmCow night insects + a little soft wind
        y = norm(filt(NIGHT[a:a + n], 'high', 200, 2)) + 0.35 * norm(filt(x, 'band', [180, 1100]) * (0.6 + 0.4 * np.sin(tt * 2 * np.pi * 0.17) ** 2))
    elif kind == 'cave':     # small rock cave: FilmCow water dripping in the rock + close warm air
        y = norm(filt(CAVE[a:a + n], 'high', 150, 2)) + 0.4 * norm(filt(x, 'band', [130, 800]))
    elif kind == 'study':    # stone room at night in Alexandria: quiet air + the harbour far off
        y = filt(x, 'band', [120, 900]) * 0.7 + filt(rng.standard_normal(n), 'band', [200, 900]) * 0.35 * np.sin(tt * 2 * np.pi * 0.22) ** 2
        y = norm(y) + 0.3 * norm(filt(NIGHT[a:a + n], 'low', 3000, 2))   # insects far off through the window
    else:                    # 'space': almost nothing, a faint airy hush
        y = filt(x, 'band', [250, 1600]) * 0.35
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'night'), (T['ababy'], 'cave'), (T['did'], 'night'), (T['st'], 'study'), (T['son'], 'cave'), (T['nothing'], 'space'),
        (T['so'], 'cave'), (T['holding'], 'night'), (T['were'], 'cave'), (T['loop'], 'night')]
room = np.zeros(N)
XF = int(0.4 * SR)
for i, (t0, kind) in enumerate(plan):
    t1 = plan[i + 1][0] if i + 1 < len(plan) else TOTAL
    a = max(0, int(t0 * SR) - XF // 2); b = min(N, int(t1 * SR) + XF // 2)
    seg = space(kind, b - a, a)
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

# ---------- effects: only for things we SEE ----------
def snort(sec=0.9):
    tt = np.arange(n_(sec)) / SR
    e = np.minimum(1, tt / 0.05) * np.exp(-tt / 0.28)
    return filt(noise(sec), 'band', [250, 2200]) * e * (1 + 0.5 * np.sin(2 * np.pi * 28 * tt))
put(0.03, snort() + 0.25 * np.pad(load('hay_fiber_bundle_moved_1.wav'), (n_(0.1), 0))[:n_(0.9)], 0.6, 'the ox breathes out (steam, frame 1) + shifts in the hay [FilmCow]', 0.25)
put(T['ababy'] + 0.05, snort(0.8) * 0.7, 0.45, 'the ox breathes beside the manger', 0.25)
pp = load('paper_handled_4.wav'); qs = scratch(1.0, 4); qs = np.pad(qs, (0, max(0, len(pp) - len(qs)))); qs[:len(pp)] += 0.35 * pp
put(T['st'] + 0.05, qs, 0.5, 'quill scratching on the page + paper under his hand [FilmCow paper]', 0.35)
tk = np.zeros(n_(1.4))
clicks = [filt(load(f'tick_clicky_button_{k}.wav'), 'low', 5000, 2) for k in (5, 8, 9, 3, 12)]
for k in range(7):
    s0 = int((k / 7) ** 0.6 * 0.9 * SR); c = clicks[k % 5] * (0.55 + 0.45 * k / 6)
    tk[s0:s0 + len(c)] += c[:len(tk) - s0]
put(T['n1700'], tk, 0.32, 'soft count-up clicks 0 -> 1700 [FilmCow clicky button]', 0.3)
hay = load('hay_fiber_bundle_moved_2.wav'); cl = load('cloth_clothes_ruffle_3.wav')
mix = np.zeros(max(len(hay) + n_(0.25), len(cl))); mix[:len(cl)] += 0.5 * cl; mix[n_(0.25):n_(0.25) + len(hay)] += hay
put(T['laid'] - 0.1, mix, 0.45, 'her cloak moves, then the hay rustles as she lays Him down [FilmCow]', 0.3)
g = load('glint_ding_2.wav'); g = g[np.argmax(np.abs(g)) - n_(0.004):]
put(T['place'] + 0.1, g, 0.28, 'the wandering star settles back into place (soft bell glint) [FilmCow ding]', 0.8)
put(T['holding2'] - 0.05, load('cloth_clothing_movement_14.wav'), 0.32, 'swaddling cloth rustles as the tiny hand grips [FilmCow]', 0.3)
put(T['loop'] + 0.05, snort(0.8) * 0.8, 0.45, 'the donkey breathes out (loop)', 0.25)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/manger_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/manger_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(sorted(log), open('out/manger_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in log))
