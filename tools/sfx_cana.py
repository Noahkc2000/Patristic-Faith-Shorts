#!/usr/bin/env python3
"""World sound + voice PRE-MIX for cana ("How much wine did Jesus make?"), 2026-12-21. Built from tools/sfx_daniel80.py.

    python tools/sfx_cana.py out/cana/premix.wav [--stems out/cana/stems]

Rules it follows (sound-design + viral-polish, Christian channel):
  * nothing under the hook sentence but the voice: the pour that is SEEN on frame 0, quiet; the first room tone after "wine."
  * every place has its own room sound (bed), crossfaded 0.35 s at the cut, ducked 4 dB under each spoken word
  * spot sounds only for things that are SEEN (the pour, jugs set down, the jar filling, the dipper, a cup, cloth)
  * spots 10-14 dB under the voice, beds about 22 dB under, high-passed at 120 Hz, 15 ms fades on every clip
  * no deep thuds, no sub hits, no risers; the Silence Rule thins the beds 0.55 s before "In that pit"
  * the beds run to the last frame (hidden ending: no fade)
Sounds: public/sfx_lib/world/<slot>-<n>.wav (normalised to -20 LUFS by tools/sfx_prep_world.py; never committed).
"""
import argparse, json, os, subprocess
import numpy as np, soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORLD = os.path.join(ROOT, 'public', 'sfx_lib', 'world')
SR = 44100
WORDS = json.load(open(os.path.join(ROOT, 'src', 'data', 'cana_words.json')))
END = round(WORDS[-1]['end'] + 0.42, 2)                          # = CUT.end in danielTimes.ts
N = int(round(END * SR))

def word(w, after=0.0):
    for q in WORDS:
        if q['start'] >= after and q['word'].lower().strip('.,:;!?"\'') == w.lower():
            return q['start']
    raise SystemExit(f'word not found: {w}')

T = dict(wine1=word('wine'), you=word('you'), few=word('few'), clay=word('clay'), jugs=word('jugs'), wedding=word('wedding'), but=word('but'),
         six1=word('six'), twenty=word('20'), when=word('when'), out=word('out', 14), mother=word('his', 14), said=word('said'), fill=word('fill'),
         to=word('to', 20.3), brim=word('brim'), servants=word('servants'), drew=word('drew'), wine3=word('wine', 22.5), man=word('man'),
         tasted=word('tasted'), youhave=word('you', 25), why=word('why'), john2=word('john', 29), sign=word('sign'), points=word('points'),
         prophets=word('prophets'), flow=word('flow'), withj=word('with', 39.5), thats=word("that's"), made2=word('made', 42), six2=word('six', 45),
         six3=word('six', 46), nine=word('nine'))
# the cuts, the same as src/cana/canaTimes.ts
CUT = [0, word('far') - 0.02, T['you'] - 0.02, T['wedding'] + 0.40, T['twenty'] - 0.02, T['when'] - 0.02, T['mother'] - 0.02,
       T['said'] - 0.36, T['to'] - 0.02, T['servants'] - 0.02, T['man'] - 0.02, T['youhave'] - 0.02, T['why'] - 0.02, T['john2'] - 0.02,
       T['prophets'] - 0.02, T['withj'] - 0.02, T['thats'] - 0.02, T['six2'] - 0.02, END]

def load(slot, n=1, far=False):
    p = os.path.join(WORLD, f'{slot}-{n}{"-far" if far else ""}.wav')
    if not os.path.exists(p):
        p = os.path.join(WORLD, f'{slot}-1.wav')
    x, sr = sf.read(p, always_2d=True)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr, axis=0)
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    return x[:, :2]

HP = signal.butter(2, 120, 'highpass', fs=SR, output='sos')
db = lambda d: 10 ** (d / 20)

def env_fade(n, fi=0.015, fo=0.015):
    e = np.ones(n)
    a, b = min(n, int(fi * SR)), min(n, int(fo * SR))
    if a: e[:a] = np.linspace(0, 1, a)
    if b: e[n - b:] *= np.linspace(1, 0, b)
    return e

def place(buf, x, t0, gain_db, fi=0.015, fo=0.015, dur=None):
    i0 = int(round(t0 * SR))
    if dur is not None:
        x = x[:int(dur * SR)]
    if i0 >= N or len(x) == 0:
        return
    x = x[:N - i0] if i0 >= 0 else x[-i0:]
    i0 = max(0, i0)
    x = signal.sosfilt(HP, x, axis=0) * env_fade(len(x), fi, fo)[:, None] * db(gain_db)
    buf[i0:i0 + len(x)] += x

