"""Index EVERY sound we own into one searchable catalogue (sound-design skill, 2026-12-18).

Scans (whatever exists):
  C:/Users/user/SFX_Library/…          big raw libraries kept OUTSIDE OneDrive (Mixkit, Commons_PD/CCBY, CC0_lavender, Sonniss_<year>)
  public/sfx_lib/…                     FilmCow (3,800 recordings) + per-video trimmed picks (git-ignored)
  ../afa-sfx-private/library/…         the private Sonniss 2026 picks
  public/sfx/…                         the prepared one-shots the SoundEngine plays
For each file: seconds, sample rate, channels, integrated loudness (LUFS, BS.1770 via pyloudnorm), sample peak (dBFS), the
loudest 400 ms (momentary max, LUFS) — so a planner can set any file to a target level without listening — plus TAGS derived
from the UCS category code (e.g. AMBMrkt_ → ambience market, WATRLap_ → water lapping), folder and file names, and the
source manifests (Mixkit titles, Commons descriptions), a `kind` (ambience / oneshot), a `modern` flag (cars, phones, UI…
never in a Bible-era scene), the SOURCE and its LICENCE tier.

    python tools/sfx_index.py               # incremental (cached by size + mtime) → docs/SFX_INDEX.json + docs/SFX_INDEX.md
    python tools/sfx_index.py --full        # re-measure everything
Search it with tools/sfx_find.py.
"""
import argparse, csv, json, os, re, sys, time
from concurrent.futures import ProcessPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('SFX_LIBRARY', 'C:/Users/user/SFX_Library')
ROOTS = {  # root → (source label, default licence tier)
    LIB: ('library', None),
    os.path.join(ROOT, 'public', 'sfx_lib'): ('sfx_lib', None),
    os.path.normpath(os.path.join(ROOT, '..', 'afa-sfx-private', 'library')): ('afa_private', 'sonniss-private'),
    os.path.join(ROOT, 'public', 'sfx'): ('prepared', 'mixed'),
}
AUDIO = re.compile(r'\.(wav|flac|aif|aiff|ogg|oga|mp3|opus)$', re.I)
OUT_JSON = os.path.join(ROOT, 'docs', 'SFX_INDEX.json')
OUT_MD = os.path.join(ROOT, 'docs', 'SFX_INDEX.md')
CACHE = os.path.join(LIB, '.sfx_index_cache.json')

