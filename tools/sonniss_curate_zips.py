"""Pick the Bible-world sounds out of Sonniss #GameAudioGDC bundle ZIPs WITHOUT unpacking the whole bundle (sound-design
skill, 2026-12-18).

WHY: the free Sonniss GDC bundles (2015–2026, royalty-free, commercial use, no credit — licence in ../afa-sfx-private/
LICENSE_SONNISS.md) are 20–30 GB a year, mostly modern/sci-fi. Their download page sits behind a Cloudflare human check, so
the OWNER downloads a part in his own browser (https://sonniss.com/gameaudiogdc/ → a year → "Part N"), then runs this. It
reads the zip's table of contents, keeps only files whose name/folder match our needs (UCS categories + Bible-world words,
never modern), converts each to FLAC (≤ 48 kHz, ≤ 150 s) into C:/Users/user/SFX_Library/Sonniss_<bundle>/<pack>/…, writes
a manifest, and (with --delete-zip) deletes the multi-GB zip afterwards so the disk does not fill.

    python tools/sonniss_curate_zips.py "C:/Users/user/Downloads/Sonniss.com-GDC2024-GameAudioBundle1of9.zip" --dry
    python tools/sonniss_curate_zips.py "C:/Users/user/Downloads/Sonniss.com-GDC2024-GameAudioBundle*.zip" --delete-zip
Then: python tools/sfx_index.py  (re-index) · python tools/sfx_find.py "donkey bray"

LICENCE REMINDER: private use in the owner's own videos only — never commit, share, publish, sell the files or feed them to AI.
"""
import argparse, csv, glob, io, os, re, subprocess, sys, tempfile, zipfile

LIB = os.environ.get('SFX_LIBRARY', 'C:/Users/user/SFX_Library')
AUDIO = re.compile(r'\.(wav|flac|aif|aiff|ogg|mp3)$', re.I)
# UCS category prefixes (CatID at the start of the file name, e.g. "AMBMrkt_", "WATRLap_") that belong to our world
UCS_KEEP = ('AMB', 'WATR', 'WIND', 'BIRD', 'ANML', 'CRWD', 'FEET', 'FOLY', 'CLOTH', 'FIRE', 'ROCK', 'WOOD', 'WEAP', 'ROPE', 'BOAT',
            'DOOR', 'PAPR', 'CERM', 'RAIN', 'THUN', 'WTHR', 'WEATH', 'NATR', 'INSCT', 'INSC', 'HORS', 'FARM', 'DIRT', 'GRAV', 'LEATH',
            'LETHR', 'MOVE', 'VOX', 'HMN', 'CHAIN', 'GORE_NO', 'BELL', 'MUSC_NO', 'BOWS', 'ARMR', 'SWRD')
WANT = re.compile(r'\b(market|bazaar|souk|desert|village|courtyard|church|cathedral|monaster|chapel|cave|tomb|crypt|catacomb|'
                  r'sheep|lamb|goat|donkey|mule|camel|horse|cow|cattle|ox|bull|rooster|chicken|hen|dove|pigeon|sparrow|swallow|'
                  r'lark|gull|crow|raven|owl|kite|hawk|eagle|stork|heron|cricket|cicada|frog|bee|fly|flies|jackal|wolf|lion|dog|'
                  r'lake|shore|beach|wave|waves|surf|lapping|ripple|stream|river|brook|spring|well|water|rain|thunder|storm|wind|gust|'
                  r'breeze|oar|rowing|row boat|rowboat|sail|sailing|mast|rope|creak|hull|wooden boat|fishing|net|'
                  r'sandal|barefoot|footstep|footsteps|steps|gravel|dirt|sand|stone|rock|pebble|mud|grass|leaves|'
                  r'cloth|robe|linen|wool|leather|armor|armour|chainmail|mail|sword|spear|shield|sling|bow|arrow|whip|'
                  r'fire|torch|campfire|bonfire|ember|oil lamp|candle|flame|pottery|clay|ceramic|jar|amphora|pot|grain|mill|'
                  r'grind|bucket|scroll|parchment|page|book|chisel|hammer|saw|plane|carpentr|wood|timber|log|anvil|forge|coin|'
                  r'crowd|walla|murmur|chatter|gasp|sigh|breath|breathing|weep|crying|sob|laugh|whisper|cheer|applause|'
                  r'shofar|ram.?s horn|lyre|harp|frame drum|bell|door|gate|wooden|latch|bolt|chain|cart|wheel|hoof|hooves|'
                  r'gallop|trot|bray|bleat|moo|neigh|bark|crow(ing)?|chirp|song|birdsong|dawn|morning|night|insects|'
                  r'room tone|roomtone|interior|hall|cellar|stairs|forest|meadow|field|hill|mountain|valley|olive|orchard|'
                  r'garden|farm|barn|stable|tent|camp|battle|army|march|soldiers)\b', re.I)
