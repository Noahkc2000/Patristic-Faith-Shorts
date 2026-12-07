"""Generate the one-off sound effects for the Stickman video "The War Over One Pig" (PigVideo) with ElevenLabs Sound
Effects — only sounds the FilmCow/pro libraries lack. Output: assets/sfx/pig/<name>.mp3 (git-ignored, never committed).
The API key is injected by the network proxy. Run from the repo root; existing files are skipped."""
import json, pathlib, urllib.request

OUT = pathlib.Path('assets/sfx/pig')
OUT.mkdir(parents=True, exist_ok=True)
SOUNDS = {
    'pig_grunt': ('A contented farm pig grunting and snuffling while rooting in soft soil, close, natural, no squeal', 2.2),
    'pig_snort': ('One short curious pig snort, close, natural farm recording, no squeal', 0.8),
    'musket': ('A single 1850s muzzle-loading rifle shot fired outdoors in a meadow: one sharp crack and a soft echo over water, no ricochet', 1.6),
    'cannon_wheels': ('A heavy wooden-wheeled field cannon rolled across grass: creaking wheels, iron axle, a soldier pushing, outdoors', 2.4),
    'cup_clink': ('Two tin camp cups clinking together in a toast outdoors, one short bright metallic clink', 0.7),
    'quill': ('A quill pen scratching a quick signature on thick paper, close, dry room', 1.2),
    'ship_creak': ('Wooden sailing warship timbers creaking and rigging groaning gently at sea, low waves against the hull', 3.0),
    'coins_pan': ('A stack of gold coins poured onto a brass balance scale pan, ringing clinks, the pan drops', 1.2),
    'coin_one': ('A single gold coin dropping onto a brass scale pan, one ringing clink', 0.6),
    'bird_land': ('A small songbird flutters its wings, lands and chirps twice, close, quiet outdoor meadow', 1.4),
    'drum_march': ('A single 19th-century military snare drum playing a light marching cadence outdoors, distant, no other instruments', 2.4),
    'oars_beach': ('Wooden oars splashing in calm water and a rowboat hull scraping onto a pebble beach', 2.2),
    'cheer_small': ('A small group of soldiers at an outdoor 1800s party laughing and cheering briefly, friendly, no music', 2.0),
}
for name, (text, dur) in SOUNDS.items():
    f = OUT / f'{name}.mp3'
    if f.exists():
        continue
    body = json.dumps({'text': text, 'duration_seconds': dur, 'prompt_influence': 0.6}).encode()
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192', data=body,
                                 headers={'Content-Type': 'application/json', 'xi-api-key': 'proxy-injected'})
    with urllib.request.urlopen(req, timeout=120) as r:
        f.write_bytes(r.read())
    print('ok', f.name, f.stat().st_size)
