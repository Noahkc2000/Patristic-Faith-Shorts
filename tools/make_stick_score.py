#!/usr/bin/env python3
"""STICKMAN channel — compose a QUIET story score for one video with ElevenLabs Music (owner, 2026-12-07: "try one version
with a quiet score"). It is NOT the Christian channel's piano+strings score: the house style here is "Calm Voice, Loud
Picture" (deadpan thriller / dark comedy), so the bed is a soft, curious, slightly mischievous underscore with a light
ticking pulse (the Clock), muted pizzicato and felt piano, a darker turn at the twist, and an UNRESOLVED end that loops.

  python3 tools/make_stick_score.py stick_<name> [--twist "phrase"] [--drop "phrase"] [--mood curious|tense|warm] [--variants 2]

Reads src/data/<name>_words.json for the length; --twist = phrase where the colour turns darker/tighter; --drop = phrase
where the music must be completely silent for ~1.2 s (the "silence drop"; master_stick.sh also hard-mutes the score there
with SCORE_MUTE). Writes public/sfx_lib/scores/<name>_score_v<N>.mp3 (git-ignored). Then master the A/B pair:
  tools/master_stick.sh render.mp4 voice.mp3 fx.wav final_noscore.mp4
  SCORE=public/sfx_lib/scores/<name>_score_v1.mp3 SCORE_MUTE="31.2-32.6" tools/master_stick.sh render.mp4 voice.mp3 fx.wav final_score.mp4
The score sits ~22 dB under the voice (quieter than RicksClips-style beds, so the voice and the effects stay in front).
"""
import argparse
import json
import math
import subprocess
import sys
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('name')
ap.add_argument('--twist', help='phrase where the score turns (default ~60 %%)')
ap.add_argument('--drop', help='phrase where the score falls silent for ~1.2 s')
ap.add_argument('--mood', default='curious', choices=['curious', 'tense', 'warm'])
ap.add_argument('--variants', type=int, default=2)
ap.add_argument('--after', help='custom colour for the part after the twist (e.g. a comic release instead of darker)')
ap.add_argument('--first', type=int, default=1, help='number of the first variant file (keeps earlier variants)')
a = ap.parse_args()

W = json.load(open(f'src/data/{a.name}_words.json'))
end = W[-1]['end']
length = min(300.0, max(10.0, math.ceil(end + 1.0)))
nrm = lambda s: ''.join(c for c in s.lower() if c.isalnum())


def find(phrase):
    toks = [nrm(t) for t in phrase.split()]
    for i in range(len(W) - len(toks) + 1):
        if all(nrm(W[i + k]['word']) == t for k, t in enumerate(toks)):
            return W[i]['start']
    sys.exit(f'phrase not found: {phrase}')


twist = find(a.twist) if a.twist else 0.6 * end
drop = find(a.drop) if a.drop else None
colour = {
    'curious': ('quietly curious and a little mischievous', 'a dry, deadpan groove that keeps moving',
                'darker and tighter, low strings and a held cello note'),
    'tense': ('hushed and uneasy', 'a tightening pulse, low muted strings', 'a restrained, nervous peak'),
    'warm': ('gentle and curious', 'warm and steady, soft felt piano', 'a small heartfelt lift'),
}[a.mood]
parts = [f"Quiet minimalist underscore for a {length:.0f}-second narrated true-story short, sitting far under a calm narrator. "
         f"Instruments: soft muted pizzicato strings, felt piano, a very light ticking clock-like pulse (woodblock or muted "
         f"hi-hat), a soft round bass. 0-{twist:.0f} s: {colour[0]}, {colour[1]}. "]
if drop is not None:
    parts.append(f"At {drop:.1f} s the music stops completely for about one second of total silence, then resumes quietly. ")
parts.append(f"{twist:.0f}-{length:.0f} s: {a.after or colour[2]}, still moving forward, UNRESOLVED: no final cadence, no slowing down, "
             "no fade-out, the last bar stops mid-phrase in the same key and texture as the opening so it loops back to the "
             "start. Sparse, understated, no vocals, no drums kit, no risers, no trailer hits, no big swells.")
prompt = ''.join(parts)
print(prompt)
out = Path('public/sfx_lib/scores')
out.mkdir(parents=True, exist_ok=True)
for v in range(a.first, a.first + a.variants):
    f = out / f'{a.name}_score_v{v}.mp3'
    r = subprocess.run(['curl', '-sS', '--max-time', '400', '-X', 'POST',
                        'https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192',
                        '-H', 'xi-api-key: proxy-injected', '-H', 'Content-Type: application/json',
                        '-d', json.dumps({'prompt': prompt, 'music_length_ms': int(length * 1000), 'force_instrumental': True}),
                        '-o', str(f), '-w', '%{http_code}'], capture_output=True, text=True)
    print(f'{f}: HTTP {r.stdout}')
    if r.stdout != '200':
        print(f.read_text()[:300])
        sys.exit(1)
print('Next: SCORE=<file> SCORE_MUTE="a-b" tools/master_stick.sh render.mp4 voice.mp3 fx.wav final_score.mp4')
