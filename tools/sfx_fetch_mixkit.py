"""Fetch period-fitting sound effects from Mixkit into the OUTSIDE-OneDrive library (sound-design skill, 2026-12-18).

Mixkit "Sound Effects Free License": free for commercial and personal projects (YouTube included), no attribution required;
you may not redistribute the files as sound effects. robots.txt allows normal fetching (only training crawlers are blocked).
The files are converted to FLAC (lossless) in  C:/Users/user/SFX_Library/Mixkit/<category>/<id>_<slug>.flac  and listed in
Mixkit/manifest.csv (id, title, tags, seconds, source page, licence). Nothing here is ever committed.

    python tools/sfx_fetch_mixkit.py                 # the default category list
    python tools/sfx_fetch_mixkit.py --cats bird rain --dry
"""
import argparse, csv, html, os, re, subprocess, sys, time, urllib.request

LIB = os.environ.get('SFX_LIBRARY', 'C:/Users/user/SFX_Library')
UA = 'ApostolicFaith-SFX-fetch/1.0 (personal sound library for the owner\'s own videos)'
CATS = ['ambience', 'animals', 'bird', 'chicken', 'cow', 'crickets', 'crowd', 'desert', 'dog', 'farm', 'fire', 'footsteps',
        'forest', 'garden', 'horse', 'insect', 'medieval-battle', 'morning', 'mountain', 'nature', 'night', 'ocean', 'rain',
        'rivers', 'sea', 'splash', 'storm', 'sword', 'thunder', 'walk', 'water', 'waterfall', 'waves', 'wind', 'wood',
        'voices', 'gasp', 'breathe', 'cloth', 'doors', 'metal', 'page', 'paper', 'whoosh', 'swoosh', 'woosh', 'swish',
        'church', 'choir', 'whip', 'rock', 'drop', 'battle', 'war', 'warfare', 'children', 'cheer', 'applause', 'boat', 'ship',
        'jungle', 'wild', 'lion', 'wolf', 'pig', 'cry', 'laugh', 'eat', 'drink', 'kitchen', 'cooking', 'tools', 'walk', 'hall']
# titles that are modern / cartoon / sci-fi — never fit a Bible-era scene (kept out of the library to keep search clean)
MODERN = re.compile(r'\b(car|cars|traffic|engine|motor|truck|bus|train|tram|plane|airplane|airport|jet|helicopter|phone|cell|'
                    r'computer|laptop|keyboard|mouse click|electric|electronic|digital|robot|sci[- ]?fi|laser|alien|space|'
                    r'game|arcade|video game|cartoon|toon|funny|comic|glitch|notification|alert|alarm|siren|police|ambulance|'
                    r'gun|rifle|pistol|shot|bomb|explosion|grenade|tank|missile|beep|buzzer|ring|ringtone|doorbell|tv|radio|'
                    r'office|hospital|supermarket|restaurant|bar\b|pub|stadium|soccer|basketball|football|skate|bike|'
                    r'motorcycle|tractor|chainsaw|drill|vacuum|microwave|fridge|zipper|plastic|bottle|can\b|soda|elevator|'
                    r'printer|camera|typewriter|clock|tick|cash|coin machine|slot|casino|party horn|firework|whistle blow|'
                    r'magic|spell|fairy|monster|zombie|horror|ghost|scary|evil|demon|creature|dinosaur|dragon|transformer|'
                    r'boing|pop\b|squeak|fart|kiss|baby toy|toy|balloon|bubble wrap|synth|bass drop|dj|record scratch|'
                    r'swing music|guitar|piano|drum|violin|brass|orchestra|music|melody|jingle|intro|outro|logo|'
                    r'hotel|lobby|mall|birthday|conference|auditorium|classroom|stand ?up|shopping|downtown|teenager|city traffic|street traffic|subway|metro|crowd cheering stadium|sport)\b', re.I)
LICENCE = 'Mixkit Sound Effects Free License (commercial OK, no attribution; no redistribution as SFX)'


def get(url, binary=False, tries=3):
    for k in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60)
            data = r.read()
            return data if binary else data.decode('utf8', 'replace')
        except Exception as e:  # noqa
            if k == tries - 1:
                print('  ! failed', url, e)
                return None
            time.sleep(2 + 3 * k)


def items(cat):
    out, page = [], 1
    while page < 30:
        t = get(f'https://mixkit.co/free-sound-effects/{cat}/' + (f'?page={page}' if page > 1 else ''))
        if not t:
            break
        cards = t.split('class="item-grid__item"')[1:]
        if not cards:
            break
        for c in cards:
            m = re.search(r'sfx/(\d+)/\1-preview\.mp3', c)
            ti = re.search(r'item-grid-card__title">\s*(.*?)\s*</h2>', c, re.S)
            du = re.search(r'data-test-id="duration">\s*([\d:]+)', c)
            tags = re.findall(r'href="/free-sound-effects/([a-z-]+)/">', c)
            if m and ti:
                mm, ss = (du.group(1).split(':') + ['0'])[:2] if du else ('0', '0')
                out.append({'id': m.group(1), 'title': html.unescape(ti.group(1)).strip(), 'tags': ' '.join(tags),
                            'seconds': int(mm) * 60 + int(ss), 'cat': cat})
        if f'page={page + 1}' not in t:
            break
        page += 1
        time.sleep(0.6)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cats', nargs='*', default=CATS)
    ap.add_argument('--dry', action='store_true')
    a = ap.parse_args()
    root = os.path.join(LIB, 'Mixkit')
    os.makedirs(root, exist_ok=True)
    man = os.path.join(root, 'manifest.csv')
    seen = {}
    if os.path.exists(man):
        for r in csv.DictReader(open(man, encoding='utf8')):
            seen[r['id']] = r
    rows = dict(seen)
    skipped = 0
    for cat in dict.fromkeys(a.cats):
        lst = items(cat)
        print(f'{cat}: {len(lst)} items')
        for it in lst:
            if it['id'] in rows:
                continue
            if MODERN.search(it['title']):
                skipped += 1
                continue
            slug = re.sub(r'[^a-z0-9]+', '_', it['title'].lower()).strip('_')[:60]
            d = os.path.join(root, cat)
            dst = os.path.join(d, f"{it['id']}_{slug}.flac")
            it.update({'file': os.path.relpath(dst, LIB).replace('\\', '/'),
                       'page': f'https://mixkit.co/free-sound-effects/{cat}/', 'licence': LICENCE})
            if a.dry:
                print('   ', it['id'], it['title'])
                continue
            os.makedirs(d, exist_ok=True)
            if not os.path.exists(dst):
                wav = get(f"https://assets.mixkit.co/active_storage/sfx/{it['id']}/{it['id']}.wav", binary=True)
                if not wav:
                    continue
                tmp = dst[:-5] + '.tmp.wav'
                open(tmp, 'wb').write(wav)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-c:a', 'flac', dst], check=False)
                os.remove(tmp)
                time.sleep(0.4)
            rows[it['id']] = it
        with open(man, 'w', newline='', encoding='utf8') as f:
            w = csv.DictWriter(f, fieldnames=['id', 'title', 'tags', 'seconds', 'cat', 'file', 'page', 'licence'])
            w.writeheader()
            for r in rows.values():
                w.writerow({k: r.get(k, '') for k in w.fieldnames})
    print(f'done: {len(rows)} sounds in the manifest, {skipped} modern titles skipped')


if __name__ == '__main__':
    sys.exit(main())
