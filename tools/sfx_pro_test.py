#!/usr/bin/env python3
"""10-second listening test of the private pro sound library (public/sfx_lib/pro/, see tools/get_sfx_pro.sh) under the
opening of the sack1204 voiceover ("In 1204, the greatest Christian city on earth was looted by an army wearing crosses.
Crusaders, sworn to free Jerusalem.").
Audio rules (CLAUDE.md §10): no music; a continuous ambience bed (never digital silence); a few effects for things that
would be on screen, keyed to word times; effects 10–14 dB under the voice, high-passed at 130 Hz, gentle above ~9 kHz,
15 ms fades, ducked a further ~5 dB under speech, one shared reverb; audio fades out ~1.5 s before the end;
master −14 LUFS, true peak ≤ −1 dBTP (two-pass loudnorm). Stems for qa_audio.py: out/sfxpro_stem_{vo,fx,room}.wav.
Usage: python3 tools/sfx_pro_test.py   →  out/sfx_pro_test.mp4 (black frame + audio, plays anywhere)"""
import csv, json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

SR = 44100
DUR = 10.5
N = int(DUR * SR)
PRO = Path('public/sfx_lib/pro')
rng = np.random.default_rng(3)
if not (PRO / 'catalog.csv').exists():
    sys.exit('Pro library missing: run  bash tools/get_sfx_pro.sh  first.')
CAT = list(csv.DictReader(open(PRO / 'catalog.csv', encoding='utf-8')))
W = json.load(open('src/data/sack1204_words.json'))
nrm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())


def at(word):
    return next(w['start'] for w in W if nrm(w['word']) == nrm(word))


def pick(cat, *prefer, avoid=()):
    rows = [r for r in CAT if r['category'] == cat]
    if not rows:
        sys.exit(f'no sounds in category {cat}')
    def score(r):
        o = r['original'].lower()
        return (sum(k in o for k in prefer) - 5 * sum(k in o for k in avoid), float(r['seconds'] or 0))
    r = max(rows, key=score)
    print(f'  {cat:13s} ← {r["original"]}')
    return PRO / r['file']


