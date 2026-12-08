"""collect every Blender plate's anchor file (public/figtree/plates/<plate>.json) into src/figtree/plates.json for the scenes,
plus `_files`: which image each plate name resolves to right now (the final render, or its half-size preview while the final
is still rendering — so every shot can be checked early). Re-run after each render."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = root / 'public' / 'figtree' / 'plates'
out = {p.stem: json.loads(p.read_text()) for p in sorted(d.glob('*.json')) if p.stem != 'test'}
files = {}
for p in sorted(d.glob('*.png')):
    name = p.stem
    if name.endswith('_preview'):
        files.setdefault(name[:-8], p.name)
    elif not name.startswith('test') and not name.startswith('ttest') and name != 'dbg_preview':
        files[name] = p.name
# MERGE with what is already listed (2026-12-08: the PC holds only the plates IT rendered, and re-running this there dropped
# court/desk/macro/… from the list = black backgrounds in v3's first render). Entries are only ever added or updated here.
prev = {}
try:
    prev = json.loads((root / 'src' / 'figtree' / 'plates.json').read_text())
except Exception:
    pass
for k, v in prev.items():
    if k != '_files' and k not in out:
        out[k] = v
files = {**prev.get('_files', {}), **files}
out['_files'] = dict(sorted(files.items()))
(root / 'src' / 'figtree' / 'plates.json').write_text(json.dumps(out, indent=1))
print('plates:', ', '.join(k for k in out if k != '_files'))
print('images:', ', '.join(f'{k}→{"final" if not v.endswith("_preview.png") else "preview"}' for k, v in files.items()))
