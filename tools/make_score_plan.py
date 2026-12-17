#!/usr/bin/env python3
"""SCORE PLAN — a story score whose SECTIONS land on the script's acts, using ElevenLabs Music composition plans
(skill .claude/skills/channel-growth/, references/SOUND_UPGRADE.md §4). OPT-IN: tools/make_score.py stays the default.

Why: make_score.py describes the arc in one prompt ("0–7 s curious … 30–36 s swell") and the model follows it loosely.
A composition plan gives the model one CHUNK per act with its own length and styles, so the change of music happens on the
act boundary (a film composer's "sync points": a new musical phrase starts where the scene turns — not a stab or hit).
The channel's acts (retention-script): hook → build → re-hook (35–60 %) → answer (60–75 %) → second turn → payoff (last line).

  python3 tools/make_score_plan.py NAME --palette "solo oud, frame drum, low strings, ney flute" \
      --acts "build=Saturnalia,rehook=But,answer=March,turn=Moses,payoff=whose"        # phrases where each act starts
  → writes public/sfx_lib/scores/NAME_plan.json (free: creating/editing a plan costs no credits; read it, edit it)
  python3 tools/make_score_plan.py NAME --compose [--variants 2]                       # composes from the saved plan (credits)
  python3 tools/make_score_plan.py NAME --stems public/sfx_lib/scores/NAME_plan_v1.mp3 # stem separation → a folder of stems
  then: python3 tools/music_carve.py --stems <melody>:10 <other>:3 <bass>:0 --words src/data/NAME_words.json out.wav

Rules baked in (channel): the video's OWN small ensemble (--palette; never stock piano+strings unless asked), no vocals, no
drum kit, no trailer hits / risers / sub drops (Christian channel: no bass boosts), the LAST chunk unresolved (no cadence,
no slowing, no fade; same key and texture as the opening so the loop is seamless), score 3 s longer than the video so the
model's own tail falls after the cut. API (docs read 2026-12-16): POST /v1/music/plan (prompt, music_length_ms, model_id),
plan = {"chunks": [{text, duration_ms 3000–120000, positive_styles[], negative_styles[]}…] ≤ 30 chunks, 3 s–10 min total};
compose POST /v1/music with composition_plan + model_id "music_v2_5" (if the API answers 422, check its current reference);
stems POST /v1/music/stem-separation (multipart file) → a zip. Key: ELEVENLABS_API_KEY or the cloud proxy."""
import argparse, io, json, math, os, subprocess, sys, urllib.request, zipfile

ap = argparse.ArgumentParser()
ap.add_argument('name')
ap.add_argument('--palette', default='', help='the video\'s own small ensemble, comma-separated')
ap.add_argument('--acts', default='', help='act=first phrase,… for build, rehook, answer, turn, payoff (hook starts at 0)')
ap.add_argument('--tail', type=float, default=3.0, help='seconds of score after the last word')
ap.add_argument('--compose', action='store_true')
ap.add_argument('--variants', type=int, default=2)
ap.add_argument('--stems', help='an mp3 to split into stems')
ap.add_argument('--dir', default='public/sfx_lib/scores')
a = ap.parse_args()
KEY = os.environ.get('ELEVENLABS_API_KEY') or 'proxy-injected'
API = 'https://api.elevenlabs.io/v1'
os.makedirs(a.dir, exist_ok=True)
plan_path = os.path.join(a.dir, f'{a.name}_plan.json')

if a.stems:
    out_dir = os.path.splitext(a.stems)[0] + '_stems'
    r = subprocess.run(['curl', '-sS', '--max-time', '600', '-X', 'POST', f'{API}/music/stem-separation?output_format=mp3_44100_192',
                        '-H', f'xi-api-key: {KEY}', '-F', f'file=@{a.stems}', '-o', out_dir + '.zip', '-w', '%{http_code}'],
                       capture_output=True, text=True)
    if r.stdout != '200':
        sys.exit(f'stem separation HTTP {r.stdout}: {open(out_dir + ".zip", "rb").read()[:300]!r}')
    zipfile.ZipFile(out_dir + '.zip').extractall(out_dir)
    print('stems:', *sorted(os.listdir(out_dir)), sep='\n  ')
    print(f'next: python3 tools/music_carve.py --stems <melody stem>:10 <other stems>:3 --words src/data/{a.name}_words.json out.wav')
    sys.exit(0)