def load(path, start=0.0, sec=None):
    cmd = ['ffmpeg', '-loglevel', 'error', '-ss', str(start), '-i', str(path)]
    if sec:
        cmd += ['-t', str(sec)]
    raw = subprocess.run(cmd + ['-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    w = int(0.05 * SR)
    pk = np.sqrt(np.max(np.convolve(x ** 2, np.ones(w) / w, mode='same'))) if len(x) > w else np.max(np.abs(x))
    return x / (pk + 1e-9)          # loudest 50 ms = 1.0, so each level below is "peak dB under the voice"


def filt(x, kind, f, order=2):
    b, a = butter(order, f / (SR / 2), kind)
    return lfilter(b, a, x)


def fades(x, ms=15):
    n = min(len(x) // 2, int(ms / 1000 * SR))
    x[:n] *= np.linspace(0, 1, n)
    x[-n:] *= np.linspace(1, 0, n)
    return x


def env(n, a, r):  # slow attack/release (seconds)
    e = np.ones(n)
    ai, ri = int(a * SR), int(r * SR)
    e[:ai] = np.linspace(0, 1, ai)
    e[-ri:] *= np.linspace(1, 0, ri)
    return e


def place(buf, x, t, db):
    i = int(t * SR)
    x = x[: max(0, N - i)]
    buf[i:i + len(x)] += x * 10 ** (db / 20)


dbf = lambda db: 10 ** (db / 20)
print('Picked sounds:')
vo = load('public/sack1204/voice.mp3', 0, DUR)
vo = np.pad(vo, (0, max(0, N - len(vo))))[:N] / dbf(0)
vo_rms = np.sqrt(np.mean(vo[vo != 0] ** 2))

# --- room bed: distant city / crowd murmur, continuous under everything
room = np.zeros(N)
bed = load(pick('crowds', 'dense', 'exterior', 'walla', avoid=('cheer', 'pub', 'dinner')), 0, DUR + 0.5)
bed = np.resize(bed, N) * env(N, 0.03, 1.5)
place(room, fades(bed), 0, -24)
# --- effects keyed to the words
fx = np.zeros(N)
bell = load(pick('bells', 'far distance', 'hills', avoid=('hand', 'small')), 0, 2.3)
place(fx, fades(bell * env(len(bell), 0.01, 1.0)), at('greatest') - 0.15, -10)        # the great city: a far bell
fire = load(pick('fire', 'pine', 'crackling', avoid=('putting out', 'cauldron')), 0, DUR)
fire = fire * env(len(fire), 0.5, 1.5)
place(fx, fades(fire), at('looted') - 0.3, -7)                                          # city set alight on "looted"
spears = load(pick('swords_armour', 'spear', 'stick', avoid=('whip',)), 0, 1.7)
place(fx, fades(spears * env(len(spears), 0.02, 0.6)), at('army') - 0.2, -11)           # the army: spears and staffs knocking
mail = load(pick('swords_armour', 'sword slide', 'sword', avoid=('whip', 'spear', 'shield')), 0, 1.6)
place(fx, fades(mail * env(len(mail), 0.005, 0.4)), at('Crusaders') - 0.1, -12)         # a crusader draws his sword

# --- processing: band-limit effects + bed, shared reverb, duck under speech
def tidy(x):
    return filt(filt(x, 'high', 130), 'low', 9500)
ir_len = int(1.6 * SR)
ir = rng.standard_normal(ir_len) * np.exp(-np.arange(ir_len) / (0.35 * SR))
ir = filt(ir, 'low', 6000) / np.sqrt(np.sum(ir ** 2))
fx, room = tidy(fx), tidy(room)
fx = fx + 0.25 * fftconvolve(fx, ir)[:N]
room = room + 0.15 * fftconvolve(room, ir)[:N]
speech = np.convolve(np.abs(vo) > 0.05 * np.max(np.abs(vo)), np.ones(int(0.15 * SR)) / (0.15 * SR), 'same')
duck = 1 - (1 - dbf(-5)) * np.clip(speech * 4, 0, 1)
duck = lfilter([0.0015], [1, -0.9985], duck)            # smooth ~15 ms
fx *= duck
room *= duck
# levels relative to the voice: each clip was placed at (its peak) dB under 0; 0 = the voice's typical loud level
w50 = int(0.05 * SR)
vo_r = np.sqrt(np.convolve(vo ** 2, np.ones(w50) / w50, mode='same'))
vo_ref = np.percentile(vo_r[vo_r > 0.08 * vo_r.max()], 95)
fx *= vo_ref
room *= vo_ref
mix = vo + fx + room
fade = np.ones(N)
fade[-int(1.5 * SR):] = np.linspace(1, 0, int(1.5 * SR))
mix, vo_s, fx_s, room_s = (a * fade for a in (mix, vo, fx, room))
peak = np.max(np.abs(mix)) / 0.5
Path('out').mkdir(exist_ok=True)


def wr(path, x):
    x = np.clip(x / peak, -1, 1)
    st = (np.repeat(x[:, None], 2, 1) * 32767).astype(np.int16)
    import wave
    with wave.open(path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())


wr('out/sfxpro_mix.wav', mix)
json.dump([[round(at('greatest') - 0.15, 2), 'bell'], [round(at('looted') - 0.3, 2), 'fire'], [round(at('army') - 0.2, 2), 'spears'],
           [round(at('Crusaders') - 0.1, 2), 'sword']], open('out/sfxpro_fx_list.json', 'w'))
wr('out/sfxpro_stem_vo.wav', vo_s); wr('out/sfxpro_stem_fx.wav', fx_s); wr('out/sfxpro_stem_room.wav', room_s)
# two-pass loudnorm to -14 LUFS / -1 dBTP
p1 = subprocess.run(['ffmpeg', '-hide_banner', '-i', 'out/sfxpro_mix.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json',
                     '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(p1[p1.rindex('{'):p1.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
      f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', f'color=c=0x1E140C:s=1080x1920:r=30:d={DUR}',
                '-i', 'out/sfxpro_mix.wav', '-af', af + ',aresample=48000', '-c:v', 'libx264', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-b:a', '256k', '-shortest', 'out/sfx_pro_test.mp4'], check=True)
print('Wrote out/sfx_pro_test.mp4 — check: python3 tools/qa_audio.py out/sfx_pro_test.mp4 sfxpro')
