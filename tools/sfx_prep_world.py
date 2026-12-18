"""Build the WORLD sound slots for the scene sound planner (src/engine/sound/) — sound-design skill, 2026-12-18.

    python tools/sfx_prep_world.py            # all slots in tools/sfx_world_picks.json → public/sfx_lib/world/ (git-ignored)
    python tools/sfx_prep_world.py --only bed.lakeshore step.sand

What it does to every file (so the planner can set levels by number, without listening):
  beds / walla / room tone  → ≤ 60 s, stereo 48 kHz, 4th-order high-pass 90 Hz (no sub-bass on the Christian channel), a gentle −3 dB
                               "voice pocket" bell at 2.2 kHz (Q 0.8: the 1–4 kHz consonant band, DPA / ISO speech
                               intelligibility), a SEAMLESS LOOP (equal-power crossfade of the last 1.5 s into the start),
                               integrated loudness −20 LUFS.
  one-shots (spots)         → leading silence trimmed, 4 ms fade-in / 25 ms fade-out, high-pass 110 Hz (spots: no thump),
                               loudest 400 ms (momentary max) −20 LUFS, peak ≤ −1 dBFS; PLUS a "-far" twin: low-passed at
                               3.5 kHz with a short room (0.35 s) mixed in — the distance colour for the Remotion-only path.
Writes public/sfx_lib/world/<slot>-<n>.wav (+ -far) and world_manifest.json (slot → files, source, licence).
Never commit these files (they contain FilmCow / Mixkit / Sonniss audio).
"""
import argparse, json, os, re, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln, subprocess
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PICKS = os.path.join(ROOT, 'tools', 'sfx_world_picks.json')
OUT = os.path.join(ROOT, 'public', 'sfx_lib', 'world')
SR = 48000
PREFIX = {'LIB:': os.environ.get('SFX_LIBRARY', 'C:/Users/user/SFX_Library'), 'FC:': os.path.join(ROOT, 'public', 'sfx_lib', 'filmcow'),
          'PRIV:': os.path.normpath(os.path.join(ROOT, '..', 'afa-sfx-private', 'library')), 'SFX:': os.path.join(ROOT, 'public', 'sfx')}
LIC = {'LIB:Mixkit': 'mixkit', 'LIB:Commons_PD': 'cc0', 'LIB:Commons_CCBY': 'ccby', 'LIB:CC0_lavender': 'cc0', 'LIB:Sonniss': 'sonniss-private',
       'FC:': 'filmcow', 'PRIV:': 'sonniss-private', 'SFX:': 'mixed'}
SPOT_KINDS = ('step.', 'hoof.', 'cloth.', 'vox.', 'bird.', 'boat.', 'water.', 'rope.', 'fire.', 'pottery.', 'wood.', 'carpentry.', 'metal.', 'stone.', 'paper.', 'human.')


def resolve(p):
    for k, v in PREFIX.items():
        if p.startswith(k):
            return os.path.join(v, p[len(k):])
    return p


def licence(p):
    for k, v in LIC.items():
        if p.startswith(k):
            return v
    return 'unknown'


