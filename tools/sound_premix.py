"""Render a scene SOUND PLAN to a WAV — with pan, distance low-pass and the place's reverb (sound-design skill, 2026-12-18).

    npx tsx tools/sound_plan_export.ts livingWorld out/mastery/sound/plan.json
    python tools/sound_premix.py out/mastery/sound/plan.json out/mastery/sound/world.wav [--voice-lufs -16] [--stems DIR]

Input: the JSON from tools/sound_plan_export.ts (every cue + its per-frame dB curve: fades, ducking under the voice, lift in
pauses, the Silence Rule — exactly what <SoundScene> plays). For every cue it loads public/sfx_lib/world/<slot>-<n>.wav
(normalised to −20 LUFS by tools/sfx_prep_world.py), sets gain = voiceLufs + rel − (−20) + curve, low-passes it by distance,
pans it (constant power, ±0.5 max: phones are near-mono) and sends it to the reverb of its SPACE (synthetic impulse
responses from WorldSounds.SPACES: RT60, pre-delay, early reflections, high damping). The narrator is NEVER in here — he stays
dry and on top (Murch: narration is "encoded", the world is "embodied"). Output: 48 kHz stereo float WAV, world sound only, at
the level it should sit under a voice at --voice-lufs. Optional --stems writes beds / walla / spots / reverb separately (for the
per-layer loudness check and spectrograms).
"""
import argparse, json, os, sys
import numpy as np, soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WORLD = os.path.join(ROOT, 'public', 'sfx_lib', 'world')
SR = 48000


def space_ir(sp, seed=1):
    """synthetic stereo impulse response: early reflections + an exponentially decaying, high-damped noise tail"""
    rt, pre, damp = sp['rt60'], sp['preDelayMs'] / 1000, sp['dampHz']
    n = int((pre + rt * 1.2) * SR)
    rng = np.random.default_rng(seed)
    ir = np.zeros((n, 2))
    for ms, db in sp['early']:
        k = int(ms / 1000 * SR)
        if k < n:
            ir[k, 0] += 10 ** (db / 20) * (1 if ms % 2 else 0.8)
            ir[min(n - 1, k + int(0.0007 * SR)), 1] += 10 ** (db / 20) * (0.8 if ms % 2 else 1)
    k0 = int(pre * SR)
    tail = rng.standard_normal((n - k0, 2)) * np.exp(-6.91 * np.arange(n - k0) / (rt * SR))[:, None]
    sos = signal.butter(2, damp, 'lowpass', fs=SR, output='sos')
    tail = signal.sosfilt(sos, tail, axis=0)
    ir[k0:] += tail * 0.25
    ir /= np.sqrt((ir ** 2).sum() / 2) + 1e-12
    return ir


def band_zero(x, lo=1000, hi=4000):
    sos = signal.butter(3, [lo, hi], 'bandpass', fs=SR, output='sos')
    return signal.sosfiltfilt(sos, x, axis=0)


def voice_pocket(world, voice_path, start, voice_lufs, margin, mx):
    """DYNAMIC VOICE POCKET (sidechained dynamic EQ, the "Trackspacer" idea): wherever the narrator speaks, the world's 1–4 kHz
    band (where consonants live — DPA "Facts about speech intelligibility") is pulled down just enough to stay `margin` dB under the
    voice's own 1–4 kHz level, at most `mx` dB; 10 ms attack, 150 ms release. Outside speech nothing changes."""
    import subprocess, pyloudnorm as pyln
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-i', voice_path, '-t', str(len(world) / SR), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True).stdout
    v = np.frombuffer(raw, dtype='float32').reshape(-1, 2).astype(np.float64)
    v = np.concatenate([v, np.zeros((max(0, len(world) - len(v)), 2))])[:len(world)]
    v *= 10 ** ((voice_lufs - pyln.Meter(SR).integrated_loudness(v)) / 20)
    vb, wb = band_zero(v).mean(axis=1), band_zero(world)
    hop = int(0.01 * SR)
    m = len(world) // hop
    lv = 10 * np.log10(np.mean(vb[:m * hop].reshape(m, hop) ** 2, axis=1) + 1e-12)
    lw = 10 * np.log10(np.mean(wb.mean(axis=1)[:m * hop].reshape(m, hop) ** 2, axis=1) + 1e-12)
    active = lv > lv.max() - 45
    want = np.where(active, np.clip(lw - (lv - margin), 0, mx), 0)
    # hold 120 ms so the dip covers a whole syllable, then attack 10 ms / release 150 ms
    want = np.maximum.reduce([np.roll(want, k) for k in range(0, 12)])
    d = np.zeros(m)
    for i in range(m):
        prev = d[i - 1] if i else 0
        d[i] = want[i] if want[i] > prev else prev + (want[i] - prev) * (1 - np.exp(-1 / 15))
    k = np.interp(np.arange(len(world)), np.arange(m) * hop, 10 ** (-d / 20))
    return world - wb + wb * k[:, None], d


