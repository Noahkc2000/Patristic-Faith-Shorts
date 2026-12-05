#!/usr/bin/env python3
"""Music-bed comparison: the same stretch of a voiceover with no music and with each candidate bed mixed VERY quietly
(owner 2026-12-01: earlier music was "too intense / too loud"; 2026-12-05: test ElevenLabs beds).
Music processing: high-pass 150 Hz (no low drone — the moral v1 82 Hz drone was a complaint), low-pass 8 kHz, 1.5 s fades,
level = MUSIC_DB under the voice's speech level, ducked a further 4 dB while the voice speaks. Each version is mastered the
same way (two-pass loudnorm -14 LUFS / TP -1.5) and labelled on screen; all versions are joined into one video.
Usage: python3 tools/music_test.py VOICE START END OUT.mp4 "Label=bed.mp3[@dB]" ...   (a label with no '=' = no music;
       @dB overrides MUSIC_DB for that version, e.g. "LOUDER=ison.mp3@-17")
       MUSIC_DB=-24 by default."""
import json, os, subprocess, sys, tempfile
import numpy as np
from scipy.signal import butter, lfilter

SR = 48000
voice, t0, t1, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
versions = sys.argv[5:]
MUSIC_DB = float(os.environ.get('MUSIC_DB', -24))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
dbf = lambda d: 10 ** (d / 20)


def load(p, start, dur):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', str(start), '-t', str(dur), '-i', p, '-ac', '1', '-ar', str(SR),
                          '-f', 'f32le', '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def filt(x, kind, f):
    b, a = butter(2, f / (SR / 2), kind)
    return lfilter(b, a, x)


dur = t1 - t0
vo = load(voice, t0, dur)
N = len(vo)
w = int(0.05 * SR)
vr = np.sqrt(np.convolve(vo ** 2, np.ones(w) / w, 'same'))
speaking = vr > 0.08 * vr.max()
vo_speech_rms = np.sqrt(np.mean(vo[speaking] ** 2))
sm = np.convolve(speaking.astype(float), np.ones(int(0.25 * SR)) / (0.25 * SR), 'same')
duck = lfilter([0.0005], [1, -0.9995], 1 - (1 - dbf(-4)) * np.clip(sm * 3, 0, 1))
fade = np.ones(N)
fade[-int(1.5 * SR):] = np.linspace(1, 0, int(1.5 * SR))
tmp = tempfile.mkdtemp()
parts = []
for i, v in enumerate(versions):
    label, bed = (v.split('=', 1) + [None])[:2]
    level = MUSIC_DB
    if bed and '@' in bed:
        bed, level = bed.rsplit('@', 1)
        level = float(level)
    mix = vo.copy()
    if bed:
        m = load(bed, float(os.environ.get('MUSIC_OFFSET', 3.0)), dur)   # default: skip the track's fade-in; 0 for scores timed to the VO
        m = np.resize(m, N)
        m = filt(filt(filt(m, 'high', 150), 'high', 150), 'low', 8000)
        m *= vo_speech_rms / (np.sqrt(np.mean(m ** 2)) + 1e-9) * dbf(level)
        ramp = np.minimum(1, np.arange(N) / (1.5 * SR))
        mix = mix + m * duck * ramp
    mix *= fade
    wav = f'{tmp}/v{i}.wav'
    pcm = (np.clip(mix / max(1e-9, np.max(np.abs(mix))) * 0.5, -1, 1) * 32767).astype(np.int16)
    import wave
    with wave.open(wav, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(pcm.tobytes())
    p1 = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                        capture_output=True, text=True).stderr
    mm = json.loads(p1[p1.rindex('{'):p1.rindex('}') + 1])
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={mm['input_i']}:measured_TP={mm['input_tp']}:measured_LRA={mm['input_lra']}"
          f":measured_thresh={mm['input_thresh']}:offset={mm['target_offset']}:linear=true,aresample=48000")
    txt = label.replace(':', r'\:')
    seg = f'{tmp}/p{i}.mp4'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'lavfi', '-i', f'color=c=0x1E140C:s=1080x1920:r=30:d={dur}', '-i', wav,
                    '-vf', f"drawtext=fontfile={FONT}:text='{txt}':fontcolor=0xE6C65C:fontsize=78:x=(w-text_w)/2:y=760,"
                           f"drawtext=fontfile={FONT}:text='{i + 1} of {len(versions)}':fontcolor=white:fontsize=46:x=(w-text_w)/2:y=880",
                    '-af', af, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-shortest', seg], check=True)
    parts.append(seg)
    print(f'{label}: done')
lst = f'{tmp}/list.txt'
open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', out], check=True)
print('Wrote', out)
