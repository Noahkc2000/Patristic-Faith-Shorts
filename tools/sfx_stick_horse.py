"""Sound effects for the Stickman video "The Horse That Could Count" (HorseVideo, Clever Hans, Berlin 1904).
SOUND RULE (owner 2026-12-07, LESSONS.md): NO music, NO generated effects, NO constant beds — only the downloaded
libraries (FilmCow public/sfx_lib/filmcow, the private pro pack public/sfx_lib/pro; never committed), and every sound
matches something VISIBLE. The libraries have NO horse/hoof recordings, so every hoof tap = a dirt footstep
(the thud) + a quiet low-passed "wood hitting ground" (the hard edge of a hoof on cobbles), varied per tap. The crowd walla
plays only while the rope crowd is on screen. One true SILENCE DROP after "three right." Stamp → punch soft thud,
receipt → paper handled, whip → swoosh. Tap times come from HorseHUD.SEG (exported by tools/stick_horse_times.ts).
Out: public/stickman/horse/fx.wav (mono 48 kHz, git-ignored). Run from the repo root."""
import glob, json, subprocess, wave
import numpy as np

SR = 48000
W = json.load(open('src/data/stick_horse_words.json'))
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


def put(x, at, db, fade_out=None, maxlen=None):
    i = int(at * SR)
    if i >= N or i < 0:
        return
    x = x[:N - i].copy()
    if maxlen:
        # trim leading silence first so the cut keeps the hit itself
        nz = np.flatnonzero(np.abs(x) > 0.02)
        if len(nz):
            x = x[nz[0]:]
        x = x[:int(maxlen * SR)].copy()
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



D = json.loads(subprocess.run(['npx', '--yes', 'tsx', 'tools/stick_horse_times.ts'], capture_output=True, text=True).stdout)
C, Tm, SEG = D['beats'], D['T'], D['SEG']
CR = 'Dense_Immersive_Group_of_Adults'       # pro walla: an outdoor crowd before a show (the rope crowd)
walla = clip(CR, 5.0, 25.0, af='highpass=f=180,lowpass=f=5000')

# ── crowd walla ONLY while the rope crowd is on screen ──
for a, b, db, off in [('b01', 'b02', -38, 0), ('b02', 'b03', -40, 3), ('b03', 'b04', -42, 6), ('b04', 'b05', -42, 8),
                      ('b06', 'b07', -40, 10), ('b08', 'b09', -41, 12), ('b12', 'b13', -40, 14), ('b13', 'b14', -40, 2),
                      ('b14', 'b15', -36, 16), ('b17', 'b18', -42, 4), ('b19', 'b20', -42, 18), ('b22', 'b23', -42, 7),
                      ('b28', 'b29', -42, 9), ('b29', 'b30', -42, 11), ('b30', 'b31', -42, 13), ('b33', 'b34', -42, 15),
                      ('b34', 'b35', -42, 17)]:
    span(walla, C[a], C[b], db, off=off)

# ── every hoof tap: dirt thud + a quiet hard edge, varied per tap ──
k = 0
for s in SEG.values():
    for tp in s['taps']:
        # owner 2026-12-08: a touch more subtle, and every tap is cut short (≤ 0.16 s, 40 ms fade) so the sound ends
        # exactly when the hoof stops — nothing rings on after the last tap
        put(clip(f'footstep dirt {1 + (k * 7) % 28}', af='lowpass=f=2400,highpass=f=80'), tp - 0.005, -26, fade_out=0.04, maxlen=0.16)
        put(clip(f'wood hitting ground {1 + (k * 5) % 17}', af='lowpass=f=3000,highpass=f=200'), tp, -38, fade_out=0.03, maxlen=0.10)
        k += 1

