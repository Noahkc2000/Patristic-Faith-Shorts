"""PHONE-SPEAKER MIX CHECK — does the narration survive a phone speaker? (sound-design skill, 2026-12-18)

    python tools/qa_phone_mix.py FINAL.(wav|mp4) PREFIX [--words src/data/<name>_words.json] [--png out/x.png]

Most Shorts are heard on a phone's own speaker: almost nothing below ~250–300 Hz, a bump around 2–5 kHz, near-mono
(05_SOUND.md §7: Sound On Sound "Mixing for mobile", LandR, Audiokinetic). This tool runs the final mix and its stems
(out/<PREFIX>_stem_vo.wav = narration, _stem_fx.wav + _stem_room.wav = the world; written by tools/sound_mix_master.py or the
channel's mix scripts) through a PHONE MODEL — 4th-order high-pass at 280 Hz, +4 dB bell at 3.2 kHz, low-pass 12 kHz, mono sum
— and checks:
  1. VOICE OVER WORLD while speaking (phone-filtered RMS, 400 ms windows): median ≥ 15 dB PASS, 10–15 WARN, < 10 FAIL
     (Torcoli et al. 2019, JAES 67(12): ≥ 10 LU music, ≥ 15 LU ambience under commentary; non-experts want ~4 LU more).
  2. NO WORLD PEAK NEAR THE VOICE: the world's loudest 50 ms on the phone must stay ≥ 6 dB under the voice's typical level
     (95th percentile) — in pauses too (no jump-scares).
  3. EVERY WORD READABLE: per word, the voice's consonant PEAKS in the 1–4 kHz band (90th percentile of 20 ms frames) vs the
     world's mean level in that band during the word: worst word ≥ 12 dB PASS, 6–12 WARN, < 6 FAIL; the 5 worst words are listed (with --words).
  4. MONO: the final summed to mono loses ≤ 3 dB vs the stereo average (phase-cancelling stereo vanishes on one speaker).
  5. WHAT THE PHONE DELETES: share of the world's energy below 280 Hz (INFO; > 70 % = the bed disappears on phones — give it
     upper harmonics, the "missing fundamental", rather than more bass).
Exit 1 on any FAIL. --png draws the phone-filtered voice and world levels over time (look at it).
"""
import argparse, json, os, subprocess, sys
import numpy as np
from scipy import signal

SR = 44100
try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass


def dec(path, mono=True):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1' if mono else '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype='float32').astype(np.float64)
    return x if mono else x.reshape(-1, 2)


def phone(x):
    x = signal.sosfilt(signal.butter(4, 280, 'highpass', fs=SR, output='sos'), x)
    A, f0, q = 10 ** (4 / 40), 3200, 0.9
    w = 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * q)
    x = signal.lfilter([1 + al * A, -2 * np.cos(w), 1 - al * A], [1 + al / A, -2 * np.cos(w), 1 - al / A], x)
    return signal.sosfilt(signal.butter(2, 12000, 'lowpass', fs=SR, output='sos'), x)


