#!/usr/bin/env python3
"""World sound + voice PRE-MIX for furnace ("The fire burned one thing", Daniel 3), 2026-12-21.

    python tools/sfx_furnace.py out/furnace/premix.wav [--stems out/furnace/stems]

Rules it follows (sound-design + viral-polish, Christian channel):
  * nothing under the hook sentence but the voice, except ONE quiet crackle of the fire on frame 0 (the picture is a fire);
    the fire's own sound arrives ON the word "furnace", when the flames rush out
  * every place has its own sound (bed), crossfaded 0.35 s at the cut, ducked 4 dB under each spoken word
  * spot sounds only for things that are SEEN (steps out of the fire, helmets on brick, logs thrown on, the king's robe as
    he jumps up, the rope parting, the hands lifting)
  * spots 10-14 dB under the voice, beds about 22 dB under, high-passed at 120 Hz, 15 ms fades on every clip
  * no deep thuds, no sub hits, no risers; the Silence Rule thins the beds 0.55 s before "jumped up" and before "the ropes"
  * the beds run to the last frame (hidden ending: no fade)
Sounds: public/sfx_lib/world/<slot>-<n>.wav (normalised to -20 LUFS by tools/sfx_prep_world.py; never committed).
"""
import argparse, json, os, subprocess
import numpy as np, soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORLD = os.path.join(ROOT, 'public', 'sfx_lib', 'world')
SR = 44100
WORDS = json.load(open(os.path.join(ROOT, 'src', 'data', 'furnace_words.json')))
END = 47.75                                                      # = CUT.end in furnaceTimes.ts
N = int(round(END * SR))

def word(w, after=0.0):
    for q in WORDS:
        if q['start'] >= after and q['word'].lower().strip('.,:;!?"\'') == w.lower():
            return q['start']
    raise SystemExit(f'word not found: {w}')

T = dict(furnace1=word('furnace'), they1=word('they'), alive=word('alive'), nothing=word('nothing'), killed=word('killed'), shadrach=word('shadrach'),
         would=word('would'), told=word('told'), but2=word('but', 17), we1=word('we', 19), furious=word('furious'), made=word('made'),
         hotter=word('hotter'), but3=word('but', 24), jumped=word('jumped'), didnt=word("didn't"), isee=word('i', 29), and4=word('and', 32),
         god2=word('god', 33), king=word('the', 34.5), came=word('came'), hair=word('hair'), clothes=word('clothes'), no=word('no', 41),
         on=word('on', 43), burned2=word('burned', 40.5), burned3=word('burned', 44), the9=word('the', 46.5), ropes=word('ropes'))