# ── hook: the crowd reacts after the 5th tap; the chalk tick on the slate ──
last_hook = SEG['hook']['taps'][-1]
put(clip('paper handled 2', 0, 0.25), last_hook + 0.12, -38)        # chalk tick (a dry scrape)
# ── whips ──
put(clip('swoosh 2'), C['b03'] - 0.03, -30)                          # whip to the courtyard / Berlin
put(clip('swoosh 4'), C['b10'] - 0.03, -32)
put(clip('swoosh 5'), C['b18'] - 0.03, -34)
put(clip('swoosh 6'), C['b24'] - 0.03, -34)                          # into the score grid graphic
# ── calendar, carrot, fractions, watch ──
put(clip('paper handled 3', 0, 0.35), C['b05'] + 0.05, -34)          # the calendar slate slides in
put(clip('clothing movement 19'), C['b07'] + 0.05, -32)              # Osten reaches out with the carrot
put(clip('metal button pop up 2'), C['b09'] + 0.08, -36)             # the watch lid
# ── newspaper spins in (impact), receipts, report ──
put(clip('paper rough handling 2'), C['b10'] + 0.02, -28)
put(clip('punch soft thud 3'), C['b10'] + 0.32, -26)                 # it lands
for r in D['RECEIPTS']:
    put(clip('paper handled 7'), r['t'] - 0.05, -32)
put(clip('paper handled 5'), C['b15'] + 0.02, -30)                   # the commission report
put(clip('punch soft thud 6'), Tm['noTrick'] + 0.08, -24)            # NO TRICK stamp
# ── decisions: stamp thud; grades ──
for i, d in enumerate(D['DECISIONS']):
    put(clip(f'punch soft thud {2 + 3 * i}'), d['t'], -24)
    if d.get('grade'):
        put(clip('metal button pop up 4'), d['grade']['t'], -32)
# ── the experts walk in (B11): footsteps on the cobbles at the walk rate ──
st = C['b11'] + 0.1
i = 0
while st < C['b12'] - 0.2:
    put(clip(f'footstep dirt {3 + i % 20}', af='highpass=f=150'), st, -38)
    st += 0.32; i += 1
# ── Pfungst walks in (B17) ──
st = C['b17'] + 0.08
i = 0
while st < C['b17'] + 1.2:
    put(clip(f'footstep dirt {9 + i % 15}', af='highpass=f=150'), st, -38)
    st += 0.34; i += 1
put(clip('paper handled 4', 0, 0.4), C['b18'] + 0.1, -34)            # notebook opened
# ── whispers (B19) ──
put(clip('clothing movement 14'), Tm['whisper'] - 0.1, -34)          # leans in to whisper
# ── keeps tapping: Dutch roll ──
put(clip('swoosh 7'), C['b23'] - 0.03, -36)
# ── silence drop after "three right." ──
DROP0, DROP1 = we('right', Tm['three']), C['b26']
a, b = int(DROP0 * SR), int(DROP1 * SR)
f = int(0.02 * SR)
mix[a - f:a] *= np.linspace(1, 0, f)
mix[a:b] = 0.0
# ── the lift: Pfungst leans / lifts his head (b29/b30 impact) ──
put(clip('clothing movement 19'), Tm['lean'] + 0.02, -32)
put(clip('clothing movement 14'), Tm['lifts'] + 0.02, -32)
put(clip('punch soft thud 9'), C['b30'] + 0.03, -30)
# ── the secret: facepalm ──
put(clip('punch soft thud 10'), Tm['secret'] + 0.35, -34)
put(clip('clothing movement 19'), Tm['secret'] + 0.2, -34)
# ── the magnifier turns to the faces ──
put(clip('swoosh 9'), C['b35'] + 0.05, -36)

out = np.clip(mix, -0.98, 0.98)
with wave.open('public/stickman/horse/fx.wav', 'wb') as wv:
    wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR)
    wv.writeframes((out * 32767).astype(np.int16).tobytes())
print('fx.wav', round(END, 2), 's, peak', round(float(np.max(np.abs(mix))), 3), 'taps', k)