def load(fn, cache={}):
    if fn not in cache:
        p = os.path.join(WORLD, fn)
        if not os.path.exists(p):
            cache[fn] = None
        else:
            x, sr = sf.read(p, dtype='float32', always_2d=True)
            if x.shape[1] == 1:
                x = np.repeat(x, 2, axis=1)
            cache[fn] = x[:, :2]
    return cache[fn]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('plan')
    ap.add_argument('out')
    ap.add_argument('--voice-lufs', type=float, default=-16)
    ap.add_argument('--stems')
    ap.add_argument('--voice', help='the narration (any format): enables the DYNAMIC VOICE POCKET (sidechained 1–4 kHz dip)')
    ap.add_argument('--voice-start', type=float, default=0)
    ap.add_argument('--pocket-margin', type=float, default=14, help='keep the world\'s 1–4 kHz band this many dB under the voice\'s')
    ap.add_argument('--pocket-max', type=float, default=12, help='never dip more than this (dB)')
    a = ap.parse_args()
    P = json.load(open(a.plan, encoding='utf8'))
    fps, frames = P['fps'], P['frames']
    N = int(frames / fps * SR)
    buses = {k: np.zeros((N, 2)) for k in ('bed', 'walla', 'spot')}
    sends = {}
    missing = set()
    for c in P['cues']:
        far = c['far'] and c['kind'] == 'spot'
        fn = f"{c['slot']}-{c['variant']}{'-far' if far else ''}.wav"
        x = load(fn)
        if x is None and far:
            x = load(fn.replace('-far', ''))
        if x is None:
            missing.add(fn)
            continue
        s0 = int(c['from'] / fps * SR)
        L = int(c['dur'] / fps * SR) if c['loop'] else min(len(x), N - s0)
        L = min(L, N - s0)
        if L <= 0:
            continue
        if c['loop']:
            off = int(c['trim'] / fps * SR) % len(x)
            reps = int(np.ceil((L + off) / len(x))) + 1
            y = np.tile(x, (reps, 1))[off:off + L]
        else:
            y = x[:L]
        # gain curve: per-frame dB → per-sample (linear interpolation between frame centres)
        db = np.array(c['db'], dtype=float) + a.voice_lufs + 20
        fr = np.arange(len(db)) / fps
        ts = np.arange(L) / SR
        g = 10 ** (np.interp(ts, fr, db, right=db[-1] if len(db) else -120) / 20)
        g[np.interp(ts, fr, db) < -100] = 0
        y = y * g[:, None]
        if c['lpfHz'] < 17000 and not far:
            sos = signal.butter(2, c['lpfHz'], 'lowpass', fs=SR, output='sos')
            y = signal.sosfilt(sos, y, axis=0)
        pan = max(-0.5, min(0.5, c['pan']))
        th = (pan + 1) * np.pi / 4
        y = y * np.array([np.cos(th), np.sin(th)]) * np.sqrt(2)   # constant-power balance of the stereo file (centre = 1, 1)
        bus = 'bed' if c['kind'] in ('bed', 'roomtone') else c['kind']
        buses[bus][s0:s0 + L] += y
        if c['wetDb'] > -35:
            sp = c['space']
            sends.setdefault(sp, np.zeros((N, 2)))[s0:s0 + L] += y * 10 ** (c['wetDb'] / 20)
    rev = np.zeros((N, 2))
    for sp, send in sends.items():
        ir = space_ir(P['spaces'][sp])
        for ch in range(2):
            w = signal.fftconvolve(send[:, ch], ir[:, ch])[:N]
            rev[:len(w), ch] += w
    mix = buses['bed'] + buses['walla'] + buses['spot'] + rev
    if a.voice:
        mix, depth = voice_pocket(mix, a.voice, a.voice_start, a.voice_lufs, a.pocket_margin, a.pocket_max)
        print(f'dynamic voice pocket: world 1–4 kHz dipped up to {depth.max():.1f} dB (mean {depth[depth > 0.1].mean() if (depth > 0.1).any() else 0:.1f} dB while active)')
        if a.stems:
            k = np.interp(np.arange(N), np.arange(len(depth)) * int(0.01 * SR), 10 ** (-depth / 20))
            for nm in ('bed', 'walla', 'spot'):
                b = band_zero(buses[nm]); buses[nm] = buses[nm] - b + b * k[:, None]
            b = band_zero(rev); rev = rev - b + b * k[:, None]
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sf.write(a.out, mix.astype('float32'), SR, subtype='FLOAT')
    if a.stems:
        os.makedirs(a.stems, exist_ok=True)
        for k, v in list(buses.items()) + [('reverb', rev)]:
            sf.write(os.path.join(a.stems, f'{k}.wav'), v.astype('float32'), SR, subtype='FLOAT')
    pk = 20 * np.log10(np.abs(mix).max() + 1e-12)
    print(f'wrote {a.out}: {N / SR:.1f} s, {len(P["cues"]) - len(missing)} cues rendered, peak {pk:.1f} dBFS, spaces {sorted(sends)}')
    if missing:
        print(f'  missing files ({len(missing)}): {sorted(missing)[:6]} — run python tools/sfx_prep_world.py')


if __name__ == '__main__':
    sys.exit(main())
