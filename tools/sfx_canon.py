#!/usr/bin/env python3
"""Sound for "Who actually chose the books of the Bible?" (canon) (same rules as the moral v2 sound) (FIX_moral_argument_v2.md, section A).
- NO music, pads, choirs or drones.
- One continuous room-tone bed matched to each space (cell / cold stage / hall / plain / space / crypt / church / night),
  crossfaded over 400 ms at scene changes, so the audio never drops to digital silence.
- ~10 motivated, soft effects only for things you SEE happen; high-passed at 130 Hz, gentle above 9 kHz, 15 ms fades,
  and the same small-room reverb per space.
Recorded sounds come from the FilmCow Royalty Free SFX Library (clips trimmed into public/sfx_lib/manger/ by tools/prep_sfx_manger.sh; licence: docs/FilmCow_license.pdf):
night insects, cave drips, hay, cloth, paper, a soft bell glint and soft clicks. The ox/donkey breaths and the quill scratch
are still synthesised (the library has no animal or quill sounds).
Writes out/canon_room.wav, out/canon_fx.wav, out/canon_fx_list.json (levels: tools/mix_moral2.py with PREFIX=canon).
Usage: python3 tools/sfx_canon.py TOTAL_SECONDS"""
import json, re, sys, wave
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve
from scipy.io import wavfile

SR = 44100
TOTAL = float(sys.argv[1])
N = int(TOTAL * SR)
rng = np.random.default_rng(7)
W = json.load(open('src/data/canon_words.json'))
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



FC = 'public/sfx_lib/canon/'    # built by tools/prep_sfx_canon.sh (not in git: the repo is public)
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
MURMUR = bed('hall_murmur_walla.wav', N)
SEA = bed('sea_soft_waves.wav', N)
BIRDS = bed('meadow_birds.wav', N)
T = {k: at(p) for k, p in {
    'didnt': "He didn't", 'story': 'The story', 'nicaea': 'Nicaea', 'but': 'but Nicaea', 'and20': 'and 20', 'word': 'word about', 'so': 'So who',
    'around': 'Around the year', 'n155': '155', 'christian': 'a Christian named', 'sunday': 'Sunday', 'peter': 'Peter had', 'pauls': "Paul's",
    'scripture': 'scripture', 'afew': 'A few books', 'debated': 'debated', 'then': 'Then in', 'n367': '367', 'abishop': 'a bishop in Egypt',
    'listed': 'listed', 'same': 'the same 27', 'hedidnt': "He didn't vote", 'what': 'what the churches', 'picked': 'picked'}.items()}
T['didnt2'] = at("didn't", T['didnt'])


def norm(v): return v / (np.sqrt(np.mean(v ** 2)) + 1e-9)


def space(kind, n, a=0):
    x = rng.standard_normal(n)
    tt = np.arange(n) / SR
    if kind == 'hall':       # big stone hall: soft air, slow movement
        y = filt(x, 'band', [120, 700]) * (0.8 + 0.2 * np.sin(tt * 2 * np.pi * 0.13))
    elif kind == 'council':  # the council hall: a far, unintelligible murmur of men (low-passed Sonniss walla) + stone air
        y = norm(filt(MURMUR[a:a + n], 'low', 900, 2)) + 0.5 * norm(filt(x, 'band', [120, 700]))
    elif kind == 'lake':     # outside at Nicaea: small waves on the lake shore + meadow birds far off
        y = norm(filt(SEA[a:a + n], 'high', 150, 2)) + 0.45 * norm(filt(BIRDS[a:a + n], 'high', 300, 2))
    elif kind == 'room':     # small room by day (Rome, Peter's room, the shelf): close quiet air, birds far through the window
        y = norm(filt(x, 'band', [140, 900])) + 0.22 * norm(filt(BIRDS[a:a + n], 'band', [800, 5000]))
    elif kind == 'dawn':     # the house church at dawn: birds outside, a quiet room full of people
        y = norm(filt(BIRDS[a:a + n], 'high', 300, 2)) * 0.6 + 0.6 * norm(filt(x, 'band', [140, 900]))
    elif kind == 'night':    # Athanasius's study at night: quiet air, insects + the harbour far off through the window
        y = norm(filt(x, 'band', [120, 900])) + 0.3 * norm(filt(NIGHT[a:a + n], 'low', 3000, 2)) + 0.3 * norm(filt(SEA[a:a + n], 'low', 1200, 2))
    elif kind == 'today':    # a room today: very quiet, soft air (no hum: no sub-bass)
        y = filt(x, 'band', [200, 1200]) * 0.4
    else:                    # 'map': a faint airy hush
        y = filt(x, 'band', [250, 1600]) * 0.35
    return y / (np.sqrt(np.mean(y ** 2)) + 1e-9)


