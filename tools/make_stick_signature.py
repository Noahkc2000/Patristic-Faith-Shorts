"""Generate the Stickman channel's SOUND SIGNATURE with ElevenLabs Sound Effects (the same short sounds in every video
for the house devices: Decision stamp, ✓/✗ grades, Receipts, the Clock tick, rewind, label pop, loop whip, the silence
drop's stop). 3 candidates per sound go to ../afa-sfx-private/stickman_signature/candidates/ (private, never committed
here). Pick with tools/pick_stick_signature.py. The API key is injected by the network proxy."""
import json, pathlib, sys, urllib.request

OUT = pathlib.Path('../afa-sfx-private/stickman_signature/candidates')
SOUNDS = {
    'stamp': ('Office rubber stamp: one loud firm thump of a wooden-handled rubber stamp hitting paper on a desk, punchy foley, close mic', 1.2),
    'grade_good': ('Two bright marimba notes, a quick rising interval, clear and pleasant correct-answer chime, clean, no background', 1.2),
    'grade_bad': ('Two soft low marimba notes, a quick falling interval, gentle wrong-answer sound, clean, no background', 1.2),
    'receipt': ('A single sheet of paper slid quickly across a wooden desk and stopping, close, dry', 0.7),
    'tick': ('One single crisp mechanical wall clock tick, close up, dry, no tock, no reverb', 0.5),
    'rewind': ('A short fast cassette tape rewind sound, rising whirr, vintage, clean', 1.0),
    'label_pop': ('A tiny soft paper card flick pop, a sticker slapped onto a board, close, dry, subtle', 0.5),
    'whip': ('A quick soft air whoosh passing by, short, smooth, not aggressive', 0.6),
    'stop': ('Tape stop effect: a short music loop rapidly slowing down in pitch to a complete halt, vinyl power-down', 1.3),
}
only = [a for a in sys.argv[1:] if not a.startswith('--')] or list(SOUNDS)
for name in only:
    text, dur = SOUNDS[name]
    for k in range(3):
        f = OUT / f'{name}_{k + 1 + 3 * int("--v2" in sys.argv)}.mp3'
        if f.exists():
            continue
        body = json.dumps({'text': text, 'duration_seconds': dur, 'prompt_influence': 0.6}).encode()
        req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192', data=body,
                                     headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
        with urllib.request.urlopen(req, timeout=120) as r:
            f.write_bytes(r.read())
        print('ok', f.name, f.stat().st_size)
