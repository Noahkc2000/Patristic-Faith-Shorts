"""THE PERFORMANCE SHEET — how each line of a script should be READ (Ultra T31, 2026-12-20).

    python tools/voice_sheet.py voiceover/scripts/<name>.txt --name <video> [--pause-before "Others can bury"]
                                [--hook-lines 2] [--wpm 157] [--stress "First" "later"] [--tags]

Writes docs/<video>/performance_sheet.md (for the person or the voice model that reads) and .json (for
tools/take_picker.py). For every line it gives:
  ROLE     hook / set-up / turn / beat / quote / question / payoff
  PACE     words a minute for THIS line (the channel's measured average is 157; the hook is quicker, a one-word beat and the
           last line are slower)
  STRESS   the one or two words that carry the line (the last content word by default; a contrast word, a number or a
           "not / never / first / only" word wins; give your own with --stress)
  PAUSE    the ONE planned pause of the video (before the last line unless --pause-before says otherwise) and the
           ordinary sentence gaps (0.20-0.40 s; nothing over 0.48 s anywhere else)
and, at the end, the TEXT TO SEND to the voice model: the script with the pronunciation list applied and the planned pause
written the way the model in use understands it ("..." by default; --tags writes [pause] instead).

The sheet is advice with numbers, not an edit: it never changes the script file. Never time-stretch a voice to meet a
pace (owner rule): a line that misses its pace is re-voiced (take_picker.py says which).
"""
import argparse, json, os, re, sys

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PRON = os.path.join(ROOT, 'voiceover', 'pronunciations.json')
BASE_WPM = 157          # the channel's overall average, pauses included
BASE_LPS = 11.6          # letters a second INSIDE a sentence: the median of six finished voiceovers (Joseph 11.7, Forgive 12.1,
                        # Goliath 10.5, Christmas 14.0, Santa 11.0, Hell 11.6). Letters, not words: 'God' and 'spiritually' are both one word.
STOP = set('''a an the and or but so then if of to in on at by for with from as is are was were be been being am do does did has have had
it its this that these those he she they we you i me him her them us his their our your my not no nor yes there here what who whom
which when where why how than too very just also only already still even ever never can could would should will shall may might must
let lets go goes went say says said tell tells told ask asks asked put puts take takes took got get gets about into over under up
down out off again'''.split())
CONTRAST = set('not never no nobody nothing none only first last already still later now always every all one alone but instead'.split())
TURN = ('but', 'then', 'so', 'yet', 'until', 'instead', 'and yet')


def norm(w):
    return re.sub(r"[^a-z0-9']", '', w.lower())


ABBR = {'st.', 'mt.', 'dr.', 'mr.', 'mrs.', 'vs.', 'c.', 'a.d.', 'b.c.'}


def sentences(line):
    """split a paragraph at sentence ends; an ellipsis ends a sentence only when a capital or a quote follows"""
    toks, out, cur = line.split(), [], []
    for i, w in enumerate(toks):
        cur.append(w)
        nxt = toks[i + 1] if i + 1 < len(toks) else ''
        core = w.rstrip('"\u201d\')')
        if not re.search(r'[.?!]$', core) or w.lower() in ABBR:
            continue
        if core.endswith('...') and nxt and not re.match(r'["\u201cA-Z]', nxt):
            continue
        out.append(' '.join(cur)); cur = []
    if cur:
        out.append(' '.join(cur))
    return out


def split_lines(text):
    """A line of the script file is a line of the sheet (scripts are written one thought to a line). A script written as
    one paragraph (a line of more than 22 words) is split at its sentence ends."""
    out = []
    for l in text.replace('\r', '').split('\n'):
        l = l.strip()
        if l:
            out.extend(sentences(l) if len(l.split()) > 22 else [l])
    return out


def load_pron():
    if not os.path.exists(PRON):
        return {}, {}
    d = json.load(open(PRON, encoding='utf-8'))
    use = {k: v['say'] for k, v in d.get('words', {}).items() if v.get('proven')}
    watch = {k: v for k, v in d.get('words', {}).items() if not v.get('proven')}
    return use, watch


def stress_of(words, given):
    """one or two words that carry the line"""
    toks = [(i, w, norm(w)) for i, w in enumerate(words)]
    picks = [i for i, w, n in toks if n in given]
    if not picks:
        con = [i for i, w, n in toks if n in CONTRAST and n not in ('but', 'one', 'all', 'now')]
        nums = [i for i, w, n in toks if re.search(r'\d', w) or n in ('hundred', 'thousand', 'forty', 'twelve', 'seven', 'three', 'five', 'fifteen', 'years', 'days')]
        content = [i for i, w, n in toks if n and n not in STOP]
        last = content[-1:] if content else [len(words) - 1]
        picks = (con[:1] + nums[:1] + last)
    seen, out = set(), []
    for i in picks:
        if i not in seen:
            seen.add(i); out.append(i)
    cap = 1 if len(words) <= 4 else 2
    # the nuclear stress (the last pick) is always kept
    return sorted(out[-cap:]) if len(out) > cap else sorted(out)