# licence tiers (what the planner / finder may use and what it must do)
LICENCES = {
    'cc0': 'CC0 / public domain — free, no credit',
    'mixkit': 'Mixkit SFX Free Licence — commercial OK, no credit, no redistribution of the files',
    'ccby': 'CC BY — commercial OK WITH a credit line (pinned comment); see SFX_Library/commons_manifest.csv',
    'filmcow': 'FilmCow royalty-free — commercial OK, no credit (not for government/military/law-enforcement/hate groups)',
    'sonniss-private': 'Sonniss GDC licence — commercial OK, no credit; PRIVATE: never share/commit/sell/feed to AI',
    'mixed': 'prepared from the sources above (see docs/SFX_LIBRARY.md)',
}
# UCS CatID prefixes → plain tags (Universal Category System, https://universalcategorysystem.com)
UCS = {
    'AMB': 'ambience', 'WATR': 'water', 'WIND': 'wind', 'BIRD': 'bird', 'ANML': 'animal', 'CRWD': 'crowd walla', 'FEET': 'footsteps',
    'FOLY': 'foley', 'CLOTH': 'cloth', 'FIRE': 'fire', 'ROCK': 'stone rock', 'WOOD': 'wood', 'WEAP': 'weapon', 'ROPE': 'rope',
    'BOAT': 'boat', 'DOOR': 'door', 'PAPR': 'paper', 'CERM': 'ceramic pottery', 'RAIN': 'rain', 'THUN': 'thunder', 'WTHR': 'weather',
    'NATR': 'nature', 'INSC': 'insect', 'HORS': 'horse', 'FARM': 'farm', 'DIRT': 'dirt', 'LETHR': 'leather', 'MOVE': 'movement',
    'VOX': 'voice', 'HMN': 'human', 'CHAIN': 'chain', 'BELL': 'bell', 'METL': 'metal', 'MECH': 'mechanism', 'GLAS': 'glass',
    'STORM': 'storm', 'HAIL': 'hail', 'SWSH': 'whoosh', 'WHSH': 'whoosh', 'DSGN': 'designed', 'MAG': 'magic', 'SCI': 'scifi',
    'GUN': 'gun', 'VEH': 'vehicle', 'UI': 'ui', 'TOON': 'cartoon', 'EXPL': 'explosion', 'FOOD': 'food', 'LIQ': 'liquid',
    'OBJ': 'object', 'TOOL': 'tool', 'MUSC': 'music', 'GEO': 'earth', 'SNOW': 'snow', 'ICE': 'ice', 'VEGE': 'vegetation plants',
}
SYN = {  # extra tags implied by words
    'walla': 'crowd', 'murmur': 'crowd walla', 'chatter': 'crowd walla', 'bazaar': 'market', 'souk': 'market',
    'footstep': 'footsteps', 'steps': 'footsteps', 'step': 'footsteps', 'walking': 'footsteps', 'gravel': 'dirt', 'pebble': 'stone',
    'lapping': 'water waves', 'waves': 'water', 'wave': 'water', 'surf': 'water waves', 'shore': 'water', 'lake': 'water',
    'brook': 'water stream', 'river': 'water stream', 'creek': 'water stream', 'oar': 'boat', 'rowing': 'boat oar', 'sail': 'boat',
    'campfire': 'fire', 'bonfire': 'fire', 'torch': 'fire', 'crackling': 'fire', 'candle': 'fire flame',
    'sheep': 'animal', 'lamb': 'animal sheep', 'goat': 'animal', 'donkey': 'animal', 'mule': 'animal donkey', 'camel': 'animal',
    'horse': 'animal', 'cow': 'animal cattle', 'cattle': 'animal', 'ox': 'animal cattle', 'rooster': 'animal bird chicken',
    'chicken': 'animal bird', 'hen': 'animal bird chicken', 'dog': 'animal', 'wolf': 'animal', 'lion': 'animal',
    'dove': 'bird', 'pigeon': 'bird dove', 'sparrow': 'bird', 'swallow': 'bird', 'swift': 'bird', 'lark': 'bird', 'gull': 'bird',
    'seagull': 'bird gull', 'crow': 'bird', 'raven': 'bird', 'owl': 'bird night', 'cricket': 'insect night', 'cicada': 'insect',
    'birdsong': 'bird', 'chirp': 'bird', 'tweet': 'bird', 'robe': 'cloth', 'linen': 'cloth', 'wool': 'cloth', 'fabric': 'cloth',
    'clothing': 'cloth', 'clothes': 'cloth', 'sword': 'weapon metal', 'spear': 'weapon', 'shield': 'weapon', 'armour': 'armor metal',
    'armor': 'metal', 'mail': 'armor metal', 'scroll': 'paper', 'parchment': 'paper', 'page': 'paper', 'book': 'paper',
    'pottery': 'ceramic', 'clay': 'ceramic', 'jar': 'ceramic', 'amphora': 'ceramic', 'thunderstorm': 'thunder rain storm',
    'breeze': 'wind', 'gust': 'wind', 'howling': 'wind', 'room': 'interior', 'tone': 'roomtone', 'roomtone': 'ambience',
    'cave': 'interior', 'crypt': 'interior cave', 'church': 'interior', 'cathedral': 'interior church', 'hall': 'interior',
    'night': 'night', 'morning': 'dawn', 'dawn': 'dawn', 'dusk': 'dusk', 'evening': 'dusk', 'meadow': 'nature field',
    'forest': 'nature', 'field': 'nature', 'garden': 'nature', 'desert': 'nature', 'village': 'town', 'market': 'town crowd',
    'gasp': 'human', 'sigh': 'human', 'breath': 'human', 'breathing': 'human', 'weep': 'human crying', 'crying': 'human',
    'sob': 'human crying', 'laugh': 'human', 'whisper': 'human', 'hoof': 'horse footsteps', 'hooves': 'horse footsteps',
    'gallop': 'horse', 'trot': 'horse', 'bray': 'donkey', 'bleat': 'sheep goat', 'moo': 'cattle', 'neigh': 'horse',
    'bark': 'dog', 'whoosh': 'whoosh', 'swoosh': 'whoosh', 'woosh': 'whoosh', 'swish': 'whoosh', 'loop': 'loop',
    'stone': 'stone', 'rock': 'stone', 'rocks': 'stone', 'mud': 'dirt', 'sand': 'sand', 'grass': 'grass', 'leaves': 'leaves plants',
    'wood': 'wood', 'wooden': 'wood', 'creak': 'creak', 'rope': 'rope', 'net': 'net', 'shofar': 'horn instrument',
}
MODERN = re.compile(r'\b(car|cars|traffic|engine|motor|truck|bus|train|tram|subway|plane|airplane|airport|jet|helicopter|phone|'
                    r'computer|laptop|keyboard|electric|electronic|digital|robot|scifi|sci fi|laser|alien|space|ufo|ui|interface|'
                    r'menu|button|beep|glitch|notification|alarm|siren|police|gun|rifle|pistol|shotgun|bullet|reload|grenade|'
                    r'explosion|missile|tank|plastic|zipper|velcro|bottle|soda|fridge|microwave|vacuum|printer|camera|'
                    r'typewriter|clock|cash|casino|slot|cartoon|toon|arcade|retro|8bit|chiptune|synth|city|urban|highway|'
                    r'construction|factory|office|hospital|supermarket|mall|stadium|soccer|football|basketball|skate|bike|'
                    r'bicycle|motorcycle|tractor|chainsaw|drill|toilet|shower|elevator|tv|radio|television|fireworks|hotel|'
                    r'restaurant|pub|bar|cafe|announcer|game|coin pickup|powerup|power up|pickup|jump|level|vehicle|scifi)\b', re.I)


