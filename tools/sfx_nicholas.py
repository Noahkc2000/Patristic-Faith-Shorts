#!/usr/bin/env python3
"""World sound + voice PRE-MIX for nicholas ("Why Santa comes at night"), 2026-12-22.

    python tools/sfx_nicholas.py out/nicholas/premix.wav [--stems out/nicholas/stems]

Rules it follows (sound-design + viral-polish, Christian channel):
  * nothing under the hook sentence but the voice, except the two quiet sounds of what is SEEN in the first second: the
    cloth of Santa's step on frame 0 and the floorboard that creaks under him at 0.6 s (the cause of his freeze)
  * every place has its own sound (bed), crossfaded 0.35 s at the cut, ducked 4 dB under each spoken word
  * spot sounds only for things that are SEEN (the bag landing three times, coins tipped out, a door, bare feet on stone,
    a hand on a cloak, knees on the ground)
  * spots 10-14 dB under the voice, beds about 22 dB under, high-passed at 120 Hz, 15 ms fades on every clip
  * no deep thuds, no sub hits, no risers; the Silence Rule thins the beds through the father's watch (the HOLD before
    the third bag) and 0.55 s before "so only God will see"
  * the beds run to the last frame (hidden ending: no fade)
Sounds: public/sfx_lib/world/<slot>-<n>.wav (normalised to -20 LUFS by tools/sfx_prep_world.py; never committed).
"""
import argparse, json, os, subprocess
import numpy as np, soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORLD = os.path.join(ROOT, 'public', 'sfx_lib', 'world')
SR = 44100
WORDS = json.load(open(os.path.join(ROOT, 'src', 'data', 'nicholas_words.json')))
FOLEY = json.load(open(os.path.join(ROOT, 'src', 'data', 'nicholas_foley.json')))     # npx tsx tools/nicholas_foley.ts (the planned walks' own footfalls)
END = 45.89                                                      # = CUT.end in nicholasTimes.ts
N = int(round(END * SR))

def word(w, after=0.0):
    for q in WORDS:
        if q['start'] >= after and q['word'].lower().strip('.,:;!?"\'') == w.lower():
            return q['start']
    raise SystemExit(f'word not found: {w}')

T = dict(why=word('why'), window=word('window'), now=word('now'), safe=word('safe'), bag2=word('bag', 20.2), daughter2=word('daughter', 21.5),
         but2=word('but', 22), thank=word('thank'), so1=word('so', 24), third=word('third'), lands=word('lands'), runs=word('runs'),
         catches=word('catches'), him=word('him', 31), nicholas3=word('nicholas', 32), falls=word('falls'), feet=word('feet'), lifts=word('lifts'),
         up=word('up', 38), promise=word('promise'), tell=word('tell'), santa3=word('santa', 42), so2=word('so', 43), throws=word('throws'), rich=word('rich'))
# the cuts, as in src/nicholas/nicholasTimes.ts (CUT.s1 ... CUT.end); printed by out/qa/nich_times.ts
CUT = [0, 2.05, 5.70, 6.98, 8.60, 9.50, 12.02, 14.05, 15.85, 16.70, 17.75, 18.40, 19.90, 21.10, 22.35, 23.45, 24.85, 29.60, 30.25, 30.95, 31.50,
       32.10, 34.80, 37.40, 40.75, 42.44, END]
HOOK_END = 1.95                                                  # "night." ends; beds may start after this

def load(slot, n=1):
    p = os.path.join(WORLD, f'{slot}-{n}.wav')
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

FX_LOG = []      # every spot effect's start time, for tools/qa_audio.py (out/nicholas_fx_list.json)


