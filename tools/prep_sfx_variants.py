#!/usr/bin/env python3
"""ROUND-ROBIN VARIANTS for the SoundKit (skill channel-growth, references/SOUND_UPGRADE.md §3). OPT-IN.

Why: the SoundEngine plays the SAME whoosh.mp3 before every cut (often 15–25 times a video) and the same pop/cloth file every
time. Game-audio practice: an identical sound repeated close together is what makes sound design feel cheap ("machine-gun"
effect); the standard fix is several different recordings played in turn, plus a small level change. This builds 4 variants
each of the frequent sounds from DIFFERENT recordings in the libraries already on the machine:

  whoosh-1..4.mp3  FilmCow 'swoosh' 1/2/3/9 (soft air, no metal)          cuts
  whip-1..4.mp3    FilmCow 'swoosh' 5/6/7/8, sped up a little               whip-pans, rapid gestures
  pop-1..4.mp3     FilmCow 'fudge pop' 6/3/9/12                             labels, name cards, map pins
  cloth-1..4.mp3   FilmCow 'clothing movement' 14/19/5/9                    gestures, turns
  chime-1..2.mp3   FilmCow 'ding 2' / 'glass ding 4'                        quiet reveals (when the signature tone isn't used)

Same processing as tools/prep_sfx_polish.py (high-pass 150 Hz, peak -1 dBFS, short fade) so the SoundKit levels match the
SoundEngine's. Files go to public/sfx/ (git-ignored: FilmCow audio, never commit). The old single files are untouched, so
every existing video renders exactly as before.
Run: python3 tools/prep_sfx_variants.py [--lib public/sfx_lib] [--out public/sfx]"""
import argparse, os, re, subprocess

ap = argparse.ArgumentParser()
ap.add_argument('--lib', default='public/sfx_lib')
ap.add_argument('--out', default='public/sfx')
a = ap.parse_args()
FC = os.path.join(a.lib, 'filmcow')
os.makedirs(a.out, exist_ok=True)


def fc(name):
    return os.path.join(FC, name[0].upper(), f'{name}.wav')


def ff(args):
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *args], check=True)


def peak_db(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'max_volume: (-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else 0.0


def build(name, src, af, dur):
    if not os.path.exists(src):
        print(f'  skip {name}: {src} not found')
        return False
    tmp = os.path.join(a.out, f'.{name}.wav')
    ff(['-i', src, '-t', str(dur), '-af', af, '-ac', '2', '-ar', '44100', tmp])
    g = -1.0 - peak_db(tmp)
    ff(['-i', tmp, '-af', f'volume={g:.2f}dB,afade=t=out:st={max(0.01, dur - 0.03)}:d=0.03', '-codec:a', 'libmp3lame', '-q:a', '2',
        os.path.join(a.out, f'{name}.mp3')])
    os.remove(tmp)
    print(f'  built {name}.mp3  <- {os.path.basename(src)}')
    return True


HP = 'highpass=f=150,lowpass=f=12000'
PLAN = []
PLAN += [(f'whoosh-{i}', fc(f'swoosh {n}'), f'{HP},afade=t=in:d=0.02', 0.6) for i, n in enumerate((1, 2, 3, 9), 1)]
PLAN += [(f'whip-{i}', fc(f'swoosh {n}'), 'atempo=1.3,highpass=f=220,lowpass=f=12000', 0.4) for i, n in enumerate((5, 6, 7, 8), 1)]
PLAN += [(f'pop-{i}', fc(f'fudge pop {n}'), HP, 0.25) for i, n in enumerate((6, 3, 9, 12), 1)]
PLAN += [(f'cloth-{i}', fc(f'clothing movement {n}'), HP, 0.8) for i, n in enumerate((14, 19, 5, 9), 1)]
PLAN += [('chime-1', fc('ding 2'), f'{HP},afade=t=out:st=0.9:d=0.5', 1.4), ('chime-2', fc('glass ding 4'), f'{HP},afade=t=out:st=0.9:d=0.5', 1.4)]
ok = sum(build(*p) for p in PLAN)
print(f'done: {ok}/{len(PLAN)} variants in {a.out}/ — the SoundKit (src/engine/SoundKit.tsx) picks them up automatically')
