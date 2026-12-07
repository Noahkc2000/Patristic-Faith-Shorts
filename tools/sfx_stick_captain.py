"""Sound effects for the Stickman video "The Captain Outside His Own Plane" (CaptainVideo, BA Flight 5390, 1990).
SOUND RULE (owner 2026-12-07, LESSONS.md): NO music, NO generated effects, NO constant beds — only the downloaded
libraries (FilmCow public/sfx_lib/filmcow, the private pro pack public/sfx_lib/pro; never committed), and every sound
matches something VISIBLE. The only long sounds are motivated by the picture: the GALE while the hole/exterior is on
screen (pro "Extreme Winds"), the jet's roar on the runway (the same recording, low-passed — the library has no jet),
the cabin hum while we look into a calm cockpit, the fluorescent hum in the hangar. One true SILENCE DROP after
"blows out." Stand-ins: stamp → punch soft thud, receipt → paper handled, bad grade → beep, whip → swoosh.
Out: public/stickman/captain/fx.wav (mono 48 kHz, git-ignored). Run from the repo root."""
import glob, json, subprocess, wave
import numpy as np

SR = 48000
W = json.load(open('src/data/stick_captain_words.json'))
END = W[-1]['end'] + 0.3                     # = endPad in the timeline
N = int(END * SR)


def norm(s):
    return ''.join(ch for ch in s.lower() if ch.isalnum())


def w(word, after=0.0):
    for x in W:
        if x['start'] >= after - 0.001 and norm(x['word']) == norm(word):
            return x['start']
    raise KeyError(word)


def we(word, after=0.0):
    for x in W:
        if x['start'] >= after - 0.001 and norm(x['word']) == norm(word):
            return x['end']
    raise KeyError(word)


def find(name):
    hits = glob.glob(f'public/sfx_lib/filmcow/*/{name}.wav') + glob.glob(f'public/sfx_lib/pro/library/*/*{name}*.flac')
    if not hits:
        raise FileNotFoundError(name)
    return hits[0]


_cache = {}


def clip(name, start=0.0, dur=None, af=None):
    key = (name, start, dur, af)
    if key not in _cache:
        cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', find(name)]
        if dur:
            cmd += ['-t', str(dur)]
        if af:
            cmd += ['-af', af]
        cmd += ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']
        x = np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).copy()
        x = x / (np.max(np.abs(x)) or 1.0)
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


