"""Sound bed for the Stickman video 021 "The bat bomb" (BatsVideo).
Every effect matches something VISIBLE on screen (FilmCow + the private pro library, never committed):
the Clock's soft tick (stops in the silence drop), wing flutters, the rewind, cave drips, paper/receipts,
the mailbox flap, decision stamps, the fridge hum, the crate lid, desert wind + flag, the fireball and fire bed,
the Navy's footsteps, page flips, the CANCELLED stamp, the bills. The silence drop (bats get loose → "They do
exactly…") is true silence except a faint room tone so it is never digital silence.
Out: public/stickman/bats/fx.wav (mono 48 kHz). Run from the repo root."""
import glob, json, subprocess, wave
import numpy as np

SR = 48000
W = json.load(open('src/data/stick_bats_words.json'))
END = W[-1]['end'] + 0.4
N = int(END * SR)
rng = np.random.default_rng(21)


def w(word, after=0.0):
    word = word.lower()
    for x in W:
        if x['start'] >= after - 0.01 and x['word'].lower().strip('.,?!"\'') == word:
            return x['start']
    raise KeyError(word)


def we(word, after=0.0):
    word = word.lower()
    for x in W:
        if x['start'] >= after - 0.01 and x['word'].lower().strip('.,?!"\'') == word:
            return x['end']
    raise KeyError(word)