plan = [(0, 'hall'), (T['story'], 'council'), (T['nicaea'], 'lake'), (T['but'], 'council'), (T['and20'], 'room'), (T['so'], 'map'),
        (T['christian'], 'room'), (T['sunday'], 'dawn'), (T['peter'], 'room'), (T['then'], 'map'), (T['abishop'], 'night'),
        (T['same'], 'today'), (T['hedidnt'], 'night'), (T['what'], 'map')]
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
def onset(x):                             # start a clip 5 ms before its loudest moment (to land an impact on a frame)
    k = int(np.argmax(np.abs(x))); return x[max(0, k - n_(0.005)):], min(k, n_(0.005)) / SR
def scratch(sec, strokes):
    x = np.zeros(n_(sec))
    for k in range(strokes):
        s0 = int(k / strokes * sec * SR); L = n_(sec / strokes * 0.8)
        c = filt(noise(L / SR), 'band', [2500, 7500]) * np.sin(np.linspace(0, np.pi, L)) ** 2 * (0.6 + 0.4 * np.abs(np.sin(np.arange(L) / SR * 90)))
        x[s0:s0 + len(c)] += c[:len(x) - s0]
    return x
def clicks(sec, n):
    tk = np.zeros(n_(sec + 0.3)); cs = [filt(load(f'tick_clicky_button_{k}.wav'), 'low', 5000, 2) for k in (5, 8, 9, 3, 12)]
    for k in range(n):
        s0 = int((k / n) ** 0.7 * sec * SR); c = cs[k % 5] * (0.55 + 0.45 * k / max(1, n - 1))
        tk[s0:s0 + len(c)] += c[:len(tk) - s0]
    return tk

# ---------- effects: only for things we SEE (11 in 50 s) ----------
land, pre = onset(load('scroll_land_book_throw_3.wav'))
hand = load('paper_handled_2.wav')[:n_(0.4)]
first = np.zeros(n_(0.4) + len(land)); first[:len(hand)] += 0.5 * hand; first[n_(0.36):n_(0.36) + len(land)] += land
put(0.0, first, 0.55, 'frame 1: the scroll in the air rustles, lands in the gold chest at 0.38 s [FilmCow paper + book throw]', 0.5)
land2, pre2 = onset(load('scroll_land_book_throw_5.wav'))
put(T['picked'] - 0.12 + 0.42 - pre2, land2, 0.5, 'the second scroll lands in the chest ("picked") [FilmCow book throw]', 0.5)
st, ps = onset(load('stamp_table_hit_1.wav'))
put(T['didnt2'] + 0.02 - ps, st, 0.7, "the red MYTH stamp slams down (He didn't) [FilmCow table hit]", 0.3)
st2, ps2 = onset(load('stamp_table_hit_2.wav'))
put(T['word'] - ps2, st2, 0.55, 'the 0 MENTIONS stamp [FilmCow table hit]', 0.3)
put(T['around'], clicks(0.74, 9), 0.3, 'year counter rolls back AD 325 -> 155 (soft clicks) [FilmCow clicky button]', 0.3)
put(T['christian'] + 0.05, scratch(1.0, 4), 0.42, 'Justin\'s quill on the page (synth: the library has no quill)', 0.3)
st3, ps3 = onset(load('stamp_table_hit_2.wav'))
put(T['scripture'] - ps3, st3 * 0.8 + 0.3 * np.pad(load('paper_handled_2.wav')[:len(st3)], (0, max(0, len(st3) - len(load('paper_handled_2.wav')[:len(st3)])))), 0.42, 'SCRIPTURE lands on Paul\'s letters (soft stamp on paper) [FilmCow]', 0.35)
put(T['debated'] - 0.25, load('books_rattle_book_flopping_2.wav')[:n_(1.3)], 0.35, 'the debated books wobble on the shelf [FilmCow book flopping]', 0.35)
put(T['then'], clicks(0.72, 9), 0.3, 'year counter rolls forward AD 155 -> 367 [FilmCow clicky button]', 0.3)
put(T['abishop'] + 0.05, np.concatenate([scratch(1.4, 6), np.zeros(n_(0.6)), scratch(2.2, 11)]), 0.4, 'Athanasius\'s quill: the letter, then the 27 titles written (synth quill)', 0.35)
pg = load('page_turn_modern.wav')
put(T['same'] - 0.08, pg, 0.4, 'match cut: a page of a Bible today settles (soft page turn) [Sonniss Paper Foley]', 0.3)


def write(path, x):
    st = np.stack([x, x], 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(st, -1, 1) * 32767).astype(np.int16).tobytes())


write('out/canon_room.wav', room / (np.max(np.abs(room)) + 1e-9) * 0.5)
write('out/canon_fx.wav', fx / (np.max(np.abs(fx)) + 1e-9) * 0.9)
json.dump(sorted(log), open('out/canon_fx_list.json', 'w'))
print(f'{len(log)} effects:', ', '.join(f'{n} @{t}s' for t, n in sorted(log)))
