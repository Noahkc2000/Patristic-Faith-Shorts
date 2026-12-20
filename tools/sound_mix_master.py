"""Mix the narration with a premixed world (tools/sound_premix.py) and master it — sound-design skill, 2026-12-18.

    python tools/sound_mix_master.py VOICE WORLD.wav PLAN.json OUT.wav --prefix NAME [--start 0 --dur 24] [--voice-lufs -16]

1. The voice is set to --voice-lufs integrated (default −16 LUFS: tools/voice_polish.sh's target) with ONE static gain — never
   time-stretched, never re-timed (owner rule). The world was rendered for that voice level, so no re-balancing is needed.
2. voice + world → one static master gain to −14 LUFS integrated; if the true peak (4× oversampled) is above −1 dBTP, a
   transparent peak limiter (ffmpeg alimiter, 5 ms attack) holds it at −1.2 dBTP, then loudness is re-checked.
3. Writes the stems the QA tools read: out/<NAME>_stem_vo.wav, _stem_fx.wav (spots + reverb), _stem_room.wav (beds + walla),
   out/<NAME>_fx_list.json (spot times) — so `python tools/qa_audio.py OUT.wav NAME` and
   `python tools/qa_phone_mix.py OUT.wav NAME --words <words.json>` work on it.
"""
import argparse, json, os, subprocess, sys
import numpy as np, soundfile as sf, pyloudnorm as pyln

SR = 48000
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read(path, start=0, dur=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-i', path] + (['-t', str(dur)] if dur else []) + ['-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, dtype='float32').reshape(-1, 2).astype(np.float64)


def true_peak(x):
    from scipy.signal import resample_poly
    return 20 * np.log10(np.abs(resample_poly(x, 4, 1, axis=0)).max() + 1e-12)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('voice'); ap.add_argument('world'); ap.add_argument('plan'); ap.add_argument('out')
    ap.add_argument('--prefix', required=True)
    ap.add_argument('--start', type=float, default=0); ap.add_argument('--dur', type=float)
    ap.add_argument('--voice-lufs', type=float, default=-16)
    ap.add_argument('--target', type=float, default=-14)
    a = ap.parse_args()
    meter = pyln.Meter(SR)
    vo = read(a.voice, a.start, a.dur)
    world, sr = sf.read(a.world, dtype='float64', always_2d=True)
    stems_dir = os.path.join(os.path.dirname(os.path.abspath(a.world)), 'stems')
    n = max(len(vo), len(world))
    pad = lambda x: np.concatenate([x, np.zeros((n - len(x), 2))]) if len(x) < n else x[:n]
    vo, world = pad(vo), pad(world)
    gv = a.voice_lufs - meter.integrated_loudness(vo)
    vo *= 10 ** (gv / 20)
    mix = vo + world
    gm = a.target - meter.integrated_loudness(mix)
    mix *= 10 ** (gm / 20)
    tp = true_peak(mix)
    limited = False
    if tp > -1:
        tmp = a.out + '.pre.wav'
        sf.write(tmp, mix.astype('float32'), SR, subtype='FLOAT')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'alimiter=limit={10 ** (-1.3 / 20):.4f}:attack=5:release=60:level=false:asc=1',
                        '-ar', str(SR), '-c:a', 'pcm_f32le', a.out], check=True)
        os.remove(tmp)
        mix, _ = sf.read(a.out, dtype='float64', always_2d=True)
        limited = True
    else:
        sf.write(a.out, mix.astype('float32'), SR, subtype='FLOAT')
    I, tp2 = meter.integrated_loudness(mix), true_peak(mix)
    # stems at the SAME master gain (for qa_audio / qa_phone_mix)
    k = 10 ** (gm / 20)
    out = os.path.join(ROOT, 'out')
    def stem(name):
        p = os.path.join(stems_dir, name + '.wav')
        if not os.path.exists(p):
            print(f'WARNING: no stem {p} (run sound_premix.py with --stems {stems_dir}); the phone and audio checks will have nothing to check')
            return np.zeros((n, 2))
        x, _ = sf.read(p, dtype='float64', always_2d=True)
        return pad(x)
    fx = (stem('spot') + stem('reverb')) * k
    room = (stem('bed') + stem('walla')) * k
    for nm, x in (('vo', vo * k), ('fx', fx), ('room', room)):
        from scipy.signal import resample_poly   # qa_audio.py reads stems at 44.1 kHz
        sf.write(os.path.join(out, f'{a.prefix}_stem_{nm}.wav'), np.clip(resample_poly(x, 147, 160, axis=0), -1, 1).astype('float32'), 44100, subtype='PCM_16')
    P = json.load(open(a.plan, encoding='utf8'))
    ev = [[round(c['from'] / P['fps'], 3), c['slot']] for c in P['cues'] if c['kind'] == 'spot']
    merged = []                                   # one entry per instant (qa_audio needs strictly increasing times)
    for t, nm in sorted(ev):
        if merged and t - merged[-1][0] < 0.02:
            merged[-1][1] += '+' + nm
        else:
            merged.append([t, nm])
    ev = merged
    json.dump(ev, open(os.path.join(out, f'{a.prefix}_fx_list.json'), 'w'))
    print(f'voice gain {gv:+.1f} dB → {a.voice_lufs} LUFS; master gain {gm:+.1f} dB; {"limited; " if limited else ""}'
          f'final {I:.2f} LUFS integrated, true peak {tp2:.2f} dBTP → {a.out}')


if __name__ == '__main__':
    sys.exit(main())
