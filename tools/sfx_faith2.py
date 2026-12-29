#!/usr/bin/env python3
"""The sound of "faith" ("Why Isn't Faith Alone Enough?"), from the plan in src/faith/faithSound.ts. Modelled on tools/sfx_sin.py.

    bash tools/prep_sfx_faith.sh                 # trims the real recordings (once)
    npx tsx tools/faith_sound_export.ts          # the plan -> src/data/faith2_sound.json
    python tools/sfx_faith.py                    # voice + world -> premix -> master, + the stems

NO MUSIC in this draft: the owner has not chosen the track.
Rules: the first sentence is the voice alone; a gate closes over everything but the voice and the room tone in the hard silence (the cut to
the last day until its light turns); what is seen is heard, never early; no deep hit, no riser; spots by their own `db` under the voice as
heard (4 dB lower when they land on a word), beds about 19 to 31 dB under and ducked a further 4 dB under every word; high-pass 130 Hz;
short fades on every clip; a room tone (the only synthetic sound) so it is never digital silence; the voice is public/audio/faith2.mp3
exactly as it is, from 0."""
import json, os, re, shutil, subprocess
import numpy as np, soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
CLIPS, OUT, SR = 'public/sfx_lib/faith', 'out/faith2/audio', 44100
PLAN = json.load(open('src/data/faith2_sound.json', encoding='utf8'))
WORDS = json.load(open('src/data/faith2_words.json', encoding='utf8'))
DUR, HOOK, HUSH = PLAN['dur'], PLAN['hookEnd'], PLAN['hush']; N = int(round(DUR * SR)); TT = np.arange(N) / SR
db = lambda d: 10 ** (np.asarray(d, float) / 20)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
HP = signal.butter(2, 130, 'highpass', fs=SR, output='sos')
line = lambda pts: np.interp(TT, [p[0] for p in pts], [p[1] for p in pts])


def decode(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)


def loudest(x, win=0.05):
    m = x.mean(1) ** 2; n = max(1, int(win * SR)); c = np.convolve(m, np.ones(n) / n, 'same'); return 10 * np.log10(c.max() + 1e-12)


