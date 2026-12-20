"""THE TAKE PICKER — several takes of one script, scored line by line (Ultra T31, 2026-12-20).

    python tools/take_picker.py docs/<video>/performance_sheet.json --takes voiceover/output/<name>_*_words.json
                                [--audio a.mp3 b.mp3 ...] [--out docs/<video>/takes.md] [--say]

A voice model never reads a script the same way twice, and one take is rarely the best on every line. For each line of the
sheet and each take this tool measures, from the take's word timings (tools/stt.py: what was really HEARD):
  PACE     letters a second inside the line, against that take's own median and the sheet's pace for the line.
           RUSHED = 1.30 x the take's median or more (our Moral v4 glitch was 1.67 x); DRAGS = 0.68 x or less.
  CLARITY  the words heard against the words written. A missing, added or changed word is listed. Words on the
           pronunciation watch list are checked by name. (Timings that came from the generator's own alignment repeat the
           script, so they cannot show a misreading: the tool says so and gives no clarity points.)
  PAUSES   a gap of 0.45 s or more INSIDE a line where the script has no comma, colon or ellipsis = STALL;
           a gap under 0.10 s between two lines = RUN-ON; the ONE planned pause must be 0.40-0.90 s;
           any other gap over 0.60 s = DEAD AIR.
  GLITCH   a word that lasts 3 x longer per letter than the take's median (not counting a word before a pause), or a
           word of six letters or more that is 3 x shorter; with --audio also a drop-out (130 ms or more of silence
           with sound on both sides inside one word: longer than the closure of a "t" or a "k").
Each line gets 0-100 in each take. The BASE take is the one with the best total; a line is taken from another take only
when that take is 12 points or more better AND clean. The splice list is printed as voice_edit_clean.py commands
(cuts inside measured silence, never a time-stretch). Exit 1 when some line has NO clean take: voice that line again.
"""
import argparse, difflib, glob, json, os, re, statistics, subprocess, sys

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NUM = {'125': 'a hundred and twenty-five', '40': 'forty', '15': 'fifteen', '5': 'five'}


SAME = {'st': 'saint', 'mt': 'mount', '&': 'and', 'ok': 'okay'}     # tools/stt.py writes "Saint" as "St."


def norm(w):
    n = re.sub(r"[^a-z0-9']", '', w.lower().replace('\u2019', "'"))
    return SAME.get(n, n)


def load_words(p):
    d = json.load(open(p, encoding='utf-8'))
    w = d if isinstance(d, list) else d.get('words', [])
    return [{'word': x['word'], 'start': float(x['start']), 'end': float(x['end'])} for x in w if norm(x['word'])]


def align(script_tokens, take_words):
    """script token index -> take word index (or None), by longest matching runs"""
    a = [t for t in script_tokens]; b = [norm(x['word']) for x in take_words]
    m = [None] * len(a)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            m[blk.a + k] = blk.b + k
    return m


def energy(audio, sr=16000):
    """level of the take in 10 ms steps (dB) and its loud reference (90th percentile)"""
    import numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', audio, '-ac', '1', '-ar', str(sr), '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, dtype='float32')
    if len(x) < sr:
        return None, None
    hop = int(0.010 * sr); n = len(x) // hop
    e = 20 * np.log10(np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1)) + 1e-9)
    return e, float(np.percentile(e, 90))


def quiet_run(e, ref, t0, t1, drop=35):
    """the longest stretch (seconds) quieter than ref - drop between t0 and t1: the REAL pause, measured in the sound"""
    seg = e[max(0, int(t0 * 100)):max(0, int(t1 * 100))]
    run = best = 0
    for v in seg:
        run = run + 1 if v < ref - drop else 0
        best = max(best, run)
    return best / 100.0