def manifests():
    """file (relative to LIB) → {desc, licence tier, credit}"""
    out = {}
    p = os.path.join(LIB, 'Mixkit', 'manifest.csv')
    if os.path.exists(p):
        for r in csv.DictReader(open(p, encoding='utf8')):
            out[r['file']] = {'desc': f"{r['title']} {r['tags']}", 'lic': 'mixkit', 'credit': ''}
    p = os.path.join(LIB, 'commons_manifest.csv')
    if os.path.exists(p):
        for r in csv.DictReader(open(p, encoding='utf8')):
            out[r['file']] = {'desc': f"{r['query']} {r['description']}", 'lic': 'cc0' if r['tier'] == 'pd' else 'ccby',
                              'credit': r['credit'] if r['tier'] != 'pd' else ''}
    p = os.path.join(LIB, 'sonniss_manifest.csv')
    if os.path.exists(p):
        for r in csv.DictReader(open(p, encoding='utf8')):
            out[r['file']] = {'desc': r['pack'], 'lic': 'sonniss-private', 'credit': ''}
    return out


def licence_for(rel_root, rel, src):
    top = rel.split('/')[0]
    if src == 'library':
        if top.startswith('Sonniss'):
            return 'sonniss-private'
        return {'Mixkit': 'mixkit', 'Commons_PD': 'cc0', 'Commons_CCBY': 'ccby', 'CC0_lavender': 'cc0'}.get(top, 'cc0')
    if src == 'sfx_lib':
        if top == 'filmcow':
            return 'filmcow'
        if top == 'pro':
            return 'sonniss-private'
        return 'mixed'
    return ROOTS_LIC.get(src, 'mixed')


ROOTS_LIC = {v[0]: v[1] for v in ROOTS.values() if v[1]}


def tags_for(rel, desc=''):
    name = os.path.splitext(os.path.basename(rel))[0]
    tags = set()
    m = re.match(r'([A-Z]{2,6})([A-Z][a-z]+)?_', name)
    if m:
        for k, v in UCS.items():
            if m.group(1).startswith(k):
                tags.update(v.split())
                break
        if m.group(2):
            tags.add(m.group(2).lower())
    words = re.findall(r'[a-z]+', (rel + ' ' + desc).replace('_', ' ').replace('-', ' ').lower())
    stop = {'the', 'and', 'of', 'in', 'on', 'a', 'with', 'wav', 'flac', 'mp3', 'ogg', 'audio', 'sfx', 'sound', 'sounds', 'effect',
            'effects', 'free', 'cc', 'stereo', 'mono', 'mixkit', 'commons', 'library', 'pd', 'ccby', 'lavender', 'filmcow', 'sonniss'}
    for w in words:
        if len(w) > 2 and w not in stop:
            tags.add(w)
            if w in SYN:
                tags.update(SYN[w].split())
            if w.endswith('s') and w[:-1] in SYN:
                tags.update(SYN[w[:-1]].split())
    return sorted(tags)


