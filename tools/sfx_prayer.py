#!/usr/bin/env python3
"""Sound for "Why doesn't God answer some prayers?" (prayer) (same rules as the moral v2 / canon sound).
- The STORY SCORE is added afterwards (tools/add_score.py); no other music, pads or drones here.
- One continuous room-tone bed matched to each space (cell / cold stage / hall / plain / space / crypt / church / night),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Recorded sounds: FilmCow (night insects, leaves, rocks, a soft glint, clicks) + the private Sonniss picks (cloth, wind, torch fire,
storm, thunder, dawn birds), trimmed into public/sfx_lib/prayer/ by tools/prep_sfx_prayer.sh. The stone's low roll is shaped
from band-passed noise (above 130 Hz) under real rock handling.
Writes out/prayer_room.wav, out/prayer_fx.wav, out/prayer_fx_list.json (levels: tools/mix_moral2.py with PREFIX=prayer).
Usage: python3 tools/sfx_prayer.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve
from scipy.io import wavfile

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
W = json.load(open('src/data/prayer_words.json'))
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



FC = 'public/sfx_lib/prayer/'    # built by tools/prep_sfx_prayer.sh (not in git: the repo is public)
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
WIND = bed('soft_wind.wav', N)
DAWN = bed('forest_crickets_birds.wav', N)
FIRE = bed('torch_crackle.wav', N)
STORM = bed('storm_rain.wav', N)
T = {k: at(p, a) for k, (p, a) in {
    'no1': ('no to', 0), 'the': ('The night', 0), 'fell': ('he fell', 0), 'face': ('face', 0), 'cup1': ('cup', 0), 'three1': ('Three times', 0),
    'times1': ('times', 15), 'prayed1': ('prayed it', 0), 'years': ('Years later', 0), 'three2': ('three times', 17), 'times2': ('times', 18.7),
    'take': ('take away', 0), 'same': ('Same answer', 0), 'instead': ('Instead', 0), 'so': ('So was', 0), 'yet': ('Yet hours', 0), 'they': ('they nailed', 0),
    'nailed': ('nailed', 0), 'god3': ("God didn't", 0), 'death': ('death', 0), 'he3': ('he saved', 0), 'out': ('out of', 0), 'let2': ('Let this', 45),
    'it4': ("It didn't", 0), 'and5': ('And that', 0)}.items()}


def norm(v): return v / (np.sqrt(np.mean(v ** 2)) + 1e-9)


def space(kind, n, a=0):
    x = rng.standard_normal(n)
    if kind == 'garden':        # Gethsemane at night: crickets + a soft breeze in the olive leaves
        y = norm(filt(NIGHT[a:a + n], 'high', 150, 2)) + 0.5 * norm(filt(WIND[a:a + n], 'band', [200, 2500]))
    elif kind == 'room':        # Paul's room at night: close quiet air, insects faint through the window
        y = norm(filt(x, 'band', [140, 900])) + 0.3 * norm(filt(NIGHT[a:a + n], 'low', 3000, 2))
    elif kind == 'roomdawn':    # dawn: birds start outside the window
        y = 0.7 * norm(filt(x, 'band', [140, 900])) + 0.55 * norm(filt(DAWN[a:a + n], 'high', 300, 2))
    elif kind == 'torches':     # the arrest party arrives: torch fire crackling in, the breeze
        y = norm(filt(NIGHT[a:a + n], 'high', 150, 2)) * 0.6 + 0.8 * norm(filt(FIRE[a:a + n], 'high', 200, 2)) * np.linspace(0.3, 1, n)
    elif kind == 'storm':       # Golgotha: rain and wind (the thunder is an effect, after the visible lightning)
        y = norm(filt(STORM[a:a + n], 'high', 150, 2))
    elif kind == 'tomb':        # the tomb at night: very still, a few insects
        y = 0.5 * norm(filt(NIGHT[a:a + n], 'high', 200, 2)) + 0.4 * norm(filt(x, 'band', [200, 900]))
    elif kind == 'tombdawn':    # first light in the garden: birds
        y = norm(filt(DAWN[a:a + n], 'high', 300, 2))
    else:                       # 'light': the Anastasis: a faint airy hush (the score carries it)
        y = filt(x, 'band', [250, 1600]) * 0.35
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'garden'), (T['years'], 'room'), (T['same'], 'room'), (T['instead'] + 0.6, 'roomdawn'), (T['so'], 'garden'), (T['yet'], 'torches'),
        (T['they'], 'storm'), (T['god3'], 'tomb'), (T['he3'], 'tombdawn'), (T['let2'], 'garden'), (T['and5'], 'light')]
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
    k = int(np.argmax(np.abs(x))); return x[max(0, k - n_(0.005)):], min(k, n_(0.005)) / SR
def clicks(times, t0):
    cs = [filt(load(f'tick_clicky_button_{k}.wav'), 'low', 5000, 2) for k in (5, 8, 9)]
    out = np.zeros(n_(times[-1] - t0 + 0.4))
    for k, tt in enumerate(times):
        s0 = n_(tt - t0); c = cs[k % 3]; out[s0:s0 + len(c)] += c[:len(out) - s0]
    return out
def roll(sec, seed):
    """a heavy stone rolling in its channel: real rock handling over a slow, grinding band of noise (130–700 Hz, no sub-bass)"""
    r = np.random.default_rng(seed); L = n_(sec)
    g = filt(r.standard_normal(L), 'band', [130, 700]) * (0.6 + 0.4 * np.abs(np.sin(np.arange(L) / SR * 2 * np.pi * 3.1)))
    g *= np.minimum(1, np.arange(L) / n_(0.25)) * np.minimum(1, (L - np.arange(L)) / n_(0.2))
    rk = load('rocks_handle_17_low.wav'); grit = np.zeros(L)
    for k in range(int(sec * 3)):
        s0 = n_(k / 3 + 0.05); seg = rk[: n_(0.33)] * 0.5; grit[s0:s0 + len(seg)] += seg[:L - s0]
    return norm(g) * 0.5 + norm(grit + 1e-9) * 0.35

# ---------- effects: only for things we SEE (10 in 52 s) ----------
put(0.0, load('leaves_rustle_2.wav')[:n_(1.6)], 0.4, 'frame 1: the olive branch moves in the breeze [FilmCow leaves rustle]', 0.3)
down = load('cloth_move_24.wav')[:n_(0.9)]; lf = load('land_in_leaves_2.wav')
fall = np.zeros(max(len(down), n_(0.45) + len(lf))); fall[:len(down)] += down; fall[n_(0.45):n_(0.45) + len(lf)] += 0.6 * lf
put(T['face'] - 0.45, fall, 0.42, 'He sinks forward to the ground (robe + leaves under Him) [Sonniss cloth + FilmCow leaves]', 0.3)
put(T['cup1'] - 0.02, load('ding_2.wav'), 0.16, 'the cup appears above Him: a faint glint [FilmCow ding]', 0.5)
put(T['three1'], clicks([T['three1'], T['times1'] + 0.12, T['prayed1']], T['three1']), 0.22, 'the 1-2-3 tally pops (soft clicks) [FilmCow clicky button]', 0.3)
put(T['three2'], clicks([T['three2'], T['times2'] + 0.1, T['take'] + 0.05], T['three2']), 0.22, "Paul's 1-2-3 tally pops [FilmCow clicky button]", 0.3)
put(T['nailed'] + 0.55, load('thunder_rumble.wav')[:n_(4.0)], 0.55, 'thunder 0.5 s after the visible lightning [Sonniss thunder]', 0.2)
th, pth = onset(load('rock_19_low.wav'))
shut = np.concatenate([roll(T['death'] + 0.33 - T['god3'] - 0.05, 3), np.zeros(n_(0.4))]); k0 = n_(T['death'] + 0.33 - T['god3'] - 0.05) - n_(pth)
shut[k0:k0 + len(th)] += 0.8 * th[:len(shut) - k0]
put(T['god3'] + 0.05, shut, 0.55, 'the round stone rolls across the door and thuds shut [synth roll + FilmCow rocks]', 0.45)
put(T['he3'] + 0.1, roll(T['out'] + 0.25 - T['he3'] - 0.1, 5), 0.45, 'the stone rolls back from the door [synth roll + FilmCow rocks]', 0.45)
put(T['it4'] + 0.02, load('cloth_move_29.wav')[:n_(1.0)], 0.4, 'He rises to His feet (robe) [Sonniss cloth]', 0.3)
st, ps = onset(load('rock_23_low.wav'))
bf, pb = onset(load('body_fall_3.wav'))
hit = np.zeros(max(len(st), len(bf))); hit[:len(st)] += st; hit[:len(bf)] += 0.7 * bf
put(T['and5'] - 0.005, hit, 0.5, 'the broken gates of Hades jolt under His feet [FilmCow rock + body fall]', 0.4)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/prayer_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/prayer_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(sorted(log), open('out/prayer_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in sorted(log)))
