"""Copy a finished voiceover (MP3 + word timings) into the Remotion project.
Run: python3 tools/sync_voiceover.py episode1"""
import json, shutil, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent; name = sys.argv[1]
out = ROOT / 'voiceover/output'
shutil.copy(out / f'{name}.mp3', ROOT / f'public/audio/{name}.mp3')
shutil.copy(out / f'{name}_words.json', ROOT / f'src/data/{name}_words.json')
(ROOT / f'src/data/{name}_meta.json').write_text(json.dumps({"hasAudio": True, "estimated": False}))
print(f'{name}: real voiceover synced')