def fades(n, fi, fo):
    e = np.ones(n); a, b = min(n, int(fi * SR)), min(n, int(fo * SR))
    if a: e[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    if b: e[n - b:] *= np.cos(np.linspace(0, np.pi / 2, b)) ** 2
    return e[:, None]


def clip(slot, n=1):
    x = decode(f'{CLIPS}/{slot}-{n}.wav'); return signal.sosfilt(HP, np.vstack([x, np.zeros((64, 2))]), axis=0)


def tone(x, lp, pan):
    if lp: x = signal.sosfilt(signal.butter(4, lp, 'lowpass', fs=SR, output='sos'), x, axis=0)
    if isinstance(pan, list): p = np.linspace(pan[0], pan[1], len(x)); x = x.mean(1)[:, None] * np.stack([1 - np.maximum(0, p), 1 + np.minimum(0, p)], 1)
    elif pan: x = x * np.array([1 - max(0, pan), 1 + min(0, pan)])
    return x


def put(buf, x, t0):
    i = int(round(t0 * SR)); x = x[-i:] if i < 0 else x; i = max(0, i); x = x[:N - i]; buf[i:i + len(x)] += x


def main():
    os.makedirs(f'{OUT}/stems', exist_ok=True)
    v = decode('public/audio/faith2.mp3'); voice = np.zeros((N, 2)); voice[:min(N, len(v))] = v[:N]
    on = np.zeros(N, bool)
    for w in WORDS: on[int(w['start'] * SR):int(w['end'] * SR)] = True
    V = rms(voice[on])
    duck = signal.sosfiltfilt(signal.butter(1, 6, 'lowpass', fs=SR, output='sos'), np.where(on, db(-4), 1.0))[:, None]
    # room for the consonants: 1 to 4 kHz steps back further while he speaks (held over the small gaps between words)
    near = np.zeros(N, bool)
    for w in WORDS: near[int(max(0, w['start'] - 0.12) * SR):int((w['end'] + 0.12) * SR)] = True
    dip = signal.sosfiltfilt(signal.butter(1, 5, 'lowpass', fs=SR, output='sos'), np.where(near, 1.0, 0.25))[:, None]
    BP = signal.butter(1, [900, 5200], 'bandpass', fs=SR, output='sos')
    clear = lambda x, k: x - k * dip * signal.sosfiltfilt(BP, x, axis=0)
    # ---- places
    beds = np.zeros((N, 2)); loops = {}
    for b in PLAN['beds']:
        xf, t0, t1 = b['xf'], b['from'], min(b['to'], DUR); end = t1 >= DUR - 0.01
        a = max(HOOK, t0) if t0 <= HOOK + 0.05 else t0 - xf / 2                       # nothing before the hook sentence is over
        need = int((t1 - a + (0 if end else xf / 2)) * SR); src = tone(clip(b['slot']), b.get('lp'), b.get('pan'))
        if b.get('hp'): src = signal.sosfilt(signal.butter(4, b['hp'], 'highpass', fs=SR, output='sos'), src, axis=0)
        src = src * db(V - b['db'] - rms(src)); k = int(0.5 * SR); start = b.get('start', loops.get(b['slot'], 0)); x = src[int(start * SR):]
        while len(x) < need:                                                          # loop with a half-second overlap
            f = np.linspace(0, np.pi / 2, k)[:, None]; x = np.vstack([x[:-k], x[-k:] * np.cos(f) + src[:k] * np.sin(f), src[k:]])
        loops[b['slot']] = (start + t1 - a) % 12
        x = x[:need] * fades(need, xf, 0.01 if end else xf)
        if b.get('shape'): x = x * db(np.interp(a + np.arange(need) / SR, [p[0] for p in b['shape']], [p[1] for p in b['shape']]))[:, None]
        put(beds, x, a)
    beds *= db(line(PLAN['bedShape']))[:, None]
    # ---- what is seen
    spots = np.zeros((N, 2)); fx, rows = [], []
    for c in PLAN['cues']:
        x = tone(clip(c['slot'], c.get('n', 1)), c.get('lp'), c.get('pan')); x = x[int(c.get('from', 0) * SR):][:int(c.get('dur', 9) * SR)]
        x = x * fades(len(x), c.get('fi', 0.012), c.get('fo', 0.03))
        if 'env' in c: x = x * np.interp(np.arange(len(x)) / SR, [e[0] for e in c['env']], [e[1] for e in c['env']])[:, None]
        # its level is set on what is HEARD: after the fades, the step back for the consonants and the duck; 4 dB lower when its loudest moment lands on a word
        i0 = max(0, int((c['t'] - 0.4) * SR)); i1 = min(N, i0 + len(x) + int(0.8 * SR)); y = np.zeros((N, 2)); put(y, x, c['t']); y = y[i0:i1]
        y = (y - 0.7 * dip[i0:i1] * signal.sosfiltfilt(BP, y, axis=0)) * duck[i0:i1]
        k = i0 + int(np.argmax(np.convolve(y.mean(1) ** 2, np.ones(2205), 'same'))); c['word'] = bool(on[max(0, k - 1100):k + 1100].mean() > 0.5)
        x = x * db(V - c['db'] - (4 if c['word'] else 0) - loudest(y))
        put(spots, x, c['t']); fx.append([round(c['t'], 3), c['id']]); rows.append(c)
    room = signal.sosfilt(signal.butter(1, [150, 900], 'bandpass', fs=SR, output='sos'), np.random.default_rng(7).standard_normal((N, 2)), axis=0)
    room *= db(-64 - rms(room)) * db(np.interp(TT, [0, HOOK, HOOK + 0.4], [-4, -4, 0]))[:, None]
    tail = np.ones(N); k = int(0.06 * SR); tail[-k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 2; tail = np.maximum(tail, 0.05)[:, None]
    # the two gates: nothing but voice and room tone in the first sentence and in the hard silence
    gate = np.interp(TT, [0, HOOK, HOOK + 0.02, HUSH[0], HUSH[0] + 0.04, HUSH[1], HUSH[1] + 0.03], [0, 0, 1, 1, 0, 0, 1])[:, None]
    beds, spots = clear(beds, 0.92) * duck * tail * gate + room, clear(spots, 0.7) * duck * tail * gate
    world = beds + spots; pre = voice + world
    for n, x in (('world', world), ('beds', beds), ('spots', spots), ('voice', voice)): sf.write(f'{OUT}/stems/{n}.wav', x, SR, subtype='FLOAT')
    assert np.abs(pre).max() < 1, 'premix clips'
    sf.write(f'{OUT}/faith2_premix.wav', pre, SR, subtype='PCM_16')
    keep = []                                                                         # two sounds of one event are one row for the audio check
    for t, i in sorted(fx):
        if not keep or t - keep[-1][0] >= 0.12: keep.append([t, i])
    json.dump(keep, open('out/faith2_fx_list.json', 'w'))
    # ---- the music: people-made, cut to the story (the plan and its reasons: src/faith/faithSound.ts, `score`)
    S = PLAN.get('score'); scored = bool(S) and all(os.path.exists(f"{S['dir']}/{S[k]}") for k in ('full', 'bare'))
    if scored:
        src = {k: decode(f"{S['dir']}/{S[k]}") for k in ('full', 'bare')}; m = np.zeros((N, 2))
        for g in S['segs']:
            n0, n1 = int(round(g['v0'] * SR)), min(N, int(round(g['v1'] * SR))); t0 = int(round(g['T0'] * SR)); x = src[g['mix']][t0:t0 + n1 - n0].copy()
            assert len(x) == n1 - n0, 'the track is too short for this piece'
            fi, fo = int(g['fi'] * SR), int(g['fo'] * SR)
            # neighbours on the same bars overlap by their fades (a cross-fade); a cut after silence starts at once
            x[:fi] *= np.sin(np.linspace(0, np.pi / 2, fi))[:, None] ** 2; x[-fo:] *= np.cos(np.linspace(0, np.pi / 2, fo))[:, None] ** 2
            m[n0:n1] += x
        m *= db(np.interp(TT, [p[0] for p in S['shape']], [p[1] for p in S['shape']]))[:, None] * gate
        sf.write(f'{OUT}/score_shaped.wav', m, SR, subtype='FLOAT')
        subprocess.run(['python', 'tools/add_score.py', f'{OUT}/faith2_premix.wav', 'public/audio/faith2.mp3', f'{OUT}/score_shaped.wav', f'{OUT}/faith2_mix.wav',
                        '--prefix', 'faith2', '--db', '-15', '--start-fade', '0.3', '--end-fade', '0.25', '--fast'], check=True)   # 5 dB over the house level: a soft piano under a voice that hardly pauses; measured 21 dB under the voice while he speaks (the floor is 16)
        print('MUSIC: "Intervention" by Scott Buckley (CC BY 4.0), ' + ', '.join(f"{g['v0']:.2f}-{g['v1']:.2f} {g['mix']} from {g['T0']:.2f}" for g in S['segs']))
    else:
        shutil.copy(f'{OUT}/faith2_premix.wav', f'{OUT}/faith2_mix.wav'); shutil.copy(f'{OUT}/faith2_premix.wav', 'out/faith2_stem_premix.wav')
        sf.write('out/faith2_stem_score.wav', np.zeros((N, 2)), SR, subtype='PCM_16')
        print('NO MUSIC: the two track files are not there, so the mix has no music (the score stem is silent)')
    # ---- master: two-pass linear loudness, 48 kHz, exactly DUR
    mix, mst = f'{OUT}/faith2_mix.wav', f'{OUT}/faith2_master.wav'; ln = 'loudnorm=I=-14:TP=-1.5:LRA=11'
    # the limiter-free headroom: peaks above what linear gain allows are eased first by a soft true-peak limiter on the mix
    def measure(pre_f):
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', mix, '-af', f'{pre_f}{ln}:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
        return json.loads(re.search(r'\{[^{}]*\}', r[r.rindex('{'):]).group(0))
    j = measure(''); gain = -14 - float(j['input_i']); over = float(j['input_tp']) + gain + 1.5; pf = ''
    if over > 0:                                                                      # linear gain alone would pass -1.5 dBTP: catch only those peaks
        lim = db(-2.2 - gain); pf = f'aresample=192000,alimiter=limit={float(lim):.5f}:attack=3:release=60:level=0:latency=1,aresample=48000,'; j = measure(pf)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-y', '-i', mix, '-af', f"{pf}{ln}:linear=true:print_format=summary:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']},aresample=48000,apad,atrim=end_sample={int(DUR * 48000)}",
                    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s24le', mst], check=True, capture_output=True, text=True).stderr
    print('loudnorm:', re.search(r'Normalization Type:\s*(\w+)', r).group(1))
    # ---- the stems at the master's own level, where the checks look for them
    a, _ = sf.read(mst); b = decode(mix); g = db(rms(a) - rms(b)); sc = decode('out/faith2_stem_score.wav')[:N]
    for n, x in (('vo', voice), ('fx', world), ('room', sc)): sf.write(f'out/faith2_stem_{n}.wav', np.clip(x * g, -1, 1), SR, subtype='PCM_16')
    print(f'voice speech level {V:.1f} dBFS; peaks over by {over:.1f} dB before the limiter; master gain {20 * np.log10(g):+.1f} dB; {len(keep)} events')
    # ---- the numbers the rules ask for, read back from the finished files
    def span(x, t0, t1): return x[int(t0 * SR):int(t1 * SR)]
    def share(x, f): X = np.abs(np.fft.rfft(x.mean(1))) ** 2; return 100 * X[np.fft.rfftfreq(len(x), 1 / SR) < f].sum() / (X.sum() + 1e-20)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', mst, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; r = r[r.rindex('Summary:'):]
    M, mw, rm = decode(mst)[:N], world * g, room * g
    print('MASTER: I', re.search(r'I:\s*(\S+) LUFS', r).group(1), 'LUFS; true peak', re.search(r'Peak:\s*(\S+) dBFS', r).group(1), f'dBTP; length {len(sf.read(mst)[0]) / 48000:.3f} s')
    print(f'under 100 Hz: {share(M, 100):.2f} % of the master, {share(world, 100):.2f} % of the world (voice alone {share(voice, 100):.2f} %)')
    print(f'first sentence 0 to {HOOK:.2f} s: world minus room tone, largest sample {np.abs(span(world - room, 0, HOOK)).max():.1e}; room tone {rms(span(rm, 0, HOOK)):.1f} dBFS in the master')
    h0, h1 = HUSH[0] + 0.05, HUSH[1] - 0.01
    print(f'hard silence {h0:.2f} to {h1:.2f} s: world minus room tone, largest sample {np.abs(span(world - room, h0, h1)).max():.1e}; room tone {rms(span(rm, h0, h1)):.1f} dBFS; world the second before {rms(span(mw, HUSH[0] - 1, HUSH[0])):.1f}, the second after {rms(span(mw, HUSH[1] + 0.3, HUSH[1] + 1.3)):.1f} dBFS')
    print('level under the voice, each sound at its loudest 50 ms (with the ducking):')
    for c in rows:
        x = span(spots, c['t'], c['t'] + c.get('dur', 1)); print(f"   {c['t']:7.2f} {c['id']:<12} {V - loudest(x):5.1f} dB  {'on a word' if c['word'] else 'in a gap'}")
    print('places, average under the voice, every 5 s:', ' '.join(f'{V - rms(span(beds, t, t + 5)):.0f}' for t in range(0, int(DUR), 5)))
    print('NOBODY HAS LISTENED: every number above is a measurement.')


if __name__ == '__main__':
    main()