def span(x, t0, t1, db0, db1=None, fin=0.05, fout=0.05, off=0.0):
    """a motivated long sound from t0 to t1 (gain ramps db0 → db1), hard-ish edges at the cuts"""
    t0 = max(0.0, t0)
    L = int((min(t1, END) - t0) * SR)
    if L <= 0:
        return
    o = int(off * SR) % len(x)
    y = np.tile(np.roll(x, -o), int(np.ceil(L / len(x))) + 1)[:L].copy()
    g = 10 ** (np.linspace(db0, db0 if db1 is None else db1, L) / 20)
    y *= g
    a, b = min(int(fin * SR), L // 2), min(int(fout * SR), L // 2)
    if a: y[:a] *= np.linspace(0, 1, a)
    if b: y[-b:] *= np.linspace(1, 0, b)
    mix[int(t0 * SR):int(t0 * SR) + L] += y


# the beat cuts (word start − 0.03 lead), same as the timeline
C = dict(b02=w('is') - .03, b03=w('at') - .03, b04=w('a', 5) - .03, b05=w('a', 6) - .03, b06=w('he', 8) - .03,
         b07=w('not') - .03, b08=w('84') - .03, b09=w('by', 14.5) - .03, b10=w('sunday') - .03, b11=w('takes') - .03,
         b12=w('climbing') - .03, b13=w('the', 22.5) - .03, b14=w('out', 24.3) - .03, b15=w('his', 26) - .03,
         b16=w('flight', 28) - .03, b17=w('grabs') - .03, b18=w('when') - .03, b19=w('two', 33) - .03,
         b20=w('by', 35.5) - .03, b21=w('they', 38) - .03, b22=w('copilot') - .03, b23=w('to', 42) - .03,
         b24=w('about') - .03, b25=w('they', 45) - .03, b26=w('frostbite') - .03, b27=w('alive') - .03,
         b28=w('within') - .03, b29=w("he's", 50.8) - .03, b30=w('right', 52.8) - .03)

# ── the long, picture-motivated sounds ──
GALE = 'Eye_Of_The_Storm'
gale = clip(GALE, 10.0, 30.0, af='highpass=f=120')
roar = clip(GALE, 42.0, 20.0, af='lowpass=f=700,highpass=f=60')       # jet engines (no jet in the library)
hum = clip(GALE, 60.0, 12.0, af='lowpass=f=380,highpass=f=60')        # cabin noise at altitude, calm cockpit
fluo = clip('ventilation hum', 1.0, 10.0, af='highpass=f=150')

BANG = w('blows') - 0.08                     # = the picture's bang frame (B13Blowout)
DROP0, DROP1 = we('out', 23), C['b14']       # the silence drop

span(gale, 0.0, C['b03'], -27, fin=0.005)                  # frame 1: he's out in the gale
span(gale, C['b03'], C['b04'], -36, -40, fin=0.02)           # pull out: the jet small and far, roar recedes
span(fluo, C['b04'], C['b06'], -44)                          # hangar: fluorescent strips
span(fluo, C['b06'], C['b08'], -46, off=3.0)                 # the stores, same lights
span(roar, C['b10'], C['b11'], -36, -31)                     # take-off roll: engines at take-off power
span(roar, C['b11'], C['b12'], -31, -34, off=2.2)            # rotate + climb away
span(hum, C['b12'], BANG, -40)                               # calm cockpit
span(gale, BANG, DROP0, -22, -26, fin=0.004)                 # the hole: the gale roars in
span(gale, DROP1, C['b20'], -26, -29, fin=0.004, off=4.0)    # out goes the captain … the crew holds on
span(gale, C['b20'], C['b21'], -32, off=9.0)                 # "they think he may be dead": the world goes grey + quieter
span(gale, C['b21'], C['b23'], -28, off=12.0)                # hold on anyway / flies on alone
span(roar, C['b25'], C['b26'], -32, -40, off=5.0)            # landing: engines back, braking
span(hum, C['b29'], END, -40, off=4.0)                       # back in the seat (and into frame 1's gale on the loop)

# ── hook ──
put(clip('clothing movement 14'), 0.02, -30)                 # his shirt flapping
put(clip('clothing movement 19'), 0.55, -32)
put(clip('clothing movement 14'), C['b02'] + 0.05, -30)      # Ogden's grip on the belt
# ── rewind: whip back to the hangar ──
put(clip('swoosh 2'), C['b04'] - 0.02, -30)
put(clip('step stool opened 1'), C['b04'] + 0.25, -40)       # the work stand
put(clip('glass sliding 9'), w('replaces') - 0.05, -30)      # the pane slides into its frame
put(clip('metal latch 2'), w('windscreen', 7) + 0.1, -36)
# ── stores: drawer, the bolt held up, the squint ──
put(clip('sort through drawer 3'), C['b06'] + 0.05, -32)
put(clip('metal many little hits 1', 0.5, 0.35), w('matches') + 0.05, -36)
put(clip('swoosh 4'), w('close') - 0.22, -32)               # whip from the manual back to him
put(clip('clothing movement 19'), w('close') + 0.02, -34)    # the shrug
put(clip('punch soft thud 2'), w('close'), -24)              # STAMP — decision 1
put(clip('beep 2'), we('enough') - 0.1, -34)                 # graded ✕
# ── the count: one soft tick per bolt turning red, a pop when it lands ──
t0, t1 = w('84'), w('thin')
for k in range(0, 84, 3):
    put(clip(f'clicky button {1 + k % 8}'), t0 + (t1 - t0) * k / 84, -40)
put(clip('metal button pop up 2'), t1, -30)
put(clip('paper handled 3'), w('millimetre') - 0.1, -30)     # RECEIPT
put(clip('metal device extended 1'), C['b09'] + 0.1, -40)    # the cut-away slides in
# ── take-off ──
put(clip('metal hatch 3'), w('off') + 0.35 + 0.4, -40)        # gear doors close after lift-off
# ── the bang ──
put(clip('metal hatch 1'), BANG, -16)
put(clip('crashing through debris 1'), BANG + 0.01, -22)
put(clip('air duster 3'), BANG + 0.02, -24)                  # the cabin air rushes out (the fog flash)
put(clip('paper rough handling 2'), BANG + 0.06, -30)         # charts and papers out of the hole
# the SILENCE DROP: everything off (a 20 ms fade), nothing until "Out"
a, b = int(DROP0 * SR), int(DROP1 * SR)
f = int(0.02 * SR)
mix[a - f:a] *= np.linspace(1, 0, f)
mix[a:b] = 0.0
# ── out goes the captain ──
put(clip('body hits metal 1'), w('out', 24.3) + 0.08, -24)
put(clip('clothing movement 14'), w('headfirst') - 0.05, -30)
put(clip('body hits metal 2'), w('knees') + 0.02, -26)       # knees catch on the control column
# ── Ogden ──
put(clip('door open 3'), C['b16'] + 0.03, -28)
put(clip('swoosh 5'), C['b16'] - 0.02, -34)
put(clip('clothing movement 19'), w('grabs') + 0.02, -26)
put(clip('punch soft thud 5'), w('grabs') + 0.05, -24)       # STAMP — decision 2
put(clip('foam bits handled 3'), w('freeze') - 0.3, -40)     # frost creeping (a faint crackle)
put(clip('swoosh 6'), C['b19'] - 0.02, -32)                   # whip to the relief crew
put(clip('clothing movement 14'), w('two', 33) + 0.3, -30)
put(clip('clothing movement 19'), w('hold', 38) + 0.02, -28)
put(clip('punch soft thud 8'), w('hold', 38), -24)            # STAMP — decision 3
put(clip('paper rough handling 4'), C['b22'] + 0.5, -34)      # loose papers whipping past
put(clip('punch soft thud 11'), w('alone'), -24)              # STAMP — decision 4
# ── the map, the clock ──
put(clip('paper handled 7'), C['b23'] + 0.02, -32)
put(clip('swoosh 7'), w('southampton') - 0.05, -34)           # the route bends
for k in range(5):
    put(clip(f'clicky button {2 + k}'), C['b24'] + 0.05 + k * (w('20') - C['b24'] - 0.05) / 5, -38)
put(clip('metal button pop up 4'), w('20'), -28)
put(clip('paper handled 2'), w('20') - 0.05, -32)             # RECEIPT
# ── landing ──
TD = w('land') + 0.05
put(clip('metal hit floor large 1'), TD, -30)                 # main wheels on the runway
put(clip('rubber wobble 1'), TD + 0.02, -38)
put(clip('metal hit floor large 1'), TD + 4 / 6, -36)           # v3: the nose wheel comes down (close shot)
# ── hospital: the monitor beeps with the trace; a clearer beep on "alive" ──
s = C['b26'] + 0.3
while s < C['b28'] - 0.1:
    put(clip('beep 1'), s, -36 if s < w('alive') else -32)
    s += 1 / 1.1
put(clip('metal button pop up 5'), w('frostbite'), -36)
put(clip('metal button pop up 6'), w('broken'), -36)
put(clip('beep 3'), w('alive') + 0.02, -30)
# ── calendar: five pages torn off ──
p0, p1 = w('five', 50) - 0.15, we('months', 50) + 0.25
for k in range(5):
    put(clip(f'paper ripping {1 + k}'), p0 + (p1 - p0) * k / 5, -32)
put(clip('paper handled 5'), w('months') - 0.1, -30)         # RECEIPT
# ── back in the seat ──
put(clip('chair squeak 1'), C['b29'] + 0.1, -40)

mix[:int(0.005 * SR)] *= np.linspace(0, 1, int(0.005 * SR))
mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))
pk = np.max(np.abs(mix))
if pk > 0.95:
    mix *= 0.95 / pk
with wave.open('public/stickman/captain/fx.wav', 'wb') as fh:
    fh.setnchannels(1); fh.setsampwidth(2); fh.setframerate(SR)
    fh.writeframes((mix * 32767).astype(np.int16).tobytes())
print(f'fx {END:.2f}s, bang {BANG:.2f}, drop {DROP0:.2f}-{DROP1:.2f}s, peak {pk:.2f}')