def role_of(line, k, n, hook_lines):
    w = line.split()
    first = norm(w[0]) if w else ''
    if k < hook_lines:
        return 'hook'
    if k == n - 1:
        return 'payoff'
    if len(w) <= 3:
        return 'beat'
    if first in TURN or line.lower().startswith('and yet'):
        return 'turn'
    if line.rstrip().endswith('?'):
        return 'question'
    if '"' in line or '“' in line:
        return 'quote'
    return 'set-up'


PACE = {'hook': 1.08, 'set-up': 1.0, 'turn': 0.97, 'question': 1.0, 'quote': 0.94, 'beat': 0.78, 'payoff': 0.88}
NOTE = {
    'hook': 'Quick and sure. No pause inside it. The key word lands by 1.2 s.',
    'set-up': 'Plain and even. Do not act it; save the colour for the turn.',
    'turn': 'A small lift on the first word, then slower: this line changes the direction.',
    'question': 'A real question: the voice rises on the stressed word, not on the last syllable.',
    'quote': 'A touch slower and lower than the narration around it. One voice, not a character voice.',
    'beat': 'Slow. Every word gets its own weight. Leave a clear gap after it.',
    'payoff': 'The slowest line. Level, not loud. Stop cleanly on the last word (no trailing breath).',
}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('script'); ap.add_argument('--name')
    ap.add_argument('--pause-before', default=None, help='the first words of the line the ONE planned pause comes before (default: the last line)')
    ap.add_argument('--hook-lines', type=int, default=1)
    ap.add_argument('--lps', type=float, default=BASE_LPS, help='letters a second inside a sentence at an even pace')
    ap.add_argument('--stress', nargs='*', default=[])
    ap.add_argument('--tags', action='store_true', help='write the planned pause as [pause] instead of "..."')
    ap.add_argument('--out', default=None)
    a = ap.parse_args()
    name = a.name or os.path.splitext(os.path.basename(a.script))[0]
    text = open(a.script, encoding='utf-8').read()
    lines = split_lines(text)
    use, watch = load_pron()
    given = {norm(x) for x in a.stress}
    n = len(lines)
    pk = n - 1
    if a.pause_before:
        hit = [i for i, l in enumerate(lines) if l.lower().lstrip('"“').startswith(a.pause_before.lower())]
        if not hit:
            sys.exit(f'SHEET: FAIL  no line starts with "{a.pause_before}"')
        pk = hit[0]
    rows, t = [], 0.0
    for k, line in enumerate(lines):
        words = line.split()
        role = role_of(line, k, n, a.hook_lines)
        letters = max(1, sum(len(norm(w)) for w in words))
        lps = round(a.lps * PACE[role], 1)
        # a spoken line is never shorter than about 0.32 s a word-stress; one-word beats are held
        dur = max(letters / lps + (0.12 * line.count('...')) + 0.10 * (line.count(',') + line.count(':')), 0.45 if len(words) == 1 else 0.0)
        wpm = round(len(words) / dur * 60)
        st = stress_of(words, given)
        gap_before = 0.0 if k == 0 else (0.55 if k == pk else 0.38 if role == 'beat' or rows[-1]['role'] == 'beat' else 0.28)
        t += gap_before
        rows.append({'k': k + 1, 'line': line, 'role': role, 'lps': lps, 'pace': 'quick' if PACE[role] > 1.03 else 'slow' if PACE[role] < 0.9 else 'a touch slow' if PACE[role] < 0.99 else 'even', 'wpm': wpm, 'words': len(words), 'letters': letters, 'dur': round(dur, 2), 'start': round(t, 2),
                     'stress': [re.sub(r'^[^\w]+|[^\w]+$', '', words[i]) for i in st], 'gap_before': gap_before, 'planned_pause': k == pk and k > 0,
                     'note': NOTE[role], 'watch': [w for w in words if re.sub(r'[^\w]', '', w) in watch], 'respell': [w for w in words if re.sub(r'[^\w]', '', w) in use]})
        t += dur
    total = t
    # ---- the text to send
    send = []
    for r in rows:
        s = r['line']
        for k_, v in use.items():
            s = re.sub(r'\b%s\b' % re.escape(k_), v, s)
        if r['planned_pause']:
            if a.tags:
                s = '[pause] ' + s
            elif send and not send[-1].rstrip().endswith('...'):
                send[-1] = re.sub(r'[.]$', '...', send[-1].rstrip()) if send[-1].rstrip().endswith('.') else send[-1]
        send.append(s)
    faults = []
    if total > 55:
        faults.append(f'the read comes to {total:.1f} s at these paces: over the 55 s limit')
    if sum(1 for r in rows if r['role'] == 'beat') > max(3, n // 4):
        faults.append('more than a quarter of the lines are slow beats: the read will drag; keep the slow weight for two or three')
    for r in rows:
        if r['role'] == 'hook' and r['words'] > 15:
            faults.append(f"line {r['k']}: a hook line of {r['words']} words cannot be said quickly and clearly (15 at most)")
        if r['words'] > 22:
            faults.append(f"line {r['k']}: {r['words']} words in one breath; a reader will rush the end. Split it in the script")
    out_dir = a.out or os.path.join(ROOT, 'docs', name)
    os.makedirs(out_dir, exist_ok=True)
    js = {'name': name, 'script': a.script.replace('\\', '/'), 'base_lps': a.lps, 'total_s': round(total, 1), 'planned_pause_before': rows[pk]['k'] if pk > 0 else None,
          'pause_range': [0.40, 0.90], 'gap_cap': 0.48, 'lines': rows, 'send_text': '\n'.join(send), 'faults': faults}
    json.dump(js, open(os.path.join(out_dir, 'performance_sheet.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    md = [f'# Performance sheet: {name}', '',
          f'How to read `{js["script"]}`. About **{total:.0f} seconds** at these paces ({sum(r["words"] for r in rows)} words; the channel average is {BASE_WPM} words a minute).', '',
          '**Three rules for the whole read**', '',
          '1. One voice, close and calm, as if to one person across a table. Never a preacher, never an advert.',
          f'2. ONE planned pause, before line {rows[pk]["k"]}. Every other gap is an ordinary breath (0.2 to 0.4 s; nothing over 0.48 s).',
          '3. Stress means a little LONGER and a little higher, not louder. One or two words a line, never more.', '',
          '| # | Line | Role | Pace | Takes about | Stress | Before it | How |', '|---|---|---|---|---|---|---|---|']
    for r in rows:
        line = r['line']
        for w in r['stress']:
            line = re.sub(r'(?<![\w*])%s(?![\w*])' % re.escape(w), f'**{w}**', line, count=1)
        gap = '—' if r['k'] == 1 else (f"**THE PAUSE, {r['gap_before']:.2f} s**" if r['planned_pause'] else f"{r['gap_before']:.2f} s")
        md.append(f"| {r['k']} | {line} | {r['role']} | {r['pace']} | {r['dur']:.1f} s | {', '.join(r['stress'])} | {gap} | {r['note']} |")
    md += ['', '## Words to watch', '']
    ww = sorted({re.sub(r'[^\w]', '', w) for r in rows for w in r['watch']}); rr = sorted({re.sub(r'[^\w]', '', w) for r in rows for w in r['respell']})
    md.append('- Sent with a respelling (proven on this voice): ' + (', '.join(f'{w} as "{use[w]}"' for w in rr) or 'none in this script'))
    md.append('- Not proven yet (listen to these in every take; `take_picker.py` checks them against the transcript): ' + (', '.join(f'{w} (try "{watch[w]["say"]}")' for w in ww) or 'none in this script'))
    md += ['', '## Text to send to the voice model', '', 'Words and punctuation only. The planned pause is written ' + ('as `[pause]`.' if a.tags else 'as `...` at the end of the line before it.'), '', '```', js['send_text'], '```', '',
           '## After recording', '', f'1. Make 3 takes or more (the model does not read the same way twice).',
           f'2. `python tools/stt.py <take>.mp3 voiceover/output/{name}_<take>_words.json` for each take.',
           f'3. `python tools/take_picker.py docs/{name}/performance_sheet.json --takes voiceover/output/{name}_*_words.json` picks the best take for each line and lists every rushed or glitchy line.',
           '4. Splice only as the picker says (cuts inside silence, never a time-stretch). A line with no clean take is voiced again by itself.', '']
    if faults:
        md += ['## Faults in the script for reading', ''] + [f'- {f}' for f in faults] + ['']
    open(os.path.join(out_dir, 'performance_sheet.md'), 'w', encoding='utf-8').write('\n'.join(md))
    print(f'SHEET: wrote {os.path.relpath(out_dir, ROOT).replace(os.sep, "/")}/performance_sheet.md  {n} lines, about {total:.1f} s, the planned pause before line {rows[pk]["k"]}' + (f', {len(faults)} fault(s)' if faults else ''))
    for f in faults:
        print('  FAULT  ' + f)
    for r in rows:
        print(f"  {r['k']:>2} {r['role']:<8} {r['pace']:<12} {r['dur']:>4.1f} s  stress: {', '.join(r['stress']):<22} {r['line'][:56]}")
    sys.exit(1 if faults else 0)


if __name__ == '__main__':
    main()