def dropouts(e, ref, spans):
    """A drop-out is silence with SOUND ON BOTH SIDES inside one word, longer than a stop consonant's closure (a "t", "k"
    or "p" is 40-100 ms of near silence). The sound after it must last 80 ms or more inside the same word: word timings
    often carry the pause AFTER a word, and the first breath of the next word is not "sound on both sides"."""
    out = []
    for (s, t, word) in spans:
        if t - s < 0.30:
            continue
        seg = list(e[int((s + 0.04) * 100):int((t - 0.04) * 100)])
        k, n = 0, len(seg)
        while k < n and seg[k] <= ref - 30:
            k += 1
        best = 0
        while k < n:
            if seg[k] < ref - 55:
                j = k
                while j < n and seg[j] < ref - 55:
                    j += 1
                after = 0
                while j + after < n and seg[j + after] > ref - 30:
                    after += 1
                if after >= 8:
                    best = max(best, j - k)
                k = j
            else:
                k += 1
        if best >= 13:
            out.append((round(s, 2), word, best * 10))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('sheet'); ap.add_argument('--takes', nargs='+', required=True); ap.add_argument('--audio', nargs='*', default=[])
    ap.add_argument('--out', default=None); ap.add_argument('--say', action='store_true')
    ap.add_argument('--names', nargs='*', default=[])
    a = ap.parse_args()
    sheet = json.load(open(a.sheet, encoding='utf-8'))
    files = [f for pat in a.takes for f in (sorted(glob.glob(pat)) or [pat])]
    files = [f for f in files if os.path.exists(f)]
    if len(files) < 1:
        sys.exit('TAKES: FAIL  no take files found')
    names = a.names or [re.sub(r'_words$', '', os.path.splitext(os.path.basename(f))[0]) for f in files]
    lines = sheet['lines']
    watch = {}
    pj = os.path.join(ROOT, 'voiceover', 'pronunciations.json')
    if os.path.exists(pj):
        watch = {norm(k): k for k, v in json.load(open(pj, encoding='utf-8'))['words'].items()}
    # script tokens with their line
    stoks, sline, spunct = [], [], []
    for li, r in enumerate(lines):
        for w in r['line'].split():
            if norm(w):
                stoks.append(norm(w)); sline.append(li); spunct.append(bool(re.search(r'[,:;.?!\u2026]|\.\.\.|["\u201c\u201d]', w)))
    planned = (sheet.get('planned_pause_before') or 0) - 1
    lo, hi = sheet.get('pause_range', [0.40, 0.90])
    takes = []
    for ti, f in enumerate(files):
        words = load_words(f)
        m = align(stoks, words)
        heard = ' '.join(norm(x['word']) for x in words)
        from_generator = sum(1 for x in m if x is not None) == len(stoks) and len(words) == len(stoks)
        per_letter = [(x['end'] - x['start']) / max(1, len(norm(x['word']))) for x in words if len(norm(x['word'])) >= 4 and x['end'] > x['start']]
        med_pl = statistics.median(per_letter) if per_letter else 0.08
        res = []
        for li, r in enumerate(lines):
            idx = [i for i in range(len(stoks)) if sline[i] == li]
            got = [m[i] for i in idx if m[i] is not None]
            row = {'li': li, 'flags': [], 'notes': [], 'score': 100.0, 'start': None, 'end': None, 'lps': None}
            miss = [stoks[i] for i in idx if m[i] is None]
            if not got:
                row.update(score=0.0); row['flags'].append('MISSING'); row['notes'].append('the line was not found in this take'); res.append(row); continue
            w0, w1 = min(got), max(got)
            seg = words[w0:w1 + 1]
            row['start'], row['end'] = seg[0]['start'], seg[-1]['end']
            letters = sum(len(norm(x['word'])) for x in seg)
            # pauses inside the line
            inner = 0.0
            for k in range(len(seg) - 1):
                g = seg[k + 1]['start'] - seg[k]['end']
                if g >= 0.16:
                    inner += g
                si = next((i for i in idx if m[i] == w0 + k), None)
                marked = si is not None and spunct[si]
                if g >= 0.45 and not marked:
                    row['flags'].append('STALL'); row['notes'].append(f'{g:.2f} s stop after "{seg[k]["word"]}" where the script has no pause'); row['score'] -= 18
                elif g > 0.60 and marked and not (li == planned):
                    row['flags'].append('DEAD AIR'); row['notes'].append(f'{g:.2f} s after "{seg[k]["word"]}"'); row['score'] -= 10
            span = max(0.05, row['end'] - row['start'] - inner)
            row['lps'] = letters / span
            # clarity
            extra = len(seg) - len(got)
            if miss or extra > 0:
                bad = len(miss) + max(0, extra)
                row['score'] -= min(45, 15 * bad)
                row['flags'].append('WORDS')
                row['notes'].append((f'not heard: {", ".join(miss)}' if miss else '') + ('; ' if miss and extra > 0 else '') + (f'{extra} extra word(s) heard: {" ".join(x["word"] for j, x in enumerate(seg) if (w0 + j) not in got)}' if extra > 0 else ''))
            for i in idx:
                if stoks[i] in watch and m[i] is None:
                    row['notes'].append(f'WATCH WORD "{watch[stoks[i]]}" was not heard as written: listen to it')
            # glitch: a stretched or swallowed word
            for xi, x in enumerate(seg):
                L = len(norm(x['word']))
                if L >= 4 and x['end'] > x['start']:
                    pl = (x['end'] - x['start']) / L
                    # a word before a pause carries the quiet after it in its timing: it is not "stretched"
                    last = x is seg[-1] or bool(re.search(r'[,:;.?!]|\.\.\.', x['word'])) or seg[xi + 1]['start'] - x['end'] >= 0.10
                    if L < 6 and pl < med_pl / 3.0:
                        continue                # short function words ("that", "with") really are that quick
                    if pl > 3.0 * med_pl and not last:
                        row['flags'].append('GLITCH'); row['notes'].append(f'"{x["word"]}" lasts {x["end"] - x["start"]:.2f} s ({pl / med_pl:.1f} x the usual length)'); row['score'] -= 25
                    elif pl < med_pl / 3.0:
                        row['flags'].append('GLITCH'); row['notes'].append(f'"{x["word"]}" is swallowed ({x["end"] - x["start"]:.2f} s)'); row['score'] -= 25
            res.append(row)
        ok = [r['lps'] for r in res if r['lps'] and lines[r['li']]['letters'] >= 14]
        med = statistics.median(ok) if ok else 11.6
        base_lps = sheet.get('base_lps', 11.6)
        for r in res:
            if not r['lps']:
                continue
            L = lines[r['li']]
            want = L['lps'] / base_lps                      # the sheet's pace for this line, as a ratio
            ratio = r['lps'] / med
            short = L['letters'] < 14
            r['ratio'] = ratio
            if ratio >= (1.55 if short else 1.30):
                r['flags'].append('RUSHED'); r['notes'].append(f'{r["lps"]:.1f} letters a second, {ratio:.2f} x this take\'s usual pace'); r['score'] -= 30
            elif ratio <= (0.50 if short else 0.68):
                r['flags'].append('DRAGS'); r['notes'].append(f'{r["lps"]:.1f} letters a second, {ratio:.2f} x this take\'s usual pace'); r['score'] -= 15
            if not short:
                r['score'] -= min(12, 40 * abs(ratio - want))   # how far from the sheet's pace
        # gaps between lines: measured in the SOUND when the audio is given (word timings often put the pause inside the
        # word before it, so a gap of "0.02 s" between two timings can be a real half-second pause)
        E, ref = energy(a.audio[ti]) if ti < len(a.audio) and os.path.exists(a.audio[ti]) else (None, None)
        for li in range(1, len(lines)):
            p, c = res[li - 1], res[li]
            if p['end'] is None or c['start'] is None:
                continue
            g = c['start'] - p['end']
            if E is not None:
                g = max(g, quiet_run(E, ref, p['end'] - 0.9, c['start'] + 0.12))
            c['gap'] = g
            if li == planned:
                if g < lo:
                    c['flags'].append('NO PAUSE'); c['notes'].append(f'the planned pause is only {g:.2f} s (wanted {lo:.2f}-{hi:.2f})'); c['score'] -= 12
                elif g > hi:
                    c['flags'].append('DEAD AIR'); c['notes'].append(f'the planned pause is {g:.2f} s (wanted {lo:.2f}-{hi:.2f})'); c['score'] -= 10
            elif g < 0.10:
                c['flags'].append('RUN-ON'); c['notes'].append(f'only {g:.2f} s after the line before'); c['score'] -= 8
            elif g > 0.60:
                c['flags'].append('DEAD AIR'); c['notes'].append(f'{g:.2f} s of nothing before this line (tighten it: voice_edit_clean.py --cap 0.48)'); c['score'] -= 6
        drops = None
        if E is not None:
            drops = dropouts(E, ref, [(x['start'], x['end'], x['word']) for x in words])
            for (s, word, ms) in drops or []:
                r = next((r for r in res if r['start'] is not None and r['start'] <= s <= r['end']), None)
                if r:
                    # before a pause the timing of a word often runs into the pause and the next word's first sound:
                    # that cannot be told from a real drop-out by numbers, so it is a LISTEN note, not a glitch
                    if re.search(r'[,:;.?!]|\.\.\.', word):
                        r['flags'].append('LISTEN'); r['notes'].append(f'{ms} ms of silence inside the timing of "{word}" at {s:.2f} s: probably the pause after it; listen once'); r['score'] -= 4
                    else:
                        r['flags'].append('GLITCH'); r['notes'].append(f'{ms} ms drop-out inside "{word}" at {s:.2f} s'); r['score'] -= 25
        for r in res:
            r['score'] = max(0.0, round(r['score'], 1)); r['clean'] = not any(f in ('RUSHED', 'GLITCH', 'WORDS', 'MISSING', 'STALL') for f in r['flags'])
        takes.append({'name': names[ti], 'file': f, 'res': res, 'total': round(sum(r['score'] for r in res) / len(res), 1), 'med': med, 'from_generator': from_generator,
                      'audio': a.audio[ti] if ti < len(a.audio) else None, 'dur': words[-1]['end'] if words else 0, 'drops': drops})
    # ---- the pick
    base = max(range(len(takes)), key=lambda i: (sum(1 for r in takes[i]['res'] if r['clean']), takes[i]['total']))
    pick, unclean = [], []
    for li in range(len(lines)):
        b = takes[base]['res'][li]
        best = max(range(len(takes)), key=lambda i: (takes[i]['res'][li]['clean'], takes[i]['res'][li]['score']))
        o = takes[best]['res'][li]
        use = best if (o['clean'] and (not b['clean'] or o['score'] >= b['score'] + 12)) and best != base else base
        pick.append(use)
        if not takes[use]['res'][li]['clean']:
            unclean.append(li)
    # ---- report
    T = [f'# Takes: {sheet["name"]}', '', f'{len(takes)} take(s) of {len(lines)} lines, scored from what was heard in each take.', '']
    if any(t['from_generator'] for t in takes):
        T += ['**Note:** ' + ', '.join(t['name'] for t in takes if t['from_generator']) + ' have timings that repeat the script word for word. If they came from the generator and not from speech-to-text, a misread word cannot show: run `tools/stt.py` on the audio for a real clarity check.', '']
    T += ['| Take | Length | Score | Clean lines | Usual pace (letters/s) | Flags |', '|---|---|---|---|---|---|']
    for i, t in enumerate(takes):
        fl = {}
        for r in t['res']:
            for f in set(r['flags']):
                fl[f] = fl.get(f, 0) + 1
        T.append(f"| {t['name']}{' **(base)**' if i == base else ''} | {t['dur']:.1f} s | {t['total']} | {sum(1 for r in t['res'] if r['clean'])}/{len(lines)} | {t['med']:.1f} | {', '.join(f'{k} x{v}' for k, v in sorted(fl.items())) or 'none'} |")
    T += ['', '## Line by line', '', '| # | Line | ' + ' | '.join(t['name'] for t in takes) + ' | Use |', '|---|---|' + '---|' * (len(takes) + 1)]
    for li, L in enumerate(lines):
        cells = []
        for t in takes:
            r = t['res'][li]
            cells.append(f"{r['score']:.0f}" + (' ' + '/'.join(sorted(set(r['flags']))) if r['flags'] else ''))
        T.append(f"| {li + 1} | {L['line'][:54]}{'…' if len(L['line']) > 54 else ''} | " + ' | '.join(cells) + f" | **{takes[pick[li]]['name']}**{' (NOT CLEAN)' if li in unclean else ''} |")
    T += ['', '## What was flagged', '']
    for t in takes:
        ns = [(r['li'] + 1, n) for r in t['res'] for n in r['notes']]
        T.append(f"**{t['name']}**" + ('' if ns else ': nothing'))
        T += [f'- line {k}: {n}' for k, n in ns]
        # The one rushed sentence the owner ever HEARD (Moral v4) measured only 1.10 x its take's pace: numbers alone
        # would not have found it. So the quickest lines are always listed, flagged or not, for the ear to judge.
        quick = sorted([r for r in t['res'] if r.get('ratio') and lines[r['li']]['letters'] >= 14], key=lambda r: -r['ratio'])[:4]
        if quick:
            T.append('- LISTEN FIRST (the quickest lines of this take, flagged or not): ' + '; '.join(f"line {r['li'] + 1} ({r['ratio']:.2f} x)" for r in quick))
        T.append('')
    swaps = [li for li in range(len(lines)) if pick[li] != base]
    T += ['## The edit', '', f"Base take: **{takes[base]['name']}** (`{takes[base]['file'].replace(chr(92), '/')}`)."]
    cmds = []
    if swaps:
        T += ['', 'Lines to take from another take (cut each clip out INSIDE the silence around it, then splice; never stretch):', '']
        for li in swaps:
            o, b = takes[pick[li]], takes[base]
            ro, rb = o['res'][li], b['res'][li]
            T.append(f"- line {li + 1} from **{o['name']}** ({ro['score']:.0f} against {rb['score']:.0f}{', base flagged ' + '/'.join(sorted(set(rb['flags']))) if rb['flags'] else ''}): {o['name']} {ro['start']:.2f}-{ro['end']:.2f} s replaces base {rb['start']:.2f}-{rb['end']:.2f} s")
            if o['audio'] and b['audio']:
                clip = f"out/takes/{sheet['name']}_L{li + 1}_{o['name']}.wav"
                cmds.append(f"ffmpeg -y -v error -ss {max(0, ro['start'] - 0.06):.2f} -to {ro['end'] + 0.10:.2f} -i {o['audio']} {clip}")
                cmds.append(f"#   then: python tools/voice_edit_clean.py <base> <base words> out.wav out_words.json --replace {rb['start']:.2f} {rb['end']:.2f} {clip} <clip words>")
        if cmds:
            T += ['', '```', 'mkdir -p out/takes'] + cmds + ['```']
    else:
        T += ['', 'No line is better in another take by 12 points or more: use the base take whole.']
    T += ['', '**Splice rules:** cut only inside silence of 0.18 s or more on both sides; keep 60 ms before the first sound and 100 ms after the last; an equal-power crossfade of 20-30 ms; the clip and its neighbours within 1.5 LU of each other; after the edit run `tools/stt.py` again and `tools/qa_pacing.py`; NEVER time-stretch.', '']
    if unclean:
        T += ['## Lines with no clean take: voice these again', ''] + [f"- line {li + 1}: {lines[li]['line']}  ({'; '.join(takes[pick[li]]['res'][li]['notes']) or 'see above'})" for li in unclean] + ['']
    verdict = 'FAIL' if unclean else 'PASS'
    T += [f'**Verdict: {verdict}.** ' + (f'{len(unclean)} line(s) have no take without a rushed, glitchy, stalled or misread moment.' if unclean else 'Every line has a clean take.')]
    out = a.out or os.path.join(os.path.dirname(a.sheet), 'takes.md')
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    open(out, 'w', encoding='utf-8').write('\n'.join(T) + '\n')
    json.dump({'base': takes[base]['name'], 'pick': [takes[i]['name'] for i in pick], 'unclean': [li + 1 for li in unclean],
               'takes': [{'name': t['name'], 'total': t['total'], 'lines': [{'score': r['score'], 'flags': sorted(set(r['flags'])), 'start': r['start'], 'end': r['end']} for r in t['res']]} for t in takes]},
              open(os.path.splitext(out)[0] + '.json', 'w', encoding='utf-8'), indent=1)
    print(f"TAKES: {verdict}  base {takes[base]['name']} ({takes[base]['total']}), {len(swaps)} line(s) from other takes, {len(unclean)} line(s) with no clean take  -> {os.path.relpath(out, ROOT).replace(os.sep, '/')}")
    for t in takes:
        print(f"  {t['name']:<14} score {t['total']:>5}  clean {sum(1 for r in t['res'] if r['clean'])}/{len(lines)}")
    if a.say:
        print('\n'.join(T))
    sys.exit(1 if unclean else 0)


if __name__ == '__main__':
    main()
