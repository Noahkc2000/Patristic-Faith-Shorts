"""Sound bed for the Stickman video "The War Over One Pig" (PigVideo, San Juan Island 1859).
Every effect matches something VISIBLE: flags and sea on the standoff, the counter rolling (soft ticks + pops), the rewind,
the boar rooting, the one rifle shot (the pig is never shown hurt), coins on the balance, the manacles, oars and the drum
on the landing, the frigate's timbers, fourteen cannons rolling in, the true SILENCE DROP after "it is a war", Decision
stamps / receipts / the ✓ grade from the channel signature pack, the tin-cup toast, the Kaiser's quill, the bird landing
on the cold cannon. Sources: FilmCow + the private pro library (public/sfx_lib, never committed), the signature pack
(public/stickman/sig, never committed) and the one-off ElevenLabs effects (assets/sfx/pig, tools/make_stick_pig_sfx.py).
Out: public/stickman/pig/fx.wav (mono 48 kHz, git-ignored). Run from the repo root."""
import glob, json, math, subprocess, wave
import numpy as np

SR = 48000
W = json.load(open('src/data/stick_pig_words.json'))
END = W[-1]['end'] + 0.4                     # = PIG_END in PigVideo.tsx
N = int(END * SR)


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


# shot boundaries, the same as T in src/stickman/pig/PigVideo.tsx
T = dict(
    h2=w('five') - 0.06, h3=w('one') - 0.06, june=w('that') - 0.06, map=w('on', 6) - 0.06, farmer=w('an', 8.5) - 0.06,
    shoot=w('he', 11.4) - 0.06, company=w('it', 12.4) - 0.06, money=w('he', 14) - 0.06, arrest=w('british', 16.5) - 0.06,
    settlers=w('the', 18.9) - 0.06, landing=w('64') - 0.1, douglas=w('britain', 21.9) - 0.06, ships=w('then', 23.4) - 0.06,
    camp=w('by') - 0.06, cannons=w('14', 27.9) - 0.1, fleet=w('against') - 0.06, bmen=w('and', 31.3) - 0.06,
    hinge=w('one', 33) - 0.06, drop=we('war', 34.6) + 0.04, admiral=w('a', 35.2) - 0.06, refuse=w('he', 36.8) - 0.06,
    reasonable=w('reasonable') - 0.06, camps=w('for', 40.5) - 0.06, holidays=w('they', 43.6) - 0.06,
    kaiser=w('in', 45.3) - 0.06, award=w('america', 48.3) - 0.06, final=w('final') - 0.06, f2=w('five', 52) - 0.06,
    f3=w('zero') - 0.06, f4=w('one', 54.6) - 0.06,
)


