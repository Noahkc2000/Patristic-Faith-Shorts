"""Fetch PUBLIC-DOMAIN / CC0 (and, separately, CC BY) sound recordings from Wikimedia Commons into the OUTSIDE-OneDrive library
(sound-design skill, 2026-12-18). Animals, birds of the Levant, water, wind, fire, crowds, the shofar…

Licence handling (read from each file's own Commons metadata, never guessed):
  • Public domain / PD-* / CC0           → SFX_Library/Commons_PD/<query>/…     use freely, no credit needed
  • CC BY (2.0/2.5/3.0/4.0, no SA)       → SFX_Library/Commons_CCBY/<query>/…   allowed commercially WITH a credit line
                                           (the credit for each file is in manifest.csv → paste into the pinned comment)
  • CC BY-SA, GFDL, NC, anything else    → skipped (share-alike / non-commercial terms don't fit a monetised video)
The Commons API is meant for scripts (https://www.mediawiki.org/wiki/API:Etiquette): one request at a time, a descriptive UA.

    python tools/sfx_fetch_commons.py                  # default query list
    python tools/sfx_fetch_commons.py --q "shofar" --max 20
"""
import argparse, csv, json, os, re, subprocess, sys, time, urllib.parse, urllib.request

LIB = os.environ.get('SFX_LIBRARY', 'C:/Users/user/SFX_Library')
UA = 'ApostolicFaithSFX/1.0 (personal sound library for the owner\'s own videos; python urllib)'
API = 'https://commons.wikimedia.org/w/api.php'
QUERIES = {
    # animals of the Bible world
    'sheep': 'sheep bleating', 'goat': 'goat', 'donkey': 'donkey braying', 'camel': 'camel', 'cattle': 'cow mooing',
    'ox': 'cattle', 'rooster': 'rooster crowing', 'chicken': 'chicken hen', 'dog': 'dog barking', 'horse': 'horse',
    'jackal': 'golden jackal', 'wolf': 'wolf howl', 'lion': 'lion roar', 'bees': 'bees buzzing', 'frog': 'frog croaking',
    'cricket': 'cricket chirping', 'cicada': 'cicada', 'owl': 'owl',
    # birds of the Levant (by place)
    'sparrow': 'Passer domesticus', 'rock_dove': 'Columba livia', 'collared_dove': 'Streptopelia decaocto',
    'turtle_dove': 'Streptopelia turtur', 'laughing_dove': 'Spilopelia senegalensis', 'swallow': 'Hirundo rustica',
    'swift': 'Apus apus', 'crested_lark': 'Galerida cristata', 'skylark': 'Alauda arvensis', 'gull': 'Larus gull',
    'hooded_crow': 'Corvus cornix', 'raven': 'Corvus corax', 'bulbul': 'Pycnonotus', 'nightingale': 'Luscinia megarhynchos',
    'blackbird': 'Turdus merula', 'hoopoe': 'Upupa epops', 'kite': 'Milvus migrans', 'heron': 'Ardea cinerea',
    'sunbird': 'Cinnyris osea', 'stork': 'Ciconia ciconia', 'quail': 'Coturnix coturnix', 'partridge': 'Alectoris chukar',
    # elements and places
    'wind': 'wind sound', 'waves': 'waves shore', 'lake': 'lake water lapping', 'stream': 'stream brook water',
    'rain': 'rain sound', 'thunder': 'thunder', 'fire': 'fire crackling', 'footsteps': 'footsteps', 'crowd': 'crowd',
    'market': 'market ambience', 'bazaar': 'bazaar', 'souk': 'souk', 'jerusalem': 'Jerusalem ambience', 'cave': 'cave dripping',
    'shofar': 'shofar', 'church_interior': 'church interior ambience', 'boat_oars': 'rowing boat', 'rope': 'rope creak',
    'well': 'well water bucket', 'grinding': 'grinding grain', 'sandals': 'walking gravel',
    # Felix Blume's professional field recordings (released CC0 on Freesound, many mirrored on Commons)
    'fb_market': 'felix-blume market', 'fb_crowd': 'felix-blume crowd', 'fb_birds': 'felix-blume birds',
    'fb_sea': 'felix-blume sea', 'fb_wind': 'felix-blume wind', 'fb_animals': 'felix-blume animals', 'fb_donkey': 'felix-blume donkey',
    'fb_sheep': 'felix-blume sheep', 'fb_goats': 'felix-blume goats', 'fb_church': 'felix-blume church', 'fb_people': 'felix-blume people',
    'fb_desert': 'felix-blume desert', 'fb_village': 'felix-blume village', 'fb_night': 'felix-blume night', 'fb_water': 'felix-blume water',
    'fb_rooster': 'felix-blume rooster', 'fb_dogs': 'felix-blume dogs', 'fb_fire': 'felix-blume fire', 'fb_boat': 'felix-blume boat',
    'fb_morocco': 'felix-blume morocco', 'fb_mexico': 'felix-blume procession', 'fb_prayer': 'felix-blume prayer',
}
# spoken-word pronunciations, Wikipedia read-alouds, podcasts, game reviews: not sound effects
JUNK = re.compile(r'^File:([A-Za-z]{2,3}(-[A-Za-z]{2,4})?-|LL-Q)|spoken|wikipedia|article|pronunciation|podcast|interview|lecture|music|anthem|kong|mario|\.(mid|midi)$', re.I)
PD = re.compile(r'^(public domain|pd|cc0|cc-zero|cc zero)', re.I)
CCBY = re.compile(r'^cc[ -]by[ -]?(2\.0|2\.5|3\.0|4\.0)?$', re.I)


