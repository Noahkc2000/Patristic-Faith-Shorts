"""collect every Blender plate's anchor file (public/figtree/plates/<plate>.json) into src/figtree/plates.json for the scenes."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
d = root / 'public' / 'figtree' / 'plates'
out = {p.stem: json.loads(p.read_text()) for p in sorted(d.glob('*.json')) if p.stem != 'test'}
(root / 'src' / 'figtree' / 'plates.json').write_text(json.dumps(out, indent=1))
print('plates:', ', '.join(out))
