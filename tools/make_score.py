#!/usr/bin/env python3
"""Compose the video's STORY SCORE with ElevenLabs Music (owner's standard from 2026-12-05: "number 2" of the manger music
test — a soft piano + strings cinematic score that follows the narration: curious hook → building wonder → a soft swell on
the key line → (default) an UNRESOLVED, still-moving last section so the ending can't be heard coming). One score per video, timed to that video's voiceover.
  python3 tools/make_score.py NAME [--peak "holding every star"] [--mood "wonder"] [--variants 2]
Reads src/data/NAME_words.json for the length and (with --peak) where the swell lands. Writes public/sfx_lib/scores/
NAME_score_v1.mp3 … (git-ignored: keep the chosen one in the private repo afa-sfx-private/music/ too).
--mood swaps the emotional colour (wonder / tension / sorrow / triumph / peace) while keeping the same instruments and arc.
Reference track the owner chose: afa-sfx-private/music/manger_score_piano_strings_30s.mp3."""
import argparse, json, math, os, subprocess, sys
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('name')
ap.add_argument('--peak', help='phrase where the soft swell should land (default: about 70%% through)')
ap.add_argument('--mood', default='wonder', choices=['wonder', 'tension', 'sorrow', 'triumph', 'peace'])
ap.add_argument('--variants', type=int, default=2)
ap.add_argument('--ending', default='open', choices=['open', 'resolve'],
                help='open (default, owner 2026-12-05): no final cadence, no slowing, no fade — ends mid-phrase so the viewer '
                     "can't hear the end coming and the loop is seamless; resolve = the old tender resolution")
ap.add_argument('--prompt-file', help='opt-in: use this hand-written prompt (a per-video palette, e.g. a non-generic ensemble) '
                'instead of the built-in piano + strings template; length still comes from the words file')
ap.add_argument('--length', type=float, help='opt-in: score length in s (e.g. a few s longer than the video, so the model\'s own tail-off falls AFTER the cut)')
ap.add_argument('--out-tag', default='score', help='file name part: public/sfx_lib/scores/<name>_<tag>_v<N>.mp3')
a = ap.parse_args()

W = json.load(open(f'src/data/{a.name}_words.json'))
end = W[-1]['end']
length = min(300.0, max(10.0, math.ceil(end + 1.5)))
nrm = lambda s: ''.join(c for c in s.lower() if c.isalnum())
peak = 0.7 * end
if a.peak:
    toks = [nrm(t) for t in a.peak.split()]
    for i in range(len(W) - len(toks) + 1):
        if all(nrm(W[i + k]['word']) == t for k, t in enumerate(toks)):
            peak = W[i]['start']; break
    else:
        sys.exit(f'--peak phrase not found: {a.peak}')
if a.length:
    length = a.length
hook = min(7.0, 0.25 * end)
swell0, swell1 = max(hook + 3, peak - 3), min(length - 4, peak + 3)
colour = {
    'wonder': ('mysterious and curious, like a question', 'slowly building wonder', 'a soft swell into awe and vastness', 'tender and intimate'),
    'tension': ('uneasy and hushed, a quiet unresolved pulse', 'growing tension, low strings tightening', 'a restrained dramatic swell', 'sober, quiet resolution'),
    'sorrow': ('fragile and sad, sparse piano', 'aching, slowly deepening', 'a heartfelt swell of grief', 'gentle, consoling'),
    'triumph': ('hopeful anticipation', 'rising confidence and warmth', 'a bright, glowing swell of joy', 'peaceful, radiant'),
    'peace': ('calm and gentle', 'warm and steady', 'a soft glowing lift', 'restful'),
}[a.mood]
prompt = (f"Cinematic storytelling underscore for a {length:.0f}-second narrated short. "
          f"0-{hook:.0f} s: {colour[0]}, soft high piano notes over a hushed string pad, a quiet pulse. "
          f"{hook:.0f}-{swell0:.0f} s: {colour[1]}, warm cellos enter, gentle rising motion. "
          f"{swell0:.0f}-{swell1:.0f} s: {colour[2]} with full warm strings, no drums. " +
          (f"{swell1:.0f}-{length:.0f} s: {colour[3]} resolution, solo piano with soft strings, settling. " if a.ending == 'resolve' else
           f"{swell1:.0f}-{length:.0f} s: still moving forward with the same energy and pulse, {colour[3]} but UNRESOLVED: "
           "no final cadence, no slowing down, no fade-out, no ending feeling at all; the last bar stops mid-phrase on a "
           "suspended chord, in the same key and texture as the opening so it can loop seamlessly back to the start. ") +
          "Emotional but restrained, no vocals, no heavy percussion, no epic trailer hits, background under a narrator.")
if a.prompt_file:
    prompt = Path(a.prompt_file).read_text(encoding='utf-8').strip().replace('{length}', f'{length:.0f}')
print(prompt)
out = Path('public/sfx_lib/scores'); out.mkdir(parents=True, exist_ok=True)
for v in range(1, a.variants + 1):
    f = out / f'{a.name}_{a.out_tag}_v{v}.mp3'
    body = out / f'{a.name}_{a.out_tag}_body.json'   # body from a file: Windows mangles long JSON on the command line
    body.write_text(json.dumps({'prompt': prompt, 'music_length_ms': int(length * 1000), 'force_instrumental': True}), encoding='utf-8')
    r = subprocess.run(['curl', '-sS', '--max-time', '400', '-X', 'POST',
                        'https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192',
                        '-H', f"xi-api-key: {os.environ.get('ELEVENLABS_API_KEY') or 'proxy-injected'}",  # PC: real key from env; cloud: proxy
                        '-H', 'Content-Type: application/json',  # (2026-12-16: this header had slipped into the comment above)
                        '--data-binary', '@' + str(body),
                        '-o', str(f), '-w', '%{http_code}'], capture_output=True, text=True)
    print(f'{f}: HTTP {r.stdout}')
    if r.stdout != '200':
        print(f.read_text()[:300]); sys.exit(1)
print('Next: python3 tools/add_score.py <premaster_mix.wav> <voice.mp3> <score.mp3> <out.wav> --prefix NAME')