# the cuts, as in src/furnace/furnaceTimes.ts (CUT.s1 ... CUT.end)
CUT = [0, 2.23, 3.52, 5.34, 7.68, 10.28, 12.50, 15.30, 18.05, 19.59, 21.22, 22.14, 24.92, 27.54, 29.70, 32.13, 34.60, 37.64, 38.81, 40.23, 41.87, 43.50, END]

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
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'public', 'audio', 'furnace.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    voice = np.pad(voice, ((0, max(0, N - len(voice))), (0, 0)))[:N]
    # the voice's speech level: RMS inside the words
    mask = np.zeros(N, bool)
    for q in WORDS:
        mask[int(q['start'] * SR):int(q['end'] * SR)] = True
    vdb = 20 * np.log10(np.sqrt(np.mean(voice[mask] ** 2)) + 1e-12)
    BED, SPOT, FAR = vdb - 22 - (-20) - 3, vdb - 12 - (-20) - 3, vdb - 18 - (-20) - 3   # files sit at about -20 dBFS RMS
    beds = np.zeros((N, 2)); spots = np.zeros((N, 2))
    C = CUT
    # ---- beds, place by place (the hook sentence has none) ----
    bed(beds, 'fire.crackle', T['furnace1'] - 0.05, C[3], BED + 7, xf=0.06)       # the flames rush out ON "furnace"; they walk out of it
    bed(beds, 'bed.fire.camp', T['furnace1'] - 0.05, C[3], BED + 3, xf=0.06)
    bed(beds, 'fire.crackle', C[3], C[4], BED + 1)                                # close on a face, the fire behind
    bed(beds, 'bed.desert.wind', C[4], C[5], BED)                                 # scorched brick, two helmets
    bed(beds, 'fire.crackle', C[4], C[5], BED - 3, n=2)
    bed(beds, 'bed.desert.wind', C[5], C[10], BED - 2)                            # the plain of Dura: the statue, the dais
    bed(beds, 'walla.medium', C[5], C[7], BED - 5)                                # the crowd on the plain
    bed(beds, 'walla.tense', C[7], C[10], BED - 7)                                # the court holds its breath
    bed(beds, 'bed.desert.wind', C[10], C[13], BED - 4)
    bed(beds, 'fire.crackle', C[10], C[11], BED - 4)                              # furious: the furnace behind him
    bed(beds, 'fire.crackle', C[11], C[12], BED + 6, n=2)                         # seven times hotter
    bed(beds, 'bed.fire.camp', C[11], C[12], BED + 3)
    bed(beds, 'fire.crackle', C[12], C[14], BED - 2)                              # the king looks in; he asks
    bed(beds, 'walla.tense', C[13], C[14], BED - 6)
    bed(beds, 'bed.fire.camp', C[14], C[16], BED + 2)                             # inside the fire: four walking
    bed(beds, 'fire.crackle', C[14], C[16], BED + 1, n=2)
    bed(beds, 'bed.desert.wind', C[16], C[21], BED - 2)                           # the king; they come out; hair, clothes, smell
    bed(beds, 'walla.sparse', C[16], C[21], BED - 7)
    bed(beds, 'fire.crackle', C[17], C[18], BED - 2)                              # the mouth behind them as they come out
    bed(beds, 'bed.fire.camp', C[21], END, BED + 3, n=2)                          # inside the fire again (runs to the last frame)
    bed(beds, 'fire.crackle', C[21], END, BED + 2)
    # ---- spots: only what is seen ----
    place(spots, load('fire.crackle', 2), 0.0, SPOT + 3, fi=0.004, fo=0.28, dur=0.5)        # frame 0: the fire we are standing in (one breath of it)
    for k in range(4):
        place(spots, load('step.stone', 1 + k % 3), C[2] + 0.25 + 0.42 * k, SPOT - 5, dur=0.3)             # they walk out
    place(spots, load('metal.armour', 1), C[4] + 0.12, SPOT - 4, dur=0.9)         # a helmet settles on the brick
    place(spots, load('cloth.move', 1), T['would'] - 0.15, SPOT - 7, dur=0.6)     # the crowd goes down
    place(spots, load('cloth.move', 2), T['furious'] - 0.1, SPOT - 4, dur=0.5)    # the king's arm
    place(spots, load('wood.knock', 1), T['made'] + 0.15, SPOT - 5, dur=0.3)      # logs thrown on
    place(spots, load('wood.knock', 1), T['made'] + 0.85, SPOT - 7, dur=0.3)
    place(spots, load('cloth.move', 2), T['jumped'] - 0.05, SPOT - 2, dur=0.55)   # he is on his feet
    place(spots, load('wood.knock', 1), T['jumped'] + 0.1, SPOT - 6, dur=0.25)    # the throne behind him
    for k in range(3):
        place(spots, load('step.stone', 1 + k % 3), T['came'] + 0.05 + 0.4 * k, SPOT - 5, dur=0.3)         # out onto the brick
    place(spots, load('cloth.move', 1), T['burned2'] - 0.16, SPOT - 6, dur=0.5)   # the hem turned up in two hands, ON "burned" (pass 2: it was half a second before the hands moved)
    place(spots, load('rope.creak', 1), T['burned3'] + 0.05, SPOT - 3, dur=0.8)   # the rope parting
    place(spots, load('cloth.move', 2), T['ropes'] - 0.12, SPOT - 4, dur=0.5)     # the freed hands rise
    # ---- duck the beds 4 dB under every word; the Silence Rule before "jumped up" and before "the ropes" ----
    duck = np.ones(N)
    for q in WORDS:
        duck[int(q['start'] * SR):int(q['end'] * SR)] = db(-4)
    for tk in (T['jumped'], T['the9']):
        s0, s1 = int((tk - 0.55) * SR), int(tk * SR)
        duck[s0:s1] *= np.linspace(1, db(-9), s1 - s0)
    duck = signal.sosfiltfilt(signal.butter(1, 6, 'lowpass', fs=SR, output='sos'), duck)
    hook_end = int((T['furnace1'] - 0.08) * SR)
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
    print(f'voice speech level {vdb:.1f} dBFS; beds target {BED:.1f}, spots {SPOT:.1f} (gain on -20 dBFS files); wrote {a.out} ({END:.2f} s)')

if __name__ == '__main__':
    main()
