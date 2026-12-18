#!/usr/bin/env python3
"""Custom sound effects for the Goliath video (ElevenLabs sound generation) -> public/sfx_lib/goliath/ (git-ignored).
Christian channel rule: real small sounds of visible actions; no sub-bass hits, no trailer booms.
  ELEVENLABS_API_KEY=... python3 tools/make_goliath_sfx.py"""
import json, os, urllib.request
from pathlib import Path
OUT = Path(__file__).resolve().parents[1] / 'public/sfx_lib/goliath'; OUT.mkdir(parents=True, exist_ok=True)
SOUNDS = {
    'bronze_step': ('one heavy footstep on dry earth with bronze scale armor clinking, close, outdoors', 1.0),
    'spear_plant': ('a heavy wooden spear butt planted hard into dry dirt, dull thud, bronze armor rattles once', 1.0),
    'stone_whiz': ('a small stone whizzing fast past the camera, short sharp air whistle', 0.7),
    'rewind': ('a quick soft reverse whoosh, like time rewinding, subtle', 0.6),
    'army_murmur': ('a large crowd of ancient soldiers murmuring uneasily on a hillside, wind, distant', 5.0),
    'brook': ('a gentle shallow brook trickling over pebbles, outdoors, calm', 5.0),
    'pebble': ('one smooth river pebble dropped into a leather pouch, small soft clack', 0.5),
    'sling_whirl': ('a leather sling whirling fast overhead, rhythmic whooshing loops', 2.5),
    'stone_hit': ('a stone striking a man with a dull knock, short, no scream', 0.5),
    'giant_fall': ('a huge man in bronze scale armor falling face down onto dry ground, crash of metal armor and dust', 1.6),
    'helmet_off': ('a bronze helmet lifted off a head and set down on the ground, soft metal clank', 1.0),
    'valley_wind': ('open dry valley wind, a few distant birds, daytime, calm', 6.0),
    'cloth': ('a wool tunic rustling as a young man turns quickly', 0.6),
}
key = os.environ['ELEVENLABS_API_KEY']
for name, (text, dur) in SOUNDS.items():
    f = OUT / f'{name}.mp3'
    if f.exists():
        continue
    body = json.dumps({'text': text, 'duration_seconds': dur, 'prompt_influence': 0.6}).encode()
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192', data=body,
                                 headers={'Content-Type': 'application/json', 'xi-api-key': key})
    with urllib.request.urlopen(req, timeout=120) as r:
        f.write_bytes(r.read())
    print('ok', f.name, f.stat().st_size)
