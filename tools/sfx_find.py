"""Search the sound index (docs/SFX_INDEX.json, built by tools/sfx_index.py) — sound-design skill, 2026-12-18.

    python tools/sfx_find.py "donkey bray"
    python tools/sfx_find.py "market crowd" --ambience --min-dur 30
    python tools/sfx_find.py "footsteps gravel" --max-dur 2 --lic cc0 mixkit filmcow
    python tools/sfx_find.py "gull" --json            # machine-readable (for scripts)
Every word must match a tag or the path (prefix match: "foot" finds footsteps). Modern sounds (cars, phones, UI, guns…) are
hidden unless --modern. Results are ranked by: how many words hit tags (not just the path), a licence preference
(cc0 > filmcow > mixkit > sonniss-private > ccby), then length fit. The LICENCE column says what you must do (ccby = credit!).
"""
import argparse, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IDX = os.path.join(ROOT, 'docs', 'SFX_INDEX.json')
LIC_RANK = {'cc0': 0, 'filmcow': 1, 'mixkit': 2, 'sonniss-private': 2, 'mixed': 3, 'ccby': 4}


def load():
    if not os.path.exists(IDX):
        sys.exit('no index yet — run: python tools/sfx_index.py')
    return json.load(open(IDX, encoding='utf8'))['files']


def search(files, query, max_dur=None, min_dur=None, ambience=False, oneshot=False, lic=None, modern=False, limit=25):
    words = [w for w in re.findall(r'[a-z0-9]+', query.lower()) if w]
    res = []
    for e in files:
        if e.get('modern') and not modern:
            continue
        if max_dur is not None and e['dur'] > max_dur:
            continue
        if min_dur is not None and e['dur'] < min_dur:
            continue
        if ambience and e['kind'] != 'ambience':
            continue
        if oneshot and e['kind'] != 'oneshot':
            continue
        if lic and e['lic'] not in lic:
            continue
        tags = e['tags']
        hay = (e['rel'] + ' ' + e.get('desc', '')).lower()
        score = 0
        ok = True
        for w in words:
            if any(t == w for t in tags):
                score += 3
            elif any(t.startswith(w) for t in tags):
                score += 2
            elif w in hay:
                score += 1
            else:
                ok = False
                break
        if not ok:
            continue
        score -= LIC_RANK.get(e['lic'], 3) * 0.4
        res.append((score, e))
    res.sort(key=lambda r: (-r[0], r[1]['dur']))
    return [e for _, e in res[:limit]]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('query')
    ap.add_argument('--max-dur', type=float)
    ap.add_argument('--min-dur', type=float)
    ap.add_argument('--ambience', action='store_true', help='beds/loops only (≥ 20 s or tagged ambience)')
    ap.add_argument('--oneshot', action='store_true')
    ap.add_argument('--lic', nargs='*', help='allowed licence tiers: cc0 filmcow mixkit sonniss-private ccby mixed')
    ap.add_argument('--modern', action='store_true', help='include modern sounds')
    ap.add_argument('-n', type=int, default=25)
    ap.add_argument('--json', action='store_true')
    a = ap.parse_args()
    hits = search(load(), a.query, a.max_dur, a.min_dur, a.ambience, a.oneshot, a.lic, a.modern, a.n)
    if a.json:
        print(json.dumps(hits, ensure_ascii=False, indent=1))
        return
    if not hits:
        print('no match — try fewer/shorter words, or --modern, or re-index (python tools/sfx_index.py)')
        return
    print(f'{"sec":>6} {"LUFS":>6} {"peak":>5}  {"licence":15} path')
    for e in hits:
        lu = '' if e['lufs'] is None else f"{e['lufs']:.0f}"
        pk = '' if e['peak'] is None else f"{e['peak']:.0f}"
        print(f"{e['dur']:6.1f} {lu:>6} {pk:>5}  {e['lic']:15} {e['path']}")
        if e.get('desc'):
            print(f"{'':37}{e['desc'][:100]}")
        if e.get('credit'):
            print(f"{'':37}CREDIT: {e['credit'][:120]}")


if __name__ == '__main__':
    sys.exit(main())
