#!/usr/bin/env python3
"""World sound + voice PRE-MIX for daniel80 ("Daniel was about eighty"), 2026-12-20.

    python tools/sfx_daniel80.py out/daniel80/premix.wav [--stems out/daniel80/stems]

Rules it follows (sound-design + viral-polish, Christian channel):
  * nothing under the hook sentence but the voice: one page turn on frame 0, the first room tone after "wrong."
  * every place has its own room sound (bed), crossfaded 0.35 s at the cut, ducked 4 dB under each spoken word
  * spot sounds only for things that are SEEN (torches, armour, the seal pressed, steps, the kneel, the stone, birds at dawn)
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
WORDS = json.load(open(os.path.join(ROOT, 'src', 'data', 'daniel80_words.json')))
END = round(WORDS[-1]['end'] + 0.42, 2)                          # = CUT.end in danielTimes.ts
N = int(round(END * SR))

def word(w, after=0.0):
    for q in WORDS:
        if q['start'] >= after and q['word'].lower().strip('.,:;!?"\'') == w.lower():
            return q['start']
    raise SystemExit(f'word not found: {w}')

T = dict(wrong=word('wrong'), came=word('came'), still=word('still'), night=word('night'), rivals=word('rivals'), so1=word('so'),
         ban=word('ban'), but1=word('but'), home=word('home'), knelt=word('knelt'), prayed2=word('prayed', 20), as_=word('as', 22),
         so2=word('so', 24), threw=word('threw'), lions2=word('lions', 27), dawn=word('dawn'), call=word('daniel', 31),
         called=word('called'), but2=word('but', 37), inthat=word('in', 41), about=word('about', 44))
CUT = [0, T['wrong'] - 0.01, T['came'] - 0.02, T['still'] - 0.01, T['rivals'] - 0.03, T['so1'] - 0.03, T['but1'] - 0.01, T['as_'] - 0.01,
       T['so2'] - 0.03, T['threw'] - 0.02, T['dawn'] - 0.03, T['call'] - 0.02, T['called'] - 0.03, T['but2'] - 0.01, T['inthat'] - 0.01, END]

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
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(ROOT, 'public', 'daniel80', 'voice.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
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
    # ---- beds, place by place (the hook has none) ----
    bed(beds, 'bed.interior.stone', C[1] + 0.05, C[2], BED - 6)                   # the storybook close-up: a quiet room
    bed(beds, 'bed.town.day', C[2], C[3], BED)                                    # Babylon's gate by day
    bed(beds, 'walla.medium', C[2], C[3], BED - 6)
    bed(beds, 'bed.town.night', C[3], C[4], BED)                                  # the night Babylon fell
    bed(beds, 'fire.crackle', C[3], C[4], BED - 5)                                # the soldiers' torches
    bed(beds, 'bed.interior.large', C[4], C[6], BED)                              # the palace hall (rivals, the ban)
    bed(beds, 'walla.tense', C[4], C[5], BED - 8)
    bed(beds, 'bed.countryside', C[6], C[8], BED - 3)                             # his upper room, evening outside the window
    bed(beds, 'bed.interior.large', C[8], C[9], BED, n=1)                         # the hall at dusk
    bed(beds, 'bed.night.insects', C[9], C[10], BED - 2)                          # the stone at dusk
    bed(beds, 'bed.garden.dawn', C[10], C[12], BED)                               # dawn: the courtyard, then heard down the pit
    bed(beds, 'bed.cave', C[11], C[13], BED)                                      # inside the pit
    bed(beds, 'bed.interior.stone', C[13], C[14], BED - 4)                        # the count
    bed(beds, 'bed.cave', C[14], END, BED, n=2)                                   # the last shot (runs to the last frame)
    bed(beds, 'bed.garden.dawn', C[14], END, BED - 8, n=2)
    # ---- spots: only what is seen ----
    place(spots, load('paper.scroll', 1), 0.0, SPOT - 2, dur=0.9)                 # the page, frame 0
    place(spots, load('rope.creak', 1), T['came'] + 0.9, SPOT - 6, dur=0.7)       # the rope on the boy's wrists
    place(spots, load('metal.armour', 1), T['still'] + 0.3, SPOT - 8, dur=1.4)    # Persian soldiers coming through the gate
    for k in range(4):
        place(spots, load('step.stone', 1 + k % 3, far=True), T['still'] + 0.2 + 0.5 * k, SPOT - 8, dur=0.35)
    place(spots, load('cloth.move', 1), T['ban'] - 0.45, SPOT - 6, dur=0.5)       # the king's sleeve comes down
    place(spots, load('wood.knock', 1), T['ban'], SPOT - 4, dur=0.3)              # the ring pressed into the clay on the table
    for k, ts in enumerate([C[6] + 0.25, C[6] + 0.8]):
        place(spots, load('step.wood', 1 + k), ts, SPOT - 6, dur=0.35)            # two slow steps to the window
    place(spots, load('cloth.move', 2), T['knelt'] - 0.4, SPOT - 3, dur=0.6)      # down on his knees, on "knelt"
    place(spots, load('cloth.move', 1), T['prayed2'] - 0.42, SPOT - 7, dur=0.5)   # the hands lift
    place(spots, load('bird.sparrow', 1, far=True), T['as_'] + 0.4, FAR - 4, dur=1.2)
    place(spots, load('stone.scrape', 1), T['threw'] + 0.03, SPOT, dur=T['lions2'] + 0.12 - T['threw'])   # the stone slides shut
    place(spots, load('stone.scrape', 2), T['lions2'], SPOT - 4, dur=0.5)
    for k in range(6):
        place(spots, load('step.stone', 1 + k % 3), C[10] + 0.08 + 0.27 * k, SPOT - 5, dur=0.3)            # the king hurrying
    place(spots, load('stone.scrape', 3), C[11] - 0.05, SPOT - 2, dur=0.6)        # the stone dragged off the mouth
    place(spots, load('paper.scroll', 2), C[13] + 0.05, SPOT - 8, dur=0.6)        # the count
    place(spots, load('bird.sparrow', 2, far=True), T['about'] - 0.1, FAR - 2, dur=1.4)    # dawn reaches him
    # ---- duck the beds 4 dB under every word; the Silence Rule before "In that pit" ----
    duck = np.ones(N)
    for q in WORDS:
        duck[int(q['start'] * SR):int(q['end'] * SR)] = db(-4)
    s0, s1 = int((T['inthat'] - 0.55) * SR), int(T['inthat'] * SR)
    duck[s0:s1] *= np.linspace(1, db(-9), s1 - s0)
    duck = signal.sosfiltfilt(signal.butter(1, 6, 'lowpass', fs=SR, output='sos'), duck)
    hook_end = int((T['wrong'] + 0.35) * SR)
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