def place(buf, x, t0, gain_db, fi=0.015, fo=0.015, dur=None, skip=0.0):
    if fi < 0.1:
        FX_LOG.append(round(float(t0), 3))
    i0 = int(round(t0 * SR))
    if skip:
        x = x[int(skip * SR):]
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
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'public', 'audio', 'nicholas.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                         capture_output=True, check=True).stdout
    voice = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    voice = np.pad(voice, ((0, max(0, N - len(voice))), (0, 0)))[:N]
    mask = np.zeros(N, bool)
    for q in WORDS:
        mask[int(q['start'] * SR):int(q['end'] * SR)] = True
    vdb = 20 * np.log10(np.sqrt(np.mean(voice[mask] ** 2)) + 1e-12)
    BED, SPOT = vdb - 22 - (-20) - 3, vdb - 12 - (-20) - 3      # files sit at about -20 dBFS RMS
    beds = np.zeros((N, 2)); spots = np.zeros((N, 2))
    C = CUT
    NIGHT_OUT = lambda t0, t1, g=0: (bed(beds, 'bed.town.night', t0, t1, BED + g), bed(beds, 'bed.night.insects', t0, t1, BED - 7 + g))
    ROOM = lambda t0, t1, g=0: bed(beds, 'bed.interior.stone', t0, t1, BED - 1 + g)
    DAY_OUT = lambda t0, t1, g=0: (bed(beds, 'bed.village.day', t0, t1, BED + 1 + g), bed(beds, 'bird.sparrow', t0, t1, BED - 6 + g))
    # ---- beds, place by place (the hook sentence has none) ----
    bed(beds, 'bed.interior.large', HOOK_END, C[2], BED - 3, xf=0.2)              # the child's bedroom: a quiet house at night
    NIGHT_OUT(C[2], C[4])                                                         # Nicholas at his window; the two houses
    ROOM(C[4], C[6])                                                              # the bare room, the tablet, the sleepers
    bed(beds, 'bed.interior.large', C[6], C[7], BED - 2)                          # Nicholas's room
    NIGHT_OUT(C[7], C[8])                                                         # the throw
    ROOM(C[8], C[9])                                                              # it lands
    NIGHT_OUT(C[9], C[10], -2)                                                    # "at night": the empty lane
    bed(beds, 'bed.interior.stone', C[10], C[11], BED - 1); bed(beds, 'bird.sparrow', C[10], C[11], BED - 8)   # morning, the gold on the table
    DAY_OUT(C[11], C[12])                                                         # the first bride at the door
    ROOM(C[12], C[13])                                                            # the second bag
    DAY_OUT(C[13], C[14])                                                         # the second bride
    bed(beds, 'bed.countryside', C[14], C[15], BED - 2)                           # grey dawn, the empty lane
    bed(beds, 'bed.interior.stone', C[15], C[16], BED - 1); bed(beds, 'bird.sparrow', C[15], C[16], BED - 9)   # who to thank
    ROOM(C[16], C[17], -2)                                                        # the watch: three nights in one room
    bed(beds, 'bed.night.insects', C[16], C[17], BED - 10)
    NIGHT_OUT(C[17], C[25])                                                       # the chase, the hood, at his feet, lifted, "tell no one"
    bed(beds, 'bed.interior.large', C[25], END, BED - 3)                          # the bedroom again (runs to the last frame)
    # ---- spots: only what is seen ----
    place(spots, load('cloth.move', 1), 0.0, SPOT - 6, fi=0.004, fo=0.2, dur=0.42)          # frame 0: Santa's coat as he tiptoes in
    place(spots, load('boat.creak', 1), 0.58, SPOT - 8, fi=0.006, fo=0.16, dur=0.5)         # the floorboard under his second step
    place(spots, load('cloth.move', 2), T['why'] - 0.25, SPOT - 8, dur=0.4)                 # his sleeve as the finger goes to his lips
    place(spots, load('cloth.move', 1), 12.42, SPOT - 7, dur=0.45)                          # a bag lifted out of the chest (12.36 to 12.98)
    place(spots, load('metal.coin', 1), T['rich'] + 0.0, SPOT - 6, dur=0.45)                # ...it dips on his palm on "rich": the coins shift
    place(spots, load('cloth.move', 1), 14.1, SPOT - 8, dur=0.35)                           # the wind-up
    place(spots, load('cloth.move', 2), 14.44, SPOT - 4, dur=0.45)                          # the throw: the cloak's sleeve (release 14.48)
    place(spots, load('step.stone', 1), 15.38, SPOT - 9, dur=0.28)                          # he steps back from the wall
    place(spots, load('step.stone', 2), 15.66, SPOT - 10, dur=0.28)
    place(spots, load('metal.coin', 2), T['window'] + 0.0, SPOT - 5, dur=0.7)               # THE BAG LANDS (1)
    place(spots, load('step.dirt', 1), T['window'] + 0.0, SPOT - 4, dur=0.25)               # leather on the earth floor
    place(spots, load('cloth.move', 2), 16.13, SPOT - 8, dur=0.35)                          # the father jolts awake
    for k, ts in enumerate(FOLEY['lane']):                                                  # his steps going down the lane: the planned walk's own footfalls
        place(spots, load('step.stone', 1 + k % 3), ts, SPOT - 9 - k, dur=0.3)
    place(spots, load('metal.coin', 1), C[10] + 0.08, SPOT - 1, dur=0.62)                   # the gold tipped out on the table
    place(spots, load('metal.coin', 2), 18.13, SPOT - 5, dur=0.3)                           # one coin rolls off
    for k, ts in enumerate(FOLEY['bride']):                                                 # the bride steps out of the door: the planned walk's own footfalls
        place(spots, load('step.stone', 1 + k % 3), ts, SPOT - 8, dur=0.28)
    place(spots, load('cloth.move', 1), 19.3, SPOT - 7, dur=0.45)                           # her father's hand settles on her shoulder
    place(spots, load('metal.coin', 2), T['bag2'] + 0.0, SPOT - 4, dur=0.7)                 # THE BAG LANDS (2)
    place(spots, load('step.dirt', 1), T['bag2'] + 0.0, SPOT - 4, dur=0.25)
    place(spots, load('step.stone', 3), 21.32, SPOT - 8, dur=0.28)                          # the second bride steps forward
    place(spots, load('vox.rooster', 1), C[14] + 0.05, SPOT - 12, dur=1.0)                  # dawn (far)
    place(spots, load('cloth.move', 1), T['thank'] - 0.3, SPOT - 8, dur=0.45)               # the bag pressed to his chest
    place(spots, load('metal.coin', 2), T['lands'] + 0.06, SPOT - 3, dur=0.75)               # THE BAG LANDS (3): out of the silence
    place(spots, load('step.dirt', 1), T['lands'] + 0.0, SPOT - 2, dur=0.25)
    place(spots, load('cloth.move', 2), T['lands'] + 0.2, SPOT - 4, dur=0.5)                # he scrambles up
    place(spots, load('door.wood', 1), C[17] - 0.02, SPOT - 10, dur=0.5)                     # the door flung open
    for k, ts in enumerate((29.74, 30.02, 30.25, 30.55, 30.85, 31.12, 31.38)):              # bare feet on the paving (the insert's own footfalls: one every 0.3 s)
        place(spots, load('step.stone', 1 + k % 3), ts, SPOT - 4 + (2 if k in (2, 3, 4) else 0) - (3 if k > 4 else 0), dur=0.2)
    place(spots, load('cloth.move', 1), 31.48, SPOT - 4, dur=0.45)                          # the hand lands on the cloak's shoulder (31.50)
    place(spots, load('cloth.move', 2), T['nicholas3'] - 0.02, SPOT - 6, dur=0.4)           # the hood goes back
    place(spots, load('step.dirt', 1), T['falls'] + 0.02, SPOT - 4, dur=0.25)               # his knees on the ground
    place(spots, load('cloth.move', 1), T['falls'] + 0.05, SPOT - 5, dur=0.5)
    place(spots, load('cloth.move', 2), T['feet'] - 0.1, SPOT - 7, dur=0.45)                # he bows to the ground
    place(spots, load('cloth.move', 1), T['lifts'] - 0.1, SPOT - 5, dur=0.6)                # lifted to his feet
    place(spots, load('cloth.move', 2), T['promise'] - 0.05, SPOT - 8, dur=0.4)             # the hand to his chest
    place(spots, load('cloth.move', 2), T['tell'] - 0.2, SPOT - 8, dur=0.4)                 # the finger to his lips
    # ---- duck the beds 4 dB under every word; the Silence Rule ----
    duck = np.ones(N)
    for q in WORDS:
        duck[int(q['start'] * SR):int(q['end'] * SR)] = db(-4)
    s0, s1, s2 = int(27.2 * SR), int(27.7 * SR), int((T['lands'] - 0.02) * SR)                # the HOLD: the room goes almost silent
    duck[s0:s1] *= np.linspace(1, db(-12), s1 - s0); duck[s1:s2] *= db(-12)
    s0, s1 = int((T['so2'] - 0.55) * SR), int(T['so2'] * SR)                                  # before "so only God will see"
    duck[s0:s1] *= np.linspace(1, db(-8), s1 - s0)
    duck = signal.sosfiltfilt(signal.butter(1, 6, 'lowpass', fs=SR, output='sos'), duck)
    beds[:int(HOOK_END * SR)] = 0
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
    import json
    _fx = [t for i, t in enumerate(sorted(FX_LOG)) if i == 0 or t - sorted(FX_LOG)[i - 1] >= 0.12]      # two sounds of one event are one row
    json.dump([[t, f'spot at {t:.2f} s'] for t in _fx], open('out/nicholas_fx_list.json', 'w'))
    print(f'voice speech level {vdb:.1f} dBFS; beds target {BED:.1f}, spots {SPOT:.1f} (gain on -20 dBFS files); wrote {a.out} ({END:.2f} s)')

if __name__ == '__main__':
    main()