def lev(x, win):
    """moving-average power in dB (centred), O(N) via a cumulative sum"""
    n = max(1, int(win * SR))
    c = np.cumsum(np.concatenate([[0.0], x ** 2]))
    m = (c[n:] - c[:-n]) / n
    m = np.concatenate([np.full(n // 2, m[0]), m, np.full(len(x) - len(m) - n // 2, m[-1])])
    return 10 * np.log10(m + 1e-12)


def band(x, lo, hi):
    return signal.sosfilt(signal.butter(4, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('final'); ap.add_argument('prefix')
    ap.add_argument('--words'); ap.add_argument('--png')
    ap.add_argument('--offset', type=float, default=0, help='seconds to add to word times (if the voice starts later)')
    ap.add_argument('--allow-silent-world', action='store_true', help='a voice-only video: do not fail on an empty world stem')
    a = ap.parse_args()
    out = 'out'
    vo = dec(f'{out}/{a.prefix}_stem_vo.wav')
    world = dec(f'{out}/{a.prefix}_stem_fx.wav')
    room = f'{out}/{a.prefix}_stem_room.wav'
    if os.path.exists(room):
        r = dec(room); n = min(len(world), len(r)); world = world[:n] + r[:n]
    n = min(len(vo), len(world)); vo, world = vo[:n], world[:n]
    # Ultra T30: a world stem with nothing in it is not a mix that survives a phone, it is a missing file. The first run of
    # this check on the foley example "passed" at 101 dB because the stems had never been written.
    if len(world) == 0 or 20 * np.log10(np.sqrt(np.mean(world ** 2)) + 1e-12) < -80:
        if '--allow-silent-world' not in sys.argv:
            print('PHONE MIX: FAIL  the world stems (out/%s_stem_fx.wav + _stem_room.wav) are silent or missing: nothing was checked.' % a.prefix)
            print('   Write them first: sound_premix.py ... --stems <folder of world.wav>/stems, then sound_mix_master.py. A voice-only video: --allow-silent-world')
            sys.exit(1)
    pv, pw = phone(vo), phone(world)
    ok, warn = True, False
    # 1
    kv, kw = lev(pv, 0.4), lev(pw, 0.4)          # the phone model already weights the spectrum like the speaker
    speaking = kv > kv.max() - 25
    d = (kv - kw)[speaking]
    med = float(np.median(d)); p10 = float(np.percentile(d, 10))
    s1 = 'PASS' if med >= 15 else 'WARN' if med >= 10 else 'FAIL'
    print(f'1. voice over world on a phone while speaking: median {med:.1f} dB, 10th percentile {p10:.1f} dB → {s1}')
    ok &= s1 != 'FAIL'; warn |= s1 == 'WARN'
    # 2
    v95 = float(np.percentile(lev(pv, 0.05)[speaking], 95))
    w50 = lev(pw, 0.05)
    i = int(np.argmax(w50)); gap = v95 - w50[i]
    s2 = 'PASS' if gap >= 6 else 'FAIL'
    print(f'2. loudest world moment on a phone: {w50[i]:.1f} dB at {i / SR:.2f} s = {gap:.1f} dB under the voice\'s typical level → {s2}')
    ok &= s2 == 'PASS'
    # 3
    if a.words:
        W = json.load(open(a.words, encoding='utf8'))
        W = W if isinstance(W, list) else W.get('words', [])
        bv, bw = band(pv, 1000, 4000), band(pw, 1000, 4000)
        res = []
        fr = int(0.02 * SR)
        for w in W:
            # ±60 ms: word timings from speech-to-text are often 50–100 ms off; a word must not be judged on the silence beside it
            s0, s1_ = max(0, int((w['start'] + a.offset - 0.06) * SR)), int((w['end'] + a.offset + 0.06) * SR)
            if s1_ > n or s1_ - s0 < SR * 0.04:
                continue
            # the word's consonant PEAKS (90th percentile of 20 ms frames) vs the world's mean level in the same band — a nasal
            # word like "him" has little 1–4 kHz energy on average, but its /h/ must still clear the background
            fv = bv[s0:s1_][: (s1_ - s0) // fr * fr].reshape(-1, fr)
            ev = float(np.percentile(10 * np.log10(np.mean(fv ** 2, axis=1) + 1e-12), 90)); ew = 10 * np.log10(np.mean(bw[s0:s1_] ** 2) + 1e-12)
            res.append((ev - ew, w['word'], w['start']))
        res.sort()
        if res:
            worst = res[0][0]
            s3 = 'PASS' if worst >= 12 else 'WARN' if worst >= 6 else 'FAIL'
            print(f'3. consonant band (1–4 kHz): consonant peaks of each word over the world ({len(res)} words): worst {worst:.1f} dB → {s3}; worst five: '
                  + ', '.join(f'"{w}" @{t:.2f}s {v:.1f} dB' for v, w, t in res[:5]))
            ok &= s3 != 'FAIL'; warn |= s3 == 'WARN'
    # 4
    st = dec(a.final, mono=False)
    stereo = 10 * np.log10(np.mean(st ** 2) + 1e-12); mono = 10 * np.log10(np.mean(st.mean(axis=1) ** 2) + 1e-12)
    loss = stereo - mono
    s4 = 'PASS' if loss <= 3 else 'FAIL'
    print(f'4. mono fold-down loses {loss:.1f} dB → {s4}')
    ok &= s4 == 'PASS'
    # 5
    lo = signal.sosfilt(signal.butter(4, 280, 'lowpass', fs=SR, output='sos'), world)
    lowsh = np.sum(lo ** 2) / (np.sum(world ** 2) + 1e-12)
    print(f'5. share of the world sound a phone deletes (below ~280 Hz): {100 * lowsh:.0f} %' + ('  ← WARN: the bed vanishes on phones' if lowsh > 0.7 else ''))
    if a.png:
        import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
        t = np.arange(n)[::441] / SR
        fig, ax = plt.subplots(figsize=(12, 3.4), dpi=110)
        ax.plot(t, lev(pv, 0.4)[::441], lw=1, label='voice (phone)', color='#222')
        ax.plot(t, lev(pw, 0.4)[::441], lw=1, label='world (phone)', color='#2A7AB8')
        ax.set_ylim(-90, -5); ax.set_xlabel('s'); ax.set_ylabel('dB (400 ms)'); ax.legend(loc='lower right'); ax.grid(alpha=0.3)
        ax.set_title(f'{a.prefix}: phone-speaker model — voice vs world')
        fig.tight_layout(); fig.savefig(a.png); print(f'   plot: {a.png}')
    print('PHONE MIX: ' + ('FAIL' if not ok else 'PASS with WARN' if warn else 'PASS'))
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main())