ACT_STYLE = {   # what each act's music does (positive, negative) — the arc, not the instruments
    'hook': (['sparse', 'curious', 'a single held note over a soft pulse', 'intimate'], ['loud', 'full ensemble']),
    'build': (['warmer', 'slowly gaining motion', 'the theme begins'], ['climax']),
    'rehook': (['sudden thinning', 'the pulse stops', 'one exposed note', 'suspense'], ['full ensemble', 'resolution']),
    'answer': (['full warm swell', 'the main theme complete', 'emotional'], ['aggressive']),
    'turn': (['darker reharmonisation', 'lower register', 'quiet tension'], ['bright', 'resolution']),
    'payoff': (['rising', 'unresolved', 'same key and texture as the opening', 'ends mid-phrase on a suspended chord'],
               ['final cadence', 'ritardando', 'fade out', 'ending']),
}
GLOBAL_NEG = ['vocals', 'choir singing words', 'drum kit', 'trailer hits', 'risers', 'sub bass drops', 'EDM', 'epic orchestral']

if not a.compose:
    W = json.load(open(f'src/data/{a.name}_words.json', encoding='utf-8'))
    end = W[-1]['end']; total = math.ceil(end + a.tail)
    nrm = lambda s: ''.join(c for c in s.lower() if c.isalnum())
    starts = {'hook': 0.0}
    default = {'build': 0.15, 'rehook': 0.45, 'answer': 0.62, 'turn': 0.76, 'payoff': 0.9}
    given = dict(p.split('=', 1) for p in a.acts.split(',') if '=' in p)
    for act, frac in default.items():
        if act in given:
            toks = [nrm(t) for t in given[act].split()]
            hit = next((W[i]['start'] for i in range(len(W) - len(toks) + 1)
                        if all(nrm(W[i + k]['word']) == t for k, t in enumerate(toks))), None)
            if hit is None:
                sys.exit(f'--acts {act}: phrase not found: {given[act]}')
            starts[act] = hit
        else:
            starts[act] = frac * end
    acts = sorted(starts.items(), key=lambda kv: kv[1])
    bounds = [(act, s, (acts[i + 1][1] if i + 1 < len(acts) else total)) for i, (act, s) in enumerate(acts)]
    merged = []   # chunks must be ≥ 3 s: fold short acts into the previous one
    for act, s, e in bounds:
        if merged and e - s < 3.0:
            merged[-1] = (merged[-1][0], merged[-1][1], e)
        else:
            merged.append((act, s, e))
    palette = [p.strip() for p in a.palette.split(',') if p.strip()] or ['small chamber ensemble']
    chunks = []
    for i, (act, s, e) in enumerate(merged):
        pos, neg = ACT_STYLE[act]
        chunks.append({'text': f'[{act.title()}]', 'duration_ms': int(round((e - s) * 1000)),
                       'positive_styles': (['instrumental underscore for a narrated short film'] + palette if i == 0 else palette) + pos,
                       'negative_styles': GLOBAL_NEG + neg})
    plan = {'chunks': chunks}
    json.dump(plan, open(plan_path, 'w', encoding='utf-8'), indent=1)
    for act, s, e in merged:
        print(f'  {act:7s} {s:5.1f}–{e:5.1f} s')
    print(f'plan → {plan_path} (edit freely; then --compose)')
    sys.exit(0)

plan = json.load(open(plan_path, encoding='utf-8'))
for v in range(1, a.variants + 1):
    body = json.dumps({'composition_plan': plan, 'model_id': 'music_v2_5'}).encode()
    req = urllib.request.Request(f'{API}/music?output_format=mp3_44100_192', data=body,
                                 headers={'Content-Type': 'application/json', 'xi-api-key': KEY})
    f = os.path.join(a.dir, f'{a.name}_plan_v{v}.mp3')
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            open(f, 'wb').write(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f'compose HTTP {e.code}: {e.read()[:400]!r}')
    print(f'{f}')
print('Next: listen, keep the chosen one in ../afa-sfx-private/music/, then music_carve.py and prep_music_bed.sh')