def measure(path):
    import numpy as np, soundfile as sf
    try:
        info = sf.info(path)
        dur, sr, ch = float(info.duration), int(info.samplerate), int(info.channels)
        n = int(min(dur, 90) * sr)
        x, sr = sf.read(path, frames=n, dtype='float32', always_2d=True)
    except Exception:
        try:  # mp3/odd files via ffmpeg
            import subprocess
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-t', '90', '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'],
                                 capture_output=True).stdout
            x = np.frombuffer(raw, dtype='float32').reshape(-1, 2)
            sr, ch = 48000, 2
            pr = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path], capture_output=True, text=True)
            dur = float(pr.stdout.strip() or len(x) / sr)
        except Exception as e:  # noqa
            return {'err': str(e)[:80]}
    if len(x) < sr * 0.05:
        return {'dur': round(dur, 3), 'sr': sr, 'ch': ch, 'lufs': None, 'peak': None, 'mmax': None}
    peak = float(np.max(np.abs(x)) + 1e-12)
    import pyloudnorm as pyln
    meter = pyln.Meter(sr)
    xx = x if x.shape[1] <= 2 else x[:, :2]
    try:
        lufs = float(meter.integrated_loudness(xx)) if len(xx) >= sr * 0.4 else None
    except Exception:
        lufs = None
    # loudest 400 ms (momentary max) from K-weighted power in 100 ms hops
    try:
        kw = xx.copy()
        for f in meter._filters.values():
            kw = f.apply_filter(kw)
        p = (kw ** 2).mean(axis=1)
        w = int(0.4 * sr)
        if len(p) >= w:
            c = np.cumsum(np.concatenate([[0], p]))
            hop = int(0.1 * sr)
            ms = (c[w::hop] - c[:-w:hop][:len(c[w::hop])]) / w
            mmax = float(-0.691 + 10 * np.log10(ms.max() * min(2, xx.shape[1]) + 1e-12))
        else:
            mmax = float(-0.691 + 10 * np.log10(p.mean() * min(2, xx.shape[1]) + 1e-12))
    except Exception:
        mmax = None
    r = lambda v: None if v is None or v != v or v in (float('inf'), float('-inf')) else round(v, 1)  # noqa
    return {'dur': round(dur, 3), 'sr': sr, 'ch': ch, 'lufs': r(lufs), 'peak': r(20 * np.log10(peak)), 'mmax': r(mmax)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--full', action='store_true')
    ap.add_argument('--jobs', type=int, default=max(1, (os.cpu_count() or 4) - 2))
    a = ap.parse_args()
    cache = {} if a.full or not os.path.exists(CACHE) else json.load(open(CACHE, encoding='utf8'))
    man = manifests()
    todo, entries = [], []
    for root, (src, _) in ROOTS.items():
        if not os.path.isdir(root):
            continue
        for dp, dn, fn in os.walk(root):
            dn[:] = [d for d in dn if not d.startswith('.') and not (src == 'sfx_lib' and d == 'pro' and root == os.path.join(ROOT, 'public', 'sfx_lib') and False)]
            for f in fn:
                if not AUDIO.search(f) or '.tmp.' in f:
                    continue
                p = os.path.join(dp, f)
                rel = os.path.relpath(p, root).replace('\\', '/')
                st = os.stat(p)
                key = f'{p}|{st.st_size}|{int(st.st_mtime)}'
                entries.append((p, root, src, rel, key))
                if key not in cache:
                    todo.append((p, key))
    print(f'{len(entries)} files, {len(todo)} to measure')
    t0 = time.time()
    if todo:
        with ProcessPoolExecutor(a.jobs) as ex:
            for i, (res, (p, key)) in enumerate(zip(ex.map(measure, [p for p, _ in todo], chunksize=8), todo)):
                cache[key] = res
                if i % 500 == 499:
                    print(f'  {i + 1}/{len(todo)} ({time.time() - t0:.0f} s)')
                    json.dump(cache, open(CACHE, 'w', encoding='utf8'))
    json.dump(cache, open(CACHE, 'w', encoding='utf8'))
    out = []
    for p, root, src, rel, key in entries:
        m = cache.get(key) or {}
        if 'err' in m:
            continue
        mm = man.get(rel, {}) if src == 'library' else {}
        lic = mm.get('lic') or licence_for(root, rel, src)
        tags = tags_for(rel, mm.get('desc', ''))
        hay = ' '.join(tags)
        dur = m.get('dur') or 0
        kind = 'ambience' if dur >= 20 or {'ambience', 'roomtone', 'loop'} & set(tags) and dur >= 6 else 'oneshot'
        out.append({'path': p.replace('\\', '/'), 'src': src, 'rel': rel, 'lic': lic, 'dur': dur, 'sr': m.get('sr'), 'ch': m.get('ch'),
                    'lufs': m.get('lufs'), 'peak': m.get('peak'), 'mmax': m.get('mmax'), 'kind': kind,
                    'modern': bool(MODERN.search(hay)), 'tags': tags, 'desc': mm.get('desc', '')[:160], 'credit': mm.get('credit', '')})
    out.sort(key=lambda e: e['path'])
    with open(OUT_JSON, 'w', encoding='utf8') as f:
        f.write('{"generated": "%s", "licences": %s, "files": [\n' % (time.strftime('%Y-%m-%d %H:%M'), json.dumps(LICENCES)))
        f.write(',\n'.join(json.dumps(e, ensure_ascii=False, separators=(',', ':')) for e in out))
        f.write('\n]}\n')
    # human table: counts only
    cats = ['ambience', 'crowd', 'walla', 'footsteps', 'cloth', 'water', 'waves', 'wind', 'rain', 'thunder', 'fire', 'bird', 'dove', 'sparrow',
            'gull', 'owl', 'insect', 'animal', 'sheep', 'goat', 'donkey', 'camel', 'horse', 'cattle', 'chicken', 'dog', 'boat', 'oar', 'rope',
            'wood', 'stone', 'metal', 'weapon', 'armor', 'sword', 'paper', 'ceramic', 'door', 'human', 'crying', 'breath', 'bell', 'interior',
            'cave', 'church', 'night', 'dawn', 'market', 'whoosh']
    srcs = sorted({(e['src'], e['rel'].split('/')[0]) for e in out})
    lines = ['# SFX index — what sounds we own (generated by `python tools/sfx_index.py`)', '',
             f'Generated {time.strftime("%Y-%m-%d %H:%M")}. **{len(out)} files**, {sum(e["dur"] for e in out) / 3600:.1f} hours. '
             f'Period-safe (not modern): {sum(not e["modern"] for e in out)}. Ambience/beds (≥ 20 s): {sum(e["kind"] == "ambience" for e in out)}.',
             '', 'Search: `python tools/sfx_find.py "donkey bray" --max-dur 4` · full data: `docs/SFX_INDEX.json` (paths are local).', '',
             '## By source and licence', '', '| Source folder | Files | Hours | Licence |', '|---|---:|---:|---|']
    for s, top in srcs:
        es = [e for e in out if e['src'] == s and e['rel'].split('/')[0] == top]
        lic = sorted({e['lic'] for e in es})
        if len(es) < 1:
            continue
        lines.append(f'| {s}/{top} | {len(es)} | {sum(e["dur"] for e in es) / 3600:.2f} | {", ".join(lic)} |')
    lines += ['', '## By category (period-safe files only; a file can count in several rows)', '', '| Tag | Files | of which ambience/beds |', '|---|---:|---:|']
    safe = [e for e in out if not e['modern']]
    for c in cats:
        es = [e for e in safe if c in e['tags']]
        lines.append(f'| {c} | {len(es)} | {sum(e["kind"] == "ambience" for e in es)} |')
    lines += ['', '## Licence tiers', ''] + [f'- **{k}** — {v}' for k, v in LICENCES.items()]
    open(OUT_MD, 'w', encoding='utf8').write('\n'.join(lines) + '\n')
    print(f'wrote {OUT_JSON} ({len(out)} files) and {OUT_MD} in {time.time() - t0:.0f} s')


if __name__ == '__main__':
    sys.exit(main())