def api(params, tries=4):
    params = {**params, 'format': 'json', 'formatversion': '2'}
    url = API + '?' + urllib.parse.urlencode(params)
    for k in range(tries):
        try:
            time.sleep(2.0)   # polite: one request every ~2 s (Wikimedia API rate limits)
            raw = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60).read()
            return json.loads(raw)
        except Exception as e:  # noqa — HTTP 429 / 'too many requests' page → back off a full minute
            if k == tries - 1:
                print('  ! api failed', e)
                return {}
            time.sleep(60 * (k + 1))


def strip_html(s):
    return re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', s or '')).strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--q', nargs='*', help='extra free-text queries (folder = query)')
    ap.add_argument('--only', nargs='*', help='only these keys of the default list')
    ap.add_argument('--max', type=int, default=25, help='files per query')
    ap.add_argument('--maxdur', type=float, default=600)
    a = ap.parse_args()
    qs = {k: v for k, v in QUERIES.items() if not a.only or k in a.only}
    for q in a.q or []:
        qs[re.sub(r'[^a-z0-9]+', '_', q.lower())] = q
    os.makedirs(LIB, exist_ok=True)
    man = os.path.join(LIB, 'commons_manifest.csv')
    rows = {}
    if os.path.exists(man):
        for r in csv.DictReader(open(man, encoding='utf8')):
            rows[r['title']] = r
    stats = {'pd': 0, 'ccby': 0, 'skipped_licence': 0}
    for key, q in qs.items():
        d = api({'action': 'query', 'generator': 'search', 'gsrnamespace': 6, 'gsrsearch': f'filetype:audio {q}', 'gsrlimit': a.max,
                 'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata'})
        pages = (d.get('query') or {}).get('pages') or []
        got = 0
        for p in pages:
            title = p.get('title', '')
            ii = (p.get('imageinfo') or [{}])[0]
            em = ii.get('extmetadata') or {}
            lic = strip_html((em.get('LicenseShortName') or {}).get('value', ''))
            dur = float(ii.get('duration') or 0)
            if title in rows:
                continue
            if JUNK.search(title) or (dur and dur < 0.4):
                continue
            tier = 'pd' if PD.match(lic) else 'ccby' if CCBY.match(lic.replace('CC BY', 'CC-BY')) or CCBY.match(lic) else None
            if not tier:
                stats['skipped_licence'] += 1
                continue
            if dur and dur > a.maxdur:
                continue
            artist = strip_html((em.get('Artist') or {}).get('value', ''))[:160]
            desc = strip_html((em.get('ImageDescription') or {}).get('value', ''))[:200]
            base = re.sub(r'[^A-Za-z0-9._-]+', '_', title.split(':', 1)[1])
            base = os.path.splitext(base)[0][:90]
            folder = os.path.join(LIB, 'Commons_PD' if tier == 'pd' else 'Commons_CCBY', key)
            os.makedirs(folder, exist_ok=True)
            dst = os.path.join(folder, base + '.flac')
            if not os.path.exists(dst):
                data = None
                for k in range(4):   # upload.wikimedia.org answers 429 when downloads come too fast: wait and retry
                    try:
                        time.sleep(4.0)
                        data = urllib.request.urlopen(urllib.request.Request(ii['url'].split('?')[0], headers={'User-Agent': UA}), timeout=120).read()
                        break
                    except Exception as e:  # noqa
                        print('  ! dl failed', title, e, '- retry' if k < 3 else '- give up')
                        time.sleep(45 * (k + 1))
                if data is None:
                    continue
                ext = os.path.splitext(ii['url'])[1] or '.bin'
                tmp = dst[:-5] + '.tmp' + ext
                open(tmp, 'wb').write(data)
                r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-vn', '-c:a', 'flac', dst])
                os.remove(tmp)
                if r.returncode or not os.path.exists(dst):
                    continue
                time.sleep(0.5)
            rows[title] = {'title': title, 'key': key, 'query': q, 'tier': tier, 'licence': lic, 'artist': artist,
                           'credit': f'"{title[5:]}" by {artist or "unknown"}, {lic}, via Wikimedia Commons',
                           'source': p.get('canonicalurl') or 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_')),
                           'description': desc, 'file': os.path.relpath(dst, LIB).replace('\\', '/')}
            stats[tier] += 1
            got += 1
        print(f'{key:16s} {q!r}: {len(pages)} found, {got} new')
        with open(man, 'w', newline='', encoding='utf8') as f:
            w = csv.DictWriter(f, fieldnames=['title', 'key', 'query', 'tier', 'licence', 'artist', 'credit', 'source', 'description', 'file'])
            w.writeheader()
            for r in rows.values():
                w.writerow({k: r.get(k, '') for k in w.fieldnames})
        time.sleep(0.5)
    print('done', stats, 'total in manifest', len(rows))


if __name__ == '__main__':
    sys.exit(main())
