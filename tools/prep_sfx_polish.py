#!/usr/bin/env python3
"""Builds the viral-polish sounds (+ the cinematic sub hit and stone/sand/wood footsteps) in public/sfx/ (git-ignored) from the libraries already on this machine:
the FilmCow library (public/sfx_lib/filmcow, free, commercial use OK) and, if attached, the PRIVATE pro library
(public/sfx_lib/pro, Sonniss — never commit). The riser is synthesised. Every file is peak-normalised to -1 dBFS, high-passed,
trimmed short (ambience beds 30 s), mp3. The SoundEngine then sets the playback levels (-14…-22 dB).
Run: python3 tools/prep_sfx_polish.py   (first: bash tools/get_sfx_library.sh [+ bash tools/get_sfx_pro.sh])
Anything it can't build stays listed in public/sfx/NEEDED_SOUNDS.txt — drop your own file in with that name instead."""
import os, re, subprocess, sys

FC, PRO, OUT = 'public/sfx_lib/filmcow', 'public/sfx_lib/pro', 'public/sfx'
os.makedirs(OUT, exist_ok=True)

def first(*paths):
    for p in paths:
        if p and os.path.exists(p):
            return p
    return None

def fc(name):
    return f'{FC}/{name[0].upper()}/{name}.wav'

def ff(args):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *args], check=True)

def peak_db(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'max_volume: (-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else 0.0

# dB baked into these files (must match FILE_DB in src/engine/SoundEngine.tsx): quiet beds are stored 20 dB down because
# Remotion rounds <Audio> volumes to ~1/97 steps (a volume under ~0.005 would play as silence).
PRE_DB = {'ambient-fire': -20, 'ambient-wind': -20, 'roomtone': -20}

def build(name, src, af, dur):
    tmp = f'{OUT}/.{name}.wav'
    if src == 'SYNTH':
        ff(['-f', 'lavfi', '-i', af, '-t', str(dur), '-ac', '2', '-ar', '44100', tmp])
    else:
        ff(['-i', src, '-t', str(dur), '-af', af, '-ac', '2', '-ar', '44100', tmp])
    g = -1.0 - peak_db(tmp) + PRE_DB.get(name, 0)
    ff(['-i', tmp, '-af', f'volume={g:.2f}dB,afade=t=out:st={max(0.01, dur - 0.03)}:d=0.03', '-codec:a', 'libmp3lame', '-q:a', '2', f'{OUT}/{name}.mp3'])
    os.remove(tmp)
    print(f'  built {name}.mp3  <- {src if src != "SYNTH" else "synthesised"}')

HP = 'highpass=f=150,lowpass=f=12000'
PLAN = [
    ('whoosh', first(fc('swoosh 3')), f'{HP},afade=t=in:d=0.02', 0.6),
    ('whip', first(fc('swoosh 8'), fc('swoosh 5')), f'atempo=1.35,highpass=f=220,lowpass=f=12000', 0.4),
    ('pop', first(f'{PRO}/stickman_signature/label_pop.wav', fc('fudge pop 6')), HP, 0.25),
    ('parchment', first(fc('paper handled 3'), fc('paper rough handling 18')), HP, 1.2),
    ('thud', first(fc('punch soft thud 5'), fc('punch soft thud 2')), 'asetrate=44100*0.7,aresample=44100,highpass=f=40,lowpass=f=1800', 0.6),
    # riser: a pink-noise swell with a rising tone, 1.6 s, ending at full level (the SoundEngine ends it ON the twist word)
    ('riser', 'SYNTH', "aevalsrc='0.25*sin(2*PI*(180*t+170*t*t))*pow(t/1.6\\,2)+0.15*(random(0)-0.5)*pow(t/1.6\\,3)|0.25*sin(2*PI*(181*t+170*t*t))*pow(t/1.6\\,2)+0.15*(random(1)-0.5)*pow(t/1.6\\,3)':s=44100:d=1.6", 1.6),
    ('ambient-fire', first(*[f'{PRO}/library/fire/{f}' for f in sorted(os.listdir(f'{PRO}/library/fire'))] if os.path.isdir(f'{PRO}/library/fire') else [], 'public/sfx_lib/figtree/fire_crackle.wav'), f'{HP},lowpass=f=8000', 30),
    ('ambient-wind', first(*[f'{PRO}/library/wind/{f}' for f in sorted(os.listdir(f'{PRO}/library/wind'))] if os.path.isdir(f'{PRO}/library/wind') else [], fc('ambience - woods near suburbs')), f'{HP},lowpass=f=8000', 30),
    ('cloth', first(fc('clothing movement 14'), fc('clothing movement 19')), HP, 0.8),
    ('chime', first(fc('ding 2'), fc('glass ding 4')), f'{HP},afade=t=out:st=0.9:d=0.5', 1.4),
    # ---- cinematic-polish additions (Christian channel, 2026-12-08) ----
    # sub-bass hit: a 58 -> 34 Hz sine drop with a soft thump, 1.4 s exponential decay (felt more than heard; 1–2 per video)
    ('subhit', 'SYNTH', "aevalsrc='0.9*sin(2*PI*(58*t-8.6*t*t))*exp(-2.6*t)+0.25*sin(2*PI*116*t)*exp(-9*t)|0.9*sin(2*PI*(58*t-8.6*t*t))*exp(-2.6*t)+0.25*sin(2*PI*116*t)*exp(-9*t)':s=44100:d=1.4", 1.4),
    # room tone for Silence-Rule gaps: soft brown noise, low-passed (air in a quiet room); played ≈ -48 dB → ≈ -60 dBFS
    ('roomtone', 'SYNTH', 'anoisesrc=color=brown:amplitude=0.5:seed=7,lowpass=f=900,highpass=f=60', 2.0),
]
# footsteps: 4 variations per surface (alternated by the SoundEngine so steps never machine-gun). FilmCow has dirt/grass/leaves
# only: SAND = dirt steps as recorded; STONE = dirt steps tightened + brightened (sandal on flagstone); WOOD = dirt steps
# pitched down a little with a hollow low-mid body. Replace with real stone/wood recordings when available (NEEDED_SOUNDS.txt).
STEP_SRC = [fc(f'footstep dirt {n}') for n in (9, 14, 28, 13)]  # single crisp steps whose hit is in the first ~0.13 s
for i, src in enumerate(STEP_SRC, 1):
    if not os.path.exists(src):
        src = None
    PLAN += [
        (f'step-sand-{i}', src, 'highpass=f=90,lowpass=f=9000,afade=t=in:d=0.005', 0.35),
        (f'step-stone-{i}', src, 'highpass=f=260,equalizer=f=3200:t=q:w=1.2:g=6,equalizer=f=900:t=q:w=1:g=-4,lowpass=f=11000,aecho=0.6:0.25:18:0.18,afade=t=in:d=0.003', 0.3),
        (f'step-wood-{i}', src, 'asetrate=44100*0.85,aresample=44100,highpass=f=110,equalizer=f=320:t=q:w=1.3:g=7,lowpass=f=5000,afade=t=in:d=0.004', 0.35),
    ]
missing = []
for name, src, af, dur in PLAN:
    if not src:
        missing.append(name)
        print(f'  MISSING source for {name}.mp3 — drop your own public/sfx/{name}.mp3 in (see NEEDED_SOUNDS.txt)')
        continue
    build(name, src, af, dur)
print('done' if not missing else f'done; still needed: {", ".join(missing)}')
sys.exit(0)
