#!/usr/bin/env python3
"""The sound of "baptism" ("Jesus Had No Sins. So Why Was He Baptized?"), from the plan in src/baptism/baptismSound.ts.

    bash tools/prep_sfx_baptism.sh                 # trims the real recordings (once)
    npx tsx tools/baptism_sound_export.ts          # the plan -> src/data/baptism_sound.json
    python tools/sfx_baptism.py                    # voice + world -> premix, + score -> mix -> master, + the stems the checks read

Rules: under the hook sentence only the narrator and the poured water; what is seen is heard, never early; no deep hit, no riser;
spots by their own `db` under the voice, beds about 21 to 30 dB under and ducked a further 4 dB under every word (spots 4 dB too when
they land on a word); high-pass 130 Hz; 12 ms fades or longer on every clip; a room tone (the only synthetic sound) so it is never
digital silence; the voice is public/audio/baptism.mp3 exactly as it is, from 0."""
import json, os, re, shutil, subprocess
import numpy as np, soundfile as sf
from scipy import signal

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
CLIPS, OUT, SR = 'public/sfx_lib/baptism', 'out/baptism/audio', 44100
PLAN = json.load(open('src/data/baptism_sound.json', encoding='utf8'))
WORDS = json.load(open('src/data/baptism_words.json', encoding='utf8'))
DUR, HOOK = PLAN['dur'], PLAN['hookEnd']; N = int(round(DUR * SR)); TT = np.arange(N) / SR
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
    if pan: x = x * np.array([1 - max(0, pan), 1 + min(0, pan)])
    return x


def put(buf, x, t0):
    i = int(round(t0 * SR)); x = x[-i:] if i < 0 else x; i = max(0, i); x = x[:N - i]; buf[i:i + len(x)] += x


def main():
    os.makedirs(f'{OUT}/stems', exist_ok=True)
    v = decode('public/audio/baptism.mp3'); voice = np.zeros((N, 2)); voice[:min(N, len(v))] = v[:N]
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
        src = src * db(V - b['db'] - rms(src)); k = int(0.5 * SR); start = loops.get(b['slot'], 0); x = src[int(start * SR):]
        while len(x) < need:                                                          # loop with a half-second overlap
            f = np.linspace(0, np.pi / 2, k)[:, None]; x = np.vstack([x[:-k], x[-k:] * np.cos(f) + src[:k] * np.sin(f), src[k:]])
        loops[b['slot']] = (start + t1 - a) % 12
        put(beds, x[:need] * fades(need, xf, 0.01 if end else xf), a)
    beds *= db(line(PLAN['bedShape']))[:, None]
    # ---- what is seen
    spots = np.zeros((N, 2)); fx, rows = [], []
    for c in PLAN['cues']:
        x = tone(clip(c['slot'], c.get('n', 1)), c.get('lp'), c.get('pan')); x = x[:int(c.get('dur', 9) * SR)]
        x = x * db(V - c['db'] - loudest(x))
        if 'env' in c: x = x * np.interp(np.arange(len(x)) / SR, [e[0] for e in c['env']], [e[1] for e in c['env']])[:, None]
        put(spots, x * fades(len(x), c.get('fi', 0.012), c.get('fo', 0.03)), c['t']); fx.append([round(c['t'], 3), c['id']]); rows.append(c)
    room = signal.sosfilt(signal.butter(1, [150, 900], 'bandpass', fs=SR, output='sos'), np.random.default_rng(7).standard_normal((N, 2)), axis=0)
    room *= db(-64 - rms(room)) * db(np.interp(TT, [0, HOOK, HOOK + 0.4], [-4, -4, 0]))[:, None]
    tail = np.ones(N); k = int(0.25 * SR); tail[-k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 2; tail = np.maximum(tail, 0.05)[:, None]
    beds, spots = clear(beds, 0.92) * duck * tail + room, clear(spots, 0.7) * duck * tail
    world = beds + spots; pre = voice + world
    for n, x in (('world', world), ('beds', beds), ('spots', spots), ('voice', voice)): sf.write(f'{OUT}/stems/{n}.wav', x, SR, subtype='FLOAT')
    assert np.abs(pre).max() < 1, 'premix clips'
    sf.write(f'{OUT}/baptism_premix.wav', pre, SR, subtype='PCM_16')
    keep = []                                                                         # two sounds of one event are one row for the audio check
    for t, i in sorted(fx):
        if not keep or t - keep[-1][0] >= 0.12: keep.append([t, i])
    json.dump(keep, open('out/baptism_fx_list.json', 'w'))
    # ---- the score, laid so that its phrase lands on "opens", with its slow gain ride
    s = PLAN['score']; off = s['onset'] - s['lands']; m = decode(s['file'])[int(off * SR):][:N]; assert len(m) == N
    sf.write(f'{OUT}/score_shaped.wav', m * db(line(s['shape']))[:, None], SR, subtype='FLOAT')
    subprocess.run(['python', 'tools/add_score.py', f'{OUT}/baptism_premix.wav', 'public/audio/baptism.mp3', f'{OUT}/score_shaped.wav', f'{OUT}/baptism_mix_score.wav',
                    '--prefix', 'baptism', '--start-fade', '0.3', '--end-fade', '0.25', '--fast'], check=True)
    # ---- master: two-pass linear loudness, 48 kHz, exactly DUR
    mix, mst = f'{OUT}/baptism_mix_score.wav', f'{OUT}/baptism_master.wav'; ln = 'loudnorm=I=-14:TP=-1.5:LRA=11'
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
    a, _ = sf.read(mst); b = decode(mix); g = db(rms(a) - rms(b)); sc = decode('out/baptism_stem_score.wav')[:N]
    for n, x in (('vo', voice), ('fx', world), ('room', sc)): sf.write(f'out/baptism_stem_{n}.wav', np.clip(x * g, -1, 1), SR, subtype='PCM_16')
    print(f'voice speech level {V:.1f} dBFS; score file starts at {off:.2f} s; peaks over by {over:.1f} dB before the limiter; master gain {20 * np.log10(g):+.1f} dB; {len(keep)} events')


if __name__ == '__main__':
    main()