def read(path, start=0.0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path] + (['-t', str(dur)] if dur else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(raw, dtype='float32').reshape(-1, 2).copy()


def hpf(x, hz, order=2):
    sos = signal.butter(order, hz, 'highpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=0)


def lpf(x, hz, order=2):
    sos = signal.butter(order, hz, 'lowpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=0)


def peaking(x, f0, gain_db, q):
    A = 10 ** (gain_db / 40)
    w = 2 * np.pi * f0 / SR
    al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]
    a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    return signal.lfilter(b, a, x, axis=0)


METER = pyln.Meter(SR)


def lufs(x):
    try:
        return METER.integrated_loudness(x) if len(x) >= SR * 0.4 else mmax(x)
    except Exception:
        return mmax(x)


def mmax(x):
    kw = x.copy()
    for f in METER._filters.values():
        kw = f.apply_filter(kw)
    p = (kw ** 2).mean(axis=1)
    w = min(len(p), int(0.4 * SR))
    c = np.cumsum(np.concatenate([[0], p]))
    ms = (c[w:] - c[:-w]) / w if len(p) > w else np.array([p.mean()])
    return -0.691 + 10 * np.log10(ms.max() * 2 + 1e-12)


def env_db(x, win=0.02):
    n = int(win * SR)
    e = np.sqrt(np.convolve((x ** 2).mean(axis=1), np.ones(n) / n, mode='same') + 1e-12)
    return 20 * np.log10(e)


def segments(x, n, mn, mx):
    """split at quiet gaps (≥ 25 dB under the file's loud parts) and return the n loudest pieces of mn..mx s"""
    e = env_db(x)
    thr = np.percentile(e, 95) - 25
    on = e > thr
    segs, i = [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and (on[j] or (j + int(0.12 * SR) < len(on) and on[j:j + int(0.12 * SR)].any())):
                j += 1
            a, b = max(0, i - int(0.03 * SR)), min(len(x), j + int(0.08 * SR))
            if mn * SR <= b - a:
                segs.append((a, min(b, a + int(mx * SR))))
            i = j
        i += 1
    segs.sort(key=lambda s: -e[s[0]:s[1]].max())
    return [x[a:b] for a, b in sorted(segs[:n])]


def onsets(x, n, ln):
    e = env_db(x, 0.005)
    d = np.diff(e, prepend=e[0])
    d[e < np.percentile(e, 60)] = 0
    idx = []
    for k in np.argsort(-d):
        if all(abs(k - j) > ln * SR for j in idx):
            idx.append(int(k))
        if len(idx) >= n:
            break
    return [x[max(0, k - int(0.01 * SR)): k + int(ln * SR)] for k in sorted(idx)]


def fades(x, fi, fo):
    x = x.copy()
    a, b = int(fi * SR), int(fo * SR)
    if a:
        x[:a] *= np.linspace(0, 1, a)[:, None]
    if b:
        x[-b:] *= np.linspace(1, 0, b)[:, None] ** 2
    return x


def trim_lead(x):
    e = env_db(x, 0.005)
    thr = e.max() - 40
    i = int(np.argmax(e > thr))
    return x[max(0, i - int(0.005 * SR)):]


def room(x, rt=0.35):
    rng = np.random.default_rng(7)
    n = int(rt * SR)
    ir = rng.standard_normal((n, 2)) * np.exp(-6.9 * np.arange(n) / n)[:, None]
    ir = lpf(ir, 3000)
    ir /= np.sqrt((ir ** 2).sum() / 2)
    L = len(x) + n
    wet = np.zeros((L, 2))
    for c in range(2):
        w = signal.fftconvolve(x[:, c], ir[:, c])[:L]
        wet[:len(w), c] = w
    dry = np.concatenate([x, np.zeros((n, 2))])
    return dry + wet * 10 ** (-10 / 20)


def norm(x, target, use_mmax):
    l = mmax(x) if use_mmax else lufs(x)
    if not np.isfinite(l):
        return x, None
    y = x * 10 ** ((target - l) / 20)
    pk = np.abs(y).max()
    if pk > 10 ** (-1 / 20):
        y *= 10 ** (-1 / 20) / pk
    return y, l


def tile(x, sec, xf=0.25):
    """repeat a short loop to `sec` seconds with short equal-power crossfades"""
    n = int(xf * SR)
    out = x.copy()
    t = np.linspace(0, np.pi / 2, n)[:, None]
    k = 0
    while len(out) < sec * SR and k < 400:
        nxt = np.roll(x, int(len(x) * 0.37 * (k + 1)), axis=0)
        out = np.concatenate([out[:-n], out[-n:] * np.cos(t) + nxt[:n] * np.sin(t), nxt[n:]])
        k += 1
    return out


def loopify(x, xf=1.5):
    n = int(xf * SR)
    if len(x) < 3 * n:
        return x
    head, tail = x[:n], x[-n:]
    t = np.linspace(0, np.pi / 2, n)[:, None]
    blend = tail * np.cos(t) + head * np.sin(t)
    return np.concatenate([blend, x[n:-n]])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', nargs='*')
    ap.add_argument('--from', dest='frm', help='start at this slot (resume)')
    a = ap.parse_args()
    picks = json.load(open(PICKS, encoding='utf8'))
    os.makedirs(OUT, exist_ok=True)
    manp = os.path.join(OUT, 'world_manifest.json')
    man = json.load(open(manp, encoding='utf8')) if os.path.exists(manp) else {}
    for slot, srcs in picks.items():
        if slot.startswith('_') or (a.only and slot not in a.only):
            continue
        spot = slot.startswith(SPOT_KINDS)
        items = []
        for s in srcs:
            s = {'path': s} if isinstance(s, str) else s
            p = resolve(s['path'])
            if not os.path.exists(p):
                print(f'  ! {slot}: missing {s["path"]}')
                continue
            x = read(p, s.get('start', 0), s.get('dur') or (None if spot else 62))
            if len(x) < SR * 0.05:
                print(f'  ! {slot}: empty {s["path"]}')
                continue
            if s.get('tile'):
                x = tile(x, s['tile'])
            if s.get('lpf'):
                x = lpf(x, s['lpf'])
            parts = segments(x, **{k: s['segments'][k] for k in ('n',)}, mn=s['segments']['min'], mx=s['segments']['max']) if 'segments' in s \
                else onsets(x, s['onsets']['n'], s['onsets']['len']) if 'onsets' in s else [x]
            items += [(q, s['path']) for q in parts]
        files = []
        for i, (x, src) in enumerate(items, 1):
            if spot:
                y = hpf(trim_lead(x), 110)
                y = fades(y, 0.004, min(0.025, len(y) / SR / 3))
                y, l0 = norm(y, -20, True)
                far = room(lpf(y, 3500, 2))
                far, _ = norm(far, -20, True)
                sf.write(os.path.join(OUT, f'{slot}-{i}-far.wav'), far.astype('float32'), SR, subtype='PCM_16')
            else:
                depth = picks.get('_pocket', {}).get(slot, -3)
                y = peaking(hpf(x, 90, 4), 2200 if depth == -3 else 2800, depth, 0.8 if depth == -3 else 0.7)
                y = loopify(y)
                y, l0 = norm(y, -20, False)
            fn = f'{slot}-{i}.wav'
            sf.write(os.path.join(OUT, fn), y.astype('float32'), SR, subtype='PCM_16')
            files.append({'file': fn, 'src': src, 'lic': licence(src), 'sec': round(len(y) / SR, 2), 'srcLoudness': None if l0 is None else round(float(l0), 1)})
        man[slot] = files
        print(f'{slot:20} {len(files)} file(s)' + ('' if files else '   <-- GAP'))
    json.dump(man, open(manp, 'w', encoding='utf8'), indent=1)
    # a TS-readable list of which variants exist (the planner reads WORLD_AVAILABLE so it never asks for a missing file)
    avail = {k: len(v) for k, v in man.items() if v}
    open(os.path.join(OUT, 'available.json'), 'w', encoding='utf8').write(json.dumps(avail, indent=1))
    print(f'wrote {OUT} ({sum(avail.values())} files in {len(avail)} slots)')


if __name__ == '__main__':
    sys.exit(main())
