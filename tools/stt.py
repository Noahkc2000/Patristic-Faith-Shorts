#!/usr/bin/env python3
"""Step 1 of the standard format: get exact word timings from a voiceover (ElevenLabs speech-to-text).
Usage: python3 tools/stt.py voice.mp3 src/data/NAME_words.json
Small fixes are applied so captions read correctly: "Saint" -> "St.", "church" -> "Church", "fathers" -> "Fathers"."""
import json, os, re, subprocess, sys
audio, out = sys.argv[1], sys.argv[2]
r = subprocess.run(['curl', '-s', '-m', '180', '-X', 'POST', 'https://api.elevenlabs.io/v1/speech-to-text',
                    '-H', 'xi-api-key: ' + os.environ.get('ELEVENLABS_API_KEY', 'proxy-injected'), '--form-string', 'model_id=scribe_v1',
                    '--form-string', 'timestamps_granularity=word', '--form-string', 'language_code=eng',
                    '-F', f'file=@{audio}'], capture_output=True, text=True)
d = json.loads(r.stdout)
if 'words' not in d:
    sys.exit(f'Speech-to-text failed: {r.stdout[:300]}')
words = []
for x in d['words']:
    if x.get('type') != 'word':
        continue
    t = x['text']
    t = re.sub(r'^Saint$', 'St.', t)
    t = re.sub(r'^church([,.]?)$', r'Church\1', t)
    t = re.sub(r'^fathers([,.]?)$', r'Fathers\1', t)
    words.append({'word': t, 'start': round(x['start'], 3), 'end': round(x['end'], 3)})
json.dump(words, open(out, 'w'), indent=1)
print(f'{len(words)} words, ends at {words[-1]["end"]:.2f}s -> {out}')