def find(name):
    hits = (glob.glob(f'public/stickman/sig/{name}.wav') + glob.glob(f'assets/sfx/pig/{name}.mp3')
            + glob.glob(f'public/sfx_lib/filmcow/*/{name}.wav') + glob.glob(f'public/sfx_lib/pro/library/*/*{name}*.flac'))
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
    t0 = max(0.0, t0)
    L = int((min(t1, END) - t0) * SR)
    if L <= 0:
        return
    reps = int(np.ceil(L / len(x))) + 1
    y = np.tile(x, reps)[:L].copy()
    a, b = min(int(fin * SR), L // 2), min(int(fout * SR), L // 2)
    if a: y[:a] *= np.linspace(0, 1, a)
    if b: y[-b:] *= np.linspace(1, 0, b)
    put(y, t0, db)


# ── ambience per place (crossfaded ~0.3 s at the cuts; never digital silence) ──
waves = clip('Soft_Waves_Cliffs', 3.0, 12.0)
meadow = clip('Meadow_Pipits', 5.0, 12.0)
wind = clip('ChimneyWind05', 2.0, 10.0)
room = clip('ambience - air conditioner', 1.0, 8.0)
creak = clip('ship_creak')
walla = clip('Pub_Walla_Crowd', 10.0, 10.0)
COAST = [(0, T['june']), (T['ships'], T['camp']), (T['fleet'], T['hinge']), (T['admiral'], T['refuse']),
         (T['final'], END)]
FARM = [(T['june'], T['map']), (T['farmer'], T['douglas']), (T['camp'], T['fleet']), (T['holidays'], T['kaiser'])]
MAPS = [(T['map'], T['farmer']), (T['camps'], T['holidays']), (T['award'], T['final'])]
ROOM = [(T['douglas'], T['ships']), (T['refuse'], T['camps']), (T['kaiser'], T['award'])]
for a, b in COAST:
    bed(waves, a - 0.15, b + 0.15, -31, 0.3 if a > 0 else 0.02, 0.3)
    bed(wind, a - 0.15, b + 0.15, -42, 0.3 if a > 0 else 0.02, 0.3)
for a, b in FARM:
    bed(meadow, a - 0.15, b + 0.15, -36, 0.3, 0.3)
    bed(waves, a - 0.15, b + 0.15, -42, 0.3, 0.3)
for a, b in MAPS:
    bed(waves, a - 0.15, b + 0.15, -44, 0.3, 0.3)
for a, b in ROOM:
    bed(room, a - 0.15, b + 0.15, -44, 0.3, 0.3)
for a, b in [(T['ships'], T['camp']), (T['fleet'], T['hinge']), (T['admiral'], T['refuse'])]:
    bed(creak, a, b, -34, 0.1, 0.2)                      # the warships' timbers whenever a ship is in frame
bed(walla, T['camp'], T['cannons'], -42, 0.2, 0.2)      # American Camp: men everywhere
bed(walla, T['bmen'], T['hinge'], -42, 0.1, 0.1)        # the crowded deck

# ── the COUNTER: soft ticks while a number rolls, a pop when it lands (no tick in the silence drop) ──
tick = clip('tick')
for t0, dur in [(0.15, 1.0), (w('64') + 0.05, 0.4), (w('461') + 0.1, 1.1), (w('2000') + 0.05, 0.8)]:
    for k, s in enumerate(np.arange(t0, t0 + dur, 0.075)):
        put(tick, s, -36 + 4 * (k / max(1, dur / 0.075)))
    put(clip('label_pop'), t0 + dur, -28)
for s in (w('five') + 0.02, w('warship', 22.7) + 0.05, w('more', 24) - 0.05, w('five', 29.8) + 0.02):
    put(clip('label_pop'), s, -28)                       # the WARSHIPS row bumps
put(clip('label_pop'), w('one', 33) + 0.08, -30)         # the SHOTS row appears

# ── HOOK (frame 1): the standoff jolts — a drum hit and the flags crack in the wind ──
put(clip('drum_march', 0.0, 0.5), 0.0, -26, fade_out=0.25)
put(clip('flag 2'), 0.02, -30)
put(clip('swoosh 3'), w('armed') - 0.06, -34)            # the punch into the American line
put(clip('metal latch 2'), w('warships') - 0.05, -32)    # gunports swing open
put(clip('metal latch 3'), w('warships') + 0.08, -34)
put(clip('pig_snort'), w('pig') + 0.06, -26)             # the smash into the pig's portrait

# ── JUNE: rewind, the boar trots past grunting happily ──
put(clip('rewind'), T['june'] - 0.03, -26)
put(clip('pig_grunt'), T['june'] + 0.35, -30)
put(clip('label_pop'), T['june'] + 0.95, -34)

# ── MAP: the paper map, the two flag pins ──
put(clip('whip'), T['map'] - 0.03, -30)
put(clip('paper handled 3'), T['map'] + 0.05, -32)
put(clip('label_pop'), w('britain') + 0.05, -30)
put(clip('label_pop'), w('america') + 0.05, -30)

# ── FARMER: the boar in the potato patch ──
put(clip('pig_grunt', 0.6), w('finds') - 0.05, -30)
put(clip('label_pop'), w('farmer') - 0.04, -34)

# ── SHOOT: the rifle comes up, ONE shot (the pig is off-screen), the stamp ──
put(clip('clothing movement 4'), T['shoot'] + 0.02, -30)
put(clip('musket'), w('shoots') + 0.06, -20, fade_out=0.5)
STAMPS = [w('shoots'), w('threaten'), w('call'), w('sends'), w('not')]
for s in STAMPS:
    put(clip('stamp'), s + 0.12, -22)

# ── COMPANY / MONEY: the coin and the stack on the balance ──
put(clip('whip'), T['company'] - 0.03, -30)
put(clip('label_pop'), w('british', 13) - 0.04, -34)
put(clip('coin_one'), w('10') + 0.18, -26)
put(clip('coins_pan'), w('100') + 0.0, -24)

# ── ARREST: manacles jingle ──
put(clip('whip'), T['arrest'] - 0.03, -30)
put(clip('chain 3'), w('arrest') - 0.05, -28)

# ── SETTLERS: the boat on the water, the settlers wave ──
put(clip('whip'), T['settlers'] - 0.03, -30)
put(clip('oars_beach'), T['settlers'] + 0.1, -32, fade_out=0.4)
put(clip('clothing movement 7'), w('call') - 0.05, -32)

# ── LANDING: drum + boots on the sand ──
put(clip('drum_march'), T['landing'] + 0.02, -30, fade_out=0.3)
for k, s in enumerate(np.arange(T['landing'] + 0.05, T['douglas'] - 0.05, 0.31)):
    put(clip(f'footstep dirt {1 + k % 6}'), s, -34)
put(clip('label_pop'), w('64') + 0.1, -32)

# ── DOUGLAS in the parlour: the name card, his sleeve as he points ──
put(clip('label_pop'), w('britain', 21.9), -34)
put(clip('clothes ruffle 2'), w('sends') - 0.15, -30)

# ── CAMP / CANNONS: the card, fourteen guns roll in and settle ──
put(clip('label_pop'), w('late') - 0.04, -32)
put(clip('cannon_wheels'), w('14', 27.9) - 0.05, -24, fade_out=0.5)
put(clip('punch soft thud 3'), w('14', 27.9) + 0.5, -26)
RECEIPTS = [w('100') + 0.15, w('cannons') + 0.05, w('squabble') + 0.05]
for s in RECEIPTS:
    put(clip('receipt'), s, -28)

# ── HINGE: both men very still; a bead of sweat; then the SILENCE DROP ──
put(clip('swoosh 4'), T['hinge'] - 0.02, -34)            # the split divider slides in
a, b = int(T['drop'] * SR), int(T['admiral'] * SR)
f = int(0.02 * SR)
mix[a:b] = np.tile(room, int(np.ceil((b - a) / len(room))) + 1)[:b - a] * 10 ** (-52 / 20)
mix[a - f:a] *= np.linspace(1, 0.3, f)

# ── ADMIRAL: steps onto the deck ──
put(clip('whip'), T['admiral'] - 0.03, -30)
for k, s in enumerate(np.arange(T['admiral'] + 0.1, T['refuse'] - 0.3, 0.34)):
    put(clip(f'footstep dirt {7 + k % 4}'), s, -33)
put(clip('label_pop'), w('admiral') - 0.04, -34)

# ── REFUSE / REASONABLE: the ✓ grade ──
put(clip('grade_good'), w('reasonable') + 0.05, -26)

# ── CAMPS map: the year counter flips 1860 → 1872 ──
put(clip('whip'), T['camps'] - 0.03, -30)
put(clip('paper handled 5'), T['camps'] + 0.05, -32)
for k in range(12):
    put(clip('clicky button 2'), w('12', 40.5) + 0.05 + k * 0.11, -38)

# ── HOLIDAYS: a small cheer, the banner flips, the cups clink on every toast ──
put(clip('whip'), T['holidays'] - 0.03, -30)
put(clip('cheer_small'), T['holidays'] + 0.05, -34, fade_out=0.6)
put(clip('paper handled 7'), w('others') - 0.02, -32)
k = 0
while True:
    s = T['holidays'] + (math.pi / 2) / 5 + k * 2 * math.pi / 5    # toast peaks in S_Holidays
    if s > T['kaiser'] - 0.05:
        break
    put(clip('cup_clink'), s - 0.03, -26)
    k += 1

# ── KAISER: the big year, the name card, the quill signs ──
put(clip('label_pop'), w('1872') - 0.03, -28)
put(clip('label_pop'), w('german') - 0.04, -34)
put(clip('quill'), w('settles') + 0.02, -28)

# ── AWARD: the island turns blue, the Union pin leaves ──
put(clip('whip'), T['award'] - 0.03, -30)
put(clip('ding 2'), w('gets') + 0.05, -30)

# ── FINAL COUNT: new angles on the standoff; the bird lands on the cold cannon on "zero" ──
put(clip('whip'), T['final'] - 0.03, -30)
put(clip('flag 4'), T['final'] + 0.05, -32)
put(clip('bird_land'), w('zero') - 0.05, -28)
put(clip('pig_snort'), w('pig', 54.9) + 0.06, -30)       # the portrait again — loops into frame 1's drum

mix[:int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
pk = np.max(np.abs(mix))
if pk > 0.95:
    mix *= 0.95 / pk
with wave.open('public/stickman/pig/fx.wav', 'wb') as fh:
    fh.setnchannels(1); fh.setsampwidth(2); fh.setframerate(SR)
    fh.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f'fx {END:.2f}s, drop {T["drop"]:.2f}-{T["admiral"]:.2f}s, peak {pk:.2f}')
