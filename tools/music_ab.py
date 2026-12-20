#!/usr/bin/env python3
"""Lay several scores under ONE finished video at equal loudness, so the owner compares the music and nothing else.

  python tools/music_ab.py --video out/daniel80/parts/video.mp4 --premix out/daniel80/premix.wav \
      --voice public/daniel80/voice.mp3 --prefix daniel80 --out out/daniel80/music_test \
      A_ancient=public/sfx_lib/scores/daniel80_score_v2.mp3  B_piano=public/sfx_lib/scores/...mp3  ...

For every NAME=score it runs tools/add_score.py (the channel's own level rules), masters with two-pass loudnorm to
-14 LUFS / -1.5 dBTP, and writes <out>/<prefix>_<NAME>.mp4 (the same picture every time) and <NAME>_music_only.mp3
(the first 30 s of the score alone). `--none` also writes <prefix>_0_no_music.mp4 (voice + world sound only) as the
baseline. Prints the measured loudness of each so "louder sounds better" cannot decide the choice.
"""
import argparse, json, re, subprocess, sys
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('--video', required=True); ap.add_argument('--premix', required=True); ap.add_argument('--voice', required=True)
ap.add_argument('--prefix', required=True); ap.add_argument('--out', required=True); ap.add_argument('--none', action='store_true')
ap.add_argument('scores', nargs='*')
a = ap.parse_args()
out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
run = lambda c: subprocess.run(c, capture_output=True, text=True, encoding='utf-8', errors='replace')


def measure(wav):
    r = run(['ffmpeg', '-hide_banner', '-i', str(wav), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'])
    return json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S).group(0))


def master(mix, name):
    m = measure(mix)
    wav = out / f'_{name}.wav'
    af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    run(['ffmpeg', '-v', 'error', '-y', '-i', str(mix), '-af', af, '-ar', '48000', str(wav)])
    mp4 = out / f'{a.prefix}_{name}.mp4'
    r = run(['ffmpeg', '-v', 'error', '-y', '-i', a.video, '-i', str(wav), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', str(mp4)])
    if r.returncode: sys.exit(r.stderr[-400:])
    f = measure(wav); wav.unlink()
    print(f'{name:22s} {f["input_i"]:>6} LUFS  TP {f["input_tp"]:>5}  -> {mp4}')


if a.none: master(Path(a.premix), '0_no_music')
for s in a.scores:
    name, score = s.split('=', 1)
    mix = out / f'_{name}_mix.wav'
    r = run([sys.executable, 'tools/add_score.py', a.premix, a.voice, score, str(mix), '--prefix', a.prefix])
    if r.returncode: sys.exit(f'add_score failed for {name}: {r.stderr[-400:]}')
    master(mix, name); mix.unlink()
    run(['ffmpeg', '-v', 'error', '-y', '-t', '30', '-i', score, '-af', 'loudnorm=I=-18:TP=-2', '-b:a', '192k', str(out / f'{name}_music_only.mp3')])
