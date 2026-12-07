"""Sound bed for the Stickman video "The navy surgeon who never went to medical school (1951)" (SurgeonVideo).
Every effect matches something VISIBLE on screen (FilmCow + the private pro library, never committed): the Clock's soft
tick, the operating lamp clicking on, sea + wind on deck, the stretcher teams' steps, the rewind, the costume puffs, the
handshake, paper grabs, the war map, the ACCEPTED stamp, the destroyer at sea, the forceps and the tooth, page flicks, the
instrument tray, the bullet in the dish, the cheer, the newspaper spin, the silence drop, the kitchen, the loop whip.
Out: public/stickman/surgeon/fx.wav (mono 48 kHz, git-ignored). Run from the repo root."""
import glob, json, subprocess, wave
import numpy as np

SR = 48000
W = json.load(open('src/data/stick_surgeon_words.json'))
END = W[-1]['end'] + 0.4
N = int(END * SR)
rng = np.random.default_rng(51)


def norm(s):
    return ''.join(ch for ch in s.lower() if ch.isalnum())


def w(word, after=0.0):
    for x in W:
        if x['start'] >= after - 0.001 and norm(x['word']) == word:
            return x['start']
    raise KeyError(word)


def we(word, after=0.0):
    for x in W:
        if x['start'] >= after - 0.001 and norm(x['word']) == word:
            return x['end']
    raise KeyError(word)


# shot boundaries, same as src/stickman/surgeon/SurgeonVideo.tsx
T = dict(
    deck=w('and', 3.5) - 0.06, rewind=w('months') - 0.06, imp=w('earlier') + 0.02, meet=w('meets') - 0.06,
    papers=w('he', 11.5) - 0.06, map=w('it', 14.8) - 0.06, recruit=w('and', 18) - 0.06, join=w('so', 19.5) - 0.06,
    ship=w('on', 22.7) - 0.06, captain=w('his', 24.7) - 0.06, pull=w('he', 28.2) - 0.06, pacific=w('the', 30.4) - 0.06,
    aboard=w('wounded', 32) - 0.06, book=w('the', 34.7) - 0.06, operate=w('then', 38) - 0.06, xray=w('one', 39.5) - 0.06,
    out=w('it', 41.6) - 0.06, delight=w('the', 42.6) - 0.06, paper=w('so', 44.3) - 0.06, drop=we('newspapers') + 0.05,
    hinge=w('less') - 0.06, kitchen=w('in', 47.2) - 0.06, split=w('her', 49.7) - 0.06, knows=w('so', 53) - 0.06,
    loop=w('whole', 54.2) - 0.04,
)


def find(name):
    hits = glob.glob(f'public/sfx_lib/filmcow/*/{name}.wav') + glob.glob(f'public/sfx_lib/pro/library/*/*{name}*.flac')
    if not hits:
        raise FileNotFoundError(name)
    return hits[0]


_cache = {}


