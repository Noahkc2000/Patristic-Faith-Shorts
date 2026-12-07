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
out['_files'] = files
(root / 'src' / 'figtree' / 'plates.json').write_text(json.dumps(out, indent=1))
print('plates:', ', '.join(k for k in out if k != '_files'))
print('images:', ', '.join(f'{k}→{"final" if not v.endswith("_preview.png") else "preview"}' for k, v in files.items()))