def bed(buf, slot, t0, t1, gain_db, n=1, xf=0.35):
    src = load(slot, n)
    need = int((t1 - t0 + 2 * xf) * SR)
    while len(src) < need:
        src = np.concatenate([src, src])
    place(buf, src, t0 - xf, gain_db, fi=xf, fo=(0.01 if t1 >= END - 0.01 else xf), dur=t1 - t0 + 2 * xf if t1 < END - 0.01 else t1 - t0 + xf)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--stems'); a = ap.parse_args()
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'public', 'audio', 'cana.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    voice = np.pad(voice, ((0, max(0, N - len(voice))), (0, 0)))[:N]
    mask = np.zeros(N, bool)
    for q in WORDS:
        mask[int(q['start'] * SR):int(q['end'] * SR)] = True
    vdb = 20 * np.log10(np.sqrt(np.mean(voice[mask] ** 2)) + 1e-12)
    BED, SPOT, FAR = vdb - 22 - (-20) - 3, vdb - 12 - (-20) - 3, vdb - 18 - (-20) - 3
    beds = np.zeros((N, 2)); spots = np.zeros((N, 2))
    C = CUT
    # ---- beds (the hook has none): a village courtyard on a feast day; the guess and the count are quiet "thought" rooms ----
    bed(beds, 'bed.village.day', C[1], C[2], BED - 2)                              # closer on the pour (after line 1)
    bed(beds, 'walla.group', C[1], C[2], BED - 8)
    bed(beds, 'bed.interior.stone', C[2], C[3], BED - 8)                           # the guess: a quiet room
    bed(beds, 'bed.village.day', C[3], C[12], BED)                                 # the courtyard: the jars to the good wine
    bed(beds, 'walla.group', C[3], C[12], BED - 6)                                 # the wedding guests, under the awning
    bed(beds, 'bed.village.day', C[12], C[14], BED - 1, n=2)                       # why so much; a sign (the sky over the wall)
    bed(beds, 'walla.medium', C[12], C[13], BED - 5)
    bed(beds, 'bed.countryside', C[14], C[15], BED)                                # the hills at evening
    bed(beds, 'bed.village.day', C[15], C[16], BED - 2, n=2)                       # that day: the feast in the last sun
    bed(beds, 'walla.medium', C[15], C[16], BED - 4)
    bed(beds, 'bed.interior.stone', C[16], END, BED - 6)                           # the count (runs to the last frame)
    # ---- spots: only what is seen ----
    place(spots, load('water.pour', 1), 0.0, SPOT - 10, dur=C[2] - 0.05)           # the pour, from frame 0 (quiet under the hook)
    for k, ts in enumerate([T['few'], T['clay'], T['jugs']]):
        place(spots, load('pottery.clink', 1 + k % 2), ts - 0.02, SPOT - 6, dur=0.4)   # the three jugs set down
    place(spots, load('paper.scroll', 1), T['wedding'] + 0.28, SPOT - 8, dur=0.5)  # the red pen strikes
    place(spots, load('pottery.clink', 2), C[3] + 0.4, SPOT - 12, dur=0.4)         # a jug against a jar, far
    place(spots, load('water.pour', 2), T['twenty'] - 0.05, SPOT - 9, dur=C[5] - T['twenty'])   # the window in the jar fills
    place(spots, load('cloth.move', 1), C[5] + 0.05, SPOT - 6, dur=0.5)            # the wineskin tipped and shaken
    place(spots, load('cloth.move', 2), C[6] + 0.2, SPOT - 9, dur=0.5)             # His mother turns to Him
    place(spots, load('cloth.move', 1), T['fill'] - 0.3, SPOT - 8, dur=0.45)       # His hand lifts toward the jars
    place(spots, load('water.pour', 1), C[8] - 0.05, SPOT - 3, dur=T['brim'] + 0.3 - C[8])     # to the brim
    place(spots, load('water.slap', 1), C[9] + 0.15, SPOT - 6, dur=0.8)            # the dipper lifted out, wine running off
    place(spots, load('pottery.clink', 1), T['tasted'] - 0.05, SPOT - 9, dur=0.3)  # the cup at his lips
    place(spots, load('bird.sparrow', 1, far=True), C[12] + 0.3, FAR - 4, dur=1.3) # above the courtyard
    place(spots, load('bird.sparrow', 2, far=True), C[14] + 1.0, FAR - 3, dur=2.0) # the hills
    for k in range(6):
        place(spots, load('pottery.clink', 1 + k % 2), C[16] + 0.5 + 0.09 * k, SPOT - 12 - k, dur=0.25)   # the jars slide in
    for k in range(7):
        place(spots, load('pottery.clink', 1 + k % 2), T['six3'] + 0.25 * k, SPOT - 14, dur=0.2)          # the bottles stack
    # ---- duck the beds 4 dB under every word; the Silence Rule before "With Jesus, that day had come" ----
    duck = np.ones(N)
    for q in WORDS:
        duck[int(q['start'] * SR):int(q['end'] * SR)] = db(-4)
    s0, s1 = int((T['withj'] - 0.55) * SR), int(T['withj'] * SR)
    duck[s0:s1] *= np.linspace(1, db(-9), s1 - s0)
    duck = signal.sosfiltfilt(signal.butter(1, 6, 'lowpass', fs=SR, output='sos'), duck)
    hook_end = int((T['wine1'] + 0.35) * SR)
    beds[:hook_end] = 0
    world = beds * duck[:, None] + spots
    mix = voice + world
    peak = np.max(np.abs(mix))
    if peak > 0.98:
        mix *= 0.98 / peak
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sf.write(a.out, mix.astype(np.float32), SR, subtype='PCM_16')
    if a.stems:
        os.makedirs(a.stems, exist_ok=True)
        sf.write(os.path.join(a.stems, 'world.wav'), world.astype(np.float32), SR)
        sf.write(os.path.join(a.stems, 'beds.wav'), (beds * duck[:, None]).astype(np.float32), SR)
        sf.write(os.path.join(a.stems, 'spots.wav'), spots.astype(np.float32), SR)
        sf.write(os.path.join(a.stems, 'voice.wav'), voice.astype(np.float32), SR)
    print(f'voice speech level {vdb:.1f} dBFS; beds target {BED:.1f}, spots {SPOT:.1f}; wrote {a.out} ({END:.2f} s)')

if __name__ == '__main__':
    main()
