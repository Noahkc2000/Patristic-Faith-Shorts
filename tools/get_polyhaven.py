"""Download CC0 Poly Haven assets into ./assets (git-ignored).
  python3 tools/get_polyhaven.py model Sofa_01 CoffeeTable_01 --res 2k     → assets/models/<id>/<id>_2k.gltf (+ bin, textures)
  python3 tools/get_polyhaven.py texture wood_floor_deck --res 2k          → assets/textures/<id>/<map>.jpg (diff, nor_gl, rough, arm, disp)
  python3 tools/get_polyhaven.py hdri lebombo --res 2k                     → assets/hdris/<id>_2k.hdr
Poly Haven assets are CC0 (no credit needed); every download is logged in assets/LICENSES_polyhaven.txt."""
import json, pathlib, sys, urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent / 'assets'
args = sys.argv[1:]
res = args[args.index('--res') + 1] if '--res' in args else '2k'
args = [a for i, a in enumerate(args) if a != '--res' and (i == 0 or args[i - 1] != '--res')]
kind, ids = args[0], args[1:]


def get(url, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > 0:
        return
    req = urllib.request.Request(url, headers={'User-Agent': 'stick-pipeline'})
    with urllib.request.urlopen(req, timeout=180) as r:
        dest.write_bytes(r.read())


for aid in ids:
    files = json.load(urllib.request.urlopen(urllib.request.Request(f'https://api.polyhaven.com/files/{aid}', headers={'User-Agent': 'stick-pipeline'})))
    if kind == 'model':
        fmt = 'gltf' if 'gltf' in files else 'blend'
        g = files[fmt].get(res) or files[fmt][sorted(files[fmt])[0]]
        g = g[fmt]
        d = ROOT / 'models' / aid
        get(g['url'], d / g['url'].split('/')[-1])
        for rel, f in g.get('include', {}).items():
            get(f['url'], d / rel)
    elif kind == 'texture':
        d = ROOT / 'textures' / aid
        for m in ('Diffuse', 'nor_gl', 'Rough', 'arm', 'Displacement', 'AO'):
            if m in files and res in files[m]:
                f = files[m][res].get('jpg') or files[m][res].get('png')
                get(f['url'], d / f'{m.lower()}.{f["url"].split(".")[-1]}')
    elif kind == 'hdri':
        f = files['hdri'][res]['hdr']
        get(f['url'], ROOT / 'hdris' / f'{aid}_{res}.hdr')
    lic = ROOT / 'LICENSES_polyhaven.txt'
    line = f'{kind}\t{aid}\t{res}\tCC0 https://polyhaven.com/a/{aid}\n'
    if not lic.exists() or line not in lic.read_text():          # log each asset once (re-runs don't duplicate)
        with open(lic, 'a') as fh:
            fh.write(line)
    print('ok', kind, aid)