# shot boundaries, same as src/stickman/bats/BatsVideo.tsx
T = dict(
    rewind=w('seventeen') - 0.06, cave=w('seventeen') + 0.38, paper=w('then') - 0.06, plan=w('his') - 0.06,
    mail=w('he', 14) - 0.06, map=w('white') - 0.08, pres=w('the', 16.3) - 0.06, memo=w('this') - 0.08,
    pile=w('reasonable') - 0.04, lab=w('a', 20.5) - 0.06, batCU=w('small') - 0.04, fridge=w('they', 24) - 0.06,
    casing=w('over', 26) - 0.06, nm=w('first') - 0.06, base=w('a', 31.5) - 0.04, tech=w('the', 33.4) - 0.06,
    crate=w('some') - 0.06, drop=we('loose') + 0.05, hinge=w('they', 37.5) - 0.06, barr=w('in', 41) - 0.06,
    tower=w('the', 41.6) - 0.06, tank=w('under', 43) - 0.06, burn=w('the', 44.2) - 0.06, navy=w('the', 45.5) - 0.06,
    file=w('in', 46.8) - 0.06, money=w('two') - 0.06, aerial=w('in', 51.6) - 0.06, loop=w('their', 55) - 0.04,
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
        x = x / pk  # peak-normalise, then place with a gain in dB
        f = min(len(x) // 4, int(0.015 * SR))
        if f > 0:
            x[:f] *= np.linspace(0, 1, f)
            x[-f:] *= np.linspace(1, 0, f)
        _cache[key] = x
    return _cache[key]


mix = np.zeros(N)


def put(x, at, db, fade_out=None):
    i = int(at * SR)
    if i >= N:
        return
    x = x[:N - i].copy()
    if fade_out:
        f = min(len(x), int(fade_out * SR))
        x[-f:] *= np.linspace(1, 0, f)
    mix[i:i + len(x)] += x * 10 ** (db / 20)


def bed(x, t0, t1, db, fin=0.35, fout=0.35):
    """loop a bed from t0 to t1 with 300–500 ms fades"""
    L = int((t1 - t0) * SR)
    if L <= 0:
        return
    reps = int(np.ceil(L / len(x))) + 1
    y = np.tile(x, reps)[:L].copy()
    a, b = min(int(fin * SR), L // 2), min(int(fout * SR), L // 2)
    if a: y[:a] *= np.linspace(0, 1, a)
    if b: y[-b:] *= np.linspace(1, 0, b)
    put(y, t0, db)


# ── the Clock's tick: a soft click every 0.5 s while the HUD clock is on screen (not in the silence drop) ──
def tick_sound(bright=1.0):
    L = int(0.03 * SR)
    env = np.exp(-np.arange(L) / (0.004 * SR))
    s = rng.standard_normal(L) * env
    tt = np.arange(L) / SR
    s += np.sin(2 * np.pi * 3100 * tt) * env * 0.6 * bright
    return s / np.max(np.abs(s))


tk = tick_sound()
for i, s in enumerate(np.arange(0.06, END, 0.5)):
    if T['drop'] - 0.1 <= s < T['hinge']:
        continue
    loud = -27 if s < T['rewind'] or s >= T['loop'] else -31
    put(tk * (1.0 if i % 2 == 0 else 0.7), s, loud)

# room tone under everything (hue-neutral soft air) so nothing is ever digital silence
air = clip('ambience - air conditioner', 1.0, 8.0)
bed(air, 0, END, -48, 0.3, 0.25)

flutter = [clip(f'clothes ruffle {k}') for k in (1, 2, 3)]

# ── HOOK: the hanging bat shuffles its wings, a punch-in on "bomb" with a small metal clink of the bomb casing ──
put(flutter[0], 0.0, -24)
put(clip('metal latch 2'), w('bomb') - 0.02, -24)
# desert wind under the hook (the tank stands outside)
wind = clip('WINDInt_ChimneyWind05', 2.0, 10.0) if glob.glob('public/sfx_lib/pro/library/*/*ChimneyWind05*') else None
if wind is not None:
    bed(wind, 0, T['rewind'] + 0.1, -36, 0.25, 0.1)

# ── REWIND: a reversed swoosh while the picture spins back ──
sw = clip('swoosh 3')
put(sw[::-1].copy(), T['rewind'] - 0.02, -22)

# ── CAVE: drips + a swarm of wings; the hat flies off on "bats" ──
bed(clip('ambience - dripping water 2', 0.5, 6.0), T['cave'], T['paper'], -32, 0.3, 0.3)
for k, s in enumerate(np.arange(T['cave'] + 0.3, T['paper'] - 0.2, 0.45)):
    put(flutter[k % 3], s, -34)
put(clip('swoosh 1'), w('bats', 7) + 0.02, -24)
put(flutter[1], w('bats', 7) + 0.05, -26)

# ── NEWSPAPER: the paper snaps open ──
put(clip('paper handled 3'), T['paper'] + 0.02, -22)
# ── THE PLAN: the blueprint lines draw (soft pencil-like paper strokes) ──
for s in (w('strap'), w('firebombs'), w('drop')):
    put(clip('paper handled 7'), s, -30)
put(clip('paper handled 3'), w('drop') - 0.1, -23)   # the blueprint page peels over to sheet 2
# ── MAIL: the envelope goes through the mailbox flap ──
put(clip('metal latch 1'), w('mails') + 0.02, -22)
# ── MAP trail and the president's desk: paper laid down ──
put(clip('paper handled 5'), T['pres'] + 0.05, -28)
# ── MEMO: pen scratches word by word ──
for x in [q for q in W if T['memo'] - 0.01 <= q['start'] < T['pile']][:6]:
    put(clip('paper rough handling 1', 0.0, 0.25), x['start'], -34)
# ── OTHER IDEAS pile: the memo lands on the pile ──
put(clip('book handled 3'), T['pile'] + 0.05, -26)

# ── DECISION stamps (slam lands ~0.14 s after the stamp time) + grade badges ──
for st in (w('mails'), w('reasonable') + 0.06, w('chill'), w('live')):
    put(clip('punch soft thud 3'), st + 0.12, -20)
put(clip('ding 2'), w('reasonable') + 1.3, -28)          # ✓ grade
put(clip('clicky button 4'), w('less'), -24)             # ✗ grade

# ── RECEIPTS slide in (paper) ──
for st in (w('this') + 0.25, w('burns') + 0.08, w('cancels') + 0.25):
    put(clip('paper picked up 2'), st, -30)

# ── LAB: glass clink when the tweezers touch the bat's tiny bomb ──
put(clip('glass clink 2'), w('napalm') + 0.1, -30)
put(clip('glass clink 1'), T['batCU'] + 0.25, -32)

# ── FRIDGE: the door opens on "chill", the cold hum, then closes on the casing ──
put(clip('wood and metal cabinet opened 1'), w('chill') - 0.05, -24)
bed(clip('cold storage fan', 0.5, 5.0), w('chill'), T['casing'] + 0.1, -32, 0.3, 0.2)
# ── CASING: trays clunk in as the counter runs ──
for s in np.linspace(T['casing'] + 0.2, w('thousand') + 0.2, 5):
    put(clip('metal hit floor small 2'), s, -32)

# ── NEW MEXICO: map dive, then the desert base: wind + the flag flapping (continuous until the drop) ──
if wind is not None:
    bed(wind, T['nm'] + 0.3, T['drop'], -36, 0.4, 0.05)
    bed(wind, T['hinge'], END, -38, 0.4, 0.25)
bed(clip('flag 2'), T['base'], T['tech'], -32, 0.3, 0.3)

# ── TECH: clip strapped on the bat (small metal click), thumbs up ──
put(clip('metal latch 3'), w('bombs', 34) - 0.05, -26)
put(clip('clothes ruffle 2'), w('less') + 0.1, -32)
# ── CRATE: the lid flips open on "get", the bats burst out ──
put(clip('crate open 2'), w('get', 36) - 0.06, -20)
for k, s in enumerate((w('get', 36), w('get', 36) + 0.12, w('loose') - 0.05, w('loose') + 0.1)):
    put(flutter[k % 3], s, -24)

# ── SILENCE DROP: everything above stops at T.drop (only the faint room tone remains) ──
a, b = int(T['drop'] * SR), int(T['hinge'] * SR)
f = int(0.02 * SR)
L = b - a
air_loop = np.tile(air, int(np.ceil(L / len(air))) + 1)[:L] * 10 ** (-48 / 20)
mix[a:b] = air_loop
mix[a - f:a] *= np.linspace(1, 0.3, f)

# ── HINGE: the plan "says" — the clock alarm rings once ──
L = int(0.55 * SR)
tt = np.arange(L) / SR
ring = (np.sign(np.sin(2 * np.pi * 26 * tt)) * 0.5 + 0.5) * np.sin(2 * np.pi * 2350 * tt) * np.exp(-tt * 3.0)
put(ring / np.max(np.abs(ring)), w('says', 39), -30)

# ── HIDING: wings into the barracks, the tower, under the tank ──
for s in (T['barr'] + 0.15, T['tower'] + 0.15, T['tank'] + 0.1):
    put(flutter[int(s * 10) % 3], s, -27)

# ── BURN: fireball on "burns", fire bed until the end (lower under the Navy/file/money shots) ──
put(clip('rumbling 3', 0.0, 2.5), w('burns') - 0.04, -22, fade_out=1.0)
put(clip('24_Campfire', 0.0, 3.0), w('burns'), -24, fade_out=1.5)
fire = clip('FIRECrkl_Fire', 2.0, 12.0)
bed(fire, w('burns'), T['navy'] + 0.1, -30, 0.05, 0.3)
bed(fire, T['navy'], T['aerial'], -38, 0.3, 0.3)
bed(fire, T['aerial'], T['loop'] + 0.05, -30, 0.4, 0.05)

# ── NAVY: footsteps in the dirt as he walks in, the clipboard changes hands ──
for s in np.arange(T['navy'] + 0.02, T['navy'] + 0.5, 0.22):
    put(clip(f'footstep dirt {1 + int(s * 10) % 4}'), s, -30)
put(clip('paper handled 2'), w('takes') + 0.04, -28)

# ── FILE: page flips, then the CANCELLED stamp on "cancels" ──
for s in (T['file'] + 0.35, T['file'] + 0.8):
    put(clip('book handled 6'), s, -28)
put(clip('punch soft thud 5'), w('cancels') + 0.02, -18)
put(clip('table hit 2'), w('cancels') + 0.02, -26)

# ── MONEY: the stack of bills slides in ──
put(clip('paper handled 9'), w('million') - 0.04, -24)

# ── LOOP: the whip down into frame 1 (wing shuffle like the hook) ──
put(clip('swoosh 2'), T['loop'] - 0.02, -28)
put(flutter[0], END - 0.25, -26)

# hidden ending: 0.25 s micro-fade on the last frame, 0.3 s fade-in
mix[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
pk = np.max(np.abs(mix))
if pk > 0.95:
    mix *= 0.95 / pk
with wave.open('public/stickman/bats/fx.wav', 'wb') as fh:
    fh.setnchannels(1); fh.setsampwidth(2); fh.setframerate(SR)
    fh.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f'fx {END:.2f}s, drop {T["drop"]:.2f}-{T["hinge"]:.2f}s, peak {pk:.2f}')
