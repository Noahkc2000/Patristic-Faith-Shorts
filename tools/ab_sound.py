"""BLIND A/B of two mixes of the same video, for listening on a phone (Ultra T30).

    python tools/ab_sound.py OLD.(wav|mp4) NEW.(wav|mp4) --out out/ab/<video> [--start 0 --dur 30]

A fair test needs three things, and this tool does them:
  1. the SAME loudness (louder always sounds better): both are set to -14 LUFS integrated with one static gain each;
  2. the SAME piece (same start, same length);
  3. you must not know which is which: they are written as X and Y in an order taken from the files' own bytes, and the
     answer goes in key.txt (open it AFTER you have chosen).
Writes X.m4a, Y.m4a (phones play these), HOW_TO.txt and key.txt. Nothing is uploaded anywhere.
"""
import argparse, hashlib, os, subprocess, sys
import numpy as np

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
SR = 48000


def read(path, start, dur):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path] + (['-t', str(dur)] if dur else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, dtype='float32').reshape(-1, 2).astype(np.float64)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('old'); ap.add_argument('new'); ap.add_argument('--out', required=True)
    ap.add_argument('--start', type=float, default=0); ap.add_argument('--dur', type=float, default=None)
    ap.add_argument('--lufs', type=float, default=-14.0)
    a = ap.parse_args()
    import pyloudnorm as pyln, soundfile as sf
    meter = pyln.Meter(SR)
    xs = [read(p, a.start, a.dur) for p in (a.old, a.new)]
    if min(len(x) for x in xs) < SR:
        sys.exit('AB: FAIL  one of the files has less than a second of sound')
    n = min(len(x) for x in xs)
    out = []
    for x in xs:
        x = x[:n]
        g = 10 ** ((a.lufs - meter.integrated_loudness(x)) / 20)
        y = x * g
        pk = np.max(np.abs(y))
        if pk > 0.89:                       # keep both under -1 dBFS with the same rule (a plain gain, never a limiter here)
            y *= 0.89 / pk
        out.append(y)
    # after any peak trim, bring the louder one down so both are equal again
    L = [meter.integrated_loudness(y) for y in out]
    m = min(L)
    out = [y * 10 ** ((m - l) / 20) for y, l in zip(out, L)]
    L = [meter.integrated_loudness(y) for y in out]
    h = hashlib.sha256(open(a.old, 'rb').read(1 << 20) + open(a.new, 'rb').read(1 << 20)).digest()
    swap = h[0] & 1                         # the order comes from the files, so nobody chooses it
    order = [1, 0] if swap else [0, 1]
    os.makedirs(a.out, exist_ok=True)
    for name, k in zip('XY', order):
        w = os.path.join(a.out, f'_{name}.wav')
        sf.write(w, out[k].astype('float32'), SR, subtype='PCM_24')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'aac', '-b:a', '256k', os.path.join(a.out, f'{name}.m4a')], check=True)
        os.remove(w)
    names = ['the OLD mix', 'the NEW mix']
    open(os.path.join(a.out, 'key.txt'), 'w', encoding='utf-8').write(
        f'X = {names[order[0]]}  ({[a.old, a.new][order[0]]})\nY = {names[order[1]]}  ({[a.old, a.new][order[1]]})\n')
    open(os.path.join(a.out, 'HOW_TO.txt'), 'w', encoding='utf-8').write(
        'BLIND LISTENING TEST\n\n'
        '1. Send X.m4a and Y.m4a to your phone. Do NOT open key.txt yet.\n'
        '2. Play each one on the phone\'s own speaker (no headphones), at the volume you watch Shorts at.\n'
        '3. Play each one twice. Ask: in which one do I hear every word more easily? In which one do I feel I am in the place?\n'
        '4. Write down X or Y. Then open key.txt.\n\n'
        f'Both files are the same {n / SR:.1f} seconds at the same loudness ({L[0]:.1f} and {L[1]:.1f} LUFS), so neither wins by being louder.\n')
    print(f'AB: wrote {a.out}/X.m4a and Y.m4a ({n / SR:.1f} s, {L[0]:.2f} and {L[1]:.2f} LUFS, difference {abs(L[0] - L[1]):.2f}). The answer is in key.txt.')


if __name__ == '__main__':
    main()