def clip(name, start=0.0, dur=None):
    key = (name, start, dur)
    if key not in _cache:
        cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', find(name)]
        if dur:
            cmd += ['-t', str(dur)]
        cmd += ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
        x = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).copy()
        pk = np.max(np.abs(x)) or 1.0
        x = x / pk
        f = min(len(x) // 4, int(0.015 * SR))
        if f > 0:
            x[:f] *= np.linspace(0, 1, f)
            x[-f:] *= np.linspace(1, 0, f)
        _cache[key] = x
    return _cache[key]


mix = np.zeros(N)


def put(x, at, db, fade_out=None):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    x = x[:N - i].copy()
    if fade_out:
        f = min(len(x), int(fade_out * SR))
        x[-f:] *= np.linspace(1, 0, f)
    mix[i:i + len(x)] += x * 10 ** (db / 20)


def bed(x, t0, t1, db, fin=0.35, fout=0.35):
    L = int((t1 - t0) * SR)
    if L <= 0:
        return
    reps = int(np.ceil(L / len(x))) + 1
    y = np.tile(x, reps)[:L].copy()
    a, b = min(int(fin * SR), L // 2), min(int(fout * SR), L // 2)
    if a: y[:a] *= np.linspace(0, 1, a)
    if b: y[-b:] *= np.linspace(1, 0, b)
    put(y, t0, db)


# ── the Clock's tick (the COVER card is on screen the whole video; silent in the drop) ──
def tick_sound():
    L = int(0.03 * SR)
    env = np.exp(-np.arange(L) / (0.004 * SR))
    s = rng.standard_normal(L) * env + np.sin(2 * np.pi * 3100 * np.arange(L) / SR) * env * 0.6
    return s / np.max(np.abs(s))


tk = tick_sound()
for i, s in enumerate(np.arange(0.06, END, 0.5)):
    if T['drop'] - 0.1 <= s < T['hinge']:
        continue
    loud = -28 if s < T['rewind'] or s >= T['knows'] else -32
    put(tk * (1.0 if i % 2 == 0 else 0.7), s, loud)

# ── room tone: the ship's ventilation hum on board, soft air on land (300–500 ms crossfades) ──
hum = clip('ventilation hum', 1.0, 8.0)
air = clip('ambience - air conditioner', 1.0, 8.0)
SHIP = [(0, T['rewind']), (T['ship'], T['paper']), (T['loop'], END)]
LAND = [(T['rewind'], T['ship']), (T['paper'], T['loop'])]
for a, b in SHIP:
    bed(hum, a, b + 0.2, -42, 0.3 if a > 0 else 0.02, 0.3)
for a, b in LAND:
    bed(air, a - 0.2, b + 0.2, -46, 0.3, 0.3)

sea = clip('Soft_Waves_Cliffs', 3.0, 12.0)
wind = clip('ChimneyWind05', 2.0, 10.0)
waves = clip('ocean waves 3', 0.0, 8.0)

# ── HOOK: the operating lamp clicks on (frame 3), a faint sea outside the porthole ──
put(clip('light switch on'), 0.09, -18)
bed(sea, 0, T['rewind'], -40, 0.05, 0.1)
put(clip('metal cup on metal tray 1'), w('never') + 0.02, -32)         # a tray instrument rattles on the punch-in

# ── DECK: sea + wind, the stretcher teams' steps on the steel deck, the hatch door ──
bed(sea, T['deck'], T['rewind'] + 0.05, -32, 0.05, 0.05)
bed(wind, T['deck'], T['rewind'] + 0.05, -38, 0.05, 0.05)
for k, s in enumerate(np.arange(T['deck'] + 0.05, T['rewind'] - 0.1, 0.29)):
    put(clip(f'footstep dirt {1 + k % 6}'), s, -33)
put(clip('metal hatch 1'), T['deck'] + 0.05, -30)

# ── REWIND: a reversed swoosh while the picture spins back ──
put(clip('swoosh 3')[::-1].copy(), T['rewind'] - 0.02, -22)

# ── IMPOSTOR: three costume puffs (cloth flap + soft air) ──
for s in (w('serial'), w('impostor'), w('named')):
    put(clip('clothes ruffle 2'), s - 0.05, -26)
    put(clip('swoosh 6'), s - 0.06, -34)

# ── MEET: footsteps on the path, the handshake (cloth + a soft palm pat) ──
for k, s in enumerate(np.arange(T['meet'] + 0.02, w('meets') + 0.25, 0.22)):
    put(clip(f'footstep grass {1 + k % 5}'), s, -34)
put(clip('clothing movement 4'), w('meets') + 0.25, -28)
put(clip('punch soft thud 1'), w('meets') + 0.32, -36)

# ── PAPERS: the diploma is lifted, then the licence ──
put(clip('paper picked up 1'), w('name', 12.8) - 0.1, -25)
put(clip('paper handled 3'), w('papers') - 0.05, -26)

# ── MAP: the dive in, then the war bursts on Korea (distant thuds + rumble) ──
put(clip('paper handled 5'), T['map'] + 0.05, -30)
put(clip('rumbling 2', 0.0, 2.2), w('war') + 0.05, -30, fade_out=0.8)
for s in (w('war') + 0.1, w('war') + 0.35, w('korea', 17) + 0.1):
    put(clip('punch soft thud 7'), s, -32)

# ── RECRUITING OFFICE: the poster on the board (paper), a door ──
put(clip('door open 3'), T['recruit'] + 0.03, -32)
put(clip('paper 3'), w('doctors', 18.9) - 0.05, -32)

# ── JOIN: Demara walks in, the ACCEPTED stamp slams, the puff into uniform on "Navy" ──
for k, s in enumerate(np.arange(T['join'] + 0.02, T['join'] + 0.56, 0.18)):
    put(clip(f'footstep dirt {7 + k % 4}'), s, -33)
put(clip('table hit 2'), w('joins') + 0.0, -22)
put(clip('clothes ruffle 3'), w('navy', 22.2) - 0.05, -26)
put(clip('swoosh 6'), w('navy', 22.2) - 0.06, -34)

# ── SHIP at sea: big waves + wind, the ship's bell-free hull slap ──
bed(waves, T['ship'], T['captain'] + 0.05, -28, 0.05, 0.05)
bed(wind, T['ship'], T['captain'] + 0.05, -36, 0.05, 0.05)

# ── CAPTAIN'S CABIN: chair creak as he holds his cheek ──
put(clip('chair squeak 4'), T['captain'] + 0.25, -32)
put(clip('chair squeak 7'), w('infected') + 0.02, -34)

# ── PULL: forceps lifted off the tray, the yank, the tooth pops out; the ✓ grade on "Ambitious" ──
put(clip('metal device handling', 0.0, 0.6), T['pull'] + 0.05, -28)
put(clip('chair squeak 2'), w('pulls') + 0.1, -30)
put(clip('fudge pop 3'), w('out', 28.9) + 0.0, -20)
put(clip('metal latch 2'), w('out', 28.9) + 0.03, -32)

# ── PACIFIC map: the route line draws, waves under it ──
bed(waves, T['pacific'], T['aboard'] + 0.05, -36, 0.1, 0.1)
put(clip('paper handled 7'), T['pacific'] + 0.1, -32)

# ── ABOARD: stretcher steps, the sick-bay door ──
put(clip('metal hatch 2'), T['aboard'] + 0.03, -28)
for k, s in enumerate(np.arange(T['aboard'] + 0.1, T['book'] - 0.1, 0.3)):
    put(clip(f'footstep dirt {11 + k % 6}'), s, -34)
put(clip('clothing movement 7'), T['aboard'] + 0.5, -32)   # Demara's startled hands-up

# ── BOOK: pages flick on "speed-reads" ──
put(clip('book handled 3'), T['book'] + 0.1, -30)
put(clip('Flicking_Through_Pages', 0.3, 1.6), w('speedreads') - 0.02, -24, fade_out=0.3)

# ── OPERATE: the op lamp, instruments on the tray ──
put(clip('light switch on'), T['operate'] + 0.04, -28)
put(clip('metal cup on metal tray 2'), w('operates') + 0.05, -28)
put(clip('metal slid on table'), w('operates') + 0.5, -34)

# ── X-RAY: the light box flicks on ──
put(clip('clicky button 2'), T['xray'] + 0.02, -28)
L = int(1.9 * SR)
buzz = np.sin(2 * np.pi * 120 * np.arange(L) / SR) * 0.5 + np.sin(2 * np.pi * 240 * np.arange(L) / SR) * 0.3
put(buzz, T['xray'] + 0.04, -52, fade_out=0.2)     # faint light-box buzz (high-passed in the mix anyway)

# ── OUT: the bullet comes free and clinks into the dish ──
put(clip('metal device handling', 0.6, 0.6), w('comes') + 0.02, -32)
put(clip('metal cup on metal tray 1'), w('out', 42) + 0.12, -22)

# ── DELIGHT: back on deck — sea, a small cheer (cloth + clap) ──
bed(sea, T['delight'], T['paper'] + 0.05, -36, 0.05, 0.05)
put(clip('clothing movement 9'), w('delighted') - 0.15, -30)

# ── PAPER: the newspaper spins in and lands ──
put(clip('swoosh 2'), T['paper'] + 0.0, -30)
put(clip('paper handled 9'), T['paper'] + 0.38, -22)

# ── DECISION stamps (slam lands ~0.12 s after) + the grades ──
for st in (w('borrows'), w('joins'), w('pulls'), w('operates'), w('tells')):
    put(clip('punch soft thud 3'), st + 0.12, -20)
put(clip('ding 2'), w('ambitious') + 0.05, -28)       # ✓ grade
put(clip('clicky button 4'), w('less'), -24)          # ✗ grade

# ── RECEIPTS slide in ──
for st in (w('cayuga') + 0.05, w('captain', 25) + 0.3, w('heart') + 0.1):
    put(clip('paper picked up 2'), st, -31)

# ── SILENCE DROP: everything stops; only a faint room tone remains ──
a, b = int(T['drop'] * SR), int(T['hinge'] * SR)
f = int(0.02 * SR)
Ld = b - a
mix[a:b] = np.tile(air, int(np.ceil(Ld / len(air))) + 1)[:Ld] * 10 ** (-48 / 20)
mix[a - f:a] *= np.linspace(1, 0.3, f)

# ── HINGE: he grips the paper (crinkle); the COVER card flashes ──
put(clip('paper crunchy 2'), T['hinge'] + 0.05, -28)

# ── KITCHEN: a cup set down, the paper turns ──
put(clip('glass set down on wood 1'), T['kitchen'] + 0.2, -32)
put(clip('paper handled 2'), w('story', 49) - 0.05, -30)
# ── SPLIT: the divider slides in; Dr. Cyr's room (his chair) ──
put(clip('swoosh 4'), T['split'] - 0.02, -34)
# ── KNOWS: she lowers the paper ──
put(clip('paper handled 4'), T['knows'] + 0.05, -27)

# ── LOOP: the whip down into frame 1 (lamp still off → it clicks on at frame 3 when the video restarts) ──
put(clip('swoosh 2'), T['loop'] - 0.02, -28)
bed(sea, T['loop'], END, -40, 0.2, 0.02)

mix[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
pk = np.max(np.abs(mix))
if pk > 0.95:
    mix *= 0.95 / pk
with wave.open('public/stickman/surgeon/fx.wav', 'wb') as fh:
    fh.setnchannels(1); fh.setsampwidth(2); fh.setframerate(SR)
    fh.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f'fx {END:.2f}s, drop {T["drop"]:.2f}-{T["hinge"]:.2f}s, peak {pk:.2f}')