MODERN = re.compile(r'\b(car|cars|traffic|engine|motor|truck|bus|train|tram|subway|metro|plane|aircraft|airplane|airport|jet|'
                    r'helicopter|drone|phone|computer|laptop|keyboard|electric|electronic|digital|robot|sci.?fi|laser|alien|'
                    r'space|spaceship|ufo|game ui|ui|interface|menu|button|click|beep|glitch|notification|alarm|siren|police|'
                    r'gun|guns|rifle|pistol|shotgun|bullet|ammo|reload|grenade|explosion|missile|tank|cannon|mortar|'
                    r'plastic|zipper|velcro|bottle|can|soda|fridge|microwave|vacuum|printer|camera|typewriter|clock|tick|'
                    r'cash|casino|slot|cartoon|toon|comic|magic|spell|fairy|monster|zombie|horror|ghost|demon|creature|'
                    r'dinosaur|dragon|synth|bass drop|riser|impact hit|trailer|braam|cinematic|whoosh|swoosh|transition|'
                    r'city|urban|highway|street traffic|construction|factory|industrial|office|hospital|supermarket|mall|'
                    r'stadium|sport|soccer|football|basketball|skate|bike|bicycle|motorcycle|tractor|chainsaw|drill|'
                    r'kitchen appliance|blender|toilet|shower|elevator|escalator|tv|radio|television|siren|fireworks|'
                    r'english|american|spanish|french|german|italian|nigerian|japanese|chinese|russian|announcer|toilet|train|hotel|cruise|paintball|'
                    r'dinosaurs?|raptor|t rex|anime|detective|lightbulb|tannoy|water polo|music box|carabiner|climbing|stairwell|'
                    r'grand central|respirator|scientist|cinema|spectator|tape measure|spring wire|custom lines|ice field|pool)\b', re.I)
LICENCE = 'Sonniss #GameAudioGDC bundle licence (royalty-free, commercial, no attribution; PRIVATE — no redistribution, no AI)'


def keep(path):
    name = os.path.basename(path)
    if not AUDIO.search(name):
        return False
    hay = path.replace('_', ' ').replace('-', ' ')
    if MODERN.search(hay):
        return False
    cat = re.match(r'([A-Z]{3,6})[A-Za-z]*_', name)
    return bool((cat and cat.group(1).startswith(UCS_KEEP)) or WANT.search(hay))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('zips', nargs='+')
    ap.add_argument('--dry', action='store_true', help='only list what would be kept')
    ap.add_argument('--max-sec', type=float, default=150)
    ap.add_argument('--delete-zip', action='store_true', help='delete each zip after its picks are extracted')
    a = ap.parse_args()
    files = [f for z in a.zips for f in (glob.glob(z) or [z])]
    man_path = os.path.join(LIB, 'sonniss_manifest.csv')
    rows = {}
    if os.path.exists(man_path):
        for r in csv.DictReader(open(man_path, encoding='utf8')):
            rows[r['file']] = r
    for zp in files:
        bundle = re.sub(r'[^A-Za-z0-9]+', '_', os.path.splitext(os.path.basename(zp))[0]).strip('_')
        year = (re.search(r'20\d\d', bundle) or [''])[0] or 'GDC2015'
        z = zipfile.ZipFile(zp)
        members = [m for m in z.infolist() if not m.is_dir()]
        picks = [m for m in members if keep(m.filename)]
        mb = sum(m.file_size for m in picks) / 1e6
        print(f'{os.path.basename(zp)}: {len(members)} files, keep {len(picks)} ({mb:.0f} MB raw)')
        if a.dry:
            for m in picks[:400]:
                print('   ', m.filename)
            continue
        for m in picks:
            parts = m.filename.replace('\\', '/').split('/')
            pack = re.sub(r'[^A-Za-z0-9 ._-]+', '', parts[-2] if len(parts) > 1 else 'misc').strip()[:80] or 'misc'
            base = re.sub(r'[^A-Za-z0-9._-]+', '_', os.path.splitext(parts[-1])[0])[:120]
            dst = os.path.join(LIB, f'Sonniss_{year}', pack, base + '.flac')
            rel = os.path.relpath(dst, LIB).replace('\\', '/')
            if os.path.exists(dst):
                continue
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with tempfile.TemporaryDirectory() as td:
                src = os.path.join(td, 'in' + os.path.splitext(parts[-1])[1])
                with z.open(m) as fi, open(src, 'wb') as fo:
                    while True:
                        b = fi.read(1 << 20)
                        if not b:
                            break
                        fo.write(b)
                cmd = ['ffmpeg', '-v', 'error', '-y', '-i', src, '-t', str(a.max_sec), '-af', 'aresample=resampler=soxr',
                       '-ar', '48000', '-c:a', 'flac', '-sample_fmt', 's16' if m.file_size < 4e6 else 's32', dst]
                subprocess.run(cmd)
            if os.path.exists(dst):
                rows[rel] = {'file': rel, 'bundle': bundle, 'pack': pack, 'original': m.filename, 'licence': LICENCE}
        z.close()
        with open(man_path, 'w', newline='', encoding='utf8') as f:
            w = csv.DictWriter(f, fieldnames=['file', 'bundle', 'pack', 'original', 'licence'])
            w.writeheader()
            for r in rows.values():
                w.writerow(r)
        if a.delete_zip:
            os.remove(zp)
            print('  deleted', zp)
    print('manifest:', man_path, len(rows), 'files')


if __name__ == '__main__':
    sys.exit(main())
